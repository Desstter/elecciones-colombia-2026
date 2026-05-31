import { CANDIDATES } from "./candidates";
import { deriveSnapshot, round2, toHistoryPoint } from "./derive";
import type { DeptResult, HistoryPoint, Snapshot } from "./types";

/**
 * Datos DEMO realistas para lanzar HOY sin endpoint real.
 * Marcados con meta.isDemo = true y source = "demo".
 * NO son cifras reales. El sitio muestra un aviso claro.
 *
 * Para que el demo "se sienta vivo", el avance (mesasPct) recorre un ciclo
 * de ~50 minutos, de modo que al recargar se ve progreso y animaciones.
 */

// Reparto final objetivo (% de votos válidos). Suma 100.
const FINAL_SHARE: Record<string, number> = {
  cepeda: 33.5,
  delaespriella: 22.0,
  valencia: 14.5,
  fajardo: 9.0,
  lopez: 7.5,
  barreras: 5.0,
  lizcano: 3.5,
  uribe: 2.5,
  botero: 1.5,
  matamoros: 1.0,
};

const TOTAL_VOTOS_FINAL = 21_400_000;
const MESAS_TOTAL = 113_000;
const PARTICIPACION_FINAL = 58.7;

const CYCLE_MS = 50 * 60 * 1000;

function progressFraction(now: number): number {
  const elapsed = now % CYCLE_MS;
  return 0.03 + (elapsed / CYCLE_MS) * 0.96; // 3% -> ~99%
}

/**
 * Pequeña perturbación que converge a 0 cuando el avance llega a 1.
 * Hace que las primeras horas tengan algo de "ruido" creíble.
 */
function noiseForId(id: string, frac: number): number {
  const seed = [...id].reduce((a, c) => a + c.charCodeAt(0), 0);
  const wobble = Math.sin(seed) * (1 - frac); // amplitud decae con el avance
  return wobble * 4; // hasta ±4 puntos al inicio
}

function buildSnapshotAt(now: number): Snapshot {
  const frac = progressFraction(now);
  const mesasProcesadas = Math.round(MESAS_TOTAL * frac);
  const totalVotos = Math.round(TOTAL_VOTOS_FINAL * frac);

  const rawPct = CANDIDATES.map((c) => {
    const base = FINAL_SHARE[c.id] ?? 0;
    return { id: c.id, pct: Math.max(0.1, base + noiseForId(c.id, frac)) };
  });
  const sum = rawPct.reduce((a, c) => a + c.pct, 0);

  const candidates = CANDIDATES.map((c) => {
    const pct = round2(((rawPct.find((r) => r.id === c.id)!.pct) / sum) * 100);
    return {
      id: c.id,
      nombre: c.nombre,
      partido: c.partido,
      color: c.color,
      foto: c.foto,
      votos: Math.round((pct / 100) * totalVotos),
      pct,
    };
  });

  const snapshot: Snapshot = {
    meta: {
      source: "demo",
      phase: "preconteo",
      eleccion: "primera-vuelta",
      fetchedAt: new Date(now).toISOString(),
      sourceTimestamp: new Date(now).toISOString(),
      mesasProcesadas,
      mesasTotal: MESAS_TOTAL,
      mesasPct: round2(frac * 100),
      participacionPct: round2(PARTICIPACION_FINAL * Math.min(1, frac + 0.15)),
      totalVotos,
      isDemo: true,
    },
    candidates,
    byDepartment: buildDepartments(candidates),
  };

  return deriveSnapshot(snapshot);
}

/** Asigna un ganador por departamento para colorear el mapa (demo). */
function buildDepartments(
  candidates: Snapshot["candidates"],
): DeptResult[] {
  const DEPTS: [string, string][] = [
    ["05", "Antioquia"], ["08", "Atlántico"], ["11", "Bogotá D.C."],
    ["13", "Bolívar"], ["15", "Boyacá"], ["17", "Caldas"], ["18", "Caquetá"],
    ["19", "Cauca"], ["20", "Cesar"], ["23", "Córdoba"], ["25", "Cundinamarca"],
    ["27", "Chocó"], ["41", "Huila"], ["44", "La Guajira"], ["47", "Magdalena"],
    ["50", "Meta"], ["52", "Nariño"], ["54", "Norte de Santander"],
    ["63", "Quindío"], ["66", "Risaralda"], ["68", "Santander"], ["70", "Sucre"],
    ["73", "Tolima"], ["76", "Valle del Cauca"], ["81", "Arauca"],
    ["85", "Casanare"], ["86", "Putumayo"], ["88", "San Andrés"],
    ["91", "Amazonas"], ["94", "Guainía"], ["95", "Guaviare"],
    ["97", "Vaupés"], ["99", "Vichada"],
  ];

  // Departamentos donde "gana" un retador, para dar color al mapa.
  const challengerDepts: Record<string, string> = {
    "05": "delaespriella", "76": "fajardo", "63": "valencia",
    "66": "valencia", "17": "valencia", "85": "delaespriella",
    "81": "delaespriella", "50": "delaespriella", "08": "delaespriella",
  };

  return DEPTS.map(([code, nombre]) => {
    const winnerId = challengerDepts[code] ?? "cepeda";
    return {
      code,
      nombre,
      winnerId,
      candidates: candidates.map((c) => ({ id: c.id, votos: c.votos, pct: c.pct })),
    };
  });
}

export function mockSnapshot(now = Date.now()): Snapshot {
  return buildSnapshotAt(now);
}

/** Serie histórica demo: ~36 puntos hasta el avance actual. */
export function mockHistory(now = Date.now()): HistoryPoint[] {
  const fracNow = progressFraction(now);
  const points: HistoryPoint[] = [];
  const steps = 36;
  for (let i = 1; i <= steps; i++) {
    const frac = (fracNow * i) / steps;
    // Reconstruimos un "now" sintético cuyo progressFraction ~= frac.
    const t = now - (fracNow - frac) * CYCLE_MS;
    points.push(toHistoryPoint(buildSnapshotAt(t)));
  }
  return points;
}
