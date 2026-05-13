import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useWizardStore, simulateWizard, inlineWarnings } from "@/lib/scheme/wizardStore";
import { ruleToString, countConditions } from "@/lib/scheme/rules";
import { useMemo } from "react";
import { Coins, TrendingUp, Users, Activity, AlertTriangle, Target, ShieldCheck, Package, Filter, Info } from "lucide-react";

const fmt = (n: number) => n >= 1e6 ? `$${(n/1e6).toFixed(2)}M` : n >= 1e3 ? `$${(n/1e3).toFixed(1)}K` : `$${Math.round(n)}`;

export function SummaryPanel() {
  const { scheme, setStep } = useWizardStore();
  const sim = useMemo(() => simulateWizard(scheme), [scheme]);
  const warnings = useMemo(() => inlineWarnings(scheme, sim), [scheme, sim]);

  return (
    <div className="space-y-3">
      <div className="px-1 mb-1 flex items-center justify-between">
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Live Summary</h3>
          <p className="text-[11px] text-muted-foreground/80 mt-0.5">Updates as you configure.</p>
        </div>
        <Badge variant="secondary" className="bg-success-soft text-success border-0 gap-1">
          <span className="h-1.5 w-1.5 rounded-full bg-success animate-pulse-glow" /> Live
        </Badge>
      </div>

      <Card className="p-3 border-border/70">
        <div className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium">Scheme</div>
        <div className="font-semibold text-foreground text-sm mt-0.5 truncate">{scheme.name}</div>
        {scheme.objective && (
          <Badge className="mt-2 bg-primary-soft text-primary border-0 capitalize text-[10px]">
            <Target className="h-2.5 w-2.5 mr-1" /> {scheme.objective}
          </Badge>
        )}
      </Card>

      <div className="grid grid-cols-2 gap-2">
        <Mini icon={Coins} label="Payout" value={fmt(sim.totalPayout)} accent="primary" />
        <Mini icon={TrendingUp} label="Uplift" value={`${sim.upliftPct}%`} accent="success" />
        <Mini icon={Users} label="Qualified" value={`${sim.qualifiedCount}`} sub={`of ${sim.totalCount}`} accent="accent" />
        <Mini icon={Activity} label="ROI" value={`${sim.roi}×`} accent="violet" />
      </div>

      <Card className="p-3 border-border/70">
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-xs font-medium text-foreground">Budget utilization</span>
          <span className="text-xs text-muted-foreground">{Math.round(sim.budgetUtilization * 100)}%</span>
        </div>
        <div className="h-2 rounded-full bg-secondary overflow-hidden">
          <div
            className={`h-full rounded-full transition-all ${sim.budgetUtilization > 0.95 ? "bg-destructive" : sim.budgetUtilization > 0.75 ? "bg-warning" : "bg-gradient-primary"}`}
            style={{ width: `${Math.min(100, sim.budgetUtilization * 100)}%` }}
          />
        </div>
        <div className="flex items-center justify-between mt-1 text-[10px] text-muted-foreground">
          <span>{fmt(sim.totalPayout)}</span>
          <span>{scheme.constraints.totalBudget ? fmt(scheme.constraints.totalBudget) : "no budget"}</span>
        </div>
      </Card>

      <Card className="p-3 border-border/70 space-y-2">
        <button onClick={() => setStep(1)} className="w-full text-left">
          <div className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium flex items-center gap-1">
            <Filter className="h-2.5 w-2.5" /> Qualification
          </div>
          <div className="text-xs text-foreground mt-0.5 font-mono leading-snug line-clamp-3">
            {ruleToString(scheme.qualification)}
          </div>
          <div className="text-[10px] text-muted-foreground mt-0.5">{countConditions(scheme.qualification)} condition(s)</div>
        </button>
      </Card>

      <Card className="p-3 border-border/70 space-y-2">
        <button onClick={() => setStep(2)} className="w-full text-left">
          <div className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium flex items-center gap-1">
            <Users className="h-2.5 w-2.5" /> Audience
          </div>
          <div className="flex flex-wrap gap-1 mt-1">
            {[...scheme.audience.tiers, ...scheme.audience.segments, ...scheme.audience.regions, ...scheme.audience.channels].slice(0, 6).map((t, i) => (
              <Badge key={i} variant="secondary" className="bg-secondary text-foreground/80 border-0 text-[10px] capitalize">{t}</Badge>
            ))}
            {scheme.audience.tiers.length + scheme.audience.segments.length + scheme.audience.regions.length === 0 && (
              <span className="text-[10px] text-muted-foreground italic">Not configured</span>
            )}
          </div>
        </button>
      </Card>

      <Card className="p-3 border-border/70 space-y-2">
        <button onClick={() => setStep(3)} className="w-full text-left">
          <div className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium flex items-center gap-1">
            <Package className="h-2.5 w-2.5" /> Products
          </div>
          <div className="text-xs text-foreground/80 mt-0.5 capitalize">
            {scheme.products.scope}: {scheme.products.items.join(", ") || "—"}
          </div>
        </button>
      </Card>

      <Card className="p-3 border-border/70">
        <button onClick={() => setStep(4)} className="w-full text-left">
          <div className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium flex items-center gap-1">
            <Coins className="h-2.5 w-2.5" /> Payout
          </div>
          <div className="flex flex-wrap gap-1 mt-1">
            {scheme.payout.modes.map((m) => (
              <Badge key={m} className="bg-success-soft text-success border-0 text-[10px] capitalize">{m.replace("_", " ")}</Badge>
            ))}
          </div>
        </button>
      </Card>

      <Card className="p-3 border-border/70">
        <button onClick={() => setStep(5)} className="w-full text-left">
          <div className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium flex items-center gap-1">
            <ShieldCheck className="h-2.5 w-2.5" /> Constraints
          </div>
          <div className="text-xs text-foreground/80 mt-0.5">
            Budget: {scheme.constraints.totalBudget ? fmt(scheme.constraints.totalBudget) : "—"} · {scheme.constraints.durationDays}d
          </div>
        </button>
      </Card>

      {/* Inline AI warnings */}
      {warnings.length > 0 && (
        <Card className="p-3 border-border/70">
          <div className="text-xs font-medium text-foreground mb-2 flex items-center gap-1.5">
            <AlertTriangle className="h-3.5 w-3.5 text-warning" /> AI signals
            <Badge variant="secondary" className="bg-secondary border-0 text-[10px] ml-auto">{warnings.length}</Badge>
          </div>
          <div className="space-y-2">
            {warnings.slice(0, 3).map((w) => {
              const colors = {
                info: "border-l-accent bg-accent-soft/30",
                warning: "border-l-warning bg-warning-soft/30",
                critical: "border-l-destructive bg-destructive/5",
              };
              const icons = { info: Info, warning: AlertTriangle, critical: AlertTriangle };
              const Icon = icons[w.level];
              return (
                <button
                  key={w.id}
                  onClick={() => setStep(w.step)}
                  className={`w-full text-left rounded-md border-l-2 p-2 ${colors[w.level]} hover:bg-secondary/40 transition-base`}
                >
                  <div className="flex items-start gap-1.5">
                    <Icon className="h-3 w-3 mt-0.5 shrink-0 text-foreground/70" />
                    <div className="min-w-0 flex-1">
                      <div className="text-[11px] font-medium text-foreground">{w.title}</div>
                      <div className="text-[10px] text-muted-foreground line-clamp-2">{w.detail}</div>
                      <div className="text-[10px] text-muted-foreground mt-0.5">Confidence: {w.confidence}%</div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </Card>
      )}
    </div>
  );
}

const accentMap: Record<string, string> = {
  primary: "bg-primary-soft text-primary",
  accent: "bg-accent-soft text-accent",
  success: "bg-success-soft text-success",
  violet: "bg-[hsl(270_85%_60%/0.12)] text-[hsl(270_75%_55%)]",
};

function Mini({ icon: Icon, label, value, sub, accent }: any) {
  return (
    <Card className="p-2.5 border-border/70">
      <div className="flex items-center gap-1.5 mb-1">
        <div className={`h-5 w-5 rounded grid place-items-center ${accentMap[accent]}`}>
          <Icon className="h-2.5 w-2.5" />
        </div>
        <span className="text-[9px] uppercase tracking-wider text-muted-foreground font-medium">{label}</span>
      </div>
      <div className="text-sm font-semibold text-foreground leading-tight">{value}</div>
      {sub && <div className="text-[10px] text-muted-foreground">{sub}</div>}
    </Card>
  );
}
