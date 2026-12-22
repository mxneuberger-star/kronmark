// Multi-Frame Animated Spritesheet Player for Projekt Kronmark
// Zero strip-slicing, zero shear/smear, zero floating feet, zero backward hit-tilt.
// Every sheet is a 5-row CC0 pixel-art spritesheet (idle, walk, attack, hit, death)
// natively facing RIGHT (+1), with precomputed exact footAnchorY and bodyHeightFrac.

export type AnimState = "idle" | "walk" | "attack" | "hit" | "death";

export interface SheetMeta {
  id: string;
  path: string;
  frameW: number;
  frameH: number;
  cols: number;
  rows: Record<AnimState, number>;
  footAnchorY: number;
  /** Exact per-frame bottom opaque pixel fraction (0..1) for 0px foot grounding on every frame */
  frameFootY?: Record<AnimState, number[]>;
  centerAnchorX: number;
  bodyHeightFrac: number;
  isFlying: boolean;
}

const ROW_INDEX: Record<AnimState, number> = {
  idle: 0,
  walk: 1,
  attack: 2,
  hit: 3,
  death: 4,
};

const STATE_FPS: Record<AnimState, number> = {
  idle: 8,
  walk: 13,
  attack: 12,
  hit: 10,
  death: 10,
};

export const SPRITE_SHEETS: Record<string, SheetMeta> = {
  "pike": {
    "id": "pike",
    "path": "game/sheets/pike.webp",
    "frameW": 100,
    "frameH": 59,
    "cols": 8,
    "rows": {
      "idle": 8,
      "walk": 8,
      "attack": 4,
      "hit": 4,
      "death": 6
    },
    "footAnchorY": 0.9661,
    "centerAnchorX": 0.43,
    "bodyHeightFrac": 0.6949,
    "frameFootY": {"idle":[0.9661,0.9661,0.9661,0.9661,0.9661,0.9661,0.9661,0.9661],"walk":[0.9661,0.8983,0.9322,0.9661,0.9661,0.8305,0.9322,0.9661],"attack":[0.9661,0.9661,0.9661,0.9661],"hit":[0.9661,0.9661,0.9661,0.9661],"death":[0.9661,0.9661,0.9661,0.9661,0.9661,0.9661]},
    "isFlying": false
  },
  "bow": {
    "id": "bow",
    "path": "game/sheets/bow.webp",
    "frameW": 70,
    "frameH": 49,
    "cols": 10,
    "rows": {
      "idle": 10,
      "walk": 8,
      "attack": 6,
      "hit": 3,
      "death": 10
    },
    "footAnchorY": 0.9592,
    "centerAnchorX": 0.2857,
    "bodyHeightFrac": 0.7347,
    "frameFootY": {"idle":[0.9592,0.9592,0.9592,0.9592,0.9592,0.9592,0.9592,0.9592,0.9592,0.9592],"walk":[0.9592,0.9388,0.9592,0.9592,0.9592,0.9184,0.9592,0.9592],"attack":[0.9592,0.9592,0.9592,0.9592,0.9592,0.9592],"hit":[0.9592,0.9592,0.9592],"death":[0.9592,0.9592,0.9592,0.9592,0.9592,0.9592,0.9592,0.9592,0.9592,0.9592]},
    "isFlying": false
  },
  "rider": {
    "id": "rider",
    "path": "game/sheets/rider.webp",
    "frameW": 99,
    "frameH": 75,
    "cols": 11,
    "rows": {
      "idle": 11,
      "walk": 8,
      "attack": 7,
      "hit": 4,
      "death": 11
    },
    "footAnchorY": 0.96,
    "centerAnchorX": 0.4091,
    "bodyHeightFrac": 0.68,
    "frameFootY": {"idle":[0.96,0.96,0.96,0.96,0.96,0.96,0.96,0.96,0.96,0.96,0.96],"walk":[0.96,0.9067,0.92,0.96,0.96,0.88,0.88,0.9733],"attack":[0.96,0.96,0.96,0.96,0.96,0.96,0.96],"hit":[0.96,0.96,0.96,0.96],"death":[0.96,0.96,0.96,0.96,0.96,0.96,0.96,0.96,0.96,0.96,0.96]},
    "isFlying": false
  },
  "wolf": {
    "id": "wolf",
    "path": "game/sheets/wolf.webp",
    "frameW": 52,
    "frameH": 45,
    "cols": 6,
    "rows": {
      "idle": 6,
      "walk": 5,
      "attack": 6,
      "hit": 3,
      "death": 4
    },
    "footAnchorY": 0.9111,
    "centerAnchorX": 0.5577,
    "bodyHeightFrac": 0.5333,
    "frameFootY": {"idle":[0.9111,0.9111,0.9111,0.9111,0.9111,0.9111],"walk":[0.9111,0.9111,0.9111,0.9111,0.9111],"attack":[0.9556,0.9556,0.9111,0.9111,0.9111,0.9556],"hit":[0.9556,0.9111,0.9111],"death":[0.9111,0.9111,0.9111,0.9111]},
    "isFlying": false
  },
  "bandit": {
    "id": "bandit",
    "path": "game/sheets/bandit.webp",
    "frameW": 91,
    "frameH": 69,
    "cols": 8,
    "rows": {
      "idle": 8,
      "walk": 8,
      "attack": 5,
      "hit": 3,
      "death": 8
    },
    "footAnchorY": 0.971,
    "centerAnchorX": 0.4396,
    "bodyHeightFrac": 0.6087,
    "frameFootY": {"idle":[0.971,0.971,0.971,0.971,0.971,0.971,0.971,0.971],"walk":[0.971,0.8841,0.971,0.971,0.971,0.8841,0.971,0.971],"attack":[0.971,0.971,0.971,0.971,0.971],"hit":[0.971,0.971,0.971],"death":[0.971,0.971,0.971,0.971,0.971,0.971,0.971,0.971]},
    "isFlying": false
  },
  "ogre": {
    "id": "ogre",
    "path": "game/sheets/ogre.webp",
    "frameW": 118,
    "frameH": 63,
    "cols": 10,
    "rows": {
      "idle": 10,
      "walk": 8,
      "attack": 7,
      "hit": 3,
      "death": 7
    },
    "footAnchorY": 0.942,
    "centerAnchorX": 0.532,
    "bodyHeightFrac": 0.7143,
    "frameFootY": {"idle":[0.942,0.942,0.942,0.942,0.942,0.942,0.942,0.942,0.942,0.942],"walk":[0.942,0.928,0.942,0.942,0.942,0.942,0.916,0.942],"attack":[0.942,0.942,0.942,0.942,0.942,0.942,0.942],"hit":[0.942,0.942,0.942],"death":[0.942,0.942,0.942,0.942,0.942,0.942,0.942]},
    "isFlying": false
  },
  "wyrm": {
    "id": "wyrm",
    "path": "game/sheets/wyrm.webp",
    "frameW": 60,
    "frameH": 45,
    "cols": 8,
    "rows": {
      "idle": 8,
      "walk": 8,
      "attack": 8,
      "hit": 4,
      "death": 4
    },
    "footAnchorY": 0.7778,
    "centerAnchorX": 0.4906,
    "bodyHeightFrac": 0.7333,
    "frameFootY": {"idle":[0.7556,0.7556,0.6889,0.7111,0.7111,0.7333,0.7556,0.7778],"walk":[0.7556,0.7556,0.6889,0.7111,0.7111,0.7333,0.7556,0.7778],"attack":[0.7556,0.7556,0.6667,0.6667,0.6444,0.6667,0.7333,0.7333],"hit":[0.7556,0.8,0.6667,0.6444],"death":[0.7556,0.9111,0.9556,0.9556]},
    "isFlying": true
  },
  "alchemist": {
    "id": "alchemist",
    "path": "game/sheets/alchemist.webp",
    "frameW": 166,
    "frameH": 145,
    "cols": 8,
    "rows": {
      "idle": 8,
      "walk": 8,
      "attack": 8,
      "hit": 3,
      "death": 7
    },
    "footAnchorY": 0.9862,
    "centerAnchorX": 0.3852,
    "bodyHeightFrac": 0.7172,
    "frameFootY": {"idle":[0.9862,0.9862,0.9862,0.9862,0.9862,0.9862,0.9862,0.9862],"walk":[0.9862,0.9862,0.9862,0.9862,0.9862,0.9862,0.9862,0.9655],"attack":[0.9862,0.9862,0.9862,0.9862,0.9862,0.9862,0.9862,0.9862],"hit":[0.9862,0.9862,0.9862],"death":[0.9862,0.9862,0.9862,0.9862,0.9862,0.9862,0.9862]},
    "isFlying": false
  },
  "automaton": {
    "id": "automaton",
    "path": "game/sheets/automaton.webp",
    "frameW": 90,
    "frameH": 65,
    "cols": 11,
    "rows": {
      "idle": 11,
      "walk": 8,
      "attack": 6,
      "hit": 4,
      "death": 9
    },
    "footAnchorY": 0.9692,
    "centerAnchorX": 0.4318,
    "bodyHeightFrac": 0.6,
    "frameFootY": {"idle":[0.9692,0.9692,0.9692,0.9692,0.9692,0.9692,0.9692,0.9692,0.9692,0.9692,0.9692],"walk":[0.9692,0.8462,0.9385,0.9692,0.9692,0.9077,0.9538,0.9692],"attack":[0.9692,0.9692,0.9692,0.9692,0.9692,0.9692],"hit":[0.9692,0.9692,0.9692,0.9692],"death":[0.9692,0.9692,0.9692,0.9692,0.9692,0.9692,0.9692,0.9692,0.9692]},
    "isFlying": false
  },
  "inquisitor": {
    "id": "inquisitor",
    "path": "game/sheets/inquisitor.webp",
    "frameW": 98,
    "frameH": 73,
    "cols": 8,
    "rows": {
      "idle": 8,
      "walk": 8,
      "attack": 8,
      "hit": 4,
      "death": 5
    },
    "footAnchorY": 0.9726,
    "centerAnchorX": 0.2876,
    "bodyHeightFrac": 0.7945,
    "frameFootY": {"idle":[0.9452,0.9589,0.9726,0.9726,0.9726,0.9589,0.9589,0.9589],"walk":[0.9589,0.9589,0.9589,0.9589,0.9589,0.9589,0.9589,0.9589],"attack":[0.9452,0.9589,0.9589,0.9589,0.9452,0.9589,0.9589,0.9589],"hit":[0.9452,0.9041,0.9041,0.9041],"death":[0.9041,0.9452,0.9589,0.9726,0.9726]},
    "isFlying": false
  },
  "hero-red": {
    "id": "hero-red",
    "path": "game/sheets/hero-red.webp",
    "frameW": 148,
    "frameH": 86,
    "cols": 11,
    "rows": {
      "idle": 6,
      "walk": 8,
      "attack": 6,
      "hit": 4,
      "death": 11
    },
    "footAnchorY": 0.9767,
    "centerAnchorX": 0.4426,
    "bodyHeightFrac": 0.9419,
    "frameFootY": {"idle":[0.9767,0.9767,0.9767,0.9767,0.9767,0.9767],"walk":[0.907,0.9419,0.9767,0.9767,0.907,0.9419,0.9767,0.9767],"attack":[0.9767,0.9767,0.9767,0.9767,0.9767,0.9767],"hit":[0.9767,0.9767,0.9767,0.9767],"death":[0.9767,0.9767,0.9767,0.9767,0.9767,0.9767,0.9767,0.9767,0.9767,0.9767,0.9767]},
    "isFlying": false
  },
  "hero-blue": {
    "id": "hero-blue",
    "path": "game/sheets/hero-blue.webp",
    "frameW": 114,
    "frameH": 72,
    "cols": 8,
    "rows": {
      "idle": 8,
      "walk": 8,
      "attack": 4,
      "hit": 4,
      "death": 6
    },
    "footAnchorY": 0.9722,
    "centerAnchorX": 0.3695,
    "bodyHeightFrac": 0.75,
    "frameFootY": {"idle":[0.9722,0.9722,0.9722,0.9722,0.9722,0.9722,0.9722,0.9722],"walk":[0.9722,0.9722,0.9722,0.8472,0.9722,0.9722,0.9722,0.8889],"attack":[0.9722,0.9722,0.9722,0.9722],"hit":[0.9722,0.9722,0.9722,0.9722],"death":[0.9722,0.9722,0.9722,0.9722,0.9722,0.9722]},
    "isFlying": false
  }
};

