import { getShowGrid, type GfxQuality } from "./draw";
import { drawRiggedSprite, getSpriteMetrics } from "./spriteRig";
import { drawAnimatedSheet, preloadAllSpriteSheets, preloadSpriteSheet, type AnimState } from "./spriteSheet";
import type { Combat, Terrain } from "./engine";
import { hexAt, hexCenterU, hexCorners, hexStep } from "./hex";
import { CAMERA_SPEC, clampView, followView, frameView, toScene, toView, type Point, type View } from "./arenaCamera";
import { drawHills, HEX_EDGE, HILL_STEP } from "./arenaTerrain";
import { COMBAT_GRID_COLS as ARENA_COLS, COMBAT_GRID_ROWS as ARENA_ROWS } from "./content";

/** Breite in Feldern: Jede zweite Reihe steht ein halbes Feld weiter rechts. */
const ARENA_SPAN = ARENA_COLS + 0.5;

export type CombatCameraPreset = "side" | "rear" | "reset";

export interface UnitScreenPos {
  key: string;
  x: number;
  y: number;
  visible: boolean;
}

export interface CombatUnitSync {
  key: string;
  unitId: string;
  side: 0 | 1;
  col: number;
  row: number;
  alive: boolean;
}

export interface CombatPropSync {
  id: string;
  kind: string;
  col: number;
  row: number;
  intact: boolean;
}

export interface CombatActionTrigger {
  /** Laufende Nummer der Aktion; wird mit onImpact zurueckgemeldet, sobald der Schlag sitzt. */
  seq?: number;
  actorKey: string;
  targetKey: string | null;
  kind: "melee" | "ranged" | "ability" | "spell" | "wait" | "prop";
  ranged?: boolean;
  actorUnitId?: string;
  spellId?: string;
  dmg?: number;
  backDmg?: number;
  killed?: number;
  crit?: boolean;
  isCritOrKill?: boolean;
  killedAll?: boolean;
  comboId?: string;
  synergyIds?: string[];
  propKind?: string;
}

export interface CombatArena25DOptions {
  canvas: HTMLCanvasElement;
  host: HTMLElement;
  terrain: Terrain;
  isSiege: boolean;
  hasEnemyHero?: boolean;
  quality: GfxQuality;
  reducedMotion?: boolean;
  onCameraPresetChange?: (preset: CombatCameraPreset) => void;
  onFrameProject?: (positions: UnitScreenPos[]) => void;
  /** Genau einmal je Aktion, im Augenblick des Einschlags. */
  onImpact?: (seq: number) => void;
}

const ASSET_BASE = (((import.meta as { env?: { BASE_URL?: string } }).env?.BASE_URL) ?? "/").replace(/\/?$/, "/");

function assetUrl(rel: string): string {
  if (/^(https?:|data:|blob:)/.test(rel) || (ASSET_BASE !== "/" && rel.startsWith(ASSET_BASE))) return rel;
  return ASSET_BASE + rel.replace(/^\/+/, "");
}

const imgCache = new Map<string, { img: HTMLImageElement; ok: boolean }>();

function loadImg(rel: string): HTMLImageElement | null {
  if (typeof Image === "undefined") return null;
  const url = assetUrl(rel);
  let rec = imgCache.get(url);
  if (!rec) {
    const img = new Image();
    rec = { img, ok: false };
    img.onload = () => {
      rec!.ok = true;
    };
    img.src = url;
    imgCache.set(url, rec);
  }
  return rec.ok ? rec.img : null;
}

// GB-83 A3: Kampf zeigt die gemalten Einheitenbilder (public/game/<id>.png, 256x256) statt der kleinen Pixelsheet-Frames.
// native: Blickrichtung des gemalten Bildes (+1 rechts, -1 links). Bewegung ueber Rig: Atmen, Wippen, Neigen, Ausholen.
export const PAINTED_COMBAT_SPRITES: Record<string, { src: string; native: 1 | -1 }> = {
  pike: { src: "game/pike.png", native: 1 },
  bow: { src: "game/bow.png", native: 1 },
  rider: { src: "game/rider.png", native: 1 },
  wolf: { src: "game/wolf.png", native: 1 },
  bandit: { src: "game/bandit.png", native: -1 },
  ogre: { src: "game/ogre.png", native: -1 },
  wyrm: { src: "game/wyrm.png", native: -1 },
  alchemist: { src: "game/alchemist.png", native: -1 },
  automaton: { src: "game/automaton.png", native: -1 },
  inquisitor: { src: "game/inquisitor.png", native: 1 },
  "hero-red": { src: "game/hero-red.png", native: -1 },
  "hero-blue": { src: "game/hero-blue.png", native: -1 },
};

export interface PaintedDrawParams {
  sheetId: string;
  x: number;
  y: number;
  targetBodyH: number;
  flipX?: 1 | -1;
  state: AnimState;
  timeSec: number;
  phase?: number;
  actionProgress?: number;
  hitFlash?: boolean;
  reducedMotion?: boolean;
}

