import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { CheckoutButton } from "@/components/checkout-button";
import { ReportProgress } from "@/components/report-progress";
import { FullReportView } from "@/components/full-report";
import { IconAlert, IconChat, IconCheck, IconClock, IconDoc, IconLock, IconShield } from "@/components/icons";
import { PlateBadge } from "@/components/plate-badge";
import { PlateSearch } from "@/components/plate-search";
import { Notice } from "@/components/report-ui";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import { StateCard } from "@/components/state-card";
import { formatPrice, whatsappLink } from "@/lib/config";
import { reportIncludes } from "@/lib/includes";
import { checkPayment, isDemoPayments } from "@/lib/mercadopago";
import { formatPlate, isValidPlate, normalizePlate } from "@/lib/plate";
import { buildReport } from "@/lib/report";
import { isDemoData } from "@/lib/vehicle-data";

export const metadata: Metadata = {
  title: "Reporte vehicular",
  robots: { index: false, follow: false },
};

export default function Page(props: PageProps<"/reporte/[placa]">) {
  return (
    <>
      <SiteHeader minimal />
      <main className="paper-grain flex-1">
        <div className="mx-auto max-w-6xl px-5 pb-20 pt-8 md:pt-12">
          <Suspense fallback={<Skeleton />}>
            <Report params={props.params} searchParams={props.searchParams} />
          </Suspense>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}

async function Report({
  params,
  searchParams,
}: {
  params: PageProps<"/reporte/[placa]">["params"];
  searchParams: PageProps<"/reporte/[placa]">["searchParams"];
}) {
  await connection(); // siempre en el momento: pagos y fechas
  const raw = (await params).placa;
  const placa = normalizePlate(decodeURIComponent(raw));
  if (!isValidPlate(placa)) return <InvalidPlate raw={raw} />;

  const orderId = String((await searchParams).order_id ?? "");
  let rejected = false;

  if (orderId) {
    const state = await checkPayment(orderId, placa);
    console.log(JSON.stringify({ event: "payment_check", placa, orderId, state }));
    if (state === "approved")
      return (
        <Suspense fallback={<ReportProgress placa={placa} />}>
          <PaidReport placa={placa} orderId={orderId} />
        </Suspense>
      );
    if (state === "pending") return <PendingPayment placa={placa} />;
    rejected = state === "rejected";
  }

  // Antes de pagar no consultamos nada: no se revelan datos ni se gastan créditos.
  console.log(JSON.stringify({ event: "checkout_view", placa }));
  return <Checkout placa={placa} rejected={rejected} />;
}

// ---------------------------------------------------------------------------
// Página de pago
// ---------------------------------------------------------------------------

function Steps() {
  const steps = ["Placa", "Pago", "Reporte"];
  return (
    <ol className="mx-auto flex max-w-sm items-center justify-center gap-2 text-xs font-medium" aria-label="Progreso">
      {steps.map((s, i) => {
        const done = i === 0;
        const current = i === 1;
        return (
          <li key={s} className="flex items-center gap-2">
            <span
              className={`grid h-6 w-6 place-items-center rounded-full border text-[11px] ${
                done ? "border-ok bg-ok text-white" : current ? "border-ink bg-ink text-paper" : "border-line-2 text-faint"
              }`}
              aria-current={current ? "step" : undefined}
            >
              {done ? <IconCheck width={13} height={13} /> : i + 1}
            </span>
            <span className={current ? "text-ink" : "text-muted"}>{s}</span>
            {i < steps.length - 1 && <span className="mx-1 h-px w-8 bg-line-2" />}
          </li>
        );
      })}
    </ol>
  );
}

function Checkout({ placa, rejected }: { placa: string; rejected: boolean }) {
  const groups = [...new Set(reportIncludes.map((i) => i.group))];
  return (
    <div className="mx-auto max-w-xl">
      <DemoBanner />
      <Steps />

      <div className="rise mt-8 text-center">
        <h1 className="font-display text-4xl font-extrabold tracking-[-0.03em] sm:text-5xl">
          Confirma y obtén tu reporte
        </h1>
        <p className="mx-auto mt-3 max-w-md text-muted">
          Al pagar consultamos los registros públicos y te mostramos el reporte completo al instante.
        </p>
      </div>

      {rejected && (
        <div className="mt-6">
          <Notice tone="bad" icon={<IconAlert className="text-bad" />} title="El pago no se completó">
            No se realizó ningún cobro. Puedes intentarlo otra vez con otro medio de pago.
          </Notice>
        </div>
      )}

      <div className="rise rise-2 mt-8 overflow-hidden rounded-3xl border border-line bg-card shadow-[var(--shadow-card)]">
        <div className="flex flex-col items-center border-b border-dashed border-line px-6 pb-6 pt-7">
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-faint">Tu vehículo</p>
          <div className="mt-3">
            <PlateBadge plate={placa} size="lg" />
          </div>
          <Link href="/#consultar" className="mt-3 text-sm text-muted underline-offset-4 hover:text-ink hover:underline">
            Cambiar placa
          </Link>
        </div>

        <div className="px-6 py-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="font-display text-lg font-bold">Reporte vehicular completo</p>
              <p className="mt-0.5 text-sm text-muted">Robo, captura, papeletas, deudas, SOAT, siniestros y revisión técnica</p>
            </div>
            <div className="text-right">
              <p className="whitespace-nowrap font-display text-4xl font-semibold leading-none tracking-tight">{formatPrice()}</p>
              <p className="mt-1 text-xs text-muted">pago único</p>
            </div>
          </div>

          <details className="group mt-4 rounded-xl border border-line bg-paper/50">
            <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-3 text-sm font-medium [&::-webkit-details-marker]:hidden">
              Qué incluye
              <span className="text-muted transition group-open:rotate-180">▾</span>
            </summary>
            <div className="grid gap-4 border-t border-line px-4 py-4 sm:grid-cols-2">
              {groups.map((g) => (
                <div key={g}>
                  <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-faint">{g}</p>
                  <ul className="mt-2 space-y-1.5 text-sm">
                    {reportIncludes
                      .filter((i) => i.group === g)
                      .map((i) => (
                        <li key={i.title} className="flex gap-2">
                          <IconCheck width={16} height={16} className="mt-0.5 shrink-0 text-ok" />
                          {i.title}
                        </li>
                      ))}
                  </ul>
                </div>
              ))}
            </div>
          </details>

          <div className="mt-4 flex gap-3 rounded-xl border border-ok/20 bg-ok-soft/60 px-4 py-3 text-sm text-ink-2">
            <IconLock width={18} height={18} className="mt-0.5 shrink-0 text-ok" />
            <p>
              <strong className="text-ink">Pago 100% seguro con Mercado Pago.</strong> Paga con tarjeta o con tu saldo de
              Mercado Pago. Nunca vemos ni guardamos los datos de tu tarjeta.
            </p>
          </div>

          <CheckoutButton placa={placa} label={`Pagar ${formatPrice()} y ver mi reporte`} className="mt-5" />
          <p className="mt-3 text-center text-xs text-muted">
            Si no podemos generar tu reporte, te devolvemos el dinero.
          </p>
        </div>
      </div>

      <ul className="mt-6 grid grid-cols-3 gap-3 text-center text-xs text-ink-2">
        {[
          { icon: <IconClock width={18} height={18} />, t: "Listo en segundos" },
          { icon: <IconDoc width={18} height={18} />, t: "PDF descargable" },
          { icon: <IconShield width={18} height={18} />, t: "Devolución garantizada" },
        ].map((b) => (
          <li key={b.t} className="flex flex-col items-center gap-1.5 rounded-xl border border-line bg-card/70 px-2 py-3">
            <span className="text-ink">{b.icon}</span>
            {b.t}
          </li>
        ))}
      </ul>

      <p className="mt-6 text-center text-sm">
        <Link href="/ejemplo" className="font-medium underline underline-offset-4 hover:text-signal-deep">
          Ver un reporte de ejemplo
        </Link>
      </p>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Reporte pagado y estados
// ---------------------------------------------------------------------------

async function PaidReport({ placa, orderId }: { placa: string; orderId: string }) {
  const report = await buildReport(placa);
  if (report === "not_found") return <PaidNotFound placa={placa} orderId={orderId} />;
  if (report === "unavailable") return <PaidError placa={placa} orderId={orderId} />;
  return (
    <>
      <DemoBanner />
      <FullReportView
        placa={placa}
        orderId={orderId}
        report={report}
        pdfHref={`/reporte/${placa}/pdf?order_id=${encodeURIComponent(orderId)}`}
      />
    </>
  );
}

function SupportButtons({ placa, orderId, reason }: { placa: string; orderId: string; reason: string }) {
  const wa = whatsappLink(`Hola, pagué el reporte de la placa ${formatPlate(placa)} (operación ${orderId}) y ${reason}.`);
  return (
    <>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link href={`/reporte/${placa}?order_id=${orderId}`} className="rounded-xl bg-ink px-5 py-3 font-medium text-paper">
          Reintentar
        </Link>
        {wa && (
          <a href={wa} target="_blank" rel="noopener" className="inline-flex items-center gap-2 rounded-xl border border-line-2 bg-card px-5 py-3 font-medium">
            <IconChat width={18} height={18} /> Pedir devolución por WhatsApp
          </a>
        )}
      </div>
      <p className="mt-4 text-xs text-faint">Operación N° {orderId}</p>
    </>
  );
}

function PaidError({ placa, orderId }: { placa: string; orderId: string }) {
  return (
    <StateCard
      icon={<IconAlert className="text-warn" />}
      title="Tu pago está confirmado, pero la fuente no respondió"
      text="A veces los registros públicos se demoran. Recarga esta página en unos minutos: tu pago sigue activo en este enlace. Si no se soluciona, escríbenos y te devolvemos el dinero."
      plate={placa}
    >
      <SupportButtons placa={placa} orderId={orderId} reason="no se pudo generar" />
    </StateCard>
  );
}

function PaidNotFound({ placa, orderId }: { placa: string; orderId: string }) {
  return (
    <StateCard
      icon={<IconAlert className="text-warn" />}
      title="Esta placa no figura en los registros"
      text="Tu pago está confirmado, pero no encontramos datos para esta placa. Puede estar mal escrita o ser muy nueva. Escríbenos con tu número de operación y te devolvemos el dinero."
      plate={placa}
    >
      <SupportButtons placa={placa} orderId={orderId} reason="la placa no figura en los registros" />
    </StateCard>
  );
}

function PendingPayment({ placa }: { placa: string }) {
  return (
    <StateCard
      icon={<IconClock className="text-warn" />}
      title="Tu pago está en proceso"
      text="Mercado Pago aún no confirma el pago. Si pagaste en efectivo o por transferencia, puede tardar unos minutos. Recarga esta página para ver tu reporte cuando se confirme."
      plate={placa}
    />
  );
}

function InvalidPlate({ raw }: { raw: string }) {
  return (
    <StateCard
      icon={<IconAlert className="text-warn" />}
      title="Esa placa no tiene un formato válido"
      text={`"${decodeURIComponent(raw).slice(0, 12)}" no parece una placa peruana. Deben ser 6 caracteres con letras y números, por ejemplo ABC-123.`}
    >
      <div className="mt-8 flex justify-center text-left">
        <PlateSearch />
      </div>
    </StateCard>
  );
}

function DemoBanner() {
  if (!isDemoData() && !isDemoPayments()) return null;
  const parts = [isDemoData() && "datos de ejemplo", isDemoPayments() && "pagos simulados"].filter(Boolean).join(" y ");
  return (
    <div className="no-print mb-6 rounded-xl border border-dashed border-signal-deep/40 bg-signal/15 px-4 py-2.5 text-sm text-signal-deep">
      <strong>Modo demo:</strong> {parts}. Configura las variables de entorno para usar datos y pagos reales.
    </div>
  );
}

function Skeleton() {
  return (
    <div className="flex flex-col items-center py-24 text-center" role="status" aria-live="polite">
      <span className="h-8 w-8 animate-spin rounded-full border-[3px] border-accent/20 border-t-accent" aria-hidden />
      <p className="mt-4 text-sm text-muted">Cargando…</p>
    </div>
  );
}
