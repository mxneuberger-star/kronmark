// Weltkarte im echten Browser: Kamera, Sektorknöpfe, Klickziele und Hinweise gegen den Pages-Build (dist-pages).
// Aufruf: npx vite build --config vite.pages.config.ts && npx tsx scripts/qa-overworld.mts [Screenshot-Ordner]
import { createServer } from "node:http";
import { existsSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { extname, join, normalize } from "node:path";
import { chromium, type Page } from "playwright";
import { cameraOn, iso, setViewZoom } from "../src/game/draw";
import { deserializeSave, newGame, serializeSave, startGame, terrainAt, type Game } from "../src/game/engine";

const DIST = process.env.KM_DIST ?? join(process.cwd(), "dist-pages");
const SHOTS = process.argv[2] ?? "";
if (SHOTS) mkdirSync(SHOTS, { recursive: true });
const TYPES: Record<string, string> = {
  ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml",
  ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp", ".bin": "application/octet-stream", ".glb": "model/gltf-binary",
};
const server = createServer((req, res) => {
  const rel = normalize(decodeURIComponent((req.url ?? "/").split("?")[0]).replace(/^\/kronmark\/?/, "/"));
  const file = join(DIST, rel === "/" ? "pages.html" : rel);
  if (!file.startsWith(DIST) || !existsSync(file) || !statSync(file).isFile()) { res.writeHead(404).end(); return; }
  res.writeHead(200, { "content-type": TYPES[extname(file)] ?? "application/octet-stream" }).end(readFileSync(file));
});
await new Promise<void>((r) => server.listen(0, "127.0.0.1", r));
const addr = server.address();
const base = `http://127.0.0.1:${typeof addr === "object" && addr ? addr.port : 0}/kronmark/`;

/** Held auf freiem Grasland, ringsum (7×7) ebenfalls Gras und leer. */
function baseGame(): Game {
  const g = startGame(newGame(3, "off", 84, "kronmark", { gameMode: "solo" }));
  g.monsters = [];
  g.sites = [];
  g.chests = [];
  g.merchants = [];
  g.eventSites = [];
  g.seen[0].fill(true);
  const h = g.players[0].hero;
  const free = (x: number, y: number) => {
    for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
      if (x + dx < 1 || y + dy < 1 || x + dx >= g.w - 1 || y + dy >= g.h - 1) return false;
      if (!["grass", "road", "sand"].includes(terrainAt(g, x + dx, y + dy))) return false;
    }
    return !g.towns.some((t) => Math.abs(t.x - x) + Math.abs(t.y - y) < 14) && !g.mines.some((m) => Math.abs(m.x - x) + Math.abs(m.y - y) < 6);
  };
  const spots = g.terrain.map((_, i) => ({ x: i % g.w, y: Math.floor(i / g.w) })).filter((q) => free(q.x, q.y))
    .sort((a, b) => Math.abs(a.x - h.x) + Math.abs(a.y - h.y) - Math.abs(b.x - h.x) - Math.abs(b.y - h.y));
  h.x = spots[0].x;
  h.y = spots[0].y;
  if (g.campaign) g.campaign.pendingAct = null;
  return g;
}

let passed = 0;
let failed = 0;
function check(name: string, ok: boolean, detail = "") {
  if (ok) passed++; else failed++;
  console.log(`${ok ? "PASS" : "FAIL"}: ${name}${ok ? "" : " " + detail}`);
}

