// Karawanen ab der Mine, Verträge und Tribut: Vorschau = Ergebnis, kein Trick für Gold oder Erfahrung, alte Stände laden.
import { deserializeSave, diplomacyAction, endTurn, establishTradeRoute, findPath, getFactionMemory, getMarketQuotes, getTownEconomySummary, incomeOf, newGame, sendCaravan, serializeSave, setTradeDiplomacy, startGame, syncSupplyRoutes, tributeCost, tryMove, type Game } from "../../src/game/engine";
import { MARKET_GOODS, type MarketGood } from "../../src/game/content";
import { caravanChoices, cityOffers, freeCities, rivalOffers, sendEnvoy } from "../../src/game/diplomacy";
import { realmLedger } from "../../src/game/realmLedger";
import { caravanPrice, MAX_CARAVANS, tieOf, wishOf } from "../../src/game/ties";

type Check = (name: string, ok: boolean, detail?: string) => void;

const calm = (g: Game): Game => ({ ...g, event: null, offer: null, activeMapEvent: null, activeCrisisEvent: null, mode: "map", combat: null });
function scene(seed: number, world: boolean): Game {
  const g = startGame(newGame(seed, "off", world ? 160 : 60, "kronmark", { gameMode: "solo", ...(world ? { biome: "welt" as const } : {}) }));
  g.monsters = [];
  g.seen = [g.seen[0].map(() => true), g.seen[1]];
  g.players[0].resources = { gold: 30000, wood: 60, ore: 60, crystal: 20, gems: 20 };
  for (const good of MARKET_GOODS) g.mines.find((m) => m.resource === good && m.owner == null)!.owner = 0;
  syncSupplyRoutes(g);
  return calm(g);
}
const at = (g: Game, good: MarketGood) => g.mines.find((m) => m.owner === 0 && m.resource === good)!;
const night = (g: Game) => calm(endTurn(calm(g)));

