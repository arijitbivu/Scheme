import { FieldDef } from "@/lib/scheme/types";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { X } from "lucide-react";

interface Props {
  field: FieldDef;
  value: any;
  onChange: (v: any) => void;
}

export function DynamicField({ field, value, onChange }: Props) {
  const id = `f-${field.id}`;

  const inner = (() => {
    switch (field.type) {
      case "text":
      case "number":
      case "currency":
      case "percent":
      case "date":
        return (
          <Input
            id={id}
            type={field.type === "date" ? "date" : field.type === "text" ? "text" : "number"}
            placeholder={field.placeholder}
            value={value ?? ""}
            onChange={(e) => onChange(field.type === "text" || field.type === "date" ? e.target.value : e.target.value === "" ? "" : Number(e.target.value))}
            className="bg-card"
          />
        );
      case "textarea":
        return (
          <Textarea
            id={id}
            placeholder={field.placeholder}
            value={value ?? ""}
            onChange={(e) => onChange(e.target.value)}
            rows={4}
            className="bg-card font-mono text-sm"
          />
        );
      case "boolean":
        return (
          <div className="flex items-center gap-3 h-10">
            <Switch id={id} checked={!!value} onCheckedChange={onChange} />
            <span className="text-sm text-muted-foreground">{value ? "Enabled" : "Disabled"}</span>
          </div>
        );
      case "operator":
        return (
          <Select value={value ?? ">="} onValueChange={onChange}>
            <SelectTrigger id={id} className="bg-card"><SelectValue /></SelectTrigger>
            <SelectContent>
              {[">=", ">", "=", "<", "<=", "between"].map((op) => (
                <SelectItem key={op} value={op}>{op}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        );
      case "select":
        return (
          <Select value={value ?? ""} onValueChange={onChange}>
            <SelectTrigger id={id} className="bg-card"><SelectValue placeholder="Select…" /></SelectTrigger>
            <SelectContent>
              {field.options?.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
            </SelectContent>
          </Select>
        );
      case "multiselect": {
        const selected: string[] = Array.isArray(value) ? value : [];
        const remaining = field.options?.filter((o) => !selected.includes(o.value)) ?? [];
        return (
          <div className="space-y-2">
            <div className="flex flex-wrap gap-1.5 min-h-[2rem] p-2 rounded-md border border-input bg-card">
              {selected.length === 0 && <span className="text-xs text-muted-foreground self-center px-1">No selection</span>}
              {selected.map((v) => {
                const opt = field.options?.find((o) => o.value === v);
                return (
                  <Badge key={v} variant="secondary" className="bg-primary-soft text-primary border-0 gap-1 pr-1">
                    {opt?.label ?? v}
                    <button onClick={() => onChange(selected.filter((x) => x !== v))} className="hover:bg-primary/10 rounded-sm">
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                );
              })}
            </div>
            {remaining.length > 0 && (
              <Select value="" onValueChange={(v) => v && onChange([...selected, v])}>
                <SelectTrigger className="bg-card h-8 text-xs">
                  <SelectValue placeholder="+ Add option" />
                </SelectTrigger>
                <SelectContent>
                  {remaining.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
                </SelectContent>
              </Select>
            )}
          </div>
        );
      }
      case "range":
        return (
          <div className="space-y-2 pt-1">
            <Slider
              id={id}
              min={field.min ?? 0} max={field.max ?? 100} step={field.step ?? 1}
              value={[Number(value ?? field.defaultValue ?? 0)]}
              onValueChange={([v]) => onChange(v)}
            />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>{field.min}</span>
              <span className="text-foreground font-medium">{Number(value).toFixed(1)}</span>
              <span>{field.max}</span>
            </div>
          </div>
        );
    }
  })();

  return (
    <div className="space-y-1.5">
      <Label htmlFor={id} className="text-xs font-medium text-foreground/80 flex items-center gap-1.5">
        {field.label}
        {field.type === "percent" && <span className="text-muted-foreground">(%)</span>}
        {field.type === "currency" && <span className="text-muted-foreground">($)</span>}
      </Label>
      {inner}
      {field.helper && <p className="text-[11px] text-muted-foreground">{field.helper}</p>}
    </div>
  );
}
