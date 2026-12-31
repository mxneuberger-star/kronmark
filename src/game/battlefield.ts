import type { CombatGridTile } from "./content";
import { hexDistance, type Cell } from "./hex";

/**
 * Schauplätze: Höhe je Feld und was darauf steht. Gezeichnet ist nur die obere Hälfte, die untere ist dieselbe
 * halb gedreht. So stehen beide Seiten auf das Feld genau gleich gut. Reihenzahl deshalb immer gerade.
 * # Mauer, P Säule, o Trümmer, T toter Baum, f Ölfass, ~ Wasserlache
 */
export interface BattleSite { cols: number; rows: number; heights: string[]; things: string[]; wall?: number }

const YARD: BattleSite = {
  cols: 24, rows: 16,
  heights: [
    "000000222100000001100000",
    "000000222100000011110000",
    "000000111000000011110000",
    "000000000000000001100000",
    "000000000011110000000000",
    "000000000111111000000000",
    "001100001112211100000000",
    "001100001122221110000000",
  ],
  things: [
    "....#.....#....T........",
    "...#..o..#....o.....o...",
    "....#.....##.#.o........",
    "o.....#.#.....#...o..T..",
    "..P...o......o..........",
    ".....o...P....P..~~.o...",
    "o.......o.......~~o..P..",
    "....o......P......f.....",
  ],
};
/** Vor der Festung: ebenes Feld, die Mauer steht in Spalte wall. Hinter ihr bleibt der Hof frei. */
const SIEGE: BattleSite = {
  cols: 24, rows: 16, wall: 15,
  heights: [],
  things: [
    "....T....o..............",
    ".......#....o.......P...",
    "..o....##...............",
    ".....o........o..o......",
    ".........P..............",
    "...P.......o........o...",
    "......o..............P..",
    ".........o..............",
    "............o...........",
    "......o....P.........P..",
    "...P................o...",
    ".........o..............",
    ".....o.......o...o......",
    "..o....##...............",
    ".......#....o.......P...",
    "....T....o..............",
  ],
};
export const BATTLE_SITES = { yard: YARD, siege: SIEGE } as const;
export type BattleSiteId = keyof typeof BATTLE_SITES;

/** Reihen, in denen aufgestellt wird: von der Mitte nach außen. */
export const DEPLOY_ROWS = [7, 9, 6, 8, 5, 10] as const;
/** Spalten der linken Seite, vorn und hinten. Kämpfe gegen höchstens smallCamp Trupps beginnen near Spalten näher an der Mitte. */
export const DEPLOY_COLS = { front: 3, back: 1, near: 4, smallCamp: 3 } as const;
/** Auf großen Feldern laufen alle Trupps weiter, sonst bestünde der Kampf aus Anmarsch. */
export const WIDE_FIELD = { cols: 18, moveMul: 1.5 } as const;

type Field = { grid?: readonly { x?: number }[] | null };

/** Spalten eines Kampffelds. Kämpfe aus der Zeit vor den Schauplätzen haben 9×5 Felder. */
export const fieldCols = (f: Field): number => (f.grid?.[f.grid.length - 1]?.x ?? 8) + 1;
export const fieldRows = (f: Field): number => (f.grid?.length ?? 45) / fieldCols(f);
export const fieldMove = (f: Field, base: number): number => (fieldCols(f) >= WIDE_FIELD.cols ? Math.round(base * WIDE_FIELD.moveMul) : base);

/** Das Feld gegenüber: halbe Drehung um die Mitte, alle Entfernungen bleiben gleich. */
export const oppositeCell = (cols: number, rows: number, c: Cell): Cell => ({ x: cols - 1 - c.x, y: rows - 1 - c.y });

const BLOCKS: Record<string, CombatGridTile["block"]> = { "#": "wall", P: "pillar", o: "rubble", T: "tree" };

export function buildSite(site: BattleSite): { grid: CombatGridTile[]; barrels: Cell[] } {
  const { cols, rows } = site, grid: CombatGridTile[] = [], barrels: Cell[] = [];
  const read = (map: string[], c: Cell) => {
    const q = map.length === rows || c.y < map.length ? c : oppositeCell(cols, rows, c);
    return map[q.y]?.[q.x] ?? "0";
  };
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const thing = read(site.things, { x, y }), height = Number(read(site.heights, { x, y }));
    if (thing === "f") barrels.push({ x, y });
    grid.push({
      x, y, surface: thing === "~" ? "water" : "none", ttl: thing === "~" ? 99 : 0, propId: null,
      ...(height ? { height } : {}), ...(BLOCKS[thing] ? { block: BLOCKS[thing] } : {}),
    });
  }
  return { grid, barrels };
}

/** Mauern und Bäume sperren die Sicht, ebenso Gelände, das höher liegt als Schütze und Ziel. */
const hides = (t: CombatGridTile | undefined, eye: number) => t?.block === "wall" || t?.block === "tree" || (t?.height ?? 0) > eye;

/** Sieht a das Feld b? Gilt immer in beide Richtungen. Läuft die Linie genau zwischen zwei Feldern, reicht eine freie Seite. */
export function lineOfSight(f: { grid?: readonly CombatGridTile[] | null }, a: Cell, b: Cell): boolean {
  const { grid } = f, cols = fieldCols(f), n = hexDistance(a, b);
  if (!grid || n <= 1) return true;
  const [p, q] = a.y * cols + a.x < b.y * cols + b.x ? [a, b] : [b, a];
  const eye = Math.max(grid[p.y * cols + p.x]?.height ?? 0, grid[q.y * cols + q.x]?.height ?? 0);
  const axial = (c: Cell) => ({ q: c.x - ((c.y - (c.y & 1)) >> 1), r: c.y });
  const A = axial(p), B = axial(q);
  return [1e-4, -1e-4].some((nudge) => {
    for (let i = 1; i < n; i++) {
      const fq = A.q + ((B.q - A.q) * i) / n + nudge, fr = A.r + ((B.r - A.r) * i) / n + nudge, fs = -fq - fr;
      let rq = Math.round(fq), rr = Math.round(fr);
      const rs = Math.round(fs), dq = Math.abs(rq - fq), dr = Math.abs(rr - fr), ds = Math.abs(rs - fs);
      if (dq > dr && dq > ds) rq = -rr - rs;
      else if (dr > ds) rr = -rq - rs;
      if (hides(grid[rr * cols + rq + ((rr - (rr & 1)) >> 1)], eye)) return false;
    }
    return true;
  });
}
