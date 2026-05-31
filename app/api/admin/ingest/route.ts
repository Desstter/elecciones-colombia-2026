import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { config } from "@/lib/config";
import { toHistoryPoint } from "@/lib/derive";
import { normalizeManual } from "@/lib/normalize";
import { store } from "@/lib/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Fallback MANUAL de ingesta (usado por /admin). Acepta JSON crudo o un
 * Snapshot completo, lo normaliza y lo publica. Protegido por ADMIN_TOKEN.
 */
export async function POST(req: Request) {
  const token = req.headers.get("x-admin-token") || "";
  if (!config.adminToken || token !== config.adminToken) {
    return NextResponse.json({ ok: false, error: "No autorizado" }, { status: 401 });
  }

  let payload: { json?: unknown };
  try {
    payload = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Body inválido" }, { status: 400 });
  }

  try {
    const snapshot = normalizeManual(payload.json);
    snapshot.meta.source = "manual";

    await store().setCurrent(snapshot);
    const last = (await store().getHistory()).at(-1);
    if (!last || last.mesasPct !== snapshot.meta.mesasPct) {
      await store().appendHistory(toHistoryPoint(snapshot));
    }
    revalidateTag("snapshot");

    return NextResponse.json({
      ok: true,
      leaderId: snapshot.derived?.leaderId,
      mesasPct: snapshot.meta.mesasPct,
      candidates: snapshot.candidates.length,
    });
  } catch (e) {
    return NextResponse.json(
      { ok: false, error: e instanceof Error ? e.message : "Error al normalizar" },
      { status: 422 },
    );
  }
}
