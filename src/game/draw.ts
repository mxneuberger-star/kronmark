import { AI_INTENT_LABELS_DE, UNITS } from "./content";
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
  power,
  type Game,
  type PathNode,
  terrainAt,
  type Terrain,
  type MapBiome,
  type HeroLook,
  MAP_EVENTS,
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
let showYields = true;
export type MapLens = "normal" | "trade" | "order" | "ai";
let currentMapLens: MapLens = "normal";
export function setMapLens(lens: MapLens) {
  currentMapLens = lens;
}
export function getMapLens(): MapLens {
  return currentMapLens;
}

export function setShowYields(on: boolean) {
  showYields = on;
}
const YIELD_SHORT: Record<string, string> = {
  gold: "Gold",
  wood: "Holz",
  ore: "Erz",
  crystal: "Krist.",
  gems: "Edelst.",
};
type DeferredLabel = {
  kind: "badge" | "plate";
  x: number;
  y: number;
  text: string;
  bg?: string;
  priority: number;
};
let deferredLabels: DeferredLabel[] = [];

function yieldBadge(_ctx: CanvasRenderingContext2D, x: number, y: number, text: string, bg: string, priority = 2) {
  if (zoom < 0.55) return;
  deferredLabels.push({ kind: "badge", x, y, text, bg, priority });
}

