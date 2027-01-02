// Bildrate der Weltkarte beim Verschieben, ab der Startposition (Tag 1, 1366×768, ohne Grafikkarte, daher nur zum Vergleichen).
// Ein Pfeil schiebt die Karte (Umschalt+Pfeil bewegt den Helden). Die Strecke wird mitgemessen: Steht die Karte, gilt der Wert nicht.
// Aufruf: npx tsx scripts/measure-map-fps.mts [--mittel] [--gross | --welt] [--heere] [dist-ordner …]   Ohne Ordner wird dist-pages gemessen.
import { createServer } from "node:http";
import { existsSync, readFileSync, statSync } from "node:fs";
import { extname, join, resolve } from "node:path";
import { chromium } from "playwright";
import { newGame, serializeSave, startGame } from "../src/game/engine";

const args = process.argv.slice(2);
const quality = args.includes("--mittel") ? "medium" : "low";
const dirs = args.filter((a) => !a.startsWith("--"));
const TYPES: Record<string, string> = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".webp": "image/webp", ".png": "image/png" };
const executablePath = process.env.KM_CHROME ?? (existsSync("/opt/pw-browsers/chromium") ? "/opt/pw-browsers/chromium" : undefined);
const browser = await chromium.launch({ executablePath, args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader"] });
const welt = args.includes("--welt");
const g = startGame(newGame(3, "foe", welt || args.includes("--gross") ? 160 : 84, "kronmark", { gameMode: "solo", ...(welt ? { biome: "welt" as const } : {}) }));
// Weltkarte: dort messen, wo zwei Landschaften aneinanderstoßen.
if (welt || args.includes("--gross")) Object.assign(g.players[0].hero, { x: 23, y: 104 });
// Acht Heere dicht beieinander: der teuerste Fall für Sicht und Figuren.
if (args.includes("--heere")) g.players[0].reserve = Array.from({ length: 7 }, (_, i) => ({ ...structuredClone(g.players[0].hero), pid: i + 1, name: `Heer ${i + 1}`, x: g.players[0].hero.x - 3 + i, y: g.players[0].hero.y + 2, ...(i > 2 ? { troop: true } : {}) }));
g.seen[0].fill(true);
if (g.campaign) g.campaign.pendingAct = null;

for (const dir of dirs.length ? dirs : ["dist-pages"]) {
  const server = createServer((q, r) => {
    const rel = (q.url ?? "/").split("?")[0].replace(/^(?!\/kronmark\/)/, "/ausserhalb").replace(/^\/kronmark\/?/, "/");
    const file = join(resolve(dir), rel === "/" ? "pages.html" : rel);
    if (!existsSync(file) || !statSync(file).isFile()) { r.writeHead(404).end(); return; }
    r.writeHead(200, { "content-type": TYPES[extname(file)] ?? "application/octet-stream" }).end(readFileSync(file));
  });
  await new Promise<void>((r) => server.listen(0, "127.0.0.1", r));
  const addr = server.address();
  const p = await browser.newPage({ viewport: { width: 1366, height: 768 } });
  await p.addInitScript(([save, q]) => {
    localStorage.setItem("kronmark-v2", save);
    localStorage.setItem("kronmark-intro-seen", "1");
    localStorage.setItem("kronmark-gfx-quality", q);
  }, [serializeSave(g), quality]);
  // Jedes Bild holt seinen Ausschnitt aus dem größeren, vorgemalten Kartengrund. Der Versatz dieses Ausschnitts ist die Kamerabewegung.
  await p.addInitScript(`window.qaWay = 0; { let px = 0, py = 0; const draw = CanvasRenderingContext2D.prototype.drawImage;
    CanvasRenderingContext2D.prototype.drawImage = function (...a) {
      if (a.length === 9 && a[0].width === 1366 + 960 && a[5] === 0 && a[6] === 0) {
        const d = Math.hypot(a[1] - px, a[2] - py); if (d < 150) window.qaWay += d; px = a[1]; py = a[2];
      }
      return draw.apply(this, a);
    }; }`);
  await p.goto(`http://127.0.0.1:${typeof addr === "object" && addr ? addr.port : 0}/kronmark/`);
  await p.getByTestId("kronmark-continue-btn").click();
  await p.getByTestId("hud-hero-sheet-btn").waitFor();
  await p.waitForTimeout(700);
  const skip = p.getByTestId("act1-prologue-skip");
  if (await skip.isVisible().catch(() => false)) await skip.click();
  await p.mouse.move(700, 380);
  await p.waitForTimeout(1200);
  await p.evaluate("document.activeElement?.blur(); window.qaFrames = []; (function f(t) { window.qaFrames.push(t); requestAnimationFrame(f); })(performance.now())");
  const out: string[] = [];
  for (const [name, key] of [["Stand", ""], ["hoch", "ArrowUp"], ["rechts", "ArrowRight"], ["runter", "ArrowDown"]]) {
    if (key) await p.keyboard.down(key);
    await p.evaluate("window.qaFrames.length = 0; window.qaWay = 0");
    await p.waitForTimeout(1500);
    const t = (await p.evaluate("window.qaFrames.slice()")) as number[];
    const way = Math.round((await p.evaluate("window.qaWay")) as number);
    if (key) await p.keyboard.up(key);
    const gaps = t.slice(1).map((v, i) => v - t[i]);
    out.push(`${name} ${(gaps.length / ((t[t.length - 1] - t[0]) / 1000)).toFixed(0)}/s (längstes Bild ${Math.max(...gaps).toFixed(0)} ms${key ? `, Weg ${way} px${way < 100 ? ", UNGÜLTIG: Karte stand" : ""}` : ""})`);
  }
  // Ritt und Zoomen: dort stockte es neben dem Scrollen am stärksten.
  await p.evaluate("window.__kronmarkOverworld3d.centerOnHero()");
  await p.waitForTimeout(1200);
  const acts: [string, () => Promise<void>][] = [
    ["Ritt", async () => { for (const k of ["ArrowRight", "ArrowDown"]) { await p.keyboard.press(`Shift+${k}`); await p.waitForTimeout(800); } }],
    ["Zoom", async () => { for (let i = 0; i < 8; i++) { await p.mouse.wheel(0, i < 4 ? 100 : -100); await p.waitForTimeout(120); } }],
  ];
  for (const [name, act] of acts) {
    await p.evaluate("window.qaFrames.length = 0");
    await act();
    const t = (await p.evaluate("window.qaFrames.slice()")) as number[];
    const gaps = t.slice(1).map((v, i) => v - t[i]);
    out.push(`${name} ${(gaps.length / ((t[t.length - 1] - t[0]) / 1000)).toFixed(0)}/s (längstes Bild ${Math.max(...gaps).toFixed(0)} ms)`);
  }
  console.log(`${dir.split("/").pop()} [${quality}]: ${out.join(" · ")}`);
  await p.close();
  server.close();
}
await browser.close();
