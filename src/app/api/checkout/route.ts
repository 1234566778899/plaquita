import { createCheckout } from "@/lib/mercadopago";
import { isValidPlate, normalizePlate } from "@/lib/plate";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as { placa?: string };
  const placa = normalizePlate(body.placa ?? "");
  if (!isValidPlate(placa)) {
    return Response.json({ error: "Placa inválida" }, { status: 400 });
  }

  const origin = process.env.SITE_URL?.replace(/\/$/, "") || new URL(request.url).origin;
  console.log(JSON.stringify({ event: "checkout_click", placa }));

  try {
    const url = await createCheckout(placa, origin);
    return Response.json({ url });
  } catch (e) {
    console.error("checkout_error", e instanceof Error ? e.message : e);
    return Response.json(
      { error: "No pudimos conectar con Mercado Pago. Intenta de nuevo en un momento." },
      { status: 502 },
    );
  }
}
