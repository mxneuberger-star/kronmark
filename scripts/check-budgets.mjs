#!/usr/bin/env node
// Budget-Check (Befehl D Punkt 4 + Three.js 3D Lazy-Chunk): prüft messbare Build-/Asset-Grenzen aus budgets.json.
// Gemessen wird dist-pages, also die Fassung, die auf GitHub Pages gespielt wird (Entscheidung 2026-12-30 in decisions.md).
// Deterministisch: sortierte Dateilisten, keine Zufalls-/Zeitquellen. Exit 1 bei Überschreitung.
import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { basename, join } from "node:path";
import { gzipSync } from "node:zlib";

const root = new URL("..", import.meta.url).pathname;
const budgets = JSON.parse(readFileSync(join(root, "budgets.json"), "utf8"));
const m = budgets.metrics;

function walk(dir) {
  const out = [];
  for (const name of readdirSync(dir).sort()) {
    const p = join(dir, name);
    const s = statSync(p);
    if (s.isDirectory()) out.push(...walk(p));
    else if (s.isFile()) out.push(p);
  }
  return out;
}

let failed = 0;
function check(label, value, limit) {
  const ok = value <= limit;
  if (!ok) failed++;
  const pct = ((value / limit) * 100).toFixed(1);
  console.log((ok ? "PASS " : "FAIL ") + label + ": " + value + " <= " + limit + " (" + pct + "% des Limits)");
}

const assetsDir = join(root, "dist-pages/assets");
if (!existsSync(assetsDir)) {
  console.error("FAIL: dist-pages/assets fehlt — zuerst npx vite build --config vite.pages.config.ts ausführen.");
  process.exit(1);
}
const assetFiles = walk(assetsDir).filter((f) => /\.(js|css)$/.test(f));
// Im Pages-Build steckt Three.js im Paket TitleStage3D, im alten Vorlagen-Build in einem eigenen three-Paket.
const isLazy3dChunk = (f) => /(three|TitleStage3D|CombatScene3D|WorldScene3D|combatScene3d)/i.test(basename(f));

let raw = 0;
let gz = 0;
let largestEntryJs = 0;
let lazy3dRaw = 0;
let cssTotal = 0;
for (const f of assetFiles) {
  const buf = readFileSync(f);
  raw += buf.length;
  gz += gzipSync(buf, { level: 9 }).length;
  if (/\.js$/.test(f)) {
    if (isLazy3dChunk(f)) {
      lazy3dRaw += buf.length;
    } else if (buf.length > largestEntryJs) {
      largestEntryJs = buf.length;
    }
  } else if (/\.css$/.test(f)) {
    cssTotal += buf.length;
  }
}
check("clientBundleTotalRawBytes (" + assetFiles.length + " js/css)", raw, m.clientBundleTotalRawBytes.limit);
check("clientBundleTotalGzipBytes", gz, m.clientBundleTotalGzipBytes.limit);
if (m.clientInitialEntryRawBytes) {
  const initialEntryRaw = largestEntryJs + cssTotal;
  check("clientInitialEntryRawBytes (largest entry js + css)", initialEntryRaw, m.clientInitialEntryRawBytes.limit);
}
if (m.clientLazy3dChunkRawBytes) {
  check("clientLazy3dChunkRawBytes (lazy 3D chunks)", lazy3dRaw, m.clientLazy3dChunkRawBytes.limit);
}

// Musik lädt erst beim Abspielen und hat ihre eigene Grenze (Ja von Max, 2027-01-02, decisions.md).
const isMusic = (f) => /[\\/]public[\\/]game[\\/]musik[\\/]/.test(f);
const allGameFiles = walk(join(root, "public/game"));
const musicBytes = allGameFiles.filter(isMusic).reduce((a, f) => a + statSync(f).size, 0);
check("publicMusicTotalBytes", musicBytes, m.publicMusicTotalBytes.limit);
const gameFiles = allGameFiles.filter((f) => !isMusic(f));
const gameBytes = gameFiles.reduce((a, f) => a + statSync(f).size, 0);
check("publicGameAssetsTotalBytes (" + gameFiles.length + " Dateien)", gameBytes, m.publicGameAssetsTotalBytes.limit);

const skipped = Object.entries(m).filter(([, v]) => v.status === "nicht geprueft").map(([k]) => k);
console.log("nicht geprüft (Browser/GPU, siehe budgets.md): " + skipped.join(", "));
console.log(failed ? "check-budgets: " + failed + " Budget(s) überschritten" : "check-budgets: alle Budgets eingehalten");
process.exit(failed ? 1 : 0);
