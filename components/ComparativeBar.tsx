import type { Snapshot } from "@/lib/types";
import { fmtNumber } from "@/lib/format";
import Avatar from "./Avatar";
import AnimatedNumber from "./AnimatedNumber";

/**
 * Barra comparativa por candidato. CSS puro (sin librería de charts) para
 * que sea ligerísima en móvil y anime el ancho cuando entran datos nuevos.
 */
export default function ComparativeBar({ snapshot }: { snapshot: Snapshot }) {
  const max = Math.max(...snapshot.candidates.map((c) => c.pct), 1);

  return (
    <section className="card p-4 sm:p-5">
      <h2 className="text-sm font-semibold uppercase tracking-wide text-muted">
        Votación por candidato
      </h2>
      <ul className="mt-4 space-y-3">
        {snapshot.candidates.map((c, i) => (
          <li key={c.id} className="grid grid-cols-[auto,1fr,auto] items-center gap-3">
            <Avatar nombre={c.nombre} color={c.color} size={34} />
            <div className="min-w-0">
              <div className="flex items-baseline justify-between gap-2">
                <span className="truncate text-sm font-medium">
                  {i === 0 && <span aria-hidden>👑 </span>}
                  {c.nombre}
                </span>
                <span className="shrink-0 text-xs text-muted">{fmtNumber(c.votos)}</span>
              </div>
              <div className="mt-1 h-2.5 w-full overflow-hidden rounded-full bg-panel2">
                <div
                  className="h-full rounded-full transition-[width] duration-700 ease-out"
                  style={{ width: `${(c.pct / max) * 100}%`, background: c.color }}
                />
              </div>
            </div>
            <div className="w-14 text-right text-sm font-bold tabular-nums" style={{ color: c.color }}>
              <AnimatedNumber value={c.pct} kind="pct" />
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
