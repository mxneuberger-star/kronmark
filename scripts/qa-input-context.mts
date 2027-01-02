// Paket B1/B2: echter Browser-Test der Tastatursteuerung gegen den Pages-Build (dist-pages).
// Aufruf: npx vite build --config vite.pages.config.ts && npx tsx scripts/qa-input-context.mts [Screenshot-Ordner]
import { createServer } from "node:http";
import { existsSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { extname, join, normalize } from "node:path";
import { chromium, type Page } from "playwright";
import { marchStep, getCampaignState, CRISIS_EVENTS, deserializeSave, newGame, serializeSave, startGame, type CombatSummary, type Game } from "../src/game/engine";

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
const summary: CombatSummary = {
  battleId: "qa", victor: "player", enemyName: "Wegelagerer", playerLosses: [], enemyLosses: [],
  xpGained: 10, leveledUp: false, loot: { gold: 100 }, turnCount: 2,
};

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
  const raw = await p.evaluate(() => localStorage.getItem("kronmark-v2"));
  const g = deserializeSave(raw ?? "") as unknown as Game & { game?: Game };
  const s = (g?.game ?? g) as Game;
  const h = s.players[0].hero;
  return { day: s.day, pos: `${h.x},${h.y}`, debug: s.debug, mode: s.mode };
};

