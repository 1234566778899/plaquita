import { cacheLife } from "next/cache";

// Proveedor de datos: JSON.pe (https://docs.json.pe). Plan gratis: 100 créditos / 30 días.
// placa = 5 créditos · soat = 5 · revisión técnica = 5 (aprox.).
// Sin JSONPE_TOKEN se usan datos de ejemplo para poder desarrollar sin gastar créditos.

const API = "https://api.json.pe/api";

export type Vehicle = {
  placa: string;
  marca: string;
  modelo: string;
  color: string;
  serie: string;
  motor: string;
  vin: string;
};

export type Soat = {
  compania: string;
  poliza: string;
  inicio: string;
  fin: string;
  estado: string;
};

export type Inspection = {
  certificado: string;
  desde: string;
  hasta: string;
  resultado: string;
  estado: string;
  empresa: string;
  direccion: string;
  ambito: string;
  servicio: string;
  observaciones: string;
};

export class DataUnavailableError extends Error {
  constructor(public reason: "quota" | "config" | "provider") {
    super(`Proveedor de datos no disponible: ${reason}`);
  }
}

export const isDemoData = () => !process.env.JSONPE_TOKEN;

type ApiResult = { found: true; data: unknown } | { found: false };

async function callApi(path: string, placa: string): Promise<ApiResult> {
  const res = await fetch(`${API}/${path}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.JSONPE_TOKEN}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ placa }),
    signal: AbortSignal.timeout(15000),
  }).catch(() => {
    throw new DataUnavailableError("provider");
  });

  const body = (await res.json().catch(() => null)) as
    | { success?: boolean; message?: string; data?: unknown }
    | null;
  const message = (body?.message ?? "").toLowerCase();

  console.log(JSON.stringify({ event: "api_call", path, placa, status: res.status, message }));

  if (res.status === 401 || res.status === 403) throw new DataUnavailableError("config");
  if (res.status === 402 || res.status === 429 || message.includes("crédito") || message.includes("credito"))
    throw new DataUnavailableError("quota");
  if (res.status >= 500 || !body) throw new DataUnavailableError("provider");
  if (!res.ok || !body.success || !body.data) return { found: false };
  if (Array.isArray(body.data) && body.data.length === 0) return { found: false };
  return { found: true, data: body.data };
}

const str = (v: unknown) => (v == null ? "" : String(v).trim());

export async function getVehicle(placa: string): Promise<Vehicle | null> {
  "use cache";
  cacheLife("weeks");
  if (isDemoData()) return demoVehicle(placa);
  const r = await callApi("placa", placa);
  if (!r.found) return null;
  const d = r.data as Record<string, unknown>;
  return {
    placa: str(d.placa) || placa,
    marca: str(d.marca),
    modelo: str(d.modelo),
    color: str(d.color),
    serie: str(d.serie),
    motor: str(d.motor),
    vin: str(d.vin),
  };
}

export async function getSoat(placa: string): Promise<Soat | null> {
  "use cache";
  cacheLife("days");
  if (isDemoData()) return demoSoat(placa);
  const r = await callApi("soat", placa);
  if (!r.found) return null;
  const d = (Array.isArray(r.data) ? r.data[0] : r.data) as Record<string, unknown>;
  return {
    compania: str(d.nombre_compania),
    poliza: str(d.numero_poliza),
    inicio: str(d.fecha_inicio),
    fin: str(d.fecha_fin),
    estado: str(d.estado),
  };
}

export async function getInspections(placa: string): Promise<Inspection[]> {
  "use cache";
  cacheLife("days");
  if (isDemoData()) return demoInspections(placa);
  const r = await callApi("revision-tecnica", placa);
  if (!r.found) return [];
  const rows = (Array.isArray(r.data) ? r.data : [r.data]) as Record<string, unknown>[];
  return rows.map((d) => ({
    certificado: str(d.numero_certificado),
    desde: str(d.vigente_desde),
    hasta: str(d.vigente_hasta),
    resultado: str(d.resultado_inspeccion),
    estado: str(d.estado),
    empresa: str(d.empresa_certificadora),
    direccion: str(d.direccion),
    ambito: str(d.ambito),
    servicio: str(d.tipo_servicio),
    observaciones: str(d.observaciones),
  }));
}

// ---------- Fechas y estados ----------

/** Acepta "2025-03-14", "14/03/2025" o "2025-03-14T00:00:00". */
export function parseDate(value: string): Date | null {
  if (!value) return null;
  const dmy = value.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})/);
  if (dmy) return new Date(Number(dmy[3]), Number(dmy[2]) - 1, Number(dmy[1]));
  const ymd = value.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (ymd) return new Date(Number(ymd[1]), Number(ymd[2]) - 1, Number(ymd[3]));
  return null;
}

export function formatDate(value: string): string {
  const d = parseDate(value);
  if (!d) return value || "—";
  return d.toLocaleDateString("es-PE", { day: "2-digit", month: "short", year: "numeric" });
}

export type Validity = { tone: "ok" | "warn" | "bad" | "neutral"; label: string; detail?: string };

export function validity(endDate: string, statusText = "", now = new Date()): Validity {
  const end = parseDate(endDate);
  if (!end) {
    const s = statusText.toLowerCase();
    if (s.includes("vigente") && !s.includes("no")) return { tone: "ok", label: "Vigente" };
    if (s) return { tone: "neutral", label: statusText };
    return { tone: "neutral", label: "Sin dato" };
  }
  const days = Math.ceil((end.getTime() - now.getTime()) / 86_400_000);
  if (days < 0) return { tone: "bad", label: "Vencido", detail: `Venció hace ${-days} días` };
  if (days <= 30) return { tone: "warn", label: "Por vencer", detail: `Vence en ${days} días` };
  return { tone: "ok", label: "Vigente", detail: `Vence en ${days} días` };
}

// ---------- Datos de ejemplo (modo demo) ----------

function hash(s: string) {
  let h = 0;
  for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h;
}

const demoFleet = [
  { marca: "TOYOTA", modelo: "YARIS", color: "GRIS PLATA" },
  { marca: "HYUNDAI", modelo: "ACCENT", color: "BLANCO PERLA" },
  { marca: "KIA", modelo: "RIO", color: "ROJO" },
  { marca: "NISSAN", modelo: "SENTRA", color: "NEGRO" },
  { marca: "CHEVROLET", modelo: "SAIL", color: "AZUL OSCURO" },
  { marca: "SUZUKI", modelo: "SWIFT", color: "PLATA METALICO" },
];

function isoOffset(days: number) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

export function demoVehicle(placa: string): Vehicle | null {
  if (placa.startsWith("ZZ")) return null; // para probar "placa no encontrada"
  const h = hash(placa);
  const v = demoFleet[h % demoFleet.length];
  const vin = `9BR${String(h).padStart(10, "7").slice(0, 10)}${placa.slice(-4)}`.slice(0, 17);
  return { placa, ...v, serie: vin, vin, motor: `2NZ${String(h).slice(0, 7)}` };
}

export function demoSoat(placa: string): Soat | null {
  const h = hash(placa);
  const end = [120, 12, -40][h % 3];
  return {
    compania: ["RIMAC SEGUROS", "PACIFICO SEGUROS", "LA POSITIVA", "INTERSEGURO"][h % 4],
    poliza: `${2000000 + (h % 999999)}`,
    inicio: isoOffset(end - 365),
    fin: isoOffset(end),
    estado: end < 0 ? "VENCIDO" : "VIGENTE",
  };
}

export function demoInspections(placa: string): Inspection[] {
  const h = hash(placa);
  const base = {
    empresa: "CENTRO DE INSPECCION TECNICA VEHICULAR LIMA NORTE S.A.C.",
    direccion: "AV. TOMAS VALLE 1200, LOS OLIVOS",
    ambito: "NACIONAL",
    servicio: "PARTICULAR",
    observaciones: "",
  };
  return [
    { ...base, certificado: `C-2026-${h % 90000}`, desde: isoOffset(-200), hasta: isoOffset(165), resultado: "APROBADO", estado: "VIGENTE" },
    { ...base, certificado: `C-2025-${(h >> 3) % 90000}`, desde: isoOffset(-565), hasta: isoOffset(-200), resultado: "APROBADO", estado: "VENCIDO" },
  ];
}
