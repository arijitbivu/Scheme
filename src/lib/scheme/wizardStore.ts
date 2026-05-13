import { create } from "zustand";
import { nanoid } from "nanoid";
import { defaultRule, Rule, ruleToString, countConditions, evaluate, makeCondition } from "./rules";
import { defaultPayoutConfig, PayoutConfig, calculatePayout, AccountInput } from "./payout";

export type Objective = "growth" | "volume" | "liquidation" | "custom" | null;

export interface AudienceConfig {
  segments: string[];
  regions: string[];
  tiers: string[];
  channels: string[];
  minTenureMonths: number;
  excludeNew: boolean;
}

export interface ProductConfig {
  scope: "all" | "brands" | "skus" | "categories";
  items: string[];
  excludePromo: boolean;
  newLaunchOnly: boolean;
}

export interface ConstraintConfig {
  totalBudget: number;
  stopAtBudget: boolean;
  durationDays: number;
  startDate: string;
  maxAccountsCount: number | null;
  approvalRequired: boolean;
}

export interface WizardScheme {
  id: string;
  name: string;
  description: string;
  objective: Objective;
  qualification: Rule;
  audience: AudienceConfig;
  products: ProductConfig;
  payout: PayoutConfig;
  constraints: ConstraintConfig;
  status: "draft" | "active" | "archived";
  createdAt: string;
  updatedAt: string;
  tags: string[];
}

function blank(): WizardScheme {
  return {
    id: nanoid(10),
    name: "Untitled Scheme",
    description: "",
    objective: null,
    qualification: defaultRule(),
    audience: { segments: [], regions: [], tiers: ["tier1"], channels: ["distributor"], minTenureMonths: 0, excludeNew: false },
    products: { scope: "brands", items: ["aurora"], excludePromo: true, newLaunchOnly: false },
    payout: defaultPayoutConfig(),
    constraints: { totalBudget: 1000000, stopAtBudget: true, durationDays: 90, startDate: new Date().toISOString().slice(0, 10), maxAccountsCount: null, approvalRequired: true },
    status: "draft",
    createdAt: new Date().toISOString().slice(0, 10),
    updatedAt: new Date().toISOString().slice(0, 10),
    tags: [],
  };
}

export interface WizardState {
  step: number;
  scheme: WizardScheme;
  saved: WizardScheme[];
  setStep: (s: number) => void;
  next: () => void;
  prev: () => void;
  reset: () => void;
  update: <K extends keyof WizardScheme>(key: K, value: WizardScheme[K]) => void;
  patchAudience: (p: Partial<AudienceConfig>) => void;
  patchProducts: (p: Partial<ProductConfig>) => void;
  patchPayout: (p: Partial<PayoutConfig>) => void;
  patchConstraints: (p: Partial<ConstraintConfig>) => void;
  setQualification: (r: Rule) => void;
  save: () => void;
}

export const useWizardStore = create<WizardState>((set, get) => ({
  step: 0,
  scheme: blank(),
  saved: [],
  setStep: (s) => set({ step: Math.max(0, Math.min(6, s)) }),
  next: () => set({ step: Math.min(6, get().step + 1) }),
  prev: () => set({ step: Math.max(0, get().step - 1) }),
  reset: () => set({ scheme: blank(), step: 0 }),
  update: (k, v) => set({ scheme: { ...get().scheme, [k]: v, updatedAt: new Date().toISOString().slice(0, 10) } }),
  patchAudience: (p) => set({ scheme: { ...get().scheme, audience: { ...get().scheme.audience, ...p } } }),
  patchProducts: (p) => set({ scheme: { ...get().scheme, products: { ...get().scheme.products, ...p } } }),
  patchPayout: (p) => set({ scheme: { ...get().scheme, payout: { ...get().scheme.payout, ...p } } }),
  patchConstraints: (p) => set({ scheme: { ...get().scheme, constraints: { ...get().scheme.constraints, ...p } } }),
  setQualification: (r) => set({ scheme: { ...get().scheme, qualification: r } }),
  save: () => {
    const cur = get().scheme;
    const exists = get().saved.find((s) => s.id === cur.id);
    set({ saved: exists ? get().saved.map((s) => (s.id === cur.id ? cur : s)) : [cur, ...get().saved] });
  },
}));

