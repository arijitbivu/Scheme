import type { Scheme, SimulationResult } from "./types";

// Deterministic mock simulator — produces realistic-looking numbers from the
// scheme configuration. No backend, no AI. Pure function of the scheme.

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

export function simulate(scheme: Scheme): SimulationResult {
  const seed = hash(JSON.stringify(scheme.blocks));
  const rand = (i: number) => {
    const x = Math.sin(seed + i) * 10000;
    return x - Math.floor(x);
  };

  const payoutBlock = scheme.blocks.find((b) => b.category === "payout");
  const constraints = scheme.blocks.find((b) => b.category === "constraints");
  const audience = scheme.blocks.find((b) => b.category === "audience");
  const modifiers = scheme.blocks.find((b) => b.category === "modifiers");

  const totalAccounts = 800 + Math.floor(rand(1) * 1200);
  const qualRate = 0.35 + rand(2) * 0.4;
  const qualifiedAccounts = Math.floor(totalAccounts * qualRate);

  const baseRate =
    payoutBlock?.values?.mode === "flat_pct"
      ? Number(payoutBlock.values.flat_rate || 2)
      : payoutBlock?.values?.mode === "per_unit"
      ? Number(payoutBlock.values.per_unit_amount || 10) / 100
      : 3.2;

  const seasonality = Number(modifiers?.values?.seasonality ?? 1);
  const earlyBoost = 1 + Number(modifiers?.values?.early_bird_boost ?? 0) / 100;

  const avgPayout = (1200 + rand(3) * 4500) * (baseRate / 2.5) * seasonality * earlyBoost;
  let totalPayout = qualifiedAccounts * avgPayout;
  const budget = Number(constraints?.values?.total_budget ?? 0);
  if (budget && constraints?.values?.stop_at_budget && totalPayout > budget) {
    totalPayout = budget;
  }

  const expectedRevenueLift = totalPayout * (3 + rand(4) * 5);
  const roi = (expectedRevenueLift - totalPayout) / Math.max(totalPayout, 1);
  const costPerAccount = totalPayout / Math.max(qualifiedAccounts, 1);

  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"];
  const byMonth = months.map((m, i) => {
    const w = 0.1 + rand(10 + i) * 0.3;
    return {
      month: m,
      payout: Math.round((totalPayout / months.length) * (0.7 + w)),
      revenue: Math.round((expectedRevenueLift / months.length) * (0.7 + w)),
    };
  });

  const segs = (audience?.values?.segments?.length
    ? audience.values.segments
    : ["tier1", "tier2", "direct"]) as string[];
  const bySegment = segs.map((s, i) => ({
    segment: s,
    accounts: Math.floor(qualifiedAccounts * (0.6 / segs.length + rand(20 + i) * 0.5 / segs.length)),
    payout: Math.floor(totalPayout * (0.6 / segs.length + rand(30 + i) * 0.5 / segs.length)),
  }));

  const risks: SimulationResult["risks"] = [];
  if (budget && totalPayout >= budget * 0.95)
    risks.push({ label: "Budget exhaustion", level: "high", note: "Projected payout meets or exceeds the budget cap." });
  if (qualRate < 0.4)
    risks.push({ label: "Low qualification rate", level: "medium", note: "Less than 40% of accounts qualify — consider easing thresholds." });
  if (modifiers?.values?.stack_with_other)
    risks.push({ label: "Stacking enabled", level: "medium", note: "Payouts may compound with parallel schemes." });
  if (!scheme.blocks.find((b) => b.category === "constraints"))
    risks.push({ label: "No constraints", level: "high", note: "No budget or per-account caps configured." });
  if (risks.length === 0)
    risks.push({ label: "Healthy configuration", level: "low", note: "No major risks detected in this configuration." });

  return {
    totalPayout: Math.round(totalPayout),
    qualifiedAccounts,
    totalAccounts,
    expectedRevenueLift: Math.round(expectedRevenueLift),
    roi,
    costPerAccount: Math.round(costPerAccount),
    byMonth,
    bySegment,
    risks,
  };
}

export interface AIRecommendation {
  id: string;
  title: string;
  impact: "high" | "medium" | "low";
  detail: string;
  category: string;
}

export function recommend(scheme: Scheme): AIRecommendation[] {
  const recs: AIRecommendation[] = [];
  const has = (c: string) => scheme.blocks.some((b) => b.category === c);
  const payout = scheme.blocks.find((b) => b.category === "payout");
  const constraints = scheme.blocks.find((b) => b.category === "constraints");

  if (!has("constraints"))
    recs.push({ id: "r1", title: "Add a budget constraint", impact: "high", category: "Constraints",
      detail: "Schemes without a total budget cap historically overshoot by 23%. Add a Constraints block." });

  if (payout?.values?.mode === "flat_pct" && Number(payout.values.flat_rate) > 3)
    recs.push({ id: "r2", title: "Switch flat → tiered payout", impact: "high", category: "Payout",
      detail: "Tiered payouts at this rate range deliver 1.4× ROI vs. flat in similar past schemes." });

  if (!has("modifiers"))
    recs.push({ id: "r3", title: "Add an early-bird boost", impact: "medium", category: "Modifiers",
      detail: "An early-bird modifier of 10–15% lifts first-30-day participation by ~28%." });

  if (!has("audience"))
    recs.push({ id: "r4", title: "Define a target audience", impact: "medium", category: "Audience",
      detail: "Untargeted schemes spend ~31% of budget on low-propensity accounts." });

  if (has("modifiers") && constraints?.values?.stop_at_budget === false)
    recs.push({ id: "r5", title: "Enable budget stop", impact: "medium", category: "Constraints",
      detail: "With modifiers active, disabling budget-stop frequently leads to 2–3× overspend." });

  recs.push({ id: "r6", title: "Benchmark against FY24 Q1 Volume Drive", impact: "low", category: "Insights",
    detail: "Your structure mirrors a past scheme that delivered 4.2× ROI. Expect similar shape." });

  return recs.slice(0, 5);
}
