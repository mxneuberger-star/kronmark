/**
 * Gemalte Bodenebene der Weltkarte: glatte Ufer, Waldboden, Felssockel, Rauschen, Schatten.
 * Reine Zeichenhilfen ohne Spielregeln. Masse in Welteinheiten (Zoom 1, Feld 112×56).
 */
import type { Game, MapBiome, Terrain } from "./engine";
import { isWorld, landMap } from "./worldMap";

type Rgb = string;
interface BiomeLook {
  /** Tiefes Wasser, Flachwasser, Uferstreifen, Waldboden. */
  deep: Rgb;
  shallow: Rgb;
  beach: Rgb;
  moss: Rgb;
  /** Einfärbung des Bodens: Mischmodus, Farbe, Deckkraft. */
  grade: [GlobalCompositeOperation, Rgb, number][];
  /** Farbvarianten der Bäume und des Felsens. */
  trees: [GlobalCompositeOperation, Rgb, number][];
  rock: [GlobalCompositeOperation, Rgb, number];
  blade: Rgb;
}

export const BIOME_LOOK: Record<Exclude<MapBiome, "welt">, BiomeLook> = {
  kronmark: {
    deep: "13, 52, 74", shallow: "70, 146, 142", beach: "188, 160, 106", moss: "26, 38, 16",
    grade: [["multiply", "220, 228, 200", 0.4]],
    trees: [["color", "106, 122, 38", 0.55], ["color", "150, 122, 36", 0.3], ["color", "82, 110, 36", 0.6], ["multiply", "206, 196, 150", 0.55]],
    rock: ["multiply", "204, 190, 168", 0.75], blade: "122, 138, 58",
  },
  frostmark: {
    deep: "38, 78, 108", shallow: "152, 200, 216", beach: "216, 228, 236", moss: "92, 112, 126",
    grade: [["color", "150, 172, 196", 0.85], ["screen", "150, 168, 188", 0.72]],
    trees: [["color", "120, 146, 160", 0.8], ["color", "168, 184, 196", 0.92], ["color", "84, 112, 118", 0.8]],
    rock: ["screen", "96, 118, 144", 0.6], blade: "156, 174, 184",
  },
  aschewueste: {
    deep: "24, 40, 46", shallow: "98, 122, 112", beach: "112, 84, 54", moss: "58, 40, 24",
    grade: [["multiply", "204, 158, 112", 0.8]],
    trees: [["multiply", "186, 128, 84", 0.9], ["multiply", "138, 96, 70", 0.9]],
    rock: ["multiply", "176, 122, 86", 0.9], blade: "132, 102, 58",
  },
  blutmoor: {
    deep: "38, 6, 14", shallow: "112, 34, 36", beach: "66, 44, 36", moss: "30, 14, 16",
    grade: [["color", "112, 62, 52", 0.55], ["multiply", "168, 128, 124", 0.75]],
    trees: [["multiply", "176, 74, 66", 0.92], ["multiply", "132, 84, 82", 0.92], ["multiply", "118, 104, 92", 0.92]],
    rock: ["multiply", "150, 116, 122", 0.85], blade: "116, 74, 52",
  },
};

export const lookOf = (biome: MapBiome) => BIOME_LOOK[biome === "welt" ? "kronmark" : biome];
/** Aussehen des Lands auf diesem Feld. */
export const lookAt = (game: Game, x: number, y: number) => lookOf(isWorld(game) ? landMap(game)[y * game.w + x] : (game.biome ?? "kronmark"));

export function hash2(x: number, y: number) {
  return ((x * 73856093) ^ (y * 19349663)) >>> 0;
}

// ── Glatte Umrisse zusammenhängender Geländeflächen ──
export interface Region { path: Path2D; loops: { path: Path2D; x0: number; y0: number; x1: number; y1: number }[] }
type RegionKind = "water" | "forest" | "sand" | "mountain";
let regionKey = "";
let regionSet: Record<RegionKind, Region> | null = null;

