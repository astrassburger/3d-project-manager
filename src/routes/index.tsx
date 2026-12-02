import { createFileRoute, Link } from "@tanstack/react-router";
import { Layers, Printer, Calculator } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "3D Manager — Gestão para negócios de impressão 3D" },
      { name: "description", content: "Controle filamentos, impressoras, produção, precificação e vendas da sua operação de impressão 3D." },
      { property: "og:title", content: "3D Manager — Gestão para impressão 3D" },
      { property: "og:description", content: "Filamentos, impressoras, produção, precificação e vendas em um só lugar." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-brand text-navy-foreground">
      <div className="tech-grid absolute inset-0" aria-hidden />
      <div className="relative mx-auto flex min-h-screen max-w-6xl flex-col px-6 py-8">
        <header className="flex items-center justify-between">
          <Logo inverted />
          <Button asChild variant="secondary" size="sm"><Link to="/auth">Entrar</Link></Button>
        </header>
        <main className="flex flex-1 flex-col justify-center py-16">
          <h1 className="max-w-3xl text-4xl font-semibold leading-tight sm:text-6xl">Sua operação de impressão 3D, organizada com precisão.</h1>
          <p className="mt-5 max-w-xl text-base opacity-80">Filamentos, impressoras, produção, precificação, pedidos e financeiro em uma única plataforma.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg"><Link to="/auth">Acessar o painel</Link></Button>
          </div>
          <ul className="mt-16 grid gap-4 sm:grid-cols-3">
            {[{ i: Layers, t: "Estoque de filamentos" }, { i: Printer, t: "Gestão de impressoras" }, { i: Calculator, t: "Precificação precisa" }].map(({ i: I, t }) => (
              <li key={t} className="flex items-center gap-3 rounded-xl border border-sidebar-border bg-sidebar-accent/40 p-4 text-sm"><I className="size-5 text-electric" />{t}</li>
            ))}
          </ul>
        </main>
      </div>
    </div>
  );
}
