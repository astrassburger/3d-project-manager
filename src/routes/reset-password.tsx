import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Logo } from "@/components/brand/Logo";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { LoadingButton } from "@/components/common/LoadingButton";
import { friendlyError } from "@/services/errors";

export const Route = createFileRoute("/reset-password")({
  head: () => ({ meta: [{ title: "Redefinir senha — 3D Manager" }, { name: "description", content: "Defina uma nova senha no 3D Manager." }, { property: "og:title", content: "Redefinir senha — 3D Manager" }, { property: "og:description", content: "Defina uma nova senha." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: ResetPassword,
});

function ResetPassword() {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const submit = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();
    if (password.length < 8) return void toast.error("A senha deve ter pelo menos 8 caracteres.");
    if (password !== confirm) return void toast.error("As senhas não coincidem.");
    setLoading(true);
    const { error } = await supabase.auth.updateUser({ password });
    setLoading(false);
    if (error) return void toast.error(friendlyError(error));
    toast.success("Senha atualizada.");
    navigate({ to: "/dashboard", replace: true });
  };
  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <form onSubmit={submit} className="w-full max-w-sm space-y-5 rounded-2xl border bg-card p-8 shadow-elevated">
        <Logo />
        <h1 className="text-xl font-semibold">Nova senha</h1>
        <div className="space-y-1.5"><Label htmlFor="p1">Nova senha</Label><Input id="p1" type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" /></div>
        <div className="space-y-1.5"><Label htmlFor="p2">Confirmar senha</Label><Input id="p2" type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} autoComplete="new-password" /></div>
        <LoadingButton type="submit" className="w-full" loading={loading}>Salvar nova senha</LoadingButton>
      </form>
    </div>
  );
}
