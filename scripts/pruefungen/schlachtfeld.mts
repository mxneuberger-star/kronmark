// Max, 31.12.2026: Die Schlachtkarte ist zu klein. Neue Kämpfe haben 15×11 Felder mit Hindernissen, die nur den Weg
// sperren. Alte Kämpfe laufen auf ihren 9×5 Feldern weiter.
import { readFileSync } from "node:fs";
import { FIELD, fieldCols, fieldRows, isOpenField, WIDE_FIELD } from "../../src/game/battlefield";
import { arenaObstacles } from "../../src/game/combat25d";
import { aiStrike, attackTarget, autoResolveCombat, deserializeSave, getReachableCells, newGame, preview, serializeSave, startGame, tryMove, type Game } from "../../src/game/engine";

type Check = (name: string, ok: boolean, detail?: string) => void;
const TERRAINS = ["grass", "forest", "sand", "road"] as const;

function fight(seed: number, terrain: (typeof TERRAINS)[number], foe = "wolf", own = "pike", bows = 12): Game {
  const g = startGame(newGame(seed, "foe", 84, "kronmark", { gameMode: "solo" }));
  const camp = g.monsters[0], h = g.players[0].hero;
  const beside = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => ({ x: camp.x + dx, y: camp.y + dy }))
    .find((c) => ["grass", "road", "sand", "forest"].includes(g.terrain[c.y * g.w + c.x]))!;
  g.seen[0].fill(true);
  Object.assign(h, beside, { mp: 40, army: [{ unitId: own, count: 30 }, { unitId: "bow", count: bows }].filter((a) => a.count) });
  camp.army = [{ unitId: foe, count: 20 }] as typeof camp.army;
  g.terrain[camp.y * g.w + camp.x] = terrain;
  const c = tryMove(g, camp.x, camp.y);
  if (!c.combat) throw new Error(`Seed ${seed} ${terrain}: kein Kampf`);
  return c;
}

