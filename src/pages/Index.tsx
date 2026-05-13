import { useNavigate } from "react-router-dom";
import { AppShell } from "@/components/layout/AppShell";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Hammer, Sparkles, FlaskConical, GitCompareArrows, ArrowRight, TrendingUp, Coins, Users, Activity,
} from "lucide-react";
import { useSchemeStore } from "@/lib/scheme/store";
import { simulate } from "@/lib/scheme/simulate";
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

const Index = () => {
  const navigate = useNavigate();
  const { templates, historical, newScheme } = useSchemeStore();
  const sim = simulate(templates[0]);

  return (
    <AppShell>
      <div className="mesh-bg">
        <div className="max-w-7xl mx-auto p-6 md:p-8">
          <PageHeader
            title={<>Build smarter <span className="gradient-text">incentive schemes</span></>}
            subtitle="Design fully configurable incentive schemes from modular building blocks. Simulate outcomes, compare against history, and ship with confidence."
            actions={
              <>
                <Button variant="outline" onClick={() => navigate("/templates")}>Browse templates</Button>
                <Button className="bg-gradient-primary hover:opacity-90 shadow-glow" onClick={() => { newScheme(); navigate("/builder"); }}>
                  <Hammer className="h-4 w-4 mr-2" /> New scheme
                </Button>
              </>
            }
          />

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <Stat icon={Coins} label="Total payout (active)" value="$3.42M" trend="+12.4%" accent="primary" />
            <Stat icon={TrendingUp} label="Revenue lift" value="$18.6M" trend="+24.1%" accent="success" />
            <Stat icon={Users} label="Qualified accounts" value="1,284" trend="+8.2%" accent="accent" />
            <Stat icon={Activity} label="Avg ROI" value="4.4×" trend="+0.3×" accent="violet" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
            <Card className="lg:col-span-2 p-5 border-border/70">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="font-semibold text-foreground">Performance overview</h3>
                  <p className="text-xs text-muted-foreground">Across all active schemes — last 6 months</p>
                </div>
                <Badge variant="secondary" className="bg-success-soft text-success border-0">+24% vs LY</Badge>
              </div>
              <div className="h-64">
                <ResponsiveContainer>
                  <AreaChart data={sim.byMonth}>
                    <defs>
                      <linearGradient id="ph1" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity={0.4} />
                        <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="ph2" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="hsl(var(--accent))" stopOpacity={0.4} />
                        <stop offset="100%" stopColor="hsl(var(--accent))" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} />
                    <YAxis hide />
                    <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8 }} />
                    <Area dataKey="revenue" stroke="hsl(var(--accent))" fill="url(#ph2)" strokeWidth={2} />
                    <Area dataKey="payout" stroke="hsl(var(--primary))" fill="url(#ph1)" strokeWidth={2} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </Card>

            <Card className="p-5 border-border/70 bg-gradient-soft">
              <div className="flex items-center gap-2 mb-3">
                <div className="h-9 w-9 rounded-xl bg-gradient-primary grid place-items-center shadow-glow">
                  <Sparkles className="h-4 w-4 text-primary-foreground" />
                </div>
                <h3 className="font-semibold text-foreground">AI insights</h3>
              </div>
              <p className="text-sm text-muted-foreground mb-4">3 new recommendations to optimize your active schemes.</p>
              <ul className="space-y-2.5 text-sm">
                <Insight text="Switch FY25-Q1 from flat to tiered payout — projected +1.4× ROI." />
                <Insight text="Add early-bird modifier to Launch Booster — +28% participation." />
                <Insight text="Q4 Accelerator nearing 92% of budget — review constraints." />
              </ul>
              <Button variant="outline" className="w-full mt-4 bg-card/60" onClick={() => navigate("/recommendations")}>
                View all recommendations <ArrowRight className="h-3.5 w-3.5 ml-1" />
              </Button>
            </Card>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
            <FeatureCard icon={Hammer} title="Modular Builder" desc="Compose schemes from 8 dynamic blocks." onClick={() => { newScheme(); navigate("/builder"); }} />
            <FeatureCard icon={FlaskConical} title="Simulate" desc="Predict payout & lift before saving." onClick={() => navigate("/simulation")} />
            <FeatureCard icon={GitCompareArrows} title="Compare" desc="Benchmark against historical schemes." onClick={() => navigate("/comparison")} />
          </div>

          <Card className="p-5 border-border/70">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-foreground">Recent schemes</h3>
              <Button variant="ghost" size="sm" onClick={() => navigate("/templates")}>View all <ArrowRight className="h-3.5 w-3.5 ml-1" /></Button>
            </div>
            <div className="divide-y divide-border">
              {[...templates, ...historical].slice(0, 5).map((s) => (
                <div key={s.id} className="flex items-center justify-between py-3">
                  <div className="min-w-0">
                    <div className="font-medium text-foreground truncate">{s.name}</div>
                    <div className="text-xs text-muted-foreground truncate">{s.description}</div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-muted-foreground hidden sm:inline">{s.updatedAt}</span>
                    <Badge variant="secondary" className={
                      s.status === "active" ? "bg-success-soft text-success border-0" :
                      s.status === "draft" ? "bg-warning-soft text-warning-foreground border-0" :
                      "bg-secondary text-muted-foreground border-0"
                    }>{s.status}</Badge>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </AppShell>
  );
};

function Stat({ icon: Icon, label, value, trend, accent }: any) {
  const map: Record<string, string> = {
    primary: "bg-primary-soft text-primary",
    accent: "bg-accent-soft text-accent",
    success: "bg-success-soft text-success",
    violet: "bg-[hsl(270_85%_60%/0.12)] text-[hsl(270_75%_55%)]",
  };
  return (
    <Card className="p-4 border-border/70 hover:shadow-md transition-base">
      <div className="flex items-center justify-between mb-3">
        <div className={`h-9 w-9 rounded-lg grid place-items-center ${map[accent]}`}>
          <Icon className="h-4 w-4" />
        </div>
        <span className="text-xs text-success font-medium">{trend}</span>
      </div>
      <div className="text-2xl font-semibold text-foreground">{value}</div>
      <div className="text-xs text-muted-foreground mt-0.5">{label}</div>
    </Card>
  );
}

function Insight({ text }: { text: string }) {
  return (
    <li className="flex items-start gap-2">
      <div className="h-1.5 w-1.5 rounded-full bg-primary mt-2 shrink-0" />
      <span className="text-foreground/85">{text}</span>
    </li>
  );
}

function FeatureCard({ icon: Icon, title, desc, onClick }: any) {
  return (
    <Card onClick={onClick} className="p-5 border-border/70 cursor-pointer transition-base hover:shadow-md hover:-translate-y-0.5 hover:border-primary/30 group">
      <div className="flex items-center justify-between mb-3">
        <div className="h-10 w-10 rounded-xl bg-primary-soft grid place-items-center text-primary">
          <Icon className="h-5 w-5" />
        </div>
        <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-0.5 transition-base" />
      </div>
      <div className="font-semibold text-foreground">{title}</div>
      <div className="text-sm text-muted-foreground mt-1">{desc}</div>
    </Card>
  );
}

export default Index;
