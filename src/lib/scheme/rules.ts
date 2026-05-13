// Nested rule engine — JSON model + evaluator.
// A Rule is either a Group (with combinator AND/OR and nested rules) or a Condition.
// Stored as JSON, fully dynamic, evaluatable against any record.

import { nanoid } from "nanoid";

export type Combinator = "AND" | "OR";
export type Operator = ">" | "<" | ">=" | "<=" | "=" | "!=" | "between";

export interface Condition {
  id: string;
  type: "condition";
  metric: string; // metric key (e.g. "growth_pct", "revenue", or a custom KPI id)
  operator: Operator;
  value: number | string;
  value2?: number | string; // for "between"
  unit?: string; // optional display unit
}

export interface Group {
  id: string;
  type: "group";
  combinator: Combinator;
  rules: Rule[];
}

export type Rule = Group | Condition;

export interface MetricDef {
  key: string;
  label: string;
  unit?: string;
  category: "performance" | "volume" | "financial" | "custom";
  example?: string;
}

export const METRICS: MetricDef[] = [
  { key: "revenue", label: "Revenue", unit: "$", category: "financial", example: "Total billed revenue in lookback window" },
  { key: "volume", label: "Volume", unit: "units", category: "volume", example: "Units / litres / cases sold" },
  { key: "growth_pct", label: "Growth %", unit: "%", category: "performance", example: "vs same period last year" },
  { key: "achievement_pct", label: "Achievement %", unit: "%", category: "performance", example: "Actual vs target" },
  { key: "order_count", label: "Order Count", unit: "orders", category: "volume" },
  { key: "active_days", label: "Active Days", unit: "days", category: "performance" },
  { key: "avg_order_value", label: "Avg Order Value", unit: "$", category: "financial" },
  { key: "custom_kpi", label: "Custom KPI", unit: "", category: "custom", example: "Define your own" },
];

export function makeCondition(): Condition {
  return { id: nanoid(6), type: "condition", metric: "revenue", operator: ">=", value: 100000 };
}

export function makeGroup(combinator: Combinator = "AND", rules: Rule[] = []): Group {
  return { id: nanoid(6), type: "group", combinator, rules: rules.length ? rules : [makeCondition()] };
}

export function defaultRule(): Group {
  return makeGroup("AND", [makeCondition()]);
}

// Evaluate a rule against a record (e.g. account row)
export function evaluate(rule: Rule, record: Record<string, number | string>): boolean {
  if (rule.type === "condition") {
    const lhs = Number(record[rule.metric] ?? 0);
    const rhs = Number(rule.value);
    switch (rule.operator) {
      case ">": return lhs > rhs;
      case "<": return lhs < rhs;
      case ">=": return lhs >= rhs;
      case "<=": return lhs <= rhs;
      case "=": return lhs === rhs;
      case "!=": return lhs !== rhs;
      case "between": return lhs >= rhs && lhs <= Number(rule.value2 ?? 0);
    }
  }
  if (rule.rules.length === 0) return true;
  return rule.combinator === "AND"
    ? rule.rules.every((r) => evaluate(r, record))
    : rule.rules.some((r) => evaluate(r, record));
}

// Convert to a human-readable expression: ( Growth % > 10 AND Volume > 500 ) OR Revenue > 100000
export function ruleToString(rule: Rule): string {
  if (rule.type === "condition") {
    const m = METRICS.find((x) => x.key === rule.metric);
    const label = m?.label ?? rule.metric;
    if (rule.operator === "between") return `${label} between ${rule.value}–${rule.value2}`;
    return `${label} ${rule.operator} ${typeof rule.value === "number" ? rule.value.toLocaleString() : rule.value}`;
  }
  if (rule.rules.length === 0) return "(empty)";
  const parts = rule.rules.map((r) => {
    const s = ruleToString(r);
    return r.type === "group" ? `(${s})` : s;
  });
  return parts.join(` ${rule.combinator} `);
}

export function countConditions(rule: Rule): number {
  if (rule.type === "condition") return 1;
  return rule.rules.reduce((sum, r) => sum + countConditions(r), 0);
}
