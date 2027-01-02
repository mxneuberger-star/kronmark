/**
 * C0 Balance-Messlauf (nur Messung, aendert keine Balance-Werte).
 *
 * Start:  npx tsx scripts/measure-balance.mts [--size=84] [--seeds=1,2] [--difficulty=iron] [--trace] [--log]
 *   --size  Kartengroesse (Standard = Spielvorgabe MAP_W)
 *   --seeds Seeds mit Komma getrennt (Standard 3,11,27,42,77), z. B. fuer Gegenproben
 *   --trace Kampfprotokoll der ersten Calder-Schlacht und Goldquellen an Tag 14/20/30/40
 *   --log   zusaetzlich Bau- und Kampftagebuch je Lauf
 *
 * Steuert nur exportierte Engine-Funktionen, ohne Zufall und ohne Uhr: gleiche Engine => gleiche Ausgabe.
 * Alle Zahlen gelten fuer die hier beschriebenen Bots, nicht fuer "den Spieler".
 *
 * Gemeinsame Bot-Regeln:
 * - Morgens Stadt (Bau, Rekruten, Ausbau), dann Heldenzug. Ziele nur auf aufgedeckten Feldern.
 * - Gegnerlager nur, wenn die Kampfsimulation einen Sieg mit hoechstens 20 % Staerkeverlust zeigt.
 * - Lohnen sich Rekruten (>= 15 % der Heeresstaerke), geht der Held nach Hause.
 * - Ab Tag 11 bleibt er hoechstens einen Tagesmarsch von der Festung entfernt, solange Calder lebt.
 *   Sichtbaren Calder greift er an, wenn die Simulation Sieg mit hoechstens 50 % Verlust zeigt.
 * - Nebelwehr greift er nie an (das Spiel waere sonst vor Tag 40 zu Ende); dafuer Probekampf auf einer Kopie.
 * - Kampf: Blitz einmal je Runde, solange Mana reicht, danach die Schnellkampf-Wahl der Engine.
 */
import {
  MAP_W,
  activeUnit,
  aiStrike,
  attackTarget,
  autoChoosePlayerAction,
  build,
  castSpell,
  canEnactCouncilTech,
  chooseGrowth,
  COUNCIL_TECHS,
  enactCouncilTech,
  TECH_TREE,
  type CouncilPillar,
  closeTown,
  dismissCombatSummary,
  effectiveBuildingCost,
  effectiveRecruitCost,
  endTurn,
  equipItem,
  findPath,
  getAvailableTechs,
  getTownRecruitableUnits,
  inSight,
  incomeOf,
  maxAffordableRecruitCount,
  newGame,
  openTown,
  power,
  reachable,
  recruit,
  resolveCrisisEvent,
  resolveEvent,
  resolveMapEvent,
  spendAttributePoint,
  spellPreview,
  startGame,
  startResearch,
  startSlotBuild,
  trade,
  tryMove,
  upgradeCost,
  upgradeStack,
  useUnitAbility,
  type Game,
  type Stack,
} from "../src/game/engine.ts";
import { adoptCreed, setCourse, WAYS } from "../src/game/ways";
import { ARTS, BUILDINGS, MARKET, UNITS, type BuildingId, type ExpeditionOathId, type ResKey, type SkillId } from "../src/game/content.ts";

/** Vorgabe sind die fuenf festen Seeds; --seeds=1,2,5 fuer Gegenproben. */
const argSeeds = process.argv.find((a) => a.startsWith("--seeds="));
const SEEDS: readonly number[] = argSeeds ? argSeeds.slice(8).split(",").map(Number) : [3, 11, 27, 42, 77];
const LAST_DAY = 40;
const RES_DAYS = [1, 3, 7, 14, 20, 30, 40];
const ARMY_DAYS = [7, 12, 15, 20, 30, 40];
const PROBE_DAYS = [14, 20, 30, 40];
const MAX_LAIR_LOSS = 0.2;
const MAX_CALDER_LOSS = 0.5;
const GUARD_FROM_DAY = 11;

const argSize = process.argv.find((a) => a.startsWith("--size="));
const SIZE = argSize ? Number(argSize.slice(7)) : MAP_W;
/** --difficulty=relaxed|kronmark|iron, Standard kronmark. */
const DIFF = (process.argv.find((a) => a.startsWith("--difficulty="))?.slice(13) ?? "kronmark") as "relaxed" | "kronmark" | "iron";
/** Schwüre: --oaths=burning_march,iron_tithe,archon_silence */
const OATHS = (process.argv.find((a) => a.startsWith("--oaths="))?.slice(8).split(",") ?? []) as ExpeditionOathId[];
/** `--weg=war|realm|arcane`: Der Bot setzt diesen Kurs, beschließt und erforscht zuerst dort und nimmt einen Grundsatz (`--weg=war1` den zweiten). */
const WEG = process.argv.find((a) => a.startsWith("--weg="))?.slice(6);
const LOG = process.argv.includes("--log");
const TRACE = process.argv.includes("--trace");

interface Strategy {
  id: string;
  name: string;
  order: BuildingId[];
  /** true: ueberspringt Bauten, denen nur Holz/Erz fehlt, und kauft Fehlendes am Markt. */
  flexible: boolean;
}

