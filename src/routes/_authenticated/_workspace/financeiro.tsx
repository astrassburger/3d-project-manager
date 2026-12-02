import { createFileRoute } from "@tanstack/react-router";
import { ModulePlaceholder } from "@/components/common/ModulePlaceholder";
import { getModule } from "@/config/navigation";

export const Route = createFileRoute("/_authenticated/_workspace/financeiro")({
  head: () => ({
    meta: [
      { title: "Financeiro — 3D Manager" },
      { name: "description", content: "Módulo Financeiro do 3D Manager, gestão para negócios de impressão 3D." },
      { property: "og:title", content: "Financeiro — 3D Manager" },
      { property: "og:description", content: "Módulo Financeiro do 3D Manager." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => <ModulePlaceholder module={getModule("/financeiro")} />,
});
