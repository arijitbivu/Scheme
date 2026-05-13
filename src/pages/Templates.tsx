import { useState } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { PageHeader } from "@/components/layout/PageHeader";
import { useSchemeStore } from "@/lib/scheme/store";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { LibraryBig, Search, ArrowRight, FileText } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

export default function Templates() {
  const { templates, historical, loadFromTemplate } = useSchemeStore();
  const [q, setQ] = useState("");
  const navigate = useNavigate();
  const all = [...templates, ...historical];
  const filtered = all.filter((s) =>
    s.name.toLowerCase().includes(q.toLowerCase()) ||
    s.tags.some((t) => t.toLowerCase().includes(q.toLowerCase()))
  );

  const use = (id: string) => {
    loadFromTemplate(id);
    toast.success("Template loaded", { description: "Customize it in the builder." });
    navigate("/builder");
  };

  return (
    <AppShell>
      <div className="max-w-7xl mx-auto p-6">
        <PageHeader
          title="Template Library"
          subtitle="Start from a proven scheme. Templates are fully editable — change any block to fit your needs."
          actions={
            <div className="relative">
              <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search templates…" className="pl-9 w-72 bg-card" />
            </div>
          }
        />

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((t) => (
            <Card key={t.id} className="p-5 border-border/70 hover:shadow-elevated hover:-translate-y-1 transition-spring group cursor-pointer flex flex-col" onClick={() => use(t.id)}>
              <div className="flex items-start justify-between mb-3">
                <div className="h-10 w-10 rounded-xl bg-gradient-primary grid place-items-center shadow-glow">
                  <FileText className="h-5 w-5 text-primary-foreground" />
                </div>
                <Badge variant="secondary" className={
                  t.status === "active" ? "bg-success-soft text-success border-0" :
                  t.status === "draft" ? "bg-warning-soft text-warning-foreground border-0" :
                  "bg-secondary text-muted-foreground border-0"
                }>{t.status}</Badge>
              </div>
              <h3 className="font-semibold text-foreground">{t.name}</h3>
              <p className="text-sm text-muted-foreground mt-1 line-clamp-2 flex-1">{t.description}</p>

              <div className="flex flex-wrap gap-1.5 mt-3">
                {t.tags.map((tag) => (
                  <Badge key={tag} variant="secondary" className="bg-primary-soft text-primary border-0 text-[10px]">#{tag}</Badge>
                ))}
              </div>

              <div className="flex items-center justify-between mt-4 pt-4 border-t border-border">
                <span className="text-xs text-muted-foreground">{t.blocks.length} blocks</span>
                <Button size="sm" variant="ghost" className="text-primary group-hover:bg-primary-soft">
                  Use template <ArrowRight className="h-3.5 w-3.5 ml-1" />
                </Button>
              </div>
            </Card>
          ))}

          {filtered.length === 0 && (
            <div className="col-span-full text-center py-16">
              <LibraryBig className="h-12 w-12 text-muted-foreground/50 mx-auto mb-3" />
              <p className="text-muted-foreground">No templates match your search.</p>
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
