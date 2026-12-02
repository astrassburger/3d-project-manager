import { createFileRoute, useRouter } from "@tanstack/react-router";
import { queryOptions, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { ImageUp, Lock } from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { SectionCard } from "@/components/common/SectionCard";
import { LoadingButton } from "@/components/common/LoadingButton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useWorkspace } from "@/hooks/use-workspace";
import { friendlyError } from "@/services/errors";
import { getLogoUrl, getOrganizationSettings, removeOrganizationLogo, updateMyProfile, updateOrganizationName, updateOrganizationSettings, uploadOrganizationLogo } from "@/services/organizations";
import { canManageOrg, ROLE_LABELS, type OrganizationSettings } from "@/types/organization";

const settingsQuery = (orgId: string) => queryOptions({ queryKey: ["org-settings", orgId], queryFn: () => getOrganizationSettings(orgId) });

export const Route = createFileRoute("/_authenticated/_workspace/configuracoes")({
  head: () => ({ meta: [{ title: "Configurações — 3D Manager" }, { name: "description", content: "Dados da empresa, preferências e parâmetros operacionais." }, { property: "og:title", content: "Configurações — 3D Manager" }, { property: "og:description", content: "Dados da empresa, preferências e parâmetros." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  loader: ({ context }) => context.queryClient.ensureQueryData(settingsQuery(context.workspace.active.organization.id)),
  component: SettingsPage,
});

type Draft = Partial<Record<keyof OrganizationSettings, string>>;
const toDraft = (s: OrganizationSettings | null): Draft => {
  const d: Draft = {};
  if (s) for (const [k, v] of Object.entries(s)) d[k as keyof OrganizationSettings] = v == null ? "" : String(v);
  return d;
};
const num = (v: string | undefined) => (v && v.trim() !== "" ? Number(v.replace(",", ".")) : null);
const txt = (v: string | undefined) => (v && v.trim() !== "" ? v.trim() : null);

function SettingsPage() {
  const { active, profile, user } = useWorkspace();
  const orgId = active.organization.id;
  const canEdit = canManageOrg(active.role);
  const { data } = useSuspenseQuery(settingsQuery(orgId));
  const qc = useQueryClient();
  const router = useRouter();
  const [d, setD] = useState<Draft>(() => toDraft(data));
  const [orgName, setOrgName] = useState(active.organization.name);
  const [fullName, setFullName] = useState(profile?.full_name ?? "");
  const [saving, setSaving] = useState<string | null>(null);
  const [logoUrl, setLogoUrl] = useState<string | null>(null);

  useEffect(() => { setD(toDraft(data)); }, [data]);
  useEffect(() => { void getLogoUrl(data?.logo_path ?? null).then(setLogoUrl); }, [data?.logo_path]);

  const set = (k: keyof OrganizationSettings) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setD((p) => ({ ...p, [k]: e.target.value }));
  const run = async (key: string, fn: () => Promise<void>, ok: string) => {
    setSaving(key);
    try { await fn(); await qc.invalidateQueries({ queryKey: ["org-settings", orgId] }); toast.success(ok); }
    catch (e) { toast.error(friendlyError(e)); }
    finally { setSaving(null); }
  };

  const saveCompany = (): Promise<void> | void => {
    if (orgName.trim().length < 2) return void toast.error("Informe o nome da empresa.");
    if (d.email && !/^\S+@\S+\.\S+$/.test(d.email)) return void toast.error("E-mail inválido.");
    if (d.cnpj && d.cnpj.replace(/\D/g, "").length !== 14) return void toast.error("CNPJ deve ter 14 dígitos.");
    return run("company", async () => {
      await updateOrganizationName(orgId, orgName.trim());
      await updateOrganizationSettings(orgId, { trade_name: txt(d.trade_name), email: txt(d.email), phone: txt(d.phone), cnpj: txt(d.cnpj), address: txt(d.address) });
      await router.invalidate();
    }, "Dados da empresa salvos.");
  };

  const params = ["energy_rate_kwh", "service_pct", "profit_margin_pct", "loss_pct", "maintenance_reserve_pct", "depreciation_months", "depreciation_hours"] as const;
  const saveParams = (): Promise<void> | void => {
    for (const p of params) { const n = num(d[p]); if (n !== null && (Number.isNaN(n) || n < 0)) return void toast.error("Use apenas números positivos."); }
    return run("params", () => updateOrganizationSettings(orgId, {
      energy_rate_kwh: num(d.energy_rate_kwh), service_pct: num(d.service_pct), profit_margin_pct: num(d.profit_margin_pct), loss_pct: num(d.loss_pct), maintenance_reserve_pct: num(d.maintenance_reserve_pct),
      depreciation_method: d.depreciation_method || "linear", depreciation_months: num(d.depreciation_months), depreciation_hours: num(d.depreciation_hours),
    }), "Parâmetros salvos.");
  };

  const onLogo = async (file: File | undefined): Promise<void> => {
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) return void toast.error("O logotipo deve ter no máximo 2 MB.");
    await run("logo", async () => {
      const path = await uploadOrganizationLogo(orgId, file);
      const old = data?.logo_path;
      await updateOrganizationSettings(orgId, { logo_path: path });
      if (old) await removeOrganizationLogo(old);
    }, "Logotipo atualizado.");
  };

  const field = (k: keyof OrganizationSettings, label: string, props: React.ComponentProps<typeof Input> = {}) => (
    <div className="space-y-1.5">
      <Label htmlFor={k}>{label}</Label>
      <Input id={k} value={d[k] ?? ""} onChange={set(k)} disabled={!canEdit} {...props} />
    </div>
  );

  return (
    <div className="space-y-6">
      <PageHeader title="Configurações" description="Dados da empresa, preferências e parâmetros operacionais." />
      {!canEdit ? <p className="flex items-center gap-2 rounded-lg border bg-muted px-3 py-2 text-sm text-muted-foreground"><Lock className="size-4" /> Seu papel ({ROLE_LABELS[active.role]}) permite apenas visualizar as configurações da empresa.</p> : null}
      <Tabs defaultValue="empresa">
        <TabsList className="flex h-auto w-full flex-wrap justify-start">
          <TabsTrigger value="empresa">Empresa</TabsTrigger>
          <TabsTrigger value="preferencias">Preferências</TabsTrigger>
          <TabsTrigger value="parametros">Parâmetros operacionais</TabsTrigger>
          <TabsTrigger value="conta">Minha conta</TabsTrigger>
        </TabsList>

        <TabsContent value="empresa" className="mt-4 space-y-4">
          <SectionCard title="Logotipo" description="PNG, JPG ou WEBP até 2 MB">
            <div className="flex items-center gap-4">
              <div className="flex size-20 items-center justify-center overflow-hidden rounded-xl border bg-muted">
                {logoUrl ? <img src={logoUrl} alt="Logotipo da empresa" className="size-full object-contain" /> : <ImageUp className="size-6 text-muted-foreground" />}
              </div>
              {canEdit ? (
                <Label className="cursor-pointer rounded-md border bg-background px-3 py-2 text-sm font-medium hover:bg-accent">
                  {saving === "logo" ? "Enviando..." : "Enviar logotipo"}
                  <input type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" disabled={saving === "logo"} onChange={(e) => void onLogo(e.target.files?.[0])} />
                </Label>
              ) : null}
            </div>
          </SectionCard>
          <SectionCard title="Dados da empresa">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-1.5"><Label htmlFor="org_name">Nome da empresa</Label><Input id="org_name" value={orgName} onChange={(e) => setOrgName(e.target.value)} disabled={!canEdit} /></div>
              {field("trade_name", "Nome fantasia")}
              {field("email", "E-mail", { type: "email" })}
              {field("phone", "Telefone", { type: "tel", placeholder: "(00) 00000-0000" })}
              {field("cnpj", "CNPJ (opcional)", { placeholder: "00.000.000/0000-00" })}
              <div className="space-y-1.5 md:col-span-2"><Label htmlFor="address">Endereço (opcional)</Label><Textarea id="address" value={d.address ?? ""} onChange={set("address")} disabled={!canEdit} rows={2} /></div>
            </div>
            {canEdit ? <div className="mt-4 flex justify-end"><LoadingButton loading={saving === "company"} onClick={() => void saveCompany()}>Salvar dados</LoadingButton></div> : null}
          </SectionCard>
        </TabsContent>

        <TabsContent value="preferencias" className="mt-4">
          <SectionCard title="Preferências regionais" description="Padrão do sistema para o Brasil. Outras opções serão liberadas com a versão multiempresa.">
            <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {[["Moeda", "Real brasileiro (R$)"], ["Unidade de peso", "Gramas (g) / quilogramas (kg)"], ["Unidade de tempo", "Horas e minutos"], ["Fuso horário", "America/Sao_Paulo"], ["Formato de data", "DD/MM/AAAA"], ["Energia", "kWh"]].map(([k, v]) => (
                <div key={k} className="rounded-lg border bg-muted/40 p-3"><dt className="text-xs text-muted-foreground">{k}</dt><dd className="mt-1 text-sm font-medium">{v}</dd></div>
              ))}
            </dl>
          </SectionCard>
        </TabsContent>

        <TabsContent value="parametros" className="mt-4">
          <SectionCard title="Parâmetros operacionais" description="Serão usados pelo motor de precificação nas próximas etapas.">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {field("energy_rate_kwh", "Tarifa de energia (R$/kWh)", { inputMode: "decimal", placeholder: "0,00" })}
              {field("service_pct", "Percentual de serviço (%)", { inputMode: "decimal" })}
              {field("profit_margin_pct", "Margem de lucro desejada (%)", { inputMode: "decimal" })}
              {field("loss_pct", "Percentual de perdas (%)", { inputMode: "decimal" })}
              {field("maintenance_reserve_pct", "Reserva de manutenção (%)", { inputMode: "decimal" })}
              <div className="space-y-1.5">
                <Label>Critério de depreciação</Label>
                <Select value={d.depreciation_method || "linear"} onValueChange={(v) => setD((p) => ({ ...p, depreciation_method: v }))} disabled={!canEdit}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent><SelectItem value="linear">Linear por tempo (meses)</SelectItem><SelectItem value="hours">Por horas de uso</SelectItem></SelectContent>
                </Select>
              </div>
              {d.depreciation_method === "hours" ? field("depreciation_hours", "Vida útil (horas)", { inputMode: "numeric" }) : field("depreciation_months", "Vida útil (meses)", { inputMode: "numeric" })}
            </div>
            {canEdit ? <div className="mt-4 flex justify-end"><LoadingButton loading={saving === "params"} onClick={() => void saveParams()}>Salvar parâmetros</LoadingButton></div> : null}
          </SectionCard>
        </TabsContent>

        <TabsContent value="conta" className="mt-4">
          <SectionCard title="Minha conta" description={user.email ?? ""}>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-1.5"><Label htmlFor="full_name">Nome completo</Label><Input id="full_name" value={fullName} onChange={(e) => setFullName(e.target.value)} /></div>
              <div className="space-y-1.5"><Label>Papel na empresa</Label><Input value={ROLE_LABELS[active.role]} disabled /></div>
            </div>
            <div className="mt-4 flex justify-end">
              <LoadingButton loading={saving === "profile"} onClick={() => void run("profile", async () => { await updateMyProfile(user.id, fullName.trim()); await router.invalidate(); }, "Perfil atualizado.")}>Salvar perfil</LoadingButton>
            </div>
          </SectionCard>
        </TabsContent>
      </Tabs>
    </div>
  );
}
