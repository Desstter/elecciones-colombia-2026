"use client";

import { useEffect, useRef, useState } from "react";
import { fmtNumber, fmtPct } from "@/lib/format";

type Props = {
  value: number;
  /** "int" formatea con separadores; "pct" añade % con decimales. */
  kind?: "int" | "pct";
  decimals?: number;
  durationMs?: number;
  className?: string;
};

/** Cuenta animada (count-up) que reacciona suavemente cuando cambia el valor. */
export default function AnimatedNumber({
  value,
  kind = "int",
  decimals = 1,
  durationMs = 700,
  className,
}: Props) {
  const [display, setDisplay] = useState(value);
  const fromRef = useRef(value);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    const from = fromRef.current;
    const to = value;
    if (from === to) return;

    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / durationMs);
      // easeOutCubic
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplay(from + (to - from) * eased);
      if (t < 1) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        fromRef.current = to;
      }
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [value, durationMs]);

  const text = kind === "pct" ? fmtPct(display, decimals) : fmtNumber(display);
  return <span className={className}>{text}</span>;
}
