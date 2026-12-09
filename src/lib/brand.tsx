import { readFile } from "node:fs/promises";
import { join } from "node:path";

// Marca de Plaquita: ícono "P con auto" (public/brand-mark.png) + nombre en Geist.
export const brand = {
  accent: "#2457e6",
  ink: "#0b0d12",
};

/** El ícono como data URL, para ImageResponse (íconos y OG). Solo en el servidor. */
export async function brandMarkDataUrl() {
  const png = await readFile(join(process.cwd(), "public/brand-mark.png"));
  return `data:image/png;base64,${png.toString("base64")}`;
}
