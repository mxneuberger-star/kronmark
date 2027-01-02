// Ziel und nächster Schritt auf der Karte: Siegbedingung je Modus, nur mögliche Schritte, nie ein Feld im Nebel verraten.
import { explored, getCampaignState, inSight, marchStep, nearTown, newGame, startGame, threatWord, tryMove, type Game, type Town } from "../../src/game/engine";
import { goalHint } from "../../src/game/goal";

type Check = (name: string, ok: boolean, detail?: string) => void;

export default function (check: Check) {
  const solo = startGame(newGame(3, "foe", 84, "kronmark", { gameMode: "solo" }));
  const coop = startGame(newGame(3, "foe", 84, "kronmark", { gameMode: "coop" }));
  const act = { ...solo, campaign: { ...getCampaignState(solo), pendingAct: null } } as typeof solo;
  const mine = goalHint(act), dark = goalHint({ ...act, seen: [act.seen[0].map(() => false), act.seen[1]] } as typeof solo);
  const owned = { ...act, mines: act.mines.map((m, i) => (i === 0 ? { ...m, owner: 0 as const } : m)) };
  // P-20: Karten-Code 3 bis zur Kaserne nachgespielt. Der Hinweis nennt nur, was wirklich geht.
  // P-35: Freie Minen gehen Lagern vor. Wo es um Lager geht, gehören deshalb schon alle Minen dem Spieler.
  const all = owned.mines.map((m) => ({ ...m, owner: 0 as const }));
  const home = (patch: Partial<Town>, res: Partial<Record<string, number>> = {}, hero = {}, mines = owned.mines) => goalHint({
    ...owned, mines,
    towns: owned.towns.map((t) => (t.id === 0 ? { ...t, ...patch } : t)),
    players: [{ ...owned.players[0], resources: { ...owned.players[0].resources, ...res }, hero: { ...owned.players[0].hero, ...hero } }, owned.players[1]],
  } as typeof solo).step;
  const rich = { gold: 9000, wood: 50, ore: 50 }, army = { buildings: ["hall", "watch", "barracks"] as Town["buildings"], builtToday: true };
  const steps = {
    watch: home({}, rich), tomorrow: home({ buildings: ["hall", "watch"], builtToday: true }, rich), poor: home({ buildings: ["hall", "watch"] }, { gold: 100, wood: 0, ore: 5 }),
    recruit: home({ ...army, pool: { pike: 5 } }, rich), far: home({ ...army, pool: { pike: 5 } }, rich, { x: 20 }), march: home(army, rich, {}, all), mine: home(army, rich),
  };
  // Calder hält Dornwacht: Die Rückeroberung geht vor, auch vor der offenen Kampagnenwahl. Gewonnen ist laut Engine mit Nebelwehr allein.
  const fallen = { ...solo, towns: solo.towns.map((t) => (t.id === 0 ? { ...t, lordHold: true } : t)), coopCapitalCountdown: { playerId: 0 as const, townId: 0, daysLeft: 5 } };
  const lost = goalHint({ ...fallen, players: [{ ...solo.players[0], hero: { ...solo.players[0].hero, x: solo.towns[0].x + 2 } }, solo.players[1]] } as Game);
  check("P-05 Verlorene Festung: Rückeroberung mit Frist und Feld steht vor allem anderen, das Siegziel bleibt der Gegner",
    lost.step === "Erobere Dornwacht zurück: noch 5 Tage, sonst ist der Feldzug verloren" && lost.at?.x === solo.towns[0].x && lost.at?.y === solo.towns[0].y &&
    lost.goal === goalHint(solo).goal && !lost.goal.includes("Dornwacht"), JSON.stringify(lost));
  check("P-05/P-20 Ziel und nächster Schritt: Siegbedingung je Modus, Nebel bleibt Nebel, nur mögliche Schritte",
    goalHint(solo).goal.includes("Nebelwehr") && goalHint(solo).step.includes("Kampagne") && goalHint(coop).goal.includes("Calder") &&
    mine.at != null && explored(act, mine.at.x, mine.at.y) && dark.at == null && dark.step.includes("Nebel") &&
    steps.watch.startsWith("Baue in Dornwacht „Wachturm“, danach die Kaserne") && steps.tomorrow.includes("Morgen") && steps.tomorrow.includes("Kaserne") &&
    steps.poor.includes("1400 Gold und 5 Holz") && steps.recruit.startsWith("Wirb in Dornwacht") && steps.far.startsWith("Reite nach Dornwacht zurück") && /^(Besiege „|Erkunde die Karte)/.test(steps.march) && steps.mine.startsWith("Besetze eine weitere Mine"),
    JSON.stringify({ solo: goalHint(solo), coop: goalHint(coop), mine, dark, steps }));

  // P-05 Nachspiel: Der Rat „Reite zurück“ führt auch über mehrere Tage wirklich heim. Ganze Karte aufgedeckt, Held am anderen Ende des Wegs.
  const lit = { ...owned, seen: owned.seen.map((s) => s.map(() => true)) as Game["seen"], monsters: [], towns: owned.towns.map((t) => (t.id === 0 ? { ...t, ...army, pool: { pike: 5 } } : t)) } as Game;
  const town = lit.towns[0], place = (g: Game, x: number, y: number, mp: number): Game => ({ ...g, mode: "map", players: [{ ...g.players[0], resources: { ...g.players[0].resources, ...rich }, hero: { ...g.players[0].hero, x, y, mp } }, g.players[1]] });
  const spot = Array.from({ length: 30 }, (_, i) => ({ x: town.x + 30 - i, y: town.y })).find((p) => marchStep(place(lit, p.x, p.y, 99), town.x, town.y))!;
  let trip = place(lit, spot.x, spot.y, 6), days = 1;
  const tired = goalHint(place(lit, spot.x, spot.y, 0));
  for (let r = goalHint(trip).ride; r && days < 40; r = goalHint(trip).ride) {
    trip = tryMove(trip, r.x, r.y);
    if (trip.event || trip.activeMapEvent || trip.activeMerchantId) trip = { ...trip, event: null, activeMapEvent: null, activeMerchantId: null };
    if (trip.mode === "map" && !nearTown(trip, town)) { trip = place(trip, trip.players[0].hero.x, trip.players[0].hero.y, 6); days++; }
  }
  check("P-05 Hinreiten bringt den Helden auch über mehrere Tage in die Festung, ohne Marsch rät der Hinweis zum Zugende",
    days > 1 && nearTown(trip, town) && tired.ride == null && tired.step.startsWith("Beende den Zug"), JSON.stringify({ spot, days, at: [trip.players[0].hero.x, trip.players[0].hero.y], tired }));

  // Der Gegner wird genannt und gezeigt, aber nur, wenn die Karte ihn zeichnet und dieses Heer ihn schlägt.
  const near = place({ ...lit, mines: all, towns: lit.towns.map((t) => (t.id === 0 ? { ...t, ...army, pool: {} } : t)) }, town.x, town.y, 20);
  const foe = (name: string, dx: number, count: number) => ({ x: town.x + dx, y: town.y, name, army: [{ unitId: "pike" as const, count }] });
  const open = Array.from({ length: 9 }, (_, i) => i - 4).filter((dx) => dx && inSight(near, town.x + dx, town.y) && marchStep(near, town.x + dx, town.y)).sort((a, b) => Math.abs(a) - Math.abs(b));
  const strong = foe("Riesen", open[0], 9999), weak = foe("Strolche", open[open.length - 1], 1);
  const camp = goalHint({ ...near, monsters: [strong, weak] }), none = goalHint({ ...near, monsters: [strong] });
  check("P-05 Der Hinweis nennt das nächste schlagbare Lager mit Feld und verschweigt das übermächtige",
    open.length > 1 && camp.step.startsWith(`Besiege „Strolche“ (${threatWord(weak.army, near.players[0].hero.army)})`) && camp.at?.x === weak.x && none.at == null && none.step.startsWith("Erkunde die Karte"),
    JSON.stringify({ open, camp, none }));

  // Ebene mit Wasser um die Burg: Es zählt der Weg, nicht die Luftlinie; Eingeschlossene und Lager außer Sicht bleiben ungenannt.
  const plain = (wet: (dx: number, dy: number) => boolean): Game => ({ ...near, terrain: near.terrain.map((_, i) => (wet((i % near.w) - town.x, Math.floor(i / near.w) - town.y) ? "water" : "grass")) });
  const A = foe("Hinterm Wasser", 2, 1), B = foe("Auf dem Weg", -3, 1);
  const wall = plain((dx, dy) => dx === 1 && Math.abs(dy) <= 3), ring = plain((dx, dy) => Math.max(Math.abs(dx - 2), Math.abs(dy)) === 1);
  const hidden = Array.from({ length: 30 }, (_, i) => foe("Im Dunst", i + 1, 1)).find((m) => !inSight(near, m.x, m.y))!;
  const stepOf = (g: Game, ...monsters: Game["monsters"]) => goalHint({ ...g, monsters }).step;
  const seen = { way: stepOf(wall, A, B), alone: stepOf(wall, A), ring: stepOf(ring, A), hidden: stepOf(plain(() => false), hidden) };
  check("P-05 Lagerwahl: kürzester Marsch vor Luftlinie, nichts Unerreichbares, nichts außer Sicht",
    seen.way.includes("„Auf dem Weg“") && seen.alone.includes("„Hinterm Wasser“") && seen.ring.startsWith("Erkunde") && seen.hidden.startsWith("Erkunde"), JSON.stringify(seen));

  const stuck = (mp: number) => goalHint({ ...fallen, players: [{ ...solo.players[0], hero: { ...solo.players[0].hero, x: town.x, y: town.y, mp } }, solo.players[1]] } as Game);
  const inside = stuck(10), spent = stuck(0);
  check("P-05 Held steht in der besetzten Festung: Der Hinweis sagt, dass er hinaus und wieder hinein muss", inside.step.includes("Verlasse sie") && spent.step.includes("Beende den Zug und verlasse sie dafür morgen") && !lost.step.includes("Verlasse"), inside.step);

  // Große, ganz aufgedeckte Karte: Der Rat läuft bei jedem Schritt mit und darf nicht die ganze Karte absuchen. Gezählt werden gelesene Felder, keine Zeit.
  const big = startGame(newGame(3, "foe", 256, "kronmark", { gameMode: "solo" }));
  let reads = 0;
  const wide = {
    ...big, seen: big.seen.map((s) => s.map(() => true)), campaign: { ...getCampaignState(big), pendingAct: null }, mines: big.mines.map((m, i) => (i === 0 ? { ...m, owner: 0 as const } : m)),
    towns: big.towns.map((t) => (t.owner === 0 ? { ...t, buildings: ["hall", "watch", "barracks"], builtToday: true, pool: {} } : t)),
    terrain: new Proxy(big.terrain, { get: (t, k) => { reads++; return Reflect.get(t, k); } }),
  } as Game;
  const rider = big.players[0].hero;
  const counts = [wide, { ...wide, monsters: [...wide.monsters, { x: rider.x + 2, y: rider.y, name: "Nahes Lager", army: [{ unitId: "bandit", count: 1 }] }] } as Game]
    .map((g) => { reads = 0; const step = goalHint(g).step; return { reads, step }; });
  check("Ziel und nächster Schritt: auf 256×256 höchstens ein Zehntel der Felder gelesen, mit und ohne Lager in Sicht",
    big.w * big.h === 65536 && counts.every((c) => c.reads < 6500), JSON.stringify(counts));
}
