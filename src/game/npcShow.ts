/** Züge der Figuren nach "Zug beenden": spielt npcMovesFor über dem alten Spielstand ab. Nur Anzeige, keine Regeln. */
import type { Game, NpcMove } from "./engine";

const TILE_MS = 300;
const WALK_MIN_MS = 500;
const WALK_MAX_MS = 1600;
const GOOD = new Set(["trade", "grow", "flee"]);
/** Bedroht der Zug den Spieler? Nur dann fährt die Kamera hin und die Meldung hält das Zugende auf. */
export const npcThreat = (m: NpcMove) => !!m.effect && !GOOD.has(m.effect.type);
/** So lange bleibt die Meldung nach dem Lauf stehen: Bedrohungen lang genug zum Lesen, Harmloses kurz. */
const holdMs = (m: NpcMove) => (npcThreat(m) ? Math.max(1400, Math.min(3200, 900 + m.effect!.textDe.length * 24)) : m.effect ? 1100 : 0);
/** Harmlose Züge überlappen sich, damit viele Figuren nicht lange aufhalten. */
const OVERLAP_MS = 160;

export interface NpcStep { move: NpcMove; at: number; walk: number; end: number }
export interface NpcActor { key: string; move: NpcMove; x: number; y: number; dir: number; walking: boolean; from: { x: number; y: number }; done: number; army?: Game["monsters"][number]["army"] }
interface Show { old: Game; stage: Game; steps: NpcStep[]; start: number; total: number; startsHidden: Set<NpcMove>; endsHidden: Set<NpcMove>; armies: Map<NpcMove, Game["monsters"][number]["army"]> }

let show: Show | null = null;

const keyOf = (m: NpcMove) => `${m.kind}|${m.id ?? `${m.name}|${m.path[0].x},${m.path[0].y}`}`;
const same = (a: { x: number; y: number }, b: { x: number; y: number }) => a.x === b.x && a.y === b.y;

/** Zeitplan in Millisekunden: erst laufen, dann wirkt der Zug. Wagen fahren selbst und fehlen hier. */
export function planNpcSteps(moves: readonly NpcMove[], pace = 1): NpcStep[] {
  const steps: NpcStep[] = [];
  const busy = new Map<string, number>();
  let next = 0;
  for (const move of moves) {
    if (move.kind === "convoy" || move.path.length === 0) continue;
    const walk = (move.path.length < 2 ? 0 : Math.max(WALK_MIN_MS, Math.min(WALK_MAX_MS, (move.path.length - 1) * TILE_MS))) * pace;
    // Dieselbe Figur beginnt ihren zweiten Zug erst nach dem ersten.
    const at = Math.max(next, busy.get(keyOf(move)) ?? 0);
    const end = at + walk + holdMs(move) * pace;
    steps.push({ move, at, walk, end });
    busy.set(keyOf(move), end);
    next = npcThreat(move) ? end : at + OVERLAP_MS * pace;
  }
  return steps;
}

/** Bühne: der alte Spielstand ohne die Figuren, die gleich selbst laufen. `packs` sind die Rudel an ihrem wahren Startfeld. */
function npcStage(old: Game, moves: readonly NpcMove[], packs: ReadonlySet<Game["monsters"][number]>): Game {
  const merchants = new Set(moves.filter((m) => m.kind === "merchant").map((m) => m.id));
  return {
    ...old,
    monsters: old.monsters.filter((m) => !packs.has(m)),
    merchants: old.merchants?.filter((m) => !merchants.has(m.id)),
    ...(old.lord && moves.some((m) => m.kind === "lord") ? { lord: { ...old.lord, alive: false } } : {}),
    ...(old.worldBoss && moves.some((m) => m.kind === "worldBoss") ? { worldBoss: null } : {}),
  };
}

/** Beginnt die Vorführung; null, wenn es nichts zu sehen gibt. `full` sind alle Züge, `moves` die sichtbaren Teile. */
export function startNpcShow(old: Game, moves: readonly NpcMove[], full: readonly NpcMove[], now: number, pace = 1): { stage: Game; steps: NpcStep[]; total: number } | null {
  const steps = planNpcSteps(moves, pace);
  if (steps.length === 0) return null;
  const startsHidden = new Set<NpcMove>();
  const endsHidden = new Set<NpcMove>();
  const armies: Show["armies"] = new Map();
  const packs = new Set<Game["monsters"][number]>();
  for (const { move } of steps) {
    const raw = full.find((m) => m.kind === move.kind && m.id === move.id && m.name === move.name && move.path.every((p) => m.path.some((q) => same(p, q))));
    if (raw && !same(raw.path[0], move.path[0])) startsHidden.add(move);
    if (raw && !same(raw.path[raw.path.length - 1], move.path[move.path.length - 1])) endsHidden.add(move);
    if (move.kind !== "roamer") continue;
    const home = (raw ?? move).path[0];
    const pack = old.monsters.find((m) => m.name === move.name && same(m, home));
    if (!pack) continue;
    packs.add(pack);
    armies.set(move, pack.army);
  }
  const total = Math.max(...steps.map((s) => s.end)) + 200 * pace;
  show = { old, stage: npcStage(old, steps.map((s) => s.move), packs), steps, start: now, total, startsHidden, endsHidden, armies };
  return { stage: show.stage, steps, total };
}
export function endNpcShow(): void {
  show = null;
}
/** Boden und Bäume der Bühne sind die des alten Spielstands: Der fertige Kartengrund bleibt gültig. */
export function npcGroundOf(game: Game): Game {
  return show && game === show.stage ? show.old : game;
}
export function npcShowActive(): boolean {
  return show !== null;
}

