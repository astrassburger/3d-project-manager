/** Regionalização padrão do 3D Manager (pt-BR, BRL, America/Sao_Paulo). */
export const APP_LOCALE = "pt-BR";
export const APP_TIMEZONE = "America/Sao_Paulo";
export const APP_CURRENCY = "BRL";

const currencyFmt = new Intl.NumberFormat(APP_LOCALE, { style: "currency", currency: APP_CURRENCY });

/** R$ 1.234,56 */
export function formatCurrency(value: number): string {
  // Intl usa espaço não separável; normalizamos para espaço comum.
  return currencyFmt.format(value).replace(/\u00a0/g, " ");
}

/** DD/MM/AAAA no fuso de São Paulo */
export function formatDate(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return new Intl.DateTimeFormat(APP_LOCALE, {
    timeZone: APP_TIMEZONE,
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(d);
}

/** HH:mm (24h) no fuso de São Paulo */
export function formatTime(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return new Intl.DateTimeFormat(APP_LOCALE, {
    timeZone: APP_TIMEZONE,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(d);
}

/** Peso: abaixo de 1000 g mostra em g; acima, em kg. */
export function formatWeight(grams: number, unit: "g" | "kg" | "auto" = "auto"): string {
  const useKg = unit === "kg" || (unit === "auto" && Math.abs(grams) >= 1000);
  if (useKg) {
    return `${new Intl.NumberFormat(APP_LOCALE, { maximumFractionDigits: 2 }).format(grams / 1000)} kg`;
  }
  return `${new Intl.NumberFormat(APP_LOCALE, { maximumFractionDigits: 1 }).format(grams)} g`;
}

/** Minutos → "2h 05min" */
export function formatDuration(totalMinutes: number): string {
  const m = Math.max(0, Math.round(totalMinutes));
  const h = Math.floor(m / 60);
  const rest = m % 60;
  if (h === 0) return `${rest}min`;
  return `${h}h ${String(rest).padStart(2, "0")}min`;
}

export function formatEnergy(kwh: number): string {
  return `${new Intl.NumberFormat(APP_LOCALE, { maximumFractionDigits: 3 }).format(kwh)} kWh`;
}

export function greeting(date: Date = new Date()): string {
  const hour = Number(
    new Intl.DateTimeFormat(APP_LOCALE, { timeZone: APP_TIMEZONE, hour: "2-digit", hourCycle: "h23" }).format(date),
  );
  if (hour < 12) return "Bom dia";
  if (hour < 18) return "Boa tarde";
  return "Boa noite";
}
