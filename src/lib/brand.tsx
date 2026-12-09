// Marca de Plaquita: ícono azul con una placa y una lupa. Se usa en el sitio, los íconos y la imagen para compartir.
export const brand = {
  accent: "#2457e6",
  ink: "#0b0d12",
  plateBand: "#0b0d12",
};

/** Ícono en SVG (viewBox 32×32). Funciona en el navegador y en ImageResponse. */
export function BrandMark({ size = 32, title }: { size?: number; title?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" role={title ? "img" : undefined} aria-label={title} aria-hidden={title ? undefined : true}>
      <rect width="32" height="32" rx="8.5" fill={brand.accent} />
      <rect x="5" y="9" width="22" height="15" rx="3.2" fill="#ffffff" />
      <path d="M8.2 9h15.6a3.2 3.2 0 0 1 3.2 3.2v.3H5v-.3A3.2 3.2 0 0 1 8.2 9z" fill={brand.plateBand} />
      <circle cx="15" cy="17.6" r="3.3" stroke={brand.accent} strokeWidth="1.9" />
      <path d="M17.5 20.1l2.6 2.4" stroke={brand.accent} strokeWidth="1.9" strokeLinecap="round" />
    </svg>
  );
}
