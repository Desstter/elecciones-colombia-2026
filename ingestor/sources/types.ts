import type { Snapshot } from "@/lib/types";

/** Contrato de cualquier adaptador de fuente. */
export interface SourceAdapter {
  name: string;
  /**
   * Obtiene y normaliza un snapshot desde la fuente.
   * Devuelve null si no hay datos todavía (la fuente aún no publica).
   * Lanza si hay un error de red/parseo (el loop hará backoff).
   */
  fetchSnapshot(): Promise<Snapshot | null>;
}
