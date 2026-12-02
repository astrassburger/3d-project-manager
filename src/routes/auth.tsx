import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";
import { Logo } from "@/components/brand/Logo";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { LoadingButton } from "@/components/common/LoadingButton";
import { friendlyError } from "@/services/errors";

export const Route = createFileRoute("/auth")({
  head: () => ({ meta: [{ title: "Entrar — 3D Manager" }, { name: "description", content: "Acesse o 3D Manager, gestão para negócios de impressão 3D." }, { property: "og:title", content: "Entrar — 3D Manager" }, { property: "og:description", content: "Acesse o 3D Manager." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: AuthPage,
});

type Mode = "signin" | "signup" | "forgot";

function GoogleIcon() {
  return (<svg viewBox="0 0 24 24" className="size-[18px]" aria-hidden="true"><path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"/><path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"/><path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"/></svg>);
}

function AuthPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<Mode>("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    void supabase.auth.getUser().then(({ data }) => { if (data.user) navigate({ to: "/dashboard", replace: true }); });
  }, [navigate]);

  const submit = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();
    setNotice(null);
    if (!/^\S+@\S+\.\S+$/.test(email)) return void toast.error("Informe um e-mail válido.");
    if (mode !== "forgot" && password.length < 8) return void toast.error("A senha deve ter pelo menos 8 caracteres.");
    if (mode === "signup" && name.trim().length < 2) return void toast.error("Informe seu nome.");
    setLoading(true);
    try {
      if (mode === "signin") {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        navigate({ to: "/dashboard", replace: true });
      } else if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: window.location.origin + "/dashboard", data: { full_name: name.trim() } } });
        if (error) throw error;
        if (data.session) navigate({ to: "/onboarding", replace: true });
        else setNotice("Enviamos um link de confirmação para seu e-mail. Confirme para entrar.");
      } else {
        const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: window.location.origin + "/reset-password" });
        if (error) throw error;
        setNotice("Se o e-mail estiver cadastrado, você receberá um link para redefinir a senha.");
      }
    } catch (err) {
      toast.error(friendlyError(err));
    } finally {
      setLoading(false);
    }
  };

  const google = async (): Promise<void> => {
    const result = await lovable.auth.signInWithOAuth("google", { redirect_uri: window.location.origin + "/auth" });
    if (result.error) return void toast.error(friendlyError(result.error));
    if (result.redirected) return;
    navigate({ to: "/dashboard", replace: true });
  };

  const titles: Record<Mode, string> = { signin: "Entrar na sua conta", signup: "Criar conta", forgot: "Recuperar senha" };

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <aside className="relative hidden overflow-hidden bg-brand p-12 text-navy-foreground lg:flex lg:flex-col lg:justify-between">
        <div className="tech-grid absolute inset-0" aria-hidden />
        <Logo inverted className="relative" />
        <div className="relative max-w-md space-y-4">
          <h2 className="text-4xl font-semibold leading-tight">Gestão completa para sua operação de impressão 3D.</h2>
          <p className="text-sm opacity-80">Filamentos, impressoras, produção, precificação e vendas em um só lugar.</p>
        </div>
        <p className="relative text-xs opacity-60">3D Manager</p>
      </aside>
      <main className="flex items-center justify-center p-6">
        <div className="w-full max-w-sm space-y-6">
          <Logo className="lg:hidden" />
          <div>
            <h1 className="text-2xl font-semibold">{titles[mode]}</h1>
            <p className="mt-1 text-sm text-muted-foreground">{mode === "forgot" ? "Informe seu e-mail para receber o link." : "Acesse o painel da sua empresa."}</p>
          </div>
          {mode !== "forgot" ? (
            <>
              <Button type="button" variant="outline" className="h-10 w-full" onClick={() => void google()}><GoogleIcon /> Continuar com Google</Button>
              <div className="flex items-center gap-3 text-xs text-muted-foreground"><span className="h-px flex-1 bg-border" />ou<span className="h-px flex-1 bg-border" /></div>
            </>
          ) : null}
          <form onSubmit={submit} className="space-y-4" noValidate>
            {mode === "signup" ? (<div className="space-y-1.5"><Label htmlFor="name">Nome completo</Label><Input id="name" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" /></div>) : null}
            <div className="space-y-1.5"><Label htmlFor="email">E-mail</Label><Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" /></div>
            {mode !== "forgot" ? (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between"><Label htmlFor="password">Senha</Label>{mode === "signin" ? <button type="button" className="text-xs text-primary hover:underline" onClick={() => setMode("forgot")}>Esqueci a senha</button> : null}</div>
                <Input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete={mode === "signup" ? "new-password" : "current-password"} />
              </div>
            ) : null}
            {notice ? <p className="rounded-md border border-success/30 bg-success/10 px-3 py-2 text-sm text-foreground">{notice}</p> : null}
            <LoadingButton type="submit" className="h-10 w-full" loading={loading}>{mode === "signin" ? "Entrar" : mode === "signup" ? "Criar conta" : "Enviar link"}</LoadingButton>
          </form>
          <p className="text-center text-sm text-muted-foreground">
            {mode === "signin" ? <>Não tem conta? <button className="font-medium text-primary hover:underline" onClick={() => { setMode("signup"); setNotice(null); }}>Criar conta</button></> : <button className="font-medium text-primary hover:underline" onClick={() => { setMode("signin"); setNotice(null); }}>Voltar para entrar</button>}
          </p>
        </div>
      </main>
    </div>
  );
}
