/**
 * Placeholder de anuncio. Reserva espacio SIN provocar layout shift y se
 * mantiene discreto. Para el MVP no carga ninguna red de anuncios: cuando se
 * quiera monetizar, se inyecta aquí el script (AdSense, patrocinio, etc.).
 */
export default function AdSlot({ label = "Espacio publicitario" }: { label?: string }) {
  // Por defecto oculto para no ensuciar la UX del lanzamiento.
  if (process.env.NEXT_PUBLIC_ADS !== "on") return null;

  return (
    <div
      className="flex min-h-[90px] items-center justify-center rounded-2xl border border-dashed border-line bg-panel/40 text-xs text-muted"
      aria-label={label}
    >
      {label}
    </div>
  );
}
