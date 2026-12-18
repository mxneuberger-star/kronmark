import {
  ARTS,
  BAG_MAX,
  BUILDINGS,
  MARKET,
  RES_LABEL,
  SKILL_IDS,
  SKILLS,
  MANA_MAX,
  SPELL_COST,
  SPELLS,
  UNITS,
  buildingById,
  type ArtId,
  type BuildingId,
  type MarketGood,
  type ResKey,
  type SkillId,
  type SlotId,
  type SpellId,
  type UnitId,
} from "./content";

export const MAP_W = 36;
export const MAP_H = 36;
let GW = MAP_W;
let GH = MAP_H;
export const SAVE_KEY = "kronmark-v2";

export type Terrain = "grass" | "forest" | "water" | "mountain" | "road" | "sand";
export type Mode = "title" | "handoff" | "map" | "town" | "combat" | "victory";

export interface Stack {
  unitId: UnitId;
  count: number;
}

export type Stance = "off" | "foe" | "red" | "blue";

export interface Lord {
  name: string;
  x: number;
  y: number;
  campX: number;
  campY: number;
  mp: number;
  maxMp: number;
  army: Stack[];
  alive: boolean;
  stance: Exclude<Stance, "off">;
}

export interface Site {
  id: string;
  x: number;
  y: number;
  kind: "shrine" | "hermit" | "camp";
  title: string;
  text: string;
  used: boolean;
}

export interface Quest {
  id: string;
  title: string;
  text: string;
  done: boolean;
}

export interface Mine {
  x: number;
  y: number;
  resource: ResKey;
  yield: number;
  owner: 0 | 1 | null;
  lordHold?: boolean;
}

export interface Monster {
  x: number;
  y: number;
  name: string;
  army: Stack[];
}

export interface Chest {
  x: number;
  y: number;
  gold: number;
  art?: ArtId;
}

export interface Town {
  id: number;
  name: string;
  x: number;
  y: number;
  owner: 0 | 1;
  buildings: BuildingId[];
  builtToday: boolean;
  pool: Partial<Record<UnitId, number>>;
}

export interface Hero {
  name: string;
  x: number;
  y: number;
  mp: number;
  maxMp: number;
  attack: number;
  defense: number;
  xp: number;
  level: number;
  skills: Partial<Record<SkillId, number>>;
  bag: ArtId[];
  worn: Partial<Record<SlotId, ArtId>>;
  spent: string[];
  trail: boolean;
  army: Stack[];
  mana: number;
  manaMax: number;
}

export interface Player {
  name: string;
  resources: Record<ResKey, number>;
  hero: Hero;
}

export interface Combatant {
  side: 0 | 1;
  unitId: UnitId;
  count: number;
  topHp: number;
  acted: boolean;
  retaliated: boolean;
  waited: boolean;
  haste: number;
  guard: boolean;
}

export interface Combat {
  units: Combatant[];
  order: number[];
  cursor: number;
  round: number;
  log: string[];
  kind: "monster" | "hero";
  monsterIndex: number | null;
  destX: number;
  destY: number;
  standX: number;
  standY: number;
  waitPhase: boolean;
  prize: number;
  relicUsed: boolean;
  guardUsed: boolean;
  volley: boolean;
  bannerStrike: boolean;
  sureLuck: boolean;
  exposed: number | null;
  spellUsed: boolean;
  bless: boolean;
  mood: ["high" | "low" | "steady", "high" | "low" | "steady"];
}

export interface Game {
  w: number;
  h: number;
  terrain: Terrain[];
  mines: Mine[];
  monsters: Monster[];
  chests: Chest[];
  towns: Town[];
  players: [Player, Player];
  turn: 0 | 1;
  day: number;
  mode: Mode;
  focusTown: number | null;
  combat: Combat | null;
  log: string[];
  note: string;
  debug: boolean;
  winner: 0 | 1 | null;
  seed: number;
  seen: [boolean[], boolean[]];
  offer: 0 | 1 | null;
  deals: SkillId[];
  lord: Lord | null;
  sites: Site[];
  quests: Quest[];
  event: string | null;
}

export function blankRes(gold = 0): Record<ResKey, number> {
  return { gold, wood: 0, ore: 0, crystal: 0, gems: 0 };
}

function rng32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function idx(x: number, y: number) {
  return y * GW + x;
}

export function inMap(x: number, y: number) {
  return x >= 0 && y >= 0 && x < GW && y < GH;
}

function bind(g: { w?: number; h?: number }) {
  if (g.w) GW = g.w;
  if (g.h) GH = g.h;
}

export function terrainAt(g: Game, x: number, y: number): Terrain {
  return g.terrain[y * (g.w || GW) + x] ?? "grass";
}

export function current(g: Game): Player {
  return g.players[g.turn];
}

export function otherIndex(i: 0 | 1): 0 | 1 {
  return i === 0 ? 1 : 0;
}

function pushLog(g: Game, line: string) {
  g.log = [line, ...g.log].slice(0, 12);
  g.note = line;
}

export function calendar(day: number) {
  const month = Math.floor((day - 1) / 28) + 1;
  const week = Math.floor((day - 1) / 7) + 1;
  const d = ((day - 1) % 7) + 1;
  return { month, week, day: d };
}

export function tileName(t: Terrain) {
  switch (t) {
    case "grass":
      return "Gras";
    case "forest":
      return "Wald";
    case "water":
      return "Wasser";
    case "mountain":
      return "Berg";
    case "road":
      return "Straße";
    case "sand":
      return "Sand";
  }
}

function stepPrice(t: Terrain, hero: Hero): number | null {
  if (t === "water" || t === "mountain") return null;
  const path = hero.skills?.pathfinding ?? 0;
  if (t === "forest" && path >= 1) return 1;
  if (t === "sand" && (path >= 2 || (hero.trail && path >= 1))) return 1;
  if (t === "forest" || t === "sand") return 2;
  return 1;
}

function monsterAt(g: Game, x: number, y: number) {
  return g.monsters.findIndex((m) => m.x === x && m.y === y);
}

function townAt(g: Game, x: number, y: number) {
  return g.towns.find((t) => t.x === x && t.y === y) ?? null;
}

function mineAt(g: Game, x: number, y: number) {
  return g.mines.find((m) => m.x === x && m.y === y) ?? null;
}

function heroAt(g: Game, x: number, y: number, not?: 0 | 1) {
  for (const i of [0, 1] as const) {
    if (i === not) continue;
    const h = g.players[i].hero;
    if (h.x === x && h.y === y) return i;
  }
  return null;
}

function blocked(g: Game, x: number, y: number, dest: { x: number; y: number }, mover: 0 | 1) {
  if (x < 0 || y < 0 || x >= g.w || y >= g.h) return true;
  if (g.seen && !g.seen[mover][y * g.w + x]) return true;
  if (stepPrice(terrainAt(g, x, y), g.players[mover].hero) == null) return true;
  const isDest = x === dest.x && y === dest.y;
  if (monsterAt(g, x, y) >= 0 && !isDest) return true;
  const hid = heroAt(g, x, y, mover);
  if (hid != null && !isDest) return true;
  const town = townAt(g, x, y);
  if (town && town.owner !== mover && !isDest) return true;
  const lord = g.lord;
  if (lord?.alive && lord.x === x && lord.y === y) {
    const friend = (lord.stance === "red" && mover === 0) || (lord.stance === "blue" && mover === 1);
    if (friend || !isDest) return true;
  }
  return false;
}

export interface PathNode {
  x: number;
  y: number;
  cost: number;
}

function spread(g: Game, goal: { x: number; y: number } | null) {
  const hero = current(g).hero;
  const startKey = `${hero.x},${hero.y}`;
  const dist = new Map<string, number>([[startKey, 0]]);
  const prev = new Map<string, string>();
  const buckets: string[][] = Array.from({ length: hero.mp + 1 }, () => []);
  buckets[0].push(startKey);
  const dirs = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ] as const;
  for (let cost = 0; cost <= hero.mp; cost++) {
    const bucket = buckets[cost];
    for (let i = 0; i < bucket.length; i++) {
      const cur = bucket[i];
      if (dist.get(cur) !== cost) continue;
      const [cx, cy] = cur.split(",").map(Number);
      if (goal && cx === goal.x && cy === goal.y) return { dist, prev };
      for (const [dx, dy] of dirs) {
        const nx = cx + dx;
        const ny = cy + dy;
        if (blocked(g, nx, ny, goal ?? { x: nx, y: ny }, g.turn)) continue;
        const price = stepPrice(terrainAt(g, nx, ny), hero);
        if (price == null) continue;
        const nd = cost + price;
        if (nd > hero.mp) continue;
        const key = `${nx},${ny}`;
        if (nd < (dist.get(key) ?? 1e9)) {
          dist.set(key, nd);
          prev.set(key, cur);
          buckets[nd].push(key);
        }
      }
    }
  }
  return { dist, prev };
}

export function findPath(g: Game, tx: number, ty: number): PathNode[] | null {
  bind(g);
  if (tx < 0 || ty < 0 || tx >= g.w || ty >= g.h) return null;
  const hero = current(g).hero;
  if (hero.x === tx && hero.y === ty) return [];
  const dest = { x: tx, y: ty };
  if (blocked(g, tx, ty, dest, g.turn)) return null;
  const { dist, prev } = spread(g, dest);
  const endKey = `${tx},${ty}`;
  if (!dist.has(endKey)) return null;
  const nodes: PathNode[] = [];
  let k = endKey;
  const startKey = `${hero.x},${hero.y}`;
  while (k !== startKey) {
    const [x, y] = k.split(",").map(Number);
    nodes.push({ x, y, cost: dist.get(k)! });
    const p = prev.get(k);
    if (!p) return null;
    k = p;
  }
  nodes.reverse();
  return nodes;
}

export function reachable(g: Game): Map<string, number> {
  const map = new Map<string, number>();
  if (g.mode !== "map") return map;
  const hero = current(g).hero;
  const { dist } = spread(g, null);
  for (const [key, cost] of dist) {
    if (key === `${hero.x},${hero.y}`) continue;
    map.set(key, cost);
  }
  return map;
}

function nearTown(g: Game, town: Town) {
  const h = g.players[town.owner].hero;
  return Math.abs(h.x - town.x) + Math.abs(h.y - town.y) <= 1 && g.turn === town.owner;
}

export function canPay(res: Record<ResKey, number>, cost: Partial<Record<ResKey, number>>) {
  for (const k of Object.keys(cost) as ResKey[]) {
    if (res[k] < (cost[k] ?? 0)) return false;
  }
  return true;
}

function pay(res: Record<ResKey, number>, cost: Partial<Record<ResKey, number>>) {
  for (const k of Object.keys(cost) as ResKey[]) res[k] -= cost[k] ?? 0;
}

