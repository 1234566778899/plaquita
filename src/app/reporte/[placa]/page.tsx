import type { Metadata } from "next";
import { headers } from "next/headers";
import { connection } from "next/server";
import Link from "next/link";
import { Suspense } from "react";
import { CheckoutButton } from "@/components/checkout-button";
import { IconAlert, IconCar, IconChat, IconCheck, IconClock, IconLock, IconShield, IconWrench } from "@/components/icons";
import { PlateBadge } from "@/components/plate-badge";
import { PlateSearch } from "@/components/plate-search";
import { PrintButton } from "@/components/print-button";
import { Notice, Row, Section, StatusPill } from "@/components/report-ui";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import { formatPrice, site, whatsappLink } from "@/lib/config";
import { checkPayment, isDemoPayments } from "@/lib/mercadopago";
import { formatPlate, isValidPlate, normalizePlate } from "@/lib/plate";
import { takePreviewSlot } from "@/lib/rate-limit";
import {
  DataUnavailableError,
  formatDate,
  getInspections,
  getSoat,
  getVehicle,
  isDemoData,
  parseDate,
  validity,
  type Vehicle,
} from "@/lib/vehicle-data";

export const metadata: Metadata = {
  title: "Reporte vehicular",
  robots: { index: false, follow: false },
};

