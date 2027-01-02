// Große Weltkarte: freie Städte, Landschaften, Nebelwehrs Ausbreitung, Reise, Sieg. Ältere Karten bleiben, wie sie waren.
import { cityGuard, heldCities, landMap, WORLD_CALDER_REST, WORLD_CITIES, WORLD_GOAL } from "../../src/game/worldMap";
import {
  autoResolveCombat, decodeShareSeed, deserializeSave, encodeShareSeed, endTurn, findPath, getCampaignState, incomeOf, newGame, openTown, power, serializeSave, startGame, takeSeat, travelBlock, travelTo, tryMove, type Game, type Town,
} from "../../src/game/engine";
import { goalHint } from "../../src/game/goal";
import { classifyTileIntent } from "../../src/game/tileIntent";

type Check = (name: string, ok: boolean, detail?: string) => void;
const make = (seed: number, size = 160, mode: "solo" | "coop" | "hotseat" = "solo") => startGame(newGame(seed, "foe", size, "kronmark", { gameMode: mode, biome: "welt" }));

export default function (check: Check) {
  const g = make(11);
  const again = make(11);
  const free = g.towns.filter((t) => t.owner == null);
  check("Weltkarte: gleicher Code, gleiche Welt, sechs freie Städte mit Besatzung und vier Landschaften",
    serializeSave(g) === serializeSave(again) && free.length === WORLD_CITIES.length && free.every((t) => power(t.garrison ?? []) > 0) && new Set(landMap(g)).size === 4,
    JSON.stringify(free.map((t) => [t.name, t.x, t.y, power(t.garrison ?? [])])));
  check("Weltkarte: nur solo und nur auf der großen Karte", [make(3, 84), make(3, 160, "coop"), make(3, 160, "hotseat")].every((o) => o.towns.length === 2 && o.biome !== "welt"));
  const code = encodeShareSeed({ size: 160, seed: 11, difficulty: "kronmark", coop: false, oaths: [], biome: "welt" });
  check("Weltkarte: Karten-Code und Spielstand behalten Welt und freie Städte",
    decodeShareSeed(code)?.biome === "welt" && JSON.stringify(deserializeSave(serializeSave(g))?.towns) === JSON.stringify(g.towns) && deserializeSave(serializeSave(g))?.biome === "welt", code);

  // Jede Stadt liegt an einer Straße, die zu Fuß bis nach Hause führt.
  const unreachable: string[] = [];
  for (const seed of [1, 7, 42]) {
    const o = make(seed);
    const lit = o.terrain.map(() => true);
    const open = { ...o, monsters: [], lord: null, seen: [lit, lit], players: [{ ...o.players[0], hero: { ...o.players[0].hero, mp: 9999 } }, o.players[1]] } as unknown as Game;
    for (const t of open.towns.slice(1)) {
      const path = findPath(open, t.x, t.y);
      if (path?.at(-1)?.x !== t.x || path.at(-1)?.y !== t.y) unreachable.push(`${seed}:${t.name}`);
    }
  }
  check("Weltkarte: Alle Städte sind zu Fuß erreichbar", unreachable.length === 0, unreachable.join(", "));

  const patch = (base: Game, towns: (t: Town) => Partial<Town>, hero: Partial<Game["players"][0]["hero"]> = {}, rest: Partial<Game> = {}): Game => ({
    ...base, campaign: { ...getCampaignState(base), pendingAct: null }, monsters: [], lord: null, ...rest,
    towns: base.towns.map((t) => ({ ...t, ...towns(t) })),
    players: [{ ...base.players[0], hero: { ...base.players[0].hero, ...hero } }, base.players[1]],
  });
  const city = free[0];
  const camp = { x: city.x + 1, y: city.y, mp: 18, army: [{ unitId: "rider" as const, count: 200 }] };
  const before = patch(g, () => ({}), camp, { seen: [g.terrain.map((_, i) => Math.abs((i % g.w) - city.x) < 4 && Math.abs(Math.floor(i / g.w) - city.y) < 4), g.seen[1]] });
  const won = autoResolveCombat(tryMove(before, city.x, city.y));
  const seen = (s: Game) => s.seen[0].filter(Boolean).length;
  check("Weltkarte: Eine eroberte Stadt gehört dir, bringt Gold, hat Rekruten und deckt ihr Umland auf",
    classifyTileIntent(before, city.x, city.y) === "attack" && won.towns[2].owner === 0 && won.winner == null && incomeOf(won, 0).gold > incomeOf(before, 0).gold && (won.towns[2].pool.pike ?? 0) > 0 && seen(won) > seen(before) + 800,
    JSON.stringify({ owner: won.towns[2].owner, winner: won.winner, seen: [seen(before), seen(won)] }));

  // Sieg erst mit fünf Städten, und nie ohne Nebelwehr.
  const storm = (ids: number[], target: number) => {
    const to = g.towns.find((t) => t.id === target)!;
    const s = patch(g, (t) => (ids.includes(t.id) ? { owner: 0 } : t.id === target ? { garrison: [] } : {}), { ...camp, x: to.x + 1, y: to.y }, { seen: [g.terrain.map(() => true), g.seen[1]] });
    const foe = { ...s.players[1].hero, x: 1, y: 1 };
    return tryMove({ ...s, players: [s.players[0], { ...s.players[1], hero: foe }] }, to.x, to.y).winner;
  };
  check("Weltkarte: Sieg mit fünf Städten samt Nebelwehr, nicht mit vier und nicht ohne Nebelwehr",
    storm([0, 2, 3, 4], 1) === 0 && storm([0, 2, 3], 1) === null && storm([0, 2, 3, 4], 5) === null && storm([0, 2, 3, 4, 5], 6) === null && WORLD_GOAL === 5);

  // Nebelwehr breitet sich aus, freie Besatzungen wachsen, freie Städte häufen keine Rekruten an.
  let idle = patch(g, () => ({}));
  const start = power(idle.towns[2].garrison ?? []);
  for (let i = 0; i < 400 && idle.day < 30 && idle.winner == null; i++) {
    idle = idle.mode === "handoff" ? takeSeat(idle) : endTurn({ ...idle, event: null, offer: null, activeMapEvent: null, activeCrisisEvent: null, combat: null, mode: "map" });
  }
  check("Weltkarte: Nebelwehr holt sich bis Tag 30 zwei Städte, die nächsten zuerst, freie Städte rüsten auf, eingenommene häufen keine Rekruten an",
    heldCities(idle, 1).map((t) => t.id).join() === "1,6,7" && power(idle.towns[2].garrison ?? []) > start && [2, 6].every((id) => JSON.stringify(idle.towns[id].pool) === JSON.stringify(g.towns[id].pool)),
    JSON.stringify({ day: idle.day, held: heldCities(idle, 1).map((t) => t.name), guard: [start, power(idle.towns[2].garrison ?? [])] }));

  // Reise zwischen eigenen Städten.
  const home = g.towns[0];
  const two = patch(g, (t) => (t.id === 2 ? { owner: 0 } : {}), { x: home.x, y: home.y, mp: 18 });
  const inside = openTown(two, 0), there = travelTo(inside, 2), tired = openTown({ ...two, players: [{ ...two.players[0], hero: { ...two.players[0].hero, mp: 4 } }, two.players[1]] }, 0);
  check("Weltkarte: Die Reise bringt den Helden in die andere Stadt und kostet den Tag, müde oder in fremde Städte geht sie nicht",
    there.players[0].hero.x === city.x && there.players[0].hero.mp === 0 && there.focusTown === 2 && inside.players[0].hero.x === home.x &&
    travelTo(tired, 2) === tired && travelTo(inside, 3) === inside && travelBlock(inside, 2) === null && openTown(inside, 2).focusTown === 2 && openTown(inside, 2).players[0].hero.x === home.x);

  // Calder lässt nach einer Eroberung die übrigen Städte eine Weile stehen.
  const besieged = patch(g, (t) => (t.id === 2 ? { owner: 0, garrison: [] } : {}), { x: home.x, y: home.y }, {
    day: 20, lord: { ...g.lord!, x: city.x + 1, y: city.y, army: [{ unitId: "ogre", count: 60 }] },
  });
  const fallen = endTurn(besieged);
  const freed = { ...fallen, towns: fallen.towns.map((t) => (t.id === 2 ? { ...t, lordHold: false } : t)), lord: { ...fallen.lord!, x: city.x + 1, y: city.y }, event: null, activeCrisisEvent: null, activeMapEvent: null, mode: "map" } as Game;
  const after = endTurn(freed);
  check("Weltkarte: Calder nimmt eine Stadt und lässt danach die Städte in Ruhe",
    fallen.towns[2].lordHold === true && (fallen.lord?.cityRestUntil ?? 0) === fallen.day + WORLD_CALDER_REST && after.towns.every((t) => !t.lordHold), JSON.stringify([fallen.towns[2].lordHold, fallen.lord?.cityRestUntil, fallen.day, after.towns.map((t) => t.lordHold)]));

  // Fällt Nebelwehr, bevor fünf Städte beisammen sind: Der geschlagene Held geht in die nächste Stadt und führt dort die Besatzung.
  const seat = g.towns[1];
  const host = { ...camp, x: seat.x - 1, y: seat.y, army: [{ unitId: "rider" as const, count: 400 }] };
  const all = [g.terrain.map(() => true), g.seen[1]] as Game["seen"];
  const fight = (s: Game, t: Town) => autoResolveCombat(tryMove(s, t.x, t.y));
  const near = (from: Town, list: Town[]) => [...list].sort((a, b) => Math.abs(a.x - from.x) + Math.abs(a.y - from.y) - Math.abs(b.x - from.x) - Math.abs(b.y - from.y))[0];
  const routed = fight(patch(g, () => ({}), host, { seen: all }), seat);
  const next = near(seat, free), fled = routed.players[1].hero;
  check("Weltkarte: Verliert Nebelwehr die letzte Stadt, sitzt ihr Held geschlagen in der nächsten freien und führt deren Besatzung",
    routed.winner == null && routed.towns[1].owner === 0 && fled.x === next.x && fled.y === next.y && routed.towns.find((t) => t.id === next.id)!.owner === 1 &&
    power(fled.army) < power(g.players[1].hero.army) + power(next.garrison ?? []) && power(fled.army) > power(next.garrison ?? []) && !routed.towns.find((t) => t.id === next.id)!.garrison?.length,
    JSON.stringify({ fled: [fled.x, fled.y, fled.army], next: next.name, owner: routed.towns.map((t) => t.owner) }));
  // Hält sie mehrere, flieht er in die nächste, nicht in die erste der Liste. Die Stadt danach kommt ohne geschenkte Wache.
  const rich = fight(patch(g, (t) => (t.owner == null ? { owner: 1 } : {}), host, { seen: all }), seat);
  const taken = fight(patch(rich, () => ({}), { ...host, x: next.x - 1, y: next.y, mp: 18 }, { mode: "map", offer: null, event: null, seen: all }), next);
  const own = taken.towns.find((t) => t.id === next.id)!;
  check("Weltkarte: Der geschlagene Held flieht in die nächste eigene Stadt, und wer sie nimmt, schlägt auch ihre Wache",
    next.id !== free[0].id && rich.players[1].hero.x === next.x && rich.players[1].hero.y === next.y && own.owner === 0 && !own.garrison?.length && (taken.players[1].hero.x !== next.x || taken.players[1].hero.y !== next.y),
    JSON.stringify({ to: [rich.players[1].hero.x, rich.players[1].hero.y], owner: own.owner, garrison: own.garrison }));

  const last = fight(patch(g, (t) => (t.owner == null ? { owner: 0, garrison: [] } : {}), host, { seen: all }), seat);
  check("Weltkarte: Wer alle anderen Städte hält und dann Nebelwehr schlägt, gewinnt", last.winner === 0 && last.mode === "victory", `${last.winner} ${last.mode}`);

  const occupied = patch(g, (t) => (t.id === 2 ? { owner: 1, lordHold: true, garrison: [] } : {}), camp, { seen: before.seen });
  const liberated = tryMove(occupied, city.x, city.y);
  check("Weltkarte: Eine von Calder befreite Stadt gehört dir und öffnet ihr Umland", liberated.towns[2].owner === 0 && !liberated.towns[2].lordHold && seen(liberated) > seen(occupied) + 800, JSON.stringify([liberated.towns[2].owner, seen(liberated)]));
  check("Weltkarte: Steht Calder vor dem Tor, gibt es keine Reise", [home, city].every((t) => travelBlock({ ...inside, lord: { ...g.lord!, alive: true, x: t.x + 1, y: t.y } }, 2)?.includes("Tor")));

  // Der Zeiger auf fernen Feldern (P-77): Beim zweiten Mal wird die Karte nicht mehr gelesen.
  let reads = 0;
  const watched = { ...before, terrain: new Proxy(before.terrain, { get: (t, k) => { reads++; return Reflect.get(t, k); } }) } as Game;
  const first = classifyTileIntent(watched, city.x, city.y), cost = reads;
  check("Weltkarte: Ein ruhender Zeiger rechnet den Ritt nur einmal", cost > 0 && classifyTileIntent(watched, city.x, city.y) === first && reads === cost, `${cost}, ${reads}`);

  const hint = goalHint(g);
  check("Weltkarte: Der Zielkasten nennt Zahl und Pflichtstadt", hint.goal.includes("5 Städte") && hint.goal.includes("Nebelwehr") && hint.goalAt?.x === city.x && cityGuard(3).length === 3, JSON.stringify(hint));
}
