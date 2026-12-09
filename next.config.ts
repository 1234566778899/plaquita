import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // El PDF lee las fuentes y el logo desde el disco: hay que incluirlos en la función de Vercel.
  outputFileTracingIncludes: {
    "/reporte/[placa]/pdf": ["./src/pdf/fonts/**", "./public/brand-mark.png"],
    "/ejemplo/pdf": ["./src/pdf/fonts/**", "./public/brand-mark.png"],
    "/opengraph-image": ["./src/pdf/fonts/**", "./public/brand-mark.png"],
    "/icon": ["./public/brand-mark.png"],
    "/apple-icon": ["./public/brand-mark.png"],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
