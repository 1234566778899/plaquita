import type { ReactNode } from "react";
import type { Validity } from "@/lib/vehicle-data";

const tones = {
  ok: "bg-ok-soft text-ok",
  warn: "bg-warn-soft text-warn",
  bad: "bg-bad-soft text-bad",
  neutral: "bg-paper-2 text-muted",
};

export function StatusPill({ v }: { v: Pick<Validity, "tone" | "label"> }) {
  return (
    <span className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${tones[v.tone]}`}>
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {v.label}
    </span>
  );
}

export function Section({
  icon,
  eyebrow,
  title,
  aside,
  children,
}: {
  icon: ReactNode;
  eyebrow: string;
  title: string;
  aside?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="print-flat break-inside-avoid rounded-2xl border border-line bg-card shadow-[var(--shadow-card)]">
      <header className="flex items-start justify-between gap-4 border-b border-line px-5 py-4 sm:px-6">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-paper-2 text-ink-2">{icon}</span>
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-faint">{eyebrow}</p>
            <h2 className="font-display text-lg font-bold leading-tight">{title}</h2>
          </div>
        </div>
        {aside}
      </header>
      <div className="px-5 py-2 sm:px-6">{children}</div>
    </section>
  );
}

export function Row({ label, value, mono = false, hint }: { label: string; value: ReactNode; mono?: boolean; hint?: string }) {
  return (
    <div className="grid grid-cols-[minmax(7.5rem,40%)_1fr] gap-4 border-b border-dashed border-line py-3 last:border-0">
      <dt className="text-sm text-muted">
        {label}
        {hint && <span className="mt-0.5 block text-xs text-faint">{hint}</span>}
      </dt>
      <dd className={`text-sm font-medium break-words ${mono ? "font-mono tracking-wide" : ""}`}>{value || "—"}</dd>
    </div>
  );
}

export function Notice({
  tone = "neutral",
  icon,
  title,
  children,
}: {
  tone?: "ok" | "warn" | "bad" | "neutral";
  icon?: ReactNode;
  title: string;
  children?: ReactNode;
}) {
  const ring = {
    ok: "border-ok/25 bg-ok-soft/60",
    warn: "border-warn/25 bg-warn-soft/70",
    bad: "border-bad/25 bg-bad-soft/60",
    neutral: "border-line bg-card",
  }[tone];
  return (
    <div className={`flex gap-3 rounded-xl border p-4 ${ring}`}>
      {icon && <span className="mt-0.5 shrink-0">{icon}</span>}
      <div className="text-sm">
        <p className="font-semibold">{title}</p>
        {children && <div className="mt-1 leading-relaxed text-ink-2">{children}</div>}
      </div>
    </div>
  );
}
