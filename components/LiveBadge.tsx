type Props = {
  /** true = recibiendo datos; false = sin conexión a la fuente / demo. */
  live: boolean;
  phase: "preconteo" | "escrutinio";
};

export default function LiveBadge({ live, phase }: Props) {
  return (
    <span
      className={`chip ${live ? "border-flag-red/50 text-flag-red" : "border-amber-500/40 text-amber-300"}`}
      title={live ? "Datos en vivo" : "A la espera de datos de la fuente"}
    >
      <span
        className={`h-2 w-2 rounded-full ${live ? "bg-flag-red animate-pulseDot" : "bg-amber-400"}`}
      />
      {live ? "EN VIVO" : "Actualizando"}
      <span className="text-muted/70">·</span>
      {phase === "escrutinio" ? "Escrutinio" : "Preconteo"}
    </span>
  );
}
