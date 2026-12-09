@AGENTS.md

# Plaquita — reporte vehicular por placa (plaquita.site)

Sitio peruano: escribes una placa, pagas una vez con Mercado Pago y recibes un reporte del vehículo (web + PDF) armado con registros públicos.
Responder siempre en español. Creado el 2026-12-09 para **validar demanda sin invertir** (planes gratis de los proveedores).

- Repo: `github.com/1234566778899/plaquita` (**público**: nunca subir secretos). Rama `main`.
- Vercel: proyecto `plaquita` (equipo `carlos-projects-97ba1a90`), conectado a GitHub: **cada push a `main` publica en producción**.
- Dominio `plaquita.site` (DNS en Namecheap: A `@` → 216.198.79.1, CNAME `www` → `d6301bc8dfec9343.vercel-dns-017.com`).

## Stack
Next.js 16.5 (App Router, `cacheComponents` + `partialPrefetching`), React 19, Tailwind v4, TypeScript. Sin base de datos ni cuentas.
PDF con `@react-pdf/renderer`; íconos e imagen OG con `next/og`. Lee `node_modules/next/dist/docs/` antes de tocar APIs de Next (ver AGENTS.md).

## Flujo
1. Portada (`src/app/page.tsx`) → buscador de placa (`plate-search.tsx`) → `/reporte/[placa]`.
2. **Sin `order_id`:** página de pago (checkout-first). **Antes de pagar no se consulta nada**: no se revelan datos ni se gastan créditos.
3. `POST /api/checkout` crea una **orden de Mercado Pago (API de Orders, no Preferences)** con `external_reference = placa`, total `REPORT_PRICE` en PEN y vuelve a `/reporte/[placa]?order_id=…`.
4. **Con `order_id`:** `checkPayment` hace `GET /v1/orders/{id}` y exige `status = processed`, misma placa, monto ≥ precio y PEN. El enlace con `order_id` es el acceso al reporte (no hay base de datos).
5. Reporte pagado: `buildReport` (`src/lib/report.ts`) consulta las 9 fuentes **en paralelo** (`Promise.allSettled`); si una falla, el resto se muestra igual. Mientras tanto se ve `ReportProgress` (pantalla de espera). Tarda **~30–60 s** (Croma es lento).
6. PDF: `/reporte/[placa]/pdf?order_id=…` (solo órdenes aprobadas). Ejemplo público con datos ficticios: `/ejemplo` y `/ejemplo/pdf`.

## Fuentes de datos
| Dato | Proveedor | Archivo |
|---|---|---|
| Placa (marca, modelo, color, serie, VIN, motor), SOAT, revisión técnica | **JSON.pe** (`JSONPE_TOKEN`, 5 créditos c/u; plan gratis 100/30 días) | `src/lib/vehicle-data.ts` |
| SUNARP (año, estado, alerta de robo, placa anterior, n.º de titulares), SAT Lima (papeletas + impuesto), SAT capturas, SUTRAN, Callao, SBS (siniestros, pólizas) | **Croma API** (`CROMA_API_KEY`, `api.croma.run`, 10 créditos c/u; plan gratis 1.500/mes ≈ 25 reportes) | `src/lib/croma.ts` |

- Todas las funciones usan `"use cache"` + `cacheLife` (repetir una placa no gasta créditos).
- Croma es asíncrono: se pide con `Prefer: wait=25` y, si responde 202, se consulta el trabajo hasta 90 s.
- Verificado en producción el 2026-12-09 con F3H792: las 6 fuentes de Croma respondieron bien.

## Reglas que no se negocian
- **No evadir captchas ni detección de bots** (reCAPTCHA, Turnstile, OCR de captchas, navegadores "stealth"). Por eso **no** hay papeletas ATU (reCAPTCHA v3, confirmado el 2026-12-09), Infogas/GNV (reCAPTCHA) ni consultas directas a SUNARP/MTC. Si hace falta una fuente, buscar un proveedor con API.
- **No mostrar nombres de propietarios** (Ley 29733): de SUNARP solo se usa `owners.length`.
- **No inventar** estadísticas, testimonios ni reseñas en la portada.
- **Nunca cobrar dinero real por datos de ejemplo**: `createCheckout` lanza error si `isDemoData()`.
- Claves y tokens: **no escribirlos ni pegarlos** en Vercel ni en ningún campo; el usuario los pega (Vercel → Settings → Environment Variables, tipo Secret, solo Production).