const STRATEGIES: Strategy[] = [
  {
    id: "A",
    name: "Vernuenftiger Aufbau (Holzhof an Tag 1, weicht bei Mangel aus, kauft Holz/Erz)",
    order: ["sawmill", "watch", "barracks", "market", "foundry", "range", "citadel", "stable", "silo", "spire"],
    flexible: true,
  },
  {
    id: "B",
    name: "Fehlstart mit Korrektur (Wachturm an Tag 1, danach wie A)",
    order: ["watch", "sawmill", "barracks", "market", "foundry", "range", "citadel", "stable", "silo", "spire"],
    flexible: true,
  },
  {
    id: "C",
    name: "Fehlstart ohne Korrektur (Wachturm, Kaserne, Schiessstand; starre Reihenfolge, Holzhof spaet, kein Zukauf)",
    order: ["watch", "barracks", "range", "market", "stable", "sawmill", "foundry", "citadel", "silo", "spire"],
    flexible: false,
  },
];

const SKILL_PREF: SkillId[] = ["offense", "armorer", "archery", "tactics", "logistics", "luck", "shieldwall", "pathfinding"];

type Res = Record<ResKey, number>;

interface Fight {
  day: number;
  kind: string;
  by: "Bot" | "Calder";
  mine: number;
  foe: number;
  victor: string;
  rounds: number;
  loss: number;
}

interface Run {
  seed: number;
  strat: Strategy;
  res: Map<number, Res>;
  army: Map<number, { me: number; lord: number | null }>;
  income: Res | null;
  goldMines: number;
  woodDays: number[];
  woodOnlyDays: number[];
  built: Map<BuildingId, number>;
  lairs: Fight[];
  calder: Fight[];
  sighted: number | null;
  townFalls: number[];
  probes: Map<number, { victor: string; rounds: number; loss: number; mine: number; foe: number }>;
  endDay: number;
  winner: number | null;
  notes: string[];
  trace: string[];
}

const manhattan = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
const canPay = (res: Res, cost: Partial<Res>) => (Object.keys(cost) as ResKey[]).every((k) => res[k] >= (cost[k] ?? 0));
const me = (g: Game) => g.players[0];

// ── Kampf ──

interface BattleResult {
  game: Game;
  victor: string;
  rounds: number;
  loss: number;
  mine: number;
  foe: number;
  lost: number;
}

function fight(start: Game, useBolt = true, onAction?: (line: string) => void): BattleResult {
  const c0 = start.combat!;
  const armyOfSide = (side: 0 | 1): Stack[] =>
    c0.units.filter((u) => u.side === side).map((u) => ({ unitId: u.unitId, count: u.count, upgraded: u.upgraded }));
  const mine = power(armyOfSide(0));
  const foe = power(armyOfSide(1));
  const before = c0.units.filter((u) => u.side === 0).reduce((s, u) => s + u.count, 0);
  const seq0 = start.lastCombatSummary?.battleId;
  let g = start;
  let seen = 0;
  const report = (before: Game) => {
    const a = g.combat?.lastAction ?? g.lastCombatSummary?.finalAction;
    if (!onAction || !a || !before.combat || (a.seq ?? 0) === seen) return;
    seen = a.seq ?? 0;
    const who = before.combat.units[a.actorIdx];
    const aim = a.targetIdx != null ? before.combat.units[a.targetIdx] : null;
    onAction(`R${before.combat.round} ${a.kind} S${who?.side} ${who?.count} ${who?.unitId} -> ${aim ? `${aim.count} ${aim.unitId}` : "-"}: ${a.dmg} Schaden, ${a.killed} tot, zurueck ${a.backDmg}`);
  };
  for (let step = 0; step < 600 && g.mode === "combat" && g.combat; step++) {
    const c = g.combat;
    const unit = activeUnit(c);
    if (!unit) break;
    const prev = g;
    if (unit.side === 1) {
      g = aiStrike(g);
    } else {
      if (useBolt && !c.spellUsed) {
        let best = -1;
        let bestValue = 0;
        c.units.forEach((u, i) => {
          if (u.side !== 1 || u.count <= 0) return;
          const dmg = spellPreview(g, "bolt", i)?.dmg ?? 0;
          const def = UNITS[u.unitId];
          const hp = u.topHp + (u.count - 1) * def.health;
          const value = (Math.min(dmg, hp) / def.health) * def.attack * (def.min + def.max);
          if (value > bestValue) {
            bestValue = value;
            best = i;
          }
        });
        if (best >= 0) {
          const after = castSpell(g, "bolt", best);
          if (after.combat?.spellUsed || after.mode !== "combat") {
            g = after;
            report(prev);
            continue;
          }
        }
      }
      const act = autoChoosePlayerAction(g);
      if (!act) break;
      g = act.kind === "ability" ? useUnitAbility(g, act.targetIdx) : attackTarget(g, act.targetIdx);
    }
    if (g === prev) break;
    report(prev);
  }
  const sum = g.lastCombatSummary;
  const done = !!sum && sum.battleId !== seq0;
  const lost = done ? sum.playerLosses.reduce((s, l) => s + l.lost, 0) : 0;
  const victor = done ? sum.victor : "offen";
  const left = victor === "player" ? power(me(g).hero.army) : 0;
  return {
    game: g,
    victor,
    rounds: done ? sum.turnCount : (g.combat?.round ?? 0),
    loss: mine > 0 ? Math.max(0, 1 - left / mine) : 1,
    mine,
    foe,
    lost: victor === "player" ? lost : before,
  };
}

