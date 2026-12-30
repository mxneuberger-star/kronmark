/** Kurze Effekte auf der Weltkarte: Einsammeln, Erobern, Sieg, Tagesanbruch. Entstehen aus dem Vergleich zweier Spielstände. */
import { inSight, type Game } from "./engine";

type FxKind = "loot" | "claim" | "slain" | "dawn";
interface MapFx { kind: FxKind; x: number; y: number; rgb: string; at: number; big: boolean }
const LIFE: Record<FxKind, number> = { loot: 1100, claim: 1500, slain: 1300, dawn: 1700 };

let prev: Game | null = null;
let list: MapFx[] = [];
const SIDE_RGB = ["224, 84, 62", "86, 148, 226"];

export function mapFxActive(): boolean {
  return list.length > 0;
}

export function trackMapFx(game: Game, time: number, still: boolean) {
  if (game === prev) return;
  const old = prev;
  prev = game;
  if (still || !old || old.seed !== game.seed || old.w !== game.w || game.day < old.day || game.day > old.day + 1) {
    list = [];
    return;
  }
  const add = (kind: FxKind, x: number, y: number, rgb: string, big = false) => {
    if (list.length < 10 && (kind === "dawn" || inSight(game, x, y))) list.push({ kind, x, y, rgb, at: time, big });
  };
  const gone = <T extends { x: number; y: number }>(a: readonly T[] = [], b: readonly T[] = []) => {
    const keep = new Set(b.map((o) => o.y * game.w + o.x));
    return a.filter((o) => !keep.has(o.y * game.w + o.x));
  };
  for (const c of gone(old.chests, game.chests)) add("loot", c.x, c.y, "255, 212, 112");
  // Über Nacht ziehen Rudel weiter; ein leeres Feld ist dann kein Sieg.
  if (game.day === old.day) for (const m of gone(old.monsters, game.monsters)) add("slain", m.x, m.y, "196, 176, 150");
  for (const s of gone(old.sites?.filter((o) => !o.used), game.sites?.filter((o) => !o.used))) add("loot", s.x, s.y, "164, 224, 255");
  for (const e of gone(old.eventSites?.filter((o) => !o.visited), game.eventSites?.filter((o) => !o.visited))) add("loot", e.x, e.y, "212, 168, 255");
  const claims = <T extends { x: number; y: number; owner?: number | null }>(a: readonly T[], b: readonly T[], big: boolean) => {
    const was = new Map(a.map((o) => [o.y * game.w + o.x, o.owner]));
    for (const o of b) if (o.owner != null && was.has(o.y * game.w + o.x) && was.get(o.y * game.w + o.x) !== o.owner) add("claim", o.x, o.y, SIDE_RGB[o.owner] ?? SIDE_RGB[1], big);
  };
  claims(old.mines, game.mines, false);
  claims(old.towns, game.towns, true);
  if (game.day !== old.day) add("dawn", 0, 0, "255, 206, 132");
}

export function drawMapFx(
  ctx: CanvasRenderingContext2D,
  time: number,
  viewW: number,
  viewH: number,
  zoom: number,
  walking: boolean,
  at: (x: number, y: number) => { x: number; y: number },
) {
  if (list.length === 0) return;
  // Der Spielstand wechselt beim Klick; der Effekt wartet, bis der Held sichtbar angekommen ist.
  if (walking) for (const f of list) if (f.kind !== "dawn") f.at = time;
  list = list.filter((f) => time - f.at < LIFE[f.kind]);
  ctx.save();
  for (const f of list) {
    const u = Math.max(0, (time - f.at) / LIFE[f.kind]);
    const out = 1 - (1 - u) ** 3;
    if (f.kind === "dawn") {
      // Morgenlicht streicht von links über das Land.
      const x = -viewW * 0.6 + out * viewW * 1.9;
      const g = ctx.createLinearGradient(x - viewW * 0.5, 0, x + viewW * 0.3, viewH * 0.4);
      g.addColorStop(0, `rgba(${f.rgb}, 0)`);
      g.addColorStop(0.6, `rgba(${f.rgb}, ${(0.34 * (1 - u)).toFixed(3)})`);
      g.addColorStop(1, `rgba(${f.rgb}, 0)`);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, viewW, viewH);
      continue;
    }
    if (u === 0) continue;
    const p = at(f.x, f.y);
    const s = zoom * (f.big ? 2 : 1);
    if (f.kind !== "slain") {
      const beamH = (f.kind === "claim" ? 150 : 90) * s * Math.min(1, u * 5);
      const beam = ctx.createLinearGradient(0, p.y - beamH, 0, p.y);
      beam.addColorStop(0, `rgba(${f.rgb}, 0)`);
      beam.addColorStop(1, `rgba(${f.rgb}, ${(0.6 * (1 - u)).toFixed(3)})`);
      ctx.fillStyle = beam;
      const half = (18 - 11 * u) * s;
      ctx.fillRect(p.x - half, p.y - beamH, half * 2, beamH);
    }
    for (let r = 0; r < 2; r++) {
      const v = Math.max(0, Math.min(1, out * 1.25 - r * 0.25));
      ctx.strokeStyle = `rgba(${f.rgb}, ${(0.9 * (1 - v)).toFixed(3)})`;
      ctx.lineWidth = (4 - 3 * v) * s;
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, (8 + v * 54) * s, (4 + v * 27) * s, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    for (let i = 0; i < 18; i++) {
      const ang = i * 2.399;
      const speed = 22 + ((i * 37) % 23);
      const px = p.x + Math.cos(ang) * speed * out * 1.5 * s;
      const rise = f.kind === "slain" ? 16 : 58 + ((i * 53) % 34);
      const py = p.y + Math.sin(ang) * speed * out * 0.7 * s - rise * 4 * u * (1 - u) * s;
      const size = (f.kind === "slain" ? 5 + u * 13 : 2.6 * (1 - u) + 0.6) * s;
      ctx.fillStyle = `rgba(${f.rgb}, ${((f.kind === "slain" ? 0.34 : 0.95) * (1 - u)).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(px, py, size, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}
