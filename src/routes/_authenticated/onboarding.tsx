import { createFileRoute, redirect, useNavigate, useRouter } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { Logo } from "@/components/brand/Logo";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { LoadingButton } from "@/components/common/LoadingButton";
import { createOrganization, listMyMemberships, storeActiveOrgId } from "@/services/organizations";
import { friendlyError } from "@/services/errors";
import { slugify } from "@/lib/slug";

export const Route = createFileRoute("/_authenticated/onboarding")({
  head: () => ({ meta: [{ title: "Criar empresa — 3D Manager" }, { name: "description", content: "Cadastre sua empresa no 3D Manager." }, { property: "og:title", content: "Criar empresa — 3D Manager" }, { property: "og:description", content: "Cadastre sua empresa no 3D Manager." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  beforeLoad: async ({ context }) => {
    const m = await listMyMemberships(context.user.id);
    if (m.length > 0) throw redirect({ to: "/dashboard" });
  },
  component: Onboarding,
});

function Onboarding() {
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [touched, setTouched] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const router = useRouter();
  const effSlug = touched ? slug : slugify(name);
  const valid = name.trim().length >= 2 && /^[a-z0-9]+(-[a-z0-9]+)*$/.test(effSlug);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!valid || loading) return;
    setLoading(true);
    try {
      const id = await createOrganization(name.trim(), effSlug);
      storeActiveOrgId(id);
      toast.success("Empresa criada com sucesso.");
      await router.invalidate();
      navigate({ to: "/dashboard", replace: true });
    } catch (err) {
      toast.error(friendlyError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <form onSubmit={submit} className="w-full max-w-md space-y-6 rounded-2xl border bg-card p-8 shadow-elevated">
        <Logo />
        <div>
          <h1 className="text-xl font-semibold">Cadastre sua empresa</h1>
          <p className="mt-1 text-sm text-muted-foreground">Você será o proprietário e poderá convidar sua equipe depois.</p>
        </div>
        <div className="space-y-2">
          <Label htmlFor="org-name">Nome da empresa</Label>
          <Input id="org-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex.: Três Marias Studio" maxLength={120} required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="org-slug">Identificador</Label>
          <Input id="org-slug" value={effSlug} onChange={(e) => { setTouched(true); setSlug(slugify(e.target.value)); }} />
          <p className="text-xs text-muted-foreground">Apenas letras minúsculas, números e hífens.</p>
        </div>
        <LoadingButton type="submit" className="w-full" loading={loading} disabled={!valid}>Criar empresa</LoadingButton>
      </form>
    </div>
  );
}
