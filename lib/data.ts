import "server-only";
import { config } from "./config";
import { mockHistory, mockSnapshot } from "./mock";
import { store } from "./store";
import type { SnapshotBundle } from "./types";

/**
 * Fuente única de verdad para la UI.
 *  - DATA_MODE=mock              -> datos demo (siempre).
 *  - DATA_MODE=live + hay datos  -> store (KV/archivo).
 *  - DATA_MODE=live + sin datos  -> cae al mock para no mostrar pantalla vacía,
 *                                   pero marcado como NO live.
 */
export async function getBundle(): Promise<SnapshotBundle> {
  if (config.dataMode === "mock") {
    return { snapshot: mockSnapshot(), history: mockHistory(), live: false };
  }

  const [snapshot, history] = await Promise.all([
    store().getCurrent(),
    store().getHistory(),
  ]);

  if (!snapshot) {
    // Aún no llegó el primer boletín: mostramos demo + bandera live=false.
    return { snapshot: mockSnapshot(), history: mockHistory(), live: false };
  }

  return { snapshot, history, live: true };
}
