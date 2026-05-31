# 🇨🇴 Resultados Colombia 2026 — dashboard en vivo

Dashboard rápido, mobile-first y compartible para las **elecciones presidenciales
de Colombia 2026** (primera vuelta: 31 de mayo de 2026). Muestra avance del
escrutinio, votos y porcentaje por candidato, evolución temporal y mapa por
departamentos.

> **Sitio no oficial.** Fuente de los datos: Registraduría Nacional del Estado
> Civil. El preconteo es información preliminar; el escrutinio es el resultado oficial.

## Arquitectura (3 capas)

1. **Ingestor** (`/ingestor`) — worker Node que corre fuera de Vercel (PC/VPS con
   IP residencial, porque la fuente bloquea IPs de datacenter). Hace polling,
   normaliza y publica vía `POST /api/ingest`.
2. **Normalizador + cache** — rutas API de Next + **Vercel KV** (o archivo local
   en dev). Valida, deriva líder/diferencia, guarda `current` + `history`.
3. **Frontend público** — Next.js App Router con ISR; el CDN absorbe los picos de
   tráfico. Polling cliente cada 30 s con animaciones.

```
fuente → ingestor → /api/ingest → KV/archivo → ISR + /api/snapshot → UI
```

## Stack

Next.js 15 · React 19 · Tailwind · Recharts · react-simple-maps · Vercel KV · zod.

## Arrancar en local (HOY, sin infraestructura)

```bash
cp .env.example .env       # DATA_MODE=mock ya viene por defecto
npm install
npm run dev                # http://localhost:3000
```

Con `DATA_MODE=mock` el sitio sirve **datos demo realistas** (marcados como tal) y
el avance "se mueve" para sentir la experiencia en vivo. No necesitas KV ni el
ingestor para verlo funcionar.

### Probar el pipeline real de ingesta en local

```bash
# 1. arranca el sitio con DATA_MODE=live y define INGEST_TOKEN en .env
# 2. en otra terminal:
npm run ingest:once        # publica un snapshot (mock) vía /api/ingest
```

## Desplegar en Vercel

1. Importa el repo en Vercel.
2. **Storage → KV** → crea un store (inyecta `KV_REST_API_URL/TOKEN`).
3. Variables de entorno: `NEXT_PUBLIC_SITE_URL`, `INGEST_TOKEN`, `ADMIN_TOKEN`,
   `DATA_MODE` (`mock` para lanzar ya, `live` cuando tengas datos),
   `NEXT_PUBLIC_PLAUSIBLE_DOMAIN` (opcional).
4. Deploy. Queda en vivo con datos demo y compartible.

## El día de las elecciones (datos reales)

1. Identifica el endpoint JSON real (ver `ingestor/README.md`).
2. Completa `parseRaw()` en `ingestor/sources/registraduria.ts`.
3. Pon `SOURCE_URL` e `INGEST_URL` en el `.env` del ingestor y `DATA_MODE=live`
   en Vercel.
4. `npm run ingest` en tu PC/VPS.
5. Respaldo manual siempre disponible en `/admin` (protegido por `ADMIN_TOKEN`).

## Rutas

| Ruta             | Qué es                                         |
| ---------------- | ---------------------------------------------- |
| `/`              | Dashboard público                              |
| `/contexto`      | Explicación preconteo vs escrutinio (SEO)      |
| `/admin`         | Panel manual de ingesta (token)                |
| `/api/snapshot`  | JSON público (cacheado en CDN) para el polling |
| `/api/ingest`    | Recibe snapshots del ingestor (Bearer token)   |
| `/opengraph-image` | Imagen OG dinámica con el líder              |

## Checklist de lanzamiento

Ver el plan en `act-a-como-un-equipo-*.md` (sección 8) o el `README` del ingestor.
Resumen: disclaimer no oficial visible · estado "actualizando" si la fuente cae ·
sin cifras inventadas (mock etiquetado) · OG válida · `/api/ingest` protegida.
