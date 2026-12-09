import Link from "next/link";
import { IconAlert, IconCar, IconCheck, IconShield, IconWrench } from "@/components/icons";
import { PdfButton } from "@/components/pdf-button";
import { PlateBadge } from "@/components/plate-badge";
import { Notice, Row, Section, StatusPill } from "@/components/report-ui";
import { site } from "@/lib/config";
import { formatPlate } from "@/lib/plate";
import { titleCase, type FullReportData } from "@/lib/report";
import { formatDate } from "@/lib/vehicle-data";

/** Reporte completo. Lo usan el reporte pagado y la página de ejemplo. */
export function FullReportView({
  placa,
  orderId,
  report,
  pdfHref,
  example = false,
}: {
  placa: string;
  orderId?: string;
  report: FullReportData;
  pdfHref: string;
  example?: boolean;
}) {
  const { vehicle, soat, inspections, latest, soatV, rtV, alerts, generated } = report;

  return (
    <>
      <header className="rise flex flex-col items-start gap-6 border-b border-line pb-8 sm:flex-row sm:items-end sm:justify-between">
        <div>
          {example ? (
            <p className="inline-flex items-center gap-1.5 rounded-full bg-signal/30 px-3 py-1 text-xs font-semibold text-signal-deep">
              Reporte de ejemplo · datos ficticios
            </p>
          ) : (
            <p className="inline-flex items-center gap-1.5 rounded-full bg-ok-soft px-3 py-1 text-xs font-semibold text-ok">
              <IconCheck width={14} height={14} /> Reporte completo
            </p>
          )}
          <h1 className="mt-3 font-display text-4xl font-extrabold tracking-[-0.025em] sm:text-5xl">
            {titleCase(`${vehicle.marca} ${vehicle.modelo}`)}
          </h1>
          <p className="mt-1 text-muted">
            {titleCase(vehicle.color)} · Consultado el {generated}
          </p>
        </div>
        <div className="flex flex-col items-start gap-3 sm:items-end">
          <PlateBadge plate={placa} size="lg" />
          <PdfButton href={pdfHref} />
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
            Información obtenida de registros públicos el {generated} · {site.name} no está afiliado a SUNARP, al MTC ni a
            la SBS. Los datos pueden tener retrasos respecto a la fuente original. Verifica los documentos originales antes de
            comprar. {example ? "Este es un reporte de ejemplo con datos ficticios." : `Operación N° ${orderId}.`}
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
          {!example && (
            <div className="rounded-2xl border border-dashed border-line-2 p-5 text-sm">
              <p className="font-medium">Guarda este reporte</p>
              <p className="mt-1 text-muted">Este enlace queda activo. Agrégalo a favoritos o descarga el PDF.</p>
            </div>
          )}
          <Link href="/#consultar" className="block rounded-2xl bg-ink p-5 text-paper transition hover:bg-ink-2">
            <p className="font-display font-bold">{example ? "Consulta tu placa" : "¿Otra placa?"}</p>
            <p className="mt-1 text-sm text-paper/70">{example ? "Obtén este reporte con datos reales →" : "Consulta otro vehículo →"}</p>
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

