import { renderToBuffer } from "@react-pdf/renderer";
import { createElement } from "react";
import { checkPayment } from "@/lib/mercadopago";
import { isValidPlate, normalizePlate } from "@/lib/plate";
import { buildReport } from "@/lib/report";
import { ReportDocument } from "@/pdf/report-document";

// PDF del reporte completo. Solo se entrega si la orden está pagada y es de esta placa.
export async function GET(request: Request, ctx: RouteContext<"/reporte/[placa]/pdf">) {
  const placa = normalizePlate(decodeURIComponent((await ctx.params).placa));
  const orderId = new URL(request.url).searchParams.get("order_id") ?? "";
  if (!isValidPlate(placa) || !orderId) return new Response("Solicitud inválida", { status: 400 });

  const state = await checkPayment(orderId, placa);
  if (state !== "approved") return new Response("Este reporte no está pagado", { status: 403 });

  const report = await buildReport(placa);
  if (report === "not_found") return new Response("Esta placa no figura en los registros", { status: 404 });
  if (report === "unavailable") {
    return new Response("La fuente no respondió. Intenta de nuevo en unos minutos.", { status: 503 });
  }

  // createElement porque los route handlers son .ts; el documento vive en src/pdf.
  const doc = createElement(ReportDocument, { placa, orderId, report });
  const pdf = await renderToBuffer(doc as Parameters<typeof renderToBuffer>[0]);
  console.log(JSON.stringify({ event: "pdf_download", placa, orderId }));

  return new Response(new Uint8Array(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="reporte-${placa}.pdf"`,
      "Cache-Control": "private, no-store",
      "X-Robots-Tag": "noindex",
    },
  });
}
