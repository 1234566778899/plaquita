import { limits } from "./config";

// Límite en memoria: suficiente para validar la idea con poco tráfico.
// En serverless cada instancia tiene su propio contador, así que es aproximado.

const HOUR = 60 * 60 * 1000;
const byIp = new Map<string, number[]>();
let day = new Date().toDateString();
let dayCount = 0;

export type PreviewGate = "ok" | "ip_limit" | "daily_limit";

export function takePreviewSlot(ip: string): PreviewGate {
  const now = Date.now();
  const today = new Date().toDateString();
  if (today !== day) {
    day = today;
    dayCount = 0;
  }
  if (dayCount >= limits.previewsPerDay) return "daily_limit";

  const recent = (byIp.get(ip) ?? []).filter((t) => now - t < HOUR);
  if (recent.length >= limits.previewsPerIpPerHour) {
    byIp.set(ip, recent);
    return "ip_limit";
  }
  recent.push(now);
  byIp.set(ip, recent);
  dayCount += 1;
  return "ok";
}
