// Ansagen im Kampf und davor: Urteil und Lagebericht aus einer Quelle, Zauber und Fässer sagen, was sie anrichten.
import { battleOutlookPreview, castSpell, newGame, propPreview, spellPreview, threatDe, threatWord, triggerArenaProp, tryMove, type Combat, type Game } from "../../src/game/engine";
import type { UnitId } from "../../src/game/content";

type Check = (name: string, ok: boolean, detail?: string) => void;

function scene(own: number, foe: number, unitId: UnitId = "bandit"): Game {
  const g: Game = { ...newGame(1801, "foe", 60), mode: "map" };
  const t = g.towns[0];
  t.owner = 0;
  for (let i = 0; i <= 4; i++) g.terrain[t.y * g.w + t.x + i] = "grass";
  Object.assign(g.players[0].hero, { x: t.x + 1, y: t.y, mp: 20, mana: 30, spells: ["bolt", "slow"], army: [{ unitId: "pike", count: own }] });
  g.seen[0].fill(true);
  g.monsters = [{ x: t.x + 3, y: t.y, name: "Lager", army: [{ unitId, count: foe }] }];
  return g;
}

export default function (check: Check) {
  const words = [[400, 1], [400, 100], [60, 20], [30, 25], [12, 14], [2, 60]].map(([own, foe]) => {
    const g = scene(own, foe);
    const m = g.monsters[0];
    const o = battleOutlookPreview(g, m.x, m.y)!;
    const army = g.players[0].hero.army;
    const lost = o.playerLosses.reduce((n, l) => n + l.lost, 0) / own;
    const w = threatWord(m.army, army, o);
    const fits = o.victor === "enemy" ? w === "übermächtig" : lost < 0.05 ? w === "leicht" : lost < 0.3 ? w === "fordernd" : w === "gefährlich";
    return { own, foe, lost, victor: o.victor, w, old: threatWord(m.army, army), fits: fits && threatDe(m.army, army, o).endsWith(w) };
  });
  check("Stärke-Urteil folgt dem Lagebericht, ohne Bericht der Macht",
    words.every((x) => x.fits) && words.some((x) => x.w !== x.old) && words.some((x) => x.w === "leicht") && words.some((x) => x.w === "übermächtig"), JSON.stringify(words));

  const fight = (terrain: Combat["terrain"], unitId: UnitId, foe: number, cloak = false) => {
    const g = scene(40, foe, unitId);
    if (cloak) g.players[0].hero.worn = { armor: "ash_cloak" };
    const f = tryMove(g, g.monsters[0].x, g.monsters[0].y);
    f.combat!.terrain = terrain;
    f.combat!.cursor = f.combat!.order.findIndex((i) => f.combat!.units[i].side === 0);
    return f;
  };
  const burns = ([["forest", "bandit", 40, "bolt"], ["sand", "bandit", 40, "bolt"], ["grass", "bandit", 40, "bolt"], ["forest", "automaton", 9, "bolt"],
    ["forest", "bandit", 1, "bolt"], ["grass", "bandit", 40, "bolt", true], ["grass", "bandit", 40, "slow", true]] as const).map(([terrain, unit, n, spell, cloak]) => {
    const f = fight(terrain, unit, n, cloak);
    const i = f.combat!.units.findIndex((u) => u.side === 1);
    const says = spellPreview(f, spell, i)!.note.includes("Brennend");
    const after = castSpell(f, spell, i);
    return { terrain, unit, n, spell, says, does: (after.combat?.units[i]?.count ?? 0) > 0 && (after.combat!.units[i].burning ?? 0) > 0 };
  });
  check("Zauber-Vorschau nennt „Brennend“ genau dann, wenn das Ziel danach brennt",
    burns.every((b) => b.says === b.does) && burns.map((b) => +b.says).join("") === "1100011", JSON.stringify(burns));

  const props = (["oil_barrel", "water_cask", "rune_pylon", "crumbling_pillar"] as const).flatMap((kind) => ([0, 1] as const).map((side) => {
    const f = fight("grass", "bandit", 40);
    f.combat!.props = [{ id: "p", kind, side, intact: true }];
    const says = propPreview(f, "p")!;
    const did = triggerArenaProp(f, "p").combat!.lastAction!;
    return { kind, side, same: says.dmg === did.dmg && says.killed === did.killed && says.targetIdx === did.targetIdx, dmg: says.dmg };
  }));
  // Aschemantel und Telekinese: Ein Fass hinter dem Ziel kann den Brand löschen oder das Ziel töten.
  const pushes = ([null, "water_cask", "oil_barrel", "rune_pylon", "crumbling_pillar"] as const).flatMap((kind) => [1, 2, 40].flatMap((n) => (["grass", "water", "fire"] as const).map((surface) => {
    const f = fight("grass", "bandit", n, true);
    const c = f.combat!;
    f.players[0].hero.spells = ["psy_telekinesis"];
    const i = c.units.findIndex((u) => u.side === 1);
    const u = c.units[i];
    Object.assign(c.units.find((x) => x.side === 0)!, { x: 2, y: 2 });
    Object.assign(u, { x: 5, y: 2 });
    for (const t of c.grid!) if (t.y === 2 && t.x >= 5) Object.assign(t, { propId: null, surface });
    c.props = kind ? [{ id: "k", kind, side: 1, intact: true, x: 6, y: 2, hp: 1 }] : [];
    const says = spellPreview(f, "psy_telekinesis", i)!.note.includes("Brennend");
    const after = castSpell(f, "psy_telekinesis", i).combat?.units[i];
    return { kind, n, surface, says, does: !!after && after.count > 0 && (after.burning ?? 0) > 0 };
  })));
  check("Telekinese mit Aschemantel verspricht „Brennend“ nur, wenn das Ziel danach brennt",
    pushes.every((x) => x.says === x.does) && pushes.some((x) => x.says) && pushes.some((x) => !x.says), JSON.stringify(pushes.filter((x) => x.says !== x.does)));

  // Kettenreaktion über mehrere Haufen, auf beiden Seiten: je Haufen dieselben Verluste wie danach im Kampf.
  const chains = ([0, 1] as const).flatMap((side) => (["crumbling_pillar", "oil_barrel", "rune_pylon", "water_cask"] as const).flatMap((first) => [1, 3, 40].map((small) => {
    const g = scene(40, 40);
    g.players[0].hero.army.push({ unitId: "bow", count: 30 });
    g.monsters[0].army.push({ unitId: "wolf", count: 30 });
    const f = tryMove(g, g.monsters[0].x, g.monsters[0].y);
    const c = f.combat!;
    c.props = [{ id: "a", kind: first, side, intact: true }, { id: "b", kind: "oil_barrel", side, intact: true }, { id: "c", kind: "crumbling_pillar", side, intact: true }];
    // Vorderster Haufen klein, dahinter ein großer: Säule und Fass treffen dann verschiedene Haufen.
    c.units.find((u) => u.side === side)!.count = small;
    c.order = c.units.map((_, i) => i).sort((x, y) => c.units[x].side - c.units[y].side);
    c.cursor = 0;
    const says = propPreview(f, "a")!;
    const after = triggerArenaProp(f, "a").combat!;
    const did = c.units.flatMap((u, idx) => (after.units[idx].count < u.count ? [`${idx}:${u.count - after.units[idx].count}`] : []));
    return { side, first, small, says: says.hits!.filter((x) => x.killed).map((x) => `${x.idx}:${x.killed}`).join(), did: did.join(), stacks: says.hits!.length };
  })));
  check("Arena-Objekte: Kettenreaktion nennt Verluste je Haufen, auch eigene", chains.every((x) => x.says === x.did) && chains.some((x) => x.stacks > 1 && x.side === 0) && chains.some((x) => x.stacks > 1 && x.side === 1), JSON.stringify(chains.some((x) => x.says !== x.did) ? chains.filter((x) => x.says !== x.did) : chains));
  check("Arena-Objekte: Vorschau = Wirkung, für beide Seiten", props.every((x) => x.same) && props.some((x) => x.dmg > 0), JSON.stringify(props));
}
