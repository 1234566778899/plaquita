import { formatPlate } from "@/lib/plate";

const sizes = {
  sm: { wrap: "h-9 px-3 rounded-md", band: "text-[6px] h-2.5", text: "text-xl tracking-[0.12em]" },
  md: { wrap: "h-14 px-5 rounded-lg", band: "text-[8px] h-3.5", text: "text-[2rem] tracking-[0.14em]" },
  lg: { wrap: "h-20 px-7 rounded-xl", band: "text-[10px] h-4", text: "text-5xl tracking-[0.14em]" },
};

/** Placa estilizada: fondo blanco, franja superior y tipografía condensada. */
export function PlateBadge({ plate, size = "md" }: { plate: string; size?: keyof typeof sizes }) {
  const s = sizes[size];
  return (
    <span
      className={`relative inline-flex flex-col items-center justify-end overflow-hidden border-2 border-ink bg-white pb-0.5 shadow-[var(--shadow-plate)] ${s.wrap}`}
    >
      <span
        className={`absolute inset-x-0 top-0 flex items-center justify-center bg-ink font-sans font-semibold uppercase tracking-[0.4em] text-white ${s.band}`}
      >
        Perú
      </span>
      <span className={`font-plate font-bold leading-none text-ink ${s.text}`}>{formatPlate(plate)}</span>
    </span>
  );
}
