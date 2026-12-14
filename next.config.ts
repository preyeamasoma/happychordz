import type { NextConfig } from "next";

/**
 * `npm run build:static` sets STATIC_EXPORT=1 and emits a fully static site
 * into `out/` (entry point: `out/index.html`). The normal `npm run build` /
 * `npm start` flow is untouched.
 */
const isStaticExport = process.env.STATIC_EXPORT === "1";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  turbopack: {
    root: process.cwd(),
  },
  ...(isStaticExport
    ? {
        output: "export" as const,
        trailingSlash: true,
        distDir: ".next-static",
        images: { unoptimized: true },
      }
    : {}),
};

export default nextConfig;
