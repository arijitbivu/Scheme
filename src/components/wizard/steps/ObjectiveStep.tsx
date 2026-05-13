import { useWizardStore, Objective } from "@/lib/scheme/wizardStore";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, BarChart3, Boxes, Wand2, Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { StepHeader, HelpHint, ExampleHint } from "../HelpHint";

const OBJECTIVES: { id: Exclude<Objective, null>; title: string; desc: string; example: string; icon: any; tint: string; suggested: string[] }[] = [
  {
    id: "growth", title: "Growth", desc: "Drive year-over-year or period-over-period growth.",
    example: "Reward Tier-1 distributors who grow >10% vs same period last year.",
    icon: TrendingUp, tint: "from-primary/15 to-primary/0 border-primary/30 text-primary",
    suggested: ["Slab payout", "YoY base reference", "Caps recommended"],
  },
  {
    id: "volume", title: "Volume", desc: "Push raw volume / units / litres sold.",
    example: "Per-litre incentive for distributors crossing 5,000L this quarter.",
    icon: BarChart3, tint: "from-accent/15 to-accent/0 border-accent/30 text-accent",
    suggested: ["Per-unit payout", "Volume thresholds", "Tier-aware caps"],
  },
  {
    id: "liquidation", title: "Liquidation", desc: "Move slow-moving stock or aging inventory.",
    example: "Flat ₹500 per case for SKUs aged > 90 days, capped at 200 cases/account.",
    icon: Boxes, tint: "from-warning/20 to-warning/0 border-warning/40 text-warning-foreground",
    suggested: ["Flat or per-unit", "SKU-specific products", "Hard volume caps"],
  },
  {
    id: "custom", title: "Custom", desc: "Define your own objective from scratch.",
    example: "Combine multiple metrics — e.g. growth + retention + share-of-wallet.",
    icon: Wand2, tint: "from-slate-500/15 to-transparent border-slate-400/40 text-slate-700 dark:text-slate-200",
    suggested: ["Custom rule engine", "Hybrid payout", "Manual review"],
  },
];

export function ObjectiveStep() {
  const { scheme, update } = useWizardStore();

  return (
    <div className="space-y-6 animate-fade-in">
      <StepHeader
        title="What is this scheme trying to achieve?"
        description="Pick a primary objective. We'll suggest sensible defaults — you can override anything later."
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {OBJECTIVES.map((o) => {
          const selected = scheme.objective === o.id;
          const Icon = o.icon;
          return (
            <button
              key={o.id}
              onClick={() => update("objective", o.id)}
              className={cn(
                "text-left rounded-2xl border-2 p-4 transition-spring relative overflow-hidden",
                "bg-gradient-to-br hover:-translate-y-0.5 hover:shadow-md",
                o.tint,
                selected ? "ring-2 ring-primary ring-offset-2 ring-offset-background shadow-glow" : "border-opacity-30"
              )}
            >
              {selected && (
                <div className="absolute top-2 right-2 h-6 w-6 rounded-full bg-primary text-primary-foreground grid place-items-center shadow-md">
                  <Check className="h-3.5 w-3.5" />
                </div>
              )}
              <div className="h-10 w-10 rounded-xl bg-card grid place-items-center shadow-sm mb-3">
                <Icon className="h-5 w-5" />
              </div>
              <div className="font-semibold text-foreground">{o.title}</div>
              <div className="text-xs text-foreground/70 mt-1 leading-relaxed">{o.desc}</div>
              <div className="mt-3 flex flex-wrap gap-1">
                {o.suggested.slice(0, 2).map((s) => (
                  <Badge key={s} variant="secondary" className="bg-card text-foreground/70 border-0 text-[10px]">{s}</Badge>
                ))}
              </div>
            </button>
          );
        })}
      </div>

      {scheme.objective && (
        <ExampleHint label={`${OBJECTIVES.find(o => o.id === scheme.objective)!.title} example`}>
          {OBJECTIVES.find(o => o.id === scheme.objective)!.example}
        </ExampleHint>
      )}

      <Card className="p-5 border-border/70 space-y-4">
        <h3 className="font-semibold text-foreground">Scheme details</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label className="text-xs font-medium flex items-center gap-1.5">
              Scheme name <HelpHint>This name appears on dashboards, reports, and approval emails.</HelpHint>
            </Label>
            <Input value={scheme.name} onChange={(e) => update("name", e.target.value)} placeholder="e.g. Q4 Distributor Growth" className="bg-card" />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs font-medium flex items-center gap-1.5">
              Tags <HelpHint>Comma-separated tags help searching and grouping similar schemes.</HelpHint>
            </Label>
            <Input
              value={scheme.tags.join(", ")}
              onChange={(e) => update("tags", e.target.value.split(",").map((t) => t.trim()).filter(Boolean))}
              placeholder="e.g. Q4, channel, growth"
              className="bg-card"
            />
          </div>
          <div className="md:col-span-2 space-y-1.5">
            <Label className="text-xs font-medium flex items-center gap-1.5">
              Description <HelpHint>One paragraph describing the business intent. Helps approvers and future-you.</HelpHint>
            </Label>
            <Textarea value={scheme.description} onChange={(e) => update("description", e.target.value)} rows={3} placeholder="What is this scheme for? Who benefits? What outcomes do you expect?" className="bg-card" />
          </div>
        </div>
      </Card>
    </div>
  );
}
