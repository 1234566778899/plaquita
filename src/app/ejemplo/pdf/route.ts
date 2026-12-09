import { renderToBuffer } from "@react-pdf/renderer";
import { createElement } from "react";
import { EXAMPLE_PLATE } from "@/lib/example";
import { buildReport } from "@/lib/report";
import { ReportDocument } from "@/pdf/report-document";

// PDF de muestra con datos ficticios, para ver el reporte antes de comprar.
export async function GET(request: Request) {
  void request.url; // se genera en cada visita (las fechas dependen de hoy)
  const report = await buildReport(EXAMPLE_PLATE, { example: true });
  if (typeof report === "string") return new Response("No disponible", { status: 500 });

  const doc = createElement(ReportDocument, { placa: EXAMPLE_PLATE, orderId: "", report, example: true });
  const pdf = await renderToBuffer(doc as Parameters<typeof renderToBuffer>[0]);
  return new Response(new Uint8Array(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": 'attachment; filename="plaquita-reporte-de-ejemplo.pdf"',
      "Cache-Control": "public, max-age=3600",
    },
  });
}
