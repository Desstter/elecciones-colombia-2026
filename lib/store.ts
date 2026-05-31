import "server-only";
import { promises as fs } from "node:fs";
import path from "node:path";
import { config } from "./config";
import type { HistoryPoint, Snapshot } from "./types";

/**
 * Capa de persistencia. Dos drivers detrás de una misma interfaz:
 *  - Vercel KV (Upstash Redis)  -> producción / picos de tráfico.
 *  - Archivo local (.data/)     -> desarrollo sin infraestructura.
 *
 * Claves:
 *  - current  : último Snapshot válido.
 *  - history  : lista de HistoryPoint (capada a config.historyCap).
 */

const CURRENT_KEY = "snapshot:current";
const HISTORY_KEY = "snapshot:history";

type Store = {
  getCurrent: () => Promise<Snapshot | null>;
  setCurrent: (s: Snapshot) => Promise<void>;
  getHistory: () => Promise<HistoryPoint[]>;
  appendHistory: (p: HistoryPoint) => Promise<void>;
};

/* ───────────────────────────── KV driver ───────────────────────────── */
function kvStore(): Store {
  // Import perezoso: solo cuando hay credenciales.
  const kvPromise = import("@vercel/kv").then((m) => m.kv);
  return {
    async getCurrent() {
      const kv = await kvPromise;
      return (await kv.get<Snapshot>(CURRENT_KEY)) ?? null;
    },
    async setCurrent(s) {
      const kv = await kvPromise;
      await kv.set(CURRENT_KEY, s);
    },
    async getHistory() {
      const kv = await kvPromise;
      // Lista guardada como JSON strings; lrange devuelve del más viejo al más nuevo.
      const raw = await kv.lrange<HistoryPoint>(HISTORY_KEY, 0, -1);
      return raw ?? [];
    },
    async appendHistory(p) {
      const kv = await kvPromise;
      await kv.rpush(HISTORY_KEY, p);
      await kv.ltrim(HISTORY_KEY, -config.historyCap, -1);
    },
  };
}

/* ──────────────────────────── File driver ──────────────────────────── */
function fileStore(): Store {
  const dir = path.join(process.cwd(), ".data");
  const currentFile = path.join(dir, "current.json");
  const historyFile = path.join(dir, "history.json");

  async function readJson<T>(file: string, fallback: T): Promise<T> {
    try {
      const txt = await fs.readFile(file, "utf8");
      return JSON.parse(txt) as T;
    } catch {
      return fallback;
    }
  }
  async function writeJson(file: string, data: unknown) {
    await fs.mkdir(dir, { recursive: true });
    await fs.writeFile(file, JSON.stringify(data), "utf8");
  }

  return {
    getCurrent: () => readJson<Snapshot | null>(currentFile, null),
    setCurrent: (s) => writeJson(currentFile, s),
    getHistory: () => readJson<HistoryPoint[]>(historyFile, []),
    async appendHistory(p) {
      const list = await readJson<HistoryPoint[]>(historyFile, []);
      list.push(p);
      const capped = list.slice(-config.historyCap);
      await writeJson(historyFile, capped);
    },
  };
}

let _store: Store | null = null;
export function store(): Store {
  if (_store) return _store;
  _store = config.hasKv ? kvStore() : fileStore();
  return _store;
}
