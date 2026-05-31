import { getCandidateMeta } from "./candidates";
import type { Snapshot } from "./types";

/** Resumen corto, listo para redes. */
export function shareSummary(snapshot: Snapshot): string {
  const leader = getCandidateMeta(snapshot.derived?.leaderId || snapshot.candidates[0].id);
  const top = snapshot.candidates[0];
  const second = snapshot.candidates[1];
  const fase = snapshot.meta.phase === "preconteo" ? "Preconteo" : "Escrutinio";

  let txt = `🇨🇴 Elecciones 2026 (${fase}, ${snapshot.meta.mesasPct.toFixed(0)}% escrutado): `;
  txt += `${leader.nombre} lidera con ${top.pct.toFixed(1)}%`;
  if (second) {
    txt += ` frente a ${getCandidateMeta(second.id).nombre} (${second.pct.toFixed(1)}%).`;
  }
  return txt;
}
