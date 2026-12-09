import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { FullReportView } from "@/components/full-report";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import { EXAMPLE_PLATE } from "@/lib/example";
import { buildReport } from "@/lib/report";

export const metadata: Metadata = {
  title: "Reporte de ejemplo",
  description: "Mira cómo se ve un reporte vehicular completo de Plaquita antes de comprar el tuyo.",
};

export default function EjemploPage() {
  return (
    <>
      <SiteHeader minimal />
      <main className="paper-grain flex-1">
        <div className="mx-auto max-w-6xl px-5 pb-20 pt-8 md:pt-12">
          <div className="no-print mb-8 rounded-2xl border border-dashed border-signal-deep/40 bg-signal/15 px-5 py-4 text-sm text-ink-2">
            <strong className="text-ink">Esto es un ejemplo.</strong> Los datos son ficticios y sirven para que veas
            exactamente qué recibes al comprar el reporte de tu placa.
          </div>
          <Suspense>
            <Example />
          </Suspense>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}

async function Example() {
  await connection(); // las fechas de vencimiento se calculan respecto a hoy
  const report = await buildReport(EXAMPLE_PLATE, { example: true });
  if (typeof report === "string") return null;
  return <FullReportView placa={EXAMPLE_PLATE} report={report} pdfHref="/ejemplo/pdf" example />;
}
