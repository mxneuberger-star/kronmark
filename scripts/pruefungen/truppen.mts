// Truppen teilen und zusammenlegen: nichts entsteht, nichts geht verloren, und jeder Trupp bleibt in der Stadt einzeln ansprechbar.
import {
  autoResolveCombat, chooseUnitBranch, deserializeSave, drillPreview, drillStack, evolveUnitStack, garrisonPreview, newGame, openTown, power, recruit, recruitPreview, sameTroop, serializeSave,
  spendWarChest, startGame, transferGarrison, tryMove, upgradePreview, upgradeStack, type Game, type Stack,
} from "../../src/game/engine";
import { MAX_TROOPS, mergedTroop, mergeTargets, mergeTroops, minPart, splitBlock, splitTroop } from "../../src/game/troops";

type Check = (name: string, ok: boolean, detail?: string) => void;
const heads = (a: readonly Stack[]) => a.reduce((n, s) => n + s.count, 0);

export default function (check: Check) {
  const map = startGame(newGame(3, "foe", 84, "kronmark", { gameMode: "solo" }));
  const withArmy = (g: Game, army: Stack[], more: object = {}): Game => ({ ...g, ...more, players: [{ ...g.players[0], resources: { gold: 99999, wood: 99, ore: 99, crystal: 99, gems: 99 }, hero: { ...g.players[0].hero, army } }, g.players[1]] }) as Game;
  const army = (g: Game) => g.players[0].hero.army;
  const counts = (g: Game) => army(g).map((s) => s.count).join();
  const vet: Stack = { unitId: "pike", count: 40, vet: 2, upgraded: true, branch: "bulwark", xp: 130, rank: 2, evolution: "ash_lancer" };

  const g = withArmy(map, [vet, { unitId: "bow", count: 9 }]);
  const before = JSON.stringify(g);
  const cut = splitTroop(g, 0, 12);
  check("Truppen: Teilen behält Kopfzahl, Macht, Ausbildung und Platz, der alte Stand bleibt unberührt",
    counts(cut) === "28,12,9" && JSON.stringify(g) === before && JSON.stringify({ ...army(cut)[1], count: 40 }) === JSON.stringify(vet) && Math.abs(power(army(cut)) - power(army(g))) <= 1, counts(cut));
  const back = mergeTroops(cut, 1, 0);
  check("Truppen: Teilen und wieder Zusammenlegen ergibt denselben Trupp", JSON.stringify(army(back)) === JSON.stringify(army(g)), JSON.stringify(army(back)));

  const bad = [0, -1, 1.5, NaN, 9, 31, 40, 99].filter((n) => splitTroop(g, 0, n) !== g);
  const full = Array.from({ length: MAX_TROOPS }, () => ({ unitId: "bow", count: 50 }) as Stack);
  const inFight = { ...g, mode: "combat" } as Game;
  check("Truppen: unmögliche Mengen, ein achter Trupp, Kampf und falsche Plätze ändern nichts",
    bad.length === 0 && splitTroop(g, 0, 10) !== g && minPart(g, 0) === 10 && splitBlock(withArmy(map, [{ unitId: "ogre", count: 8 }, ...full.slice(1)]), 0)?.includes(String(MAX_TROOPS)) === true &&
    splitTroop(inFight, 0, 12) === inFight && splitTroop(g, 7, 1) === g && mergeTroops(g, 0, 1) === g && mergeTroops(g, 0, 0) === g, JSON.stringify(bad));
  // Köder aus einzelnen Kriegern: So oft man auch teilt, kein Teil wird kleiner als ein Viertel.
  let bait = withArmy(map, [{ unitId: "pike", count: 40 }, { unitId: "bow", count: 20 }]);
  for (let n = 0; n < 9; n++) for (let i = 0; i < army(bait).length; i++) bait = splitTroop(bait, i, minPart(bait, i));
  check("Truppen: auch mehrfaches Teilen ergibt keine Mini-Trupps als Köder", army(bait).length > 4 && army(bait).every((s) => s.count >= (s.unitId === "pike" ? 10 : 5)), counts(bait));

  const other = (patch: Partial<Stack>) => withArmy(map, [{ unitId: "pike", count: 10 }, { unitId: "pike", count: 5, ...patch }]);
  check("Truppen: verschieden ausgebildete Trupps lassen sich nicht zusammenlegen",
    [{ vet: 1 }, { evolution: "ash_lancer" as const }, { upgraded: true }, { upgraded: true, branch: "reaper" as const }].every((p) => mergeTargets(other(p), 0).length === 0) && mergeTargets(other({}), 0).join() === "1" &&
    !sameTroop({ ...vet }, { ...vet, evolution: "null_halberdier" }));
  const mixed = mergedTroop({ unitId: "pike", count: 30 }, { unitId: "pike", count: 10, xp: 400, rank: 4 });
  check("Truppen: Erfahrung verteilt sich beim Zusammenlegen auf alle", mixed.count === 40 && mixed.xp === 100, JSON.stringify(mixed));

  // Stadt: der zweite Trupp wird für sich ausgebildet, Vorschau und Ergebnis meinen denselben.
  const seat = map.towns.find((t) => t.owner === 0)!;
  const home = { ...map, towns: map.towns.map((t) => (t === seat ? { ...t, buildings: [...new Set([...t.buildings, "barracks"])], pool: { ...t.pool, pike: 6 }, garrison: [] } : t)) } as Game;
  const near = { ...home, players: [{ ...home.players[0], hero: { ...home.players[0].hero, x: seat.x, y: seat.y } }, home.players[1]] } as Game;
  const town = openTown(withArmy(near, [{ unitId: "pike", count: 30 }, { unitId: "pike", count: 10 }]), seat.id);
  const up = upgradeStack(town, "pike", 1), drill = drillStack(town, "pike", 1);
  check("Truppen: Elite und Drill treffen genau den gewählten Trupp, die Vorschau nennt ihn",
    town.mode === "town" && !army(up)[0].upgraded && army(up)[1].upgraded === true && upgradePreview(town, "pike", 1)?.stackCount === 10 &&
    JSON.stringify(upgradePreview(town, "pike", 1)?.resourcesAfter) === JSON.stringify(up.players[0].resources) && upgradePreview(up, "pike", 1)?.status === "already_upgraded" &&
    !army(drill)[0].vet && army(drill)[1].vet === 1 && drillPreview(town, "pike", 1)?.vetAfter === 1, JSON.stringify(army(up)));
  const path = chooseUnitBranch(up, "pike", "reaper", 1);
  const evo = evolveUnitStack(withArmy(map, [{ unitId: "pike", count: 9 }, { ...vet, evolution: undefined }]), "pike", "ash_lancer", 1);
  check("Truppen: Pfad und Evolution treffen den gewählten Trupp", !army(path)[0].branch && army(path)[1].branch === "reaper" && !army(evo)[0].evolution && army(evo)[1].evolution === "ash_lancer");

  const pv = garrisonPreview(path, "pike", true, undefined, 1), moved = transferGarrison(path, "pike", true, undefined, 1);
  const guard = moved.towns.find((t) => t.id === seat.id)!.garrison!;
  const again = transferGarrison(moved, "pike", false, undefined, 0);
  check("Truppen: Garnison nimmt den gewählten Trupp und behält seinen Pfad, auch auf dem Rückweg",
    pv?.transferCount === 10 && counts(moved) === "30" && guard.length === 1 && guard[0].branch === "reaper" && counts(again) === "30,10" && army(again)[1].branch === "reaper", JSON.stringify(guard));

  const eliteFirst = { ...town, players: [{ ...town.players[0], hero: { ...town.players[0].hero, army: [{ unitId: "pike", count: 1, upgraded: true }, { unitId: "pike", count: 3 }] } }, town.players[1]] } as Game;
  const look = recruitPreview(eliteFirst, "pike", 5), hired = recruit(eliteFirst, "pike", 5);
  check("Truppen: Rekruten werden nicht gratis Elite, solange ein einfacher Trupp da ist", counts(hired) === "1,8" && look?.stackCountAfter === 8 && look.stackUpgraded === false, `${counts(hired)} ${look?.stackCountAfter}`);

  // Vor dem Anwerben geteilt: Einzelne dürfen nicht als Köder neben dem großen Trupp stehen bleiben.
  const four = { ...withArmy(town, [{ unitId: "pike", count: 4 }]), towns: town.towns.map((t) => (t.id === seat.id ? { ...t, pool: { ...t.pool, pike: 40 } } : t)) } as Game;
  let ones = four;
  for (const at of [0, 0, 2]) ones = splitTroop(ones, at, Math.floor(army(ones)[at].count / 2));
  const seen = recruitPreview(ones, "pike", 40), grown = recruit(ones, "pike", 40);
  const bought = spendWarChest({ ...ones, mode: "map" } as Game, "elite_garde");
  const stored = { ...ones, towns: ones.towns.map((t) => (t.id === seat.id ? { ...t, garrison: [{ unitId: "pike", count: 40 }] } : t)) } as Game;
  const fetched = transferGarrison(stored, "pike", false), fetch = garrisonPreview(stored, "pike", false);
  check("Truppen: Rekruten und Garnison füllen die kleinsten Trupps, die Mindestgröße lässt sich nicht umgehen",
    counts(ones) === "1,1,1,1" && counts(grown) === "11,11,11,11" && seen?.stackCountAfter === 11 && army(bought).filter((s) => s.unitId === "pike").map((s) => s.count).join() === "3,3,2,2" && counts(fetched) === "11,11,11,11" && fetch?.destStackCountAfter === 11, `${counts(ones)} ${counts(grown)} ${counts(bought)} ${counts(fetched)} ${seen?.stackCountAfter} ${fetch?.destStackCountAfter}`);

  const saved = deserializeSave(serializeSave(cut))!;
  check("Truppen: geteiltes Heer übersteht Speichern und Laden", JSON.stringify(army(saved)) === JSON.stringify(army(cut)));

  // Echter Kampf mit zwei gleichen Trupps: beide stehen auf dem Feld und kommen getrennt zurück.
  const camp = map.monsters[0];
  const beside = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => ({ x: camp.x + dx, y: camp.y + dy })).find((c) => ["grass", "road", "sand", "forest"].includes(map.terrain[c.y * map.w + c.x]))!;
  const field = withArmy(map, [{ unitId: "pike", count: 200 }, { unitId: "pike", count: 100 }], { seen: [map.seen[0].map(() => true), map.seen[1]] });
  const fight = tryMove({ ...field, players: [{ ...field.players[0], hero: { ...field.players[0].hero, ...beside, mp: 40 } }, field.players[1]] } as Game, camp.x, camp.y);
  const end = autoResolveCombat(fight);
  const lost = (end.lastCombatSummary?.playerLosses ?? []).reduce((n, l) => n + l.lost, 0);
  check("Truppen: zwei gleiche Trupps kämpfen getrennt, Verluste stimmen", fight.combat?.units.filter((u) => u.side === 0).length === 2 && army(end).length === 2 && heads(army(end)) === 300 - lost, `${counts(end)} Verlust ${lost}`);
}