/** Protokolliert die erste Calder-Schlacht Schlag fuer Schlag (gleiche Regeln wie fight). */
function traceFight(g: Game, run: Run): void {
  const show = (side: 0 | 1) => g.combat!.units.filter((u) => u.side === side).map((u) => `${u.count} ${u.unitId}${u.upgraded ? "+" : ""} (${u.count * UNITS[u.unitId].health} LP)`).join(", ");
  const h = me(g).hero;
  run.trace.push(`Seed ${run.seed} ${run.strat.id} T${g.day}: ${show(0)} gegen ${show(1)}; Held ANG ${h.attack} DEF ${h.defense} St. ${h.level} ${JSON.stringify(h.skills)} ${JSON.stringify(h.worn)}`);
  fight(g, true, (line) => run.trace.push(`  ${line}`));
}

// ── Bot ──

function settle(g0: Game, run: Run, by: "Bot" | "Calder"): Game {
  let g = g0;
  for (let guard = 0; guard < 60 && g.winner == null; guard++) {
    if (g.mode === "combat" && g.combat) {
      const kind = g.combat.kind;
      if (TRACE && kind === "lord" && !run.calder.length) traceFight(g, run);
      const r = fight(g);
      const entry: Fight = { day: g.day, kind, by, mine: r.mine, foe: r.foe, victor: r.victor, rounds: r.rounds, loss: r.loss };
      (kind === "lord" ? run.calder : run.lairs).push(entry);
      if (r.victor === "offen") throw new Error(`Kampf nicht aufgeloest: Seed ${run.seed}, Tag ${g.day}`);
      g = dismissCombatSummary(r.game);
    } else if (g.offer != null) {
      g = chooseGrowth(g, SKILL_PREF.find((s) => g.deals.includes(s)) ?? g.deals[0]);
    } else if (g.event) {
      const site = g.sites.find((s) => s.id === g.event);
      const pick = site?.kind === "well" || site?.kind === "watchtower" ? "b" : "a";
      const n = resolveEvent(g, pick);
      g = n.event ? resolveEvent(n, "leave") : n;
    } else if (g.activeMapEvent) {
      const n = resolveMapEvent(g, 0);
      g = n.activeMapEvent ? resolveMapEvent(g, 1) : n;
    } else if (g.activeCrisisEvent) {
      const id = g.activeCrisisEvent;
      for (const choice of [0, 1, 2]) {
        const n = resolveCrisisEvent(g, choice);
        if (n.activeCrisisEvent !== id) {
          g = n;
          break;
        }
      }
      if (g.activeCrisisEvent === id) break;
    } else if ((me(g).hero.unspentAttrPoints ?? 0) > 0) {
      const n = spendAttributePoint(g, "might");
      const m = (me(n).hero.unspentAttrPoints ?? 0) < (me(g).hero.unspentAttrPoints ?? 0) ? n : spendAttributePoint(g, "fortitude");
      if ((me(m).hero.unspentAttrPoints ?? 0) >= (me(g).hero.unspentAttrPoints ?? 0)) break;
      g = m;
    } else {
      break;
    }
  }
  const slot = me(g).hero.bag.findIndex((a) => !me(g).hero.worn[ARTS[a].slot]);
  if (slot >= 0 && g.mode === "map" && g.winner == null) {
    const n = equipItem(g, slot);
    if (me(n).hero.bag.length < me(g).hero.bag.length) return settle(n, run, by);
  }
  return g;
}

function wantedBuildings(g: Game, strat: Strategy): BuildingId[] {
  const have = g.towns[0].buildings;
  return strat.order.filter((id) => !have.includes(id) && BUILDINGS.find((b) => b.id === id)!.requires.every((r) => have.includes(r)));
}

function townPhase(g0: Game, run: Run): Game {
  if (g0.towns[0].owner !== 0 || g0.towns[0].lordHold) return g0;
  let g = openTown(g0, 0);
  if (g.mode !== "town") return g0;
  const { strat } = run;
  const near = manhattan(me(g).hero, g.towns[0]) <= 1;

  const wanted = wantedBuildings(g, strat);
  if (wanted.length) {
    const cost = effectiveBuildingCost(g, wanted[0]);
    const res = me(g).resources;
    if (res.wood < (cost.wood ?? 0)) {
      run.woodDays.push(g.day);
      if (canPay({ ...res, wood: 1e9 }, cost)) run.woodOnlyDays.push(g.day);
    }
    if (strat.flexible && near && g.towns[0].buildings.includes("market")) {
      for (const k of ["wood", "ore"] as const) {
        while (me(g).resources[k] < (cost[k] ?? 0) && me(g).resources.gold >= (cost.gold ?? 0) + MARKET[k].buyGold) g = trade(g, k, "buy");
      }
    }
    for (const id of strat.flexible ? wanted : wanted.slice(0, 1)) {
      const price = effectiveBuildingCost(g, id);
      const bag = me(g).resources;
      if (canPay(bag, price)) {
        g = build(g, id);
        if (g.towns[0].buildings.includes(id)) {
          run.built.set(id, g.day);
          run.notes.push(`T${g.day} Bau ${id}`);
        }
        break;
      }
      if (bag.gold < (price.gold ?? 0)) break;
    }
  }

  if (near) {
    const next = wantedBuildings(g, strat)[0];
    const nextCost: Partial<Res> = next ? effectiveBuildingCost(g, next) : {};
    // Fuer den naechsten Bau sparen, solange er nur am Gold haengt; hoechstens bis Tag 10.
    const reserve = next && g.day <= 10 && canPay({ ...me(g).resources, gold: 1e9 }, nextCost) ? (nextCost.gold ?? 0) - incomeOf(g, 0).gold : 0;
    const units = getTownRecruitableUnits(g.towns[0]).sort((a, b) => power([{ unitId: b, count: 10 }]) - power([{ unitId: a, count: 10 }]));
    for (const u of units) {
      const unitGold = effectiveRecruitCost(u, 1).gold ?? 0;
      const afford = unitGold > 0 ? Math.floor(Math.max(0, me(g).resources.gold - Math.max(0, reserve)) / unitGold) : 0;
      const n = Math.min(maxAffordableRecruitCount(g, u), afford);
      if (n > 0) g = recruit(g, u, n);
    }
    if (!next) {
      for (const st of me(g).hero.army.map((s) => ({ ...s }))) {
        if (!st.upgraded && canPay(me(g).resources, upgradeCost(st.unitId, st.count))) g = upgradeStack(g, st.unitId);
      }
    }
  }
  if (g.towns[0].buildings.includes("market") && g.towns[0].buildings.includes("barracks")) {
    const way = WEG?.replace(/\d$/, "") as CouncilPillar | undefined;
    if (way) {
      g = setCourse(g, way);
      for (const t of COUNCIL_TECHS) if (t.pillar === way && canEnactCouncilTech(g, t.id)) g = enactCouncilTech(g, t.id);
      g = adoptCreed(g, way, WEG!.endsWith("1") ? 1 : 0);
    }
    const techs = getAvailableTechs(g, 0);
    const tech = techs.find((id) => way && TECH_TREE[id].branch === WAYS[way].tech) ?? techs[0];
    if (tech && !me(g).research?.active) g = startResearch(g, tech);
    g = startSlotBuild(g, 0, 0, "tithe");
    g = startSlotBuild(g, 0, 1, "bastion");
  }
  return closeTown(g);
}

