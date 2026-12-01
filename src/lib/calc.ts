/** Regras de cálculo do 3D Manager (Etapa 2). Funções puras e testadas. */

export type MovementKind = "entry" | "consumption" | "loss" | "adjust_in" | "adjust_out";

/** Custo por grama = valor de aquisição / peso líquido original (g). */
export function costPerGram(acquisitionCost: number, originalNetWeightG: number): number | null {
  if (!(originalNetWeightG > 0) || !(acquisitionCost >= 0)) return null;
  return acquisitionCost / originalNetWeightG;
}

export function isIncrease(kind: MovementKind): boolean {
  return kind === "entry" || kind === "adjust_in";
}

export type BalanceResult = { ok: true; balance: number } | { ok: false; error: string };

/** Mesmas regras aplicadas no banco: saldo nunca negativo; entrada não passa do peso original; ajustes exigem motivo. */
export function nextBalance(current: number, original: number, kind: MovementKind, qty: number, reason?: string | null): BalanceResult {
  if (!(qty > 0)) return { ok: false, error: "Informe uma quantidade maior que zero." };
  if ((kind === "adjust_in" || kind === "adjust_out") && !reason?.trim()) return { ok: false, error: "Ajustes exigem justificativa." };
  const balance = Math.round((isIncrease(kind) ? current + qty : current - qty) * 100) / 100;
  if (balance < 0) return { ok: false, error: "Saldo insuficiente no rolo." };
  if (kind === "entry" && balance > original) return { ok: false, error: "A entrada ultrapassa o peso original do rolo. Use um ajuste positivo com justificativa." };
  return { ok: true, balance };
}

export interface DepreciationInput {
  acquisitionValue: number | null;
  residualValue: number | null;
  lifetimeHours: number | null;
}

export function validateDepreciation(i: DepreciationInput): string | null {
  if (i.acquisitionValue == null || !(i.acquisitionValue > 0)) return "O valor de aquisição deve ser maior que zero.";
  if (i.residualValue == null || i.residualValue < 0) return "O valor residual deve ser maior ou igual a zero.";
  if (i.residualValue >= i.acquisitionValue) return "O valor residual deve ser menor que o valor de aquisição.";
  if (i.lifetimeHours == null || !(i.lifetimeHours > 0)) return "A vida útil deve ser maior que zero.";
  return null;
}

/** Depreciação por hora = (aquisição − residual) / vida útil (h). */
export function depreciationPerHour(i: DepreciationInput): number | null {
  if (validateDepreciation(i) || i.acquisitionValue == null || i.residualValue == null || i.lifetimeHours == null) return null;
  return (i.acquisitionValue - i.residualValue) / i.lifetimeHours;
}

export function depreciationTotal(i: DepreciationInput): number | null {
  if (validateDepreciation(i) || i.acquisitionValue == null || i.residualValue == null || i.lifetimeHours == null) return null;
  return i.acquisitionValue - i.residualValue;
}

/** Depreciação acumulada, limitada ao total depreciável. */
export function accumulatedDepreciation(i: DepreciationInput, hours: number): number | null {
  const perHour = depreciationPerHour(i);
  if (perHour == null) return null;
  const total = depreciationTotal(i);
  if (total == null) return null;
  return Math.min(perHour * Math.max(0, hours), total);
}

/** Custo energético por hora = consumo médio (kWh/h) × tarifa (R$/kWh). Potência nominal NÃO entra no cálculo. */
export function energyCostPerHour(avgKwhPerHour: number | null, tariffPerKwh: number | null): number | null {
  if (avgKwhPerHour == null || tariffPerKwh == null || !(avgKwhPerHour > 0) || !(tariffPerKwh >= 0)) return null;
  return avgKwhPerHour * tariffPerKwh;
}

/** Estimativa explícita a partir da potência nominal (só quando o usuário pedir). */
export function kwhFromWatts(watts: number): number {
  return watts / 1000;
}

export type StockLevel = "out" | "low" | "ok";
export function stockLevel(availableG: number, minStockG: number): StockLevel {
  if (availableG <= 0) return "out";
  if (minStockG > 0 && availableG <= minStockG) return "low";
  return "ok";
}
