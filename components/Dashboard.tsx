"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import type { SnapshotBundle } from "@/lib/types";
import AdSlot from "./AdSlot";
import ComparativeBar from "./ComparativeBar";
import EvolutionLine from "./EvolutionLine";
import Hero from "./Hero";
import ShareCard from "./ShareCard";
import StatCards from "./StatCards";
import TrustBlock from "./TrustBlock";

// El mapa usa d3/SVG: lo cargamos solo en cliente para no pesar el SSR.
const DepartmentMap = dynamic(() => import("./DepartmentMap"), {
  ssr: false,
  loading: () => <div className="card h-64 animate-pulse bg-panel/50" />,
});

const POLL_MS = 30_000;

export default function Dashboard({ initial }: { initial: SnapshotBundle }) {
  const [bundle, setBundle] = useState<SnapshotBundle>(initial);
  const [flash, setFlash] = useState(false);
  const lastKey = useRef<string>(stamp(initial));

  useEffect(() => {
    let alive = true;

    async function poll() {
      try {
        const res = await fetch("/api/snapshot", { cache: "no-store" });
        if (!res.ok) return;
        const next: SnapshotBundle = await res.json();
        if (!alive || !next.snapshot) return;

        const key = stamp(next);
        if (key !== lastKey.current) {
          lastKey.current = key;
          setBundle(next);
          setFlash(true);
          setTimeout(() => alive && setFlash(false), 1200);
        }
      } catch {
        /* la fuente puede fallar: conservamos el último dato */
      }
    }

    const id = setInterval(poll, POLL_MS);
    return () => {
      alive = false;
      clearInterval(id);
    };
  }, []);

  const { snapshot, history, live } = bundle;
  if (!snapshot) return null;

  return (
    <div className={`space-y-4 ${flash ? "animate-flash" : ""}`}>
      <Hero snapshot={snapshot} live={live} />
      <StatCards snapshot={snapshot} />
      <AdSlot />
      <ComparativeBar snapshot={snapshot} />
      <EvolutionLine history={history} snapshot={snapshot} />
      <DepartmentMap snapshot={snapshot} />
      <ShareCard snapshot={snapshot} />
      <TrustBlock snapshot={snapshot} />
    </div>
  );
}

/** Firma que cambia solo cuando llega un boletín nuevo. */
function stamp(b: SnapshotBundle): string {
  if (!b.snapshot) return "none";
  return `${b.snapshot.meta.fetchedAt}|${b.snapshot.meta.mesasPct}`;
}