// ---- Mock data + simulation for the wizard scheme ----

export interface AccountRow extends AccountInput {
  id: string;
  name: string;
  region: string;
  tier: string;
  channel: string;
}

function rng(seed: number) { return () => { const x = Math.sin(seed++) * 10000; return x - Math.floor(x); }; }

export function mockAccounts(count = 200): AccountRow[] {
  const rand = rng(42);
  const regions = ["North", "South", "East", "West", "Central"];
  const tiers = ["tier1", "tier2", "tier3"];
  const channels = ["distributor", "direct", "online"];
  const out: AccountRow[] = [];
  for (let i = 0; i < count; i++) {
    const revenue = Math.round(20000 + rand() * 480000);
    out.push({
      id: `acc-${i}`,
      name: `Account ${i + 1}`,
      region: regions[Math.floor(rand() * regions.length)],
      tier: tiers[Math.floor(rand() * tiers.length)],
      channel: channels[Math.floor(rand() * channels.length)],
      revenue,
      volume: Math.round(50 + rand() * 2500),
      achievement_pct: Math.round(60 + rand() * 90),
      growth_pct: Math.round(-10 + rand() * 60),
      qualified: false,
      topPerformer: false,
    });
  }
  // Mark top performers (top 20% by revenue)
  const sorted = [...out].sort((a, b) => b.revenue - a.revenue);
  const topCutoff = sorted[Math.floor(sorted.length * 0.2)].revenue;
  out.forEach((a) => { a.topPerformer = a.revenue >= topCutoff; });
  return out;
}

export interface SimResult {
  qualifiedCount: number;
  totalCount: number;
  totalPayout: number;
  totalRevenue: number;
  incrementalRevenue: number;
  upliftPct: number;
  roi: number;
  budgetUtilization: number;
  riskScore: number; // 0-100
  scenarios: { label: string; payout: number; uplift: number; roi: number }[];
  monthly: { month: string; baseline: number; forecast: number; payout: number }[];
  topContributors: { name: string; payout: number; revenue: number }[];
  segmentBreakdown: { segment: string; accounts: number; payout: number; share: number }[];
}

export function simulateWizard(scheme: WizardScheme, accounts: AccountRow[] = mockAccounts()): SimResult {
  const evald = accounts.map((a) => ({ ...a, qualified: evaluate(scheme.qualification, a as any) }));
  const payouts = evald.map((a) => ({ acc: a, ...calculatePayout(scheme.payout, a) }));

  let totalPayout = payouts.reduce((s, p) => s + p.payout, 0);
  const budget = scheme.constraints.totalBudget || 0;
  if (budget && scheme.constraints.stopAtBudget && totalPayout > budget) totalPayout = budget;

  const qualifiedCount = evald.filter((a) => a.qualified).length;
  const totalRevenue = evald.reduce((s, a) => s + a.revenue, 0);
  const upliftPct = 4 + (qualifiedCount / Math.max(evald.length, 1)) * 18;
  const incrementalRevenue = totalRevenue * (upliftPct / 100);
  const roi = (incrementalRevenue - totalPayout) / Math.max(totalPayout, 1);
  const budgetUtilization = budget ? totalPayout / budget : 0;

  // Risk: high if no constraints, very high budget util, no audience, etc.
  let risk = 20;
  if (!budget) risk += 30;
  if (budgetUtilization > 0.95) risk += 25;
  if (qualifiedCount / evald.length < 0.2) risk += 15;
  if (scheme.audience.segments.length === 0 && scheme.audience.regions.length === 0) risk += 10;
  if (countConditions(scheme.qualification) === 0) risk += 20;
  risk = Math.min(100, risk);

  const scenarios = [
    { label: "Worst case", payout: Math.round(totalPayout * 1.15), uplift: Math.max(0, upliftPct - 6), roi: roi * 0.6 },
    { label: "Expected", payout: Math.round(totalPayout), uplift: Math.round(upliftPct * 10) / 10, roi: Math.round(roi * 10) / 10 },
    { label: "Best case", payout: Math.round(totalPayout * 0.92), uplift: upliftPct + 8, roi: roi * 1.4 },
  ];

  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"];
  const monthly = months.map((m, i) => {
    const factor = 0.85 + (i / months.length) * 0.5;
    const baseline = (totalRevenue / months.length) * factor;
    return {
      month: m,
      baseline: Math.round(baseline),
      forecast: Math.round(baseline * (1 + upliftPct / 100)),
      payout: Math.round(totalPayout / months.length),
    };
  });

  const topContributors = [...payouts]
    .sort((a, b) => b.payout - a.payout)
    .slice(0, 5)
    .map((p) => ({ name: p.acc.name, payout: p.payout, revenue: p.acc.revenue }));

  const segMap = new Map<string, { accounts: number; payout: number }>();
  payouts.forEach((p) => {
    if (!p.acc.qualified) return;
    const k = p.acc.tier;
    const cur = segMap.get(k) ?? { accounts: 0, payout: 0 };
    cur.accounts++; cur.payout += p.payout;
    segMap.set(k, cur);
  });
  const segmentBreakdown = Array.from(segMap.entries()).map(([segment, v]) => ({
    segment, accounts: v.accounts, payout: v.payout, share: v.payout / Math.max(totalPayout, 1),
  }));

  return {
    qualifiedCount, totalCount: evald.length,
    totalPayout: Math.round(totalPayout),
    totalRevenue: Math.round(totalRevenue),
    incrementalRevenue: Math.round(incrementalRevenue),
    upliftPct: Math.round(upliftPct * 10) / 10,
    roi: Math.round(roi * 10) / 10,
    budgetUtilization: Math.round(budgetUtilization * 100) / 100,
    riskScore: risk,
    scenarios, monthly, topContributors, segmentBreakdown,
  };
}

