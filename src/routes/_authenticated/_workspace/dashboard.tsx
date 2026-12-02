import { createFileRoute, Link } from "@tanstack/react-router";
import { AlertTriangle, Activity, BarChart3, Clock, DollarSign, Factory, Layers, PieChart, Printer, ShoppingCart, TrendingUp, Cpu, PackageOpen } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { SectionCard } from "@/components/common/SectionCard";
import { EmptyState } from "@/components/common/EmptyState";
import { Button } from "@/components/ui/button";
import { useWorkspace } from "@/hooks/use-workspace";
import { formatDate, greeting } from "@/lib/format";
import type { ModulePath } from "@/config/navigation";

export const Route = createFileRoute("/_authenticated/_workspace/dashboard")({
  head: () => ({
    meta: [
      { title: "Dashboard — 3D Manager" },
      { name: "description", content: "Visão geral da operação de impressão 3D." },
      { property: "og:title", content: "Dashboard — 3D Manager" },
      { property: "og:description", content: "Visão geral da operação de impressão 3D." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Dashboard,
});

interface Kpi { label: string; icon: LucideIcon; hint: string; to: ModulePath }
const KPIS: Kpi[] = [
  { label: "Faturamento do mês", icon: DollarSign, hint: "Registre pedidos para ver o faturamento.", to: "/pedidos" },
  { label: "Lucro estimado", icon: TrendingUp, hint: "Depende de pedidos e precificação.", to: "/precificacao" },
  { label: "Pedidos em aberto", icon: ShoppingCart, hint: "Nenhum pedido cadastrado.", to: "/pedidos" },
  { label: "Impressoras disponíveis", icon: Printer, hint: "Cadastre sua primeira impressora.", to: "/impressoras" },
  { label: "Impressoras em operação", icon: Cpu, hint: "Sem impressoras cadastradas.", to: "/impressoras" },
  { label: "Estoque de filamentos", icon: Layers, hint: "Cadastre seus filamentos.", to: "/filamentos" },
  { label: "Horas de impressão no mês", icon: Clock, hint: "Ainda não existem dados de produção.", to: "/producao" },
];

function Dashboard() {
  const { profile, user, active } = useWorkspace();
  const first = (profile?.full_name || user.email || "").split(/[\s@]/)[0];
  return (
    <div className="space-y-6">
      <div className="relative overflow-hidden rounded-2xl bg-brand p-6 text-navy-foreground shadow-elevated sm:p-8">
        <div className="tech-grid absolute inset-0 opacity-60" aria-hidden />
        <div className="relative">
          <p className="text-sm opacity-80">{formatDate(new Date())}</p>
          <h1 className="mt-1 text-2xl font-semibold sm:text-3xl">{greeting()}, {first}</h1>
          <p className="mt-2 max-w-xl text-sm opacity-85">Painel de {active.organization.name}. Os indicadores serão preenchidos conforme você cadastrar impressoras, filamentos e pedidos.</p>
          <div className="mt-5 flex flex-wrap gap-2">
            <Button asChild variant="secondary" size="sm"><Link to="/impressoras">Impressoras</Link></Button>
            <Button asChild variant="secondary" size="sm"><Link to="/filamentos">Filamentos</Link></Button>
            <Button asChild variant="secondary" size="sm"><Link to="/configuracoes">Configurar parâmetros</Link></Button>
          </div>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {KPIS.map((k) => (
          <Link key={k.label} to={k.to} className="group rounded-xl border bg-card p-4 shadow-card transition hover:border-primary/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-muted-foreground">{k.label}</span>
              <span className="flex size-8 items-center justify-center rounded-lg bg-accent text-accent-foreground"><k.icon className="size-4" /></span>
            </div>
            <p className="mt-3 font-display text-2xl font-semibold text-muted-foreground tabular">—</p>
            <p className="mt-1 text-xs text-muted-foreground group-hover:text-primary">{k.hint}</p>
          </Link>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <SectionCard title="Faturamento mensal" description="Receita por mês"><EmptyState compact icon={BarChart3} title="Sem vendas registradas" description="O gráfico aparece quando houver pedidos." /></SectionCard>
        <SectionCard title="Evolução de custos" description="Material, energia e manutenção"><EmptyState compact icon={TrendingUp} title="Sem custos registrados" /></SectionCard>
        <SectionCard title="Distribuição de despesas" description="Por categoria"><EmptyState compact icon={PieChart} title="Nenhum lançamento financeiro" /></SectionCard>
        <SectionCard title="Produção por período" description="Horas e peças impressas"><EmptyState compact icon={Factory} title="Ainda não existem dados de produção." /></SectionCard>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <SectionCard title="Pedidos recentes" className="lg:col-span-2"><EmptyState compact icon={ShoppingCart} title="Nenhum pedido cadastrado." action={<Button asChild size="sm" variant="outline"><Link to="/pedidos">Ver pedidos</Link></Button>} /></SectionCard>
        <SectionCard title="Atividades recentes"><EmptyState compact icon={Activity} title="Nenhuma atividade registrada." /></SectionCard>
        <SectionCard title="Situação dos equipamentos"><EmptyState compact icon={Printer} title="Cadastre sua primeira impressora." action={<Button asChild size="sm" variant="outline"><Link to="/impressoras">Impressoras</Link></Button>} /></SectionCard>
        <SectionCard title="Alertas operacionais"><EmptyState compact icon={AlertTriangle} title="Nenhum alerta no momento." /></SectionCard>
        <SectionCard title="Estoque baixo"><EmptyState compact icon={PackageOpen} title="Cadastre seus filamentos para acompanhar o estoque." action={<Button asChild size="sm" variant="outline"><Link to="/filamentos">Filamentos</Link></Button>} /></SectionCard>
      </div>
    </div>
  );
}
