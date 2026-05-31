import type { Snapshot } from "@/lib/types";
import { config } from "@/lib/config";
import { shareSummary } from "@/lib/share";
import { fmtPct } from "@/lib/format";
import Avatar from "./Avatar";
import ShareButtons from "./ShareButtons";

/** Bloque viral: tarjeta visual + resumen + botones de compartir. */
export default function ShareCard({ snapshot }: { snapshot: Snapshot }) {
  const top3 = snapshot.candidates.slice(0, 3);
  const summary = shareSummary(snapshot);

  return (
    <section className="card overflow-hidden">
      {/* Tarjeta visual (estilo OG) */}
      <div className="bg-gradient-to-br from-panel2 to-panel p-5 sm:p-6">
        <div className="flex items-center justify-between text-xs text-muted">
          <span>🇨🇴 Elecciones presidenciales 2026</span>
          <span>{fmtPct(snapshot.meta.mesasPct, 0)} escrutado</span>
        </div>
        <div className="mt-4 space-y-2.5">
          {top3.map((c, i) => (
            <div key={c.id} className="flex items-center gap-3">
              <span className="w-5 text-center text-sm font-bold text-muted">{i + 1}</span>
              <Avatar nombre={c.nombre} color={c.color} size={36} />
              <span className="flex-1 truncate text-sm font-semibold">{c.nombre}</span>
              <span className="text-lg font-black tabular-nums" style={{ color: c.color }}>
                {fmtPct(c.pct)}
              </span>
            </div>
          ))}
        </div>
        <div className="mt-4 text-[11px] text-muted/70">
          {snapshot.meta.phase === "preconteo" ? "Preconteo informativo" : "Escrutinio oficial"} ·
          Fuente: Registraduría · Sitio no oficial
        </div>
      </div>

      {/* Compartir */}
      <div className="p-5 sm:p-6">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-muted">Comparte</h2>
        <p className="mt-2 text-sm text-muted">{summary}</p>
        <div className="mt-3">
          <ShareButtons url={config.siteUrl} text={summary} />
        </div>
      </div>
    </section>
  );
}
