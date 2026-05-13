import { useWizardStore } from "@/lib/scheme/wizardStore";
import { PayoutMode, Slab } from "@/lib/scheme/payout";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { StepHeader, HelpHint, ExampleHint } from "../HelpHint";
import { Coins, Layers, Banknote, Percent, Wand2, Plus, Trash2, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";
import { nanoid } from "nanoid";

const MODES: { id: PayoutMode; label: string; icon: any; desc: string }[] = [
  { id: "per_unit", label: "Per Unit", icon: Coins, desc: "₹ per litre / unit" },
  { id: "slab", label: "Slab", icon: Layers, desc: "Tiered by achievement" },
  { id: "flat", label: "Flat", icon: Banknote, desc: "Fixed amount" },
  { id: "percentage", label: "Percentage", icon: Percent, desc: "% of revenue" },
  { id: "hybrid", label: "Hybrid", icon: Wand2, desc: "Combine multiple" },
];

export function PayoutStep() {
  const { scheme, patchPayout } = useWizardStore();
  const p = scheme.payout;
  const isHybrid = p.modes.length > 1 || p.modes.includes("hybrid");

  const setMode = (m: PayoutMode) => {
    if (m === "hybrid") {
      patchPayout({ modes: p.modes.length > 1 ? p.modes : ["slab", "per_unit"] });
    } else {
      patchPayout({ modes: [m] });
    }
  };

  const toggleHybridMode = (m: PayoutMode) => {
    if (m === "hybrid") return;
    const has = p.modes.includes(m);
    const next = has ? p.modes.filter((x) => x !== m) : [...p.modes.filter((x) => x !== "hybrid"), m];
    patchPayout({ modes: next.length ? next : [m] });
  };

  const addSlab = () => {
    const last = p.slab.slabs[p.slab.slabs.length - 1];
    const min = last?.max ?? (last ? last.min + 10 : 100);
    patchPayout({ slab: { ...p.slab, slabs: [...p.slab.slabs, { id: nanoid(4), min, max: min + 10, payout: 0 }] } });
  };
  const updateSlab = (id: string, patch: Partial<Slab>) =>
    patchPayout({ slab: { ...p.slab, slabs: p.slab.slabs.map((s) => (s.id === id ? { ...s, ...patch } : s)) } });
  const removeSlab = (id: string) =>
    patchPayout({ slab: { ...p.slab, slabs: p.slab.slabs.filter((s) => s.id !== id) } });

  return (
    <div className="space-y-5 animate-fade-in">
      <StepHeader
        title="How are payouts calculated?"
        description="Pick a mode (or combine multiple). Configure slabs, caps, and conditional bonuses."
      />

      <ExampleHint label="Hybrid example">
        Per-litre incentive of ₹2 + slab bonus: ≥110% achievement → +1.5%, ≥125% → +3%. Capped at ₹50,000 per account.
      </ExampleHint>

      {/* Mode tabs */}
      <Card className="p-2 border-border/70">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
          {MODES.map((m) => {
            const Icon = m.icon;
            const active = m.id === "hybrid" ? isHybrid : p.modes.length === 1 && p.modes[0] === m.id;
            return (
              <button key={m.id} onClick={() => setMode(m.id)}
                className={cn(
                  "rounded-xl p-3 text-left transition-spring border-2",
                  active ? "border-primary bg-primary-soft text-primary shadow-sm" : "border-transparent bg-secondary/40 hover:bg-secondary"
                )}>
                <Icon className={cn("h-4 w-4 mb-1.5", active ? "text-primary" : "text-muted-foreground")} />
                <div className="text-sm font-semibold">{m.label}</div>
                <div className="text-[10px] text-muted-foreground">{m.desc}</div>
              </button>
            );
          })}
        </div>
      </Card>

      {/* Hybrid sub-selector */}
      {isHybrid && (
        <Card className="p-4 border-border/70 bg-gradient-soft">
          <div className="flex items-center gap-2 mb-2">
            <Wand2 className="h-4 w-4 text-primary" />
            <h4 className="text-sm font-semibold text-foreground">Combine modes</h4>
            <HelpHint>Hybrid stacks payouts from each selected mode. Caps apply on the total.</HelpHint>
          </div>
          <div className="flex flex-wrap gap-2">
            {MODES.filter((m) => m.id !== "hybrid").map((m) => (
              <Badge key={m.id} onClick={() => toggleHybridMode(m.id)}
                className={cn(
                  "cursor-pointer text-xs py-1.5 px-3 border-2 transition-base",
                  p.modes.includes(m.id) ? "bg-primary text-primary-foreground border-primary" : "bg-card text-muted-foreground border-border hover:border-primary/40"
                )}>
                {m.label}
              </Badge>
            ))}
          </div>
        </Card>
      )}

      {/* Per-unit config */}
      {p.modes.includes("per_unit") && (
        <Card className="p-5 border-border/70">
          <h4 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
            <Coins className="h-4 w-4 text-primary" /> Per-unit payout
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Field label="Amount per unit" hint="Currency amount paid per qualifying unit.">
              <Input type="number" value={p.perUnit.amount} onChange={(e) => patchPayout({ perUnit: { ...p.perUnit, amount: Number(e.target.value) } })} className="bg-card" />
            </Field>
            <Field label="Unit label" hint="Display label only (litre, case, kg).">
              <Input value={p.perUnit.unitLabel} onChange={(e) => patchPayout({ perUnit: { ...p.perUnit, unitLabel: e.target.value } })} className="bg-card" />
            </Field>
            <Field label="Basis">
              <Select value={p.perUnit.basis} onValueChange={(v) => patchPayout({ perUnit: { ...p.perUnit, basis: v as any } })}>
                <SelectTrigger className="bg-card"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="volume">Volume</SelectItem>
                  <SelectItem value="orders">Orders</SelectItem>
                </SelectContent>
              </Select>
            </Field>
          </div>
        </Card>
      )}

      {/* Slab config */}
      {p.modes.includes("slab") && (
        <Card className="p-5 border-border/70">
          <div className="flex items-center justify-between mb-3">
            <h4 className="text-sm font-semibold text-foreground flex items-center gap-2">
              <Layers className="h-4 w-4 text-primary" /> Slab payout
              <HelpHint>Each slab fires when the metric falls within [min, max). The last slab's max can be left empty for "and above".</HelpHint>
            </h4>
            <Button size="sm" variant="outline" onClick={addSlab}><Plus className="h-3.5 w-3.5 mr-1" /> Add slab</Button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
            <Field label="Slab metric (basis)">
              <Select value={p.slab.basis} onValueChange={(v) => patchPayout({ slab: { ...p.slab, basis: v as any } })}>
                <SelectTrigger className="bg-card"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="achievement_pct">Achievement %</SelectItem>
                  <SelectItem value="growth_pct">Growth %</SelectItem>
                  <SelectItem value="volume">Volume</SelectItem>
                  <SelectItem value="revenue">Revenue</SelectItem>
                </SelectContent>
              </Select>
            </Field>
            <Field label="Payout type">
              <Select value={p.slab.payoutType} onValueChange={(v) => patchPayout({ slab: { ...p.slab, payoutType: v as any } })}>
                <SelectTrigger className="bg-card"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="percentage">Percentage of revenue</SelectItem>
                  <SelectItem value="amount">Flat amount</SelectItem>
                </SelectContent>
              </Select>
            </Field>
          </div>

          <div className="rounded-xl border bg-card overflow-hidden">
            <div className="grid grid-cols-12 gap-2 px-3 py-2 bg-secondary/60 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              <div className="col-span-1">#</div>
              <div className="col-span-3">Min</div>
              <div className="col-span-3">Max</div>
              <div className="col-span-4">Payout {p.slab.payoutType === "percentage" ? "(%)" : "($)"}</div>
              <div className="col-span-1" />
            </div>
            {p.slab.slabs.map((s, i) => (
              <div key={s.id} className="grid grid-cols-12 gap-2 px-3 py-2 items-center border-t">
                <div className="col-span-1 text-xs font-medium text-muted-foreground">{i + 1}</div>
                <Input type="number" value={s.min} onChange={(e) => updateSlab(s.id, { min: Number(e.target.value) })} className="col-span-3 h-8 bg-card" />
                <Input type="number" value={s.max ?? ""} placeholder="∞" onChange={(e) => updateSlab(s.id, { max: e.target.value === "" ? null : Number(e.target.value) })} className="col-span-3 h-8 bg-card" />
                <Input type="number" value={s.payout} onChange={(e) => updateSlab(s.id, { payout: Number(e.target.value) })} className="col-span-4 h-8 bg-card" />
                <Button size="icon" variant="ghost" className="col-span-1 h-7 w-7 text-muted-foreground hover:text-destructive" onClick={() => removeSlab(s.id)}>
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            ))}
          </div>

          {/* Visual slab preview */}
          <div className="mt-4 space-y-1.5">
            {p.slab.slabs.map((s, i) => {
              const widthPct = ((i + 1) / p.slab.slabs.length) * 100;
              return (
                <div key={s.id} className="flex items-center gap-2">
                  <div className="text-[10px] text-muted-foreground w-24 shrink-0">
                    {s.min}{s.max !== null ? `–${s.max}` : "+"}
                  </div>
                  <div className="flex-1 h-5 rounded-md bg-secondary overflow-hidden relative">
                    <div className="h-full bg-gradient-primary rounded-md transition-all" style={{ width: `${widthPct}%` }} />
                    <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] font-semibold text-foreground">
                      {s.payout}{p.slab.payoutType === "percentage" ? "%" : ""}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      )}

      {/* Flat */}
      {p.modes.includes("flat") && (
        <Card className="p-5 border-border/70">
          <h4 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
            <Banknote className="h-4 w-4 text-primary" /> Flat payout
          </h4>
          <Field label="Flat amount per qualified account">
            <Input type="number" value={p.flat.amount} onChange={(e) => patchPayout({ flat: { amount: Number(e.target.value) } })} className="bg-card max-w-xs" />
          </Field>
        </Card>
      )}

      {/* Percentage */}
      {p.modes.includes("percentage") && (
        <Card className="p-5 border-border/70">
          <h4 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
            <Percent className="h-4 w-4 text-primary" /> Percentage payout
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Field label="Rate (%)">
              <Input type="number" value={p.percentage.rate} onChange={(e) => patchPayout({ percentage: { ...p.percentage, rate: Number(e.target.value) } })} className="bg-card" />
            </Field>
            <Field label="Basis">
              <Select value={p.percentage.basis} onValueChange={(v) => patchPayout({ percentage: { ...p.percentage, basis: v as any } })}>
                <SelectTrigger className="bg-card"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="revenue">Total revenue</SelectItem>
                  <SelectItem value="incremental_revenue">Incremental revenue only</SelectItem>
                </SelectContent>
              </Select>
            </Field>
          </div>
        </Card>
      )}

      {/* Caps */}
      <Card className="p-5 border-border/70">
        <h4 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-warning" /> Capping
          <HelpHint>Caps protect you from overpayment. Apply per-account or per-volume.</HelpHint>
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <Field label="Max payout / account">
            <Input type="number" value={p.caps.maxPayoutPerAccount ?? ""} placeholder="—" onChange={(e) => patchPayout({ caps: { ...p.caps, maxPayoutPerAccount: e.target.value === "" ? null : Number(e.target.value) } })} className="bg-card" />
          </Field>
          <Field label="Min payout / account">
            <Input type="number" value={p.caps.minPayoutPerAccount ?? ""} placeholder="—" onChange={(e) => patchPayout({ caps: { ...p.caps, minPayoutPerAccount: e.target.value === "" ? null : Number(e.target.value) } })} className="bg-card" />
          </Field>
          <Field label="Max volume / account">
            <Input type="number" value={p.caps.maxVolumePerAccount ?? ""} placeholder="—" onChange={(e) => patchPayout({ caps: { ...p.caps, maxVolumePerAccount: e.target.value === "" ? null : Number(e.target.value) } })} className="bg-card" />
          </Field>
          <Field label="Total budget cap">
            <Input type="number" value={p.caps.totalBudget ?? ""} placeholder="—" onChange={(e) => patchPayout({ caps: { ...p.caps, totalBudget: e.target.value === "" ? null : Number(e.target.value) } })} className="bg-card" />
          </Field>
        </div>
      </Card>

      {/* Conditional */}
      <Card className="p-5 border-border/70">
        <h4 className="text-sm font-semibold text-foreground mb-3">Conditional payouts</h4>
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <Switch checked={p.conditional.onlyIfQualified} onCheckedChange={(v) => patchPayout({ conditional: { ...p.conditional, onlyIfQualified: v } })} />
            <div>
              <Label className="text-sm font-medium">Pay only if qualification rules are met</Label>
              <div className="text-xs text-muted-foreground">Recommended. Otherwise unqualified accounts also receive payout.</div>
            </div>
          </div>
          <Field label="Top-performer bonus (%)" hint="Extra % bonus for accounts in the top 20% by revenue.">
            <Input type="number" value={p.conditional.bonusIfTopPerformer} onChange={(e) => patchPayout({ conditional: { ...p.conditional, bonusIfTopPerformer: Number(e.target.value) } })} className="bg-card max-w-xs" />
          </Field>
        </div>
      </Card>
    </div>
  );
}

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label className="text-xs font-medium flex items-center gap-1.5">
        {label} {hint && <HelpHint>{hint}</HelpHint>}
      </Label>
      {children}
    </div>
  );
}
