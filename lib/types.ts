import { z } from "zod";

/**
 * Modelo de datos canónico de la aplicación.
 * Cualquier fuente (scraper de Registraduría, entrada manual, mock) se
 * normaliza a este Snapshot. La UI SOLO consume este formato.
 */

export const CandidateSchema = z.object({
  id: z.string(),
  nombre: z.string(),
  partido: z.string(),
  /** Color hex para gráficas y acentos (#rrggbb). */
  color: z.string(),
  /** Ruta a foto en /public/candidatos (opcional). */
  foto: z.string().optional(),
  votos: z.number().nonnegative(),
  /** Porcentaje 0–100 sobre votos válidos. */
  pct: z.number().min(0).max(100),
});
export type Candidate = z.infer<typeof CandidateSchema>;

export const DeptResultSchema = z.object({
  /** Código DANE de 2 dígitos (ej. "05" Antioquia, "11" Bogotá). */
  code: z.string(),
  nombre: z.string(),
  winnerId: z.string(),
  candidates: z.array(
    z.object({
      id: z.string(),
      votos: z.number().nonnegative(),
      pct: z.number().min(0).max(100),
    }),
  ),
});
export type DeptResult = z.infer<typeof DeptResultSchema>;

export const PhaseSchema = z.enum(["preconteo", "escrutinio"]);
export type Phase = z.infer<typeof PhaseSchema>;

export const MetaSchema = z.object({
  source: z.enum(["registraduria", "manual", "demo"]),
  phase: PhaseSchema,
  eleccion: z.enum(["primera-vuelta", "segunda-vuelta"]),
  /** ISO: cuándo capturó el dato el ingestor. */
  fetchedAt: z.string(),
  /** ISO: hora reportada por la fuente (si la expone). */
  sourceTimestamp: z.string().optional(),
  mesasProcesadas: z.number().nonnegative(),
  mesasTotal: z.number().nonnegative(),
  /** Porcentaje de avance 0–100. */
  mesasPct: z.number().min(0).max(100),
  participacionPct: z.number().min(0).max(100).optional(),
  totalVotos: z.number().nonnegative(),
  /** Marca explícita: true cuando son datos de demostración, no reales. */
  isDemo: z.boolean().default(false),
});
export type Meta = z.infer<typeof MetaSchema>;

export const DerivedSchema = z.object({
  leaderId: z.string(),
  secondId: z.string().optional(),
  leadVotos: z.number(),
  leadPct: z.number(),
});
export type Derived = z.infer<typeof DerivedSchema>;

export const SnapshotSchema = z.object({
  meta: MetaSchema,
  candidates: z.array(CandidateSchema).min(1),
  byDepartment: z.array(DeptResultSchema).optional(),
  derived: DerivedSchema.optional(),
});
export type Snapshot = z.infer<typeof SnapshotSchema>;

export const HistoryPointSchema = z.object({
  t: z.string(),
  mesasPct: z.number(),
  candidates: z.array(
    z.object({
      id: z.string(),
      votos: z.number(),
      pct: z.number(),
    }),
  ),
});
export type HistoryPoint = z.infer<typeof HistoryPointSchema>;

/** Lo que la API pública entrega al frontend. */
export type SnapshotBundle = {
  snapshot: Snapshot | null;
  history: HistoryPoint[];
  /** true si el snapshot proviene del store (no del mock). */
  live: boolean;
};

/**
 * Payload aceptado por POST /api/ingest. El ingestor puede mandar el
 * snapshot ya casi listo; `derived` se recalcula siempre en el servidor.
 */
export const IngestPayloadSchema = SnapshotSchema.extend({
  derived: DerivedSchema.optional(),
});
export type IngestPayload = z.infer<typeof IngestPayloadSchema>;
