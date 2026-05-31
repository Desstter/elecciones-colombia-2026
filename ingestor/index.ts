/**
 * INGESTOR — worker de polling (Capa 1).
 *
 * Corre FUERA de Vercel (tu PC o un VPS con IP residencial) porque la fuente
 * suele bloquear IPs de datacenter. Cada ciclo:
 *   1. pide el snapshot a la fuente (adaptador),
 *   2. lo publica en el sitio vía POST /api/ingest (Bearer INGEST_TOKEN).
 *
 * Uso:
 *   npm run ingest         # loop continuo
 *   npm run ingest:once    # un solo ciclo (para probar)
 *
 * Variables (en .env o entorno): INGEST_URL, INGEST_TOKEN, INGEST_INTERVAL_MS,
 * SOURCE_URL. Ver .env.example.
 */
import { promises as fs } from "node:fs";
import path from "node:path";
import { registraduriaAdapter } from "./sources/registraduria";

// ── Carga simple de .env (sin dependencias) ─────────────────────────────
async function loadEnv() {
  try {
    const txt = await fs.readFile(path.join(process.cwd(), ".env"), "utf8");
    for (const line of txt.split("\n")) {
      const m = line.match(/^\s*([\w.-]+)\s*=\s*(.*)\s*$/);
      if (!m) continue;
      const key = m[1];
      let val = m[2].trim().replace(/^["']|["']$/g, "");
      if (process.env[key] === undefined) process.env[key] = val;
    }
  } catch {
    /* sin .env: se usan variables del entorno */
  }
}

function cfg() {
  return {
    url: process.env.INGEST_URL || "http://localhost:3000/api/ingest",
    token: process.env.INGEST_TOKEN || "",
    intervalMs: Number(process.env.INGEST_INTERVAL_MS || 75_000),
  };
}

const ts = () => new Date().toISOString().slice(11, 19);
const log = (...a: unknown[]) => console.log(`[${ts()}]`, ...a);

async function publish(snapshot: unknown, c: ReturnType<typeof cfg>) {
  const res = await fetch(c.url, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      authorization: `Bearer ${c.token}`,
    },
    body: JSON.stringify(snapshot),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`ingest ${res.status}: ${JSON.stringify(data)}`);
  return data;
}

async function tick(): Promise<boolean> {
  const c = cfg();
  if (!c.token) {
    log("⚠️  Falta INGEST_TOKEN. Configúralo en .env");
    return false;
  }
  const snapshot = await registraduriaAdapter.fetchSnapshot();
  if (!snapshot) {
    log("Fuente sin datos todavía. Reintentando…");
    return false;
  }
  const data = await publish(snapshot, c);
  log(`✓ publicado · líder=${data.leaderId} · ${data.mesasPct}% mesas`);
  return true;
}

async function main() {
  await loadEnv();
  const once = process.argv.includes("--once");
  const c = cfg();
  log(`Ingestor iniciado → ${c.url} (cada ${c.intervalMs / 1000}s)`);

  let backoff = c.intervalMs;
  const runForever = async () => {
    try {
      await tick();
      backoff = c.intervalMs; // éxito: volver al intervalo normal
    } catch (e) {
      backoff = Math.min(backoff * 2, 10 * 60_000); // backoff exponencial, máx 10 min
      log(`✗ error: ${e instanceof Error ? e.message : e}. Próximo intento en ${backoff / 1000}s`);
    }
    if (!once) setTimeout(runForever, backoff);
  };

  if (once) {
    await tick().catch((e) => log("✗", e instanceof Error ? e.message : e));
  } else {
    await runForever();
  }
}

main();
