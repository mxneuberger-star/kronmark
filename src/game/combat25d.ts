import { getSpriteFootAnchorY, type GfxQuality } from "./draw";
import type { Terrain } from "./engine";

export const ARENA_COLS = 9;
export const ARENA_ROWS = 5;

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
  actorKey: string;
  targetKey: string | null;
  kind: "melee" | "ranged" | "ability" | "spell" | "wait" | "prop";
  ranged?: boolean;
  actorUnitId?: string;
  spellId?: string;
  dmg?: number;
  killed?: number;
  isCritOrKill?: boolean;
  killedAll?: boolean;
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

function propSpriteRel(kind: string): string | null {
  if (kind === "oil_barrel") return "game/props/oil_barrel.webp";
  if (kind === "crumbling_pillar" || kind === "pillar") return "game/props/pillar.webp";
  if (kind === "water_cask" || kind === "water_barrel") return "game/props/water_cask.webp";
  if (kind === "cover_barricade" || kind === "barricade") return "game/props/cover_barricade.webp";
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

const NATIVE_FACING: Record<string, 1 | -1> = {
  bow: 1,
  pike: 1,
  alchemist: -1,
  rider: 1,
  wolf: 1,
  bandit: 1,
  ogre: 1,
  automaton: 1,
  inquisitor: 1,
  wyrm: 1,
};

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
  kind: ProjKind | "melee";
  x: number;
  y: number;
  dir: 1 | -1;
  t: number;
  dur: number;
}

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
}

interface UnitAnim {
  move: MoveAnim | null;
  attack: AttackAnim | null;
  hitT: number;
  hitDur: number;
  recoilDir: 1 | -1;
}

interface DyingUnit {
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
  private projectiles: ActiveProjectile[] = [];
  private bursts: ImpactBurst[] = [];
  private floaters: FloatingText[] = [];

  public isDragging = false;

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

    loadImg(backdropForTerrain(this.terrain, this.isSiege));
    loadImg("game/hero-red.png");
    if (this.hasEnemyHero) loadImg("game/hero-blue.png");

