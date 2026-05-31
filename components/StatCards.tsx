import type { Snapshot } from "@/lib/types";
import { fmtNumber } from "@/lib/format";
import AnimatedNumber from "./AnimatedNumber";

function Card({
  label,
  children,
  hint,
}: {
  label: string;
  children: React.ReactNode;
  hint?: string;
}) {
  return (
    <div className="card p-4">
      <div className="text-xs uppercase tracking-wide text-muted">{label}</div>
      <div className="mt-1 text-2xl font-bold tabular-nums">{children}</div>
      {hint && <div className="mt-0.5 text-xs text-muted">{hint}</div>}
    </div>
  );
}

export default function StatCards({ snapshot }: { snapshot: Snapshot }) {
  const m = snapshot.meta;
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      <Card label="Votos totales" hint="válidos contabilizados">
        <AnimatedNumber value={m.totalVotos} />
      </Card>
      <Card label="Avance" hint="mesas informadas">
        <AnimatedNumber value={m.mesasPct} kind="pct" />
      </Card>
      <Card label="Mesas" hint={`de ${fmtNumber(m.mesasTotal)}`}>
        <AnimatedNumber value={m.mesasProcesadas} />
      </Card>
      <Card
        label="Participación"
        hint={m.participacionPct != null ? "del censo electoral" : "no disponible"}
      >
        {m.participacionPct != null ? (
          <AnimatedNumber value={m.participacionPct} kind="pct" />
        ) : (
          <span className="text-muted">—</span>
        )}
      </Card>
    </div>
  );
}
