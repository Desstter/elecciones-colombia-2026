/** Configuración central leída de variables de entorno. */

export type DataMode = "mock" | "live";

export const config = {
  siteUrl: (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, ""),
  dataMode: (process.env.DATA_MODE === "live" ? "live" : "mock") as DataMode,
  ingestToken: process.env.INGEST_TOKEN || "",
  adminToken: process.env.ADMIN_TOKEN || "",
  plausibleDomain: process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN || "",
  /** ¿Tenemos KV configurado? Si no, se usa el driver de archivo. */
  hasKv: Boolean(process.env.KV_REST_API_URL && process.env.KV_REST_API_TOKEN),
  /** Máximo de puntos de historia que se conservan. */
  historyCap: 600,
  /** Fecha/hora oficial de inicio de divulgación (1ª vuelta). Antes de esto la
   *  home muestra una cuenta regresiva en vez de datos. */
  electionStartsAt: process.env.NEXT_PUBLIC_ELECTION_STARTS_AT || "2026-05-31T16:00:00-05:00",
  /** "1" para saltarse la cuenta regresiva y mostrar ya el dashboard
   *  (útil mañana para probar el JSON real antes de las 4:00 PM). */
  forceLive: process.env.NEXT_PUBLIC_FORCE_LIVE === "1",
};

export const SITE_NAME = "Resultados Colombia 2026";
export const SITE_TAGLINE = "Resultados en vivo de las elecciones presidenciales · Sitio no oficial";