## Modos demo
- Sin `JSONPE_TOKEN` → datos de ejemplo (placas que empiezan con `ZZ` = no encontrada).
- Sin `MP_ACCESS_TOKEN` → pagos simulados con `order_id=demo`.
- Sin `CROMA_API_KEY`: datos de ejemplo solo si todo el sitio está en demo; en producción esas secciones salen como "no respondió".
- En local `.env.local` tiene las variables vacías → todo en demo. El ejemplo usa la placa `BXR482` (`src/lib/example.ts`).

## Variables (`.env.example`)
`SITE_URL`, `JSONPE_TOKEN`, `CROMA_API_KEY`, `MP_ACCESS_TOKEN` (producción, `APP_USR-…`), `REPORT_PRICE` (4.90), `SUPPORT_WHATSAPP`, `SUPPORT_EMAIL`, `BUSINESS_LEGAL_NAME`, `BUSINESS_RUC`.
En Vercel hoy: `SITE_URL`, `REPORT_PRICE`, `JSONPE_TOKEN`, `MP_ACCESS_TOKEN`, `CROMA_API_KEY`. Faltan WhatsApp, correo, razón social y RUC.

## Diseño
- Modo claro estilo plakealo.pe: blanco, tinta `#0b0d12`, acento azul `#2457e6` (`--color-accent`), titulares en dos tonos (negro + azul).
- Fuentes: Geist (titulares, `font-display`), Instrument Sans (texto), JetBrains Mono, Barlow Condensed (placas).
- Portada: hero con buscador y auto (`public/car.png`, generado en ChatGPT, fondo quitado), historia con el auto fijo y etiquetas (`src/components/landing/motion.tsx`), lista editorial, celular con reporte de ejemplo, pasos, preguntas y barra fija inferior con buscador.
- Logo: ícono "P con auto" generado en ChatGPT (`public/brand-mark.png`) + "Plaqu**ita**" en Geist (`src/components/logo.tsx`). El mismo ícono se usa en `icon.tsx`, `apple-icon.tsx`, `opengraph-image.tsx` y el PDF.
- El PDF (`src/pdf/report-document.tsx`) lee fuentes de `src/pdf/fonts/` y el ícono de `public/`; por eso están en `outputFileTracingIncludes` (`next.config.ts`).

## Comandos y verificación
- `npx tsc --noEmit && npx eslint src` antes de cada commit.
- Si TypeScript se queja de rutas borradas en `.next/dev/types`: borra `.next/dev/types` y corre `npx next typegen`.
- Servidor local: `npx next dev -p 3311`. Ver la pantalla de espera requiere una página temporal (en demo el reporte responde al instante).
- Tras un push, confirmar el despliegue con `vercel ls plaquita --prod` o con `curl` a plaquita.site.
- **Ojo:** `vercel link`/`vercel env pull` sobrescriben `.env.local`.
- Firmar commits con `Co-Authored-By: Claude …` según indique el sistema.

## Pendientes (al 2026-12-09)
- Pago real de prueba hecho por **otra persona** (Mercado Pago no deja pagarte a ti mismo) para verificar reporte + PDF de punta a punta.
- Rotar el Access Token de Mercado Pago y el token de JSON.pe (se escribieron en un chat).
- Cambiar el nombre del vendedor en Mercado Pago ("matcode" → Plaquita).
- Configurar `SUPPORT_WHATSAPP` (activa botón flotante y devoluciones) y, si hay, razón social y RUC.
- Libro de reclamaciones (obligatorio en Perú antes de vender en serio).
- Subir de plan JSON.pe / Croma con las primeras ventas; considerar precio S/ 9.90.
