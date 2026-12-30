import { AI_INTENT_LABELS_DE, UNITS } from "./content";
import { artifactIconSrc } from "./artifactIcons";
import {
  HERO_WALK_DT_CAP,
  advanceWalkTrack,
  createWalkTrack,
  heroGallopPose,
  heroWalkFor,
  sampleInterpolatedLift,
  setHeroDisplayPos,
  walkTrackMoving,
  type WalkPoint,
  type WalkTrack,
} from "./heroWalk";
import { drawContactShadow, drawRiggedSprite, getSpriteFootAnchorY, getSpriteMetrics, type RigProfile } from "./spriteRig";
import { drawAnimatedSheet, preloadAllSpriteSheets } from "./spriteSheet";
export { getSpriteFootAnchorY };
import {
  MAP_H,
  MAP_W,
  currentWeekEvent,
  seasonOfWeek,
  explored,
  evaluateRouteSafety,
  getLordIntent,
  inSight,
  type Game,
  type PathNode,
  terrainAt,
  type Terrain,
  type MapBiome,
  type HeroLook,
} from "./engine";

const BASE_W = 112;
const BASE_H = 56;
let zoom = 1;
export type GfxQuality = "ultra" | "high" | "perf";
let currentGfxQuality: GfxQuality = "ultra";
export function setGfxQuality(q: GfxQuality) {
  currentGfxQuality = q;
}
export function getGfxQuality(): GfxQuality {
  return currentGfxQuality;
}

// Pre-allocated Zero-GC atmospheric ember / gnosis dust pool (36 fixed slots, 0 allocations per frame)
const WORLD_EMBER_POOL = Array.from({ length: 36 }, (_, i) => ({
  u: ((i * 73 + 17) % 100) / 100,
  v: ((i * 41 + 29) % 100) / 100,
  speedX: 0.004 + (i % 5) * 0.0018,
  speedY: -0.006 - (i % 4) * 0.0022,
  size: 1.1 + (i % 3) * 0.65,
  cyan: i % 4 === 0,
  phase: i * 1.17,
}));

export function setViewZoom(n: number) {
  zoom = Math.max(0.35, Math.min(1.75, n));
}
export function getViewZoom() {
  return zoom;
}
// M3C: Dauerhaftes Kachel-Raster standardmaessig aus (Option "Raster anzeigen")
let showGrid = false;
export function setShowGrid(on: boolean) {
  showGrid = on;
}
export function getShowGrid() {
  return showGrid;
}
export type MapLens = "normal" | "trade" | "order" | "ai";
let currentMapLens: MapLens = "normal";
export function setMapLens(lens: MapLens) {
  currentMapLens = lens;
}
export function getMapLens(): MapLens {
  return currentMapLens;
}

function tw() {
  return BASE_W * zoom;
}
function th() {
  return BASE_H * zoom;
}

export function iso(x: number, y: number, cam: { x: number; y: number }) {
  return {
    x: cam.x + (x - y) * (tw() / 2),
    y: cam.y + (x + y) * (th() / 2),
  };
}

export function fromIso(sx: number, sy: number, cam: { x: number; y: number }) {
  const ox = sx - cam.x;
  const oy = sy - cam.y - th() / 2;
  const fx = (oy / (th() / 2) + ox / (tw() / 2)) / 2;
  const fy = (oy / (th() / 2) - ox / (tw() / 2)) / 2;
  return { x: Math.round(fx), y: Math.round(fy) };
}

export function cameraOn(x: number, y: number, viewW: number, viewH: number) {
  const p = iso(x, y, { x: 0, y: 0 });
  return { x: viewW / 2 - p.x, y: viewH / 2 - p.y + 10 };
}

function liftOf(t: Terrain) {
  if (t === "water") return 0;
  if (t === "mountain") return 36 * zoom;
  return 10 * zoom;
}

export function minimapAt(sx: number, sy: number, viewW: number, viewH: number, w = MAP_W, h = MAP_H) {
  const box = 168;
  const ox = 12;
  const oy = viewH - box - 12;
  if (sx < ox || sy < oy || sx >= ox + box || sy >= oy + box) return null;
  const x = Math.floor(((sx - ox) / box) * w);
  const y = Math.floor(((sy - oy) / box) * h);
  if (x < 0 || y < 0 || x >= w || y >= h) return null;
  return { x, y };
}

function pointInDiamond(sx: number, sy: number, topX: number, topY: number) {
  const dx = Math.abs(sx - topX);
  const dy = Math.abs(sy - (topY + th() / 2));
  return dx / (tw() / 2) + dy / (th() / 2) <= 1.02;
}

// M4B: Minen direkt hinter einer Burg seitlich/nach hinten versetzen, damit die Burg-Silhouette frei steht
function mineShiftSide(game: Game, x: number, y: number): number {
  const towns = game.towns;
  for (let i = 0; i < towns.length; i++) {
    const tn = towns[i];
    const ddx = x - tn.x;
    const ddy = y - tn.y;
    if (ddx + ddy < 0 && Math.abs(ddx) <= 4 && Math.abs(ddy) <= 4 && explored(game, tn.x, tn.y)) {
      return ddx === ddy ? (hash(x, y) % 2 === 0 ? 1 : -1) : Math.sign(ddx - ddy);
    }
  }
  return 0;
}
/** Seite des versetzt gezeichneten Minenbilds auf diesem Feld, sonst 0. */
export function mineShift(game: Game, x: number, y: number): number {
  return getEntityIndex(game).mineMap.has(y * game.w + x) && inSight(game, x, y) ? mineShiftSide(game, x, y) : 0;
}
function mineHeight(game: Game, x: number, y: number): number {
  const towns = game.towns;
  for (let i = 0; i < towns.length; i++) if (Math.abs(towns[i].x - x) <= 3 && Math.abs(towns[i].y - y) <= 3) return th() * 1.05;
  return th() * 1.4;
}

// Deckkraft-Raster je Bild (32x32), einmal gelesen: Nur der sichtbare Körper zählt als Treffer.
const bodyMasks = new WeakMap<HTMLImageElement, Uint8Array | null>();
function bodyMask(img: HTMLImageElement): Uint8Array | null {
  let mask = bodyMasks.get(img);
  if (mask !== undefined) return mask;
  mask = null;
  try {
    const c = document.createElement("canvas");
    c.width = c.height = 32;
    const g = c.getContext("2d", { willReadFrequently: true })!;
    g.drawImage(img, 0, 0, 32, 32);
    const px = g.getImageData(0, 0, 32, 32).data;
    mask = new Uint8Array(1024);
    for (let i = 0; i < 1024; i++) mask[i] = px[i * 4 + 3] > 64 ? 1 : 0;
  } catch {
    // ohne Canvas kein Körpertreffer, dann gilt das Feld
  }
  bodyMasks.set(img, mask);
  return mask;
}
/** Trifft der Bildpunkt das wie in blit() gezeichnete Bild? */
function onBody(sx: number, sy: number, footX: number, footY: number, h: number, src: string, flipX = 1, anchor?: number): boolean {
  if (sy > footY + h * 0.3 || sy < footY - h || Math.abs(sx - footX) > h) return false;
  const img = sheet(src);
  const mask = img && bodyMask(img);
  if (!img || !mask) return false;
  const u = Math.floor((((sx - footX) * flipX) / (h * (img.naturalWidth / img.naturalHeight)) + 0.5) * 32);
  const v = Math.floor(((sy - footY) / h + (anchor ?? getSpriteMetrics(img).footAnchorY)) * 32);
  return u >= 0 && v >= 0 && u < 32 && v < 32 && mask[v * 32 + u] === 1;
}
/**
 * Vorderste gezeichnete Figur unter dem Bildpunkt (gleiche Lage, Größe und Sichtregeln wie renderWorldLayers).
 * Burgen und der eigene Held verdecken nur: Dort gilt weiter das Feld, damit Felder dahinter erreichbar bleiben.
 */
function pickFigure(sx: number, sy: number, cam: { x: number; y: number }, game: Game): { x: number; y: number } | null {
  const T = th();
  let best = -1;
  let hit: { x: number; y: number } | null = null;
  // Zeichenreihenfolge: Diagonale, darin x; Helden liegen über ihrer Diagonale.
  const near = (x: number, y: number, h: number, wx = x, wy = y, order = (x + y) * 1000 + x) => {
    const p = iso(wx, wy, cam);
    return order > best && Math.abs(sx - p.x) < h * 1.5 && Math.abs(sy - p.y) < h * 1.5 && explored(game, x, y);
  };
  const test = (x: number, y: number, h: number, src: string, flip = 1, up = 0, wx = x, wy = y) => {
    const p = iso(wx, wy, cam);
    const foot = p.y - liftOf(terrainAt(game, Math.round(wx), Math.round(wy))) + T / 2 + 2;
    if (!onBody(sx, sy, p.x, foot - up, h, src, flip)) return;
    best = (x + y) * 1000 + x;
    hit = { x, y };
  };
  for (const m of game.mines) {
    if (!near(m.x, m.y, T * 1.4)) continue;
    const live = inSight(game, m.x, m.y);
    // Versetzte Minenbilder behandelt pickTile selbst.
    if (!live || !mineShiftSide(game, m.x, m.y)) test(m.x, m.y, live ? mineHeight(game, m.x, m.y) : T * 1.2, `/game/mine-${m.resource}.png`);
  }
  for (const m of game.monsters) {
    if (!near(m.x, m.y, T * 1.35) || !inSight(game, m.x, m.y)) continue;
    const id = beastSheetId(m.army);
    test(m.x, m.y, T * (id === "wolf" ? 1.05 : 1.35), `/game/${id}.png`, (m.x + m.y) % 2 === 0 ? 1 : -1);
  }
  for (const c of game.chests) {
    if (!near(c.x, c.y, T) || !inSight(game, c.x, c.y)) continue;
    test(c.x, c.y, T * 0.85, "/game/chest.png");
    if (c.art) test(c.x, c.y, T * 0.68, artifactIconSrc(c.art), 1, T * 0.38);
  }
  for (const s of game.sites ?? []) {
    if (s.used || !near(s.x, s.y, T)) continue;
    test(s.x, s.y, T * 0.9, siteIconSrc(s.kind));
  }
  for (const ev of game.eventSites ?? []) {
    if (ev.visited || !near(ev.x, ev.y, T)) continue;
    const p = iso(ev.x, ev.y, cam);
    const up = p.y - liftOf(terrainAt(game, ev.x, ev.y)) + T / 2 + 2 - sy;
    if (up < 0 || up > T * 0.78 || Math.abs(sx - p.x) > tw() * 0.1) continue;
    best = (ev.x + ev.y) * 1000 + ev.x;
    hit = { x: ev.x, y: ev.y };
  }
  for (const m of game.merchants ?? []) {
    const at = visualLerp.get(`merch-${m.id}`) ?? m;
    if (near(m.x, m.y, T * 1.44, at.x, at.y)) test(m.x, m.y, T * 1.44, "/game/merchant-caravan.png", 1, 0, at.x, at.y);
  }
  const lord = game.lord;
  if (lord?.alive && near(lord.x, lord.y, T * 1.7) && (lord.stance !== "foe" || inSight(game, lord.x, lord.y))) {
    test(lord.x, lord.y, T * 1.7, "/game/bandit.png");
  }
  for (const t of game.towns) {
    if (!near(t.x, t.y, T * 4.35)) continue;
    const before = hit;
    test(t.x, t.y, T * 4.35, t.owner === 0 ? "/game/castle-medieval-red.webp" : "/game/castle-medieval-blue.webp", 1, -T * 0.18);
    if (hit !== before) hit = null;
  }
  for (let i = 0; i < game.players.length; i++) {
    const h = game.players[i].hero;
    const at = heroTracks.get(`hero-${i}`) ?? h;
    const vx = Math.round(at.x);
    const vy = Math.round(at.y);
    const order = Math.floor(at.x + at.y) * 1000 + 999;
    if (!near(vx, vy, T * 2.25, at.x, at.y, order) || (i !== game.turn && !inSight(game, vx, vy))) continue;
    const onTown = game.towns.some((t) => t.x === at.x && t.y === at.y);
    const p = iso(at.x, at.y, cam);
    const foot = p.y - liftOf(terrainAt(game, vx, vy)) + T / 2 + 3 + (onTown ? T * 0.78 : 0);
    const src = i === 0 ? "/game/hero-knight-red.webp" : "/game/hero-knight-blue.webp";
    if (!onBody(sx, sy, p.x + (onTown ? tw() * 0.24 : 0), foot, T * 2.25, src, heroLastFacing[i], 318 / 320)) continue;
    best = order;
    hit = i === game.turn || game.coop ? null : { x: h.x, y: h.y };
  }
  return hit;
}

export function pickTile(sx: number, sy: number, cam: { x: number; y: number }, game: Game) {
  const W = game.w;
  const H = game.h;
  // Versetzt gezeichnetes Minenbild waehlt das echte Minenfeld; vorderstes Bild gewinnt.
  let hit: { x: number; y: number } | null = null;
  const mines = game.mines;
  for (let i = 0; i < mines.length; i++) {
    const m = mines[i];
    if (hit && m.x + m.y <= hit.x + hit.y) continue;
    const side = mineShiftSide(game, m.x, m.y);
    if (!side || !explored(game, m.x, m.y) || !inSight(game, m.x, m.y)) continue;
    const mx = cam.x + (m.x - m.y) * (tw() / 2) + side * tw() * 0.95;
    const up = cam.y + (m.x + m.y) * (th() / 2) - liftOf(terrainAt(game, m.x, m.y)) + th() * 0.15 + 2 - sy;
    const mh = mineHeight(game, m.x, m.y);
    if (up < 0 || up > mh) continue;
    const img = sheet(`/game/mine-${m.resource}.png`);
    if (Math.abs(sx - mx) <= mh * (img ? img.naturalWidth / (2 * img.naturalHeight) : 0.65)) hit = { x: m.x, y: m.y };
  }
  const figure = pickFigure(sx, sy, cam, game);
  if (figure && (!hit || figure.x + figure.y > hit.x + hit.y)) return figure;
  if (hit) return hit;
  const center = fromIso(sx, sy, cam);
  const minX = Math.max(0, center.x - 4);
  const maxX = Math.min(W - 1, center.x + 4);
  const minY = Math.max(0, center.y - 4);
  const maxY = Math.min(H - 1, center.y + 4);
  for (let sum = maxX + maxY; sum >= minX + minY; sum--) {
    for (let x = maxX; x >= minX; x--) {
      const y = sum - x;
      if (y < minY || y > maxY) continue;
      if (!explored(game, x, y)) continue;
      const p = iso(x, y, cam);
      const top = p.y - liftOf(terrainAt(game, x, y));
      if (pointInDiamond(sx, sy, p.x, top)) return { x, y };
    }
  }
  return null;
}

type Sheet = { img: HTMLImageElement; ok: boolean; bad: boolean; at: number };

const sheets = new Map<string, Sheet>();

const ASSET_BASE = (((import.meta as { env?: { BASE_URL?: string } }).env?.BASE_URL) ?? "/").replace(/\/?$/, "/");

function resolveAssetUrl(src: string): string {
  if (/^(https?:|data:|blob:)/.test(src) || (ASSET_BASE !== "/" && src.startsWith(ASSET_BASE))) return src;
  return ASSET_BASE + src.replace(/^\/+/, "");
}

let packedState = 0; // 0=idle, 1=loading, 2=done
let sheetEpoch = 0;
function sheet(src: string): HTMLImageElement | null {
  if (src.endsWith(".webp") && !src.includes("/pbr/") && !src.includes("/sheets/") && !src.includes("/fx/")) {
    if (typeof Image === "undefined") return null;
    if (packedState === 0 && typeof fetch !== "undefined") {
      packedState = 1;
      fetch(resolveAssetUrl("/game/overworld-sprites.json"))
        .then((r) => (r.ok ? r.json() : null))
        .then((d: Record<string, string> | null) => {
          if (!d) return;
          for (const [k, uri] of Object.entries(d)) {
            const img = new Image();
            if (k.includes("meadow")) img.dataset.seamless = "1";
            const rec: Sheet = { img, ok: false, bad: false, at: 0 };
            img.onload = () => { rec.ok = true; sheetEpoch++; };
            img.src = uri;
            sheets.set(k.slice(k.lastIndexOf("/") + 1), rec);
          }
          packedState = 2;
        })
        .catch(() => { packedState = 0; });
    }
    const rec = sheets.get(src.slice(src.lastIndexOf("/") + 1));
    return rec && (rec.ok || rec.img.complete) && rec.img.naturalWidth > 0 ? rec.img : null;
  }
  if (typeof Image === "undefined") return null;
  const resolved = resolveAssetUrl(src);
  let rec = sheets.get(resolved);
  if (!rec) {
    const img = new Image();
    rec = { img, ok: false, bad: false, at: 0 };
    img.onload = () => {
      rec!.ok = true;
      rec!.bad = false;
      sheetEpoch++;
    };
    img.onerror = () => {
      rec!.bad = true;
      rec!.at = performance.now();
    };
    img.src = resolved;
    sheets.set(resolved, rec);
  } else if (rec.bad && performance.now() - rec.at > 2500) {
    rec.bad = false;
    rec.at = performance.now();
    rec.img.src = `${resolved}?v=${Math.floor(performance.now())}`;
  }
  return rec.ok ? rec.img : null;
}

function hash(x: number, y: number) {
  return ((x * 73856093) ^ (y * 19349663)) >>> 0;
}

function diamond(ctx: CanvasRenderingContext2D, x: number, y: number) {
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + tw() / 2, y + th() / 2);
  ctx.lineTo(x, y + th());
  ctx.lineTo(x - tw() / 2, y + th() / 2);
  ctx.closePath();
}

