import { reportPrice, site } from "./config";
import { formatPlate } from "./plate";
import { isDemoData } from "./vehicle-data";

// Mercado Pago Checkout Pro vía REST (sin SDK).
// Docs: https://www.mercadopago.com.pe/developers/es/reference/preferences/_checkout_preferences/post
// Sin MP_ACCESS_TOKEN el sitio funciona en modo demo: el "pago" se aprueba solo.

const MP = "https://api.mercadopago.com";
export const DEMO_PAYMENT_ID = "demo";

export const isDemoPayments = () => !process.env.MP_ACCESS_TOKEN;

function headers() {
  return {
    Authorization: `Bearer ${process.env.MP_ACCESS_TOKEN}`,
    "Content-Type": "application/json",
  };
}

export async function createCheckout(placa: string, origin: string): Promise<string> {
  const reportUrl = `${origin}/reporte/${placa}`;
  if (isDemoPayments()) return `${reportUrl}?payment_id=${DEMO_PAYMENT_ID}`;

  const isPublicUrl = origin.startsWith("https://");
  const res = await fetch(`${MP}/checkout/preferences`, {
    method: "POST",
    headers: headers(),
    body: JSON.stringify({
      items: [
        {
          id: "reporte-vehicular",
          title: `Reporte vehicular ${formatPlate(placa)}`,
          description: "Datos del vehículo, SOAT y revisión técnica",
          quantity: 1,
          currency_id: "PEN",
          unit_price: reportPrice,
        },
      ],
      external_reference: placa,
      back_urls: { success: reportUrl, pending: reportUrl, failure: reportUrl },
      // Mercado Pago solo acepta auto_return con URLs públicas (https).
      ...(isPublicUrl ? { auto_return: "approved" } : {}),
      statement_descriptor: site.name.replace(/\s/g, "").toUpperCase().slice(0, 13),
      payment_methods: { installments: 1 },
    }),
  });
  if (!res.ok) {
    console.error("mp_preference_error", res.status, await res.text());
    throw new Error("No se pudo iniciar el pago");
  }
  const pref = (await res.json()) as { init_point: string };
  return pref.init_point;
}

export type PaymentState = "approved" | "pending" | "rejected" | "invalid";

export async function checkPayment(paymentId: string, placa: string): Promise<PaymentState> {
  if (paymentId === DEMO_PAYMENT_ID) {
    // Nunca regalar datos reales en producción por olvidar configurar Mercado Pago.
    const safe = isDemoPayments() && (isDemoData() || process.env.NODE_ENV !== "production");
    return safe ? "approved" : "invalid";
  }
  if (isDemoPayments() || !/^\d+$/.test(paymentId)) return "invalid";

  const res = await fetch(`${MP}/v1/payments/${paymentId}`, { headers: headers() });
  if (!res.ok) return "invalid";
  const p = (await res.json()) as {
    status: string;
    external_reference: string | null;
    transaction_amount: number;
    currency_id: string;
  };
  // El pago tiene que ser de ESTA placa y por el monto correcto.
  if (p.external_reference !== placa) return "invalid";
  if (p.status === "approved") {
    return p.currency_id === "PEN" && p.transaction_amount >= reportPrice - 0.01 ? "approved" : "invalid";
  }
  if (p.status === "pending" || p.status === "in_process" || p.status === "authorized") return "pending";
  return "rejected";
}