function traceRegion(terrain: readonly Terrain[], w: number, h: number, kind: RegionKind): Region {
  const is = (x: number, y: number) => x >= 0 && y >= 0 && x < w && y < h && terrain[y * w + x] === kind;
  const V = w + 1;
  const next = new Map<number, number[]>();
  const edge = (a: number, b: number) => {
    const list = next.get(a);
    if (list) list.push(b);
    else next.set(a, [b]);
  };
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (!is(x, y)) continue;
      const a = y * V + x;
      if (!is(x, y - 1)) edge(a, a + 1);
      if (!is(x + 1, y)) edge(a + 1, a + 1 + V);
      if (!is(x, y + 1)) edge(a + 1 + V, a + V);
      if (!is(x - 1, y)) edge(a + V, a);
    }
  }
  const region: Region = { path: new Path2D(), loops: [] };
  const jitter = (n: number) => ((n % 101) / 100 - 0.5) * 0.36;
  for (const start of next.keys()) {
    while (next.get(start)?.length) {
      const pts: [number, number][] = [];
      let at = start;
      do {
        const to = next.get(at)!.pop()!;
        // Ecke und Kantenmitte versetzen: Das Ufer verläuft organisch statt im Rautentakt.
        for (const [n, mid] of [[at, 0], [to, 1]] as const) {
          const gx = mid ? ((at % V) + (n % V)) / 2 : n % V;
          const gy = mid ? (Math.floor(at / V) + Math.floor(n / V)) / 2 : Math.floor(n / V);
          const s = hash2(gx * 2 + 5, gy * 2 + 11);
          const u = gx - 0.5 + jitter(s);
          const v = gy - 0.5 + jitter(s >>> 9);
          pts.push([(u - v) * 56, (u + v) * 28 + 28]);
        }
        at = to;
      } while (at !== start);
      const path = new Path2D();
      const box = { path, x0: 1e9, y0: 1e9, x1: -1e9, y1: -1e9 };
      const n = pts.length;
      for (let i = 0; i < n; i++) {
        const [px, py] = pts[i];
        const [qx, qy] = pts[(i + 1) % n];
        if (i === 0) {
          const [lx, ly] = pts[n - 1];
          path.moveTo((lx + px) / 2, (ly + py) / 2);
        }
        path.quadraticCurveTo(px, py, (px + qx) / 2, (py + qy) / 2);
        box.x0 = Math.min(box.x0, px);
        box.x1 = Math.max(box.x1, px);
        box.y0 = Math.min(box.y0, py);
        box.y1 = Math.max(box.y1, py);
      }
      path.closePath();
      region.path.addPath(path);
      region.loops.push(box);
    }
  }
  return region;
}

/** Wasser, Wald, Sand und Fels ändern sich im Spiel nie (nur Gras wird zu Straße): ein Umriss je Karte genügt. */
export function regionsFor(key: string, terrain: readonly Terrain[], w: number, h: number) {
  if (typeof Path2D === "undefined") return null;
  if (regionKey !== key || !regionSet) {
    regionKey = key;
    regionSet = {
      water: traceRegion(terrain, w, h, "water"),
      forest: traceRegion(terrain, w, h, "forest"),
      sand: traceRegion(terrain, w, h, "sand"),
      mountain: traceRegion(terrain, w, h, "mountain"),
    };
  }
  return regionSet;
}

// ── Nahtloses Wolkenrauschen (einmal erzeugt) ──
const noiseCache = new Map<string, HTMLCanvasElement>();
/** Farbe mit weich verrauschter Deckkraft, 256×256, kachelbar. */
/**
 * Flaechen, aus denen Pixel gelesen werden, liegen im Hauptspeicher: Jedes Zuruecklesen aus der Grafikkarte
 * haelt das Bild rund 8 ms an (gemessen auf der Radeon 610M). Fuer Muster gilt das Gegenteil, siehe `tileSource`.
 */
