// Browser-Test für Kampfleiste, Siegbericht und Menüs gegen den Pages-Build (dist-pages).
// Aufruf: npx vite build --config vite.pages.config.ts && npx tsx scripts/qa-battle-menus.mts [Screenshot-Ordner]
import { createServer } from "node:http";
import { existsSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { extname, join, normalize } from "node:path";
import { chromium, type Page } from "playwright";
import { attackTarget, combatMoraleOf, CRISIS_EVENTS, deserializeSave, merchantGearPrice, newGame, propPreview, recordFactionMemory, serializeSave, startGame, tryMove, type Game } from "../src/game/engine";
import { ARTS, GNOSIS_CORE_IDS, RUNE_SMITH, SPELLS, type ArtId, type SpellId } from "../src/game/content";

const DIST = join(process.cwd(), "dist-pages");
const SHOTS = process.argv[2] ?? "";
const ONLY = process.argv[3] ?? ""; // nur einen Punkt prüfen, z. B. "4"
const run = (n: string) => !ONLY || ONLY === n;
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

let passed = 0;
let failed = 0;
function check(name: string, ok: boolean, detail = "") {
  if (ok) passed++; else failed++;
  console.log(`${ok ? "PASS" : "FAIL"}: ${name}${ok ? "" : " " + detail}`);
}

const executablePath = process.env.KM_CHROME ?? (existsSync("/opt/pw-browsers/chromium") ? "/opt/pw-browsers/chromium" : undefined);
const browser = await chromium.launch({ executablePath, args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader"] });
const read = async (p: Page): Promise<Game> => {
  await p.waitForTimeout(250);
  const g = deserializeSave((await p.evaluate(() => localStorage.getItem("kronmark-v2"))) ?? "") as unknown as Game & { game?: Game };
  return (g?.game ?? g) as Game;
};

for (const viewport of [{ width: 1920, height: 1080 }, { width: 1366, height: 768 }]) {
  const tag = `${viewport.width}x${viewport.height}`;
  const errors: string[] = [];
  const shot = async (p: Page, name: string) => { if (SHOTS) await p.waitForTimeout(350).then(() => p.screenshot({ path: join(SHOTS, `${name}-${tag}.png`) })); };
  const open = async (g: Game, ready: string) => {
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
    await page.getByTestId(ready).first().waitFor();
    await page.waitForTimeout(700);
    const skip = page.getByTestId("act1-prologue-skip");
    if (await skip.isVisible().catch(() => false)) await skip.click();
    // Selbst öffnende Fenster (Kampagne) schließen.
    if (g.mode === "map" && !g.activeCrisisEvent) for (let i = 0; i < 3 && (await page.locator('[role="dialog"]').count()); i++) { await page.keyboard.press("Escape"); await page.waitForTimeout(150); }
    return page;
  };

  // 1. Verteidigen: gesperrt mit sichtbarem Grund, mit Schild und Harnisch wirksam.
  if (run("1")) {
    const p = await open(combatGame(), "combat-command-bar");
    const btn = p.getByRole("button", { name: "Verteidigen", exact: true });
    const before = await read(p);
    await btn.focus();
    await p.keyboard.press("Enter");
    const after = await read(p);
    const tip = p.getByTestId("combat-order-tip");
    const text = (await tip.count()) ? await tip.innerText() : "";
    check(`${tag} Verteidigen ohne Schild: gesperrt, Grund sichtbar, Zug bleibt`,
      (await btn.getAttribute("aria-disabled")) === "true" && /Schild/.test(text) && after.combat!.cursor === before.combat!.cursor, text);
    await shot(p, "verteidigen-gesperrt");
    await p.close();
    const p2 = await open(combatGame((g) => {
      g.players[0].hero.worn.shield = "shield";
      g.players[0].hero.skills = { ...g.players[0].hero.skills, armorer: 1 };
    }), "combat-command-bar");
    await p2.getByRole("button", { name: "Verteidigen", exact: true }).click();
    const done = (await read(p2)).combat!;
    check(`${tag} Verteidigen mit Schild und Harnisch: Trupp in Schutzstellung, Zug wechselt, Eintrag im Kampflog`,
      !!done.units[0].guard && done.guardUsed && done.cursor !== 0 && done.log.some((l) => l.includes("Schutzstellung")), JSON.stringify(done.log.slice(0, 2)));
    await shot(p2, "verteidigen-wirksam");
    await p2.close();
  }

  // 2. Schilder benachbarter Trupps mit allen drei Zuständen verdecken sich nicht.
  if (run("2")) {
    const g = combatGame((x) => { x.players[0].hero.army = (["pike", "bow", "rider", "wolf"] as const).map((unitId) => ({ unitId, count: 12 })); });
    [[1, 1], [2, 1], [1, 2], [2, 2]].forEach(([x, y], i) => Object.assign(g.combat!.units[i], { x, y, guard: true, bleeding: 2, burning: 2 }));
    const p = await open(g, "combat-unit-badge");
    await p.waitForTimeout(600);
    const boxes = await p.getByTestId("combat-unit-badge").evaluateAll((els) => els.map((e) => { const r = e.getBoundingClientRect(); return { t: (e as HTMLElement).innerText.replace(/\s+/g, " "), l: r.left, r: r.right, o: r.top, u: r.bottom }; }));
    const hits = boxes.flatMap((a, i) => boxes.slice(i + 1).filter((b) => a.l < b.r - 1 && b.l < a.r - 1 && a.o < b.u - 1 && b.o < a.u - 1).map((b) => a.t + " / " + b.t));
    check(`${tag} Zustandsschilder von vier Nachbartrupps verdecken sich nicht`, boxes.length === g.combat!.units.length && hits.length === 0, JSON.stringify([boxes.length, hits]));
    await shot(p, "schilder");
    await p.close();
  }

  // 3. Die Kampfleiste behält beim Zeigen auf ein Ziel ihre Höhe, auch mit vollem Zauberbuch und drei Objekten.
  if (run("3")) for (const full of [false, true]) {
    const g = combatGame((x) => { if (full) { x.players[0].hero.spells = Object.keys(SPELLS) as SpellId[]; x.players[0].hero.army.reverse(); } });
    g.combat!.props = (["oil_barrel", "rune_pylon", "crumbling_pillar"] as const).map((kind, i) => ({ id: "qa" + i, kind, side: 0, intact: true, x: 3, y: i * 2 })) as typeof g.combat.props;
    const p = await open(g, "combat-command-bar");
    const size = async () => {
      const a = await p.locator('[data-kronmark-3d-stage="combat"]').boundingBox();
      const b = await p.getByTestId("combat-command-bar").boundingBox();
      return JSON.stringify([a?.height, b?.height]);
    };
    const calm = await size();
    await p.locator('[data-testid="combat-initiative-strip"] li[data-side="1"]').first().hover();
    await p.getByTestId("combat-hover-preview").waitFor();
    const aimed = await size();
    const bar = (await p.getByTestId("combat-command-bar").boundingBox())!.height;
    check(`${tag} Kampfleiste bleibt beim Zielen gleich hoch${full ? " (volles Zauberbuch)" : ""}`, calm === aimed && bar <= 80, calm + " / " + aimed);
    const reach = await p.getByTestId("combat-spellbook-bar").evaluate((el) => (el.firstElementChild as HTMLElement).getBoundingClientRect().left >= el.getBoundingClientRect().left - 1);
    check(`${tag} Erster Zauber der Leiste ist erreichbar${full ? " (volles Zauberbuch)" : ""}`, reach);
    await shot(p, full ? "leiste-voll" : "leiste");
    await p.close();
  }

  // 4. Siegbericht nennt die Beute, auch wenn es keine gab.
  if (run("4")) for (const [name, bag, want] of [["Oger", [], /Relikt: \S+/], ["Oger-Horde", ["glass", "glass", "glass", "glass", "glass", "glass"], /Beutel voll/], ["Plünderer-Bande", [], /trugen nichts/]] as const) {
    const g = combatGame((x) => { x.players[0].hero.bag = [...bag]; x.monsters[0].army[0].count = 8; });
    g.monsters[0].name = name;
    g.combat!.enemyName = name;
    const p = await open(g, "combat-command-bar");
    await p.getByRole("button", { name: "Schnellkampf" }).click();
    const loot = p.getByTestId("combat-loot");
    await loot.waitFor({ timeout: 9000 }).catch(() => {});
    const text = (await loot.count()) ? await loot.innerText() : "fehlt";
    check(`${tag} Siegbericht nennt Beute (${name}${bag.length ? ", Beutel voll" : ""})`, want.test(text), text);
    const calm = p.getByTestId("combat-order-gain");
    const calmText = (await calm.count()) ? await calm.innerText() : "fehlt";
    check(`${tag} Siegbericht nennt die Ordnung der nahen Festung (${name})`, /atmet auf: Ordnung \+6, jetzt \d+\./.test(calmText), calmText);
    await shot(p, "beute-" + name);
    await p.close();
  }

  // 5. Leere Kasse: Knöpfe sind gesperrt und nennen den genauen Fehlbetrag.
  if (run("5")) {
    const g = baseGame();
    g.players[0].resources = { gold: 100, wood: 1, ore: 0, crystal: 0, gems: 0 };
    g.players[0].hero.bag = ["glass", "helm"];
    const p = await open(g, "hud-hero-sheet-btn");
    const probe = async (name: string, id: string, want: string) => {
      const b = p.getByTestId(id).first();
      const text = (await b.count()) ? (await b.innerText()).replace(/\s+/g, " ") : "Knopf fehlt";
      check(`${tag} ${name}: gesperrt, nennt „${want}“`, text.includes(want) && (await b.isDisabled()), text);
      await shot(p, "fehlbetrag-" + name);
    };
    await p.getByRole("button", { name: "Forschung" }).first().click();
    await probe("Forschung", "tech-eco_ledger", "Fehlt: 300 Gold, 2 Holz");
    await p.keyboard.press("Escape");
    await p.getByRole("button", { name: "Kronrat" }).first().click();
    await probe("Kronrat", "council-war1", "Fehlt: ");
    await p.keyboard.press("Escape");
    await p.getByRole("button", { name: "Reich", exact: true }).first().click();
    await p.getByRole("button", { name: /Festung & Provinz/ }).click();
    await p.getByRole("button", { name: /errichten/ }).first().click();
    await probe("Reich", "chain-refinery", "Fehlt: ");
    await p.keyboard.press("Escape");
    await p.keyboard.press("e");
    await p.getByRole("button", { name: /Reliquiar-Schmiede/ }).click();
    await probe("Reliquiar", "core-" + GNOSIS_CORE_IDS[0], "Fehlt: ");
    await p.close();
  }

  // 6. Heldenbogen: Vorschau-Karte und Beschreibungen vollständig sichtbar.
  if (run("6")) {
    const g = baseGame();
    g.players[0].hero.bag = (Object.keys(ARTS) as ArtId[]).sort((a, b) => ARTS[b].blurb.length - ARTS[a].blurb.length).slice(0, 6);
    const p = await open(g, "hud-hero-sheet-btn");
    await p.keyboard.press("h");
    await p.getByTestId("hero-tab-gear").click();
    await p.getByTestId("bag-item-0").hover();
    const cut = await p.getByTestId("hero-panel-gear").evaluate((el) => {
      const right = el.getBoundingClientRect().right + 1;
      return [...el.querySelectorAll<HTMLElement>("*")].filter((x) => x.getBoundingClientRect().right > right || (getComputedStyle(x).textOverflow === "ellipsis" && x.scrollWidth > x.clientWidth)).map((x) => x.innerText?.slice(0, 40));
    });
    check(`${tag} Heldenbogen: nichts abgeschnitten`, cut.length === 0, JSON.stringify(cut.slice(0, 4)));
    await shot(p, "heldenbogen");
    await p.close();
  }

  // 8. Krisen-Schilder behalten ihre Farben.
  if (run("8")) {
    const g = baseGame();
    g.activeCrisisEvent = Object.keys(CRISIS_EVENTS)[0] as Game["activeCrisisEvent"];
    const p = await open(g, "hud-hero-sheet-btn");
    const chips = await p.locator(".km-crisis-chip, [class*='km-crisis-chip-']").evaluateAll((els) => els.map((e) => [e.className.split("-").pop(), getComputedStyle(e).color]));
    const tones = new Map(chips as [string, string][]);
    check(`${tag} Krisen-Schilder: je Art eine eigene Farbe`, tones.size >= 2 && new Set(tones.values()).size === tones.size, JSON.stringify([...tones]));
    await shot(p, "krise");
    await p.close();
  }

  // 9. Keine Technikwörter in den Fenstern; die Kampagne nennt Spieltag und Kalender der Kopfzeile zugleich.
  if (run("9")) {
    const g = baseGame();
    g.day = 9;
    if (g.campaign) g.campaign.completedActs = [1];
    const p = await open(g, "hud-hero-sheet-btn");
    const bad = /\bT[1-4]\b|\bSlots?\b|Cooldown|9×5|Grid|gedeckelt|additiv|Spread|refinery|cathedral|\bXP\b|Autosave|->|\d ?G\b|G\/T\b/;
    const tabs: [string, string, string?][] = [["Forschung", "t"], ["Kronrat", "c"], ["Reich", "w"], ["Festung", "w", "Festung & Provinz"], ["Handel", "w", "Handel & Markt"], ["Kriegskasse", "w", "Kriegskasse"], ["Evolution", "e"], ["Reliquiar", "e", "Reliquiar-Schmiede"], ["Heldenbogen", "h"]];
    for (const [name, key, tab] of tabs) {
      await p.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
      if (key === "t") await p.getByRole("button", { name: "Forschung" }).first().click(); else await p.keyboard.press(key);
      const win = p.locator('[role="dialog"]').last();
      await win.waitFor();
      if (tab) await win.getByRole("button", { name: new RegExp(tab) }).first().click();
      const hit = (await win.innerText()).split("\n").filter((l) => bad.test(l));
      check(`${tag} ${name}: keine Technikwörter`, hit.length === 0, JSON.stringify(hit.slice(0, 5)));
      await shot(p, "texte-" + name);
      await p.keyboard.press("Escape");
      await p.waitForTimeout(150);
    }
    await p.getByRole("button", { name: /Kampagne/ }).first().click();
    const camp = await p.getByTestId("campaign-modal").innerText();
    check(`${tag} Kampagne erklärt Spieltag und Kalender`, /Spieltag 9.*Woche 2, Tag 2/.test(camp), camp.slice(0, 200));
    await shot(p, "texte-Kampagne");
    await p.close();
  }

  if (run("10")) {
    // Karawane: Der Knopf nennt den Preis samt Ruf bei der Hanse, bezahlt wird genau dieser, danach steigt der Ruf.
    const g = baseGame();
    g.players[0].resources.gold = 5000;
    g.players[0].hero.bag = [];
    g.merchants = [{ id: "qa-hanse", name: "Wagen", x: g.players[0].hero.x, y: g.players[0].hero.y, stock: ["sword", "shield"], discountPct: 10 }];
    g.activeMerchantId = "qa-hanse";
    recordFactionMemory(g, "guild", "trade_pact", 20);
    const price = merchantGearPrice(g, g.merchants[0], "sword");
    const p = await open(g, "guild-standing");
    const win = p.locator('[role="dialog"]').last();
    await win.waitFor();
    const text = await win.innerText();
    await shot(p, "karawane");
    await win.getByRole("button", { name: `Kaufen (${price} G)` }).first().click();
    const after = await read(p);
    check(`${tag} Karawane: Ruf bei der Hanse senkt den angezeigten und bezahlten Preis`,
      /10 % Rabatt/i.test(text) && text.includes("Ausrüstung ist dadurch 10 % günstiger") && text.includes("Gewogen (+30)") && after.players[0].resources.gold === 5000 - price && (await win.innerText()).includes("(+34)"), text.slice(0, 400));
    await p.close();
    // Pfade aus der ausgelagerten Tabelle müssen unter /kronmark/ liegen, sonst fehlt live das Bild.
    const g2 = baseGame();
    g2.activeMerchantId = g2.merchants!.find((m) => m.name === RUNE_SMITH.name)!.id;
    const p2 = await open(g2, "smith-quote");
    const face = p2.locator(`img[alt="${RUNE_SMITH.name}"]`);
    check(`${tag} Händler: Das Porträt aus der ausgelagerten Tabelle lädt wie auf der echten Seite`,
      await face.evaluate(async (el: HTMLImageElement) => { await el.decode().catch(() => {}); return el.naturalWidth > 0; }), (await face.getAttribute("src")) ?? "");
    await p2.close();
  }

  if (run("11")) {
    // Schmiede: Der Verkaufsknopf nennt den Betrag, den die Engine zahlt, auch bei Zweitstück und verschmolzener Stufe.
    const g = baseGame();
    const town = g.towns.find((t) => t.owner === 0)!;
    Object.assign(g.players[0].hero, { x: town.x, y: town.y, worn: {}, bag: ["sword", "sword"], gearUpgrades: { sword: 3 }, gearTiers: { sword: 2 } });
    g.mode = "town";
    g.focusTown = town.id;
    const p = await open(g, "stronghold-3d-root");
    const paid: string[] = [];
    await p.getByRole("button", { name: "Schmiede" }).first().click();
    for (let i = 0; i < 2; i++) {
      const before = (await read(p)).players[0].resources.gold;
      const label = Number((await p.getByTestId("sell-sword").innerText()).replace(/\D/g, ""));
      if (!i) await shot(p, "schmiede");
      await p.getByTestId("sell-sword").click();
      paid.push(`${label}=${(await read(p)).players[0].resources.gold - before}`);
    }
    const poor = structuredClone(g);
    poor.players[0].hero.gearUpgrades = { sword: 1 };
    poor.players[0].resources = { gold: 9000, wood: 0, ore: 0, crystal: 0, gems: 0 };
    const q = await open(poor, "stronghold-3d-root");
    await q.getByRole("button", { name: "Schmiede" }).first().click();
    const why = await q.getByTestId("forge-missing-sword").innerText();
    await shot(q, "schmiede-fehlt");
    check(`${tag} Schmiede: Gesperrter Ausbau nennt, was fehlt`, /fehlen: \d+ (Erz|Kristall)/.test(why), why);
    await q.close();
    check(`${tag} Schmiede: Verkaufsknopf nennt den bezahlten Betrag, Zweitstück und Ausbau`, paid.every((x) => x.split("=")[0] === x.split("=")[1]) && paid[0] !== paid[1], paid.join(" "));
    await p.close();
  }

  if (run("12")) {
    // Moral: Der Kampf nennt den Wert, mit dem die Engine rechnet, samt Gründen.
    const fight = combatGame((g) => {
      const { x, y } = g.players[0].hero;
      g.supplyRoutes = [{
        id: "qa", owner: 0, townId: 0, mineX: x, mineY: y, resource: "ore", baseYield: 2, tier: 1, path: [{ x, y }],
        progress: 0, direction: 1, status: "active", blockaded: false, plunderCooldown: 0, unbrokenDays: 2,
      }];
    });
    const want = combatMoraleOf(fight, fight.combat!, 0);
    const p = await open(fight, "combat-command-bar");
    await p.getByRole("button", { name: /Details/ }).click();
    const text = await p.getByTestId("morale-0").innerText();
    await shot(p, "moral");
    check(`${tag} Kampf: Angezeigte Moral = Moral der Engine, Nachschub steht dabei`, text.includes(`Moral ${want > 0 ? "+" : ""}${want}`) && text.includes("Nachschub +1"), text);
    await p.close();
  }

  if (run("13")) {
    // Fässer und Säulen: Der Zeiger nennt Schaden und Preis, bevor der Klick den Zug kostet.
    const fight = combatGame(() => {});
    // Säule löst das Fass aus: Zwei Haufen werden getroffen, jeder steht mit seinen eigenen Zahlen da.
    fight.combat!.props = [{ id: "s", kind: "crumbling_pillar", side: 1, intact: true }, { id: "f", kind: "oil_barrel", side: 1, intact: true }];
    fight.combat!.units.push({ ...structuredClone(fight.combat!.units.find((u) => u.side === 1)!), unitId: "wolf", count: 40, topHp: 0, y: 0 });
    fight.combat!.units.find((u) => u.side === 1)!.count = 6;
    fight.combat!.order.push(fight.combat!.units.length - 1);
    const prop = fight.combat!.props[0];
    const says = propPreview(fight, prop.id)!;
    const p = await open(fight, "combat-command-bar");
    await p.getByTestId(`combat-prop-${prop.kind}`).first().hover();
    const text = await p.getByTestId("combat-prop-preview").innerText();
    await shot(p, "fass");
    check(`${tag} Arena-Objekt: Vorschau vor dem Klick nennt Wirkung und Zugkosten`,
      text.includes("Kostet den Zug") && text.includes(says.note) && says.hits!.length > 0, text);
    const shown = await Promise.all(says.hits!.map((x) => p.getByTestId(`prop-hit-${x.idx}`).innerText()));
    check(`${tag} Arena-Objekt: Jeder getroffene Haufen steht mit eigenen Verlusten da`,
      says.hits!.length === 2 && says.hits!.every((x, i) => shown[i].includes(`−${x.dmg} LP`) && shown[i].includes(x.killed ? `${x.killed} TOT` : "0 Verluste")), shown.join(" | "));
    await p.close();
  }

  // 14. Schadenszahl, Lebenspunkte und Blitz erscheinen erst mit dem Pfeil, genau einmal; ein Extrazug wird angesagt.
  if (run("14")) {
    const bowGame = () => combatGame((x) => { x.players[0].hero.army = [{ unitId: "bow", count: 12 }, { unitId: "pike", count: 5 }]; });
    // Ein Seed, bei dem der erste Schuss durch gute Moral einen zweiten Zug bringt.
    const g = bowGame();
    for (g.seed = 1; g.seed < 400 && !attackTarget(g, 2).combat?.units[0].moraleDone; g.seed++);
    const p = await open(g, "combat-unit-badge");
    await p.waitForTimeout(900);
    const foe = p.getByTestId("combat-unit-badge").filter({ hasText: "/" }).last();
    const boxes = await p.getByTestId("combat-unit-badge").evaluateAll((els) => els.map((e) => { const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.bottom }; }));
    // Vorderster Haufen: Auf Sechsecken stehen die Reihen versetzt, der äußerste rechte wird vom vorderen verdeckt.
    const aim = boxes.sort((a, b) => b.y - a.y)[0];
    await foe.waitFor();
    await p.evaluate("window.__name = (f) => f"); // Hilfsname, den tsx in Funktionen einsetzt
    await p.evaluate(() => {
      const w = window as unknown as { log: { t: number; pops: string[]; foe: string; note: string; mark: string }[]; t0: number };
      w.log = []; w.t0 = 0;
      window.addEventListener("click", () => { w.t0 = performance.now(); }, true);
      const text = (q: string) => [...document.querySelectorAll(q)].map((e) => (e as HTMLElement).innerText.replace(/\s+/g, " "));
      const tick = () => {
        if (w.t0) {
          const bs = [...document.querySelectorAll('[data-testid="combat-unit-badge"]')].sort((a, b) => b.getBoundingClientRect().bottom - a.getBoundingClientRect().bottom);
          w.log.push({ t: performance.now() - w.t0, pops: text('[data-testid="combat-damage-popup"]').filter((x) => /LP/.test(x)), foe: /(\d+)\s*[A-Za-zÄÖÜäöüß-]+\s*\d+\/\d+/.exec((bs[0] as HTMLElement | undefined)?.innerText ?? "")?.[0].replace(/\s+/g, " ") ?? "", note: text('[data-testid="combat-morale-note"]').join(), mark: text('[data-testid="combat-active-marker"]').join() });
        }
        requestAnimationFrame(tick);
      };
      tick();
    });
    await p.mouse.move(aim.x, aim.y + viewport.height * 0.08);
    await p.mouse.click(aim.x, aim.y + viewport.height * 0.08);
    await p.waitForTimeout(150);
    await shot(p, "schuss-0");
    await p.waitForTimeout(250);
    await shot(p, "schuss-1");
    await p.waitForTimeout(1500);
    const log = await p.evaluate(() => (window as unknown as { log: { t: number; pops: string[]; foe: string; note: string; mark: string }[] }).log);
    const first = log.findIndex((l) => l.pops.length > 0);
    const drop = log.findIndex((l) => l.foe !== log[0].foe);
    const info = JSON.stringify([log.length, log[first], log[drop], log[0]]);
    check(`${tag} Schuss: Schadenszahl erst beim Einschlag, nur eine`, first > 0 && log[first].t >= 250 && log.every((l) => l.pops.length <= 1), info);
    check(`${tag} Schuss: Lebenspunkte am Schild sinken im selben Augenblick`, drop > 0 && Math.abs(log[drop].t - log[first].t) < 180, info);
    check(`${tag} Extrazug: Ansage über dem Haufen und Schild „Extrazug“`, log.some((l) => /noch einmal/.test(l.note)) && /Extrazug/i.test(log[log.length - 1].mark), JSON.stringify(log[log.length - 1]));
    await p.close();

    // Ein vernichteter Haufen behält sein Schild, bis der Pfeil trifft.
    const k = bowGame();
    k.combat!.units.push({ ...k.combat!.units[2], count: 1, topHp: 3, x: 6, y: 0 });
    k.combat!.order.push(3);
    const p2 = await open(k, "combat-unit-badge");
    await p2.waitForTimeout(900);
    const weak = p2.getByTestId("combat-unit-badge").filter({ hasText: "3/" }).first();
    const box = (await weak.boundingBox())!;
    await p2.mouse.move(box.x + box.width / 2, box.y + box.height + viewport.height * 0.08);
    await p2.evaluate(`window.kill = []; window.addEventListener("click", () => { const t0 = performance.now(); const f = () => { const q = (s) => document.querySelectorAll(s); window.kill.push([Math.round(performance.now() - t0), q('[data-testid="combat-unit-badge"]').length, [...q('[data-testid="combat-damage-popup"]')].filter((e) => /VERNICHTET/.test(e.innerText)).length]); if (performance.now() - t0 < 1200) requestAnimationFrame(f); }; f(); }, true);`);
    await p2.mouse.click(box.x + box.width / 2, box.y + box.height + viewport.height * 0.08);
    await p2.waitForTimeout(450);
    await shot(p2, "vernichtet");
    await p2.waitForTimeout(600);
    const kill = await p2.evaluate(() => (window as unknown as { kill: number[][] }).kill);
    const goneAt = kill.find((x) => x[1] < kill[0][1])?.[0] ?? -1;
    const wordAt = kill.find((x) => x[2] > 0)?.[0] ?? -1;
    check(`${tag} Vernichteter Haufen: Schild bleibt bis zum Einschlag, „VERNICHTET“ einmal`, goneAt >= 250 && wordAt >= 250 && Math.abs(goneAt - wordAt) < 180 && kill.every((x) => x[2] <= 1), JSON.stringify({ goneAt, wordAt }));
    await p2.close();
  }

  check(`${tag} 0 Konsolen- und Netzwerkfehler`, errors.length === 0, errors.slice(0, 4).join(" | "));
}
await browser.close();
server.close();
console.log(`\nBrowser-Summary: ${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
