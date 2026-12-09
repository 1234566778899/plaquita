# Plaquita

Consulta vehicular por placa (Perú): vista previa gratis y reporte completo pagado con Mercado Pago.
Next.js 16 (App Router + Cache Components) · Tailwind 4 · JSON.pe · Mercado Pago Checkout Pro.

## Correr en local
```bash
cp .env.example .env.local   # sin tokens funciona en modo demo
npm run dev
```
- Placa que empieza con `ZZ` → prueba "placa no encontrada" en modo demo.

## Variables (ver .env.example)
- `JSONPE_TOKEN` — https://json.pe (plan gratis 100 créditos / 30 días ≈ 6 reportes completos).
- `MP_ACCESS_TOKEN` — credenciales de prueba primero, luego producción.
- `SITE_URL` — URL pública https (para que Mercado Pago regrese solo al reporte).

## Cómo funciona
1. `/reporte/[placa]` — vista previa (solo endpoint `placa`, 5 créditos, cacheado semanas). Limitada por IP y por día.
2. Botón de pago → `POST /api/checkout` → orden de Checkout Pro (API de Orders, `external_reference` = placa).
3. Mercado Pago vuelve a `/reporte/[placa]?payment_id=…`; el servidor verifica la orden (`processed`, misma placa, monto) y arma el reporte con SOAT + revisión técnica.
   Sin base de datos: el enlace con `order_id` es el acceso al reporte.

## Métricas de validación
En los logs de Vercel (JSON): `preview`, `checkout_click`, `payment_check`, `api_call`.
Visitas: Vercel Analytics.
