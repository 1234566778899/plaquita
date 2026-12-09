"use client";

import { useRouter } from "next/navigation";
import { useId, useState, useTransition } from "react";
import { formatPlate, isValidPlate, normalizePlate } from "@/lib/plate";
import { IconArrow } from "./icons";

export function PlateSearch({
  autoFocus = false,
  tone = "light",
  variant = "default",
}: {
  autoFocus?: boolean;
  tone?: "light" | "dark";
  variant?: "default" | "compact";
}) {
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

  if (variant === "compact") {
    return (
      <form onSubmit={onSubmit} noValidate className="flex w-full items-center gap-2 md:w-auto">
        <label htmlFor={id} className="sr-only">
          Placa del vehículo
        </label>
        <input
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="ABC-123"
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          maxLength={8}
          aria-invalid={!!error}
          title={error ?? undefined}
          className={`h-11 min-w-0 flex-1 rounded-full border bg-white px-5 text-center font-plate text-xl font-bold uppercase tracking-[0.14em] outline-none transition focus:ring-4 focus:ring-accent/20 md:w-44 md:flex-none ${
            error ? "border-bad" : "border-line-2 focus:border-accent"
          }`}
        />
        <button
          type="submit"
          disabled={pending}
          className="inline-flex h-11 shrink-0 items-center gap-1.5 rounded-full bg-accent px-5 text-sm font-semibold text-white transition hover:bg-[#1c48c4] disabled:opacity-70"
        >
          {pending ? "Buscando…" : "Consultar"}
        </button>
      </form>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="w-full max-w-xl">
      <label htmlFor={id} className={`mb-2 block text-sm font-medium ${dark ? "text-paper/80" : "text-ink-2"}`}>
        Placa del vehículo
      </label>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-stretch">
        <div
          className={`relative flex-1 overflow-hidden rounded-2xl border-2 bg-white shadow-[0_20px_40px_-28px_rgb(11_13_18/0.5)] transition focus-within:ring-4 focus-within:ring-accent/20 ${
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
          className="group inline-flex h-[4.5rem] items-center justify-center gap-2 rounded-2xl bg-accent px-8 font-display text-lg font-semibold text-white shadow-[0_14px_30px_-14px_rgb(36_87_230/0.9)] transition hover:-translate-y-0.5 hover:bg-[#1c48c4] active:translate-y-0 disabled:opacity-70"
        >
          {pending ? (
            <>
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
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
