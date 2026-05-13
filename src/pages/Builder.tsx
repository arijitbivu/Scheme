import { useWizardStore } from "@/lib/scheme/wizardStore";
import { AppShell } from "@/components/layout/AppShell";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StepProgress, WIZARD_STEPS } from "@/components/wizard/StepProgress";
import { SummaryPanel } from "@/components/wizard/SummaryPanel";
import { ObjectiveStep } from "@/components/wizard/steps/ObjectiveStep";
import { QualificationStep } from "@/components/wizard/steps/QualificationStep";
import { AudienceStep } from "@/components/wizard/steps/AudienceStep";
import { ProductsStep } from "@/components/wizard/steps/ProductsStep";
import { PayoutStep } from "@/components/wizard/steps/PayoutStep";
import { ConstraintsStep } from "@/components/wizard/steps/ConstraintsStep";
import { ReviewStep } from "@/components/wizard/steps/ReviewStep";
import { ChevronLeft, ChevronRight, Settings2 } from "lucide-react";
import { useNavigate } from "react-router-dom";

const STEPS = [ObjectiveStep, QualificationStep, AudienceStep, ProductsStep, PayoutStep, ConstraintsStep, ReviewStep];

export default function Builder() {
  const { step, setStep, next, prev } = useWizardStore();
  const navigate = useNavigate();
  const StepComponent = STEPS[step];
  const meta = WIZARD_STEPS[step];

  return (
    <AppShell>
      <div className="max-w-[1600px] mx-auto p-4 md:p-6">
        <PageHeader
          title="Scheme Builder"
          subtitle="A guided 7-step wizard. Add criteria, define audience, configure payout — all with live preview."
          actions={
            <Button variant="outline" onClick={() => navigate("/builder/advanced")}>
              <Settings2 className="h-4 w-4 mr-2" /> Advanced (modular)
            </Button>
          }
        />

        <Card className="p-4 mb-5 border-border/70 sticky top-14 z-20 bg-card/90 backdrop-blur">
          <StepProgress step={step} onStepClick={setStep} />
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-5">
          <section className="min-w-0">
            <Card className="p-5 md:p-6 border-border/70 mb-4">
              <div className="text-[11px] uppercase tracking-wider text-muted-foreground font-semibold mb-1">
                Step {step + 1} of {STEPS.length} · {meta.label}
              </div>
              <StepComponent />
            </Card>

            <div className="flex items-center justify-between gap-3">
              <Button variant="outline" onClick={prev} disabled={step === 0}>
                <ChevronLeft className="h-4 w-4 mr-1" /> Back
              </Button>
              <div className="text-xs text-muted-foreground hidden sm:block">{meta.description}</div>
              {step < STEPS.length - 1 ? (
                <Button onClick={next} className="bg-gradient-primary hover:opacity-90 shadow-glow">
                  Continue <ChevronRight className="h-4 w-4 ml-1" />
                </Button>
              ) : (
                <Button onClick={() => navigate("/simulation")} variant="outline">
                  Open simulation page <ChevronRight className="h-4 w-4 ml-1" />
                </Button>
              )}
            </div>
          </section>

          <aside className="lg:sticky lg:top-32 lg:self-start lg:max-h-[calc(100vh-9rem)] lg:overflow-y-auto pr-1">
            <SummaryPanel />
          </aside>
        </div>
      </div>
    </AppShell>
  );
}
