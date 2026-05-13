import { create } from "zustand";
import { nanoid } from "nanoid";
import type { Scheme, SchemeBlock, BlockCategory } from "./types";
import { BLOCK_LIBRARY, getBlockType } from "./blocks";

function defaultsFor(category: BlockCategory): Record<string, any> {
  const def = getBlockType(category);
  const v: Record<string, any> = {};
  for (const f of def.fields) v[f.id] = f.defaultValue ?? "";
  return v;
}

export function makeBlock(category: BlockCategory): SchemeBlock {
  const def = getBlockType(category);
  return {
    id: nanoid(8),
    category,
    title: def.name,
    values: defaultsFor(category),
    enabled: true,
    customFields: category === "custom" ? [] : undefined,
  };
}

const TEMPLATES: Scheme[] = [
  {
    id: "tpl-q4-accelerator",
    name: "Q4 Channel Accelerator",
    description: "Tiered payout for Tier 1 distributors hitting YoY growth on hero brands.",
    status: "active",
    createdAt: "2025-01-04",
    updatedAt: "2025-03-12",
    tags: ["channel", "growth", "Q4"],
    blocks: [
      { ...makeBlock("qualification"), values: { metric: "revenue", operator: ">=", threshold: 75000, lookback: 90, active_only: true } },
      { ...makeBlock("base_reference"), values: { reference: "yoy", window: 3, fixed_value: "", exclude_outliers: true } },
      { ...makeBlock("audience"), values: { segments: ["tier1", "distributors"], regions: ["n", "s", "w"], min_tenure_months: 6 } },
      { ...makeBlock("products"), values: { scope: "brands", items: ["aurora", "nova"], exclude_promo: true } },
      { ...makeBlock("payout"), values: { mode: "tiered", flat_rate: 2, tiers: "100→2\n110→3.5\n125→5", per_unit_amount: 10, formula: "" } },
      { ...makeBlock("constraints"), values: { max_payout_per_account: 80000, min_payout_per_account: 0, total_budget: 2500000, stop_at_budget: true } },
    ],
  },
  {
    id: "tpl-newprod-launch",
    name: "New Product Launch Booster",
    description: "Per-unit incentive with early-bird boost on Vertex line for direct accounts.",
    status: "draft",
    createdAt: "2025-02-18",
    updatedAt: "2025-03-22",
    tags: ["launch", "per-unit"],
    blocks: [
      { ...makeBlock("qualification"), values: { metric: "orders", operator: ">=", threshold: 5, lookback: 60, active_only: true } },
      { ...makeBlock("audience"), values: { segments: ["direct", "online"], regions: ["n", "s", "e", "w", "c"], min_tenure_months: 0 } },
      { ...makeBlock("products"), values: { scope: "brands", items: ["vertex"], exclude_promo: false } },
      { ...makeBlock("payout"), values: { mode: "per_unit", flat_rate: 0, tiers: "", per_unit_amount: 25, formula: "" } },
      { ...makeBlock("modifiers"), values: { early_bird_boost: 15, early_bird_days: 21, decay_after_days: 45, seasonality: 1.1, stack_with_other: true } },
      { ...makeBlock("constraints"), values: { max_payout_per_account: 40000, min_payout_per_account: 100, total_budget: 1200000, stop_at_budget: true } },
    ],
  },
  {
    id: "tpl-loyalty-retention",
    name: "Tier 2 Loyalty Retention",
    description: "Flat % rebate for tenured Tier 2 accounts to drive retention.",
    status: "active",
    createdAt: "2024-11-10",
    updatedAt: "2025-02-01",
    tags: ["retention", "flat"],
    blocks: [
      { ...makeBlock("qualification"), values: { metric: "active_days", operator: ">=", threshold: 180, lookback: 365, active_only: true } },
      { ...makeBlock("audience"), values: { segments: ["tier2"], regions: ["n", "s", "e", "w"], min_tenure_months: 12 } },
      { ...makeBlock("payout"), values: { mode: "flat_pct", flat_rate: 1.5, tiers: "", per_unit_amount: 0, formula: "" } },
      { ...makeBlock("constraints"), values: { max_payout_per_account: 25000, min_payout_per_account: 250, total_budget: 800000, stop_at_budget: false } },
    ],
  },
];

