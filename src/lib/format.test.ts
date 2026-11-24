import { describe, expect, it } from "vitest";
import { formatCurrency, formatDate, formatDuration, formatTime, formatWeight } from "./format";

describe("regionalização", () => {
  it("formata moeda como R$ 1.234,56", () => {
    expect(formatCurrency(1234.56)).toBe("R$ 1.234,56");
  });
  it("formata data como DD/MM/AAAA no fuso de São Paulo", () => {
    // 02:00 UTC de 01/03 ainda é 28/02 em São Paulo (UTC-3)
    expect(formatDate("2026-03-01T02:00:00Z")).toBe("28/02/2026");
  });
  it("usa relógio de 24 horas", () => {
    expect(formatTime("2026-03-01T20:30:00Z")).toBe("17:30");
  });
  it("formata pesos em g e kg", () => {
    expect(formatWeight(250)).toBe("250 g");
    expect(formatWeight(1500)).toBe("1,5 kg");
  });
  it("formata tempo em horas e minutos", () => {
    expect(formatDuration(125)).toBe("2h 05min");
    expect(formatDuration(45)).toBe("45min");
  });
});
