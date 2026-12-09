import { ImageResponse } from "next/og";
import { brandMarkDataUrl } from "@/lib/brand";

export const size = { width: 64, height: 64 };
export const contentType = "image/png";

export default async function Icon() {
  const src = await brandMarkDataUrl();
   
  return new ImageResponse(<img src={src} width={64} height={64} alt="" />, size);
}
