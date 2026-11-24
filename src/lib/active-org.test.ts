import { describe, expect, it } from "vitest";
import { pickActiveMembership } from "@/services/organizations";
import type { Membership } from "@/types/organization";

const org = (id: string) => ({ id, name: id, slug: id, created_at: "", updated_at: "" });
const list: Membership[] = [
  { role: "owner", organization: org("a") },
  { role: "member", organization: org("b") },
];

describe("empresa ativa", () => {
  it("usa a empresa salva quando o usuário é membro dela", () => {
    expect(pickActiveMembership(list, "b")?.organization.id).toBe("b");
  });
  it("ignora uma empresa salva da qual o usuário não participa", () => {
    expect(pickActiveMembership(list, "x")?.organization.id).toBe("a");
  });
  it("retorna nulo sem empresas", () => {
    expect(pickActiveMembership([], "a")).toBeNull();
  });
});
