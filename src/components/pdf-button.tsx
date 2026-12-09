import { IconDownload } from "./icons";

/** Descarga directa del PDF generado en el servidor (solo funciona con una orden pagada). */
export function PdfButton({ placa, orderId }: { placa: string; orderId: string }) {
  return (
    <a
      href={`/reporte/${placa}/pdf?order_id=${encodeURIComponent(orderId)}`}
      download
      className="no-print inline-flex items-center gap-2 rounded-full border border-line-2 bg-card px-4 py-2 text-sm font-medium transition hover:border-ink"
    >
      <IconDownload width={17} height={17} />
      Descargar PDF
    </a>
  );
}