const HISTORICAL: Scheme[] = [
  {
    id: "h-fy24-q1",
    name: "FY24 Q1 Volume Drive",
    description: "Volume-based slab scheme for distributors.",
    status: "archived",
    createdAt: "2024-01-05", updatedAt: "2024-04-10", tags: ["volume", "slab"],
    blocks: [
      { ...makeBlock("qualification"), values: { metric: "volume", operator: ">=", threshold: 1200, lookback: 90, active_only: true } },
      { ...makeBlock("payout"), values: { mode: "tiered", flat_rate: 0, tiers: "100→1.5\n115→3\n130→4.5", per_unit_amount: 0, formula: "" } },
      { ...makeBlock("constraints"), values: { max_payout_per_account: 60000, min_payout_per_account: 0, total_budget: 1800000, stop_at_budget: true } },
    ],
  },
  {
    id: "h-fy24-monsoon",
    name: "FY24 Monsoon Push",
    description: "Seasonal modifier-heavy scheme on Pulse line.",
    status: "archived",
    createdAt: "2024-06-15", updatedAt: "2024-09-30", tags: ["seasonal"],
    blocks: [
      { ...makeBlock("products"), values: { scope: "brands", items: ["pulse"], exclude_promo: false } },
      { ...makeBlock("payout"), values: { mode: "flat_pct", flat_rate: 2.5, tiers: "", per_unit_amount: 0, formula: "" } },
      { ...makeBlock("modifiers"), values: { early_bird_boost: 10, early_bird_days: 14, decay_after_days: 60, seasonality: 1.3, stack_with_other: false } },
    ],
  },
];

interface SchemeStore {
  schemes: Scheme[];
  templates: Scheme[];
  historical: Scheme[];
  current: Scheme;
  setCurrent: (s: Scheme) => void;
  updateCurrent: (patch: Partial<Scheme>) => void;
  addBlock: (category: BlockCategory) => void;
  removeBlock: (blockId: string) => void;
  updateBlock: (blockId: string, patch: Partial<SchemeBlock>) => void;
  reorderBlocks: (ids: string[]) => void;
  saveCurrent: () => void;
  newScheme: () => void;
  loadFromTemplate: (templateId: string) => void;
}

function blankScheme(): Scheme {
  return {
    id: nanoid(10),
    name: "Untitled Scheme",
    description: "",
    status: "draft",
    createdAt: new Date().toISOString().slice(0, 10),
    updatedAt: new Date().toISOString().slice(0, 10),
    blocks: [makeBlock("qualification"), makeBlock("payout")],
    tags: [],
  };
}

export const useSchemeStore = create<SchemeStore>((set, get) => ({
  schemes: [],
  templates: TEMPLATES,
  historical: HISTORICAL,
  current: blankScheme(),
  setCurrent: (s) => set({ current: s }),
  updateCurrent: (patch) => set({ current: { ...get().current, ...patch, updatedAt: new Date().toISOString().slice(0, 10) } }),
  addBlock: (category) => {
    const c = get().current;
    set({ current: { ...c, blocks: [...c.blocks, makeBlock(category)] } });
  },
  removeBlock: (blockId) => {
    const c = get().current;
    set({ current: { ...c, blocks: c.blocks.filter((b) => b.id !== blockId) } });
  },
  updateBlock: (blockId, patch) => {
    const c = get().current;
    set({ current: { ...c, blocks: c.blocks.map((b) => (b.id === blockId ? { ...b, ...patch } : b)) } });
  },
  reorderBlocks: (ids) => {
    const c = get().current;
    const map = new Map(c.blocks.map((b) => [b.id, b]));
    set({ current: { ...c, blocks: ids.map((id) => map.get(id)!).filter(Boolean) } });
  },
  saveCurrent: () => {
    const c = get().current;
    const exists = get().schemes.find((s) => s.id === c.id);
    set({
      schemes: exists ? get().schemes.map((s) => (s.id === c.id ? c : s)) : [c, ...get().schemes],
    });
  },
  newScheme: () => set({ current: blankScheme() }),
  loadFromTemplate: (templateId) => {
    const t = get().templates.find((x) => x.id === templateId);
    if (!t) return;
    set({ current: { ...t, id: nanoid(10), name: `${t.name} (copy)`, status: "draft" } });
  },
}));

export { BLOCK_LIBRARY };
