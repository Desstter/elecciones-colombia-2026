/** Formateadores con locale Colombia. Seguros para SSR (locale fijo). */

const numberFmt = new Intl.NumberFormat("es-CO");
const compactFmt = new Intl.NumberFormat("es-CO", {
  notation: "compact",
  maximumFractionDigits: 1,
});

export function fmtNumber(n: number): string {
  return numberFmt.format(Math.round(n));
}

export function fmtCompact(n: number): string {
  return compactFmt.format(n);
}

export function fmtPct(n: number, decimals = 1): string {
  return `${n.toFixed(decimals)}%`;
}

/** Hora local Colombia (UTC-5) a partir de un ISO. */
export function fmtTime(iso?: string): string {
  if (!iso) return "—";
  try {
    return new Intl.DateTimeFormat("es-CO", {
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "America/Bogota",
    }).format(new Date(iso));
  } catch {
    return "—";
  }
}

export function fmtDateTime(iso?: string): string {
  if (!iso) return "—";
  try {
    return new Intl.DateTimeFormat("es-CO", {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "America/Bogota",
    }).format(new Date(iso));
  } catch {
    return "—";
  }
}