export const ART: CanvasRenderingContext2DSettings = { willReadFrequently: true };
export function noiseTile(rgb: Rgb): HTMLCanvasElement {
  let c = noiseCache.get(rgb);
  if (c) return c;
  const S = 256;
  c = document.createElement("canvas");
  c.width = c.height = S;
  const g = c.getContext("2d", ART);
  if (g) {
    const img = g.createImageData(S, S);
    const [r, gr, b] = rgb.split(",").map(Number);
    const at = (ix: number, iy: number, n: number) => (hash2((ix % n) + n * 7, (iy % n) + n * 3) % 1009) / 1008;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let v = 0;
        let amp = 0.5;
        for (let n = 4; n <= 32; n *= 2) {
          const fx = (x / S) * n;
          const fy = (y / S) * n;
          const ix = Math.floor(fx);
          const iy = Math.floor(fy);
          const u = (fx - ix) ** 2 * (3 - 2 * (fx - ix));
          const w = (fy - iy) ** 2 * (3 - 2 * (fy - iy));
          v += amp * ((at(ix, iy, n) * (1 - u) + at(ix + 1, iy, n) * u) * (1 - w) + (at(ix, iy + 1, n) * (1 - u) + at(ix + 1, iy + 1, n) * u) * w);
          amp /= 2;
        }
        const k = Math.max(0, Math.min(1, (v - 0.34) / 0.3));
        const i = (y * S + x) * 4;
        img.data[i] = r;
        img.data[i + 1] = gr;
        img.data[i + 2] = b;
        img.data[i + 3] = 255 * k * k * (3 - 2 * k);
      }
    }
    g.putImageData(img, 0, 0);
  }
  noiseCache.set(rgb, c);
  return c;
}

const patterns = new WeakMap<CanvasRenderingContext2D, Map<CanvasImageSource, CanvasPattern | null>>();
type TileImage = HTMLImageElement | HTMLCanvasElement;
const tileArt = new WeakMap<TileImage, TileImage>();
/**
 * Vorlage fuer Muster, die auf der Grafikkarte liegt. Ein Muster aus einem Bild oder einer Flaeche im Hauptspeicher
 * zwingt Chrome, das ganze Ziel auf dem Prozessor zu malen und es dafuer jedes Mal von der Grafikkarte zurueckzuholen.
 * Deshalb hier nie `ART` verwenden und nie Pixel auslesen (qa-overworld 3l).
 */
function tileSource(img: TileImage): TileImage {
  let hit = tileArt.get(img);
  if (!hit) {
    const c = document.createElement("canvas");
    c.width = "naturalWidth" in img ? img.naturalWidth : img.width;
    c.height = "naturalHeight" in img ? img.naturalHeight : img.height;
    const g = c.getContext("2d");
    g?.drawImage(img, 0, 0);
    tileArt.set(img, (hit = g ? c : img));
  }
  return hit;
}

/** Kachelmuster mit Massstab und Versatz im aktuellen Koordinatensystem. */
export function tilePattern(ctx: CanvasRenderingContext2D, img: TileImage, scale: number, dx = 0, dy = 0): CanvasPattern | null {
  let per = patterns.get(ctx);
  if (!per) patterns.set(ctx, (per = new Map()));
  let p = per.get(img);
  if (p === undefined) per.set(img, (p = ctx.createPattern(tileSource(img), "repeat")));
  if (p && typeof DOMMatrix !== "undefined") p.setTransform(new DOMMatrix([scale, 0, 0, scale, dx, dy]));
  return p;
}

// ── Eingefärbte Bildfassungen (Laubtöne, Schnee, Asche) und Schlagschatten ──
type Tint = readonly [GlobalCompositeOperation, Rgb, number];
const baked = new WeakMap<HTMLImageElement, Map<Tint, HTMLImageElement>>();
/** Verkleinerte, eingefärbte Fassung; verhält sich für blit() wie das Originalbild. */
export function tinted(img: HTMLImageElement, tint: Tint, foot = 0.4): HTMLImageElement {
  let per = baked.get(img);
  if (!per) baked.set(img, (per = new Map()));
  const hit = per.get(tint);
  if (hit) return hit;
  const c = document.createElement("canvas");
  c.height = Math.min(256, img.naturalHeight);
  c.width = Math.round((c.height * img.naturalWidth) / img.naturalHeight);
  const g = c.getContext("2d", ART);
  if (!g) return img;
  g.imageSmoothingQuality = "high";
  g.drawImage(img, 0, 0, c.width, c.height);
  g.globalCompositeOperation = tint[0];
  g.fillStyle = `rgba(${tint[1]}, ${tint[2]})`;
  g.fillRect(0, 0, c.width, c.height);
  // Unten dunkler: Stämme und Felsfüsse sitzen im Schatten.
  g.globalCompositeOperation = "multiply";
  const shade = g.createLinearGradient(0, c.height * 0.35, 0, c.height);
  shade.addColorStop(0, "rgba(38, 36, 44, 0)");
  shade.addColorStop(1, `rgba(38, 36, 44, ${foot})`);
  g.fillStyle = shade;
  g.fillRect(0, 0, c.width, c.height);
  g.globalCompositeOperation = "destination-in";
  g.drawImage(img, 0, 0, c.width, c.height);
  const art = Object.assign(c, { src: img.src, naturalWidth: c.width, naturalHeight: c.height, complete: true }) as unknown as HTMLImageElement;
  per.set(tint, art);
  return art;
}

