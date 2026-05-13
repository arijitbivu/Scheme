import { useMemo } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { PageHeader } from "@/components/layout/PageHeader";
import { useSchemeStore } from "@/lib/scheme/store";
import { recommend } from "@/lib/scheme/simulate";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Sparkles, TrendingUp, Lightbulb, Zap } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function Recommendations() {
  const { current } = useSchemeStore();
  const navigate = useNavigate();
  const recs = useMemo(() => recommend(current), [current]);

  return (
    <AppShell>
      <div className="max-w-5xl mx-auto p-6">
        <PageHeader
          title={<><Sparkles className="inline h-7 w-7 text-primary mr-2 -mt-1" /> AI Recommendations</>}
          subtitle="Suggestions tailored to your current scheme configuration, ranked by predicted impact."
        />

        <Card className="p-5 mb-6 border-border/70 bg-gradient-soft overflow-hidden relative">
          <div className="absolute top-0 right-0 h-32 w-32 bg-primary/10 rounded-full blur-3xl" />
          <div className="relative">
            <div className="flex items-center gap-3 mb-3">
              <div className="h-10 w-10 rounded-xl bg-gradient-primary grid place-items-center shadow-glow">
                <Zap className="h-5 w-5 text-primary-foreground" />
              </div>
              <div>
                <h3 className="font-semibold text-foreground">Analysis of “{current.name}”</h3>
                <p className="text-xs text-muted-foreground">Based on {current.blocks.length} configured blocks and patterns from 24 historical schemes.</p>
              </div>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-4">
              <Mini label="Recs found" value={recs.length.toString()} />
              <Mini label="High impact" value={recs.filter((r) => r.impact === "high").length.toString()} />
              <Mini label="Confidence" value="87%" />
              <Mini label="Models analyzed" value="24" />
            </div>
          </div>
        </Card>

        <div className="space-y-3">
          {recs.map((r) => {
            const impactColor = {
              high: "bg-destructive/10 text-destructive border-destructive/20",
              medium: "bg-warning-soft text-warning-foreground border-warning/30",
              low: "bg-success-soft text-success border-success/20",
            };
            return (
              <Card key={r.id} className="p-4 border-border/70 hover:shadow-md transition-base group">
                <div className="flex items-start gap-4">
                  <div className="h-10 w-10 rounded-xl bg-primary-soft text-primary grid place-items-center shrink-0 group-hover:scale-105 transition-spring">
                    <Lightbulb className="h-5 w-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <h4 className="font-semibold text-foreground">{r.title}</h4>
                      <Badge variant="secondary" className={`${impactColor[r.impact]} border capitalize text-[10px]`}>
                        <TrendingUp className="h-2.5 w-2.5 mr-1" /> {r.impact} impact
                      </Badge>
                      <Badge variant="secondary" className="bg-secondary text-muted-foreground border-0 text-[10px]">{r.category}</Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">{r.detail}</p>
                  </div>
                  <Button size="sm" variant="outline" onClick={() => navigate("/builder")}>Apply</Button>
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    </AppShell>
  );
}

function Mini({ label, value }: any) {
  return (
    <div className="rounded-lg bg-card/60 backdrop-blur p-3 border border-border/60">
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className="text-xl font-semibold text-foreground mt-0.5">{value}</div>
    </div>
  );
}