// M3C: Boden-Clip ~1 px ueber die Kachelkante hinaus, damit keine dunklen Nahtlinien zwischen Kacheln bleiben
function groundClip(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
  const hw = w / 2 + 1.1;
  const hh = h / 2 + 0.55;
  const cy = y + h / 2;
  ctx.beginPath();
  ctx.moveTo(x, cy - hh);
  ctx.lineTo(x + hw, cy);
  ctx.lineTo(x, cy + hh);
  ctx.lineTo(x - hw, cy);
  ctx.closePath();
}

// M4A: Durchgehender, gemalter Boden. Textur wird weltfest (Kamera-verankert) gekachelt,
// damit keine Kachel eigene Helligkeit/eigenen Ausschnitt bekommt (kein Schachbrett).
const BASE_SRC: Record<MapBiome, string> = {
  kronmark: "/game/meadow-painterly.webp",
  frostmark: "/game/meadow-painterly.webp",
  aschewueste: "/game/sand.png",
  blutmoor: "/game/meadow-painterly.webp",
};
const BIOME_WASH: Partial<Record<MapBiome, string>> = {
  kronmark: "rgba(235, 198, 112, 0.06)",
  frostmark: "rgba(196, 224, 248, 0.46)",
  aschewueste: "rgba(196, 118, 34, 0.30)",
  blutmoor: "rgba(78, 12, 26, 0.38)",
};
const TERRAIN_WASH: Partial<Record<Terrain, string>> = {
  forest: "rgba(18, 32, 14, 0.28)",
  mountain: "rgba(78, 72, 62, 0.42)",
  road: "rgba(156, 124, 76, 0.22)",
  sand: "rgba(208, 178, 118, 0.44)",
  water: "rgba(22, 86, 118, 0.72)",
};
const patCache = new WeakMap<CanvasRenderingContext2D, WeakMap<HTMLImageElement, CanvasPattern | null>>();
let gcamX = 0;
let gcamY = 0;
let scratch: HTMLCanvasElement | null = null;
const washSpriteCache = new Map<string, HTMLCanvasElement>();

function patternFor(ctx: CanvasRenderingContext2D, img: HTMLImageElement) {
  let perCtx = patCache.get(ctx);
  if (!perCtx) {
    perCtx = new WeakMap<HTMLImageElement, CanvasPattern | null>();
    patCache.set(ctx, perCtx);
  }
  let p = perCtx.get(img);
  if (p === undefined) {
    // Seamless meadow tiles directly without mirror symmetry; legacy textures use mirrored 2x2 fallback
    if (img.dataset?.seamless === "1" || img.src.includes("meadow-painterly")) {
      p = ctx.createPattern(img, "repeat");
    } else {
      const w = img.naturalWidth;
      const h = img.naturalHeight;
      const c = document.createElement("canvas");
      c.width = w * 2;
      c.height = h * 2;
      const g = c.getContext("2d");
      if (g) {
        for (let i = 0; i < 4; i++) {
          g.save();
          g.translate((i & 1) * w * 2, (i >> 1) * h * 2);
          g.scale(i & 1 ? -1 : 1, i >> 1 ? -1 : 1);
          g.drawImage(img, 0, 0);
          g.restore();
        }
      }
      p = ctx.createPattern(g ? c : img, "repeat");
    }
    perCtx.set(img, p);
  }
  if (p && typeof DOMMatrix !== "undefined") {
    const s = (tw() / 150) * (img.naturalWidth > 1200 ? 0.5 : 1);
    p.setTransform(new DOMMatrix([s, 0, 0, s, gcamX, gcamY]));
  }
  return p;
}

function baseImg(b?: MapBiome) {
  return sheet(BASE_SRC[b ?? "kronmark"]);
}

function fillPattern(ctx: CanvasRenderingContext2D, img: HTMLImageElement | null, x: number, y: number, w: number, h: number, fallback: string) {
  const p = img ? patternFor(ctx, img) : null;
  ctx.fillStyle = p ?? fallback;
  ctx.fillRect(x, y, w, h);
}

// Malt die Basis-Textur weltfest in das (ueberlappende) Kachel-Diamant.
function paintBase(ctx: CanvasRenderingContext2D, px: number, py: number, biome?: MapBiome) {
  ctx.save();
  groundClip(ctx, px, py, tw(), th());
  ctx.clip();
  fillPattern(ctx, baseImg(biome), px - tw() / 2 - 3, py - 3, tw() + 6, th() + 6, "#3f5e33");
  const wash = biome ? BIOME_WASH[biome] : undefined;
  if (wash) {
    ctx.fillStyle = wash;
    ctx.fillRect(px - tw() / 2 - 3, py - 3, tw() + 6, th() + 6);
  }
  ctx.restore();
}

// Weiche Terrain-Uebergaenge: Terrain-Faerbung als weiche Ellipse, Kanten zu anderem Terrain ausgeblendet.
function paintTerrainWash(ctx: CanvasRenderingContext2D, game: Game, x: number, y: number, px: number, py: number, t: Terrain) {
  const wash = TERRAIN_WASH[t];
  if (!wash) return;
  const W = tw();
  const H = th();
  const cw = Math.ceil(W * 1.5) + 4;
  const ch = Math.ceil(H * 1.9) + 4;
  const ox0 = px - cw / 2;
  const oy0 = py + H / 2 - ch / 2;
  let mask = 0;
  const neigh: Array<[number, number, number]> = [[x, y - 1, 1], [x + 1, y, 2], [x, y + 1, 4], [x - 1, y, 8]];
  for (const [nx, ny, bit] of neigh) {
    const inside = nx >= 0 && ny >= 0 && nx < game.w && ny < game.h;
    if (inside && terrainAt(game, nx, ny) === t) mask |= bit;
  }
  // Muster sind weltfest: Phase haengt nur von der Kachel ab, nicht von der Kamera.
  let phase = "";
  if (t === "water" || t === "road") {
    const img = sheet(t === "water" ? "/game/water.png" : "/game/pbr/ruined_cobble.webp");
    if (img && img.naturalWidth) {
      const sc = (tw() / 150) * (img.naturalWidth > 1200 ? 0.5 : 1);
      const periodX = img.naturalWidth * sc * (img.dataset?.seamless === "1" || img.src.includes("meadow-painterly") ? 1 : 2);
      const periodY = img.naturalHeight * sc * (img.dataset?.seamless === "1" || img.src.includes("meadow-painterly") ? 1 : 2);
      const wx = (x - y) * (tw() / 2);
      const wy = (x + y) * (th() / 2);
      const phx = ((wx - ox0 + gcamX) % periodX + periodX) % periodX;
      const phy = ((wy - oy0 + gcamY) % periodY + periodY) % periodY;
      phase = `|${phx.toFixed(1)},${phy.toFixed(1)}`;
    }
  }
  const washKey = `${t}|${mask}|${zoom.toFixed(3)}|${cw}x${ch}${phase}`;
  const hit = washSpriteCache.get(washKey);
  if (hit) {
    ctx.drawImage(hit, ox0, oy0);
    return;
  }
  if (!scratch) scratch = document.createElement("canvas");
  if (scratch.width < cw || scratch.height < ch) {
    scratch.width = Math.max(scratch.width, cw);
    scratch.height = Math.max(scratch.height, ch);
  }
  const g = scratch.getContext("2d");
  if (!g) return;
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalCompositeOperation = "source-over";
  g.clearRect(0, 0, cw, ch);
  const ox = px - cw / 2;
  const oy = py + H / 2 - ch / 2;
  g.save();
  g.translate(-ox, -oy);
  if (t === "water" || t === "road") {
    const img = sheet(t === "water" ? "/game/water.png" : "/game/pbr/ruined_cobble.webp");
    const p = img ? patternFor(g, img) : null;
    g.globalAlpha = t === "water" ? 0.7 : 0.55;
    g.fillStyle = p ?? wash;
    g.fillRect(ox, oy, cw, ch);
    g.globalAlpha = 1;
  }
  g.fillStyle = wash;
  g.fillRect(ox, oy, cw, ch);
  g.restore();
  // 4 Dreiecks-Sektoren (Zentrum -> Kante): gleiches Terrain -> volle Deckung bis zur Kante, anderes -> weicher Auslauf
  g.globalCompositeOperation = "destination-in";
  const cx = cw / 2;
  const cy = ch / 2;
  const hw = W / 2 + 1.1;
  const hh = H / 2 + 0.55;
  const top: [number, number] = [cx, cy - hh];
  const right: [number, number] = [cx + hw, cy];
  const bottom: [number, number] = [cx, cy + hh];
  const left: [number, number] = [cx - hw, cy];
  const sect: [number, number, [number, number], [number, number], number, number][] = [
    [x, y - 1, top, right, 0, -1],
    [x + 1, y, right, bottom, 1, 0],
    [x, y + 1, bottom, left, 0, 1],
    [x - 1, y, left, top, -1, 0],
  ];
  for (const [nx, ny, a, b, dx, dy] of sect) {
    const inside = nx >= 0 && ny >= 0 && nx < game.w && ny < game.h;
    const same = inside && terrainAt(game, nx, ny) === t;
    const sx = (dx - dy) * W * 0.5;
    const sy = (dx + dy) * H * 0.5;
    const len = Math.hypot(sx, sy) || 1;
    const grd = g.createLinearGradient(cx, cy, cx + (sx / len) * len * (same ? 1.3 : 1), cy + (sy / len) * len * (same ? 1.3 : 1));
    grd.addColorStop(0, "rgba(0,0,0,1)");
    grd.addColorStop(same ? 0.99 : 0.3, "rgba(0,0,0,1)");
    grd.addColorStop(1, same ? "rgba(0,0,0,1)" : "rgba(0,0,0,0)");
    g.fillStyle = grd;
    g.beginPath();
    g.moveTo(cx, cy);
    g.lineTo(a[0], a[1]);
    g.lineTo(b[0], b[1]);
    g.closePath();
    g.fill();
  }
  g.globalCompositeOperation = "source-over";
  const cached = document.createElement("canvas");
  cached.width = cw;
  cached.height = ch;
  const cc = cached.getContext("2d");
  if (cc) {
    cc.drawImage(scratch, 0, 0, cw, ch, 0, 0, cw, ch);
    washSpriteCache.set(washKey, cached);
  }
  ctx.drawImage(cached, ox, oy);
}

interface BlitOpts {
  breath?: number;
  lean?: number;
  flipX?: 1 | -1;
  noShadow?: boolean;
  stepLift?: number;
  footAnchorY?: number;
}

// Track persistent hero facing on Overworld so the horse faces its travel direction smoothly
const heroLastFacing: Record<number, 1 | -1> = { 0: 1, 1: -1 };

function blit(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  footX: number,
  footY: number,
  height: number,
  opts?: BlitOpts,
) {
  const scale = height / Math.max(1, img.naturalHeight);
  const w = img.naturalWidth * scale;
  const metrics = getSpriteMetrics(img);
  if (!opts?.noShadow) {
    drawContactShadow(ctx, footX, footY, w, height, metrics);
  }
  const breath = opts?.breath ?? 0;
  const lean = opts?.lean ?? 0;
  const flipX = opts?.flipX ?? 1;
  const stepLift = opts?.stepLift ?? 0;
  const footAnchorY = opts?.footAnchorY ?? metrics.footAnchorY;
  if (breath !== 0 || lean !== 0 || flipX !== 1 || stepLift !== 0) {
    ctx.save();
    ctx.translate(footX, footY - stepLift);
    if (lean !== 0) ctx.rotate(lean);
    ctx.scale(flipX * (1 - breath * 0.5), 1 + breath);
    ctx.drawImage(img, -w / 2, -height * footAnchorY, w, height);
    ctx.restore();
  } else {
    ctx.drawImage(img, footX - w / 2, footY - height * footAnchorY, w, height);
  }
}


function siteIconSrc(kind: NonNullable<Game["sites"]>[number]["kind"]): string {
  if (kind === "watchtower" || kind === "wonder") return "/game/peak.png";
  if (kind === "shrine" || kind === "well") return "/game/flowers.png";
  return kind === "hermit" ? "/game/bush.png" : "/game/boulder.png";
}

function beastSheetId(army: Game["monsters"][number]["army"]): string {
  // Staerkster Stapel der Gruppe bestimmt das Kartenbild.
  let id = "";
  let best = 0;
  for (let i = 0; i < army.length; i++) {
    const s = army[i];
    const u = s.unitId;
    if (u !== "wolf" && u !== "bandit" && u !== "ogre" && u !== "wyrm") continue;
    const p = s.count * UNITS[u].health;
    if (p > best) { best = p; id = u; }
  }
  if (id === "wyrm") return "wyrm";
  if (id === "ogre") return "ogre";
  if (id === "bandit") return "bandit";
  return "wolf";
}


function paintWall(ctx: CanvasRenderingContext2D, pts: [number, number][], src: string, tint: string) {
  const img = sheet(src);
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath();
  ctx.clip();
  const minX = Math.min(...pts.map((p) => p[0]));
  const maxX = Math.max(...pts.map((p) => p[0]));
  const minY = Math.min(...pts.map((p) => p[1]));
  const maxY = Math.max(...pts.map((p) => p[1]));
  if (img) ctx.drawImage(img, minX, minY, Math.max(1, maxX - minX), Math.max(1, maxY - minY));
  else {
    ctx.fillStyle = "#5a4030";
    ctx.fillRect(minX, minY, maxX - minX, maxY - minY);
  }
  ctx.fillStyle = tint;
  ctx.fillRect(minX - 2, minY - 2, maxX - minX + 4, maxY - minY + 4);
  ctx.restore();
}

function drawWalls(ctx: CanvasRenderingContext2D, game: Game, x: number, y: number, px: number, py: number, lift: number, t: Terrain) {
  // Only draw subtle rocky/earthen bank against explored water or mountain ridges — never a floating island slab
  const swExp = y + 1 < game.h && explored(game, x, y + 1);
  const seExp = x + 1 < game.w && explored(game, x + 1, y);
  const sw = swExp ? liftOf(terrainAt(game, x, y + 1)) : lift;
  const se = seExp ? liftOf(terrainAt(game, x + 1, y)) : lift;
  if (lift <= sw && lift <= se) return;
  const src = t === "mountain" ? "/game/pbr/basalt_stone.webp" : "/game/pbr/ruined_cobble.webp";
  const left = t === "mountain" ? "rgba(22,18,14,0.48)" : "rgba(62,48,30,0.48)";
  const right = t === "mountain" ? "rgba(34,28,22,0.26)" : "rgba(82,66,42,0.34)";
  if (lift > sw) {
    paintWall(
      ctx,
      [
        [px - tw() / 2, py + th() / 2 - lift],
        [px, py + th() - lift],
        [px, py + th() - sw],
        [px - tw() / 2, py + th() / 2 - sw],
      ],
      src,
      left,
    );
  }
  if (lift > se) {
    paintWall(
      ctx,
      [
        [px, py + th() - lift],
        [px + tw() / 2, py + th() / 2 - lift],
        [px + tw() / 2, py + th() / 2 - se],
        [px, py + th() - se],
      ],
      src,
      right,
    );
  }
}