/** Freie Städte tragen kein Blau: verwittertes Gold, bis jemand sie nimmt. */
export const FREE_CITY: Tint = ["color", "158, 132, 84", 0.7];

const silhouettes = new WeakMap<HTMLImageElement, HTMLCanvasElement>();
/** Schräger Schlagschatten aus der Silhouette des Bilds, Licht von links vorn. */
export function castShadow(ctx: CanvasRenderingContext2D, img: HTMLImageElement, x: number, y: number, h: number, flip: number, footAnchor: number) {
  let c = silhouettes.get(img);
  if (!c) {
    c = document.createElement("canvas");
    c.height = 96;
    c.width = Math.round((96 * img.naturalWidth) / img.naturalHeight);
    const g = c.getContext("2d");
    if (!g) return;
    g.drawImage(img, 0, 0, c.width, c.height);
    g.globalCompositeOperation = "source-in";
    g.fillStyle = "rgb(12, 12, 20)";
    g.fillRect(0, 0, c.width, c.height);
    silhouettes.set(img, c);
  }
  const w = (h * c.width) / c.height;
  ctx.save();
  ctx.globalAlpha = 0.34;
  ctx.translate(x, y);
  ctx.transform(1, 0, -0.62, 0.36, 0, 0);
  ctx.scale(flip, 1);
  ctx.drawImage(c, -w / 2, -h * footAnchor, w, h);
  ctx.restore();
}

let blob: HTMLCanvasElement | null = null;
/** Weicher Kontaktschatten als vorgezeichnetes Bild (kein Verlauf pro Figur und Bild). */
export function softShadow(ctx: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number) {
  if (!blob) {
    blob = document.createElement("canvas");
    blob.width = blob.height = 64;
    const g = blob.getContext("2d");
    if (g) {
      const r = g.createRadialGradient(32, 32, 2, 32, 32, 32);
      r.addColorStop(0, "rgba(6, 5, 10, 0.72)");
      r.addColorStop(0.5, "rgba(6, 5, 10, 0.4)");
      r.addColorStop(1, "rgba(6, 5, 10, 0)");
      g.fillStyle = r;
      g.fillRect(0, 0, 64, 64);
    }
  }
  ctx.drawImage(blob, x - rx, y - ry, rx * 2, ry * 2);
}

function softEdge(ctx: CanvasRenderingContext2D, path: Path2D, rgb: Rgb, width: number, alpha: number, steps = 5) {
  ctx.strokeStyle = `rgba(${rgb}, ${alpha})`;
  for (let i = steps; i > 0; i--) {
    ctx.lineWidth = (width * i) / steps;
    ctx.stroke(path);
  }
}

const softLayers = new WeakMap<Region, Map<string, { c: HTMLCanvasElement; x: number; y: number; k: number }>>();
/**
 * Breiter weicher Saum eines ganzen Gebiets, einmal klein vorgemalt und nur noch vergroessert aufgelegt.
 * Die vielen breiten Linien kosteten auf Max' Rechner (Radeon 610M) je Nachmalen 100 bis 180 ms, das war das Ruckeln beim Scrollen.
 */
