import { useWizardStore } from "@/lib/scheme/wizardStore";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { StepHeader, HelpHint, ExampleHint } from "../HelpHint";
import { Calendar, DollarSign, Users, ShieldCheck } from "lucide-react";

export function ConstraintsStep() {
  const { scheme, patchConstraints } = useWizardStore();
  const c = scheme.constraints;

  return (
    <div className="space-y-5 animate-fade-in">
      <StepHeader title="Set guardrails" description="Budget, duration, and approval — to keep the scheme safe and compliant." />
      <ExampleHint>Total budget ₹10,00,000, runs for 90 days, requires finance approval before activation.</ExampleHint>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="p-5 border-border/70">
          <div className="flex items-center gap-2 mb-3">
            <DollarSign className="h-4 w-4 text-primary" />
            <h3 className="text-sm font-semibold text-foreground">Budget</h3>
            <HelpHint>The total amount that can be paid out across all accounts.</HelpHint>
          </div>
          <div className="space-y-3">
            <div className="space-y-1.5">
              <Label className="text-xs font-medium">Total budget cap</Label>
              <Input type="number" value={c.totalBudget} onChange={(e) => patchConstraints({ totalBudget: Number(e.target.value) })} className="bg-card" />
            </div>
            <div className="flex items-center gap-3 pt-2">
              <Switch checked={c.stopAtBudget} onCheckedChange={(v) => patchConstraints({ stopAtBudget: v })} />
              <div>
                <Label className="text-sm font-medium">Stop accruals at budget</Label>
                <div className="text-xs text-muted-foreground">Hard-stop new payouts once budget is reached.</div>
              </div>
            </div>
          </div>
        </Card>

        <Card className="p-5 border-border/70">
          <div className="flex items-center gap-2 mb-3">
            <Calendar className="h-4 w-4 text-accent" />
            <h3 className="text-sm font-semibold text-foreground">Duration</h3>
          </div>
          <div className="space-y-3">
            <div className="space-y-1.5">
              <Label className="text-xs font-medium">Start date</Label>
              <Input type="date" value={c.startDate} onChange={(e) => patchConstraints({ startDate: e.target.value })} className="bg-card" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-medium">Duration (days)</Label>
              <Input type="number" value={c.durationDays} onChange={(e) => patchConstraints({ durationDays: Number(e.target.value) })} className="bg-card" />
            </div>
          </div>
        </Card>

        <Card className="p-5 border-border/70">
          <div className="flex items-center gap-2 mb-3">
            <Users className="h-4 w-4 text-success" />
            <h3 className="text-sm font-semibold text-foreground">Account limits</h3>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs font-medium flex items-center gap-1.5">
              Max participating accounts <HelpHint>Cap on number of accounts. First-come, first-served.</HelpHint>
            </Label>
            <Input type="number" value={c.maxAccountsCount ?? ""} placeholder="No limit" onChange={(e) => patchConstraints({ maxAccountsCount: e.target.value === "" ? null : Number(e.target.value) })} className="bg-card" />
          </div>
        </Card>

        <Card className="p-5 border-border/70">
          <div className="flex items-center gap-2 mb-3">
            <ShieldCheck className="h-4 w-4 text-warning" />
            <h3 className="text-sm font-semibold text-foreground">Approval workflow</h3>
          </div>
          <div className="flex items-center gap-3">
            <Switch checked={c.approvalRequired} onCheckedChange={(v) => patchConstraints({ approvalRequired: v })} />
            <div>
              <Label className="text-sm font-medium">Requires approval before activation</Label>
              <div className="text-xs text-muted-foreground">Routes to finance & sales leadership for sign-off.</div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