function recruitGain(g: Game): number {
  const town = g.towns[0];
  if (town.lordHold) return 0;
  let gold = me(g).resources.gold;
  const add: Stack[] = [];
  for (const u of getTownRecruitableUnits(town)) {
    const price = effectiveRecruitCost(u, 1).gold ?? 0;
    const n = Math.min(town.pool[u] ?? 0, price > 0 ? Math.floor(gold / price) : 0);
    gold -= n * price;
    if (n > 0) add.push({ unitId: u, count: n });
  }
  return power(add) / Math.max(1, power(me(g).hero.army));
}

/** Zieht so weit wie heute moeglich Richtung Ziel; null = kein Fortschritt. */
function marchTo(g: Game, x: number, y: number): Game | null {
  const h = me(g).hero;
  if (h.mp <= 0 || (h.x === x && h.y === y)) return null;
  const far: Game = { ...g, players: [{ ...me(g), hero: { ...h, mp: 400 } }, g.players[1]] };
  const path = findPath(far, x, y);
  if (!path?.length) return null;
  for (let i = path.length - 1; i >= 0; i--) {
    if (path[i].cost > h.mp) continue;
    const n = tryMove(g, path[i].x, path[i].y);
    const nh = me(n).hero;
    if (n.mode === "combat" || nh.x !== h.x || nh.y !== h.y) return n;
  }
  return null;
}

function costMap(g: Game, mp: number): Map<string, number> {
  const h = me(g).hero;
  return reachable({ ...g, players: [{ ...me(g), hero: { ...h, mp } }, g.players[1]] });
}