function softLayer(ctx: CanvasRenderingContext2D, region: Region, rgb: Rgb, width: number, alpha: number, steps: number) {
  if (region.loops.length === 0) return;
  let per = softLayers.get(region);
  if (!per) softLayers.set(region, (per = new Map()));
  const key = `${rgb}|${width}`;
  let hit = per.get(key);
  if (!hit) {
    const pad = width;
    let x = Infinity, y = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const l of region.loops) {
      x = Math.min(x, l.x0);
      y = Math.min(y, l.y0);
      x1 = Math.max(x1, l.x1);
      y1 = Math.max(y1, l.y1);
    }
    x -= pad;
    y -= pad;
    const k = Math.min(1 / 6, 2048 / (x1 + pad - x));
    const c = document.createElement("canvas");
    c.width = Math.ceil((x1 + pad - x) * k);
    c.height = Math.ceil((y1 + pad - y) * k);
    const g = c.getContext("2d", { willReadFrequently: true });
    if (!g) return softEdge(ctx, region.path, rgb, width, alpha, steps);
    g.setTransform(k, 0, 0, k, -x * k, -y * k);
    g.lineJoin = "round";
    g.lineCap = "round";
    softEdge(g, region.path, rgb, width, alpha, steps);
    per.set(key, (hit = { c, x, y, k }));
  }
  const q = ctx.imageSmoothingQuality;
  ctx.imageSmoothingQuality = "low";
  ctx.drawImage(hit.c, hit.x, hit.y, hit.c.width / hit.k, hit.c.height / hit.k);
  ctx.imageSmoothingQuality = q;
}

/** Farbe der Landschaften auf der Weltkarte, über den fertigen Boden gelegt. Kronmark bleibt, wie sie ist. */
const LAND_TINTS: ReadonlyArray<readonly [MapBiome, GlobalCompositeOperation, string, number]> = [
  ["frostmark", "color", "150, 172, 196", 0.8], ["frostmark", "screen", "150, 168, 188", 0.6],
  ["aschewueste", "color", "172, 122, 74", 0.75], ["aschewueste", "multiply", "214, 172, 128", 0.7],
  ["blutmoor", "color", "122, 58, 50", 0.6], ["blutmoor", "multiply", "168, 128, 124", 0.7],
];
let landTints: HTMLCanvasElement[] | null = null;
/** Ein Bildpunkt je Feld, beim Vergrößern weich: ein einziges kleines Bild je Farbschicht statt Muster über die ganze Ebene. */
export function paintLands(ctx: CanvasRenderingContext2D, game: Game, x0: number, y0: number, width: number, height: number) {
  const { w, h } = game;
  // Nur Schichten malen, deren Land diesen Ausschnitt berührt: Farbmischen ist der teure Teil.
  const here = new Set<MapBiome>();
  const map = landMap(game);
  for (let y = y0 - 224; y <= y0 + height + 224; y += 84) for (let x = x0 - 224; x <= x0 + width + 224; x += 112) {
    const gx = Math.round((x / 56 + y / 28) / 2), gy = Math.round((y / 28 - x / 56) / 2);
    if (gx >= 0 && gy >= 0 && gx < w && gy < h) here.add(map[gy * w + gx]);
  }
  if (landTints?.[0].width !== w) {
    landTints = LAND_TINTS.map(([land, , rgb, alpha]) => {
      const c = document.createElement("canvas");
      c.width = w;
      c.height = h;
      const g = c.getContext("2d");
      const img = g?.createImageData(w, h);
      if (!g || !img) return c;
      const col = rgb.split(",").map(Number);
      // Deckkraft ist der Anteil gleicher Nachbarn: So läuft jede Grenze über sieben Felder aus.
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        let n = 0;
        for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
          if (map[Math.max(0, Math.min(h - 1, y + dy)) * w + Math.max(0, Math.min(w - 1, x + dx))] === land) n++;
        }
        img.data.set([...col, (n / 49) * alpha * 255], (y * w + x) * 4);
      }
      g.putImageData(img, 0, 0);
      return c;
    });
  }
  ctx.save();
  ctx.transform(56, 28, -56, 28, 0, 0);
  ctx.imageSmoothingQuality = "low";
  landTints.forEach((c, i) => {
    if (!here.has(LAND_TINTS[i][0])) return;
    ctx.globalCompositeOperation = LAND_TINTS[i][1];
    ctx.drawImage(c, 0, 0);
  });
  ctx.restore();
}

export interface GroundTextures {
  base: TileImage | null;
  sand: TileImage | null;
  water: TileImage | null;
  rock: TileImage | null;
}