function makeCombatants(side: 0 | 1, army: Stack[], haste = 0): Combatant[] {
  return army
    .filter((s) => s.count > 0)
    .map((s) => ({
      side,
      unitId: s.unitId,
      count: s.count,
      topHp: UNITS[s.unitId].health,
      acted: false,
      retaliated: false,
      waited: false,
      haste,
      guard: false,
    }));
}

export function initiative(u: Combatant) {
  return UNITS[u.unitId].speed + (u.haste ?? 0);
}

function byInitiative(a: { u: Combatant; i: number }, b: { u: Combatant; i: number }) {
  const ds = initiative(b.u) - initiative(a.u);
  if (ds) return ds;
  const da = UNITS[b.u.unitId].attack - UNITS[a.u.unitId].attack;
  if (da) return da;
  return a.i - b.i;
}

function orderOf(units: Combatant[]) {
  return units
    .map((u, i) => ({ u, i }))
    .sort(byInitiative)
    .map((x) => x.i);
}

export interface TurnSlot {
  index: number;
  name: string;
  side: 0 | 1;
  init: number;
  state: "now" | "later" | "wait";
}

export function turnQueue(c: Combat): TurnSlot[] {
  const out: TurnSlot[] = [];
  for (let i = c.cursor; i < c.order.length; i++) {
    const index = c.order[i];
    const u = c.units[index];
    if (!u || u.count <= 0 || u.acted) continue;
    out.push({
      index,
      name: UNITS[u.unitId].name,
      side: u.side,
      init: initiative(u),
      state: out.length === 0 ? "now" : "later",
    });
  }
  if (!c.waitPhase) {
    c.units.forEach((u, index) => {
      if (!u.waited || u.count <= 0) return;
      out.push({ index, name: UNITS[u.unitId].name, side: u.side, init: initiative(u), state: "wait" });
    });
  }
  return out;
}

function armyOf(units: Combatant[], side: 0 | 1): Stack[] {
  return units.filter((u) => u.side === side && u.count > 0).map((u) => ({ unitId: u.unitId, count: u.count }));
}

export function activeUnit(c: Combat): Combatant | null {
  for (let i = c.cursor; i < c.order.length; i++) {
    const u = c.units[c.order[i]];
    if (u && u.count > 0 && !u.acted) return u;
  }
  return null;
}

function living(c: Combat, side: 0 | 1) {
  return c.units.some((u) => u.side === side && u.count > 0);
}

function applyDamage(target: Combatant, amount: number) {
  let left = amount;
  const max = UNITS[target.unitId].health;
  if (target.topHp <= 0) target.topHp = max;
  while (left > 0 && target.count > 0) {
    if (left >= target.topHp) {
      left -= target.topHp;
      target.count -= 1;
      target.topHp = max;
    } else {
      target.topHp -= left;
      left = 0;
    }
  }
  if (target.count <= 0) {
    target.count = 0;
    target.topHp = 0;
  }
}

export function rank(h: Hero, id: SkillId) {
  return h.skills?.[id] ?? 0;
}

export function attackOf(h: Hero) {
  let n = h.attack;
  if (h.worn?.weapon === "sword") n += 2;
  if (h.worn?.weapon === "mace") n += 1;
  if (h.worn?.helm === "helm") n += 1;
  return n;
}

export function defenseOf(h: Hero) {
  let n = h.defense;
  if (h.worn?.shield === "shield") n += 3;
  if (h.worn?.helm === "helm") n += 1;
  return n;
}

export function moveOf(h: Hero) {
  let n = h.maxMp + rank(h, "logistics") * 3;
  if (h.worn?.boots === "boots") n += 4;
  return n;
}

function heroForSide(g: Game, side: 0 | 1): Hero | null {
  if (g.combat?.kind === "monster" && side === 1) return null;
  const player = side === 0 ? g.turn : otherIndex(g.turn);
  return g.players[player].hero;
}

function luckMult(g: Game, h: Hero, att: Combatant, def: Combatant) {
  if (g.combat?.sureLuck && att.side === 0) return 1.5;
  let ranks = rank(h, "luck");
  if (h.worn?.relic === "clover") ranks += 1;
  if (ranks <= 0 || !g.combat) return 1;
  const roll = (g.seed * 17 + g.combat.round * 13 + att.unitId.length * 5 + def.unitId.length + att.side * 3) % 100;
  return roll < Math.min(60, ranks * 12) ? 1.5 : 1;
}

function blow(g: Game, att: Combatant, def: Combatant, atkBonus: number, defBonus: number) {
  const A = UNITS[att.unitId];
  const D = UNITS[def.unitId];
  const a = A.attack + atkBonus;
  const d = D.defense + defBonus;
  let factor = a >= d ? 1 + 0.05 * (a - d) : 1 / (1 + 0.05 * (d - a));
  factor = Math.max(0.3, Math.min(5, factor));
  const owner = heroForSide(g, att.side);
  let heroPct = 1;
  if (owner) {
    if (!A.ranged) heroPct += 0.12 * rank(owner, "offense");
    if (!A.ranged && owner.worn?.weapon === "mace") heroPct += 0.1;
    if (A.ranged) {
      heroPct += 0.15 * rank(owner, "archery");
      if (owner.worn?.relic === "string" && rank(owner, "archery") >= 1) heroPct += 0.15;
      if (g.combat?.volley && att.side === 0) heroPct += 0.5;
    }
    if (att.unitId === "pike" && owner.worn?.relic === "banner") {
      heroPct += 0.25;
      if (rank(owner, "offense") >= 1) heroPct += 0.1;
      if (g.combat?.bannerStrike && att.side === 0) heroPct += 0.4;
    }
    if (att.guard) heroPct += 0.3;
  }
  const target = g.combat?.units.indexOf(def) ?? -1;
  if (g.combat && target >= 0 && g.combat.exposed === target && !A.ranged) heroPct += 0.25;
  let raw = ((A.min + A.max) / 2) * att.count * edge(att.unitId, def.unitId) * heroPct * (owner ? luckMult(g, owner, att, def) : 1);
  if (g.combat?.bless && att.side === 0) raw *= 1.25;
  raw *= factor;
  const wall = heroForSide(g, def.side);
  if (wall) raw *= Math.max(0.55, 1 - 0.08 * rank(wall, "armorer"));
  if (def.guard) raw *= 0.6;
  return Math.max(1, Math.floor(raw));
}

function edge(att: UnitId, def: UnitId) {
  if (att === "pike" && def === "rider") return 1.45;
  if (att === "rider" && (def === "bow" || def === "wolf" || def === "bandit")) return 1.3;
  if (att === "bow" && (def === "pike" || def === "ogre")) return 1.15;
  return 1;
}

export function armyMood(army: Stack[]): "high" | "low" | "steady" {
  const live = army.filter((s) => s.count > 0);
  if (live.length === 0) return "steady";
  const faction = (id: UnitId) => (id === "wolf" || id === "bandit" || id === "ogre" || id === "wyrm" ? "wild" : "crown");
  const kinds = new Set(live.map((s) => faction(s.unitId)));
  return kinds.size === 1 ? "high" : "low";
}

export function moraleRoll(seed: number, round: number, index: number, mood: "high" | "low" | "steady"): "extra" | "skip" | "hold" {
  if (mood === "steady") return "hold";
  const n = (seed * 17 + round * 13 + index * 5) % 100;
  if (n < 0) return "hold";
  if (mood === "high") return n < 20 ? "extra" : "hold";
  return n < 20 ? "skip" : "hold";
}

export function power(army: Stack[]) {
  let n = 0;
  for (const s of army) {
    if (s.count <= 0) continue;
    const u = UNITS[s.unitId];
    n += s.count * (u.min + u.max) * (u.attack + u.defense);
  }
  return Math.round(n / 10);
}

function xpNeed(level: number) {
  return 40 * level;
}

function tryLevel(g: Game) {
  if (g.winner || g.offer != null) return;
  const h = g.players[g.turn].hero;
  const need = xpNeed(h.level);
  if (h.xp < need) return;
  h.xp -= need;
  h.level += 1;
  const deals = dealFor(g);
  if (deals.length === 0) {
    h.attack += 1;
    g.note = `${h.name} ist ausgelernt. Der Arm wird härter.`;
    pushLog(g, `${h.name}: +1 Angriff.`);
    return;
  }
  g.deals = deals;
  g.offer = g.turn;
  g.note = `${h.name} erreicht Stufe ${h.level}.`;
}

function dealFor(g: Game): SkillId[] {
  const h = g.players[g.turn].hero;
  const pool = SKILL_IDS.filter((id) => (h.skills?.[id] ?? 0) < SKILLS[id].max);
  if (pool.length <= 3) return [...pool];
  const start = (h.level + g.seed + g.turn * 4) % pool.length;
  const out: SkillId[] = [];
  for (let i = 0; out.length < 3 && i < pool.length; i++) out.push(pool[(start + i) % pool.length]);
  return out;
}

export function chooseGrowth(state: Game, pick: SkillId): Game {
  if (state.offer == null || state.offer !== state.turn) return state;
  if (!state.deals.includes(pick)) return state;
  const g = structuredClone(state) as Game;
  const h = g.players[g.turn].hero;
  const before = moveOf(h);
  h.skills[pick] = (h.skills[pick] ?? 0) + 1;
  h.mp = Math.max(0, h.mp + moveOf(h) - before);
  g.offer = null;
  g.deals = [];
  pushLog(g, `${h.name} lernt ${SKILLS[pick].name} ${h.skills[pick]}.`);
  if (pick === "scouting") reveal(g, g.turn);
  tryLevel(g);
  return g;
}

function advance(c: Combat) {
  c.cursor += 1;
  const park = () => {
    while (c.cursor < c.order.length) {
      const u = c.units[c.order[c.cursor]];
      if (u && u.count > 0 && !u.acted) return;
      c.cursor += 1;
    }
  };
  park();
  if (c.cursor < c.order.length) return;
  const waiting = c.units
    .map((u, i) => ({ u, i }))
    .filter((x) => x.u.waited && x.u.count > 0);
  if (waiting.length && !c.waitPhase) {
    c.waitPhase = true;
    for (const x of waiting) x.u.acted = false;
    c.order = waiting.sort(byInitiative).map((x) => x.i);
    c.cursor = 0;
    park();
    return;
  }
  c.waitPhase = false;
  for (const u of c.units) {
    if (u.count > 0) {
      u.acted = false;
      u.retaliated = false;
      u.waited = false;
      u.guard = false;
    }
  }
  c.round += 1;
  c.spellUsed = false;
  c.cursor = 0;
  c.order = orderOf(c.units);
  park();
  const first = activeUnit(c);
  if (first) c.log = [`Runde ${c.round}: ${UNITS[first.unitId].name} (Initiative ${initiative(first)}).`, ...c.log].slice(0, 8);
}

