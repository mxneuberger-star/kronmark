// Handy hoch und quer mit echten Fingerereignissen: Tippen, Ziehen, Zwei-Finger-Zoom, Trefferflächen, Fenster, Kampf (dist-pages).
// Aufruf: npx vite build --config vite.pages.config.ts && npx tsx scripts/qa-touch.mts [Screenshot-Ordner]
import { createServer } from "node:http";
import { existsSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { extname, join, normalize } from "node:path";
import { chromium, type Page } from "playwright";
import { cameraOn, iso, setViewZoom } from "../src/game/draw";
import { deserializeSave, newGame, reachable, serializeSave, startGame, tryMove, type Game } from "../src/game/engine";
import { realmLedger } from "../src/game/realmLedger";

const DIST = join(process.cwd(), "dist-pages");
const SHOTS = process.argv[2] ?? "";
if (SHOTS) mkdirSync(SHOTS, { recursive: true });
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
  g.day = 4; // nach dem Prolog von Tag 1
  return g;
}

/** Kampf neben dem Helden: Langbogen am Zug, Gegner noch nicht gezogen. */
function combatGame(): Game {
  const g = baseGame();
  const h = g.players[0].hero;
  const spot = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => ({ x: h.x + dx, y: h.y + dy }))
    .find((q) => !["water", "mountain"].includes(g.terrain[q.y * g.w + q.x]))!;
  g.chests = g.chests.filter((c) => c.x !== spot.x || c.y !== spot.y);
  g.mines = g.mines.filter((m) => m.x !== spot.x || m.y !== spot.y);
  g.monsters = [{ x: spot.x, y: spot.y, name: "Plünderer-Bande", army: [{ unitId: "bandit", count: 40 }] }] as Game["monsters"];
  h.army = [{ unitId: "bow", count: 12 }, { unitId: "pike", count: 30 }];
  h.mp = 20;
  const c = tryMove(g, spot.x, spot.y);
  if (c.mode !== "combat" || !c.combat) throw new Error("Kampf startet nicht: " + c.note);
  const units = c.combat.units;
  c.combat.order = units.map((_, i) => i).sort((a, b) => units[a].side - units[b].side || a - b);
  c.combat.cursor = 0;
  return c;
}

let passed = 0;
let failed = 0;
function check(name: string, ok: boolean, detail = "") {
  if (ok) passed++; else failed++;
  console.log(`${ok ? "PASS" : "FAIL"}: ${name}${ok ? "" : " " + detail}`);
}