/** Malt den kompletten Boden. ctx steht in Welteinheiten auf Landhöhe; (x0, y0, w, h) ist der sichtbare Ausschnitt. */
export function paintGround(
  ctx: CanvasRenderingContext2D,
  regions: ReturnType<typeof regionsFor>,
  biome: MapBiome,
  tex: GroundTextures,
  x0: number, y0: number, w: number, h: number,
) {
  const look = lookOf(biome);
  const flood = (fill: string | CanvasPattern | null, alpha = 1, op: GlobalCompositeOperation = "source-over") => {
    if (!fill) return;
    ctx.globalCompositeOperation = op;
    ctx.globalAlpha = alpha;
    ctx.fillStyle = fill;
    ctx.fillRect(x0, y0, w, h);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
  };
  const tex1 = (img: TileImage | null, s: number) => (img ? tilePattern(ctx, img, s) : null);
  flood(tex1(tex.base, 0.75) ?? "#3f5e33");
  for (const [op, rgb, a] of look.grade) flood(`rgb(${rgb})`, a, op);
  // Grossflächige Licht- und Schattenflecken brechen die Wiederholung der Wiesentextur.
  flood(tilePattern(ctx, noiseTile(look.moss), 6.3), 0.34);
  flood(tilePattern(ctx, noiseTile(biome === "kronmark" ? "226, 190, 104" : look.beach), 4.7, 310, 170), 0.2);
  if (!regions) return;
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  // Nur Flächen zeichnen, die diesen Ausschnitt berühren: Der Cache entsteht streifenweise.
  const visible = (region: Region): Region => {
    const loops = region.loops.filter((l) => l.x1 > x0 - 70 && l.x0 < x0 + w + 70 && l.y1 > y0 - 100 && l.y0 < y0 + h + 100);
    const path = new Path2D();
    for (const l of loops) path.addPath(l.path);
    return { path, loops };
  };
  const forest = visible(regions.forest);
  const sand = visible(regions.sand);
  const water = visible(regions.water);
  const mountain = visible(regions.mountain);
  // Waldboden
  softLayer(ctx, regions.forest, look.moss, 72, 0.05, 11);
  ctx.fillStyle = `rgba(${look.moss}, 0.42)`;
  ctx.fill(forest.path, "evenodd");
  // Sand
  softLayer(ctx, regions.sand, look.beach, 48, 0.07, 10);
  ctx.globalAlpha = 0.6;
  ctx.fillStyle = tex1(tex.sand, 0.6) ?? `rgb(${look.beach})`;
  ctx.fill(sand.path, "evenodd");
  ctx.globalAlpha = 1;
  if (biome !== "kronmark") {
    ctx.fillStyle = `rgba(${look.beach}, 0.5)`;
    ctx.fill(sand.path, "evenodd");
  }

  // Ufer: Sandstreifen, Böschung, dann Wasser zehn Einheiten tiefer
  softLayer(ctx, regions.water, look.beach, 40, 0.1, 9);
  ctx.save();
  ctx.clip(water.path, "evenodd");
  flood("rgb(58, 44, 30)");
  flood(tilePattern(ctx, noiseTile(look.beach), 0.35), 0.4);
  ctx.translate(0, 10);
  ctx.fillStyle = `rgb(${look.deep})`;
  ctx.fill(water.path, "evenodd");
  ctx.clip(water.path, "evenodd");
  flood(tex1(tex.water, 0.7), biome === "kronmark" ? 0.3 : 0.14, "soft-light");
  flood(tilePattern(ctx, noiseTile(look.shallow), 2.6), 0.2);
  softLayer(ctx, regions.water, look.shallow, 124, 0.062, 18);
  softEdge(ctx, water.path, "228, 240, 236", 9, 0.12, 4);
  ctx.restore();

  // Fels: Sockel in Schichten hochgezogen, unten dunkel, oben hell
  softLayer(ctx, regions.mountain, "34, 30, 28", 60, 0.06, 10);
  const rock = tex1(tex.rock, 0.42) ?? "rgb(96, 90, 82)";
  for (let up = 0; up <= 26; up += 2) {
    ctx.save();
    ctx.translate(0, -up);
    ctx.fillStyle = up % 4 === 0 ? rock : `rgb(${60 + up * 2}, ${54 + up * 2}, ${48 + up * 1.8})`;
    ctx.globalAlpha = up % 4 === 0 ? 1 : 0.35;
    ctx.fill(mountain.path, "evenodd");
    if (up === 26) {
      ctx.globalAlpha = 0.3;
      ctx.strokeStyle = "rgb(236, 222, 196)";
      ctx.lineWidth = 1.6;
      ctx.stroke(mountain.path);
    }
    ctx.restore();
  }
}

