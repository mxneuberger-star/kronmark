// Weltkarte im echten Browser: Kamera, Sektorknöpfe, Klickziele und Hinweise gegen den Pages-Build (dist-pages).
// Aufruf: npx vite build --config vite.pages.config.ts && npx tsx scripts/qa-overworld.mts [Screenshot-Ordner]
import { createServer } from "node:http";
import { existsSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { extname, join, normalize } from "node:path";
import { chromium, type Page } from "playwright";
import { cameraOn, iso, setViewZoom } from "../src/game/draw";
import { battleOutlookPreview, courtLevyWarning, deserializeSave, inSight, newGame, npcAlertsFor, serializeSave, startGame, syncSupplyRoutes, terrainAt, type Game } from "../src/game/engine";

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

// KM_VIEWPORT=1920 oder 1366 prüft nur eine Größe (das Gate startet beide parallel). Ohne Angabe laufen beide.
const viewports = [{ width: 1920, height: 1080 }, { width: 1366, height: 768 }].filter((v) => !process.env.KM_VIEWPORT || String(v.width) === process.env.KM_VIEWPORT);
if (!viewports.length) throw new Error(`KM_VIEWPORT unbekannt: ${process.env.KM_VIEWPORT}`);
for (const viewport of viewports) {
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
    // Eine eingeblendete Meldung verdeckt den Hinweis bis zu 3,2 s.
    for (let i = 0; i < 14 && !(await hoverText(p)); i++) await p.waitForTimeout(250);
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

  // 3. Klickziele: Der sichtbare Körper wählt das Feld der Figur, nicht das Feld dahinter.
  const intent = (p: Page) => p.evaluate(() => document.querySelector<HTMLCanvasElement>("canvas[data-intent]")?.dataset.intent ?? "");
  const g3 = baseGame();
  const { x: hx, y: hy } = g3.players[0].hero;
  g3.monsters = [
    { x: hx + 2, y: hy, name: "Vordermann", army: [{ unitId: "bandit", count: 3 }] },
    { x: hx + 1, y: hy - 1, name: "Hintermann", army: [{ unitId: "ogre", count: 1 }] },
    { x: hx - 8, y: hy + 8, name: "Nebelgegner", army: [{ unitId: "ogre", count: 1 }] },
  ];
  g3.chests = [{ x: hx + 2, y: hy - 3, gold: 500 }];
  g3.merchants = [{ id: "qa-wagen", name: "Wagen", x: hx - 1, y: hy + 3, stock: ["sword"], discountPct: 10 }];
  // Unerkundeter Streifen rechts; dort steht ein weiterer Gegner.
  for (let y = 0; y < g3.h; y++) for (let x = 0; x < g3.w; x++) if (x - y > hx - hy + 14) g3.seen[0][y * g3.w + x] = false;
  g3.monsters.push({ x: hx + 8, y: hy - 8, name: "Schattengegner", army: [{ unitId: "ogre", count: 1 }] });
  g3.monsters.find((m) => m.x === hx + 2 && m.y === hy)!.rebelTownId = g3.towns.find((t) => t.owner === 0)!.id;
  if (inSight(g3, hx - 8, hy + 8)) throw new Error("Aufbau: Nebelgegner muss ausser Sicht stehen");
  // Eine ruhige Versorgungsroute reicht bis zum Vordermann.
  g3.mines = [{ x: hx + 5, y: hy + 3, resource: "ore", yield: 2, owner: 0 }] as Game["mines"];
  // So weit draußen findet die Wegsuche keine Straße, darum steht der Weg hier fest.
  for (const r of syncSupplyRoutes(g3)) Object.assign(r, { unbrokenDays: 2, path: [{ x: r.mineX, y: r.mineY }, g3.towns.find((t) => t.id === r.townId)!].map(({ x, y }) => ({ x, y })) });
  const p3 = await open(g3);
  if (SHOTS) await p3.screenshot({ path: join(SHOTS, `klickziele-${tag}.png`) });
  const targets: Array<[string, number, number, number, string]> = [
    ["Gegner", hx + 2, hy, 0.8, "attack"], ["Truhe", hx + 2, hy - 3, 0.62, "enter"], ["Wagen", hx - 1, hy + 3, 0.7, "enter"],
  ];
  // Beim Zeigen leuchtet der Umriss des Orts, nicht nur ein Ring am Boden: goldene Bildpunkte oberhalb des Fußpunkts zählen.
  {
    const q = at(g3, hx + 5, hy + 3);
    const gold = () => p3.evaluate(([x, y]) => {
      const c = document.querySelector<HTMLCanvasElement>("canvas[data-intent]")!, k = c.width / c.clientWidth;
      const d = c.getContext("2d")!.getImageData((x - 90) * k, (y - 130) * k, 180 * k, 95 * k).data;
      let n = 0;
      for (let i = 0; i < d.length; i += 4) if (d[i] > 235 && Math.abs(d[i + 1] - 194) < 24 && d[i + 2] < 135) n++;
      return n;
    }, [q.x, q.y]);
    await hover(p3, at(g3, hx, hy + 2));
    const before = await gold();
    const text = await hover(p3, at(g3, hx + 5, hy + 3, 0.5));
    const lit = await gold();
    if (SHOTS) await p3.screenshot({ path: join(SHOTS, `mine-zeigen-${tag}.png`) });
    check(`${tag} Mine: Beim Zeigen leuchtet der Umriss des Bilds`, text.includes(` ${hx + 5},${hy + 3} `) && lit > before + 150, JSON.stringify({ before, lit, text }));
  }
  for (const [name, x, y, up, want] of targets) {
    const text = await hover(p3, at(g3, x, y, up));
    const got = await intent(p3);
    check(`${tag} ${name}: Zeiger auf dem Körper nennt das Feld der Figur`, text.includes(` ${x},${y} `) && got === want, `${text} [${got}]`);
  }
  // Aufständische: Der Hinweis nennt schon vor dem Angriff, welche Festung der Sieg beruhigt.
  const rebels = await hover(p3, at(g3, hx + 2, hy, 0.8));
  check(`${tag} Hinweis nennt die Ordnung nach dem Sieg`, rebels.includes(`Sieg: Ordnung in ${g3.towns.find((t) => t.owner === 0)!.name} +20`), rebels);
  const says = battleOutlookPreview(g3, hx + 2, hy)?.summaryDe;
  check(`${tag} Lagebericht nennt den Ausgang des Schnellkampfs`, !!says && rebels.includes(`Schnellkampf jetzt: ${says}`), rebels);
  check(`${tag} Lagebericht nennt den Nachschub`, rebels.includes("Nachschub: +1 Moral"), rebels);
  if (SHOTS) await p3.screenshot({ path: `${SHOTS}/lagebericht-${viewport.width}.png` });
  // Kopf des Vordermanns liegt auf dem Fußpunkt des Hintermanns: Die vordere Figur gewinnt.
  const front = await hover(p3, at(g3, hx + 2, hy, 0.95));
  check(`${tag} Überlappung: vorderste Figur gewinnt`, front.includes("Vordermann"), front);
  const back = await hover(p3, at(g3, hx + 1, hy - 1, 0.8));
  check(`${tag} Überlappung: sichtbarer Teil der hinteren Figur bleibt wählbar`, back.includes("Hintermann"), back);
  // Freies Feld direkt hinter dem Wagen: links und rechts neben dem Bild wählbar.
  for (const side of [-0.42, 0.42]) {
    const text = await hover(p3, at(g3, hx - 2, hy + 2, 0, side));
    check(`${tag} Freies Feld hinter dem Wagen bleibt wählbar (${side < 0 ? "links" : "rechts"})`, text.includes(` ${hx - 2},${hy + 2} `), text);
  }
  const behindHero = await hover(p3, at(g3, hx - 1, hy - 1));
  check(`${tag} Freies Feld hinter dem Helden bleibt wählbar`, behindHero.includes(` ${hx - 1},${hy - 1} `), behindHero);
  // Zoom-Tasten: − verkleinert, 0 stellt zurück; der Held bleibt dabei zentrierbar.
  for (let i = 0; i < 4; i++) await p3.keyboard.press("-");
  await p3.keyboard.press("Home");
  await p3.waitForTimeout(1300);
  const keyZoom = await hover(p3, at(g3, hx - 2, hy + 2, 0, 0.42, 1.42 * 0.92 ** 4));
  check(`${tag} Taste − zoomt heraus`, keyZoom.includes(` ${hx - 2},${hy + 2} `), keyZoom);
  await p3.keyboard.press("0");
  await p3.keyboard.press("Home");
  await p3.waitForTimeout(1300);
  const keyReset = await hover(p3, at(g3, hx - 2, hy + 2, 0, 0.42));
  check(`${tag} Taste 0 stellt den Zoom zurück`, keyReset.includes(` ${hx - 2},${hy + 2} `), keyReset);
  // Nebel: weit herauszoomen, dann den Helden zentrieren.
  let zoom = 1.42;
  await p3.mouse.move(viewport.width / 2, viewport.height / 2);
  while (zoom > 0.65) { await p3.mouse.wheel(0, 100); zoom = Math.max(0.65, zoom * 0.92); await p3.waitForTimeout(40); }
  await p3.keyboard.press("Home");
  await p3.waitForTimeout(1300);
  // Erkundet, aber ausser Sicht: warten, bis der Hinweis wirklich dieses Feld nennt (sonst prüfte der Test alten Text).
  let foggy = "";
  for (let i = 0; i < 12 && !foggy.includes(` ${hx - 8},${hy + 8} `); i++) foggy = await hover(p3, at(g3, hx - 8, hy + 8, 0, 0, zoom));
  check(`${tag} Ausser Sicht: Hinweis nennt das Feld, aber keinen Gegner`,
    foggy.includes(` ${hx - 8},${hy + 8} `) && !/gegner|Macht/i.test(foggy) && (await intent(p3)) !== "attack", foggy);
  let leak = "";
  for (const up of [0, 0.6, 0.9]) {
    const text = await hover(p3, at(g3, hx + 8, hy - 8, up, 0, zoom));
    if (/gegner|Macht/i.test(text) || (await intent(p3)) === "attack") leak += `${up}: ${text} [${await intent(p3)}] `;
  }
  const hero3 = await hover(p3, at(g3, hx, hy, 0, 0, zoom));
  if (SHOTS) await p3.screenshot({ path: join(SHOTS, `nebel-${tag}.png`) });
  check(`${tag} Unerkundet: Zeiger und Hinweis verraten keinen Gegner`, leak === "" && hero3.includes(` ${hx},${hy} `), leak + "| " + hero3);
  await p3.close();
  // Klick (nicht nur Zeigen) auf den Körper führt zur Figur.
  const p3b = await open(g3);
  const chest = at(g3, hx + 2, hy - 3, 0.62);
  await p3b.mouse.click(chest.x, chest.y);
  await p3b.waitForTimeout(1500);
  const after = await read(p3b);
  check(`${tag} Klick auf den Truhenkörper öffnet die Truhe`, after.chests.length === 0, JSON.stringify([after.players[0].hero.x - hx, after.players[0].hero.y - hy]));
  await p3b.close();
  const p3c = await open(g3);
  const foe = at(g3, hx + 2, hy, 0.8);
  await p3c.mouse.click(foe.x, foe.y);
  await p3c.waitForTimeout(1500);
  check(`${tag} Klick auf den Gegnerkörper beginnt den Kampf`, (await read(p3c)).mode === "combat");
  await p3c.close();

  // 3d. Anmarsch: Der Held läuft sichtbar zum Gegner, erst dann beginnt der Kampf. Ein weiterer Klick kürzt ab.
  const g3d = baseGame();
  const h3d = g3d.players[0].hero;
  g3d.monsters = [{ x: h3d.x + 3, y: h3d.y, name: "Lager", army: [{ unitId: "bandit", count: 3 }] }];
  const inFight = (p: Page) => p.evaluate(() => { const s = localStorage.getItem("kronmark-v2") ?? ""; return s.includes('"mode":"combat"') || !document.querySelector('[data-testid="hud-hero-sheet-btn"]'); });
  const march = async (skip: boolean) => {
    const p = await open(g3d);
    const q = at(g3d, h3d.x + 3, h3d.y, 0.8);
    const t0 = Date.now();
    await p.mouse.click(q.x, q.y);
    await p.waitForTimeout(150);
    const early = await inFight(p);
    if (skip) await p.mouse.click(q.x, q.y);
    else if (SHOTS) await p.screenshot({ path: join(SHOTS, `anmarsch-${tag}.png`) });
    let ms = -1;
    for (let i = 0; i < 100 && ms < 0; i++) { if (await inFight(p)) ms = Date.now() - t0; else await p.waitForTimeout(40); }
    const mode = (await read(p)).mode;
    await p.close();
    return { early, ms, mode };
  };
  const walked = await march(false);
  check(`${tag} Anmarsch: Der Held läuft erst zum Gegner, dann beginnt der Kampf`, !walked.early && walked.ms > 300 && walked.mode === "combat", JSON.stringify(walked));
  const cut = await march(true);
  check(`${tag} Anmarsch: Ein weiterer Klick kürzt den Weg ab`, cut.ms > 0 && cut.mode === "combat", JSON.stringify(cut));

  // Eine Taste während des Laufs öffnet keine Tafel und kein Menü: Sie beendet den Lauf, der Zug geht nie verloren.
  for (const key of ["w", "Escape"]) {
    const p = await open(g3d);
    const q = at(g3d, h3d.x + 3, h3d.y, 0.8);
    await p.mouse.click(q.x, q.y);
    await p.getByTestId("hero-march").waitFor({ timeout: 2000 });
    await p.keyboard.press(key);
    await p.waitForTimeout(400);
    const open2 = await p.locator('[role="dialog"]:visible').count();
    const g = await read(p);
    check(`${tag} Anmarsch: Taste ${key} beendet den Lauf, der Kampf beginnt, nichts anderes öffnet sich`, g.mode === "combat" && g.players[0].hero.x === h3d.x + 2 && open2 === 0, JSON.stringify({ mode: g.mode, x: g.players[0].hero.x - h3d.x, open2 }));
    await p.close();
  }

  /** Vergleicht den stückweise nachgemalten Kartengrund mit einem ganz neu gemalten. */
  const groundSeam = async (p: Page) => {
    const clip = { x: 340, y: 60, width: viewport.width - 680, height: viewport.height - 260 };
    // Je drei Bilder: Was sich dazwischen von selbst bewegt (Held, Zielring, Vögel), gehört nicht zum Kartengrund.
    const shots = async () => {
      const out: string[] = [];
      for (let i = 0; i < 3; i++) {
        out.push((await p.screenshot({ clip })).toString("base64"));
        await p.waitForTimeout(450);
      }
      return out;
    };
    const live = await shots();
    // Eine andere Fenstergröße lässt den ganzen Grund in einem Stück neu malen, die Kamera bleibt stehen.
    await p.setViewportSize({ width: viewport.width, height: viewport.height + 40 });
    await p.waitForTimeout(900);
    await p.setViewportSize(viewport);
    await p.waitForTimeout(1500);
    const fresh = await shots();
    return p.evaluate(async (all) => {
      const px: Uint8ClampedArray[] = [];
      let w = 0;
      let h = 0;
      for (const src of all) {
        const img = new Image();
        img.src = `data:image/png;base64,${src}`;
        await img.decode();
        const c = document.createElement("canvas");
        w = c.width = Math.floor(img.width / 4);
        h = c.height = Math.floor(img.height / 4);
        const k = c.getContext("2d")!;
        k.drawImage(img, 0, 0, w, h);
        px.push(k.getImageData(0, 0, w, h).data);
      }
      const moving = new Uint8Array(w * h);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const i = (y * w + x) * 4;
        if (![[0, 1], [1, 2], [3, 4], [4, 5]].some(([a, b]) => Math.abs(px[a][i] - px[b][i]) + Math.abs(px[a][i + 1] - px[b][i + 1]) > 12)) continue;
        for (let v = Math.max(0, y - 2); v <= Math.min(h - 1, y + 2); v++) for (let u = Math.max(0, x - 2); u <= Math.min(w - 1, x + 2); u++) moving[v * w + u] = 1;
      }
      let still = 0;
      let off = 0;
      let haze = 0;
      for (let n = 0; n < moving.length; n++) if (!moving[n]) {
        const d = Math.abs(px[2][n * 4] - px[3][n * 4]) + Math.abs(px[2][n * 4 + 1] - px[3][n * 4 + 1]);
        still++;
        if (d > 60) off++;
        if (d > 30) haze++;
      }
      return { abweichend: off / still, schleier: haze / still, geprüft: still / moving.length };
    }, [...live, ...fresh]);
  };

  // 3g. Verschobener Kartengrund: Das weiterverwendete Bild mit nachgemalten Rändern gleicht einem ganz neu gemalten.
  {
    const p = await open(g3d);
    // Umschalt+Pfeil schiebt nur die Karte. Der erste Weg lädt die Bilder der Gegend (das malt alles neu),
    // der Rückweg danach verwendet nur noch das verschobene Bild mit nachgemalten Rändern.
    await p.keyboard.down("Shift");
    for (const [key, ms] of [["ArrowRight", 3500], ["ArrowDown", 2000], ["", 2500], ["ArrowLeft", 1800], ["ArrowUp", 900]] as const) {
      if (key) await p.keyboard.down(key);
      await p.waitForTimeout(ms);
      if (key) await p.keyboard.up(key);
    }
    await p.keyboard.up("Shift");
    await p.waitForTimeout(1500);
    const seam = await groundSeam(p);
    if (SHOTS) await p.screenshot({ path: join(SHOTS, `verschoben-${tag}.png`) });
    check(`${tag} Verschobene Karte ohne Lücken und Nähte`, seam.abweichend < 0.01 && seam.geprüft > 0.6, JSON.stringify(seam));
    await p.close();
  }

  // 3i. Marsch ins Unbekannte: Nur das neu aufgedeckte Gebiet wird gemalt, das Ergebnis gleicht einem ganz neuen Bild.
  {
    const g = baseGame();
    const h = g.players[0].hero;
    // Verdeckt ist nur der Wald unter dem Helden (Wiese sähe auch falsch gemalt gleich aus): Die Bilder der Gegend sind dann schon geladen, sonst malt jedes neue Bild alles neu.
    g.seen[0] = g.seen[0].map((_, i) => { const dx = (i % g.w) - h.x, dy = Math.floor(i / g.w) - h.y; return !(dx >= -3 && dx <= 7 && dy >= 2 && dy <= 9); });
    const p = await open(g);
    for (const key of ["ArrowDown", "ArrowRight"]) { await p.keyboard.press(key); await p.waitForTimeout(900); }
    await p.waitForTimeout(1500);
    const now = await read(p);
    const seam = await groundSeam(p);
    if (SHOTS) await p.screenshot({ path: join(SHOTS, `aufgedeckt-${tag}.png`) });
    check(`${tag} Neu aufgedecktes Gebiet ohne Lücken und Nähte`, now.seen[0].filter(Boolean).length > g.seen[0].filter(Boolean).length + 10 && seam.abweichend < 0.01 && seam.geprüft > 0.6, JSON.stringify(seam));
    await p.close();
  }

  // 3j. Ritt durch bekanntes Land: Der Boden bleibt, aber der Schleier über nicht sichtbarem Land muss mitwandern.
  {
    const g = baseGame();
    const p = await open(g);
    for (let i = 0; i < 4; i++) { await p.keyboard.press("ArrowDown"); await p.waitForTimeout(700); }
    await p.waitForTimeout(1500);
    const now = await read(p);
    const seam = await groundSeam(p);
    if (SHOTS) await p.screenshot({ path: join(SHOTS, `schleier-${tag}.png`) });
    check(`${tag} Schleier wandert beim Ritt durch bekanntes Land mit`, now.players[0].hero.y >= g.players[0].hero.y + 3 && seam.schleier < 0.02 && seam.geprüft > 0.6, JSON.stringify({ y: now.players[0].hero.y - g.players[0].hero.y, ...seam }));
    await p.close();
  }

  // 3k. Scrollen: Der Boden wird ohne viele breite Linien nachgemalt. Genau die hielten das Bild auf einer Radeon 610M je 80 bis 210 ms an.
  {
    const p = await open(baseGame());
    await p.evaluate(`window.qaWide = 0; window.qaBand = 0; { const s = CanvasRenderingContext2D.prototype.stroke, c = CanvasRenderingContext2D.prototype.clip;
      CanvasRenderingContext2D.prototype.stroke = function (...a) { if (!this.canvas.isConnected && this.canvas.width > 1500 && a.length && this.lineWidth > 12) window.qaWide++; return s.apply(this, a); };
      CanvasRenderingContext2D.prototype.clip = function (...a) { if (!this.canvas.isConnected && this.canvas.width > 1500 && !a.length) window.qaBand++; return c.apply(this, a); };
      window.qaTile = [0, 0]; const t = CanvasRenderingContext2D.prototype.createPattern;
      CanvasRenderingContext2D.prototype.createPattern = function (img, r) { const good = img instanceof HTMLCanvasElement && !img.getContext("2d").getContextAttributes().willReadFrequently; window.qaTile[good ? 0 : 1]++; return t.call(this, img, r); }; }`);
    await p.keyboard.down("Shift");
    await p.keyboard.down("ArrowRight");
    await p.waitForTimeout(2500);
    await p.keyboard.up("ArrowRight");
    await p.keyboard.up("Shift");
    const [wide, bands] = (await p.evaluate("[window.qaWide, window.qaBand]")) as number[];
    check(`${tag} Scrollen malt den Boden ohne breite Weichzeichner-Linien nach`, bands > 0 && wide === 0, `${wide} breite Linien in ${bands} Stücken`);
    // 3l. Ein Füllmuster aus einem Bild oder einer Fläche im Hauptspeicher holt das Ziel in jedem Bild von der Grafikkarte zurück (bis 220 ms).
    const [good, slow] = (await p.evaluate("window.qaTile")) as number[];
    check(`${tag} Füllmuster liegen auf der Grafikkarte`, good > 0 && slow === 0, `${good} schnell, ${slow} mit Rückholung`);
    await p.close();
  }

  // 3e. Wasser ist im Bild zu sehen: blaugrüne Bildpunkte auf Wasserfeldern, keine auf der Wiese.
  const gw = baseGame();
  const wet = (x: number, y: number) => x > 0 && y > 0 && x < gw.w && y < gw.h && terrainAt(gw, x, y) === "water";
  const lake = gw.terrain.map((_, i) => ({ x: i % gw.w, y: Math.floor(i / gw.w) })).find((q) => [-1, 0, 1].every((dy) => [-1, 0, 1].every((dx) => wet(q.x + dx, q.y + dy))) && q.x > 6 && q.y > 6)!;
  const share = async (g: Game, x: number, y: number) => {
    const p = await open(g);
    const q = at(g, x, y);
    const png = (await p.screenshot({ clip: { x: Math.round(q.x - 30), y: Math.round(q.y - 14), width: 60, height: 28 } })).toString("base64");
    const part = await p.evaluate(async (src) => {
      const img = new Image();
      img.src = `data:image/png;base64,${src}`;
      await img.decode();
      const c = document.createElement("canvas");
      c.width = img.width;
      c.height = img.height;
      const k = c.getContext("2d")!;
      k.drawImage(img, 0, 0);
      const d = k.getImageData(0, 0, c.width, c.height).data;
      let n = 0;
      for (let i = 0; i < d.length; i += 4) if (d[i + 2] > d[i] + 12) n++;
      return n / (d.length / 4);
    }, png);
    await p.close();
    return part;
  };
  const dry = await share(gw, gw.players[0].hero.x + 2, gw.players[0].hero.y - 1);
  // Der Held steht neben dem See, damit er die Probe nicht verdeckt.
  Object.assign(gw.players[0].hero, { x: lake.x - 3, y: lake.y });
  const seen = await share(gw, lake.x, lake.y);
  check(`${tag} Wasser ist auf der Karte zu sehen`, seen > 0.6 && dry < 0.1, JSON.stringify({ see: seen, wiese: dry }));

  // 3f. Zugende: Erst zieht der Händler sichtbar, dann gilt der neue Tag.
  const gn = baseGame();
  const hn = gn.players[0].hero;
  gn.merchants = [{ ...newGame(3, "off", 84, "kronmark", { gameMode: "solo" }).merchants![0], x: hn.x + 2, y: hn.y + 1 }];
  const night = async (skip: boolean) => {
    const p = await open(gn);
    // Im Browser mit Uhrzeit mitschreiben, damit langsame Bilder die Messung nicht verfälschen. Gespeichert wird erst, wenn der neue Tag gilt.
    await p.evaluate(`window.qaNight = []; window.qaSave = localStorage.getItem("kronmark-v2"); window.qaTimer = setInterval(() => window.qaNight.push([performance.now(), !!document.querySelector('[data-testid="npc-show"]'), localStorage.getItem("kronmark-v2") !== window.qaSave]), 50)`);
    const end = (await p.getByRole("button", { name: /Zug beenden/i }).first().boundingBox())!;
    const spot = [end.x + end.width / 2, end.y + end.height / 2] as const;
    // Ein versehentlicher Doppelklick überspringt nichts und beendet keinen zweiten Tag.
    await p.mouse.dblclick(...spot);
    await p.getByTestId("npc-show").waitFor({ timeout: 5000 });
    if (SHOTS && !skip) await p.waitForTimeout(350).then(() => p.screenshot({ path: join(SHOTS, `zugende-${tag}.png`) }));
    if (skip) {
      await p.waitForTimeout(500);
      await p.mouse.click(viewport.width / 2, viewport.height / 2);
    }
    await p.getByTestId("npc-show").waitFor({ state: "detached", timeout: 15000 });
    await p.waitForTimeout(400);
    const log = (await p.evaluate("clearInterval(window.qaTimer), window.qaNight")) as [number, boolean, boolean][];
    const g = await read(p);
    await p.close();
    const on = log.filter((r) => r[1]);
    return {
      ms: on.length ? Math.round(on[on.length - 1][0] - on[0][0]) : 0, early: on.slice(0, -1).some((r) => r[2]), saved: log[log.length - 1][2], day: g.day - gn.day,
      moved: g.merchants![0].x !== hn.x + 2 || g.merchants![0].y !== hn.y + 1, hero: g.players[0].hero.x === hn.x && g.players[0].hero.y === hn.y,
    };
  };
  const watched = await night(false);
  check(`${tag} Zugende: Der Händler zieht sichtbar, danach beginnt genau ein neuer Tag`, watched.ms > 450 && !watched.early && watched.saved && watched.day === 1 && watched.moved, JSON.stringify(watched));
  const skipped = await night(true);
  check(`${tag} Zugende: Ein Klick überspringt die Züge und tut sonst nichts`, skipped.day === 1 && skipped.moved && skipped.hero, JSON.stringify(skipped));

  // 3h. Bedrohung: Calder besetzt eine Mine. Kamera und Fahne zeigen den Ort, danach steht der Verlust zum Nachlesen auf der Karte.
  {
    const g = baseGame();
    const h = g.players[0].hero;
    g.day = 8;
    g.monsters = [];
    g.mines = [{ x: h.x + 7, y: h.y, resource: "ore", yield: 2, owner: 0 }];
    g.lord = { ...newGame(3, "foe", 84, "kronmark", { gameMode: "solo" }).lord!, x: h.x + 11, y: h.y };
    const p = await open(g);
    // An Tag 8 öffnet sich die Kampagne von selbst.
    await p.getByRole("dialog").getByRole("button", { name: "Schließen" }).first().click();
    await p.getByRole("button", { name: /Zug beenden/i }).first().click();
    const news = p.getByTestId("npc-show");
    await news.getByText("besetzt eine Erzgrube").waitFor({ timeout: 8000 });
    await p.waitForTimeout(600);
    if (SHOTS) await p.screenshot({ path: join(SHOTS, `ueberfall-${tag}.png`) });
    await news.waitFor({ state: "detached", timeout: 15000 });
    const box = p.getByTestId("npc-alerts");
    const text = (await box.isVisible()) ? await box.innerText() : "";
    if (SHOTS) await p.screenshot({ path: join(SHOTS, `ueberfall-danach-${tag}.png`) });
    check(`${tag} Überfall: Der Verlust steht nach den Zügen auf der Karte`, text.includes("besetzt eine Erzgrube") && text.includes("Zeigen"), text);
    await p.close();
  }

  // 4. Eigenes Feld des Helden.
  const p4 = await open(g1);
  const h4 = g1.players[0].hero;
  const own = await hover(p4, at(g1, h4.x, h4.y));
  if (SHOTS) await p4.screenshot({ path: join(SHOTS, `heldenfeld-${tag}.png`) });
  check(`${tag} Heldenfeld: Hinweis nennt den Helden und den Restmarsch`,
    own.includes(`Hier steht dein Held, noch ${Math.floor(h4.mp)} Marsch`) && !own.includes("nicht erreichbar"), own);
  await p4.close();

  // 5. Stadttor: Das Feld schräg vor dem Tor zählt nicht als neben der Stadt, erst das Stadtfeld oder ein Feld mit gemeinsamer Kante.
  const g5 = baseGame();
  const town = g5.towns.find((t) => t.owner === 0)!;
  town.buildings = [...new Set([...town.buildings, "barracks" as const])];
  town.pool.pike = 12;
  for (const [dx, dy, near] of [[1, 1, false], [1, 0, true], [0, 1, true], [0, 0, true]] as const) {
    g5.players[0].hero.x = town.x + dx;
    g5.players[0].hero.y = town.y + dy;
    const p5 = await open(g5);
    if (SHOTS) await p5.screenshot({ path: join(SHOTS, `stadt-${dx}-${dy}-${tag}.png`) });
    await p5.getByRole("button", { name: "Stadt", exact: true }).first().click();
    await p5.getByRole("button", { name: /Heer|Armee|Truppen/ }).first().click();
    await p5.getByTestId("hire-pike").waitFor();
    check(`${tag} Stadtabstand ${dx},${dy}: Rekrutieren ${near ? "offen" : "gesperrt"}`, (await p5.getByTestId("hire-pike").isEnabled()) === near);
    await p5.close();
  }

  // 6. Hofhaltung: Der Knopf "Zug beenden" nennt den Abzug vorher, bei leerer Kasse nichts. Koop prüft Spieler 1, der nur weitergibt.
  for (const [mode, gold] of [["solo", 60000], ["coop", 60000], ["solo", 5000]] as const) {
    const g6 = mode === "coop" ? startGame(newGame(3, "off", 84, "kronmark", { gameMode: "coop", coop: true })) : baseGame();
    g6.mode = "map";
    g6.day = 20;
    if (g6.campaign) g6.campaign.pendingAct = null;
    g6.players[0].resources.gold = gold;
    const want = courtLevyWarning(g6)?.split(" (")[0] ?? "";
    const p6 = await open(g6);
    const hint = p6.getByTestId("court-levy");
    const shown = (await hint.isVisible()) ? await hint.innerText() : "";
    if (SHOTS) await p6.screenshot({ path: join(SHOTS, `hofhaltung-${mode}-${gold}-${tag}.png`) });
    check(`${tag} Hofhaltung ${mode}, ${gold} Gold: ${gold > 20000 ? "Betrag steht" : "kein Hinweis"} am Knopf`,
      shown === want && /−\d+ Gold/.test(shown) === gold > 20000, `${shown} | ${want}`);
    await p6.close();
  }

  // 7. Streifzug: Die Warnung steht auf der Karte, "Zeigen" führt zur Mine, "Schließen" räumt sie weg. Ohne Streifzug steht nichts da.
  for (const raid of [true, false]) {
    const g7 = baseGame();
    const h7 = g7.players[0].hero;
    const at7 = { x: h7.x + 3, y: h7.y };
    g7.mines = [{ ...at7, resource: "ore", yield: 2, owner: 0 }];
    g7.towns.forEach((t) => { t.buildings = t.buildings.filter((b) => b !== "watch" && b !== "citadel"); });
    g7.monsters = [{ x: at7.x + 7, y: at7.y, name: "Wolfsrudel", army: [{ unitId: "wolf", count: 9 }], ...(raid ? { raid: { ...at7, home: { x: at7.x + 7, y: at7.y } } } : {}) }];
    const want = npcAlertsFor(g7, 0)[0]?.textDe ?? "";
    const p7 = await open(g7);
    const box = p7.getByTestId("npc-alerts");
    const text = (await box.isVisible()) ? await box.innerText() : "";
    if (SHOTS) await p7.screenshot({ path: join(SHOTS, `streifzug-${raid}-${tag}.png`) });
    check(`${tag} Streifzug ${raid ? "steht mit Ziel und Frist auf der Karte" : "fehlt, wenn keiner läuft"}`, raid ? want.includes("frühestens in 3 Nächten") && text.includes(want) : text === "" && want === "", `${text} | ${want}`);
    if (raid) {
      await box.getByRole("button", { name: "Zeigen" }).click();
      await p7.waitForTimeout(1500);
      const there = await hover(p7, at(g7, h7.x, h7.y));
      check(`${tag} Streifzug: "Zeigen" zentriert die Mine`, there.includes(` ${at7.x},${at7.y} `), there);
      await p7.getByTestId("npc-alerts-close").click();
      check(`${tag} Streifzug: "Schließen" räumt die Meldung weg`, !(await box.isVisible()));
    }
    await p7.close();
  }

  check(`${tag} 0 Konsolen- und Netzwerkfehler`, errors.length === 0, errors.slice(0, 4).join(" | "));
}
await browser.close();
server.close();
console.log(`\nBrowser-Summary: ${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
