import { cacheLife } from "next/cache";
import { EXAMPLE_PLATE } from "./example";
import { DataUnavailableError, isDemoData } from "./vehicle-data";

// Croma API (https://docs.usecroma.com): SUNARP, SAT Lima, SUTRAN, Callao y SBS por placa.
// Cada consulta "live" cuesta 10 créditos (plan gratis: 1.500 créditos/mes).
// Las consultas son trabajos asíncronos: esperamos en línea y, si tardan, consultamos el estado.
// Sin CROMA_API_KEY: datos de ejemplo solo si todo el sitio está en modo demo; si no, la sección queda como "no respondió".

const API = "https://api.croma.run";
const WAIT_SECONDS = 25;
const MAX_TOTAL_MS = 90_000;

export const isDemoCroma = () => !process.env.CROMA_API_KEY && isDemoData();

function headers(extra: Record<string, string> = {}) {
  return {
    Authorization: `Bearer ${process.env.CROMA_API_KEY}`,
    "Content-Type": "application/json",
    ...extra,
  };
}

type Envelope<T> = { data?: T; job?: { id?: string; status?: string; status_url?: string; result?: { data?: T }; error?: unknown } };

async function callCroma<T>(path: string, body: Record<string, unknown>): Promise<T | null> {
  if (!process.env.CROMA_API_KEY) throw new DataUnavailableError("config");
  const started = Date.now();
  const res = await fetch(`${API}${path}`, {
    method: "POST",
    headers: headers({ Prefer: `wait=${WAIT_SECONDS}` }),
    body: JSON.stringify(body),
    signal: AbortSignal.timeout((WAIT_SECONDS + 10) * 1000),
  }).catch(() => {
    throw new DataUnavailableError("provider");
  });

  console.log(JSON.stringify({ event: "croma_call", path, status: res.status, ms: Date.now() - started }));
  if (res.status === 401 || res.status === 403) throw new DataUnavailableError("config");
  if (res.status === 402) throw new DataUnavailableError("quota");

  const json = (await res.json().catch(() => null)) as Envelope<T> | null;
  if (res.status === 200) {
    console.log(JSON.stringify({ event: "croma_shape", path, keys: Object.keys(json ?? {}), dataKeys: Object.keys(json?.data ?? {}) }));
    return json?.data ?? null;
  }
  if (res.status !== 202) {
    console.error("croma_error", path, res.status, JSON.stringify(json).slice(0, 300));
    throw new DataUnavailableError("provider");
  }

  // 202: el trabajo sigue corriendo → consultamos su estado (no gasta créditos).
  const statusUrl = res.headers.get("location") ?? json?.job?.status_url;
  if (!statusUrl) throw new DataUnavailableError("provider");
  const url = statusUrl.startsWith("http") ? statusUrl : `${API}${statusUrl}`;

  while (Date.now() - started < MAX_TOTAL_MS) {
    await new Promise((r) => setTimeout(r, 2500));
    const poll = await fetch(url, { headers: headers({ Prefer: "wait=20" }) }).catch(() => null);
    if (!poll) continue;
    const j = (await poll.json().catch(() => null)) as (Envelope<T> & { status?: string; result?: { data?: T } }) | null;
    const status = j?.job?.status ?? j?.status;
    if (j?.data) return j.data;
    if (status === "completed") return j?.job?.result?.data ?? j?.result?.data ?? null;
    if (status === "failed" || status === "canceled" || status === "expired") {
      console.error("croma_job_failed", path, JSON.stringify(j).slice(0, 300));
      throw new DataUnavailableError("provider");
    }
  }
  throw new DataUnavailableError("provider");
}

// ---------------------------------------------------------------------------
// Tipos normalizados (lo que usa el reporte)
// ---------------------------------------------------------------------------

export type SunarpVehicle = {
  modelYear: string;
  status: string;
  annotations: string;
  theftAlert: string;
  previousPlate: string;
  registryOffice: string;
  ownersCount: number; // solo la cantidad: no mostramos nombres
};

export type Debt = {
  group: string;
  concept: string;
  reference: string;
  amount: number;
  year: string;
  dueDate: string;
  infractionDate: string;
  violationCode: string;
  violation: string;
};