function drawTop(
  ctx: CanvasRenderingContext2D,
  game: Game,
  x: number,
  y: number,
  px: number,
  py: number,
  t: Terrain,
  scroll: number,
) {
  paintBase(ctx, px, py, game.biome);
  paintTerrainWash(ctx, game, x, y, px, py, t);
  if (zoom >= 0.5) {
    const hw = tw() / 2;
    const hh = th() / 2;
    const myLift = liftOf(t);
    const nT = y > 0 ? terrainAt(game, x, y - 1) : t;
    const wT = x > 0 ? terrainAt(game, x - 1, y) : t;
    const sLift = y + 1 < game.h ? liftOf(terrainAt(game, x, y + 1)) : myLift;
    const eLift = x + 1 < game.w ? liftOf(terrainAt(game, x + 1, y)) : myLift;
    const nLift = liftOf(nT);
    const wLift = liftOf(wT);

    // Relief cast shadow from taller N / W neighbors + cliff rim light toward lower S / E
    if (nLift > myLift || wLift > myLift) {
      ctx.strokeStyle = "rgba(6, 4, 10, 0.36)";
      ctx.lineWidth = 4;
      ctx.beginPath();
      if (wLift > myLift) { ctx.moveTo(px - hw, py + hh); ctx.lineTo(px, py); }
      if (nLift > myLift) { ctx.moveTo(px, py); ctx.lineTo(px + hw, py + hh); }
      ctx.stroke();
    }
    if (myLift > sLift || myLift > eLift) {
      ctx.strokeStyle = "rgba(255, 232, 188, 0.28)";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      if (myLift > sLift) { ctx.moveTo(px - hw, py + hh); ctx.lineTo(px, py + th()); }
      if (myLift > eLift) { ctx.moveTo(px, py + th()); ctx.lineTo(px + hw, py + hh); }
      ctx.stroke();
    }

    if (showGrid) {
      ctx.strokeStyle = t === "water" ? "rgba(148, 198, 224, 0.12)" : "rgba(255, 236, 198, 0.08)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(px - hw, py + hh);
      ctx.lineTo(px, py);
      ctx.lineTo(px + hw, py + hh);
      ctx.stroke();
      ctx.strokeStyle = "rgba(4, 2, 6, 0.22)";
      ctx.beginPath();
      ctx.moveTo(px - hw, py + hh);
      ctx.lineTo(px, py + th());
      ctx.lineTo(px + hw, py + hh);
      ctx.stroke();
    }
  }
  if (t === "grass" && zoom >= 0.65) {
    const h = hash(x, y);
    // Subtle sunlit hillside / golden meadow undulation
    if (h % 5 === 0) {
      const sunG = ctx.createRadialGradient(px, py + th() * 0.46, 2, px, py + th() * 0.46, tw() * 0.46);
      sunG.addColorStop(0, "rgba(232, 198, 102, 0.14)");
      sunG.addColorStop(1, "rgba(232, 198, 102, 0)");
      ctx.fillStyle = sunG;
      ctx.beginPath();
      ctx.ellipse(px, py + th() * 0.46, tw() * 0.46, th() * 0.42, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (h % 7 === 0) {
      // Soft mossy hollow shade
      const shG = ctx.createRadialGradient(px, py + th() * 0.52, 2, px, py + th() * 0.52, tw() * 0.42);
      shG.addColorStop(0, "rgba(24, 38, 18, 0.13)");
      shG.addColorStop(1, "rgba(24, 38, 18, 0)");
      ctx.fillStyle = shG;
      ctx.beginPath();
      ctx.ellipse(px, py + th() * 0.52, tw() * 0.42, th() * 0.36, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    // Delicate wildflower flecks
    if (h % 4 === 1) {
      for (let f = 0; f < 4; f++) {
        const fh = hash(x + f * 13, y + f * 7);
        const fx = px + ((fh % 27) - 13) * zoom * 1.4;
        const fy = py + th() * 0.5 + (((fh >> 5) % 15) - 7) * zoom;
        ctx.fillStyle = f % 2 === 0 ? "rgba(246, 232, 168, 0.68)" : "rgba(235, 226, 206, 0.58)";
        ctx.beginPath();
        ctx.arc(fx, fy, 1.2 * zoom, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  if (t === "water") {
    const phase = (scroll * 0.11 + x * 0.8 + y * 1.1) % (Math.PI * 2);
    const wave = 0.24 + 0.14 * Math.sin(phase);
    // Flowing sunlit ripples
    ctx.strokeStyle = `rgba(210, 238, 250, ${wave.toFixed(2)})`;
    ctx.lineWidth = 1.6 * zoom;
    ctx.beginPath();
    const wy = py + th() * 0.46 + Math.sin(phase) * 2;
    ctx.moveTo(px - tw() * 0.22, wy);
    ctx.quadraticCurveTo(px, wy - 2.6 * zoom, px + tw() * 0.22, wy);
    ctx.stroke();
    ctx.strokeStyle = `rgba(245, 228, 178, ${(wave * 0.42).toFixed(2)})`;
    ctx.lineWidth = 1.1 * zoom;
    ctx.beginPath();
    ctx.moveTo(px - tw() * 0.1, wy + 5 * zoom);
    ctx.quadraticCurveTo(px + tw() * 0.04, wy + 3.5 * zoom, px + tw() * 0.16, wy + 5 * zoom);
    ctx.stroke();

    // Pebbled shoreline & reeds wherever water borders land
    const nLand = y > 0 && terrainAt(game, x, y - 1) !== "water";
    const wLand = x > 0 && terrainAt(game, x - 1, y) !== "water";
    if (nLand || wLand) {
      ctx.strokeStyle = "rgba(182, 162, 118, 0.55)";
      ctx.lineWidth = 3.2 * zoom;
      ctx.beginPath();
      if (wLand) { ctx.moveTo(px - tw() * 0.48, py + th() * 0.48); ctx.lineTo(px, py + th() * 0.04); }
      if (nLand) { ctx.moveTo(px, py + th() * 0.04); ctx.lineTo(px + tw() * 0.48, py + th() * 0.48); }
      ctx.stroke();
      // Subtle reed tufts along bank
      ctx.strokeStyle = "rgba(56, 78, 36, 0.72)";
      ctx.lineWidth = 1.3 * zoom;
      for (let r = 0; r < 3; r++) {
        const rx = px + (wLand ? -tw() * (0.14 + r * 0.09) : tw() * (0.12 + r * 0.09));
        const ry = py + th() * (0.16 + r * 0.08);
        ctx.beginPath();
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx - 1.5 * zoom, ry - 5.5 * zoom);
        ctx.moveTo(rx + 2 * zoom, ry + 1);
        ctx.lineTo(rx + 3 * zoom, ry - 4.5 * zoom);
        ctx.stroke();
      }
    }
  } else {
    if (showGrid) {
      ctx.strokeStyle = t === "road" ? "rgba(240, 212, 152, 0.22)" : "rgba(255, 244, 214, 0.07)";
      ctx.lineWidth = 1;
      diamond(ctx, px, py);
      ctx.stroke();
    }
  }
}

interface EntityIndex {
  townMap: Map<number, Game["towns"][number]>;
  mineMap: Map<number, Game["mines"][number]>;
  monsterMap: Map<number, Game["monsters"][number]>;
  chestMap: Map<number, Game["chests"][number]>;
  siteMap: Map<number, NonNullable<Game["sites"]>[number]>;
  eventSiteMap: Map<number, NonNullable<Game["eventSites"]>[number]>;
  merchantMap: Map<number, NonNullable<Game["merchants"]>[number]>;
  scarMap: Map<number, NonNullable<Game["scars"]>[number]>;
  clearing: Uint8Array;
}

const indexCache = new WeakMap<Game, EntityIndex>();
// Lichtung vor Kartenobjekten: Objektfeld und die davor liegenden Felder bleiben baumfrei.
const CLEARING_TILES = [0, 0, 1, 0, 0, 1, 1, 1, 2, 1, 1, 2];
function markClearing(game: Game, mask: Uint8Array, x: number, y: number) {
  for (let i = 0; i < CLEARING_TILES.length; i += 2) {
    const cx = x + CLEARING_TILES[i], cy = y + CLEARING_TILES[i + 1];
    if (cx >= 0 && cy >= 0 && cx < game.w && cy < game.h) mask[cy * game.w + cx] = 1;
  }
}

function getEntityIndex(game: Game): EntityIndex {
  const hit = indexCache.get(game);
  if (hit) return hit;
  const W = game.w;
  const townMap = new Map<number, Game["towns"][number]>();
  for (const tn of game.towns) townMap.set(tn.y * W + tn.x, tn);
  const mineMap = new Map<number, Game["mines"][number]>();
  for (const m of game.mines) mineMap.set(m.y * W + m.x, m);
  const monsterMap = new Map<number, Game["monsters"][number]>();
  for (const m of game.monsters) monsterMap.set(m.y * W + m.x, m);
  const chestMap = new Map<number, Game["chests"][number]>();
  for (const ch of game.chests) chestMap.set(ch.y * W + ch.x, ch);
  const siteMap = new Map<number, NonNullable<Game["sites"]>[number]>();
  if (game.sites) {
    for (const s of game.sites) {
      if (!s.used) siteMap.set(s.y * W + s.x, s);
    }
  }
  const eventSiteMap = new Map<number, NonNullable<Game["eventSites"]>[number]>();
  for (const ev of game.eventSites ?? []) eventSiteMap.set(ev.y * W + ev.x, ev);
  const scarMap = new Map<number, NonNullable<Game["scars"]>[number]>();
  for (const sc of game.scars ?? []) scarMap.set(sc.y * W + sc.x, sc);
  const merchantMap = new Map<number, NonNullable<Game["merchants"]>[number]>();
  for (const m of game.merchants ?? []) merchantMap.set(m.y * W + m.x, m);
  const clearing = new Uint8Array(W * game.h);
  for (const m of game.mines) {
    const s = inSight(game, m.x, m.y) ? mineShiftSide(game, m.x, m.y) : 0;
    markClearing(game, clearing, m.x + s, m.y - s);
  }
  for (const m of game.monsters) if (inSight(game, m.x, m.y)) markClearing(game, clearing, m.x, m.y);
  for (const ch of game.chests) if (inSight(game, ch.x, ch.y)) markClearing(game, clearing, ch.x, ch.y);
  if (game.sites) for (const s of game.sites) if (!s.used) markClearing(game, clearing, s.x, s.y);
  if (game.eventSites) for (const ev of game.eventSites) if (!ev.visited) markClearing(game, clearing, ev.x, ev.y);
  const idx = { townMap, mineMap, monsterMap, chestMap, siteMap, eventSiteMap, merchantMap, scarMap, clearing };
  indexCache.set(game, idx);
  return idx;
}

type LerpPos = { x: number; y: number };
const visualLerp = new Map<string, LerpPos>();
let lastLerpTime = 0;

// GB-83 A1: Helden laufen Wegpunkt fuer Wegpunkt ueber den echten Pfad (Ease-in/out), kein Luftlinien-Schnitt.
const heroTracks = new Map<string, WalkTrack>();
let heroTrackTurn: number | null = null;
let heroTrackGameKey: string | null = null;
let reducedMotionCache: boolean | null = null;
function prefersReducedMotion(): boolean {
  if (reducedMotionCache === null) {
    reducedMotionCache =
      typeof window !== "undefined" && typeof window.matchMedia === "function"
        ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
        : false;
  }
  return reducedMotionCache;
}

let heroTrackPreStepped = false;
const heroTrackPreSteppedSide = [false, false];
const heroDrawTileX = [0, 0];
const heroDrawTileY = [0, 0];
let liftSampleGame: Game | null = null;
let liftSampleW = 1;
let liftSampleH = 1;
function sampleTileLiftBound(gx: number, gy: number): number {
  return liftOf(terrainAt(liftSampleGame!, Math.max(0, Math.min(liftSampleW - 1, gx)), Math.max(0, Math.min(liftSampleH - 1, gy))));
}

function smoothHeroPos(key: string, i: number, game: Game, _drawX: number, _drawY: number, dt: number): WalkTrack {
  const pl = game.players[i];
  const tx = pl.hero.x;
  const ty = pl.hero.y;
  let tr = heroTracks.get(key);
  const gameKey = `${game.seed}|${game.players.length}`;
  let reset = false;
  if (!tr || heroTrackGameKey !== gameKey) {
    tr = createWalkTrack(tx, ty);
    heroTracks.set(key, tr);
    reset = true;
    heroTrackPreSteppedSide[i] = false;
  }
  if (heroTrackGameKey !== gameKey) {
    heroTrackGameKey = gameKey;
    heroTrackTurn = game.turn;
  }
  if (heroTrackPreSteppedSide[i]) {
    heroTrackPreSteppedSide[i] = false;
    return tr;
  }
  let playerSwitched = false;
  if (i === game.turn) {
    playerSwitched = heroTrackTurn !== null && heroTrackTurn !== game.turn;
    heroTrackTurn = game.turn;
  }
  const lm = game.lastMove;
  const mine = Boolean(lm && lm.side === i);
  const seq = mine ? lm!.seq : tr.seq;
  let path: WalkPoint[] | null = null;
  if (mine && lm!.to.x === tx && lm!.to.y === ty) path = heroWalkFor(lm!.seq, lm!.side);
  const loaded = tr.seen && mine && seq < tr.seq;
  if (reset || loaded) tr.seen = false;
  advanceWalkTrack(
    tr,
    { x: tx, y: ty, seq, path, playerSwitched, reducedMotion: prefersReducedMotion() },
    Math.min(HERO_WALK_DT_CAP, Math.max(0, dt)),
  );
  if (i === game.turn) setHeroDisplayPos(tr.x, tr.y, walkTrackMoving(tr));
  return tr;
}

/** GB-92: Helden-Tracks einmal pro Frame VOR Kamera-Follow & renderWorld fortschreiben (0-Frame-Lag, 150ms dt-Cap). */
export function stepHeroWalkTracks(game: Game, dt: number): void {
  if (game.mode === "title") return;
  const walkDt = Math.min(HERO_WALK_DT_CAP, Math.max(0, dt));
  for (let i = 0; i < game.players.length; i++) {
    heroTrackPreSteppedSide[i] = false;
    smoothHeroPos(`hero-${i}`, i, game, game.players[i].hero.x, game.players[i].hero.y, walkDt);
    heroTrackPreSteppedSide[i] = true;
  }
  heroTrackPreStepped = true;
}

function smoothPos(key: string, tx: number, ty: number, dt: number): LerpPos {
  let cur = visualLerp.get(key);
  if (!cur) {
    cur = { x: tx, y: ty };
    visualLerp.set(key, cur);
    return cur;
  }
  const dx = tx - cur.x;
  const dy = ty - cur.y;
  if (Math.abs(dx) + Math.abs(dy) > 7) {
    cur.x = tx;
    cur.y = ty;
    return cur;
  }
  const dist = Math.hypot(dx, dy);
  const step = Math.min(dist, Math.max(0.015, dt * 3.6));
  if (dist > 0.0001) {
    cur.x += (dx / dist) * step;
    cur.y += (dy / dist) * step;
  }
  if (Math.abs(tx - cur.x) < 0.008) cur.x = tx;
  if (Math.abs(ty - cur.y) < 0.008) cur.y = ty;
  return cur;
}

const AMBIENT_COUNT = 22;
const ambX = new Float32Array(AMBIENT_COUNT);
const ambY = new Float32Array(AMBIENT_COUNT);
const ambVx = new Float32Array(AMBIENT_COUNT);
const ambVy = new Float32Array(AMBIENT_COUNT);
const ambSize = new Float32Array(AMBIENT_COUNT);
const ambKind = new Uint8Array(AMBIENT_COUNT);
for (let i = 0; i < AMBIENT_COUNT; i++) {
  ambX[i] = ((i * 73 + 17) % 100) / 100;
  ambY[i] = ((i * 41 + 31) % 100) / 100;
  ambVx[i] = 0.006 + (i % 5) * 0.0025;
  ambVy[i] = -0.008 - (i % 4) * 0.003;
  ambSize[i] = 1.2 + (i % 3) * 0.85;
  ambKind[i] = i % 3;
}


function drawHeroLookOverlay(ctx: CanvasRenderingContext2D, look: HeroLook, cx: number, foot: number, bh: number, face: number, moving: boolean) {
  ctx.save();
  ctx.globalAlpha = 0.9;
  ctx.fillStyle = look.cloak;
  ctx.beginPath();
  ctx.moveTo(cx - face * bh * 0.05, foot - bh * 0.66);
  ctx.lineTo(cx - face * bh * (moving ? 0.44 : 0.3), foot - bh * 0.04);
  ctx.lineTo(cx - face * bh * 0.02, foot - bh * 0.06);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawHeroLookFront(ctx: CanvasRenderingContext2D, look: HeroLook, cx: number, foot: number, bh: number) {
  ctx.save();
  ctx.globalAlpha = 0.45;
  ctx.fillStyle = look.armor;
  ctx.fillRect(cx - bh * 0.14, foot - bh * 0.58, bh * 0.28, bh * 0.24);
  ctx.globalAlpha = 0.96;
  const helm = look.helm;
  if (helm !== "ohne") {
    ctx.fillStyle = helm === "krone" ? "#e2b84a" : helm === "kapuze" ? look.cloak : look.armor;
    ctx.fillRect(cx - bh * 0.11, foot - bh * (helm === "krone" ? 0.9 : 0.86), bh * 0.22, bh * (helm === "krone" ? 0.07 : 0.12));
  }
  ctx.restore();
}

// Continuous winding cobblestone/dirt roads + castle courtyard aprons + arched stone bridges
function drawContinuousRoadPass(
  ctx: CanvasRenderingContext2D,
  game: Game,
  cam: { x: number; y: number },
  minX: number,
  maxX: number,
  minY: number,
  maxY: number,
  townMap: Map<number, Game["towns"][number]>,
  mineMap: Map<number, Game["mines"][number]>,
) {
  const W = game.w;
  const H = game.h;
  const isRoadNode = (x: number, y: number) => {
    if (x < 0 || y < 0 || x >= W || y >= H) return false;
    if (!explored(game, x, y)) return false;
    const t = terrainAt(game, x, y);
    return t === "road" || townMap.has(y * W + x);
  };
  const centerOf = (x: number, y: number) => {
    const p = iso(x, y, cam);
    const lift = liftOf(terrainAt(game, x, y));
    return { x: p.x, y: p.y - lift + th() * 0.5 };
  };

  type Seg = { ax: number; ay: number; bx: number; by: number; mx: number; my: number; bridge: boolean; trail?: boolean };
  const segs: Seg[] = [];

  for (let y = minY; y <= maxY; y++) {
    for (let x = minX; x <= maxX; x++) {
      if (!isRoadNode(x, y)) continue;
      const a = centerOf(x, y);
      // Connect to E (x+1,y) and S (x,y+1) so each edge is drawn once
      const dirs: [number, number][] = [[1, 0], [0, 1], [1, 1], [1, -1]];
      for (const [dx, dy] of dirs) {
        const nx = x + dx;
        const ny = y + dy;
        if (!isRoadNode(nx, ny)) continue;
        // Skip diagonal if cardinal neighbors already bridge it
        if (dx !== 0 && dy !== 0 && (isRoadNode(x + dx, y) || isRoadNode(x, y + dy))) continue;
        const b = centerOf(nx, ny);
        const wobble = ((hash(x * 3 + nx, y * 5 + ny) % 11) - 5) * zoom * 1.15;
        const perpX = -(b.y - a.y);
        const perpY = b.x - a.x;
        const plen = Math.hypot(perpX, perpY) || 1;
        const mx = (a.x + b.x) * 0.5 + (perpX / plen) * wobble;
        const my = (a.y + b.y) * 0.5 + (perpY / plen) * wobble;
        const nearWater =
          (x > 0 && terrainAt(game, x - 1, y) === "water") ||
          (x + 1 < W && terrainAt(game, x + 1, y) === "water") ||
          (y > 0 && terrainAt(game, x, y - 1) === "water") ||
          (y + 1 < H && terrainAt(game, x, y + 1) === "water");
        segs.push({ ax: a.x, ay: a.y, bx: b.x, by: b.y, mx, my, bridge: nearWater });
      }
      // Subtle worn dirt footpath from town to nearby mines (within 3 tiles)
      if (townMap.has(y * W + x)) {
        for (let my = Math.max(0, y - 3); my <= Math.min(H - 1, y + 3); my++) {
          for (let mx = Math.max(0, x - 3); mx <= Math.min(W - 1, x + 3); mx++) {
            if (!explored(game, mx, my)) continue;
            if (!mineMap.has(my * W + mx)) continue;
            const b = centerOf(mx, my);
            segs.push({
              ax: a.x,
              ay: a.y + th() * 0.12,
              bx: b.x,
              by: b.y,
              mx: (a.x + b.x) * 0.5 + 8 * zoom,
              my: (a.y + b.y) * 0.5 + 4 * zoom,
              bridge: false,
              trail: true,
            });
          }
        }
      }
    }
  }

  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  const cobbleImg = sheet("/game/pbr/ruined_cobble.webp");
  const cobblePat = cobbleImg ? patternFor(ctx, cobbleImg) : null;

  // Layer 1: Wide soft mossy-earth verge blending into meadow
  for (const s of segs) {
    ctx.strokeStyle = s.trail ? "rgba(86, 68, 40, 0.24)" : "rgba(74, 58, 34, 0.44)";
    ctx.lineWidth = th() * (s.trail ? 0.3 : 0.76);
    ctx.beginPath();
    ctx.moveTo(s.ax, s.ay);
    ctx.quadraticCurveTo(s.mx, s.my, s.bx, s.by);
    ctx.stroke();
  }
  // Layer 2: Warm packed dirt shoulder
  for (const s of segs) {
    ctx.strokeStyle = s.trail ? "rgba(142, 114, 72, 0.42)" : "rgba(148, 120, 78, 0.82)";
    ctx.lineWidth = th() * (s.trail ? 0.16 : 0.52);
    ctx.beginPath();
    ctx.moveTo(s.ax, s.ay);
    ctx.quadraticCurveTo(s.mx, s.my, s.bx, s.by);
    ctx.stroke();
  }
  // Layer 3: Textured cobblestone paving (world-locked cobble pattern + warm sunlit stones)
  for (const s of segs) {
    if (s.trail) continue;
    ctx.strokeStyle = cobblePat ?? "rgba(176, 154, 116, 0.88)";
    ctx.lineWidth = th() * 0.38;
    ctx.beginPath();
    ctx.moveTo(s.ax, s.ay);
    ctx.quadraticCurveTo(s.mx, s.my, s.bx, s.by);
    ctx.stroke();

    // Warm sunlit wash over cobblestone so it harmonizes with golden-hour meadow
    ctx.strokeStyle = "rgba(196, 168, 118, 0.34)";
    ctx.lineWidth = th() * 0.34;
    ctx.beginPath();
    ctx.moveTo(s.ax, s.ay);
    ctx.quadraticCurveTo(s.mx, s.my, s.bx, s.by);
    ctx.stroke();

    // Hand-placed irregular cobblestone highlights along the path
    const steps = 6;
    for (let k = 1; k < steps; k++) {
      const u = k / steps;
      const inv = 1 - u;
      const sx = inv * inv * s.ax + 2 * inv * u * s.mx + u * u * s.bx;
      const sy = inv * inv * s.ay + 2 * inv * u * s.my + u * u * s.by;
      const j = ((k * 37) % 7) - 3;
      ctx.fillStyle = k % 2 === 0 ? "rgba(218, 198, 156, 0.45)" : "rgba(72, 58, 40, 0.34)";
      ctx.beginPath();
      ctx.ellipse(sx + j * zoom * 1.4, sy + (j % 3) * zoom, 3.6 * zoom, 2.1 * zoom, 0.25, 0, Math.PI * 2);
      ctx.fill();
    }

    // Arched stone bridge parapets where road borders water
    if (s.bridge) {
      const dx = s.bx - s.ax;
      const dy = s.by - s.ay;
      const len = Math.hypot(dx, dy) || 1;
      const nx = (-dy / len) * th() * 0.24;
      const ny = (dx / len) * th() * 0.24;
      ctx.strokeStyle = "#5c5346";
      ctx.lineWidth = 3.2 * zoom;
      ctx.beginPath();
      ctx.moveTo(s.ax + nx, s.ay + ny);
      ctx.quadraticCurveTo(s.mx + nx, s.my + ny - 3 * zoom, s.bx + nx, s.by + ny);
      ctx.moveTo(s.ax - nx, s.ay - ny);
      ctx.quadraticCurveTo(s.mx - nx, s.my - ny - 3 * zoom, s.bx - nx, s.by - ny);
      ctx.stroke();
      ctx.strokeStyle = "#c8bca4";
      ctx.lineWidth = 1.4 * zoom;
      ctx.beginPath();
      ctx.moveTo(s.ax + nx, s.ay + ny - 1);
      ctx.quadraticCurveTo(s.mx + nx, s.my + ny - 4 * zoom, s.bx + nx, s.by + ny - 1);
      ctx.stroke();
    }
  }

  // Cobblestone courtyard apron in front of every explored castle gatehouse
  for (const town of game.towns) {
    if (town.x < minX || town.x > maxX || town.y < minY || town.y > maxY) continue;
    if (!explored(game, town.x, town.y)) continue;
    const c = centerOf(town.x, town.y);
    const cg = ctx.createRadialGradient(c.x, c.y + th() * 0.2, 4, c.x, c.y + th() * 0.2, tw() * 0.72);
    cg.addColorStop(0, "rgba(196, 174, 132, 0.85)");
    cg.addColorStop(0.55, "rgba(156, 130, 88, 0.52)");
    cg.addColorStop(1, "rgba(120, 98, 62, 0)");
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.ellipse(c.x, c.y + th() * 0.22, tw() * 0.72, th() * 0.58, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}


// ── M5: Nahtloser, malerischer Nebel ueber unerkundeten (und verschleierten) Feldern ──
// Statt jede unerkundete Kachel als Raute zu fuellen, wird eine kleine Maske gebaut,
// weichgezeichnet und als ein einziger Nebelschleier ueber die Welt gelegt.
const FOG_SCALE = 0.25;
let fogMask: HTMLCanvasElement | null = null;
let fogMaskCtx: CanvasRenderingContext2D | null = null;
let fogTint: HTMLCanvasElement | null = null;
let fogTintCtx: CanvasRenderingContext2D | null = null;
let fogBoost: HTMLCanvasElement | null = null;
let fogBoostCtx: CanvasRenderingContext2D | null = null;

function ensureFogCanvas(
  canvas: HTMLCanvasElement | null,
  ctx: CanvasRenderingContext2D | null,
  w: number,
  h: number,
): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D | null } {
  if (!canvas) canvas = document.createElement("canvas");
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w;
    canvas.height = h;
    ctx = canvas.getContext("2d");
  }
  if (!ctx) ctx = canvas.getContext("2d");
  return { canvas, ctx };
}

let fogBuildOnly = false;
let fogOverlayReady = false;

function drawSeamlessFogPass(
  ctx: CanvasRenderingContext2D,
  game: Game,
  cam: { x: number; y: number },
  viewW: number,
  viewH: number,
  minX: number,
  maxX: number,
  minY: number,
  maxY: number,
) {
  if (typeof document === "undefined") return;
  const pad = worldLayer === "static" ? STATIC_PAD : 0;
  const mw = Math.max(2, Math.ceil((viewW + pad * 2) * FOG_SCALE));
  const mh = Math.max(2, Math.ceil((viewH + pad * 2) * FOG_SCALE));
  const m = ensureFogCanvas(fogMask, fogMaskCtx, mw, mh);
  fogMask = m.canvas;
  fogMaskCtx = m.ctx;
  const t = ensureFogCanvas(fogTint, fogTintCtx, mw, mh);
  fogTint = t.canvas;
  fogTintCtx = t.ctx;
  if (!fogMaskCtx || !fogTintCtx) return;

  const mc = fogMaskCtx;
  mc.setTransform(1, 0, 0, 1, 0, 0);
  mc.globalCompositeOperation = "source-over";
  mc.clearRect(0, 0, mw, mh);
  // Alles ausserhalb der Karte gilt als unerkannter Nebel.
  mc.fillStyle = "#ffffff";
  mc.fillRect(0, 0, mw, mh);
  mc.setTransform(FOG_SCALE, 0, 0, FOG_SCALE, pad * FOG_SCALE, pad * FOG_SCALE);

  const W = game.w;
  const H = game.h;
  const hw = tw() * 0.5 + 1.5;
  const hh = th() * 0.5 + 1.0;
  // Kartenflaeche freilegen, danach nur Nebel-Felder wieder einzeichnen.
  const corners: Array<[number, number]> = [
    [0, 0],
    [W - 1, 0],
    [W - 1, H - 1],
    [0, H - 1],
  ];
  mc.save();
  mc.globalCompositeOperation = "destination-out";
  mc.beginPath();
  for (let i = 0; i < corners.length; i++) {
    const [cx0, cy0] = corners[i];
    const p = iso(cx0, cy0, cam);
    const px = p.x;
    const py = p.y + th() * 0.5;
    const ox = i === 1 ? hw : i === 3 ? -hw : 0;
    const oy = i === 0 ? -hh : i === 2 ? hh : 0;
    if (i === 0) mc.moveTo(px + ox, py + oy);
    else mc.lineTo(px + ox, py + oy);
  }
  mc.closePath();
  mc.fill();
  mc.restore();

  mc.fillStyle = "#ffffff";
  const x0 = Math.max(0, minX - 4);
  const x1 = Math.min(W - 1, maxX + 4);
  const y0 = Math.max(0, minY - 4);
  const y1 = Math.min(H - 1, maxY + 4);
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const seen = explored(game, x, y);
      const live = seen && inSight(game, x, y);
      if (live) continue;
      // GB-91: Schleier (erkundet, aber nicht sichtbar) nicht hier mit Alpha 0.42 einzeichnen.
      // Ueberlappende Ellipsen addieren die Deckkraft, und der spaetere Boost macht daraus
      // deckenden schwarzen Nebel ueber bereits erkundetem Boden (diagonaler Streifen nach Heldenzug).
      if (seen) continue;
      const p = iso(x, y, cam);
      const cy = p.y + th() * 0.5;
      mc.globalAlpha = 1;
      // Weiche Ellipsen statt Rauten: ueberlappen lueckenlos und hinterlassen kein Rauten-Gitter.
      mc.beginPath();
      mc.ellipse(p.x, cy, hw * 1.55, hh * 1.7, 0, 0, Math.PI * 2);
      mc.fill();
    }
  }
  mc.globalAlpha = 1;

  // Weichzeichnen in Maskenaufloesung, dann einfaerben.
  const tc = fogTintCtx;
  tc.setTransform(1, 0, 0, 1, 0, 0);
  tc.globalCompositeOperation = "source-over";
  tc.clearRect(0, 0, mw, mh);
  tc.filter = "blur(7px)";
  tc.drawImage(fogMask, 0, 0);
  tc.filter = "none";
  tc.globalCompositeOperation = "source-in";
  const fogRgb = game.biome === "aschewueste" ? "46, 34, 24" : game.biome === "frostmark" ? "34, 44, 58" : "14, 18, 13";
  tc.fillStyle = `rgb(${fogRgb})`;
  tc.fillRect(0, 0, mw, mh);
  tc.globalCompositeOperation = "source-over";
  // M5: Innenflaeche des Nebels voll deckend machen, damit das Terrain-Rautenmuster nicht durchscheint.
  // Ohne getImageData/putImageData: mehrfaches Uebereinanderlegen hebt hohe Alpha-Werte auf 255,
  // waehrend der weiche Rand erhalten bleibt. Der Pixel-Readback kostete beim Schwenken 90-270 ms.
  {
    const boost = ensureFogCanvas(fogBoost, fogBoostCtx, mw, mh);
    fogBoost = boost.canvas;
    fogBoostCtx = boost.ctx;
    if (fogBoostCtx) {
      const bc = fogBoostCtx;
      bc.setTransform(1, 0, 0, 1, 0, 0);
      bc.globalCompositeOperation = "source-over";
      bc.globalAlpha = 1;
      bc.clearRect(0, 0, mw, mh);
      bc.drawImage(fogTint, 0, 0);
      for (let pass = 0; pass < 3; pass++) bc.drawImage(fogTint, 0, 0);
      tc.clearRect(0, 0, mw, mh);
      tc.drawImage(fogBoost, 0, 0);
    }
  }

  // GB-91: Schleier separat mit voller Deckkraft zeichnen, einmal weichzeichnen und erst danach
  // mit 0.42 auflegen. So bleibt erkundeter, gerade nicht sichtbarer Boden abgedunkelt, aber lesbar.
  {
    const shroud = ensureFogCanvas(fogBoost, fogBoostCtx, mw, mh);
    fogBoost = shroud.canvas;
    fogBoostCtx = shroud.ctx;
    if (fogBoostCtx) {
      const bc = fogBoostCtx;
      bc.setTransform(1, 0, 0, 1, 0, 0);
      bc.globalCompositeOperation = "source-over";
      bc.globalAlpha = 1;
      bc.clearRect(0, 0, mw, mh);
      bc.setTransform(FOG_SCALE, 0, 0, FOG_SCALE, pad * FOG_SCALE, pad * FOG_SCALE);
      bc.fillStyle = "#ffffff";
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          if (!explored(game, x, y) || inSight(game, x, y)) continue;
          const p = iso(x, y, cam);
          const cy = p.y + th() * 0.5;
          bc.beginPath();
          bc.ellipse(p.x, cy, hw * 1.55, hh * 1.7, 0, 0, Math.PI * 2);
          bc.fill();
        }
      }
      bc.setTransform(1, 0, 0, 1, 0, 0);
      // In die Maske zurueckschreiben und weichzeichnen, ohne einen weiteren Canvas anzulegen.
      mc.setTransform(1, 0, 0, 1, 0, 0);
      mc.globalCompositeOperation = "source-over";
      mc.globalAlpha = 1;
      mc.clearRect(0, 0, mw, mh);
      mc.drawImage(fogBoost, 0, 0);
      bc.clearRect(0, 0, mw, mh);
      bc.filter = "blur(7px)";
      bc.drawImage(fogMask, 0, 0);
      bc.filter = "none";
      bc.globalCompositeOperation = "source-in";
      bc.fillStyle = `rgb(${fogRgb})`;
      bc.fillRect(0, 0, mw, mh);
      bc.globalCompositeOperation = "source-over";
      tc.globalAlpha = 0.42;
      tc.drawImage(fogBoost, 0, 0);
      tc.globalAlpha = 1;
    }
  }

  if (fogBuildOnly) {
    fogOverlayReady = true;
    return;
  }
  ctx.save();
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  if (staticBand) {
    ctx.beginPath();
    ctx.rect(-pad, staticBand.y0, viewW + pad * 2, staticBand.y1 - staticBand.y0);
    ctx.clip();
  }
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = "source-over";
  ctx.drawImage(fogTint, -pad, -pad, viewW + pad * 2, viewH + pad * 2);
  ctx.restore();
}

function prepareFogOverlay(
  game: Game,
  cam: { x: number; y: number },
  viewW: number,
  viewH: number,
  minX: number,
  maxX: number,
  minY: number,
  maxY: number,
) {
  if (!fogTintCtx && typeof document === "undefined") return;
  const prev = fogBuildOnly;
  fogBuildOnly = true;
  const sink = fogTintCtx ?? (document.createElement("canvas").getContext("2d") as CanvasRenderingContext2D);
  try {
    drawSeamlessFogPass(sink, game, cam, viewW, viewH, minX, maxX, minY, maxY);
  } finally {
    fogBuildOnly = prev;
  }
}

function drawFogOverlay(
  ctx: CanvasRenderingContext2D,
  viewW: number,
  viewH: number,
  ox: number,
  oy: number,
  dpr: number,
) {
  if (!fogOverlayReady || !fogTint) return;
  ctx.save();
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = "source-over";
  // GB-78: Der Nebel-Overlay wurde fuer die Cache-Kamera (staticCam) gebaut. Bewegt sich die Kamera um
  // (ox, oy) = cam - staticCam, wandert die Welt auf dem Schirm um +(ox, oy) (siehe Cache-Blit oben:
  // Quelle STATIC_PAD - ox). Der Nebel muss deshalb um +(ox, oy) verschoben werden, nicht um -(ox, oy).
  // Mit dem falschen Vorzeichen lief der unerkundete Nebel beim Schwenken doppelt so schnell gegen die
  // Welt und legte sich ueber bereits erkundeten Boden (schwarzer Boden unter Burg/Held/Baeumen).
  ctx.drawImage(fogTint, -STATIC_PAD + ox, -STATIC_PAD + oy, viewW + STATIC_PAD * 2, viewH + STATIC_PAD * 2);
  ctx.restore();
}

// Soft painterly rolling mist along the unexplored frontier (eliminates any straight diamond edge)
function drawFrontierMistPass(
  ctx: CanvasRenderingContext2D,
  game: Game,
  cam: { x: number; y: number },
  viewW: number,
  viewH: number,
  minX: number,
  maxX: number,
  minY: number,
  maxY: number,
  time: number,
) {
  const W = game.w;
  const H = game.h;
  const drift = Math.sin(time / 4800) * 14 * zoom;
  ctx.save();
  for (let y = minY; y <= maxY; y++) {
    for (let x = minX; x <= maxX; x++) {
      if (explored(game, x, y)) continue;
      // Check if near an explored tile
      let nearExp = false;
      for (let dy = -2; dy <= 2 && !nearExp; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          const nx = x + dx;
          const ny = y + dy;
          if (nx >= 0 && ny >= 0 && nx < W && ny < H && explored(game, nx, ny)) {
            nearExp = true;
            break;
          }
        }
      }
      if (!nearExp) continue;
      const p = iso(x, y, cam);
      const lift = 10 * zoom;
      const cx = p.x + ((hash(x, y) % 17) - 8) * zoom + drift * ((hash(x, y) % 3) - 1) * 0.35;
      const cy = p.y - lift + th() * 0.5 + ((hash(y, x) % 13) - 6) * zoom;
      const mistPad = worldLayer === "static" ? STATIC_PAD : 0;
      if (cx < -220 - mistPad || cy < -180 - mistPad || cx > viewW + 220 + mistPad || cy > viewH + 180 + mistPad) continue;
      if (staticBand && (cy < staticBand.y0 - 220 || cy > staticBand.y1 + 220)) continue;
      const rx = tw() * (1.25 + (hash(x + 3, y) % 5) * 0.14);
      const ry = th() * (1.35 + (hash(x, y + 7) % 4) * 0.16);
      const mg = ctx.createRadialGradient(cx, cy, rx * 0.05, cx, cy, rx);
      mg.addColorStop(0, "rgba(32, 38, 26, 0.34)");
      mg.addColorStop(0.48, "rgba(58, 62, 48, 0.18)");
      mg.addColorStop(1, "rgba(20, 24, 18, 0)");
      ctx.fillStyle = mg;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

function renderWorldLayers(
  ctx: CanvasRenderingContext2D,
  viewW: number,
  viewH: number,
  game: Game,
  cam: { x: number; y: number },
  hover: { x: number; y: number } | null,
  reach: Set<string>,
  path: PathNode[],
  time: number,
  options?: { showCanvasMinimap?: boolean },
) {
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = currentGfxQuality === "perf" ? "medium" : "high";
  gcamX = cam.x;
  gcamY = cam.y;
  const bgPad = worldLayer === "static" ? STATIC_PAD : 0;
  if (worldLayer !== "dynamic") {
    ctx.clearRect(-bgPad, -bgPad, viewW + bgPad * 2, viewH + bgPad * 2);
    // M4A: Vollbild-Landschaft statt schwarzem Nichts — Umland in Basis-Terrain, zum Rand hin im Nebel abgedunkelt
    fillPattern(ctx, baseImg(game.biome), -bgPad, -bgPad, viewW + bgPad * 2, viewH + bgPad * 2, "#2c4226");
    ctx.fillStyle = game.biome === "aschewueste" ? "rgba(60, 34, 12, 0.22)" : game.biome === "frostmark" ? "rgba(150, 190, 225, 0.22)" : "rgba(8, 12, 8, 0.16)";
    ctx.fillRect(-bgPad, -bgPad, viewW + bgPad * 2, viewH + bgPad * 2);
  }

  const W = game.w;
  const H = game.h;
  const pathIndexMap = new Map<string, number>();
  for (let pi = 0; pi < path.length; pi++) pathIndexMap.set(`${path[pi].x},${path[pi].y}`, pi);
  const scroll = Math.floor(time / 80);
  const dt = lastLerpTime > 0 ? Math.min(0.08, Math.max(0.004, (time - lastLerpTime) / 1000)) : 0.016;
  lastLerpTime = time;

  const { townMap, mineMap, monsterMap, chestMap, siteMap, eventSiteMap, merchantMap, scarMap, clearing } = getEntityIndex(game);

  const cullPad = worldLayer === "static" ? STATIC_PAD : 0;
  const cTL = fromIso(-180 - cullPad, -260 - cullPad, cam);
  const cTR = fromIso(viewW + 180 + cullPad, -260 - cullPad, cam);
  const cBL = fromIso(-180 - cullPad, viewH + 140 + cullPad, cam);
  const cBR = fromIso(viewW + 180 + cullPad, viewH + 140 + cullPad, cam);
  const minX = Math.max(0, Math.min(cTL.x, cTR.x, cBL.x, cBR.x) - 3);
  const maxX = Math.min(W - 1, Math.max(cTL.x, cTR.x, cBL.x, cBR.x) + 3);
  const minY = Math.max(0, Math.min(cTL.y, cTR.y, cBL.y, cBR.y) - 3);
  const maxY = Math.min(H - 1, Math.max(cTL.y, cTR.y, cBL.y, cBR.y) + 3);

  let drawSumStart = minX + minY;
  let drawSumEnd = maxX + maxY;
  if (worldLayer !== "static" && game.mode !== "title") {
    if (!heroTrackPreStepped) stepHeroWalkTracks(game, dt);
    heroTrackPreStepped = false;
    for (let i = 0; i < game.players.length; i++) {
      const tr = heroTracks.get(i === 0 ? "hero-0" : "hero-1");
      const hx = tr ? tr.x : game.players[i].hero.x;
      const hy = tr ? tr.y : game.players[i].hero.y;
      // Exakte Tiefenordnung: nach allen Tiles mit ox+oy <= floor(hx+hy), vor allen mit ox+oy >= floor(hx+hy)+1
      let targetSum = Math.floor(hx + hy);
      // Randfaelle: vor der ersten bzw. nach der letzten Tile-Diagonale eine eigene Helden-Diagonale einfuegen.
      if (targetSum < minX + minY) targetSum = drawSumStart = minX + minY - 1;
      else if (targetSum > maxX + maxY) targetSum = drawSumEnd = maxX + maxY + 1;
      const dxTile = Math.min(maxX, targetSum - minY);
      heroDrawTileX[i] = dxTile;
      heroDrawTileY[i] = targetSum - dxTile;
    }
  }

  for (let pass = 0; pass < 2; pass++) {
    if (worldLayer === "static" && pass === 1) continue;
    if (worldLayer === "dynamic" && pass === 0) continue;
    const sumEnd = pass === 1 ? drawSumEnd : maxX + maxY;
    for (let sum = pass === 1 ? drawSumStart : minX + minY; sum <= sumEnd; sum++) {
      const xStart = Math.max(minX, sum - maxY);
      const xEnd = Math.min(maxX, sum - minY);
      for (let x = xStart; x <= xEnd; x++) {
        const y = sum - x;
        const t = terrainAt(game, x, y);
        const base = iso(x, y, cam);
        if (!explored(game, x, y)) {
          if (staticBand && (base.y < staticBand.y0 - 180 || base.y > staticBand.y1 + 80)) continue;
          // M5: Unerkundete Felder nicht mehr als einzelne Rauten malen (erzeugte das Rauten-Muster).
          // Die Abdunklung uebernimmt der nahtlose Nebel-Masken-Pass (drawSeamlessFogPass).
          continue;
        }
        const lift = liftOf(t);
        const p = { x: base.x, y: base.y - lift };
        if (p.x < -220 - bgPad || p.y < -300 - bgPad || p.x > viewW + 220 + bgPad || p.y > viewH + 140 + bgPad) continue;
        if (staticBand && (p.y < staticBand.y0 - 280 || p.y > staticBand.y1 + 80)) continue;

        if (pass === 0) {
          if (t !== "water") drawWalls(ctx, game, x, y, base.x, base.y, lift, t);
          drawTop(ctx, game, x, y, p.x, p.y, t, scroll);
          if (t === "water" && zoom >= 0.45 && hash(x, y) % 3 === 0) {
            const glint = 0.16 + 0.16 * Math.sin(time / 520 + x * 1.3 + y * 0.9);
            ctx.fillStyle = currentWeekEvent(game).id === "bloodmoon"
              ? `rgba(220, 68, 72, ${glint.toFixed(2)})`
              : `rgba(224, 242, 252, ${glint.toFixed(2)})`;
            const gx = p.x + Math.sin(time / 900 + x) * 4;
            const gy = p.y + th() * 0.48 + ((hash(x, y) % 5) - 2);
            ctx.fillRect(gx - 5, gy, 10, 1.4);
          }
          continue;
        }
        if (t === "water") continue;

        const key = `${x},${y}`;
        if (reach.has(key)) {
          // M4A: keine Reichweiten-Flecken pro Feld mehr (wirkten wie Schachbrett); Pfad + Hover zeigen das Ziel
          if (showGrid) {
            diamond(ctx, p.x, p.y);
            ctx.strokeStyle = "rgba(232, 196, 110, 0.35)";
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
        const pathIdx = pathIndexMap.get(key);
        if (pathIdx !== undefined) {
          const idx = pathIdx;
          const isLast = idx === path.length - 1;
          const inToday = reach.has(key);
          const pulse = 0.72 + 0.28 * Math.sin(time / 180 - idx * 0.55);
          const cx = p.x;
          const cy = p.y + th() / 2;
          if (isLast) {
            ctx.strokeStyle = inToday ? `rgba(120, 238, 156, ${pulse.toFixed(2)})` : "rgba(186, 196, 210, 0.85)";
            ctx.lineWidth = 2.4;
            ctx.beginPath();
            ctx.ellipse(cx, cy, 10, 5.5, 0, 0, Math.PI * 2);
            ctx.stroke();
          }
          ctx.fillStyle = inToday
            ? `rgba(130, 238, 158, ${pulse.toFixed(2)})`
            : `rgba(176, 186, 200, ${(0.75 * pulse).toFixed(2)})`;
          ctx.beginPath();
          ctx.arc(cx, cy, (isLast ? 4.8 : 3.5) + pulse * 1.1, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = "rgba(12, 16, 12, 0.85)";
          ctx.lineWidth = 1.4;
          ctx.stroke();
        }
        if (hover && hover.x === x && hover.y === y) {
          const hp = 0.65 + 0.35 * Math.sin(time / 220);
          const hs = mineShift(game, x, y);
          const hcx = p.x + hs * tw() * 0.95;
          const hcy = p.y + th() / 2 - (hs ? th() * 0.35 : 0);
          ctx.fillStyle = `rgba(246, 224, 160, ${(0.13 * hp).toFixed(2)})`;
          ctx.beginPath();
          ctx.ellipse(hcx, hcy, tw() * 0.36, th() * 0.36, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.lineWidth = 2;
          ctx.strokeStyle = `rgba(250, 236, 196, ${(0.85 * hp).toFixed(2)})`;
          ctx.beginPath();
          ctx.ellipse(hcx, hcy, tw() * 0.3, th() * 0.3, 0, 0, Math.PI * 2);
          ctx.stroke();
        }


        const cx = p.x;
        const foot = p.y + th() / 2 + 2;
        if (t === "forest") {
          if (!clearing[y * W + x]) {
            const h1 = hash(x, y);
            const h2 = hash(x + 7, y + 3);
            const backTree = sheet(h2 % 2 === 0 ? "/game/pine-painterly.webp" : "/game/oak-painterly.webp");
            if (backTree) {
              const sc2 = 1.65 + (h2 % 5) * 0.12;
              blit(ctx, backTree, cx + ((h2 % 11) - 5) * zoom * 2.4, foot - th() * 0.24, th() * sc2, {
                flipX: h2 % 2 === 0 ? 1 : -1,
              });
            }
            const mainTree = sheet(h1 % 3 === 0 ? "/game/pine-painterly.webp" : "/game/oak-painterly.webp");
            if (mainTree) {
              const sc1 = 2.05 + (h1 % 4) * 0.14;
              blit(ctx, mainTree, cx + ((h1 % 9) - 4) * zoom * 1.6, foot + ((h1 >> 3) % 5) - 2, th() * sc1, {
                flipX: (h1 >> 2) % 2 === 0 ? 1 : -1,
              });
            }
          }
        } else if ((t === "grass" || t === "sand") && zoom >= 0.6) {
          const n = hash(x, y);
          const hasObj = clearing[y * W + x] === 1 || townMap.has(y * W + x) || mineMap.has(y * W + x) || siteMap.has(y * W + x) || eventSiteMap.has(y * W + x);
          if (!hasObj) {
            let nearForest = false;
            let nearRock = false;
            let nearRoadOrTown = false;
            for (let dy = -1; dy <= 1; dy++) {
              for (let dx = -1; dx <= 1; dx++) {
                const nx = x + dx;
                const ny = y + dy;
                if (nx < 0 || ny < 0 || nx >= game.w || ny >= game.h) continue;
                const nt = terrainAt(game, nx, ny);
                if (nt === "road" || townMap.has(ny * W + nx)) nearRoadOrTown = true;
                if (nt === "forest") nearForest = true;
                if (nt === "mountain") nearRock = true;
              }
            }
            // Sparse organic edge trees — zero repetitive neon bushes!
            if (!nearRoadOrTown && !(nearRock && n % 3 === 0) && nearForest && n % 5 === 0) {
              const edgeTree = sheet(n % 2 === 0 ? "/game/pine-painterly.webp" : "/game/oak-painterly.webp");
              if (edgeTree) {
                blit(ctx, edgeTree, cx + ((n % 9) - 4) * zoom * 2.2, foot, th() * 1.42, {
                  flipX: n % 2 === 0 ? 1 : -1,
                });
              }
            }
          }
        }
        if (t === "mountain") {
          const peak = sheet("/game/peak.png");
          if (peak) blit(ctx, peak, cx, foot, th() * 1.7);
        }
        const tileKey = y * W + x;
        const scar = scarMap.get(tileKey);
        if (scar) {
          const rX = tw() * (scar.heavy ? 0.25 : 0.16);
          const rY = th() * (scar.heavy ? 0.18 : 0.12);
          ctx.fillStyle = scar.heavy ? "rgba(28, 12, 14, 0.65)" : "rgba(32, 14, 16, 0.45)";
          ctx.beginPath();
          ctx.ellipse(cx, foot - 2, rX * 1.25, rY * 1.2, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = scar.heavy ? "rgba(138, 18, 22, 0.78)" : "rgba(122, 18, 22, 0.62)";
          ctx.beginPath();
          ctx.ellipse(cx - rX * 0.18, foot - 2, rX * 0.85, rY * 0.78, 0.2, 0, Math.PI * 2);
          ctx.fill();
          if (scar.heavy) {
            ctx.fillStyle = "rgba(185, 28, 28, 0.72)";
            ctx.beginPath();
            ctx.ellipse(cx + rX * 0.45, foot + 1, rX * 0.35, rY * 0.3, -0.3, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = "#2b1d17";
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.moveTo(cx + 3, foot - 1);
            ctx.lineTo(cx + 9, foot - 13);
            ctx.stroke();
            ctx.fillStyle = scar.side === 0 ? "#9f181c" : scar.side === 1 ? "#2f5e8c" : "#78350f";
            ctx.beginPath();
            ctx.moveTo(cx + 9, foot - 13);
            ctx.lineTo(cx + 15, foot - 9);
            ctx.lineTo(cx + 7, foot - 8);
            ctx.closePath();
            ctx.fill();
          }
        }
        const town = townMap.get(tileKey);
        if (town) {
          if (game.coop && town.owner !== game.turn) {
            const allyPulse = 0.52 + 0.25 * Math.sin(time / 320);
            ctx.save();
            ctx.strokeStyle = `rgba(56, 189, 248, ${allyPulse.toFixed(2)})`;
            ctx.lineWidth = 2.2;
            ctx.beginPath();
            ctx.ellipse(cx, foot + 2, tw() * 0.36, th() * 0.3, 0, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
          }
          const castle = sheet(town.owner === 0 ? "/game/castle-medieval-red.webp" : "/game/castle-medieval-blue.webp");
          if (castle) {
            if (currentGfxQuality === "perf") {
              // Perf: ein guenstiger Kontaktschatten entlang des Felssockels, keine Allokation
              ctx.fillStyle = "rgba(10, 8, 6, 0.28)";
              ctx.beginPath();
              ctx.ellipse(cx, foot - th() * 0.46, tw() * 0.84, th() * 0.7, 0, 0, Math.PI * 2);
              ctx.fill();
            } else {
              // Grounded castle shadow on rocky hill
              ctx.fillStyle = "rgba(14, 10, 6, 0.28)";
              ctx.beginPath();
              ctx.ellipse(cx + tw() * 0.08, foot + th() * 0.06, tw() * 0.88, th() * 0.56, 0, 0, Math.PI * 2);
              ctx.fill();
              ctx.fillStyle = "rgba(10, 8, 6, 0.48)";
              ctx.beginPath();
              ctx.ellipse(cx, foot + th() * 0.02, tw() * 0.64, th() * 0.38, 0, 0, Math.PI * 2);
              ctx.fill();
            }
            blit(ctx, castle, cx, foot + th() * 0.18, th() * 4.35, { noShadow: true });
          }
          if (zoom >= 0.45) {
            const flk = 0.72 + 0.28 * Math.sin(time / 110 + x * 2.1);
            for (const dir of [-1, 1]) {
              const bx = cx + dir * tw() * 0.19;
              const by = foot - th() * 0.42;
              const bglow = ctx.createRadialGradient(bx, by, 1, bx, by, 11 * flk);
              bglow.addColorStop(0, "rgba(255, 196, 92, 0.85)");
              bglow.addColorStop(0.5, "rgba(218, 72, 24, 0.36)");
              bglow.addColorStop(1, "rgba(0, 0, 0, 0)");
              ctx.fillStyle = bglow;
              ctx.beginPath();
              ctx.arc(bx, by, 11 * flk, 0, Math.PI * 2);
              ctx.fill();
            }
            const smkPhase = ((time / 1600) + (x * 0.37)) % 1;
            const sy = foot - th() * (1.85 + smkPhase * 0.9);
            const sx = cx + tw() * 0.08 + Math.sin(time / 700 + x) * 5;
            ctx.fillStyle = `rgba(180, 168, 160, ${(0.22 * (1 - smkPhase)).toFixed(2)})`;
            ctx.beginPath();
            ctx.arc(sx, sy, 3.5 + smkPhase * 6, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        const live = inSight(game, x, y);
        const mine = mineMap.get(tileKey);
        if (mine && live) {
          const icon = sheet(`/game/mine-${mine.resource}.png`);
          const side = mineShiftSide(game, x, y);
          const mcx = cx + side * tw() * 0.95;
          const mfoot = foot - (side ? th() * 0.35 : 0);
          if (icon) blit(ctx, icon, mcx, mfoot, mineHeight(game, x, y));
          const px = mcx + tw() * 0.24;
          const py = mfoot - th() * 0.22;
          if (mine.owner != null || mine.lordHold) {
            const wave = Math.sin(time / 220 + x * 0.7 + y) * 2.2;
            const flagColor = mine.lordHold ? "#d97706" : mine.owner === 0 ? "#d9483b" : "#4a89d6";
            ctx.strokeStyle = "#1a120c";
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.moveTo(px, py + 4);
            ctx.lineTo(px, py - 14);
            ctx.stroke();
            ctx.fillStyle = flagColor;
            ctx.beginPath();
            ctx.moveTo(px, py - 14);
            ctx.lineTo(px + 11, py - 11 + wave);
            ctx.lineTo(px, py - 7);
            ctx.closePath();
            ctx.fill();
          } else {
            ctx.beginPath();
            ctx.arc(px, py, 4.5, 0, Math.PI * 2);
            ctx.fillStyle = "#c8b070";
            ctx.fill();
            ctx.strokeStyle = "#1a120c";
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        } else if (mine) {
          const icon = sheet(`/game/mine-${mine.resource}.png`);
          if (icon) blit(ctx, icon, cx, foot, th() * 1.2);
        }
        const monster = monsterMap.get(tileKey);
        if (monster && live) {
          const mGlow = 0.24 + 0.14 * Math.sin(time / 300 + x + y);
          ctx.fillStyle = `rgba(159, 24, 28, ${mGlow.toFixed(2)})`;
          ctx.beginPath();
          ctx.ellipse(cx, foot + 1, tw() * 0.2, th() * 0.15, 0, 0, Math.PI * 2);
          ctx.fill();
          const mSheetId = beastSheetId(monster.army);
          // M5: malerische 2.5D-Kreaturen statt pixeliger Animations-Sheets (Stilbruch hinter der Burg).
          const beastImg = sheet(`/game/${mSheetId}.png`);
          const beastH = th() * (mSheetId === "wolf" ? 1.05 : 1.35);
          const beastBreath = Math.sin(time / 520 + hash(x, y) % 7) * 0.014;
          if (beastImg) {
            blit(ctx, beastImg, cx, foot, beastH, {
              flipX: (x + y) % 2 === 0 ? 1 : -1,
              breath: beastBreath,
            });
          } else {
            preloadAllSpriteSheets();
            drawAnimatedSheet(ctx, {
              sheetId: mSheetId,
              x: cx,
              y: foot,
              targetBodyH: th() * (mSheetId === "wolf" ? 0.72 : 1.05),
              flipX: (x + y) % 2 === 0 ? 1 : -1,
              state: "idle",
              timeSec: time / 1000,
              phase: hash(x, y) % 10,
            });
          }
        }
        const found = live ? chestMap.get(tileKey) : undefined;
        if (found) {
          const glow = 0.22 + 0.16 * Math.sin(time / 300 + x + y);
          ctx.fillStyle = `rgba(248, 212, 112, ${glow.toFixed(2)})`;
          ctx.beginPath();
          ctx.ellipse(cx, foot - 2, tw() * 0.18, th() * 0.16, 0, 0, Math.PI * 2);
          ctx.fill();
          const chest = sheet("/game/chest.png");
          if (chest) blit(ctx, chest, cx, foot, th() * 0.85);
          if (found?.art) {
            const relic = sheet(artifactIconSrc(found.art));
            const hoverY = Math.sin(time / 380 + x) * 1.6;
            if (relic) blit(ctx, relic, cx, foot - th() * 0.38 + hoverY, th() * 0.68, { noShadow: true });
          }
        }
        const site = siteMap.get(tileKey);
        if (site) {
          const aura = 0.2 + 0.14 * Math.sin(time / 360 + x);
          ctx.fillStyle =
            site.kind === "wonder"
              ? `rgba(220, 38, 38, ${(aura + 0.18).toFixed(2)})`
              : site.kind === "well"
                ? `rgba(110, 231, 183, ${(aura + 0.12).toFixed(2)})`
              : site.kind === "shrine" || site.kind === "watchtower"
                ? `rgba(170, 224, 255, ${aura.toFixed(2)})`
                : `rgba(240, 206, 128, ${aura.toFixed(2)})`;
          ctx.beginPath();
          ctx.ellipse(cx, foot, tw() * 0.22, th() * 0.18, 0, 0, Math.PI * 2);
          ctx.fill();
          if (site.kind === "wonder") {
            // Pulsing relic-gold & crimson vertical sky pillar + double rune ring
            const wg = ctx.createLinearGradient(cx, foot - th() * 2.4, cx, foot);
            wg.addColorStop(0, "rgba(212, 162, 76, 0)");
            wg.addColorStop(0.55, `rgba(220, 48, 48, ${(0.14 + 0.08 * Math.sin(time / 340 + x)).toFixed(2)})`);
            wg.addColorStop(1, "rgba(245, 198, 98, 0.28)");
            ctx.fillStyle = wg;
            ctx.fillRect(cx - tw() * 0.14, foot - th() * 2.4, tw() * 0.28, th() * 2.4);
            ctx.strokeStyle = `rgba(212, 162, 76, ${(0.55 + 0.32 * Math.sin(time / 220 + x)).toFixed(2)})`;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.ellipse(cx, foot, tw() * 0.32, th() * 0.24, 0, 0, Math.PI * 2);
            ctx.stroke();
          } else if (site.kind === "well") {
            // Dual expanding crystal-emerald healing ripples
            for (let r = 0; r < 2; r++) {
              const phase = ((time / 1400 + r * 0.5 + x * 0.1) % 1);
              ctx.strokeStyle = `rgba(103, 232, 249, ${(0.65 * (1 - phase)).toFixed(2)})`;
              ctx.lineWidth = 1.5;
              ctx.beginPath();
              ctx.ellipse(cx, foot, tw() * (0.14 + phase * 0.22), th() * (0.1 + phase * 0.16), 0, 0, Math.PI * 2);
              ctx.stroke();
            }
          } else if (site.kind === "shrine") {
            // Three orbiting arcane rune motes
            for (let orb = 0; orb < 3; orb++) {
              const ang = time / 700 + orb * ((Math.PI * 2) / 3) + x;
              const ox = cx + Math.cos(ang) * tw() * 0.24;
              const oy = foot - th() * 0.45 + Math.sin(ang) * th() * 0.14;
              ctx.fillStyle = "rgba(186, 230, 253, 0.85)";
              ctx.beginPath();
              ctx.arc(ox, oy, 2.2, 0, Math.PI * 2);
              ctx.fill();
            }
          } else if (site.kind === "watchtower") {
            // Sweeping golden lantern beam cutting through the fog
            const sweep = Math.sin(time / 950 + y) * 0.55;
            ctx.save();
            ctx.translate(cx, foot - th() * 0.8);
            ctx.rotate(sweep);
            const lg = ctx.createLinearGradient(0, 0, tw() * 0.55, 0);
            lg.addColorStop(0, "rgba(250, 214, 128, 0.34)");
            lg.addColorStop(1, "rgba(250, 214, 128, 0)");
            ctx.fillStyle = lg;
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(tw() * 0.55, -th() * 0.26);
            ctx.lineTo(tw() * 0.55, th() * 0.26);
            ctx.closePath();
            ctx.fill();
            ctx.restore();
          } else if (site.kind === "camp") {
            // Flickering campfire glow + rising spark
            const flick = 0.28 + 0.14 * Math.sin(time / 130 + x * 3);
            ctx.fillStyle = `rgba(249, 115, 22, ${flick.toFixed(2)})`;
            ctx.beginPath();
            ctx.ellipse(cx + tw() * 0.08, foot - 2, tw() * 0.16, th() * 0.12, 0, 0, Math.PI * 2);
            ctx.fill();
          }
          const icon = sheet(siteIconSrc(site.kind));
          if (icon) blit(ctx, icon, cx, foot, th() * 0.9);
        }
        const evSite = eventSiteMap.get(tileKey);
        if (evSite) {
          if (!evSite.visited) {
            const pulse = 0.28 + 0.18 * Math.sin(time / 320 + x * 1.7 + y);
            // Pulsing arcane-violet & gold ground aura
            ctx.fillStyle = `rgba(192, 132, 252, ${pulse.toFixed(2)})`;
            ctx.beginPath();
            ctx.ellipse(cx, foot, tw() * 0.26, th() * 0.2, 0, 0, Math.PI * 2);
            ctx.fill();
            // Expanding runic ring
            const ringPhase = (time / 1500 + (x + y) * 0.13) % 1;
            ctx.strokeStyle = `rgba(245, 198, 98, ${(0.75 * (1 - ringPhase)).toFixed(2)})`;
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.ellipse(cx, foot, tw() * (0.14 + ringPhase * 0.24), th() * (0.1 + ringPhase * 0.18), 0, 0, Math.PI * 2);
            ctx.stroke();
            // Weathered medieval carved runestone shrine
            const obH = th() * 0.78;
            const obW = tw() * 0.1;
            ctx.fillStyle = "rgba(18, 14, 10, 0.42)";
            ctx.beginPath();
            ctx.ellipse(cx + 2, foot + 1, obW * 1.5, obW * 0.7, 0, 0, Math.PI * 2);
            ctx.fill();
            const sg = ctx.createLinearGradient(cx - obW, foot - obH, cx + obW, foot);
            sg.addColorStop(0, "#8c8272");
            sg.addColorStop(0.55, "#5c5448");
            sg.addColorStop(1, "#3a342c");
            ctx.fillStyle = sg;
            ctx.strokeStyle = "#d4a852";
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.moveTo(cx, foot - obH);
            ctx.lineTo(cx + obW * 0.85, foot - obH * 0.78);
            ctx.lineTo(cx + obW, foot);
            ctx.lineTo(cx - obW, foot);
            ctx.lineTo(cx - obW * 0.85, foot - obH * 0.78);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            // Floating glowing sigil above obelisk
            const sbob = Math.sin(time / 280 + x) * 2.2;
            ctx.fillStyle = "#fde68a";
            ctx.font = "700 12px Source Sans 3, sans-serif";
            ctx.textAlign = "center";
            ctx.fillText("✦", cx, foot - obH - 4 + sbob);
          } else {
            // Subtle spent waystone marker
            ctx.fillStyle = "rgba(58, 50, 66, 0.72)";
            ctx.beginPath();
            ctx.moveTo(cx, foot - th() * 0.34);
            ctx.lineTo(cx + tw() * 0.08, foot);
            ctx.lineTo(cx - tw() * 0.08, foot);
            ctx.closePath();
            ctx.fill();
          }
        }
        const merch = merchantMap.get(tileKey);
        if (merch) {
          const mp = smoothPos(`merch-${merch.id}`, x, y, dt);
          const mIso = iso(mp.x, mp.y, cam);
          const mcx = mIso.x;
          const mfoot = mIso.y - liftOf(terrainAt(game, Math.round(mp.x), Math.round(mp.y))) + th() / 2 + 2;
          const glow = 0.32 + 0.16 * Math.sin(time / 290 + x + y);
          ctx.fillStyle = `rgba(251, 191, 36, ${glow.toFixed(2)})`;
          ctx.beginPath();
          ctx.ellipse(mcx, mfoot, tw() * 0.26, th() * 0.16, 0, 0, Math.PI * 2);
          ctx.fill();
          const caravanImg = sheet("/game/merchant-caravan.png");
          if (caravanImg) {
            const cw = tw() * 0.72;
            const ch = cw * (caravanImg.naturalHeight / Math.max(1, caravanImg.naturalWidth));
            blit(ctx, caravanImg, mcx, mfoot, ch);
          } else {
            ctx.fillStyle = "#5c2d16";
            ctx.strokeStyle = "#fbbf24";
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.roundRect(mcx - tw() * 0.18, mfoot - th() * 0.42, tw() * 0.36, th() * 0.36, 5);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = "#fef3c7";
            ctx.font = "700 11px Source Sans 3, sans-serif";
            ctx.textAlign = "center";
            ctx.fillText("⚖", mcx, mfoot - th() * 0.18);
          }
        }
        const lord = game.lord;
        if (lord?.alive && lord.x === x && lord.y === y && (live || lord.stance !== "foe")) {
          const mark = sheet("/game/bandit.png");
          if (mark) {
            const breath = Math.sin(time / 520 + 1.1) * 0.012;
            blit(ctx, mark, cx, foot, th() * 1.7, { breath });
          }
        }
        // M5: Schleier fuer erkundete, aber nicht sichtbare Felder liegt jetzt im nahtlosen Nebel-Pass (keine Rauten-Kanten).
      }
      // GB-92e: Helden nach allen Tiles der Diagonale zeichnen, unabhaengig von uebersprungenen Tiles.
      if (pass === 1 && game.mode !== "title") {
        const x = xEnd;
        const y = sum - xEnd;
        for (let i = 0; i < game.players.length; i++) {
          const pl = game.players[i];
          if (heroDrawTileX[i] === x && heroDrawTileY[i] === y) {
            const tr = smoothHeroPos(`hero-${i}`, i, game, x, y, dt);
            const hVisX = Math.max(0, Math.min(W - 1, Math.round(tr.x)));
            const hVisY = Math.max(0, Math.min(H - 1, Math.round(tr.y)));
            if (i !== game.turn && !inSight(game, hVisX, hVisY)) continue;
            const isMoving = walkTrackMoving(tr);
            const spIso = iso(tr.x, tr.y, cam);
            const onTown = !isMoving && townMap.has(pl.hero.y * W + pl.hero.x);
            liftSampleGame = game;
            liftSampleW = W;
            liftSampleH = H;
            const hLift = sampleInterpolatedLift(tr.x, tr.y, sampleTileLiftBound);
            const hcx = spIso.x + (onTown ? tw() * 0.24 : 0);
            const hfoot = spIso.y - hLift + th() / 2 + 2 + (onTown ? th() * 0.78 : 0);
            if (i === game.turn) {
              const ring = 0.52 + 0.26 * Math.sin(time / 280);
              ctx.strokeStyle = `rgba(242, 206, 118, ${ring.toFixed(2)})`;
              ctx.lineWidth = 2.2;
              ctx.beginPath();
              ctx.ellipse(hcx, hfoot, tw() * 0.3, th() * 0.21, 0, 0, Math.PI * 2);
              ctx.stroke();
            }
            if (game.coop && i !== game.turn) {
              const allyRing = 0.55 + 0.28 * Math.sin(time / 280);
              ctx.strokeStyle = `rgba(56, 189, 248, ${allyRing.toFixed(2)})`;
              ctx.lineWidth = 2.2;
              ctx.beginPath();
              ctx.ellipse(hcx, hfoot, tw() * 0.3, th() * 0.21, 0, 0, Math.PI * 2);
              ctx.stroke();
            }
            const isoDirX = tr.dirX - tr.dirY;
            const isoDirY = (tr.dirX + tr.dirY) * 0.5;
            if (isMoving && Math.abs(isoDirX) > 0.05) {
              heroLastFacing[i] = isoDirX >= 0 ? 1 : -1;
            }
            const desiredFacing: 1 | -1 = heroLastFacing[i] ?? (i === 0 ? 1 : -1);
            const reduced = prefersReducedMotion();
            const pose = heroGallopPose(tr, time / 1000, i, reduced);

            if (isMoving && !reduced) {
              const dirLen = Math.hypot(isoDirX, isoDirY) || 1;
              const txN = -isoDirX / dirLen;
              const tyN = -isoDirY / dirLen;
              for (let d = 0; d < 4; d++) {
                const du = (tr.strideDist * 1.6 + d * 0.25) % 1;
                const dist = (10 + du * 24) * zoom;
                const side = (d % 2 === 0 ? 1 : -1) * (2.2 + du * 2.5);
                ctx.fillStyle = `rgba(214, 196, 166, ${((1 - du) * 0.32 * tr.speedFrac).toFixed(2)})`;
                ctx.beginPath();
                ctx.ellipse(
                  hcx + txN * dist + -tyN * side,
                  hfoot + tyN * dist - du * 5 + txN * side * 0.4,
                  (2.6 + du * 4.2) * zoom,
                  (1.8 + du * 2.4) * zoom,
                  0,
                  0,
                  Math.PI * 2,
                );
                ctx.fill();
              }
            }

            // Grounded warhorse contact shadow (pulses softly with gallop flight phase)
            ctx.fillStyle = "rgba(12, 9, 6, 0.44)";
            ctx.beginPath();
            ctx.ellipse(hcx + 2, hfoot + 1, tw() * 0.3 * pose.shadowScale, th() * 0.16 * pose.shadowScale, 0, 0, Math.PI * 2);
            ctx.fill();

            const knightImg = sheet(i === 0 ? "/game/hero-knight-red.webp" : "/game/hero-knight-blue.webp");
            const look = pl.hero.look;
            const clampedLift = Math.min(1.8, Math.max(0, pose.lift * zoom));
            if (knightImg) {
              // Beide Ritter-Sprites: unterste deckende Hufzeile bei 318/320; Schattenmitte liegt bei hfoot + 1.
              const knightFoot = hfoot + 1;
              if (look) drawHeroLookOverlay(ctx, look, hcx, knightFoot - clampedLift, th() * 1.72, desiredFacing, isMoving);
              blit(ctx, knightImg, hcx, knightFoot, th() * 2.25, {
                flipX: desiredFacing,
                noShadow: true,
                footAnchorY: 318 / 320,
                stepLift: clampedLift,
                lean: desiredFacing * pose.lean,
                breath: pose.breath,
              });
              if (look) drawHeroLookFront(ctx, look, hcx, knightFoot - clampedLift, th() * 1.72);
            } else {
              preloadAllSpriteSheets();
              if (look) drawHeroLookOverlay(ctx, look, hcx, hfoot, th() * 1.48, desiredFacing, isMoving);
              drawAnimatedSheet(ctx, {
                sheetId: i === 0 ? "hero-red" : "hero-blue",
                x: hcx,
                y: hfoot,
                targetBodyH: th() * 1.48,
                flipX: desiredFacing,
                state: isMoving ? "walk" : "idle",
                timeSec: time / 1000,
                phase: i * 1.7,
              });
              if (look) drawHeroLookFront(ctx, look, hcx, hfoot, th() * 1.48);
            }
          }
        }
      }
    }
    if (pass === 0) {
      drawContinuousRoadPass(ctx, game, cam, minX, maxX, minY, maxY, townMap, mineMap);
    }
  }
  // Nebel nur einmal auf den fertigen Cache legen (nicht pro Streifen), sonst entstehen Band-Nähte.
  if (worldLayer === "all") {
    drawSeamlessFogPass(ctx, game, cam, viewW, viewH, minX, maxX, minY, maxY);
    // M5: Frontier-Mist deaktiviert (Rauten-Gitter).
  }
  if (worldLayer === "static") return;

  const isBloodMoon = currentWeekEvent(game).id === "bloodmoon";
  const season = seasonOfWeek(game.day).id;
  // Volumetric diagonal gothic light shafts (adapted to Bloodmoon + active Season)
  ctx.save();
  for (let ray = 0; ray < 3; ray++) {
    const rx = viewW * (0.18 + ray * 0.32) + Math.sin(time / 3200 + ray * 1.8) * 36;
    const rayAlpha = (isBloodMoon ? 0.058 : season === "harvest" ? 0.052 : 0.04) * (0.75 + 0.25 * Math.sin(time / 2400 + ray));
    const rg = ctx.createLinearGradient(rx, 0, rx + viewW * 0.16, viewH * 0.85);
    const rayRgb = isBloodMoon
      ? "210, 32, 38"
      : season === "bloodfrost"
        ? "168, 206, 242"
        : season === "ashstorm"
          ? "162, 134, 118"
          : season === "harvest"
            ? "246, 196, 98"
            : "224, 194, 132";
    rg.addColorStop(0, `rgba(${rayRgb}, ${rayAlpha.toFixed(3)})`);
    rg.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.moveTo(rx - 45, 0);
    ctx.lineTo(rx + 65, 0);
    ctx.lineTo(rx + viewW * 0.22 + 95, viewH);
    ctx.lineTo(rx + viewW * 0.22 - 95, viewH);
    ctx.closePath();
    ctx.fill();
  }
  // Ambient Dark-Fantasy x Cyberpunk x Steampunk drifting embers & cyan rune sparks (<=22 budget)
  for (let i = 0; i < AMBIENT_COUNT; i++) {
    const px = ((ambX[i] + (time / 1000) * ambVx[i]) % 1 + 1) % 1 * viewW;
    const py = ((ambY[i] + (time / 1000) * ambVy[i]) % 1 + 1) % 1 * viewH;
    const pulse = 0.25 + 0.45 * Math.abs(Math.sin(time / 700 + i * 1.3));
    const kind = ambKind[i];
    ctx.fillStyle =
      kind === 0
        ? `rgba(251, 191, 36, ${(pulse * 0.7).toFixed(2)})`
        : kind === 1
          ? `rgba(56, 189, 248, ${(pulse * 0.65).toFixed(2)})`
          : isBloodMoon
            ? `rgba(244, 63, 94, ${(pulse * 0.75).toFixed(2)})`
            : `rgba(203, 180, 152, ${(pulse * 0.45).toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(px, py, ambSize[i], 0, Math.PI * 2);
    ctx.fill();
  }
  // Low-lying atmospheric mist wisps
  for (let m = 0; m < 4; m++) {
    const speedDiv = season === "ashstorm" ? 36 : 65;
    const mx = ((time / speedDiv + m * 310) % (viewW + 420)) - 210;
    const my = viewH * (0.74 + (m % 2) * 0.12);
    const mg = ctx.createRadialGradient(mx, my, 12, mx, my, 190);
    mg.addColorStop(
      0,
      isBloodMoon
        ? "rgba(96, 16, 22, 0.095)"
        : season === "bloodfrost"
          ? "rgba(168, 208, 238, 0.075)"
          : season === "ashstorm"
            ? "rgba(88, 76, 72, 0.11)"
            : "rgba(182, 174, 196, 0.055)",
    );
    mg.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = mg;
    ctx.beginPath();
    ctx.ellipse(mx, my, 210, 62, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Drifting grimdark seasonal particles (embers, frost flakes, or ashstorm streaks; zero-allocation loop)
  const particleCount = season === "ashstorm" || season === "bloodfrost" ? 34 : 26;
  for (let e = 0; e < particleCount; e++) {
    const speed = (season === "ashstorm" ? 34 : 18) + (e % 5) * 6;
    const progress = ((time / 1000) * speed + e * 97) % (viewH + 60);
    const falling = season === "bloodfrost" || season === "ashstorm";
    const ey = falling ? progress - 30 : viewH + 30 - progress;
    const windDrift = season === "ashstorm" ? (progress * 0.45) : Math.sin(time / 950 + e * 1.7) * 24;
    const ex = (((e * 193 + 57) + windDrift) % Math.max(1, Math.floor(viewW)) + viewW) % viewW;
    const alpha = Math.sin((progress / (viewH + 60)) * Math.PI) * (isBloodMoon ? 0.65 : 0.5);
    if (alpha <= 0.03) continue;
    const sz = e % 4 === 0 ? 2.4 : 1.5;
    ctx.fillStyle = isBloodMoon
      ? `rgba(235, 58, 52, ${alpha.toFixed(2)})`
      : season === "bloodfrost"
        ? e % 3 === 0
          ? `rgba(220, 238, 255, ${alpha.toFixed(2)})`
          : `rgba(210, 88, 96, ${(alpha * 0.85).toFixed(2)})`
        : season === "ashstorm"
          ? e % 3 === 0
            ? `rgba(230, 128, 62, ${alpha.toFixed(2)})`
            : `rgba(176, 166, 160, ${(alpha * 0.85).toFixed(2)})`
          : e % 3 === 0
            ? `rgba(245, 168, 66, ${alpha.toFixed(2)})`
            : `rgba(220, 96, 42, ${alpha.toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(ex, ey, sz, 0, Math.PI * 2);
    ctx.fill();
  }
  const bmPulse = isBloodMoon ? 0.08 * Math.sin(time / 480) : 0;
  const vig = ctx.createRadialGradient(viewW / 2, viewH * 0.48, viewH * (isBloodMoon ? 0.2 : 0.24), viewW / 2, viewH * 0.5, viewH * 0.8);
  vig.addColorStop(0, isBloodMoon ? `rgba(120, 12, 18, ${(0.08 + bmPulse * 0.5).toFixed(3)})` : "rgba(0,0,0,0)");
  vig.addColorStop(0.7, isBloodMoon ? `rgba(138, 16, 22, ${(0.34 + bmPulse).toFixed(3)})` : "rgba(26, 6, 10, 0.10)");
  vig.addColorStop(1, isBloodMoon ? "rgba(14, 2, 5, 0.82)" : "rgba(7, 2, 5, 0.30)");
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, viewW, viewH);

  // Pass 15: Illuminated trade route arcs between connected fortresses (isometric world map)
  if (game.tradeRoutes && game.tradeRoutes.length > 0) {
    ctx.save();
    for (const r of game.tradeRoutes) {
      const a = game.towns.find((t) => t.id === r.fromTownId);
      const b = game.towns.find((t) => t.id === r.toTownId);
      if (!a || !b) continue;
      const pa = iso(a.x, a.y, cam);
      const pb = iso(b.x, b.y, cam);
      const mx = (pa.x + pb.x) * 0.5;
      const my = (pa.y + pb.y) * 0.5 - Math.min(54, Math.hypot(pb.x - pa.x, pb.y - pa.y) * 0.14);
      ctx.beginPath();
      ctx.moveTo(pa.x, pa.y);
      ctx.quadraticCurveTo(mx, my, pb.x, pb.y);
      const raided = r.raidedDaysLeft > 0;
      const rep = currentMapLens === "trade" ? evaluateRouteSafety(game, r.id) : null;
      ctx.strokeStyle =
        currentMapLens === "trade" && rep
          ? rep.dangerWarning
            ? "rgba(239, 68, 68, 0.92)"
            : rep.threatScore >= 30
            ? "rgba(249, 115, 22, 0.88)"
            : "rgba(34, 197, 94, 0.88)"
          : raided
          ? "rgba(239, 68, 68, 0.58)"
          : r.partnerSide === "coop"
          ? "rgba(56, 189, 248, 0.56)"
          : "rgba(212, 162, 76, 0.56)";
      ctx.lineWidth = currentMapLens === "trade" ? 3.5 : 2.2;
      ctx.setLineDash(raided || rep?.dangerWarning ? [5, 5] : [9, 6]);
      ctx.lineDashOffset = -(time * 0.024) % 150;
      ctx.stroke();
      if (currentMapLens === "trade" && rep) {
        const lx = mx;
        const ly = my - 6;
        ctx.save();
        ctx.setLineDash([]);
        ctx.fillStyle = "rgba(10, 12, 18, 0.88)";
        ctx.strokeStyle = rep.dangerWarning ? "#ef4444" : rep.threatScore >= 30 ? "#f97316" : "#22c55e";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.roundRect(lx - 44, ly - 10, 88, 19, 4);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#f1f5f9";
        ctx.font = "700 10px system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(`${rep.dangerWarning ? "⚠" : "🐪"} ${Math.round(rep.threatScore)}% · 🛡${rep.recommendedEscort}`, lx, ly + 3);
        ctx.restore();
      }
    }
    ctx.setLineDash([]);
    ctx.restore();
  }

  // Pass 19: Strategic World Map Lenses (F3 Public Order, F4 AI Intent & World Boss — strictly FoW-safe)
  if (currentMapLens === "order") {
    ctx.save();
    for (const t of game.towns) {
      if (!inSight(game, t.x, t.y)) continue;
      const p = iso(t.x, t.y, cam);
      const po = t.economy?.order ?? 75;
      const col = po >= 70 ? "#22c55e" : po >= 40 ? "#eab308" : "#ef4444";
      ctx.beginPath();
      ctx.ellipse(p.x, p.y + 4, 34, 18, 0, 0, Math.PI * 2);
      ctx.fillStyle = po >= 70 ? "rgba(34,197,94,0.16)" : po >= 40 ? "rgba(234,179,8,0.18)" : "rgba(239,68,68,0.22)";
      ctx.fill();
      ctx.strokeStyle = col;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = "rgba(10,12,18,0.9)";
      ctx.beginPath();
      ctx.roundRect(p.x - 32, p.y - 42, 64, 18, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = col;
      ctx.font = "700 10px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(`⚖ ${Math.round(po)}%`, p.x, p.y - 29);
    }
    ctx.restore();
  } else if (currentMapLens === "ai") {
    ctx.save();
    const lordIntent = getLordIntent(game);
    const calder = game.lord;
    if (calder && calder.alive && lordIntent && inSight(game, calder.x, calder.y)) {
      const cp = iso(calder.x, calder.y, cam);
      const meta = AI_INTENT_LABELS_DE[lordIntent.intent];
      ctx.beginPath();
      ctx.ellipse(cp.x, cp.y + 4, 36, 20, 0, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(239, 68, 68, 0.18)";
      ctx.fill();
      ctx.strokeStyle = "#ef4444";
      ctx.lineWidth = 2.2;
      ctx.stroke();
      ctx.fillStyle = "rgba(18, 8, 12, 0.92)";
      ctx.beginPath();
      ctx.roundRect(cp.x - 56, cp.y - 52, 112, 20, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#fca5a5";
      ctx.font = "700 10px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(`${meta.badge} ${meta.name}`, cp.x, cp.y - 38);
    }
    if (game.worldBoss && game.worldBoss.alive && inSight(game, game.worldBoss.x, game.worldBoss.y)) {
      const bp = iso(game.worldBoss.x, game.worldBoss.y, cam);
      ctx.beginPath();
      ctx.ellipse(bp.x, bp.y + 4, 42, 22, 0, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(168, 85, 247, 0.22)";
      ctx.fill();
      ctx.strokeStyle = "#a855f7";
      ctx.lineWidth = 2.4;
      ctx.stroke();
    }
    ctx.restore();
  }

  // Pass 18: Illuminated Pleroma Rifts on the world map (always visible once explored)
  if (game.sevenSeals && game.sevenSeals.activeRifts.length > 0) {
    ctx.save();
    for (const r of game.sevenSeals.activeRifts) {
      if (r.sealed || !explored(game, r.x, r.y)) continue;
      const rp = iso(r.x, r.y, cam);
      const pulse = 0.72 + 0.28 * Math.sin(time / 240 + r.sealIndex);
      ctx.beginPath();
      ctx.ellipse(rp.x, rp.y + 4, 28 + pulse * 6, 15 + pulse * 3, 0, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(168, 85, 247, ${(0.22 * pulse).toFixed(2)})`;
      ctx.fill();
      ctx.strokeStyle = "#c084fc";
      ctx.lineWidth = 2.2;
      ctx.stroke();
      ctx.fillStyle = "rgba(16, 8, 28, 0.9)";
      ctx.beginPath();
      ctx.roundRect(rp.x - 36, rp.y - 34, 72, 16, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#e9d5ff";
      ctx.font = "700 9.5px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(`🌀 Siegel #${r.sealIndex}`, rp.x, rp.y - 23);
    }
    ctx.restore();
  }

    // Wave 4 (Dead Space × Cyberpunk × Destiny): Pre-baked Zero-GC point-light halos + cold industrial vignette
type WorldGlowTone = "amber" | "cyan" | "psy";
const WORLD_GLOW_CACHE: Partial<Record<WorldGlowTone, HTMLCanvasElement>> = {};
function getWorldGlowSprite(tone: WorldGlowTone): HTMLCanvasElement | null {
  if (typeof document === "undefined") return null;
  let c = WORLD_GLOW_CACHE[tone];
  if (c) return c;
  c = document.createElement("canvas");
  c.width = 64;
  c.height = 64;
  const gctx = c.getContext("2d");
  if (!gctx) return null;
  const pal: Record<WorldGlowTone, [string, string]> = {
    amber: ["rgba(255, 198, 112, 0.72)", "rgba(234, 118, 36, 0.24)"],
    cyan: ["rgba(148, 240, 255, 0.72)", "rgba(38, 184, 240, 0.24)"],
    psy: ["rgba(224, 170, 255, 0.75)", "rgba(168, 85, 247, 0.26)"],
  };
  const [inner, mid] = pal[tone];
  const gr = gctx.createRadialGradient(32, 32, 2, 32, 32, 32);
  gr.addColorStop(0, inner);
  gr.addColorStop(0.45, mid);
  gr.addColorStop(1, "rgba(0, 0, 0, 0)");
  gctx.fillStyle = gr;
  gctx.fillRect(0, 0, 64, 64);
  WORLD_GLOW_CACHE[tone] = c;
  return c;
}
let cachedVigW = 0;
let cachedVigH = 0;
let cachedVigBiome = "";
let cachedVigCanvas: HTMLCanvasElement | null = null;
const BIOME_ATMO: Record<MapBiome, [string, string]> = {
  kronmark: ["rgba(10, 8, 6, 0)", "rgba(12, 8, 6, 0.30)"],
  frostmark: ["rgba(170, 210, 240, 0.05)", "rgba(8, 20, 38, 0.46)"],
  aschewueste: ["rgba(230, 150, 60, 0.04)", "rgba(46, 20, 6, 0.42)"],
  blutmoor: ["rgba(90, 10, 24, 0.04)", "rgba(28, 2, 10, 0.52)"],
};
function getColdIndustrialVignette(w: number, h: number, biome: MapBiome = "kronmark"): HTMLCanvasElement | null {
  if (typeof document === "undefined" || w <= 0 || h <= 0) return null;
  if (cachedVigCanvas && cachedVigW === w && cachedVigH === h && cachedVigBiome === biome) return cachedVigCanvas;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const vctx = c.getContext("2d");
  if (!vctx) return null;
  const vig = vctx.createRadialGradient(w * 0.5, h * 0.5, Math.min(w, h) * 0.30, w * 0.5, h * 0.5, Math.max(w, h) * 0.74);
  vig.addColorStop(0, "rgba(0, 0, 0, 0)");
  vig.addColorStop(0.72, "rgba(8, 15, 24, 0.18)");
  vig.addColorStop(1, "rgba(4, 9, 16, 0.26)");
  vctx.fillStyle = vig;
  vctx.fillRect(0, 0, w, h);
  const atmo = BIOME_ATMO[biome] ?? BIOME_ATMO.kronmark;
  const ag = vctx.createRadialGradient(w * 0.5, h * 0.46, Math.min(w, h) * 0.22, w * 0.5, h * 0.5, Math.max(w, h) * 0.72);
  ag.addColorStop(0, atmo[0]);
  ag.addColorStop(1, atmo[1]);
  vctx.fillStyle = ag;
  vctx.fillRect(0, 0, w, h);
  cachedVigW = w;
  cachedVigH = h;
  cachedVigBiome = biome;
  cachedVigCanvas = c;
  return c;
}
  if (currentGfxQuality !== "perf") {
    ctx.save();
    const shaftAlpha = currentGfxQuality === "ultra" ? 0.055 : 0.032;
    const gShaft = ctx.createLinearGradient(0, 0, viewW * 0.65, viewH * 0.85);
    gShaft.addColorStop(0, `rgba(212, 162, 76, ${shaftAlpha})`);
    gShaft.addColorStop(0.55, `rgba(56, 189, 248, ${shaftAlpha * 0.55})`);
    gShaft.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = gShaft;
    ctx.beginPath();
    ctx.moveTo(viewW * 0.04, 0);
    ctx.lineTo(viewW * 0.28, 0);
    ctx.lineTo(viewW * 0.62, viewH);
    ctx.lineTo(viewW * 0.34, viewH);
    ctx.closePath();
    ctx.fill();
    if (currentGfxQuality === "ultra") {
      ctx.beginPath();
      ctx.moveTo(viewW * 0.56, 0);
      ctx.lineTo(viewW * 0.72, 0);
      ctx.lineTo(viewW * 0.96, viewH);
      ctx.lineTo(viewW * 0.78, viewH);
      ctx.closePath();
      ctx.fill();
    }
    const count = currentGfxQuality === "ultra" ? 36 : 16;
    const sec = time * 0.001;
    // Drifting diagonal cloud shadows across viewport (14 px/s, zero-allocation)
    const cloudCount = currentGfxQuality === "ultra" ? 3 : 2;
    ctx.fillStyle = currentGfxQuality === "ultra" ? "rgba(5, 4, 10, 0.14)" : "rgba(5, 4, 10, 0.10)";
    const spanW = viewW + 460;
    const spanH = viewH + 260;
    for (let c = 0; c < cloudCount; c++) {
      const cxCloud = (((sec * 14 + c * 390) % spanW) + spanW) % spanW - 230;
      const cyCloud = (((sec * 5.5 + c * 230) % spanH) + spanH) % spanH - 130;
      ctx.beginPath();
      ctx.ellipse(cxCloud, cyCloud, 210 + c * 36, 72 + c * 14, -0.26, 0, Math.PI * 2);
      ctx.fill();
    }
    for (let i = 0; i < count; i++) {
      const p = WORLD_EMBER_POOL[i];
      const px = (((p.u + sec * p.speedX) % 1) + 1) % 1 * viewW;
      const py = (((p.v + sec * p.speedY) % 1) + 1) % 1 * viewH;
      const pulse = 0.35 + 0.45 * Math.sin(sec * 1.9 + p.phase);
      ctx.fillStyle = p.cyan
        ? `rgba(56, 189, 248, ${pulse * 0.55})`
        : `rgba(230, 188, 104, ${pulse * 0.55})`;
      ctx.beginPath();
      ctx.arc(px, py, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    // Wave 4: Zero-GC point-light halos (castles, shrines, rifts, heroes) in lighter blend
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    const amberGlow = getWorldGlowSprite("amber");
    const cyanGlow = getWorldGlowSprite("cyan");
    const psyGlow = getWorldGlowSprite("psy");
    if (amberGlow && cyanGlow && psyGlow) {
      for (const tn of game.towns) {
        if (!explored(game, tn.x, tn.y)) continue;
        const tp = iso(tn.x, tn.y, cam);
        if (tp.x < -90 || tp.x > viewW + 90 || tp.y < -90 || tp.y > viewH + 90) continue;
        const pulse = 0.84 + 0.16 * Math.sin(sec * 2.1 + tn.x * 0.7);
        const r = 64 * pulse;
        ctx.globalAlpha = currentGfxQuality === "ultra" ? 0.52 : 0.36;
        ctx.drawImage(tn.owner === 0 ? amberGlow : cyanGlow, tp.x - r, tp.y - 16 - r, r * 2, r * 2);
      }
      for (const s of game.sites) {
        if ((s.kind !== "shrine" && s.kind !== "well") || !explored(game, s.x, s.y)) continue;
        const sp = iso(s.x, s.y, cam);
        if (sp.x < -70 || sp.x > viewW + 70 || sp.y < -70 || sp.y > viewH + 70) continue;
        const pulse = 0.82 + 0.18 * Math.sin(sec * 2.6 + s.y * 0.9);
        const r = 46 * pulse;
        ctx.globalAlpha = currentGfxQuality === "ultra" ? 0.48 : 0.34;
        ctx.drawImage(s.kind === "shrine" ? psyGlow : cyanGlow, sp.x - r, sp.y - 10 - r, r * 2, r * 2);
      }
      if (game.sevenSeals) {
        for (const r of game.sevenSeals.activeRifts) {
          if (r.sealed || !explored(game, r.x, r.y)) continue;
          const rp = iso(r.x, r.y, cam);
          if (rp.x < -90 || rp.x > viewW + 90 || rp.y < -90 || rp.y > viewH + 90) continue;
          const rad = 72 + 10 * Math.sin(sec * 3.1 + r.sealIndex);
          ctx.globalAlpha = 0.62;
          ctx.drawImage(psyGlow, rp.x - rad, rp.y - 8 - rad, rad * 2, rad * 2);
        }
      }
      for (let pi = 0; pi < game.players.length; pi++) {
        const h = game.players[pi].hero;
        if (!explored(game, h.x, h.y)) continue;
        const hp = iso(h.x, h.y, cam);
        if (hp.x < -60 || hp.x > viewW + 60 || hp.y < -60 || hp.y > viewH + 60) continue;
        ctx.globalAlpha = 0.36;
        ctx.drawImage(pi === 0 ? amberGlow : cyanGlow, hp.x - 36, hp.y - 14 - 36, 72, 72);
      }
    }
    // Volumetric cold industrial fog bands (Dead Space atmosphere, zero allocation)
    ctx.globalAlpha = currentGfxQuality === "ultra" ? 0.065 : 0.04;
    ctx.fillStyle = "#8ec5e8";
    const fogSpan = viewW + 520;
    for (let f = 0; f < 3; f++) {
      const fx = (((sec * (9 + f * 3) + f * 410) % fogSpan) + fogSpan) % fogSpan - 260;
      const fy = viewH * (0.24 + f * 0.28) + Math.sin(sec * 0.4 + f) * 18;
      ctx.beginPath();
      ctx.ellipse(fx, fy, 260 + f * 44, 54 + f * 12, -0.08, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    // Cached cold industrial vignette (0 per-frame gradient allocations)
    const vigCanvas = getColdIndustrialVignette(viewW, viewH, game.biome ?? "kronmark");
    if (vigCanvas) ctx.drawImage(vigCanvas, 0, 0);
    ctx.restore();
  }

}

export function stackLabel(unitId: keyof typeof UNITS, count: number) {
  return `${count} ${UNITS[unitId].name}`;
}

// ── M4B P0: Offscreen-Cache der statischen Weltebene (Boden, Terrain, Straßen, Nebelrand) ──
const STATIC_PAD = 480;
const STATIC_BANDS = 8;
let worldLayer: "all" | "static" | "dynamic" = "all";
let staticBand: { y0: number; y1: number } | null = null;
let staticCache: HTMLCanvasElement | null = null;
let staticCacheCtx: CanvasRenderingContext2D | null = null;
let staticBack: HTMLCanvasElement | null = null;
let staticBackCtx: CanvasRenderingContext2D | null = null;
let staticKey = "";
let staticViewKey = "";
let staticCamX = 0;
let staticCamY = 0;
let staticGame: Game | null = null;
const EMPTY_REACH = new Set<string>();
const EMPTY_PATH: PathNode[] = [];
export let staticCacheStats = { rebuilds: 0, hits: 0, bands: 0 };

type StaticJob = {
  camX: number;
  camY: number;
  key: string;
  game: Game;
  band: number;
  dpr: number;
  viewW: number;
  viewH: number;
};
let staticJob: StaticJob | null = null;

function ensureCanvas(
  canvas: HTMLCanvasElement | null,
  ctx: CanvasRenderingContext2D | null,
  cw: number,
  ch: number,
): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D | null } {
  if (!canvas) canvas = document.createElement("canvas");
  if (canvas.width !== cw || canvas.height !== ch) {
    canvas.width = cw;
    canvas.height = ch;
    ctx = canvas.getContext("2d", { alpha: false });
  }
  if (!ctx) ctx = canvas.getContext("2d", { alpha: false });
  return { canvas, ctx };
}

function paintStaticBand(
  target: CanvasRenderingContext2D,
  viewW: number,
  viewH: number,
  game: Game,
  cam: { x: number; y: number },
  dpr: number,
  band: number,
  bands: number,
  options?: { showCanvasMinimap?: boolean },
) {
  const top = -STATIC_PAD;
  const height = viewH + STATIC_PAD * 2;
  const y0 = top + (height * band) / bands;
  const y1 = top + (height * (band + 1)) / bands;
  target.setTransform(dpr, 0, 0, dpr, STATIC_PAD * dpr, STATIC_PAD * dpr);
  target.save();
  target.beginPath();
  const seam = 1.25 / Math.max(0.5, dpr);
  target.rect(-STATIC_PAD, y0 - seam, viewW + STATIC_PAD * 2, y1 - y0 + seam * 2);
  target.clip();
  worldLayer = "static";
  staticBand = bands > 1 ? { y0, y1 } : null;
  try {
    renderWorldLayers(target, viewW, viewH, game, cam, null, EMPTY_REACH, EMPTY_PATH, 0, options);
  } finally {
    staticBand = null;
    worldLayer = "all";
    target.restore();
  }
}


function applyFogToStaticCache(
  viewW: number,
  viewH: number,
  game: Game,
  cam: { x: number; y: number },
  dpr: number,
) {
  if (!staticCacheCtx) return;
  const target = staticCacheCtx;
  target.setTransform(dpr, 0, 0, dpr, STATIC_PAD * dpr, STATIC_PAD * dpr);
  const prevLayer = worldLayer;
  const prevBand = staticBand;
  worldLayer = "all";
  staticBand = null;
  const W = game.w;
  const H = game.h;
  const cTL = fromIso(-180 - STATIC_PAD, -260 - STATIC_PAD, cam);
  const cTR = fromIso(viewW + 180 + STATIC_PAD, -260 - STATIC_PAD, cam);
  const cBL = fromIso(-180 - STATIC_PAD, viewH + 140 + STATIC_PAD, cam);
  const cBR = fromIso(viewW + 180 + STATIC_PAD, viewH + 140 + STATIC_PAD, cam);
  const minX = Math.max(0, Math.min(cTL.x, cTR.x, cBL.x, cBR.x) - 3);
  const maxX = Math.min(W - 1, Math.max(cTL.x, cTR.x, cBL.x, cBR.x) + 3);
  const minY = Math.max(0, Math.min(cTL.y, cTR.y, cBL.y, cBR.y) - 3);
  const maxY = Math.min(H - 1, Math.max(cTL.y, cTR.y, cBL.y, cBR.y) + 3);
  try {
    // drawSeamlessFogPass nutzt STATIC_PAD nur wenn worldLayer === "static".
    worldLayer = "static";
    // M5: Nebel nicht in den Cache einbacken. Das Einbacken machte den folgenden
    // Cache-Blit auf SwiftShader/integrierter GPU um ~200 ms teurer.
    prepareFogOverlay(game, cam, viewW, viewH, minX, maxX, minY, maxY);
    // M5: kein kachelweiser Frontier-Mist auf dem Cache — ueberlappende Ellipsen erzeugten das Rauten-Gitter.
  } finally {
    worldLayer = prevLayer;
    staticBand = prevBand;
  }
}

function rebuildStaticFull(
  viewW: number,
  viewH: number,
  game: Game,
  cam: { x: number; y: number },
  dpr: number,
  key: string,
  options?: { showCanvasMinimap?: boolean },
) {
  const cw = Math.ceil((viewW + STATIC_PAD * 2) * dpr);
  const ch = Math.ceil((viewH + STATIC_PAD * 2) * dpr);
  const made = ensureCanvas(staticCache, staticCacheCtx, cw, ch);
  staticCache = made.canvas;
  staticCacheCtx = made.ctx;
  if (!staticCacheCtx) return;
  paintStaticBand(staticCacheCtx, viewW, viewH, game, cam, dpr, 0, 1, options);
  staticKey = key;
  staticViewKey = `${viewW}x${viewH}|${dpr.toFixed(3)}|${zoom.toFixed(3)}|${currentGfxQuality}|${showGrid ? 1 : 0}|${currentMapLens}|${game.seed}|${game.biome ?? ""}`;
  staticCamX = cam.x;
  staticCamY = cam.y;
  staticGame = game;
  staticJob = null;
  staticCacheStats.rebuilds++;
  applyFogToStaticCache(viewW, viewH, game, cam, dpr);
}

function stepStaticJob(
  viewW: number,
  viewH: number,
  game: Game,
  cam: { x: number; y: number },
  dpr: number,
  key: string,
  options?: { showCanvasMinimap?: boolean },
  finish = false,
) {
  if (!staticJob || staticJob.key !== key || staticJob.game !== game) {
    // Zentrum etwas voraus in Bewegungsrichtung, damit der neue Cache die Fahrt abdeckt.
    const dirX = cam.x - staticCamX;
    const dirY = cam.y - staticCamY;
    const leadX = Math.abs(dirX) < 1 ? 0 : Math.sign(dirX) * STATIC_PAD * 0.42;
    const leadY = Math.abs(dirY) < 1 ? 0 : Math.sign(dirY) * STATIC_PAD * 0.42;
    staticJob = { camX: cam.x + leadX, camY: cam.y + leadY, key, game, band: 0, dpr, viewW, viewH };
  }
  const job = staticJob;
  const cw = Math.ceil((viewW + STATIC_PAD * 2) * dpr);
  const ch = Math.ceil((viewH + STATIC_PAD * 2) * dpr);
  const made = ensureCanvas(staticBack, staticBackCtx, cw, ch);
  staticBack = made.canvas;
  staticBackCtx = made.ctx;
  if (!staticBackCtx) return;
  // M5: Auch am Cache-Rand hoechstens zwei Streifen pro Frame, damit kein 4-Streifen-Spike entsteht.
  const limit = job.band + 1;
  while (job.band < limit && job.band < STATIC_BANDS) {
    paintStaticBand(staticBackCtx, viewW, viewH, game, { x: job.camX, y: job.camY }, dpr, job.band, STATIC_BANDS, options);
    job.band++;
    staticCacheStats.bands++;
  }
  if (job.band >= STATIC_BANDS) {
    const prev = staticCache;
    const prevCtx = staticCacheCtx;
    staticCache = staticBack;
    staticCacheCtx = staticBackCtx;
    staticBack = prev;
    staticBackCtx = prevCtx;
    staticKey = job.key;
    staticViewKey = `${viewW}x${viewH}|${dpr.toFixed(3)}|${zoom.toFixed(3)}|${currentGfxQuality}|${showGrid ? 1 : 0}|${currentMapLens}|${game.seed}|${game.biome ?? ""}`;
    staticCamX = job.camX;
    staticCamY = job.camY;
    staticGame = job.game;
    staticJob = null;
    staticCacheStats.rebuilds++;
    applyFogToStaticCache(viewW, viewH, game, { x: staticCamX, y: staticCamY }, dpr);
  }
}

export function renderWorld(
  ctx: CanvasRenderingContext2D,
  viewW: number,
  viewH: number,
  game: Game,
  cam: { x: number; y: number },
  hover: { x: number; y: number } | null,
  reach: Set<string>,
  path: PathNode[],
  time: number,
  options?: { showCanvasMinimap?: boolean },
) {
  if (typeof document === "undefined" || viewW <= 0 || viewH <= 0) {
    worldLayer = "all";
    renderWorldLayers(ctx, viewW, viewH, game, cam, hover, reach, path, time, options);
    return;
  }
  const dpr = ctx.getTransform().a || 1;
  const key = `${viewW}x${viewH}|${dpr.toFixed(3)}|${zoom.toFixed(3)}|${currentGfxQuality}|${showGrid ? 1 : 0}|${currentMapLens}|${game.seed}|${game.day}|${game.turn}|${game.biome ?? ""}|${sheetEpoch}`;
  const viewKey = `${viewW}x${viewH}|${dpr.toFixed(3)}|${zoom.toFixed(3)}|${currentGfxQuality}|${showGrid ? 1 : 0}|${currentMapLens}|${game.seed}|${game.biome ?? ""}`;
  const contentDirty = !staticCache || staticGame !== game || staticKey !== key;
  const viewChanged = !staticCache || staticViewKey !== viewKey;
  if (contentDirty && viewChanged) {
    rebuildStaticFull(viewW, viewH, game, cam, dpr, key, options);
    staticViewKey = viewKey;
  } else if (contentDirty) {
    // Sprite-Load, Zug oder Nebel: alten Cache weiterzeigen und streifenweise erneuern.
    const edgeNow = Math.max(Math.abs(cam.x - staticCamX), Math.abs(cam.y - staticCamY));
    stepStaticJob(viewW, viewH, game, cam, dpr, key, options, edgeNow > STATIC_PAD - 2);
  } else {
    const dx = cam.x - staticCamX;
    const dy = cam.y - staticCamY;
    const edge = Math.max(Math.abs(dx), Math.abs(dy));
    const inside = edge <= STATIC_PAD - 2;
    if (!inside) {
      stepStaticJob(viewW, viewH, game, cam, dpr, key, options, true);
    } else if (edge > STATIC_PAD * 0.08 || staticJob) {
      stepStaticJob(viewW, viewH, game, cam, dpr, key, options, false);
    } else {
      staticCacheStats.hits++;
    }
  }
  if (!staticCache || !staticCacheCtx) {
    worldLayer = "all";
    renderWorldLayers(ctx, viewW, viewH, game, cam, hover, reach, path, time, options);
    return;
  }
  const ox = cam.x - staticCamX;
  const oy = cam.y - staticCamY;
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(
    staticCache,
    Math.round((STATIC_PAD - ox) * dpr),
    Math.round((STATIC_PAD - oy) * dpr),
    Math.round(viewW * dpr),
    Math.round(viewH * dpr),
    0,
    0,
    Math.round(viewW * dpr),
    Math.round(viewH * dpr),
  );
  ctx.restore();
  drawFogOverlay(ctx, viewW, viewH, ox, oy, dpr);
  worldLayer = "dynamic";
  try {
    renderWorldLayers(ctx, viewW, viewH, game, cam, hover, reach, path, time, options);
  } finally {
    worldLayer = "all";
  }
}
