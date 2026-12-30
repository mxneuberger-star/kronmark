/**
 * Automatische Spieletester: 5 Spielertypen aus playtest-profiles-spec.md spielen echte Solo-Partien.
 *
 * Aufruf: npx tsx scripts/playtest-profiles.mts [--profile=beginner,random] [--seeds=3,11] [--size=84] [--days=40] [--write] [--json]
 *   --write  schreibt playtest-report.md neu (sonst nur Ausgabe)
 *
 * Nutzt nur exportierte Engine-Funktionen, ohne Math.random und ohne Uhr: gleiche Engine => gleicher Bericht.
 * Exit 1 bei harten Fehlern: Absturz, Sackgasse, Vorschau ungleich Ergebnis, Spielstand nicht verlustfrei, nicht deterministisch.
 * Auffaelligkeiten beim Spielgefuehl (zu leicht, zu lang, ungenutzt) sind Hinweise und machen den Lauf nicht rot.
 * Die Bots ersetzen keine Menschen: Sie messen Regeln und Tempo, nicht Spass oder Verstaendlichkeit.
 */
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import {
  MAP_W, abilityPreview, activeUnit, aiStrike, attackTarget, autoChoosePlayerAction, brace, build, castSpell, chooseCampaignBranch,
  chooseGrowth, closeTown, deserializeSave, dismissCombatSummary, effectiveBuildingCost, endTurn, explorationStats, findPath,
  getAvailableTechs, getTownRecruitableUnits, maxAffordableRecruitCount, newGame, openTown, power, preview, reachable, recruit,
  resolveCrisisEvent, resolveEvent, resolveMapEvent, serializeSave, setCrownDecree, setHeroStance, spellPreview, spendAttributePoint,
  startGame, startResearch, takeSeat, trade, tryMove, useUnitAbility, waitTurn, type Game,
} from "../src/game/engine.ts";
import type { BuildingId, ExpeditionOathId, SkillId, SpellId } from "../src/game/content.ts";

type ProfileId = "random" | "defensive" | "aggressive" | "economy" | "beginner";
type Difficulty = "relaxed" | "kronmark" | "iron";

interface Profile {
  id: ProfileId;
  name: string;
  difficulty: Difficulty;
  /** Angriff auf Lager erst ab diesem Kraeftevorteil. */
  edge: number;
  /** Angriff auf Calder und Nebelwehr erst ab diesem Vorteil und Tag. */
  bossEdge: number;
  bossDay: number;
  order: BuildingId[];
  skills: SkillId[];
  /** Zielwerte je Marschpunkt: Mine, Truhe, Ort, Lager. */
  worth: [number, number, number, number];
}

const PROFILES: Profile[] = [
  { id: "random", name: "Zufall", difficulty: "kronmark", edge: 0, bossEdge: 0, bossDay: 1, order: [], skills: [], worth: [1, 1, 1, 1] },
  { id: "defensive", name: "Vorsichtig", difficulty: "kronmark", edge: 1.35, bossEdge: 1.4, bossDay: 12, order: ["watch", "sawmill", "citadel", "barracks", "range", "market", "foundry", "stable"], skills: ["armorer", "tactics", "estates"], worth: [36, 16, 14, 8] },
  { id: "aggressive", name: "Angreifer", difficulty: "kronmark", edge: 0.9, bossEdge: 1, bossDay: 1, order: ["watch", "barracks", "range", "stable", "spire", "sawmill", "market"], skills: ["offense", "archery", "logistics", "tactics"], worth: [20, 10, 6, 40] },
  { id: "economy", name: "Wirtschaft", difficulty: "kronmark", edge: 1.15, bossEdge: 1.5, bossDay: 15, order: ["sawmill", "market", "watch", "foundry", "citadel", "barracks", "range", "spire", "stable", "silo"], skills: ["estates", "logistics", "scouting"], worth: [44, 20, 10, 10] },
  { id: "beginner", name: "Anfaenger", difficulty: "relaxed", edge: 0.85, bossEdge: 0.85, bossDay: 1, order: ["watch", "barracks", "range"], skills: [], worth: [1, 1, 1, 1] },
];

