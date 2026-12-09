import {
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
 * Arma el reporte completo de una placa. Lo usan la página y el PDF, así ambos
 * muestran exactamente lo mismo. `undefined` = la fuente no respondió; `null` = no hay registro.
 */
export type FullReportData = {
  vehicle: Vehicle;
  soat: Soat | null | undefined;
  inspections: Inspection[] | undefined;
  latest: Inspection | undefined;
  soatV: Validity | null;
  rtV: Validity | null;
  alerts: string[];
  generated: string;
};

export async function buildReport(placa: string): Promise<FullReportData | null> {
  const [v, s, r] = await Promise.allSettled([getVehicle(placa), getSoat(placa), getInspections(placa)]);
  const vehicle = v.status === "fulfilled" ? v.value : undefined;
  if (!vehicle) return null;

  const soat = s.status === "fulfilled" ? s.value : undefined;
  const inspections =
    r.status === "fulfilled"
      ? [...r.value].sort((a, b) => (parseDate(b.hasta)?.getTime() ?? 0) - (parseDate(a.hasta)?.getTime() ?? 0))
      : undefined;
  const latest = inspections?.[0];

  const soatV = soat ? validity(soat.fin, soat.estado) : null;
  const rtV = latest ? validity(latest.hasta, latest.estado) : null;
  const generated = new Date().toLocaleString("es-PE", {
    dateStyle: "long",
    timeStyle: "short",
    timeZone: "America/Lima",
  });

  const alerts: string[] = [];
  if (soat === null) alerts.push("No encontramos un SOAT registrado para esta placa.");
  if (soatV?.tone === "bad") alerts.push("El SOAT está vencido: circular así es una infracción.");
  if (soatV?.tone === "warn") alerts.push(`El SOAT está por vencer (${soatV.detail?.toLowerCase()}).`);
  if (inspections && inspections.length === 0)
    alerts.push("No hay revisiones técnicas registradas (puede ser normal en autos de menos de 3 años).");
  if (rtV?.tone === "bad") alerts.push("La revisión técnica está vencida.");
  if (rtV?.tone === "warn") alerts.push(`La revisión técnica está por vencer (${rtV.detail?.toLowerCase()}).`);
  if (latest && /desaprob/i.test(latest.resultado)) alerts.push("La última revisión técnica figura como desaprobada.");

  return { vehicle, soat, inspections, latest, soatV, rtV, alerts, generated };
}

export function titleCase(s: string) {
  return s.toLowerCase().replace(/(^|\s)\p{L}/gu, (m) => m.toUpperCase());
}