function flushDeferredLabels(ctx: CanvasRenderingContext2D, viewW: number, viewH: number) {
  if (deferredLabels.length === 0) return;
  deferredLabels.sort((a, b) => b.priority - a.priority || a.y - b.y);
  const placed: Array<{ x1: number; y1: number; x2: number; y2: number }> = [];
  const offsets = [0, -17, 17, -34, 34, -51, 51];
  ctx.save();
  ctx.textAlign = "center";
  for (const item of deferredLabels) {
    const isBadge = item.kind === "badge";
    ctx.font = isBadge ? "600 10px Source Sans 3, sans-serif" : "600 11px Source Sans 3, sans-serif";
    const cacheKey = (isBadge ? "b:" : "p:") + item.text;
    let w = textWidthCache.get(cacheKey);
    if (w === undefined) {
      w = ctx.measureText(item.text).width;
      if (textWidthCache.size > 500) textWidthCache.clear();
      textWidthCache.set(cacheKey, w);
    }
    const padX = isBadge ? 5 : 6;
    const h = isBadge ? 14 : 16;
    const rw = w + padX * 2;
    const cx = Math.max(rw * 0.5 + 8, Math.min(viewW - rw * 0.5 - 8, item.x));
    const baseTop = isBadge ? item.y - 11 : item.y;
    let chosenTop = baseTop;
    for (const dy of offsets) {
      const top = Math.max(50, Math.min(viewH - 82 - h, baseTop + dy));
      const box = { x1: cx - rw * 0.5 - 2, y1: top - 1, x2: cx + rw * 0.5 + 2, y2: top + h + 1 };
      let hit = false;
      for (const p of placed) {
        if (box.x1 < p.x2 && box.x2 > p.x1 && box.y1 < p.y2 && box.y2 > p.y1) {
          hit = true;
          break;
        }
      }
      if (!hit) {
        chosenTop = top;
        placed.push(box);
        break;
      }
      if (dy === offsets[offsets.length - 1]) {
        chosenTop = top;
        placed.push(box);
      }
    }
    const rx = cx - rw * 0.5;
    if (isBadge) {
      ctx.fillStyle = item.bg ?? "rgba(28, 22, 16, 0.88)";
      ctx.fillRect(rx, chosenTop, rw, h);
      ctx.strokeStyle = "rgba(240, 212, 140, 0.65)";
      ctx.lineWidth = 0.85;
      ctx.strokeRect(rx + 0.5, chosenTop + 0.5, rw - 1, h - 1);
      ctx.fillStyle = "#f9efd6";
      ctx.fillText(item.text, cx, chosenTop + 10.5);
    } else {
      ctx.fillStyle = "rgba(9, 6, 10, 0.90)";
      ctx.fillRect(rx, chosenTop, rw, h);
      ctx.strokeStyle = "rgba(212, 162, 76, 0.62)";
      ctx.lineWidth = 0.9;
      ctx.strokeRect(rx + 0.5, chosenTop + 0.5, rw - 1, h - 1);
      ctx.fillStyle = "#f4e8ce";
      ctx.fillText(item.text, cx, chosenTop + 12);
    }
  }
  ctx.restore();
  deferredLabels = [];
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
  if (t === "mountain") return 54 * zoom;
  return 18 * zoom;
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

export function pickTile(sx: number, sy: number, cam: { x: number; y: number }, game: Game) {
  const W = game.w;
  const H = game.h;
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

function sheet(src: string): HTMLImageElement | null {
  if (typeof Image === "undefined") return null;
  const resolved = resolveAssetUrl(src);
  let rec = sheets.get(resolved);
  if (!rec) {
    const img = new Image();
    rec = { img, ok: false, bad: false, at: 0 };
    img.onload = () => {
      rec!.ok = true;
      rec!.bad = false;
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

function groundSrc(t: Terrain, x: number, y: number) {
  if (t === "grass") return hash(x, y) % 5 === 0 ? "/game/grass2.png" : "/game/grass.png";
  if (t === "forest") return "/game/forest.png";
  if (t === "road") return "/game/pbr/ruined_cobble.webp";
  if (t === "sand") return "/game/sand.png";
  if (t === "water") return "/game/water.png";
  return "/game/pbr/basalt_stone.webp";
}

const BIOME_WASH: Partial<Record<MapBiome, string>> = {
  frostmark: "rgba(198,226,246,0.36)",
  aschewueste: "rgba(184,116,40,0.30)",
  blutmoor: "rgba(64,8,22,0.36)",
};

function groundTint(t: Terrain, biome?: MapBiome) {
  const bt = biome ? BIOME_WASH[biome] : undefined;
  if (bt) return bt;
  if (t === "grass") return "rgba(12, 22, 10, 0.15)";
  if (t === "forest") return "rgba(8, 22, 6, 0.26)";
  if (t === "mountain") return "rgba(8, 8, 10, 0.18)";
  if (t === "sand") return "rgba(110, 65, 20, 0.10)";
  if (t === "road") return "rgba(56, 36, 16, 0.08)";
  return null;
}

const tileCanvasCache = new Map<string, HTMLCanvasElement>();
const textWidthCache = new Map<string, number>();

function getCachedTileCanvas(
  img: HTMLImageElement,
  variant: number,
  tint: string | null,
  wTile: number,
  hTile: number,
): HTMLCanvasElement | null {
  if (typeof document === "undefined") return null;
  const cw = Math.max(8, Math.ceil(wTile));
  const ch = Math.max(4, Math.ceil(hTile));
  const key = `${img.src}|${tint ?? ""}|${variant}|${cw}`;
  const hit = tileCanvasCache.get(key);
  if (hit) return hit;
  if (tileCanvasCache.size > 180) tileCanvasCache.clear();
  const c = document.createElement("canvas");
  c.width = cw + 2;
  c.height = ch + 2;
  const g = c.getContext("2d");
  if (!g) return null;
  const px = cw / 2 + 1;
  const py = 1;
  g.save();
  g.beginPath();
  g.moveTo(px, py);
  g.lineTo(px + cw / 2, py + ch / 2);
  g.lineTo(px, py + ch);
  g.lineTo(px - cw / 2, py + ch / 2);
  g.closePath();
  g.clip();
  const win = 220;
  const sw = Math.max(1, img.naturalWidth - win);
  const sh = Math.max(1, img.naturalHeight - win);
  const sx = (variant * 7919) % sw;
  const sy = (variant * 4391) % sh;
  g.drawImage(img, sx, sy, win, win, px - cw / 2 - 2, py - 2, cw + 4, ch + 4);
  const shade = g.createLinearGradient(px, py, px, py + ch);
  shade.addColorStop(0, "rgba(255,244,210,0.13)");
  shade.addColorStop(0.4, "rgba(0,0,0,0)");
  shade.addColorStop(1, "rgba(8,6,3,0.28)");
  g.fillStyle = shade;
  g.fillRect(px - cw / 2 - 2, py - 2, cw + 4, ch + 4);
  if (tint) {
    g.fillStyle = tint;
    g.fillRect(px - cw / 2 - 2, py - 2, cw + 4, ch + 4);
  }
  g.restore();
  tileCanvasCache.set(key, c);
  return c;
}

function paintGround(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  px: number,
  py: number,
  scroll: number,
  tint: string | null,
) {
  const h = hash(x, y);
  if (scroll === 0) {
    const cached = getCachedTileCanvas(img, h & 3, tint, tw(), th());
    if (cached) {
      ctx.drawImage(cached, px - tw() / 2 - 1, py - 1);
      return;
    }
  }
  ctx.save();
  diamond(ctx, px, py);
  ctx.clip();
  const win = 220;
  const sw = Math.max(1, img.naturalWidth - win);
  const sh = Math.max(1, img.naturalHeight - win);
  const sx = h % sw;
  const sy = Math.abs((h >> 8) + scroll) % sh;
  ctx.drawImage(img, sx, sy, win, win, px - tw() / 2 - 3, py - 3, tw() + 6, th() + 6);
  const shade = ctx.createLinearGradient(px, py, px, py + th());
  shade.addColorStop(0, "rgba(255,244,210,0.13)");
  shade.addColorStop(0.4, "rgba(0,0,0,0)");
  shade.addColorStop(1, "rgba(8,6,3,0.28)");
  ctx.fillStyle = shade;
  ctx.fillRect(px - tw() / 2 - 2, py - 2, tw() + 4, th() + 4);
  if (tint) {
    ctx.fillStyle = tint;
    ctx.fillRect(px - tw() / 2 - 2, py - 2, tw() + 4, th() + 4);
  }
  ctx.restore();
}

interface BlitOpts {
  breath?: number;
  lean?: number;
  flipX?: 1 | -1;
  noShadow?: boolean;
  stepLift?: number;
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
  if (breath !== 0 || lean !== 0 || flipX !== 1 || stepLift !== 0) {
    ctx.save();
    ctx.translate(footX, footY - stepLift);
    if (lean !== 0) ctx.rotate(lean);
    ctx.scale(flipX * (1 - breath * 0.5), 1 + breath);
    ctx.drawImage(img, -w / 2, -height * metrics.footAnchorY, w, height);
    ctx.restore();
  } else {
    ctx.drawImage(img, footX - w / 2, footY - height * metrics.footAnchorY, w, height);
  }
}


function nameplate(_ctx: CanvasRenderingContext2D, x: number, y: number, text: string, priority = 1) {
  if (zoom < 0.55) return;
  deferredLabels.push({ kind: "plate", x, y, text, priority });
}

function beastSheetId(name: string): string {
  if (name.includes("Wyrm")) return "wyrm";
  if (name.includes("Oger")) return "ogre";
  if (name.includes("Wegelager") || name.includes("Dieb")) return "bandit";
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
  const sw = y + 1 < game.h ? liftOf(terrainAt(game, x, y + 1)) : 0;
  const se = x + 1 < game.w ? liftOf(terrainAt(game, x + 1, y)) : 0;
  const src = t === "mountain" ? "/game/pbr/basalt_stone.webp" : t === "sand" ? "/game/pbr/weathered_metal.webp" : "/game/pbr/ruined_cobble.webp";
  const left = t === "mountain" ? "rgba(12,10,8,0.45)" : "rgba(28,14,6,0.5)";
  const right = t === "mountain" ? "rgba(20,16,12,0.22)" : "rgba(40,22,8,0.28)";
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

function biomeBlendColor(t: Terrain): string {
  switch (t) {
    case "water": return "rgba(32, 92, 122, 0.28)";
    case "mountain": return "rgba(116, 108, 98, 0.26)";
    case "forest": return "rgba(34, 72, 42, 0.28)";
    case "sand": return "rgba(196, 168, 108, 0.26)";
    case "road": return "rgba(176, 138, 86, 0.26)";
    default: return "rgba(74, 98, 54, 0.22)";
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
  const ground = sheet(groundSrc(t, x, y));
  if (ground) paintGround(ctx, ground, x, y, px, py, 0, groundTint(t, game.biome));
  else {
    diamond(ctx, px, py);
    ctx.fillStyle = t === "water" ? "#1b4e68" : t === "mountain" ? "#6a675f" : "#3d6a34";
    ctx.fill();
  }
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

    // Soft biome edge feathering on differing N / W neighbors (Zero-GC, no gradients)
    if (nT !== t) {
      ctx.strokeStyle = biomeBlendColor(nT);
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px + hw, py + hh);
      ctx.stroke();
    }
    if (wT !== t) {
      ctx.strokeStyle = biomeBlendColor(wT);
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(px - hw, py + hh);
      ctx.lineTo(px, py);
      ctx.stroke();
    }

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
  if (t === "road") {
    const wet =
      (x > 0 && terrainAt(game, x - 1, y) === "water") ||
      (x + 1 < game.w && terrainAt(game, x + 1, y) === "water") ||
      (y > 0 && terrainAt(game, x, y - 1) === "water") ||
      (y + 1 < game.h && terrainAt(game, x, y + 1) === "water");
    if (wet) {
      ctx.save();
      diamond(ctx, px, py);
      ctx.clip();
      ctx.fillStyle = "rgba(28, 78, 96, 0.42)";
      ctx.fillRect(px - tw() / 2, py, tw(), th());
      ctx.strokeStyle = "rgba(230, 214, 170, 0.85)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(px - tw() * 0.22, py + th() * 0.38);
      ctx.lineTo(px + tw() * 0.22, py + th() * 0.55);
      ctx.moveTo(px - tw() * 0.22, py + th() * 0.62);
      ctx.lineTo(px + tw() * 0.22, py + th() * 0.78);
      ctx.stroke();
      ctx.restore();
    }
  }
  if (t === "water") {
    const phase = (scroll * 0.12 + x * 0.8 + y * 1.1) % (Math.PI * 2);
    const wave = 0.14 + 0.1 * Math.sin(phase);
    ctx.strokeStyle = `rgba(195, 232, 245, ${wave.toFixed(2)})`;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    const wy = py + th() * 0.48 + Math.sin(phase) * 2;
    ctx.moveTo(px - tw() * 0.18, wy);
    ctx.quadraticCurveTo(px, wy - 2.5, px + tw() * 0.18, wy);
    ctx.stroke();

    const landN = y > 0 && terrainAt(game, x, y - 1) !== "water";
    const landW = x > 0 && terrainAt(game, x - 1, y) !== "water";
    ctx.strokeStyle = `rgba(218, 236, 232, ${(0.36 + 0.14 * Math.cos(phase)).toFixed(2)})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    if (landN) {
      ctx.moveTo(px, py);
      ctx.lineTo(px + tw() / 2, py + th() / 2);
    }
    if (landW) {
      ctx.moveTo(px, py);
      ctx.lineTo(px - tw() / 2, py + th() / 2);
    }
    ctx.stroke();
  } else {
    ctx.strokeStyle = t === "road" ? "rgba(240, 212, 152, 0.22)" : "rgba(255, 244, 214, 0.07)";
    ctx.lineWidth = 1;
    diamond(ctx, px, py);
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
}

const indexCache = new WeakMap<Game, EntityIndex>();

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
  const idx = { townMap, mineMap, monsterMap, chestMap, siteMap, eventSiteMap, merchantMap, scarMap };
  indexCache.set(game, idx);
  return idx;
}

const MINI_BOX = 168;
let miniCanvas: HTMLCanvasElement | null = null;
let miniGameRef: Game | null = null;

// Pass 19 (@richter): 16x16 Terrain Chunk Cache for 256x256 Minimap (zero full redraw on non-fog ticks)
let miniSeed = -1;
let miniTurn = -1;
const MINI_CHUNK = 16;
const miniChunkHashes = new Int32Array(Math.ceil(MINI_BOX / MINI_CHUNK) * Math.ceil(MINI_BOX / MINI_CHUNK));
let miniImgCache: ImageData | null = null;

function getMinimapCanvas(game: Game): HTMLCanvasElement | null {
  if (typeof document === "undefined") return null;
  if (!miniCanvas) {
    miniCanvas = document.createElement("canvas");
    miniCanvas.width = MINI_BOX;
    miniCanvas.height = MINI_BOX;
  }
  if (miniGameRef === game) return miniCanvas;
  miniGameRef = game;
  const mctx = miniCanvas.getContext("2d");
  if (!mctx) return miniCanvas;
  const W = game.w;
  const H = game.h;
  if (!miniImgCache || miniSeed !== game.seed || miniTurn !== game.turn) {
    miniSeed = game.seed;
    miniTurn = game.turn;
    miniChunkHashes.fill(-1);
    miniImgCache = mctx.createImageData(MINI_BOX, MINI_BOX);
  }
  const data = miniImgCache.data;
  const chunksX = Math.ceil(MINI_BOX / MINI_CHUNK);
  const chunksY = Math.ceil(MINI_BOX / MINI_CHUNK);
  let dirty = false;
  for (let cy = 0; cy < chunksY; cy++) {
    const py0 = cy * MINI_CHUNK;
    const py1 = Math.min(MINI_BOX, py0 + MINI_CHUNK);
    for (let cx = 0; cx < chunksX; cx++) {
      const px0 = cx * MINI_CHUNK;
      const px1 = Math.min(MINI_BOX, px0 + MINI_CHUNK);
      // Fast 4-corner + center fog signature per 16x16 chunk
      let h = 0;
      for (let py = py0; py < py1; py += 4) {
        const gy = Math.min(H - 1, Math.floor((py / MINI_BOX) * H));
        for (let px = px0; px < px1; px += 4) {
          const gx = Math.min(W - 1, Math.floor((px / MINI_BOX) * W));
          h = ((h << 1) | (explored(game, gx, gy) ? 1 : 0)) | 0;
        }
      }
      const cIdx = cy * chunksX + cx;
      if (miniChunkHashes[cIdx] === h) continue;
      miniChunkHashes[cIdx] = h;
      dirty = true;
      for (let py = py0; py < py1; py++) {
        const gy = Math.min(H - 1, Math.floor((py / MINI_BOX) * H));
        for (let px = px0; px < px1; px++) {
          const gx = Math.min(W - 1, Math.floor((px / MINI_BOX) * W));
          const off = (py * MINI_BOX + px) * 4;
          if (!explored(game, gx, gy)) {
            data[off] = 16;
            data[off + 1] = 12;
            data[off + 2] = 9;
            data[off + 3] = 255;
            continue;
          }
          const t = terrainAt(game, gx, gy);
          let r = 61, g = 106, b = 52;
          if (t === "water") { r = 27; g = 78; b = 104; }
          else if (t === "mountain") { r = 106; g = 103; b = 95; }
          else if (t === "forest") { r = 36; g = 88; b = 40; }
          else if (t === "road") { r = 196; g = 154; b = 98; }
          else if (t === "sand") { r = 210; g = 188; b = 120; }
          data[off] = r;
          data[off + 1] = g;
          data[off + 2] = b;
          data[off + 3] = 255;
        }
      }
    }
  }
  if (dirty) mctx.putImageData(miniImgCache, 0, 0);
  return miniCanvas;
}

type LerpPos = { x: number; y: number };
const visualLerp = new Map<string, LerpPos>();
let lastLerpTime = 0;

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
  deferredLabels = [];
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = currentGfxQuality === "perf" ? "medium" : "high";
  ctx.clearRect(0, 0, viewW, viewH);
  const sky = ctx.createLinearGradient(0, 0, 0, viewH);
  sky.addColorStop(0, "#08060a");
  sky.addColorStop(0.55, "#130c14");
  sky.addColorStop(1, "#1f1114");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, viewW, viewH);

  const W = game.w;
  const H = game.h;
  const pathIndexMap = new Map<string, number>();
  for (let pi = 0; pi < path.length; pi++) pathIndexMap.set(`${path[pi].x},${path[pi].y}`, pi);
  const scroll = Math.floor(time / 80);
  const dt = lastLerpTime > 0 ? Math.min(0.08, Math.max(0.004, (time - lastLerpTime) / 1000)) : 0.016;
  lastLerpTime = time;

  const { townMap, mineMap, monsterMap, chestMap, siteMap, eventSiteMap, merchantMap, scarMap } = getEntityIndex(game);

  const cTL = fromIso(-180, -260, cam);
  const cTR = fromIso(viewW + 180, -260, cam);
  const cBL = fromIso(-180, viewH + 140, cam);
  const cBR = fromIso(viewW + 180, viewH + 140, cam);
  const minX = Math.max(0, Math.min(cTL.x, cTR.x, cBL.x, cBR.x) - 3);
  const maxX = Math.min(W - 1, Math.max(cTL.x, cTR.x, cBL.x, cBR.x) + 3);
  const minY = Math.max(0, Math.min(cTL.y, cTR.y, cBL.y, cBR.y) - 3);
  const maxY = Math.min(H - 1, Math.max(cTL.y, cTR.y, cBL.y, cBR.y) + 3);

  for (let pass = 0; pass < 2; pass++) {
    for (let sum = minX + minY; sum <= maxX + maxY; sum++) {
      const xStart = Math.max(minX, sum - maxY);
      const xEnd = Math.min(maxX, sum - minY);
      for (let x = xStart; x <= xEnd; x++) {
        const y = sum - x;
        const t = terrainAt(game, x, y);
        const base = iso(x, y, cam);
        if (!explored(game, x, y)) {
          if (pass === 1 && base.x > -80 && base.y > -40 && base.x < viewW + 80 && base.y < viewH + 40) {
            diamond(ctx, base.x, base.y);
            ctx.fillStyle = "#0c0907";
            ctx.fill();
            ctx.strokeStyle = "rgba(48, 36, 22, 0.35)";
            ctx.stroke();
          }
          continue;
        }
        if (pass === 0 && t !== "water") continue;
        if (pass === 1 && t === "water") continue;
        const lift = liftOf(t);
        const p = { x: base.x, y: base.y - lift };
        if (p.x < -180 || p.y < -260 || p.x > viewW + 180 || p.y > viewH + 80) continue;

        if (t !== "water") drawWalls(ctx, game, x, y, base.x, base.y, lift, t);
        drawTop(ctx, game, x, y, p.x, p.y, t, scroll);

        const key = `${x},${y}`;
        if (reach.has(key)) {
          diamond(ctx, p.x, p.y);
          ctx.fillStyle = "rgba(232, 196, 110, 0.16)";
          ctx.fill();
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
          diamond(ctx, p.x, p.y);
          ctx.fillStyle = `rgba(246, 224, 160, ${(0.1 * hp).toFixed(2)})`;
          ctx.fill();
          ctx.lineWidth = 2.2;
          ctx.strokeStyle = `rgba(250, 236, 196, ${hp.toFixed(2)})`;
          ctx.stroke();
        }
        if (pass === 0) {
          if (zoom >= 0.45 && (hash(x, y) % 3 === 0)) {
            const glint = 0.14 + 0.16 * Math.sin(time / 520 + x * 1.3 + y * 0.9);
            ctx.fillStyle = currentWeekEvent(game).id === "bloodmoon"
              ? `rgba(220, 68, 72, ${glint.toFixed(2)})`
              : `rgba(196, 224, 245, ${glint.toFixed(2)})`;
            const gx = p.x + Math.sin(time / 900 + x) * 4;
            const gy = p.y + th() * 0.48 + ((hash(x, y) % 5) - 2);
            ctx.fillRect(gx - 5, gy, 10, 1.4);
          }
          continue;
        }

        const cx = p.x;
        const foot = p.y + th() / 2 + 2;
        if (t === "forest") {
          const tree = sheet(hash(x, y) % 3 === 0 ? "/game/pine.png" : "/game/tree.png");
          if (tree) blit(ctx, tree, cx + ((hash(x, y) % 7) - 3), foot, th() * 2.15);
        } else if ((t === "grass" || t === "sand") && zoom >= 0.55) {
          const n = hash(x, y);
          const pick = n % 9;
          const decor =
            pick === 0 ? "/game/bush.png" : pick === 1 ? "/game/boulder.png" : pick === 2 ? "/game/flowers.png" : pick === 3 ? "/game/pine.png" : null;
          if (decor) {
            const sprig = sheet(decor);
            if (sprig) blit(ctx, sprig, cx + ((n % 9) - 4), foot, pick === 3 ? th() * 1.15 : th() * 0.72);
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
          const castle = sheet(town.owner === 0 ? "/game/castle-red.png" : "/game/castle-blue.png");
          if (castle) {
            if (currentGfxQuality !== "perf") {
              // Two-stage contact shadow (soft ambient halo + crisp core) + faction backlight rim
              ctx.fillStyle = "rgba(6, 4, 8, 0.24)";
              ctx.beginPath();
              ctx.ellipse(cx + 3, foot + 3, tw() * 0.48, th() * 0.34, 0, 0, Math.PI * 2);
              ctx.fill();
              ctx.fillStyle = "rgba(6, 4, 8, 0.62)";
              ctx.beginPath();
              ctx.ellipse(cx, foot + 1, tw() * 0.32, th() * 0.21, 0, 0, Math.PI * 2);
              ctx.fill();
              ctx.strokeStyle = town.owner === 0 ? "rgba(196, 154, 69, 0.48)" : "rgba(56, 189, 248, 0.48)";
              ctx.lineWidth = 1.6;
              ctx.beginPath();
              ctx.ellipse(cx, foot - th() * 0.12, tw() * 0.34, th() * 0.22, 0, Math.PI * 1.08, Math.PI * 1.92);
              ctx.stroke();
            }
            blit(ctx, castle, cx, foot, th() * 2.7);
          }
          if (showYields) {
            const bg = town.owner === 0 ? "rgba(136, 42, 34, 0.86)" : "rgba(34, 72, 118, 0.86)";
            const tag = town.owner === game.turn ? (town.builtToday ? `${town.name} · Gebaut` : `${town.name} · Bauen frei`) : town.name;
            yieldBadge(ctx, cx, foot - th() * 2.45, tag, bg, 5);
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
          if (icon) blit(ctx, icon, cx, foot, th() * 1.55);
          const px = cx + tw() * 0.24;
          const py = foot - th() * 0.22;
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
          if (showYields) {
            const bg = mine.lordHold
              ? "rgba(148, 86, 22, 0.88)"
              : mine.owner == null
                ? "rgba(28, 22, 16, 0.82)"
                : mine.owner === 0
                  ? "rgba(136, 42, 34, 0.86)"
                  : "rgba(34, 72, 118, 0.86)";
            const label = mine.lordHold ? `Fürst · ${YIELD_SHORT[mine.resource] ?? mine.resource}` : `+${mine.yield} ${YIELD_SHORT[mine.resource] ?? mine.resource}`;
            yieldBadge(ctx, cx, foot - th() * 1.45, label, bg);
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
          preloadAllSpriteSheets();
          const mSheetId = beastSheetId(monster.name);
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
          {
            nameplate(ctx, cx, foot + 2, monster.name.split(" ")[0]);
            if (showYields) {
              const heroPow = Math.max(1, power(game.players[game.turn].hero.army));
              const mPow = power(monster.army);
              const ratio = mPow / heroPow;
              const [tag, bg] =
                ratio <= 0.72
                  ? ["⚔ Leicht · EP", "rgba(22, 101, 52, 0.90)"]
                  : ratio <= 1.18
                    ? ["⚔ Mittel · EP", "rgba(146, 98, 18, 0.90)"]
                    : ["☠ Hart · EP", "rgba(153, 27, 27, 0.92)"];
              yieldBadge(ctx, cx, foot - th() * 1.38, tag, bg);
            }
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
            const relic = sheet(`/game/art-${found.art}.png`);
            const hoverY = Math.sin(time / 380 + x) * 1.6;
            if (relic) blit(ctx, relic, cx, foot - th() * 0.38 + hoverY, th() * 0.68, { noShadow: true });
          }
        }
        game.players.forEach((pl, i) => {
          if (pl.hero.x === x && pl.hero.y === y && game.mode !== "title" && (i === game.turn || live)) {
            const sp = smoothPos(`hero-${i}`, x, y, dt);
            const spIso = iso(sp.x, sp.y, cam);
            const hcx = spIso.x;
            const hfoot = spIso.y - liftOf(terrainAt(game, Math.round(sp.x), Math.round(sp.y))) + th() / 2 + 2;
            const moveDx = x - sp.x;
            const moveDy = y - sp.y;
            const moveMag = Math.hypot(moveDx, moveDy);
            const isMoving = moveMag > 0.025;
            if (i === game.turn) {
              const flicker = 0.92 + 0.08 * Math.sin(time / 140) + 0.05 * Math.cos(time / 230);
              const torch = ctx.createRadialGradient(hcx, hfoot - th() * 0.45, 4, hcx, hfoot - th() * 0.35, tw() * 1.15 * flicker);
              torch.addColorStop(0, "rgba(255, 192, 92, 0.28)");
              torch.addColorStop(0.55, "rgba(188, 76, 28, 0.11)");
              torch.addColorStop(1, "rgba(0, 0, 0, 0)");
              ctx.fillStyle = torch;
              ctx.beginPath();
              ctx.arc(hcx, hfoot - th() * 0.35, tw() * 1.15 * flicker, 0, Math.PI * 2);
              ctx.fill();
              const ring = 0.45 + 0.3 * Math.sin(time / 260);
              ctx.strokeStyle = `rgba(246, 216, 132, ${ring.toFixed(2)})`;
              ctx.lineWidth = 2;
              ctx.beginPath();
              ctx.ellipse(hcx, hfoot, tw() * 0.24, th() * 0.18, 0, 0, Math.PI * 2);
              ctx.stroke();
            }
            if (game.coop && i !== game.turn) {
              const allyRing = 0.55 + 0.28 * Math.sin(time / 280);
              ctx.strokeStyle = `rgba(56, 189, 248, ${allyRing.toFixed(2)})`;
              ctx.lineWidth = 2.2;
              ctx.beginPath();
              ctx.ellipse(hcx, hfoot, tw() * 0.26, th() * 0.19, 0, 0, Math.PI * 2);
              ctx.stroke();
            }
            preloadAllSpriteSheets();
            const isoMoveX = moveDx - moveDy;
            if (Math.abs(isoMoveX) > 0.015) {
              heroLastFacing[i] = isoMoveX >= 0 ? 1 : -1;
            }
            const desiredFacing: 1 | -1 = heroLastFacing[i] ?? (i === 0 ? 1 : -1);

            // Subtle dust puffs kicked up behind the running hero
            if (isMoving) {
              for (let d = 0; d < 3; d++) {
                const du = ((time / 340 + d * 0.33) % 1);
                const dOff = (10 + du * 24) * -desiredFacing;
                ctx.fillStyle = `rgba(214, 196, 166, ${((1 - du) * 0.32).toFixed(2)})`;
                ctx.beginPath();
                ctx.arc(hcx + dOff, hfoot - du * 7 + (d - 1) * 2, 2.6 + du * 3.8, 0, Math.PI * 2);
                ctx.fill();
              }
            }

            // Faction fluttering pennant anchored cleanly to hero ground plane
            const px = hcx + (i === 0 ? -tw() * 0.24 : tw() * 0.24);
            const py = hfoot - th() * 1.32;
            const wave = Math.sin(time / (isMoving ? 110 : 210) + i * 2) * (isMoving ? 5.2 : 3.2);
            ctx.save();
            ctx.strokeStyle = "#d4a24c";
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.moveTo(px, hfoot - th() * 0.18);
            ctx.lineTo(px, py);
            ctx.stroke();
            ctx.fillStyle = i === 0 ? "rgba(185, 28, 36, 0.92)" : "rgba(38, 114, 198, 0.92)";
            ctx.beginPath();
            ctx.moveTo(px, py);
            ctx.lineTo(px + 13, py + 3 + wave * 0.4);
            ctx.lineTo(px + 9, py + 6 + wave * 0.5);
            ctx.lineTo(px + 13, py + 9 + wave * 0.35);
            ctx.lineTo(px, py + 11);
            ctx.closePath();
            ctx.fill();
            ctx.restore();

            const look = pl.hero.look;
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
        });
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
          const icon = sheet(
            site.kind === "watchtower" || site.kind === "wonder"
              ? "/game/peak.png"
              : site.kind === "shrine" || site.kind === "well"
                ? "/game/flowers.png"
                : site.kind === "hermit"
                  ? "/game/bush.png"
                  : "/game/boulder.png",
          );
          if (icon) blit(ctx, icon, cx, foot, th() * 0.9);
          nameplate(ctx, cx, foot + 2, site.title);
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
            // Grimdark runic waystone obelisk
            const obH = th() * 0.72;
            const obW = tw() * 0.12;
            ctx.fillStyle = "#221a2a";
            ctx.strokeStyle = "#c084fc";
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.moveTo(cx, foot - obH);
            ctx.lineTo(cx + obW, foot - obH * 0.25);
            ctx.lineTo(cx + obW * 0.85, foot);
            ctx.lineTo(cx - obW * 0.85, foot);
            ctx.lineTo(cx - obW, foot - obH * 0.25);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            // Floating glowing sigil above obelisk
            const sbob = Math.sin(time / 280 + x) * 2.2;
            ctx.fillStyle = "#fde68a";
            ctx.font = "700 12px Source Sans 3, sans-serif";
            ctx.textAlign = "center";
            ctx.fillText("✦", cx, foot - obH - 4 + sbob);
            const evTitle = MAP_EVENTS[evSite.eventId]?.title ?? "Weg-Ereignis";
            nameplate(ctx, cx, foot + 2, `✦ ${evTitle}`);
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
          nameplate(ctx, mcx, mfoot + 2, `⚖ ${merch.name} (-${merch.discountPct}%)`);
        }
        const lord = game.lord;
        if (lord?.alive && lord.x === x && lord.y === y && (live || lord.stance !== "foe")) {
          const mark = sheet("/game/bandit.png");
          if (mark) {
            const breath = Math.sin(time / 520 + 1.1) * 0.012;
            blit(ctx, mark, cx, foot, th() * 1.7, { breath });
            nameplate(ctx, cx, foot + 4, lord.name);
          }
        }
        if (!live) {
          diamond(ctx, p.x, p.y);
          ctx.fillStyle = "rgba(6, 3, 7, 0.62)";
          ctx.fill();
        }
      }
    }
  }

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
  vig.addColorStop(0.7, isBloodMoon ? `rgba(138, 16, 22, ${(0.34 + bmPulse).toFixed(3)})` : "rgba(26, 6, 10, 0.28)");
  vig.addColorStop(1, isBloodMoon ? "rgba(14, 2, 5, 0.82)" : "rgba(7, 2, 5, 0.68)");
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
let cachedVigCanvas: HTMLCanvasElement | null = null;
function getColdIndustrialVignette(w: number, h: number): HTMLCanvasElement | null {
  if (typeof document === "undefined" || w <= 0 || h <= 0) return null;
  if (cachedVigCanvas && cachedVigW === w && cachedVigH === h) return cachedVigCanvas;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const vctx = c.getContext("2d");
  if (!vctx) return null;
  const vig = vctx.createRadialGradient(w * 0.5, h * 0.5, Math.min(w, h) * 0.30, w * 0.5, h * 0.5, Math.max(w, h) * 0.74);
  vig.addColorStop(0, "rgba(0, 0, 0, 0)");
  vig.addColorStop(0.72, "rgba(8, 15, 24, 0.18)");
  vig.addColorStop(1, "rgba(4, 9, 16, 0.44)");
  vctx.fillStyle = vig;
  vctx.fillRect(0, 0, w, h);
  cachedVigW = w;
  cachedVigH = h;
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
    const vigCanvas = getColdIndustrialVignette(viewW, viewH);
    if (vigCanvas) ctx.drawImage(vigCanvas, 0, 0);
    ctx.restore();
  }
  flushDeferredLabels(ctx, viewW, viewH);

  if (options?.showCanvasMinimap === false) {
    return;
  }
  const box = MINI_BOX;
  const ox = 12;
  const oy = viewH - box - 12;
  const cw = box / W;
  const ch = box / H;
  ctx.fillStyle = "rgba(10, 7, 11, 0.92)";
  ctx.fillRect(ox - 6, oy - 6, box + 12, box + 12);
  ctx.strokeStyle = "rgba(125, 37, 40, 0.9)";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(ox - 6, oy - 6, box + 12, box + 12);
  ctx.strokeStyle = "rgba(212, 162, 76, 0.72)";
  ctx.lineWidth = 1;
  ctx.strokeRect(ox - 3, oy - 3, box + 6, box + 6);
  ctx.fillStyle = "#d4a24c";
  for (const [cx0, cy0] of [[ox - 6, oy - 6], [ox + box + 2, oy - 6], [ox - 6, oy + box + 2], [ox + box + 2, oy + box + 2]]) {
    ctx.fillRect(cx0, cy0, 4, 4);
  }
  const mc = getMinimapCanvas(game);
  if (mc) ctx.drawImage(mc, ox, oy);
  for (const mine of game.mines) {
    if (!explored(game, mine.x, mine.y)) continue;
    ctx.fillStyle = mine.owner == null ? "#d4bc74" : mine.owner === 0 ? "#c85848" : "#5690c8";
    ctx.fillRect(ox + mine.x * cw, oy + mine.y * ch, Math.max(2, cw), Math.max(2, ch));
  }
  for (const sc of game.scars ?? []) {
    if (!explored(game, sc.x, sc.y)) continue;
    ctx.fillStyle = sc.heavy ? "#dc2626" : "rgba(185, 28, 28, 0.78)";
    ctx.fillRect(ox + sc.x * cw - 0.5, oy + sc.y * ch - 0.5, Math.max(sc.heavy ? 3 : 2, cw), Math.max(sc.heavy ? 3 : 2, ch));
  }
  if (game.sites) {
    for (const s of game.sites) {
      if (s.used || !explored(game, s.x, s.y)) continue;
      if (s.kind === "wonder") {
        const wx = ox + s.x * cw + cw * 0.5;
        const wy = oy + s.y * ch + ch * 0.5;
        ctx.fillStyle = "#f5c25b";
        ctx.beginPath();
        ctx.moveTo(wx, wy - 3.5);
        ctx.lineTo(wx + 3.5, wy);
        ctx.lineTo(wx, wy + 3.5);
        ctx.lineTo(wx - 3.5, wy);
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.fillStyle = "#9ad8ff";
        ctx.fillRect(ox + s.x * cw, oy + s.y * ch, Math.max(2.5, cw), Math.max(2.5, ch));
      }
    }
  }
  for (const ev of game.eventSites ?? []) {
    if (ev.visited || !explored(game, ev.x, ev.y)) continue;
    const ex = ox + ev.x * cw + cw * 0.5;
    const ey = oy + ev.y * ch + ch * 0.5;
    ctx.fillStyle = "#c084fc";
    ctx.beginPath();
    ctx.moveTo(ex, ey - 2.6);
    ctx.lineTo(ex + 2.6, ey);
    ctx.lineTo(ex, ey + 2.6);
    ctx.lineTo(ex - 2.6, ey);
    ctx.closePath();
    ctx.fill();
  }
  for (const m of game.merchants ?? []) {
    if (!explored(game, m.x, m.y)) continue;
    ctx.fillStyle = "#fbbf24";
    ctx.fillRect(ox + m.x * cw - 1, oy + m.y * ch - 1, Math.max(3, cw + 1), Math.max(3, ch + 1));
  }
  if (game.lord?.alive && (inSight(game, game.lord.x, game.lord.y) || game.lord.stance !== "foe")) {
    ctx.fillStyle = "#e89844";
    ctx.fillRect(ox + game.lord.x * cw, oy + game.lord.y * ch, Math.max(3, cw + 0.5), Math.max(3, ch + 0.5));
  }
  for (const r of game.tradeRoutes ?? []) {
    const a = game.towns.find((t) => t.id === r.fromTownId);
    const b = game.towns.find((t) => t.id === r.toTownId);
    if (!a || !b) continue;
    ctx.strokeStyle = r.raidedDaysLeft > 0 ? "rgba(239,68,68,0.75)" : r.partnerSide === "coop" ? "rgba(56,189,248,0.75)" : "rgba(212,162,76,0.75)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(ox + a.x * cw, oy + a.y * ch);
    ctx.lineTo(ox + b.x * cw, oy + b.y * ch);
    ctx.stroke();
  }
    for (const town of game.towns) {
    ctx.fillStyle = town.owner === 0 ? "#e07068" : "#7eb0e0";
    ctx.fillRect(ox + town.x * cw, oy + town.y * ch, Math.max(3, cw + 1), Math.max(3, ch + 1));
  }
  ctx.strokeStyle = "rgba(243,230,196,0.85)";
  ctx.lineWidth = 1;
  ctx.strokeRect(
    ox + minX * cw,
    oy + minY * ch,
    Math.max(4, (maxX - minX + 1) * cw),
    Math.max(4, (maxY - minY + 1) * ch),
  );
  const h = game.players[game.turn].hero;
  ctx.fillStyle = "#f0ddb0";
  ctx.fillRect(ox + h.x * cw - 0.5, oy + h.y * ch - 0.5, Math.max(3, cw + 1), Math.max(3, ch + 1));
  ctx.fillStyle = "rgba(10, 7, 11, 0.92)";
  ctx.fillRect(ox + box / 2 - 8, oy - 12, 16, 12);
  ctx.strokeStyle = "rgba(212, 162, 76, 0.7)";
  ctx.strokeRect(ox + box / 2 - 8, oy - 12, 16, 12);
  ctx.fillStyle = "#e6bc68";
  ctx.font = "700 9px Source Sans 3, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("N", ox + box / 2, oy - 3);

  if (game.mode === "map") {
    const hero = game.players[game.turn].hero;
    ctx.fillStyle = "#f0ddb0";
    ctx.font = "600 13px Source Sans 3, sans-serif";
    ctx.textAlign = "left";
    ctx.fillText(`${hero.mp} Marsch`, 12, 22);
  }
}

export function stackLabel(unitId: keyof typeof UNITS, count: number) {
  return `${count} ${UNITS[unitId].name}`;
}