/** Grasbüschel, Blüten und Steine eines freien Felds; Ort und Form hängen nur vom Feld ab. */
export function paintTileDecor(ctx: CanvasRenderingContext2D, x: number, y: number, cx: number, cy: number, s: number, biome: MapBiome) {
  const h = hash2(x + 3, y + 17);
  const blade = lookOf(biome).blade;
  const clumps = h % 5 < 2 ? 1 + (h % 3) : 0;
  ctx.lineCap = "round";
  for (let i = 0; i < clumps; i++) {
    const n = hash2(x * 5 + i, y * 7 + i * 3);
    const px = cx + ((n % 71) - 35) * s;
    const py = cy + (((n >>> 7) % 31) - 15) * s;
    ctx.lineWidth = 1.3 * s;
    for (let b = -2; b <= 2; b++) {
      ctx.strokeStyle = b < 0 ? `rgba(${blade}, 0.75)` : "rgba(34, 40, 18, 0.32)";
      ctx.beginPath();
      ctx.moveTo(px + b * 1.3 * s, py);
      ctx.quadraticCurveTo(px + b * 1.8 * s, py - 4 * s, px + (b * 3.4 + 1) * s, py - (8 - Math.abs(b) * 1.4) * s);
      ctx.stroke();
    }
    if (biome === "kronmark" && n % 5 === 0) {
      for (let f = 0; f < 4; f++) {
        ctx.fillStyle = n % 2 ? "rgba(240, 228, 188, 0.85)" : "rgba(206, 116, 92, 0.8)";
        ctx.beginPath();
        ctx.arc(px + ((f * 7) % 13 - 5) * s, py - (3 + ((f * 5) % 7)) * s, 1.25 * s, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  if (h % 13 === 0) {
    for (let i = 0; i < 3; i++) {
      const px = cx + (((h >>> (i * 3)) % 41) - 20) * s;
      const py = cy + (((h >>> (i * 4)) % 17) - 8) * s;
      const r = (2.4 + ((h >>> i) % 3)) * s;
      ctx.fillStyle = "rgba(16, 14, 12, 0.4)";
      ctx.beginPath();
      ctx.ellipse(px + r * 0.5, py + r * 0.4, r * 1.3, r * 0.6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgb(122, 114, 102)";
      ctx.beginPath();
      ctx.ellipse(px, py, r, r * 0.68, -0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(214, 204, 184, 0.55)";
      ctx.beginPath();
      ctx.ellipse(px - r * 0.25, py - r * 0.25, r * 0.5, r * 0.28, -0.3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

let crest: HTMLCanvasElement | null = null;
/** Weicher Wellenkamm als vorgezeichnetes Bild. */
export function crestSprite(): HTMLCanvasElement {
  if (crest) return crest;
  crest = document.createElement("canvas");
  crest.width = 72;
  crest.height = 16;
  const g = crest.getContext("2d");
  if (g) {
    const f = g.createLinearGradient(0, 0, 72, 0);
    f.addColorStop(0, "rgba(226, 242, 244, 0)");
    f.addColorStop(0.5, "rgba(226, 242, 244, 0.9)");
    f.addColorStop(1, "rgba(226, 242, 244, 0)");
    g.strokeStyle = f;
    g.lineWidth = 1.8;
    g.beginPath();
    g.moveTo(2, 11);
    g.quadraticCurveTo(20, 2, 36, 8);
    g.quadraticCurveTo(52, 14, 70, 6);
    g.stroke();
  }
  return crest;
}

/** Wind als wandernde Böe: Scherung eines Baums am Ort (x, y) zur Zeit t (ms). */
export function windSway(x: number, y: number, t: number): number {
  const gust = Math.max(0, Math.sin(t / 2600 - (x - y) * 0.16 + (x + y) * 0.05));
  return 0.008 * Math.sin(t / 900 + x * 1.7 + y) + gust * gust * (0.026 + 0.012 * Math.sin(t / 260 + x * 2.3 + y * 1.1));
}
