#!/usr/bin/env node
// Prüft die veröffentlichte Seite so, wie ein Spieler sie lädt. Läuft auf GitHub (.github/workflows/live.yml),
// weil die Live-Adresse aus der Cloud-Umgebung der Agenten gesperrt ist.
//   1. Liefert die Adresse genau die Dateien des Zweigs gh-pages?   2. Startet das Spiel ohne Fehler bis zur Karte?
// Aufruf: node scripts/check-live.mjs <Ordner mit gh-pages> [Adresse]   Exit 0 = gut, 1 = Befund.
import { existsSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "playwright";

const dir = process.argv[2];
const base = process.argv[3] ?? "https://mxneuberger-star.github.io/kronmark/";
const html = readFileSync(join(dir, "index.html"), "utf8");
const files = ["index.html", "game/km-texts.bin", ...new Set([...html.matchAll(/assets\/[\w.-]+\.(?:js|css)/g)].map((m) => m[0]))];
const wrong = async () => {
  const bad = [];
  for (const f of files) {
    const r = await fetch(`${base}${f}?t=${Date.now()}`, { cache: "no-store" }).catch((e) => ({ ok: false, status: e.message }));
    if (!r.ok) bad.push(`${f}: ${r.status}`);
    else if (!Buffer.from(await r.arrayBuffer()).equals(readFileSync(join(dir, f)))) bad.push(`${f}: anderer Inhalt`);
  }
  return bad;
};
// Bis GitHub die neue Fassung überall ausliefert, vergehen einige Minuten.
let bad = await wrong();
for (let i = 0; bad.length && i < 10; i++) {
  await new Promise((r) => setTimeout(r, Number(process.env.KM_LIVE_PAUSE ?? 30_000)));
  bad = await wrong();
}
if (bad.length) {
  console.error(`FAIL Live-Dateien weichen ab: ${bad.join("; ")}`);
  process.exit(1);
}
console.log(`PASS ${files.length} Dateien stimmen mit gh-pages überein`);

const executablePath = existsSync("/opt/pw-browsers/chromium") ? "/opt/pw-browsers/chromium" : undefined;
const browser = await chromium.launch({ executablePath, args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader"] });
const errors = [];
let failed = "";
const page = await browser.newPage({ viewport: { width: 1366, height: 768 } });
try {
  page.setDefaultTimeout(30_000);
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("response", (r) => { if (r.status() >= 400 && r.url().startsWith(base)) errors.push(`${r.status()} ${r.url()}`); });
  await page.addInitScript(() => localStorage.setItem("kronmark-intro-seen", "1"));
  await page.goto(base);
  await page.getByTestId("kronmark-new-btn").click();
  await page.getByTestId("kronmark-start-btn").click();
  await page.getByTestId("hud-hero-sheet-btn").waitFor();
  await page.waitForTimeout(4000);
} catch (e) {
  failed = e.message.split("\n")[0];
}
mkdirSync("artifacts", { recursive: true });
await page.screenshot({ path: "artifacts/live.png" }).catch(() => {});
await browser.close();
if (failed || errors.length) {
  console.error(`FAIL Spiel startet nicht sauber: ${[failed, ...errors].filter(Boolean).slice(0, 5).join("; ")}`);
  process.exit(1);
}
console.log("PASS Spiel startet live bis zur Karte, ohne Fehler");