const sheetImgCache = new Map<string, HTMLImageElement>();
let flashCanvas: HTMLCanvasElement | null = null;
let flashCtx: CanvasRenderingContext2D | null = null;

function assetUrl(rel: string): string {
  const base = (import.meta.env?.BASE_URL ?? "/").replace(/\/+$/, "");
  return `${base}/${rel.replace(/^\/+/, "")}`;
}

export function hasAnimatedSheet(sheetId: string): boolean {
  return sheetId in SPRITE_SHEETS;
}

export function preloadSpriteSheet(sheetId: string): HTMLImageElement | null {
  const meta = SPRITE_SHEETS[sheetId];
  if (!meta) return null;
  const cached = sheetImgCache.get(sheetId);
  if (cached) return cached.complete && cached.naturalWidth > 0 ? cached : null;
  if (typeof Image === "undefined") return null;
  const img = new Image();
  img.src = assetUrl(meta.path);
  sheetImgCache.set(sheetId, img);
  return img.complete && img.naturalWidth > 0 ? img : null;
}

export function preloadAllSpriteSheets(): void {
  for (const id of Object.keys(SPRITE_SHEETS)) {
    preloadSpriteSheet(id);
  }
}

export interface SheetDrawParams {
  sheetId: string;
  x: number;
  y: number;
  /** Desired rendered height of the character's visible body in pixels (normalized across all sheets). */
  targetBodyH: number;
  /** 1 = facing right (native), -1 = facing left */
  flipX?: 1 | -1;
  state: AnimState;
  timeSec: number;
  phase?: number;
  /** 0..1 progress for one-shot states (attack, hit, death) */
  actionProgress?: number;
  hitFlash?: boolean;
  reducedMotion?: boolean;
  drawShadow?: boolean;
  shadowAlpha?: number;
}

