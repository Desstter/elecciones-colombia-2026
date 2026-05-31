/**
 * Metadata ESTÁTICA de candidatos (nombre, partido, color, foto).
 * Las CIFRAS nunca viven aquí: llegan en cada Snapshot desde la fuente.
 * Así garantizamos que no se inventan votos.
 *
 * Candidatos primera vuelta presidencial Colombia 2026.
 * Fuente de la lista: divulgación pública / Wikipedia (a confirmar el día de elecciones).
 */
export type CandidateMeta = {
  id: string;
  nombre: string;
  partido: string;
  color: string;
  foto?: string;
};

export const CANDIDATES: CandidateMeta[] = [
  { id: "cepeda", nombre: "Iván Cepeda", partido: "Pacto Histórico", color: "#e11d48" },
  { id: "valencia", nombre: "Paloma Valencia", partido: "Centro Democrático", color: "#2563eb" },
  { id: "delaespriella", nombre: "Abelardo de la Espriella", partido: "Defensores de la Patria", color: "#0ea5e9" },
  { id: "lopez", nombre: "Claudia López", partido: "Imparables", color: "#22c55e" },
  { id: "barreras", nombre: "Roy Barreras", partido: "La Fuerza", color: "#f97316" },
  { id: "fajardo", nombre: "Sergio Fajardo", partido: "Dignidad & Compromiso", color: "#14b8a6" },
  { id: "botero", nombre: "Santiago Botero", partido: "Romper el Sistema", color: "#a855f7" },
  { id: "lizcano", nombre: "Mauricio Lizcano", partido: "Firme con Lizcano", color: "#eab308" },
  { id: "uribe", nombre: "Miguel Uribe Londoño", partido: "Partido Demócrata Colombiano", color: "#64748b" },
  { id: "matamoros", nombre: "Gustavo Matamoros", partido: "Partido Ecologista", color: "#84cc16" },
];

const BY_ID = new Map(CANDIDATES.map((c) => [c.id, c]));

export function getCandidateMeta(id: string): CandidateMeta {
  return (
    BY_ID.get(id) || {
      id,
      nombre: id,
      partido: "—",
      color: "#94a3b8",
    }
  );
}