function ownTown(g: Game, player: 0 | 1) {
  return g.towns.find((t) => t.owner === player) ?? null;
}

function wipeHero(g: Game, player: 0 | 1) {
  const p = g.players[player];
  const town = ownTown(g, player);
  p.resources.gold = Math.max(0, p.resources.gold - 400);
  if (town) {
    p.hero.x = town.x;
    p.hero.y = town.y;
    p.hero.mp = 0;
    p.hero.army = [{ unitId: "pike", count: 8 }];
    pushLog(g, `${p.hero.name} schleppt sich verwundet nach ${town.name}.`);
  }
}

function checkWinner(g: Game) {
  const owners = new Set(g.towns.map((t) => t.owner));
  if (owners.size === 1) {
    g.winner = g.towns[0].owner;
    g.mode = "victory";
    g.combat = null;
    pushLog(g, `${g.players[g.winner].name} hält beide Festungen.`);
  }
}

function finishCombat(g: Game, result: "win" | "lose" | "flee") {
  const c = g.combat;
  if (!c) return;
  const me = g.turn;
  const foe = otherIndex(me);
  if (result === "win") {
    g.players[me].hero.army = armyOf(c.units, 0);
    g.players[me].hero.x = c.destX;
    g.players[me].hero.y = c.destY;
    if (c.kind === "monster" && c.monsterIndex != null) {
      const name = g.monsters[c.monsterIndex]?.name ?? "Gegner";
      g.monsters.splice(c.monsterIndex, 1);
      pushLog(g, `${name} ist geschlagen.`);
      grantTrophy(g, name, c.destX, c.destY);
    } else {
      const town = townAt(g, c.destX, c.destY);
      if (town && town.owner !== me) {
        town.owner = me;
        town.builtToday = false;
        pushLog(g, `${town.name} wechselt das Banner.`);
      }
      wipeHero(g, foe);
      pushLog(g, `${g.players[foe].hero.name} weicht.`);
    }
    g.players[me].hero.xp += c.prize;
    pushLog(g, `${g.players[me].hero.name} gewinnt ${c.prize} Erfahrung.`);
    reveal(g, me);
    g.combat = null;
    g.mode = "map";
    checkWinner(g);
    if (!g.winner) tryLevel(g);
    settleQuests(g);
    return;
  }
  if (result === "lose") {
    wipeHero(g, me);
  } else {
    g.players[me].hero.army = armyOf(c.units, 0)
      .map((s) => ({ ...s, count: Math.floor(s.count * 0.7) }))
      .filter((s) => s.count > 0);
    if (g.players[me].hero.army.length === 0) {
      g.players[me].hero.army = [{ unitId: "pike", count: 4 }];
    }
    g.players[me].hero.x = c.standX;
    g.players[me].hero.y = c.standY;
    pushLog(g, `${g.players[me].hero.name} bricht den Kampf ab.`);
  }
  g.combat = null;
  g.mode = "map";
}

function sideBonus(g: Game, side: 0 | 1, stat: "attack" | "defense") {
  const hero = heroForSide(g, side);
  if (!hero) return 0;
  return stat === "attack" ? attackOf(hero) : defenseOf(hero);
}

function strike(g: Game, att: Combatant, def: Combatant) {
  const c = g.combat!;
  const ranged = UNITS[att.unitId].ranged;
  const volley = c.volley && att.side === 0 && ranged;
  const charge = c.bannerStrike && att.side === 0 && att.unitId === "pike";
  const forced = c.sureLuck && att.side === 0;
  const amount = blow(g, att, def, sideBonus(g, att.side, "attack"), sideBonus(g, def.side, "defense"));
  const blessed = !!(c.bless && att.side === 0);
  if (blessed) c.bless = false;
  if (volley) {
    c.volley = false;
    c.exposed = c.units.indexOf(def);
  }
  if (charge) c.bannerStrike = false;
  if (forced) c.sureLuck = false;
  applyDamage(def, amount);
  const tags = [volley ? "Salve" : "", charge ? "Ansturm" : "", forced ? "Glück" : "", blessed ? "Segen" : ""].filter(Boolean).join(", ");
  const line = `${UNITS[att.unitId].name} trifft ${UNITS[def.unitId].name} für ${amount}${tags ? ` (${tags})` : ""}.`;
  c.log = [line, ...c.log].slice(0, 8);
  if (!ranged && !charge && def.count > 0 && !def.retaliated) {
    def.retaliated = true;
    const back = blow(g, def, att, sideBonus(g, def.side, "attack"), sideBonus(g, att.side, "defense"));
    applyDamage(att, back);
    c.log = [`Gegenschlag ${back}.`, ...c.log].slice(0, 8);
  }
  att.acted = true;
  if (!living(c, 0)) {
    finishCombat(g, "lose");
    return;
  }
  if (!living(c, 1)) {
    finishCombat(g, "win");
    return;
  }
  advance(c);
}

export function preview(state: Game, target: number): { hit: number; back: number | null; note: string | null } | null {
  if (!state.combat) return null;
  const att = activeUnit(state.combat);
  const def = state.combat.units[target];
  if (!att || att.side !== 0 || !def || def.count <= 0 || def.side === att.side) return null;
  const hit = blow(state, att, def, sideBonus(state, att.side, "attack"), sideBonus(state, def.side, "defense"));
  const ranged = UNITS[att.unitId].ranged;
  const charge = state.combat.bannerStrike && att.unitId === "pike";
  const back = !ranged && !def.retaliated && !charge ? blow(state, def, att, sideBonus(state, def.side, "attack"), sideBonus(state, att.side, "defense")) : null;
  const bias = edge(att.unitId, def.unitId);
  const notes = [
    bias > 1 ? "Vorteil" : "",
    state.combat.volley && ranged ? "Salve" : "",
    charge ? "Ansturm" : "",
    state.combat.sureLuck ? "Glück" : "",
    state.combat.bless ? "Segen" : "",
    state.combat.exposed === target && !ranged ? "bloß" : "",
  ].filter(Boolean);
  return { hit, back, note: notes.length ? notes.join(" · ") : null };
}

export function waitTurn(state: Game): Game {
  if (state.mode !== "combat" || !state.combat) return state;
  const g = structuredClone(state) as Game;
  const c = g.combat!;
  const att = activeUnit(c);
  if (!att || att.side !== 0 || att.waited) return state;
  const others = c.units.some((u) => u !== att && u.count > 0 && !u.acted && !u.waited);
  if (!others) {
    g.note = "Niemand sonst zieht in dieser Runde.";
    return g;
  }
  att.waited = true;
  att.acted = true;
  c.log = [`${UNITS[att.unitId].name} wartet.`, ...c.log].slice(0, 8);
  advance(c);
  return g;
}

export function castSpell(state: Game, spell: SpellId, target = 0): Game {
  if (state.mode !== "combat" || !state.combat) return noted(state, "Kein Feld.");
  const c0 = state.combat;
  const h0 = state.players[state.turn].hero;
  if ((h0.manaMax ?? 0) < MANA_MAX) return noted(state, "Ohne Magierturm kein Spruch.");
  if (c0.spellUsed) return noted(state, "Ein Spruch pro Runde.");
  if ((h0.mana ?? 0) < SPELL_COST) return noted(state, "Zu wenig Mana.");
  const att0 = activeUnit(c0);
  if (!att0 || att0.side !== 0) return noted(state, "Jetzt zieht der Gegner.");
  if ((spell === "slow" || spell === "bolt") && (!c0.units[target] || c0.units[target].side !== 1 || c0.units[target].count <= 0)) {
    return noted(state, "Kein Ziel.");
  }
  const g = structuredClone(state) as Game;
  const c = g.combat!;
  const h = g.players[g.turn].hero;
  const att = activeUnit(c)!;
  h.mana -= SPELL_COST;
  c.spellUsed = true;
  if (spell === "haste") {
    att.haste += 2;
    c.log = [`Eile. Initiative ${initiative(att)}.`, ...c.log].slice(0, 8);
  } else if (spell === "slow") {
    const def = c.units[target];
    def.haste -= 2;
    c.log = [`Bannen. ${UNITS[def.unitId].name} Initiative ${initiative(def)}.`, ...c.log].slice(0, 8);
  } else if (spell === "bolt") {
    const def = c.units[target];
    applyDamage(def, 12);
    c.log = [`Blitz trifft ${UNITS[def.unitId].name} für 12.`, ...c.log].slice(0, 8);
    if (!living(c, 1)) finishCombat(g, "win");
  } else {
    c.bless = true;
    c.log = ["Segen liegt auf dem nächsten Hieb.", ...c.log].slice(0, 8);
  }
  g.note = SPELLS[spell].name;
  return g;
}

export function startSkirmish(state: Game, enemy: Stack[] = [{ unitId: "wolf", count: 6 }]): Game {
  const g = structuredClone(state) as Game;
  g.mode = "map";
  g.winner = null;
  g.offer = null;
  g.event = null;
  const h = g.players[g.turn].hero;
  beginCombat(g, "monster", enemy, null, h.x, h.y, h.x, h.y);
  return g;
}

export function attackTarget(state: Game, target: number): Game {
  if (state.mode !== "combat" || !state.combat) return state;
  const g = structuredClone(state) as Game;
  const c = g.combat!;
  const att = activeUnit(c);
  const def = c.units[target];
  if (!att || att.side !== 0 || !def || def.side !== 1 || def.count <= 0) return state;
  strike(g, att, def);
  return g;
}

export function aiStrike(state: Game): Game {
  if (state.mode !== "combat" || !state.combat) return state;
  const peek = activeUnit(state.combat);
  if (!peek || peek.side !== 1) return state;
  const g = structuredClone(state) as Game;
  const c = g.combat!;
  const att = activeUnit(c);
  if (!att || att.side !== 1) return state;
  const pending = c.units.some((u) => u !== att && u.count > 0 && !u.acted && !u.waited);
  const fasterFoe = c.units.some((u) => u.side === 0 && u.count > 0 && !u.acted && !u.waited && initiative(u) > initiative(att));
  if (!att.waited && pending && fasterFoe) {
    att.waited = true;
    att.acted = true;
    c.log = [`${UNITS[att.unitId].name} wartet die schnellere Seite ab.`, ...c.log].slice(0, 8);
    advance(c);
    return g;
  }
  const foes = c.units
    .map((u, i) => ({ u, i }))
    .filter((x) => x.u.side === 0 && x.u.count > 0);
  if (!foes.length) return state;
  const ranked = foes
    .map((x) => {
      const hit = blow(g, att, x.u, sideBonus(g, 1, "attack"), sideBonus(g, 0, "defense"));
      const hp = (x.u.count - 1) * UNITS[x.u.unitId].health + x.u.topHp;
      const kills = hit >= hp ? 1_000_000 : 0;
      const ranged = UNITS[x.u.unitId].ranged ? 200 : 0;
      return { ...x, score: kills + ranged - hp };
    })
    .sort((a, b) => b.score - a.score);
  strike(g, att, ranked[0].u);
  return g;
}

