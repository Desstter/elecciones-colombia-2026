"use client";

import { geoMercator, geoPath } from "d3-geo";
import { useEffect, useMemo, useState } from "react";
import type { DeptResult, Snapshot } from "@/lib/types";
import { getCandidateMeta } from "@/lib/candidates";
import { fmtPct } from "@/lib/format";

const GEO_URL = "/geo/colombia.geo.json";
const W = 500;
const H = 560;

type Feature = {
  type: string;
  properties: Record<string, unknown>;
  geometry: unknown;
};
type GeoJson = { type: string; features: Feature[] };

function norm(s: string): string {
  return s
    .normalize("NFD")
    .toLowerCase()
    .replace(/\bd\.?\s*c\.?\b/g, "")
    .replace(/[^a-z]/g, "");
}

/**
 * Mapa coroplético por departamento renderizado con d3-geo (SVG plano, sin
 * dependencias de React). Empareja por código DANE (`DPTO`) o por nombre.
 * Si no hay datos departamentales, no se muestra (fallback elegante).
 */
export default function DepartmentMap({ snapshot }: { snapshot: Snapshot }) {
  const [geo, setGeo] = useState<GeoJson | null>(null);
  const [tip, setTip] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    fetch(GEO_URL)
      .then((r) => (r.ok ? r.json() : null))
      .then((g) => alive && setGeo(g))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  const lookup = useMemo(() => {
    const byCode = new Map<string, DeptResult>();
    const byName = new Map<string, DeptResult>();
    for (const d of snapshot.byDepartment ?? []) {
      byCode.set(d.code, d);
      byName.set(norm(d.nombre), d);
    }
    return { byCode, byName };
  }, [snapshot.byDepartment]);

  const paths = useMemo(() => {
    if (!geo) return [];
    const projection = geoMercator().fitSize([W, H], geo as never);
    const path = geoPath(projection);
    return geo.features.map((f, i) => {
      const props = f.properties || {};
      const code = String(props.DPTO ?? props.dpto ?? "").padStart(2, "0");
      const name = String(props.NOMBRE_DPT ?? props.name ?? props.NOMBRE ?? "");
      const dept = lookup.byCode.get(code) ?? lookup.byName.get(norm(name));
      const meta = dept ? getCandidateMeta(dept.winnerId) : null;
      const winnerPct = dept?.candidates.find((c) => c.id === dept.winnerId)?.pct ?? 0;
      return {
        d: path(f as never) || "",
        fill: meta ? meta.color : "#1c2742",
        label: dept && meta ? `${dept.nombre}: ${meta.nombre} (${fmtPct(winnerPct)})` : name,
        key: i,
      };
    });
  }, [geo, lookup]);

  if (!snapshot.byDepartment || snapshot.byDepartment.length === 0) return null;

  return (
    <section className="card p-4 sm:p-5">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-muted">
          Ganador por departamento
        </h2>
        <span className="truncate pl-2 text-xs text-muted">{tip ?? "Toca un departamento"}</span>
      </div>

      <div className="mt-2">
        {geo ? (
          <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="Mapa de Colombia por departamentos">
            {paths.map((p) => (
              <path
                key={p.key}
                d={p.d}
                fill={p.fill}
                stroke="#0b1020"
                strokeWidth={0.6}
                style={{ cursor: "pointer", transition: "opacity .15s" }}
                onMouseEnter={() => setTip(p.label)}
                onMouseLeave={() => setTip(null)}
                onClick={() => setTip(p.label)}
              />
            ))}
          </svg>
        ) : (
          <div className="h-64 animate-pulse rounded-xl bg-panel2" />
        )}
      </div>

      <p className="mt-1 text-center text-xs text-muted">
        Color = candidato en primer lugar en cada departamento.
      </p>
    </section>
  );
}
