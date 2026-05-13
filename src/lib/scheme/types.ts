// Scheme domain types — fully dynamic, no hardcoded scheme types.

export type FieldType =
  | "text"
  | "textarea"
  | "number"
  | "percent"
  | "currency"
  | "select"
  | "multiselect"
  | "boolean"
  | "date"
  | "range"
  | "operator";

export interface FieldDef {
  id: string;
  label: string;
  type: FieldType;
  placeholder?: string;
  options?: { label: string; value: string }[];
  helper?: string;
  defaultValue?: any;
  min?: number;
  max?: number;
  step?: number;
}

export type BlockCategory =
  | "qualification"
  | "base_reference"
  | "audience"
  | "products"
  | "payout"
  | "constraints"
  | "modifiers"
  | "custom";

export interface BlockTypeDef {
  category: BlockCategory;
  name: string;
  description: string;
  icon: string; // lucide name
  accent: "primary" | "accent" | "success" | "warning" | "violet" | "teal" | "pink" | "slate";
  fields: FieldDef[];
}

export interface CustomField extends FieldDef {}

export interface SchemeBlock {
  id: string;
  category: BlockCategory;
  title: string; // user-editable
  values: Record<string, any>;
  // For "custom" category, users can define fields themselves
  customFields?: CustomField[];
  enabled: boolean;
}

export interface Scheme {
  id: string;
  name: string;
  description: string;
  status: "draft" | "active" | "archived";
  createdAt: string;
  updatedAt: string;
  blocks: SchemeBlock[];
  tags: string[];
}

export interface SimulationResult {
  totalPayout: number;
  qualifiedAccounts: number;
  totalAccounts: number;
  expectedRevenueLift: number;
  roi: number;
  costPerAccount: number;
  byMonth: { month: string; payout: number; revenue: number }[];
  bySegment: { segment: string; accounts: number; payout: number }[];
  risks: { label: string; level: "low" | "medium" | "high"; note: string }[];
}
