import { AppShell } from "@/components/layout/AppShell";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Wand2 } from "lucide-react";

export default function AdvancedBuilder() {
  const navigate = useNavigate();
  return (
    <AppShell>
      <div className="max-w-3xl mx-auto p-6">
        <PageHeader
          title="Advanced (modular) builder"
          subtitle="The modular block-based builder. Use the guided wizard for most schemes."
          actions={
            <Button variant="outline" onClick={() => navigate("/builder")}>
              <ArrowLeft className="h-4 w-4 mr-2" /> Back to wizard
            </Button>
          }
        />
        <Card className="p-8 border-border/70 text-center bg-gradient-soft">
          <div className="h-12 w-12 rounded-2xl bg-gradient-primary text-primary-foreground grid place-items-center mx-auto mb-3 shadow-glow">
            <Wand2 className="h-6 w-6" />
          </div>
          <h3 className="font-semibold text-foreground">Use the new guided wizard</h3>
          <p className="text-sm text-muted-foreground mt-1 mb-4 max-w-md mx-auto">
            We've consolidated scheme creation into a single, friendlier 7-step wizard with live summary, nested rules, and a flexible payout configurator.
          </p>
          <Button onClick={() => navigate("/builder")} className="bg-gradient-primary hover:opacity-90 shadow-glow">
            Open Scheme Builder
          </Button>
        </Card>
      </div>
    </AppShell>
  );
}
