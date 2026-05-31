import { promises as fs } from "node:fs";
import path from "node:path";
import { ImageResponse } from "next/og";
import { getBundle } from "@/lib/data";
import { SITE_NAME } from "@/lib/config";

export const runtime = "nodejs";
// Se renderiza bajo demanda (depende de datos en vivo); evita el prerender
// en build, que en Windows choca con la carga de fuentes de @vercel/og.
export const dynamic = "force-dynamic";
export const alt = "Resultados elecciones presidenciales Colombia 2026";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/**
 * Carga la fuente Noto Sans que @vercel/og trae empaquetada. Pasarla de forma
 * explícita evita el bug de Windows donde la ruta por defecto queda malformada
 * (`.\file:\C:\...ttf`). Si no se encuentra, devolvemos null y ImageResponse
 * usa su fuente por defecto (funciona en Vercel/Linux).
 */
async function loadFont(): Promise<ArrayBuffer | null> {
  try {
    const p = path.join(
      process.cwd(),
      "node_modules/next/dist/compiled/@vercel/og/noto-sans-v27-latin-regular.ttf",
    );
    const buf = await fs.readFile(p);
    return buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);
  } catch {
    return null;
  }
}

export default async function OgImage() {
  const font = await loadFont();
  const { snapshot } = await getBundle();
  const top3 = snapshot ? snapshot.candidates.slice(0, 3) : [];
  const mesasPct = snapshot?.meta.mesasPct ?? 0;
  const phase = snapshot?.meta.phase === "escrutinio" ? "Escrutinio oficial" : "Preconteo informativo";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          background: "linear-gradient(135deg, #0b1020 0%, #18223a 100%)",
          color: "white",
          padding: "60px 70px",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", fontSize: 34, color: "#8ea0c4" }}>
          🇨🇴 {SITE_NAME}
        </div>
        <div style={{ fontSize: 60, fontWeight: 800, marginTop: 8 }}>
          Resultados en vivo 2026
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 22, marginTop: 40 }}>
          {top3.map((c, i) => (
            <div key={c.id} style={{ display: "flex", alignItems: "center", gap: 24 }}>
              <div style={{ fontSize: 34, color: "#8ea0c4", width: 36 }}>{i + 1}</div>
              <div
                style={{
                  width: 54,
                  height: 54,
                  borderRadius: 27,
                  background: c.color,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#0b1020",
                  fontSize: 26,
                  fontWeight: 800,
                }}
              >
                {c.nombre.split(" ").slice(0, 2).map((w) => w[0]).join("")}
              </div>
              <div style={{ fontSize: 40, fontWeight: 700, flex: 1 }}>{c.nombre}</div>
              <div style={{ fontSize: 48, fontWeight: 800, color: c.color }}>
                {c.pct.toFixed(1)}%
              </div>
            </div>
          ))}
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            marginTop: "auto",
            fontSize: 28,
            color: "#8ea0c4",
          }}
        >
          <span>{mesasPct.toFixed(0)}% escrutado · {phase}</span>
          <span>Fuente: Registraduría · sitio no oficial</span>
        </div>
      </div>
    ),
    {
      ...size,
      ...(font
        ? { fonts: [{ name: "Noto Sans", data: font, style: "normal" as const, weight: 400 as const }] }
        : {}),
    },
  );
}
