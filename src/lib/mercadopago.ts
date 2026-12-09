import { reportPrice } from "./config";
import { formatPlate } from "./plate";
import { isDemoData } from "./vehicle-data";

// Mercado Pago Checkout Pro con la API de Orders (vía REST, sin SDK).
// Docs: https://www.mercadopago.com.pe/developers/es/docs/checkout-pro-orders/create-order
// Sin MP_ACCESS_TOKEN el sitio funciona en modo demo: el "pago" se aprueba solo.

const MP = "https://api.mercadopago.com";
export const DEMO_ORDER_ID = "demo";

export const isDemoPayments = () => !process.env.MP_ACCESS_TOKEN;

function headers(extra: Record<string, string> = {}) {
  return {
    Authorization: `Bearer ${process.env.MP_ACCESS_TOKEN}`,
    "Content-Type": "application/json",
    ...extra,
  };
}

export async function createCheckout(placa: string, origin: string): Promise<string> {
  const reportUrl = `${origin}/reporte/${placa}`;
  if (isDemoPayments()) return `${reportUrl}?order_id=${DEMO_ORDER_ID}`;
  // Nunca cobrar dinero real por datos de ejemplo.
  if (isDemoData()) throw new Error("Pagos reales bloqueados: falta JSONPE_TOKEN");

  const amount = reportPrice.toFixed(2);
  const isPublicUrl = origin.startsWith("https://");
  const res = await fetch(`${MP}/v1/orders`, {
    method: "POST",
    headers: headers({ "X-Idempotency-Key": crypto.randomUUID() }),
    body: JSON.stringify({
      type: "online",
      processing_mode: "manual", // único modo permitido en Checkout Pro
      total_amount: amount,
      external_reference: placa,
      description: `Reporte vehicular ${formatPlate(placa)}`,
      items: [
        {
          external_code: "reporte-vehicular",
          title: `Reporte vehicular ${formatPlate(placa)}`,
          description: "Datos del vehículo, SOAT y revisión técnica",
          quantity: 1,
          unit_price: amount,
        },
      ],
      expiration_time: "P1D",
      config: {
        online: {
          success_url: reportUrl,
          pending_url: reportUrl,
          failure_url: reportUrl,
          // Mercado Pago solo regresa automáticamente con URLs públicas (https).
          ...(isPublicUrl ? { auto_return: "approved" } : {}),
        },
        payment_method: { max_installments: 1 },
      },
    }),
  });
  if (!res.ok) {
    console.error("mp_order_error", res.status, await res.text());
    throw new Error("No se pudo iniciar el pago");
  }
  const order = (await res.json()) as { id: string; checkout_url: string };
  console.log(JSON.stringify({ event: "mp_order_created", placa, orderId: order.id }));
  return order.checkout_url;
}

export type PaymentState = "approved" | "pending" | "rejected" | "invalid";

type Order = {
  status: string;
  status_detail?: string;
  external_reference?: string | null;
  total_amount?: string;
  total_paid_amount?: string;
  currency?: string;
};

export async function checkPayment(orderId: string, placa: string): Promise<PaymentState> {
  if (orderId === DEMO_ORDER_ID) {
    // Nunca regalar datos reales en producción por olvidar configurar Mercado Pago.
    const safe = isDemoPayments() && (isDemoData() || process.env.NODE_ENV !== "production");
    return safe ? "approved" : "invalid";
  }
  if (isDemoPayments() || !/^[A-Za-z0-9_-]{4,64}$/.test(orderId)) return "invalid";

  const res = await fetch(`${MP}/v1/orders/${orderId}`, { headers: headers() });
  if (!res.ok) return "invalid";
  const o = (await res.json()) as Order;

  // La orden tiene que ser de ESTA placa y por el monto correcto.
  if (o.external_reference !== placa) return "invalid";

  if (o.status === "processed") {
    const paid = Number(o.total_paid_amount ?? o.total_amount ?? 0);
    const okCurrency = !o.currency || o.currency === "PEN";
    return okCurrency && paid >= reportPrice - 0.01 ? "approved" : "invalid";
  }
  if (o.status === "processing" || o.status === "action_required") return "pending";
  // created = el comprador volvió sin pagar; failed/canceled/expired/refunded = sin acceso
  return "rejected";
}