const arg = (name: string) => process.argv.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3);
const SEEDS = (arg("seeds") ?? "3,11,27,42,77").split(",").map(Number);
const SIZE = Number(arg("size") ?? MAP_W);
/** Schwüre: --oaths=burning_march,iron_tithe,archon_silence */
const OATHS = (arg("oaths")?.split(",") ?? []) as ExpeditionOathId[];
const DAYS = Number(arg("days") ?? 40);
const wantedProfiles = arg("profile")?.split(",");
const unknown = wantedProfiles?.filter((id) => !PROFILES.some((p) => p.id === id)) ?? [];
if (unknown.length || SEEDS.some((s) => !Number.isInteger(s)) || !(SIZE > 0) || !(DAYS > 0)) {
  console.error(`Ungueltiger Aufruf: ${unknown.length ? `Profil ${unknown.join(",")}` : "Zahl erwartet"}`);
  process.exit(2);
}

const MAX_STEPS_PER_DAY = 80;
const MAX_COMBAT_STEPS = 800;
const STALL_DAYS = 8;
const SPELLS: SpellId[] = ["bolt", "bless", "ward", "slow", "haste", "shatter"];

function prng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface Run {
  profile: ProfileId;
  seed: number;
  end: "Sieg" | "Niederlage" | "Tageslimit";
  day: number;
  firstActionDay: number | null;
  rounds: number[];
  fights: number;
  lost: number;
  flawless: number;
  used: Record<string, number>;
  idleDays: number;
  stall: number | null;
  gold: number;
  errors: string[];
  hash: string;
}

const me = (g: Game) => g.players[0];
const dist = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
const xy = (p: { x: number; y: number }) => `${p.x},${p.y}`;

/** Felder, die nach dem Laden fehlen oder anders sind. Ergaenzte Standardwerte sind erlaubt (Migration alter Staende). */
function lostFields(before: unknown, after: unknown, path: string, out: string[]): string[] {
  if (before === null || typeof before !== "object") {
    if (!Object.is(before, after)) out.push(path);
  } else if (after === null || typeof after !== "object" || (Array.isArray(before) && (!Array.isArray(after) || after.length !== before.length))) out.push(path);
  else for (const [k, v] of Object.entries(before)) lostFields(v, (after as Record<string, unknown>)[k], `${path}.${k}`, out);
  return out;
}

/** Befund P-01: Ein Konvoi ohne gefundenen Weg wird bei jedem Abgleich neu angelegt. Nur diese vier Felder solcher Konvois. */
function saveIssue(field: string, g: Game): string {
  const m = field.match(/^g\.supplyRoutes\.(\d+)\.(?:unbrokenDays|status|blockaded|path)$/);
  return m && g.supplyRoutes?.[Number(m[1])].path.length === 0 ? "Konvoi ohne Weg" : field.replace(/\.\d+/g, ".*");
}