export function drawAnimatedSheet(ctx: CanvasRenderingContext2D, p: SheetDrawParams): boolean {
  const meta = SPRITE_SHEETS[p.sheetId];
  if (!meta) return false;
  const img = preloadSpriteSheet(p.sheetId);
  if (!img || !img.complete || img.naturalWidth === 0) return false;

  const state = p.state;
  const rowIdx = ROW_INDEX[state];
  const frameCount = Math.max(1, meta.rows[state] ?? 1);

  let frameIdx = 0;
  if (p.reducedMotion && state === "idle") {
    frameIdx = 0;
  } else if (state === "attack" || state === "hit" || state === "death") {
    const u = Math.max(0, Math.min(0.9999, p.actionProgress ?? 0));
    frameIdx = Math.min(frameCount - 1, Math.floor(u * frameCount));
  } else {
    const fps = STATE_FPS[state];
    const t = Math.max(0, p.timeSec + (p.phase ?? 0));
    frameIdx = Math.floor(t * fps) % frameCount;
  }

  // Scale consistently by visible body height so every unit matches battlefield proportions
  const bodyPx = Math.max(10, meta.frameH * meta.bodyHeightFrac);
  const scale = p.targetBodyH / bodyPx;
  const drawW = meta.frameW * scale;
  const drawH = meta.frameH * scale;
  const flipX = p.flipX ?? 1;

  // Flying units hover cleanly above their shadow; ground units stay 0.0px locked to y!
  const hoverLift = meta.isFlying
    ? p.targetBodyH * 0.24 + (p.reducedMotion ? 0 : Math.sin(p.timeSec * 4.5 + (p.phase ?? 0)) * 3.5)
    : 0;

  // Multi-layer AO contact shadow directly beneath the boots/paws on ground plane y
  if (p.drawShadow !== false) {
    const deathFade = state === "death" ? Math.max(0.18, 1 - (p.actionProgress ?? 0) * 0.72) : 1;
    const flyScale = meta.isFlying ? 0.72 : 1.0;
    const alpha = (p.shadowAlpha ?? 1) * deathFade * (meta.isFlying ? 0.65 : 1);
    const rx = Math.max(12, p.targetBodyH * 0.36 * flyScale);
    const ry = Math.max(4, p.targetBodyH * 0.095 * flyScale);

    ctx.save();
    const penumbra = ctx.createRadialGradient(p.x, p.y, rx * 0.15, p.x, p.y, rx * 1.15);
    penumbra.addColorStop(0, `rgba(4, 3, 6, ${(0.46 * alpha).toFixed(3)})`);
    penumbra.addColorStop(0.6, `rgba(4, 3, 6, ${(0.22 * alpha).toFixed(3)})`);
    penumbra.addColorStop(1, "rgba(4, 3, 6, 0)");
    ctx.fillStyle = penumbra;
    ctx.beginPath();
    ctx.ellipse(p.x, p.y, rx * 1.15, ry * 1.25, 0, 0, Math.PI * 2);
    ctx.fill();

    // Tight dark contact core directly under boots/paws (eliminates any floating look)
    ctx.fillStyle = `rgba(3, 2, 5, ${(0.56 * alpha).toFixed(3)})`;
    ctx.beginPath();
    ctx.ellipse(p.x, p.y, rx * 0.68, ry * 0.62, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  const sx = frameIdx * meta.frameW;
  const sy = rowIdx * meta.frameH;
  const destX = -meta.centerAnchorX * drawW;
  const footFrac = meta.isFlying
    ? meta.footAnchorY
    : (meta.frameFootY?.[state]?.[frameIdx] ?? meta.footAnchorY);
  const destY = -footFrac * drawH;

  ctx.save();
  ctx.imageSmoothingEnabled = false;
  if (state === "death") {
    const u = Math.max(0, Math.min(1, p.actionProgress ?? 0));
    if (u > 0.85 && ctx.globalAlpha >= 0.99) {
      ctx.globalAlpha = Math.max(0, 1 - (u - 0.85) / 0.15);
    }
  }
  ctx.translate(Math.round(p.x), Math.round(p.y - hoverLift));
  if (flipX === -1) ctx.scale(-1, 1);

  ctx.drawImage(img, sx, sy, meta.frameW, meta.frameH, destX, destY, drawW, drawH);

  // Crisp brief white impact flash using exact frame alpha mask (zero rotation/smear!)
  if (p.hitFlash && typeof document !== "undefined") {
    try {
      if (!flashCanvas) {
        flashCanvas = document.createElement("canvas");
        flashCtx = flashCanvas.getContext("2d");
      }
      if (flashCanvas && flashCtx) {
        if (flashCanvas.width !== meta.frameW || flashCanvas.height !== meta.frameH) {
          flashCanvas.width = meta.frameW;
          flashCanvas.height = meta.frameH;
        }
        flashCtx.globalCompositeOperation = "source-over";
        flashCtx.clearRect(0, 0, meta.frameW, meta.frameH);
        flashCtx.drawImage(img, sx, sy, meta.frameW, meta.frameH, 0, 0, meta.frameW, meta.frameH);
        flashCtx.globalCompositeOperation = "source-in";
        flashCtx.fillStyle = "rgba(255, 255, 255, 0.78)";
        flashCtx.fillRect(0, 0, meta.frameW, meta.frameH);
        ctx.drawImage(flashCanvas, 0, 0, meta.frameW, meta.frameH, destX, destY, drawW, drawH);
      }
    } catch {
      // ignore if canvas tainted
    }
  }

  ctx.restore();
  return true;
}

if (typeof window !== "undefined") {
  preloadAllSpriteSheets();
}