function heroPhase(g0: Game, run: Run): Game {
  let g = g0;
  const skip = new Set<string>();
  for (let step = 0; step < 40 && g.winner == null && g.mode === "map" && me(g).hero.mp > 0; step++) {
    const h = me(g).hero;
    const home = g.towns[0];
    const key = (p: { x: number; y: number }) => `${p.x},${p.y}`;
    const costs = costMap(g, 90);

    // 1. Besetzte Festung befreien (steht der Held darauf, erst einen Schritt hinaus).
    if (home.owner === 0 && home.lordHold) {
      if (h.x === home.x && h.y === home.y) {
        const out = [[0, 1], [1, 0], [-1, 0], [0, -1]].map(([dx, dy]) => ({ x: h.x + dx, y: h.y + dy })).find((p) => (costs.get(key(p)) ?? 99) * 2 <= h.mp);
        const n = out ? marchTo(g, out.x, out.y) : null;
        if (!n) break;
        g = settle(n, run, "Bot");
        continue;
      }
      const lordThere = g.lord?.alive && g.lord.x === home.x && g.lord.y === home.y;
      const n = lordThere ? null : marchTo(g, home.x, home.y);
      if (!n) break;
      g = settle(n, run, "Bot");
      if (g.mode === "town") g = closeTown(g);
      continue;
    }

    // 2. Sichtbaren Calder angreifen, wenn die Simulation es hergibt.
    const lord = g.lord;
    if (lord?.alive && inSight(g, lord.x, lord.y) && (costs.get(key(lord)) ?? 999) <= h.mp) {
      const n = tryMove(g, lord.x, lord.y);
      if (n.mode === "combat") {
        const sim = fight(n);
        if (sim.victor === "player" && sim.loss <= MAX_CALDER_LOSS) {
          g = settle(n, run, "Bot");
          continue;
        }
      }
    }

    // 3. Rekruten abholen.
    const atHome = manhattan(h, home) <= 1;
    if (!atHome && recruitGain(g) >= 0.15) {
      const n = marchTo(g, home.x, home.y);
      if (!n) break;
      g = settle(n, run, "Bot");
      if (g.mode === "town") g = closeTown(g);
      if (manhattan(me(g).hero, home) <= 1) g = townPhase(g, run);
      continue;
    }

    // 4. Lohnendstes sichtbares Ziel (Wert je Marschkosten).
    const guard = g.day >= GUARD_FROM_DAY && !!lord?.alive;
    const maxMp = Math.max(18, h.maxMp);
    const allowed = (p: { x: number; y: number }) => !guard || manhattan(p, home) <= Math.floor(maxMp * 0.6);
    const goals: Array<{ x: number; y: number; score: number; lair: boolean }> = [];
    const consider = (p: { x: number; y: number }, value: number, lair = false) => {
      const c = costs.get(key(p));
      if (c == null || skip.has(key(p)) || !allowed(p) || (lord?.alive && lord.x === p.x && lord.y === p.y)) return;
      goals.push({ x: p.x, y: p.y, score: value / (c + 3), lair });
    };
    for (const m of g.mines) if (m.owner !== 0 || m.lordHold) consider(m, m.resource === "gold" ? 40 : m.resource === "wood" ? 34 : m.resource === "ore" ? 30 : 20);
    for (const c of g.chests) consider(c, 16);
    for (const s of g.sites) if (!s.used) consider(s, 12);
    for (const e of g.eventSites ?? []) if (!e.visited) consider(e, 12);
    for (const m of g.monsters) consider(m, 14, true);
    goals.sort((a, b) => b.score - a.score || a.y - b.y || a.x - b.x);
    let moved: Game | null = null;
    for (const goal of goals) {
      if (goal.lair) {
        // Kampfprobe auf einer Kopie mit genug Marschpunkten.
        const n = tryMove({ ...g, players: [{ ...me(g), hero: { ...h, mp: 400 } }, g.players[1]] }, goal.x, goal.y);
        const sim = n.mode === "combat" ? fight(n) : null;
        if (!sim || sim.victor !== "player" || sim.loss > MAX_LAIR_LOSS) {
          skip.add(key(goal));
          continue;
        }
      }
      moved = marchTo(g, goal.x, goal.y);
      if (moved) break;
      skip.add(key(goal));
    }

    // 5. Sonst erkunden; in der Wachphase zurueck zur Festung.
    if (!moved && guard) {
      if (atHome) break;
      moved = marchTo(g, home.x, home.y);
    }
    if (!moved) {
      let best: { x: number; y: number; score: number } | null = null;
      for (const [k, c] of costs) {
        const [x, y] = k.split(",").map(Number);
        if (c < 2 || g.monsters.some((m) => m.x === x && m.y === y) || g.towns.some((t) => t.x === x && t.y === y)) continue;
        if (lord?.alive && lord.x === x && lord.y === y) continue;
        if (manhattan(g.players[1].hero, { x, y }) === 0) continue;
        let dark = 0;
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (g.seen[0][(y + dy) * g.w + x + dx] === false) dark++;
        if (!dark) continue;
        const score = c + 0.5 * manhattan({ x, y }, home);
        if (!best || score < best.score || (score === best.score && (y < best.y || (y === best.y && x < best.x)))) best = { x, y, score };
      }
      if (best) moved = marchTo(g, best.x, best.y);
    }
    if (!moved) break;
    g = settle(moved, run, "Bot");
    if (g.mode === "town") g = closeTown(g);
    if (g.activeMerchantId) g = { ...g, activeMerchantId: null };
  }
  return g;
}

/** Probekampf gegen den Verteidiger von Nebelwehr auf einer Kopie (Held wird danebengestellt). */
function probeNebelwehr(g: Game): { victor: string; rounds: number; loss: number; mine: number; foe: number } {
  const copy = structuredClone(g);
  const foe = copy.players[1].hero;
  const h = me(copy).hero;
  const spot = [[1, 0], [-1, 0], [0, 1], [0, -1]]
    .map(([dx, dy]) => ({ x: foe.x + dx, y: foe.y + dy }))
    .find((p) => !["water", "mountain"].includes(copy.terrain[p.y * copy.w + p.x]))!;
  copy.monsters = copy.monsters.filter((m) => m.x !== spot.x || m.y !== spot.y);
  h.x = spot.x;
  h.y = spot.y;
  h.mp = 40;
  copy.seen[0].fill(true);
  const n = tryMove(copy, foe.x, foe.y);
  if (n.mode !== "combat") return { victor: "kein Kampf", rounds: 0, loss: 0, mine: 0, foe: 0 };
  const r = fight(n);
  return { victor: r.victor, rounds: r.rounds, loss: r.loss, mine: r.mine, foe: r.foe };
}