function play(p: Profile, seed: number): Run {
  const rnd = prng(seed ^ (PROFILES.indexOf(p) + 1) * 7919);
  const pick = <T,>(xs: readonly T[]): T => xs[Math.floor(rnd() * xs.length)];
  const run: Run = { profile: p.id, seed, end: "Tageslimit", day: 1, firstActionDay: null, rounds: [], fights: 0, lost: 0, flawless: 0, used: {}, idleDays: 0, stall: null, gold: 0, errors: [], hash: "" };
  let g = startGame(newGame(seed, "foe", SIZE, p.difficulty, { gameMode: "solo", oaths: OATHS }));
  const use = (what: string) => { run.used[what] = (run.used[what] ?? 0) + 1; };
  const meaningful = () => { run.firstActionDay ??= g.day; };
  /** Vergleicht eine Vorschau mit der letzten Aktion im Kampf. */
  const compare = (what: string, n: Game, target: number, expected: number | null | undefined) => {
    const a = n.combat?.lastAction ?? n.lastCombatSummary?.finalAction;
    if (expected == null || !a || a.targetIdx !== target || a.dmg === expected) return;
    const code = `VORSCHAU_FALSCH (${what}: Vorschau ${expected}, Ergebnis ${a.dmg})`;
    if (!run.errors.some((e) => e.startsWith(`VORSCHAU_FALSCH (${what}`))) fail(code);
  };
  const fail = (code: string) => { run.errors.push(`${code}: ${p.id}, Seed ${seed}, Tag ${g.day}, Modus ${g.mode}`); };

  /** Eine Aktion des Spielers im Kampf. Gleiches Objekt zurueck = keine Aktion moeglich. */
  const combatAction = (): Game => {
    const c = g.combat!;
    const foes = c.units.flatMap((u, i) => (u.side === 1 && u.count > 0 ? [i] : []));
    const hits = foes.flatMap((i) => { const v = preview(g, i); return v ? [{ i, v }] : []; });
    const roll = rnd();
    const spellChance = p.id === "beginner" ? 0.15 : p.id === "random" ? 0.2 : 1;
    if (!c.spellUsed && roll < spellChance) {
      const options = SPELLS.flatMap((id) => c.units.flatMap((u, i) => {
        const v = u.count > 0 ? spellPreview(g, id, i) : null;
        return v ? [{ id, i, dmg: u.side === 1 ? (v.dmg ?? 0) : 0 }] : [];
      }));
      const spell = p.id === "random" && options.length ? pick(options) : options.sort((a, b) => b.dmg - a.dmg)[0];
      if (spell && (spell.dmg > 0 || p.id === "random")) {
        const n = castSpell(g, spell.id, spell.i);
        if (n.combat?.spellUsed || n.mode !== "combat") { use(`Zauber ${spell.id}`); if (spell.dmg > 0) compare(`Zauber ${spell.id}`, n, spell.i, spell.dmg); return n; }
      }
    }
    if (rnd() < (p.id === "random" ? 0.3 : p.id === "beginner" ? 0.25 : 0.8)) {
      const targets = c.units.flatMap((u, i) => { const v = u.count > 0 ? abilityPreview(g, i) : null; return v ? [{ i, hit: v.hit ?? 0 }] : []; });
      const t = p.id === "random" && targets.length ? pick(targets) : targets.sort((a, b) => b.hit - a.hit)[0];
      const best = Math.max(0, ...hits.map((h) => h.v.hit));
      if (t && (t.hit > best || p.id === "random" || p.id === "beginner")) {
        const n = useUnitAbility(g, t.i);
        if (n !== g && n.combat !== c) { use("Einheiten-Faehigkeit"); if (t.hit > 0) compare("Faehigkeit", n, t.i, t.hit); return n; }
      }
    }
    if (p.id === "random" && rnd() < 0.15) {
      const n = rnd() < 0.5 ? brace(g) : waitTurn(g);
      if (n.combat !== c) { use("Verteidigen oder Warten"); return n; }
    }
    if (hits.length) {
      const target = p.id === "beginner" ? hits[0] : p.id === "random" ? pick(hits)
        : p.id === "aggressive" ? [...hits].sort((a, b) => b.v.hit - a.v.hit)[0]
        : [...hits].sort((a, b) => b.v.hit - (b.v.back ?? 0) - (a.v.hit - (a.v.back ?? 0)))[0];
      const n = attackTarget(g, target.i);
      if (n !== g) compare("Angriff", n, target.i, target.v.hit);
      if (n.combat !== c) return n;
    }
    const auto = autoChoosePlayerAction(g);
    if (auto) {
      const n = auto.kind === "ability" ? useUnitAbility(g, auto.targetIdx) : attackTarget(g, auto.targetIdx);
      if (n.combat !== c) return n;
    }
    const n = brace(g);
    return n.combat !== c ? n : waitTurn(g);
  };

  /** Raeumt Kaempfe und Pflichtfenster ab, bis die Karte frei ist. */
  const settle = (): boolean => {
    for (let guard = 0; guard < 80 && g.winner == null; guard++) {
      const before = g;
      if (g.mode === "handoff") g = takeSeat(g);
      else if (g.mode === "combat" && g.combat) {
        const old = g.lastCombatSummary?.battleId;
        let steps = 0;
        while (g.mode === "combat" && g.combat && steps++ < MAX_COMBAT_STEPS) {
          const n = activeUnit(g.combat)?.side === 1 ? aiStrike(g) : combatAction();
          if (n.combat === g.combat && n.mode === g.mode) break;
          g = n;
        }
        if (g.mode === "combat") { fail(steps >= MAX_COMBAT_STEPS ? "KAMPF_ENDLOS" : "KAMPF_HAENGT"); return false; }
        const sum = g.lastCombatSummary;
        if (sum && sum.battleId !== old) {
          run.fights++;
          run.rounds.push(sum.turnCount);
          if (sum.victor === "player") {
            meaningful();
            if (sum.playerLosses.every((l) => l.lost === 0)) run.flawless++;
          } else run.lost++;
        }
        g = dismissCombatSummary(g);
      } else if (g.offer != null) {
        g = chooseGrowth(g, p.id === "random" ? pick(g.deals) : (p.skills.find((s) => g.deals.includes(s)) ?? g.deals[0]));
      } else if (g.event) {
        const n = resolveEvent(g, p.id === "random" ? pick(["a", "b"] as const) : "a");
        g = n.event ? resolveEvent(n, "leave") : n;
      } else if (g.activeMapEvent) {
        const id = g.activeMapEvent;
        const first = p.id === "random" ? Math.floor(rnd() * 2) : 0;
        for (const c of [first, 0, 1, 2]) if (g.activeMapEvent === id) g = resolveMapEvent(g, c);
      } else if (g.activeCrisisEvent) {
        const id = g.activeCrisisEvent;
        const first = p.id === "random" ? Math.floor(rnd() * 3) : 0;
        for (const c of [first, 0, 1, 2]) if (g.activeCrisisEvent === id) g = resolveCrisisEvent(g, c);
      } else if (p.id !== "beginner" && (me(g).hero.unspentAttrPoints ?? 0) > 0) {
        const left = me(g).hero.unspentAttrPoints;
        for (const a of ["might", "fortitude"] as const) if (me(g).hero.unspentAttrPoints === left) g = spendAttributePoint(g, a);
        if (me(g).hero.unspentAttrPoints === left) return true;
      } else return true;
      if (g === before) { fail("FENSTER_HAENGT"); return false; }
    }
    if (g.winner == null) fail("FENSTER_ENDLOS");
    return g.winner == null ? false : true;
  };

  const town = () => {
    if (g.towns[0].owner !== 0 || g.towns[0].lordHold) return;
    if (p.id === "beginner" && g.day % 3 !== 1) return;
    g = openTown(g, 0);
    if (g.mode !== "town") return;
    const have = g.towns[0].buildings;
    const all: BuildingId[] = ["sawmill", "watch", "barracks", "market", "foundry", "range", "citadel", "stable", "silo", "spire"];
    const open = (p.order.length ? p.order : [pick(all), pick(all)]).filter((b) => !have.includes(b));
    for (const b of open) {
      if (p.id === "economy" && have.includes("market")) {
        const cost = effectiveBuildingCost(g, b);
        for (const k of ["wood", "ore"] as const) for (let i = 0; i < 10 && me(g).resources[k] < (cost[k] ?? 0); i++) {
          const n = trade(g, k, "buy");
          if (n.players[0].resources[k] === me(g).resources[k]) break;
          g = n;
          use("Markt");
        }
      }
      g = build(g, b);
      if (g.towns[0].buildings.includes(b)) { use(`Bau ${b}`); meaningful(); break; }
    }
    const reserve = p.id === "economy" && g.day < 10 ? 1500 : p.id === "beginner" ? 800 : 0;
    if (dist(me(g).hero, g.towns[0]) <= 1) {
      for (const u of getTownRecruitableUnits(g.towns[0]).reverse()) {
        if (me(g).resources.gold <= reserve) break;
        const max = maxAffordableRecruitCount(g, u);
        const n = p.id === "random" ? Math.floor(rnd() * (max + 1)) : max;
        if (n > 0) { g = recruit(g, u, n); use("Rekrutieren"); }
      }
    }
    if (p.id !== "beginner" || g.day > 7) {
      const tech = getAvailableTechs(g, 0)[0];
      if (tech && !me(g).research?.active) { g = startResearch(g, tech); if (me(g).research?.active) use("Forschung"); }
    }
    g = closeTown(g);
  };

  const hero = () => {
    const skip = new Set<string>();
    for (let step = 0; step < MAX_STEPS_PER_DAY && g.winner == null && g.mode === "map" && me(g).hero.mp > 0; step++) {
      const h = me(g).hero;
      const far: Game = { ...g, players: [{ ...me(g), hero: { ...h, mp: 90 } }, g.players[1]] };
      const costs = reachable(far);
      const mine = power(h.army);
      const seen = (q: { x: number; y: number }) => g.seen[0][q.y * g.w + q.x];
      const goals: Array<{ x: number; y: number; score: number }> = [];
      const add = (q: { x: number; y: number }, worth: number) => {
        const c = costs.get(xy(q));
        if (c != null && seen(q) && !skip.has(xy(q)) && xy(q) !== xy(h)) goals.push({ x: q.x, y: q.y, score: p.id === "random" ? rnd() : worth / (c + 3) });
      };
      for (const m of g.mines) if (m.owner !== 0 || m.lordHold) add(m, p.worth[0]);
      for (const c of g.chests) add(c, p.worth[1]);
      for (const s of g.sites) if (!s.used) add(s, p.worth[2]);
      for (const s of g.eventSites ?? []) if (!s.visited) add(s, p.worth[2]);
      for (const m of g.monsters) if (mine >= power(m.army) * p.edge) add(m, p.worth[3]);
      const home = g.towns[0];
      const canRecruit = home.owner === 0 && Object.values(home.pool).some((n) => (n ?? 0) > 0) && me(g).resources.gold > 1500;
      if (home.lordHold || (canRecruit && dist(h, home) > 1 && p.id !== "random")) add(home, 30);
      if (g.day >= p.bossDay) {
        if (g.lord?.alive && mine >= power(g.lord.army) * p.bossEdge) add(g.lord, 40);
        const foe = g.players[1].hero;
        if (mine >= power(foe.army) * p.bossEdge) add(foe, p.id === "random" ? 1 : 60);
      }
      if (!goals.length || (p.id === "random" && rnd() < 0.3)) {
        for (const [k, c] of costs) {
          const [x, y] = k.split(",").map(Number);
          if (c < 2 || skip.has(k) || g.monsters.some((m) => m.x === x && m.y === y) || g.towns.some((t) => t.x === x && t.y === y)) continue;
          if ((g.lord?.alive && xy(g.lord) === k) || xy(g.players[1].hero) === k) continue;
          const dark = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => g.seen[0][(y + dy) * g.w + x + dx] === false);
          if (dark) goals.push({ x, y, score: 1 / (c + 1) });
        }
      }
      goals.sort((a, b) => b.score - a.score || a.y - b.y || a.x - b.x);
      let moved = false;
      for (const goal of goals.slice(0, 12)) {
        const path = findPath({ ...far, players: [{ ...me(g), hero: { ...h, mp: 400 } }, g.players[1]] }, goal.x, goal.y);
        for (let i = (path?.length ?? 0) - 1; i >= 0; i--) {
          if (path![i].cost > h.mp) continue;
          const mines = g.mines.filter((m) => m.owner === 0).length;
          const n = tryMove(g, path![i].x, path![i].y);
          if (n.mode === "map" && xy(me(n).hero) === xy(h)) continue;
          g = n;
          moved = true;
          if (g.mines.filter((m) => m.owner === 0).length > mines) { use("Mine"); meaningful(); }
          break;
        }
        if (moved) break;
        skip.add(xy(goal));
      }
      if (!moved) return;
      if (!settle()) return;
      if (g.mode === "town") { g = closeTown(g); if (dist(me(g).hero, home) <= 1) town(); }
      if (g.activeMerchantId) g = { ...g, activeMerchantId: null };
    }
  };

  try {
    let quiet = 0;
    while (g.winner == null && g.day <= DAYS && !run.errors.some((e) => !/^(?:VORSCHAU|SPIELSTAND)/.test(e))) {
      const pending = g.campaign?.pendingAct;
      if (pending) for (const c of ["a", "b"]) if (g.campaign?.pendingAct) g = chooseCampaignBranch(g, pending, c);
      const mark = () => `${run.fights}|${g.towns[0].buildings.length}|${g.mines.filter((m) => m.owner === 0).length}|${explorationStats(g, 0).pct}|${g.chests.length}`;
      const before = mark();
      if (!settle() || g.winner != null) break;
      if (p.id === "aggressive") { g = setHeroStance(g, "march"); g = setCrownDecree(g, "muster"); }
      if (p.id === "economy" && g.day > 7) g = setCrownDecree(g, "tax");
      town();
      hero();
      if (g.winner != null || run.errors.some((e) => !/^(?:VORSCHAU|SPIELSTAND)/.test(e))) break;
      if (g.mode === "town") g = closeTown(g);
      quiet = mark() === before ? quiet + 1 : 0;
      if (quiet > 0) run.idleDays++;
      if (quiet === STALL_DAYS) run.stall ??= g.day - STALL_DAYS + 1;
      const day = g.day;
      g = endTurn(g);
      if (g.mode === "handoff") g = takeSeat(g);
      if (g.day === day && g.winner == null && g.mode !== "combat") { fail(`ZUGENDE_BLOCKIERT (${g.note})`); break; }
      if (g.day % 10 === 0 && g.mode === "map") {
        const save = serializeSave(g);
        const loaded = deserializeSave(save);
        const fields = loaded ? lostFields(JSON.parse(JSON.stringify(g)), JSON.parse(JSON.stringify(loaded)), "g", []) : ["Laden fehlgeschlagen"];
        for (const issue of new Set(fields.map((f) => saveIssue(f, g)))) {
          if (!run.errors.some((e) => e.includes(`SPIELSTAND_WEICHT_AB (${issue})`))) fail(`SPIELSTAND_WEICHT_AB (${issue})`);
        }
      }
    }
  } catch (e) {
    fail(`ABSTURZ (${e instanceof Error ? e.message : String(e)})`);
  }
  run.day = Math.min(g.day, DAYS);
  run.gold = me(g).resources.gold;
  run.end = g.winner === 0 ? "Sieg" : g.winner === 1 ? "Niederlage" : "Tageslimit";
  run.hash = createHash("sha256").update(JSON.stringify([g.day, g.players, g.towns, g.monsters, g.lord, g.winner])).digest("hex").slice(0, 12);
  return run;
}

