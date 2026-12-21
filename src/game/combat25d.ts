import type { GfxQuality } from "./draw";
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
  if (kind === "oil_barrel") return null;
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

interface UnitAnim {
  lungeT: number;
  lungeDx: number;
  lungeDy: number;
  hitFlash: number;
  recoilX: number;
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
  private activeKey: string | null = null;
  private props: CombatPropSync[] = [];
  private reachable: ReadonlyMap<string, number> = new Map();
  private hoverCell: { x: number; y: number; mode: "move" | "attack" | "spell" } | null = null;

  private unitAnims = new Map<string, UnitAnim>();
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

  public syncUnits(units: CombatUnitSync[], activeKey: string | null): void {
    this.units = units;
    this.activeKey = activeKey;
    for (const u of units) {
      loadImg(`game/${u.unitId}.webp`);
    }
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
      if (!actor || actor.side === 0) this.heroCastT = 0.65;
      else this.enemyHeroCastT = 0.65;
    }

    const fromPos =
      act.kind === "spell"
        ? this.gridToScreen(!actor || actor.side === 0 ? -0.55 : ARENA_COLS + 0.55, 2.2)
        : actor
          ? this.cellCenter(actor.col, actor.row)
          : null;
    const toPos = target ? this.cellCenter(target.col, target.row) : null;

    if (actor && toPos && fromPos) {
      const anim = this.unitAnims.get(actor.key) ?? { lungeT: 0, lungeDx: 0, lungeDy: 0, hitFlash: 0, recoilX: 0 };
      const dx = toPos.x - fromPos.x;
      const dy = toPos.y - fromPos.y;
      const dist = Math.max(1, Math.hypot(dx, dy));
      if (act.kind === "melee") {
        anim.lungeT = 0.34;
        anim.lungeDx = (dx / dist) * Math.min(72, dist * 0.45);
        anim.lungeDy = (dy / dist) * Math.min(34, dist * 0.3);
      } else if (act.kind === "ranged" || act.ranged) {
        anim.lungeT = 0.22;
        anim.lungeDx = -(dx / dist) * 14;
        anim.lungeDy = 0;
      }
      this.unitAnims.set(actor.key, anim);
    }

    const isProj = act.kind === "spell" || act.kind === "ranged" || Boolean(act.ranged);
    if (isProj && fromPos && toPos) {
      const pKind = this.resolveProjectileKind(act);
      const dur = pKind === "lightning" ? 0.22 : pKind === "arrow" ? 0.28 : 0.34;
      this.projectiles.push({
        kind: pKind,
        sx: fromPos.x,
        sy: fromPos.y - this.height * 0.11,
        tx: toPos.x,
        ty: toPos.y - this.height * 0.10,
        t: 0,
        dur,
      });
      this.bursts.push({ kind: pKind, x: toPos.x, y: toPos.y - this.height * 0.10, t: -dur * 0.85, dur: 0.36 });
    } else if (toPos) {
      this.bursts.push({ kind: "melee", x: toPos.x, y: toPos.y - this.height * 0.10, t: 0, dur: 0.30 });
    }

