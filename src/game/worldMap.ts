import type { Game, MapBiome, Stack, Town } from "./engine";

/** Große Weltkarte: eine Karte mit mehreren Landschaften und freien Städten. Nur im Solo-Feldzug. */
export const WORLD_SIZE = 160;
/** So viele Städte braucht der Sieg, Nebelwehr muss darunter sein. */
export const WORLD_GOAL = 5;
/** So weit deckt eine eroberte Stadt ihr Umland auf. */
export const WORLD_REVEAL = 20;
/** Ab diesem Tag schließt sich Nebelwehr alle zwei Wochen die nächste freie Stadt an. */
export const WORLD_RIVAL_DAY = 15;

/** So viele Tage lässt Calder nach einer Eroberung die übrigen Städte in Ruhe. */
export const WORLD_CALDER_REST = 12;

/** Lage als Anteil der Kartenbreite; je zwei Städte liegen gespiegelt, wie alles auf der Karte. Der Rang bestimmt Ausbau und Besatzung. */
export const WORLD_CITIES: ReadonlyArray<readonly [name: string, fx: number, fy: number, land: MapBiome, rank: 1 | 2 | 3]> = [
  ["Eschenfurt", 0.34, 0.84, "kronmark", 1],
  ["Moorwacht", 0.15, 0.5, "blutmoor", 1],
  ["Frosthall", 0.15, 0.15, "frostmark", 2],
  ["Glutstein", 0.85, 0.85, "aschewueste", 2],
  ["Hochrast", 0.66, 0.16, "frostmark", 3],
  ["Aschentor", 0.85, 0.5, "aschewueste", 3],
];
/** Mitte und die Umgebung der beiden Hauptstädte bleiben Kronmark. */
const LANDS: ReadonlyArray<readonly [number, number, MapBiome]> = [
  [0.14, 0.86, "kronmark"], [0.86, 0.14, "kronmark"], [0.5, 0.5, "kronmark"],
  ...WORLD_CITIES.map(([, fx, fy, land]) => [fx, fy, land] as const),
];

export const isWorld = (g: Pick<Game, "biome">) => g.biome === "welt";

/** Landschaft an diesem Ort: auf der Weltkarte die des nächsten Ankers, sonst die der ganzen Karte. */
export function biomeAt(g: Pick<Game, "biome" | "w" | "h">, x: number, y: number): MapBiome {
  if (!isWorld(g)) return g.biome ?? "kronmark";
  let best: MapBiome = "kronmark";
  let d = Infinity;
  for (const [fx, fy, land] of LANDS) {
    const n = Math.hypot(x - fx * g.w, y - fy * g.h);
    if (n < d) { d = n; best = land; }
  }
  return best;
}

const landMaps = new Map<number, MapBiome[]>();
/** Landschaft je Feld der Weltkarte fürs Malen. Die Grenzen laufen in Wellen statt schnurgerade. */
export function landMap(g: Pick<Game, "biome" | "w" | "h">): MapBiome[] {
  let map = landMaps.get(g.w);
  if (!map) {
    map = [];
    for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) map.push(biomeAt(g, x + Math.sin(y * 0.33) * 3 + Math.sin(y * 0.11) * 4, y + Math.sin(x * 0.29) * 3 + Math.sin(x * 0.13) * 4));
    landMaps.set(g.w, map);
  }
  return map;
}

export function cityGuard(rank: number): Stack[] {
  return [
    { unitId: "pike", count: 4 + rank * 10 },
    { unitId: "bow", count: 2 + rank * 6 },
    ...(rank > 1 ? [{ unitId: "rider" as const, count: rank * 2 }] : []),
  ];
}

/** Städte, die wirklich gehalten werden: Was Calder besetzt, zählt nicht. */
export const heldCities = (g: Pick<Game, "towns">, side: 0 | 1): Town[] => g.towns.filter((t) => t.owner === side && !t.lordHold);
