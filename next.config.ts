import type { NextConfig } from "next";

/**
 * `npm run build:static` sets STATIC_EXPORT=1 and emits a fully static site
 * into `out/` (entry point: `out/index.html`). The normal `npm run build` /
 * `npm start` flow is untouched.
 *
 * GitHub Pages serves a project site from `/<repo>/`, so the Pages workflow
 * builds with `NEXT_PUBLIC_BASE_PATH=/happychordz`. The same variable is
 * inlined into client bundles — `src/lib/data.ts` uses it to prefix the
 * public audio files, which `basePath` does not rewrite on its own.
 */
const isStaticExport = process.env.STATIC_EXPORT === "1";
const basePath = (process.env.NEXT_PUBLIC_BASE_PATH ?? "").replace(/\/+$/, "");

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
        ...(basePath ? { basePath } : {}),
      }
    : {}),
};

export default nextConfig;
