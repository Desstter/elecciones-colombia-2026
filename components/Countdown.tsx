"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type Parts = { days: number; hours: number; minutes: number; seconds: number };

function diff(targetMs: number): { parts: Parts; done: boolean } {
  const ms = Math.max(0, targetMs - Date.now());
  const total = Math.floor(ms / 1000);
  return {
    parts: {
      days: Math.floor(total / 86400),
      hours: Math.floor((total % 86400) / 3600),
      minutes: Math.floor((total % 3600) / 60),
      seconds: total % 60,
    },
    done: ms <= 0,
  };
}

const pad = (n: number) => String(n).padStart(2, "0");

function Unit({ value, label }: { value: string; label: string }) {
  return (
    <div className="rounded-lg bg-white/5 p-3 text-center sm:p-4">
      <div className="font-display text-3xl font-semibold tabular-nums text-white sm:text-4xl">
        {value}
      </div>
      <div className="mt-1 text-[11px] uppercase tracking-[0.18em] text-muted">
        {label}
      </div>
    </div>
  );
}

/**
 * Aviso previo a la jornada: cuenta regresiva hasta el inicio de la
 * divulgación oficial. Cuando llega a cero, refresca la página para que el
 * servidor sirva el dashboard de resultados.
 */
export default function Countdown({ target }: { target: string }) {
  const targetMs = new Date(target).getTime();
  const router = useRouter();
  const [parts, setParts] = useState<Parts | null>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const tick = () => {
      const res = diff(targetMs);
      setParts(res.parts);
      if (res.done) {
        setDone(true);
        clearInterval(id);
        // Llegó la hora: pide al servidor el dashboard ya activo (una sola vez).
        router.refresh();
      }
    };
    const id = setInterval(tick, 1000);
    tick();
    return () => clearInterval(id);
  }, [targetMs, router]);

  const fecha = new Intl.DateTimeFormat("es-CO", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: "America/Bogota",
  }).format(new Date(target));

  const hora = new Intl.DateTimeFormat("es-CO", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZone: "America/Bogota",
  }).format(new Date(target));

  return (
    <section className="card relative overflow-hidden p-6 sm:p-8">
      <div className="absolute inset-x-0 top-0 h-[3px] flag-bar" aria-hidden />

      <span className="inline-flex items-center gap-2 rounded-full bg-white/5 px-3 py-1 text-xs font-medium text-white">
        <span className="relative flex h-2 w-2">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-75" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
        </span>
        {done ? "Iniciando cobertura" : "Cobertura en preparación"}
      </span>

      <h2 className="font-display mt-5 text-2xl font-semibold leading-tight text-white sm:text-3xl">
        Los resultados se activan en vivo
      </h2>
      <p className="mt-2 text-sm text-muted sm:text-base">
        El conteo oficial comienza el{" "}
        <span className="font-medium capitalize text-white">{fecha}</span> a las{" "}
        <span className="font-medium text-accent">{hora}</span>{" "}
        <span className="text-muted">(hora de Colombia)</span>.
      </p>

      <div className="mt-6 grid grid-cols-4 gap-2 sm:gap-3">
        <Unit value={parts ? String(parts.days) : "--"} label="Días" />
        <Unit value={parts ? pad(parts.hours) : "--"} label="Horas" />
        <Unit value={parts ? pad(parts.minutes) : "--"} label="Minutos" />
        <Unit value={parts ? pad(parts.seconds) : "--"} label="Segundos" />
      </div>

      <p className="mt-6 text-xs leading-relaxed text-muted">
        Esta página se actualizará sola cuando inicie la divulgación. Aquí verás
        el avance del escrutinio, los votos y el porcentaje por candidato, la
        evolución durante la noche y el mapa por departamentos.
      </p>
    </section>
  );
}
