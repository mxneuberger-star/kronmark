// Nachschub: Eine ungestörte Minenroute stärkt Heere in ihrer Nähe, eine gestörte nicht.
import { combatMoraleOf, combatMoraleParts, deserializeSave, isSuppliedAt, newGame, serializeSave, SUPPLY_LINE_MIN_DAYS, SUPPLY_LINE_RANGE, tryMove, type Game } from "../../src/game/engine";

type Check = (name: string, ok: boolean, detail?: string) => void;

function scene(): Game {
  const g: Game = { ...newGame(1801, "foe", 60), mode: "map" };
  const t = g.towns[0];
  t.owner = 0;
  for (let i = 0; i <= 12; i++) g.terrain[t.y * g.w + t.x + i] = "grass";
  Object.assign(g.players[0].hero, { x: t.x + 1, y: t.y, mp: 20, army: [{ unitId: "pike", count: 30 }] });
  g.seen[0].fill(true);
  g.monsters = [{ x: t.x + 3, y: t.y, name: "Lager", army: [{ unitId: "bandit", count: 25 }] }];
  g.supplyRoutes = [{
    id: "r", owner: 0, townId: t.id, mineX: t.x + 3, mineY: t.y - SUPPLY_LINE_RANGE, resource: "ore", baseYield: 2, tier: 1,
    path: [{ x: t.x + 3, y: t.y - SUPPLY_LINE_RANGE }], progress: 0, direction: 1, status: "active", blockaded: false, plunderCooldown: 0, unbrokenDays: SUPPLY_LINE_MIN_DAYS,
  }];
  return g;
}

export default function (check: Check) {
  const morale = (hurt: (g: Game) => void) => {
    const g = scene();
    hurt(g);
    const { x, y } = g.monsters[0];
    const says = isSuppliedAt(g, 0, x, y);
    const f = tryMove(g, x, y);
    return { says, n: combatMoraleOf(f, f.combat!, 0), named: combatMoraleParts(f, f.combat!, 0).some((p) => p.label === "Nachschub"), foe: combatMoraleOf(f, f.combat!, 1) };
  };
  const none = morale((g) => { g.supplyRoutes = []; });
  const good = morale(() => {});
  const bad = [
    morale((g) => { g.supplyRoutes![0].status = "blockaded"; }),
    morale((g) => { g.supplyRoutes![0].status = "plundered"; }),
    morale((g) => { g.supplyRoutes![0].unbrokenDays = SUPPLY_LINE_MIN_DAYS - 1; }),
    morale((g) => { g.supplyRoutes![0].owner = 1; }),
    morale((g) => { g.supplyRoutes![0].path[0].y -= 1; }),
  ];
  check("Nachschub: Ansage auf der Karte = +1 Moral im Kampf, der Gegner im Lager bekommt nichts",
    good.says && good.named && good.n === none.n + 1 && good.foe === none.foe, JSON.stringify({ none, good }));
  check("Nachschub: Blockierte, geplünderte, frische, fremde und zu ferne Routen geben nichts",
    bad.every((b) => !b.says && !b.named && b.n === none.n), JSON.stringify(bad));

  const f = tryMove(scene(), scene().monsters[0].x, scene().monsters[0].y);
  const loaded = deserializeSave(serializeSave(f))!;
  const old = structuredClone(f);
  delete old.combat!.supplied;
  const oldLoaded = deserializeSave(serializeSave(old))!;
  check("Nachschub: Bleibt beim Speichern mitten im Kampf, alte Kampfstände laden ohne Bonus",
    combatMoraleOf(loaded, loaded.combat!, 0) === good.n && combatMoraleOf(oldLoaded, oldLoaded.combat!, 0) === none.n);
}
