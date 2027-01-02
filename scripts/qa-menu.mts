// Startmenü, Heldenerstellung und Hauptmenü als Verzeichnis: echter Browser-Test gegen den Pages-Build (dist-pages).
// Aufruf: npx vite build --config vite.pages.config.ts && npx tsx scripts/qa-menu.mts [Screenshot-Ordner]
import { createServer } from "node:http";
import { existsSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { extname, join, normalize } from "node:path";
import { chromium } from "playwright";
import { deserializeSave, exportSaveFileJson, exportSaveJson, type Game } from "../src/game/engine";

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

let passed = 0;
let failed = 0;
const executablePath = process.env.KM_CHROME ?? (existsSync("/opt/pw-browsers/chromium") ? "/opt/pw-browsers/chromium" : undefined);
const browser = await chromium.launch({ executablePath, args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader"] });

await Promise.all([{ width: 1920, height: 1080 }, { width: 1366, height: 768 }, { width: 390, height: 844 }].map(async (viewport) => {
  const tag = `${viewport.width}x${viewport.height}`;
  const narrow = viewport.width < 768;
  const check = (name: string, ok: boolean, detail: unknown = "") => {
    if (ok) passed++; else failed++;
    console.log(`${ok ? "PASS" : "FAIL"}: ${tag} ${name}${ok ? "" : " " + JSON.stringify(detail)}`);
  };
  const page = await browser.newPage({ viewport });
  page.setDefaultTimeout(15000);
  const errors: string[] = [];
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  page.on("pageerror", (e) => errors.push(String(e)));
  await page.addInitScript(() => {
    localStorage.setItem("kronmark-intro-seen", "1");
    localStorage.setItem("kronmark-gfx", "low");
  });
  const id = (testid: string) => page.getByTestId(testid);
  const shot = async (name: string) => {
    await page.waitForTimeout(350);
    // Kein Text unter 12 px, nichts ragt seitlich aus dem Bild.
    const bad = await page.evaluate(() => [...document.querySelectorAll<HTMLElement>("[data-testid=kronmark-title-screen] *, [data-testid=kronmark-main-menu] *, [data-testid=game-confirm] *")]
      .filter((el) => [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent?.trim()) && el.checkVisibility())
      .filter((el) => Number.parseFloat(getComputedStyle(el).fontSize) < 12 || el.getBoundingClientRect().right > innerWidth + 1)
      .map((el) => el.textContent?.slice(0, 40)));
    check(`${name}: Schrift ab 12 px, nichts abgeschnitten`, bad.length === 0, bad);
    if (SHOTS) await page.screenshot({ path: join(SHOTS, `${name}-${tag}.png`) });
  };
  // Auf schmalen Bildschirmen führt "Übersicht" zurück ins Verzeichnis.
  const back = async () => { if (narrow) await page.getByRole("button", { name: "Übersicht" }).click(); };
  const pick = async (entry: string) => { await id("menu-" + entry).click(); };

  await page.goto(base);
  await id("kronmark-new-btn").waitFor();
  check("Titelbild: höchstens fünf Einträge, keine Heldenerstellung", (await page.locator("[data-testid=kronmark-title-screen] button").count()) <= 5 && (await id("kronmark-title-panel").count()) === 0);
  await shot("titel");
  await page.getByRole("button", { name: "Einstellungen" }).click();
  await shot("einstellungen");
  check("Titelbild: ohne Partie kein Eintrag Partie verlassen", (await id("menu-quit").count()) === 0);
  await page.keyboard.press("Escape");
  check("Titelbild: Esc schließt das Menü", (await id("kronmark-main-menu").count()) === 0);

  await id("kronmark-new-btn").click();
  await page.keyboard.press("Escape");
  check("Heldenerstellung: Esc führt zum Startmenü", (await id("kronmark-title-panel").count()) === 0 && (await id("kronmark-main-menu").count()) === 0);
  await id("kronmark-new-btn").click();
  await pick("world");
  await id("diff-btn-iron").click();
  const blurb = await id("difficulty-blurb").innerText();
  await id("map-size-36").click();
  check("Schwierigkeit: Wirkung der gewählten Stufe steht darunter", blurb.length > 10, blurb);
  await shot("karte");
  await back();
  await pick("oaths");
  const calm = await id("oath-total").innerText();
  await id("oath-iron_tithe").click();
  await id("oath-archon_silence").click();
  await id("oath-burning_march").click();
  await id("oath-burning_march").click();
  check("Schwüre: wählbar, abwählbar, die Wertung steht darunter", calm.includes("140 %") && (await id("oath-total").innerText()).includes("195 %")
    && (await page.locator("[data-testid^=oath-][aria-pressed=true]").count()) === 2, [calm, await id("oath-total").innerText()]);
  await shot("schwuere");
  await back();
  await pick("hero1");
  check("Verzeichnis: Nur ein Ordner ist offen", (await page.locator("nav [aria-expanded=true]").count()) === 1);
  for (const entry of ["1name", "1look", "1faction", "1origin", "1class", "1attrs"]) {
    await pick(entry);
    check(`Heldenerstellung ${entry}: genau eine Seite sichtbar`, (await page.locator("[data-testid^=creator-page-]:visible").count()) === 1);
    if (entry === "1faction") await id("p1-faction-ash").click();
    if (entry === "1class") await id("class-arcanist").click();
    if (entry === "1attrs") await page.getByRole("button", { name: "Empfohlene Werte" }).click();
    await shot("held-" + entry.slice(1));
    await back();
  }
  if (!narrow) {
    await id("menu-1name").focus();
    await page.keyboard.press("ArrowDown");
    check("Verzeichnis: Pfeil ab wandert zum nächsten Eintrag", (await page.evaluate(() => document.activeElement?.getAttribute("data-testid"))) === "menu-1look");
  }
  await id("kronmark-start-btn").click();
  await id("hud-hero-sheet-btn").waitFor();
  check("Prolog nennt das Ziel", (await id("prologue-goal").innerText()).includes("Erobere die Festung Nebelwehr"));
  await page.waitForTimeout(700);
  const menu = id("kronmark-main-menu");
  // Prolog und Kampagnenfenster liegen beim ersten Start noch davor.
  for (let i = 0; i < 5 && (await menu.count()) === 0; i++) { await page.keyboard.press("Escape"); await page.waitForTimeout(250); }
  check("Hauptmenü: Tastaturfokus liegt beim Öffnen im Fenster", await menu.evaluate((el) => el.contains(document.activeElement)));
  check("Hauptmenü: öffnet als reines Verzeichnis ohne Seite", (await menu.locator("nav").count()) === 1 && (await menu.getByTestId("menu-page").count()) === 0);
  await shot("hauptmenue");
  await pick("saves");
  if (!narrow) check("Verzeichnis: Ein Ordner zeigt gleich seine erste Seite", (await menu.getByRole("heading", { name: /^Speichern/ }).count()) === 1);
  await pick("save");
  await menu.getByRole("button", { name: "Speichern", exact: true }).click();
  await menu.getByText("Spielstand gespeichert.").waitFor();
  const raw = await page.evaluate(() => localStorage.getItem("kronmark-v2"));
  const loaded = deserializeSave(raw ?? "") as unknown as Game & { game?: Game };
  const g = (loaded?.game ?? loaded) as Game;
  const hero = g.players[0].hero;
  check("Gewählte Werte kommen im Spiel an", g.w === 36 && g.difficulty === "iron" && g.oaths?.join() === "iron_tithe,archon_silence" && hero.faction === "ash" && hero.classId === "arcanist", { w: g.w, difficulty: g.difficulty, oaths: g.oaths, faction: hero.faction, classId: hero.classId });
  const toastOnTop = await page.evaluate(() => {
    const toast = [...document.querySelectorAll('[role="status"]')].find((el) => el.textContent?.startsWith("Speicherstand"));
    const layer = document.querySelector('[data-testid="kronmark-main-menu"]');
    return !!toast && !!layer && Number(getComputedStyle(toast).zIndex) > Number(getComputedStyle(layer).zIndex);
  });
  check("Speichermeldung liegt vor dem Menü", toastOnTop);
  await shot("speichern");
  await back();
  for (const entry of ["slots", "file"]) { await pick(entry); await shot("menue-" + entry); await back(); }
  await pick("settings");
  for (const entry of ["cam", "gfx", "sound", "voice", "help", "chronicle", "quit"]) { await pick(entry); await shot("menue-" + entry); await back(); }
  if (!narrow) {
    await page.keyboard.press("Escape");
    check("Hauptmenü: Esc führt von der Seite zum Verzeichnis", (await menu.count()) === 1 && (await menu.getByTestId("menu-page").count()) === 0);
  }
  await pick("quit");
  await menu.getByRole("button", { name: "Zum Titelbildschirm" }).click();
  await id("kronmark-continue-btn").click();
  await id("hud-hero-sheet-btn").waitFor();
  check("Zum Titelbildschirm und Fortsetzen führt zurück ins Spiel", (await id("kronmark-title-screen").count()) === 0);
  // Ziel und nächster Schritt bleiben auf der Karte stehen; Knöpfe in den Fenstern sind groß genug.
  await page.keyboard.press("Escape");
  await menu.waitFor({ state: "detached" }).catch(() => undefined);
  if (await menu.count()) await page.keyboard.press("Escape");
  await page.waitForTimeout(4000);
  check("Karte: Ziel und nächster Schritt stehen dauerhaft", /Erobere die Festung Nebelwehr[\s\S]*Nächster Schritt/.test(await id("hud-goal").innerText()));
  const goal = id("hud-goal").locator("summary");
  const open = () => id("hud-goal").evaluate((el) => (el as HTMLDetailsElement).open);
  const day = () => page.locator("[data-hud-anchor=top]").innerText();
  const today = await day();
  await goal.focus();
  await page.keyboard.press("Enter");
  check("Ziel: Enter klappt zu und beendet nicht den Tag", !(await open()) && (await day()) === today);
  await page.locator("[data-hud-anchor=bottom-right] button", { hasText: "Reich" }).focus();
  await page.keyboard.press("Enter");
  await page.getByRole("dialog").last().waitFor();
  check("Karte: Enter auf einem gewählten Knopf öffnet sein Fenster, der Tag bleibt", (await day()) === today);
  await page.keyboard.press("Escape");
  if (!narrow) {
    await page.locator("[data-hud-anchor=bottom-right] button", { hasText: "Stadt" }).click();
    await id("hud-goal").waitFor({ state: "detached" });
    await page.keyboard.press("Escape");
    await id("hud-goal").waitFor();
    check("Ziel: bleibt nach einem Stadtbesuch zugeklappt", !(await open()));
  }
  await goal.click();
  if (SHOTS) await page.screenshot({ path: join(SHOTS, `ziel-${tag}.png`) });
  if (!narrow) for (const [name, close] of [["Kampagne", "Schließen"], ["Reich", "Schließen"], ["Forschung", "Schließen"], ["Kronrat", "Schließen"]]) {
    await page.locator("[data-hud-anchor=bottom-right] button", { hasText: name }).click();
    const win = page.getByRole("dialog").last();
    await win.waitFor();
    const low = await win.locator("button").evaluateAll((els) => els.filter((el) => el.checkVisibility() && (el as HTMLElement).offsetHeight < 32).map((el) => `${el.textContent?.slice(0, 20)} ${(el as HTMLElement).offsetHeight}`));
    check(`${name}: Knöpfe mindestens 32 px hoch`, low.length === 0, low);
    if (SHOTS) await page.screenshot({ path: join(SHOTS, `fenster-${name}-${tag}.png`) });
    await win.getByRole("button", { name: close }).first().click();
  }
  // Laden ersetzt den laufenden Stand: jeder Weg fragt nach, Nein lässt alles, wie es ist.
  const other = { ...g, day: 5 } as Game;
  const file = { name: "tag-5.json", mimeType: "application/json", buffer: Buffer.from(exportSaveFileJson(other)) };
  const refuses = async (name: string, act: () => Promise<void>) => {
    const stand = () => page.evaluate(() => localStorage.getItem("kronmark-v2"));
    const old = await stand();
    await act();
    const ask = await id("game-confirm").innerText();
    if (name === "Spielstand laden") await shot("rueckfrage");
    for (let i = 0; i < 3; i++) await page.keyboard.press("Tab");
    check(`${name}: Tab bleibt in der Rückfrage`, await id("game-confirm").evaluate((el) => el.contains(document.activeElement) && document.activeElement?.tagName === "BUTTON"));
    // Esc schließt nur die Rückfrage, nicht das Menü dahinter.
    await page.keyboard.press("Escape");
    await id("game-confirm").waitFor({ state: "detached" });
    check(`${name} fragt nach und ändert bei Nein nichts`, ask.includes("überschrieben") && (await menu.count()) === 1 && (await stand()) === old, ask);
  };
  const openMenuAt = async (entry: string) => {
    if ((await menu.count()) === 0) await page.keyboard.press("Escape");
    await menu.waitFor();
    if (narrow && await page.getByRole("button", { name: "Übersicht" }).isVisible()) await back();
    if (!(await id("menu-" + entry).isVisible())) await pick("saves");
    await pick(entry);
  };
  await openMenuAt("save");
  await refuses("Spielstand laden", () => menu.getByRole("button", { name: "Spielstand laden" }).click());
  await page.evaluate((raw) => localStorage.setItem("kronmark-v2-autosave", raw), exportSaveJson(other));
  await openMenuAt("slots");
  await menu.getByRole("button", { name: "Speichern", exact: true }).first().click();
  await refuses("Speicherplatz laden", () => menu.getByRole("button", { name: "Laden", exact: true }).first().click());
  await openMenuAt("save");
  check("Automatische Sicherung: Beschriftung nennt ohne Neuladen den aktuellen Tag", (await menu.getByRole("button", { name: /^Automatische Sicherung laden/ }).innerText()).includes("Tag 5"));
  await refuses("Automatische Sicherung laden", () => menu.getByRole("button", { name: /^Automatische Sicherung laden/ }).click());
  await openMenuAt("file");
  await refuses("Spielstand-Datei laden", () => menu.locator("input[type=file]").setInputFiles(file));
  // Titelbild: Die Datei würde den gespeicherten Feldzug ersetzen. Bei Ja wird sie geladen.
  await page.reload();
  await page.getByRole("button", { name: "Einstellungen" }).click();
  await openMenuAt("file");
  await refuses("Titelbild: Spielstand-Datei laden", () => menu.locator("input[type=file]").setInputFiles(file));
  await menu.locator("input[type=file]").setInputFiles(file);
  await id("game-confirm-yes").click();
  await id("hud-hero-sheet-btn").waitFor();
  check("Titelbild: Bei Ja wird die Datei geladen", (await menu.count()) === 0);
  // Neuer Feldzug bei vorhandenem Spielstand: erst nach Rückfrage.
  const before = await page.evaluate(() => localStorage.getItem("kronmark-v2"));
  await page.reload();
  await id("kronmark-new-btn").click();
  await id("kronmark-start-btn").click();
  const asked = await id("game-confirm").innerText();
  await id("game-confirm-no").click();
  check("Feldzug starten fragt vor dem Überschreiben und bricht bei Nein ab", asked.includes("überschreiben") && (await id("kronmark-title-panel").count()) === 1
    && (await page.evaluate(() => localStorage.getItem("kronmark-v2"))) === before, asked);
  await id("kronmark-start-btn").click();
  await id("game-confirm-yes").click();
  await id("hud-hero-sheet-btn").waitFor();
  check("Keine Fehler in der Konsole", errors.length === 0, errors);
  await page.close();
}));
await browser.close();
server.close();
console.log(`\nBrowser-Summary: ${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
