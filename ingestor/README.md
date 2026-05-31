# Ingestor — worker de datos

Este proceso **no corre en Vercel**. Corre en tu equipo o en un VPS con IP
residencial, porque la plataforma de la Registraduría suele bloquear IPs de
datacenter (responde 403).

## Cómo funciona

Cada ~75 s pide el snapshot a la fuente (adaptador `sources/registraduria.ts`),
lo normaliza al modelo canónico y lo publica en el sitio con:

```
POST {INGEST_URL}
Authorization: Bearer {INGEST_TOKEN}
```

## Ejecutar

```bash
# en la raíz del proyecto, con .env configurado
npm run ingest         # loop continuo
npm run ingest:once    # un solo ciclo (prueba)
```

Variables relevantes (`.env`):

| Variable             | Para qué                                              |
| -------------------- | ----------------------------------------------------- |
| `INGEST_URL`         | A dónde publicar (tu deploy: `https://…/api/ingest`)  |
| `INGEST_TOKEN`       | Debe coincidir con el del sitio                       |
| `INGEST_INTERVAL_MS` | Periodicidad del polling (default 75000)              |
| `SOURCE_URL`         | URL del JSON oficial (vacío = usa MOCK para pruebas)  |

## El día de las elecciones (encender datos reales)

1. Abre `resultados.registraduria.gov.co` en el navegador durante la jornada.
2. DevTools → pestaña **Network** → identifica la petición que devuelve el
   JSON con votos por candidato y mesas.
3. Copia esa URL a `SOURCE_URL` en `.env`.
4. Ajusta `parseRaw()` en `sources/registraduria.ts` al formato real
   (el mapeo actual es defensivo pero hay que confirmarlo).
5. `npm run ingest` y verifica en el sitio.

Si el scraping se bloquea, usa el panel manual en `/admin` como respaldo.
