// Stadtbau: Bauleute sind nach großen Bauten gebunden, Häuser wachsen in eine von zwei Richtungen.
import { BUILDINGS, TECH_TREE, type BuildingId } from "../../src/game/content";
import { build, buildPreview, deserializeSave, endTurn, getTownEconomySummary, incomeOf, evaluateCommanderIntent, terrainAt, newGame, openTown, recruitDiscountOf, researchRateOf, serializeSave, startGame, wallMulOf, type Game } from "../../src/game/engine";
import { branchBlock, branchFx, chooseBranch, freeCrew, loseCrew, TOWN_BRANCHES } from "../../src/game/townBranch";

type Check = (name: string, ok: boolean, detail?: string) => void;

export default function (check: Check) {
  const fresh = (techs: string[] = [], houses = ["hall", "watch", "barracks", "market", "citadel", "spire"]): Game => {
    const g = structuredClone(startGame(newGame(11, "foe", 84, "kronmark", { gameMode: "solo" }))) as Game;
    Object.assign(g, { monsters: [], lord: null, eventSites: [], merchants: [] });
    if (g.campaign) g.campaign.pendingAct = null;
    g.players[0].resources = { gold: 20000, wood: 60, ore: 60, crystal: 20, gems: 20 };
    g.players[0].research = { completed: techs as never, active: null };
    g.towns[0].buildings = houses as BuildingId[];
    return openTown(g, 0);
  };
  const night = (g: Game): Game => openTown(endTurn({ ...structuredClone(g), mode: "map", focusTown: null, event: null, offer: null, activeMapEvent: null, activeCrisisEvent: null } as Game), 0);

  // Großer Bau bindet, kleiner nicht; der Stand überlebt Speichern.
  let g = build(fresh([], ["hall", "watch", "barracks"]), "stable");
  const note = buildPreview(g, "market")?.reasonDe;
  g = deserializeSave(serializeSave(night(g)))!;
  const second = g.towns[0].builtToday;
  g = night(openTown(g, 0));
  const third = g.towns[0].builtToday;
  const day2 = g.day;
  const small = night(build(fresh([], ["hall"]), "watch"));
  check("Stadtbau: Der Stall bindet die Bauleute drei Tage, der Wachturm einen", second && !third === (day2 === 4) && !small.towns[0].builtToday && note === "Die Bauleute haben bis Tag 4 zu tun.", `${second} ${third} Tag ${day2} „${note}“`);
  while (g.day < 4) g = night(g);
  check("Stadtbau: Danach geht es weiter", !g.towns[0].builtToday && g.towns[0].crewUntil === undefined && !!buildPreview(g, "market")?.allowed);

  // Zweigpunkt: braucht Forschung, kostet, ist endgültig.
  const locked = fresh(), open = fresh(["war_drill", "eco_ledger"]);
  const grown = chooseBranch(open, "barracks", 0);
  check("Zweigpunkt: Ohne Forschung zu, mit Forschung offen", chooseBranch(locked, "barracks", 0) === locked && branchBlock(locked, locked.towns[0], "barracks", 0) === `Erst erforschen: ${TECH_TREE.war_drill.name}` && grown.towns[0].branches?.barracks === 0);
  check("Zweigpunkt: Kostet den genannten Preis und ist endgültig", grown.players[0].resources.gold === 18500 && grown.players[0].resources.wood === 52 && grown.players[0].resources.ore === 56 && chooseBranch({ ...grown, towns: grown.towns.map((t) => ({ ...t, builtToday: false })) }, "barracks", 1).towns[0].branches?.barracks === 0);

  // Jeder Ausbau tut, was sein Text sagt, und nur das.
  const every = BUILDINGS.flatMap((b) => (TOWN_BRANCHES[b.id] ?? []).map((_, i) => [b.id, i as 0 | 1] as const));
  const all = (["war_drill", "war_flank", "eco_ledger", "eco_roads", "ele_oils", "ele_conduct"]);
  const wrong = every.filter(([id, i]) => {
    const a = fresh(all), b = structuredClone(chooseBranch(a, id, i)) as Game;
    if (incomeOf(b, 0).gold !== incomeOf(a, 0).gold || researchRateOf(b) !== researchRateOf(a)) return true;
    freeCrew(b.towns[0]);
    const s = getTownEconomySummary(a, a.towns[0].id), t = getTownEconomySummary(b, b.towns[0].id);
    const gold = incomeOf(b, 0).gold - incomeOf(a, 0).gold;
    const got = [t.growthPct - s.growthPct, recruitDiscountOf(b.towns[0]) - recruitDiscountOf(a.towns[0]), gold, incomeOf(b, 0).wood - incomeOf(a, 0).wood + (incomeOf(b, 0).ore - incomeOf(a, 0).ore) * 10, t.tradeYieldPct - s.tradeYieldPct, Math.round(100 * (wallMulOf(b, b.towns[0]) / wallMulOf(a, a.towns[0]) - 1)), t.dailyOrderDelta - s.dailyOrderDelta, researchRateOf(b) - researchRateOf(a), t.manaRegenPerDay - s.manaRegenPerDay].join();
    const want: Record<string, string> = { barracks0: "20,0,0,0,0,0,0,0,0", barracks1: "0,12,0,0,0,0,0,0,0", market0: "0,0,200,0,0,0,0,0,0", market1: "0,0,0,22,25,0,0,0,0", citadel0: "0,0,0,0,0,40,4,0,0", citadel1: "0,0,188,0,0,0,2,0,0", spire0: "0,0,0,0,0,0,0,1,0", spire1: "0,0,0,0,0,0,0,0,3" };
    return got !== want[id + i];
  });
  check("Zweigpunkt: Alle acht Ausbauten wirken wie beschrieben", every.length === 8 && !wrong.length, wrong.join(" | "));

  let wait = grown;
  const seen: number[] = [];
  for (let n = 0; n < 3; n++) { wait = night(wait); seen.push(branchFx(wait.towns[0]).growthPct); }
  check("Zweigpunkt: Wirkt erst nach drei Tagen Bau und meldet sich dann", seen.join() === "0,0,20" && !wait.towns[0].builtToday && !!wait.chronicle?.some((l) => l.includes("Wehrdorf ist fertig")), seen.join());

  const lost = structuredClone(grown).towns[0], kept = structuredClone(wait).towns[0];
  loseCrew(lost); loseCrew(kept);
  check("Zweigpunkt: Beim Besitzerwechsel geht nur der halbfertige Ausbau verloren", lost.branches?.barracks === undefined && !lost.builtToday && kept.branches?.barracks === 0);

  // Calder mit 1,3-facher Macht steht vor der Stadt: ohne Bollwerk fällt sie, mit Bollwerk sucht er sich ein anderes Ziel.
  const siege = (branches: Game["towns"][0]["branches"]) => {
    const s = fresh();
    Object.assign(s, { mode: "map", focusTown: null, day: 20, mines: [] });
    const t = s.towns[0], h = s.players[0].hero;
    Object.assign(t, { branches, garrison: [{ unitId: "pike", count: 100 }] });
    Object.assign(h, { x: s.towns[1].x, y: s.towns[1].y + 2 });
    const spot = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([x, y]) => ({ x: t.x + x, y: t.y + y })).find((q) => !["water", "mountain"].includes(terrainAt(s, q.x, q.y)))!;
    s.lord = { name: "Calder", ...spot, campX: spot.x, campY: spot.y, mp: 18, maxMp: 18, army: [{ unitId: "pike", count: 130 }], alive: true, stance: "blue" } as Game["lord"];
    const goal = evaluateCommanderIntent(s, s.lord!).intent;
    const n = endTurn(s);
    return `${goal === "siege"},${Boolean(n.towns[0].lordHold)}`;
  };
  const bare = siege(undefined), walled = siege({ citadel: 0 });
  check("Zweigpunkt: Das Bollwerk hält Calder ab, und er belagert es nicht vergeblich", bare === "true,true" && walled === "false,false", `${bare} / ${walled}`);

  const back = deserializeSave(serializeSave(grown))!;
  const old = deserializeSave(serializeSave(fresh()))!;
  const bad = structuredClone(grown) as Game;
  bad.towns[0].branches = { barracks: 7, hall: 0 } as never;
  check("Zweigpunkt: Spielstand behält die Wahl, alte Stände bleiben ohne, Unsinn fällt heraus", back.towns[0].branches?.barracks === 0 && back.towns[0].growing === "barracks" && back.towns[0].crewUntil === grown.towns[0].crewUntil && old.towns[0].branches === undefined && Object.keys(deserializeSave(serializeSave(bad))!.towns[0].branches ?? {}).length === 0);
}
