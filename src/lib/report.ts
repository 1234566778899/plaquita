import {
  demo,
  getCallao,
  getCaptureOrders,
  getSatLima,
  getSbs,
  getSunarpVehicle,
  getSutran,
  type CaptureOrders,
  type SatLima,
  type SbsInsurance,
  type SunarpVehicle,
  type Tickets,
} from "./croma";
import {
  demoInspections,
  demoSoat,
  demoVehicle,
  getInspections,
  getSoat,
  getVehicle,
  parseDate,
  validity,
  type Inspection,
  type Soat,
  type Validity,
  type Vehicle,
} from "./vehicle-data";

/**
 * Reporte completo de una placa. Lo usan la página, el PDF y el ejemplo.
 * En cada sección: `undefined` = la fuente no respondió; `null` = no hay registro.
 */
export type Alert = { tone: "bad" | "warn" | "info"; text: string };

export type FullReportData = {
  vehicle: Vehicle;
  sunarp: SunarpVehicle | null | undefined;
  soat: Soat | null | undefined;
  sbs: SbsInsurance | null | undefined;
  inspections: Inspection[] | undefined;
  latest: Inspection | undefined;
  satLima: SatLima | null | undefined;
  capture: CaptureOrders | undefined;
  sutran: Tickets | undefined;
  callao: Tickets | undefined;
  soatV: Validity | null;
  rtV: Validity | null;
  alerts: Alert[];
  sourcesOk: number;
  sourcesTotal: number;
  generated: string;
};

export type BuildResult = FullReportData | "not_found" | "unavailable";

const TICKET_RE = /papeleta|multa|infrac/i;

function ok<T>(value: T): PromiseSettledResult<T> {
  return { status: "fulfilled", value };
}
function val<T>(r: PromiseSettledResult<T>): T | undefined {
  return r.status === "fulfilled" ? r.value : undefined;
}

