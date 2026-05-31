import type { Snapshot } from "@/lib/types";
import { fmtDateTime } from "@/lib/format";

/** Bloque de confianza: fuente, fase (preconteo/escrutinio) y timestamp. */
export default function TrustBlock({ snapshot }: { snapshot: Snapshot }) {
  const isPreconteo = snapshot.meta.phase === "preconteo";
  return (
    <section className="card p-4 sm:p-5">
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <span className="chip border-sky-500/40 text-sky-300">
          Fuente: Registraduría Nacional
        </span>
        <span
          className={`chip ${isPreconteo ? "border-amber-500/40 text-amber-300" : "border-emerald-500/40 text-emerald-300"}`}
        >
          {isPreconteo ? "Preconteo · informativo" : "Escrutinio · oficial"}
        </span>
        <span className="chip">Última actualización: {fmtDateTime(snapshot.meta.fetchedAt)}</span>
      </div>

      <p className="mt-3 text-[11px] text-muted/70">
        Sitio independiente, <strong>no oficial</strong>. No afiliado a la Registraduría
        Nacional del Estado Civil.
        {snapshot.meta.isDemo && (
          <span className="ml-1 font-semibold text-amber-300">
            · Mostrando datos de DEMOSTRACIÓN (no reales).
          </span>
        )}
      </p>
    </section>
  );
}
