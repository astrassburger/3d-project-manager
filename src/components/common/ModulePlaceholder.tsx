import { CheckCircle2 } from "lucide-react";
import { PageHeader } from "./PageHeader";
import { EmptyState } from "./EmptyState";
import { SectionCard } from "./SectionCard";
import { Badge } from "@/components/ui/badge";
import type { AppModule } from "@/config/navigation";

export function ModulePlaceholder({ module }: { module: AppModule }) {
  return (
    <div className="space-y-6">
      <PageHeader title={module.label} description={module.description} actions={<Badge variant="secondary">Em desenvolvimento</Badge>} />
      <EmptyState icon={module.icon} title={module.emptyMessage} description="Este módulo será liberado nas próximas etapas do 3D Manager. Nenhum dado foi cadastrado ainda." />
      {module.roadmap.length > 0 ? (
        <SectionCard title="O que estará disponível" description="Recursos planejados para este módulo">
          <ul className="grid gap-2 sm:grid-cols-2">
            {module.roadmap.map((item) => (
              <li key={item} className="flex items-center gap-2 text-sm text-muted-foreground">
                <CheckCircle2 className="size-4 text-primary" />
                {item}
              </li>
            ))}
          </ul>
        </SectionCard>
      ) : null}
    </div>
  );
}
