import type { Metadata, Viewport } from "next";
import Script from "next/script";
import "../styles/globals.css";
import { SITE_NAME, SITE_TAGLINE, config } from "@/lib/config";

export const metadata: Metadata = {
  metadataBase: new URL(config.siteUrl),
  title: {
    default: `${SITE_NAME} · Resultados en vivo`,
    template: `%s · ${SITE_NAME}`,
  },
  description:
    "Resultados en vivo de las elecciones presidenciales de Colombia 2026: avance del escrutinio, votos y porcentaje por candidato, evolución y mapa por departamentos. Fuente: Registraduría. Sitio no oficial.",
  keywords: [
    "elecciones Colombia 2026",
    "resultados presidenciales",
    "preconteo",
    "escrutinio",
    "Registraduría",
    "votos en vivo",
  ],
  applicationName: SITE_NAME,
  openGraph: {
    type: "website",
    locale: "es_CO",
    siteName: SITE_NAME,
    title: `${SITE_NAME} · Resultados en vivo`,
    description: SITE_TAGLINE,
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE_NAME} · Resultados en vivo`,
    description: SITE_TAGLINE,
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#0b1020",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-CO">
      <body>
        {children}
        {config.plausibleDomain && (
          <Script
            defer
            data-domain={config.plausibleDomain}
            src="https://plausible.io/js/script.js"
            strategy="afterInteractive"
          />
        )}
      </body>
    </html>
  );
}