function play(seed: number, strat: Strategy): Run {
  const run: Run = {
    seed, strat, res: new Map(), army: new Map(), income: null, goldMines: 0, woodDays: [], woodOnlyDays: [], built: new Map(),
    lairs: [], calder: [], sighted: null, townFalls: [], probes: new Map(), endDay: 0, winner: null, notes: [], trace: [],
  };
  let g = startGame(newGame(seed, "foe", SIZE, DIFF, { gameMode: "solo", oaths: OATHS }));
  let held = false;
  const watch = () => {
    const now = !!g.towns[0].lordHold;
    if (now && !held) run.townFalls.push(g.day);
    held = now;
    if (run.sighted == null && g.lord?.alive && inSight(g, g.lord.x, g.lord.y)) run.sighted = g.day;
  };
  for (;;) {
    if (g.mode === "combat" || g.activeCrisisEvent || g.activeMapEvent || g.event || g.offer != null) g = settle(g, run, "Calder");
    watch();
    run.endDay = g.day;
    // Messpunkt: Tagesbeginn nach Einkommen, vor Ausgaben.
    if (RES_DAYS.includes(g.day)) run.res.set(g.day, { ...me(g).resources });
    if (ARMY_DAYS.includes(g.day)) run.army.set(g.day, { me: power(me(g).hero.army), lord: g.lord?.alive ? power(g.lord.army) : null });
    if (g.day === LAST_DAY) {
      run.income = incomeOf(g, 0);
      run.goldMines = g.mines.filter((m) => m.owner === 0 && !m.lordHold && m.resource === "gold").length;
    }
    if (TRACE && PROBE_DAYS.includes(g.day)) {
      const own = g.mines.filter((m) => m.owner === 0 && !m.lordHold);
      run.trace.push(`Gold Seed ${seed} ${strat.id} T${g.day}: Kasse ${me(g).resources.gold}, Tagesgold ${incomeOf(g, 0).gold}, Goldminen ${own.filter((m) => m.resource === "gold").length}, Staedte ${g.towns.filter((t) => t.owner === 0).length}, Heer ${power(me(g).hero.army)} (${me(g).hero.army.map((x) => `${x.count} ${x.unitId}`).join(", ")}), Bauten ${g.towns[0].buildings.length}`);
    }
    if (PROBE_DAYS.includes(g.day) && g.winner == null) run.probes.set(g.day, probeNebelwehr(g));
    if (g.winner != null || g.day >= LAST_DAY) break;
    const purse = [me(g).resources.gold];
    g = settle(g, run, "Bot");
    purse.push(me(g).resources.gold);
    g = townPhase(g, run);
    purse.push(me(g).resources.gold);
    g = heroPhase(g, run);
    purse.push(me(g).resources.gold);
    watch();
    if (g.winner != null) break;
    if (g.mode === "town") g = closeTown(g);
    const day = g.day;
    // Tageswechsel: Calder kann den Zustand direkt in einen Kampf oder eine Besetzung ueberfuehren.
    g = endTurn(g);
    if (TRACE) run.trace.push(`Kasse Seed ${seed} ${strat.id} T${day}: Ereignisse ${purse[1] - purse[0]}, Stadt ${purse[2] - purse[1]}, Marsch ${purse[3] - purse[2]}, Tageswechsel ${me(g).resources.gold - purse[3]}, Kasse ${me(g).resources.gold}, Minen ${g.mines.filter((m) => m.owner === 0 && !m.lordHold && m.resource === "gold").length}`);
    if (g.day === day) throw new Error(`Zugende blockiert: Seed ${seed}, Tag ${day}, ${g.note}`);
  }
  run.winner = g.winner;
  return run;
}

// ── Auswertung ──

const pct = (v: number) => `${Math.round(v * 100)} %`;
const median = (xs: number[]) => {
  if (!xs.length) return NaN;
  const s = [...xs].sort((a, b) => a - b);
  const m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};
const streak = (days: number[]) => days.reduce((acc, d, i) => {
  const cur = i > 0 && days[i - 1] === d - 1 ? acc.cur + 1 : 1;
  return { cur, max: Math.max(acc.max, cur) };
}, { cur: 0, max: 0 }).max;
const row = (cells: Array<string | number>) => console.log(`| ${cells.join(" | ")} |`);
const head = (cells: string[]) => {
  row(cells);
  row(cells.map(() => "---"));
};
const fightText = (f: Fight | undefined) =>
  f ? `T${f.day} (${f.by}) ${f.mine}:${f.foe} ${f.victor === "player" ? "Sieg" : "Niederlage"} ${f.rounds} Rd., Verlust ${pct(f.loss)}` : "kein Kampf";
/** Erster Kontakt = erster Kampf gegen Calder oder Fall der eigenen Festung. */
const contactDay = (r: Run) => {
  const days = [r.calder[0]?.day, r.townFalls[0]].filter((d): d is number => d != null);
  return days.length ? Math.min(...days) : null;
};

console.log(`# C0 Balance-Messung: Solo, Schwierigkeit ${DIFF}, Karte ${SIZE}x${SIZE}, Tag 1-${LAST_DAY}, Seeds ${SEEDS.join("/")}`);

const runs = STRATEGIES.flatMap((s) => SEEDS.map((seed) => play(seed, s)));

