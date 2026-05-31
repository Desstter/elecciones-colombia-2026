import { buildSnapshot, type RawTally } from "../../lib/normalize";
import { mockSnapshot } from "../../lib/mock";
import type { Snapshot } from "../../lib/types";
import type { SourceAdapter } from "./types";

/**
 * Adaptador de la Registraduría.
 *
 * IMPORTANTE: la estructura JSON real de la plataforma de divulgación solo se
 * conoce cuando se activa el día de elecciones (y el dominio suele estar tras
 * un WAF que bloquea IPs de datacenter, por eso este worker corre en tu equipo
 * o un VPS con IP residencial). Mientras no haya SOURCE_URL configurada, este
 * adaptador devuelve el MOCK para poder probar todo el flujo de extremo a extremo.
 *
 * Pasos para "encender" datos reales mañana:
 *   1. Abrir resultados.registraduria.gov.co en el navegador (jornada electoral).
 *   2. En DevTools → Network, identificar la petición que trae el JSON de votos.
 *   3. Pegar esa URL en SOURCE_URL y completar parseRaw() abajo con el mapeo.
 */

const SOURCE_URL = process.env.SOURCE_URL || "";
const TIMEOUT_MS = 15_000;

// Cabeceras de navegador realistas (no agresivo, una sola petición por ciclo).
const HEADERS: Record<string, string> = {
  "User-Agent":
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36",
  Accept: "application/json, text/plain, */*",
  "Accept-Language": "es-CO,es;q=0.9",
  Referer: "https://resultados.registraduria.gov.co/",
};

async function fetchJson(url: string): Promise<unknown> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(url, { headers: HEADERS, signal: ctrl.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status} al pedir ${url}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Convierte el JSON crudo de la fuente en cifras normalizadas.
 *
 * ⚠️ TODO (mañana): ajustar este mapeo a la estructura real. Abajo va una
 * versión defensiva que intenta varias formas comunes. Si no reconoce nada,
 * lanza para que el loop conserve el último dato válido.
 */
function parseRaw(raw: any): Snapshot {
  // Heurística genérica: busca un arreglo de candidatos con votos.
  const candArray: any[] =
    raw?.candidatos || raw?.candidates || raw?.results || raw?.data?.candidatos || [];

  if (!Array.isArray(candArray) || candArray.length === 0) {
    throw new Error("parseRaw: no se reconoció el arreglo de candidatos. Ajusta el mapeo.");
  }

  const tallies: RawTally[] = candArray.map((c) => ({
    id: String(c.id ?? c.codigo ?? c.slug ?? c.nombre ?? "").toLowerCase(),
    votos: Number(c.votos ?? c.votes ?? c.total ?? 0),
    pct: c.porcentaje != null ? Number(c.porcentaje) : undefined,
    nombre: c.nombre ?? c.name,
    partido: c.partido ?? c.party,
  }));

  const mesasProcesadas = Number(
    raw?.mesasInformadas ?? raw?.mesas_procesadas ?? raw?.mesasProcesadas ?? 0,
  );
  const mesasTotal = Number(raw?.mesasTotal ?? raw?.mesas_total ?? raw?.totalMesas ?? 0);

  return buildSnapshot({
    source: "registraduria",
    phase: raw?.escrutinio ? "escrutinio" : "preconteo",
    mesasProcesadas,
    mesasTotal,
    participacionPct: raw?.participacion != null ? Number(raw.participacion) : undefined,
    tallies,
  });
}

export const registraduriaAdapter: SourceAdapter = {
  name: "registraduria",
  async fetchSnapshot() {
    if (!SOURCE_URL) {
      // Sin endpoint real: usamos el mock para validar el pipeline completo.
      return mockSnapshot();
    }
    const raw = await fetchJson(SOURCE_URL);
    return parseRaw(raw);
  },
};
