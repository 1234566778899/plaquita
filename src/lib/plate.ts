// Placas peruanas: 6 caracteres alfanuméricos (ABC123, A1B234, motos 1234AB).

export function normalizePlate(raw: string): string {
  return raw.toUpperCase().replace(/[^A-Z0-9]/g, "");
}

export function isValidPlate(plate: string): boolean {
  return /^[A-Z0-9]{6}$/.test(plate) && /[A-Z]/.test(plate) && /[0-9]/.test(plate);
}

/** ABC123 → ABC-123 · 1234AB → 1234-AB */
export function formatPlate(plate: string): string {
  const p = normalizePlate(plate);
  if (p.length !== 6) return p;
  if (/^[0-9]{4}[A-Z]{2}$/.test(p)) return `${p.slice(0, 4)}-${p.slice(4)}`;
  return `${p.slice(0, 3)}-${p.slice(3)}`;
}
