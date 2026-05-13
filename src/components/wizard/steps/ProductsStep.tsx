import { useWizardStore } from "@/lib/scheme/wizardStore";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { StepHeader, HelpHint, ExampleHint } from "../HelpHint";
import { cn } from "@/lib/utils";
import { Package, Tag, Layers, Globe } from "lucide-react";

const SCOPES = [
  { id: "all", label: "All products", desc: "Scheme applies to every SKU.", icon: Globe },
  { id: "brands", label: "Specific brands", desc: "Pick one or more brands.", icon: Tag },
  { id: "skus", label: "Specific SKUs", desc: "Pick individual SKUs.", icon: Package },
  { id: "categories", label: "Categories", desc: "By product category.", icon: Layers },
] as const;

const ITEMS_BY_SCOPE: Record<string, { id: string; label: string }[]> = {
  brands: [
    { id: "aurora", label: "Brand Aurora" }, { id: "nova", label: "Brand Nova" },
    { id: "vertex", label: "Brand Vertex" }, { id: "pulse", label: "Brand Pulse" },
  ],
  skus: [
    { id: "sku-001", label: "SKU-001 · 500ml" }, { id: "sku-002", label: "SKU-002 · 1L" },
    { id: "sku-003", label: "SKU-003 · 2L" }, { id: "sku-004", label: "SKU-004 · 5L" },
  ],
  categories: [
    { id: "premium", label: "Premium" }, { id: "mass", label: "Mass" },
    { id: "value", label: "Value" }, { id: "specialty", label: "Specialty" },
  ],
  all: [],
};

export function ProductsStep() {
  const { scheme, patchProducts } = useWizardStore();
  const p = scheme.products;
  const items = ITEMS_BY_SCOPE[p.scope] ?? [];
  const toggle = (v: string) => patchProducts({ items: p.items.includes(v) ? p.items.filter((x) => x !== v) : [...p.items, v] });

  return (
    <div className="space-y-5 animate-fade-in">
      <StepHeader title="Which products are eligible?" description="Choose the scope and pick the specific items the scheme applies to." />
      <ExampleHint>Brand Aurora and Brand Nova, excluding items already on a promotion.</ExampleHint>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {SCOPES.map((s) => {
          const Icon = s.icon;
          const sel = p.scope === s.id;
          return (
            <button key={s.id} onClick={() => patchProducts({ scope: s.id, items: [] })}
              className={cn(
                "text-left rounded-xl border-2 p-3 transition-base",
                sel ? "border-primary bg-primary-soft" : "border-border bg-card hover:border-primary/40"
              )}>
              <Icon className={cn("h-5 w-5 mb-2", sel ? "text-primary" : "text-muted-foreground")} />
              <div className="text-sm font-semibold text-foreground">{s.label}</div>
              <div className="text-[11px] text-muted-foreground mt-0.5">{s.desc}</div>
            </button>
          );
        })}
      </div>

      {items.length > 0 && (
        <Card className="p-5 border-border/70">
          <div className="flex items-center gap-2 mb-3">
            <h3 className="text-sm font-semibold text-foreground capitalize">{p.scope} selection</h3>
            <HelpHint>Pick the specific items for this scheme. You can add more later.</HelpHint>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
            {items.map((it) => {
              const sel = p.items.includes(it.id);
              return (
                <button key={it.id} onClick={() => toggle(it.id)}
                  className={cn(
                    "text-left p-3 rounded-lg border-2 transition-base",
                    sel ? "border-primary bg-primary-soft text-primary" : "border-border bg-card hover:border-primary/40"
                  )}>
                  <div className="text-sm font-medium">{it.label}</div>
                </button>
              );
            })}
          </div>
        </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <Card className="p-3 border-border/70 flex items-center gap-3">
          <Switch checked={p.excludePromo} onCheckedChange={(v) => patchProducts({ excludePromo: v })} />
          <div>
            <Label className="text-sm font-medium">Exclude items on active promotion</Label>
            <div className="text-xs text-muted-foreground">Prevents stacking with consumer promos.</div>
          </div>
        </Card>
        <Card className="p-3 border-border/70 flex items-center gap-3">
          <Switch checked={p.newLaunchOnly} onCheckedChange={(v) => patchProducts({ newLaunchOnly: v })} />
          <div>
            <Label className="text-sm font-medium">New launches only</Label>
            <div className="text-xs text-muted-foreground">Restrict to SKUs launched in the last 90 days.</div>
          </div>
        </Card>
      </div>

      <Card className="p-3 border-border/70 bg-secondary/30">
        <div className="flex flex-wrap gap-1.5">
          <span className="text-xs text-muted-foreground mr-1">Selection:</span>
          {p.items.length === 0 && p.scope !== "all" && <span className="text-xs italic text-muted-foreground">none</span>}
          {p.scope === "all" && <Badge className="bg-primary text-primary-foreground border-0">All products</Badge>}
          {p.items.map((id) => (
            <Badge key={id} variant="secondary" className="bg-primary-soft text-primary border-0">{id}</Badge>
          ))}
        </div>
      </Card>
    </div>
  );
}
