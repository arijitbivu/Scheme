import { useWizardStore } from "@/lib/scheme/wizardStore";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { StepHeader, HelpHint, ExampleHint } from "../HelpHint";
import { cn } from "@/lib/utils";

const TIERS = [
  { id: "tier1", label: "Tier 1", desc: "Top accounts" },
  { id: "tier2", label: "Tier 2", desc: "Mid accounts" },
  { id: "tier3", label: "Tier 3", desc: "Long tail" },
];
const REGIONS = ["North", "South", "East", "West", "Central"];
const CHANNELS = [
  { id: "distributor", label: "Distributors" },
  { id: "direct", label: "Direct" },
  { id: "online", label: "Online" },
  { id: "modern_trade", label: "Modern Trade" },
];
const SEGMENTS = ["High potential", "At risk", "New", "Loyal", "Inactive"];

export function AudienceStep() {
  const { scheme, patchAudience } = useWizardStore();
  const a = scheme.audience;

  const toggle = (arr: string[], v: string) => arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v];

  return (
    <div className="space-y-5 animate-fade-in">
      <StepHeader
        title="Who is this scheme for?"
        description="Pick the segments, regions, tiers, and channels you want to target."
      />

      <ExampleHint>Tier 1 distributors in North & West regions, with at least 6 months of tenure.</ExampleHint>

      <Card className="p-5 border-border/70">
        <div className="flex items-center gap-2 mb-3">
          <h3 className="text-sm font-semibold text-foreground">Account tiers</h3>
          <HelpHint>Tiers usually reflect annual revenue brackets. You can target one or many.</HelpHint>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {TIERS.map((t) => {
            const sel = a.tiers.includes(t.id);
            return (
              <button key={t.id} onClick={() => patchAudience({ tiers: toggle(a.tiers, t.id) })}
                className={cn(
                  "text-left p-3 rounded-xl border-2 transition-base",
                  sel ? "border-primary bg-primary-soft text-primary" : "border-border bg-card hover:border-primary/40"
                )}>
                <div className="font-semibold text-sm">{t.label}</div>
                <div className="text-xs text-muted-foreground">{t.desc}</div>
              </button>
            );
          })}
        </div>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <Card className="p-5 border-border/70">
          <div className="flex items-center gap-2 mb-3">
            <h3 className="text-sm font-semibold text-foreground">Regions</h3>
            <HelpHint>Geographic targeting. Leave empty to include all regions.</HelpHint>
          </div>
          <div className="flex flex-wrap gap-2">
            {REGIONS.map((r) => {
              const sel = a.regions.includes(r);
              return (
                <button key={r} onClick={() => patchAudience({ regions: toggle(a.regions, r) })}
                  className={cn(
                    "px-3 py-1.5 rounded-full border text-xs font-medium transition-base",
                    sel ? "bg-accent text-accent-foreground border-accent" : "bg-card text-muted-foreground border-border hover:border-accent/40"
                  )}>
                  {r}
                </button>
              );
            })}
          </div>
        </Card>

        <Card className="p-5 border-border/70">
          <div className="flex items-center gap-2 mb-3">
            <h3 className="text-sm font-semibold text-foreground">Channels</h3>
            <HelpHint>Sales channels through which the account transacts.</HelpHint>
          </div>
          <div className="flex flex-wrap gap-2">
            {CHANNELS.map((c) => {
              const sel = a.channels.includes(c.id);
              return (
                <button key={c.id} onClick={() => patchAudience({ channels: toggle(a.channels, c.id) })}
                  className={cn(
                    "px-3 py-1.5 rounded-full border text-xs font-medium transition-base",
                    sel ? "bg-success text-success-foreground border-success" : "bg-card text-muted-foreground border-border hover:border-success/40"
                  )}>
                  {c.label}
                </button>
              );
            })}
          </div>
        </Card>
      </div>

      <Card className="p-5 border-border/70">
        <div className="flex items-center gap-2 mb-3">
          <h3 className="text-sm font-semibold text-foreground">Behavioral segments</h3>
          <HelpHint>Pre-defined behavioral cohorts based on activity and lifecycle stage.</HelpHint>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {SEGMENTS.map((s) => {
            const sel = a.segments.includes(s);
            return (
              <Badge key={s} onClick={() => patchAudience({ segments: toggle(a.segments, s) })}
                className={cn(
                  "cursor-pointer transition-base text-xs py-1 px-3",
                  sel ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground hover:bg-muted"
                )}>{s}</Badge>
            );
          })}
        </div>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label className="text-xs font-medium flex items-center gap-1.5">
            Minimum tenure (months) <HelpHint>How long the account must have been with you to qualify.</HelpHint>
          </Label>
          <Input type="number" value={a.minTenureMonths} onChange={(e) => patchAudience({ minTenureMonths: Number(e.target.value) })} className="bg-card" />
        </div>
        <Card className="p-3 border-border/70 flex items-center gap-3">
          <Switch checked={a.excludeNew} onCheckedChange={(v) => patchAudience({ excludeNew: v })} />
          <div className="flex-1">
            <div className="text-sm font-medium text-foreground">Exclude new accounts (&lt; 60 days)</div>
            <div className="text-xs text-muted-foreground">Prevents schemes from rewarding very recent onboarding.</div>
          </div>
        </Card>
      </div>
    </div>
  );
}
