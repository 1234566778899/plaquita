// Configuración central del sitio. Todo lo que cambia entre entornos sale de variables de entorno.

export const site = {
  name: "Plaquita",
  tagline: "Revisa la placa antes de cerrar el trato.",
  description:
    "Consulta por placa los datos del vehículo, el SOAT y la revisión técnica en un solo reporte con PDF incluido. Pago seguro con Mercado Pago.",
  supportWhatsapp: process.env.SUPPORT_WHATSAPP ?? "", // ej. 51987654321
  supportEmail: process.env.SUPPORT_EMAIL ?? "",
  // Identidad del negocio (opcional): se muestra en el pie para dar confianza.
  legalName: process.env.BUSINESS_LEGAL_NAME ?? "",
  ruc: process.env.BUSINESS_RUC ?? "",
};

/** Precio del reporte completo en soles. */
export const reportPrice = Number(process.env.REPORT_PRICE || "4.90");

export function formatPrice(value: number = reportPrice) {
  return `S/ ${value.toFixed(2)}`;
}

export function whatsappLink(text: string) {
  if (!site.supportWhatsapp) return null;
  return `https://wa.me/${site.supportWhatsapp}?text=${encodeURIComponent(text)}`;
}
