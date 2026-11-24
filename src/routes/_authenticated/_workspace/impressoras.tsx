import { createFileRoute } from "@tanstack/react-router";
import { ModulePlaceholder } from "@/components/common/ModulePlaceholder";
import { getModule } from "@/config/navigation";

export const Route = createFileRoute("/_authenticated/_workspace/impressoras")({
  head: () => ({
    meta: [
      { title: "Impressoras — 3D Manager" },
      { name: "description", content: "Módulo Impressoras do 3D Manager, gestão para negócios de impressão 3D." },
      { property: "og:title", content: "Impressoras — 3D Manager" },
      { property: "og:description", content: "Módulo Impressoras do 3D Manager." },
    ],
  }),
  component: () => <ModulePlaceholder module={getModule("/impressoras")} />,
});
