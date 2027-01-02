import { AI_INTENT_LABELS_DE, RUNE_SMITH, UNITS } from "./content";
import { artifactIconSrc } from "./artifactIcons";
import {
  HERO_WALK_DT_CAP,
  advanceWalkTrack,
  createWalkTrack,
  getHeroDisplayPos,
  heroApproachFor,
  heroGaitPhase,
  heroGallopPose,
  heroWalkFor,
  softRoute,
  sampleInterpolatedLift,
  setHeroDisplayPos,
  walkTrackMoving,
  type WalkPoint,
  type WalkTrack,
} from "./heroWalk";
import { dressKnight } from "./heroDress";
import { GAIT_TALL, gaitFrame, gaitStep, type GaitStep } from "./heroGait";
import { getSpriteFootAnchorY, getSpriteMetrics } from "./spriteRig";
import {
  type BIOME_LOOK,
  FREE_CITY,
  lookAt,
  paintLands,
  castShadow,
  crestSprite,
  noiseTile,
  paintGround,
  paintTileDecor,
  regionsFor,
  softShadow,
  tilePattern,
  tinted,
  windSway,
  ART,
} from "./worldArt";
import { mainUnit } from "./marshal";
import { isWorld, landMap } from "./worldMap";
import { drawMapFx, trackMapFx } from "./mapFx";
import { cartsByTile, drawCart, drawSupplyGround, drawSupplySigns } from "./supplyArt";
import { drawNpcMarks, npcActorsAt, npcGroundOf, npcShowActive, npcSpotlight, type NpcActor } from "./npcShow";
import { drawAnimatedSheet, preloadAllSpriteSheets } from "./spriteSheet";
export { getSpriteFootAnchorY };
import {
  MAP_H,
  MAP_W,
  currentWeekEvent,
  seasonOfWeek,
  explored,
  heroSight,
  evaluateRouteSafety,
  getLordIntent,
  inSight,
  sightKey,
  type Game,
  type Hero,
  type PathNode,
  labelRes,
  terrainAt,
  type Terrain,
  type MapBiome,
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
function onBody(sx: number, sy: number, footX: number, footY: number, h: number, src: string, flipX = 1, anchor?: number, pad = 0): boolean {
  if (sy > footY + h * 0.3 || sy < footY - h || Math.abs(sx - footX) > h) return false;
  const img = sheet(src);
  const mask = img && bodyMask(img);
  if (!img || !mask) return false;
  const u = Math.floor((((sx - footX) * flipX) / (h * (img.naturalWidth / img.naturalHeight)) + 0.5) * 32);
  const v = Math.floor(((sy - footY) / h + (anchor ?? getSpriteMetrics(img).footAnchorY)) * 32);
  for (let b = Math.max(0, v - pad); b <= Math.min(31, v + pad); b++) for (let a = Math.max(0, u - pad); a <= Math.min(31, u + pad); a++) if (mask[b * 32 + a]) return true;
  return false;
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
  const test = (x: number, y: number, h: number, src: string, flip = 1, up = 0, wx = x, wy = y, pad = 0) => {
    const p = iso(wx, wy, cam);
    const foot = p.y - liftOf(terrainAt(game, Math.round(wx), Math.round(wy))) + T / 2 + 2;
    if (!onBody(sx, sy, p.x, foot - up, h, src, flip, undefined, pad)) return;
    best = (x + y) * 1000 + x;
    hit = { x, y };
  };
  for (const m of game.mines) {
    if (!near(m.x, m.y, T * 1.4)) continue;
    const live = inSight(game, m.x, m.y);
    // Versetzte Minenbilder behandelt pickTile selbst.
    if (!live || !mineShiftSide(game, m.x, m.y)) test(m.x, m.y, live ? mineHeight(game, m.x, m.y) : T * 1.2, `/game/mine-${m.resource}.png`, 1, 0, m.x, m.y, 2);
    if (sideOf(m) < 0) continue;
    // Die Fahne gehört zum Ort: Wer auf sie zeigt, meint die Mine.
    const p = iso(m.x, m.y, cam);
    const s = live ? mineShiftSide(game, m.x, m.y) : 0;
    const fx = sx - (p.x + s * tw() * 0.95 + tw() * 0.24);
    const fy = p.y - liftOf(terrainAt(game, m.x, m.y)) + T * 0.28 + 2 - (s ? T * 0.35 : 0) - sy;
    if (fx < -5 * zoom || fx > 28 * zoom || fy < 0 || fy > 54 * zoom || (fx > 5 * zoom && fy < 28 * zoom)) continue;
    best = (m.x + m.y) * 1000 + m.x;
    hit = { x: m.x, y: m.y };
  }
  for (const m of game.monsters) {
    if (!near(m.x, m.y, T * 1.35) || !inSight(game, m.x, m.y)) continue;
    const id = beastSheetId(m.army);
    test(m.x, m.y, T * (id === "wolf" ? 1.05 : 1.35), `/game/${id}.png`, beastFacing(game, m.x, m.y));
  }
  for (const c of game.chests) {
    if (!near(c.x, c.y, T) || !inSight(game, c.x, c.y)) continue;
    test(c.x, c.y, T * 0.85, "/game/chest.png");
    if (c.art) test(c.x, c.y, T * 0.68, artifactIconSrc(c.art), 1, T * 0.38);
  }
  for (const s of game.sites ?? []) {
    if (s.used || !near(s.x, s.y, T * 1.7)) continue;
    test(s.x, s.y, T * siteTall(s.kind), siteIconSrc(s.kind));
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
    const smith = m.name === RUNE_SMITH.name;
    const mh = T * (smith ? 1.9 : 1.44);
    if (near(m.x, m.y, mh, at.x, at.y)) test(m.x, m.y, mh, smith ? RUNE_SMITH.figure : "/game/merchant-caravan.png", 1, 0, at.x, at.y);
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
  for (const h of game.players[game.turn].reserve ?? []) {
    if (near(h.x, h.y, T * 2.25) && !game.towns.some((t) => t.x === h.x && t.y === h.y)) test(h.x, h.y, T * (h.troop ? 1.5 : 2.25), h.troop ? `/game/${mainUnit(h)}.png` : "/game/hero-knight-red.webp");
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
/** Nur Bilder, die im Kartengrund stecken, machen ihn ungueltig; sonst malt jede nachgeladene Figur die ganze Karte neu. */
const GROUND_ART = /(meadow-painterly|pine-painterly|oak-painterly|peak|sand|water|basalt_stone|ruined_cobble)\.\w+$/;
function sheet(src: string): HTMLImageElement | null {
  if (src.endsWith(".webp") && !src.includes("/pbr/") && !src.includes("/sheets/") && !src.includes("/fx/") && !src.includes("/figuren/")) {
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
            img.onload = () => { rec.ok = true; if (GROUND_ART.test(k)) sheetEpoch++; };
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
      if (GROUND_ART.test(src)) sheetEpoch++;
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

const mirrorCache = new WeakMap<HTMLImageElement, HTMLCanvasElement>();
/** Nicht nahtlose Texturen gespiegelt zu 2×2 legen, damit die Kachelkanten verschwinden. */
function mirrored(img: HTMLImageElement | null): HTMLImageElement | HTMLCanvasElement | null {
  if (!img) return null;
  let c = mirrorCache.get(img);
  if (!c) {
    const w = img.naturalWidth;
    const h = img.naturalHeight;
    c = document.createElement("canvas");
    c.width = w * 2;
    c.height = h * 2;
    const g = c.getContext("2d", ART);
    if (!g) return img;
    for (let i = 0; i < 4; i++) {
      g.setTransform(i & 1 ? -1 : 1, 0, 0, i >> 1 ? -1 : 1, (i & 1) * w * 2, (i >> 1) * h * 2);
      g.drawImage(img, 0, 0);
    }
    mirrorCache.set(img, c);
  }
  return c;
}
/** Weltfester Boden: ctx kurz in Welteinheiten (Zoom 1, Landhoehe) stellen und zeichnen. */
function inWorldUnits(ctx: CanvasRenderingContext2D, cam: { x: number; y: number }, draw: () => void) {
  ctx.save();
  ctx.translate(cam.x, cam.y - 10 * zoom);
  ctx.scale(zoom, zoom);
  draw();
  ctx.restore();
}
function mapRegions(game: Game) {
  // Nur Gras wird im Spiel zu Strasse; Wasser, Wald, Sand und Fels haengen allein am Kartenaufbau.
  return regionsFor(`${game.seed}|${game.w}x${game.h}|${game.biome ?? ""}`, game.terrain, game.w, game.h);
}
function drawGround(ctx: CanvasRenderingContext2D, game: Game, cam: { x: number; y: number }, viewW: number, viewH: number, pad: number) {
  const top = staticBand ? staticBand.y0 : -pad;
  const height = staticBand ? staticBand.y1 - staticBand.y0 : viewH + pad * 2;
  const left = staticBand ? staticBand.x0 : -pad;
  const width = staticBand ? staticBand.x1 - staticBand.x0 : viewW + pad * 2;
  const biome = isWorld(game) ? "kronmark" : (game.biome ?? "kronmark");
  inWorldUnits(ctx, cam, () => {
    paintGround(
      ctx,
      mapRegions(game),
      biome,
      {
        base: biome === "aschewueste" ? mirrored(sheet("/game/sand.png")) : sheet("/game/meadow-painterly.webp"),
        sand: mirrored(sheet("/game/sand.png")),
        water: mirrored(sheet("/game/water.png")),
        rock: sheet("/game/pbr/basalt_stone.webp"),
      },
      (left - cam.x) / zoom - 1,
      (top - cam.y) / zoom - 1,
      width / zoom + 2,
      height / zoom + 24,
    );
    if (isWorld(game)) paintLands(ctx, game, (left - cam.x) / zoom, (top - cam.y) / zoom, width / zoom, height / zoom);
  });
}

interface BlitOpts {
  breath?: number;
  lean?: number;
  flipX?: number;
  /** Gedreht auf dem Boden stehend statt flach zum Betrachter. */
  heading?: Heading;
  /** Bewegtes Bild an Stelle des gemalten, unten um GAIT_TALL laenger. */
  frame?: HTMLCanvasElement;
  noShadow?: boolean;
  /** Scherung um den Fusspunkt: Wind und Gewichtsverlagerung. */
  sway?: number;
  /** Steht der eigene Held dahinter, scheint er durch. */
  veil?: boolean;
  stepLift?: number;
  footAnchorY?: number;
}

// Track persistent hero facing on Overworld so the horse faces its travel direction smoothly
const heroLastFacing: Record<number, 1 | -1> = { 0: 1, 1: -1 };
/** Lage des Reiters im Raum: Blickseite, Verkuerzung und Gefaelle vom Schweif zum Kopf. */
export interface Heading { flip: 1 | -1; narrow: number; slope: number }
const heroHeadings: Record<number, Heading> = {};
/**
 * Das Bild zeigt den Reiter von der Seite. Damit er nicht seitlich ueber die Karte rutscht, senkt sich beim Ritt nach vorn
 * der Kopf und hebt sich beim Ritt nach hinten, wie bei einem auf dem Boden gedrehten Pferd. Die Blickseite springt um:
 * Jede Zwischenstufe waere ein gequetschtes Bild. Fast senkrecht bleibt sie, sonst klappt er in jeder Kurve um.
 */
export function heroHeading(i: number, dirX: number, dirY: number, moving: boolean, dt: number, reduced: boolean): Heading {
  const h = (heroHeadings[i] ??= { flip: heroLastFacing[i] ?? 1, narrow: 1, slope: 0 });
  const sx = dirX - dirY;
  const depth = dirX + dirY;
  const len = Math.hypot(sx, depth) || 1;
  if (moving && Math.abs(sx) / len > 0.3) h.flip = sx > 0 ? 1 : -1;
  heroLastFacing[i] = h.flip;
  const steep = moving && !reduced ? depth / len : 0;
  const ease = 1 - Math.exp(-dt * 11);
  h.slope += (steep * HEADING_SLOPE - h.slope) * ease;
  h.narrow += (1 - HEADING_NARROW * steep * steep - h.narrow) * ease;
  return h;
}
/** Weicher Schatten unter dem Bauch und ein dunkler Abdruck je Huf, beides in derselben Lage wie das Bild. */
function drawHoofShadows(ctx: CanvasRenderingContext2D, x: number, foot: number, height: number, at: Heading, step: GaitStep, belly: number) {
  const k = height / 320;
  ctx.save();
  ctx.translate(x, foot);
  ctx.transform(at.narrow, at.slope * at.flip, 0, 1, 0, 0);
  ctx.scale(at.flip * k, k);
  ctx.translate(-138, -318);
  const blot = (cx: number, cy: number, rx: number, ry: number, alpha: number) => {
    ctx.globalAlpha = alpha;
    softShadow(ctx, cx, cy, rx, ry);
  };
  blot(142, 306, 112, 24, belly);
  for (const h of step.hooves) blot(h.x, h.ground - 2, 22, 8, Math.max(0.1, 1 - h.gap / 26));
  ctx.restore();
}
const HEADING_SLOPE = 0.36;
const HEADING_NARROW = 0.2;

/** Farbiger Schein am Boden, weich auslaufend und unter den Füßen statt als Scheibe davor. */
function groundGlow(ctx: CanvasRenderingContext2D, x: number, foot: number, rx: number, ry: number, rgb: string, alpha: number) {
  ctx.save();
  ctx.translate(x, foot - ry * 0.55);
  ctx.scale(rx * 1.35, ry * 1.35);
  const g = ctx.createRadialGradient(0, 0, 0.1, 0, 0, 1);
  g.addColorStop(0, `rgba(${rgb}, ${Math.min(1, alpha * 1.5).toFixed(2)})`);
  g.addColorStop(0.6, `rgba(${rgb}, ${(alpha * 0.8).toFixed(2)})`);
  g.addColorStop(1, `rgba(${rgb}, 0)`);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, 1, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** Bilder auf dem Feld unter dem Zeiger, so wie blit() sie gerade gezeichnet hat. */
type Spot = { img: HTMLImageElement; x: number; top: number; w: number; h: number; flip: number };
const spots: Spot[] = [];
let spotOn = false;
const contours = new WeakMap<HTMLImageElement, Map<string, HTMLCanvasElement>>();
/** Nur der Umriss des Bilds in einer Farbe, innen frei. Einmal je Bild, Farbe und Groessenstufe gerechnet. */
function contour(img: HTMLImageElement, color: string, h: number): HTMLCanvasElement {
  const step = Math.max(24, Math.round(h / 24) * 24);
  const key = color + step;
  let known = contours.get(img);
  const old = known?.get(key);
  if (old) return old;
  if (!known || known.size > 5) contours.set(img, (known = new Map()));
  const c = document.createElement("canvas");
  const w = (step * img.naturalWidth) / Math.max(1, img.naturalHeight);
  c.width = Math.ceil(w) + 16;
  c.height = step + 16;
  const g = c.getContext("2d")!;
  // Erst einmal verkleinern: 33-mal das große Vorbild zu skalieren wäre beim Scrollen als Hänger spürbar.
  const small = document.createElement("canvas");
  small.width = Math.ceil(w);
  small.height = step;
  small.getContext("2d")!.drawImage(img, 0, 0, w, step);
  for (const [rad, alpha] of [[7, 0.06], [2.2, 1]]) {
    g.globalAlpha = alpha;
    for (let a = 0; a < 16; a++) g.drawImage(small, 8 + Math.cos((a * Math.PI) / 8) * rad, 8 + Math.sin((a * Math.PI) / 8) * rad);
  }
  g.globalAlpha = 1;
  g.globalCompositeOperation = "source-in";
  g.fillStyle = color;
  g.fillRect(0, 0, c.width, c.height);
  g.globalCompositeOperation = "destination-out";
  g.drawImage(small, 8, 8);
  known.set(key, c);
  return c;
}
/** Farben der Lager auf der Karte: beide Spieler, dann der Eiserne Fürst. */
export const SIDE_COLORS = ["#c62f28", "#3b7fd0", "#d97706"];
export const sideOf = (o: { owner: number | null; lordHold?: boolean }) => (o.lordHold ? 2 : (o.owner ?? -1));
/** Name und Besitzer des Orts auf diesem Feld; nur für gezeichnete Orte aufrufen. */
export function spotLabel(game: Game, x: number, y: number): { text: string; side: number } | null {
  const here = (o: { x: number; y: number }) => o.x === x && o.y === y;
  const held = game.mines.find(here) ?? game.towns.find(here);
  if (held) {
    const side = sideOf(held);
    const who = side < 0 ? "frei" : side === 2 ? `besetzt von ${game.lord?.name ?? "Calder"}` : side === game.turn ? "gehört dir" : `gehört ${game.players[side].name}`;
    return { text: `${"resource" in held ? labelRes(held.resource).split(" ")[1] : held.name} · ${who}`, side };
  }
  const mine = game.players[game.turn].reserve?.find(here);
  if (mine) return { text: `${mine.name} · noch ${mine.mp} Marsch`, side: game.turn };
  // Was im Nebel steht, verrät auch das Schild nicht (P-68).
  const live = inSight(game, x, y);
  const text = (live ? game.monsters.find(here)?.name ?? (game.lord?.alive && here(game.lord) ? game.lord.name : null) : null) ?? game.merchants?.find(here)?.name
    ?? game.sites.find((o) => !o.used && here(o))?.title ?? (game.chests.some(here) ? "Truhe" : null);
  return text ? { text, side: -1 } : null;
}
/** Leuchtender Umriss und Namensschild für den Ort unter dem Zeiger. Ohne gezeichneten Ort false. */
export function drawSpotMark(ctx: CanvasRenderingContext2D, game: Game, x: number, y: number, color: string, viewW: number): boolean {
  if (!spots.length) return false;
  let top = 1e9;
  for (const s of spots) {
    const c = contour(s.img, color, s.h);
    const k = s.h / (c.height - 16);
    ctx.save();
    ctx.translate(s.x, s.top);
    ctx.scale(s.flip, 1);
    ctx.drawImage(c, -s.w / 2 - 8 * k, -8 * k, c.width * k, c.height * k);
    ctx.restore();
    top = Math.min(top, s.top);
  }
  const label = spotLabel(game, x, y);
  if (!label) return true;
  ctx.save();
  ctx.font = '600 14px "Source Sans 3", sans-serif';
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  const w = ctx.measureText(label.text).width + (label.side < 0 ? 20 : 30);
  const lx = Math.max(6, Math.min(viewW - w - 6, spots[0].x - w / 2));
  const ly = Math.max(56, top - 34);
  ctx.fillStyle = "rgba(18, 12, 14, 0.94)";
  ctx.strokeStyle = "#8a6a34";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(lx, ly, w, 25, 4);
  ctx.fill();
  ctx.stroke();
  if (label.side >= 0) {
    ctx.fillStyle = SIDE_COLORS[label.side];
    ctx.fillRect(lx + 7, ly + 5, 6, 15);
  }
  ctx.fillStyle = "#efe2c4";
  ctx.fillText(label.text, lx + (label.side < 0 ? 10 : 20), ly + 13.5);
  ctx.restore();
  return true;
}
/** Fahne des Besitzers. Neben der Farbe unterscheidet die Form: Krone, Raute mit Kerbe, zerrissen mit Balken. */
function drawBanner(ctx: CanvasRenderingContext2D, px: number, py: number, side: number, time: number) {
  const z = zoom;
  const top = py - 50 * z;
  const len = 27 * z;
  const hgt = 19 * z;
  const wave = (u: number) => Math.sin(time / 260 - u * 4 + px * 0.01) * 2.4 * z * u;
  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  for (const [col, wid] of [["#140d08", 4.2], ["#a07a45", 2]] as const) {
    ctx.strokeStyle = col;
    ctx.lineWidth = wid * z;
    ctx.beginPath();
    ctx.moveTo(px, py + 4 * z);
    ctx.lineTo(px, top - 3 * z);
    ctx.stroke();
  }
  ctx.fillStyle = "#e8c46a";
  ctx.beginPath();
  ctx.ellipse(px, top - 4 * z, 2.6 * z, 2.6 * z, 0, 0, Math.PI * 2);
  ctx.fill();
  const at = (u: number, v: number) => [px + u * len, top + v * hgt + wave(u)] as const;
  const line = (pts: readonly (readonly [number, number])[]) => {
    ctx.beginPath();
    pts.forEach(([u, v], i) => (i ? ctx.lineTo(...at(u, v)) : ctx.moveTo(...at(u, v))));
  };
  const end: [number, number][] = side === 0 ? [[1, 0], [1, 1]] : side === 1 ? [[1, 0], [0.72, 0.5], [1, 1]] : [[1, 0.05], [0.8, 0.3], [0.96, 0.5], [0.74, 0.72], [0.88, 1]];
  line([[0, 0], [0.25, 0], [0.5, 0], [0.75, 0], ...end, [0.7, 1], [0.5, 1], [0.25, 1], [0, 1]]);
  ctx.closePath();
  ctx.fillStyle = SIDE_COLORS[side];
  ctx.fill();
  ctx.strokeStyle = "#140d08";
  ctx.lineWidth = 1.5 * z;
  ctx.stroke();
  ctx.strokeStyle = ctx.fillStyle = side === 2 ? "#1c120c" : side === 1 ? "#e6eef7" : "#f0c860";
  ctx.lineWidth = 2.6 * z;
  if (side < 2) {
    line(side ? [[0.38, 0.2], [0.58, 0.5], [0.38, 0.8], [0.18, 0.5]] : [[0.27, 0.8], [0.2, 0.3], [0.37, 0.52], [0.5, 0.18], [0.63, 0.52], [0.8, 0.3], [0.73, 0.8]]);
    ctx.fill();
  } else {
    line([[0.12, 0.78], [0.42, 0.22]]);
    ctx.stroke();
    line([[0.42, 0.82], [0.72, 0.26]]);
    ctx.stroke();
  }
  ctx.restore();
}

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
    // Mitte des Schattens zwischen vorderen und hinteren Füßen, nicht unter der untersten Bildzeile: Sonst schwebt die Figur.
    const ry = Math.max(4, height * 0.11);
    softShadow(ctx, footX, footY - ry * 0.5, Math.max(10, w * Math.max(0.3, metrics.footSpanFrac * 0.72)), ry);
  }
  const breath = opts?.breath ?? 0;
  const lean = opts?.lean ?? 0;
  const flipX = opts?.flipX ?? 1;
  const sway = opts?.sway ?? 0;
  const stepLift = opts?.stepLift ?? 0;
  const footAnchorY = opts?.footAnchorY ?? metrics.footAnchorY;
  const veil = opts?.veil && veilY + veilCam.y < footY - th() * 0.5 ? Math.max(0.5, treeVeil(footX, footY, height * 0.8, veilCam)) : 1;
  if (veil < 1) ctx.globalAlpha = veil;
  if (breath !== 0 || lean !== 0 || flipX !== 1 || stepLift !== 0 || sway !== 0 || opts?.heading) {
    ctx.save();
    ctx.translate(footX, footY - stepLift);
    if (lean !== 0) ctx.rotate(lean);
    if (sway !== 0) ctx.transform(1, 0, -sway, 1, 0, 0);
    if (opts?.heading) ctx.transform(opts.heading.narrow, opts.heading.slope * flipX, 0, 1, 0, 0);
    ctx.scale(flipX * (1 - breath * 0.5), 1 + breath);
    ctx.drawImage(opts?.frame ?? img, -w / 2, -height * footAnchorY, w, opts?.frame ? height * GAIT_TALL : height);
    ctx.restore();
  } else {
    ctx.drawImage(img, footX - w / 2, footY - height * footAnchorY, w, height);
  }
  if (veil < 1) ctx.globalAlpha = 1;
  if (spotOn) spots.push({ img, x: footX, top: footY - height * footAnchorY, w, h: height, flip: flipX });
}


function siteIconSrc(kind: NonNullable<Game["sites"]>[number]["kind"]): string {
  if (kind === "watchtower" || kind === "wonder") return "/game/peak.png";
  if (kind === "shrine" || kind === "well") return "/game/flowers.png";
  if (kind === "cave") return "/game/figuren/hoehle.webp";
  return kind === "hermit" ? "/game/bush.png" : "/game/boulder.png";
}

/** So hoch sitzt die Fahne hinter der Rotte, damit sie über den Köpfen weht. */
const partyPole = (h: Hero) => (mainUnit(h) === "rider" ? 1 : 0.8);

/** Ein stehendes Heer: der Ritter des Helden in seinen Farben, beim Trupp seine stärkste Truppe. */
function drawParty(ctx: CanvasRenderingContext2D, h: Hero, x: number, foot: number, flipX: number, breath: number, stepLift = 0): void {
  const id = h.troop ? mainUnit(h) : "";
  const img = sheet(h.troop ? `/game/${id}.png` : "/game/hero-knight-red.webp");
  if (!img) return;
  if (h.troop) blit(ctx, img, x, foot, th() * (id === "rider" ? 1.75 : 1.5), { flipX, breath, stepLift });
  else {
    // Gleicher Schlüssel wie beim geführten Helden, damit jedes Aussehen nur einmal gemalt wird.
    const key = h.look ? `0|${h.look.cloak}${h.look.armor}${h.look.helm}` : "0";
    blit(ctx, img, x, foot + 1, th() * 2.25, { flipX, breath, footAnchorY: 318 / 320, frame: gaitFrame(h.look ? dressKnight(img, key, h.look) : img, key, 0, 0) });
  }
}

/** Höhe einer Stätte in Feldhöhen. */
const siteTall = (kind: NonNullable<Game["sites"]>[number]["kind"]) => (kind === "cave" ? 1.7 : 0.9);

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


/** Gruppen in der Naehe des Helden wenden sich ihm zu, sonst feste Blickrichtung je Feld. */
function beastFacing(game: Game, x: number, y: number): 1 | -1 {
  const h = game.players[game.turn].hero;
  const side = x - y - (h.x - h.y);
  if (side !== 0 && Math.abs(h.x - x) + Math.abs(h.y - y) <= 6) return side < 0 ? 1 : -1;
  return (x + y) % 2 === 0 ? 1 : -1;
}
/** Gewichtsverlagerung; direkt neben dem Helden unruhig und drohend. */
function beastSway(game: Game, x: number, y: number, time: number): number {
  const h = game.players[game.turn].hero;
  const close = Math.abs(h.x - x) + Math.abs(h.y - y) <= 3;
  const ph = hash(x, y) % 9;
  return Math.sin(time / (close ? 300 : 900) + ph) * (close ? 0.035 : 0.018);
}
/** Baeume vor dem eigenen Helden werden durchscheinend, damit er nie verschwindet. */
let veilX = -1e9;
let veilY = 0;
let veilCam = { x: 0, y: 0 };
function treeVeil(tx: number, ty: number, h: number, cam: { x: number; y: number }): number {
  const dx = Math.abs(tx - (veilX + cam.x)) / (h * 0.62);
  const dy = ty - (veilY + cam.y);
  if (dy <= 0 || dy > h * 1.15 || dx >= 1) return 1;
  return Math.min(1, 0.34 + dx * dx * 0.8);
}

const TREE_SRC = ["/game/pine-painterly.webp", "/game/oak-painterly.webp"];
/** Alle Baeume eines Felds in fester Lage; dieselbe Quelle fuer Bild und Schlagschatten. */
function eachTree(
  game: Game,
  idx: EntityIndex,
  x: number,
  y: number,
  t: Terrain,
  cx: number,
  foot: number,
  draw: (img: HTMLImageElement, x: number, y: number, h: number, flip: 1 | -1, n: number) => void,
) {
  const key = y * game.w + x;
  if (idx.clearing[key]) return;
  if (t === "forest") {
    const h1 = hash(x, y);
    const h2 = hash(x + 7, y + 3);
    const back = sheet(TREE_SRC[h2 % 2]);
    if (back) draw(back, cx + ((h2 % 11) - 5) * zoom * 2.4, foot - th() * 0.24, th() * (1.65 + (h2 % 5) * 0.12), h2 % 2 === 0 ? 1 : -1, h2);
    const main = sheet(TREE_SRC[h1 % 3 === 0 ? 0 : 1]);
    if (main) draw(main, cx + ((h1 % 9) - 4) * zoom * 1.6, foot + ((h1 >> 3) % 5) - 2, th() * (2.05 + (h1 % 4) * 0.14), (h1 >> 2) % 2 === 0 ? 1 : -1, h1);
    return;
  }
  const n = hash(x, y);
  if ((t !== "grass" && t !== "sand") || zoom < 0.6 || n % 5 !== 0) return;
  if (idx.townMap.has(key) || idx.mineMap.has(key) || idx.siteMap.has(key) || idx.eventSiteMap.has(key)) return;
  let nearForest = false;
  let nearRock = false;
  for (let ny = Math.max(0, y - 1); ny <= Math.min(game.h - 1, y + 1); ny++) {
    for (let nx = Math.max(0, x - 1); nx <= Math.min(game.w - 1, x + 1); nx++) {
      const nt = terrainAt(game, nx, ny);
      if (nt === "road" || idx.townMap.has(ny * game.w + nx)) return;
      if (nt === "forest") nearForest = true;
      if (nt === "mountain") nearRock = true;
    }
  }
  if (!nearForest || (nearRock && n % 3 === 0)) return;
  const edge = sheet(TREE_SRC[n % 2]);
  if (edge) draw(edge, cx + ((n % 9) - 4) * zoom * 2.2, foot, th() * 1.42, n % 2 === 0 ? 1 : -1, n);
}

/** Gipfel: im Inneren eines Massivs hoeher, am Rand niedrig; verdeckt nie begehbare Felder dahinter. */
function peakShape(game: Game, x: number, y: number) {
  const n = hash(x, y);
  let depth = 0;
  while (depth < 2 && x > depth && y > depth && terrainAt(game, x - depth - 1, y - depth - 1) === "mountain") depth++;
  return { h: th() * (1.25 + depth * 0.5 + (n % 7) * 0.09), dx: ((n % 13) - 6) * 3.2 * zoom, flip: ((n >>> 3) % 2 === 0 ? 1 : -1) as 1 | -1 };
}

/** Schlagschatten von Baeumen und Gipfeln liegen im Boden-Cache: keine Kosten pro Bild. */
function drawCastShadows(ctx: CanvasRenderingContext2D, game: Game, cam: { x: number; y: number }, minX: number, maxX: number, minY: number, maxY: number) {
  const idx = getEntityIndex(game);
  for (let y = minY; y <= maxY; y++) {
    for (let x = minX; x <= maxX; x++) {
      if (!explored(game, x, y)) continue;
      const t = terrainAt(game, x, y);
      if (t === "water" || t === "road") continue;
      const p = iso(x, y, cam);
      // Der Schatten reicht so hoch und breit wie der hoechste Gipfel.
      if (staticBand && (p.y < staticBand.y0 - 60 * zoom || p.y > staticBand.y1 + 90 * zoom || p.x < staticBand.x0 - tw() * 2.2 || p.x > staticBand.x1 + tw() * 1.3)) continue;
      const foot = p.y - liftOf(t) + th() / 2 + 2;
      if (t === "mountain") {
        const peak = sheet("/game/peak.png");
        const s = peakShape(game, x, y);
        if (peak) castShadow(ctx, peak, p.x + s.dx, foot, s.h, s.flip, getSpriteMetrics(peak).footAnchorY);
        continue;
      }
      eachTree(game, idx, x, y, t, p.x, foot, (img, tx, ty, h, flip) => castShadow(ctx, img, tx, ty, h, flip, getSpriteMetrics(img).footAnchorY));
    }
  }
}

/** Figuren, die nach "Zug beenden" gerade ziehen. */
let npcActors: NpcActor[] = [];
function drawNpcActor(ctx: CanvasRenderingContext2D, game: Game, a: NpcActor, cam: { x: number; y: number }, time: number) {
  const p = iso(a.x, a.y, cam);
  const foot = p.y - liftOf(terrainAt(game, Math.round(a.x), Math.round(a.y))) + th() / 2 + 2;
  const { kind, id, name } = a.move;
  if (kind === "worldBoss") {
    ctx.fillStyle = "rgba(168, 85, 247, 0.22)";
    ctx.strokeStyle = "#a855f7";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(p.x, p.y + 4, 42, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    return;
  }
  let src = "/game/bandit.png";
  let h = th() * (kind === "lord" ? 1.7 : 1.35);
  if (kind === "merchant") {
    // Der Haendler gleitet nach dem Tageswechsel nicht noch einmal los.
    visualLerp.set(`merch-${id}`, { x: a.x, y: a.y });
    const smith = name === RUNE_SMITH.name;
    const img = sheet("/game/merchant-caravan.png");
    src = smith ? RUNE_SMITH.figure : "/game/merchant-caravan.png";
    h = smith ? th() * 1.9 : img ? (tw() * 0.72 * img.naturalHeight) / Math.max(1, img.naturalWidth) : th();
  } else if (kind === "roamer") {
    const beast = beastSheetId(a.army ?? []);
    src = `/game/${beast}.png`;
    if (beast === "wolf") h = th() * 1.05;
  }
  const img = sheet(src);
  if (!img) return;
  const gait = a.walking ? time / 95 : 0;
  blit(ctx, img, p.x, foot, h, {
    // Der Runenschmied trägt ein Banner mit Schrift: gespiegelt stünde sie verkehrt herum.
    flipX: a.dir < 0 && src !== RUNE_SMITH.figure ? -1 : 1,
    // Nur ein Wippen: Bei höheren Sprüngen löst sich die Figur sichtbar von ihrem Schatten. Wagen rollen.
    stepLift: a.walking && src !== "/game/merchant-caravan.png" ? Math.abs(Math.sin(gait)) * 1.3 * zoom : 0,
    sway: a.walking ? Math.sin(gait) * 0.05 : 0,
  });
}
/** Bildflaeche einer Figur; Baeume davor werden nur in diesem Ausschnitt noch einmal gemalt. */
interface Cover { x0: number; x1: number; y0: number; y1: number; sum: number; x: number }
const covers: Cover[] = [];
/** "Leicht": Baeume und Gipfel liegen als fertiges Bild vor, nur vor Figuren wird nachgemalt. */
let bakedFlora = false;

function collectCovers(game: Game, idx: EntityIndex, cam: { x: number; y: number }, viewW: number, viewH: number) {
  covers.length = 0;
  const add = (x: number, y: number, up: number, order = x) => {
    const p = iso(x, y, cam);
    const foot = p.y + th() / 2;
    if (p.x < -tw() * 2 || p.x > viewW + tw() * 2 || foot < -th() || foot - up * th() > viewH) return;
    covers.push({ x0: Math.round(p.x - tw() * 1.15), x1: Math.round(p.x + tw() * 1.15), y0: Math.round(foot - up * th()), y1: Math.round(foot + th() * 0.7), sum: Math.floor(x + y), x: order });
  };
  for (const t of game.towns) add(t.x, t.y, 4.6);
  for (const list of [game.mines, game.monsters, game.chests, game.sites, game.eventSites, game.merchants, game.scars]) for (const o of list ?? []) if (explored(game, o.x, o.y)) add(o.x, o.y, 2.9);
  for (const a of npcActors) add(a.x, a.y, 2.9, 1e9);
  if (game.lord?.alive) add(game.lord.x, game.lord.y, 2.9);
  if (game.worldBoss?.alive) add(game.worldBoss.x, game.worldBoss.y, 4.6);
  for (const h of game.players[game.turn].reserve ?? []) add(h.x, h.y, 2.9);
  for (let i = 0; i < game.players.length; i++) {
    const h = heroTracks.get(i === 0 ? "hero-0" : "hero-1") ?? game.players[i].hero;
    add(h.x, h.y, 2.9, 1e9);
  }
}

/** Zerlegt sich ueberlappende Ausschnitte in getrennte Rechtecke, damit durchscheinende Baeume nirgends doppelt liegen. */
export function splitRects(rects: readonly Patch[]): Patch[] {
  const out: Patch[] = [];
  for (const r of rects) {
    let rest: Patch[] = [r];
    for (const o of out.slice()) {
      const next: Patch[] = [];
      for (const q of rest) {
        const x0 = Math.max(q.x0, o.x0), x1 = Math.min(q.x1, o.x1), y0 = Math.max(q.y0, o.y0), y1 = Math.min(q.y1, o.y1);
        if (x0 >= x1 || y0 >= y1) {
          next.push(q);
          continue;
        }
        if (q.y0 < y0) next.push({ x0: q.x0, x1: q.x1, y0: q.y0, y1: y0 });
        if (y1 < q.y1) next.push({ x0: q.x0, x1: q.x1, y0: y1, y1: q.y1 });
        if (q.x0 < x0) next.push({ x0: q.x0, x1: x0, y0, y1 });
        if (x1 < q.x1) next.push({ x0: x1, x1: q.x1, y0, y1 });
      }
      rest = next;
    }
    out.push(...rest);
  }
  return out;
}

/** Nur die Ausschnitte eines stehenden Baums malen. Eine Maske je Baum kostete beim Scrollen die meiste Zeit. */
function blitCut(ctx: CanvasRenderingContext2D, img: HTMLImageElement, footX: number, footY: number, h: number, flip: number, see: number, cuts: readonly Patch[]) {
  const scale = h / Math.max(1, img.naturalHeight);
  const w = img.naturalWidth * scale;
  const left = footX - w / 2;
  const top = footY - h * getSpriteMetrics(img).footAnchorY;
  if (see < 1) ctx.globalAlpha = see;
  if (flip < 0) {
    ctx.save();
    ctx.scale(-1, 1);
  }
  for (const c of cuts.length > 1 ? splitRects(cuts) : cuts) {
    const x0 = Math.max(left, c.x0), x1 = Math.min(left + w, c.x1), y0 = Math.max(top, c.y0), y1 = Math.min(top + h, c.y1);
    if (x1 - x0 < 0.5 || y1 - y0 < 0.5) continue;
    ctx.drawImage(
      img, (flip < 0 ? left + w - x1 : x0 - left) / scale, (y0 - top) / scale, (x1 - x0) / scale, (y1 - y0) / scale,
      flip < 0 ? -x1 : x0, y0, x1 - x0, y1 - y0,
    );
  }
  if (flip < 0) ctx.restore();
  if (see < 1) ctx.globalAlpha = 1;
}

/** Baeume und Gipfel eines Felds; mit onlyCovers nur vor Figuren und auf deren Ausschnitt begrenzt. */
function drawFlora(
  ctx: CanvasRenderingContext2D, game: Game, idx: EntityIndex, x: number, y: number, t: Terrain, cx: number, foot: number,
  cam: { x: number; y: number }, look: (typeof BIOME_LOOK)["kronmark"], time: number, calm: boolean, onlyCovers: boolean,
) {
  const hit = (left: number, right: number, top: number, bottom: number) =>
    covers.filter((c) => (c.sum < x + y || (c.sum === x + y && c.x < x)) && left < c.x1 && right > c.x0 && top < c.y1 && bottom > c.y0);
  if (onlyCovers && hit(cx - tw() * 1.1, cx + tw() * 1.1, foot - th() * 3.4, foot + th() * 0.5).length === 0) return;
  const put = (img: HTMLImageElement, tx: number, ty: number, h: number, opts: BlitOpts, see: number) => {
    const cut = onlyCovers ? hit(tx - h * 0.6, tx + h * 0.6, ty - h * 1.05, ty + h * 0.1) : null;
    if (cut) {
      if (cut.length > 0) blitCut(ctx, img, tx, ty, h, opts.flipX ?? 1, see, cut);
      return;
    }
    if (see < 1) ctx.globalAlpha = see;
    blit(ctx, img, tx, ty, h, opts);
    if (see < 1) ctx.globalAlpha = 1;
  };
  if (t === "mountain") {
    const peak = sheet("/game/peak.png");
    if (!peak) return;
    const s = peakShape(game, x, y);
    put(tinted(peak, look.rock, 0.7), cx + s.dx, foot, s.h, { flipX: s.flip, noShadow: true }, 1);
    return;
  }
  eachTree(game, idx, x, y, t, cx, foot, (img, tx, ty, h, flipX, n) => {
    const pine = n % 2 === 0 ? 1 : 0;
    const art = tinted(img, look.trees[((n >>> 4) + pine) % look.trees.length]);
    put(art, tx, ty, h, { flipX, noShadow: true, sway: calm ? 0 : windSway(x, y, time) * flipX }, worldLayer === "static" ? 1 : treeVeil(tx, ty, h, cam));
  });
}

/** Alle Baeume und Gipfel eines Streifens von hinten nach vorn in die eigene Bildschicht. */
function paintFloraLayer(ctx: CanvasRenderingContext2D, game: Game, cam: { x: number; y: number }, x0: number, x1: number, y0: number, y1: number) {
  const idx = getEntityIndex(game);
  for (let sum = 0; sum <= game.w + game.h - 2; sum++) {
    for (let x = Math.max(0, sum - game.h + 1); x <= Math.min(game.w - 1, sum); x++) {
      const y = sum - x;
      const p = iso(x, y, cam);
      if (p.x < x0 - tw() * 1.2 || p.x > x1 + tw() * 1.2 || p.y < y0 - th() * 1.5 || p.y > y1 + th() * 3.5 || !explored(game, x, y)) continue;
      const t = terrainAt(game, x, y);
      if (t !== "water") drawFlora(ctx, game, idx, x, y, t, p.x, p.y - liftOf(t) + th() / 2 + 2, cam, lookAt(game, x, y), 0, true, false);
    }
  }
}

function drawTop(ctx: CanvasRenderingContext2D, game: Game, x: number, y: number, px: number, py: number, t: Terrain) {
  if ((t === "grass" || t === "sand") && zoom >= 0.6) paintTileDecor(ctx, x, y, px, py + th() / 2, zoom, isWorld(game) ? landMap(game)[y * game.w + x] : (game.biome ?? "kronmark"));
  if (showGrid) {
    ctx.strokeStyle = t === "water" ? "rgba(148, 198, 224, 0.2)" : "rgba(255, 236, 198, 0.16)";
    ctx.lineWidth = 1;
    groundClip(ctx, px, py, tw(), th());
    ctx.stroke();
  }
  if (showGrid) {
    ctx.strokeStyle = "rgba(4, 2, 6, 0.22)";
    diamond(ctx, px, py + 1);
    ctx.stroke();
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
  /** Eigene Heere, die gerade nicht geführt werden. */
  partyMap: Map<number, Hero>;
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
  const partyMap = new Map<number, Hero>();
  for (const h of game.players[game.turn].reserve ?? []) if (!partyMap.get(h.y * W + h.x) || !h.troop) partyMap.set(h.y * W + h.x, h);
  const clearing = new Uint8Array(W * game.h);
  for (const h of partyMap.values()) markClearing(game, clearing, h.x, h.y);
  for (const m of game.mines) {
    const s = inSight(game, m.x, m.y) ? mineShiftSide(game, m.x, m.y) : 0;
    markClearing(game, clearing, m.x + s, m.y - s);
  }
  for (const m of game.monsters) if (inSight(game, m.x, m.y)) markClearing(game, clearing, m.x, m.y);
  for (const ch of game.chests) if (inSight(game, ch.x, ch.y)) markClearing(game, clearing, ch.x, ch.y);
  if (game.sites) for (const s of game.sites) if (!s.used) markClearing(game, clearing, s.x, s.y);
  if (game.eventSites) for (const ev of game.eventSites) if (!ev.visited) markClearing(game, clearing, ev.x, ev.y);
  const idx = { townMap, mineMap, monsterMap, chestMap, siteMap, eventSiteMap, merchantMap, scarMap, partyMap, clearing };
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
const heroTrackPid = [0, 0];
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
  const march = heroApproachFor(i);
  const goal = march ? march[march.length - 1] : pl.hero;
  const tx = goal.x;
  const ty = goal.y;
  let tr = heroTracks.get(key);
  const gameKey = `${game.seed}|${game.players.length}`;
  let reset = false;
  // Führt der Spieler ein anderes Heer, steht die Figur sofort dort, statt über die Karte zu gleiten.
  const pid = pl.hero.pid ?? 0;
  const other = heroTrackPid[i] !== pid;
  heroTrackPid[i] = pid;
  if (!tr || other || heroTrackGameKey !== gameKey) {
    tr = createWalkTrack(pl.hero.x, pl.hero.y);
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
  // Beim Anmarsch gibt es noch keinen neuen Zug im Spielstand: halbe Nummer dazwischen.
  const seq = march ? Math.floor(tr.seq) + 0.5 : mine ? lm!.seq : tr.seq;
  let path: WalkPoint[] | null = march;
  if (!march && mine && lm!.to.x === tx && lm!.to.y === ty) path = heroWalkFor(lm!.seq, lm!.side);
  const loaded = tr.seen && mine && !march && seq < tr.seq;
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

  // Strassen als eine glatte Linie: Kurven laufen durch die Feldkanten-Mitten, die Feldmitte ist nur Kontrollpunkt.
  const roads: number[][] = [];
  const trails: number[][] = [];
  const rails: number[][] = [];
  const near = (x: number, y: number) => {
    const out: { x: number; y: number }[] = [];
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        if ((dx === 0 && dy === 0) || !isRoadNode(x + dx, y + dy)) continue;
        // Diagonale nur, wenn keine gerade Verbindung denselben Weg nimmt.
        if (dx !== 0 && dy !== 0 && (isRoadNode(x + dx, y) || isRoadNode(x, y + dy))) continue;
        out.push(bend(x + dx, y + dy));
      }
    }
    return out;
  };
  const bend = (x: number, y: number) => {
    const c = centerOf(x, y);
    const n = townMap.has(y * W + x) ? 0 : hash(x * 3 + 1, y * 5 + 2);
    return n ? { x: c.x + ((n % 19) - 9) * zoom * 1.3, y: c.y + (((n >>> 5) % 11) - 5) * zoom } : c;
  };
  for (let y = minY; y <= maxY; y++) {
    for (let x = minX; x <= maxX; x++) {
      if (!isRoadNode(x, y)) continue;
      const a = bend(x, y);
      const ends = near(x, y).map((b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }));
      if (ends.length === 2) roads.push([ends[0].x, ends[0].y, a.x, a.y, ends[1].x, ends[1].y]);
      else for (const e of ends) roads.push([a.x, a.y, (a.x + e.x) / 2, (a.y + e.y) / 2, e.x, e.y]);
      let wet = 0;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        if (x + dx >= 0 && y + dy >= 0 && x + dx < W && y + dy < H && terrainAt(game, x + dx, y + dy) === "water") wet++;
      }
      if (wet > 1 && ends.length === 2) rails.push(roads[roads.length - 1]);
      // Ausgetretener Pfad von der Stadt zu nahen Minen
      if (townMap.has(y * W + x)) {
        for (let my = Math.max(0, y - 3); my <= Math.min(H - 1, y + 3); my++) {
          for (let mx = Math.max(0, x - 3); mx <= Math.min(W - 1, x + 3); mx++) {
            if (!explored(game, mx, my) || !mineMap.has(my * W + mx)) continue;
            const b = centerOf(mx, my);
            trails.push([a.x, a.y + th() * 0.12, (a.x + b.x) * 0.5 + 8 * zoom, (a.y + b.y) * 0.5 + 4 * zoom, b.x, b.y]);
          }
        }
      }
    }
  }

  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  // Alle Stuecke in einem Zug: halbtransparente Lagen ueberlappen sich nicht zu dunklen Flecken.
  const run = (segs: number[][], color: string | CanvasPattern, width: number, dx = 0, dy = 0) => {
    if (segs.length === 0) return;
    ctx.strokeStyle = color;
    ctx.lineWidth = th() * width;
    ctx.beginPath();
    for (const q of segs) {
      ctx.moveTo(q[0] + dx, q[1] + dy);
      ctx.quadraticCurveTo(q[2] + dx, q[3] + dy, q[4] + dx, q[5] + dy);
    }
    ctx.stroke();
  };
  run(trails, "rgba(86, 68, 40, 0.24)", 0.3);
  run(trails, "rgba(142, 114, 72, 0.42)", 0.16);
  for (let k = 0; k < 4; k++) run(roads, "rgba(52, 40, 24, 0.17)", 0.92 - k * 0.1);
  run(roads, "rgb(112, 92, 62)", 0.5);
  run(roads, "rgb(150, 126, 88)", 0.44, 0, -th() * 0.015);
  const cobble = sheet("/game/pbr/ruined_cobble.webp");
  const stones = cobble && tilePattern(ctx, cobble, zoom * 0.2, cam.x, cam.y);
  if (stones) run(roads, stones, 0.38);
  run(roads, "rgba(206, 176, 122, 0.24)", 0.36);
  run(roads, "rgba(236, 212, 164, 0.16)", 0.14, 0, -th() * 0.03);
  for (const side of [-1, 1]) {
    run(rails, "#4c4438", 0.09, 0, side * th() * 0.23);
    run(rails, "#c2b69c", 0.035, 0, side * th() * 0.23 - 2 * zoom);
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

let fogDotSprite: HTMLCanvasElement | null = null;
/** Ein Nebelfleck als fertiges Bild: viele Stempel sind fuer die Grafikkarte viel billiger als viele Ellipsen. */
function fogDot(): HTMLCanvasElement {
  if (!fogDotSprite) {
    fogDotSprite = document.createElement("canvas");
    fogDotSprite.width = 64;
    fogDotSprite.height = 32;
    const g = fogDotSprite.getContext("2d");
    if (g) {
      g.fillStyle = "#ffffff";
      g.beginPath();
      g.ellipse(32, 16, 32, 16, 0, 0, Math.PI * 2);
      g.fill();
    }
  }
  return fogDotSprite;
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
      // Weiche Ellipsen statt Rauten: ueberlappen lueckenlos und hinterlassen kein Rauten-Gitter.
      mc.drawImage(fogDot(), p.x - hw * 1.55, cy - hh * 1.7, hw * 3.1, hh * 3.4);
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
          bc.drawImage(fogDot(), p.x - hw * 1.55, cy - hh * 1.7, hw * 3.1, hh * 3.4);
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
    // Fertige Maske aufheben: composeFogFrame() mischt daraus jedes Bild den bewegten Nebel.
    fogBoostCtx?.setTransform(1, 0, 0, 1, 0, 0);
    fogBoostCtx?.clearRect(0, 0, mw, mh);
    fogBoostCtx?.drawImage(fogTint, 0, 0);
    fogOverlayReady = true;
    fogComposedAt = -1e9;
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

/** Der Nebel zieht so langsam, dass 15 neue Mischungen je Sekunde reichen; die Kamerafahrt bleibt davon unberuehrt. */
const FOG_COMPOSE_MS = 66;
let fogComposedAt = -1e9;
const BIOME_FOG: Record<MapBiome, string> = { kronmark: "124, 136, 150", frostmark: "176, 200, 224", aschewueste: "164, 122, 84", blutmoor: "138, 74, 78", welt: "124, 136, 150" };

/**
 * Nebel und Wolkenschatten eines Bilds in Maskenaufloesung mischen: ziehende helle und dunkle Baenke im Nebel,
 * dahinter Wolkenschatten ueber dem freien Land. Auf den Schirm kommt weiterhin nur eine einzige Ebene.
 */
function composeFogFrame(biome: MapBiome, time: number) {
  const tc = fogTintCtx;
  if (!tc || !fogTint || !fogBoost) return;
  const t = prefersReducedMotion() ? 0 : time;
  const wx = staticCamX * FOG_SCALE;
  const wy = staticCamY * FOG_SCALE;
  tc.setTransform(1, 0, 0, 1, 0, 0);
  tc.globalAlpha = 1;
  tc.globalCompositeOperation = "copy";
  tc.drawImage(fogBoost, 0, 0);
  const layer = (op: GlobalCompositeOperation, rgb: string, alpha: number, k: number, dx: number, dy: number) => {
    const p = tilePattern(tc, noiseTile(rgb), k * zoom, wx + dx, wy + dy);
    if (!p) return;
    tc.globalCompositeOperation = op;
    tc.globalAlpha = alpha;
    tc.fillStyle = p;
    tc.fillRect(0, 0, fogTint!.width, fogTint!.height);
  };
  layer("source-atop", BIOME_FOG[biome], 0.3, 1.1, t * 0.0035, t * 0.0012);
  layer("source-atop", "14, 16, 18", 0.6, 0.7, -t * 0.0026, t * 0.0018);
  layer("destination-over", "10, 12, 26", 0.2, 1.75, t * 0.004 * zoom, t * 0.0017 * zoom);
  tc.globalAlpha = 1;
  tc.globalCompositeOperation = "source-over";
}

function drawFogOverlay(
  ctx: CanvasRenderingContext2D,
  viewW: number,
  viewH: number,
  ox: number,
  oy: number,
  dpr: number,
  biome: MapBiome = "kronmark",
  time = 0,
) {
  if (!fogOverlayReady || !fogTint) return;
  if (time < fogComposedAt || time - fogComposedAt >= FOG_COMPOSE_MS) {
    composeFogFrame(biome, time);
    fogComposedAt = time;
  }
  ctx.save();
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.imageSmoothingEnabled = true;
  // Die Maske ist weichgezeichnet: Bilinear sieht gleich aus und kostet beim Vergroessern viel weniger.
  ctx.imageSmoothingQuality = "low";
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

/** Lichtstrahlen und Randabdunklung stecken schon in der Nebelebene ("Leicht"). */
let atmosphereDone = false;
function drawLightShafts(ctx: CanvasRenderingContext2D, game: Game, viewW: number, viewH: number, time: number) {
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
  ctx.restore();
}

function drawVignette(ctx: CanvasRenderingContext2D, game: Game, viewW: number, viewH: number, time: number) {
  const isBloodMoon = currentWeekEvent(game).id === "bloodmoon";
  const bmPulse = isBloodMoon ? 0.08 * Math.sin(time / 480) : 0;
  const vig = ctx.createRadialGradient(viewW / 2, viewH * 0.48, viewH * (isBloodMoon ? 0.2 : 0.24), viewW / 2, viewH * 0.5, viewH * 0.8);
  vig.addColorStop(0, isBloodMoon ? `rgba(120, 12, 18, ${(0.08 + bmPulse * 0.5).toFixed(3)})` : "rgba(0,0,0,0)");
  vig.addColorStop(0.7, isBloodMoon ? `rgba(138, 16, 22, ${(0.34 + bmPulse).toFixed(3)})` : "rgba(26, 6, 10, 0.10)");
  vig.addColorStop(1, isBloodMoon ? "rgba(14, 2, 5, 0.82)" : "rgba(7, 2, 5, 0.30)");
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, viewW, viewH);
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
  spots.length = 0;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = currentGfxQuality === "perf" ? "medium" : "high";
  const bgPad = worldLayer === "static" ? STATIC_PAD : 0;
  if (worldLayer !== "dynamic") {
    drawGround(ctx, game, cam, viewW, viewH, bgPad);
  }

  const W = game.w;
  const H = game.h;
  const dt = lastLerpTime > 0 ? Math.min(0.08, Math.max(0.004, (time - lastLerpTime) / 1000)) : 0.016;
  lastLerpTime = time;

  const entities = getEntityIndex(game);
  const { townMap, mineMap, monsterMap, chestMap, siteMap, eventSiteMap, merchantMap, scarMap, partyMap } = entities;
  const still = prefersReducedMotion();
  const carts = worldLayer === "static" || game.mode === "title" ? null : cartsByTile(game, time, still);
  const groundAt = (x: number, y: number) => {
    const p = iso(x, y, cam);
    return { x: p.x, y: p.y - liftOf(terrainAt(game, Math.round(x), Math.round(y))) + th() / 2 };
  };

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
          if (staticBand && (p.x < staticBand.x0 - tw() || p.x > staticBand.x1 + tw())) continue;
          if (staticBand && (p.y < staticBand.y0 - 80 * zoom || p.y > staticBand.y1 + 20 * zoom)) continue;
          drawTop(ctx, game, x, y, p.x, p.y, t);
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
        drawFlora(ctx, game, entities, x, y, t, cx, foot, cam, lookAt(game, x, y), bakedFlora ? 0 : time, still || bakedFlora, bakedFlora);
        spotOn = hover !== null && hover.x === x && hover.y === y;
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
          let castle = sheet(town.owner === 0 ? "/game/castle-medieval-red.webp" : "/game/castle-medieval-blue.webp");
          if (castle && town.owner == null) castle = tinted(castle, FREE_CITY, 0);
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
            blit(ctx, castle, cx, foot + th() * 0.18, th() * 4.35, { noShadow: true, veil: true });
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
          const mh = mineHeight(game, x, y);
          // Gebäude stehen mit der ganzen Grundfläche auf, nicht nur mit der vordersten Ecke.
          softShadow(ctx, mcx, mfoot - mh * 0.15, mh * 0.74, mh * 0.27);
          if (icon) blit(ctx, icon, mcx, mfoot, mh);
          const px = mcx + tw() * 0.24;
          const py = mfoot - th() * 0.22;
          if (sideOf(mine) >= 0) {
            drawBanner(ctx, px, py, sideOf(mine), time);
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
          softShadow(ctx, cx, foot - th() * 0.18, th() * 0.89, th() * 0.32);
          if (icon) blit(ctx, icon, cx, foot, th() * 1.2);
          // Wem der Ort gehört, nennt die Feldinfo auch ohne Sicht. Die Karte zeigt es genauso.
          if (sideOf(mine) >= 0) drawBanner(ctx, cx + tw() * 0.24, foot - th() * 0.22, sideOf(mine), time);
        }
        const monster = monsterMap.get(tileKey);
        if (monster && live) {
          const mGlow = 0.24 + 0.14 * Math.sin(time / 300 + x + y);
          groundGlow(ctx, cx, foot, tw() * 0.24, th() * 0.17, "159, 24, 28", mGlow);
          const mSheetId = beastSheetId(monster.army);
          // M5: malerische 2.5D-Kreaturen statt pixeliger Animations-Sheets (Stilbruch hinter der Burg).
          const beastImg = sheet(`/game/${mSheetId}.png`);
          const beastH = th() * (mSheetId === "wolf" ? 1.05 : 1.35);
          const beastBreath = Math.sin(time / 520 + hash(x, y) % 7) * 0.014;
          if (beastImg) {
            blit(ctx, beastImg, cx, foot, beastH, {
              flipX: beastFacing(game, x, y),
              breath: beastBreath,
              sway: still ? 0 : beastSway(game, x, y, time),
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
          groundGlow(ctx, cx, foot, tw() * 0.24, th() * 0.18, "248, 212, 112", glow);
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
          if (icon) blit(ctx, icon, cx, foot, th() * siteTall(site.kind));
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
        for (const cart of carts?.get(tileKey) ?? []) {
          if (cart.haul.own || live) drawCart(ctx, cart, time, th() / 46, still, groundAt);
        }
        for (const a of npcActors) if (Math.round(a.x) === x && Math.round(a.y) === y) drawNpcActor(ctx, game, a, cam, time);
        const merch = merchantMap.get(tileKey);
        if (merch) {
          const mp = smoothPos(`merch-${merch.id}`, x, y, dt);
          const mIso = iso(mp.x, mp.y, cam);
          const mcx = mIso.x;
          const mfoot = mIso.y - liftOf(terrainAt(game, Math.round(mp.x), Math.round(mp.y))) + th() / 2 + 2;
          const glow = 0.32 + 0.16 * Math.sin(time / 290 + x + y);
          const smithImg = merch.name === RUNE_SMITH.name ? sheet(RUNE_SMITH.figure) : null;
          ctx.save();
          if (!smithImg) {
            // Der Wagen steht schräg im Bild: Schein und Schatten folgen der Linie seiner Räder.
            ctx.translate(mcx, mfoot - tw() * 0.08);
            ctx.transform(1, -0.5, 0, 1, 0, 0);
            ctx.translate(-mcx, -mfoot);
          }
          groundGlow(ctx, mcx, mfoot, tw() * 0.32, th() * (smithImg ? 0.22 : 0.16), "251, 191, 36", glow);
          if (!smithImg) softShadow(ctx, mcx, mfoot, tw() * 0.36, th() * 0.17);
          ctx.restore();
          const caravanImg = sheet("/game/merchant-caravan.png");
          if (smithImg) {
            blit(ctx, smithImg, mcx, mfoot, th() * 1.9, { breath: still ? 0 : Math.sin(time / 620) * 0.012 });
          } else if (caravanImg) {
            const cw = tw() * 0.72;
            const ch = cw * (caravanImg.naturalHeight / Math.max(1, caravanImg.naturalWidth));
            blit(ctx, caravanImg, mcx, mfoot, ch, { noShadow: true });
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
        const party = partyMap.get(tileKey);
        if (party) {
          const onTown = townMap.has(tileKey);
          const px = cx - (onTown ? tw() * 0.24 : 0);
          const pfoot = foot + (onTown ? th() * 0.78 : 0);
          // Der Reiter trägt seinen Wimpel selbst, eine Rotte bekommt eine Fahne dahinter.
          if (party.troop) drawBanner(ctx, px - tw() * 0.1, pfoot - th() * partyPole(party), game.turn, time);
          drawParty(ctx, party, px, pfoot, 1, Math.sin(time / 560 + x) * 0.012);
        }
        spotOn = false;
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
              // Im Ritt verblasst der Standring: Sonst schiebt sich eine Scheibe mit ueber die Karte.
              const ring = (0.52 + 0.26 * Math.sin(time / 280)) * (isMoving ? 1 - tr.speedFrac : 1);
              ctx.strokeStyle = `rgba(242, 206, 118, ${ring.toFixed(2)})`;
              ctx.lineWidth = 2.2;
              ctx.beginPath();
              ctx.ellipse(hcx, hfoot - th() * 0.06, tw() * 0.3, th() * 0.21, 0, 0, Math.PI * 2);
              ctx.stroke();
            }
            if (game.coop && i !== game.turn) {
              const allyRing = 0.55 + 0.28 * Math.sin(time / 280);
              ctx.strokeStyle = `rgba(56, 189, 248, ${allyRing.toFixed(2)})`;
              ctx.lineWidth = 2.2;
              ctx.beginPath();
              ctx.ellipse(hcx, hfoot - th() * 0.06, tw() * 0.3, th() * 0.21, 0, 0, Math.PI * 2);
              ctx.stroke();
            }
            const isoDirX = tr.dirX - tr.dirY;
            const isoDirY = (tr.dirX + tr.dirY) * 0.5;
            const reduced = prefersReducedMotion();
            const heading = heroHeading(i, tr.dirX, tr.dirY, isMoving, dt, reduced);
            const desiredFacing = heading.flip;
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

            const knightImg = sheet(i === 0 ? "/game/hero-knight-red.webp" : "/game/hero-knight-blue.webp");
            const look = pl.hero.look;
            if (pl.hero.troop) {
              drawBanner(ctx, hcx - tw() * 0.1, hfoot - th() * partyPole(pl.hero), i, time);
              drawParty(ctx, pl.hero, hcx, hfoot, desiredFacing, pose.breath, isMoving && !reduced ? Math.abs(Math.sin(tr.strideDist * 3)) * 2.5 * zoom : 0);
            } else if (knightImg) {
              // Beide Ritter-Sprites: unterste deckende Hufzeile bei 318/320; Schattenmitte liegt bei hfoot + 1.
              const knightH = th() * 2.25;
              // Gewähltes Aussehen steckt im Bild selbst, so macht es Schritt und Neigung mit.
              const outfit = look ? `${i}|${look.cloak}${look.armor}${look.helm}` : String(i);
              const rider = look ? dressKnight(knightImg, outfit, look) : knightImg;
              const phase = isMoving ? heroGaitPhase(tr) : time / 2600;
              const step = gaitStep(phase, isMoving && !reduced ? tr.speedFrac : 0);
              const knightFoot = hfoot + 1 + (step.dip * knightH) / 320;
              // Hebt sich der Rumpf im Galopp, wird der Schatten unter dem Bauch heller; die Hufe bleiben am Boden.
              const clampedLift = Math.min(1.8, Math.max(0, pose.lift * zoom));
              drawHoofShadows(ctx, hcx, hfoot + 1, knightH, heading, step, 0.9 - clampedLift * 0.12);
              blit(ctx, knightImg, hcx, knightFoot, th() * 2.25, {
                flipX: desiredFacing,
                heading,
                frame: reduced ? (look ? gaitFrame(rider, outfit, 0, 0) : undefined) : gaitFrame(rider, outfit, phase, isMoving ? tr.speedFrac : 0),
                noShadow: true,
                footAnchorY: 318 / 320,
                stepLift: 0,
                breath: pose.breath,
              });
            } else {
              preloadAllSpriteSheets();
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
            }
          }
        }
      }
    }
    if (pass === 0) {
      drawContinuousRoadPass(ctx, game, cam, minX, maxX, minY, maxY, townMap, mineMap);
    }
  }
  if (worldLayer === "static") drawCastShadows(ctx, game, cam, minX, maxX, minY, maxY);
  // Nebel nur einmal auf den fertigen Cache legen (nicht pro Streifen), sonst entstehen Band-Nähte.
  if (worldLayer === "all") {
    drawSeamlessFogPass(ctx, game, cam, viewW, viewH, minX, maxX, minY, maxY);
    // M5: Frontier-Mist deaktiviert (Rauten-Gitter).
  }
  if (worldLayer === "static") return;

  const isBloodMoon = currentWeekEvent(game).id === "bloodmoon";
  const season = seasonOfWeek(game.day).id;
  if (!atmosphereDone) drawLightShafts(ctx, game, viewW, viewH, time);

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
  if (!atmosphereDone) drawVignette(ctx, game, viewW, viewH, time);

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

  if (currentGfxQuality !== "perf") {
    const sec = time * 0.001;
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
        ctx.drawImage(tn.owner !== 1 ? amberGlow : cyanGlow, tp.x - r, tp.y - 16 - r, r * 2, r * 2);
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
    ctx.restore();
  }
  drawBirds(ctx, viewW, viewH, time);
  drawNpcMarks("ring", ctx, time, th() / 46, groundAt);
  drawMapFx(ctx, time, viewW, viewH, zoom, getHeroDisplayPos()?.moving ?? false, groundAt);
  if (carts) drawSupplySigns(ctx, game, carts, time, th() / 46, still, groundAt);
}

// Vorgezeichnete Lichthoefe fuer Burgen, Schreine, Risse und Helden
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
/** Vogelschwarm zieht etwa alle 40 Sekunden ueber die Karte. */
function drawBirds(ctx: CanvasRenderingContext2D, viewW: number, viewH: number, time: number) {
  const lap = (time / 40000) % 1;
  if (lap > 0.45 || prefersReducedMotion()) return;
  const run = Math.floor(time / 40000);
  const bx = -160 + (lap / 0.45) * (viewW + 420);
  const by = viewH * (0.2 + (run % 4) * 0.14) - lap * 160;
  ctx.save();
  ctx.lineCap = "round";
  for (let i = 0; i < 7; i++) {
    const row = Math.ceil(i / 2);
    const x = bx - row * 24 + Math.sin(time / 900 + i) * 4;
    const y = by + (i % 2 ? row : -row) * 11 + Math.sin(time / 700 + i * 2) * 3;
    const flap = Math.sin(time / 95 + i * 1.3) * 4.5;
    for (const [oy, color] of [[90, "rgba(8, 8, 12, 0.16)"], [0, "rgba(24, 22, 26, 0.85)"]] as const) {
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.9;
      ctx.beginPath();
      ctx.moveTo(x - 7, y + oy - flap);
      ctx.quadraticCurveTo(x - 2.5, y + oy - 1.5, x, y + oy);
      ctx.quadraticCurveTo(x + 2.5, y + oy - 1.5, x + 7, y + oy - flap);
      ctx.stroke();
    }
  }
  ctx.restore();
}

/** Bewegtes Wasser zwischen Boden-Cache und Nebel: Unerkundetes bleibt verdeckt. */
function drawGroundMotion(ctx: CanvasRenderingContext2D, game: Game, cam: { x: number; y: number }, viewW: number, viewH: number, time: number) {
  const regions = mapRegions(game);
  if (!regions) return;
  const t = prefersReducedMotion() ? 0 : time;
  const x0 = -cam.x / zoom;
  const y0 = -cam.y / zoom;
  const x1 = x0 + viewW / zoom;
  const y1 = y0 + viewH / zoom;
  const shores = regions.water.loops.filter((l) => l.x1 > x0 && l.x0 < x1 && l.y1 > y0 && l.y0 < y1);
  if (shores.length > 0) {
    inWorldUnits(ctx, cam, () => {
      // Brandung: zwei Schaumlinien laufen gegenlaeufig am Ufer entlang und atmen.
      ctx.clip(regions.water.path, "evenodd");
      ctx.translate(0, 11);
      ctx.lineCap = "round";
      for (let i = 0; i < 2; i++) {
        const beat = 0.5 + 0.5 * Math.sin(t / 1100 + i * Math.PI);
        ctx.strokeStyle = `rgba(232, 244, 240, ${(0.1 + beat * 0.2).toFixed(2)})`;
        ctx.lineWidth = 1 + beat * 1.5 + i * 2;
        ctx.setLineDash(i ? [46, 27, 9, 31] : [14, 13, 58, 22]);
        ctx.lineDashOffset = (i ? 1 : -1) * t * 0.007;
        for (const l of shores) ctx.stroke(l.path);
      }
    });
    const crest = crestSprite();
    const a = fromIso(0, 0, cam);
    const b = fromIso(viewW, 0, cam);
    const c = fromIso(0, viewH, cam);
    const d = fromIso(viewW, viewH, cam);
    for (let y = Math.max(0, b.y - 1); y <= Math.min(game.h - 1, c.y + 1); y++) {
      for (let x = Math.max(0, a.x - 1); x <= Math.min(game.w - 1, d.x + 1); x++) {
        if (terrainAt(game, x, y) !== "water" || !explored(game, x, y)) continue;
        const p = iso(x, y, cam);
        if (p.x < -60 || p.x > viewW + 60 || p.y < -60 || p.y > viewH + 20) continue;
        for (let i = 0; i < 2; i++) {
          const n = hash(x + i * 31, y + i * 17);
          const cyc = (t / (3600 + (n % 5) * 500) + (n % 97) / 97) % 1;
          ctx.globalAlpha = Math.sin(cyc * Math.PI) * 0.42;
          const s = zoom * (0.5 + (n % 4) * 0.13);
          ctx.drawImage(crest, p.x + ((n % 37) - 18) * zoom + (cyc - 0.5) * 22 * zoom - 36 * s, p.y + th() * (0.32 + ((n >>> 6) % 9) * 0.05) - 8 * s, 72 * s, 16 * s);
        }
      }
    }
    ctx.globalAlpha = 1;
  }
}

/** Marschweg als fliessendes Band: Gold fuer heute, Stahlblau fuer spaetere Tage, Spitze am Ziel. */
function drawPathRibbon(ctx: CanvasRenderingContext2D, game: Game, cam: { x: number; y: number }, reach: Set<string>, path: PathNode[], time: number) {
  if (path.length === 0) return;
  const hero = game.players[game.turn].hero;
  // Das Band zeigt genau die Linie, die der Held reitet: heute bis zum Halt, danach der Rest.
  let halt = 0;
  while (halt < path.length && reach.has(`${path[halt].x},${path[halt].y}`)) halt++;
  const whole = [hero, ...path];
  const now = softRoute(whole.slice(0, halt + 1));
  const later = softRoute(whole.slice(halt));
  const pts = [...now, ...later.slice(1)].map((n, i) => {
    const p = iso(n.x, n.y, cam);
    return { x: p.x, y: p.y - liftOf(terrainAt(game, Math.round(n.x), Math.round(n.y))) + th() / 2, today: i < now.length };
  });
  const last = pts.length - 1;
  const split = now.length - 1;
  const trace = (from: number, to: number) => {
    ctx.beginPath();
    ctx.moveTo(pts[from].x, pts[from].y);
    for (let i = from + 1; i < to; i++) ctx.quadraticCurveTo(pts[i].x, pts[i].y, (pts[i].x + pts[i + 1].x) / 2, (pts[i].y + pts[i + 1].y) / 2);
    ctx.lineTo(pts[to].x, pts[to].y);
  };
  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  for (const [from, to, color] of [[split, last, "168, 188, 214"], [0, split, "248, 208, 112"]] as const) {
    if (to <= from) continue;
    trace(from, to);
    ctx.setLineDash([]);
    ctx.strokeStyle = "rgba(14, 10, 8, 0.5)";
    ctx.lineWidth = 9 * zoom;
    ctx.stroke();
    ctx.strokeStyle = `rgba(${color}, 0.3)`;
    ctx.lineWidth = 5.5 * zoom;
    ctx.stroke();
    ctx.strokeStyle = `rgb(${color})`;
    ctx.lineWidth = 3.2 * zoom;
    ctx.setLineDash([9 * zoom, 10 * zoom]);
    ctx.lineDashOffset = prefersReducedMotion() ? 0 : -time * 0.028 * zoom;
    ctx.stroke();
  }
  ctx.setLineDash([]);
  const end = pts[last];
  const color = end.today ? "248, 208, 112" : "168, 188, 214";
  const beat = prefersReducedMotion() ? 0.5 : 0.5 + 0.5 * Math.sin(time / 260);
  ctx.strokeStyle = `rgba(${color}, ${(0.85 - beat * 0.35).toFixed(2)})`;
  ctx.lineWidth = 2.4 * zoom;
  ctx.beginPath();
  ctx.ellipse(end.x, end.y, (17 + beat * 5) * zoom, (8.5 + beat * 2.5) * zoom, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = `rgb(${color})`;
  ctx.strokeStyle = "rgba(14, 10, 8, 0.8)";
  ctx.lineWidth = 1.6 * zoom;
  const tip = end.y - (4 + beat * 4) * zoom;
  ctx.beginPath();
  ctx.moveTo(end.x, tip);
  ctx.lineTo(end.x + 7 * zoom, tip - 13 * zoom);
  ctx.lineTo(end.x, tip - 9.5 * zoom);
  ctx.lineTo(end.x - 7 * zoom, tip - 13 * zoom);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

export function stackLabel(unitId: keyof typeof UNITS, count: number) {
  return `${count} ${UNITS[unitId].name}`;
}

// ── M4B P0: Offscreen-Cache der statischen Weltebene (Boden, Terrain, Straßen, Nebelrand) ──
const STATIC_PAD = 480;
const STATIC_BANDS = 8;
/** Ab diesem Anteil des Rands wird nachgemalt. Deutlich mehr als der Vorlauf (0,42), sonst laeuft das waehrend der Fahrt in jedem Bild. */
const STATIC_TRIGGER = 0.5;
/** Ausschnitt des Kartengrunds in Bildpunkten der Ansicht. */
interface Patch { x0: number; x1: number; y0: number; y1: number }
let worldLayer: "all" | "static" | "dynamic" = "all";
let staticBand: Patch | null = null;
let staticCache: HTMLCanvasElement | null = null;
let staticCacheCtx: CanvasRenderingContext2D | null = null;
let staticBack: HTMLCanvasElement | null = null;
let staticBackCtx: CanvasRenderingContext2D | null = null;
let floraCache: HTMLCanvasElement | null = null;
let floraCacheCtx: CanvasRenderingContext2D | null = null;
let floraBack: HTMLCanvasElement | null = null;
let floraBackCtx: CanvasRenderingContext2D | null = null;
let staticKey = "";
let staticEpoch = -1;
let staticZoom = 1;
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
  patches: Patch[];
  /** Verschiebung des fertigen Bilds, das weiterverwendet wird; null nach einer Aenderung am Spiel. */
  shift: { x: number; y: number } | null;
  /** Schritte des Umkopierens: erst der Grund, im naechsten Bild die Baeume. */
  copied: number;
  epoch: number;
};
let staticJob: StaticJob | null = null;
let screenHaze: HTMLCanvasElement | null = null;
let screenHazeCtx: CanvasRenderingContext2D | null = null;

function ensureCanvas(
  canvas: HTMLCanvasElement | null,
  ctx: CanvasRenderingContext2D | null,
  cw: number,
  ch: number,
  alpha = false,
): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D | null } {
  if (!canvas) canvas = document.createElement("canvas");
  if (canvas.width !== cw || canvas.height !== ch) {
    canvas.width = cw;
    canvas.height = ch;
    ctx = canvas.getContext("2d", { alpha });
  }
  if (!ctx) ctx = canvas.getContext("2d", { alpha });
  return { canvas, ctx };
}

/**
 * Aufteilung in Haeppchen fuer je ein Bild. Ohne `shift` der ganze Grund in Streifen; mit `shift` nur die Raender,
 * die nach dem Verschieben des fertigen Bilds frei liegen; mit `only` nur dieser Ausschnitt.
 */
export function staticPatches(viewW: number, viewH: number, dpr: number, shift: { x: number; y: number } | null, only?: Patch, bands = STATIC_BANDS): Patch[] {
  const all = { x0: -STATIC_PAD, x1: viewW + STATIC_PAD, y0: -STATIC_PAD, y1: viewH + STATIC_PAD };
  // Kanten auf ganze Geraetepixel legen, sonst bleibt dort eine dunkle Haarlinie.
  const snap = (v: number) => Math.round(v * dpr) / dpr;
  const share = ((all.x1 - all.x0) * (all.y1 - all.y0)) / bands;
  const out: Patch[] = [];
  const split = (r: Patch) => {
    if (r.x1 - r.x0 < 0.01 || r.y1 - r.y0 < 0.01) return;
    const n = Math.max(1, Math.round(((r.x1 - r.x0) * (r.y1 - r.y0)) / share));
    const cut = (i: number) => (i === 0 ? r.y0 : i === n ? r.y1 : snap(r.y0 + ((r.y1 - r.y0) * i) / n));
    for (let i = 0; i < n; i++) out.push({ x0: r.x0, x1: r.x1, y0: cut(i), y1: cut(i + 1) });
  };
  if (only) {
    const x0 = Math.max(all.x0, snap(only.x0)), x1 = Math.min(all.x1, snap(only.x1)), y0 = Math.max(all.y0, snap(only.y0)), y1 = Math.min(all.y1, snap(only.y1));
    if (x1 > x0 && y1 > y0) split({ x0, x1, y0, y1 });
    return out;
  }
  if (!shift || Math.abs(shift.x) >= all.x1 - all.x0 || Math.abs(shift.y) >= all.y1 - all.y0) {
    split(all);
    return out;
  }
  const keep = {
    x0: snap(all.x0 + Math.max(0, shift.x)), x1: snap(all.x1 + Math.min(0, shift.x)),
    y0: snap(all.y0 + Math.max(0, shift.y)), y1: snap(all.y1 + Math.min(0, shift.y)),
  };
  split({ ...all, x1: keep.x0 });
  split({ ...all, x0: keep.x1 });
  split({ ...keep, y0: all.y0, y1: keep.y0 });
  split({ ...keep, y0: keep.y1, y1: all.y1 });
  return out;
}

/**
 * Felder, an denen der gemalte Grund anders aussieht: neu aufgedeckt, Lichtung oder Ort dazu oder weg. Null, wenn alles gleich bleibt.
 * Besitzer, Kalendertag und Figuren stehen nicht im Grund. In Schirmkoordinaten ohne Kamera: sx = x - y, sy = x + y.
 */
export function groundChange(a: Game, b: Game): { sx0: number; sx1: number; sy0: number; sy1: number } | null {
  const W = b.w;
  const r = { sx0: Infinity, sx1: -Infinity, sy0: Infinity, sy1: -Infinity };
  const mark = (k: number) => {
    const x = k % W, y = (k - x) / W;
    r.sx0 = Math.min(r.sx0, x - y);
    r.sx1 = Math.max(r.sx1, x - y);
    r.sy0 = Math.min(r.sy0, x + y);
    r.sy1 = Math.max(r.sy1, x + y);
  };
  const ia = getEntityIndex(a), ib = getEntityIndex(b), sa = a.seen[a.turn], sb = b.seen[b.turn];
  const land = a.terrain !== b.terrain;
  for (let k = 0; k < sb.length; k++) if (sa[k] !== sb[k] || ia.clearing[k] !== ib.clearing[k] || (land && a.terrain[k] !== b.terrain[k])) mark(k);
  for (const f of ["townMap", "mineMap", "siteMap", "eventSiteMap"] as const) {
    for (const k of ia[f].keys()) if (!ib[f].has(k)) mark(k);
    for (const k of ib[f].keys()) if (!ia[f].has(k)) mark(k);
  }
  return r.sx1 < r.sx0 ? null : r;
}

/** Aendert sich davon etwas, ist der fertige Kartengrund unbrauchbar. */
const staticView = (viewW: number, viewH: number, dpr: number, game: Game) =>
  `${viewW}x${viewH}|${dpr.toFixed(3)}|${currentGfxQuality}|${showGrid ? 1 : 0}|${currentMapLens}|${game.seed}|${game.biome ?? ""}`;

function paintStaticBand(
  target: CanvasRenderingContext2D,
  viewW: number,
  viewH: number,
  game: Game,
  cam: { x: number; y: number },
  dpr: number,
  patch: Patch | null,
  options?: { showCanvasMinimap?: boolean },
  flora: CanvasRenderingContext2D | null = null,
) {
  const { x0, x1, y0, y1 } = patch ?? { x0: -STATIC_PAD, x1: viewW + STATIC_PAD, y0: -STATIC_PAD, y1: viewH + STATIC_PAD };
  target.setTransform(dpr, 0, 0, dpr, STATIC_PAD * dpr, STATIC_PAD * dpr);
  target.save();
  target.beginPath();
  target.rect(x0, y0, x1 - x0, y1 - y0);
  target.clip();
  worldLayer = "static";
  staticBand = patch;
  try {
    renderWorldLayers(target, viewW, viewH, game, cam, null, EMPTY_REACH, EMPTY_PATH, 0, options);
    if (flora) {
      flora.setTransform(target.getTransform());
      flora.save();
      flora.beginPath();
      flora.rect(x0, y0, x1 - x0, y1 - y0);
      flora.clip();
      flora.clearRect(x0, y0, x1 - x0, y1 - y0);
      flora.imageSmoothingQuality = "high";
      paintFloraLayer(flora, game, cam, x0, x1, y0, y1);
      flora.restore();
    }
  } finally {
    staticBand = null;
    worldLayer = "all";
    target.restore();
  }
}


/** Sicht, für die der Schleier über erkundetem Land gebaut ist. */
let fogSight = "";
/** Der Schleier folgt der Sicht auch dann, wenn der Boden darunter gleich bleibt. */
function fogStale(game: Game): boolean {
  return fogSight !== sightKey(game);
}
function applyFogToStaticCache(
  viewW: number,
  viewH: number,
  game: Game,
  cam: { x: number; y: number },
  dpr: number,
) {
  if (!staticCacheCtx) return;
  fogSight = sightKey(game);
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
  if (bakedFlora) ({ canvas: floraCache, ctx: floraCacheCtx } = ensureCanvas(floraCache, floraCacheCtx, cw, ch, true));
  paintStaticBand(staticCacheCtx, viewW, viewH, game, cam, dpr, null, options, bakedFlora ? floraCacheCtx : null);
  staticKey = key;
  staticEpoch = sheetEpoch;
  staticZoom = zoom;
  staticViewKey = staticView(viewW, viewH, dpr, game);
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
  // Beim Zoomen steht das alte Bild skaliert da und deckt den Schirm: kein Zeitdruck am Rand.
  const edge = staticZoom === zoom ? Math.max(Math.abs(cam.x - staticCamX), Math.abs(cam.y - staticCamY)) : 0;
  if (!staticJob || staticJob.key !== key || staticJob.game !== game) {
    // Zentrum etwas voraus in Bewegungsrichtung, damit der neue Cache die Fahrt abdeckt.
    const dirX = cam.x - staticCamX;
    const dirY = cam.y - staticCamY;
    const leadX = Math.abs(dirX) < 1 ? 0 : Math.sign(dirX) * STATIC_PAD * 0.42;
    const leadY = Math.abs(dirY) < 1 ? 0 : Math.sign(dirY) * STATIC_PAD * 0.42;
    const far = edge > STATIC_PAD * STATIC_TRIGGER;
    // Ganze Geraetepixel, damit das verschobene Bild scharf bleibt.
    const turned = staticZoom !== zoom;
    const shift = far ? { x: Math.round((dirX + leadX) * dpr) / dpr, y: Math.round((dirY + leadY) * dpr) / dpr } : { x: 0, y: 0 };
    staticJob = { camX: staticCamX + shift.x, camY: staticCamY + shift.y, key, game, band: 0, patches: [], shift, copied: 0, epoch: sheetEpoch };
    if (staticGame && staticEpoch === sheetEpoch && !turned && staticGame.turn === game.turn) {
      // Nur malen, was fehlt: die freien Raender und den veraenderten Ausschnitt.
      const change = staticGame !== game ? groundChange(staticGame, game) : null;
      if (far) staticJob.patches.push(...staticPatches(viewW, viewH, dpr, shift, undefined, STATIC_BANDS * 2));
      if (change) {
        // Rand fuer Baumhoehe, Schatten und Nachbarfelder (Strassen, Ufer).
        const only = {
          x0: staticJob.camX + (change.sx0 - 3) * (tw() / 2), x1: staticJob.camX + (change.sx1 + 3) * (tw() / 2),
          y0: staticJob.camY + change.sy0 * (th() / 2) - th() * 5, y1: staticJob.camY + change.sy1 * (th() / 2) + th() * 3.5,
        };
        staticJob.patches.push(...staticPatches(viewW, viewH, dpr, null, only, STATIC_BANDS * 2));
      }
    } else {
      staticJob.shift = null;
      staticJob.camX = cam.x + (turned ? 0 : leadX);
      staticJob.camY = cam.y + (turned ? 0 : leadY);
      staticJob.patches = staticPatches(viewW, viewH, dpr, null, undefined, turned ? STATIC_BANDS * 2 : STATIC_BANDS);
    }
  }
  const job = staticJob;
  const cw = Math.ceil((viewW + STATIC_PAD * 2) * dpr);
  const ch = Math.ceil((viewH + STATIC_PAD * 2) * dpr);
  const made = ensureCanvas(staticBack, staticBackCtx, cw, ch);
  staticBack = made.canvas;
  staticBackCtx = made.ctx;
  if (!staticBackCtx) return;
  if (bakedFlora) ({ canvas: floraBack, ctx: floraBackCtx } = ensureCanvas(floraBack, floraBackCtx, cw, ch, true));
  while (job.shift && job.copied < (bakedFlora ? 2 : 1)) {
    const [to, from] = job.copied === 0 ? [staticBackCtx, staticCache] : [floraBackCtx, floraCache];
    job.copied++;
    if (to && from) {
      to.setTransform(1, 0, 0, 1, 0, 0);
      to.globalCompositeOperation = "copy";
      to.drawImage(from, Math.round(job.shift.x * dpr), Math.round(job.shift.y * dpr));
      to.globalCompositeOperation = "source-over";
    }
    if (!finish) return;
  }
  // Kleine Haeppchen: so viele je Bild, dass alles fertig ist, bevor der Vorrat am Rand aufgebraucht ist.
  const room = Math.max(0, Math.min(1, (edge / STATIC_PAD - STATIC_TRIGGER) / (0.92 - STATIC_TRIGGER)));
  const limit = Math.max(job.band + (finish ? 4 : 1), Math.ceil(job.patches.length * room));
  const painted = job.band < job.patches.length;
  while (job.band < limit && job.band < job.patches.length) {
    paintStaticBand(staticBackCtx, viewW, viewH, game, { x: job.camX, y: job.camY }, dpr, job.patches[job.band], options, bakedFlora ? floraBackCtx : null);
    job.band++;
    staticCacheStats.bands++;
  }
  // Umschalten kostet selbst Zeit (Nebel neu bauen): erst im naechsten Bild, wenn noch Rand da ist.
  if (job.band >= job.patches.length && (finish || !painted)) {
    const prev = staticCache;
    const prevCtx = staticCacheCtx;
    staticCache = staticBack;
    staticCacheCtx = staticBackCtx;
    staticBack = prev;
    staticBackCtx = prevCtx;
    [floraCache, floraCacheCtx, floraBack, floraBackCtx] = [floraBack, floraBackCtx, floraCache, floraCacheCtx];
    staticKey = job.key;
    staticEpoch = job.epoch;
    staticZoom = zoom;
    staticViewKey = staticView(viewW, viewH, dpr, game);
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
    bakedFlora = false;
    renderWorldLayers(ctx, viewW, viewH, game, cam, hover, reach, path, time, options);
    return;
  }
  const dpr = ctx.getTransform().a || 1;
  bakedFlora = currentGfxQuality === "perf";
  const key = `${viewW}x${viewH}|${dpr.toFixed(3)}|${zoom.toFixed(3)}|${currentGfxQuality}|${showGrid ? 1 : 0}|${currentMapLens}|${game.seed}|${game.turn}|${game.biome ?? ""}|${sheetEpoch}`;
  const viewKey = staticView(viewW, viewH, dpr, game);
  const sightMoved = staticGame !== game;
  if (staticCache && staticGame && staticGame !== game && staticKey === key && staticJob?.game !== game && !groundChange(staticGame, game)) {
    if (staticJob?.game === staticGame) staticJob.game = game;
    staticGame = game;
  }
  const contentDirty = !staticCache || (staticGame !== game && staticGame !== npcGroundOf(game)) || staticKey !== key;
  // Reicht das alte Bild beim Zoomen nicht bis an den Rand, hilft nur sofortiges Neumalen.
  const covers = (k: number) => {
    const ox = cam.x / k - staticCamX, oy = cam.y / k - staticCamY;
    return ox - STATIC_PAD <= 0 && oy - STATIC_PAD <= 0 && ox + viewW + STATIC_PAD >= viewW / k && oy + viewH + STATIC_PAD >= viewH / k;
  };
  if (!staticCache || staticViewKey !== viewKey || (staticZoom !== zoom && !covers(zoom / staticZoom))) {
    rebuildStaticFull(viewW, viewH, game, cam, dpr, key, options);
  } else if (staticZoom !== zoom) {
    stepStaticJob(viewW, viewH, game, cam, dpr, key, options);
  } else if (contentDirty) {
    // Sprite-Load, Zug oder Nebel: alten Cache weiterzeigen und streifenweise erneuern.
    const edgeNow = Math.max(Math.abs(cam.x - staticCamX), Math.abs(cam.y - staticCamY));
    stepStaticJob(viewW, viewH, game, cam, dpr, key, options, edgeNow > STATIC_PAD - 2);
  } else {
    const dx = cam.x - staticCamX;
    const dy = cam.y - staticCamY;
    const edge = Math.max(Math.abs(dx), Math.abs(dy));
    const inside = edge <= STATIC_PAD - 2;
    if (edge > STATIC_PAD * STATIC_TRIGGER || staticJob) {
      stepStaticJob(viewW, viewH, game, cam, dpr, key, options, !inside);
    } else {
      staticCacheStats.hits++;
      // Ist der Zug gerade geschehen, baut erst das nächste Bild den Schleier: Der Klick soll nicht stocken.
      if (!sightMoved && fogStale(npcGroundOf(game))) applyFogToStaticCache(viewW, viewH, npcGroundOf(game), { x: staticCamX, y: staticCamY }, dpr);
    }
  }
  if (!staticCache || !staticCacheCtx) {
    worldLayer = "all";
    bakedFlora = false;
    renderWorldLayers(ctx, viewW, viewH, game, cam, hover, reach, path, time, options);
    return;
  }
  const grow = zoom / staticZoom;
  const ox = cam.x - staticCamX;
  const oy = cam.y - staticCamY;
  // Waehrend des Zoomens: Lage des alten Bilds im neuen Massstab.
  const fogX = cam.x / grow - staticCamX;
  const fogY = cam.y / grow - staticCamY;
  const lay = (layer: HTMLCanvasElement) => {
    ctx.save();
    if (grow !== 1) {
      ctx.setTransform(dpr * grow, 0, 0, dpr * grow, 0, 0);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "low";
      ctx.drawImage(layer, fogX - STATIC_PAD, fogY - STATIC_PAD, layer.width / dpr, layer.height / dpr);
      ctx.restore();
      return;
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.imageSmoothingEnabled = false;
    const w = Math.round(viewW * dpr);
    const h = Math.round(viewH * dpr);
    ctx.drawImage(layer, Math.round((STATIC_PAD - ox) * dpr), Math.round((STATIC_PAD - oy) * dpr), w, h, 0, 0, w, h);
    ctx.restore();
  };
  lay(staticCache);
  drawGroundMotion(ctx, game, cam, viewW, viewH, time);
  // "Leicht": Nebel, Lichtstrahlen und Randabdunklung klein mischen und als eine Ebene auflegen, statt den Schirm fuenfmal zu fuellen.
  // Der Blutmond dunkelt so stark ab, dass seine Abdunklung weiter ueber den Figuren liegen muss.
  const merge = currentGfxQuality === "perf" && fogOverlayReady && game.mode !== "title" && currentWeekEvent(game).id !== "bloodmoon";
  const haze = merge ? ensureFogCanvas(screenHaze, screenHazeCtx, Math.ceil(viewW * FOG_SCALE), Math.ceil(viewH * FOG_SCALE)) : null;
  if (haze?.ctx) {
    screenHaze = haze.canvas;
    screenHazeCtx = haze.ctx;
    haze.ctx.setTransform(1, 0, 0, 1, 0, 0);
    haze.ctx.clearRect(0, 0, haze.canvas.width, haze.canvas.height);
    drawFogOverlay(haze.ctx, viewW, viewH, fogX, fogY, FOG_SCALE * grow, game.biome, time);
    haze.ctx.setTransform(FOG_SCALE, 0, 0, FOG_SCALE, 0, 0);
    drawLightShafts(haze.ctx, game, viewW, viewH, time);
    drawVignette(haze.ctx, game, viewW, viewH, time);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "low";
    ctx.drawImage(haze.canvas, 0, 0, haze.canvas.width / FOG_SCALE, haze.canvas.height / FOG_SCALE);
  } else drawFogOverlay(ctx, viewW, viewH, fogX, fogY, dpr * grow, game.biome, time);
  if (game.mode !== "title") {
    drawSupplyGround(ctx, game, time, viewW, viewH, th() / 46, prefersReducedMotion(), (x, y) => {
      const p = iso(x, y, cam);
      return { x: p.x, y: p.y - liftOf(terrainAt(game, Math.round(x), Math.round(y))) + th() / 2 };
    });
  }
  drawPathRibbon(ctx, game, cam, reach, path, time);
  const showing = npcShowActive();
  if (!showing) trackMapFx(game, time, prefersReducedMotion());
  npcActors = showing ? npcActorsAt(time) : [];
  if (showing) drawNpcMarks("trail", ctx, time, th() / 46, (x, y) => {
    const p = iso(x, y, cam);
    return { x: p.x, y: p.y - liftOf(terrainAt(game, Math.round(x), Math.round(y))) + th() / 2 };
  });
  const veil = npcSpotlight(time) ?? getHeroDisplayPos() ?? game.players[game.turn].hero;
  veilX = (veil.x - veil.y) * (tw() / 2);
  veilY = (veil.x + veil.y) * (th() / 2) + th() / 2 - 10 * zoom;
  veilCam = cam;
  if (bakedFlora && floraCache) {
    lay(floraCache);
    collectCovers(game, getEntityIndex(game), cam, viewW, viewH);
  }
  worldLayer = "dynamic";
  atmosphereDone = Boolean(haze?.ctx);
  try {
    renderWorldLayers(ctx, viewW, viewH, game, cam, hover, reach, path, time, options);
  } finally {
    atmosphereDone = false;
    worldLayer = "all";
  }
}
