import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, normalize, resolve, sep } from "node:path";

/**
 * Minimal static file server for the exported site.
 *
 *   npm run preview:static          -> http://localhost:3010
 *   npm run preview:static -- 8080  -> http://localhost:8080
 *
 * Point any static host at the `out/` folder instead if you prefer.
 */
const firstArg = process.argv[2];
const secondArg = process.argv[3];
const firstIsPort = firstArg !== undefined && !Number.isNaN(Number(firstArg));

const root = resolve(firstIsPort ? "out" : firstArg ?? "out");
const port = Number(firstIsPort ? firstArg : secondArg ?? 3010);

/**
 * Mirror the GitHub Pages project-site prefix locally:
 *
 *   $env:NEXT_PUBLIC_BASE_PATH="/happychordz"
 *   $env:STATIC_BASE_PATH="/happychordz"
 *   npm run build:static; npm run preview:static
 */
const basePath = (process.env.STATIC_BASE_PATH ?? "").replace(/\/+$/, "");

const contentTypes = {
  ".html": "text/html; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".ico": "image/x-icon",
  ".mp3": "audio/mpeg",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
};

const isInsideRoot = (file) =>
  file === root || file.startsWith(root + sep) || file.startsWith(root + "/");

createServer(async (request, response) => {
  try {
    const url = new URL(request.url ?? "/", "http://localhost");
    let pathname = decodeURIComponent(url.pathname);

    if (basePath && (pathname === basePath || pathname.startsWith(`${basePath}/`))) {
      pathname = pathname.slice(basePath.length) || "/";
    }

    let file = normalize(join(root, pathname));

    if (!isInsideRoot(file)) {
      response.writeHead(403).end("Forbidden");
      return;
    }

    let info = await stat(file).catch(() => null);

    if (!info) {
      const fallback = normalize(join(root, pathname, "index.html"));
      const fallbackInfo = await stat(fallback).catch(() => null);
      if (fallbackInfo?.isFile()) {
        file = fallback;
        info = fallbackInfo;
      }
    }

    if (info?.isDirectory()) {
      file = join(file, "index.html");
      info = await stat(file).catch(() => null);
    }

    if (!info?.isFile()) {
      const notFound = await readFile(join(root, "404.html")).catch(() => null);
      response.writeHead(404, { "content-type": "text/html; charset=utf-8" });
      response.end(notFound ?? "<h1>404 Not Found</h1>");
      return;
    }

    const data = await readFile(file);
    const isHashedAsset = file.includes(`${sep}_next${sep}`) || file.includes("/_next/");

    response.writeHead(200, {
      "content-type": contentTypes[extname(file).toLowerCase()] ?? "application/octet-stream",
      "cache-control": isHashedAsset
        ? "public, max-age=31536000, immutable"
        : "no-cache",
    });
    response.end(data);
  } catch {
    response.writeHead(500, { "content-type": "text/plain; charset=utf-8" });
    response.end("Server error");
  }
}).listen(port, () => {
  console.log(`Static site served from ${root} on http://localhost:${port}${basePath}/`);
});
