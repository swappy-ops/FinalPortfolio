/* Emits per-page share previews for GitHub Pages.

   WhatsApp and friends never run JavaScript, so a pasted /work/<slug> link
   only shows the card its HTML head carries. After `vite build`, this
   writes dist/work/<slug>/index.html — a copy of the built shell with the
   title/description/og tags of that one project — so Pages serves the card
   at the real URL. Visitors still get the full SPA from the same file.

   Run after the build (npm run build chains it):
       node scripts/gen-og-pages.mjs
*/

import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { build } from "esbuild";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const DIST = join(ROOT, "dist");
const BASE = process.env.VITE_BASE ?? "/";
const ORIGIN = BASE === "/" ? "" : "https://swappy-ops.github.io";

// The archive lives in TypeScript; esbuild (a Vite dependency) runs it in
// Node with a fixed BASE_URL, so the stubs match the app data exactly.
const TMP = join(ROOT, ".og-data.tmp.mjs");
await build({
  entryPoints: [join(ROOT, "scripts", "og-data.ts")],
  bundle: true,
  format: "esm",
  platform: "node",
  outfile: TMP,
  define: { "import.meta.env": JSON.stringify({ BASE_URL: BASE }) },
});
const { OG_PAGES } = await import(pathToFileURL(TMP).href);
rmSync(TMP, { force: true });

const shell = readFileSync(join(DIST, "index.html"), "utf8");
const attr = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");

let written = 0;
for (const page of OG_PAGES) {
  const title = `${page.title} — Swapnil S. Karki`;
  const url = `${ORIGIN}${BASE}${page.path}`;
  const image = page.image ? `${ORIGIN}${BASE}shots/${page.image}` : null;
  let html = shell
    .replace(/<title>[^<]*<\/title>/, `<title>${attr(title)}</title>`)
    .replace(/(<meta name="description" content=")[^"]*(")/, `$1${attr(page.description)}$2`)
    .replace(/(<meta property="og:type" content=")[^"]*(")/, `$1${page.type}$2`)
    .replace(/(<meta property="og:title" content=")[^"]*(")/, `$1${attr(title)}$2`)
    .replace(/(<meta property="og:description" content=")[^"]*(")/, `$1${attr(page.description)}$2`)
    .replace(/(<meta property="og:url" content=")[^"]*(")/, `$1${attr(url)}$2`)
    .replace(/<link rel="canonical"[^>]*>\s*/, "");
  if (image) {
    html = html.replace(/(<meta property="og:image" content=")[^"]*(")/, `$1${attr(image)}$2`);
  }
  const dir = join(DIST, page.path);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, "index.html"), html);
  written += 1;
}
console.log(`gen-og-pages: ${written} share shells in dist/`);
