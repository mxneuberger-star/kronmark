// Flüssigkeit im Kampf: Bilder je Sekunde und Rechenzeit je Bild, in Ruhe und während eines Angriffs.
// Aufruf: npx vite build --config vite.pages.config.ts && npx tsx scripts/measure-combat-fps.mts [Bremse, 1 = ungebremst]
// Nur Vergleiche auf demselben Rechner zählen, hier zeichnet der Prozessor statt der Grafikkarte.
import { createServer } from "node:http";
import { existsSync, readFileSync, statSync } from "node:fs";
import { extname, join, normalize } from "node:path";
import { chromium } from "playwright";
import { newGame, serializeSave, startGame, tryMove, type Game } from "../src/game/engine";

const DIST = join(process.cwd(), "dist-pages");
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
  if (g.campaign) g.campaign.pendingAct = null;
  g.day = 4;
  return g;
}

/** Kampf neben dem Helden: Pikenwache am Zug, Gegner noch nicht gezogen. */
function combatGame(tune: (g: Game) => void = () => {}): Game {
  const g = baseGame();
  const h = g.players[0].hero;
  const spot = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => ({ x: h.x + dx, y: h.y + dy }))
    .find((q) => !["water", "mountain"].includes(g.terrain[q.y * g.w + q.x]))!;
  g.chests = g.chests.filter((c) => c.x !== spot.x || c.y !== spot.y);
  g.mines = g.mines.filter((m) => m.x !== spot.x || m.y !== spot.y);
  g.monsters = [{ x: spot.x, y: spot.y, name: "Plünderer-Bande", army: [{ unitId: "bandit", count: 40 }] }] as Game["monsters"];
  h.army = [{ unitId: "pike", count: 30 }, { unitId: "bow", count: 12 }];
  h.mp = 20;
  tune(g);
  const c = tryMove(g, spot.x, spot.y);
  if (c.mode !== "combat" || !c.combat) throw new Error("Kampf startet nicht: " + c.note);
  const units = c.combat.units;
  c.combat.order = units.map((_, i) => i).sort((a, b) => units[a].side - units[b].side || a - b);
  c.combat.cursor = 0;
  return c;
}


const slow = Number(process.argv[2] ?? 1);
const executablePath = process.env.KM_CHROME ?? (existsSync("/opt/pw-browsers/chromium") ? "/opt/pw-browsers/chromium" : undefined);
const browser = await chromium.launch({ executablePath });
for (const [width, height] of [[1366, 768], [1920, 1080], [844, 390]]) {
  const g = combatGame((x) => { x.monsters[0].army = [{ unitId: "bandit", count: 30 }, { unitId: "wolf", count: 12 }, { unitId: "ogre", count: 4 }] as never; });
  const page = await browser.newPage({ viewport: { width, height } });
  await page.addInitScript((save) => {
    localStorage.setItem("kronmark-v2", save); localStorage.setItem("kronmark-intro-seen", "1");
    const w = window as unknown as { work: number[]; at: number[] };
    w.work = []; w.at = [];
    const raf = window.requestAnimationFrame.bind(window);
    window.requestAnimationFrame = (cb) => raf((t) => {
      const a = performance.now(); cb(t); const d = performance.now() - a;
      if (w.at.at(-1) === t) w.work[w.work.length - 1] += d; else { w.at.push(t); w.work.push(d); }
    });
  }, serializeSave(g));
  await page.addInitScript("window.__name = (f) => f"); // Hilfsname, den tsx in Funktionen einsetzt
  await page.goto(base);
  await page.getByTestId("kronmark-continue-btn").click();
  await page.getByTestId("combat-command-bar").first().waitFor();
  await page.waitForTimeout(2500);
  await (await page.context().newCDPSession(page)).send("Emulation.setCPUThrottlingRate", { rate: slow });
  const take = async (ms: number) => {
    await page.evaluate("window.work = []; window.at = []");
    await page.waitForTimeout(ms);
    return page.evaluate(() => {
      const { work, at } = window as unknown as { work: number[]; at: number[] };
      const gap = at.slice(1).map((t, i) => t - at[i]).sort((a, b) => a - b), ms = [...work].sort((a, b) => a - b);
      const f = (n: number) => Math.round(n * 10) / 10;
      return `${f(1000 * gap.length / (at.at(-1)! - at[0]))} Bilder/s, langsamstes Zwanzigstel ab ${f(gap[Math.floor(gap.length * 0.95)])} ms, Rechenzeit im Mittel ${f(ms[ms.length >> 1])} ms`;
    });
  };
  const calm = await take(4000);
  const foe = await page.getByTestId("combat-unit-badge").last().boundingBox();
  await page.mouse.click(foe!.x + foe!.width / 2, foe!.y + foe!.height + 30);
  console.log(`${width}×${height} Ruhe:    ${calm}\n${width}×${height} Angriff: ${await take(3000)}`);
  await page.close();
}
await browser.close(); server.close();