export function fleeCombat(state: Game): Game {
  if (state.mode !== "combat") return state;
  const g = structuredClone(state) as Game;
  finishCombat(g, "flee");
  return g;
}

export interface GearLine {
  name: string;
  line: string;
  live: boolean;
}

export function gearLines(h: Hero): GearLine[] {
  const lines: GearLine[] = [];
  const relic = h.worn?.relic;
  if (relic === "string") {
    const live = rank(h, "archery") >= 1;
    lines.push({
      name: "Schützenlinie",
      line: live ? "Salve: nächster Fernschuss +50% und legt bloß." : "Bogensehne schweigt ohne Bogenkunst.",
      live,
    });
  } else if (relic === "banner") {
    const live = rank(h, "offense") >= 1;
    lines.push({
      name: "Sturmfahne",
      line: live ? "Piken +35%. Ansturm ohne Gegenschlag." : "Banner gibt +25% an Piken. Ansturm braucht Angriff.",
      live,
    });
  } else if (relic === "clover") {
    const live = rank(h, "luck") >= 1;
    lines.push({
      name: "Glückshand",
      line: live ? "Einmal den nächsten Treffer erzwingen." : "Klee zählt als Rang, erzwingen braucht Glück.",
      live,
    });
  } else if (relic === "glass") {
    const live = rank(h, "scouting") >= 1 && !h.spent?.includes("glass");
    lines.push({
      name: "Späher",
      line: live ? "Einmal heute weiter ins Dunkel sehen." : h.spent?.includes("glass") ? "Heute schon gespäht." : "Fernglas späht erst mit Kundschaft.",
      live,
    });
  } else if (relic === "ledger") {
    const live = rank(h, "estates") >= 1 && !h.spent?.includes("ledger");
    lines.push({
      name: "Feldkasse",
      line: live ? `Einmal ${150 * rank(h, "estates")} Gold sofort.` : h.spent?.includes("ledger") ? "Die Kasse war heute schon offen." : "Kassenbuch zahlt erst mit Güter.",
      live,
    });
  } else if (relic === "boots") {
    const live = rank(h, "logistics") >= 1 && !h.spent?.includes("boots");
    lines.push({
      name: "Eilmarsch",
      line: live ? "Einmal +4 Marsch. Mit Pfadkunde wird Sand leicht." : h.spent?.includes("boots") ? "Heute schon geeilt." : "Stiefel eilen erst mit Logistik.",
      live,
    });
  }
  if (h.worn?.shield === "shield") {
    const live = rank(h, "armorer") >= 1;
    lines.push({
      name: "Schildwall",
      line: live ? "Halten: weniger Schaden, härterer Gegenschlag, bis die Runde um ist." : "Schild hält erst mit Harnisch.",
      live,
    });
  }
  return lines;
}

function noted(state: Game, note: string) {
  const g = structuredClone(state) as Game;
  g.note = note;
  return g;
}

export function invokeRelic(state: Game): Game {
  const h0 = state.players[state.turn].hero;
  const relic = h0.worn?.relic;
  if (!relic) return noted(state, "Keine Reliquie angelegt.");
  if (state.mode === "map" || state.mode === "town") {
    if (relic === "glass") {
      if (rank(h0, "scouting") < 1) return noted(state, "Spähen braucht Kundschaft.");
      if (h0.spent?.includes("glass")) return noted(state, "Heute schon gespäht.");
      const g = structuredClone(state) as Game;
      const h = g.players[g.turn].hero;
      h.spent.push("glass");
      paintSight(g.seen[g.turn], h.x, h.y, heroSight(g, g.turn) + 3, g.w, g.h);
      g.note = "Das Fernglas öffnet den nächsten Ring.";
      return g;
    }
    if (relic === "ledger") {
      if (rank(h0, "estates") < 1) return noted(state, "Die Feldkasse braucht Güter.");
      if (h0.spent?.includes("ledger")) return noted(state, "Die Kasse war heute schon offen.");
      const g = structuredClone(state) as Game;
      const h = g.players[g.turn].hero;
      const gold = 150 * rank(h, "estates");
      h.spent.push("ledger");
      g.players[g.turn].resources.gold += gold;
      pushLog(g, `Feldkasse: ${gold} Gold.`);
      return g;
    }
    if (relic === "boots") {
      if (rank(h0, "logistics") < 1) return noted(state, "Eilmarsch braucht Logistik.");
      if (h0.spent?.includes("boots")) return noted(state, "Heute schon geeilt.");
      const g = structuredClone(state) as Game;
      const h = g.players[g.turn].hero;
      h.spent.push("boots");
      h.mp = Math.min(moveOf(h) + 6, h.mp + 4);
      if (rank(h, "pathfinding") >= 1) h.trail = true;
      g.note = h.trail ? "Eilmarsch. Sand trägt bis zum Abend." : "Eilmarsch. Vier Punkte zurück.";
      return g;
    }
    return noted(state, "Diese Reliquie wirkt in der Schlacht.");
  }
  if (state.mode !== "combat" || !state.combat) return state;
  const g = structuredClone(state) as Game;
  const c = g.combat!;
  const h = g.players[g.turn].hero;
  const att = activeUnit(c);
  if (!att || att.side !== 0) return noted(state, "Jetzt zieht der Gegner.");
  if (c.relicUsed) return noted(state, "Die Reliquie hat in dieser Schlacht schon gesprochen.");
  if (relic === "string") {
    if (rank(h, "archery") < 1) return noted(state, "Salve braucht Bogenkunst.");
    if (!UNITS[att.unitId].ranged) return noted(state, "Salve nur aus einem Fernhaufen.");
    c.volley = true;
    c.relicUsed = true;
    c.log = ["Salve liegt auf der Sehne.", ...c.log].slice(0, 8);
    return g;
  }
  if (relic === "banner") {
    if (rank(h, "offense") < 1) return noted(state, "Ansturm braucht Angriff.");
    if (att.unitId !== "pike") return noted(state, "Ansturm nur mit Piken.");
    c.bannerStrike = true;
    c.relicUsed = true;
    c.log = ["Das Banner geht vor.", ...c.log].slice(0, 8);
    return g;
  }
  if (relic === "clover") {
    if (rank(h, "luck") < 1) return noted(state, "Erzwingen braucht Glück.");
    c.sureLuck = true;
    c.relicUsed = true;
    c.log = ["Der Klee liegt auf dem nächsten Hieb.", ...c.log].slice(0, 8);
    return g;
  }
  return noted(state, "Diese Reliquie wirkt auf der Karte.");
}

export function brace(state: Game): Game {
  if (state.mode !== "combat" || !state.combat) return state;
  const h0 = state.players[state.turn].hero;
  if (h0.worn?.shield !== "shield") return noted(state, "Kein Schild.");
  if (rank(h0, "armorer") < 1) return noted(state, "Halten braucht Harnisch.");
  if (state.combat.guardUsed) return noted(state, "Der Wall stand in dieser Schlacht schon.");
  const att0 = activeUnit(state.combat);
  if (!att0 || att0.side !== 0) return noted(state, "Jetzt zieht der Gegner.");
  if (UNITS[att0.unitId].ranged) return noted(state, "Fernkampf hält nicht die Linie.");
  if (!state.combat.units.some((u) => u.side === 1 && u.count > 0 && !u.acted)) return noted(state, "Niemand schlägt mehr in dieser Runde.");
  const g = structuredClone(state) as Game;
  const c = g.combat!;
  const att = activeUnit(c)!;
  att.guard = true;
  att.acted = true;
  c.guardUsed = true;
  c.log = [`${UNITS[att.unitId].name} hält.` , ...c.log].slice(0, 8);
  advance(c);
  return g;
}

function beginCombat(
  g: Game,
  kind: Combat["kind"],
  enemy: Stack[],
  monsterIndex: number | null,
  destX: number,
  destY: number,
  standX: number,
  standY: number,
) {
  const units = [
    ...makeCombatants(0, g.players[g.turn].hero.army, rank(g.players[g.turn].hero, "tactics")),
    ...makeCombatants(1, enemy, kind === "hero" ? rank(g.players[otherIndex(g.turn)].hero, "tactics") : 0),
  ];
  g.combat = {
    units,
    order: orderOf(units),
    cursor: 0,
    round: 1,
    log: ["Das Feld ist offen."],
    kind,
    monsterIndex,
    destX,
    destY,
    standX,
    standY,
    waitPhase: false,
    prize: enemy.reduce((sum, s) => sum + s.count * Math.max(1, Math.round(UNITS[s.unitId].health / 4)), 0),
    relicUsed: false,
    guardUsed: false,
    volley: false,
    bannerStrike: false,
    sureLuck: false,
    exposed: null,
    spellUsed: false,
    bless: false,
    mood: [armyMood(g.players[g.turn].hero.army), armyMood(enemy)],
  };
  g.mode = "combat";
  const first = activeUnit(g.combat);
  if (first && first.side === 1) {
    /* AI effect picks it up */
  }
}

