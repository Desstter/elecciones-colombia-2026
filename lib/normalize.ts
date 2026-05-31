import { getCandidateMeta } from "./candidates";
import { deriveSnapshot, ensurePercentages, round2 } from "./derive";
import { SnapshotSchema } from "./types";
import type { Phase, Snapshot } from "./types";

/**
 * Construye un Snapshot canónico a partir de cifras crudas.
 * Lo usan tanto el adaptador del ingestor como el panel manual /admin.
 *
 * Solo necesita: votos por candidato + estado de mesas. La metadata fija
 * (nombre, partido, color) se toma de lib/candidates.ts → nunca se inventan
 * cifras y los colores/nombres quedan consistentes.
 */
export type RawTally = {
  /** id que mapea a lib/candidates.ts (o uno nuevo, se usa tal cual). */
  id: string;
  votos: number;
  /** opcional; si falta, se calcula desde votos. */
  pct?: number;
  /** override opcional de nombre/partido/color si el id no está en el catálogo. */
  nombre?: string;
  partido?: string;
  color?: string;
};

export type BuildInput = {
  source?: "registraduria" | "manual" | "demo";
  phase?: Phase;
  eleccion?: "primera-vuelta" | "segunda-vuelta";
  fetchedAt?: string;
  sourceTimestamp?: string;
  mesasProcesadas: number;
  mesasTotal: number;
  participacionPct?: number;
  totalVotos?: number;
  tallies: RawTally[];
  byDepartment?: Snapshot["byDepartment"];
};

export function buildSnapshot(input: BuildInput): Snapshot {
  const totalFromTallies = input.tallies.reduce((a, t) => a + (t.votos || 0), 0);
  const totalVotos = input.totalVotos || totalFromTallies;
  const mesasPct =
    input.mesasTotal > 0 ? round2((input.mesasProcesadas / input.mesasTotal) * 100) : 0;

  const candidates = input.tallies.map((t) => {
    const meta = getCandidateMeta(t.id);
    return {
      id: t.id,
      nombre: t.nombre || meta.nombre,
      partido: t.partido || meta.partido,
      color: t.color || meta.color,
      foto: meta.foto,
      votos: t.votos,
      pct: t.pct ?? 0,
    };
  });

  const draft: Snapshot = {
    meta: {
      source: input.source ?? "registraduria",
      phase: input.phase ?? "preconteo",
      eleccion: input.eleccion ?? "primera-vuelta",
      fetchedAt: input.fetchedAt ?? new Date().toISOString(),
      sourceTimestamp: input.sourceTimestamp,
      mesasProcesadas: input.mesasProcesadas,
      mesasTotal: input.mesasTotal,
      mesasPct,
      participacionPct: input.participacionPct,
      totalVotos,
      isDemo: (input.source ?? "registraduria") === "demo",
    },
    candidates,
    byDepartment: input.byDepartment,
  };

  return deriveSnapshot(ensurePercentages(draft));
}

/**
 * Normaliza lo que se pega en /admin: acepta o bien un Snapshot completo,
 * o bien un objeto { mesasProcesadas, mesasTotal, tallies, ... }.
 * Devuelve un Snapshot validado o lanza un error legible.
 */
export function normalizeManual(json: unknown): Snapshot {
  // ¿Ya es un Snapshot canónico?
  const asSnapshot = SnapshotSchema.safeParse(json);
  if (asSnapshot.success) {
    return deriveSnapshot(ensurePercentages(asSnapshot.data));
  }

  // Si no, intentamos interpretarlo como BuildInput.
  const obj = json as Partial<BuildInput>;
  if (!obj || !Array.isArray(obj.tallies) || typeof obj.mesasTotal !== "number") {
    throw new Error(
      "JSON no reconocido. Esperaba un Snapshot completo o { mesasProcesadas, mesasTotal, tallies: [{id, votos}] }.",
    );
  }
  return buildSnapshot({
    ...obj,
    source: obj.source ?? "manual",
    mesasProcesadas: obj.mesasProcesadas ?? 0,
    mesasTotal: obj.mesasTotal,
    tallies: obj.tallies,
  });
}
