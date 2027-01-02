// Paket B4: misst im Browser alle sichtbaren Texte je Fenster (Untergrenze 12 px) und waagerecht abgeschnittene Texte.
// Aufruf: npx vite build --config vite.pages.config.ts && npx tsx scripts/qa-font-size.mts [Screenshot-Ordner]
import { createServer } from "node:http";
import { existsSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { extname, join, normalize } from "node:path";
import { chromium } from "playwright";
import { newGame, serializeSave, startGame, type Game } from "../src/game/engine";

const DIST = join(process.cwd(), "dist-pages");
const SHOTS = process.argv[2] ?? "";
const TYPES: Record<string, string> = {
  ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml",
  ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp", ".bin": "application/octet-stream", ".glb": "model/gltf-binary",
};
const server = createServer((req, res) => {
  const rel = normalize(decodeURIComponent((req.url ?? "/").split("?")[0]).replace(/^(?!\/kronmark\/)/, "/ausserhalb").replace(/^\/kronmark\/?/, "/"));
  const file = join(DIST, rel === "/" ? "pages.html" : rel);
  if (!file.startsWith(DIST) || !existsSync(file) || !statSync(file).isFile()) { res.writeHead(404).end(); return; }
  res.writeHead(200, { "content-type": TYPES[extname(file)] ?? "application/octet-stream" }).end(readFileSync(file));
});
await new Promise<void>((r) => server.listen(0, "127.0.0.1", r));
const addr = server.address();
const base = `http://127.0.0.1:${typeof addr === "object" && addr ? addr.port : 0}/kronmark/`;

function baseGame(): Game {
  const g = startGame(newGame(3, "off", 36, "kronmark", { gameMode: "solo" }));
  g.monsters = [];
  g.sites = [];
  g.seen[0].fill(true);
  // Freies Feld abseits der Stadt, damit jede Pfeiltaste ein echter Marsch wäre.
  const free = (x: number, y: number) => x > 0 && y > 0 && x < g.w - 1 && y < g.h - 1 && !["water", "mountain"].includes(g.terrain[y * g.w + x])
    && !g.towns.some((t) => Math.abs(t.x - x) + Math.abs(t.y - y) < 4) && !g.mines.some((m) => Math.abs(m.x - x) + Math.abs(m.y - y) < 3);
  const h = g.players[0].hero;
  const spots = g.terrain.map((_, i) => ({ x: i % g.w, y: Math.floor(i / g.w) }))
    .filter((q) => [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].every(([dx, dy]) => free(q.x + dx, q.y + dy)))
    .sort((a, b) => Math.abs(a.x - h.x) + Math.abs(a.y - h.y) - Math.abs(b.x - h.x) - Math.abs(b.y - h.y));
  h.x = spots[0].x;
  h.y = spots[0].y;
  if (g.campaign) g.campaign.pendingAct = null;
  return g;
}
const executablePath = process.env.KM_CHROME ?? (existsSync("/opt/pw-browsers/chromium") ? "/opt/pw-browsers/chromium" : undefined);
const browser = await chromium.launch({ executablePath, args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader"] });
let failed = 0;
for (const viewport of [{ width: 1920, height: 1080 }, { width: 1366, height: 768 }]) {
  const tag = `${viewport.width}x${viewport.height}`;
  const page = await browser.newPage({ viewport });
  await page.addInitScript((save) => {
    localStorage.setItem("kronmark-v2", save);
    localStorage.setItem("kronmark-intro-seen", "1");
    localStorage.setItem("kronmark-gfx", "low");
  }, serializeSave(baseGame()));
  await page.goto(base);
  await page.getByTestId("kronmark-continue-btn").click();
  await page.getByTestId("hud-hero-sheet-btn").waitFor();
  await page.waitForTimeout(700);
  const skip = page.getByTestId("act1-prologue-skip");
  if (await skip.isVisible().catch(() => false)) await skip.click();
  const measure = async (name: string) => {
    await page.waitForTimeout(500);
    const r = await page.evaluate(() => {
      const small: string[] = [];
      const cut: string[] = [];
      for (const el of document.querySelectorAll<HTMLElement>("body *")) {
        const own = [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent?.trim() ?? "").join(" ").trim();
        if (!own || !el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
        const px = Number.parseFloat(getComputedStyle(el).fontSize);
        if (px < 12) small.push(`${px}px ${own.slice(0, 30)}`);
        const box = el.getBoundingClientRect();
        const style = getComputedStyle(el);
        const range = document.createRange();
        range.selectNodeContents(el);
        const text = range.getBoundingClientRect();
        const hides = style.overflowX === "hidden" || style.overflowX === "clip";
        if (box.right > innerWidth + 1 || (hides && (text.right > box.right + 1 || text.bottom > box.bottom + 2 || el.scrollWidth > el.clientWidth))) cut.push(own.slice(0, 40));
      }
      // Fenster, deren Inhalt unten verschwindet, ohne dass man scrollen kann.
      for (const panel of document.querySelectorAll<HTMLElement>('[aria-modal="true"] > div')) {
        if (getComputedStyle(panel).overflowY === "hidden" && panel.scrollHeight > panel.clientHeight + 1) cut.push(`Fensterinhalt ${panel.scrollHeight} von ${panel.clientHeight} px`);
      }
      return { small, cut };
    });
    if (r.small.length || r.cut.length) failed++;
    console.log(`${r.small.length || r.cut.length ? "FAIL" : "PASS"}: ${tag} ${name}: ${r.small.length} Texte unter 12 px ${r.small.slice(0, 3).join(" | ")}${r.cut.length ? " · abgeschnitten: " + r.cut.join(" | ") : ""}`);
    if (SHOTS) { mkdirSync(SHOTS, { recursive: true }); await page.screenshot({ path: join(SHOTS, `${name}-${tag}.png`) }); }
  };
  await measure("Karte");
  for (const [key, name] of [["h", "Heldenbogen"], ["c", "Kronrat"], ["w", "Reich"], ["e", "Reliquiar"], ["d", "Weltlage"]]) {
    await page.keyboard.press(key);
    await measure(name);
    await page.keyboard.press("Escape");
  }
  for (const [label, name] of [["Forschung", "Forschung"], ["Kampagne", "Kampagne"], ["Stadt", "Stadt"]]) {
    await page.getByRole("button", { name: label }).first().click();
    await measure(name);
    if (name === "Stadt") {
      await page.getByRole("button", { name: /Heer|Armee|Truppen/ }).first().click();
      await measure("Stadt-Heer");
    }
    await page.keyboard.press("Escape");
  }
  await page.keyboard.press("Escape");
  await measure("Hauptmenue");
  await page.close();
}
await browser.close();
server.close();
process.exit(failed ? 1 : 0);
