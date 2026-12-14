import { spawn } from "node:child_process";
import { existsSync, readdirSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { join, sep } from "node:path";

const command = process.platform === "win32" ? "npx.cmd" : "npx";
const child = spawn(command, ["next", "build"], {
  stdio: "inherit",
  env: { ...process.env, STATIC_EXPORT: "1" },
  shell: process.platform === "win32",
});

const BUILD_DIR = ".next-static";
const OUT_DIR = "out";

/**
 * The static exporter writes each route's segment payloads into nested folders
 * (e.g. `social/vibematch/__next.social/vibematch/__PAGE__.txt`), but the
 * client router requests the dotted form
 * (`social/vibematch/__next.social.vibematch.__PAGE__.txt`). Flatten every
 * `__next.*` folder so prefetches and client navigation resolve on any plain
 * static host.
 */
function flattenSegmentPayloads(directory) {
  let flattened = 0;

  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;

    const entryPath = join(directory, entry.name);

    if (entry.name.startsWith("__next.")) {
      const files = [];
      const collect = (current) => {
        for (const child of readdirSync(current, { withFileTypes: true })) {
          const childPath = join(current, child.name);
          if (child.isDirectory()) collect(childPath);
          else files.push(childPath);
        }
      };
      collect(entryPath);

      for (const file of files) {
        const relativePath = file
          .slice(entryPath.length + 1)
          .split(sep)
          .join(".");
        const target = join(directory, `${entry.name}.${relativePath}`);
        if (existsSync(target)) rmSync(target, { force: true });
        renameSync(file, target);
        flattened += 1;
      }

      rmSync(entryPath, { recursive: true, force: true });
      continue;
    }

    flattened += flattenSegmentPayloads(entryPath);
  }

  return flattened;
}

child.on("exit", (code) => {
  if (code !== 0) {
    process.exit(code ?? 1);
  }
  if (!existsSync(`${BUILD_DIR}/index.html`)) {
    console.error(`Static export did not produce ${BUILD_DIR}/index.html`);
    process.exit(1);
  }
  rmSync(OUT_DIR, { recursive: true, force: true });
  renameSync(BUILD_DIR, OUT_DIR);

  const flattened = flattenSegmentPayloads(OUT_DIR);
  // GitHub Pages skips underscore-prefixed folders unless this marker exists.
  writeFileSync(join(OUT_DIR, ".nojekyll"), "");
  console.log(`\nFlattened ${flattened} segment payload file(s).`);
  console.log(`Static site ready: ${OUT_DIR}/index.html`);
});
