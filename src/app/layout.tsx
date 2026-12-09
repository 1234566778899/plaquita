import type { Metadata, Viewport } from "next";
import { Barlow_Condensed, Geist, Instrument_Sans, JetBrains_Mono } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { GoogleAnalytics } from "@next/third-parties/google";
import { WhatsappFloat } from "@/components/whatsapp-float";
import { site } from "@/lib/config";
import "./globals.css";

const geist = Geist({ variable: "--font-geist", subsets: ["latin"] });
const instrument = Instrument_Sans({ variable: "--font-instrument", subsets: ["latin"] });
const jetbrains = JetBrains_Mono({ variable: "--font-jetbrains", subsets: ["latin"] });
const barlow = Barlow_Condensed({ variable: "--font-barlow", subsets: ["latin"], weight: ["600", "700"] });

// ID de medición de Google Analytics 4 (propiedad "Plaquita"). Es público: va en el HTML de todas formas.
const GA_ID = "G-08WYW24SXW";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.SITE_URL || "http://localhost:3000"),
  title: {
    default: `${site.name} · Consulta vehicular por placa en Perú`,
    template: `%s · ${site.name}`,
  },
  description: site.description,
  openGraph: {
    title: `${site.name} · ${site.tagline}`,
    description: site.description,
    locale: "es_PE",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es-PE"
      suppressHydrationWarning
      className={`${geist.variable} ${instrument.variable} ${jetbrains.variable} ${barlow.variable} antialiased`}
    >
      <body className="flex min-h-dvh flex-col" suppressHydrationWarning>
        {children}
        <WhatsappFloat />
        <Analytics />
      </body>
      {/* Solo en producción, para no ensuciar las métricas con local ni previews. */}
      {process.env.VERCEL_ENV === "production" && <GoogleAnalytics gaId={GA_ID} />}
    </html>
  );
}