export default function (check: Check) {
  // Preis: immer unter dem, was ein Kauf kostet, bei jedem Kurs und dem besten Depot.
  const dear: string[] = [];
  let g = scene(3, true);
  const home = g.towns.find((t) => t.owner === 0)!;
  const depot = { chain: "depot", tier: 3, building: null } as const;
  home.economy = { slots: [depot, depot, depot, depot, depot, depot], tax: "normal", order: 25, edict: "none", edictCooldownUntilDay: 0, rebelCooldown: 0 } as never;
  for (let i = 0.7; i <= 1.301; i += 0.05) for (const good of MARKET_GOODS) for (const t of g.towns.filter((o) => o.owner !== 0)) {
    const x: Game = { ...g, cityTies: { [t.id]: { rep: 100, pact: true } }, marketState: { priceIndex: { wood: i, ore: i, crystal: i, gems: i }, prevPriceIndex: { wood: 1, ore: 1, crystal: 1, gems: 1 }, dailyUsed: [{ wood: 0, ore: 0, crystal: 0, gems: 0 }, { wood: 0, ore: 0, crystal: 0, gems: 0 }] } };
    if (caravanPrice(x, t, good) >= getMarketQuotes(x, 0, home.id)[good].buyPrice) dear.push(`${good} ${i.toFixed(2)} ${t.name}`);
  }
  check("Handel: Karawanen zahlen nie so viel, wie dieselbe Ware am Markt kostet", dear.length === 0, dear.slice(0, 4).join(", "));

  g = scene(3, true);
  const city = freeCities(g).known.find((t) => wishOf(g, t) === "ore")!;
  const closed = sendCaravan(g, at(g, "ore").x, at(g, "ore").y, city.id);
  const fee = cityOffers(g, city).find((o) => o.id === "pact")!;
  const signed = sendEnvoy(g, city.id, "pact");
  const ore = at(signed, "ore");
  const plan = caravanChoices(signed, ore).find((c) => c.town.id === city.id)!;
  const run = sendCaravan(signed, ore.x, ore.y, city.id);
  const before = incomeOf({ ...signed, day: signed.day + 1 }, 0), after = incomeOf({ ...run, day: run.day + 1 }, 0);
  const book = realmLedger(run, 0);
  const next = night(run);
  check("Handel: Ohne Vertrag fährt kein Wagen in eine freie Stadt, mit Vertrag bringt er genau das angezeigte Gold",
    at(closed, "ore").caravanTo == null && signed.players[0].resources.gold === 30000 - fee.cost.gold! && plan.gold > 0 && after.gold - before.gold === plan.gold && after.ore < before.ore &&
      book.income.some((r) => r.label === `Karawanen (${city.name})` && r.amount.gold === plan.gold) && next.players[0].resources.gold === book.after.gold, JSON.stringify({ plan: plan.gold, d: after.gold - before.gold }));
  check("Handel: Die Wunschware hebt das Ansehen am Tag um 2, der lange Weg steht auf der Karte", tieOf(next, city.id).rep === 2 && run.supplyRoutes!.find((r) => r.townId === city.id)!.path.length > 10);

  // Umleiten heilt keinen Überfall, ein Vertragsende holt den Wagen zurück.
  run.supplyRoutes!.find((r) => r.townId === city.id)!.plunderCooldown = 2;
  run.supplyRoutes!.find((r) => r.townId === city.id)!.status = "plundered";
  const moved = sendCaravan(run, ore.x, ore.y, null);
  const quit = sendEnvoy(run, city.id, "quit");
  check("Handel: Umleiten heilt keinen Überfall, und nach der Kündigung fährt der Wagen wieder nach Hause",
    moved.supplyRoutes!.find((r) => r.mineX === ore.x && r.mineY === ore.y)!.plunderCooldown === 2 && at(quit, "ore").caravanTo == null && quit.supplyRoutes!.every((r) => r.townId !== city.id) && tieOf(quit, city.id).rep === -30);

  let many = { ...signed, mines: signed.mines.map((m) => ({ ...m, owner: m.resource === "ore" ? 0 as const : m.owner })) } as Game;
  for (const m of many.mines.filter((o) => o.resource === "ore")) many = sendCaravan(many, m.x, m.y, city.id);
  const gold = { ...signed.mines.find((m) => m.resource === "gold")!, owner: 0 as const };
  check("Handel: Höchstens vier Karawanen, und Gold verkauft man nicht", many.mines.filter((m) => m.caravanTo != null).length === MAX_CARAVANS && many.mines.filter((m) => m.resource === "ore").length > MAX_CARAVANS && caravanChoices(signed, gold).every((c) => c.own));

  // Wort halten: kein Kampf unter Vertrag, danach schon.
  const ride = (x: Game) => {
    const n = structuredClone(x), t = n.towns.find((o) => o.id === city.id)!;
    const spot = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => ({ x: t.x + dx, y: t.y + dy })).find((p) => n.terrain[p.y * n.w + p.x] !== "water" && n.terrain[p.y * n.w + p.x] !== "mountain")!;
    Object.assign(n.players[0].hero, spot, { mp: 30 });
    return findPath(n, t.x, t.y)?.length ? tryMove(n, t.x, t.y) : n;
  };
  const held = ride(signed), war = ride(quit);
  const other = freeCities(quit).known.find((t) => t.id !== city.id)!;
  check("Diplomatie: Unter Vertrag greift der Held die Stadt nicht an und verliert keinen Marsch, nach der Kündigung schon; die anderen Städte merken es sich",
    held.mode === "map" && held.players[0].hero.mp === 30 && held.note.includes("Handelsvertrag") && war.mode === "combat" && war.combat!.kind === "siege" && tieOf(war, other.id).rep === -18, `${held.note} ${war.mode} ${tieOf(war, other.id).rep}`);

  // Beitritt ohne Kampf, bis zum Sieg.
  const peace = structuredClone(signed);
  peace.cityTies = Object.fromEntries(peace.towns.filter((t) => t.owner == null).map((t) => [t.id, { rep: 59, pact: true }]));
  const early = sendEnvoy(peace, city.id, "join");
  for (const k of Object.values(peace.cityTies)) k.rep = 60;
  peace.players[0].resources.gold = 90000;
  const guard = city.garrison!.reduce((n, s) => n + Math.floor(s.count / 3), 0);
  const won = sendEnvoy(peace, city.id, "join");
  const mine = won.towns.find((t) => t.id === city.id)!;
  let all = structuredClone(peace);
  all.towns.find((t) => t.id === 1)!.owner = 0;
  for (const t of freeCities(peace).known) if (all.winner == null) all = sendEnvoy(all, t.id, "join");
  check("Diplomatie: Ab Ansehen 60 tritt eine Stadt bei, ein Drittel der Besatzung bleibt, und die fünfte Stadt samt Nebelwehr bringt den Sieg",
    early === peace && mine.owner === 0 && mine.garrison!.reduce((n, s) => n + s.count, 0) === guard && all.winner === 0, `${mine.owner} ${guard} ${all.winner}`);

  // Nebelwehr: Abkommen, Karawane trotz Held am Tor, Angriff erst nach Kündigung.
  let duel = scene(5, false);
  const seat = duel.towns.find((t) => t.owner === 1)!;
  duel = sendEnvoy(duel, "rival", "pact");
  const wood = at(duel, "wood");
  duel = sendCaravan(duel, wood.x, wood.y, seat.id);
  duel = establishTradeRoute(duel, duel.towns.find((t) => t.owner === 0)!.id, seat.id, 0);
  let blocked = 0, ends = 0;
  for (let d = 0; d < 40; d++) {
    duel = night(duel);
    const r = duel.supplyRoutes!.find((q) => q.townId === seat.id && q.owner === 0)!;
    if (r.status !== "active") blocked++;
    if (r.progress === 100) ends++;
  }
  const stop = sendEnvoy(duel, "rival", "quit");
  check("Diplomatie: Mit Nebelwehr fahren Karawanen bis ans Tor, die Kündigung beendet Karawane und Route und kostet Ansehen",
    blocked === 0 && ends > 0 && duel.tradeRoutes!.length === 1 && stop.tradeRoutes!.length === 0 && at(stop, "wood").caravanTo == null && getFactionMemory(stop).rival.attitude <= -25 && rivalOffers(stop).find((o) => o.id === "pact")!.no != null, JSON.stringify({ blocked, ends, a: getFactionMemory(stop).rival.attitude }));

  // Tribut wird teurer, läuft nicht doppelt, und Brechen bringt nicht beliebig Erfahrung.
  let t = scene(5, false);
  t.lord = structuredClone(newGame(5, "foe", 60).lord);
  const xp = t.players[0].hero.xp;
  const costs: number[] = [];
  for (let i = 0; i < 6; i++) { costs.push(tributeCost(t)); t = diplomacyAction(diplomacyAction(t, "tribute"), "provoke"); }
  const once = t.players[0].hero.xp - xp;
  t.day += 8;
  const again = diplomacyAction(t, "tribute"), twice = diplomacyAction(again, "tribute");
  check("Diplomatie: Tribut wird jedes Mal teurer, gilt nicht doppelt, und der Bruch bringt nur einmal je Woche Erfahrung",
    once === 150 && costs[0] === 450 && tributeCost(t) === 600 && again.players[0].resources.gold === t.players[0].resources.gold - 600 && twice.players[0].resources.gold === again.players[0].resources.gold, JSON.stringify({ once, costs }));

  const lastDay = { ...again, day: again.truceUntilDay! };
  check("Diplomatie: Auch am letzten Tag der Waffenruhe lässt sie sich brechen", diplomacyAction(lastDay, "provoke").truceUntilDay === undefined);

  // Waffenruhe schützt Minen: zwei Karten, zehn Tage, acht eigene Minen.
  const kept = (seed: number, truce: boolean) => {
    let c = startGame(newGame(seed, "foe", 60, "kronmark", { gameMode: "solo" }));
    c.mines.filter((m) => m.owner == null).slice(0, 8).forEach((m) => { m.owner = 0; });
    syncSupplyRoutes(c);
    Object.assign(c, { monsters: [], day: 16 }, truce ? { truceUntilDay: 60 } : {});
    c.towns[0].garrison = [{ unitId: "pike", count: 900 }];
    for (let d = 0; d < 10; d++) c = night(c);
    return c.mines.filter((m) => m.owner === 0).length;
  };
  const inWar = kept(5, false) + kept(27, false), inTruce = kept(5, true) + kept(27, true);
  check("Diplomatie: Calder besetzt Minen im Krieg, aber nicht während der Waffenruhe", inWar < 16 && inTruce === 16, `${inWar} ${inTruce}`);

  // Nebelwehr verleibt sich die nächste Stadt ein, nur keine gewogene, und die Karawane dorthin endet.
  const annex = (rep: number) => {
    const c = structuredClone(signed), seat = c.towns.find((o) => o.id === 1)!;
    const next = c.towns.filter((o) => o.owner == null).sort((a, b) => Math.abs(a.x - seat.x) + Math.abs(a.y - seat.y) - Math.abs(b.x - seat.x) - Math.abs(b.y - seat.y) || a.id - b.id)[0];
    c.cityTies = { [next.id]: { rep, pact: true } };
    c.day = 14;
    // Ohne freie Minen gleichen Nebelwehrs Reiter die Wege nicht ab, sonst verdeckt das einen Fehler bei der Annexion.
    c.mines.forEach((m) => { if (m.owner == null) m.owner = 1; });
    const n = night(sendCaravan(c, ore.x, ore.y, next.id));
    return { owner: n.towns.find((o) => o.id === next.id)!.owner, sent: at(n, "ore").caravanTo != null };
  };
  const cold = annex(0), warm = annex(30);
  check("Diplomatie: Nebelwehr nimmt nur Städte, die dir nicht gewogen sind, und mit der Stadt endet die Karawane", cold.owner === 1 && !cold.sent && warm.owner === null && warm.sent, JSON.stringify({ cold, warm }));

  const allied = setTradeDiplomacy(signed, "pact"), banned = setTradeDiplomacy(allied, "embargo");
  check("Diplomatie: Ein Embargo trotz Abkommen kostet bei jeder freien Stadt 10 Ansehen, ohne Abkommen nichts",
    freeCities(signed).known.every((t) => tieOf(banned, t.id).rep === tieOf(allied, t.id).rep - 10 && tieOf(setTradeDiplomacy(signed, "embargo"), t.id).rep === tieOf(signed, t.id).rep));

  // Eigene Zweitstadt: mehr Ordnung, und eine verlorene Mine gibt ihren Platz frei.
  const two = structuredClone(signed);
  two.towns.find((o) => o.id === city.id)!.owner = 0;
  const near = two.mines.filter((m) => m.owner === 0).sort((a, b) => Math.abs(b.x - city.x) + Math.abs(b.y - city.y) - Math.abs(a.x - city.x) - Math.abs(a.y - city.y))[0];
  const fed = sendCaravan(two, near.x, near.y, city.id);
  const order = (x: Game) => getTownEconomySummary(x, city.id).dailyOrderDelta;
  const lost = structuredClone(fed), gone = lost.mines.find((m) => m.x === near.x && m.y === near.y)!;
  Object.assign(gone, { owner: null, lordHold: true });
  syncSupplyRoutes(lost);
  check("Handel: Eine belieferte eigene Stadt gewinnt 2 Ordnung am Tag, eine verlorene Mine verliert ihr Ziel", order(fed) === order(two) + 2 && gone.caravanTo === undefined, `${order(two)} ${order(fed)}`);

  // Spielstand: Neues bleibt erhalten, Kaputtes und Fehlendes stört nicht.
  const back = deserializeSave(serializeSave(run))!;
  const broken = structuredClone(run) as unknown as { cityTies: unknown; envoy: unknown };
  broken.cityTies = { 2: { rep: "viel" } };
  broken.envoy = { tributes: "x" };
  const fixed = deserializeSave(serializeSave(broken as unknown as Game))!;
  check("Handel: Verträge und Karawanen überstehen Speichern und Laden, kaputte Einträge fallen weg",
    JSON.stringify(back.cityTies) === JSON.stringify(run.cityTies) && at(back, "ore").caravanTo === city.id && incomeOf(back, 0).gold === incomeOf(run, 0).gold && !!fixed && fixed.cityTies === undefined && fixed.envoy === undefined && night(fixed).day === fixed.day + 1);

  const coop = startGame(newGame(3, "foe", 84, "kronmark", { gameMode: "coop" } as never));
  const pair = startGame(newGame(3, "foe", 84));
  check("Diplomatie: Zu zweit gibt es keine Boten, und niemand schickt Waren ins fremde Lager", [coop, pair].every((x) => rivalOffers(x).length === 0 && freeCities(x).known.length === 0 && x.mines.every((m) => caravanChoices(x, { ...m, owner: 0 }).every((c) => c.own))));
}
