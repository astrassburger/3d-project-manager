import { describe, expect, it } from "vitest";
import { slugify } from "./slug";

describe("slugify", () => {
  it("remove acentos e espaços do nome da empresa", () => {
    expect(slugify("Três Marias Studio")).toBe("tres-marias-studio");
  });
  it("remove símbolos nas pontas", () => {
    expect(slugify("  --3D & Cia!  ")).toBe("3d-cia");
  });
});
