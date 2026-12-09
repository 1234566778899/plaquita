import { IconDownload } from "./icons";

/** Descarga directa del PDF generado en el servidor. */
export function PdfButton({ href }: { href: string }) {
  return (
    <a
      href={href}
      download
      className="no-print inline-flex items-center gap-2 rounded-full border border-line-2 bg-card px-4 py-2 text-sm font-medium transition hover:border-ink"
    >
      <IconDownload width={17} height={17} />
      Descargar PDF
    </a>
  );
}