const executablePath = process.env.KM_CHROME ?? (existsSync("/opt/pw-browsers/chromium") ? "/opt/pw-browsers/chromium" : undefined);
const browser = await chromium.launch({ executablePath, args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader"] });
type Finger = { x: number; y: number };
const LITTLE = 44;

await Promise.all([{ tag: "hoch", width: 412, height: 839 }, { tag: "quer", width: 839, height: 372 }].map(async ({ tag, width, height }) => {
  const errors: string[] = [];
  const open = async (g: Game) => {
    const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
    const page = await ctx.newPage();
    page.setDefaultTimeout(15000);
    page.on("pageerror", (e) => errors.push(String(e)));
    await page.addInitScript((save) => {
      localStorage.setItem("kronmark-v2", save);
      localStorage.setItem("kronmark-intro-seen", "1");
      localStorage.setItem("kronmark-gfx", "low");
    }, serializeSave(g));
    await page.goto(base);
    await page.getByTestId("kronmark-continue-btn").tap();
    const cdp = await ctx.newCDPSession(page);
    const send = (type: "touchStart" | "touchMove" | "touchEnd" | "touchCancel", touchPoints: Finger[]) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints });
    /** Finger von a nach b, je Finger ein Paar. */
    const slide = async (from: Finger[], to: Finger[], end: "touchEnd" | "touchCancel" = "touchEnd") => {
      await send("touchStart", from);
      for (let i = 1; i <= 8; i++) await send("touchMove", from.map((f, k) => ({ x: f.x + ((to[k].x - f.x) * i) / 8, y: f.y + ((to[k].y - f.y) * i) / 8 })));
      await send(end, []);
      await page.waitForTimeout(150);
    };
    return { page, slide, send };
  };
  /** Karte steht, die von selbst geöffnete Kampagnenwahl ist geschlossen. */
  const mapReady = async (p: Page) => {
    await p.getByTestId("hud-hero-sheet-btn").waitFor();
    const dialog = p.locator("[role=dialog]:visible").first();
    await dialog.waitFor({ timeout: 2500 }).catch(() => {});
    if (await dialog.count()) await p.keyboard.press("Escape");
    await dialog.waitFor({ state: "hidden" });
    await p.waitForTimeout(500);
  };
  const stats = (p: Page) => p.evaluate(() => (window as unknown as { __kronmarkOverworld3d: { getStats(): { zoom: number; camera: Finger } } }).__kronmarkOverworld3d.getStats());
  const read = async (p: Page) => {
    await p.waitForTimeout(300);
    const g = deserializeSave((await p.evaluate(() => localStorage.getItem("kronmark-v2"))) ?? "") as unknown as Game & { game?: Game };
    return (g?.game ?? g) as Game;
  };
  /** Sichtbare Knöpfe, die ein Finger nicht sicher trifft: zu klein, außerhalb des Bildes oder verdeckt. Wischbare Leisten zählen nur nach Größe. */
  const badButtons = (p: Page, scope: string) => p.evaluate(([sel, min]) => [...document.querySelectorAll<HTMLElement>(`${sel} button, ${sel} summary`)].filter((b) => b.checkVisibility()).flatMap((b) => {
    const r = b.getBoundingClientRect();
    const name = (b.getAttribute("aria-label") || b.textContent || "?").trim().slice(0, 30);
    let scroller = b.parentElement;
    while (scroller && !/auto|scroll/.test(getComputedStyle(scroller).overflowX + getComputedStyle(scroller).overflowY)) scroller = scroller.parentElement;
    if ((r.width < Number(min) || r.height < Number(min)) && !b.className.includes("rounded-full")) return [`${name}: ${Math.round(r.width)}x${Math.round(r.height)}`];
    if (scroller) return [];
    if (r.left < 0 || r.top < 0 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1) return [`${name}: außerhalb`];
    return b.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)) ? [] : [`${name}: verdeckt`];
  }), [scope, String(LITTLE)] as const);
  const shot = async (p: Page, name: string) => { if (SHOTS) await p.screenshot({ path: join(SHOTS, `${tag}-${name}.png`) }); };
  const mid = { x: width / 2, y: height / 2 - 20 };

  const karte = async () => {
    const start = baseGame();
    const { page, slide, send } = await open(start);
    await mapReady(page);
    const none = await badButtons(page, "[data-overworld-hud]");
    check(`${tag} Karte: jeder Knopf im Bild, frei und mindestens ${LITTLE} px`, none.length === 0, none.join("; "));
    check(`${tag} Karte: Rohstoffe sichtbar`, await page.getByRole("list", { name: "Ressourcen" }).isVisible());
    await shot(page, "karte");

    const h = start.players[0].hero;
    // Freies Feld in Reichweite, das im unverdeckten Teil des Bildes liegt.
    setViewZoom((await stats(page)).zoom);
    const cam = cameraOn(h.x, h.y, width, height);
    const spots = [...reachable(start).keys()].map((k) => k.split(",").map(Number)).filter(([x, y]) => !start.towns.some((t) => t.x === x && t.y === y) && (x !== h.x || y !== h.y))
      .map(([x, y]) => ({ x, y, p: iso(x, y, cam) })).filter(({ p }) => Math.abs(p.x - mid.x) < width * 0.3 && Math.abs(p.y - mid.y) < height * 0.2)
      .sort((a, b) => Math.hypot(a.x - h.x, a.y - h.y) - Math.hypot(b.x - h.x, b.y - h.y));
    const info = page.getByTestId("kronmark-hover-info");
    let goal: { x: number; y: number } | null = null;
    for (const s of spots.slice(0, 12)) {
      goal = { x: s.p.x, y: s.p.y + 14 };
      await page.touchscreen.tap(goal.x, goal.y);
      await page.waitForTimeout(200);
      if ((await info.count()) && (await info.innerText()).includes("Noch einmal antippen")) break;
      goal = null;
    }
    let g = await read(page);
    check(`${tag} Karte: erster Tipp zeigt Weg und Feldinfo, der Held bleibt stehen`, goal !== null && g.players[0].hero.x === h.x && g.players[0].hero.y === h.y);
    await shot(page, "karte-gewaehlt");

    // Der Browser bricht eine Berührung ab (Anruf, Systemgeste): darf nie als zweiter Tipp zählen.
    await send("touchStart", [goal ?? mid]);
    await send("touchCancel", []);
    g = await read(page);
    check(`${tag} Karte: abgebrochene Berührung löst nichts aus`, g.players[0].hero.x === h.x && g.players[0].hero.y === h.y);

    await page.touchscreen.tap((goal ?? mid).x, (goal ?? mid).y);
    await page.waitForTimeout(1500);
    g = await read(page);
    check(`${tag} Karte: zweiter Tipp auf dasselbe Feld reitet los`, g.players[0].hero.x !== h.x || g.players[0].hero.y !== h.y);
    const now = { x: g.players[0].hero.x, y: g.players[0].hero.y };
    await page.waitForTimeout(1500);

    await page.getByTestId("hud-goal").locator("summary").tap();
    check(`${tag} Karte: „Dein Ziel“ lässt sich zuklappen und gibt die Karte frei`, (await page.getByTestId("hud-goal").getAttribute("open")) === null);
    let a = await stats(page);
    await slide([mid], [{ x: mid.x - 90, y: mid.y - 40 }]);
    let b = await stats(page);
    check(`${tag} Karte: ein Finger verschiebt die Karte`, Math.abs(a.camera.x - b.camera.x - 90) < 25 && Math.abs(a.camera.y - b.camera.y - 40) < 25, JSON.stringify([a.camera, b.camera]));

    a = await stats(page);
    await slide([{ x: mid.x - 80, y: mid.y }, { x: mid.x + 80, y: mid.y }], [{ x: mid.x - 62, y: mid.y }, { x: mid.x + 62, y: mid.y }]);
    b = await stats(page);
    check(`${tag} Karte: zwei Finger zusammen zoomt heraus`, Math.abs(b.zoom / a.zoom - 62 / 80) < 0.04, `${a.zoom} -> ${b.zoom}`);
    await slide([{ x: mid.x - 40, y: mid.y }, { x: mid.x + 40, y: mid.y }], [{ x: mid.x - 80, y: mid.y }, { x: mid.x + 80, y: mid.y }]);
    check(`${tag} Karte: zwei Finger auseinander zoomt hinein`, (await stats(page)).zoom > b.zoom * 1.5);

    await slide([{ x: 60, y: mid.y }], [{ x: 4, y: mid.y }]);
    a = await stats(page);
    await page.waitForTimeout(600);
    b = await stats(page);
    check(`${tag} Karte: nach dem Loslassen am Rand läuft die Karte nicht weiter`, Math.hypot(a.camera.x - b.camera.x, a.camera.y - b.camera.y) < 1, JSON.stringify([a.camera, b.camera]));
    g = await read(page);
    check(`${tag} Karte: Ziehen und Zoomen bewegen den Helden nicht`, g.players[0].hero.x === now.x && g.players[0].hero.y === now.y);
    await page.context().close();
  };

  const fenster = async () => {
    const { page } = await open(baseGame());
    await mapReady(page);
    for (const name of ["Forschung", "Kronrat", "Reich", "Kampagne", "Heldenbogen", "Menü"]) {
      await page.locator("[data-overworld-hud] button", { hasText: name }).first().tap();
      const box = page.locator("[role=dialog]:visible").last();
      await box.waitFor();
      await page.waitForTimeout(300);
      // Erst messen, wenn das Fenster fertig aufgegangen ist: Unter Last sind Knöpfe sonst noch um Bruchteile kleiner.
      await box.evaluate((el) => Promise.all(el.getAnimations({ subtree: true }).filter((a) => a.effect?.getComputedTiming().iterations !== Infinity).map((a) => a.finished.catch(() => {}))));
      const small = await badButtons(page, "[role=dialog]");
      const wide = await box.evaluate((el) => [el, ...el.querySelectorAll<HTMLElement>("*")].filter((e) => (e as HTMLElement).checkVisibility() && e.getBoundingClientRect().right > innerWidth + 1)
        .filter((e) => { for (let p = e.parentElement; p && p !== el.parentElement; p = p.parentElement) if (/auto|scroll/.test(getComputedStyle(p).overflowX) && p.scrollWidth > p.clientWidth) return false; return true; }).map((e) => (e.textContent ?? "").slice(0, 25)));
      const spill = await box.evaluate((el) => [...el.querySelectorAll<HTMLElement>("button *, section *")].filter((e) => e.checkVisibility() && [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent?.trim()))
        .filter((e) => e.getBoundingClientRect().right > e.closest("button, section")!.getBoundingClientRect().right + 1).map((e) => (e.textContent ?? "").slice(0, 25)));
      check(`${tag} Fenster ${name}: kein Text läuft aus seinem Kasten`, spill.length === 0, spill.slice(0, 8).join("; "));
      check(`${tag} Fenster ${name}: Knöpfe treffbar, nichts ragt hinaus`, small.length + wide.length === 0, [...small, ...wide].slice(0, 8).join("; "));
      await shot(page, `fenster-${name}`);
      if (SHOTS && name === "Heldenbogen") { await box.getByText(/^Ausrüstung \(/i).first().tap(); await shot(page, "fenster-Ausruestung"); }
      await page.keyboard.press("Escape");
      await box.waitFor({ state: "hidden" });
    }
    await page.locator("[data-overworld-hud] button", { hasText: "Stadt" }).first().tap();
    await page.getByTestId("stronghold-3d-root").waitFor();
    await page.waitForTimeout(500);
    const small = await badButtons(page, "[data-testid=stronghold-3d-root] > header, [data-testid=stronghold-3d-root] > aside");
    check(`${tag} Stadt: Kopfzeile und Baumenü treffbar`, small.length === 0, small.join("; "));
    await shot(page, "stadt");
    await page.context().close();
  };

  const kampf = async () => {
    const { page } = await open(combatGame());
    await page.getByTestId("combat-command-bar").waitFor();
    await page.waitForTimeout(1500);
    const bad = await badButtons(page, "[data-testid=combat-command-bar]");
    check(`${tag} Kampf: jeder Befehl im Bild, frei und mindestens ${LITTLE} px`, bad.length === 0, bad.join("; "));
    const foe = await page.getByTestId("combat-unit-badge").filter({ hasText: "Wegelagerer" }).first().boundingBox();
    const spot = { x: foe!.x + foe!.width / 2, y: foe!.y + foe!.height + 30 };
    const total = (g: Game) => g.combat!.units.filter((u) => u.side === 1).reduce((n, u) => n + u.count * 1000 + u.topHp, 0);
    const before = total(await read(page));
    await page.touchscreen.tap(spot.x, spot.y);
    await page.waitForTimeout(300);
    const look = await page.getByTestId("combat-hover-preview").isVisible().catch(() => false);
    check(`${tag} Kampf: erster Tipp auf den Gegner zeigt die Vorschau, ohne anzugreifen`, look && total(await read(page)) === before, `Vorschau ${look}`);
    await shot(page, "kampf-vorschau");
    await page.touchscreen.tap(spot.x, spot.y);
    await page.waitForTimeout(2500);
    const g = await read(page);
    check(`${tag} Kampf: zweiter Tipp greift an`, !g.combat || total(g) < before);
    await page.context().close();
  };

  // Gemerkt ist immer nur, was der Spieler zuletzt gesehen hat: neuer Zauber, neue Vorschau. Unumkehrbares fragt nach.
  const zauber = async () => {
    const start = combatGame();
    // Objekte gibt es nur noch in Kämpfen aus älteren Spielständen, dort bleibt die Vorschau Pflicht.
    start.combat!.props = [{ id: "s", kind: "crumbling_pillar", side: 1, intact: true }, { id: "f", kind: "oil_barrel", side: 1, intact: true }];
    const { page } = await open(start);
    await page.getByTestId("combat-command-bar").waitFor();
    await page.waitForTimeout(1500);
    const bar = await page.getByTestId("combat-spellbook-bar").evaluate((el) => {
      const box = el.getBoundingClientRect();
      return [...el.querySelectorAll("button")].filter((b) => b.getBoundingClientRect().right > box.right + 1).map((b) => b.getAttribute("aria-label") || b.textContent);
    });
    if (tag === "quer") check(`${tag} Kampf: Zauber, Fähigkeit, Säulen und Fässer ohne Wischen sichtbar`, bar.length === 0, bar.join("; "));
    if (tag === "quer") {
      const over = await page.evaluate(() => {
        const s = document.querySelector("[data-testid=combat-initiative-strip]")!.getBoundingClientRect();
        const stage = document.querySelector("[data-kronmark-3d-stage=combat]")!.getBoundingClientRect();
        return [...document.querySelectorAll("[data-testid=combat-unit-badge]")].map((b) => b.getBoundingClientRect()).filter((b) => b.top < stage.top - 1 || (b.top < s.bottom && b.bottom > s.top && b.left < s.right && b.right > s.left)).length;
      });
      check(`${tag} Kampf: Zugfolge verdeckt kein Namensschild, keines ist oben abgeschnitten`, over === 0, `${over} betroffen`);
    }

    const props = page.locator("[data-testid^=combat-prop-]").first();
    await props.scrollIntoViewIfNeeded();
    await props.tap();
    await page.waitForTimeout(300);
    const intact = (g: Game) => (g.combat?.props ?? []).filter((q) => q.intact).length;
    const seen = [await page.getByTestId("combat-prop-preview").isVisible(), intact(await read(page)), intact(start)];
    check(`${tag} Kampf: erster Tipp auf Säule oder Fass zeigt nur die Vorschau`, seen[0] === true && seen[1] === seen[2], JSON.stringify(seen));
    await shot(page, "kampf-saeule");

    const foe = await page.getByTestId("combat-unit-badge").filter({ hasText: "Wegelagerer" }).first().boundingBox();
    const spot = { x: foe!.x + foe!.width / 2, y: foe!.y + foe!.height + 30 };
    await page.touchscreen.tap(spot.x, spot.y);
    await page.waitForTimeout(300);
    const bolt = page.getByTestId("spell-slot-bolt");
    await bolt.scrollIntoViewIfNeeded();
    await bolt.tap();
    await page.waitForTimeout(300);
    await page.touchscreen.tap(spot.x, spot.y);
    await page.waitForTimeout(300);
    let g = await read(page);
    check(`${tag} Kampf: neu gewählter Zauber zeigt beim ersten Tipp nur die Vorschau`, !g.combat?.spellUsed && (await page.getByTestId("combat-hover-preview").isVisible().catch(() => false)));
    await page.touchscreen.tap(spot.x, spot.y);
    await page.waitForTimeout(1200);
    g = await read(page);
    check(`${tag} Kampf: zweiter Tipp wirkt den Zauber`, Boolean(g.combat?.spellUsed));

    for (const name of ["Schnellkampf", "Rückzug"]) {
      await page.getByRole("button", { name, exact: true }).tap();
      const asked = await page.getByTestId("game-confirm").waitFor({ timeout: 1500 }).then(() => true, () => false);
      if (asked) { await shot(page, `kampf-${name}`); await page.getByTestId("game-confirm-no").tap(); }
      check(`${tag} Kampf: ${name} fragt nach, Abbrechen ändert nichts`, asked && (await read(page)).mode === "combat");
      if (!asked) break;
    }
    await page.context().close();
  };

  const prolog = async () => {
    const g = baseGame();
    g.day = 1;
    const { page } = await open(g);
    const box = page.getByTestId("act1-prologue");
    await box.waitFor();
    await page.waitForTimeout(500);
    const cut = await box.evaluate((el) => [el.querySelector("section")!, el.querySelector("h2")!, el.querySelector("button")!].map((e) => e.getBoundingClientRect()).filter((r) => r.top < 0 || r.bottom > innerHeight).length);
    check(`${tag} Prolog: ganz im Bild, Knopf ohne Wischen erreichbar`, cut === 0, `${cut} Teile abgeschnitten`);
    check(`${tag} Prolog: nennt am Handy keine Taste`, !/\bEsc\b/.test(await box.innerText()));
    await shot(page, "prolog");
    await box.getByRole("button").tap();
    await mapReady(page);
    const goal = await page.getByTestId("hud-goal").innerText();
    check(`${tag} Erste Schritte: weder Klick noch falsche Ecke`, !/Klick|unten rechts/.test(goal), goal);
    await page.context().close();
  };

  // Nach „Zug beenden“ ziehen die anderen: Ein Tipp überspringt das und löst darunter nichts aus.
  const zugende = async () => {
    const start = baseGame();
    const h = start.players[0].hero;
    start.merchants = [{ ...newGame(3, "off", 84, "kronmark", { gameMode: "solo" }).merchants![0], x: h.x + 2, y: h.y + 1 }];
    const { page } = await open(start);
    await mapReady(page);
    setViewZoom((await stats(page)).zoom);
    const near = [...reachable(start).keys()].map((k) => k.split(",").map(Number)).filter(([x, y]) => Math.max(Math.abs(x - h.x), Math.abs(y - h.y)) === 1 && !start.towns.some((t) => t.x === x && t.y === y))
      .map(([x, y]) => iso(x, y, cameraOn(h.x, h.y, width, height))).sort((a, b) => Math.hypot(a.x - mid.x, a.y - mid.y) - Math.hypot(b.x - mid.x, b.y - mid.y))[0];
    await page.getByRole("button", { name: /Zug beenden/i }).first().tap();
    await page.getByTestId("npc-show").waitFor();
    await page.waitForTimeout(450);
    await shot(page, "zugende");
    const running = await page.getByTestId("npc-show").count();
    await page.touchscreen.tap(near.x, near.y + 14);
    await page.getByTestId("npc-show").waitFor({ state: "detached", timeout: 700 }).catch(() => {});
    const gone = (await page.getByTestId("npc-show").count()) === 0;
    await page.waitForTimeout(700);
    const g = await read(page);
    const at = g.players[0].hero;
    check(`${tag} Zugende: Ein Tipp überspringt die Züge, wählt und bewegt darunter nichts`,
      running === 1 && gone && g.day === start.day + 1 && at.x === h.x && at.y === h.y && !(await page.getByText("Noch einmal antippen").count()), JSON.stringify([running, gone, g.day, at.x - h.x, at.y - h.y]));
    await page.context().close();
  };

  /** Truppen teilen mit dem Finger, danach die Übersicht im Reich. */
  const heer = async () => {
    const start = baseGame();
    start.players[0].hero.army = [{ unitId: "pike", count: 40 }, { unitId: "bow", count: 20 }];
    const { page } = await open(start);
    await mapReady(page);
    await page.getByTestId("hud-army-btn").tap();
    await page.getByTestId("army-split").waitFor();
    const bad = await badButtons(page, "[data-testid=hero-sheet-modal]");
    const closeIn = await page.evaluate(() => document.querySelector("[data-testid=hero-sheet-close]")!.getBoundingClientRect().right <= document.querySelector("[data-testid=hero-sheet-modal] > div")!.getBoundingClientRect().right);
    await page.getByLabel("Einen mehr abteilen").tap();
    await page.getByTestId("army-split").tap();
    const split = (await read(page)).players[0].hero.army.map((s) => s.count).join();
    await shot(page, "truppen");
    await page.getByTestId("army-merge-1").tap();
    const merged = (await read(page)).players[0].hero.army.map((s) => s.count).join();
    check(`${tag} Truppen: teilen und zusammenlegen mit dem Finger, Schließen im Bild`, split === "19,21,20" && merged === "40,20" && closeIn && !bad.length, JSON.stringify([split, merged, closeIn, bad]));
    await page.getByTestId("hero-sheet-close").tap();
    const gold = realmLedger(start, 0).net.gold;
    const shown = `${gold > 0 ? "+" : ""}${gold}`.replace("-", "−");
    const hud = (await page.locator("ul[aria-label=Ressourcen]:visible li").first().innerText()).replace("-", "−");
    await page.locator("[data-hud-anchor=bottom-right] button", { hasText: "Reich" }).tap();
    const ledger = await page.getByTestId("ledger-gold").innerText();
    await shot(page, "reich");
    check(`${tag} Reich: Übersicht und Kopfleiste nennen dasselbe Tagesgold`, hud.includes(shown) && ledger.includes(shown), JSON.stringify([shown, hud, ledger]));
    await page.context().close();
  };

  await Promise.all(Object.entries({ karte, fenster: () => fenster().then(heer), kampf: () => kampf().then(zauber), zugende: () => zugende().then(prolog) }).map(([name, part]) => part().catch((e) => check(`${tag} ${name} läuft durch`, false, String(e).slice(0, 300)))));
  check(`${tag} keine Fehler in der Konsole`, errors.length === 0, errors.slice(0, 3).join("; "));
}));

console.log(`Summary: ${passed} passed, ${failed} failed`);
await browser.close();
server.close();
process.exit(failed ? 1 : 0);
