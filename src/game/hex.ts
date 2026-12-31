/**
 * Hex-Mathematik für Kampffeld und Weltkarte. Reine Ganzzahlrechnung, damit gleicher Seed gleich bleibt.
 *
 * Kampf: Spitze oben, ungerade Reihen um ein halbes Feld nach rechts versetzt („odd-r“). Spalte und Reihe
 * bleiben, wie sie gespeichert sind; alte Spielstände brauchen keine Umrechnung.
 * Richtungen im Uhrzeigersinn: 0 = Ost, 1 = Südost, 2 = Südwest, 3 = West, 4 = Nordwest, 5 = Nordost.
 */
export interface Cell { x: number; y: number }

const AXIAL_DIRS = [[1, 0], [0, 1], [-1, 1], [-1, 0], [0, -1], [1, -1]] as const;

const axialQ = (c: Cell) => c.x - ((c.y - (c.y & 1)) >> 1);

/** Feld in Richtung dir (0 bis 5), auch außerhalb des Spielfelds. */
export function hexStep(c: Cell, dir: number): Cell {
  const [dq, dr] = AXIAL_DIRS[dir];
  const y = c.y + dr;
  return { x: axialQ(c) + dq + ((y - (y & 1)) >> 1), y };
}

/** Schritte zwischen zwei Feldern ohne Hindernisse. */
export function hexDistance(a: Cell, b: Cell): number {
  const dq = axialQ(b) - axialQ(a), dr = b.y - a.y;
  return (Math.abs(dq) + Math.abs(dr) + Math.abs(dq + dr)) / 2;
}

/** Die bis zu sechs Nachbarn im Feld w × h, aufsteigend nach Feldindex. */
export function hexNeighbors(x: number, y: number, w: number, h: number): Array<Cell & { idx: number }> {
  const out: Array<Cell & { idx: number }> = [];
  for (let d = 0; d < 6; d++) {
    const n = hexStep({ x, y }, d);
    if (n.x >= 0 && n.x < w && n.y >= 0 && n.y < h) out.push({ ...n, idx: n.y * w + n.x });
  }
  return out.sort((a, b) => a.idx - b.idx);
}

/** Richtung von a nach b. Liegt b nicht auf einer Achse, die nächste; bei Gleichstand die waagerechte. Gleiches Feld: fallback. */
export function hexDirection(a: Cell, b: Cell, fallback = 0): number {
  const dq = axialQ(b) - axialQ(a), dr = b.y - a.y;
  if (dq === 0 && dr === 0) return fallback;
  let best = 0, bestDot = -Infinity;
  for (const d of [0, 3, 1, 2, 4, 5]) {
    const [q, r] = AXIAL_DIRS[d];
    const dot = 2 * (dq * q + dr * r) + dq * r + dr * q;
    if (dot > bestDot) { bestDot = dot; best = d; }
  }
  return best;
}

/** Bild → Feld: nächster Hex-Mittelpunkt. u in Feldbreiten, v in Reihen, Feld (0,0) hat die Mitte (0.5, 0.5). */
export function hexAt(u: number, v: number, w: number, h: number): Cell | null {
  let best: Cell | null = null, bestD = Infinity;
  const r0 = Math.floor(v);
  for (let y = r0 - 1; y <= r0 + 1; y++) {
    if (y < 0 || y >= h) continue;
    const x = Math.floor(u - (y & 1) * 0.5);
    if (x < 0 || x >= w) continue;
    const du = u - hexCenterU(x, y), dv = (v - y - 0.5) * HEX_ROW;
    const d = du * du + dv * dv;
    if (d < bestD) { bestD = d; best = { x, y }; }
  }
  return best && Math.abs(v - best.y - 0.5) <= 2 / 3 ? best : null;
}

/** Reihenabstand eines regelmäßigen Hexfelds in Feldbreiten. */
export const HEX_ROW = Math.sqrt(3) / 2;
/** Mitte eines Felds in Feldbreiten; y darf beim Laufen zwischen zwei Reihen liegen. */
export function hexCenterU(x: number, y: number): number {
  const r = Math.floor(y), f = y - r;
  return x + 0.5 + 0.5 * ((r & 1) * (1 - f) + ((r + 1) & 1) * f);
}
/** Die sechs Ecken eines Felds in (u, v). */
export function hexCorners(x: number, y: number): Array<[number, number]> {
  const u = hexCenterU(x, y), v = y + 0.5;
  return [[u, v - 2 / 3], [u + 0.5, v - 1 / 3], [u + 0.5, v + 1 / 3], [u, v + 2 / 3], [u - 0.5, v + 1 / 3], [u - 0.5, v - 1 / 3]];
}
