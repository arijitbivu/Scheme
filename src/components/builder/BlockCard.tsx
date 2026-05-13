import { useState } from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import * as Icons from "lucide-react";
import { SchemeBlock, FieldDef } from "@/lib/scheme/types";
import { getBlockType } from "@/lib/scheme/blocks";
import { useSchemeStore } from "@/lib/scheme/store";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { DynamicField } from "./DynamicField";
import { GripVertical, Trash2, ChevronDown, Plus } from "lucide-react";
import { nanoid } from "nanoid";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

const accentMap: Record<string, string> = {
  primary: "from-primary/15 to-primary/0 text-primary border-primary/20",
  accent: "from-accent/15 to-accent/0 text-accent border-accent/20",
  success: "from-success/15 to-success/0 text-success border-success/20",
  warning: "from-warning/20 to-warning/0 text-warning-foreground border-warning/30",
  violet: "from-[hsl(270_85%_60%/0.15)] to-transparent text-[hsl(270_75%_55%)] border-[hsl(270_85%_60%/0.25)]",
  teal: "from-[hsl(178_75%_42%/0.15)] to-transparent text-[hsl(178_75%_38%)] border-[hsl(178_75%_42%/0.25)]",
  pink: "from-[hsl(330_85%_60%/0.15)] to-transparent text-[hsl(330_75%_55%)] border-[hsl(330_85%_60%/0.25)]",
  slate: "from-slate-500/15 to-transparent text-slate-700 border-slate-400/30 dark:text-slate-200",
};

export function BlockCard({ block }: { block: SchemeBlock }) {
  const def = getBlockType(block.category);
  const Icon = (Icons as any)[def.icon] ?? Icons.Box;
  const { updateBlock, removeBlock } = useSchemeStore();
  const [open, setOpen] = useState(true);

  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: block.id });
  const style = { transform: CSS.Transform.toString(transform), transition, opacity: isDragging ? 0.5 : 1 };

  return (
    <Card
      ref={setNodeRef}
      style={style}
      className={cn(
        "overflow-hidden border-border/70 bg-card transition-base hover:shadow-md animate-fade-in",
        !block.enabled && "opacity-60"
      )}
    >
      <div className={cn("flex items-center gap-2 px-3 py-2.5 border-b bg-gradient-to-r", accentMap[def.accent])}>
        <button {...attributes} {...listeners} className="cursor-grab active:cursor-grabbing p-1 rounded hover:bg-foreground/5">
          <GripVertical className="h-4 w-4 opacity-60" />
        </button>
        <div className="h-7 w-7 rounded-md bg-card grid place-items-center shadow-sm">
          <Icon className="h-3.5 w-3.5" />
        </div>
        <Input
          value={block.title}
          onChange={(e) => updateBlock(block.id, { title: e.target.value })}
          className="h-7 px-2 bg-transparent border-transparent hover:border-border focus-visible:bg-card text-sm font-semibold flex-1"
        />
        <Switch checked={block.enabled} onCheckedChange={(v) => updateBlock(block.id, { enabled: v })} />
        <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => setOpen((o) => !o)}>
          <ChevronDown className={cn("h-4 w-4 transition-base", !open && "-rotate-90")} />
        </Button>
        <Button size="icon" variant="ghost" className="h-7 w-7 text-muted-foreground hover:text-destructive" onClick={() => removeBlock(block.id)}>
          <Trash2 className="h-3.5 w-3.5" />
        </Button>
      </div>

      {open && (
        <div className="p-4 space-y-4">
          <p className="text-xs text-muted-foreground -mt-1">{def.description}</p>

          {block.category !== "custom" && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {def.fields.map((f) => (
                <div key={f.id} className={f.type === "textarea" || f.type === "multiselect" ? "md:col-span-2" : ""}>
                  <DynamicField
                    field={f}
                    value={block.values[f.id]}
                    onChange={(v) => updateBlock(block.id, { values: { ...block.values, [f.id]: v } })}
                  />
                </div>
              ))}
            </div>
          )}

          {block.category === "custom" && (
            <CustomBlockEditor block={block} />
          )}
        </div>
      )}
    </Card>
  );
}

function CustomBlockEditor({ block }: { block: SchemeBlock }) {
  const { updateBlock } = useSchemeStore();
  const fields = block.customFields ?? [];

  const addField = () => {
    const newField: FieldDef = { id: nanoid(6), label: "New field", type: "text" };
    updateBlock(block.id, { customFields: [...fields, newField] });
  };

  const updateField = (id: string, patch: Partial<FieldDef>) => {
    updateBlock(block.id, {
      customFields: fields.map((f) => (f.id === id ? { ...f, ...patch } : f)),
    });
  };

  const removeField = (id: string) => {
    updateBlock(block.id, {
      customFields: fields.filter((f) => f.id !== id),
      values: Object.fromEntries(Object.entries(block.values).filter(([k]) => k !== id)),
    });
  };

  return (
    <div className="space-y-4">
      {fields.length === 0 && (
        <div className="rounded-lg border border-dashed border-border p-6 text-center">
          <p className="text-sm text-muted-foreground mb-3">Define your own fields for any custom logic.</p>
          <Button size="sm" onClick={addField} variant="outline">
            <Plus className="h-3.5 w-3.5 mr-1" /> Add field
          </Button>
        </div>
      )}

      {fields.map((f) => (
        <div key={f.id} className="rounded-lg border bg-secondary/40 p-3 space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-2">
            <Input
              className="md:col-span-6 bg-card h-9"
              placeholder="Field label"
              value={f.label}
              onChange={(e) => updateField(f.id, { label: e.target.value })}
            />
            <Select value={f.type} onValueChange={(v) => updateField(f.id, { type: v as any })}>
              <SelectTrigger className="md:col-span-5 bg-card h-9"><SelectValue /></SelectTrigger>
              <SelectContent>
                {["text", "number", "percent", "currency", "boolean", "date", "textarea"].map((t) => (
                  <SelectItem key={t} value={t}>{t}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button size="icon" variant="ghost" className="md:col-span-1 h-9 text-muted-foreground hover:text-destructive" onClick={() => removeField(f.id)}>
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          </div>
          <DynamicField
            field={f}
            value={block.values[f.id]}
            onChange={(v) => updateBlock(block.id, { values: { ...block.values, [f.id]: v } })}
          />
        </div>
      ))}

      {fields.length > 0 && (
        <Button size="sm" variant="outline" onClick={addField} className="w-full">
          <Plus className="h-3.5 w-3.5 mr-1" /> Add another field
        </Button>
      )}
    </div>
  );
}