export function tryMove(state: Game, tx: number, ty: number): Game {
  if (state.mode !== "map" || state.winner) return state;
  if (state.offer != null || state.event) {
    const g = structuredClone(state) as Game;
    g.note = state.event ? "Erst die Begegnung." : "Erst die Stufe wählen.";
    return g;
  }
  const g = structuredClone(state) as Game;
  const hero = g.players[g.turn].hero;
  if (hero.x === tx && hero.y === ty) {
    const town = townAt(g, tx, ty);
    if (town && town.owner === g.turn) {
      g.mode = "town";
      g.focusTown = town.id;
    }
    return g;
  }
  const path = findPath(g, tx, ty);
  if (!path || path.length === 0) {
    g.note = "Dorthin reicht der Marsch nicht.";
    return g;
  }
  const dest = path[path.length - 1];
  const prev = path.length > 1 ? path[path.length - 2] : { x: hero.x, y: hero.y, cost: 0 };
  const mi = monsterAt(g, dest.x, dest.y);
  const foe = heroAt(g, dest.x, dest.y, g.turn);
  const town = townAt(g, dest.x, dest.y);
  hero.mp -= dest.cost;
  if (mi >= 0) {
    hero.x = prev.x;
    hero.y = prev.y;
    beginCombat(g, "monster", g.monsters[mi].army, mi, dest.x, dest.y, prev.x, prev.y);
    pushLog(g, `${g.monsters[mi].name} stellt sich.`);
    return g;
  }
  if (foe != null) {
    hero.x = prev.x;
    hero.y = prev.y;
    beginCombat(g, "hero", g.players[foe].hero.army, null, dest.x, dest.y, prev.x, prev.y);
    pushLog(g, `${g.players[foe].hero.name} hält das Feld.`);
    return g;
  }
  if (g.lord?.alive && g.lord.x === dest.x && g.lord.y === dest.y) {
    const friend = (g.lord.stance === "red" && g.turn === 0) || (g.lord.stance === "blue" && g.turn === 1);
    if (friend) {
      hero.mp += dest.cost;
      g.note = `${g.lord.name} hält den Weg frei.`;
      return g;
    }
    hero.x = prev.x;
    hero.y = prev.y;
    meetLord(g, g.turn);
    return g;
  }
  hero.x = dest.x;
  hero.y = dest.y;
  if (town && town.owner !== g.turn) {
    town.owner = g.turn;
    town.builtToday = false;
    pushLog(g, `${town.name} ist genommen.`);
    checkWinner(g);
    reveal(g, g.turn);
    return g;
  }
  const mine = mineAt(g, dest.x, dest.y);
  if (mine && (mine.owner !== g.turn || mine.lordHold)) {
    mine.owner = g.turn;
    mine.lordHold = false;
    pushLog(g, `${g.players[g.turn].name} sichert ${labelRes(mine.resource)}.`);
  }
  const ci = g.chests.findIndex((c) => c.x === dest.x && c.y === dest.y);
  if (ci >= 0) {
    const chest = g.chests[ci];
    if (chest.gold) {
      g.players[g.turn].resources.gold += chest.gold;
      pushLog(g, `Truhe: ${chest.gold} Gold.`);
      chest.gold = 0;
    }
    if (chest.art) {
      if (takeArt(g, chest.art)) g.chests.splice(ci, 1);
      else g.note = `Beutel voll. ${ARTS[chest.art].name} bleibt in der Truhe.`;
    } else g.chests.splice(ci, 1);
  }
  if (town && town.owner === g.turn) {
    g.mode = "town";
    g.focusTown = town.id;
    if (town.buildings.includes("spire")) {
      hero.manaMax = MANA_MAX;
      hero.mana = MANA_MAX;
    }
  }
  const site = g.sites.find((s) => !s.used && s.x === dest.x && s.y === dest.y);
  if (site) {
    g.event = site.id;
    g.note = site.title;
  }
  reveal(g, g.turn);
  return g;
}

function growthOf(town: Town, id: UnitId) {
  const base = UNITS[id].growth;
  return town.buildings.includes("citadel") ? Math.ceil(base * 1.5) : base;
}

function paintSight(seen: boolean[], cx: number, cy: number, radius: number, w: number, h: number) {
  for (let y = cy - radius; y <= cy + radius; y++) {
    for (let x = cx - radius; x <= cx + radius; x++) {
      if (x < 0 || y < 0 || x >= w || y >= h) continue;
      if (Math.max(Math.abs(x - cx), Math.abs(y - cy)) <= radius) seen[y * w + x] = true;
    }
  }
}

export function heroSight(g: Game, player: 0 | 1) {
  const h = g.players[player].hero;
  let radius = terrainAt(g, h.x, h.y) === "forest" ? 3 : 5;
  radius += rank(h, "scouting");
  if (h.worn?.relic === "glass") radius += 2;
  return radius;
}

function townSight(town: Town) {
  return town.buildings.includes("watch") ? 4 : 2;
}

export function reveal(g: Game, player: 0 | 1) {
  if (!g.seen?.[player]) return;
  const h = g.players[player].hero;
  paintSight(g.seen[player], h.x, h.y, heroSight(g, player), g.w, g.h);
  const town = g.towns.find((t) => t.owner === player);
  if (town) paintSight(g.seen[player], town.x, town.y, townSight(town), g.w, g.h);
}

export function explored(g: Game, x: number, y: number) {
  return !!g.seen?.[g.turn]?.[y * (g.w || GW) + x];
}

export function inSight(g: Game, x: number, y: number) {
  const h = g.players[g.turn].hero;
  if (Math.max(Math.abs(x - h.x), Math.abs(y - h.y)) <= heroSight(g, g.turn)) return true;
  const town = g.towns.find((t) => t.owner === g.turn);
  if (town && Math.max(Math.abs(x - town.x), Math.abs(y - town.y)) <= townSight(town)) return true;
  return false;
}

function labelRes(r: ResKey) {
  if (r === "gold") return "eine Goldgrube";
  if (r === "wood") return "ein Sägewerk";
  if (r === "ore") return "eine Erzgrube";
  if (r === "crystal") return "eine Kristallader";
  return "eine Edelsteingrube";
}

function takeArt(g: Game, art: ArtId) {
  const bag = g.players[g.turn].hero.bag;
  if (bag.length >= BAG_MAX) return false;
  bag.push(art);
  pushLog(g, `${ARTS[art].name} liegt im Beutel.`);
  return true;
}

function trophyOf(name: string, x: number): ArtId | null {
  if (name.includes("Wyrm")) return x % 2 === 0 ? "sword" : "clover";
  if (name.includes("Oger")) return "mace";
  if (name.includes("Wegelager")) return "ledger";
  if (name.includes("Strauch")) return "helm";
  return null;
}

function grantTrophy(g: Game, name: string, x: number, y: number) {
  const art = trophyOf(name, x);
  if (!art) return;
  if (takeArt(g, art)) return;
  if (!g.chests.some((c) => c.x === x && c.y === y)) {
    g.chests.push({ x, y, gold: 0, art });
    g.note = `Beutel voll. ${ARTS[art].name} bleibt liegen.`;
  }
}

function retune(g: Game, before: number, sight: boolean) {
  const h = g.players[g.turn].hero;
  h.mp = Math.max(0, h.mp + moveOf(h) - before);
  if (sight) reveal(g, g.turn);
}

export function equipItem(state: Game, index: number): Game {
  if (state.mode === "combat" || state.mode === "handoff" || state.mode === "title" || state.mode === "victory") return state;
  const g = structuredClone(state) as Game;
  const h = g.players[g.turn].hero;
  const art = h.bag[index];
  if (!art) return state;
  const slot = ARTS[art].slot;
  const before = moveOf(h);
  const prev = h.worn[slot];
  const saw = h.worn.relic === "glass" || art === "glass" || prev === "glass";
  h.worn[slot] = art;
  h.bag.splice(index, 1);
  if (prev) h.bag.splice(index, 0, prev);
  retune(g, before, saw);
  pushLog(g, `${ARTS[art].name} angelegt.`);
  return g;
}

export function unequipItem(state: Game, slot: SlotId): Game {
  if (state.mode === "combat" || state.mode === "handoff" || state.mode === "title" || state.mode === "victory") return state;
  const g = structuredClone(state) as Game;
  const h = g.players[g.turn].hero;
  const art = h.worn[slot];
  if (!art) return state;
  if (h.bag.length >= BAG_MAX) {
    g.note = "Der Beutel ist voll.";
    return g;
  }
  const before = moveOf(h);
  delete h.worn[slot];
  h.bag.push(art);
  retune(g, before, art === "glass");
  pushLog(g, `${ARTS[art].name} abgelegt.`);
  return g;
}

export function dropItem(state: Game, bagIndex: number | null, slot: SlotId | null): Game {
  if (state.mode !== "map") return state;
  const g = structuredClone(state) as Game;
  const h = g.players[g.turn].hero;
  if (g.chests.some((c) => c.x === h.x && c.y === h.y)) {
    g.note = "Hier liegt schon etwas.";
    return g;
  }
  let art: ArtId | undefined;
  const before = moveOf(h);
  if (bagIndex != null) {
    art = h.bag[bagIndex];
    if (!art) return state;
    h.bag.splice(bagIndex, 1);
  } else if (slot) {
    art = h.worn[slot];
    if (!art) return state;
    delete h.worn[slot];
  }
  if (!art) return state;
  g.chests.push({ x: h.x, y: h.y, gold: 0, art });
  retune(g, before, art === "glass");
  pushLog(g, `${ARTS[art].name} liegt auf dem Feld.`);
  return g;
}

export function openTown(state: Game): Game {
  if (state.mode !== "map" || state.offer != null) return state;
  const g = structuredClone(state) as Game;
  const hero = g.players[g.turn].hero;
  const town =
    g.towns.find((t) => t.owner === g.turn && Math.abs(t.x - hero.x) + Math.abs(t.y - hero.y) <= 1) ?? null;
  if (!town) {
    g.note = "Keine eigene Stadt in Reichweite.";
    return g;
  }
  g.mode = "town";
  g.focusTown = town.id;
  if (town.buildings.includes("spire")) {
    hero.manaMax = MANA_MAX;
    hero.mana = MANA_MAX;
  }
  return g;
}

export function closeTown(state: Game): Game {
  if (state.mode !== "town") return state;
  const g = structuredClone(state) as Game;
  g.mode = "map";
  g.focusTown = null;
  return g;
}

export function build(state: Game, id: BuildingId): Game {
  if (state.mode !== "town" || state.focusTown == null) return state;
  const g = structuredClone(state) as Game;
  const town = g.towns.find((t) => t.id === g.focusTown);
  if (!town || town.owner !== g.turn) return state;
  if (!nearTown(g, town)) return state;
  if (town.builtToday) {
    g.note = "Heute steht schon ein Bau.";
    return g;
  }
  if (town.buildings.includes(id)) return state;
  const def = buildingById(id);
  if (def.requires.some((r) => !town.buildings.includes(r))) {
    g.note = "Dafür fehlt ein Vorgängerbau.";
    return g;
  }
  const res = g.players[g.turn].resources;
  if (!canPay(res, def.cost)) {
    g.note = "Die Kasse reicht nicht.";
    return g;
  }
  pay(res, def.cost);
  town.buildings.push(id);
  town.builtToday = true;
  if (def.recruits) {
    town.pool[def.recruits] = (town.pool[def.recruits] ?? 0) + growthOf(town, def.recruits);
  }
  if (id === "spire") {
    g.players[g.turn].hero.attack += 2;
    g.players[g.turn].hero.manaMax = MANA_MAX;
    g.players[g.turn].hero.mana = MANA_MAX;
  }
  if (id === "watch") reveal(g, g.turn);
  pushLog(g, `${town.name}: ${def.name} steht.`);
  return g;
}

