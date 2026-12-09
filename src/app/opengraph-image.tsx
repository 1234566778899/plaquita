import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { brand, brandMarkDataUrl } from "@/lib/brand";
import { site } from "@/lib/config";

export const alt = `${site.name} · Consulta vehicular por placa en Perú`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpengraphImage() {
  const [semibold, medium, mark] = await Promise.all([
    readFile(join(process.cwd(), "src/pdf/fonts/geist-latin-600-normal.woff")),
    readFile(join(process.cwd(), "src/pdf/fonts/geist-latin-500-normal.woff")),
    brandMarkDataUrl(),
  ]);
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 80px",
          background: "linear-gradient(180deg, #eef2fd 0%, #ffffff 60%)",
          fontFamily: "Geist",
          color: brand.ink,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          { }
          <img src={mark} width={76} height={76} alt="" />
          <span style={{ fontSize: 50, fontWeight: 600, letterSpacing: "-0.045em" }}>
            Plaqu<span style={{ color: brand.accent }}>ita</span>
          </span>
        </div>
        <div style={{ display: "flex", flexDirection: "column", fontSize: 104, fontWeight: 600, letterSpacing: "-0.05em", lineHeight: 0.98 }}>
          <span>Más datos.</span>
          <span style={{ color: brand.accent }}>Menos dudas.</span>
        </div>
        <div style={{ display: "flex", fontSize: 30, fontWeight: 500, color: "#5f636b" }}>
          Papeletas, robo, captura, siniestros, SOAT y revisión técnica por placa · plaquita.site
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Geist", data: semibold, weight: 600, style: "normal" },
        { name: "Geist", data: medium, weight: 500, style: "normal" },
      ],
    },
  );
}
