// Eine ganze Partie im echten Browser, nur über sichtbare Knöpfe und nur nach dem Zielkasten, vom ersten Tag bis zum Siegbildschirm.
// Aufruf: npx vite build --config vite.pages.config.ts && npx tsx scripts/qa-partie.mts [Screenshot-Ordner]
import { createServer } from "node:http";
import { existsSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { extname, join, normalize } from "node:path";
import { chromium } from "playwright";
import { deserializeSave, exportSaveJson, newGame, startGame } from "../src/game/engine";

const DIST = join(process.cwd(), "dist-pages"), SHOTS = process.argv[2] ?? "", SEED = Number(process.env.SEED ?? 42);
if (SHOTS) mkdirSync(SHOTS, { recursive: true });
const TYPES: Record<string, string> = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp" };
const server = createServer((req, res) => {
  const rel = normalize(decodeURIComponent((req.url ?? "/").split("?")[0]).replace(/^(?!\/kronmark\/)/, "/ausserhalb").replace(/^\/kronmark\/?/, "/"));
  const file = join(DIST, rel === "/" ? "pages.html" : rel);
  if (!file.startsWith(DIST) || !existsSync(file) || !statSync(file).isFile()) { res.writeHead(404).end(); return; }
  res.writeHead(200, { "content-type": TYPES[extname(file)] ?? "application/octet-stream" }).end(readFileSync(file));
});
await new Promise<void>((r) => server.listen(0, "127.0.0.1", r));
const addr = server.address();
const executablePath = process.env.KM_CHROME ?? (existsSync("/opt/pw-browsers/chromium") ? "/opt/pw-browsers/chromium" : undefined);
const browser = await chromium.launch({ executablePath, args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader"] });
let failed = 0;
const check = (name: string, ok: boolean, detail: unknown = "") => { if (!ok) failed++; console.log(`${ok ? "PASS" : "FAIL"}: ${name}${ok ? "" : " " + JSON.stringify(detail)}`); };

const page = await (await browser.newContext({ viewport: { width: 1366, height: 768 }, reducedMotion: "reduce" })).newPage();
page.setDefaultTimeout(8000);
const errors: string[] = [];
page.on("pageerror", (e) => errors.push(String(e)));
await page.addInitScript((s) => {
  localStorage.setItem("kronmark-intro-seen", "1");
  localStorage.setItem("kronmark-gfx", "low");
  if (!localStorage.getItem("kronmark-v2")) localStorage.setItem("kronmark-v2", s);
}, exportSaveJson(startGame(newGame(SEED, "foe", 84, "relaxed", { gameMode: "solo" }))));
await page.goto(`http://127.0.0.1:${typeof addr === "object" && addr ? addr.port : 0}/kronmark/`);
await page.getByTestId("kronmark-continue-btn").click();
await page.waitForTimeout(800);

const shot = async (name: string) => { if (SHOTS) await page.screenshot({ path: join(SHOTS, `${name}.png`) }); };
const save = async () => deserializeSave((await page.evaluate(() => localStorage.getItem("kronmark-v2"))) ?? "");
/** Sichtbare, bedienbare Knöpfe im obersten Fenster, sonst auf der ganzen Seite. */
const look = () => page.evaluate(() => {
  const open = [...document.querySelectorAll<HTMLElement>("[role=dialog]")].filter((d) => d.checkVisibility());
  // Liegen zwei Fenster übereinander, zählt das, was der Spieler in der Mitte sieht.
  const top = open.find((d) => d.contains(document.elementFromPoint(innerWidth / 2, innerHeight / 2))) ?? open.at(-1);
  const list = [...(top ?? document).querySelectorAll<HTMLButtonElement>("button")].filter((b) => b.checkVisibility() && !b.disabled);
  list.forEach((b, i) => b.setAttribute("data-qa-i", String(i)));
  document.querySelectorAll("button[data-qa-i]").forEach((b) => { if (!list.includes(b as HTMLButtonElement)) b.removeAttribute("data-qa-i"); });
  return {
    dialog: top ? top.getAttribute("aria-label") ?? top.dataset.testid ?? top.innerText.slice(0, 40).replace(/\s+/g, " ") : null,
    buttons: list.map((b) => `${b.dataset.testid ?? ""}#${(b.innerText || b.getAttribute("aria-label") || "").replace(/\s+/g, " ").trim()}`),
    hint: (document.querySelector("[data-testid=hud-goal]")?.textContent ?? "").split("Nächster Schritt:")[1] ?? "",
    won: !!document.querySelector("[data-testid=epilogue]"),
  };
});
const trail: string[] = [], visits = new Map<string, number>();
let plan = "", inTown = 0, prev = "", same = 0, won = false;
const started = Date.now(), limit = Number(process.env.LIMIT ?? 240) * 1000;
for (let i = 0; i < 400 && Date.now() - started < limit; i++) {
  const v = await look(), g = await save();
  if (v.won) { won = true; break; }
  const mark = `T${g.day} ${g.mode} ${g.players[0].hero.x},${g.players[0].hero.y} | ${v.dialog ?? "Karte"} | ${v.hint.slice(0, 70)}`;
  same = mark === prev ? same + 1 : 0;
  prev = mark;
  visits.set(mark, (visits.get(mark) ?? 0) + 1);
  if (visits.get(mark)! > 12) break;
  const pick = (re: RegExp) => v.buttons.findIndex((b) => re.test(b));
  const first = (...res: RegExp[]) => { for (const re of res) { const n = pick(re); if (n >= 0) return n; } return -1; };
  const name = /„(.+?)“/.exec(v.hint)?.[1] ?? "-";
  let n: number;
  if (g.mode !== "town") { inTown = 0; if (v.hint) plan = v.hint.split(".")[0]; }
  if (g.mode === "town" && !v.dialog) {
    const wish = /„(.+?)“/.exec(plan)?.[1] ?? "-";
    const card = /Baue/.test(plan) ? pick(new RegExp(`^[^#]*#Bauen$`, "i")) : -1;
    inTown++;
    const build = card >= 0 && inTown === 1 ? await page.evaluate((w) => {
      for (const b of document.querySelectorAll<HTMLButtonElement>("button[data-qa-i]")) {
        if (b.innerText.trim().toLowerCase() === "bauen" && b.parentElement?.parentElement?.innerText.includes(w) && !b.querySelector("svg")) return Number(b.dataset.qaI);
      }
      return -1;
    }, wish) : -1;
    n = /Wirb|Werte|Truppen an/.test(plan) && inTown === 1 ? pick(/#Truppen/i) : build >= 0 ? build
      : inTown < 8 && pick(/^hire-all/) >= 0 && /Wirb/.test(plan) ? pick(/^hire-all/)
      : inTown < 4 && /Werte/.test(plan) && pick(/zur Elite/i) >= 0 ? pick(/zur Elite/i) : pick(/Zur Weltkarte/i);
  } else if (pick(/Schnellkampf/i) >= 0) n = pick(/Schnellkampf/i);
  else if (v.dialog) n = same > 3 ? first(/Schließen|Zur Karte|Zurück/i) : first(/besiegeln$/i, /^story-choice/, /#Schließen$/i, /Weiter|Verstanden|Zur Karte/i, /./);
  else if (/^ *(Reite|Besetze|Erobere|Dein Heer|Besiege|Stelle|Erkunde|Hol)/.test(v.hint) && same < 2) n = first(/^hud-goal-ride/, /Auf der Karte zeigen/i);
  else if (/Kampagne/.test(v.hint) && same < 2) n = pick(/#Kampagne/i);
  else if (/Baue|Wirb|Werte/.test(v.hint) && same < 2) n = pick(/#Stadt/i);
  else n = pick(/Zug beenden/i);
  if (n < 0) n = pick(/Zug beenden/i);
  trail.push(`${mark} [${name}] -> ${v.buttons[n] ?? "nichts"}`);
  if (process.env.TRAIL) console.log(trail.at(-1)!.slice(0, 260), same > 2 ? v.buttons.join(" ; ").slice(0, 900) : "");
  if (n < 0 && same < 8) { if (g.mode === "town") inTown--; await page.waitForTimeout(300); continue; }
  if (n < 0 || same > 8) break;
  await page.locator(`button[data-qa-i="${n}"]`).click({ timeout: 4000 }).catch((e: Error) => trail.push("Klick ging nicht: " + e.message.slice(0, 200)));
  await page.waitForTimeout(180);
  // Ohne Knopf „Hinreiten“ sitzt das gezeigte Feld jetzt in der Bildmitte: anklicken wie ein Spieler.
  if (/Auf der Karte zeigen/i.test(v.buttons[n])) { await page.waitForTimeout(500); await page.mouse.click(683, 384); await page.waitForTimeout(500); }
}
await page.waitForTimeout(600);
await shot("ende");
const end = await save();
check("Ganze Partie im Browser nach dem Zielkasten gespielt: Siegbildschirm erreicht", won && end.winner === 0, { day: end.day, trail: trail.slice(-5) });
check("Keine Fehler in der ganzen Partie", errors.length === 0, errors.slice(0, 3));
console.log(`Tag ${end.day}, ${trail.length} Schritte, ${Math.round((Date.now() - started) / 1000)} s`);
await browser.close();
server.close();
process.exit(failed ? 1 : 0);