export function recruit(state: Game, unitId: UnitId, count: number): Game {
  if (state.mode !== "town" || state.focusTown == null || count <= 0) return state;
  const g = structuredClone(state) as Game;
  const town = g.towns.find((t) => t.id === g.focusTown);
  if (!town || !nearTown(g, town)) return state;
  const have = town.pool[unitId] ?? 0;
  const def = UNITS[unitId];
  const built = BUILDINGS.find((b) => b.recruits === unitId);
  if (!built || !town.buildings.includes(built.id)) {
    g.note = "Dieses Haus steht noch nicht.";
    return g;
  }
  const n = Math.min(count, have);
  if (n <= 0) {
    g.note = "Keine Rekruten diese Woche.";
    return g;
  }
  const cost: Partial<Record<ResKey, number>> = {};
  for (const k of Object.keys(def.cost) as ResKey[]) cost[k] = (def.cost[k] ?? 0) * n;
  const res = g.players[g.turn].resources;
  if (!canPay(res, cost)) {
    g.note = "Zu teuer.";
    return g;
  }
  pay(res, cost);
  town.pool[unitId] = have - n;
  const army = g.players[g.turn].hero.army;
  const stack = army.find((s) => s.unitId === unitId);
  if (stack) stack.count += n;
  else army.push({ unitId, count: n });
  pushLog(g, `${n} ${def.name} stoßen zum Heer.`);
  return g;
}

export function incomeOf(g: Game, player: 0 | 1): Record<ResKey, number> {
  const out = blankRes();
  for (const mine of g.mines) {
    if (mine.owner === player) out[mine.resource] += mine.yield;
  }
  for (const town of g.towns) {
    if (town.owner !== player) continue;
    out.gold += 500;
    if (town.buildings.includes("market")) out.gold += 250;
  }
  const hero = g.players[player].hero;
  out.gold += rank(hero, "estates") * 200;
  if (hero.worn?.relic === "ledger") out.gold += 300;
  return out;
}

export function trade(state: Game, resource: MarketGood, dir: "buy" | "sell"): Game {
  if (state.mode !== "town" || state.focusTown == null) return state;
  const g = structuredClone(state) as Game;
  const town = g.towns.find((t) => t.id === g.focusTown);
  if (!town || !nearTown(g, town) || !town.buildings.includes("market")) return state;
  const rate = MARKET[resource];
  const res = g.players[g.turn].resources;
  const name = RES_LABEL[resource];
  if (dir === "buy") {
    if (res.gold < rate.buyGold) {
      g.note = "Der Markt will mehr Gold.";
      return g;
    }
    res.gold -= rate.buyGold;
    res[resource] += rate.buyQty;
    pushLog(g, `Gekauft: ${rate.buyQty} ${name} für ${rate.buyGold} Gold.`);
  } else {
    if (res[resource] < rate.sellQty) {
      g.note = `Zu wenig ${name}.`;
      return g;
    }
    res[resource] -= rate.sellQty;
    res.gold += rate.sellGold;
    pushLog(g, `Verkauft: ${rate.sellQty} ${name} für ${rate.sellGold} Gold.`);
  }
  return g;
}

function thin(army: Stack[], keep: number): Stack[] {
  const out: Stack[] = [];
  for (const s of army) {
    const n = Math.max(0, Math.ceil(s.count * keep));
    if (n > 0) out.push({ unitId: s.unitId, count: n });
  }
  return out;
}

function meetLord(g: Game, player: 0 | 1) {
  const lord = g.lord;
  if (!lord?.alive) return;
  const hero = g.players[player].hero;
  const ap = Math.max(1, power(hero.army));
  const dp = Math.max(1, power(lord.army));
  if (ap >= dp) {
    hero.army = thin(hero.army, Math.max(0.45, 1 - (dp / ap) * 0.5));
    if (hero.army.length === 0) hero.army = [{ unitId: "pike", count: 4 }];
    hero.x = lord.x;
    hero.y = lord.y;
    hero.xp += 36;
    lord.alive = false;
    lord.army = [];
    pushLog(g, `${hero.name} schlägt ${lord.name}. Der Fürst weicht ins Lager.`);
    tryLevel(g);
    return;
  }
  lord.army = thin(lord.army, Math.max(0.4, 1 - (ap / dp) * 0.45));
  pushLog(g, `${lord.name} wirft ${hero.name} zurück.`);
  wipeHero(g, player);
}

function lordField(g: Game, lord: Lord, stub: Hero) {
  bind(g);
  const start = lord.y * g.w + lord.x;
  const dist = new Map<number, number>([[start, 0]]);
  const prev = new Map<number, number>();
  const buckets: number[][] = [[start]];
  const dirs = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ] as const;
  for (let cost = 0; cost < buckets.length; cost++) {
    const bucket = buckets[cost];
    if (!bucket) continue;
    for (let i = 0; i < bucket.length; i++) {
      const cur = bucket[i];
      if (dist.get(cur) !== cost) continue;
      const x = cur % GW;
      const y = Math.floor(cur / GW);
      if (cur !== start && (monsterAt(g, x, y) >= 0 || heroAt(g, x, y) != null)) continue;
      for (const [dx, dy] of dirs) {
        const nx = x + dx;
        const ny = y + dy;
        if (!inMap(nx, ny) || townAt(g, nx, ny)) continue;
        const price = stepPrice(terrainAt(g, nx, ny), stub);
        if (price == null) continue;
        const nd = cost + price;
        const nk = ny * GW + nx;
        if (nd < (dist.get(nk) ?? 1e9)) {
          dist.set(nk, nd);
          prev.set(nk, cur);
          if (!buckets[nd]) buckets[nd] = [];
          buckets[nd].push(nk);
        }
      }
    }
  }
  return { dist, prev, start };
}

function lordStep(g: Game, lord: Lord, goal: { x: number; y: number }, stub: Hero) {
  const { dist, prev, start } = lordField(g, lord, stub);
  const key = goal.y * GW + goal.x;
  if (!dist.has(key) || key === start) return null;
  let k = key;
  let guard = 0;
  while (prev.get(k) !== start && guard < GW * GH) {
    const back = prev.get(k);
    if (back == null) return null;
    k = back;
    guard += 1;
  }
  if (prev.get(k) !== start) return null;
  const price = dist.get(k) ?? 99;
  if (price > lord.mp) return null;
  return { x: k % GW, y: Math.floor(k / GW) };
}

function actLord(g: Game) {
  const lord = g.lord;
  if (!lord) return;
  if (!lord.alive) {
    if (g.day % 7 === 0) {
      lord.alive = true;
      lord.x = lord.campX;
      lord.y = lord.campY;
      lord.army = [
        { unitId: "wolf", count: 8 },
        { unitId: "bandit", count: 4 },
      ];
      pushLog(g, `${lord.name} wirbt im Lager neu.`);
    }
    return;
  }
  lord.mp = lord.maxMp;
  const stub = { skills: {}, trail: false } as Hero;
  const prey = (): 0 | 1 => {
    if (lord.stance === "red") return 1;
    if (lord.stance === "blue") return 0;
    const a = g.players[0].hero;
    const b = g.players[1].hero;
    const da = Math.max(Math.abs(lord.x - a.x), Math.abs(lord.y - a.y));
    const db = Math.max(Math.abs(lord.x - b.x), Math.abs(lord.y - b.y));
    return da <= db ? 0 : 1;
  };
  let moved = false;
  for (let n = 0; n < 14 && lord.alive && lord.mp > 0; n++) {
    const foe = g.players[prey()].hero;
    const distFoe = Math.max(Math.abs(lord.x - foe.x), Math.abs(lord.y - foe.y));
    if (distFoe === 1 && power(lord.army) >= power(foe.army) * 0.9) {
      const ap = Math.max(1, power(lord.army));
      const dp = Math.max(1, power(foe.army));
      if (ap >= dp) {
        lord.army = thin(lord.army, Math.max(0.5, 1 - (dp / ap) * 0.45));
        wipeHero(g, prey());
        pushLog(g, `${lord.name} schlägt ${foe.name}.`);
      } else {
        foe.army = thin(foe.army, Math.max(0.45, 1 - (ap / dp) * 0.4));
        lord.alive = false;
        lord.army = [];
        pushLog(g, `${foe.name} hält ${lord.name} auf.`);
      }
      moved = true;
      break;
    }
    let goal: { x: number; y: number } | null = null;
    let best = 1e9;
    for (const m of g.monsters) {
      if (power(m.army) > power(lord.army) * 0.8) continue;
      const d = Math.max(Math.abs(lord.x - m.x), Math.abs(lord.y - m.y));
      if (d < best) {
        best = d;
        goal = m;
      }
    }
    if (best > 10) {
      for (const mine of g.mines) {
        const friend = lord.stance === "red" ? 0 : lord.stance === "blue" ? 1 : null;
        if (friend != null && mine.owner === friend) continue;
        if (mine.lordHold && lord.stance === "foe") continue;
        if (mine.owner != null && !mine.lordHold && friend == null) continue;
        const d = Math.max(Math.abs(lord.x - mine.x), Math.abs(lord.y - mine.y));
        if (d < best) {
          best = d;
          goal = mine;
        }
      }
    }
    if (!goal) {
      if (lord.stance === "foe") goal = foe;
      else {
        const friend = g.players[lord.stance === "red" ? 0 : 1].hero;
        const far = Math.max(Math.abs(lord.x - friend.x), Math.abs(lord.y - friend.y));
        goal = far > 5 ? friend : foe;
      }
    }
    const step = lordStep(g, lord, goal, stub);
    if (!step) break;
    const price = stepPrice(terrainAt(g, step.x, step.y), stub);
    if (price == null || price > lord.mp) break;
    const mi = monsterAt(g, step.x, step.y);
    if (mi >= 0) {
      const m = g.monsters[mi];
      if (power(lord.army) < power(m.army)) break;
      const ap = Math.max(1, power(lord.army));
      lord.army = thin(lord.army, Math.max(0.55, 1 - (power(m.army) / ap) * 0.5));
      if (lord.army.length === 0) {
        lord.alive = false;
        pushLog(g, `${m.name} reibt ${lord.name} auf.`);
        break;
      }
      lord.mp -= price;
      lord.x = step.x;
      lord.y = step.y;
      g.monsters.splice(mi, 1);
      pushLog(g, `${lord.name} räumt ${m.name} weg.`);
      moved = true;
      continue;
    }
    if (heroAt(g, step.x, step.y) != null) break;
    lord.mp -= price;
    lord.x = step.x;
    lord.y = step.y;
    moved = true;
    const mine = mineAt(g, step.x, step.y);
    if (mine) {
      if (lord.stance === "foe") {
        mine.owner = null;
        mine.lordHold = true;
        pushLog(g, `${lord.name} besetzt ${labelRes(mine.resource)}.`);
      } else {
        const friend = lord.stance === "red" ? 0 : 1;
        mine.owner = friend;
        mine.lordHold = false;
        pushLog(g, `${lord.name} sichert ${labelRes(mine.resource)} für ${g.players[friend].name}.`);
      }
    }
  }
  if (lord.alive && !moved) pushLog(g, `${lord.name} hält das Lager.`);
}