const median = (xs: number[]) => { const s = [...xs].sort((a, b) => a - b); return s.length ? (s[(s.length - 1) >> 1] + s[s.length >> 1]) / 2 : null; };
const pct = (a: number, b: number) => (b ? `${Math.round((100 * a) / b)} %` : "–");

const active = PROFILES.filter((p) => !wantedProfiles || wantedProfiles.includes(p.id));
const runs = active.flatMap((p) => SEEDS.map((s) => play(p, s)));
const errors = runs.flatMap((r) => r.errors);
// Determinismus: der erste Seed jedes Profils laeuft ein zweites Mal und muss denselben Endzustand liefern.
for (const p of active) {
  const first = runs.find((r) => r.profile === p.id)!;
  if (play(p, first.seed).hash !== first.hash) errors.push(`NICHT_DETERMINISTISCH: ${p.id}, Seed ${first.seed}`);
}

// Bekannte Befunde (team/bekannt.json) bleiben im Bericht sichtbar, machen den Lauf aber nicht rot.
const known = (JSON.parse(readFileSync(new URL("../team/bekannt.json", import.meta.url), "utf8")) as { playtest: Array<{ muster: string; befund: string }> }).playtest;
const befund = (e: string) => known.find((k) => e.includes(k.muster))?.befund;
const fresh = errors.filter((e) => !befund(e));
const old = [...new Set(errors.map(befund).filter((b) => b != null))].map((b) => `${b}: ${errors.filter((e) => befund(e) === b).length} Partien betroffen, siehe team/befunde.md`);

