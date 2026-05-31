/** Avatar circular con iniciales y color del candidato (sin depender de fotos). */
export default function Avatar({
  nombre,
  color,
  size = 44,
}: {
  nombre: string;
  color: string;
  size?: number;
}) {
  const initials = nombre
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();

  return (
    <span
      className="inline-flex shrink-0 items-center justify-center rounded-full font-bold text-ink"
      style={{
        width: size,
        height: size,
        background: color,
        fontSize: size * 0.38,
      }}
      aria-hidden
    >
      {initials}
    </span>
  );
}