export type SatLima = { clear: boolean; total: number; debts: Debt[] };

export type CaptureOrders = { hasOrder: boolean; message: string; orders: Record<string, unknown>[] };

export type Ticket = { source: string; number: string; date: string; code: string; detail: string; amount: number | null };

export type Tickets = { count: number; total: number; tickets: Ticket[] };

export type Policy = { company: string; status: string; start: string; end: string; number: string; use: string; note: string };

export type SbsInsurance = {
  accidentCount: number;
  hasActiveSoat: boolean;
  soat: Policy[];
  vehicleInsurance: Policy[];
  cat: Policy[];
};

const str = (v: unknown) => (v == null ? "" : String(v).trim());
const num = (v: unknown) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
};

// ---------------------------------------------------------------------------
// Fuentes
// ---------------------------------------------------------------------------

export async function getSunarpVehicle(placa: string): Promise<SunarpVehicle | null> {
  "use cache";
  cacheLife("weeks");
  if (isDemoCroma()) return demo.sunarp(placa);
  const d = await callCroma<Record<string, unknown>>("/pe/sunarp-vehicular/vehicle-by-plate/v1", { plate: placa });
  if (!d || d.found === false) return null;
  const offices = (d.registry_offices as Record<string, unknown>[] | undefined) ?? [];
  return {
    modelYear: str(d.model_year),
    status: str(d.vehicle_status),
    annotations: str(d.annotations),
    theftAlert: str(d.theft_alert),
    previousPlate: str(d.previous_plate),
    registryOffice: str(offices[0]?.office),
    ownersCount: Array.isArray(d.owners) ? d.owners.length : 0,
  };
}

export async function getSatLima(placa: string): Promise<SatLima | null> {
  "use cache";
  cacheLife("days");
  if (isDemoCroma()) return demo.satLima(placa);
  const d = await callCroma<Record<string, unknown>>("/pe/sat-lima/account-status/v1", {
    document_type: "placa",
    document_number: placa,
  });
  if (!d || d.found === false) return { clear: true, total: 0, debts: [] };
  const debts = ((d.debts as Record<string, unknown>[] | undefined) ?? []).map((x) => ({
    group: str(x.group),
    concept: str(x.concept_code),
    reference: str(x.reference ?? x.document),
    amount: num(x.amount_with_discount ?? x.amount),
    year: str(x.year),
    dueDate: str(x.due_date),
    infractionDate: str(x.infraction_date),
    violationCode: str(x.violation_code),
    violation: str(x.violation),
  }));
  const summary = (d.summary as Record<string, unknown> | undefined) ?? {};
  return {
    clear: Boolean(d.clear) || debts.length === 0,
    total: summary.total != null ? num(summary.total) : debts.reduce((a, b) => a + b.amount, 0),
    debts,
  };
}

export async function getCaptureOrders(placa: string): Promise<CaptureOrders> {
  "use cache";
  cacheLife("days");
  if (isDemoCroma()) return demo.capture(placa);
  const d = await callCroma<Record<string, unknown>>("/pe/sat-lima/capturas/v1", { plate: placa });
  return {
    hasOrder: Boolean(d?.has_capture_order),
    message: str(d?.message),
    orders: (d?.orders as Record<string, unknown>[] | undefined) ?? [],
  };
}

export async function getSutran(placa: string): Promise<Tickets> {
  "use cache";
  cacheLife("days");
  if (isDemoCroma()) return demo.sutran(placa);
  const d = await callCroma<Record<string, unknown>>("/pe/sutran/infracciones/v1", { plate: placa });
  const rows = (d?.infractions as Record<string, unknown>[] | undefined) ?? [];
  return {
    count: num(d?.count ?? rows.length),
    total: num(d?.total),
    tickets: rows.map((x) => ({
      source: "SUTRAN",
      number: str(x.document_number),
      date: str(x.document_date),
      code: str(x.infraction_code),
      detail: [str(x.document_type), str(x.classification)].filter(Boolean).join(" · "),
      amount: null,
    })),
  };
}

