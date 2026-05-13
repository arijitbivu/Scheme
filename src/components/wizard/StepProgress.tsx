import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export interface WizardStepDef {
  id: string;
  label: string;
  description: string;
}

export const WIZARD_STEPS: WizardStepDef[] = [
  { id: "objective", label: "Objective", description: "What is this scheme trying to achieve?" },
  { id: "qualification", label: "Qualification", description: "Who qualifies — define the rules." },
  { id: "audience", label: "Audience", description: "Which segments, regions, channels?" },
  { id: "products", label: "Products", description: "Which SKUs / brands / categories?" },
  { id: "payout", label: "Payout", description: "How payouts are calculated." },
  { id: "constraints", label: "Constraints", description: "Budget, duration, approval." },
  { id: "review", label: "Review", description: "Validate & simulate before saving." },
];

export function StepProgress({
  step, onStepClick,
}: { step: number; onStepClick: (i: number) => void }) {
  return (
    <div className="w-full overflow-x-auto pb-1">
      <div className="flex items-center gap-1 min-w-max md:min-w-0">
        {WIZARD_STEPS.map((s, i) => {
          const done = i < step;
          const active = i === step;
          return (
            <div key={s.id} className="flex items-center flex-1 min-w-[110px]">
              <button
                onClick={() => onStepClick(i)}
                className="flex items-center gap-2.5 group min-w-0"
              >
                <div className={cn(
                  "h-8 w-8 rounded-full grid place-items-center text-xs font-semibold shrink-0 transition-spring",
                  done && "bg-success text-success-foreground",
                  active && "bg-gradient-primary text-primary-foreground shadow-glow scale-110",
                  !done && !active && "bg-secondary text-muted-foreground group-hover:bg-muted"
                )}>
                  {done ? <Check className="h-4 w-4" /> : i + 1}
                </div>
                <div className="text-left hidden sm:block min-w-0">
                  <div className={cn(
                    "text-xs font-semibold truncate",
                    active ? "text-foreground" : done ? "text-foreground/80" : "text-muted-foreground"
                  )}>{s.label}</div>
                  <div className="text-[10px] text-muted-foreground truncate">{s.description}</div>
                </div>
              </button>
              {i < WIZARD_STEPS.length - 1 && (
                <div className={cn(
                  "flex-1 h-0.5 mx-2 rounded-full transition-base min-w-[16px]",
                  done ? "bg-success" : "bg-border"
                )} />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
