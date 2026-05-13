import { useMemo } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { PageHeader } from "@/components/layout/PageHeader";
import { useWizardStore, simulateWizard } from "@/lib/scheme/wizardStore";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis, CartesianGrid, Legend } from "recharts";
import { TrendingUp, Users, Coins, Activity, AlertTriangle, ArrowLeft } from "lucide-react";

const fmt = (n: number) => n >= 1e6 ? `$${(n/1e6).toFixed(2)}M` : n >= 1e3 ? `$${(n/1e3).toFixed(1)}K` : `$${Math.round(n)}`;

export default function Simulation() {
  const { scheme } = useWizardStore();
  const navigate = useNavigate();
  const sim = useMemo(() => simulateWizard(scheme), [scheme]);

  return (
    <AppShell>
      <div className="max-w-7xl mx-auto p-6">
        <PageHeader
          title="Scheme Simulation"
          subtitle="Predicted outcomes for the current scheme based on historical data and modeled assumptions."
          actions={<Button variant="outline" onClick={() => navigate("/builder")}><ArrowLeft className="h-4 w-4 mr-2" /> Back to builder</Button>}
        />

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <Big icon={Coins} label="Projected payout" value={fmt(sim.totalPayout)} accent="primary" />
          <Big icon={TrendingUp} label="Revenue lift" value={fmt(sim.incrementalRevenue)} accent="success" />
          <Big icon={Users} label="Qualified accounts" value={`${sim.qualifiedCount} / ${sim.totalCount}`} accent="accent" />
          <Big icon={Activity} label="ROI" value={`${sim.roi.toFixed(1)}×`} sub={`${sim.upliftPct}% uplift`} accent="violet" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-6">
          <Card className="lg:col-span-2 p-5 border-border/70">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-semibold text-foreground">Monthly projection</h3>
                <p className="text-xs text-muted-foreground">Payout vs. revenue uplift over 6 months</p>
              </div>
            </div>
            <div className="h-72">
              <ResponsiveContainer>
                <BarChart data={sim.monthly}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                  <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} tickFormatter={(v) => fmt(v)} />
                  <Tooltip
                    contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8 }}
                    formatter={(v: number) => fmt(v)}
                  />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  <Bar dataKey="payout" fill="hsl(var(--primary))" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="forecast" fill="hsl(var(--accent))" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <Card className="p-5 border-border/70">
            <h3 className="font-semibold text-foreground mb-3">By segment</h3>
            <div className="space-y-3">
              {sim.segmentBreakdown.map((s) => {
                const max = Math.max(...sim.segmentBreakdown.map((x) => x.payout), 1);
                const pct = (s.payout / max) * 100;
                return (
                  <div key={s.segment}>
                    <div className="flex items-center justify-between text-sm mb-1">
                      <span className="capitalize font-medium text-foreground">{s.segment}</span>
                      <span className="text-muted-foreground text-xs">{s.accounts} accts · {fmt(s.payout)}</span>
                    </div>
                    <div className="h-2 rounded-full bg-secondary overflow-hidden">
                      <div className="h-full bg-gradient-primary rounded-full transition-all" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        </div>

        <Card className="p-5 border-border/70">
          <div className="flex items-center gap-2 mb-3">
            <AlertTriangle className="h-4 w-4 text-warning" />
            <h3 className="font-semibold text-foreground">Risk assessment</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {[{ level: sim.riskScore > 70 ? "high" : sim.riskScore > 40 ? "medium" : "low" as const, label: `Overall risk score: ${sim.riskScore}/100`, note: "Composite of budget util, qualification breadth, audience focus, and constraint coverage." }].map((r, i) => {
              const colors = {
                low: "border-success/30 bg-success-soft",
                medium: "border-warning/40 bg-warning-soft",
                high: "border-destructive/40 bg-destructive/5",
              };
              const bg = {
                low: "bg-success text-success-foreground",
                medium: "bg-warning text-warning-foreground",
                high: "bg-destructive text-destructive-foreground",
              };
              return (
                <div key={i} className={`rounded-xl border p-3 ${colors[r.level]}`}>
                  <div className="flex items-center justify-between mb-1">
                    <div className="font-medium text-sm text-foreground">{r.label}</div>
                    <Badge className={`${bg[r.level]} border-0 capitalize text-[10px]`}>{r.level}</Badge>
                  </div>
                  <div className="text-xs text-foreground/70">{r.note}</div>
                </div>
              );
            })}
          </div>
        </Card>
      </div>
    </AppShell>
  );
}

function Big({ icon: Icon, label, value, sub, accent }: any) {
  const map: Record<string, string> = {
    primary: "bg-primary-soft text-primary",
    accent: "bg-accent-soft text-accent",
    success: "bg-success-soft text-success",
    violet: "bg-[hsl(270_85%_60%/0.12)] text-[hsl(270_75%_55%)]",
  };
  return (
    <Card className="p-4 border-border/70">
      <div className={`h-9 w-9 rounded-lg grid place-items-center ${map[accent]} mb-3`}>
        <Icon className="h-4 w-4" />
      </div>
      <div className="text-xs uppercase tracking-wider text-muted-foreground font-medium">{label}</div>
      <div className="text-2xl font-semibold text-foreground mt-1">{value}</div>
      {sub && <div className="text-xs text-muted-foreground mt-0.5">{sub}</div>}
    </Card>
  );
}
