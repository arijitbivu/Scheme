import { useWizardStore } from "@/lib/scheme/wizardStore";
import { ruleToString, countConditions } from "@/lib/scheme/rules";
import { RuleBuilder } from "@/components/wizard/RuleBuilder";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { StepHeader, HelpHint, ExampleHint } from "../HelpHint";
import { Code2, Eye } from "lucide-react";

export function QualificationStep() {
  const { scheme, setQualification } = useWizardStore();
  const expr = ruleToString(scheme.qualification);
  const count = countConditions(scheme.qualification);

  return (
    <div className="space-y-5 animate-fade-in">
      <StepHeader
        title="Who qualifies for this scheme?"
        description="Build the rule visually. Combine conditions with AND / OR. Group conditions for nested logic."
      />

      <ExampleHint label="What you can build">
        <div className="font-mono text-foreground">( Growth % &gt; 10 <strong className="text-primary">AND</strong> Volume &gt; 500 ) <strong className="text-accent">OR</strong> Revenue &gt; 100,000</div>
        <div className="mt-1 text-muted-foreground">Click <strong>Group</strong> to nest. Switch the AND/OR toggle on each group.</div>
      </ExampleHint>

      <Card className="p-4 border-border/70">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <h3 className="font-semibold text-foreground">Rule builder</h3>
            <HelpHint>Each condition checks a metric for an account. Groups let you combine conditions with AND or OR. Nest groups for parentheses.</HelpHint>
          </div>
          <Badge variant="secondary" className="bg-secondary text-muted-foreground border-0 text-[10px]">{count} condition(s)</Badge>
        </div>

        <RuleBuilder rule={scheme.qualification} onChange={setQualification} isRoot />
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="p-4 border-border/70">
          <div className="flex items-center gap-2 mb-2">
            <Eye className="h-4 w-4 text-muted-foreground" />
            <h4 className="text-sm font-semibold text-foreground">Human-readable</h4>
          </div>
          <p className="font-mono text-sm text-foreground/85 leading-relaxed bg-secondary/40 rounded-md p-3 break-words">{expr}</p>
        </Card>

        <Card className="p-4 border-border/70">
          <div className="flex items-center gap-2 mb-2">
            <Code2 className="h-4 w-4 text-muted-foreground" />
            <h4 className="text-sm font-semibold text-foreground">JSON (stored in DB)</h4>
            <HelpHint>This is the JSON that's stored and evaluated server-side against each account.</HelpHint>
          </div>
          <pre className="text-[11px] leading-relaxed text-foreground/70 bg-secondary/40 rounded-md p-3 overflow-auto max-h-48">
{JSON.stringify(scheme.qualification, null, 2)}
          </pre>
        </Card>
      </div>
    </div>
  );
}
