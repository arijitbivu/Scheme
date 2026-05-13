// Payout engine — config-driven, supports per-unit, slab, flat, percentage, and hybrid.

export type PayoutMode = "per_unit" | "slab" | "flat" | "percentage" | "hybrid";

export interface Slab {
  id: string;
  min: number;
  max: number | null; // null means open-ended
  payout: number; // amount or percentage depending on slabBasis
}

export interface PayoutConfig {
  modes: PayoutMode[]; // hybrid stacks multiple
  perUnit: { amount: number; basis: "volume" | "orders"; unitLabel: string };
  slab: { basis: "volume" | "revenue" | "growth_pct" | "achievement_pct"; payoutType: "amount" | "percentage"; slabs: Slab[] };
  flat: { amount: number };
  percentage: { rate: number; basis: "revenue" | "incremental_revenue" };
  caps: {
    maxPayoutPerAccount: number | null;
    minPayoutPerAccount: number | null;
    maxVolumePerAccount: number | null;
    totalBudget: number | null;
  };
  conditional: { onlyIfQualified: boolean; bonusIfTopPerformer: number }; // bonus % if in top quartile
}

export function defaultPayoutConfig(): PayoutConfig {
  return {
    modes: ["slab"],
    perUnit: { amount: 10, basis: "volume", unitLabel: "litre" },
    slab: {
      basis: "achievement_pct",
      payoutType: "percentage",
      slabs: [
        { id: "s1", min: 100, max: 110, payout: 2 },
        { id: "s2", min: 110, max: 125, payout: 3.5 },
        { id: "s3", min: 125, max: null, payout: 5 },
      ],
    },
    flat: { amount: 5000 },
    percentage: { rate: 2, basis: "revenue" },
    caps: { maxPayoutPerAccount: 50000, minPayoutPerAccount: 0, maxVolumePerAccount: null, totalBudget: 1000000 },
    conditional: { onlyIfQualified: true, bonusIfTopPerformer: 0 },
  };
}

export interface AccountInput {
  revenue: number;
  volume: number;
  achievement_pct: number;
  growth_pct: number;
  qualified: boolean;
  topPerformer?: boolean;
}

// Calculate payout for one account based on config.
export function calculatePayout(cfg: PayoutConfig, acc: AccountInput): { payout: number; breakdown: { mode: string; value: number }[] } {
  if (cfg.conditional.onlyIfQualified && !acc.qualified) return { payout: 0, breakdown: [] };

  const breakdown: { mode: string; value: number }[] = [];
  let total = 0;

  for (const mode of cfg.modes) {
    let v = 0;
    if (mode === "per_unit") {
      v = cfg.perUnit.basis === "volume" ? cfg.perUnit.amount * acc.volume : cfg.perUnit.amount * 1; // simplified
      breakdown.push({ mode: `Per unit (${cfg.perUnit.unitLabel})`, value: v });
    } else if (mode === "flat") {
      v = cfg.flat.amount;
      breakdown.push({ mode: "Flat", value: v });
    } else if (mode === "percentage") {
      const base = cfg.percentage.basis === "revenue" ? acc.revenue : acc.revenue * 0.2;
      v = (cfg.percentage.rate / 100) * base;
      breakdown.push({ mode: `Percentage (${cfg.percentage.rate}% of ${cfg.percentage.basis})`, value: v });
    } else if (mode === "slab") {
      const metricValue = acc[cfg.slab.basis as keyof AccountInput] as number;
      const matched = cfg.slab.slabs.find((s) => metricValue >= s.min && (s.max === null || metricValue < s.max));
      if (matched) {
        v = cfg.slab.payoutType === "percentage" ? (matched.payout / 100) * acc.revenue : matched.payout;
        breakdown.push({ mode: `Slab @ ${matched.payout}${cfg.slab.payoutType === "percentage" ? "%" : ""}`, value: v });
      }
    }
    total += v;
  }

  if (cfg.conditional.bonusIfTopPerformer && acc.topPerformer) {
    const bonus = total * (cfg.conditional.bonusIfTopPerformer / 100);
    total += bonus;
    breakdown.push({ mode: `Top-performer bonus (${cfg.conditional.bonusIfTopPerformer}%)`, value: bonus });
  }

  if (cfg.caps.maxPayoutPerAccount !== null && total > cfg.caps.maxPayoutPerAccount) {
    breakdown.push({ mode: `Cap (max ${cfg.caps.maxPayoutPerAccount})`, value: cfg.caps.maxPayoutPerAccount - total });
    total = cfg.caps.maxPayoutPerAccount;
  }
  if (cfg.caps.minPayoutPerAccount !== null && total > 0 && total < cfg.caps.minPayoutPerAccount) {
    breakdown.push({ mode: `Floor (min ${cfg.caps.minPayoutPerAccount})`, value: cfg.caps.minPayoutPerAccount - total });
    total = cfg.caps.minPayoutPerAccount;
  }

  return { payout: Math.round(total), breakdown };
}
