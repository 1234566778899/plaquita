// Configuración central del sitio. Todo lo que cambia entre entornos sale de variables de entorno.

export const site = {
  name: "Plaquita",
  tagline: "Revisa la placa antes de cerrar el trato.",
  description:
    "Consulta por placa los datos del vehículo, el SOAT y la revisión técnica en un solo reporte. Vista previa gratis.",
  supportWhatsapp: process.env.SUPPORT_WHATSAPP ?? "", // ej. 51987654321
  supportEmail: process.env.SUPPORT_EMAIL ?? "",
};

/** Precio del reporte completo en soles. */
export const reportPrice = Number(process.env.REPORT_PRICE || "4.90");

export function formatPrice(value: number = reportPrice) {
  return `S/ ${value.toFixed(2)}`;
}

/** Límites para cuidar los créditos gratis de la API mientras validamos la idea. */
export const limits = {
  /** Vistas previas gratis que puede pedir una misma IP por hora. */
  previewsPerIpPerHour: Number(process.env.PREVIEWS_PER_IP_PER_HOUR || "4"),
  /** Vistas previas gratis en total por día (todas las IPs). */
  previewsPerDay: Number(process.env.PREVIEWS_PER_DAY || "12"),
};

export function whatsappLink(text: string) {
  if (!site.supportWhatsapp) return null;
  return `https://wa.me/${site.supportWhatsapp}?text=${encodeURIComponent(text)}`;
}
