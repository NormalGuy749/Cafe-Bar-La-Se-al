/* Añade ?v=<huella> a las referencias de CSS y JS de index.html y carta.html.

   Motivo: GitHub Pages cachea los archivos unos minutos; sin versión, un visitante
   puede ver HTML nuevo con CSS o JS viejos. La huella cambia solo si cambia el
   contenido del archivo.

   Uso:  node pruebas/sellar-versiones.mjs     (ejecutar antes de cada publicación)
         node pruebas/sellar-versiones.mjs --check   (solo comprueba, no escribe) */

import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const ASSETS = ["css/styles.css", "js/config.js", "js/main.js"];
const PAGES = ["index.html", "carta.html"];
const checkOnly = process.argv.includes("--check");

const stamp = (file) =>
  createHash("sha256").update(readFileSync(join(root, file))).digest("hex").slice(0, 8);

let stale = 0;
for (const page of PAGES) {
  let html = readFileSync(join(root, page), "utf8");
  for (const asset of ASSETS) {
    const escaped = asset.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&");
    const pattern = new RegExp(`((?:href|src)=")${escaped}(?:\\?v=[0-9a-f]+)?(")`, "g");
    const wanted = `$1${asset}?v=${stamp(asset)}$2`;
    const next = html.replace(pattern, wanted);
    if (next !== html) stale += 1;
    html = next;
  }
  if (!checkOnly) writeFileSync(join(root, page), html, "utf8");
}

if (checkOnly) {
  console.log(stale ? `${stale} referencias sin sellar o desfasadas.` : "Versiones al día.");
  process.exitCode = stale ? 1 : 0;
} else {
  console.log("Versiones selladas.");
}
