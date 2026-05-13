import { useMemo } from "react";
import { useSchemeStore } from "@/lib/scheme/store";
import { simulate } from "@/lib/scheme/simulate";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, Users, Coins, AlertTriangle, Activity } from "lucide-react";
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis } from "recharts";

function fmt(n: number) {
  if (n >= 1e6) return `$${(n / 1e6).toFixed(2)}M`;
  if (n >= 1e3) return `$${(n / 1e3).toFixed(1)}K`;
  return `$${Math.round(n)}`;
}

export function PreviewPanel() {
  const { current } = useSchemeStore();
  const sim = useMemo(() => simulate(current), [current]);

  const summary = current.blocks.filter((b) => b.enabled).map((b) => b.title);

  return (
    <div className="space-y-3">
      <div className="px-1 mb-1 flex items-center justify-between">
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Live Preview</h3>
          <p className="text-[11px] text-muted-foreground/80 mt-0.5">Updates as you edit.</p>
        </div>
        <Badge variant="secondary" className="bg-success-soft text-success border-0 gap-1">
          <span className="h-1.5 w-1.5 rounded-full bg-success animate-pulse-glow" /> Live
        </Badge>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <MetricCard icon={Coins} label="Total Payout" value={fmt(sim.totalPayout)} accent="primary" />
        <MetricCard icon={TrendingUp} label="Revenue Lift" value={fmt(sim.expectedRevenueLift)} accent="success" />
        <MetricCard icon={Users} label="Qualified" value={`${sim.qualifiedAccounts}`} sub={`of ${sim.totalAccounts}`} accent="accent" />
        <MetricCard icon={Activity} label="ROI" value={`${sim.roi.toFixed(1)}×`} accent="violet" />
      </div>

      <Card className="p-3 border-border/70">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-medium text-foreground">Projected payout vs revenue</span>
        </div>
        <div className="h-32 -mx-2">
          <ResponsiveContainer>
            <AreaChart data={sim.byMonth}>
              <defs>
                <linearGradient id="g1" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity={0.5} />
                  <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="g2" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="hsl(var(--accent))" stopOpacity={0.5} />
                  <stop offset="100%" stopColor="hsl(var(--accent))" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} />
              <Tooltip
                contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 }}
                formatter={(v: number) => fmt(v)}
              />
              <Area type="monotone" dataKey="revenue" stroke="hsl(var(--accent))" fill="url(#g2)" strokeWidth={2} />
              <Area type="monotone" dataKey="payout" stroke="hsl(var(--primary))" fill="url(#g1)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <Card className="p-3 border-border/70">
        <div className="text-xs font-medium text-foreground mb-2">Configuration summary</div>
        <div className="flex flex-wrap gap-1.5">
          {summary.length === 0 && <span className="text-xs text-muted-foreground">No blocks added yet.</span>}
          {summary.map((s, i) => (
            <Badge key={i} variant="secondary" className="bg-secondary text-foreground/80 border-0 text-[11px]">
              {s}
            </Badge>
          ))}
        </div>
      </Card>

      <Card className="p-3 border-border/70">
        <div className="text-xs font-medium text-foreground mb-2 flex items-center gap-1.5">
          <AlertTriangle className="h-3.5 w-3.5 text-warning" /> Risk signals
        </div>
        <div className="space-y-1.5">
          {sim.risks.map((r, i) => {
            const colors = {
              low: "bg-success-soft text-success",
              medium: "bg-warning-soft text-warning-foreground",
              high: "bg-destructive/10 text-destructive",
            };
            return (
              <div key={i} className="flex items-start gap-2 text-[11px]">
                <Badge className={`${colors[r.level]} border-0 capitalize shrink-0`}>{r.level}</Badge>
                <div>
                  <div className="font-medium text-foreground">{r.label}</div>
                  <div className="text-muted-foreground">{r.note}</div>
                </div>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}

const accentMap: Record<string, string> = {
  primary: "bg-primary-soft text-primary",
  accent: "bg-accent-soft text-accent",
  success: "bg-success-soft text-success",
  violet: "bg-[hsl(270_85%_60%/0.12)] text-[hsl(270_75%_55%)]",
};

function MetricCard({ icon: Icon, label, value, sub, accent }: any) {
  return (
    <Card className="p-2.5 border-border/70">
      <div className="flex items-center gap-2 mb-1.5">
        <div className={`h-6 w-6 rounded-md grid place-items-center ${accentMap[accent]}`}>
          <Icon className="h-3 w-3" />
        </div>
        <span className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium">{label}</span>
      </div>
      <div className="text-base font-semibold text-foreground leading-tight">{value}</div>
      {sub && <div className="text-[10px] text-muted-foreground">{sub}</div>}
    </Card>
  );
}
