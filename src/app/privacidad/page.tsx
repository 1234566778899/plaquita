import type { Metadata } from "next";
import { LegalPage } from "@/components/legal-page";
import { site } from "@/lib/config";

export const metadata: Metadata = { title: "Política de privacidad" };

export default function Privacidad() {
  return (
    <LegalPage title="Política de privacidad" updated="9 de diciembre de 2026">
      <p>
        En {site.name} tratamos los datos conforme a la Ley N° 29733, Ley de Protección de Datos Personales, y su
        reglamento.
      </p>
      <h2>Qué datos usamos</h2>
      <ul>
        <li>La placa que consultas.</li>
        <li>Datos técnicos de navegación (dirección IP, tipo de dispositivo) para seguridad, prevenir abusos y medir el uso del sitio.</li>
        <li>El número de operación de Mercado Pago, para validar tu acceso al reporte.</li>
      </ul>
      <h2>Qué no hacemos</h2>
      <ul>
        <li>No mostramos datos personales de los propietarios de los vehículos.</li>
        <li>No guardamos los datos de tu tarjeta: el pago lo procesa Mercado Pago.</li>
        <li>No vendemos tus datos.</li>
      </ul>
      <h2>Proveedores</h2>
      <p>
        Usamos proveedores para alojar el sitio, procesar pagos (Mercado Pago), medir visitas de forma agregada (Vercel Analytics y
        Google Analytics) y consultar registros públicos de vehículos. Google Analytics usa cookies para contar visitas;
        puedes bloquearlas desde la configuración de tu navegador.
      </p>
      <h2>Tus derechos</h2>
      <p>
        Puedes ejercer tus derechos de acceso, rectificación, cancelación y oposición escribiéndonos por los canales de
        ayuda del sitio.
      </p>
    </LegalPage>
  );
}