const executablePath = process.env.KM_CHROME ?? (existsSync("/opt/pw-browsers/chromium") ? "/opt/pw-browsers/chromium" : undefined);
const browser = await chromium.launch({ executablePath, args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader"] });
const read = async (p: Page) => {
  await p.waitForTimeout(250);
  const g = deserializeSave((await p.evaluate(() => localStorage.getItem("kronmark-v2"))) ?? "") as unknown as Game & { game?: Game };
  return (g?.game ?? g) as Game;
};
const hoverText = async (p: Page) => {
  const el = p.getByTestId("kronmark-hover-info");
  return (await el.count()) ? ((await el.first().textContent()) ?? "") : "";
};

for (const viewport of [{ width: 1920, height: 1080 }, { width: 1366, height: 768 }]) {
  const tag = `${viewport.width}x${viewport.height}`;
  const errors: string[] = [];
  const open = async (g: Game) => {
    const page = await browser.newPage({ viewport });
    page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
    page.on("pageerror", (e) => errors.push(String(e)));
    page.on("response", (r) => { if (r.status() >= 400) errors.push(`${r.status()} ${r.url()}`); });
    await page.addInitScript((save) => {
      if (sessionStorage.getItem("qa")) return;
      sessionStorage.setItem("qa", "1");
      localStorage.setItem("kronmark-v2", save);
      localStorage.setItem("kronmark-intro-seen", "1");
      localStorage.setItem("kronmark-gfx", "low");
    }, serializeSave(g));
    await page.goto(base);
    await page.getByTestId("kronmark-continue-btn").click();
    await page.getByTestId("hud-hero-sheet-btn").waitFor();
    await page.waitForTimeout(700);
    const skip = page.getByTestId("act1-prologue-skip");
    if (await skip.isVisible().catch(() => false)) await skip.click();
    await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
    await page.mouse.move(viewport.width / 2, viewport.height / 2);
    await page.waitForTimeout(900);
    return page;
  };
  /** Bildschirmpunkt über dem Fußpunkt eines Feldes, wenn die Kamera auf dem Helden steht (up/side in Feldhöhen/-breiten). */
  const at = (g: Game, x: number, y: number, up = 0, side = 0, zoom = 1.42) => {
    setViewZoom(zoom);
    const h = g.players[0].hero;
    const cam = cameraOn(h.x, h.y, viewport.width, viewport.height);
    const p = iso(x, y, cam);
    const lift = terrainAt(g, x, y) === "water" ? 0 : terrainAt(g, x, y) === "mountain" ? 36 : 10;
    return { x: p.x + side * 112 * zoom, y: p.y - lift * zoom + 28 * zoom + 2 - up * 56 * zoom };
  };
  const hover = async (p: Page, q: { x: number; y: number }) => {
    await p.mouse.move(q.x + 3, q.y);
    await p.mouse.move(q.x, q.y);
    await p.waitForTimeout(150);
    return hoverText(p);
  };
  /** Zeigt der Bildpunkt, an dem der zentrierte Held stehen muss, wirklich auf das Heldenfeld? */
  const centered = async (p: Page, g: Game) => {
    const h = g.players[0].hero;
    const text = await hover(p, at(g, h.x, h.y));
    return { ok: text.includes(` ${h.x},${h.y} `), text };
  };
  const pan = async (p: Page) => {
    await p.mouse.move(viewport.width / 2, viewport.height / 2);
    await p.mouse.down();
    await p.mouse.move(viewport.width / 2 + 260, viewport.height / 2 + 120, { steps: 5 });
    await p.mouse.up();
  };

  // 1. Kamera-Knopf: Der Zeiger bleibt wie beim Spielen auf dem Knopf am oberen Rand liegen.
  const g1 = baseGame();
  const p1 = await open(g1);
  await pan(p1);
  check(`${tag} Vorprüfung: Ziehen schwenkt die Karte weg vom Helden`, !(await centered(p1, g1)).ok);
  const cross = p1.getByTitle("Kamera auf Held zentrieren");
  await cross.click();
  await p1.waitForTimeout(1500);
  if (SHOTS) await p1.screenshot({ path: join(SHOTS, `kamera-knopf-${tag}.png`) });
  const c1 = await centered(p1, g1);
  check(`${tag} Kamera-Knopf zentriert auf den Helden`, c1.ok, c1.text);
  await cross.click();
  await p1.waitForTimeout(1500);
  const c2 = await centered(p1, g1);
  check(`${tag} Zweiter Klick auf den Kamera-Knopf: Held bleibt in der Mitte`, c2.ok, c2.text);
  await p1.mouse.move(viewport.width / 2, 2);
  await p1.waitForTimeout(900);
  check(`${tag} Rand-Scrollen am freien Kartenrand geht weiter`, !(await centered(p1, g1)).ok);
  await p1.close();

  // 2. Sektorknöpfe: gesperrte Sektoren lassen die Karte stehen und nennen den Grund, "Grenzland" führt zum Helden zurück.
  const p2 = await open(g1);
  const zone = (id: string) => p2.locator(`[data-zone-id="${id}"]`);
  for (const id of ["sektor_muenster", "alien_frontier"]) {
    // Gesperrter Knopf: echter Mausklick auf seine Mitte (locator.click() wartet sonst auf "enabled").
    const box = (await zone(id).boundingBox())!;
    await p2.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
    await p2.waitForTimeout(1200);
    const reason = await p2.getByText(/noch nicht bereisbar/).count();
    if (SHOTS) await p2.screenshot({ path: join(SHOTS, `${id}-${tag}.png`) });
    check(`${tag} ${id}: gesperrt mit sichtbarem Grund, Grenzland bleibt gewählt`,
      reason > 0 && (await zone(id).getAttribute("aria-disabled")) === "true" && (await zone("kronmark_moor").getAttribute("aria-pressed")) === "true");
    await p2.waitForTimeout(2300);
    const c = await centered(p2, g1);
    check(`${tag} ${id}: Karte bleibt beim Helden`, c.ok, c.text);
  }
  await pan(p2);
  await zone("kronmark_moor").click();
  await p2.waitForTimeout(1500);
  const cz = await centered(p2, g1);
  check(`${tag} Knopf "Grenzland" setzt die Kamera auf den Helden`, cz.ok, cz.text);
  await p2.close();

  check(`${tag} 0 Konsolen- und Netzwerkfehler`, errors.length === 0, errors.slice(0, 4).join(" | "));
}
await browser.close();
server.close();
console.log(`\nBrowser-Summary: ${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