export default function Page(props: PageProps<"/reporte/[placa]">) {
  return (
    <>
      <SiteHeader minimal />
      <main className="paper-grain flex-1">
        <div className="mx-auto max-w-6xl px-5 pb-28 pt-8 md:pt-12">
          <Suspense fallback={<ReportSkeleton />}>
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
  await connection(); // el reporte siempre se arma en el momento (fechas, pagos, límites)
  const placa = normalizePlate(decodeURIComponent((await params).placa));
  if (!isValidPlate(placa)) return <InvalidPlate raw={(await params).placa} />;

  const sp = await searchParams;
  const paymentId = String(sp.payment_id ?? sp.collection_id ?? "");

  let paymentNote: "rejected" | null = null;
  if (paymentId) {
    const state = await checkPayment(paymentId, placa);
    console.log(JSON.stringify({ event: "payment_check", placa, paymentId, state }));
    if (state === "approved") return <FullReport placa={placa} paymentId={paymentId} />;
    if (state === "pending") return <PendingPayment placa={placa} />;
    if (state === "rejected") paymentNote = "rejected";
  }

  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  const gate = isDemoData() ? "ok" : takePreviewSlot(ip);
  console.log(JSON.stringify({ event: "preview", placa, gate }));

  let vehicle: Vehicle | null | undefined;
  if (gate === "ok") {
    try {
      vehicle = await getVehicle(placa);
    } catch (e) {
      if (!(e instanceof DataUnavailableError)) throw e;
      vehicle = undefined;
    }
    if (vehicle === null) return <NotFound placa={placa} />;
  }

  return <Preview placa={placa} vehicle={vehicle ?? undefined} paymentNote={paymentNote} />;
}

// ---------------------------------------------------------------------------
// Vista previa gratis
// ---------------------------------------------------------------------------

function mask(value: string) {
  if (!value) return "—";
  if (value.length <= 6) return "•".repeat(value.length);
  return `${value.slice(0, 3)}${"•".repeat(value.length - 7)}${value.slice(-4)}`;
}

function Preview({
  placa,
  vehicle,
  paymentNote,
}: {
  placa: string;
  vehicle: Vehicle | undefined;
  paymentNote: "rejected" | null;
}) {
  const title = vehicle ? titleCase(`${vehicle.marca} ${vehicle.modelo}`) : "Vehículo encontrado";
  const cta = `Ver reporte completo · ${formatPrice()}`;

  return (
    <>
      <DemoBanner />
      {paymentNote === "rejected" && (
        <div className="mb-6">
          <Notice tone="bad" icon={<IconAlert className="text-bad" />} title="El pago no se completó">
            No se realizó ningún cobro. Puedes intentarlo otra vez con otro medio de pago.
          </Notice>
        </div>
      )}

      <div className="grid gap-8 lg:grid-cols-[1fr_22rem]">
        <div className="space-y-5">
          <header className="rise flex flex-col items-start gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.16em] text-signal-deep">Vista previa gratuita</p>
              <h1 className="mt-2 font-display text-4xl font-extrabold tracking-[-0.025em] sm:text-5xl">{title}</h1>
              {vehicle?.color && <p className="mt-1 text-lg text-muted">{titleCase(vehicle.color)}</p>}
            </div>
            <PlateBadge plate={placa} size="md" />
          </header>

          {vehicle === undefined && (
            <Notice tone="warn" icon={<IconClock className="text-warn" />} title="La vista previa gratuita está en pausa">
              Recibimos muchas consultas en este momento. Puedes obtener el reporte completo de{" "}
              <strong>{formatPlate(placa)}</strong> ahora mismo o volver a intentar la vista previa en una hora.
            </Notice>
          )}

          <Section
            icon={<IconCar width={18} height={18} />}
            eyebrow="Registro vehicular"
            title="Identidad del vehículo"
            aside={vehicle ? <StatusPill v={{ tone: "ok", label: "Encontrado" }} /> : undefined}
          >
            <dl>
              <Row label="Marca" value={vehicle ? vehicle.marca : <Locked w="w-24" />} />
              <Row label="Modelo" value={vehicle ? vehicle.modelo : <Locked w="w-28" />} />
              <Row label="Color" value={vehicle ? vehicle.color : <Locked w="w-20" />} />
              <Row label="N° de serie" mono value={<LockedValue text={vehicle ? mask(vehicle.serie) : "•••••••••••••"} />} />
              <Row label="VIN" mono value={<LockedValue text={vehicle ? mask(vehicle.vin) : "•••••••••••••"} />} />
              <Row label="N° de motor" mono value={<LockedValue text={vehicle ? mask(vehicle.motor) : "••••••••"} />} />
            </dl>
          </Section>

          <LockedSection icon={<IconShield width={18} height={18} />} eyebrow="Seguro obligatorio" title="SOAT" rows={["Estado", "Aseguradora", "N° de póliza", "Vigencia"]} />
          <LockedSection icon={<IconWrench width={18} height={18} />} eyebrow="Inspección técnica" title="Revisión técnica" rows={["Último certificado", "Resultado", "Vigente hasta", "Historial"]} />
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <PurchaseCard placa={placa} cta={cta} />
        </aside>
      </div>

      {/* Barra fija en móvil para que el botón de pago siempre esté a mano */}
      <div className="no-print fixed inset-x-0 bottom-0 z-20 border-t border-line bg-paper/95 p-3 backdrop-blur-md lg:hidden">
        <div className="mx-auto flex max-w-xl items-center gap-3">
          <div className="shrink-0">
            <p className="text-xs text-muted">Reporte completo</p>
            <p className="font-display text-xl font-extrabold leading-none">{formatPrice()}</p>
          </div>
          <CheckoutButton placa={placa} label="Desbloquear" className="flex-1" />
        </div>
      </div>
    </>
  );
}

function PurchaseCard({ placa, cta }: { placa: string; cta: string }) {
  return (
    <div className="rise rise-2 rounded-2xl border-2 border-ink bg-card p-6 shadow-[var(--shadow-card)]">
      <p className="font-display text-lg font-bold">Desbloquea el reporte completo</p>
      <p className="mt-1 text-sm text-muted">
        de la placa <strong className="text-ink">{formatPlate(placa)}</strong>
      </p>
      <p className="mt-5 flex items-baseline gap-2">
        <span className="font-display text-5xl font-extrabold tracking-tight">{formatPrice()}</span>
        <span className="text-sm text-muted">pago único</span>
      </p>
      <ul className="mt-5 space-y-2.5 text-sm">
        {["Serie, VIN y motor completos", "SOAT: estado, aseguradora y vencimiento", "Revisión técnica e historial", "PDF y enlace para volver a verlo"].map((t) => (
          <li key={t} className="flex gap-2">
            <IconCheck width={17} height={17} className="mt-0.5 shrink-0 text-ok" />
            {t}
          </li>
        ))}
      </ul>
      <CheckoutButton placa={placa} label={cta} className="mt-6" />
      <div className="mt-4 flex items-center justify-center gap-2 text-xs text-muted">
        <IconShield width={15} height={15} />
        Pago procesado por Mercado Pago
      </div>
      <p className="mt-4 border-t border-dashed border-line pt-4 text-xs leading-relaxed text-faint">
        Si no podemos generar tu reporte, te devolvemos el dinero.
      </p>
    </div>
  );
}

function Locked({ w }: { w: string }) {
  return <span className={`inline-block h-3.5 rounded bg-paper-2 align-middle ${w}`} />;
}

function LockedValue({ text }: { text: string }) {
  return (
    <span className="inline-flex items-center gap-2 text-muted">
      {text}
      <IconLock width={14} height={14} className="text-faint" />
    </span>
  );
}

function LockedSection({ icon, eyebrow, title, rows }: { icon: React.ReactNode; eyebrow: string; title: string; rows: string[] }) {
  return (
    <div className="relative">
      <Section icon={icon} eyebrow={eyebrow} title={title} aside={<IconLock width={18} height={18} className="text-faint" />}>
        <dl className="locked-blur" aria-hidden>
          {rows.map((r, i) => (
            <Row key={r} label={r} value={<span className="inline-block h-3.5 rounded bg-ink/15" style={{ width: `${55 + ((i * 23) % 40)}%` }} />} />
          ))}
        </dl>
      </Section>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 top-[4.5rem] grid place-items-center">
        <span className="inline-flex items-center gap-2 rounded-full border border-line bg-card px-4 py-2 text-sm font-medium shadow-[var(--shadow-card)]">
          <IconLock width={15} height={15} />
          Incluido en el reporte completo
        </span>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Reporte completo (pagado)
// ---------------------------------------------------------------------------

async function FullReport({ placa, paymentId }: { placa: string; paymentId: string }) {
  const [v, s, r] = await Promise.allSettled([getVehicle(placa), getSoat(placa), getInspections(placa)]);
  const vehicle = v.status === "fulfilled" ? v.value : undefined;

  if (!vehicle) return <PaidError placa={placa} paymentId={paymentId} />;

  const soat = s.status === "fulfilled" ? s.value : undefined;
  const inspections =
    r.status === "fulfilled"
      ? [...r.value].sort((a, b) => (parseDate(b.hasta)?.getTime() ?? 0) - (parseDate(a.hasta)?.getTime() ?? 0))
      : undefined;
  const latest = inspections?.[0];

  const soatV = soat ? validity(soat.fin, soat.estado) : null;
  const rtV = latest ? validity(latest.hasta, latest.estado) : null;
  const generated = new Date().toLocaleString("es-PE", { dateStyle: "long", timeStyle: "short", timeZone: "America/Lima" });

  const alerts: string[] = [];
  if (soat === null) alerts.push("No encontramos un SOAT registrado para esta placa.");
  if (soatV?.tone === "bad") alerts.push("El SOAT está vencido: circular así es una infracción.");
  if (inspections && inspections.length === 0) alerts.push("No hay revisiones técnicas registradas (puede ser normal en autos de menos de 3 años).");
  if (rtV?.tone === "bad") alerts.push("La revisión técnica está vencida.");
  if (latest && /desaprob/i.test(latest.resultado)) alerts.push("La última revisión técnica figura como desaprobada.");

  return (
    <>
      <DemoBanner />
      <header className="rise flex flex-col items-start gap-6 border-b border-line pb-8 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="inline-flex items-center gap-1.5 rounded-full bg-ok-soft px-3 py-1 text-xs font-semibold text-ok">
            <IconCheck width={14} height={14} /> Reporte completo
          </p>
          <h1 className="mt-3 font-display text-4xl font-extrabold tracking-[-0.025em] sm:text-5xl">
            {titleCase(`${vehicle.marca} ${vehicle.modelo}`)}
          </h1>
          <p className="mt-1 text-muted">
            {titleCase(vehicle.color)} · Consultado el {generated}
          </p>
        </div>
        <div className="flex flex-col items-start gap-3 sm:items-end">
          <PlateBadge plate={placa} size="lg" />
          <PrintButton />
        </div>
      </header>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_20rem]">
        <div className="space-y-5">
          {alerts.length > 0 ? (
            <Notice tone="warn" icon={<IconAlert className="text-warn" />} title="Puntos a revisar">
              <ul className="list-disc space-y-1 pl-4">
                {alerts.map((a) => <li key={a}>{a}</li>)}
              </ul>
            </Notice>
          ) : (
            <Notice tone="ok" icon={<IconCheck className="text-ok" />} title="Sin alertas en los registros consultados">
              SOAT y revisión técnica en regla. Aun así, compara los datos con el vehículo y sus documentos.
            </Notice>
          )}

          <Section icon={<IconCar width={18} height={18} />} eyebrow="Registro vehicular" title="Identidad del vehículo">
            <dl>
              <Row label="Placa" value={formatPlate(vehicle.placa || placa)} mono />
              <Row label="Marca" value={vehicle.marca} />
              <Row label="Modelo" value={vehicle.modelo} />
              <Row label="Color" value={vehicle.color} />
              <Row label="N° de serie" value={vehicle.serie} mono hint="Tarjeta de propiedad" />
              <Row label="VIN" value={vehicle.vin} mono hint="Parabrisas y chasis" />
              <Row label="N° de motor" value={vehicle.motor} mono hint="Bloque del motor" />
            </dl>
          </Section>

          <Section
            icon={<IconShield width={18} height={18} />}
            eyebrow="Seguro obligatorio"
            title="SOAT"
            aside={soatV ? <StatusPill v={soatV} /> : undefined}
          >
            {soat === undefined ? (
              <SourceDown />
            ) : soat === null ? (
              <Empty text="No se encontró un SOAT registrado para esta placa." />
            ) : (
              <dl>
                <Row label="Estado" value={soatV?.detail ? `${soatV.label} · ${soatV.detail}` : soat.estado} />
                <Row label="Aseguradora" value={soat.compania} />
                <Row label="N° de póliza" value={soat.poliza} mono />
                <Row label="Vigencia" value={`${formatDate(soat.inicio)} → ${formatDate(soat.fin)}`} />
              </dl>
            )}
          </Section>

          <Section
            icon={<IconWrench width={18} height={18} />}
            eyebrow="Inspección técnica"
            title="Revisión técnica"
            aside={rtV ? <StatusPill v={rtV} /> : undefined}
          >
            {inspections === undefined ? (
              <SourceDown />
            ) : !latest ? (
              <Empty text="No hay revisiones técnicas registradas. Los vehículos particulares la pasan a partir de su cuarto año." />
            ) : (
              <>
                <dl>
                  <Row label="Último certificado" value={latest.certificado} mono />
                  <Row label="Resultado" value={latest.resultado} />
                  <Row label="Vigencia" value={`${formatDate(latest.desde)} → ${formatDate(latest.hasta)}`} />
                  <Row label="Centro de inspección" value={latest.empresa} />
                  {latest.observaciones && <Row label="Observaciones" value={latest.observaciones} />}
                </dl>
                {inspections.length > 1 && (
                  <div className="mb-3 mt-2 rounded-xl bg-paper/70 p-4">
                    <p className="text-xs font-semibold uppercase tracking-[0.12em] text-faint">Historial</p>
                    <ol className="mt-3 space-y-2.5">
                      {inspections.slice(1).map((i) => (
                        <li key={i.certificado + i.hasta} className="flex flex-wrap items-center justify-between gap-2 text-sm">
                          <span className="font-mono text-xs">{i.certificado}</span>
                          <span className="text-muted">
                            {formatDate(i.desde)} → {formatDate(i.hasta)} · {i.resultado}
                          </span>
                        </li>
                      ))}
                    </ol>
                  </div>
                )}
              </>
            )}
          </Section>

          <p className="px-1 text-xs leading-relaxed text-faint">
            Información obtenida de registros públicos el {generated}. {site.name} no está afiliado a SUNARP, al MTC ni a
            la SBS. Los datos pueden tener retrasos respecto a la fuente original. Verifica los documentos originales antes de
            comprar. Operación N° {paymentId}.
          </p>
        </div>

        <aside className="no-print space-y-4 lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-2xl border border-line bg-card p-5 shadow-[var(--shadow-card)]">
            <p className="font-display font-bold">En persona, comprueba que:</p>
            <ul className="mt-3 space-y-2.5 text-sm text-ink-2">
              {["El VIN del parabrisas sea igual al del reporte", "El N° de motor coincida con el del bloque", "El color sea el registrado", "El vendedor tenga la tarjeta de propiedad original"].map((t) => (
                <li key={t} className="flex gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-signal-deep" />
                  {t}
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-2xl border border-dashed border-line-2 p-5 text-sm">
            <p className="font-medium">Guarda este reporte</p>
            <p className="mt-1 text-muted">Este enlace queda activo. Agrégalo a favoritos o descárgalo en PDF.</p>
          </div>
          <Link href="/#consultar" className="block rounded-2xl bg-ink p-5 text-paper transition hover:bg-ink-2">
            <p className="font-display font-bold">¿Otra placa?</p>
            <p className="mt-1 text-sm text-paper/70">Consulta otro vehículo →</p>
          </Link>
        </aside>
      </div>
    </>
  );
}

function SourceDown() {
  return <Empty text="La fuente no respondió en este momento. Recarga la página en unos minutos: tu pago sigue activo en este enlace." />;
}

function Empty({ text }: { text: string }) {
  return <p className="py-4 text-sm text-muted">{text}</p>;
}

// ---------------------------------------------------------------------------
// Estados especiales
// ---------------------------------------------------------------------------

function PaidError({ placa, paymentId }: { placa: string; paymentId: string }) {
  const wa = whatsappLink(`Hola, pagué el reporte de la placa ${formatPlate(placa)} (operación ${paymentId}) y no se pudo generar.`);
  return (
    <StateCard
      icon={<IconAlert className="text-warn" />}
      title="Tu pago está confirmado, pero la fuente no respondió"
      text="A veces los registros públicos se demoran. Recarga esta página en unos minutos: tu pago sigue activo en este enlace. Si no se soluciona, escríbenos y te devolvemos el dinero."
      plate={placa}
    >
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link href={`/reporte/${placa}?payment_id=${paymentId}`} className="rounded-xl bg-ink px-5 py-3 font-medium text-paper">
          Reintentar
        </Link>
        {wa && (
          <a href={wa} target="_blank" rel="noopener" className="inline-flex items-center gap-2 rounded-xl border border-line-2 bg-card px-5 py-3 font-medium">
            <IconChat width={18} height={18} /> Escribir por WhatsApp
          </a>
        )}
      </div>
      <p className="mt-4 text-xs text-faint">Operación N° {paymentId}</p>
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

function NotFound({ placa }: { placa: string }) {
  return (
    <StateCard
      icon={<IconAlert className="text-warn" />}
      title="No encontramos esta placa"
      text="Revisa que esté bien escrita (la O y el 0 suelen confundirse). Si el vehículo es muy nuevo, quizá aún no aparece en los registros."
      plate={placa}
    >
      <div className="mt-8 flex justify-center text-left">
        <PlateSearch />
      </div>
    </StateCard>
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

function StateCard({
  icon,
  title,
  text,
  plate,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  text: string;
  plate?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="rise mx-auto max-w-2xl rounded-3xl border border-line bg-card px-6 py-12 text-center shadow-[var(--shadow-card)] sm:px-12">
      {plate && (
        <div className="mb-6">
          <PlateBadge plate={plate} />
        </div>
      )}
      <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-paper-2">{icon}</span>
      <h1 className="mt-5 font-display text-2xl font-extrabold tracking-tight sm:text-3xl">{title}</h1>
      <p className="mx-auto mt-3 max-w-md leading-relaxed text-muted">{text}</p>
      {children}
    </div>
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

function ReportSkeleton() {
  return (
    <div className="animate-pulse" aria-label="Cargando reporte">
      <div className="h-4 w-40 rounded bg-paper-2" />
      <div className="mt-4 h-12 w-72 max-w-full rounded-lg bg-paper-2" />
      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_22rem]">
        <div className="space-y-5">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-56 rounded-2xl border border-line bg-card" />
          ))}
        </div>
        <div className="h-96 rounded-2xl border border-line bg-card" />
      </div>
      <p className="mt-6 text-center text-sm text-muted">Consultando registros públicos…</p>
    </div>
  );
}

function titleCase(s: string) {
  return s.toLowerCase().replace(/(^|\s)\p{L}/gu, (m) => m.toUpperCase());
}
