// Geführter Einstieg, erzählte Szenen, Bunker und Nachwort: echter Browser-Test gegen den Pages-Build (dist-pages).
// Aufruf: npx vite build --config vite.pages.config.ts && npx tsx scripts/qa-geschichte.mts [Screenshot-Ordner]
import { createServer } from "node:http";
import { existsSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { extname, join, normalize } from "node:path";
import { chromium } from "playwright";
import { deserializeSave, exportSaveFileJson, exportSaveJson, getCampaignState, newGame, startGame, tryMove, type Game } from "../src/game/engine";
import { STORY_SCENES } from "../src/game/story";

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

/** Spielstand am Tag `day`; alle Szenen außer `open` gelten als erzählt. */
function saveAt(day: number, open: string, extra: Partial<Game> = {}): string {
  const g = startGame(newGame(3, "foe", 84, "kronmark", { gameMode: "solo" }));
  const picks = Object.fromEntries(STORY_SCENES.filter((s) => s.id !== open).map((s) => [s.id, "x"]));
  return exportSaveJson({
    ...g, day, combatSeq: 1, mines: g.mines.map((m, i) => (i === 0 ? { ...m, owner: 0 as const } : m)),
    campaign: { ...getCampaignState(g), pendingAct: null, choices: { 1: "hermetic_pact", 2: "seal_anchoring" } },
    story: { picks: { ...picks, mine_wages: "pay", prisoner: "free", calder_offer: "refuse" }, lastDay: 0 }, ...extra,
  } as Game);
}

/** Kampf auf dem Feld neben dem Helden. */
function fight(): string {
  const g = deserializeSave(saveAt(4, "")), h = g.players[0].hero;
  const spot = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => ({ x: h.x + dx, y: h.y + dy })).find((q) => !["water", "mountain"].includes(g.terrain[q.y * g.w + q.x]))!;
  const at = (o: { x: number; y: number }) => o.x === spot.x && o.y === spot.y;
  h.mp = 20;
  const c = tryMove({ ...g, chests: g.chests.filter((o) => !at(o)), mines: g.mines.filter((o) => !at(o)), monsters: [{ ...spot, name: "Bande", army: [{ unitId: "bandit", count: 40 }] }] } as Game, spot.x, spot.y);
  if (!c.combat) throw new Error("Kampf startet nicht: " + c.note);
  c.combat.arenaMod = "ruins"; // Der frühere Takt lief nur auf besonderem Boden.
  return exportSaveJson(c);
}