for (const s of STRATEGIES) {
  const mineRuns = runs.filter((r) => r.strat === s);
  console.log(`\n## ${s.id}: ${s.name}`);
  console.log("\nGold/Holz/Erz am Tagesbeginn (nach Einkommen, vor Ausgaben):");
  head(["Seed", ...RES_DAYS.map((d) => `T${d}`), "Tagesgold T40", "Goldminen T40"]);
  for (const r of mineRuns) row([r.seed, ...RES_DAYS.map((d) => { const x = r.res.get(d); return x ? `${x.gold}/${x.wood}/${x.ore}` : "Spiel vorbei"; }), r.income?.gold ?? "-", r.goldMines]);
  console.log("\nHolz (Mangel = Holz reicht am Morgen nicht fuer den naechsten Bau der Liste; allein = Gold und Erz reichen):");
  head(["Seed", "erster Mangel", "laengste Serie", "Tage gesamt", "davon Holz allein", "Holzhof", "Wachturm", "Kaserne", "Schiessstand", "Bauten bis T7"]);
  for (const r of mineRuns) {
    const b = (id: BuildingId) => (r.built.has(id) ? `T${r.built.get(id)}` : "nie");
    row([r.seed, r.woodDays.length ? `T${r.woodDays[0]}` : "keiner", streak(r.woodDays), r.woodDays.length, r.woodOnlyDays.length ? `${r.woodOnlyDays.length} (ab T${r.woodOnlyDays[0]})` : 0, b("sawmill"), b("watch"), b("barracks"), b("range"), [...r.built.values()].filter((d) => d <= 7).length]);
  }
  console.log("\nHeeresstaerke power() Spieler:Calder am Tagesbeginn (tot = Calder besiegt, noch nicht zurueck):");
  head(["Seed", ...ARMY_DAYS.map((d) => `T${d}`)]);
  for (const r of mineRuns) row([r.seed, ...ARMY_DAYS.map((d) => { const a = r.army.get(d); return a ? `${a.me}:${a.lord ?? "tot"}` : "Spiel vorbei"; })]);
  console.log("\nCalder:");
  head(["Seed", "gesichtet", "erster Kontakt", "erste Schlacht", "groesste Schlacht", "alle Schlachten S/N", "Festung gefallen", "Ende"]);
  for (const r of mineRuns) {
    const c = contactDay(r);
    const big = [...r.calder].sort((a, b) => b.mine + b.foe - (a.mine + a.foe) || a.day - b.day)[0];
    const wins = r.calder.filter((f) => f.victor === "player").length;
    row([r.seed, r.sighted ? `T${r.sighted}` : "nie", c ? `T${c}` : "nie", fightText(r.calder[0]), fightText(big), `${wins}/${r.calder.length - wins}`, r.townFalls.length ? r.townFalls.map((d) => `T${d}`).join(" ") : "nie", r.winner == null ? `offen T${r.endDay}` : `${r.winner === 0 ? "Sieg" : "Niederlage"} T${r.endDay}`]);
  }
  console.log("\nProbekampf gegen Nebelwehr (Kopie, Held danebengestellt):");
  head(["Seed", ...PROBE_DAYS.map((d) => `T${d}`)]);
  for (const r of mineRuns) row([r.seed, ...PROBE_DAYS.map((d) => { const p = r.probes.get(d); return p ? `${p.victor === "player" ? "Sieg" : p.victor === "enemy" ? "Niederlage" : p.victor} ${p.rounds} Rd., ${pct(p.loss)} (${p.mine}:${p.foe})` : "Spiel vorbei"; })]);
  row(["Siege, Median Verlust", ...PROBE_DAYS.map((d) => { const ps = mineRuns.flatMap((r) => (r.probes.has(d) ? [r.probes.get(d)!] : [])); return `${ps.filter((p) => p.victor === "player").length}/${ps.length}, ${pct(median(ps.map((p) => p.loss)))}`; })]);
  if (LOG) for (const r of mineRuns) {
    console.log(`\nTagebuch Seed ${r.seed}: ${r.notes.join(", ")}`);
    for (const f of [...r.lairs, ...r.calder].sort((a, b) => a.day - b.day)) console.log(`  ${f.kind} ${fightText(f)}`);
  }
}

if (TRACE) {
  console.log("\n## Ablaufprotokoll");
  for (const r of runs) for (const line of r.trace) console.log(line);
}

// ── Leerlauf: Calders Eintreffen ohne Zutun des Bots ──

console.log("\n## Leerlauf (Held bleibt in Dornwacht, kein Bau, keine Rekruten; nur Zugende, Ereignisse wie oben)");
head(["Seed", "Calder am Tor (Abstand <= 1)", "erster Kampf / Fall der Festung"]);
for (const seed of SEEDS) {
  let g = startGame(newGame(seed, "foe", SIZE, DIFF, { gameMode: "solo", oaths: OATHS }));
  const dummy: Run = {
    seed, strat: STRATEGIES[0], res: new Map(), army: new Map(), income: null, goldMines: 0, woodDays: [], woodOnlyDays: [], built: new Map(),
    lairs: [], calder: [], sighted: null, townFalls: [], probes: new Map(), endDay: 0, winner: null, notes: [], trace: [],
  };
  let gate: number | null = null;
  while (g.day < LAST_DAY && !dummy.calder.length && !g.towns[0].lordHold && g.winner == null) {
    g = endTurn(g);
    if (gate == null && g.lord?.alive && manhattan(g.lord, g.towns[0]) <= 1) gate = g.day;
    g = settle(g, dummy, "Calder");
  }
  row([seed, gate ? `T${gate}` : "nie", dummy.calder.length ? fightText(dummy.calder[0]) : g.towns[0].lordHold ? `Festung faellt T${g.day}` : "nie"]);
}

// ── Startkaempfe: fester Aufbau, unabhaengig von den Strategien ──