export default function (check: Check) {
  const bad: string[] = [], kinds = new Set<string>();
  let fields = 0, blocked = 0;
  for (let seed = 1; seed <= 40; seed++) for (const terrain of TERRAINS) {
    const c = fight(seed * 7, terrain).combat!, grid = c.grid!, obs = arenaObstacles(c);
    fields++;
    blocked += grid.filter((t) => t.block).length;
    for (const o of obs) kinds.add(o.kind);
    const spots = c.units.map((u) => `${u.x},${u.y}`);
    if (fieldCols(c) !== FIELD.cols || fieldRows(c) !== FIELD.rows) bad.push(`${seed} ${terrain}: Größe`);
    if (!isOpenField(grid)) bad.push(`${seed} ${terrain}: Feld abgeschnitten`);
    if (obs.length < 4) bad.push(`${seed} ${terrain}: nur ${obs.length} Hindernisse`);
    if (obs.reduce((n, o) => n + o.span, 0) !== grid.filter((t) => t.block).length) bad.push(`${seed} ${terrain}: Bild und Regel verschieden`);
    if (new Set(spots).size !== spots.length || c.units.some((u) => grid[u.y! * FIELD.cols + u.x!].block)) bad.push(`${seed} ${terrain}: Aufstellung`);
  }
  check("Schlachtfeld: 15×11, jedes Feld erreichbar, mindestens vier Hindernisse, Trupps frei aufgestellt", bad.length === 0 && kinds.size === 6,
    `${fields} Felder, im Schnitt ${(blocked / fields).toFixed(1)} gesperrt, Arten ${[...kinds].join(",")}; ${bad.slice(0, 4).join("; ")}`);

  const same = JSON.stringify(fight(77, "forest").combat!.grid) === JSON.stringify(fight(77, "forest").combat!.grid);
  const g = fight(77, "forest"), c = g.combat!, pike = c.units.findIndex((u) => u.unitId === "pike");
  c.order = c.units.map((_, i) => i);
  c.cursor = c.order.indexOf(pike);
  const stone = c.grid!.find((t) => t.block)!;
  Object.assign(c.units[pike], { x: stone.x - 1, y: stone.y });
  const reach = getReachableCells(g, pike);
  check("Schlachtfeld: gleicher Seed gleiches Feld, Hindernis sperrt den Weg", same && reach.length > 10 && !reach.some((r) => c.grid![r.idx].block));

  // Schuss mit Hindernis dazwischen, voll bis zehn Felder, darüber halb
  const shot = (dist: number, wall: boolean) => {
    const q = fight(91, "grass"), k = q.combat!, bow = k.units.findIndex((u) => u.unitId === "bow"), foe = k.units.findIndex((u) => u.side === 1);
    for (const t of k.grid!) { delete t.block; delete t.span; t.surface = "none"; }
    if (wall) k.grid![5 * FIELD.cols + 4].block = "boulder";
    k.props = [];
    k.order = k.units.map((_, i) => i);
    k.cursor = bow;
    Object.assign(k.units[bow], { x: 1, y: 5, count: 60 });
    Object.assign(k.units[foe], { x: 1 + dist, y: 5, count: 200 });
    const p = preview(q, foe)!, done = attackTarget(q, foe).combat!.lastAction!.dmg;
    return { hit: p.hit, done, note: p.note ?? "" };
  };
  const near = shot(WIDE_FIELD.longShot, false), hidden = shot(WIDE_FIELD.longShot, true), far = shot(WIDE_FIELD.longShot + 1, false);
  check("Schlachtfeld: Hindernisse sperren keinen Schuss, ab elf Feldern halber Schaden, Vorschau sagt es und stimmt",
    near.hit === hidden.hit && Math.abs(far.hit / near.hit - 0.5) < 0.01 && far.hit === far.done && near.hit === near.done && far.note.includes("Weitschuss −50 %") && !near.note.includes("Weitschuss"),
    JSON.stringify({ near, hidden, far }));

  // Anmarsch: Schnelle schlagen spätestens in Runde 2, langsame in Runde 3
  const contact = (own: string, foe: string) => {
    let q = fight(33, "road", foe, own, 0);
    for (let i = 0; i < 40 && q.combat && q.combat.round < 6; i++) {
      const act = q.combat.units[q.combat.order[q.combat.cursor]], round = q.combat.round;
      const t = q.combat.units.findIndex((u) => u.side === 1 && u.count > 0);
      q = act.side === 0 ? attackTarget(q, t) : aiStrike(q);
      if (["melee", "ability"].includes(q.combat?.lastAction?.kind ?? "") && q.combat!.lastAction!.dmg > 0) return round;
    }
    return 99;
  };
  const fast = contact("rider", "wolf"), slow = contact("pike", "ogre");
  check("Schlachtfeld: schnelle Trupps treffen spätestens in Runde 2 aufeinander, langsame in Runde 3", fast <= 2 && slow <= 3, `schnell ${fast}, langsam ${slow}`);

  // Alte Kämpfe
  const old: string[] = [];
  for (const name of ["kampf-9x5-feld", "kampf-9x5-belagerung"]) {
    const load = deserializeSave(readFileSync(`scripts/fixtures/saves/${name}.json`, "utf8")) as (Game & { game?: Game }) | null;
    const q = (load?.game ?? load) as Game | null;
    if (!q?.combat?.grid || fieldCols(q.combat) !== 9 || fieldRows(q.combat) !== 5) { old.push(`${name}: Größe`); continue; }
    const idx = q.combat.units.findIndex((u) => u.side === 1 && u.count > 0);
    const step = q.combat.units[q.combat.order[q.combat.cursor]].side === 0 ? attackTarget(q, idx) : aiStrike(q);
    if (step.combat && fieldCols(deserializeSave(serializeSave(step))!.combat!) !== 9) old.push(`${name}: Größe nach Zug`);
    if (autoResolveCombat(q).mode === "combat") old.push(`${name}: endet nicht`);
  }
  check("Schlachtfeld: gespeicherte Kämpfe mit 9×5 Feldern gehen in ihrer Größe weiter und lassen sich beenden", old.length === 0, old.join("; "));
}
