import OgImage from "./opengraph-image";

// Config declarada localmente (no re-exportada) para que Next la reconozca.
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const alt = "Resultados elecciones presidenciales Colombia 2026";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default OgImage;
