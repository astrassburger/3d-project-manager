import type { Database } from "@/integrations/supabase/types";

export type OrgRole = Database["public"]["Enums"]["org_role"];
export type Organization = Database["public"]["Tables"]["organizations"]["Row"];
export type OrganizationSettings = Database["public"]["Tables"]["organization_settings"]["Row"];
export type OrganizationSettingsUpdate = Database["public"]["Tables"]["organization_settings"]["Update"];
export type Profile = Database["public"]["Tables"]["profiles"]["Row"];

export interface Membership {
  role: OrgRole;
  organization: Organization;
}

export const ROLE_LABELS: Record<OrgRole, string> = {
  owner: "Proprietário",
  admin: "Administrador",
  member: "Membro",
};

export function canManageOrg(role: OrgRole): boolean {
  return role === "owner" || role === "admin";
}