export async function getCallao(placa: string): Promise<Tickets> {
  "use cache";
  cacheLife("days");
  if (isDemoCroma()) return demo.callao(placa);
  const d = await callCroma<Record<string, unknown>>("/pe/callao/papeletas/v1", { plate: placa });
  const rows = (d?.papeletas as Record<string, unknown>[] | undefined) ?? [];
  return {
    count: num(d?.count ?? rows.length),
    total: num(d?.total),
    tickets: rows.map((x) => ({
      source: "Callao",
      number: str(x.ticket_number),
      date: str(x.infraction_date),
      code: str(x.code),
      detail: "Papeleta de tránsito",
      amount: num(x.amount),
    })),
  };
}

function policies(list: unknown): Policy[] {
  return ((list as Record<string, unknown>[] | undefined) ?? []).map((p) => ({
    company: str(p.company),
    status: str(p.status),
    start: str(p.start_date),
    end: str(p.end_date),
    number: str(p.policy_number ?? p.certificate_number),
    use: str(p.vehicle_use),
    note: str(p.annulment_reason ?? p.comment),
  }));
}

export async function getSbs(placa: string): Promise<SbsInsurance | null> {
  "use cache";
  cacheLife("days");
  if (isDemoCroma()) return demo.sbs(placa);
  const d = await callCroma<Record<string, unknown>>("/pe/sbs/soat/v1", { plate: placa });
  if (!d) return null;
  const vi = (d.vehicle_insurance as Record<string, unknown> | undefined) ?? {};
  const cat = (d.cat as Record<string, unknown> | undefined) ?? {};
  return {
    accidentCount: num(d.accident_count),
    hasActiveSoat: Boolean(d.has_active_soat),
    soat: policies(d.policies),
    vehicleInsurance: policies(vi.policies),
    cat: policies(cat.certificates),
  };
}

// ---------------------------------------------------------------------------
// Datos de ejemplo (modo demo y página /ejemplo)
// ---------------------------------------------------------------------------

function hash(s: string) {
  let h = 0;
  for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h;
}
function isoOffset(days: number) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

export const demo = {
  sunarp(placa: string): SunarpVehicle | null {
    if (placa.startsWith("ZZ")) return null;
    const h = hash(placa);
    return {
      modelYear: placa === EXAMPLE_PLATE ? "2018" : String(2012 + (h % 12)),
      status: "EN CIRCULACION",
      annotations: "",
      theftAlert: "",
      previousPlate: "",
      registryOffice: "LIMA",
      ownersCount: 1,
    };
  },
  satLima(placa: string): SatLima {
    const h = hash(placa);
    if (h % 2 === 0 && placa !== EXAMPLE_PLATE) return { clear: true, total: 0, debts: [] };
    return {
      clear: false,
      total: 462,
      debts: [
        {
          group: "Papeletas",
          concept: "PAP",
          reference: `D${400000 + (h % 99999)}`,
          amount: 462,
          year: "2025",
          dueDate: "",
          infractionDate: isoOffset(-210),
          violationCode: "G57",
          violation: "Estacionar en zona prohibida",
        },
      ],
    };
  },
  capture(placa: string): CaptureOrders {
    void placa;
    return { hasOrder: false, message: "Sin orden de captura en la provincia de Lima.", orders: [] };
  },
  sutran(placa: string): Tickets {
    void placa;
    return { count: 0, total: 0, tickets: [] };
  },
  callao(placa: string): Tickets {
    void placa;
    return { count: 0, total: 0, tickets: [] };
  },
  sbs(placa: string): SbsInsurance {
    const h = hash(placa);
    return {
      accidentCount: h % 3 === 0 || placa === EXAMPLE_PLATE ? 1 : 0,
      hasActiveSoat: true,
      soat: [
        { company: "LA POSITIVA", status: "VIGENTE", start: isoOffset(-353), end: isoOffset(12), number: `${2000000 + (h % 999999)}`, use: "PARTICULAR", note: "" },
        { company: "RIMAC SEGUROS", status: "VENCIDA", start: isoOffset(-718), end: isoOffset(-353), number: `${1900000 + (h % 99999)}`, use: "PARTICULAR", note: "" },
      ],
      vehicleInsurance: [],
      cat: [],
    };
  },
};