    if (target && toPos) {
      const tAnim = this.unitAnims.get(target.key) ?? { lungeT: 0, lungeDx: 0, lungeDy: 0, hitFlash: 0, recoilX: 0 };
      tAnim.hitFlash = 0.32;
      tAnim.recoilX = target.side === 1 ? 16 : -16;
      this.unitAnims.set(target.key, tAnim);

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
      this.shakeT = 0.22;
      this.shakeAmp = 5;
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
      a.lungeT = Math.max(0, a.lungeT - dt);
      a.hitFlash = Math.max(0, a.hitFlash - dt);
      a.recoilX *= Math.exp(-12 * dt);
      if (a.lungeT <= 0 && a.hitFlash <= 0 && Math.abs(a.recoilX) < 0.3) {
        this.unitAnims.delete(k);
      }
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
      const s = (this.shakeT / 0.22) * this.shakeAmp;
      ctx.translate(Math.sin(now * 0.08) * s, Math.cos(now * 0.11) * s * 0.6);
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
    this.renderHeroFlank(ctx, 0, now);
    if (this.hasEnemyHero) {
      this.renderHeroFlank(ctx, 1, now);
    }

    const projected: UnitScreenPos[] = [];
    for (let row = 0; row < ARENA_ROWS; row++) {
      for (const p of this.props) {
        if (!p.intact || p.row !== row) continue;
        this.renderProp(ctx, p);
      }
      for (const u of this.units) {
        if (!u.alive || u.row !== row) continue;
        const pos = this.renderUnit(ctx, u, now);
        projected.push(pos);
      }
    }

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

  private renderHeroFlank(ctx: CanvasRenderingContext2D, side: 0 | 1, now: number): void {
    const img = loadImg(side === 0 ? "game/hero-red.png" : "game/hero-blue.png");
    const castT = side === 0 ? this.heroCastT : this.enemyHeroCastT;
    const pos = this.gridToScreen(side === 0 ? -0.78 : ARENA_COLS + 0.78, 2.35);
    const drawH = this.height * 0.265;
    const drawW = img ? drawH * (img.naturalWidth / Math.max(1, img.naturalHeight)) : drawH * 0.85;
    const bob = this.reducedMotion ? 0 : Math.sin(now / 620 + side * 2.1) * 2.2;
    const surgeX = castT > 0 ? (side === 0 ? 1 : -1) * Math.sin((castT / 0.65) * Math.PI) * 18 : 0;

    ctx.save();
    ctx.fillStyle = "rgba(0, 0, 0, 0.55)";
    ctx.beginPath();
    ctx.ellipse(pos.x + surgeX, pos.y + 4, drawW * 0.36, drawH * 0.085, 0, 0, Math.PI * 2);
    ctx.fill();

    if (castT > 0) {
      const a = Math.sin((castT / 0.65) * Math.PI);
      const rg = ctx.createRadialGradient(pos.x + surgeX, pos.y - drawH * 0.45, 8, pos.x + surgeX, pos.y - drawH * 0.45, drawH * 0.65);
      rg.addColorStop(0, `rgba(96, 198, 255, ${(0.55 * a).toFixed(2)})`);
      rg.addColorStop(1, "rgba(96, 198, 255, 0)");
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.arc(pos.x + surgeX, pos.y - drawH * 0.45, drawH * 0.65, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = `rgba(125, 211, 252, ${(0.85 * a).toFixed(2)})`;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.ellipse(pos.x + surgeX, pos.y + 2, drawW * 0.44, drawH * 0.12, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    if (img) {
      ctx.translate(pos.x + surgeX, pos.y + bob);
      ctx.scale(-1, 1);
      ctx.drawImage(img, -drawW * 0.5, -drawH * 0.92, drawW, drawH);
    }
    ctx.restore();
  }

  private renderProp(ctx: CanvasRenderingContext2D, p: CombatPropSync): void {
    const c = this.cellCenter(p.col, p.row);
    const size = this.height * 0.13 * c.scale;

    ctx.fillStyle = "rgba(0, 0, 0, 0.48)";
    ctx.beginPath();
    ctx.ellipse(c.x, c.y + 2, size * 0.38, size * 0.14, 0, 0, Math.PI * 2);
    ctx.fill();

    if (p.kind === "oil_barrel") {
      ctx.save();
      ctx.translate(c.x, c.y);
      const w = size * 0.46;
      const h = size * 0.62;
      const wood = ctx.createLinearGradient(-w / 2, -h, w / 2, 0);
      wood.addColorStop(0, "#4a3321");
      wood.addColorStop(0.5, "#6b4a2f");
      wood.addColorStop(1, "#2f1f14");
      ctx.fillStyle = wood;
      ctx.beginPath();
      ctx.ellipse(0, -h * 0.5, w * 0.56, h * 0.52, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#1c1410";
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.strokeStyle = "#7c8594";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-w * 0.52, -h * 0.72);
      ctx.lineTo(w * 0.52, -h * 0.72);
      ctx.moveTo(-w * 0.52, -h * 0.28);
      ctx.lineTo(w * 0.52, -h * 0.28);
      ctx.stroke();
      ctx.fillStyle = "#f59e0b";
      ctx.beginPath();
      ctx.arc(0, -h * 0.5, 4.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return;
    }

    const rel = propSpriteRel(p.kind);
    const img = rel ? loadImg(rel) : null;
    if (img) {
      const dw = size * (img.naturalWidth / Math.max(1, img.naturalHeight));
      ctx.drawImage(img, c.x - dw * 0.5, c.y - size * 0.88, dw, size);
    }
  }

  private renderUnit(ctx: CanvasRenderingContext2D, u: CombatUnitSync, now: number): UnitScreenPos {
    const c = this.cellCenter(u.col, u.row);
    const isActive = u.key === this.activeKey;
    const anim = this.unitAnims.get(u.key);
    const phase = (u.col * 1.7 + u.row * 2.3) % 6.28;

    let ox = 0;
    let oy = 0;
    if (anim) {
      if (anim.lungeT > 0) {
        const p = Math.sin((anim.lungeT / 0.34) * Math.PI);
        ox += anim.lungeDx * p;
        oy += anim.lungeDy * p;
      }
      ox += anim.recoilX;
    }

    const x = c.x + ox;
    const y = c.y + oy;
    const unitScale = UNIT_SCALE[u.unitId] ?? 1.0;
    const drawH = this.height * 0.225 * c.scale * unitScale;
    const img = loadImg(`game/${u.unitId}.webp`);
    const drawW = img ? drawH * (img.naturalWidth / Math.max(1, img.naturalHeight)) : drawH * 0.8;

    if (isActive) {
      const pulse = 0.72 + 0.28 * Math.sin(now / 210);
      ctx.save();
      ctx.strokeStyle = `rgba(250, 204, 21, ${pulse.toFixed(2)})`;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.ellipse(x, y + 3, drawW * 0.38, drawH * 0.10, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = `rgba(250, 204, 21, ${(0.14 * pulse).toFixed(2)})`;
      ctx.fill();
      ctx.restore();
    }

    ctx.save();
    ctx.fillStyle = "rgba(0, 0, 0, 0.56)";
    ctx.beginPath();
    ctx.ellipse(x, y + 3, drawW * 0.34, drawH * 0.085, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = u.side === 0 ? "rgba(56, 189, 248, 0.45)" : "rgba(248, 113, 113, 0.48)";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(x, y + 3, drawW * 0.34, drawH * 0.085, 0, 0, Math.PI * 2);
    ctx.stroke();

    const breath = this.reducedMotion ? 1 : 1 + Math.sin(now / 480 + phase) * 0.016;
    const desiredFacing: 1 | -1 = u.side === 0 ? 1 : -1;
    const nativeFacing: 1 | -1 = NATIVE_FACING[u.unitId] ?? 1;
    const flipX = desiredFacing === nativeFacing ? 1 : -1;

    ctx.translate(x, y);
    ctx.scale(flipX, breath);
    if (img) {
      if (anim && anim.hitFlash > 0) {
        ctx.filter = "brightness(1.85) saturate(1.3)";
      }
      ctx.drawImage(img, -drawW * 0.5, -drawH * 0.91, drawW, drawH);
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
      const arc = p.kind === "arrow" ? -Math.sin(u * Math.PI) * 58 : p.kind === "fireball" ? -Math.sin(u * Math.PI) * 26 : 0;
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
        const tailY = p.sy + (p.ty - p.sy) * Math.max(0, u - 0.16) - Math.sin(Math.max(0, u - 0.16) * Math.PI) * 26;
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
        const py = p.sy + (p.ty - p.sy) * uPrev - Math.sin(uPrev * Math.PI) * 58;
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
      const r = 14 + u * 48;
      ctx.save();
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
