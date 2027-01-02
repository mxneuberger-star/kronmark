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
  check("Weltkarte: Nebelwehr holt sich bis Tag 30 zwei Städte, die nächsten zuerst, freie Städte rüsten auf",
    heldCities(idle, 1).map((t) => t.id).join() === "1,6,7" && power(idle.towns[2].garrison ?? []) > start && JSON.stringify(idle.towns[2].pool) === JSON.stringify(g.towns[2].pool),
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

  const hint = goalHint(g);
  check("Weltkarte: Der Zielkasten nennt Zahl und Pflichtstadt", hint.goal.includes("5 Städte") && hint.goal.includes("Nebelwehr") && hint.goalAt?.x === city.x && cityGuard(3).length === 3, JSON.stringify(hint));
}
