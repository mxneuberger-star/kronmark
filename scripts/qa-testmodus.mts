// Testmodus im echten Browser: Echte Spielstände bleiben Byte für Byte gleich, der Reiter ist überall erreichbar, Werte wirken sofort, Notizen gehen.
// Aufruf: npx vite build --config vite.pages.config.ts && npx tsx scripts/qa-testmodus.mts [Screenshot-Ordner]
import { createServer } from "node:http";
import { existsSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { extname, join, normalize } from "node:path";
import { chromium, devices, type Page } from "playwright";
import { newGame, serializeSave, startGame } from "../src/game/engine";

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

let failed = 0, passed = 0;
const executablePath = process.env.KM_CHROME ?? (existsSync("/opt/pw-browsers/chromium") ? "/opt/pw-browsers/chromium" : undefined);
const browser = await chromium.launch({ executablePath, args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream"] });
const real = serializeSave({ ...startGame(newGame(7, "foe", 84, "kronmark", { gameMode: "solo" })), day: 23 });

await Promise.all(([["PC", { viewport: { width: 1366, height: 768 } }], ["Handy hoch", devices["Pixel 7"]], ["Handy quer", devices["Pixel 7 landscape"]]] as const).map(async ([tag, device]) => {
  const check = (name: string, ok: boolean, detail: unknown = "") => {
    if (ok) passed++; else failed++;
    console.log(`${ok ? "PASS" : "FAIL"}: ${tag} ${name}${ok ? "" : " " + JSON.stringify(detail)}`);
  };
  const context = await browser.newContext({ ...device, reducedMotion: "reduce" });
  const page: Page = await context.newPage();
  page.setDefaultTimeout(20_000);
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  const click = (id: string) => page.getByTestId(id).click();
  const shot = async (name: string) => { if (SHOTS) await page.screenshot({ path: join(SHOTS, `${tag.replace(" ", "-")}-${name}.png`) }); };
  // Erreichbar heißt: Ein Klick auf die Mitte des Reiters trifft ihn auch.
  const reachable = () => page.evaluate(() => {
    const r = document.querySelector('[data-testid="test-open"]')!.getBoundingClientRect();
    return (document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2) as HTMLElement | null)?.closest('[data-testid="test-open"]') != null;
  });
  /** Der echte Speicher, gelesen von einer leeren Seite derselben Adresse, die das Spiel nicht lädt. */
  const stored = async () => {
    const p = await context.newPage();
    await p.goto(base + "favicon.svg");
    const all = await p.evaluate(() => JSON.stringify(Object.entries(localStorage).sort()));
    await p.close();
    return all;
  };
  try {
    await page.goto(base + "favicon.svg");
    await page.evaluate((save) => {
      localStorage.setItem("kronmark-v2", save);
      localStorage.setItem("kronmark-probe", "bleibt");
      localStorage.setItem("kronmark-ui", JSON.stringify({ volume: 0.3 }));
    }, real);
    const before = await stored();

    for (const [q, name] of [["schlacht&art=belagerung", "belagerung"], ["stadt", "stadt"], ["karte", "karte"], ["ereignis&id=krise-border_mutiny", "krise"], ["ereignis&id=haendler", "haendler"], ["ereignis&id=szene-calder_letter", "brief"], ["ereignis&id=akt-2", "akt"], ["ereignis&id=aufstieg", "aufstieg"], ["ereignis&id=sieg", "sieg"]]) {
      await page.goto(`${base}?test=${q}`);
      await page.getByTestId("test-open").waitFor();
      await page.waitForTimeout(700);
      check(`Reiter erreichbar: ${name}`, await reachable());
      await shot(name);
    }

    // Auswahl, neuer Kampf und Werte im laufenden Kampf.
    await page.goto(base + "?test");
    await page.getByTestId("test-panel").waitFor();
    await click("test-mode-ereignis");
    await page.getByTestId("test-event").selectOption("aufstieg");
    await click("test-mode-schlacht");
    await click("test-start");
    await page.getByTestId("test-open").waitFor();
    check("Start schließt das Fenster, die Adresse nennt den Ort", page.url().endsWith("?test=schlacht"), page.url());
    await click("test-open");
    await shot("fenster");
    await page.getByLabel("Leben").fill("55");
    await page.getByLabel("Leben").press("Enter");
    await page.getByLabel("Gold", { exact: true }).fill("77");
    await page.getByLabel("Gold", { exact: true }).press("Tab");
    check("Geänderter Wert steht im Link und neben dem Original", (await page.getByTestId("test-link").inputValue()).endsWith("?test=schlacht&werte=pike-health-55") && (await page.getByText("(sonst 10)").count()) === 1, await page.getByTestId("test-link").inputValue());
    await page.keyboard.press("Escape");
    check("Esc schließt nur dieses Fenster", (await page.getByTestId("test-panel").count()) === 0 && (await page.locator('[aria-modal="true"]').count()) === 0);

    // Nach dem Speichern, Laden und einem Tageswechsel im Testmodus bleibt der echte Speicher gleich.
    const inside = await page.evaluate(() => { localStorage.setItem("kronmark-v2", "kaputt"); localStorage.removeItem("kronmark-probe"); return localStorage.getItem("kronmark-v2"); });
    await page.goto(base + "?test=karte");
    await page.getByTestId("test-open").waitFor();
    await page.getByText(/zug\s+beenden/i).first().click();
    await page.getByText(/Tag 5\b/).first().waitFor();
    if (tag === "PC") {
      await page.goto(base + "?test=karte");
      await page.getByTestId("test-open").waitFor();
      await page.getByRole("button", { name: /^Menü/ }).first().click();
      await page.getByRole("button", { name: "Spielstände" }).click();
      await page.getByRole("button", { name: "Speichern & laden" }).click();
      await page.getByRole("button", { name: "Speichern", exact: true }).first().click();
      check("Speichern sagt, dass es nur im Test gilt", (await page.getByText("Nur im Test gemerkt").count()) > 0 && (await page.getByText("Spielstand gespeichert").count()) === 0);
      await shot("gespeichert");
    }
    check("Echte Spielstände, Bestmarken und Einstellungen unverändert", inside === "kaputt" && (await stored()) === before);

    // Notiz und danach ein neuer Ort: Die Aufnahme läuft weiter.
    if (tag !== "PC") {
      await page.goto(base + "?test=karte");
      await page.getByTestId("test-open").waitFor();
      await page.getByRole("button", { name: /^Menü/ }).first().click();
      await page.getByText("Partie aufnehmen").first().click();
      await page.getByTestId("rec-start-clips").click();
      await page.getByTestId("rec-bar").waitFor();
      check("Reiter und Notizknopf überdecken sich nicht", await reachable() && await page.evaluate(() => {
        const [a, b] = ["test-open", "rec-bar"].map((id) => document.querySelector(`[data-testid="${id}"]`)!.getBoundingClientRect());
        return a.bottom <= b.top || b.bottom <= a.top || a.right <= b.left;
      }));
      await click("test-open");
      await click("test-mode-schlacht");
      await click("test-start");
      await page.waitForTimeout(500);
      check("Aufnahme läuft nach dem Ortswechsel weiter, der Reiter bleibt frei", await reachable() && await page.getByTestId("rec-note").isVisible());
      await shot("aufnahme");
    }

    await click("test-open");
    await shot("werte-zuerst");
    await page.getByText("Testmodus verlassen").click();
    await page.getByTestId("kronmark-continue-btn").click();
    await page.getByText(/Tag 23\b/).first().waitFor();
    check("Nach dem Verlassen lädt „Fortsetzen“ die echte Partie, ohne Reiter", (await page.getByTestId("test-open").count()) === 0);
  } catch (e) {
    await shot("abbruch");
    check("Ablauf vollständig", false, String(e).slice(0, 400));
  }
  check("keine Fehler auf der Seite", errors.length === 0, errors.slice(0, 3));
  await context.close();
}));
await browser.close();
server.close();
console.log(`${passed} bestanden, ${failed} fehlgeschlagen`);
process.exit(failed ? 1 : 0);