/** Alle Figuren der Vorführung zu diesem Zeitpunkt, jede genau einmal. */
export function npcActorsAt(now: number): NpcActor[] {
  if (!show) return [];
  const t = now - show.start;
  const out = new Map<string, NpcActor>();
  const waiting = new Set<string>();
  for (const { move, at, walk, end } of show.steps) {
    const key = keyOf(move);
    const prev = out.get(key);
    if (t < at && (prev || waiting.has(key) || show.startsHidden.has(move))) {
      waiting.add(key);
      continue;
    }
    // Trupps gibt es nur unterwegs, vorher und nachher stehen sie nicht auf der Karte.
    if (t < at && move.kind === "outrider") continue;
    const u = walk > 0 ? Math.max(0, Math.min(1, (t - at) / walk)) : t >= at ? 1 : 0;
    const done = t - at - walk;
    if (done > 0 && (show.endsHidden.has(move) || (move.kind === "outrider" && t > end))) {
      out.delete(key);
      continue;
    }
    const f = u * (move.path.length - 1);
    const i = Math.min(Math.max(0, move.path.length - 2), Math.floor(f));
    const a = move.path[i];
    const b = move.path[i + 1] ?? a;
    const goal = move.effect && done > 0 ? move.effect : b;
    const dir = Math.sign(goal.x - goal.y - (a.x - a.y)) || prev?.dir || 1;
    out.set(key, { key, move, x: a.x + (b.x - a.x) * (f - i), y: a.y + (b.y - a.y) * (f - i), dir, walking: u > 0 && u < 1, from: move.path[0], done: Math.max(0, done), army: show.armies.get(move) });
  }
  return [...out.values()];
}

/** Die Figur, um die es gerade geht, danach der Ort ihrer Wirkung: Bäume und Burg vor ihr werden durchscheinend wie vor dem eigenen Helden. */
export function npcSpotlight(now: number): { x: number; y: number } | undefined {
  const t = now - (show?.start ?? 0);
  const step = show?.steps.find((s) => npcThreat(s.move) && t >= s.at && t < s.end);
  return step && (t > step.at + step.walk ? step.move.effect : npcActorsAt(now).find((a) => a.key === keyOf(step.move)));
}

/** Spur hinter der Figur (liegt am Boden) oder Ring am Ort der Wirkung (liegt über allem). */
export function drawNpcMarks(part: "trail" | "ring", ctx: CanvasRenderingContext2D, now: number, s: number, at: (x: number, y: number) => { x: number; y: number }) {
  if (!show) return;
  const t = now - show.start;
  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  for (const { move, at: t0, walk, end } of show.steps) {
    if (t < t0 || t > end + 500) continue;
    const rgb = move.kind === "merchant" ? "251, 204, 98" : "226, 74, 52";
    const fade = Math.max(0, Math.min(1, (end + 500 - t) / 500));
    const f = walk > 0 ? Math.min(1, (t - t0) / walk) * (move.path.length - 1) : 0;
    if (part === "trail" && f > 0) {
      ctx.beginPath();
      const p0 = at(move.path[0].x, move.path[0].y);
      ctx.moveTo(p0.x, p0.y);
      for (let i = 1; i <= Math.floor(f); i++) {
        const p = at(move.path[i].x, move.path[i].y);
        ctx.lineTo(p.x, p.y);
      }
      const i = Math.min(move.path.length - 2, Math.floor(f));
      const a = at(move.path[i].x, move.path[i].y);
      const b = at(move.path[i + 1].x, move.path[i + 1].y);
      ctx.lineTo(a.x + (b.x - a.x) * (f - i), a.y + (b.y - a.y) * (f - i));
      ctx.setLineDash([2 * s, 11 * s]);
      ctx.strokeStyle = `rgba(20, 10, 6, ${(0.6 * fade).toFixed(3)})`;
      ctx.lineWidth = 8 * s;
      ctx.stroke();
      ctx.strokeStyle = `rgba(${rgb}, ${(0.95 * fade).toFixed(3)})`;
      ctx.lineWidth = 4.5 * s;
      ctx.stroke();
      ctx.setLineDash([]);
    }
    const hit = t - t0 - walk;
    if (part === "trail" || !move.effect || hit < 0) continue;
    const p = at(move.effect.x, move.effect.y);
    // Rote Fahne über allem: Der Ort bleibt sichtbar, auch hinter der Burg oder auf leerem Feld.
    if (npcThreat(move)) {
      ctx.globalAlpha = Math.min(1, hit / 200) * fade;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x, p.y - 74 * s);
      ctx.strokeStyle = "#1b0f0a";
      ctx.lineWidth = 5 * s;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(p.x, p.y - 74 * s);
      ctx.lineTo(p.x + 38 * s, p.y - 62 * s);
      ctx.lineTo(p.x, p.y - 46 * s);
      ctx.closePath();
      ctx.fillStyle = "#c8321f";
      ctx.fill();
      ctx.lineWidth = 2.5 * s;
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
    const tone = GOOD.has(move.effect.type) ? "251, 212, 112" : "232, 66, 44";
    for (const lag of [0, 220, 440]) {
      const u = (hit - lag) / 900;
      if (u <= 0 || u >= 1) continue;
      const r = (14 + 62 * (1 - (1 - u) ** 3)) * s;
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, r, r / 2, 0, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(${tone}, ${(0.9 * (1 - u)).toFixed(3)})`;
      ctx.lineWidth = 3.4 * s;
      ctx.stroke();
    }
  }
  ctx.restore();
}