// ---- Past schemes for comparison + recommendations ----

export interface PastScheme {
  id: string;
  name: string;
  objective: Objective;
  ranAt: string;
  achievedGrowthPct: number;
  budgetUsedPct: number;
  roi: number;
  qualifiedCount: number;
  signature: { hasSlabs: boolean; hasCaps: boolean; payoutModes: string[]; tiers: string[] };
}

export const PAST_SCHEMES: PastScheme[] = [
  { id: "p1", name: "FY24 Q1 Volume Drive", objective: "volume", ranAt: "2024-01", achievedGrowthPct: 18.4, budgetUsedPct: 92, roi: 4.2, qualifiedCount: 612, signature: { hasSlabs: true, hasCaps: true, payoutModes: ["slab"], tiers: ["tier1", "tier2"] } },
  { id: "p2", name: "FY24 Monsoon Push", objective: "growth", ranAt: "2024-07", achievedGrowthPct: 11.2, budgetUsedPct: 78, roi: 3.1, qualifiedCount: 388, signature: { hasSlabs: false, hasCaps: true, payoutModes: ["percentage"], tiers: ["tier1"] } },
  { id: "p3", name: "FY24 Distributor Loyalty", objective: "growth", ranAt: "2024-04", achievedGrowthPct: 9.8, budgetUsedPct: 64, roi: 5.0, qualifiedCount: 254, signature: { hasSlabs: false, hasCaps: true, payoutModes: ["flat"], tiers: ["tier2"] } },
  { id: "p4", name: "FY23 Liquidation Sprint", objective: "liquidation", ranAt: "2023-12", achievedGrowthPct: 22.7, budgetUsedPct: 105, roi: 2.4, qualifiedCount: 720, signature: { hasSlabs: true, hasCaps: false, payoutModes: ["slab", "per_unit"], tiers: ["tier1", "tier2", "tier3"] } },
  { id: "p5", name: "Hero Brand Accelerator", objective: "growth", ranAt: "2024-10", achievedGrowthPct: 14.6, budgetUsedPct: 88, roi: 4.7, qualifiedCount: 471, signature: { hasSlabs: true, hasCaps: true, payoutModes: ["slab"], tiers: ["tier1"] } },
];

