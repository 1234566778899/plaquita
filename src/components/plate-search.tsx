"use client";

import { useRouter } from "next/navigation";
import { useId, useState, useTransition } from "react";
import { formatPlate, isValidPlate, normalizePlate } from "@/lib/plate";
import { IconArrow } from "./icons";

export function PlateSearch({ autoFocus = false, tone = "light" }: { autoFocus?: boolean; tone?: "light" | "dark" }) {
  const router = useRouter();
  const id = useId();
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function onChange(raw: string) {
    const clean = normalizePlate(raw).slice(0, 6);
    if (clean.length === 6) setValue(formatPlate(clean));
    else if (clean.length > 3) setValue(`${clean.slice(0, 3)}-${clean.slice(3)}`);
    else setValue(clean);
    if (error) setError(null);
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const plate = normalizePlate(value);
    if (!isValidPlate(plate)) {
      setError(
        plate.length === 0
          ? "Escribe la placa del vehículo."
          : "La placa debe tener 6 caracteres, con letras y números. Ej: ABC-123",
      );
      return;
    }
    startTransition(() => router.push(`/reporte/${plate}`));
  }

  const dark = tone === "dark";

  return (
    <form onSubmit={onSubmit} noValidate className="w-full max-w-xl">
      <label htmlFor={id} className={`mb-2 block text-sm font-medium ${dark ? "text-paper/80" : "text-ink-2"}`}>
        Placa del vehículo
      </label>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-stretch">
        <div
          className={`relative flex-1 overflow-hidden rounded-xl border-2 bg-white shadow-[var(--shadow-plate)] transition focus-within:ring-4 focus-within:ring-signal/60 ${
            error ? "border-bad" : "border-ink"
          }`}
        >
          <span className="pointer-events-none absolute inset-x-0 top-0 flex h-4 items-center justify-center bg-ink text-[9px] font-semibold uppercase tracking-[0.45em] text-white">
            Perú
          </span>
          <input
            id={id}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="ABC-123"
            autoFocus={autoFocus}
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            inputMode="text"
            maxLength={8}
            aria-invalid={!!error}
            aria-describedby={error ? `${id}-err` : undefined}
            className="h-[4.5rem] w-full bg-transparent pt-3 text-center font-plate text-[2.6rem] font-bold uppercase tracking-[0.16em] text-ink outline-none placeholder:text-line-2"
          />
        </div>
        <button
          type="submit"
          disabled={pending}
          className="group inline-flex h-[4.5rem] items-center justify-center gap-2 rounded-xl bg-signal px-7 font-display text-lg font-bold text-ink shadow-[0_10px_24px_-12px_rgb(138_90_0/0.8)] transition hover:-translate-y-0.5 hover:bg-[#ffd25c] active:translate-y-0 disabled:opacity-70"
        >
          {pending ? (
            <>
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-ink/30 border-t-ink" />
              Buscando…
            </>
          ) : (
            <>
              Consultar
              <IconArrow className="transition-transform group-hover:translate-x-1" />
            </>
          )}
        </button>
      </div>
      <p
        id={`${id}-err`}
        role="alert"
        className={`mt-2 min-h-5 text-sm ${error ? "text-bad" : dark ? "text-paper/60" : "text-muted"}`}
      >
        {error ?? "Sin registrarte. Ves el precio antes de pagar."}
      </p>
    </form>
  );
}
