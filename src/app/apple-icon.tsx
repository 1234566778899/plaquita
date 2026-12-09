import { ImageResponse } from "next/og";
import { brand, brandMarkDataUrl } from "@/lib/brand";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

// iOS recorta las esquinas por su cuenta: fondo azul detrás para que no queden esquinas blancas.
export default async function AppleIcon() {
  const src = await brandMarkDataUrl();
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: brand.accent }}>
        { }
        <img src={src} width={180} height={180} alt="" />
      </div>
    ),
    size,
  );
}
