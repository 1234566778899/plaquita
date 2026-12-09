import { ImageResponse } from "next/og";
import { brand } from "@/lib/brand";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

// En iOS el ícono ya se recorta con esquinas redondeadas: usamos fondo azul completo.
export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: brand.accent }}>
        <svg width="150" height="150" viewBox="5 5 22 22" fill="none">
          <rect x="5" y="9" width="22" height="15" rx="3.2" fill="#ffffff" />
          <path d="M8.2 9h15.6a3.2 3.2 0 0 1 3.2 3.2v.3H5v-.3A3.2 3.2 0 0 1 8.2 9z" fill={brand.plateBand} />
          <circle cx="15" cy="17.6" r="3.3" stroke={brand.accent} strokeWidth="1.9" />
          <path d="M17.5 20.1l2.6 2.4" stroke={brand.accent} strokeWidth="1.9" strokeLinecap="round" />
        </svg>
      </div>
    ),
    size,
  );
}
