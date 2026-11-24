import { supabase } from "@/integrations/supabase/client";
import type { Membership, OrganizationSettings, OrganizationSettingsUpdate, Profile } from "@/types/organization";

const ACTIVE_ORG_KEY = "3dm.activeOrganizationId";

export async function listMyMemberships(userId: string): Promise<Membership[]> {
  const { data, error } = await supabase
    .from("organization_members")
    .select("role, organization:organizations(*)")
    .eq("user_id", userId)
    .order("created_at", { ascending: true });
  if (error) throw error;
  return (data ?? [])
    .filter((r) => r.organization)
    .map((r) => ({ role: r.role, organization: r.organization! }));
}

export async function getMyProfile(userId: string): Promise<Profile | null> {
  const { data, error } = await supabase.from("profiles").select("*").eq("id", userId).maybeSingle();
  if (error) throw error;
  return data;
}

export async function updateMyProfile(userId: string, fullName: string) {
  const { error } = await supabase.from("profiles").update({ full_name: fullName }).eq("id", userId);
  if (error) throw error;
}

export async function createOrganization(name: string, slug: string): Promise<string> {
  const { data, error } = await supabase.rpc("create_organization", { _name: name, _slug: slug });
  if (error) throw error;
  return data;
}

export async function updateOrganizationName(orgId: string, name: string) {
  const { error } = await supabase.from("organizations").update({ name }).eq("id", orgId);
  if (error) throw error;
}

export async function getOrganizationSettings(orgId: string): Promise<OrganizationSettings | null> {
  const { data, error } = await supabase.from("organization_settings").select("*").eq("organization_id", orgId).maybeSingle();
  if (error) throw error;
  return data;
}

export async function updateOrganizationSettings(orgId: string, patch: OrganizationSettingsUpdate) {
  const { error } = await supabase.from("organization_settings").update(patch).eq("organization_id", orgId);
  if (error) throw error;
}

const LOGO_BUCKET = "org-logos";

export async function uploadOrganizationLogo(orgId: string, file: File): Promise<string> {
  const ext = file.name.split(".").pop()?.toLowerCase() ?? "png";
  const path = `${orgId}/logo-${Date.now()}.${ext}`;
  const { error } = await supabase.storage.from(LOGO_BUCKET).upload(path, file, { upsert: true, contentType: file.type });
  if (error) throw error;
  return path;
}

export async function removeOrganizationLogo(path: string) {
  await supabase.storage.from(LOGO_BUCKET).remove([path]);
}

export async function getLogoUrl(path: string | null): Promise<string | null> {
  if (!path) return null;
  const { data, error } = await supabase.storage.from(LOGO_BUCKET).createSignedUrl(path, 60 * 60);
  if (error) return null;
  return data.signedUrl;
}

/** Preferência local de qual empresa está ativa (o acesso real é validado no banco). */
export function getStoredActiveOrgId(): string | null {
  try {
    return localStorage.getItem(ACTIVE_ORG_KEY);
  } catch {
    return null;
  }
}
export function storeActiveOrgId(id: string) {
  try {
    localStorage.setItem(ACTIVE_ORG_KEY, id);
  } catch {
    /* ignore */
  }
}

export function pickActiveMembership(memberships: Membership[], storedId: string | null): Membership | null {
  return memberships.find((m) => m.organization.id === storedId) ?? memberships[0] ?? null;
}