function settleQuests(g: Game) {
  const q = g.quests?.find((item) => item.id === "wyrm" && !item.done);
  if (!q) return;
  if (g.monsters.some((m) => m.name.includes("Wyrm"))) return;
  q.done = true;
  g.players[g.turn].resources.gold += 800;
  pushLog(g, "Der Eremit hält Wort. 800 Gold für den Wyrm.");
}

export function resolveEvent(state: Game, pick: "a" | "b" | "leave"): Game {
  if (!state.event || state.mode === "combat") return state;
  const g = structuredClone(state) as Game;
  const site = g.sites.find((s) => s.id === g.event);
  if (!site || site.used) {
    g.event = null;
    return g;
  }
  if (pick === "leave") {
    g.event = null;
    g.note = "";
    return g;
  }
  const hero = g.players[g.turn].hero;
  const res = g.players[g.turn].resources;
  if (site.kind === "shrine") {
    if (pick === "a") {
      res.gold += 500;
      pushLog(g, "Der Schrein gibt 500 Gold.");
    } else {
      hero.maxMp += 2;
      hero.mp += 2;
      pushLog(g, "Der Schrein weitet den Marsch.");
    }
  } else if (site.kind === "hermit") {
    if (pick === "a") {
      if (!g.quests.some((q) => q.id === "wyrm")) {
        g.quests.push({
          id: "wyrm",
          title: "Der Wyrm",
          text: "Der Eremit zahlt 800 Gold, wenn der Jungwyrm fällt.",
          done: false,
        });
      }
      res.gold += 100;
      pushLog(g, "Der Eremit gibt den Auftrag und 100 Gold.");
    } else {
      hero.xp += 40;
      pushLog(g, "Eine Geschichte, und Erfahrung.");
      tryLevel(g);
    }
  } else if (res.gold < 300 && pick === "a") {
    g.note = "Das Lager will 300 Gold.";
    return g;
  } else if (pick === "a") {
    res.gold -= 300;
    const pack = hero.army.find((s) => s.unitId === "wolf");
    if (pack) pack.count += 4;
    else hero.army.push({ unitId: "wolf", count: 4 });
    pushLog(g, "Vier Wölfe stoßen gegen Gold dazu.");
  } else {
    hero.mp += 6;
    pushLog(g, "Rast. Sechs Marsch zurück.");
  }
  site.used = true;
  g.event = null;
  settleQuests(g);
  return g;
}

export function endTurn(state: Game): Game {
  if (state.mode !== "map" || state.winner) return state;
  if (state.offer != null || state.event) {
    const held = structuredClone(state) as Game;
    held.note = state.event ? "Erst die Begegnung." : "Erst die Stufe wählen.";
    return held;
  }
  const g = structuredClone(state) as Game;
  if (g.turn === 0) {
    g.turn = 1;
    g.mode = "handoff";
    g.note = `${g.players[1].name} übernimmt.`;
    return g;
  }
  g.day += 1;
  for (const side of [0, 1] as const) {
    const inc = incomeOf(g, side);
    const bag = g.players[side].resources;
    bag.gold += inc.gold;
    bag.wood += inc.wood;
    bag.ore += inc.ore;
    bag.crystal += inc.crystal;
    bag.gems += inc.gems;
  }
  for (const town of g.towns) town.builtToday = false;
  if (g.day > 1 && (g.day - 1) % 7 === 0) {
    for (const town of g.towns) {
      for (const b of town.buildings) {
        const def = buildingById(b);
        if (!def.recruits) continue;
        town.pool[def.recruits] = (town.pool[def.recruits] ?? 0) + growthOf(town, def.recruits);
      }
    }
    pushLog(g, "Wochenwuchs in den Städten.");
  } else {
    pushLog(g, `Tag ${g.day} bricht an.`);
  }
  for (const p of g.players) {
    p.hero.mp = moveOf(p.hero);
    p.hero.spent = [];
    p.hero.trail = false;
  }
  actLord(g);
  g.turn = 0;
  g.mode = "handoff";
  return g;
}

export function takeSeat(state: Game): Game {
  if (state.mode !== "handoff") return state;
  const g = structuredClone(state) as Game;
  g.mode = "map";
  reveal(g, g.turn);
  settleQuests(g);
  return g;
}

export function toggleDebug(state: Game): Game {
  const g = structuredClone(state) as Game;
  g.debug = !g.debug;
  return g;
}

export function debugGrant(state: Game): Game {
  const g = structuredClone(state) as Game;
  const r = g.players[g.turn].resources;
  r.gold += 2000;
  r.wood += 8;
  r.ore += 8;
  r.crystal += 3;
  r.gems += 3;
  g.players[g.turn].hero.mp = g.players[g.turn].hero.maxMp;
  g.note = "Werkbank: Vorrat und Marsch aufgefüllt.";
  return g;
}

type Pt = { x: number; y: number };

function mirrorPt(p: Pt): Pt {
  return { x: GW - 1 - p.x, y: GH - 1 - p.y };
}

function cheb(a: Pt, b: Pt) {
  return Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y));
}

function route(start: Pt, goal: Pt, priceAt: (x: number, y: number) => number): Pt[] {
  const key = (x: number, y: number) => y * GW + x;
  const startK = key(start.x, start.y);
  const goalK = key(goal.x, goal.y);
  const dist = new Map<number, number>([[startK, 0]]);
  const prev = new Map<number, number>();
  const buckets: number[][] = [[startK]];
  const dirs = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ] as const;
  for (let cost = 0; cost < buckets.length; cost++) {
    const bucket = buckets[cost];
    if (!bucket) continue;
    for (let i = 0; i < bucket.length; i++) {
      const cur = bucket[i];
      if (dist.get(cur) !== cost) continue;
      if (cur === goalK) {
        const path: Pt[] = [];
        let k: number | undefined = goalK;
        while (k !== undefined) {
          path.push({ x: k % GW, y: Math.floor(k / GW) });
          if (k === startK) break;
          k = prev.get(k);
        }
        path.reverse();
        return path;
      }
      const x = cur % GW;
      const y = Math.floor(cur / GW);
      for (const [dx, dy] of dirs) {
        const nx = x + dx;
        const ny = y + dy;
        if (nx <= 0 || ny <= 0 || nx >= GW - 1 || ny >= GH - 1) continue;
        const price = priceAt(nx, ny);
        const nd = cost + price;
        const nk = key(nx, ny);
        if (nd < (dist.get(nk) ?? 1e9)) {
          dist.set(nk, nd);
          prev.set(nk, cur);
          if (!buckets[nd]) buckets[nd] = [];
          buckets[nd].push(nk);
        }
      }
    }
  }
  return [start, goal];
}

function buildMap(rand: () => number, span = 36) {
  GW = span;
  GH = span;
  const red: Pt = { x: Math.max(4, Math.round(span * 0.14)), y: span - 6 };
  const blue = mirrorPt(red);
  const terrain: Terrain[] = Array.from({ length: GW * GH }, () => "grass" as Terrain);
  const gw = 7;
  const gh = 7;
  const grid: number[] = [];
  for (let i = 0; i < gw * gh; i++) grid.push(rand());
  const sample = (x: number, y: number) => {
    const fx = (x / (GW - 1)) * (gw - 1);
    const fy = (y / (GH - 1)) * (gh - 1);
    const x0 = Math.floor(fx);
    const y0 = Math.floor(fy);
    const x1 = Math.min(gw - 1, x0 + 1);
    const y1 = Math.min(gh - 1, y0 + 1);
    const tx = fx - x0;
    const ty = fy - y0;
    const at = (ix: number, iy: number) => grid[iy * gw + ix];
    const a = at(x0, y0) * (1 - tx) + at(x1, y0) * tx;
    const b = at(x0, y1) * (1 - tx) + at(x1, y1) * tx;
    return a * (1 - ty) + b * ty;
  };
  const field = (x: number, y: number) => (sample(x, y) + sample(GW - 1 - x, GH - 1 - y)) / 2;
  const home = (x: number, y: number) => Math.min(cheb({ x, y }, red), cheb({ x, y }, blue));
  for (let y = 0; y < GH; y++) {
    for (let x = 0; x < GW; x++) {
      if (x === 0 || y === 0 || x === GW - 1 || y === GH - 1) {
        terrain[idx(x, y)] = "mountain";
        continue;
      }
      const d = home(x, y);
      if (d <= 3) continue;
      const n = field(x, y);
      if (n < 0.3 && d > 6) terrain[idx(x, y)] = "water";
      else if (n > 0.74 && d > 5) terrain[idx(x, y)] = "mountain";
      else if (n > 0.46 && (x * 13 + y * 7) % 5 !== 0 && d > 4) terrain[idx(x, y)] = "forest";
    }
  }
  const mid: Pt = { x: 17, y: 18 };
  const first = route(red, mid, (x, y) => {
    const t = terrain[idx(x, y)];
    if (t === "mountain") return 12;
    if (t === "water") return 8;
    if (t === "forest") return 3;
    return 1;
  });
  const door: Pt[] = [mid, { x: 18, y: 18 }, { x: 18, y: 17 }];
  const road = [...first, ...door, ...first.map(mirrorPt).reverse()];
  for (const p of road) {
    if (p.x <= 0 || p.y <= 0 || p.x >= GW - 1 || p.y >= GH - 1) continue;
    terrain[idx(p.x, p.y)] = "road";
  }
  for (let y = 1; y < GH - 1; y++) {
    for (let x = 1; x < GW - 1; x++) {
      if (terrain[idx(x, y)] !== "grass") continue;
      if (
        terrain[idx(x - 1, y)] === "water" ||
        terrain[idx(x + 1, y)] === "water" ||
        terrain[idx(x, y - 1)] === "water" ||
        terrain[idx(x, y + 1)] === "water"
      ) {
        terrain[idx(x, y)] = "sand";
      }
    }
  }
  terrain[idx(red.x, red.y)] = "road";
  terrain[idx(blue.x, blue.y)] = "road";
  return { terrain, red, blue };
}

function spotNear(
  terrain: Terrain[],
  origin: Pt,
  other: Pt,
  minD: number,
  maxD: number,
  occupied: Set<string>,
  onRoad: boolean,
): Pt | null {
  for (let d = minD; d <= maxD; d++) {
    for (let y = origin.y - d; y <= origin.y + d; y++) {
      for (let x = origin.x - d; x <= origin.x + d; x++) {
        if (Math.max(Math.abs(x - origin.x), Math.abs(y - origin.y)) !== d) continue;
        if (x <= 0 || y <= 0 || x >= GW - 1 || y >= GH - 1) continue;
        if (cheb({ x, y }, origin) > cheb({ x, y }, other)) continue;
        const t = terrain[idx(x, y)];
        if (t === "water" || t === "mountain") continue;
        if (onRoad && t !== "road") continue;
        if (occupied.has(`${x},${y}`)) continue;
        const twin = mirrorPt({ x, y });
        if (occupied.has(`${twin.x},${twin.y}`)) continue;
        const tt = terrain[idx(twin.x, twin.y)];
        if (tt === "water" || tt === "mountain") continue;
        return { x, y };
      }
    }
  }
  return null;
}

