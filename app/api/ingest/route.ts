import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { config } from "@/lib/config";
import { deriveSnapshot, ensurePercentages, toHistoryPoint } from "@/lib/derive";
import { store } from "@/lib/store";
import { IngestPayloadSchema } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Recibe un Snapshot normalizado desde el INGESTOR (worker propio) o desde
 * el panel manual /admin. Valida token + schema, recalcula los derivados,
 * persiste en el store y revalida la caché pública.
 *
 *   POST /api/ingest
 *   Authorization: Bearer <INGEST_TOKEN>
 *   body: Snapshot (lib/types IngestPayloadSchema)
 */
export async function POST(req: Request) {
  const auth = req.headers.get("authorization") || "";
  const token = auth.replace(/^Bearer\s+/i, "").trim();

  if (!config.ingestToken || token !== config.ingestToken) {
    return NextResponse.json({ ok: false, error: "No autorizado" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "JSON inválido" }, { status: 400 });
  }

  const parsed = IngestPayloadSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: "Schema inválido", issues: parsed.error.flatten() },
      { status: 422 },
    );
  }

  // Recalcular siempre en el servidor: no confiamos en derivados externos.
  const snapshot = deriveSnapshot(ensurePercentages(parsed.data));

  await store().setCurrent(snapshot);

  // Solo añadimos punto de historia si el avance cambió (evita duplicados).
  const last = (await store().getHistory()).at(-1);
  if (!last || last.mesasPct !== snapshot.meta.mesasPct) {
    await store().appendHistory(toHistoryPoint(snapshot));
  }

  revalidateTag("snapshot");

  return NextResponse.json({
    ok: true,
    leaderId: snapshot.derived?.leaderId,
    mesasPct: snapshot.meta.mesasPct,
    receivedAt: new Date().toISOString(),
  });
}
