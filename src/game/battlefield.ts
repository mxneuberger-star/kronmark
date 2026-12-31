import type { CombatGridTile, ObstacleKind } from "./content";
import { hexDistance, hexNeighbors, type Cell } from "./hex";

/** Neue Kämpfe: 15×11 Sechsecke wie in den großen Vorbildern. Ältere Kämpfe behalten ihre 9×5 Felder. */
export const FIELD = { cols: 15, rows: 11 } as const;
/** Auf dem großen Feld laufen Trupps weiter, und ein Schuss über mehr als longShot Felder trifft halb. */
export const WIDE_FIELD = { minCols: 15, moveMul: 4 / 3, longShot: 10, longShotMul: 0.5 } as const;

type Grid = readonly CombatGridTile[];
type Field = { grid?: Grid | null } | Grid;

const gridOf = (f: Field): Grid | null | undefined => ("grid" in f ? f.grid : (f as Grid));
export function fieldCols(f: Field): number {
  const grid = gridOf(f);
  return (grid?.[grid.length - 1]?.x ?? 8) + 1;
}
export const fieldRows = (f: Field): number => Math.max(1, Math.round((gridOf(f)?.length ?? 45) / fieldCols(f)));
export const cellIdx = (f: Field, x: number, y: number): number => y * fieldCols(f) + x;
export const inField = (f: Field, x: number, y: number): boolean => x >= 0 && y >= 0 && x < fieldCols(f) && y < fieldRows(f);
export const isWideField = (f: Field): boolean => fieldCols(f) >= WIDE_FIELD.minCols;
/** Laufweite auf diesem Feld. */
export const fieldMove = (f: Field, base: number): number => (isWideField(f) ? Math.round(base * WIDE_FIELD.moveMul) : base);
export const isLongShot = (f: Field, a: { x?: number; y?: number }, b: { x?: number; y?: number }): boolean =>
  a.x != null && a.y != null && b.x != null && b.y != null && isWideField(f) &&
  hexDistance({ x: a.x, y: a.y }, { x: b.x, y: b.y }) > WIDE_FIELD.longShot;

/** Reihen für n Trupps einer Seite, gleichmäßig über die ganze Höhe. */
export function deployRows(n: number, rows: number): number[] {
  const k = Math.min(n, rows);
  return Array.from({ length: n }, (_, i) => Math.floor(((i % k) + 0.5) * (rows / k)));
}

/** Was je Gelände im Weg liegt. Die Zahl ist die Breite in Feldern. */
export const OBSTACLES: Record<ObstacleKind, { name: string; span: number }> = {
  boulder: { name: "Felsblock", span: 1 },
  crag: { name: "Felsriegel", span: 2 },
  trunk: { name: "Umgestürzter Stamm", span: 3 },
  stump: { name: "Baumstumpf", span: 1 },
  wall: { name: "Mauerrest", span: 3 },
  grave: { name: "Grabstein", span: 1 },
};
const BY_TERRAIN: Record<string, readonly ObstacleKind[]> = {
  grass: ["boulder", "trunk", "grave", "crag", "stump"],
  forest: ["trunk", "stump", "boulder", "trunk", "stump"],
  mountain: ["crag", "boulder", "crag", "boulder", "wall"],
  sand: ["boulder", "wall", "crag", "grave", "boulder"],
  road: ["wall", "grave", "boulder", "crag", "grave"],
};

/** Sind alle freien Felder miteinander verbunden? */
export function isOpenField(grid: Grid): boolean {
  const cols = fieldCols(grid), rows = fieldRows(grid);
  const start = grid.findIndex((t) => !t.block && !t.propId);
  const seen = new Set([start]), queue = [start];
  for (let at = queue.pop(); at !== undefined; at = queue.pop()) {
    for (const n of hexNeighbors(at % cols, Math.floor(at / cols), cols, rows)) {
      if (seen.has(n.idx) || grid[n.idx].block || grid[n.idx].propId) continue;
      seen.add(n.idx);
      queue.push(n.idx);
    }
  }
  return seen.size === grid.filter((t) => !t.block && !t.propId).length;
}

/** Legt Hindernisse zwischen die Linien. Sie sperren nur den Weg, nie die Sicht, und schneiden kein Feld ab. */
export function placeObstacles(grid: CombatGridTile[], terrain: string | undefined, rng: () => number, taken: ReadonlySet<number>, maxCol: number): void {
  const cols = fieldCols(grid), rows = fieldRows(grid);
  const kinds = BY_TERRAIN[terrain ?? "grass"] ?? BY_TERRAIN.road;
  const placed: Cell[] = [];
  const want = 5 + Math.floor(rng() * 3), first = Math.floor(rng() * kinds.length);
  for (let n = 0, tries = 0; n < want && tries < 240; tries++) {
    const kind = kinds[(first + n) % kinds.length], { span } = OBSTACLES[kind];
    // Reihum von oben nach unten, damit nicht alles in einer Ecke liegt.
    const y = Math.min(rows - 1, Math.floor(((n * 2) % want + (want % 2 === 0 && n * 2 >= want ? 1 : 0) + rng()) * (rows / want)));
    const x = 4 + Math.floor(rng() * (maxCol - 4 - span + 2));
    const cells = Array.from({ length: span }, (_, i) => ({ x: x + i, y }));
    if (cells.some((c) => c.x > maxCol || taken.has(y * cols + c.x) || placed.some((p) => hexDistance(p, c) <= 1))) continue;
    for (const c of cells) grid[y * cols + c.x].block = kind;
    if (!isOpenField(grid)) {
      for (const c of cells) delete grid[y * cols + c.x].block;
      continue;
    }
    if (span > 1) grid[y * cols + x].span = span;
    for (const c of cells) grid[y * cols + c.x].surface = "none";
    placed.push(...cells);
    n++;
  }
}
