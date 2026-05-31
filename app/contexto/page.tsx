import type { Metadata } from "next";
import Link from "next/link";
import ContextSection from "@/components/ContextSection";

export const metadata: Metadata = {
  title: "Preconteo vs. escrutinio: cómo leer los resultados",
  description:
    "Qué es el preconteo, en qué se diferencia del escrutinio oficial y por qué pueden cambiar los resultados de las elecciones presidenciales de Colombia 2026.",
  alternates: { canonical: "/contexto" },
};

export default function ContextoPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-8 sm:py-12">
      <Link href="/" className="text-sm text-muted underline hover:text-white">
        ← Volver a los resultados
      </Link>
      <h1 className="mt-4 text-2xl font-extrabold sm:text-3xl">
        Cómo se leen los resultados electorales
      </h1>
      <p className="mt-2 text-sm text-muted">
        Una guía rápida para entender las cifras de la jornada electoral en Colombia.
      </p>
      <div className="mt-6">
        <ContextSection />
      </div>
    </main>
  );
}
