import { unstable_cache } from "next/cache";
import Dashboard from "@/components/Dashboard";
import Countdown from "@/components/Countdown";
import { SITE_NAME, config } from "@/lib/config";
import { getBundle } from "@/lib/data";
import { fmtDateTime } from "@/lib/format";

// ISR: la página se sirve desde el CDN y se revalida en segundo plano.
// El ingestor dispara revalidateTag('snapshot') al publicar un boletín nuevo,
// así que los visitantes ven datos frescos sin golpear el store en cada request.
export const revalidate = 30;

const getCachedBundle = unstable_cache(getBundle, ["snapshot-bundle"], {
  tags: ["snapshot"],
  revalidate: 30,
});

export default async function Page() {
  // Antes del inicio de la divulgación mostramos una cuenta regresiva en vez
  // de datos. forceLive permite saltarse la compuerta para probar.
  const preElection =
    !config.forceLive && Date.now() < new Date(config.electionStartsAt).getTime();

  const bundle = await getCachedBundle();
  const snap = bundle.snapshot;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: `${SITE_NAME}: resultados en vivo de las elecciones presidenciales`,
    inLanguage: "es-CO",
    datePublished: snap?.meta.fetchedAt,
    dateModified: snap?.meta.fetchedAt,
    isAccessibleForFree: true,
    publisher: { "@type": "Organization", name: SITE_NAME },
    description:
      "Avance del escrutinio, votos y porcentaje por candidato, evolución y mapa por departamentos.",
  };

  return (
    <main className="mx-auto max-w-3xl px-4 py-6 sm:py-10">
      <header className="mb-7">
        {/* Sello tricolor fino: patrio pero discreto. */}
        <div className="h-[3px] w-14 rounded-full flag-bar" aria-hidden />

        <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.22em] text-muted">
          Colombia · Elecciones presidenciales 2026
        </p>
        <h1 className="font-display mt-1.5 text-3xl font-semibold leading-tight tracking-tight text-white sm:text-4xl">
          {SITE_NAME}
        </h1>
        <p className="mt-2 text-sm text-muted">
          Primera vuelta · 31 de mayo de 2026 ·{" "}
          <span className="font-medium text-accent">
            {preElection ? "pronto en vivo" : "resultados en vivo"}
          </span>
        </p>
      </header>

      {!preElection ? (
        <Countdown target={config.electionStartsAt} />
      ) : (
        <Dashboard initial={bundle} />
      )}

      <footer className="mt-10 border-t border-line pt-6 text-xs text-muted">
        <p>
          Sitio independiente y <strong>no oficial</strong>. Fuente de los datos:
          Registraduría Nacional del Estado Civil. El preconteo es información preliminar.
        </p>
        <p className="mt-2">
          {!preElection && (
            <>Última actualización de datos: {fmtDateTime(snap?.meta.fetchedAt)} · </>
          )}
          <a className="underline hover:text-white" href="/contexto">
            Cómo se leen los resultados
          </a>
        </p>
        <p className="mt-2 text-muted/60">{config.siteUrl}</p>
      </footer>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
    </main>
  );
}