/** `example: true` arma el reporte de muestra con datos ficticios (no gasta créditos). */
export async function buildReport(placa: string, { example = false } = {}): Promise<BuildResult> {
  const results = example
    ? ([
        ok(demoVehicle(placa)),
        ok(demoSoat(placa)),
        ok(demoInspections(placa)),
        ok(demo.sunarp(placa)),
        ok(demo.satLima(placa)),
        ok(demo.capture(placa)),
        ok(demo.sutran(placa)),
        ok(demo.callao(placa)),
        ok(demo.sbs(placa)),
      ] as const)
    : await Promise.allSettled([
        getVehicle(placa),
        getSoat(placa),
        getInspections(placa),
        getSunarpVehicle(placa),
        getSatLima(placa),
        getCaptureOrders(placa),
        getSutran(placa),
        getCallao(placa),
        getSbs(placa),
      ] as const);

  const [rVehicle, rSoat, rRt, rSunarp, rSat, rCapture, rSutran, rCallao, rSbs] = results;
  const names = ["placa", "soat", "revision", "sunarp", "sat_lima", "capturas", "sutran", "callao", "sbs"];
  results.forEach((r, i) => {
    if (r.status === "rejected") console.error(JSON.stringify({ event: "source_failed", placa, source: names[i], error: String(r.reason) }));
  });

  const vehicle = val(rVehicle);
  const sunarp = val(rSunarp);
  // Sin datos básicos ni registro SUNARP: la placa no existe o las fuentes fallaron.
  if (!vehicle && !sunarp) {
    const anyNotFound = vehicle === null || sunarp === null;
    return anyNotFound ? "not_found" : "unavailable";
  }

  const soat = val(rSoat);
  const sbs = val(rSbs);
  const inspections = val(rRt)
    ?.slice()
    .sort((a, b) => (parseDate(b.hasta)?.getTime() ?? 0) - (parseDate(a.hasta)?.getTime() ?? 0));
  const latest = inspections?.[0];
  const satLima = val(rSat);
  const capture = val(rCapture);
  const sutran = val(rSutran);
  const callao = val(rCallao);

  // SOAT: JSON.pe; si no hay dato, usamos la póliza vigente que reporta la SBS.
  const sbsActive = sbs?.soat.find((p) => /vigente/i.test(p.status));
  const soatFinal: Soat | null | undefined = soat
    ? soat
    : sbsActive
      ? { compania: sbsActive.company, poliza: sbsActive.number, inicio: sbsActive.start, fin: sbsActive.end, estado: sbsActive.status }
      : soat;

  const soatV = soatFinal ? validity(soatFinal.fin, soatFinal.estado) : null;
  const rtV = latest ? validity(latest.hasta, latest.estado) : null;

  const partial: Omit<FullReportData, "alerts" | "sourcesOk" | "sourcesTotal" | "generated"> = {
    vehicle: vehicle ?? { placa, marca: "", modelo: "", color: "", serie: "", motor: "", vin: "" },
    sunarp,
    soat: soatFinal,
    sbs,
    inspections,
    latest,
    satLima,
    capture,
    sutran,
    callao,
    soatV,
    rtV,
  };

  const alerts: Alert[] = [];
  const plural = (n: number, s: string, p: string) => (n === 1 ? s : p);
  if (sunarp?.theftAlert) alerts.push({ tone: "bad", text: `SUNARP registra una alerta de robo: ${sunarp.theftAlert}` });
  if (capture?.hasOrder) alerts.push({ tone: "bad", text: "Tiene orden de captura vigente en el SAT de Lima." });
  const tickets = allTickets(partial);
  if (tickets.length > 0)
    alerts.push({ tone: "bad", text: `Tiene ${tickets.length} ${plural(tickets.length, "papeleta o infracción registrada", "papeletas o infracciones registradas")}.` });
  if (satTaxDebts(partial).length > 0)
    alerts.push({ tone: "bad", text: "Tiene deudas pendientes con el SAT de Lima (impuesto vehicular u otras)." });
  if (soatFinal === null) alerts.push({ tone: "bad", text: "No encontramos un SOAT registrado para esta placa." });
  if (soatV?.tone === "bad") alerts.push({ tone: "bad", text: "El SOAT está vencido: circular así es una infracción." });
  if (rtV?.tone === "bad") alerts.push({ tone: "bad", text: "La revisión técnica está vencida." });
  if (latest && /desaprob/i.test(latest.resultado)) alerts.push({ tone: "bad", text: "La última revisión técnica figura como desaprobada." });
  if (sunarp?.annotations) alerts.push({ tone: "warn", text: `SUNARP tiene anotaciones registrales: ${sunarp.annotations}` });
  if (sunarp?.status && !/circulaci/i.test(sunarp.status)) alerts.push({ tone: "warn", text: `Estado registral: ${sunarp.status}.` });
  const acc = sbs?.accidentCount ?? 0;
  if (acc > 0)
    alerts.push({ tone: "warn", text: `Registra ${acc} ${plural(acc, "siniestro cubierto", "siniestros cubiertos")} por el SOAT en los últimos 5 años.` });
  if (soatV?.tone === "warn") alerts.push({ tone: "warn", text: `El SOAT está por vencer (${soatV.detail?.toLowerCase()}).` });
  if (rtV?.tone === "warn") alerts.push({ tone: "warn", text: `La revisión técnica está por vencer (${rtV.detail?.toLowerCase()}).` });
  if (inspections && inspections.length === 0)
    alerts.push({ tone: "info", text: "No hay revisiones técnicas registradas (es normal en autos de menos de 4 años)." });
  if (sunarp?.previousPlate) alerts.push({ tone: "info", text: `Antes tuvo la placa ${sunarp.previousPlate}.` });

  return {
    ...partial,
    alerts,
    sourcesOk: results.filter((r) => r.status === "fulfilled").length,
    sourcesTotal: results.length,
    generated: new Date().toLocaleString("es-PE", { dateStyle: "long", timeStyle: "short", timeZone: "America/Lima" }),
  };
}

type TicketSource = Pick<FullReportData, "satLima" | "sutran" | "callao">;

/** Papeletas de todas las fuentes en una sola lista. */
export function allTickets(r: TicketSource) {
  const sat = (r.satLima?.debts ?? [])
    .filter((d) => TICKET_RE.test(`${d.group} ${d.concept}`))
    .map((d) => ({
      source: "SAT Lima",
      number: d.reference,
      date: d.infractionDate || d.dueDate,
      code: d.violationCode,
      detail: d.violation || d.group,
      amount: d.amount as number | null,
    }));
  return [...sat, ...(r.sutran?.tickets ?? []), ...(r.callao?.tickets ?? [])];
}

/** Deudas del SAT Lima que no son papeletas (impuesto vehicular, etc.). */
export function satTaxDebts(r: Pick<FullReportData, "satLima">) {
  return (r.satLima?.debts ?? []).filter((d) => !TICKET_RE.test(`${d.group} ${d.concept}`));
}

/** Seguro vehicular (no SOAT): la póliza vigente o, si no hay, cuántas tuvo. */
export function vehicleInsuranceText(policies: { company: string; status: string; end: string }[]) {
  if (policies.length === 0) return "Sin pólizas registradas";
  const active = policies.filter((p) => /vigente/i.test(p.status));
  if (active.length > 0) return active.map((p) => `${titleCase(p.company)} · vigente`).join(", ");
  return `Sin póliza vigente (registra ${policies.length} anterior${policies.length === 1 ? "" : "es"})`;
}

export function titleCase(s: string) {
  return s.toLowerCase().replace(/(^|\s)\p{L}/gu, (m) => m.toUpperCase());
}
