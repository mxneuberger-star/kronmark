// Clean Static-Sprite Grounding & Contact Shadow Helper for Projekt Kronmark
// Strip-slicing / shear smear hacks have been REMOVED completely.
// Animated units & heroes now use src/game/spriteSheet.ts (real multi-frame CC0 spritesheets).

export type RigProfile = "biped" | "quadruped" | "winged" | "prop";
export type RigState = "idle" | "walk" | "gallop" | "melee" | "ranged" | "spell" | "hit" | "death";

export interface SpriteMetrics {
  footAnchorY: number;
  topAnchorY: number;
  leftAnchorX: number;
  rightAnchorX: number;
  bodyHeightFrac: number;
  footSpanFrac: number;
}

export interface ContactShadowOpts {
  alpha?: number;
}

export interface RigDrawParams {
  img: HTMLImageElement;
  x: number;
  y: number;
  drawH: number;
  flipX?: 1 | -1;
  profile?: RigProfile;
  state: RigState;
  timeSec: number;
  phase?: number;
  stridePhase?: number;
  actionProgress?: number;
  hitFlash?: boolean;
  reducedMotion?: boolean;
  drawShadow?: boolean;
  shadowAlpha?: number;
}

const DEFAULT_METRICS: SpriteMetrics = {
  footAnchorY: 0.94,
  topAnchorY: 0.08,
  leftAnchorX: 0.2,
  rightAnchorX: 0.8,
  bodyHeightFrac: 0.86,
  footSpanFrac: 0.42,
};

const metricsCache = new Map<string, SpriteMetrics>();
let scanCanvas: HTMLCanvasElement | null = null;
let scanCtx: CanvasRenderingContext2D | null = null;

export function getSpriteMetrics(img: HTMLImageElement): SpriteMetrics {
  const key = img.currentSrc || img.src;
  const cached = metricsCache.get(key);
  if (cached !== undefined) return cached;
  if (!img.complete || img.naturalWidth === 0 || img.naturalHeight === 0 || typeof document === "undefined") {
    return DEFAULT_METRICS;
  }
  try {
    if (!scanCanvas) {
      scanCanvas = document.createElement("canvas");
      scanCanvas.width = 64;
      scanCanvas.height = 64;
      scanCtx = scanCanvas.getContext("2d", { willReadFrequently: true });
    }
    if (!scanCtx) return DEFAULT_METRICS;
    const sw = 64;
    const sh = 64;
    scanCtx.clearRect(0, 0, sw, sh);
    scanCtx.drawImage(img, 0, 0, sw, sh);
    const data = scanCtx.getImageData(0, 0, sw, sh).data;

    let minY = sh;
    let maxY = 0;
    let minX = sw;
    let maxX = 0;
    for (let py = 0; py < sh; py++) {
      let rowOpaque = false;
      for (let px = 0; px < sw; px++) {
        if (data[(py * sw + px) * 4 + 3] > 18) {
          rowOpaque = true;
          if (px < minX) minX = px;
          if (px > maxX) maxX = px;
        }
      }
      if (rowOpaque) {
        if (py < minY) minY = py;
        if (py > maxY) maxY = py;
      }
    }
    if (maxY <= minY || maxX <= minX) {
      metricsCache.set(key, DEFAULT_METRICS);
      return DEFAULT_METRICS;
    }

    const footBandTop = Math.max(minY, Math.floor(maxY - (maxY - minY) * 0.14));
    let fMinX = sw;
    let fMaxX = 0;
    for (let py = footBandTop; py <= maxY; py++) {
      for (let px = 0; px < sw; px++) {
        if (data[(py * sw + px) * 4 + 3] > 24) {
          if (px < fMinX) fMinX = px;
          if (px > fMaxX) fMaxX = px;
        }
      }
    }

    const footAnchorY = Math.min(1, Math.max(0.6, (maxY + 1) / sh));
    const topAnchorY = Math.max(0, Math.min(footAnchorY - 0.15, minY / sh));
    const leftAnchorX = Math.max(0, minX / sw);
    const rightAnchorX = Math.min(1, (maxX + 1) / sw);
    const footSpanFrac =
      fMaxX > fMinX
        ? Math.max(0.18, Math.min(0.85, (fMaxX - fMinX + 1) / sw))
        : (rightAnchorX - leftAnchorX) * 0.65;

    const m: SpriteMetrics = {
      footAnchorY,
      topAnchorY,
      leftAnchorX,
      rightAnchorX,
      bodyHeightFrac: Math.max(0.2, footAnchorY - topAnchorY),
      footSpanFrac,
    };
    metricsCache.set(key, m);
    return m;
  } catch {
    metricsCache.set(key, DEFAULT_METRICS);
    return DEFAULT_METRICS;
  }
}

export function getSpriteFootAnchorY(img: HTMLImageElement): number {
  return getSpriteMetrics(img).footAnchorY;
}

export function drawContactShadow(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  drawW: number,
  drawH: number,
  metrics: SpriteMetrics,
  opts?: ContactShadowOpts
): void {
  const alpha = opts?.alpha ?? 1;
  const rx = Math.max(10, drawW * Math.max(0.24, metrics.footSpanFrac * 0.56));
  const ry = Math.max(3.5, drawH * 0.068);

  ctx.save();
  const penumbra = ctx.createRadialGradient(x, y, rx * 0.15, x, y, rx * 1.18);
  penumbra.addColorStop(0, `rgba(4, 3, 6, ${(0.44 * alpha).toFixed(3)})`);
  penumbra.addColorStop(0.62, `rgba(4, 3, 6, ${(0.20 * alpha).toFixed(3)})`);
  penumbra.addColorStop(1, "rgba(4, 3, 6, 0)");
  ctx.fillStyle = penumbra;
  ctx.beginPath();
  ctx.ellipse(x, y, rx * 1.18, ry * 1.25, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = `rgba(3, 2, 5, ${(0.54 * alpha).toFixed(3)})`;
  ctx.beginPath();
  ctx.ellipse(x, y, rx * 0.65, ry * 0.6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawRiggedSprite(ctx: CanvasRenderingContext2D, p: RigDrawParams): void {
  const { img, x, y, drawH } = p;
  if (!img.complete || img.naturalWidth === 0 || img.naturalHeight === 0) return;

  const metrics = getSpriteMetrics(img);
  const drawW = drawH * (img.naturalWidth / Math.max(1, img.naturalHeight));
  const flipX = p.flipX ?? 1;

  if (p.drawShadow !== false) {
    drawContactShadow(ctx, x, y, drawW, drawH, metrics, { alpha: p.shadowAlpha ?? 1 });
  }

  ctx.save();
  ctx.translate(x, y);
  if (flipX === -1) ctx.scale(-1, 1);
  ctx.drawImage(img, -drawW / 2, -drawH * metrics.footAnchorY, drawW, drawH);
  ctx.restore();
}

export function profileForUnit(unitId: string): RigProfile {
  if (unitId === "wolf" || unitId === "rider") return "quadruped";
  if (unitId === "wyrm") return "winged";
  return "biped";
}
