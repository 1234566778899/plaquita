"use client";

import { useEffect, useState } from "react";
import { PlateBadge } from "@/components/plate-badge";

/** Fuentes que consulta el reporte completo (en paralelo). */
const SOURCES = [
  { name: "Registro vehicular", org: "SUNARP" },
  { name: "Alerta de robo", org: "SUNARP" },
  { name: "Orden de captura", org: "SAT Lima" },
  { name: "Papeletas e impuestos", org: "SAT Lima" },
  { name: "Infracciones", org: "SUTRAN" },
  { name: "Papeletas", org: "Callao" },
  { name: "Siniestros y seguros", org: "SBS" },
  { name: "SOAT vigente", org: "Aseguradoras" },
  { name: "Revisión técnica", org: "MTC" },
];

const TIPS = [
  "Ten a mano la tarjeta de propiedad: compara el VIN y el número de motor con el reporte.",
  "Las papeletas y el impuesto vehicular pendientes se heredan con el auto. Negócialos antes de pagar.",
  "Si el color registrado no coincide, pregunta si el cambio de color está inscrito en SUNARP.",
  "Un SOAT por vencer no es grave, pero acuérdalo con el vendedor antes de cerrar el trato.",
  "Nunca adelantes dinero antes de ver el vehículo y sus documentos originales.",
];

function fmt(s: number) {
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

/**
 * Pantalla de espera del reporte pagado. Se muestra mientras el servidor consulta las fuentes
 * (suele tardar 30–60 s) y se reemplaza sola cuando el reporte está listo.
 */
export function ReportProgress({ placa }: { placa: string }) {
  const [secs, setSecs] = useState(0);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const started = Date.now();
    const id = setInterval(() => setSecs(Math.floor((Date.now() - started) / 1000)), 1000);
    return () => clearInterval(id);
  }, []);

  // Avance estimado: sube rápido al inicio y se acerca a 95 % sin llegar (el final real lo marca el servidor).
  const pct = Math.min(95, Math.round(100 * (1 - Math.exp(-secs / 28))));
  const tip = TIPS[Math.floor(secs / 7) % TIPS.length];
  const slow = secs >= 75;
  const verySlow = secs >= 150;

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      /* sin permiso de portapapeles: no hacemos nada */
    }
  }

  return (
    <div className="mx-auto max-w-2xl" role="status" aria-live="polite">
      <div className="flex flex-col items-center text-center">
        <p className="inline-flex items-center gap-1.5 rounded-full bg-ok-soft px-3 py-1 text-xs font-semibold text-ok">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden>
            <path d="M5 12.5l4.5 4.5L19 7.5" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Pago confirmado
        </p>
        <div className="mt-5">
          <PlateBadge plate={placa} size="lg" />
        </div>
        <h1 className="mt-6 font-display text-3xl font-semibold tracking-[-0.035em] sm:text-4xl">Estamos armando tu reporte</h1>
        <p className="mt-2 max-w-md text-muted">
          Consultamos {SOURCES.length} fuentes oficiales en este momento. Suele tomar menos de un minuto.
        </p>
      </div>

      <div className="mt-8 rounded-3xl border border-line bg-card p-5 shadow-[var(--shadow-card)] sm:p-6">
        <div className="flex items-baseline justify-between text-sm">
          <span className="font-medium">{slow ? "Algunas fuentes están lentas…" : "Consultando fuentes…"}</span>
          <span className="font-mono text-xs tabular-nums text-muted">{fmt(secs)}</span>
        </div>
        <div className="mt-2.5 h-2 overflow-hidden rounded-full bg-paper-2">
          <div
            className="relative h-full rounded-full bg-accent transition-[width] duration-1000 ease-out"
            style={{ width: `${Math.max(pct, 4)}%` }}
          >
            <span className="progress-sheen absolute inset-0 rounded-full" />
          </div>
        </div>

        <ul className="mt-5 grid gap-x-6 gap-y-2.5 sm:grid-cols-2">
          {SOURCES.map((s, i) => (
            <li key={s.name + s.org} className="flex items-center gap-2.5 text-sm">
              <span
                className="h-4 w-4 shrink-0 animate-spin rounded-full border-2 border-accent/20 border-t-accent motion-reduce:animate-none"
                style={{ animationDelay: `${i * -120}ms`, animationDuration: "900ms" }}
                aria-hidden
              />
              <span className="truncate">
                {s.name} <span className="text-faint">· {s.org}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-4 rounded-2xl bg-accent-soft/70 px-5 py-4">
        <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-accent">Mientras esperas</p>
        <p key={tip} className="rise mt-1 text-sm leading-relaxed text-ink-2">
          {tip}
        </p>
      </div>

      {verySlow ? (
        <div className="mt-4 rounded-2xl border border-warn/30 bg-warn-soft/60 px-5 py-4 text-sm text-ink-2">
          <p className="font-semibold text-warn">Está tardando más de lo normal</p>
          <p className="mt-1">
            Alguna fuente del Estado está respondiendo lento. Tu pago está a salvo: puedes recargar esta página o volver más
            tarde con el mismo enlace.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-3 rounded-full bg-ink px-4 py-2 text-xs font-semibold text-paper hover:bg-ink-2"
          >
            Recargar
          </button>
        </div>
      ) : (
        <p className="mt-5 text-center text-sm text-muted">
          No cierres esta página. Si se corta tu conexión, vuelve con el mismo enlace: tu pago sigue activo.{" "}
          <button type="button" onClick={copyLink} className="font-medium text-accent hover:underline">
            {copied ? "¡Enlace copiado!" : "Copiar enlace"}
          </button>
        </p>
      )}
    </div>
  );
}