export function newGame(seed = 3, stance: Stance = "foe", size = 36): Game {
  const rand = rng32(seed);
  const span = Math.max(24, Math.min(96, Math.round(size)));
  const { terrain, red, blue } = buildMap(rand, span);

  const occupied = new Set([`${red.x},${red.y}`, `${blue.x},${blue.y}`]);
  const claim = (p: Pt) => {
    occupied.add(`${p.x},${p.y}`);
    const m = mirrorPt(p);
    occupied.add(`${m.x},${m.y}`);
  };
  const pair = (minD: number, maxD: number, onRoad = false) => {
    const p = spotNear(terrain, red, blue, minD, maxD, occupied, onRoad);
    if (!p) return null;
    claim(p);
    return [p, mirrorPt(p)] as const;
  };

  const mines: Mine[] = [];
  const mineAt = (minD: number, maxD: number, resource: Mine["resource"], yieldN: number) => {
    const found = pair(minD, maxD);
    if (!found) return;
    for (const p of found) mines.push({ x: p.x, y: p.y, resource, yield: yieldN, owner: null });
  };
  mineAt(2, 4, "wood", 2);
  mineAt(3, 6, "ore", 2);
  mineAt(8, 13, "gold", 1000);
  const rare = pair(12, 16);
  if (rare) {
    mines.push({ x: rare[0].x, y: rare[0].y, resource: "crystal", yield: 1, owner: null });
    mines.push({ x: rare[1].x, y: rare[1].y, resource: "gems", yield: 1, owner: null });
    claim(rare[0]);
  }

  const monsters: Monster[] = [];
  const pack = (minD: number, maxD: number, name: string, army: Stack[], onRoad = false) => {
    const found = pair(minD, maxD, onRoad);
    if (!found) return;
    for (const p of found) monsters.push({ x: p.x, y: p.y, name, army: army.map((s) => ({ ...s })) });
  };
  pack(5, 7, "Wolfsrudel", [{ unitId: "wolf", count: 10 }]);
  pack(7, 10, "Wolfsrudel", [{ unitId: "wolf", count: 16 }], true);
  pack(9, 13, "Strauchdiebe", [{ unitId: "bandit", count: 8 }]);
  pack(12, 16, "Wegelagerer", [
    { unitId: "wolf", count: 8 },
    { unitId: "bandit", count: 6 },
  ]);
  pack(14, 18, "Ogertrupp", [{ unitId: "ogre", count: 3 }]);

  const chests: Chest[] = [];
  const boot = pair(3, 5);
  if (boot) {
    chests.push({ x: boot[0].x, y: boot[0].y, gold: 250, art: "boots" });
    chests.push({ x: boot[1].x, y: boot[1].y, gold: 250, art: "glass" });
  }
  const purse = pair(6, 9);
  if (purse) {
    chests.push({ x: purse[0].x, y: purse[0].y, gold: 700 });
    chests.push({ x: purse[1].x, y: purse[1].y, gold: 700 });
  }
  const mid = spotNear(terrain, { x: 17, y: 18 }, { x: 18, y: 17 }, 1, 4, occupied, false);
  if (mid) {
    occupied.add(`${mid.x},${mid.y}`);
    monsters.push({ x: mid.x, y: mid.y, name: "Jungwyrm", army: [{ unitId: "wyrm", count: 2 }] });
  }
  const banner = spotNear(terrain, { x: 16, y: 16 }, { x: 19, y: 19 }, 2, 5, occupied, false);
  if (banner) chests.push({ x: banner.x, y: banner.y, gold: 0, art: "banner" });

  const openNear = (origin: { x: number; y: number }, minD: number, maxD: number) => {
    for (let d = minD; d <= maxD; d++) {
      for (let y = origin.y - d; y <= origin.y + d; y++) {
        for (let x = origin.x - d; x <= origin.x + d; x++) {
          if (Math.max(Math.abs(x - origin.x), Math.abs(y - origin.y)) !== d) continue;
          if (x <= 0 || y <= 0 || x >= GW - 1 || y >= GH - 1) continue;
          const t = terrain[idx(x, y)];
          if (t === "water" || t === "mountain") continue;
          const key = `${x},${y}`;
          if (occupied.has(key)) continue;
          occupied.add(key);
          return { x, y };
        }
      }
    }
    return null;
  };
  const sites: Site[] = [];
  const shrineA = openNear(red, 3, 6);
  if (shrineA) {
    sites.push({
      id: "shrine-a",
      x: shrineA.x,
      y: shrineA.y,
      kind: "shrine",
      title: "Wegschrein",
      text: "Ein steinerner Schrein. Gold oder ein weiter Marsch.",
      used: false,
    });
  }
  const shrineB = openNear(blue, 3, 6);
  if (shrineB) {
    sites.push({
      id: "shrine-b",
      x: shrineB.x,
      y: shrineB.y,
      kind: "shrine",
      title: "Wegschrein",
      text: "Ein steinerner Schrein. Gold oder ein weiter Marsch.",
      used: false,
    });
  }
  const hermit = openNear({ x: 18, y: 18 }, 2, 7);
  if (hermit) {
    sites.push({
      id: "hermit",
      x: hermit.x,
      y: hermit.y,
      kind: "hermit",
      title: "Eremit",
      text: "Er kennt den Wyrm. Ein Auftrag, oder nur eine Geschichte.",
      used: false,
    });
  }
  const camp = openNear({ x: 12, y: 20 }, 2, 8);
  if (camp) {
    sites.push({
      id: "camp",
      x: camp.x,
      y: camp.y,
      kind: "camp",
      title: "Söldnerlager",
      text: "Wölfe gegen Gold, oder eine Rast.",
      used: false,
    });
  }
  const den = openNear({ x: 18, y: 10 }, 1, 8);
  const lord: Lord | null =
    stance === "off" || !den
      ? null
      : {
          name: "Fürst Calder",
          x: den.x,
          y: den.y,
          campX: den.x,
          campY: den.y,
          mp: 16,
          maxMp: 16,
          army: [
            { unitId: "wolf", count: 10 },
            { unitId: "bandit", count: 6 },
          ],
          alive: true,
          stance,
        };

  const startRes = (): Record<ResKey, number> => ({ gold: 1600, wood: 7, ore: 5, crystal: 0, gems: 0 });
  const hero = (name: string, x: number, y: number): Hero => ({
    name,
    x,
    y,
    mp: 18,
    maxMp: 18,
    attack: 2,
    defense: 2,
    xp: 0,
    level: 1,
    skills: {},
    bag: [],
    worn: {},
    spent: [],
    trail: false,
    mana: 0,
    manaMax: 0,
    army: [{ unitId: "pike", count: 14 }],
  });
  const seen: [boolean[], boolean[]] = [
    Array.from({ length: GW * GH }, () => false),
    Array.from({ length: GW * GH }, () => false),
  ];
  const game: Game = {
    w: GW,
    h: GH,
    terrain,
    mines,
    monsters,
    chests,
    towns: [
      {
        id: 0,
        name: "Dornwacht",
        x: red.x,
        y: red.y,
        owner: 0,
        buildings: ["hall"],
        builtToday: false,
        pool: {},
      },
      {
        id: 1,
        name: "Nebelwehr",
        x: blue.x,
        y: blue.y,
        owner: 1,
        buildings: ["hall"],
        builtToday: false,
        pool: {},
      },
    ],
    players: [
      { name: "Rotsiegel", resources: startRes(), hero: hero("Severin", red.x, red.y) },
      { name: "Blaupakt", resources: startRes(), hero: hero("Maelis", blue.x, blue.y) },
    ],
    turn: 0,
    day: 1,
    mode: "title",
    focusTown: null,
    combat: null,
    log: ["Eine neue Mark. Zwei Festungen, eine Straße, der Rest im Nebel."],
    note: "",
    debug: false,
    winner: null,
    seed,
    seen,
    offer: null,
    deals: [],
    lord,
    sites,
    quests: [],
    event: null,
  };
  reveal(game, 0);
  reveal(game, 1);
  return game;
}

export function saveGame(g: Game) {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(g));
  } catch {
    /* ignore quota */
  }
}

export function restoreGame(raw: unknown): Game | null {
  if (!raw || typeof raw !== "object") return null;
  const g = raw as Game;
  if (!Array.isArray(g.players) || g.players.length !== 2) return null;
  if (typeof g.w !== "number" || typeof g.h !== "number" || g.w < 8 || g.h < 8) return null;
  if (!Array.isArray(g.terrain) || g.terrain.length !== g.w * g.h) return null;
  bind(g);
  if (!g.seen || g.seen.length !== 2 || g.seen[0]?.length !== g.w * g.h) {
    g.seen = [Array.from({ length: g.w * g.h }, () => false), Array.from({ length: g.w * g.h }, () => false)];
  }
  if (g.offer === undefined) g.offer = null;
  if (!g.deals) g.deals = [];
  if (!g.sites) g.sites = [];
  if (!g.quests) g.quests = [];
  if (g.event === undefined) g.event = null;
  if (g.lord === undefined) g.lord = null;
  if (!g.mines) g.mines = [];
  if (!g.monsters) g.monsters = [];
  if (!g.chests) g.chests = [];
  if (!g.log) g.log = [];
  for (const p of g.players) {
    if (p.hero.xp == null) p.hero.xp = 0;
    if (p.hero.level == null) p.hero.level = 1;
    if (!p.hero.skills) p.hero.skills = {};
    if (!p.hero.bag) p.hero.bag = [];
    if (!p.hero.worn) p.hero.worn = {};
    if (!p.hero.spent) p.hero.spent = [];
    if (p.hero.trail == null) p.hero.trail = false;
    if (p.hero.mana == null) p.hero.mana = 0;
    if (p.hero.manaMax == null) p.hero.manaMax = 0;
  }
  if (g.combat) {
    if (g.combat.spellUsed == null) g.combat.spellUsed = false;
    if (g.combat.bless == null) g.combat.bless = false;
    if (!g.combat.mood) g.combat.mood = ["steady", "steady"];
  }
  reveal(g, 0);
  reveal(g, 1);
  return g;
}

export function loadGame(): Game | null {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    return restoreGame(JSON.parse(raw));
  } catch {
    return null;
  }
}

export function adjacentOwnTown(g: Game) {
  if (g.mode !== "map") return false;
  const h = current(g).hero;
  return g.towns.some((t) => t.owner === g.turn && Math.abs(t.x - h.x) + Math.abs(t.y - h.y) <= 1);
}
