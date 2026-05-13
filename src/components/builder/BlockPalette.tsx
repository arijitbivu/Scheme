import * as Icons from "lucide-react";
import { BLOCK_LIBRARY } from "@/lib/scheme/blocks";
import { useSchemeStore } from "@/lib/scheme/store";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

const accentBg: Record<string, string> = {
  primary: "bg-primary-soft text-primary",
  accent: "bg-accent-soft text-accent",
  success: "bg-success-soft text-success",
  warning: "bg-warning-soft text-warning-foreground",
  violet: "bg-[hsl(270_85%_60%/0.12)] text-[hsl(270_75%_55%)]",
  teal: "bg-[hsl(178_75%_42%/0.12)] text-[hsl(178_75%_38%)]",
  pink: "bg-[hsl(330_85%_60%/0.12)] text-[hsl(330_75%_55%)]",
  slate: "bg-slate-200/70 text-slate-700 dark:bg-slate-700/40 dark:text-slate-200",
};

export function BlockPalette() {
  const { addBlock } = useSchemeStore();
  return (
    <div className="space-y-2">
      <div className="px-1 mb-2">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Building Blocks</h3>
        <p className="text-[11px] text-muted-foreground/80 mt-0.5">Click to add. Drag cards to reorder.</p>
      </div>
      {BLOCK_LIBRARY.map((b) => {
        const Icon = (Icons as any)[b.icon];
        return (
          <Card
            key={b.category}
            onClick={() => addBlock(b.category)}
            className="p-2.5 cursor-pointer transition-base hover:shadow-md hover:border-primary/40 hover:-translate-y-0.5 group border-border/70"
          >
            <div className="flex items-start gap-2.5">
              <div className={cn("h-8 w-8 rounded-lg grid place-items-center shrink-0", accentBg[b.accent])}>
                <Icon className="h-4 w-4" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-sm font-medium text-foreground leading-tight">{b.name}</div>
                <div className="text-[11px] text-muted-foreground mt-0.5 leading-snug line-clamp-2">{b.description}</div>
              </div>
            </div>
          </Card>
        );
      })}
    </div>
  );
}
