import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // El PDF lee las fuentes y el logo desde el disco: hay que incluirlos en la función de Vercel.
  outputFileTracingIncludes: {
    "/reporte/[placa]/pdf": ["./src/pdf/fonts/**", "./public/logo.png"],
    "/ejemplo/pdf": ["./src/pdf/fonts/**", "./public/logo.png"],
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
