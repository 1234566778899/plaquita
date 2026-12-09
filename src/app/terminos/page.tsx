import type { Metadata } from "next";
import { LegalPage } from "@/components/legal-page";
import { formatPrice, site } from "@/lib/config";

export const metadata: Metadata = { title: "Términos y condiciones" };

export default function Terminos() {
  return (
    <LegalPage title="Términos y condiciones" updated="9 de diciembre de 2026">
      <p>
        Al usar {site.name} aceptas estos términos. Si no estás de acuerdo, no uses el servicio.
      </p>
      <h2>1. Qué ofrecemos</h2>
      <p>
        {site.name} reúne información pública sobre vehículos registrados en el Perú (datos del registro vehicular, SOAT y
        revisión técnica) y la presenta en un reporte. La vista previa es gratuita; el reporte completo cuesta{" "}
        {formatPrice()} por placa.
      </p>
      <h2>2. Origen y exactitud de la información</h2>
      <p>
        La información proviene de registros públicos consultados a través de proveedores de datos. No somos una entidad
        pública ni estamos afiliados a SUNARP, al MTC, a la SBS ni a las aseguradoras. No garantizamos que la información
        esté libre de errores o retrasos de la fuente original. El reporte es referencial y no reemplaza a los documentos
        oficiales.
      </p>
      <h2>3. Uso permitido</h2>
      <ul>
        <li>Usar el reporte para evaluar la compra, venta o el estado de un vehículo.</li>
        <li>No usar el servicio para acosar, perjudicar o identificar a personas.</li>
        <li>No hacer consultas automatizadas ni revender la información.</li>
      </ul>
      <h2>4. Pagos y devoluciones</h2>
      <p>
        Los pagos se procesan a través de Mercado Pago; no almacenamos datos de tarjetas. Si pagaste y el reporte no pudo
        generarse por un problema del servicio o de la fuente, te devolvemos el importe completo. Escríbenos indicando tu
        número de operación.
      </p>
      <h2>5. Responsabilidad</h2>
      <p>
        Las decisiones de compra son tuyas. Recomendamos verificar siempre los documentos originales y el vehículo en
        persona. Nuestra responsabilidad máxima se limita al monto pagado por el reporte.
      </p>
      <h2>6. Cambios</h2>
      <p>Podemos actualizar estos términos. La fecha de la última actualización figura al inicio de esta página.</p>
    </LegalPage>
  );
}