    this.loop(performance.now());
  }

  public consumeDragged(): boolean {
    return false;
  }

  public setCameraPreset(_preset: CombatCameraPreset): void {}
  public zoomBy(_delta: number): void {}

  public getCameraState() {
    return { preset: "side" as const, mode: "2.5d-homm" };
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
    if (this.canvas.width !== cw || this.canvas.height !== ch) {
      this.canvas.width = cw;
      this.canvas.height = ch;
    }
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  private ensureAnim(key: string): UnitAnim {
    let a = this.unitAnims.get(key);
    if (!a) {
      a = { move: null, attack: null, hitT: 0, hitDur: 0.32, recoilDir: 1 };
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

      if (prev.alive && !u.alive && !this.reducedMotion) {
        // Trigger clean grounded collapse death animation
        const pos = this.cellCenter(prev.col, prev.row);
        this.dyingUnits.push({
          unitId: prev.unitId,
          side: prev.side,
          col: prev.col,
          row: prev.row,
          t: 0,
          dur: 0.55,
        });
        this.spawnDust(pos.x, pos.y, 4);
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
        const dur = this.reducedMotion ? 0.12 : Math.max(0.28, Math.min(0.62, 0.22 + dist * 0.085));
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
    const yTop = H * 0.47;
    const yBot = H * 0.89;
    const wTop = W * 0.64;
    const wBot = W * 0.84;
    const cx = W * 0.5;
    return { W, H, yTop, yBot, wTop, wBot, cx };
  }

  private gridToScreen(colF: number, rowF: number): { x: number; y: number; scale: number } {
    const { yTop, yBot, wTop, wBot, cx } = this.gridParams();
    const v = rowF / ARENA_ROWS;
    const vp = Math.pow(Math.max(0, Math.min(1.15, v)), 1.08);
    const y = yTop + (yBot - yTop) * vp;
    const rowW = wTop + (wBot - wTop) * vp;
    const u = colF / ARENA_COLS - 0.5;
    const x = cx + u * rowW;
    const scale = 0.82 + 0.30 * Math.max(0, Math.min(1, vp));
    return { x, y, scale };
  }

  private cellCenter(col: number, row: number) {
    return this.gridToScreen(col + 0.5, row + 0.55);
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
    const sx = clientX - rect.left;
    const sy = clientY - rect.top;
    const { yTop, yBot, wTop, wBot, cx } = this.gridParams();
    if (sy < yTop - 36 || sy > yBot + 16) return null;

    const sorted = [...this.units].filter((u) => u.alive).sort((a, b) => b.row - a.row);
    for (const u of sorted) {
      const c = this.cellCenter(u.col, u.row);
      const baseH = this.height * 0.245 * c.scale * (UNIT_SCALE[u.unitId] ?? 1);
      const halfW = baseH * 0.34;
      if (sx >= c.x - halfW && sx <= c.x + halfW && sy >= c.y - baseH * 0.92 && sy <= c.y + 12) {
        return { x: u.col, y: u.row };
      }
    }

    if (sy < yTop || sy > yBot) return null;
    const vp = (sy - yTop) / Math.max(1, yBot - yTop);
    const v = Math.pow(Math.max(0, Math.min(1, vp)), 1 / 1.08);
    const row = Math.floor(v * ARENA_ROWS);
    if (row < 0 || row >= ARENA_ROWS) return null;
    const rowW = wTop + (wBot - wTop) * vp;
    const u = (sx - cx) / Math.max(1, rowW) + 0.5;
    const col = Math.floor(u * ARENA_COLS);
    if (col < 0 || col >= ARENA_COLS) return null;
    return { x: col, y: row };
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

  public triggerCombatAction(act: CombatActionTrigger): void {
    const actor = this.units.find((u) => u.key === act.actorKey);
    const target = act.targetKey ? this.units.find((u) => u.key === act.targetKey) : null;

    if (act.kind === "spell") {
      if (!actor || actor.side === 0) this.heroCastT = 0.62;
      else this.enemyHeroCastT = 0.62;
    }

    const fromPos =
      act.kind === "spell"
        ? this.gridToScreen(!actor || actor.side === 0 ? -0.55 : ARENA_COLS + 0.55, 2.2)
        : actor
          ? this.cellCenter(actor.col, actor.row)
          : null;
    const toPos = target ? this.cellCenter(target.col, target.row) : null;

    const attackDir: 1 | -1 = fromPos && toPos ? (toPos.x >= fromPos.x ? 1 : -1) : actor?.side === 0 ? 1 : -1;

    if (actor && toPos && fromPos) {
      const anim = this.ensureAnim(actor.key);
      const dx = toPos.x - fromPos.x;
      const dy = toPos.y - fromPos.y;
      const dist = Math.max(1, Math.hypot(dx, dy));
      if (act.kind === "melee") {
        // Crisp 3-beat grounded melee lunge along the floor plane
        const lungeDist = Math.min(54, Math.max(24, dist * 0.38));
        anim.attack = {
          kind: "melee",
          dx: (dx / dist) * lungeDist,
          dy: (dy / dist) * Math.min(26, lungeDist * 0.48),
          t: 0,
          dur: 0.42,
        };
      } else if (act.kind === "ranged" || act.ranged || act.kind === "ability") {
        // Grounded draw/brace -> release stance
        anim.attack = {
          kind: "ranged",
          dx: (dx / dist) * 10,
          dy: 0,
          t: 0,
          dur: 0.30,
        };
      }
    }

    const isProj = act.kind === "spell" || act.kind === "ranged" || Boolean(act.ranged);
    if (isProj && fromPos && toPos) {
      const pKind = this.resolveProjectileKind(act);
      const dur = pKind === "lightning" ? 0.22 : pKind === "arrow" ? 0.28 : 0.34;
      this.projectiles.push({
        kind: pKind,
        sx: fromPos.x + attackDir * 16,
        sy: fromPos.y - this.height * 0.11,
        tx: toPos.x,
        ty: toPos.y - this.height * 0.10,
        t: 0,
        dur,
      });
      this.bursts.push({ kind: pKind, x: toPos.x, y: toPos.y - this.height * 0.10, dir: attackDir, t: -dur * 0.85, dur: 0.36 });
    } else if (toPos) {
      this.bursts.push({ kind: "melee", x: toPos.x, y: toPos.y - this.height * 0.10, dir: attackDir, t: -0.09, dur: 0.28 });
    }

    if (target && toPos) {
      const tAnim = this.ensureAnim(target.key);
      tAnim.hitDur = 0.32;
      tAnim.hitT = 0.32;
      tAnim.recoilDir = attackDir;

      if ((act.dmg ?? 0) > 0) {
        const label = act.killedAll
          ? `-${act.dmg} VERNICHTET!`
          : act.isCritOrKill
            ? `KRIT! -${act.dmg}`
            : `-${act.dmg}`;
        this.floaters.push({
          text: label,
          color: act.isCritOrKill ? "#fde047" : "#f87171",
          x: toPos.x,
          y: toPos.y - this.height * 0.19,
          t: 0,
          dur: 1.05,
          big: Boolean(act.isCritOrKill),
        });
      }
    }

    if (act.isCritOrKill && !this.reducedMotion) {
      this.shakeT = 0.20;
      this.shakeAmp = 4.5;
    }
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
    if (this.heroCastT > 0) this.heroCastT = Math.max(0, this.heroCastT - dt);
    if (this.enemyHeroCastT > 0) this.enemyHeroCastT = Math.max(0, this.enemyHeroCastT - dt);
    if (this.shakeT > 0) this.shakeT = Math.max(0, this.shakeT - dt);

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
          const p = this.gridToScreen(colF + 0.5, rowF + 0.55);
          this.spawnDust(p.x, p.y, 1);
        }
        if (a.move.t >= a.move.dur) a.move = null;
      }
      if (a.attack) {
        a.attack.t += dt;
        if (a.attack.t >= a.attack.dur) a.attack = null;
      }
      if (a.hitT > 0) {
        a.hitT = Math.max(0, a.hitT - dt);
      }
      if (!a.move && !a.attack && a.hitT <= 0) {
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
    for (let i = this.bursts.length - 1; i >= 0; i--) {
      this.bursts[i].t += dt;
      if (this.bursts[i].t >= this.bursts[i].dur) this.bursts.splice(i, 1);
    }
    for (let i = this.floaters.length - 1; i >= 0; i--) {
      this.floaters[i].t += dt;
      if (this.floaters[i].t >= this.floaters[i].dur) this.floaters.splice(i, 1);
    }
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

    const bg = loadImg(backdropForTerrain(this.terrain, this.isSiege));
    if (bg) {
      const scale = Math.max(W / bg.naturalWidth, H / bg.naturalHeight);
      const dw = bg.naturalWidth * scale;
      const dh = bg.naturalHeight * scale;
      ctx.drawImage(bg, (W - dw) / 2, (H - dh) * 0.42, dw, dh);
    } else {
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, "#141822");
      g.addColorStop(0.5, "#1f271e");
      g.addColorStop(1, "#12100d");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
    }

    const vig = ctx.createRadialGradient(W * 0.5, H * 0.52, H * 0.22, W * 0.5, H * 0.52, Math.max(W, H) * 0.72);
    vig.addColorStop(0, "rgba(0, 0, 0, 0)");
    vig.addColorStop(1, "rgba(6, 5, 8, 0.52)");
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, W, H);

    this.renderGrid(ctx, now);
    this.renderDust(ctx);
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
        sortY = this.gridToScreen(colF + 0.5, rowF + 0.55).y;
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
    this.renderFloaters(ctx);

    ctx.restore();
    this.onFrameProject?.(projected);
  }

  private renderGrid(ctx: CanvasRenderingContext2D, now: number): void {
    const pulse = 0.65 + 0.35 * Math.sin(now / 260);
    for (let row = 0; row < ARENA_ROWS; row++) {
      for (let col = 0; col < ARENA_COLS; col++) {
        const tl = this.gridToScreen(col, row);
        const tr = this.gridToScreen(col + 1, row);
        const br = this.gridToScreen(col + 1, row + 1);
        const bl = this.gridToScreen(col, row + 1);

        const key = `${col},${row}`;
        const isReach = this.reachable.has(key);
        const isHover = this.hoverCell?.x === col && this.hoverCell?.y === row;

        ctx.beginPath();
        ctx.moveTo(tl.x, tl.y);
        ctx.lineTo(tr.x, tr.y);
        ctx.lineTo(br.x, br.y);
        ctx.lineTo(bl.x, bl.y);
        ctx.closePath();

        if (isHover) {
          const m = this.hoverCell!.mode;
          ctx.fillStyle =
            m === "attack"
              ? "rgba(220, 48, 56, 0.34)"
              : m === "spell"
                ? "rgba(56, 189, 248, 0.34)"
                : "rgba(250, 204, 21, 0.28)";
          ctx.fill();
          ctx.strokeStyle =
            m === "attack"
              ? "rgba(254, 140, 140, 0.95)"
              : m === "spell"
                ? "rgba(125, 211, 252, 0.95)"
                : "rgba(254, 240, 138, 0.95)";
          ctx.lineWidth = 2.2;
          ctx.stroke();
        } else if (isReach) {
          ctx.fillStyle = `rgba(232, 192, 98, ${(0.16 + 0.06 * pulse).toFixed(3)})`;
          ctx.fill();
          ctx.strokeStyle = "rgba(238, 204, 124, 0.45)";
          ctx.lineWidth = 1.25;
          ctx.stroke();
        } else {
          ctx.fillStyle = (col + row) % 2 === 0 ? "rgba(10, 10, 12, 0.07)" : "rgba(10, 10, 12, 0.13)";
          ctx.fill();
          ctx.strokeStyle = "rgba(224, 196, 136, 0.15)";
          ctx.lineWidth = 1;
          ctx.stroke();
        }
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
    const img = loadImg(side === 0 ? "game/hero-red.png" : "game/hero-blue.png");
    const castT = side === 0 ? this.heroCastT : this.enemyHeroCastT;
    const pos = this.gridToScreen(side === 0 ? -0.78 : ARENA_COLS + 0.78, 2.35);
    const drawH = this.height * 0.265;
    const drawW = img ? drawH * (img.naturalWidth / Math.max(1, img.naturalHeight)) : drawH * 0.85;
    const castPhase = castT > 0 ? Math.sin((castT / 0.62) * Math.PI) : 0;
    const surgeX = (side === 0 ? 1 : -1) * castPhase * 14;
    const castLean = (side === 0 ? 1 : -1) * castPhase * 0.032;
    const groundX = pos.x + surgeX;
    const groundY = pos.y;

    ctx.save();
    // Ground contact shadow locked directly under the hooves
    ctx.fillStyle = "rgba(0, 0, 0, 0.28)";
    ctx.beginPath();
    ctx.ellipse(groundX, groundY + 1, drawW * 0.42, drawH * 0.095, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(0, 0, 0, 0.58)";
    ctx.beginPath();
    ctx.ellipse(groundX, groundY, drawW * 0.31, drawH * 0.068, 0, 0, Math.PI * 2);
    ctx.fill();

    if (castT > 0) {
      const rg = ctx.createRadialGradient(groundX, groundY - drawH * 0.42, 8, groundX, groundY - drawH * 0.42, drawH * 0.62);
      rg.addColorStop(0, `rgba(96, 198, 255, ${(0.52 * castPhase).toFixed(2)})`);
      rg.addColorStop(1, "rgba(96, 198, 255, 0)");
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.arc(groundX, groundY - drawH * 0.42, drawH * 0.62, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = `rgba(125, 211, 252, ${(0.85 * castPhase).toFixed(2)})`;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.ellipse(groundX, groundY, drawW * 0.42, drawH * 0.10, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    if (img) {
      const footAnchorY = getSpriteFootAnchorY(img);
      const s = this.reducedMotion ? 0 : Math.sin(now / 580 + side * 2.1);
      const breathY = 1 + s * 0.010;
      const breathX = 1 - s * 0.005;
      ctx.translate(groundX, groundY);
      if (castLean !== 0) ctx.rotate(castLean);
      // hero-red.png faces left (-1), hero-blue.png faces right (+1) -> scale(-1, 1) faces both toward arena center
      ctx.scale(-breathX, breathY);
      ctx.drawImage(img, -drawW * 0.5, -drawH * footAnchorY, drawW, drawH);
    }
    ctx.restore();
  }

  private renderProp(ctx: CanvasRenderingContext2D, p: CombatPropSync): void {
    const c = this.cellCenter(p.col, p.row);
    const size = this.height * 0.135 * c.scale;

    ctx.fillStyle = "rgba(0, 0, 0, 0.28)";
    ctx.beginPath();
    ctx.ellipse(c.x, c.y + 1, size * 0.42, size * 0.14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(0, 0, 0, 0.55)";
    ctx.beginPath();
    ctx.ellipse(c.x, c.y, size * 0.32, size * 0.10, 0, 0, Math.PI * 2);
    ctx.fill();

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
      const dw = size * (img.naturalWidth / Math.max(1, img.naturalHeight));
      const footAnchorY = getSpriteFootAnchorY(img);
      ctx.drawImage(img, c.x - dw * 0.5, c.y - size * footAnchorY, dw, size);
    }
  }

  private renderDyingUnit(ctx: CanvasRenderingContext2D, d: DyingUnit): void {
    const c = this.cellCenter(d.col, d.row);
    const u = Math.min(1, d.t / Math.max(0.01, d.dur));
    const ease = 1 - Math.pow(1 - u, 2);
    const img = loadImg(`game/${d.unitId}.webp`);
    if (!img) return;

    const unitScale = UNIT_SCALE[d.unitId] ?? 1.0;
    const drawH = this.height * 0.225 * c.scale * unitScale;
    const drawW = drawH * (img.naturalWidth / Math.max(1, img.naturalHeight));
    const footAnchorY = getSpriteFootAnchorY(img);

    const desiredFacing: 1 | -1 = d.side === 0 ? 1 : -1;
    const nativeFacing: 1 | -1 = NATIVE_FACING[d.unitId] ?? 1;
    const flipX = desiredFacing === nativeFacing ? 1 : -1;
    const fallDir = d.side === 0 ? -1 : 1;

    ctx.save();
    ctx.globalAlpha = Math.max(0, 1 - Math.pow(u, 1.4));
    ctx.fillStyle = "rgba(0, 0, 0, 0.45)";
    ctx.beginPath();
    ctx.ellipse(c.x, c.y, drawW * (0.34 + ease * 0.14), drawH * 0.075, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.translate(c.x, c.y + ease * 4);
    ctx.rotate(fallDir * ease * 1.12);
    ctx.scale(flipX, 1 - ease * 0.18);
    ctx.drawImage(img, -drawW * 0.5, -drawH * footAnchorY, drawW, drawH);
    ctx.restore();
  }

  private renderUnit(ctx: CanvasRenderingContext2D, u: CombatUnitSync, now: number): UnitScreenPos {
    const isActive = u.key === this.activeKey;
    const anim = this.unitAnims.get(u.key);
    const phase = (u.col * 1.7 + u.row * 2.3) % 6.28;

    // 1. Grounded position (with smooth walk interpolation if moving)
    let basePos = this.cellCenter(u.col, u.row);
    let stepLift = 0;
    let leanRad = 0;
    let moveFacing: 1 | -1 | null = null;
    let isMoving = false;

    if (anim?.move) {
      isMoving = true;
      const mu = Math.min(1, anim.move.t / Math.max(0.01, anim.move.dur));
      const ease = mu < 0.5 ? 2 * mu * mu : 1 - Math.pow(-2 * mu + 2, 2) / 2;
      const colF = anim.move.fromCol + (anim.move.toCol - anim.move.fromCol) * ease;
      const rowF = anim.move.fromRow + (anim.move.toRow - anim.move.fromRow) * ease;
      basePos = this.gridToScreen(colF + 0.5, rowF + 0.55);

      const dist = Math.hypot(anim.move.toCol - anim.move.fromCol, anim.move.toRow - anim.move.fromRow);
      const steps = Math.max(2, Math.round(dist * 2));
      if (!this.reducedMotion) {
        // Weighty, grounded stride cadence (max 2.8px, zero pogo-hopping)
        stepLift = Math.abs(Math.sin(mu * steps * Math.PI)) * 2.8;
        const dirSign = anim.move.toCol >= anim.move.fromCol ? 1 : -1;
        leanRad += dirSign * 0.045;
      }
      if (Math.abs(anim.move.toCol - anim.move.fromCol) > 0.05) {
        moveFacing = anim.move.toCol >= anim.move.fromCol ? 1 : -1;
      }
    }

    // 2. Grounded Attack (3-beat melee lunge OR ranged brace) & Hit Recoil
    let ox = 0;
    let oy = 0;
    let braceScaleX = 1;
    let braceScaleY = 1;

    if (anim?.attack) {
      const au = Math.min(1, anim.attack.t / Math.max(0.01, anim.attack.dur));
      const dirSign = anim.attack.dx >= 0 ? 1 : -1;
      if (anim.attack.kind === "melee") {
        // Beat 1 (0..0.22): grounded wind-up pull back
        // Beat 2 (0.22..0.52): fast decisive lunge along ground plane
        // Beat 3 (0.52..1.00): smooth grounded settle back to tile
        if (au < 0.22) {
          const w = Math.sin((au / 0.22) * Math.PI * 0.5);
          ox -= dirSign * 7 * w;
          leanRad -= dirSign * 0.055 * w;
        } else if (au < 0.52) {
          const l = (au - 0.22) / 0.30;
          const easeOut = 1 - Math.pow(1 - l, 2.5);
          ox += -dirSign * 7 * (1 - easeOut) + anim.attack.dx * easeOut;
          oy += anim.attack.dy * easeOut;
          leanRad += dirSign * 0.085 * easeOut;
        } else {
          const r = (au - 0.52) / 0.48;
          const easeInOut = r < 0.5 ? 2 * r * r : 1 - Math.pow(-2 * r + 2, 2) / 2;
          const rem = 1 - easeInOut;
          ox += anim.attack.dx * rem;
          oy += anim.attack.dy * rem;
          leanRad += dirSign * 0.085 * rem;
        }
      } else {
        // Ranged / Ability: grounded draw/brace -> crisp release -> settle
        if (au < 0.38) {
          const b = Math.sin((au / 0.38) * Math.PI * 0.5);
          ox -= dirSign * 5 * b;
          braceScaleX = 1 + 0.025 * b;
          braceScaleY = 1 - 0.015 * b;
          leanRad -= dirSign * 0.025 * b;
        } else {
          const r = (au - 0.38) / 0.62;
          const follow = Math.sin(r * Math.PI) * (1 - r);
          ox += dirSign * 4 * follow;
          leanRad += dirSign * 0.02 * follow;
        }
      }
    }

    let isHitFlash = false;
    if (anim && anim.hitT > 0) {
      const hu = anim.hitT / Math.max(0.01, anim.hitDur); // 1 -> 0
      const kick = Math.sin(Math.min(1, (1 - hu) * 2.4) * Math.PI * 0.5) * hu;
      ox += anim.recoilDir * 13 * kick;
      leanRad += anim.recoilDir * 0.065 * kick;
      isHitFlash = hu > 0.35;
    }

    const x = basePos.x + ox;
    const y = basePos.y + oy;
    const unitScale = UNIT_SCALE[u.unitId] ?? 1.0;
    const drawH = this.height * 0.225 * basePos.scale * unitScale;
    const img = loadImg(`game/${u.unitId}.webp`);
    const drawW = img ? drawH * (img.naturalWidth / Math.max(1, img.naturalHeight)) : drawH * 0.8;

    // Active-turn gold ring locked directly at the feet on the floor plane
    if (isActive) {
      const pulse = 0.72 + 0.28 * Math.sin(now / 210);
      ctx.save();
      ctx.strokeStyle = `rgba(250, 204, 21, ${pulse.toFixed(2)})`;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.ellipse(x, y, drawW * 0.38, drawH * 0.09, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = `rgba(250, 204, 21, ${(0.14 * pulse).toFixed(2)})`;
      ctx.fill();
      ctx.restore();
    }

    ctx.save();
    // Two-stage contact shadow centered directly under the boots/hooves/paws (0px gap!)
    ctx.fillStyle = "rgba(0, 0, 0, 0.26)";
    ctx.beginPath();
    ctx.ellipse(x, y + 1, drawW * 0.39, drawH * 0.088, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(0, 0, 0, 0.58)";
    ctx.beginPath();
    ctx.ellipse(x, y, drawW * 0.31, drawH * 0.066, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = u.side === 0 ? "rgba(56, 189, 248, 0.45)" : "rgba(248, 113, 113, 0.48)";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(x, y, drawW * 0.33, drawH * 0.072, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Bottom-anchored idle breathing: feet stay 100% locked to (x, y), ZERO vertical float!
    const s = this.reducedMotion || isMoving ? 0 : Math.sin(now / 520 + phase);
    const breathY = (1 + s * 0.012) * braceScaleY;
    const breathX = (1 - s * 0.006) * braceScaleX;

    const desiredFacing: 1 | -1 = moveFacing ?? (u.side === 0 ? 1 : -1);
    const nativeFacing: 1 | -1 = NATIVE_FACING[u.unitId] ?? 1;
    const flipX = desiredFacing === nativeFacing ? 1 : -1;

    ctx.translate(x, y - stepLift);
    if (leanRad !== 0) ctx.rotate(leanRad);
    ctx.scale(flipX * breathX, breathY);
    if (img) {
      const footAnchorY = getSpriteFootAnchorY(img);
      if (isHitFlash) {
        ctx.filter = "brightness(1.85) saturate(1.25)";
      }
      ctx.drawImage(img, -drawW * 0.5, -drawH * footAnchorY, drawW, drawH);
      ctx.filter = "none";
    }
    ctx.restore();

    return {
      key: u.key,
      x,
      y: y - drawH * 0.93,
      visible: true,
    };
  }

  private renderProjectiles(ctx: CanvasRenderingContext2D): void {
    for (const p of this.projectiles) {
      const u = Math.max(0, Math.min(1, p.t / p.dur));
      const x = p.sx + (p.tx - p.sx) * u;
      const arc = p.kind === "arrow" ? -Math.sin(u * Math.PI) * 54 : p.kind === "fireball" ? -Math.sin(u * Math.PI) * 24 : 0;
      const y = p.sy + (p.ty - p.sy) * u + arc;

      ctx.save();
      if (p.kind === "lightning") {
        const segs = 7;
        ctx.strokeStyle = "#38bdf8";
        ctx.lineWidth = 5;
        ctx.shadowColor = "#38bdf8";
        ctx.shadowBlur = 14;
        ctx.beginPath();
        ctx.moveTo(p.sx, p.sy);
        for (let i = 1; i < segs; i++) {
          const f = i / segs;
          const jitter = (i % 2 === 0 ? 1 : -1) * 14 * Math.sin(u * 20 + i * 3);
          ctx.lineTo(p.sx + (p.tx - p.sx) * f, p.sy + (p.ty - p.sy) * f + jitter);
        }
        ctx.lineTo(p.tx, p.ty);
        ctx.stroke();
        ctx.strokeStyle = "#f0f9ff";
        ctx.lineWidth = 2;
        ctx.stroke();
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
        const uPrev = Math.max(0, u - 0.05);
        const px = p.sx + (p.tx - p.sx) * uPrev;
        const py = p.sy + (p.ty - p.sy) * uPrev - Math.sin(uPrev * Math.PI) * 54;
        const ang = Math.atan2(y - py, x - px);

        ctx.strokeStyle = "rgba(186, 230, 253, 0.45)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(px - Math.cos(ang) * 18, py - Math.sin(ang) * 18);
        ctx.lineTo(x, y);
        ctx.stroke();

        ctx.translate(x, y);
        ctx.rotate(ang);
        ctx.strokeStyle = "#d6b37c";
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(-18, 0);
        ctx.lineTo(12, 0);
        ctx.stroke();
        ctx.strokeStyle = "#e2e8f0";
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(-16, 0);
        ctx.lineTo(-22, -4);
        ctx.moveTo(-16, 0);
        ctx.lineTo(-22, 4);
        ctx.stroke();
        ctx.fillStyle = "#7dd3fc";
        ctx.beginPath();
        ctx.moveTo(18, 0);
        ctx.lineTo(9, -4);
        ctx.lineTo(9, 4);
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
        // Sharp curved weapon slash arc across the target
        ctx.translate(b.x, b.y);
        ctx.scale(b.dir, 1);
        const sweepStart = -1.15 + u * 0.55;
        const sweepEnd = sweepStart + 1.55 * (1 - u * 0.35);
        const radius = 34 + u * 16;
        ctx.lineCap = "round";
        ctx.strokeStyle = `rgba(248, 113, 113, ${(alpha * 0.72).toFixed(2)})`;
        ctx.lineWidth = 10 * alpha;
        ctx.beginPath();
        ctx.arc(-10, 0, radius, sweepStart, sweepEnd);
        ctx.stroke();
        ctx.strokeStyle = `rgba(255, 248, 232, ${(alpha * 0.96).toFixed(2)})`;
        ctx.lineWidth = 4.2 * alpha;
        ctx.beginPath();
        ctx.arc(-10, 0, radius, sweepStart + 0.08, sweepEnd - 0.05);
        ctx.stroke();
      } else {
        const r = 14 + u * 48;
        const color =
          b.kind === "fireball"
            ? `rgba(251, 146, 60, ${(alpha * 0.85).toFixed(2)})`
            : b.kind === "lightning"
              ? `rgba(56, 189, 248, ${(alpha * 0.9).toFixed(2)})`
              : b.kind === "psionic"
                ? `rgba(217, 70, 239, ${(alpha * 0.85).toFixed(2)})`
                : `rgba(254, 226, 226, ${(alpha * 0.8).toFixed(2)})`;
        ctx.strokeStyle = color;
        ctx.lineWidth = 3.5 * alpha;
        ctx.beginPath();
        ctx.arc(b.x, b.y, r, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  private renderFloaters(ctx: CanvasRenderingContext2D): void {
    for (const f of this.floaters) {
      const u = Math.max(0, Math.min(1, f.t / f.dur));
      const alpha = u < 0.7 ? 1 : 1 - (u - 0.7) / 0.3;
      const y = f.y - u * 44;
      ctx.save();
      ctx.globalAlpha = Math.max(0, alpha);
      ctx.font = f.big ? "800 20px system-ui, sans-serif" : "700 16px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.lineWidth = 4;
      ctx.strokeStyle = "rgba(8, 6, 10, 0.92)";
      ctx.strokeText(f.text, f.x, y);
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, f.x, y);
      ctx.restore();
    }
  }
}
