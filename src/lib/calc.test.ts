import { describe, expect, it } from "vitest";
import { accumulatedDepreciation, costPerGram, depreciationPerHour, energyCostPerHour, nextBalance, stockLevel, validateDepreciation } from "./calc";

describe("custo por grama", () => {
  it("usa valor de aquisição / peso líquido original", () => {
    expect(costPerGram(120, 1000)).toBeCloseTo(0.12);
  });
  it("rejeita peso zero", () => {
    expect(costPerGram(120, 0)).toBeNull();
  });
});

describe("saldo de rolos", () => {
  it("consumo reduz o saldo", () => {
    expect(nextBalance(800, 1000, "consumption", 150)).toEqual({ ok: true, balance: 650 });
  });
  it("perda não pode deixar saldo negativo", () => {
    expect(nextBalance(100, 1000, "loss", 101).ok).toBe(false);
  });
  it("entrada não pode passar do peso original", () => {
    expect(nextBalance(900, 1000, "entry", 200).ok).toBe(false);
  });
  it("ajuste positivo pode passar do original com justificativa", () => {
    expect(nextBalance(990, 1000, "adjust_in", 20, "Rolo veio com mais")).toEqual({ ok: true, balance: 1010 });
  });
  it("ajuste sem justificativa é recusado", () => {
    expect(nextBalance(500, 1000, "adjust_out", 10, " ").ok).toBe(false);
  });
});

describe("depreciação", () => {
  const p = { acquisitionValue: 2000, residualValue: 400, lifetimeHours: 4000 };
  it("(aquisição - residual) / vida útil", () => {
    expect(depreciationPerHour(p)).toBeCloseTo(0.4);
  });
  it("acumulada limitada ao total", () => {
    expect(accumulatedDepreciation(p, 100)).toBeCloseTo(40);
    expect(accumulatedDepreciation(p, 10000)).toBe(1600);
  });
  it("residual deve ser menor que aquisição", () => {
    expect(validateDepreciation({ ...p, residualValue: 2000 })).not.toBeNull();
    expect(depreciationPerHour({ ...p, lifetimeHours: 0 })).toBeNull();
  });
});

describe("energia", () => {
  it("consumo médio × tarifa", () => {
    expect(energyCostPerHour(0.08, 0.9)).toBeCloseTo(0.072);
  });
  it("sem consumo médio não calcula", () => {
    expect(energyCostPerHour(null, 0.9)).toBeNull();
  });
});

describe("alerta de estoque", () => {
  it("classifica esgotado, baixo e ok", () => {
    expect(stockLevel(0, 200)).toBe("out");
    expect(stockLevel(150, 200)).toBe("low");
    expect(stockLevel(500, 200)).toBe("ok");
    expect(stockLevel(50, 0)).toBe("ok");
  });
});
