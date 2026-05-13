import type { BlockTypeDef } from "./types";

// Library of block types. Each block exposes its own configurable fields.
// NOTE: We intentionally do NOT define scheme types (growth, slab, etc).
// The user composes any scheme by combining and configuring these blocks.

export const BLOCK_LIBRARY: BlockTypeDef[] = [
  {
    category: "qualification",
    name: "Qualification Criteria",
    description: "Define who is eligible — minimum thresholds, history, status.",
    icon: "Filter",
    accent: "primary",
    fields: [
      { id: "metric", label: "Qualifying Metric", type: "select", options: [
        { label: "Revenue", value: "revenue" },
        { label: "Volume / Units", value: "volume" },
        { label: "Order Count", value: "orders" },
        { label: "Active Days", value: "active_days" },
      ], defaultValue: "revenue" },
      { id: "operator", label: "Condition", type: "operator", defaultValue: ">=" },
      { id: "threshold", label: "Threshold", type: "number", placeholder: "e.g. 50000", defaultValue: 50000 },
      { id: "lookback", label: "Lookback Window (days)", type: "number", defaultValue: 90 },
      { id: "active_only", label: "Active accounts only", type: "boolean", defaultValue: true },
    ],
  },
  {
    category: "base_reference",
    name: "Base Reference Logic",
    description: "Choose what to compare performance against.",
    icon: "GitCompareArrows",
    accent: "accent",
    fields: [
      { id: "reference", label: "Reference Type", type: "select", options: [
        { label: "Same period last year", value: "yoy" },
        { label: "Previous period", value: "prev_period" },
        { label: "Rolling average", value: "rolling_avg" },
        { label: "Fixed baseline", value: "fixed" },
        { label: "Best-of N periods", value: "best_of" },
      ], defaultValue: "yoy" },
      { id: "window", label: "Window (months)", type: "number", defaultValue: 3 },
      { id: "fixed_value", label: "Fixed baseline value", type: "currency", placeholder: "Optional" },
      { id: "exclude_outliers", label: "Exclude outliers", type: "boolean", defaultValue: false },
    ],
  },
  {
    category: "audience",
    name: "Target Audience",
    description: "Segment by region, tier, channel, or any custom dimension.",
    icon: "Users",
    accent: "violet",
    fields: [
      { id: "segments", label: "Segments", type: "multiselect", options: [
        { label: "Tier 1", value: "tier1" }, { label: "Tier 2", value: "tier2" },
        { label: "Tier 3", value: "tier3" }, { label: "Distributors", value: "distributors" },
        { label: "Direct", value: "direct" }, { label: "Online", value: "online" },
      ], defaultValue: ["tier1", "tier2"] },
      { id: "regions", label: "Regions", type: "multiselect", options: [
        { label: "North", value: "n" }, { label: "South", value: "s" },
        { label: "East", value: "e" }, { label: "West", value: "w" }, { label: "Central", value: "c" },
      ], defaultValue: ["n", "s", "e", "w"] },
      { id: "min_tenure_months", label: "Min tenure (months)", type: "number", defaultValue: 0 },
    ],
  },
  {
    category: "products",
    name: "Product Selection",
    description: "Pick which SKUs, brands, or categories the scheme applies to.",
    icon: "Package",
    accent: "teal",
    fields: [
      { id: "scope", label: "Scope", type: "select", options: [
        { label: "All products", value: "all" },
        { label: "Specific brands", value: "brands" },
        { label: "Specific SKUs", value: "skus" },
        { label: "Categories", value: "categories" },
      ], defaultValue: "brands" },
      { id: "items", label: "Items", type: "multiselect", options: [
        { label: "Brand Aurora", value: "aurora" }, { label: "Brand Nova", value: "nova" },
        { label: "Brand Vertex", value: "vertex" }, { label: "Brand Pulse", value: "pulse" },
      ], defaultValue: ["aurora", "nova"] },
      { id: "exclude_promo", label: "Exclude items already on promo", type: "boolean", defaultValue: true },
    ],
  },
  {
    category: "payout",
    name: "Payout Logic",
    description: "How payouts are calculated — rate, tiers, formula.",
    icon: "Coins",
    accent: "success",
    fields: [
      { id: "mode", label: "Payout Mode", type: "select", options: [
        { label: "Flat percentage", value: "flat_pct" },
        { label: "Tiered (slab)", value: "tiered" },
        { label: "Per-unit amount", value: "per_unit" },
        { label: "Custom formula", value: "formula" },
      ], defaultValue: "tiered" },
      { id: "flat_rate", label: "Flat rate (%)", type: "percent", defaultValue: 2 },
      { id: "tiers", label: "Tiers (achievement % → payout %)", type: "textarea",
        placeholder: "100→2\n110→3\n125→5", defaultValue: "100→2\n110→3\n125→5" },
      { id: "per_unit_amount", label: "Per-unit amount", type: "currency", defaultValue: 10 },
      { id: "formula", label: "Custom formula", type: "text",
        placeholder: "e.g. (achievement - base) * 0.04", helper: "Use achievement, base, units" },
    ],
  },
  {
    category: "constraints",
    name: "Constraints",
    description: "Caps, floors, and budget guardrails.",
    icon: "ShieldCheck",
    accent: "warning",
    fields: [
      { id: "max_payout_per_account", label: "Max payout per account", type: "currency", defaultValue: 50000 },
      { id: "min_payout_per_account", label: "Min payout per account", type: "currency", defaultValue: 0 },
      { id: "total_budget", label: "Total budget cap", type: "currency", defaultValue: 1000000 },
      { id: "stop_at_budget", label: "Stop accruals when budget hit", type: "boolean", defaultValue: true },
    ],
  },
  {
    category: "modifiers",
    name: "Advanced Modifiers",
    description: "Boosters, decays, seasonality, and stacking rules.",
    icon: "Sparkles",
    accent: "pink",
    fields: [
      { id: "early_bird_boost", label: "Early-bird boost (%)", type: "percent", defaultValue: 0 },
      { id: "early_bird_days", label: "Early-bird window (days)", type: "number", defaultValue: 14 },
      { id: "decay_after_days", label: "Decay after (days)", type: "number", defaultValue: 60 },
      { id: "seasonality", label: "Seasonality multiplier", type: "range", min: 0.5, max: 2, step: 0.1, defaultValue: 1 },
      { id: "stack_with_other", label: "Allow stacking with other schemes", type: "boolean", defaultValue: false },
    ],
  },
  {
    category: "custom",
    name: "Custom Block",
    description: "Define your own fields for any logic not covered above.",
    icon: "Wand2",
    accent: "slate",
    fields: [], // user defines fields at runtime
  },
];

export function getBlockType(category: string) {
  return BLOCK_LIBRARY.find((b) => b.category === category)!;
}