export function findSimilarPast(scheme: WizardScheme): { past: PastScheme; score: number; matches: string[] }[] {
  return PAST_SCHEMES.map((p) => {
    let score = 0;
    const matches: string[] = [];
    if (p.objective === scheme.objective) { score += 30; matches.push("Same objective"); }
    const sharedModes = p.signature.payoutModes.filter((m) => scheme.payout.modes.includes(m as any));
    if (sharedModes.length) { score += 20 * sharedModes.length; matches.push(`Payout: ${sharedModes.join(", ")}`); }
    if (p.signature.hasSlabs && scheme.payout.modes.includes("slab")) { score += 15; matches.push("Uses slabs"); }
    if (p.signature.hasCaps && (scheme.payout.caps.maxPayoutPerAccount || scheme.constraints.totalBudget)) { score += 10; matches.push("Has caps/budget"); }
    const sharedTiers = p.signature.tiers.filter((t) => scheme.audience.tiers.includes(t));
    if (sharedTiers.length) { score += 5 * sharedTiers.length; matches.push(`Tiers: ${sharedTiers.join(", ")}`); }
    return { past: p, score: Math.min(100, score), matches };
  }).sort((a, b) => b.score - a.score);
}

export interface AIWarning {
  id: string;
  level: "info" | "warning" | "critical";
  title: string;
  detail: string;
  step: number; // which wizard step it applies to
  confidence: number; // 0-100
  category: string;
}

export function inlineWarnings(scheme: WizardScheme, sim: SimResult): AIWarning[] {
  const w: AIWarning[] = [];
  if (!scheme.objective) w.push({ id: "w1", level: "warning", title: "Objective not set", detail: "Pick an objective to get tailored recommendations.", step: 0, confidence: 100, category: "Objective" });
  if (countConditions(scheme.qualification) === 0)
    w.push({ id: "w2", level: "critical", title: "No qualification rules", detail: "Without rules, every account qualifies — payouts may overshoot.", step: 1, confidence: 95, category: "Qualification" });
  if (sim.qualifiedCount / sim.totalCount > 0.85)
    w.push({ id: "w3", level: "warning", title: "Very broad qualification", detail: `${Math.round((sim.qualifiedCount / sim.totalCount) * 100)}% of accounts qualify. Consider tightening thresholds.`, step: 1, confidence: 88, category: "Qualification" });
  if (scheme.audience.segments.length === 0 && scheme.audience.tiers.length === 0)
    w.push({ id: "w4", level: "warning", title: "No audience focus", detail: "Untargeted schemes spend ~31% of budget on low-propensity accounts.", step: 2, confidence: 82, category: "Audience" });
  if (sim.topContributors.length && sim.topContributors[0].payout > sim.totalPayout * 0.15)
    w.push({ id: "w5", level: "info", title: "Top 20% may consume most of budget", detail: "Consider tier-aware caps or a separate scheme for top accounts.", step: 4, confidence: 78, category: "Payout" });
  if (scheme.payout.modes.includes("flat") && !scheme.payout.modes.includes("slab"))
    w.push({ id: "w6", level: "info", title: "Try slab-based payout", detail: "Slabs give finer control vs flat — past schemes show 1.4× ROI lift.", step: 4, confidence: 74, category: "Payout" });
  if (sim.budgetUtilization > 0.95)
    w.push({ id: "w7", level: "critical", title: "Over-budget risk", detail: `Projected utilization: ${Math.round(sim.budgetUtilization * 100)}%. Increase budget or tighten payout.`, step: 5, confidence: 92, category: "Constraints" });
  if (!scheme.constraints.totalBudget)
    w.push({ id: "w8", level: "critical", title: "No total budget set", detail: "Schemes without a budget cap historically overshoot by 23%.", step: 5, confidence: 96, category: "Constraints" });
  if (sim.segmentBreakdown.length && Math.max(...sim.segmentBreakdown.map((s) => s.share)) < 0.3 && sim.segmentBreakdown.length > 2)
    w.push({ id: "w9", level: "info", title: "Low-performing segments detected", detail: "Some tiers contribute <10% of payouts. Consider focusing audience.", step: 2, confidence: 70, category: "Audience" });
  return w;
}

export { ruleToString, countConditions };