const out: string[] = [];
out.push("# Automatischer Playtest-Bericht — Projekt Kronmark", "");
out.push(`Erzeugt von \`npx tsx scripts/playtest-profiles.mts --write\` · Solo, ${SIZE}×${SIZE}, höchstens ${DAYS} Tage, Seeds ${SEEDS.join("/")}.`);
out.push("Die Zahlen gelten für diese Bots, nicht für Menschen. Spaß und Verständlichkeit misst nur der Browser-Playtest (Rolle playtester) oder ein echter Tester.", "");
out.push("## Harte Fehler", "");
out.push(...(fresh.length ? fresh.map((e) => `- ${e}`) : ["Keine neuen: kein Absturz, kein blockiertes Fenster, Schadensvorschau = Ergebnis bei Angriff, Zauber und Fähigkeit, gleicher Seed = gleiches Ergebnis."]), ...old.map((o) => `- Bekannt: ${o}`), "");
out.push("## Ergebnis je Spielertyp", "");
out.push("| Spielertyp | Stufe | Sieg / Niederlage / Tageslimit | Endtag (Median) | Erste sinnvolle Aktion | Kämpfe | davon verloren | Siege ohne Verlust | Runden je Kampf (Median, höchstens) | Tage ohne Fortschritt | Gold am Ende (Median) |");
out.push("|---|---|---|---|---|---|---|---|---|---|---|");
const hints: string[] = [];
for (const p of active) {
  const rs = runs.filter((r) => r.profile === p.id);
  const n = (e: Run["end"]) => rs.filter((r) => r.end === e).length;
  const rounds = rs.flatMap((r) => r.rounds);
  const fights = rs.reduce((s, r) => s + r.fights, 0);
  const lost = rs.reduce((s, r) => s + r.lost, 0);
  const flawless = rs.reduce((s, r) => s + r.flawless, 0);
  const days = rs.reduce((s, r) => s + r.day, 0);
  const idle = rs.reduce((s, r) => s + r.idleDays, 0);
  const firsts = rs.map((r) => r.firstActionDay);
  out.push(`| ${p.name} | ${p.difficulty} | ${n("Sieg")} / ${n("Niederlage")} / ${n("Tageslimit")} | ${median(rs.map((r) => r.day))} | Tag ${firsts.map((d) => d ?? "nie").join(", ")} | ${fights} | ${pct(lost, fights)} | ${pct(flawless, fights - lost)} | ${median(rounds) ?? "–"}, ${rounds.length ? Math.max(...rounds) : "–"} | ${pct(idle, days)} | ${median(rs.map((r) => r.gold))} |`);
  if (fights - lost >= 5 && flawless / (fights - lost) > 0.5) hints.push(`${p.name}: ${pct(flawless, fights - lost)} der gewonnenen Kämpfe kosten keine einzige Einheit. Kämpfe sind zu leicht.`);
  if (rounds.length && (median(rounds)! < 2 || median(rounds)! > 6)) hints.push(`${p.name}: Median ${median(rounds)} Runden je Kampf, Ziel sind 2 bis 6.`);
  if (days && idle / days > 0.25) hints.push(`${p.name}: ${pct(idle, days)} der Tage ohne Kampf, Bau, Mine oder neue Gegend. Zum Teil liegt das am Bot, bitte im Browser gegenprüfen.`);
  const stalls = rs.filter((r) => r.stall != null);
  if (stalls.length) hints.push(`${p.name}: ${stalls.length} von ${rs.length} Partien stehen mindestens ${STALL_DAYS} Tage still (${stalls.map((r) => `Seed ${r.seed} ab Tag ${r.stall}`).join(", ")}). Entweder fehlt dem Spieler ein Ziel oder dem Bot die Idee, im Browser prüfen.`);
  if (firsts.some((d) => d == null || d > 2)) hints.push(`${p.name}: erste sinnvolle Aktion nicht immer bis Tag 2.`);
  if (p.id === "beginner" && n("Sieg") / rs.length < 0.5) hints.push(`Anfaenger gewinnt auf „relaxed“ ${n("Sieg")} von ${rs.length} Partien, Ziel ist mindestens die Hälfte.`);
}
const rates = active.map((p) => ({ p, r: runs.filter((x) => x.profile === p.id && x.end === "Sieg").length / SEEDS.length })).sort((a, b) => b.r - a.r);
if (rates.length > 1 && rates[0].r - rates[1].r > 0.35) hints.push(`${rates[0].p.name} gewinnt deutlich häufiger als alle anderen (${Math.round(rates[0].r * 100)} % gegen ${Math.round(rates[1].r * 100)} %). Verdacht auf eine dominante Spielweise.`);
out.push("", "## Auffälligkeiten", "", ...(hints.length ? hints.map((h) => `- ${h}`) : ["Keine Warnschwelle überschritten."]), "");
out.push("## Was die Bots benutzt haben", "", "| Spielertyp | Aktionen über alle Seeds |", "|---|---|");
for (const p of active) {
  const sum: Record<string, number> = {};
  for (const r of runs.filter((x) => x.profile === p.id)) for (const [k, v] of Object.entries(r.used)) sum[k] = (sum[k] ?? 0) + v;
  out.push(`| ${p.name} | ${Object.entries(sum).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([k, v]) => `${k} ${v}`).join(", ")} |`);
}
const text = out.join("\n") + "\n";
if (process.argv.includes("--json")) console.log(JSON.stringify({ errors, hints, runs }, null, 1));
else console.log(text);
if (process.argv.includes("--write")) writeFileSync("playtest-report.md", text);
console.log(`Playtest-Summary: ${runs.length} Partien, ${fresh.length} neue harte Fehler, ${old.length} bekannte, ${hints.length} Auffälligkeiten`);
process.exit(fresh.length ? 1 : 0);
