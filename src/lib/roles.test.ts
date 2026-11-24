import { describe, expect, it } from "vitest";
import { canManageOrg } from "@/types/organization";

describe("permissões da empresa", () => {
  it("owner e admin podem alterar configurações", () => {
    expect(canManageOrg("owner")).toBe(true);
    expect(canManageOrg("admin")).toBe(true);
  });
  it("member não pode alterar configurações", () => {
    expect(canManageOrg("member")).toBe(false);
  });
});
