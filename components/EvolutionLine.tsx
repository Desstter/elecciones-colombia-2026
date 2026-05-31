"use client";

import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { HistoryPoint, Snapshot } from "@/lib/types";

/** Evolución del % por candidato a medida que avanza el escrutinio. */
export default function EvolutionLine({
  history,
  snapshot,
  topN = 5,
}: {
  history: HistoryPoint[];
  snapshot: Snapshot;
  topN?: number;
}) {
  const leaders = snapshot.candidates.slice(0, topN);

  const data = history.map((h) => {
    const row: Record<string, number> = { avance: Math.round(h.mesasPct) };
    for (const lead of leaders) {
      const found = h.candidates.find((c) => c.id === lead.id);
      row[lead.id] = found ? Math.round(found.pct * 10) / 10 : 0;
    }
    return row;
  });

  if (data.length < 2) {
    return (
      <section className="card p-5">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-muted">
          Evolución
        </h2>
        <p className="mt-3 text-sm text-muted">
          La gráfica de evolución aparecerá a medida que lleguen más boletines.
        </p>
      </section>
    );
  }

  return (
    <section className="card p-4 sm:p-5">
      <h2 className="text-sm font-semibold uppercase tracking-wide text-muted">
        Evolución por avance de mesas
      </h2>
      <div className="mt-3 h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 8, right: 8, bottom: 4, left: -16 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#243150" />
            <XAxis
              dataKey="avance"
              tick={{ fill: "#8ea0c4", fontSize: 11 }}
              tickFormatter={(v) => `${v}%`}
              stroke="#243150"
            />
            <YAxis
              tick={{ fill: "#8ea0c4", fontSize: 11 }}
              tickFormatter={(v) => `${v}%`}
              stroke="#243150"
              width={40}
            />
            <Tooltip
              contentStyle={{
                background: "#121a2e",
                border: "1px solid #243150",
                borderRadius: 12,
                color: "#fff",
              }}
              labelFormatter={(v) => `Avance ${v}%`}
              formatter={(value: number, name: string) => {
                const c = leaders.find((l) => l.id === name);
                return [`${value}%`, c?.nombre ?? name];
              }}
            />
            {leaders.map((c) => (
              <Line
                key={c.id}
                type="monotone"
                dataKey={c.id}
                stroke={c.color}
                strokeWidth={2.5}
                dot={false}
                isAnimationActive
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1">
        {leaders.map((c) => (
          <span key={c.id} className="inline-flex items-center gap-1.5 text-xs text-muted">
            <span className="h-2.5 w-2.5 rounded-full" style={{ background: c.color }} />
            {c.nombre}
          </span>
        ))}
      </div>
    </section>
  );
}
