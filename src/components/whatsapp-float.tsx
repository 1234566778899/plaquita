import { site, whatsappLink } from "@/lib/config";
import { IconChat } from "./icons";

/** Botón flotante de WhatsApp. Solo aparece si SUPPORT_WHATSAPP está configurado. */
export function WhatsappFloat() {
  const href = whatsappLink(`Hola, tengo una consulta sobre ${site.name}`);
  if (!href) return null;
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener"
      aria-label="Escríbenos por WhatsApp"
      className="no-print fixed bottom-5 right-5 z-40 grid h-14 w-14 place-items-center rounded-full bg-[#25d366] text-white shadow-[0_12px_30px_-10px_rgb(17_21_25/0.6)] transition hover:scale-105"
    >
      <IconChat width={26} height={26} />
    </a>
  );
}
