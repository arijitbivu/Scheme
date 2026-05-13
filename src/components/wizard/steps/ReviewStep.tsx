import { useMemo } from "react";
import { useWizardStore, simulateWizard, inlineWarnings, findSimilarPast } from "@/lib/scheme/wizardStore";
import { ruleToString } from "@/lib/scheme/rules";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { StepHeader } from "../HelpHint";
import { Coins, TrendingUp, Users, Activity, AlertTriangle, ShieldAlert, Trophy, Save, Sparkles } from "lucide-react";
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis, CartesianGrid, Legend, Line, LineChart } from "recharts";
import { toast } from "sonner";

const fmt = (n: number) => n >= 1e6 ? `$${(n/1e6).toFixed(2)}M` : n >= 1e3 ? `$${(n/1e3).toFixed(1)}K` : `$${Math.round(n)}`;

export function ReviewStep() {
  const { scheme, save, update } = useWizardStore();
  const sim = useMemo(() => simulateWizard(scheme), [scheme]);
  const warnings = useMemo(() => inlineWarnings(scheme, sim), [scheme, sim]);
  const similar = useMemo(() => findSimilarPast(scheme).slice(0, 3), [scheme]);

  const onSave = () => {
    update("status", "active");
    save();
    toast.success("Scheme activated", { description: `“${scheme.name}” is now live.` });
  };

  const riskLevel = sim.riskScore > 70 ? "high" : sim.riskScore > 40 ? "medium" : "low";
  const riskColors = {
    high: "bg-destructive/10 text-destructive border-destructive/30",
    medium: "bg-warning-soft text-warning-foreground border-warning/30",
    low: "bg-success-soft text-success border-success/30",
  };

  return (
    <div className="space-y-5 animate-fade-in">
      <StepHeader title="Review & simulate" description="Final check. Predicted outcomes shown below — save when you're happy.">
        <Button onClick={onSave} className="bg-gradient-primary hover:opacity-90 shadow-glow">
          <Save className="h-4 w-4 mr-2" /> Save & activate
        </Button>
      </StepHeader>

      {/* Top KPIs + risk */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        <Kpi icon={Coins} label="Projected payout" value={fmt(sim.totalPayout)} accent="primary" />
        <Kpi icon={TrendingUp} label="Sales uplift" value={`${sim.upliftPct}%`} sub={`+${fmt(sim.incrementalRevenue)}`} accent="success" />
        <Kpi icon={Users} label="Qualified" value={`${sim.qualifiedCount}/${sim.totalCount}`} accent="accent" />
        <Kpi icon={Activity} label="ROI" value={`${sim.roi}×`} accent="violet" />
        <Card className={`p-3 border-2 ${riskColors[riskLevel]}`}>
          <div className="flex items-center gap-1.5 mb-1">
            <ShieldAlert className="h-3.5 w-3.5" />
            <span className="text-[10px] uppercase tracking-wider font-semibold">Risk</span>
          </div>
          <div className="text-2xl font-semibold">{sim.riskScore}<span className="text-sm">/100</span></div>
          <div className="text-[10px] capitalize">{riskLevel} risk</div>
        </Card>
      </div>

      {/* Scenarios */}
      <Card className="p-5 border-border/70">
        <h3 className="text-sm font-semibold text-foreground mb-3">Scenario analysis</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {sim.scenarios.map((sc) => {
            const tone = sc.label === "Worst case" ? "border-destructive/30 bg-destructive/5"
              : sc.label === "Best case" ? "border-success/30 bg-success-soft"
              : "border-primary/30 bg-primary-soft";
            const tag = sc.label === "Worst case" ? "bg-destructive text-destructive-foreground"
              : sc.label === "Best case" ? "bg-success text-success-foreground"
              : "bg-primary text-primary-foreground";
            return (
              <div key={sc.label} className={`rounded-xl border-2 p-4 ${tone}`}>
                <Badge className={`${tag} border-0 text-[10px] mb-2`}>{sc.label}</Badge>
                <div className="space-y-2 text-sm">
                  <Row label="Payout" value={fmt(sc.payout)} />
                  <Row label="Uplift" value={`${sc.uplift.toFixed(1)}%`} />
                  <Row label="ROI" value={`${sc.roi.toFixed(1)}×`} />
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Forecast vs baseline + budget util */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="lg:col-span-2 p-5 border-border/70">
          <h3 className="text-sm font-semibold text-foreground mb-3">Forecast vs baseline (revenue)</h3>
          <div className="h-64">
            <ResponsiveContainer>
              <LineChart data={sim.monthly}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} tickFormatter={(v) => fmt(v)} />
                <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8 }} formatter={(v: number) => fmt(v)} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Line type="monotone" dataKey="baseline" stroke="hsl(var(--muted-foreground))" strokeDasharray="4 4" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="forecast" stroke="hsl(var(--primary))" strokeWidth={3} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-5 border-border/70">
          <h3 className="text-sm font-semibold text-foreground mb-3">Top contributors</h3>
          <div className="space-y-2">
            {sim.topContributors.map((c, i) => {
              const max = Math.max(...sim.topContributors.map((x) => x.payout));
              return (
                <div key={c.name}>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <div className="flex items-center gap-1.5">
                      <Trophy className={`h-3 w-3 ${i === 0 ? "text-warning" : "text-muted-foreground"}`} />
                      <span className="font-medium text-foreground">{c.name}</span>
                    </div>
                    <span className="text-muted-foreground">{fmt(c.payout)}</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-secondary overflow-hidden">
                    <div className="h-full bg-gradient-primary rounded-full" style={{ width: `${(c.payout / max) * 100}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      </div>

      {/* Budget utilization bars */}
      <Card className="p-5 border-border/70">
        <h3 className="text-sm font-semibold text-foreground mb-3">Monthly payout vs budget</h3>
        <div className="h-48">
          <ResponsiveContainer>
            <BarChart data={sim.monthly}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
              <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} />
              <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} tickFormatter={(v) => fmt(v)} />
              <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8 }} formatter={(v: number) => fmt(v)} />
              <Bar dataKey="payout" fill="hsl(var(--primary))" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      {/* Similar past schemes */}
      <Card className="p-5 border-border/70">
        <h3 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-primary" /> Similar past schemes
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {similar.map((s) => (
            <div key={s.past.id} className="rounded-xl border bg-secondary/30 p-3">
              <div className="flex items-center justify-between mb-2">
                <Badge className="bg-primary text-primary-foreground border-0 text-[10px]">{s.score}% match</Badge>
                <span className="text-[10px] text-muted-foreground">{s.past.ranAt}</span>
              </div>
              <div className="font-medium text-sm text-foreground">{s.past.name}</div>
              <div className="grid grid-cols-3 gap-1 mt-2 text-xs">
                <div>
                  <div className="text-[10px] text-muted-foreground">Growth</div>
                  <div className="font-semibold">{s.past.achievedGrowthPct}%</div>
                </div>
                <div>
                  <div className="text-[10px] text-muted-foreground">Budget</div>
                  <div className="font-semibold">{s.past.budgetUsedPct}%</div>
                </div>
                <div>
                  <div className="text-[10px] text-muted-foreground">ROI</div>
                  <div className="font-semibold">{s.past.roi}×</div>
                </div>
              </div>
              <div className="mt-2 flex flex-wrap gap-1">
                {s.matches.slice(0, 2).map((m, i) => (
                  <Badge key={i} variant="secondary" className="bg-card text-muted-foreground border text-[9px]">{m}</Badge>
                ))}
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Warnings */}
      {warnings.length > 0 && (
        <Card className="p-5 border-border/70">
          <h3 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-warning" /> AI signals & warnings
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {warnings.map((w) => {
              const colors = {
                info: "border-l-accent bg-accent-soft/40",
                warning: "border-l-warning bg-warning-soft/40",
                critical: "border-l-destructive bg-destructive/5",
              };
              return (
                <div key={w.id} className={`rounded-lg border-l-4 p-3 ${colors[w.level]}`}>
                  <div className="flex items-center justify-between">
                    <div className="font-medium text-sm text-foreground">{w.title}</div>
                    <Badge variant="secondary" className="bg-card text-muted-foreground border text-[10px]">{w.confidence}%</Badge>
                  </div>
                  <div className="text-xs text-muted-foreground mt-1">{w.detail}</div>
                </div>
              );
            })}
          </div>
        </Card>
      )}

      {/* Final summary */}
      <Card className="p-5 border-border/70">
        <h3 className="text-sm font-semibold text-foreground mb-3">Configuration recap</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-3 text-sm">
          <Row label="Name" value={scheme.name} />
          <Row label="Objective" value={<Badge className="bg-primary-soft text-primary border-0 capitalize">{scheme.objective ?? "—"}</Badge>} />
          <Row label="Qualification" value={<span className="font-mono text-xs">{ruleToString(scheme.qualification)}</span>} />
          <Row label="Audience" value={[...scheme.audience.tiers, ...scheme.audience.regions].join(", ") || "—"} />
          <Row label="Products" value={`${scheme.products.scope} · ${scheme.products.items.join(", ") || "—"}`} />
          <Row label="Payout modes" value={scheme.payout.modes.join(" + ")} />
          <Row label="Budget" value={fmt(scheme.constraints.totalBudget || 0)} />
          <Row label="Duration" value={`${scheme.constraints.durationDays} days from ${scheme.constraints.startDate}`} />
        </div>
      </Card>
    </div>
  );
}

function Kpi({ icon: Icon, label, value, sub, accent }: any) {
  const map: Record<string, string> = {
    primary: "bg-primary-soft text-primary",
    accent: "bg-accent-soft text-accent",
    success: "bg-success-soft text-success",
    violet: "bg-[hsl(270_85%_60%/0.12)] text-[hsl(270_75%_55%)]",
  };
  return (
    <Card className="p-3 border-border/70">
      <div className={`h-7 w-7 rounded-md grid place-items-center mb-2 ${map[accent]}`}>
        <Icon className="h-3.5 w-3.5" />
      </div>
      <div className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium">{label}</div>
      <div className="text-xl font-semibold text-foreground mt-0.5">{value}</div>
      {sub && <div className="text-[10px] text-muted-foreground">{sub}</div>}
    </Card>
  );
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-start gap-3">
      <span className="text-xs text-muted-foreground w-32 shrink-0 mt-0.5">{label}</span>
      <span className="text-sm text-foreground/90 flex-1 break-words">{value}</span>
    </div>
  );
}
