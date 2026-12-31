import { hexCorners, hexStep } from "./hex";

type P = [number, number];
type Project = (u: number, v: number) => { x: number; y: number; scale: number };

/** Höhe einer Stufe als Anteil der Bildhöhe. */
export const HILL_STEP = 0.052;
/** Kante in Richtung d zwischen diesen beiden Ecken aus hexCorners. */
export const HEX_EDGE = [[1, 2], [2, 3], [3, 4], [4, 5], [5, 0], [0, 1]] as const;

const noise = (x: number, y: number) => { const v = Math.sin(x * 12.9 + y * 78.2) * 43758.5; return v - Math.floor(v); };

/** Umriss aller Felder ab Höhe level als geschlossene, abgerundete Linien in Feldkoordinaten. */
function outlines(heightAt: (x: number, y: number) => number, cols: number, rows: number, level: number): P[][] {
  const edges = new Map<string, [P, P]>();
  const id = (p: P) => `${p[0].toFixed(2)},${p[1].toFixed(2)}`;
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    if (heightAt(x, y) < level) continue;
    const c = hexCorners(x, y);
    HEX_EDGE.forEach(([i, j], d) => {
      const n = hexStep({ x, y }, d);
      if (heightAt(n.x, n.y) < level) edges.set(id(c[i]), [c[i], c[j]]);
    });
  }
  const out: P[][] = [];
  while (edges.size) {
    let key = edges.keys().next().value as string, loop: P[] = [];
    for (let e = edges.get(key); e; e = edges.get(key)) { edges.delete(key); loop.push(e[0]); key = id(e[1]); }
    for (let pass = 0; pass < 4; pass++) {
      const amp = [0.16, 0.12, 0.08, 0.05][pass];
      loop = loop.flatMap((a, i): P[] => {
        const b = loop[(i + 1) % loop.length], j = (m: number) => (noise(a[0] * 7 + m, b[1] * 5 + pass) - 0.5) * amp;
        return [[a[0] * 0.75 + b[0] * 0.25 + j(1), a[1] * 0.75 + b[1] * 0.25 + j(2)], [a[0] * 0.25 + b[0] * 0.75 + j(3), a[1] * 0.25 + b[1] * 0.75 + j(4)]];
      });
    }
    out.push(loop);
  }
  return out;
}

/** Zeichnet Anhöhen als Fels mit dem Boden des Kampffelds darauf. drawGround malt das Hintergrundbild um up Punkte nach oben versetzt. */
export function drawHills(
  ctx: CanvasRenderingContext2D, height: number, cols: number, rows: number,
  heightAt: (x: number, y: number) => number, project: Project, drawGround: (up: number, level: number) => void,
): void {
  const step = height * HILL_STEP;
  for (const level of [1, 2]) for (const loop of outlines(heightAt, cols, rows, level)) {
    const base = loop.map(([u, v]) => project(u, v));
    const mid = base.reduce((sum, p) => sum + p.x, 0) / base.length;
    const trace = (up: number, grow = 0) => {
      ctx.beginPath();
      for (const p of base) ctx.lineTo(p.x + (p.x - mid) * grow, p.y - up * p.scale);
      ctx.closePath();
    };
    const lo = (level - 1) * step, hi = level * step;
    // Schatten am Fuß in weichen Lagen statt Weichzeichner, den nicht jeder Browser kann.
    ctx.fillStyle = "rgba(0,0,0,.13)";
    for (let i = 0; i < 5; i++) { trace(lo - height * (0.006 + i * 0.003), 0.02 + i * 0.012); ctx.fill(); }
    // Der Hang aus einzelnen Felsflächen: jede kippt anders ins Licht, unten steht sie verschieden weit vor.
    const foot = (i: number) => {
      const p = base[i % base.length], n = noise(i % base.length, level);
      return { x: p.x + (p.x - mid) * (0.02 + 0.04 * n), y: p.y - lo * p.scale + height * (0.002 + 0.012 * n) };
    };
    const top = (i: number) => { const p = base[i % base.length]; return { x: p.x, y: p.y - hi * p.scale }; };
    for (let i = 0; i < base.length;) {
      const next = Math.min(base.length, i + 2 + Math.floor(noise(i, level + 7) * 4));
      const a = top(i), b = top(next), c = foot(next), d = foot(i);
      // Vordere Flächen zeigen zum Betrachter, seitliche liegen im Schatten; Licht kommt von links oben.
      const len = Math.hypot(b.x - a.x, b.y - a.y) || 1, front = Math.abs(b.x - a.x) / len, left = (b.y - a.y) / len;
      const light = (0.42 + 0.3 * front + 0.18 * left) * (0.78 + 0.44 * noise(i, level + 3));
      const rgb = (k: number) => `rgb(${Math.round(132 * k)},${Math.round(118 * k)},${Math.round(104 * k)})`;
      const fill = ctx.createLinearGradient(0, Math.min(a.y, b.y), 0, Math.max(c.y, d.y));
      fill.addColorStop(0, rgb(light * 1.15));
      fill.addColorStop(0.35, rgb(light * 0.8));
      fill.addColorStop(1, rgb(light * 0.3));
      ctx.fillStyle = ctx.strokeStyle = fill;
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      for (const p of [a, b, c, d]) ctx.lineTo(p.x, p.y);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      if (noise(i, 11) > 0.45) {
        const t = 0.3 + 0.4 * noise(i, 13);
        ctx.strokeStyle = "rgba(10,8,8,.45)";
        ctx.beginPath();
        ctx.moveTo(a.x + (d.x - a.x) * t, a.y + (d.y - a.y) * t);
        ctx.lineTo(b.x + (c.x - b.x) * (t + 0.12), b.y + (c.y - b.y) * (t + 0.12));
        ctx.stroke();
      }
      i = next;
    }
    ctx.save();
    trace(hi);
    ctx.clip();
    drawGround(hi, level);
    ctx.restore();
    trace(hi);
    ctx.fillStyle = level === 2 ? "rgba(214,190,146,.24)" : "rgba(190,170,136,.15)";
    ctx.fill();
    ctx.strokeStyle = "rgba(232,212,170,.42)";
    ctx.lineWidth = 1.4;
    ctx.stroke();
  }
}