let passed = 0;
let failed = 0;
const executablePath = process.env.KM_CHROME ?? (existsSync("/opt/pw-browsers/chromium") ? "/opt/pw-browsers/chromium" : undefined);
const browser = await chromium.launch({ executablePath, args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader"] });

await Promise.all([{ width: 1920, height: 1080 }, { width: 1366, height: 768 }].map(async (viewport) => {
  const tag = `${viewport.width}x${viewport.height}`;
  const check = (name: string, ok: boolean, detail: unknown = "") => {
    if (ok) passed++; else failed++;
    console.log(`${ok ? "PASS" : "FAIL"}: ${tag} ${name}${ok ? "" : " " + JSON.stringify(detail)}`);
  };
  const errors: string[] = [];
  const open = async (save?: string, ui?: Record<string, unknown>) => {
    const page = await (await browser.newContext({ viewport })).newPage();
    page.setDefaultTimeout(20000);
    page.on("pageerror", (e) => errors.push(String(e)));
    await page.addInitScript((s) => {
      localStorage.setItem("kronmark-intro-seen", "1");
      localStorage.setItem("kronmark-gfx", "low");
      if (s && !localStorage.getItem("kronmark-v2")) localStorage.setItem("kronmark-v2", s);
    }, save);
    if (ui) await page.addInitScript((u) => localStorage.setItem("kronmark-ui", u), JSON.stringify(ui));
    // Horcht am Lautsprecher mit: So fällt auf, wenn ein Stück gewählt, aber stumm ist.
    await page.addInitScript(() => {
      const connect = AudioNode.prototype.connect as (this: AudioNode, ...a: unknown[]) => unknown;
      AudioNode.prototype.connect = function (this: AudioNode, ...a: unknown[]) {
        if (a[0] instanceof AudioDestinationNode) {
          const ear = this.context.createAnalyser();
          connect.call(this, ear);
          (window as unknown as { ear: AnalyserNode }).ear = ear;
        }
        return connect.apply(this, a);
      } as typeof AudioNode.prototype.connect;
    });
    await page.goto(base);
    return page;
  };
  type P = Awaited<ReturnType<typeof open>>;
  const shot = async (page: P, name: string) => {
    await page.waitForTimeout(400);
    const bad = await page.evaluate(() => [...document.querySelectorAll<HTMLElement>("[data-testid=story-dialog] *, [data-testid=hud-goal] *, [data-testid=epilogue] *, [data-testid=run-score] *")]
      .filter((el) => [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent?.trim()) && el.checkVisibility())
      .filter((el) => { const r = el.getBoundingClientRect(); return Number.parseFloat(getComputedStyle(el).fontSize) < 12 || r.right > innerWidth + 1; })
      .map((el) => el.textContent?.slice(0, 40)));
    check(`${name}: Schrift ab 12 px, nichts abgeschnitten`, bad.length === 0, bad);
    if (SHOTS) await page.screenshot({ path: join(SHOTS, `${name}-${tag}.png`) });
  };
  const plays = (page: P, track: string) => page.waitForFunction((t) => document.documentElement.dataset.music === t, track, { timeout: 5000 }).then(() => true, () => false);
  const loud = (page: P, floor = 0.01) => page.waitForFunction((min) => {
    const ear = (window as unknown as { ear?: AnalyserNode }).ear;
    if (!ear) return false;
    const d = new Float32Array(ear.fftSize);
    ear.getFloatTimeDomainData(d);
    return d.some((v) => Math.abs(v) > min);
  }, floor, { timeout: 8000, polling: 50 }).then(() => true, () => false);
  const resume = async (page: P) => { await page.getByTestId("kronmark-continue-btn").click(); };

  // 1. Einstieg: der Hinweis führt zum Wachturm und rückt danach weiter.
  let page = await open();
  await page.getByTestId("kronmark-new-btn").click();
  await page.getByTestId("kronmark-start-btn").click();
  await page.getByTestId("act1-prologue-skip").click();
  const goal = page.getByTestId("hud-goal");
  check("Erste Schritte beginnen mit dem Wachturm", /0 von 7[\s\S]*Wachturm/.test(await goal.innerText()), await goal.innerText());
  check("An Tag 1 wirbt kein zweiter Hinweis für die Kampagne", !(await page.locator("body").innerText()).includes("Akt I wartet"));
  const guides = async () => ((await page.locator("body").innerText()).match(/Nächster Schritt/g) ?? []).length;
  check("Es führt nur eine Stimme, mit Hilfe", await guides() === 1, await guides());
  await shot(page, "einstieg");
  const lit = await page.locator('[aria-current=step]').allTextContents();
  check("Es leuchtet genau der Knopf, der dran ist: Stadt", lit.length === 1 && lit[0].includes("Stadt"), lit);
  await page.getByRole("button", { name: /^Stadt/ }).click();
  await page.getByRole("button", { name: /Wachturm/ }).first().waitFor();
  if (SHOTS) await page.screenshot({ path: join(SHOTS, `stadt-${tag}.png`) });
  check("In der Stadt wechselt die Musik", await plays(page, "town"));
  // Nummer 0 ist der Reiter „Bauen“, Nummer 1 der Knopf am Wachturm.
  await page.getByRole("button", { name: "Bauen", exact: true }).nth(1).click();
  await page.getByRole("button", { name: /Zur Weltkarte/ }).first().click();
  await goal.waitFor();
  check("Nach dem Bau rückt der Einstieg zur Mine weiter", /1 von 7[\s\S]*Besetze eine Mine/.test(await goal.innerText()), await goal.innerText());
  await goal.getByRole("button", { name: "Auf der Karte zeigen" }).click();
  await page.waitForTimeout(900);
  await shot(page, "mine");
  await goal.getByRole("button", { name: "Hilfe ausblenden" }).click();
  check("Auf der Karte spielt das Kartenstück hörbar", await plays(page, "world") && await loud(page));
  check("Hilfe lässt sich ausblenden", await page.getByTestId("first-steps").count() === 0 && /Nächster Schritt/.test(await goal.innerText()));
  check("Es führt nur eine Stimme, ohne Hilfe", await guides() === 1, await guides());
  await page.context().close();

  // 2. Szene: Wahl per Taste, Antwort, danach wieder Karte.
  page = await open(saveAt(8, "calder_letter"));
  await resume(page);
  const dialog = page.getByTestId("story-dialog");
  await dialog.waitFor();
  await shot(page, "calder");
  check("Ein Gespräch hat eigene Musik", await plays(page, "story"));
  check("Calders Brief ist ein echtes Fenster", await dialog.getAttribute("aria-modal") === "true" && (await dialog.innerText()).includes("Fürst Calder"));
  await page.keyboard.press("Enter");
  check("Enter trifft keine Wahl aus Versehen", await page.getByTestId("story-choice-defy").count() === 1);
  await page.keyboard.press("2");
  await page.getByTestId("story-choice-on").waitFor();
  check("Antwort folgt auf die Wahl", (await page.getByTestId("story-text").innerText()).includes("alte Frau"));
  // Mitten in der Antwort einen Stand laden, in dem noch nichts gewählt ist: Die alte Antwort darf nicht stehen bleiben.
  await page.keyboard.press("Escape");
  await page.getByTestId("menu-saves").click();
  await page.getByTestId("menu-file").click();
  await page.locator("[data-testid=kronmark-main-menu] input[type=file], [role=dialog] input[type=file]").first()
    .setInputFiles({ name: "tag-8.json", mimeType: "application/json", buffer: Buffer.from(exportSaveFileJson(deserializeSave(saveAt(8, "calder_letter")))) });
  await page.getByTestId("game-confirm-yes").click();
  check("Nach dem Laden steht wieder die Frage da, nicht die alte Antwort", await page.getByTestId("story-choice-defy").waitFor({ timeout: 6000 }).then(() => true, () => false));
  await page.keyboard.press("2");
  await page.getByTestId("story-choice-on").waitFor();
  await page.keyboard.press("Enter");
  await dialog.waitFor({ state: "detached" });
  check("Danach ist die Karte frei", await page.getByRole("button", { name: /Zug beenden/ }).isEnabled());
  await page.context().close();

  // 3. Funkruf und Bunker bis zum Ausgang.
  page = await open(saveAt(12, "radio_call"));
  await resume(page);
  await page.getByTestId("story-choice-listen").click();
  await page.getByTestId("story-choice-on").click();
  await page.getByTestId("story-choice-seize_bunker_grid").waitFor();
  await shot(page, "bunker");
  check("Der Bunker hat eigene Musik", await plays(page, "bunker"));
  check("Bunker verdeckt die Karte ganz", await page.locator(".km-story-bunker, [data-testid=story-dialog] > div[aria-hidden]").first().evaluate((e) => { const r = e.getBoundingClientRect(); return r.left <= 0 && r.top <= 0 && r.right >= innerWidth && r.bottom >= innerHeight; }));
  check("Bunker nennt die Erfolgsaussicht vor dem Wurf", /Würfelprobe .+ \d+ %/.test(await page.getByTestId("story-dialog").innerText()));
  check("Alle vier Wege im Bunker passen ohne Rollen ins Bild", await page.locator("[data-testid=story-dialog] section").evaluate((e) => e.scrollHeight <= e.clientHeight + 1));
  const splice = await page.getByTestId("story-choice-splice_blackbox_direct").innerText();
  check("Bunker nennt die Folgen vor dem Wurf, auch die verlorene Ordnung", /Gelingt[\s\S]*Kristall[\s\S]*Ordnung[\s\S]*Misslingt/.test(splice), splice);
  await page.getByTestId("story-choice-seize_bunker_grid").click();
  await page.getByTestId("story-roll").waitFor();
  await shot(page, "wurf");
  await page.keyboard.press("Escape");
  await page.getByTestId("story-dialog").waitFor({ state: "detached" });
  await page.keyboard.press("Escape");
  check("Ein Blick ins Menü setzt das Gespräch nicht zurück", await page.getByTestId("story-roll").waitFor().then(() => true, () => false));
  for (let i = 0; i < 6 && await page.getByTestId("story-choice-back").count() === 0; i++) await page.locator("[data-testid^=story-choice-]").first().click();
  await page.getByTestId("story-choice-back").click();
  await page.getByTestId("story-choice-on").waitFor();
  await shot(page, "bunker-folge");
  await page.getByTestId("story-choice-on").click();
  await page.getByTestId("story-dialog").waitFor({ state: "detached" });
  await page.context().close();

  // Krise: Das Wagnis nennt Chance und beide Ausgänge und sagt danach, wie es ausging.
  page = await open(saveAt(16, "", { activeCrisisEvent: "cursed_archon_gamble" } as Partial<Game>));
  await resume(page);
  await page.getByTestId("crisis-gamble").first().waitFor();
  const odds = await page.getByTestId("crisis-gamble").allInnerTexts();
  check("Krise nennt beim Wagnis Chance und beide Ausgänge", odds.length === 2 && /Gelingt, Chance 50 %[\s\S]*Verteidigung/i.test(odds[0]) && /Misslingt, Chance 50 %[\s\S]*Truppen/i.test(odds[1]), odds);
  await shot(page, "wagnis");
  await page.keyboard.press("1");
  // Ohne eigene Frist gelten die 20 s der Seite: Auf einem ausgelasteten Kern stand der Satz erst nach 8 s da, 4 s waren zu knapp.
  check("Danach steht da, wie das Wagnis ausging", await page.getByText(/Das Wagnis (gelingt|misslingt): /).waitFor().then(() => true, () => false));
  await page.context().close();

  // Früherer Klang: in den Einstellungen wählbar, ersetzt die Musik und ist zu hören.
  page = await open(saveAt(4, ""));
  await resume(page);
  await page.getByTestId("hud-goal").waitFor();
  await page.keyboard.press("Escape");
  await page.getByTestId("menu-settings").click();
  await page.getByTestId("menu-sound").click();
  await page.getByTestId("opt-hum").click();
  await page.getByTestId("opt-beat").click();
  if (SHOTS) await page.screenshot({ path: join(SHOTS, `ton-${tag}.png`) });
  for (let i = 0; i < 5 && await page.getByTestId("kronmark-main-menu").count(); i++) { await page.keyboard.press("Escape"); await page.waitForTimeout(250); }
  check("Früheres Brummen ersetzt die Musik auf der Karte und ist zu hören", await plays(page, "") && (await page.waitForTimeout(4000), await loud(page, 0.002)));
  const saved = await page.evaluate(() => localStorage.getItem("kronmark-ui"));
  check("Die Wahl des früheren Klangs bleibt gespeichert", /"ambientOn":true/.test(saved ?? "") && /"classicBeat":true/.test(saved ?? ""), saved);
  await page.context().close();
  page = await open(fight(), { classicBeat: true });
  await resume(page);
  check("Früherer Kampftakt ersetzt die Musik im Kampf und ist zu hören", await page.getByTestId("combat-command-bar").waitFor().then(() => true, () => false) && await plays(page, "") && (await page.waitForTimeout(4000), await loud(page, 0.002)));
  await page.context().close();
  page = await open(fight());
  await resume(page);
  check("Ab Werk spielt im Kampf die neue Musik", await plays(page, "combat"));
  await page.context().close();

  // Vorlesestimme: ab Werk aus, auch wenn eine alte Fassung „an“ gespeichert hat. Selbst eingeschaltet bleibt sie an.
  page = await open(saveAt(4, ""));
  await page.evaluate(() => localStorage.setItem("kronmark-ui", JSON.stringify({ voiceOn: true })));
  await page.reload();
  await resume(page);
  const voice = page.getByRole("button", { name: /^Erzählerstimme/ });
  check("Die Vorlesestimme ist aus, auch mit alten Einstellungen", await voice.getAttribute("aria-pressed") === "false");
  await voice.click();
  await page.waitForFunction(() => /"voiceOn":true/.test(localStorage.getItem("kronmark-ui") ?? ""));
  await page.reload();
  await resume(page);
  check("Selbst eingeschaltet bleibt die Vorlesestimme an", await voice.getAttribute("aria-pressed") === "true");
  await page.context().close();

  // Ruf: Die Antwort nennt den Ort, und dort steht er.
  page = await open(saveAt(4, "courier"));
  await resume(page);
  await page.getByTestId("story-choice-horse").click();
  check("Nach einer Rufänderung steht da, wo man ihn sieht", (await page.getByTestId("story-note").innerText()).includes("Weltlage und Ruf"));
  await shot(page, "kurier");
  await page.getByTestId("story-choice-on").click();
  await page.getByRole("button", { name: /^Reich/ }).first().click();
  await page.getByTestId("realm-world").click();
  check("Der Weg über „Reich“ führt zum Ruf", await page.getByText(/Dein Ruf bei den Mächten/).waitFor({ timeout: 4000 }).then(() => true, () => false) && await page.getByTestId("realm-world").count() === 0);
  if (SHOTS) await page.screenshot({ path: join(SHOTS, `ruf-${tag}.png`) });
  await page.context().close();

  // 4. Nachwort im Siegbild.
  page = await open(saveAt(38, "", { winner: 0, mode: "victory", difficulty: "iron", oaths: ["burning_march", "iron_tithe", "archon_silence"] } as Partial<Game>));
  await resume(page);
  const text = await page.getByTestId("epilogue").innerText();
  check("Nachwort erzählt die eigenen Entscheidungen", text.includes("Bergleute grüßen") && text.includes("Späher"), text);
  // Wertung: Zeilen ergeben die Summe, Karte lässt sich mit denselben Einstellungen und per Code neu starten.
  const num = (t: string) => Number(t.replace(/\./g, "").replace("−", "-"));
  const rows = (await page.getByTestId("run-score").locator("dd").allInnerTexts()).map(num);
  const total = rows.pop();
  check("Wertung: gezeigte Zeilen ergeben die Summe, erste Partie ist Bestmarke", rows.reduce((a, b) => a + b, 0) === total && (await page.getByTestId("run-score-best").innerText()).includes("Bestmarke"), [rows, total]);
  await page.getByTestId("run-score").scrollIntoViewIfNeeded();
  await shot(page, "nachwort");
  const fits = await page.getByTestId("replay-map-btn").evaluate((el) => { const r = el.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight; });
  check("Spielende: Knöpfe liegen im Bild", fits);
  const code = await page.getByTestId("run-score").locator("code").innerText();
  await page.getByTestId("replay-map-btn").click();
  await page.getByTestId("kronmark-start-btn").click();
  await page.getByTestId("game-confirm-yes").click();
  await page.getByTestId("hud-hero-sheet-btn").waitFor();
  const codeInMenu = async () => {
    for (let i = 0; i < 6 && await page.getByTestId("kronmark-main-menu").count() === 0; i++) { await page.keyboard.press("Escape"); await page.waitForTimeout(250); }
    if (!(await page.getByTestId("menu-chronicle").isVisible())) await page.getByTestId("menu-saves").click();
    await page.getByTestId("menu-chronicle").click();
    return page.getByTestId("kronmark-main-menu").locator("code").innerText();
  };
  check("Gleiche Karte noch einmal: derselbe Karten-Code", (await codeInMenu()) === code, code);
  await page.getByLabel("Karten-Code eingeben").fill("KM2-36-15-I-S-5-F");
  await page.getByRole("button", { name: "Starten", exact: true }).click();
  await page.getByTestId("game-confirm-yes").click();
  await page.getByTestId("kronmark-main-menu").waitFor({ state: "detached" });
  check("Karten-Code startet mit Grad, Schwüren und Landschaft", (await codeInMenu()) === "KM2-36-15-I-S-5-F", await codeInMenu());
  await page.context().close();
  check("Keine Fehler im Browser", errors.length === 0, errors);
}));

await browser.close();
server.close();
console.log(`\nSummary: ${passed} passed, ${failed} failed`);
process.exit(failed > 0 ? 1 : 0);