/** Zeichnet das gemalte Einheitenbild. false, wenn kein gemaltes Bild existiert oder noch nicht geladen ist. */
export function drawPaintedCombatUnit(ctx: CanvasRenderingContext2D, p: PaintedDrawParams): boolean {
  const def = PAINTED_COMBAT_SPRITES[p.sheetId];
  if (!def) return false;
  const img = loadImg(def.src);
  if (!img || !img.complete || img.naturalWidth === 0) return false;
  const metrics = getSpriteMetrics(img);
  const bodyFrac = Math.max(0.5, metrics.footAnchorY - metrics.topAnchorY);
  const drawH = p.targetBodyH / bodyFrac;
  const drawW = drawH * (img.naturalWidth / Math.max(1, img.naturalHeight));
  const facing = p.flipX ?? 1;
  const dir = (facing * def.native) as 1 | -1;
  const t = p.timeSec + (p.phase ?? 0);
  const rm = Boolean(p.reducedMotion);
  let bob = 0;
  let lean = 0;
  let sx = 1;
  let sy = 1;
  let alpha = 1;
  if (p.state === "idle") {
    if (!rm) {
      sy = 1 + 0.02 * Math.sin(t * 2.6);
    }
  } else if (p.state === "walk") {
    if (!rm) {
      bob = -Math.abs(Math.sin(t * 10)) * 5;
      lean = facing * 0.05 * (Math.sin(t * 10) >= 0 ? 1 : -1);
    }
  } else if (p.state === "attack") {
    const u = Math.max(0, Math.min(1, p.actionProgress ?? 0));
    // Ausholen (zuruecklehnen) bis 0.4, dann Ausfall nach vorn.
    // GB-83 A4: Ausholen lehnt ca. -0.10 rad zurueck, Ausfall neigt nach vorn.
    lean = u < 0.4 ? -facing * 0.10 * (u / 0.4) : facing * 0.12 * Math.sin(((u - 0.4) / 0.6) * Math.PI);
  } else if (p.state === "hit") {
    const u = Math.max(0, Math.min(1, p.actionProgress ?? 0));
    lean = -facing * 0.12 * (1 - u);
  } else if (p.state === "death") {
    const u = Math.max(0, Math.min(1, p.actionProgress ?? 0));
    lean = -facing * 1.35 * Math.min(1, u / 0.7);
    alpha = u < 0.8 ? 1 : Math.max(0, 1 - (u - 0.8) / 0.2);
  }
  // Kontaktschatten am Boden
  ctx.save();
  ctx.fillStyle = `rgba(4, 3, 6, ${(0.42 * alpha).toFixed(3)})`;
  ctx.beginPath();
  ctx.ellipse(p.x, p.y, Math.max(12, p.targetBodyH * 0.36), Math.max(4, p.targetBodyH * 0.09), 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.translate(p.x, p.y + bob);
  if (lean !== 0) ctx.rotate(lean);
  if (dir === -1) ctx.scale(-1, 1);
  ctx.scale(sx, sy);
  ctx.drawImage(img, -drawW / 2, -drawH * metrics.footAnchorY, drawW, drawH);
  if (p.hitFlash) {
    ctx.globalCompositeOperation = "source-atop";
  }
  ctx.restore();
  if (p.hitFlash) {
    ctx.save();
    ctx.globalAlpha = 0.45 * alpha;
    ctx.globalCompositeOperation = "lighter";
    ctx.translate(p.x, p.y + bob);
    if (lean !== 0) ctx.rotate(lean);
    if (dir === -1) ctx.scale(-1, 1);
    ctx.drawImage(img, -drawW / 2, -drawH * metrics.footAnchorY, drawW, drawH);
    ctx.restore();
  }
  return true;
}

function drawCombatUnitSprite(ctx: CanvasRenderingContext2D, p: PaintedDrawParams): void {
  if (drawPaintedCombatUnit(ctx, p)) return;
  drawAnimatedSheet(ctx, p);
}

/** Alles, was auf dem Feld steht, samt Festungsmauer: Sie sperrt ihre Spalte und muss deshalb zu sehen sein. */
export function arenaProps(combat: Pick<Combat, "props" | "siegeState">): CombatPropSync[] {
  const out: CombatPropSync[] = (combat.props ?? []).map((p, idx) => ({
    id: p.id,
    kind: p.kind,
    col: p.x ?? (p.side === 0 ? 3 : 5),
    row: p.y ?? ((idx * 2 + 1) % 5),
    intact: p.intact,
  }));
  const siege = combat.siegeState;
  if (siege?.isSiege) for (let row = 0; row < ARENA_ROWS; row++) {
    if (row !== siege.gateRow) out.push({ id: `siege-wall-${row}`, kind: "siege_wall", col: siege.wallCol, row, intact: true });
  }
  return out;
}

function propSpriteRel(kind: string): string | null {
  if (kind === "oil_barrel") return "game/props/oil_barrel.webp";
  if (kind === "crumbling_pillar" || kind === "pillar") return "game/props/pillar.webp";
  if (kind === "water_cask" || kind === "water_barrel") return "game/props/water_cask.webp";
  if (kind === "siege_wall" || kind === "cover_barricade" || kind === "barricade") return "game/props/cover_barricade.webp";
  if (kind === "rune_pylon") return "game/props/rune_pylon.webp";
  return "game/props/pillar.webp";
}

function backdropForTerrain(terrain: Terrain, isSiege: boolean): string {
  if (isSiege) return "game/arena-ruins.webp";
  switch (terrain) {
    case "forest":
      return "game/arena-forest.webp";
    case "mountain":
      return "game/arena-mountain.webp";
    case "sand":
      return "game/arena-sand.webp";
    case "road":
    case "water":
      return "game/arena-ruins.webp";
    default:
      return "game/arena-grass.webp";
  }
}

/** GB-83 A5: DOM-Ereignis, wenn die Kampfarena alle Animationen (inkl. Gegenangriff) beendet hat. */
export const COMBAT_ANIM_SETTLED_EVENT = "kronmark-combat-anim-settled";

/** GB-83 A4: visueller Rueckstoss des getroffenen Haufens in px. */
export const COMBAT_KNOCKBACK_PX = 9;

const UNIT_SCALE: Record<string, number> = {
  wyrm: 1.32,
  ogre: 1.18,
  automaton: 1.16,
  rider: 1.16,
  inquisitor: 1.06,
  pike: 1.02,
  bow: 1.0,
  alchemist: 1.02,
  bandit: 1.0,
  wolf: 0.94,
};

type ProjKind = "arrow" | "fireball" | "lightning" | "psionic";

interface ActiveProjectile {
  kind: ProjKind;
  sx: number;
  sy: number;
  tx: number;
  ty: number;
  t: number;
  dur: number;
}

interface ImpactBurst {
  kind: ProjKind | "melee" | "synergy" | "morale";
  x: number;
  y: number;
  dir: 1 | -1;
  t: number;
  dur: number;
  color?: string;
}

interface GoreFx { x: number; y: number; gy: number; dir: 1 | -1; power: number; t: number; seed: number }
interface GoreDecal { x: number; y: number; rx: number; ry: number; scorch: boolean }

interface DustPuff {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  t: number;
  dur: number;
}

interface FloatingText {
  text: string;
  color: string;
  x: number;
  y: number;
  t: number;
  dur: number;
  big: boolean;
}

interface MoveAnim {
  fromCol: number;
  fromRow: number;
  toCol: number;
  toRow: number;
  t: number;
  dur: number;
  lastStepIdx: number;
}

interface AttackAnim {
  kind: "melee" | "ranged";
  dx: number;
  dy: number;
  t: number;
  dur: number;
  chargeDur?: number;
  strikeDur?: number;
  returnDur?: number;
  chargeFacing?: 1 | -1;
  lastStepIdx?: number;
  delay?: number;
}

interface UnitAnim {
  move: MoveAnim | null;
  attack: AttackAnim | null;
  hitT: number;
  hitDur: number;
  hitDelay: number;
  recoilDir: 1 | -1;
}

interface DyingUnit {
  key: string;
  unitId: string;
  side: 0 | 1;
  col: number;
  row: number;
  t: number;
  dur: number;
}

export class CombatArena25D {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private terrain: Terrain;
  private isSiege: boolean;
  private hasEnemyHero: boolean;
  private quality: GfxQuality;
  private reducedMotion: boolean;
  private onFrameProject?: (positions: UnitScreenPos[]) => void;
  private onImpact?: (seq: number) => void;
  private impact: { seq: number; left: number; shakeT: number; shakeAmp: number } | null = null;

  private width = 1280;
  private height = 720;
  private rafId = 0;
  private lastAt = performance.now();
  private fps = 60;
  private frames = 0;
  private fpsAt = performance.now();

  private units: CombatUnitSync[] = [];
  private prevUnits = new Map<string, CombatUnitSync>();
  private activeKey: string | null = null;
  private props: CombatPropSync[] = [];
  private reachable: ReadonlyMap<string, number> = new Map();
  private hoverCell: { x: number; y: number; mode: "move" | "attack" | "spell" } | null = null;

  private unitAnims = new Map<string, UnitAnim>();
  private dyingUnits: DyingUnit[] = [];
  private dustPuffs: DustPuff[] = [];
  private heroCastT = 0;
  private enemyHeroCastT = 0;
  private shakeT = 0;
  private shakeAmp = 0;
  private hitstopDelay = 0;
  private hitstopT = 0;
  private presentationWasBusy = false;
  private hitstopPending = 0;
  private projectiles: ActiveProjectile[] = [];
  private bursts: ImpactBurst[] = [];
  private goreFx: GoreFx[] = [];
  private goreDecals: GoreDecal[] = [];
  private floaters: FloatingText[] = [];

  public isDragging = false;

  private heights: readonly number[] = [];
  private ground: { key: string; canvas: HTMLCanvasElement } | null = null;
  private cam: View = { x: 0, y: 0, z: 0 };
  /** Selbst verschoben: gilt, bis der nächste Trupp am Zug ist. */
  private camHeld: Point | null = null;
  private camZoom: number = CAMERA_SPEC.zoom;
  private overview = false;
  private lowInset = 0;
  private dragged = false;
  /** Schütze und Ziel bleiben im Bild, bis die Aktion vorbei ist. */
  private camAction: Point[] | null = null;
  private camCell: { x: number; y: number } | null = null;
  private edgeMarks: Array<Point & { col: number; row: number }> = [];

  constructor(opts: CombatArena25DOptions) {
    this.canvas = opts.canvas;
    const ctx = opts.canvas.getContext("2d", { alpha: false });
    if (!ctx) throw new Error("2D context unavailable");
    this.ctx = ctx;
    this.terrain = opts.terrain;
    this.isSiege = opts.isSiege;
    this.hasEnemyHero = Boolean(opts.hasEnemyHero || opts.isSiege);
    this.quality = opts.quality;
    this.reducedMotion = Boolean(opts.reducedMotion);
    this.onFrameProject = opts.onFrameProject;
    this.onImpact = opts.onImpact;

    loadImg(backdropForTerrain(this.terrain, this.isSiege));
    preloadAllSpriteSheets();
    for (const d of Object.values(PAINTED_COMBAT_SPRITES)) loadImg(d.src);
    loadImg("game/hero-red.png");
    if (this.hasEnemyHero) loadImg("game/hero-blue.png");

    this.loop(performance.now());
  }

  /** true, wenn die letzte Bewegung die Kamera verschoben hat: Dann war es kein Klick. */
  public consumeDragged(): boolean {
    const was = this.dragged;
    this.dragged = false;
    return was;
  }

  /** "reset" kehrt zum Trupp am Zug zurück. */
  public setCameraPreset(_preset: CombatCameraPreset): void {
    this.overview = false;
    this.camHeld = this.camCell = null;
    this.camZoom = CAMERA_SPEC.zoom;
  }

  public panBy(dx: number, dy: number): void {
    this.dragged = true;
    if (this.cam.z <= 1) return;
    this.overview = false;
    const v = clampView({ x: this.cam.x - dx / this.cam.z, y: this.cam.y - dy / this.cam.z, z: this.cam.z }, this.width, this.height, this.lowInset);
    this.camHeld = { x: v.x, y: v.y };
    this.cam = v;
  }

  /** Zoomt um den Punkt (mx, my) des Bildes, ohne Angabe um die Mitte. */
  public zoomBy(ratio: number, mx = this.width / 2, my = this.height / 2): void {
    const W = this.width, H = this.height, at = toScene(this.cam, W, H, { x: mx, y: my });
    const z = Math.max(1, Math.min(CAMERA_SPEC.maxZoom, this.cam.z * ratio));
    this.overview = false;
    this.camZoom = z;
    this.cam = clampView({ x: at.x - (mx - W / 2) / z, y: at.y - (my - H / 2) / z, z }, W, H, this.lowInset);
    this.camHeld = { x: this.cam.x, y: this.cam.y };
  }

  /** So viele Punkte verdeckt eine Leiste am unteren Bildrand: Trupp und Ziel bleiben darüber. */
  public setBottomInset(px: number): void {
    this.lowInset = Math.max(0, px);
  }

  public setOverview(on: boolean): void {
    this.overview = on;
    this.camHeld = null;
  }

  /** Am Handy: Das angetippte Feld kommt mit ins Bild. null gibt die Kamera wieder frei. */
  public focusCell(cell: { x: number; y: number } | null): void {
    this.camCell = cell;
    if (cell) this.camHeld = null;
  }

  public getCameraState() {
    return { preset: "side" as const, mode: "2.5d-homm", overview: this.overview, held: Boolean(this.camHeld), ...this.cam };
  }

  private cameraGoal(): View {
    const W = this.width, H = this.height;
    if (this.overview) return { x: W / 2, y: H / 2, z: 1 };
    if (this.camHeld) return clampView({ ...this.camHeld, z: this.camZoom }, W, H, this.lowInset);
    if (this.camAction) return frameView(this.camAction, W, H, this.camZoom, this.lowInset);
    const active = this.units.find((u) => u.key === this.activeKey && u.alive);
    if (!active) return this.cam.z ? this.cam : { x: W / 2, y: H / 2, z: 1 };
    const move = this.unitAnims.get(active.key)?.move;
    const from = move ? this.cellCenter(move.toCol, move.toRow) : this.cellCenter(active.col, active.row);
    if (this.camCell) return frameView([from, this.cellCenter(this.camCell.x, this.camCell.y)], W, H, this.camZoom, this.lowInset);
    return followView(from, this.units.filter((u) => u.alive && u.side !== active.side).map((u) => this.cellCenter(u.col, u.row)), W, H, this.camZoom, this.lowInset);
  }

  private updateCamera(dt: number): void {
    const goal = this.cameraGoal();
    const k = this.reducedMotion || !this.cam.z ? 1 : 1 - Math.exp(-dt * CAMERA_SPEC.follow);
    this.cam = { x: this.cam.x + (goal.x - this.cam.x) * k, y: this.cam.y + (goal.y - this.cam.y) * k, z: this.cam.z + (goal.z - this.cam.z) * k };
  }

  /** Höhe je Feld, zeilenweise. Fehlt sie, ist das Feld eben. */
  public syncHeights(heights: readonly number[]): void {
    this.heights = heights;
  }

  private heightAt(col: number, row: number): number {
    return col < 0 || row < 0 || col >= ARENA_COLS || row >= ARENA_ROWS ? 0 : this.heights?.[row * ARENA_COLS + col] ?? 0;
  }

  public getStats() {
    return { mode: "2.5d-homm", fps: this.fps, drawCalls: 1, quality: this.quality, units: this.units.length };
  }

  public resize(w: number, h: number): void {
    this.width = Math.max(320, w);
    this.height = Math.max(200, h);
    const maxDpr = this.quality === "perf" ? 1 : this.quality === "high" ? 1.25 : 1.5;
    const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
    const cw = Math.max(1, Math.round(this.width * dpr));
    const ch = Math.max(1, Math.round(this.height * dpr));
    const resized = this.canvas.width !== cw || this.canvas.height !== ch;
    if (resized) {
      this.canvas.width = cw;
      this.canvas.height = ch;
    }
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.cam = { x: 0, y: 0, z: 0 };
    this.camHeld = null;
    this.updateCamera(1);
    if (resized) {
      // Paint immediately so canvas backing-store reset never flashes a black frame
      this.render(performance.now());
    }
  }

  private ensureAnim(key: string): UnitAnim {
    let a = this.unitAnims.get(key);
    if (!a) {
      a = { move: null, attack: null, hitT: 0, hitDur: 0.38, hitDelay: 0, recoilDir: 1 };
      this.unitAnims.set(key, a);
    }
    return a;
  }

  public syncUnits(units: CombatUnitSync[], activeKey: string | null): void {
    const hadPrev = this.prevUnits.size > 0;
    for (const u of units) {
      loadImg(`game/${u.unitId}.webp`);
      if (!hadPrev) continue;
      const prev = this.prevUnits.get(u.key);
      if (!prev) continue;

      if (!u.alive) {
        this.unitAnims.delete(u.key);
      }
      if (prev.alive && !u.alive && !this.reducedMotion) {
        // Queue grounded multi-frame death collapse synced to impactDelay (zero white puff/dust hiding the body)
        this.dyingUnits.push({
          key: prev.key,
          unitId: prev.unitId,
          side: prev.side,
          col: prev.col,
          row: prev.row,
          t: -0.22,
          dur: 1.15,
        });
      } else if (prev.alive && u.alive && (prev.col !== u.col || prev.row !== u.row)) {
        // Start smooth grounded walk interpolation from current visual position
        const anim = this.ensureAnim(u.key);
        let startCol = prev.col;
        let startRow = prev.row;
        if (anim.move) {
          const mu = Math.min(1, anim.move.t / Math.max(0.01, anim.move.dur));
          startCol = anim.move.fromCol + (anim.move.toCol - anim.move.fromCol) * mu;
          startRow = anim.move.fromRow + (anim.move.toRow - anim.move.fromRow) * mu;
        }
        const dist = Math.hypot(u.col - startCol, u.row - startRow);
        const dur = this.reducedMotion ? 0.14 : Math.max(0.55, Math.min(1.0, 0.36 + dist * 0.16));
        anim.move = {
          fromCol: startCol,
          fromRow: startRow,
          toCol: u.col,
          toRow: u.row,
          t: 0,
          dur,
          lastStepIdx: -1,
        };
      }
    }

    this.prevUnits.clear();
    for (const u of units) {
      this.prevUnits.set(u.key, { ...u });
    }
    this.units = units;
    if (this.activeKey !== activeKey) this.camHeld = this.camCell = null;
    this.activeKey = activeKey;
  }

  public syncProps(props: CombatPropSync[]): void {
    this.props = props;
    for (const p of props) {
      const rel = propSpriteRel(p.kind);
      if (rel) loadImg(rel);
    }
  }

  public setReachableCells(cells: ReadonlyMap<string, number>): void {
    this.reachable = cells;
  }

  public setHoverCell(col: number | null, row: number | null, mode: "move" | "attack" | "spell" = "move"): void {
    if (col === null || row === null) {
      this.hoverCell = null;
    } else {
      this.hoverCell = { x: col, y: row, mode };
    }
  }

  private gridParams() {
    const W = this.width;
    const H = this.height;
    const yTop = H * 0.4;
    const yBot = H * 0.93;
    const wTop = W * 0.7;
    const wBot = W * 0.9;
    const cx = W * 0.5;
    return { W, H, yTop, yBot, wTop, wBot, cx };
  }

  private gridToScreen(colF: number, rowF: number): { x: number; y: number; scale: number } {
    const { yTop, yBot, wTop, wBot, cx } = this.gridParams();
    const v = rowF / ARENA_ROWS;
    const vp = v < 0 ? v : Math.pow(Math.min(1.15, v), 1.08); // Hexspitzen ragen über den oberen Rand
    const y = yTop + (yBot - yTop) * vp;
    const rowW = wTop + (wBot - wTop) * vp;
    const u = colF / ARENA_SPAN - 0.5;
    const x = cx + u * rowW;
    const scale = 0.82 + 0.30 * Math.max(0, Math.min(1, vp));
    return { x, y, scale };
  }

  /** Standpunkt auf dem Feld samt Anhöhe. Zwischen zwei Feldern steigt der Boden gleichmäßig an. */
  private cellCenter(col: number, row: number) {
    const u = hexCenterU(col, row), p = this.gridToScreen(u, row + 0.55);
    let sum = 0, weight = 0;
    for (let y = Math.floor(row); y <= Math.ceil(row); y++) for (let x = Math.floor(col) - 1; x <= Math.ceil(col) + 1; x++) {
      const w = Math.max(0, 1 - Math.hypot(hexCenterU(x, y) - u, (y - row) * 0.866)) ** 2;
      sum += this.heightAt(x, y) * w;
      weight += w;
    }
    if (weight > 0) p.y -= (sum / weight) * this.height * HILL_STEP * p.scale;
    return p;
  }

  private spawnDust(x: number, y: number, count = 2): void {
    if (this.reducedMotion || this.quality === "perf") return;
    for (let i = 0; i < count; i++) {
      const ang = (Math.random() - 0.5) * Math.PI;
      this.dustPuffs.push({
        x: x + (Math.random() - 0.5) * 14,
        y: y + (Math.random() - 0.5) * 4,
        vx: Math.sin(ang) * (12 + Math.random() * 14),
        vy: -(4 + Math.random() * 8),
        r: 4 + Math.random() * 4,
        t: 0,
        dur: 0.34 + Math.random() * 0.14,
      });
    }
  }

  public pickCell(clientX: number, clientY: number, rect: DOMRect): { x: number; y: number } | null {
    const at = { x: clientX - rect.left, y: clientY - rect.top };
    for (const m of this.edgeMarks ?? []) if (Math.hypot(m.x - at.x, m.y - at.y) <= 24) return { x: m.col, y: m.row };
    const { x: sx, y: sy } = this.cam?.z ? toScene(this.cam, this.width, this.height, at) : at;

    const sorted = [...this.units].filter((u) => u.alive).sort((a, b) => b.row - a.row);
    for (const u of sorted) {
      const c = this.cellCenter(u.col, u.row);
      const baseH = this.height * 0.187 * c.scale * (UNIT_SCALE[u.unitId] ?? 1);
      const halfW = baseH * 0.34;
      if (sx >= c.x - halfW && sx <= c.x + halfW && sy >= c.y - baseH * 0.92 && sy <= c.y + 9) {
        return { x: u.col, y: u.row };
      }
    }

    // Anhöhen verdecken, was dahinter liegt: erst die höchste Stufe, zuletzt der ebene Boden samt Hang.
    for (const level of [2, 1]) {
      let y = sy;
      for (let i = 0; i < 4; i++) y = sy + level * this.height * HILL_STEP * this.rowOf(y).scale;
      const cell = this.cellAt(sx, y);
      if (cell && this.heightAt(cell.x, cell.y) === level) return cell;
    }
    return this.cellAt(sx, sy);
  }

  private rowOf(y: number): { vp: number; scale: number } {
    const { yTop, yBot } = this.gridParams();
    const vp = (y - yTop) / Math.max(1, yBot - yTop);
    return { vp, scale: 0.82 + 0.3 * Math.max(0, Math.min(1, vp)) };
  }

  private cellAt(x: number, y: number): { x: number; y: number } | null {
    const { wTop, wBot, cx } = this.gridParams(), { vp } = this.rowOf(y);
    const v = (vp < 0 ? vp : Math.pow(vp, 1 / 1.08)) * ARENA_ROWS;
    const u = (x - cx) / Math.max(1, wTop + (wBot - wTop) * vp) + 0.5;
    return hexAt(u * ARENA_SPAN, v, ARENA_COLS, ARENA_ROWS);
  }

  private resolveProjectileKind(act: CombatActionTrigger): ProjKind {
    const sp = act.spellId ?? "";
    if (act.kind === "spell") {
      if (sp === "bolt") return "lightning";
      if (sp === "bless" || sp === "shatter") return "fireball";
      if (sp && sp !== "haste" && sp !== "ward" && sp !== "slow") return "psionic";
      return "lightning";
    }
    if (act.actorUnitId === "alchemist") return "fireball";
    if (act.actorUnitId === "inquisitor" || act.actorUnitId === "automaton") return "lightning";
    return "arrow";
  }

  /** Treffer melden und Bild erschuettern: beides erst, wenn Pfeil oder Klinge ankommt. */
  private land(): void {
    const hit = this.impact;
    if (!hit) return;
    this.impact = null;
    if (hit.shakeT > 0) {
      this.shakeT = hit.shakeT;
      this.shakeAmp = hit.shakeAmp;
    }
    this.onImpact?.(hit.seq);
  }

  /** Goldener Ring um einen Haufen, der durch gute Moral sofort noch einmal zieht. */
  public celebrateExtraTurn(key: string): void {
    const u = this.units.find((x) => x.key === key);
    if (!u || !u.alive || this.reducedMotion) return;
    const p = this.cellCenter(u.col, u.row);
    this.bursts.push({ kind: "morale", x: p.x, y: p.y, dir: 1, t: 0, dur: 1.2, color: "#fde047" });
  }

  public triggerCombatAction(act: CombatActionTrigger): void {
    this.land();
    this.impact = { seq: act.seq ?? -1, left: 0, shakeT: 0, shakeAmp: 0 };
    const actor = this.units.find((u) => u.key === act.actorKey);
    const target = act.targetKey ? this.units.find((u) => u.key === act.targetKey) : null;

    // Never replay or queue a stale action from a unit that is already dead (count <= 0)
    if (act.kind !== "spell" && actor && !actor.alive && !this.dyingUnits.some((d) => d.key === actor.key)) {
      return;
    }

    if (act.kind === "spell") {
      if (!actor || actor.side === 0) this.heroCastT = 0.62;
      else this.enemyHeroCastT = 0.62;
    }

    const fromPos =
      act.kind === "spell"
        ? this.gridToScreen(!actor || actor.side === 0 ? -0.55 : ARENA_SPAN + 0.55, 2.2)
        : actor
          ? this.cellCenter(actor.col, actor.row)
          : null;
    const toPos = target ? this.cellCenter(target.col, target.row) : null;

    if (toPos || (actor && act.kind !== "wait")) {
      this.camAction = [act.kind === "spell" ? null : fromPos, toPos].filter((p) => p !== null);
      if (this.camAction.length === 0) this.camAction = null;
      this.camHeld = this.camCell = null;
    }

    const attackDir: 1 | -1 = fromPos && toPos ? (toPos.x >= fromPos.x ? 1 : -1) : actor?.side === 0 ? 1 : -1;

    let moveRem = 0;
    let meleeImpactDelay = 0.20;
    let contactPos = fromPos;

    if (act.kind !== "spell" && actor && actor.alive && toPos && fromPos) {
      const anim = this.ensureAnim(actor.key);
      moveRem = anim.move ? Math.max(0, anim.move.dur - anim.move.t) : 0;
      const dx = toPos.x - fromPos.x;
      const dy = toPos.y - fromPos.y;
      const dist = Math.max(1, Math.hypot(dx, dy));
      const isMeleeAction = act.kind === "melee" || (act.kind === "ability" && !act.ranged);

      if (isMeleeAction) {
        if (dist > 95 && moveRem <= 0.02) {
          // Full 3-phase grounded melee charge across the floor -> strike in contact -> return (zero ghost hits!)
          const contactOffset = Math.min(58, Math.max(42, dist * 0.18));
          const chargeDx = dx - (dx / dist) * contactOffset;
          const chargeDy = dy - (dy / dist) * contactOffset * 0.65;
          const chargeDur = this.reducedMotion ? 0.12 : Math.max(0.38, Math.min(0.55, 0.28 + dist / 1550));
          const strikeDur = 0.38;
          const returnDur = this.reducedMotion ? 0.12 : Math.max(0.30, Math.min(0.42, 0.22 + dist / 1750));
          anim.attack = {
            kind: "melee",
            dx: chargeDx,
            dy: chargeDy,
            t: 0,
            dur: chargeDur + strikeDur + returnDur,
            chargeDur,
            strikeDur,
            returnDur,
            chargeFacing: attackDir,
            lastStepIdx: -1,
            delay: 0,
          };
          meleeImpactDelay = chargeDur + strikeDur * 0.42;
          contactPos = { x: fromPos.x + chargeDx, y: fromPos.y + chargeDy, scale: toPos.scale };
        } else {
          // Crisp grounded melee lunge from adjacent tile (waits for engine approach walk to complete)
          const lungeDist = Math.min(48, Math.max(22, dist * 0.38));
          anim.attack = {
            kind: "melee",
            dx: (dx / dist) * lungeDist,
            dy: (dy / dist) * Math.min(24, lungeDist * 0.48),
            t: 0,
            dur: 0.48,
            delay: moveRem,
          };
          meleeImpactDelay = moveRem + 0.18;
        }
      } else if (act.kind === "ranged" || act.ranged || act.kind === "ability") {
        // Full 6-frame grounded bow draw -> hold -> release -> follow-through (planted in place, zero forward bump)
        anim.attack = {
          kind: "ranged",
          dx: 0,
          dy: 0,
          t: 0,
          dur: 0.52,
          delay: moveRem,
        };
      }
    }

    const isProj = act.kind === "spell" || act.kind === "ranged" || Boolean(act.ranged);
    let impactDelay = 0.18;
    if (isProj && fromPos && toPos) {
      const pKind = this.resolveProjectileKind(act);
      const dur = pKind === "lightning" ? 0.56 : pKind === "arrow" ? 0.22 : 0.34;
      // Delay arrow launch until the archer's bowstring release frame (~0.20s)
      const launchDelay = (act.kind === "spell" ? 0 : pKind === "arrow" ? 0.20 : 0.16) + moveRem;
      impactDelay = pKind === "lightning" ? 0.08 : launchDelay + dur * 0.85;
      this.projectiles.push({
        kind: pKind,
        sx: fromPos.x + attackDir * 16,
        sy: fromPos.y - this.height * 0.084,
        tx: toPos.x,
        ty: toPos.y - this.height * 0.076,
        t: -launchDelay,
        dur,
      });
      this.bursts.push({ kind: pKind, x: toPos.x, y: toPos.y - this.height * 0.076, dir: attackDir, t: -impactDelay, dur: 0.38 });
    } else if (toPos) {
      impactDelay = meleeImpactDelay;
      this.bursts.push({ kind: "melee", x: toPos.x, y: toPos.y - this.height * 0.076, dir: attackDir, t: -impactDelay, dur: 0.30 });
    }

    if (target && toPos && (act.dmg ?? 0) > 0) {
      const kill = act.killedAll || (act.killed ?? 0) > 0;
      const power = act.killedAll ? 3 : kill || act.crit ? 2 : 1;
      this.goreFx.push({ x: toPos.x, y: toPos.y - this.height * 0.069, gy: toPos.y, dir: attackDir, power, t: -impactDelay, seed: Math.random() * 1000 });
    }
    if (target && toPos) {
      const dying = this.dyingUnits.find((d) => d.key === target.key);
      if (dying) dying.t = -impactDelay;
      const tAnim = this.ensureAnim(target.key);
      tAnim.hitDur = 0.44;
      tAnim.hitT = 0.44;
      tAnim.hitDelay = impactDelay;
      tAnim.recoilDir = attackDir;

      // Floating tactical combo / synergy callout banner + starburst ring VFX
      const tagMap: Record<string, { label: string; color: string; burstColor: string }> = {
        crossfire: { label: "KREUZFEUER!", color: "#38bdf8", burstColor: "#38bdf8" },
        arcane_break: { label: "ARKAN-BRUCH!", color: "#e879f9", burstColor: "#facc15" },
        shield_anchor: { label: "SCHILD-ANKER", color: "#93c5fd", burstColor: "#60a5fa" },
        slag_burst: { label: "SCHLACKE-EXPLOSION!", color: "#fb923c", burstColor: "#fb923c" },
        execution: { label: "HINRICHTUNG!", color: "#facc15", burstColor: "#fde047" },
        torn_open: { label: "AUFGERISSEN!", color: "#f87171", burstColor: "#facc15" },
      };
      const bannerKeys: string[] = [];
      if (act.comboId && tagMap[act.comboId]) bannerKeys.push(act.comboId);
      for (const sid of act.synergyIds ?? []) {
        if (tagMap[sid] && !bannerKeys.includes(sid)) bannerKeys.push(sid);
      }
      if (bannerKeys.length > 0 && !this.reducedMotion) {
        const primary = tagMap[bannerKeys[0]];
        this.bursts.push({
          kind: "synergy",
          x: toPos.x,
          y: toPos.y - this.height * 0.084,
          dir: attackDir,
          t: -(impactDelay + 0.01),
          dur: 0.54,
          color: primary.burstColor,
        });
      }
      bannerKeys.slice(0, 2).forEach((k, idx) => {
        const meta = tagMap[k];
        this.floaters.push({
          text: meta.label,
          color: meta.color,
          x: toPos.x,
          y: toPos.y - this.height * (0.217 + idx * 0.036),
          t: -(impactDelay + 0.03),
          dur: 1.28,
          big: true,
        });
      });
    }

    this.impact.left = act.kind === "wait" ? 0 : impactDelay;

    // Retaliation floater & grounded hit-recoil on attacker at melee contact point
    if (actor && (contactPos ?? fromPos) && (act.backDmg ?? 0) > 0) {
      const retPos = contactPos ?? fromPos!;
      const aAnim = this.ensureAnim(actor.key);
      aAnim.hitDur = 0.32;
      aAnim.hitT = 0.32;
      aAnim.hitDelay = impactDelay + 0.12;
      aAnim.recoilDir = (-attackDir) as 1 | -1;
      this.floaters.push({
        text: `GEGENSCHLAG -${act.backDmg}`,
        color: "#fca5a5",
        x: retPos.x,
        y: retPos.y - this.height * 0.175,
        t: -(impactDelay + 0.14),
        dur: 1.18,
        big: false,
      });
    }

    if (!this.reducedMotion) {
      const isLightning = act.kind === "spell" && this.resolveProjectileKind(act) === "lightning";
      const isOilExplosion = act.kind === "prop" && act.propKind === "oil_barrel";
      const isHeavyImpact = Boolean(act.crit || act.killedAll || (act.killed ?? 0) > 0 || isLightning || isOilExplosion);
      if (isHeavyImpact) {
        this.impact.shakeT = act.killedAll || isOilExplosion ? 0.30 : isLightning ? 0.26 : 0.21;
        this.impact.shakeAmp = act.killedAll || isOilExplosion ? 6.4 : isLightning ? 5.8 : 4.2;
        // Tactile 45-68ms impact hitstop triggered right at impactDelay
        this.hitstopDelay = Math.max(0.01, impactDelay);
        this.hitstopPending = act.killedAll || isOilExplosion ? 0.068 : isLightning ? 0.056 : 0.044;
        if (act.killedAll) {
          this.impact.shakeT = 0.4;
          this.impact.shakeAmp = 8.4;
          this.hitstopPending = 0.075;
        }
      } else if (act.kind === "melee") {
        this.impact.shakeT = 0.14;
        this.impact.shakeAmp = 2.8;
      }
      // GB-83 A4: Trefferpause 35-90 ms bei jedem Einschlag mit Schaden (leichte Treffer kurz, schwere laenger).
      if (this.hitstopPending <= 0 && ((act.dmg ?? 0) > 0 || (act.backDmg ?? 0) > 0)) {
        this.hitstopDelay = Math.max(0.01, impactDelay);
        this.hitstopPending = (act.dmg ?? 0) >= 25 ? 0.06 : 0.042;
      }
    }
  }

  /** GB-83 A5: laeuft noch eine Kampfanimation (Bewegung, Angriff, Treffer, Gegenangriff, Tod, Projektil, Trefferpause)? */
  public isPresentationBusy(): boolean {
    if (this.impact || this.hitstopT > 0 || this.hitstopPending > 0 || this.hitstopDelay > 0) return true;
    for (const a of this.unitAnims.values()) {
      if (a.move || a.attack || a.hitT > 0 || a.hitDelay > 0) return true;
    }
    for (const d of this.dyingUnits) if (d.t < d.dur) return true;
    for (const p of this.projectiles) if (p.t < p.dur) return true;
    return false;
  }

  public dispose(): void {
    window.cancelAnimationFrame(this.rafId);
  }

  private loop = (now: number): void => {
    this.rafId = window.requestAnimationFrame(this.loop);
    if (document.hidden) return;
    const dt = Math.min(0.05, Math.max(0.004, (now - this.lastAt) / 1000));
    this.lastAt = now;

    this.frames++;
    if (now - this.fpsAt >= 1000) {
      this.fps = Math.round((this.frames * 1000) / (now - this.fpsAt));
      this.frames = 0;
      this.fpsAt = now;
    }

    this.update(dt);
    this.render(now);
  };

  private update(dt: number): void {
    if (this.camAction && !this.isPresentationBusy()) this.camAction = null;
    this.updateCamera(dt);
    if (this.impact && (this.impact.left -= dt) <= 0) this.land();
    if (this.shakeT > 0) this.shakeT = Math.max(0, this.shakeT - dt);
    if (this.hitstopDelay > 0) {
      this.hitstopDelay -= dt;
      if (this.hitstopDelay <= 0 && this.hitstopPending > 0) {
        this.hitstopT = this.hitstopPending;
        this.hitstopPending = 0;
      }
    }
    if (this.hitstopT > 0) {
      this.hitstopT = Math.max(0, this.hitstopT - dt);
      return;
    }
    if (this.heroCastT > 0) this.heroCastT = Math.max(0, this.heroCastT - dt);
    if (this.enemyHeroCastT > 0) this.enemyHeroCastT = Math.max(0, this.enemyHeroCastT - dt);

    for (const [k, a] of this.unitAnims) {
      if (a.move) {
        a.move.t += dt;
        const u = Math.min(1, a.move.t / Math.max(0.01, a.move.dur));
        const dist = Math.hypot(a.move.toCol - a.move.fromCol, a.move.toRow - a.move.fromRow);
        const steps = Math.max(2, Math.round(dist * 2));
        const stepIdx = Math.floor(u * steps);
        if (stepIdx > a.move.lastStepIdx && u < 0.96) {
          a.move.lastStepIdx = stepIdx;
          const ease = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
          const colF = a.move.fromCol + (a.move.toCol - a.move.fromCol) * ease;
          const rowF = a.move.fromRow + (a.move.toRow - a.move.fromRow) * ease;
          const p = this.cellCenter(colF, rowF);
          this.spawnDust(p.x, p.y, 1);
        }
        if (a.move.t >= a.move.dur) a.move = null;
      }
      if (a.attack) {
        if ((a.attack.delay ?? 0) > 0) {
          a.attack.delay = Math.max(0, (a.attack.delay ?? 0) - dt);
        } else {
          a.attack.t += dt;
          if (a.attack.chargeDur && a.attack.strikeDur != null && a.attack.returnDur != null) {
            const owner = this.units.find((u) => u.key === k);
            if (owner && owner.alive) {
              const bp = this.cellCenter(owner.col, owner.row);
              const chargeDist = Math.hypot(a.attack.dx, a.attack.dy);
              const chargeSteps = Math.max(4, Math.min(7, Math.round(chargeDist / 65)));
              if (a.attack.t < a.attack.chargeDur) {
                const cu = Math.min(1, a.attack.t / Math.max(0.01, a.attack.chargeDur));
                const stepIdx = Math.floor(cu * chargeSteps);
                if (stepIdx > (a.attack.lastStepIdx ?? -1) && cu < 0.92) {
                  a.attack.lastStepIdx = stepIdx;
                  const ease = cu < 0.5 ? 2 * cu * cu : 1 - Math.pow(-2 * cu + 2, 2) / 2;
                  this.spawnDust(bp.x + a.attack.dx * ease, bp.y + a.attack.dy * ease, 1);
                }
              } else if (a.attack.t > a.attack.chargeDur + a.attack.strikeDur) {
                const ru = Math.min(1, (a.attack.t - a.attack.chargeDur - a.attack.strikeDur) / Math.max(0.01, a.attack.returnDur));
                const retIdx = 100 + Math.floor(ru * 3);
                if (retIdx > (a.attack.lastStepIdx ?? -1) && ru > 0.15 && ru < 0.88) {
                  a.attack.lastStepIdx = retIdx;
                  const ease = ru < 0.5 ? 2 * ru * ru : 1 - Math.pow(-2 * ru + 2, 2) / 2;
                  this.spawnDust(bp.x + a.attack.dx * (1 - ease), bp.y + a.attack.dy * (1 - ease), 1);
                }
              }
            }
          }
          if (a.attack.t >= a.attack.dur) a.attack = null;
        }
      }
      if (a.hitDelay > 0) {
        a.hitDelay = Math.max(0, a.hitDelay - dt);
      } else if (a.hitT > 0) {
        a.hitT = Math.max(0, a.hitT - dt);
      }
      if (!a.move && !a.attack && a.hitT <= 0 && a.hitDelay <= 0) {
        this.unitAnims.delete(k);
      }
    }

    for (let i = this.dyingUnits.length - 1; i >= 0; i--) {
      this.dyingUnits[i].t += dt;
      if (this.dyingUnits[i].t >= this.dyingUnits[i].dur) this.dyingUnits.splice(i, 1);
    }
    for (let i = this.dustPuffs.length - 1; i >= 0; i--) {
      const d = this.dustPuffs[i];
      d.t += dt;
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      if (d.t >= d.dur) this.dustPuffs.splice(i, 1);
    }
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      this.projectiles[i].t += dt;
      if (this.projectiles[i].t >= this.projectiles[i].dur) this.projectiles.splice(i, 1);
    }
    for (let i = this.goreFx.length - 1; i >= 0; i--) {
      const q = this.goreFx[i];
      const wasNeg = q.t < 0;
      q.t += dt;
      if (wasNeg && q.t >= 0) {
        if (this.goreDecals.length >= 80) this.goreDecals.shift();
        if (q.power === 3) this.goreDecals.push({ x: q.x - q.dir * 4, y: q.gy + 3, rx: 30, ry: 12, scorch: true });
        this.goreDecals.push({ x: q.x + q.dir * 6, y: q.gy + 2, rx: 16 + q.power * 11, ry: 6 + q.power * 4, scorch: false });
      }
      if (q.t >= 1.1) this.goreFx.splice(i, 1);
    }
    for (let i = this.bursts.length - 1; i >= 0; i--) {
      this.bursts[i].t += dt;
      if (this.bursts[i].t >= this.bursts[i].dur) this.bursts.splice(i, 1);
    }
    for (let i = this.floaters.length - 1; i >= 0; i--) {
      this.floaters[i].t += dt;
      if (this.floaters[i].t >= this.floaters[i].dur) this.floaters.splice(i, 1);
    }
    // GB-83 A5: Ereignis "Animation beendet", sobald keine Kampfanimation mehr laeuft.
    const busyNow = this.isPresentationBusy();
    if (this.presentationWasBusy && !busyNow && typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent(COMBAT_ANIM_SETTLED_EVENT));
    }
    this.presentationWasBusy = busyNow;
  }

  private render(now: number): void {
    const ctx = this.ctx;
    const W = this.width;
    const H = this.height;

    ctx.save();
    if (this.shakeT > 0) {
      const s = (this.shakeT / 0.20) * this.shakeAmp;
      ctx.translate(Math.sin(now * 0.08) * s, Math.cos(now * 0.11) * s * 0.5);
    }

    ctx.translate(W / 2, H / 2);
    ctx.scale(this.cam.z, this.cam.z);
    ctx.translate(-this.cam.x, -this.cam.y);
    this.renderGround(ctx);
    this.renderGrid(ctx, now);
    this.renderDust(ctx);
    this.renderGoreDecals(ctx);
    this.renderHeroFlank(ctx, 0, now);
    if (this.hasEnemyHero) {
      this.renderHeroFlank(ctx, 1, now);
    }

    // Depth-sort all ground entities by their live screen Y for clean overlap during movement
    type DrawItem = { sortY: number; draw: () => void };
    const drawList: DrawItem[] = [];
    const projected: UnitScreenPos[] = [];

    for (const p of this.props) {
      if (!p.intact) continue;
      const c = this.cellCenter(p.col, p.row);
      drawList.push({ sortY: c.y, draw: () => this.renderProp(ctx, p) });
    }
    for (const d of this.dyingUnits) {
      const c = this.cellCenter(d.col, d.row);
      drawList.push({ sortY: c.y - 1, draw: () => this.renderDyingUnit(ctx, d) });
    }
    for (const u of this.units) {
      if (!u.alive) continue;
      const anim = this.unitAnims.get(u.key);
      let sortY = this.cellCenter(u.col, u.row).y;
      if (anim?.move) {
        const mu = Math.min(1, anim.move.t / Math.max(0.01, anim.move.dur));
        const ease = mu < 0.5 ? 2 * mu * mu : 1 - Math.pow(-2 * mu + 2, 2) / 2;
        const rowF = anim.move.fromRow + (anim.move.toRow - anim.move.fromRow) * ease;
        const colF = anim.move.fromCol + (anim.move.toCol - anim.move.fromCol) * ease;
        sortY = this.cellCenter(colF, rowF).y;
      }
      drawList.push({
        sortY,
        draw: () => {
          const pos = this.renderUnit(ctx, u, now);
          projected.push(pos);
        },
      });
    }

    drawList.sort((a, b) => a.sortY - b.sortY);
    for (const item of drawList) item.draw();

    this.renderProjectiles(ctx);
    this.renderBursts(ctx);
    this.renderGoreDrops(ctx);
    this.renderFloaters(ctx);

    ctx.restore();
    const seen = projected.map((p) => ({ ...p, ...toView(this.cam, W, H, p) }));
    for (const p of seen) p.visible = p.x > 0 && p.x < W && p.y > -H * 0.06 && p.y < H - this.lowInset;
    this.renderEdgeMarks(ctx, seen, now);
    this.onFrameProject?.(seen);
  }

  /** Pfeil am Bildrand zu jedem Trupp außerhalb des Bildes. Antippen oder Zeigen wählt ihn wie sein Feld. */
  private renderEdgeMarks(ctx: CanvasRenderingContext2D, seen: UnitScreenPos[], now: number): void {
    const W = this.width, H = this.height;
    this.edgeMarks = [];
    for (const p of seen) {
      const u = p.visible ? null : this.units.find((q) => q.key === p.key);
      if (!u) continue;
      const m = { x: Math.max(22, Math.min(W - 22, p.x)), y: Math.max(64, Math.min(H - 30 - this.lowInset, p.y)), col: u.col, row: u.row };
      while (this.edgeMarks.some((q) => Math.hypot(q.x - m.x, q.y - m.y) < 40)) m.y += m.y > H * 0.7 ? -40 : 40;
      this.edgeMarks.push(m);
      const hover = this.hoverCell?.x === u.col && this.hoverCell.y === u.row;
      ctx.save();
      ctx.translate(m.x, m.y);
      ctx.fillStyle = "rgba(10, 8, 10, 0.82)";
      ctx.strokeStyle = u.side === 0 ? "#38bdf8" : "#f87171";
      ctx.lineWidth = hover ? 3 : 1.6;
      ctx.beginPath();
      ctx.arc(0, 0, 17, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.rotate(Math.atan2(p.y - m.y, p.x - m.x));
      ctx.fillStyle = ctx.strokeStyle;
      const push = this.reducedMotion ? 0 : Math.sin(now / 260) * 1.5;
      ctx.beginPath();
      ctx.moveTo(10 + push, 0);
      ctx.lineTo(-5 + push, -7);
      ctx.lineTo(-5 + push, 7);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  }

  /** Landschaft und Anhöhen ändern sich im Kampf nicht: einmal gemalt, danach nur noch kopiert. */
  private renderGround(ctx: CanvasRenderingContext2D): void {
    const W = this.width, H = this.height;
    const bg = loadImg(backdropForTerrain(this.terrain, this.isSiege));
    const sharp = Math.min(2, (this.canvas.width / W) * (this.quality === "perf" ? 1 : CAMERA_SPEC.zoom));
    const key = `${W}x${H}x${sharp}|${Boolean(bg)}|${this.heights.join("")}`;
    if (this.ground?.key !== key) {
      const canvas = this.ground?.canvas ?? document.createElement("canvas");
      canvas.width = Math.round(W * sharp);
      canvas.height = Math.round(H * sharp);
      const g = canvas.getContext("2d")!;
      g.setTransform(sharp, 0, 0, sharp, 0, 0);
      const paint = (up: number, level: number) => {
        if (!bg) {
          const sky = g.createLinearGradient(0, 0, 0, H);
          sky.addColorStop(0, "#141822");
          sky.addColorStop(0.5, "#1f271e");
          sky.addColorStop(1, "#12100d");
          g.fillStyle = sky;
          g.fillRect(0, 0, W, H);
          return;
        }
        const scale = Math.max(W / bg.naturalWidth, H / bg.naturalHeight), dw = bg.naturalWidth * scale, dh = bg.naturalHeight * scale;
        g.drawImage(bg, (W - dw) / 2 + 40 * level, (H - dh) * 0.42 - up - H * 0.05 * level, dw, dh);
      };
      paint(0, 0);
      const vig = g.createRadialGradient(W * 0.5, H * 0.52, H * 0.22, W * 0.5, H * 0.52, Math.max(W, H) * 0.72);
      vig.addColorStop(0, "rgba(0, 0, 0, 0)");
      vig.addColorStop(0.7, "rgba(8, 6, 8, 0.16)");
      vig.addColorStop(1, "rgba(5, 3, 6, 0.66)");
      g.fillStyle = vig;
      g.fillRect(0, 0, W, H);
      drawHills(g, H, ARENA_COLS, ARENA_ROWS, (x, y) => this.heightAt(x, y), (u, v) => this.gridToScreen(u, v), paint);
      this.ground = { key, canvas };
    }
    ctx.drawImage(this.ground.canvas, 0, 0, W, H);
  }

  private renderGrid(ctx: CanvasRenderingContext2D, now: number): void {
    const pulse = 0.65 + 0.35 * Math.sin(now / 260);
    const gridOn = getShowGrid();
    for (let row = 0; row < ARENA_ROWS; row++) {
      for (let col = 0; col < ARENA_COLS; col++) {
        const up = this.heightAt(col, row) * this.height * HILL_STEP;
        const pts = hexCorners(col, row).map(([u, v]) => { const p = this.gridToScreen(u, v); return { x: p.x, y: p.y - up * p.scale }; });
        const key = `${col},${row}`;
        const isReach = this.reachable.has(key);
        const isHover = this.hoverCell?.x === col && this.hoverCell?.y === row;

        ctx.beginPath();
        for (const p of pts) ctx.lineTo(p.x, p.y);
        ctx.closePath();

        if (isHover) {
          const m = this.hoverCell!.mode;
          ctx.fillStyle = m === "attack" ? "rgba(220, 48, 56, 0.34)" : m === "spell" ? "rgba(56, 189, 248, 0.34)" : "rgba(250, 204, 21, 0.28)";
          ctx.strokeStyle = m === "attack" ? "rgba(254, 140, 140, 0.95)" : m === "spell" ? "rgba(125, 211, 252, 0.95)" : "rgba(254, 240, 138, 0.95)";
          ctx.lineWidth = 2.2;
          ctx.fill();
          ctx.stroke();
        } else if (isReach) {
          // Nur der äußere Rand der Reichweite, keine Kästchen.
          ctx.fillStyle = `rgba(232, 192, 98, ${(0.07 + 0.03 * pulse).toFixed(3)})`;
          ctx.fill();
          ctx.strokeStyle = "rgba(246, 214, 136, 0.6)";
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          HEX_EDGE.forEach(([i, j], d) => {
            const n = hexStep({ x: col, y: row }, d);
            if (this.reachable.has(`${n.x},${n.y}`)) return;
            ctx.moveTo(pts[i].x, pts[i].y);
            ctx.lineTo(pts[j].x, pts[j].y);
          });
          ctx.stroke();
        } else if (gridOn) {
          ctx.strokeStyle = "rgba(210, 188, 140, 0.16)";
          ctx.lineWidth = 0.9;
          ctx.stroke();
        }
      }
    }
  }

  private renderGoreDecals(ctx: CanvasRenderingContext2D): void {
    for (const d of this.goreDecals) {
      ctx.fillStyle = d.scorch ? "rgba(18, 10, 8, 0.62)" : "rgba(104, 6, 12, 0.80)";
      ctx.beginPath();
      ctx.ellipse(d.x, d.y, d.rx, d.ry, 0, 0, Math.PI * 2);
      ctx.fill();
      if (!d.scorch) {
        ctx.fillStyle = "rgba(176, 16, 22, 0.5)";
        ctx.beginPath();
        ctx.ellipse(d.x - d.rx * 0.2, d.y - d.ry * 0.25, d.rx * 0.4, d.ry * 0.35, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  private renderGoreDrops(ctx: CanvasRenderingContext2D): void {
    for (const q of this.goreFx) {
      if (q.t < 0 || q.t > 0.9 || this.reducedMotion) continue;
      const n = Math.round((q.power === 3 ? 30 : q.power === 2 ? 18 : 9) * (this.quality === "perf" ? 0.6 : 1));
      ctx.lineCap = "round";
      for (let i = 0; i < n; i++) {
        const h1 = Math.abs(Math.sin(q.seed + i * 12.9898));
        const h2 = Math.abs(Math.sin(q.seed * 1.7 + i * 78.233));
        const spread = (h1 - 0.35) * (q.power === 3 ? 1.5 : 0.9);
        const speed = (90 + h2 * 190) * (q.power === 3 ? 1.35 : 1);
        const vx = q.dir * Math.cos(spread) * speed;
        const vy0 = -Math.abs(Math.sin(spread)) * speed * 0.7 - 40 - h1 * 80;
        const t = q.t;
        const x = q.x + vx * t;
        const y = q.y + vy0 * t + 260 * t * t;
        if (y >= q.gy && vy0 + 520 * t > 0) continue;
        const vy = vy0 + 520 * t;
        const sp = Math.hypot(vx, vy) || 1;
        const r = 1.4 + h2 * (q.power >= 2 ? 3.2 : 2.2);
        const len = Math.min(14, sp * 0.035) + r;
        ctx.strokeStyle = r > 3 ? "rgba(120, 6, 12, 0.92)" : "rgba(168, 12, 20, 0.9)";
        ctx.lineWidth = r;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x - (vx / sp) * len, y - (vy / sp) * len);
        ctx.stroke();
      }
    }
  }

  private renderDust(ctx: CanvasRenderingContext2D): void {
    for (const d of this.dustPuffs) {
      const u = Math.min(1, d.t / d.dur);
      const alpha = (1 - u) * 0.34;
      ctx.fillStyle = `rgba(214, 196, 166, ${alpha.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.r * (0.7 + u * 1.1), 0, Math.PI * 2);
      ctx.fill();
    }
  }

  private renderHeroFlank(ctx: CanvasRenderingContext2D, side: 0 | 1, now: number): void {
    const sheetId = side === 0 ? "hero-red" : "hero-blue";
    const castT = side === 0 ? this.heroCastT : this.enemyHeroCastT;
    const pos = this.gridToScreen(side === 0 ? -0.78 : ARENA_SPAN + 0.78, 2.35);
    const targetBodyH = this.height * 0.17;
    const castProgress = castT > 0 ? 1 - castT / 0.62 : 0;
    const castPhase = castT > 0 ? Math.sin(castProgress * Math.PI) : 0;
    const groundX = pos.x;
    const groundY = pos.y;

    ctx.save();
    if (castT > 0) {
      const rg = ctx.createRadialGradient(groundX, groundY - targetBodyH * 0.52, 8, groundX, groundY - targetBodyH * 0.52, targetBodyH * 0.95);
      rg.addColorStop(0, `rgba(125, 211, 252, ${(0.65 * castPhase).toFixed(2)})`);
      rg.addColorStop(0.55, `rgba(250, 204, 21, ${(0.24 * castPhase).toFixed(2)})`);
      rg.addColorStop(1, "rgba(56, 189, 248, 0)");
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.arc(groundX, groundY - targetBodyH * 0.52, targetBodyH * 0.95, 0, Math.PI * 2);
      ctx.fill();

      // Glowing golden-cyan arcane rune circle locked to the hero's ground plane
      ctx.strokeStyle = `rgba(125, 211, 252, ${(0.92 * castPhase).toFixed(2)})`;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.ellipse(groundX, groundY, targetBodyH * 0.46, targetBodyH * 0.12, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = `rgba(250, 204, 21, ${(0.75 * castPhase).toFixed(2)})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(groundX, groundY, targetBodyH * 0.34, targetBodyH * 0.085, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Rising arcane rune sparks around hero's outstretched hands
      for (let k = 0; k < 10; k++) {
        const ang = (k / 10) * Math.PI * 2 + castProgress * 4.5;
        const rad = targetBodyH * (0.28 + 0.18 * Math.sin(k * 2.1 + castProgress * 6));
        const sx = groundX + Math.cos(ang) * rad;
        const sy = groundY - targetBodyH * (0.18 + ((castProgress * 1.4 + k * 0.13) % 0.85));
        ctx.fillStyle = k % 2 === 0
          ? `rgba(186, 230, 253, ${(0.92 * castPhase).toFixed(2)})`
          : `rgba(253, 224, 71, ${(0.88 * castPhase).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(sx, sy, 2.2 + (k % 2), 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // All CC0 sheets face RIGHT (+1) natively: side 0 faces right (+1), side 1 faces left (-1)
    // During spell cast, play clean arcane channel stance ("hit" raised-arms frames, zero melee sword slash!)
    drawCombatUnitSprite(ctx, {
      sheetId,
      x: groundX,
      y: groundY,
      targetBodyH,
      flipX: side === 0 ? 1 : -1,
      state: castT > 0 ? "hit" : "idle",
      timeSec: now / 1000,
      phase: side * 2.1,
      actionProgress: castProgress,
      reducedMotion: this.reducedMotion,
    });
    ctx.restore();
  }

  private renderProp(ctx: CanvasRenderingContext2D, p: CombatPropSync): void {
    const c = this.cellCenter(p.col, p.row);
    const size = this.height * 0.105 * c.scale * (p.kind.startsWith("siege_") ? 1.6 : 1);

    if (p.kind === "oil_barrel") {
      const glow = ctx.createRadialGradient(c.x, c.y - size * 0.28, size * 0.06, c.x, c.y - size * 0.28, size * 0.56);
      glow.addColorStop(0, "rgba(245, 158, 11, 0.26)");
      glow.addColorStop(1, "rgba(245, 158, 11, 0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(c.x, c.y - size * 0.28, size * 0.56, 0, Math.PI * 2);
      ctx.fill();
    }

    const rel = propSpriteRel(p.kind);
    const img = rel ? loadImg(rel) : null;
    if (img) {
      drawRiggedSprite(ctx, {
        img,
        x: c.x,
        y: c.y,
        drawH: size,
        flipX: 1,
        profile: "prop",
        state: "idle",
        timeSec: 0,
        reducedMotion: true,
      });
    }
  }

  private renderDyingUnit(ctx: CanvasRenderingContext2D, d: DyingUnit): void {
    const c = this.cellCenter(d.col, d.row);
    const unitScale = UNIT_SCALE[d.unitId] ?? 1.0;
    const wolfScaleAdjust = d.unitId === "wolf" ? 0.68 : 1.0;
    const targetBodyH = this.height * 0.128 * c.scale * unitScale * wolfScaleAdjust;
    const desiredFacing: 1 | -1 = d.side === 0 ? 1 : -1;

    // Before the lethal blow/projectile arrives (d.t < 0), keep the unit visibly standing in idle pose
    if (d.t < 0) {
      drawCombatUnitSprite(ctx, {
        sheetId: d.unitId,
        x: c.x,
        y: c.y,
        targetBodyH,
        flipX: desiredFacing,
        state: "idle",
        timeSec: 0,
        reducedMotion: this.reducedMotion,
      });
      return;
    }

    const u = Math.min(1, d.t / Math.max(0.01, d.dur));
    // Play full multi-frame death row over 0..0.68 (~0.78s), hold fallen body over 0.68..0.86, fade out cleanly over 0.86..1.0
    const deathProg = Math.min(0.9999, u / 0.68);
    const alpha = u < 0.86 ? 1 : Math.max(0, 1 - (u - 0.86) / 0.14);
    const shadowRx = Math.max(20, targetBodyH * (0.36 + 0.12 * deathProg));
    const shadowRy = Math.max(5, targetBodyH * 0.085);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = "rgba(8, 10, 14, 0.36)";
    ctx.beginPath();
    ctx.ellipse(c.x, c.y, shadowRx, shadowRy, 0, 0, Math.PI * 2);
    ctx.fill();
    drawCombatUnitSprite(ctx, {
      sheetId: d.unitId,
      x: c.x,
      y: c.y,
      targetBodyH,
      flipX: desiredFacing,
      state: "death",
      timeSec: d.t,
      actionProgress: deathProg,
      hitFlash: false,
      reducedMotion: this.reducedMotion,
    });
    ctx.restore();
  }

  private renderUnit(ctx: CanvasRenderingContext2D, u: CombatUnitSync, now: number): UnitScreenPos {
    const isActive = u.key === this.activeKey;
    const anim = this.unitAnims.get(u.key);
    const phase = (u.col * 1.7 + u.row * 2.3) % 6.28;

    // 1. Grounded position (smooth tile-to-tile walk interpolation ONLY while real walk frames play)
    let basePos = this.cellCenter(u.col, u.row);
    let moveFacing: 1 | -1 | null = null;
    let animState: AnimState = "idle";
    let actionProgress = 0;

    if (anim?.move) {
      const mu = Math.min(1, anim.move.t / Math.max(0.01, anim.move.dur));
      const ease = mu < 0.5 ? 2 * mu * mu : 1 - Math.pow(-2 * mu + 2, 2) / 2;
      const colF = anim.move.fromCol + (anim.move.toCol - anim.move.fromCol) * ease;
      const rowF = anim.move.fromRow + (anim.move.toRow - anim.move.fromRow) * ease;
      basePos = this.cellCenter(colF, rowF);
      animState = "walk";

      if (Math.abs(anim.move.toCol - anim.move.fromCol) > 0.05) {
        moveFacing = anim.move.toCol >= anim.move.fromCol ? 1 : -1;
      }
    }

    // 2. Grounded attack lunge & grounded 3px hit micro-recoil (ZERO backward rotation!)
    let ox = 0;
    let oy = 0;

    if (anim?.attack && (anim.attack.delay ?? 0) <= 0) {
      const atk = anim.attack;
      if (atk.chargeDur != null && atk.strikeDur != null && atk.returnDur != null) {
        if (atk.t < atk.chargeDur) {
          const cu = Math.min(1, atk.t / Math.max(0.01, atk.chargeDur));
          const ease = cu < 0.5 ? 2 * cu * cu : 1 - Math.pow(-2 * cu + 2, 2) / 2;
          ox += atk.dx * ease;
          oy += atk.dy * ease;
          animState = "walk";
          if (atk.chargeFacing) moveFacing = atk.chargeFacing;
        } else if (atk.t < atk.chargeDur + atk.strikeDur) {
          const su = Math.min(1, (atk.t - atk.chargeDur) / Math.max(0.01, atk.strikeDur));
          const step = Math.sin(su * Math.PI) * 8;
          const dirSign = atk.chargeFacing ?? (u.side === 0 ? 1 : -1);
          ox += atk.dx + dirSign * step;
          oy += atk.dy;
          animState = "attack";
          actionProgress = su;
          if (atk.chargeFacing) moveFacing = atk.chargeFacing;
        } else {
          const ru = Math.min(1, (atk.t - atk.chargeDur - atk.strikeDur) / Math.max(0.01, atk.returnDur));
          const ease = ru < 0.5 ? 2 * ru * ru : 1 - Math.pow(-2 * ru + 2, 2) / 2;
          ox += atk.dx * (1 - ease);
          oy += atk.dy * (1 - ease);
          animState = "walk";
          if (atk.chargeFacing) moveFacing = (-atk.chargeFacing) as 1 | -1;
        }
      } else {
        const au = Math.min(1, atk.t / Math.max(0.01, atk.dur));
        actionProgress = au;
        animState = "attack";
        if (atk.kind === "melee") {
          // GB-83 A4: deutliches Ausholen (zurueck) -> Ausfall -> Rueckkehr aufs Feld.
          const wind = this.reducedMotion ? 0 : 0.3;
          let lunge: number;
          if (au < wind) {
            lunge = 0; // Ausholen wird unten als fester Rueckzug von ca. 10 px gesetzt.
          } else {
            const v = (au - wind) / (1 - wind);
            lunge = v < 0.45 ? Math.sin((v / 0.45) * Math.PI * 0.5) : Math.cos(((v - 0.45) / 0.55) * Math.PI * 0.5);
          }
          if (au < wind && wind > 0) {
            const alen = Math.max(1, Math.hypot(atk.dx, atk.dy));
            const back = 10 * Math.sin((au / wind) * Math.PI * 0.5);
            ox -= (atk.dx / alen) * back;
            oy -= (atk.dy / alen) * back;
          } else {
            ox += atk.dx * 0.8 * lunge;
            oy += atk.dy * 0.8 * lunge;
          }
        }
      }
    }

    let isHitFlash = false;
    let knockApplied = 0;
    if (anim && anim.hitDelay <= 0 && anim.hitT > 0) {
      const hu = anim.hitT / Math.max(0.01, anim.hitDur); // 1 -> 0
      const prog = 1 - hu;
      // GB-83 A4: sichtbarer Rueckstoss ca. 9 px (nur visuell), kehrt sauber aufs Feld zurueck.
      const kick = Math.sin(Math.min(1, prog * 3) * Math.PI * 0.5) * hu;
      const knockPx = this.reducedMotion ? 3 : COMBAT_KNOCKBACK_PX;
      ox += anim.recoilDir * knockPx * kick;
      knockApplied = anim.recoilDir * knockPx * kick;
      isHitFlash = hu > 0.45;
      if (animState === "idle") {
        animState = "hit";
        actionProgress = prog;
      }
    }

    const x = basePos.x + ox;
    const y = basePos.y + oy;
    const unitScale = UNIT_SCALE[u.unitId] ?? 1.0;
    // Consistent human/creature proportions across all 10 CC0 spritesheets
    const wolfScaleAdjust = u.unitId === "wolf" ? 0.68 : 1.0;
    const targetBodyH = this.height * 0.128 * basePos.scale * unitScale * wolfScaleAdjust;
    const ringRx = Math.max(22, targetBodyH * 0.42);
    const ringRy = Math.max(6, targetBodyH * 0.105);

    // Active-turn gold ring locked directly at the feet on the floor plane
    if (isActive) {
      const pulse = 0.72 + 0.28 * Math.sin(now / 210);
      ctx.save();
      ctx.strokeStyle = `rgba(250, 204, 21, ${pulse.toFixed(2)})`;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.ellipse(x, y, ringRx * 1.12, ringRy * 1.15, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = `rgba(250, 204, 21, ${(0.14 * pulse).toFixed(2)})`;
      ctx.fill();
      ctx.restore();
    }

    const desiredFacing: 1 | -1 = moveFacing ?? (u.side === 0 ? 1 : -1);
    preloadSpriteSheet(u.unitId);

    drawCombatUnitSprite(ctx, {
      sheetId: u.unitId,
      x,
      y,
      targetBodyH,
      flipX: desiredFacing,
      state: animState,
      timeSec: now / 1000,
      phase,
      actionProgress,
      hitFlash: isHitFlash,
      reducedMotion: this.reducedMotion,
    });

    return {
      key: u.key,
      // GB-83 A4: Badges/Schadenszahl bleiben am Feld stehen, auch wenn der Haufen sichtbar zurueckgestossen wird.
      x: x - knockApplied,
      y: y - targetBodyH * 1.08,
      visible: true,
    };
  }

  private renderProjectiles(ctx: CanvasRenderingContext2D): void {
    const hash = (n: number) => {
      const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
      return (s - Math.floor(s)) * 2 - 1;
    };

    for (const p of this.projectiles) {
      if (p.t < 0) continue;
      const u = Math.max(0, Math.min(1, p.t / p.dur));
      const x = p.sx + (p.tx - p.sx) * u;
      const arc = p.kind === "arrow" ? -Math.sin(u * Math.PI) * 54 : p.kind === "fireball" ? -Math.sin(u * Math.PI) * 24 : 0;
      const y = p.sy + (p.ty - p.sy) * u + arc;

      ctx.save();
      if (p.kind === "lightning") {
        // Real HoMM III-style VERTICAL SKY-TO-GROUND LIGHTNING BOLT STRIKE
        // Blinding vertical plasma column from sky to target + additive cyan/white glow bloom
        // + 4 branching micro-arcs + ground scorch/shockwave ring + rising spark shower!
        const seed = Math.floor(p.t * 32) * 23 + Math.round(p.tx);
        const strikeIn = Math.min(1, u / 0.14); // instant sky-to-ground snap-in
        const fade = u < 0.62 ? 1 : Math.max(0, 1 - (u - 0.62) / 0.38);
        const groundY = p.ty + this.height * 0.065;
        const skyX = p.tx + (p.sx < p.tx ? -26 : 26);
        const skyY = -28;
        const impactY = skyY + (groundY - skyY) * strikeIn;

        ctx.save();
        ctx.globalCompositeOperation = "lighter";

        // 0. Dynamic arena-wide blue-white lighting flash + wide ground illumination around struck hex
        if (u < 0.42) {
          const flashAlpha = Math.sin(Math.min(1, u / 0.14) * Math.PI * 0.5) * Math.max(0, 1 - u / 0.42) * 0.24;
          ctx.fillStyle = `rgba(186, 230, 253, ${flashAlpha.toFixed(3)})`;
          ctx.fillRect(0, 0, this.width, this.height);
        }
        const wideGround = ctx.createRadialGradient(p.tx, groundY, 10, p.tx, groundY, 210);
        wideGround.addColorStop(0, `rgba(186, 230, 253, ${(0.55 * fade).toFixed(2)})`);
        wideGround.addColorStop(0.45, `rgba(56, 189, 248, ${(0.28 * fade).toFixed(2)})`);
        wideGround.addColorStop(1, "rgba(14, 165, 233, 0)");
        ctx.fillStyle = wideGround;
        ctx.beginPath();
        ctx.ellipse(p.tx, groundY, 210, 74, 0, 0, Math.PI * 2);
        ctx.fill();

        // 1. Atmospheric sky flash cloud glow at top of strike
        const skyGlow = ctx.createRadialGradient(skyX, 18, 6, skyX, 18, 150);
        skyGlow.addColorStop(0, `rgba(224, 242, 254, ${(0.75 * fade).toFixed(2)})`);
        skyGlow.addColorStop(0.45, `rgba(56, 189, 248, ${(0.36 * fade).toFixed(2)})`);
        skyGlow.addColorStop(1, "rgba(14, 165, 233, 0)");
        ctx.fillStyle = skyGlow;
        ctx.beginPath();
        ctx.arc(skyX, 18, 150, 0, Math.PI * 2);
        ctx.fill();

        // 2. Wide vertical plasma bloom column from sky down to target
        const colGrad = ctx.createLinearGradient(p.tx - 58, 0, p.tx + 58, 0);
        colGrad.addColorStop(0, "rgba(14, 165, 233, 0)");
        colGrad.addColorStop(0.35, `rgba(56, 189, 248, ${(0.24 * fade).toFixed(2)})`);
        colGrad.addColorStop(0.5, `rgba(224, 242, 254, ${(0.46 * fade).toFixed(2)})`);
        colGrad.addColorStop(0.65, `rgba(56, 189, 248, ${(0.24 * fade).toFixed(2)})`);
        colGrad.addColorStop(1, "rgba(14, 165, 233, 0)");
        ctx.fillStyle = colGrad;
        ctx.fillRect(p.tx - 58, 0, 116, Math.max(10, impactY));

        // 3. Primary jagged vertical bolt (14 segments from sky to ground impact)
        const segs = 14;
        const pts: Array<{ x: number; y: number }> = [];
        for (let i = 0; i <= segs; i++) {
          const f = i / segs;
          const env = i === 0 || i === segs ? 0 : Math.sin(f * Math.PI * 0.92 + 0.08);
          const jitter = hash(seed + i * 11.7) * 28 * env;
          pts.push({
            x: skyX + (p.tx - skyX) * f + jitter,
            y: skyY + (impactY - skyY) * f,
          });
        }

        // 4. Four branching secondary micro-arcs forking downward/outward
        const forkNodes = [3, 6, 9, 11];
        const forks: Array<Array<{ x: number; y: number }>> = [];
        for (let fi = 0; fi < forkNodes.length; fi++) {
          const origin = pts[forkNodes[fi]];
          const sideSign = fi % 2 === 0 ? 1 : -1;
          const bPts: Array<{ x: number; y: number }> = [origin];
          let cx = origin.x;
          let cy = origin.y;
          const bSegs = 4;
          for (let s = 1; s <= bSegs; s++) {
            cx += sideSign * (14 + Math.abs(hash(seed + fi * 37 + s * 13)) * 18);
            cy += 22 + Math.abs(hash(seed + fi * 53 + s * 19)) * 22;
            bPts.push({ x: cx, y: Math.min(groundY, cy) });
          }
          forks.push(bPts);
        }

        const tracePath = (list: Array<{ x: number; y: number }>) => {
          ctx.beginPath();
          ctx.moveTo(list[0].x, list[0].y);
          for (let i = 1; i < list.length; i++) ctx.lineTo(list[i].x, list[i].y);
          ctx.stroke();
        };

        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.globalAlpha = fade;

        // Pass A: Wide electric-blue plasma halo
        ctx.strokeStyle = "rgba(14, 165, 233, 0.55)";
        ctx.lineWidth = 22;
        tracePath(pts);
        ctx.lineWidth = 9;
        for (const f of forks) tracePath(f);

        // Pass B: Bright cyan mid-arc
        ctx.strokeStyle = "#38bdf8";
        ctx.lineWidth = 8.5;
        tracePath(pts);
        ctx.lineWidth = 3.6;
        for (const f of forks) tracePath(f);

        // Pass C: Blinding incandescent white core
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 3.6;
        tracePath(pts);
        ctx.lineWidth = 1.5;
        for (const f of forks) tracePath(f);

        // 5. Ground-impact illumination flash, scorch glow & expanding shockwave ring
        const shockR = 26 + u * 78;
        const gFlash = ctx.createRadialGradient(p.tx, groundY, 4, p.tx, groundY, 82);
        gFlash.addColorStop(0, `rgba(255, 255, 255, ${(0.95 * fade).toFixed(2)})`);
        gFlash.addColorStop(0.35, `rgba(125, 211, 252, ${(0.65 * fade).toFixed(2)})`);
        gFlash.addColorStop(1, "rgba(14, 165, 233, 0)");
        ctx.fillStyle = gFlash;
        ctx.beginPath();
        ctx.ellipse(p.tx, groundY, 82, 28, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = `rgba(186, 230, 253, ${(0.92 * fade).toFixed(2)})`;
        ctx.lineWidth = 3.2 * fade;
        ctx.beginPath();
        ctx.ellipse(p.tx, groundY, shockR, shockR * 0.32, 0, 0, Math.PI * 2);
        ctx.stroke();

        // 6. Rising crackling electric spark shower around target
        ctx.fillStyle = "#f0f9ff";
        for (let k = 0; k < 14; k++) {
          const ang = hash(seed + k * 53) * Math.PI;
          const dist = 12 + Math.abs(hash(seed + k * 79)) * 64 * u;
          const rise = Math.abs(hash(seed + k * 97)) * 75 * u;
          const sx = p.tx + Math.cos(ang) * dist;
          const sy = groundY - rise - 6;
          ctx.beginPath();
          ctx.arc(sx, sy, (1.8 + (k % 3) * 0.9) * fade, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      } else if (p.kind === "fireball") {
        const tailX = p.sx + (p.tx - p.sx) * Math.max(0, u - 0.16);
        const tailY = p.sy + (p.ty - p.sy) * Math.max(0, u - 0.16) - Math.sin(Math.max(0, u - 0.16) * Math.PI) * 24;
        const grad = ctx.createLinearGradient(tailX, tailY, x, y);
        grad.addColorStop(0, "rgba(239, 68, 68, 0)");
        grad.addColorStop(0.5, "rgba(249, 115, 22, 0.75)");
        grad.addColorStop(1, "rgba(254, 240, 138, 1)");
        ctx.strokeStyle = grad;
        ctx.lineWidth = 10;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(tailX, tailY);
        ctx.lineTo(x, y);
        ctx.stroke();

        const orb = ctx.createRadialGradient(x, y, 2, x, y, 18);
        orb.addColorStop(0, "#ffffff");
        orb.addColorStop(0.35, "#fde047");
        orb.addColorStop(0.7, "#f97316");
        orb.addColorStop(1, "rgba(239, 68, 68, 0)");
        ctx.fillStyle = orb;
        ctx.beginPath();
        ctx.arc(x, y, 18, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.kind === "psionic") {
        const ang = Math.atan2(p.ty - p.sy, p.tx - p.sx);
        ctx.translate(x, y);
        ctx.rotate(ang);
        ctx.shadowColor = "#c084fc";
        ctx.shadowBlur = 12;
        ctx.fillStyle = "#e879f9";
        ctx.beginPath();
        ctx.moveTo(16, 0);
        ctx.lineTo(-10, -6);
        ctx.lineTo(-4, 0);
        ctx.lineTo(-10, 6);
        ctx.closePath();
        ctx.fill();
      } else {
        // Upgraded fast arrow/bolt with tapered motion-blur contrail & crisp fletching
        const uTail = Math.max(0, u - 0.14);
        const tx0 = p.sx + (p.tx - p.sx) * uTail;
        const ty0 = p.sy + (p.ty - p.sy) * uTail - Math.sin(uTail * Math.PI) * 54;
        const uPrev = Math.max(0, u - 0.04);
        const px = p.sx + (p.tx - p.sx) * uPrev;
        const py = p.sy + (p.ty - p.sy) * uPrev - Math.sin(uPrev * Math.PI) * 54;
        const ang = Math.atan2(y - py, x - px);

        const trail = ctx.createLinearGradient(tx0, ty0, x, y);
        trail.addColorStop(0, "rgba(226, 232, 240, 0)");
        trail.addColorStop(0.6, "rgba(186, 230, 253, 0.35)");
        trail.addColorStop(1, "rgba(248, 250, 252, 0.85)");
        ctx.strokeStyle = trail;
        ctx.lineWidth = 3.2;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(tx0, ty0);
        ctx.lineTo(x, y);
        ctx.stroke();

        ctx.translate(x, y);
        ctx.rotate(ang);
        ctx.strokeStyle = "#d6b37c";
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(-20, 0);
        ctx.lineTo(13, 0);
        ctx.stroke();
        ctx.strokeStyle = "#f1f5f9";
        ctx.lineWidth = 1.9;
        ctx.beginPath();
        ctx.moveTo(-17, 0);
        ctx.lineTo(-24, -4.5);
        ctx.moveTo(-17, 0);
        ctx.lineTo(-24, 4.5);
        ctx.stroke();
        ctx.fillStyle = "#e0f2fe";
        ctx.beginPath();
        ctx.moveTo(20, 0);
        ctx.lineTo(10, -4.5);
        ctx.lineTo(12, 0);
        ctx.lineTo(10, 4.5);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }
  }

  private renderBursts(ctx: CanvasRenderingContext2D): void {
    for (const b of this.bursts) {
      if (b.t < 0) continue;
      const u = Math.max(0, Math.min(1, b.t / b.dur));
      const alpha = 1 - u;
      ctx.save();
      if (b.kind === "melee") {
        // Multi-layer curved metallic/crimson blade slash arc + directional impact sparks
        ctx.translate(b.x, b.y);
        ctx.scale(b.dir, 1);
        const sweepStart = -1.25 + u * 0.62;
        const sweepEnd = sweepStart + 1.72 * (1 - u * 0.32);
        const radius = 36 + u * 18;
        ctx.lineCap = "round";

        // Outer crimson/gold energy smear
        ctx.strokeStyle = `rgba(248, 113, 113, ${(alpha * 0.55).toFixed(2)})`;
        ctx.lineWidth = 14 * alpha;
        ctx.beginPath();
        ctx.arc(-10, 0, radius, sweepStart, sweepEnd);
        ctx.stroke();

        // Mid metallic steel arc
        ctx.strokeStyle = `rgba(253, 224, 71, ${(alpha * 0.82).toFixed(2)})`;
        ctx.lineWidth = 6.5 * alpha;
        ctx.beginPath();
        ctx.arc(-10, 0, radius + 1, sweepStart + 0.06, sweepEnd - 0.04);
        ctx.stroke();

        // Razor-bright white leading edge
        ctx.strokeStyle = `rgba(255, 252, 240, ${(alpha * 0.98).toFixed(2)})`;
        ctx.lineWidth = 3.0 * alpha;
        ctx.beginPath();
        ctx.arc(-10, 0, radius + 2, sweepStart + 0.14, sweepEnd - 0.08);
        ctx.stroke();

        // Directional sparks flying off the blade impact
        ctx.strokeStyle = `rgba(254, 240, 138, ${(alpha * 0.95).toFixed(2)})`;
        ctx.lineWidth = 2.0 * alpha;
        for (let i = 0; i < 8; i++) {
          const ang = -0.9 + i * 0.28;
          const r0 = 8 + u * 26;
          const r1 = r0 + 10 + (i % 3) * 6;
          ctx.beginPath();
          ctx.moveTo(Math.cos(ang) * r0, Math.sin(ang) * r0);
          ctx.lineTo(Math.cos(ang) * r1, Math.sin(ang) * r1);
          ctx.stroke();
        }
      } else if (b.kind === "morale") {
        // Zwei Lichtwellen am Boden und aufsteigende Funken: Zuspruch, kein Fadenkreuz.
        ctx.globalCompositeOperation = "lighter";
        for (const lag of [0, 0.25]) {
          const w = (u - lag) / (1 - lag);
          if (w <= 0) continue;
          ctx.globalAlpha = Math.max(0, 1 - w) * 0.9;
          ctx.strokeStyle = b.color ?? "#fde047";
          ctx.lineWidth = 4 * (1 - w) + 1;
          ctx.beginPath();
          ctx.ellipse(b.x, b.y + 4, 24 + w * 62, (24 + w * 62) * 0.3, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.fillStyle = "#fff3b0";
        for (let i = 0; i < 12; i++) {
          const w = Math.min(1, u * 1.35 - (i % 4) * 0.09);
          if (w <= 0) continue;
          ctx.globalAlpha = Math.max(0, 1 - w);
          ctx.beginPath();
          ctx.arc(b.x + Math.cos(i * 2.4) * (18 + (i % 3) * 13), b.y + Math.sin(i * 2.4) * 9 - w * this.height * 0.17, 2.6 - w, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (b.kind === "synergy") {
        // Golden / cyan tactical synergy starburst ring + 8-point rays + crisp spark burst
        const hex = b.color ?? "#fde047";
        const r = 16 + u * 58;
        ctx.globalCompositeOperation = "lighter";
        ctx.globalAlpha = Math.max(0, alpha * 0.92);
        ctx.strokeStyle = hex;
        ctx.lineWidth = 4.2 * alpha;
        ctx.beginPath();
        ctx.arc(b.x, b.y, r, 0, Math.PI * 2);
        ctx.stroke();

        // Inner bright harmonic ring
        ctx.strokeStyle = "#fffbeb";
        ctx.lineWidth = 2.0 * alpha;
        ctx.beginPath();
        ctx.arc(b.x, b.y, r * 0.62, 0, Math.PI * 2);
        ctx.stroke();

        // 8-point starburst rays + outer sparks
        for (let i = 0; i < 8; i++) {
          const ang = (i / 8) * Math.PI * 2 + u * 0.55;
          const r0 = r * 0.35;
          const r1 = r * (i % 2 === 0 ? 1.28 : 0.96);
          ctx.strokeStyle = i % 2 === 0 ? hex : "#ffffff";
          ctx.lineWidth = (i % 2 === 0 ? 2.6 : 1.6) * alpha;
          ctx.beginPath();
          ctx.moveTo(b.x + Math.cos(ang) * r0, b.y + Math.sin(ang) * r0);
          ctx.lineTo(b.x + Math.cos(ang) * r1, b.y + Math.sin(ang) * r1);
          ctx.stroke();
        }
      } else {
        const r = 14 + u * 50;
        const color =
          b.kind === "fireball"
            ? `rgba(251, 146, 60, ${(alpha * 0.88).toFixed(2)})`
            : b.kind === "lightning"
              ? `rgba(56, 189, 248, ${(alpha * 0.92).toFixed(2)})`
              : b.kind === "psionic"
                ? `rgba(217, 70, 239, ${(alpha * 0.86).toFixed(2)})`
                : `rgba(254, 240, 138, ${(alpha * 0.88).toFixed(2)})`;
        ctx.strokeStyle = color;
        ctx.lineWidth = 3.8 * alpha;
        ctx.beginPath();
        ctx.arc(b.x, b.y, r, 0, Math.PI * 2);
        ctx.stroke();

        // Crisp impact sparks
        ctx.strokeStyle = `rgba(248, 250, 252, ${(alpha * 0.9).toFixed(2)})`;
        ctx.lineWidth = 1.8 * alpha;
        for (let i = 0; i < 6; i++) {
          const ang = (i / 6) * Math.PI * 2 + u * 0.4;
          ctx.beginPath();
          ctx.moveTo(b.x + Math.cos(ang) * (r * 0.5), b.y + Math.sin(ang) * (r * 0.5));
          ctx.lineTo(b.x + Math.cos(ang) * (r * 0.95), b.y + Math.sin(ang) * (r * 0.95));
          ctx.stroke();
        }
      }
      ctx.restore();
    }
  }

  private renderFloaters(ctx: CanvasRenderingContext2D): void {
    for (const f of this.floaters) {
      if (f.t < 0) continue;
      const u = Math.max(0, Math.min(1, f.t / f.dur));
      const alpha = u < 0.7 ? 1 : 1 - (u - 0.7) / 0.3;
      const y = f.y - u * 44;
      ctx.save();
      ctx.globalAlpha = Math.max(0, alpha);
      ctx.font = f.big ? "800 15px system-ui, sans-serif" : "700 12px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.lineJoin = "round";
      ctx.lineWidth = 4.6;
      ctx.strokeStyle = "rgba(8, 6, 10, 0.95)";
      ctx.strokeText(f.text, f.x, y);
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, f.x, y);
      ctx.restore();
    }
  }
}
