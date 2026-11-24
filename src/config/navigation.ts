import {
  LayoutDashboard,
  Layers,
  Printer,
  Package,
  Calculator,
  Factory,
  ShoppingCart,
  Wallet,
  BarChart3,
  Settings,
  type LucideIcon,
} from "lucide-react";

export type ModulePath =
  | "/dashboard"
  | "/filamentos"
  | "/impressoras"
  | "/produtos"
  | "/precificacao"
  | "/producao"
  | "/pedidos"
  | "/financeiro"
  | "/relatorios"
  | "/configuracoes";

export interface AppModule {
  path: ModulePath;
  label: string;
  icon: LucideIcon;
  description: string;
  /** Recursos planejados para as próximas etapas. */
  roadmap: string[];
  emptyMessage: string;
  available: boolean;
}

export const MODULES: AppModule[] = [
  {
    path: "/dashboard",
    label: "Dashboard",
    icon: LayoutDashboard,
    description: "Visão geral da operação.",
    roadmap: [],
    emptyMessage: "",
    available: true,
  },
  {
    path: "/filamentos",
    label: "Filamentos",
    icon: Layers,
    description: "Materiais, fabricantes, cores, rolos, compras e movimentações de estoque.",
    roadmap: ["Cadastro de materiais e fabricantes", "Controle de rolos e cores", "Compras e movimentações de estoque", "Alertas de estoque baixo"],
    emptyMessage: "Cadastre seus filamentos para acompanhar o estoque.",
    available: false,
  },
  {
    path: "/impressoras",
    label: "Impressoras",
    icon: Printer,
    description: "Equipamentos, aquisição, depreciação, manutenção e consumo energético.",
    roadmap: ["Cadastro de modelos e fabricantes", "Aquisição e depreciação", "Histórico de manutenção", "Consumo energético (kWh)"],
    emptyMessage: "Cadastre sua primeira impressora.",
    available: false,
  },
  {
    path: "/produtos",
    label: "Produtos",
    icon: Package,
    description: "Produtos, imagens, arquivos STL/3MF, versões e fichas técnicas.",
    roadmap: ["Catálogo de produtos", "Arquivos STL/3MF e versões", "Fichas técnicas", "Materiais utilizados"],
    emptyMessage: "Nenhum produto cadastrado.",
    available: false,
  },
  {
    path: "/precificacao",
    label: "Precificação",
    icon: Calculator,
    description: "Formação de preços com filamento, energia, depreciação, taxas e lucro.",
    roadmap: ["Custo de material e energia", "Depreciação e manutenção", "Taxas de canais de venda", "Margem de lucro"],
    emptyMessage: "A precificação usará os parâmetros definidos em Configurações.",
    available: false,
  },
  {
    path: "/producao",
    label: "Produção",
    icon: Factory,
    description: "Ordens de produção, execuções, consumo de materiais e falhas.",
    roadmap: ["Ordens de produção", "Execuções por impressora", "Consumo real de material", "Registro de falhas"],
    emptyMessage: "Ainda não existem dados de produção.",
    available: false,
  },
  {
    path: "/pedidos",
    label: "Pedidos e Vendas",
    icon: ShoppingCart,
    description: "Clientes, pedidos, canais de venda, pagamentos e entregas.",
    roadmap: ["Clientes", "Pedidos e itens", "Canais: Instagram, WhatsApp, marketplaces", "Pagamentos e entregas"],
    emptyMessage: "Nenhum pedido cadastrado.",
    available: false,
  },
  {
    path: "/financeiro",
    label: "Financeiro",
    icon: Wallet,
    description: "Receitas, despesas, contas a pagar e a receber.",
    roadmap: ["Receitas e despesas", "Contas a pagar", "Contas a receber", "Resultado do período"],
    emptyMessage: "Nenhum lançamento financeiro registrado.",
    available: false,
  },
  {
    path: "/relatorios",
    label: "Relatórios",
    icon: BarChart3,
    description: "Indicadores operacionais, comerciais e financeiros.",
    roadmap: ["Indicadores operacionais", "Desempenho comercial", "Resultados financeiros"],
    emptyMessage: "Os relatórios aparecerão quando houver dados registrados.",
    available: false,
  },
  {
    path: "/configuracoes",
    label: "Configurações",
    icon: Settings,
    description: "Dados da empresa, preferências e parâmetros operacionais.",
    roadmap: [],
    emptyMessage: "",
    available: true,
  },
];

export function getModule(path: ModulePath): AppModule {
  const m = MODULES.find((x) => x.path === path);
  if (!m) throw new Error(`Módulo não encontrado: ${path}`);
  return m;
}
