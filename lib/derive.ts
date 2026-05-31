import type { Derived, HistoryPoint, Snapshot } from "./types";

/**
 * Calcula los campos derivados (líder, segundo, diferencia) a partir de
 * los votos del snapshot. Se ejecuta SIEMPRE en el servidor para no
 * confiar en cálculos del cliente o de la fuente.
 */
export function deriveSnapshot(snapshot: Snapshot): Snapshot {
  const ordered = [...snapshot.candidates].sort((a, b) => b.votos - a.votos);
  const leader = ordered[0];
  const second = ordered[1];

  const derived: Derived = {
    leaderId: leader?.id ?? "",
    secondId: second?.id,
    leadVotos: leader && second ? leader.votos - second.votos : 0,
    leadPct: leader && second ? round2(leader.pct - second.pct) : 0,
  };

  return { ...snapshot, candidates: ordered, derived };
}

/** Convierte un snapshot en un punto compacto de historia. */
export function toHistoryPoint(snapshot: Snapshot): HistoryPoint {
  return {
    t: snapshot.meta.fetchedAt,
    mesasPct: snapshot.meta.mesasPct,
    candidates: snapshot.candidates.map((c) => ({
      id: c.id,
      votos: c.votos,
      pct: c.pct,
    })),
  };
}

/** Rellena pct si la fuente solo entregó votos. */
export function ensurePercentages(snapshot: Snapshot): Snapshot {
  const total =
    snapshot.meta.totalVotos ||
    snapshot.candidates.reduce((acc, c) => acc + c.votos, 0);

  if (total <= 0) return snapshot;

  const candidates = snapshot.candidates.map((c) => ({
    ...c,
    pct: c.pct > 0 ? c.pct : round2((c.votos / total) * 100),
  }));

  return {
    ...snapshot,
    meta: { ...snapshot.meta, totalVotos: snapshot.meta.totalVotos || total },
    candidates,
  };
}

export function round2(n: number): number {
  return Math.round(n * 100) / 100;
}