for (const viewport of [{ width: 1920, height: 1080 }, { width: 1366, height: 768 }]) {
  const tag = `${viewport.width}x${viewport.height}`;
  const errors: string[] = [];
  const open = async (g: Game, waitHud = true) => {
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
    if (waitHud) await page.getByTestId("hud-hero-sheet-btn").waitFor();
    await page.waitForTimeout(700);
    const skip = page.getByTestId("act1-prologue-skip");
    if (await skip.isVisible().catch(() => false)) await skip.click();
    await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
    return page;
  };
  const sheet = (p: Page) => p.getByTestId("hero-sheet-modal");

  const page = await open(baseGame());
  const press = (k: string) => page.keyboard.press(k);
  const start = await read(page);

  await press("h");
  await sheet(page).waitFor();
  for (const k of ["ArrowRight", "ArrowRight", "ArrowDown", "Shift+ArrowRight", "Shift+ArrowDown"]) await press(k);
  const afterArrows = await read(page);
  check(`${tag} Heldenbogen offen: Pfeiltasten bewegen den Helden nicht`, afterArrows.pos === start.pos && afterArrows.mode === "map", JSON.stringify([start, afterArrows]));

  const inside = async () => page.evaluate(() => !!document.querySelector('[data-testid="hero-sheet-modal"]')?.contains(document.activeElement));
  let trapped = true;
  for (let i = 0; i < 60; i++) { await press("Tab"); if (!(await inside())) { trapped = false; break; } }
  await press("Shift+Tab");
  check(`${tag} Heldenbogen offen: Tab und Umschalt+Tab bleiben im Fenster`, trapped && (await inside()));
  if (SHOTS) { mkdirSync(SHOTS, { recursive: true }); await page.screenshot({ path: join(SHOTS, `fokus-${tag}.png`) }); }
  await press("h");
  check(`${tag} H schließt den Heldenbogen wieder`, (await sheet(page).count()) === 0);

  await press("Control+c");
  await page.waitForTimeout(200);
  check(`${tag} Strg+C öffnet nicht den Kronrat`, (await page.getByText("3×3-Kronrat ·").count()) === 0);
  if (await page.getByText("3×3-Kronrat ·").count()) await press("c");

  const dbg = (await read(page)).debug;
  await press("F1");
  check(`${tag} F1 schaltet keinen Entwicklermodus um`, (await read(page)).debug === dbg);

  const before = await read(page);
  let moved = false;
  for (const k of ["ArrowRight", "ArrowDown", "ArrowLeft", "ArrowUp"]) { await press("Shift+" + k); if ((await read(page)).pos !== before.pos) { moved = true; break; } }
  check(`${tag} Auf der Karte bewegt Umschalt+Pfeil den Helden`, moved);
  // Knopf nach Mausklick noch fokussiert: Enter beendet genau den Tag und öffnet nicht erneut das Fenster.
  await page.getByTestId("hud-hero-sheet-btn").click();
  await sheet(page).waitFor();
  await press("Escape");
  const d1 = (await read(page)).day;
  await press("Enter");
  // Erst ziehen die anderen Figuren sichtbar, dann gilt der neue Tag.
  await page.getByTestId("npc-show").waitFor({ state: "detached", timeout: 20000 });
  const d2 = (await read(page)).day;
  check(`${tag} Enter nach geschlossenem Fenster: genau ein Tag, Fenster bleibt zu`, d2 === d1 + 1 && (await sheet(page).count()) === 0, JSON.stringify([d1, d2, await sheet(page).count()]));
  await page.close();

  // Eigene Seiten, damit ein Fehlschlag keine Folgefehler auslöst.
  const pHeld = await open(baseGame());
  const day0 = (await read(pHeld)).day;
  await pHeld.evaluate(() => {
    for (let i = 0; i < 4; i++) window.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", repeat: true, bubbles: true }));
  });
  check(`${tag} Gehaltene Enter-Taste beendet keine weiteren Tage`, (await read(pHeld)).day === day0, String((await read(pHeld)).day));
  await pHeld.close();

  const pTab = await open(baseGame());
  const stopped = await pTab.evaluate(() => ["Tab", "F1", "F3"].map((key) => {
    const ev = new KeyboardEvent("keydown", { key, repeat: true, bubbles: true, cancelable: true });
    window.dispatchEvent(ev);
    return ev.defaultPrevented;
  }));
  check(`${tag} Gehaltenes Tab und F1/F3 erreichen den Browser nicht`, stopped.every(Boolean), JSON.stringify(stopped));
  await pTab.close();

  const crisis = baseGame();
  crisis.activeCrisisEvent = Object.keys(CRISIS_EVENTS)[0] as Game["activeCrisisEvent"];
  const crisisOpen = async (p: Page) => {
    await p.waitForTimeout(250);
    const g = deserializeSave((await p.evaluate(() => localStorage.getItem("kronmark-v2"))) ?? "") as unknown as Game & { game?: Game };
    return !!((g?.game ?? g) as Game).activeCrisisEvent;
  };
  const pCr = await open(crisis);
  await pCr.keyboard.press("Escape");
  await pCr.getByTestId("kronmark-main-menu").waitFor();
  for (const k of ["1", "2", "3"]) await pCr.keyboard.press(k);
  check(`${tag} Hauptmenü über der Krise: 1–3 entscheidet nichts verdeckt`, await crisisOpen(pCr));
  await pCr.keyboard.press("Escape");
  for (const k of ["1", "2", "3"]) await pCr.keyboard.press(k);
  check(`${tag} Krise sichtbar: 1–3 entscheidet`, !(await crisisOpen(pCr)));
  await pCr.close();

  const withSummary = baseGame();
  withSummary.lastCombatSummary = summary;
  const p2 = await open(withSummary);
  const s0 = await read(p2);
  await p2.keyboard.press("Enter");
  const s1 = await read(p2);
  check(`${tag} Kampfauswertung: Enter schließt nur die Auswertung, der Tag läuft weiter`, s1.day === s0.day, JSON.stringify([s0, s1]));
  await p2.close();
  const p3 = await open(withSummary);
  await p3.keyboard.press("Escape");
  await p3.waitForTimeout(250);
  check(`${tag} Kampfauswertung: Esc öffnet nicht zusätzlich das Hauptmenü`, (await p3.getByTestId("kronmark-main-menu").count()) === 0);
  await p3.close();

  const coop = startGame(newGame(3, "off", 36, "kronmark", { gameMode: "coop" }));
  coop.mode = "handoff";
  coop.activeCrisisEvent = crisis.activeCrisisEvent;
  const pCo = await open(coop, false);
  await pCo.keyboard.press("Enter");
  check(`${tag} Koop-Übergabe mit anstehender Krise: Enter übernimmt den Zug`, (await read(pCo)).mode === "map");
  await pCo.close();

  // B3: Ein Pfeil bewegt nur die Karte, Umschalt+Pfeil den Helden.
  const p4 = await open(baseGame());
  const b3 = await read(p4);
  const cam = () => p4.evaluate("window.__kronmarkOverworld3d.getStats().camera") as Promise<{ x: number; y: number }>;
  for (const [k, axis, sign] of [["ArrowRight", "x", -1], ["ArrowDown", "y", -1], ["ArrowLeft", "x", 1], ["ArrowUp", "y", 1]] as const) {
    const c0 = await cam();
    await p4.keyboard.press(k, { delay: 300 });
    const c1 = await cam();
    check(`${tag} ${k} schiebt die Karte`, (c1[axis] - c0[axis]) * sign > 30, JSON.stringify([c0, c1]));
  }
  check(`${tag} Pfeiltasten bewegen den Helden nicht`, (await read(p4)).pos === b3.pos);
  // Umschalt erst während des Schwenks gedrückt: Die Wiederholung der gehaltenen Taste darf den Helden nicht loslaufen lassen.
  await p4.keyboard.down("ArrowRight");
  await p4.keyboard.down("Shift");
  for (let i = 0; i < 4; i++) await p4.keyboard.down("ArrowRight");
  await p4.keyboard.up("Shift");
  check(`${tag} Umschalt während des Schwenks: Held bleibt stehen`, (await read(p4)).pos === b3.pos, (await read(p4)).pos);
  // Fenster verliert den Fokus, das Loslassen kommt nie an: Die Karte darf nicht weiterlaufen.
  await p4.evaluate(() => window.dispatchEvent(new Event("blur")));
  const still = await cam();
  await p4.waitForTimeout(400);
  check(`${tag} Fensterwechsel stoppt die Karte`, JSON.stringify(await cam()) === JSON.stringify(still));
  await p4.keyboard.up("ArrowRight");
  let marched = false;
  for (const k of ["ArrowRight", "ArrowDown", "ArrowLeft", "ArrowUp"]) { await p4.keyboard.press("Shift+" + k); if ((await read(p4)).pos !== b3.pos) { marched = true; break; } }
  check(`${tag} Umschalt+Pfeil bewegt den Helden`, marched);
  await p4.close();

  // Klick auf ein fernes Feld: Der Held reitet genau bis zum heutigen Halt auf dem gezeigten Weg, statt stehen zu bleiben.
  const rideGame = baseGame();
  const rider = rideGame.players[0].hero;
  rider.mp = 4;
  const goal = rideGame.terrain.map((_, i) => ({ x: i % rideGame.w, y: Math.floor(i / rideGame.w) }))
    .find((q) => ["grass", "forest"].includes(rideGame.terrain[q.y * rideGame.w + q.x]) && Math.abs(q.x - rider.x) + Math.abs(q.y - rider.y) > 9 && !rideGame.towns.some((t) => t.x === q.x && t.y === q.y) && marchStep(rideGame, q.x, q.y))!;
  const halt = marchStep(rideGame, goal.x, goal.y)!;
  const p5Ride = await open(rideGame);
  await p5Ride.evaluate(([x, y]) => (window as unknown as { __kronmarkOverworld3d: { centerOnTile(x: number, y: number): void } }).__kronmarkOverworld3d.centerOnTile(x, y), [goal.x, goal.y]);
  await p5Ride.waitForTimeout(1500);
  await p5Ride.mouse.click(viewport.width / 2, viewport.height / 2);
  const rodeTo = (await read(p5Ride)).pos;
  check(`${tag} Klick auf ein fernes Feld: Held reitet bis zum heutigen Halt`, rodeTo === `${halt.x},${halt.y}` && rodeTo !== `${rider.x},${rider.y}`, JSON.stringify({ rodeTo, halt, goal }));
  await p5Ride.close();

  // B5: Rekrutieren neben der Stadt mit einem Klick, aus der Ferne mit sichtbarem Grund gesperrt.
  const nearGame = baseGame();
  const town = nearGame.towns.find((t) => t.owner === 0)!;
  town.buildings = [...new Set([...town.buildings, "barracks" as const])];
  town.pool.pike = 12;
  nearGame.players[0].hero.x = town.x;
  nearGame.players[0].hero.y = town.y;
  nearGame.players[0].resources = { ...nearGame.players[0].resources, gold: 20000, wood: 50, ore: 50 };
  const openArmy = async (g: Game) => {
    const p = await open(g);
    await p.getByRole("button", { name: "Stadt", exact: true }).first().click();
    await p.getByRole("button", { name: /Heer|Armee|Truppen/ }).first().click();
    await p.getByTestId("hire-pike").waitFor();
    return p;
  };
  const p5 = await openArmy(nearGame);
  if (SHOTS) await p5.screenshot({ path: join(SHOTS, `rekrutieren-${tag}.png`) });
  const pikes = async (p: Page) => {
    await p.waitForTimeout(250);
    const g = deserializeSave((await p.evaluate(() => localStorage.getItem("kronmark-v2"))) ?? "") as unknown as Game & { game?: Game };
    return ((g?.game ?? g) as Game).players[0].hero.army.filter((s) => s.unitId === "pike").reduce((n, s) => n + s.count, 0);
  };
  const n0 = await pikes(p5);
  await p5.getByTestId("hire-all-pike").click();
  const n1 = await pikes(p5);
  check(`${tag} Alle Piken mit einem Klick rekrutiert`, n1 === n0 + 12, JSON.stringify([n0, n1]));
  await p5.close();
  const farGame = baseGame();
  const farTown = farGame.towns.find((t) => t.owner === 0)!;
  farTown.buildings = [...new Set([...farTown.buildings, "barracks" as const])];
  farTown.pool.pike = 12;
  const p6 = await openArmy(farGame);
  check(`${tag} Held weit weg: Rekrutieren gesperrt und Grund sichtbar`,
    (await p6.getByTestId("hire-pike").isDisabled()) && (await p6.getByText("Der Held muss neben der Stadt stehen.").count()) > 0);
  if (SHOTS) await p6.screenshot({ path: join(SHOTS, `rekrutieren-fern-${tag}.png`) });
  await p6.close();

  // P-05: Der Rat „Reite zurück“ hat einen Knopf, der den Helden wirklich in die Festung bringt.
  farGame.campaign = { ...getCampaignState(farGame), pendingAct: null };
  farGame.mines[0].owner = 0;
  farGame.players[0].resources = { ...farGame.players[0].resources, gold: 20000, wood: 50, ore: 50 };
  farTown.buildings = [...new Set([...farTown.buildings, "watch" as const])];
  // Erster Kampf und erster Tag sind vorbei, damit auch in den „Ersten Schritten“ das Anwerben dran ist.
  farGame.combatSeq = 1;
  farGame.day = 2;
  farGame.story = { picks: {}, lastDay: 2 };
  const p7 = await open(farGame);
  await p7.getByTestId("hud-goal-ride").click();
  await p7.getByTestId("hud-goal").waitFor({ state: "detached" }).catch(() => undefined);
  const rode = await read(p7);
  check(`${tag} Hinreiten: Held kommt in der Festung an, sie öffnet sich`, rode.mode === "town" && rode.pos === `${farTown.x},${farTown.y}`, JSON.stringify(rode));
  await p7.close();

  // Gehaltenes Enter auf „Zug beenden“ beendet nur einen Tag.
  const p8 = await open(baseGame());
  const dayBefore = (await read(p8)).day;
  await p8.getByRole("button", { name: /Zug beenden/i }).focus();
  for (let i = 0; i < 5; i++) { await p8.keyboard.down("Enter"); await p8.waitForTimeout(120); }
  await p8.keyboard.up("Enter");
  await p8.waitForTimeout(1200);
  const dayAfter = (await read(p8)).day;
  check(`${tag} Gehaltenes Enter auf „Zug beenden“ beendet genau einen Tag`, dayAfter === dayBefore + 1, JSON.stringify([dayBefore, dayAfter]));
  await p8.close();
  check(`${tag} 0 Konsolen- und Netzwerkfehler`, errors.length === 0, errors.slice(0, 4).join(" | "));
}
await browser.close();
server.close();
console.log(`\nBrowser-Summary: ${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
