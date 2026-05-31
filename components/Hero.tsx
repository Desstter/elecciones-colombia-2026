import type { Snapshot } from "@/lib/types";
import { fmtNumber, fmtTime } from "@/lib/format";
import AnimatedNumber from "./AnimatedNumber";
import Avatar from "./Avatar";
import LiveBadge from "./LiveBadge";

export default function Hero({ snapshot, live }: { snapshot: Snapshot; live: boolean }) {
  const leader =
    snapshot.candidates.find((c) => c.id === snapshot.derived?.leaderId) ??
    snapshot.candidates[0];
  const second = snapshot.candidates.find((c) => c.id === snapshot.derived?.secondId);
  const lead = snapshot.derived?.leadPct ?? 0;

  return (
    <section className="card animate-riseIn overflow-hidden p-5 sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <LiveBadge live={live} phase={snapshot.meta.phase} />
        <span className="text-xs text-muted">
          Actualizado {fmtTime(snapshot.meta.fetchedAt)}
        </span>
      </div>

      {/* Avance */}
      <div className="mt-5">
        <div className="flex items-baseline justify-between text-sm text-muted">
          <span>Mesas informadas</span>
          <span>
            {fmtNumber(snapshot.meta.mesasProcesadas)} / {fmtNumber(snapshot.meta.mesasTotal)}
          </span>
        </div>
        <div className="mt-2 h-3 w-full overflow-hidden rounded-full bg-panel2">
          <div
            className="h-full rounded-full bg-gradient-to-r from-accent/80 to-accent transition-[width] duration-700 ease-out"
            style={{ width: `${snapshot.meta.mesasPct}%` }}
          />
        </div>
        <div className="mt-1 text-right text-xs font-semibold text-accent">
          <AnimatedNumber value={snapshot.meta.mesasPct} kind="pct" /> escrutado
        </div>
      </div>

      {/* Líder */}
      <div className="mt-6 flex items-center gap-4">
        <Avatar nombre={leader.nombre} color={leader.color} size={64} />
        <div className="min-w-0">
          <div className="text-[11px] uppercase tracking-[0.18em] text-muted">Primer lugar</div>
          <div className="font-display truncate text-2xl font-semibold leading-tight sm:text-3xl">
            {leader.nombre}
          </div>
          <div className="truncate text-sm text-muted">{leader.partido}</div>
        </div>
        <div className="ml-auto text-right">
          <div className="font-display text-4xl font-semibold tabular-nums sm:text-5xl" style={{ color: leader.color }}>
            <AnimatedNumber value={leader.pct} kind="pct" />
          </div>
          <div className="text-xs text-muted">{fmtNumber(leader.votos)} votos</div>
        </div>
      </div>

      {/* Diferencia con el segundo */}
      {second && (
        <div className="mt-4 rounded-xl border border-line bg-panel2/60 px-4 py-3 text-sm">
          Aventaja a <span className="font-semibold">{second.nombre}</span> por{" "}
          <span className="font-bold text-accent">
            <AnimatedNumber value={lead} kind="pct" />
          </span>{" "}
          <span className="text-muted">
            ({fmtNumber(snapshot.derived?.leadVotos ?? 0)} votos)
          </span>
        </div>
      )}
    </section>
  );
}