console.log("\n## Startkaempfe an Tag 1 (frische Partie, Held neben das Lager gestellt, 20 Mana)");
console.log("Je Seed die 5 naechsten Lager an Dornwacht. Heere: 14 Piken (Start); +8 Langbogen (eine Wochenrate, 880 Gold); +14 Piken (840 Gold) als Preisvergleich.");
const ARMIES: Array<[string, Stack[]]> = [
  ["14 Piken", [{ unitId: "pike", count: 14 }]],
  ["14 Piken + 8 Bogen", [{ unitId: "pike", count: 14 }, { unitId: "bow", count: 8 }]],
  ["28 Piken", [{ unitId: "pike", count: 28 }]],
];
const boltKills: number[] = [];
const startStats = ARMIES.map(() => [[], []] as [BattleResult[], BattleResult[]]);
head(["Seed", "Lager", ...ARMIES.flatMap(([n]) => [`${n}, ohne Blitz`, "mit Blitz"])]);
for (const seed of SEEDS) {
  const base = startGame(newGame(seed, "foe", SIZE, DIFF, { gameMode: "solo", oaths: OATHS }));
  const home = base.towns[0];
  const camps = base.monsters.map((m, i) => ({ m, i })).sort((a, b) => manhattan(a.m, home) - manhattan(b.m, home) || a.i - b.i).slice(0, 5);
  for (const { m, i } of camps) {
    const cells: string[] = [];
    ARMIES.forEach(([, army], ai) => {
      for (const bolt of [false, true]) {
        const g = structuredClone(base);
        const h = me(g).hero;
        const spot = [[1, 0], [-1, 0], [0, 1], [0, -1]]
          .map(([dx, dy]) => ({ x: m.x + dx, y: m.y + dy }))
          .find((p) => !["water", "mountain"].includes(g.terrain[p.y * g.w + p.x]) && !g.monsters.some((o) => o.x === p.x && o.y === p.y) && manhattan(p, home) > 0);
        if (!spot) {
          cells.push("kein Platz");
          continue;
        }
        h.army = army.map((s) => ({ ...s }));
        h.x = spot.x;
        h.y = spot.y;
        g.seen[0].fill(true);
        const n = tryMove(g, g.monsters[i].x, g.monsters[i].y);
        if (n.mode !== "combat") {
          cells.push("kein Kampf");
          continue;
        }
        if (bolt && ai === 0 && m.army.length === 1 && m.army[0].unitId === "wolf" && m.army[0].count === 5) {
          let c = n;
          for (let k = 0; k < 10 && c.combat && activeUnit(c.combat)?.side === 1; k++) c = aiStrike(c);
          const foeIdx = c.combat?.units.findIndex((u) => u.side === 1 && u.count === 5) ?? -1;
          if (foeIdx >= 0) boltKills.push(castSpell(c, "bolt", foeIdx).combat?.lastAction?.killed ?? 5);
        }
        const r = fight(n, bolt);
        startStats[ai][bolt ? 1 : 0].push(r);
        cells.push(r.victor === "player" ? `-${r.lost}, ${r.rounds} Rd.` : `Niederlage, ${r.rounds} Rd.`);
      }
    });
    row([seed, m.army.map((s) => `${s.count} ${UNITS[s.unitId].name}`).join(" + "), ...cells]);
  }
}
console.log(`\nBlitz auf 5 Woelfe, einzelner Zauber: ${boltKills.length ? `${Math.min(...boltKills)}-${Math.max(...boltKills)} von 5 tot (n=${boltKills.length})` : "kein solches Lager"}.`);
console.log("\nZusammenfassung Startkaempfe:");
head(["Heer", "Blitz", "Siege", "Median Verlust (Koepfe)", "Median Staerkeverlust", "Siege ohne Verlust", "Median Runden"]);
ARMIES.forEach(([name], ai) => {
  [0, 1].forEach((b) => {
    const rs = startStats[ai][b];
    const won = rs.filter((r) => r.victor === "player");
    row([name, b ? "ja" : "nein", `${won.length}/${rs.length}`, median(rs.map((r) => r.lost)), pct(median(rs.map((r) => r.loss))), won.filter((r) => r.lost === 0).length, median(rs.map((r) => r.rounds))]);
  });
});

// ── Soll/Ist ──

console.log("\n## Soll/Ist je Strategie");
head(["Strategie", "Kontakt T12-18", "erste Schlacht 4-6 Rd.", "Runden Median (Spanne)", "erste Schlacht S/N", "Median-Gold T40 (Soll <= 25000)", "Spanne", "Median-Tagesgold T40", "Holzmangel spaetestens T2"]);
for (const s of STRATEGIES) {
  const rs = runs.filter((r) => r.strat === s);
  const contacts = rs.map(contactDay);
  const first = rs.flatMap((r) => r.calder.slice(0, 1));
  const gold = rs.flatMap((r) => (r.res.has(40) ? [r.res.get(40)!.gold] : []));
  const rounds = first.map((f) => f.rounds);
  row([
    s.id,
    `${contacts.filter((d) => d != null && d >= 12 && d <= 18).length}/${rs.length} (${contacts.map((d) => (d ? `T${d}` : "nie")).join(" ")})`,
    `${rounds.filter((r) => r >= 4 && r <= 6).length}/${rounds.length}`,
    rounds.length ? `${median(rounds)} (${Math.min(...rounds)}-${Math.max(...rounds)})` : "kein Kampf",
    `${first.filter((f) => f.victor === "player").length}/${first.filter((f) => f.victor !== "player").length}`,
    gold.length ? `${median(gold)} (n=${gold.length})` : "kein Lauf bis T40",
    gold.length ? `${Math.min(...gold)}-${Math.max(...gold)}` : "-",
    gold.length ? median(rs.flatMap((r) => (r.income ? [r.income.gold] : []))) : "-",
    `${rs.filter((r) => r.woodDays.length > 0 && r.woodDays[0] <= 2).length}/${rs.length}`,
  ]);
}
const allGold = runs.flatMap((r) => (r.res.has(40) ? [r.res.get(40)!.gold] : []));
const allFirst = runs.flatMap((r) => r.calder.slice(0, 1).map((f) => f.rounds));
const allCalder = runs.flatMap((r) => r.calder.map((f) => f.rounds));
console.log(`\nAlle Laeufe: Median-Gold T40 ${median(allGold)} (n=${allGold.length}/${runs.length}), erste Calder-Schlacht Median ${median(allFirst)} Rd. (n=${allFirst.length}), alle Calder-Schlachten Median ${median(allCalder)} Rd. (n=${allCalder.length}), Schlachten mit <= 2 Rd.: ${allCalder.filter((r) => r <= 2).length}.`);
