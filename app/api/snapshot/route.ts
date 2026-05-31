import { NextResponse } from "next/server";
import { getBundle } from "@/lib/data";

export const runtime = "nodejs";
// La caché de CDN se controla con los headers de next.config.ts
// (s-maxage=20, stale-while-revalidate=120). Así el polling del cliente
// golpea el edge, no el store, y aguanta picos de tráfico.
export const dynamic = "force-dynamic";

/** JSON público que el dashboard consulta cada ~30s para refrescar en vivo. */
export async function GET() {
  const bundle = await getBundle();
  return NextResponse.json(bundle);
}
