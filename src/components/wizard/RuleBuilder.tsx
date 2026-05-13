import { Rule, Group, Condition, METRICS, makeCondition, makeGroup, Combinator, Operator } from "@/lib/scheme/rules";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Plus, Trash2, FolderPlus, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface Props {
  rule: Rule;
  onChange: (r: Rule) => void;
  onDelete?: () => void;
  depth?: number;
  isRoot?: boolean;
}

const OPERATORS: Operator[] = [">", ">=", "=", "<=", "<", "!=", "between"];

export function RuleBuilder({ rule, onChange, onDelete, depth = 0, isRoot = false }: Props) {
  if (rule.type === "condition") {
    return <ConditionRow cond={rule} onChange={onChange} onDelete={onDelete} />;
  }

  return <GroupRow group={rule} onChange={onChange} onDelete={onDelete} depth={depth} isRoot={isRoot} />;
}

function GroupRow({ group, onChange, onDelete, depth, isRoot }: { group: Group; onChange: (r: Rule) => void; onDelete?: () => void; depth: number; isRoot: boolean }) {
  const setCombinator = (c: Combinator) => onChange({ ...group, combinator: c });
  const updateChild = (i: number, child: Rule) => onChange({ ...group, rules: group.rules.map((r, idx) => (idx === i ? child : r)) });
  const removeChild = (i: number) => onChange({ ...group, rules: group.rules.filter((_, idx) => idx !== i) });
  const addCondition = () => onChange({ ...group, rules: [...group.rules, makeCondition()] });
  const addGroup = () => onChange({ ...group, rules: [...group.rules, makeGroup("AND", [makeCondition()])] });

  // Color tint per depth for clear nesting
  const tints = [
    "bg-primary-soft/40 border-primary/20",
    "bg-accent-soft/40 border-accent/20",
    "bg-[hsl(270_85%_60%/0.08)] border-[hsl(270_85%_60%/0.2)]",
    "bg-[hsl(178_75%_42%/0.08)] border-[hsl(178_75%_42%/0.2)]",
  ];

  return (
    <Card className={cn("p-3 space-y-2 border-2", tints[depth % tints.length])}>
      <div className="flex items-center gap-2">
        <div className="inline-flex rounded-lg bg-card p-0.5 border">
          {(["AND", "OR"] as Combinator[]).map((c) => (
            <button
              key={c}
              onClick={() => setCombinator(c)}
              className={cn(
                "px-3 py-1 text-xs font-semibold rounded-md transition-base",
                group.combinator === c
                  ? c === "AND" ? "bg-primary text-primary-foreground shadow-sm" : "bg-accent text-accent-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {c}
            </button>
          ))}
        </div>
        <span className="text-xs text-muted-foreground">
          {group.combinator === "AND" ? "All conditions must match" : "Any condition can match"}
        </span>
        <div className="flex-1" />
        {!isRoot && onDelete && (
          <Button size="icon" variant="ghost" className="h-7 w-7 text-muted-foreground hover:text-destructive" onClick={onDelete}>
            <X className="h-3.5 w-3.5" />
          </Button>
        )}
      </div>

      <div className="space-y-2 pl-3 border-l-2 border-border">
        {group.rules.map((child, i) => (
          <div key={child.id} className="relative">
            {i > 0 && (
              <div className="flex items-center gap-2 my-1.5">
                <div className="h-px flex-1 bg-border" />
                <span className={cn(
                  "text-[10px] font-bold px-2 py-0.5 rounded-full",
                  group.combinator === "AND" ? "bg-primary text-primary-foreground" : "bg-accent text-accent-foreground"
                )}>{group.combinator}</span>
                <div className="h-px flex-1 bg-border" />
              </div>
            )}
            <RuleBuilder rule={child} onChange={(r) => updateChild(i, r)} onDelete={() => removeChild(i)} depth={depth + 1} />
          </div>
        ))}
      </div>

      <div className="flex gap-2 pt-1">
        <Button size="sm" variant="outline" onClick={addCondition} className="bg-card">
          <Plus className="h-3.5 w-3.5 mr-1" /> Condition
        </Button>
        <Button size="sm" variant="outline" onClick={addGroup} className="bg-card">
          <FolderPlus className="h-3.5 w-3.5 mr-1" /> Group
        </Button>
      </div>
    </Card>
  );
}

function ConditionRow({ cond, onChange, onDelete }: { cond: Condition; onChange: (r: Rule) => void; onDelete?: () => void }) {
  const metric = METRICS.find((m) => m.key === cond.metric);
  return (
    <div className="flex flex-wrap items-center gap-2 bg-card p-2 rounded-lg border">
      <Select value={cond.metric} onValueChange={(v) => onChange({ ...cond, metric: v })}>
        <SelectTrigger className="w-[180px] h-9 bg-card"><SelectValue /></SelectTrigger>
        <SelectContent>
          {METRICS.map((m) => (
            <SelectItem key={m.key} value={m.key}>
              <div className="flex flex-col">
                <span>{m.label}</span>
                {m.example && <span className="text-[10px] text-muted-foreground">{m.example}</span>}
              </div>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select value={cond.operator} onValueChange={(v) => onChange({ ...cond, operator: v as Operator })}>
        <SelectTrigger className="w-[110px] h-9 bg-card"><SelectValue /></SelectTrigger>
        <SelectContent>
          {OPERATORS.map((o) => <SelectItem key={o} value={o}>{o}</SelectItem>)}
        </SelectContent>
      </Select>

      <Input
        type="number"
        value={cond.value}
        onChange={(e) => onChange({ ...cond, value: e.target.value === "" ? "" : Number(e.target.value) })}
        className="w-[140px] h-9 bg-card"
        placeholder="Value"
      />

      {cond.operator === "between" && (
        <>
          <span className="text-xs text-muted-foreground">and</span>
          <Input
            type="number"
            value={cond.value2 ?? ""}
            onChange={(e) => onChange({ ...cond, value2: e.target.value === "" ? "" : Number(e.target.value) })}
            className="w-[140px] h-9 bg-card"
            placeholder="Max value"
          />
        </>
      )}

      {metric?.unit && <span className="text-xs text-muted-foreground">{metric.unit}</span>}

      <div className="flex-1" />

      {onDelete && (
        <Button size="icon" variant="ghost" className="h-8 w-8 text-muted-foreground hover:text-destructive" onClick={onDelete}>
          <Trash2 className="h-3.5 w-3.5" />
        </Button>
      )}
    </div>
  );
}
