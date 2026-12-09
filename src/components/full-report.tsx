import Link from "next/link";
import { IconAlert, IconCar, IconCheck, IconDoc, IconLock, IconShield, IconWrench } from "@/components/icons";
import { PdfButton } from "@/components/pdf-button";
import { PlateBadge } from "@/components/plate-badge";
import { Notice, Row, Section, StatusPill } from "@/components/report-ui";
import { site } from "@/lib/config";
import { formatPlate } from "@/lib/plate";
import { allTickets, satTaxDebts, titleCase, type FullReportData } from "@/lib/report";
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
  const { vehicle, sunarp, soat, sbs, inspections, latest, soatV, rtV, alerts, generated, capture, satLima, sutran, callao } = report;
  const tickets = allTickets(report);
  const taxes = satTaxDebts(report);
  const hasBad = alerts.some((a) => a.tone === "bad");
  const ticketsTotal = tickets.reduce((a, t) => a + (t.amount ?? 0), 0);
  const theftKnown = sunarp !== undefined || capture !== undefined;
  const theftBad = Boolean(sunarp?.theftAlert) || Boolean(capture?.hasOrder);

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
            <Notice
              tone={hasBad ? "bad" : "warn"}
              icon={<IconAlert className={hasBad ? "text-bad" : "text-warn"} />}
              title={hasBad ? "Hay puntos importantes a revisar" : "Puntos a revisar"}
            >
              <ul className="space-y-1.5">
                {alerts.map((a) => (
                  <li key={a.text} className="flex gap-2">
                    <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${a.tone === "bad" ? "bg-bad" : a.tone === "warn" ? "bg-warn" : "bg-faint"}`} />
                    {a.text}
                  </li>
                ))}
              </ul>
            </Notice>
          ) : (
            <Notice tone="ok" icon={<IconCheck className="text-ok" />} title="Sin alertas en los registros consultados">
              Sin papeletas, deudas, alertas de robo ni orden de captura; SOAT y revisión técnica en regla. Aun así, compara
              los datos con el vehículo y sus documentos.
            </Notice>
          )}
          <p className="-mt-2 px-1 text-xs text-faint">
            Fuentes consultadas: {report.sourcesOk} de {report.sourcesTotal} respondieron.
          </p>

          <Section icon={<IconCar width={18} height={18} />} eyebrow="Registro vehicular" title="Identidad del vehículo">
            <dl>
              <Row label="Placa" value={formatPlate(vehicle.placa || placa)} mono />
              <Row label="Marca" value={vehicle.marca} />
              <Row label="Modelo" value={vehicle.modelo} />
              <Row label="Color" value={vehicle.color} />
              {sunarp?.modelYear && <Row label="Año del modelo" value={sunarp.modelYear} />}
              {sunarp?.status && <Row label="Estado registral" value={titleCase(sunarp.status)} />}
              {sunarp?.registryOffice && <Row label="Oficina registral" value={titleCase(sunarp.registryOffice)} />}
              {sunarp?.previousPlate && <Row label="Placa anterior" value={sunarp.previousPlate} mono />}
              {sunarp && sunarp.ownersCount > 0 && (
                <Row label="Titulares actuales" value={`${sunarp.ownersCount} (no mostramos nombres)`} />
              )}
              <Row label="N° de serie" value={vehicle.serie} mono hint="Tarjeta de propiedad" />
              <Row label="VIN" value={vehicle.vin} mono hint="Parabrisas y chasis" />
              <Row label="N° de motor" value={vehicle.motor} mono hint="Bloque del motor" />
            </dl>
          </Section>


          <Section
            icon={<IconLock width={18} height={18} />}
            eyebrow="SUNARP · SAT Lima"
            title="Robo y orden de captura"
            aside={theftKnown ? <StatusPill v={theftBad ? { tone: "bad", label: "Con alerta" } : { tone: "ok", label: "Sin alertas" }} /> : undefined}
          >
            <dl>
              <Row
                label="Alerta de robo"
                hint="SUNARP"
                value={sunarp === undefined ? "La fuente no respondió" : sunarp?.theftAlert ? sunarp.theftAlert : "Sin alerta de robo registrada"}
              />
              <Row
                label="Orden de captura"
                hint="Provincia de Lima"
                value={capture === undefined ? "La fuente no respondió" : capture.hasOrder ? capture.message || "Tiene orden de captura" : "Sin orden de captura"}
              />
              {sunarp?.annotations && <Row label="Anotaciones registrales" value={sunarp.annotations} />}
            </dl>
          </Section>

          <Section
            icon={<IconDoc width={18} height={18} />}
            eyebrow="SAT Lima · SUTRAN · Callao"
            title="Papeletas e infracciones"
            aside={<StatusPill v={tickets.length > 0 ? { tone: "bad", label: `${tickets.length} registrada${tickets.length === 1 ? "" : "s"}` } : { tone: "ok", label: "Sin papeletas" }} />}
          >
            {tickets.length === 0 ? (
              <Empty text="No encontramos papeletas ni infracciones pendientes en las fuentes consultadas." />
            ) : (
              <ul className="divide-y divide-dashed divide-line">
                {tickets.map((t, i) => (
                  <li key={`${t.source}-${t.number}-${i}`} className="flex flex-wrap items-start justify-between gap-2 py-3 text-sm">
                    <div>
                      <p className="font-medium">
                        {t.code && <span className="mr-2 rounded bg-paper-2 px-1.5 py-0.5 font-mono text-xs">{t.code}</span>}
                        {t.detail || "Infracción"}
                      </p>
                      <p className="mt-0.5 text-xs text-muted">
                        {t.source} · {t.number ? `N° ${t.number} · ` : ""}
                        {t.date ? formatDate(t.date) : "Fecha no indicada"}
                      </p>
                    </div>
                    {t.amount ? <span className="font-mono text-sm font-semibold">S/ {t.amount.toFixed(2)}</span> : null}
                  </li>
                ))}
              </ul>
            )}
            {ticketsTotal > 0 && (
              <p className="border-t border-line py-3 text-right text-sm">
                Total con monto conocido: <span className="font-mono font-semibold">S/ {ticketsTotal.toFixed(2)}</span>
              </p>
            )}
            <SourceStatus
              items={[
                ["SAT Lima", satLima !== undefined],
                ["SUTRAN", sutran !== undefined],
                ["Callao", callao !== undefined],
              ]}
            />
          </Section>

          <Section
            icon={<IconDoc width={18} height={18} />}
            eyebrow="SAT Lima"
            title="Impuesto vehicular y otras deudas"
            aside={satLima === undefined ? undefined : <StatusPill v={taxes.length > 0 ? { tone: "bad", label: "Con deuda" } : { tone: "ok", label: "Sin deuda" }} />}
          >
            {satLima === undefined ? (
              <SourceDown />
            ) : taxes.length === 0 ? (
              <Empty text="Sin deudas de impuesto vehicular ni otras deudas pendientes en el SAT de Lima." />
            ) : (
              <dl>
                {taxes.map((d, i) => (
                  <Row key={`${d.reference}-${i}`} label={`${d.group || "Deuda"}${d.year ? ` ${d.year}` : ""}`} value={`S/ ${d.amount.toFixed(2)}`} hint={d.dueDate ? `Vence ${formatDate(d.dueDate)}` : undefined} />
                ))}
              </dl>
            )}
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
            icon={<IconShield width={18} height={18} />}
            eyebrow="SBS"
            title="Siniestros y seguros"
            aside={sbs ? <StatusPill v={sbs.accidentCount > 0 ? { tone: "warn", label: `${sbs.accidentCount} siniestro${sbs.accidentCount === 1 ? "" : "s"}` } : { tone: "ok", label: "Sin siniestros" }} /> : undefined}
          >
            {sbs === undefined ? (
              <SourceDown />
            ) : sbs === null ? (
              <Empty text="La SBS no tiene registros de seguros para esta placa." />
            ) : (
              <>
                <dl>
                  <Row label="Siniestros cubiertos por SOAT" hint="Últimos 5 años" value={String(sbs.accidentCount)} />
                  <Row
                    label="Seguro vehicular"
                    value={sbs.vehicleInsurance.length === 0 ? "Sin pólizas registradas" : sbs.vehicleInsurance.map((p) => `${titleCase(p.company)} (${p.status.toLowerCase()})`).join(", ")}
                  />
                </dl>
                {sbs.soat.length > 0 && (
                  <div className="mb-3 mt-2 rounded-xl bg-paper/70 p-4">
                    <p className="text-xs font-semibold uppercase tracking-[0.12em] text-faint">Historial de SOAT</p>
                    <ol className="mt-3 space-y-2.5">
                      {sbs.soat.map((p, i) => (
                        <li key={`${p.number}-${i}`} className="flex flex-wrap items-center justify-between gap-2 text-sm">
                          <span>{titleCase(p.company)}</span>
                          <span className="text-muted">
                            {formatDate(p.start)} → {formatDate(p.end)} · {p.status.toLowerCase()}
                          </span>
                        </li>
                      ))}
                    </ol>
                  </div>
                )}
              </>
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
            Información obtenida de registros públicos el {generated} · {site.name} no está afiliado a SUNARP, al MTC, a la SBS,
            al SAT ni a SUTRAN. Los datos pueden tener retrasos respecto a la fuente original. Verifica los documentos originales antes de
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

function SourceStatus({ items }: { items: [string, boolean][] }) {
  return (
    <p className="border-t border-line py-3 text-xs text-faint">
      {items.map(([name, ok], i) => (
        <span key={name}>
          {i > 0 && " · "}
          {name}: {ok ? "consultado" : "no respondió"}
        </span>
      ))}
    </p>
  );
}

function Empty({ text }: { text: string }) {
  return <p className="py-4 text-sm text-muted">{text}</p>;
}

