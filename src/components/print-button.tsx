"use client";

import { IconPrint } from "./icons";

export function PrintButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="no-print inline-flex items-center gap-2 rounded-full border border-line-2 bg-card px-4 py-2 text-sm font-medium transition hover:border-ink"
    >
      <IconPrint width={17} height={17} />
      Guardar PDF
    </button>
  );
}
