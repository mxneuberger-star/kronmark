// 2.5D Zero-GC Combat Physics Engine for Kronmark
// - Ballistic projectile arcs with real gravity, velocity-aligned rotation & altitude ground shadows
// - Pre-allocated 96-slot Rigid-Body Debris & Fragment Pool (gravity, floor bounce, friction, spin)
// - Radial Shockwaves that physically push active debris, sparks & ambient ash particles
// - Adaptive quality tiers ("ultra" | "high" | "perf") for rock-solid 60 FPS

export type PhysicsQuality = "ultra" | "high" | "perf";
export type DebrisKind = "wood" | "metal" | "ember" | "spark" | "slag";

interface DebrisBody {
  active: boolean;
  x: number;
  y: number;
  z: number; // height above arena floor (px)
  vx: number;
  vy: number;
  vz: number;
  angle: number;
  spin: number;
  size: number;
  bounce: number;
  bounces: number;
  friction: number;
  life: number;
  maxLife: number;
  color: string;
  kind: DebrisKind;
}

interface BallisticArc {
  active: boolean;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  gravity: number;
  life: number;
  maxLife: number;
  color: string;
  glow: string;
  kind: "arrow" | "flask" | "bolt";
  onImpactBurst: DebrisKind;
}

interface Shockwave {
  active: boolean;
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  speed: number;
  force: number;
  color: string;
  life: number;
  maxLife: number;
}

interface AmbientMote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  color: string;
}

const MAX_DEBRIS = 48;
const FIXED_DT = 1 / 60;
const MAX_ARCS = 12;
const MAX_WAVES = 8;
const MAX_HALOS = 24;
const MAX_MOTES = 36;

type HaloTone = "amber" | "cyan" | "psy" | "crimson";

interface LightHalo {
  active: boolean;
  x: number;
  y: number;
  radius: number;
  tone: HaloTone;
  life: number;
  maxLife: number;
}

const HALO_SPRITES: Partial<Record<HaloTone, HTMLCanvasElement>> = {};
function getHaloSprite(tone: HaloTone): HTMLCanvasElement | null {
  if (typeof document === "undefined") return null;
  let c = HALO_SPRITES[tone];
  if (c) return c;
  c = document.createElement("canvas");
  c.width = 64;
  c.height = 64;
  const gctx = c.getContext("2d");
  if (!gctx) return null;
  const stops: Record<HaloTone, [string, string]> = {
    amber: ["rgba(255, 210, 130, 0.85)", "rgba(249, 115, 22, 0.28)"],
    cyan: ["rgba(180, 245, 255, 0.85)", "rgba(56, 189, 248, 0.30)"],
    psy: ["rgba(240, 190, 255, 0.85)", "rgba(192, 68, 255, 0.30)"],
    crimson: ["rgba(255, 168, 178, 0.82)", "rgba(239, 68, 68, 0.30)"],
  };
  const [inner, mid] = stops[tone];
  const gr = gctx.createRadialGradient(32, 32, 2, 32, 32, 32);
  gr.addColorStop(0, inner);
  gr.addColorStop(0.42, mid);
  gr.addColorStop(1, "rgba(0, 0, 0, 0)");
  gctx.fillStyle = gr;
  gctx.fillRect(0, 0, 64, 64);
  HALO_SPRITES[tone] = c;
  return c;
}

function classifyHaloTone(color: string): HaloTone {
  const c = color.toLowerCase();
  if (c.includes("38bdf8") || c.includes("22d3ee") || c.includes("06b6d4")) return "cyan";
  if (c.includes("e879f9") || c.includes("d946ef") || c.includes("a855f7") || c.includes("c026d3")) return "psy";
  if (c.includes("ef4444") || c.includes("f43f5e") || c.includes("dc2626")) return "crimson";
  return "amber";
}
const GRAVITY = 860; // px/s^2

export class ArenaPhysics25D {
  private debris: DebrisBody[] = [];
  private arcs: BallisticArc[] = [];
  private waves: Shockwave[] = [];
  private halos: LightHalo[] = [];
  private haloCursor = 0;
  private motes: AmbientMote[] = [];
  private debrisCursor = 0;
  private width = 640;
  private height = 232;
  private quality: PhysicsQuality = "ultra";
  private reducedMotion = false;
  private windPhase = 0;
  private slowmoRemaining = 0;
  private hitstopRemaining = 0;
  private flashRemaining = 0;
  private flashDuration = 0.06;
  private flashColor = "#fff4e0";
  private fpsSum = 0;
  private fpsSamples = 0;
  private lowFpsWindows = 0;
  private onPerfDrop: ((avgFps: number) => void) | null = null;

  constructor(width = 640, height = 232) {
    this.width = width;
    this.height = height;
    for (let i = 0; i < MAX_DEBRIS; i++) {
      this.debris.push({
        active: false,
        x: 0,
        y: 0,
        z: 0,
        vx: 0,
        vy: 0,
        vz: 0,
        angle: 0,
        spin: 0,
        size: 3,
        bounce: 0.34,
        bounces: 0,
        friction: 0.78,
        life: 0,
        maxLife: 1,
        color: "#f97316",
        kind: "ember",
      });
    }
    for (let i = 0; i < MAX_ARCS; i++) {
      this.arcs.push({
        active: false,
        x: 0,
        y: 0,
        z: 0,
        vx: 0,
        vy: 0,
        vz: 0,
        gravity: GRAVITY,
        life: 0,
        maxLife: 0.4,
        color: "#fbbf24",
        glow: "rgba(251,191,36,0.45)",
        kind: "arrow",
        onImpactBurst: "spark",
      });
    }
    for (let i = 0; i < MAX_WAVES; i++) {
      this.waves.push({
        active: false,
        x: 0,
        y: 0,
        radius: 0,
        maxRadius: 90,
        speed: 320,
        force: 220,
        color: "#f97316",
        life: 0,
        maxLife: 0.35,
      });
    }
    for (let i = 0; i < MAX_HALOS; i++) {
      this.halos.push({
        active: false,
        x: 0,
        y: 0,
        radius: 48,
        tone: "amber",
        life: 0,
        maxLife: 0.42,
      });
    }
    for (let i = 0; i < MAX_MOTES; i++) {
      this.motes.push({
        x: ((i * 73) % width),
        y: 28 + ((i * 41) % (height - 44)),
        vx: -8 - (i % 7) * 2.2,
        vy: -3 - (i % 5) * 1.1,
        size: 1.1 + (i % 3) * 0.65,
        alpha: 0.22 + (i % 4) * 0.12,
        color: i % 5 === 0 ? "#c084fc" : i % 3 === 0 ? "#f97316" : "#d4a24c",
      });
    }
  }

  setConfig(quality: PhysicsQuality, reducedMotion: boolean): void {
    this.quality = quality;
    this.reducedMotion = reducedMotion;
  }

  clear(): void {
    for (const d of this.debris) d.active = false;
    for (const a of this.arcs) a.active = false;
    for (const h of this.halos) h.active = false;
    for (const w of this.waves) w.active = false;
  }

  private budgetScale(): number {
    if (this.reducedMotion) return 0;
    return this.quality === "ultra" ? 1 : this.quality === "high" ? 0.62 : 0.28;
  }

  spawnDebrisBurst(
    x: number,
    y: number,
    count: number,
    kind: DebrisKind,
    dirX = 0,
    power = 1,
  ): void {
    const scale = this.budgetScale();
    if (scale <= 0) return;
    const n = Math.max(2, Math.round(count * scale));
    const palette: Record<DebrisKind, readonly string[]> = {
      wood: ["#92400e", "#b45309", "#78350f", "#d97706"],
      metal: ["#e2e8f0", "#94a3b8", "#fbbf24", "#cbd5e1"],
      ember: ["#fb923c", "#f97316", "#fde047", "#ef4444"],
      spark: ["#38bdf8", "#e0f2fe", "#c084fc", "#facc15"],
      slag: ["#7f1d1d", "#991b1b", "#451a03", "#dc2626"],
    };
    const colors = palette[kind];

    const cap = this.quality === "ultra" ? 48 : this.quality === "high" ? 24 : 8;
    for (let i = 0; i < Math.min(n, cap); i++) {
      const slot = this.debris[this.debrisCursor];
      this.debrisCursor = (this.debrisCursor + 1) % cap;

      const spread = (Math.random() - 0.5) * 2.2;
      const baseSpeed = (85 + Math.random() * 170) * power;
      slot.active = true;
      slot.x = x + (Math.random() - 0.5) * 14;
      slot.y = y + (Math.random() - 0.5) * 8;
      slot.z = 6 + Math.random() * 18;
      slot.vx = dirX * baseSpeed * 0.75 + Math.cos(spread * Math.PI) * baseSpeed * 0.7;
      slot.vy = (Math.random() - 0.5) * 65 * power;
      slot.vz = (140 + Math.random() * 195) * power;
      slot.angle = Math.random() * Math.PI * 2;
      slot.spin = (Math.random() - 0.5) * 18;
      slot.size =
        kind === "wood"
          ? 3.2 + Math.random() * 3.4
          : kind === "metal"
          ? 2.4 + Math.random() * 2.6
          : 1.8 + Math.random() * 2.2;
      slot.bounce = kind === "metal" ? 0.40 : kind === "wood" ? 0.30 : 0.24;
      slot.bounces = 0;
      slot.friction = kind === "metal" ? 0.84 : 0.74;
      slot.life = 0;
      slot.maxLife = 0.58 + Math.random() * 0.65;
      slot.color = colors[i % colors.length];
      slot.kind = kind;
    }
  }

  spawnBallisticArc(
    fromX: number,
    fromY: number,
    toX: number,
    toY: number,
    kind: "arrow" | "flask" | "bolt",
    color?: string,
  ): void {
    if (this.reducedMotion) return;
    const slot = this.arcs.find((a) => !a.active) ?? this.arcs[0];
    const dist = Math.hypot(toX - fromX, toY - fromY);
    const duration = Math.max(0.18, Math.min(0.42, dist / 920));
    const g = kind === "flask" ? 1180 : kind === "bolt" ? 420 : 820;

    slot.active = true;
    slot.x = fromX;
    slot.y = fromY;
    slot.z = 18;
    slot.vx = (toX - fromX) / duration;
    slot.vy = (toY - fromY) / duration;
    // Solve z(duration) = 6 => 6 = 18 + vz*T - 0.5*g*T^2
    slot.vz = (6 - 18 + 0.5 * g * duration * duration) / duration;
    slot.gravity = g;
    slot.life = 0;
    slot.maxLife = duration;
    slot.kind = kind;
    slot.color =
      color ??
      (kind === "flask" ? "#f97316" : kind === "bolt" ? "#38bdf8" : "#f6c96a");
    slot.glow =
      kind === "flask"
        ? "rgba(249,115,22,0.5)"
        : kind === "bolt"
        ? "rgba(56,189,248,0.55)"
        : "rgba(246,201,106,0.45)";
    slot.onImpactBurst = kind === "flask" ? "ember" : kind === "bolt" ? "spark" : "metal";
  }

  spawnLightHalo(x: number, y: number, radius = 64, color = "#f97316", maxLife = 0.42): void {
    if (this.reducedMotion) return;
    const slot = this.halos[this.haloCursor];
    this.haloCursor = (this.haloCursor + 1) % this.halos.length;
    slot.active = true;
    slot.x = x;
    slot.y = y;
    slot.radius = this.quality === "perf" ? radius * 0.7 : radius;
    slot.tone = classifyHaloTone(color);
    slot.life = 0;
    slot.maxLife = maxLife;
  }

  spawnShockwave(x: number, y: number, color = "#f97316", maxRadius = 115, force = 260): void {
    if (this.reducedMotion) return;
    this.spawnLightHalo(x, y, maxRadius * 0.88, color, 0.46);
    const slot = this.waves.find((w) => !w.active) ?? this.waves[0];
    slot.active = true;
    slot.x = x;
    slot.y = y;
    slot.radius = 8;
    slot.maxRadius = this.quality === "perf" ? maxRadius * 0.72 : maxRadius;
    slot.speed = maxRadius / 0.34;
    slot.force = force;
    slot.color = color;
    slot.life = 0;
    slot.maxLife = 0.34;

    // Immediate radial physical impulse on nearby debris & ambient motes
    for (const d of this.debris) {
      if (!d.active) continue;
      const dx = d.x - x;
      const dy = d.y - y;
      const dist = Math.hypot(dx, dy) + 12;
      if (dist < maxRadius * 1.45) {
        const push = (force / dist) * 18;
        d.vx += (dx / dist) * push;
        d.vy += (dy / dist) * push * 0.55;
        d.vz += Math.min(180, push * 0.75);
      }
    }
    for (const m of this.motes) {
      const dx = m.x - x;
      const dy = m.y - y;
      const dist = Math.hypot(dx, dy) + 16;
      if (dist < maxRadius * 1.7) {
        const push = (force / dist) * 14;
        m.vx += (dx / dist) * push;
        m.vy += (dy / dist) * push * 0.65;
      }
    }
  }

  /** Pass 19: Expedition-33 Finisher particle slow-motion decay (visual only) */
  triggerFinisherSlowmo(ms = 260) {
    if (this.reducedMotion) return;
    this.slowmoRemaining = Math.max(this.slowmoRemaining, Math.min(400, ms / 1000));
  }

  /** Clair-Obscur impact beat: short freeze-frame hitstop (45–80 ms, visual only) */
  triggerHitstop(ms = 45) {
    if (this.reducedMotion) return;
    this.hitstopRemaining = Math.max(this.hitstopRemaining, Math.min(0.09, ms / 1000));
  }

  /** High-contrast 1–2 frame impact flash overlay (Zero-GC) */
  triggerImpactFlash(color = "#fff4e0", ms = 55) {
    if (this.reducedMotion) return;
    this.flashColor = color;
    this.flashDuration = Math.max(0.025, Math.min(0.14, ms / 1000));
    this.flashRemaining = this.flashDuration;
  }

  /** Pass 19 (@richter): 30-frame 60-FPS budget guard */
  setPerfDropHandler(cb: ((avgFps: number) => void) | null) {
    this.onPerfDrop = cb;
    this.fpsSum = 0;
    this.fpsSamples = 0;
    this.lowFpsWindows = 0;
  }

  stepAndRender(ctx: CanvasRenderingContext2D, dtRaw: number): void {
    if (dtRaw > 0.004 && dtRaw < 0.25 && this.onPerfDrop && this.quality !== "perf") {
      this.fpsSum += 1 / dtRaw;
      this.fpsSamples += 1;
      if (this.fpsSamples >= 30) {
        const avg = this.fpsSum / this.fpsSamples;
        this.fpsSum = 0;
        this.fpsSamples = 0;
        if (avg < 48) {
          this.lowFpsWindows += 1;
          if (this.lowFpsWindows >= 2) {
            this.lowFpsWindows = 0;
            this.onPerfDrop(avg);
          }
        } else {
          this.lowFpsWindows = 0;
        }
      }
    }
    const dtClamped = Math.min(0.033, Math.max(0.001, dtRaw));
    if (this.hitstopRemaining > 0) {
      this.hitstopRemaining = Math.max(0, this.hitstopRemaining - dtClamped);
      dtRaw = 0;
    } else if (this.slowmoRemaining > 0) {
      this.slowmoRemaining = Math.max(0, this.slowmoRemaining - dtClamped);
      dtRaw *= 0.38;
    }
    if (typeof document !== "undefined" && document.hidden) return;
    const dt = dtRaw === 0 ? 0 : Math.min(0.033, Math.max(0.001, dtRaw));
    ctx.clearRect(0, 0, this.width, this.height);
    if (this.reducedMotion) return;

    this.windPhase += dt * 1.4;
    const windX = Math.sin(this.windPhase) * 12;

    // 1. Ambient drifting embers/ash that react physically to shockwaves (Ultra / High, additive glow)
    const moteCount = this.quality === "ultra" ? MAX_MOTES : this.quality === "high" ? 18 : 0;
    ctx.globalCompositeOperation = "lighter";
    for (let i = 0; i < moteCount; i++) {
      const m = this.motes[i];
      // Damped relaxation back toward gentle drift + wind
      m.vx += (windX - 9 - m.vx) * dt * 1.8;
      m.vy += (-5 - m.vy) * dt * 1.8;
      m.x += m.vx * dt;
      m.y += m.vy * dt;
      if (m.x < -8) m.x = this.width + 6;
      if (m.x > this.width + 8) m.x = -6;
      if (m.y < 14) {
        m.y = this.height - 12;
        m.x = (m.x + 97) % this.width;
      }
      if (m.y > this.height - 6) m.y = 22;

      ctx.globalAlpha = m.alpha * 0.45;
      ctx.fillStyle = m.color;
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.size * 2.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = m.alpha;
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.size * 0.85, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";

    // 2. Radial Shockwave Rings (elliptical 2.5D ground projection)
    for (const w of this.waves) {
      if (!w.active) continue;
      w.life += dt;
      w.radius += w.speed * dt;
      if (w.life >= w.maxLife || w.radius >= w.maxRadius) {
        w.active = false;
        continue;
      }
      const p = w.life / w.maxLife;
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.globalAlpha = (1 - p) * 0.72;
      ctx.strokeStyle = w.color;
      ctx.lineWidth = Math.max(1, (1 - p) * 4.8);
      ctx.beginPath();
      ctx.ellipse(w.x, w.y, w.radius, w.radius * 0.42, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 3. Ballistic Projectiles (gravity parabola + altitude ground shadow)
    for (const a of this.arcs) {
      if (!a.active) continue;
      const prevX = a.x;
      const prevY = a.y - a.z;
      a.life += dt;
      a.x += a.vx * dt;
      a.y += a.vy * dt;
      a.vz -= a.gravity * dt;
      a.z = Math.max(0, a.z + a.vz * dt);

      const drawX = a.x;
      const drawY = a.y - a.z;

      // Ground contact shadow projected directly below projectile
      const shadowScale = Math.max(0.35, 1 - a.z / 160);
      ctx.fillStyle = "rgba(0,0,0,0.42)";
      ctx.beginPath();
      ctx.ellipse(a.x, a.y + 4, 6 * shadowScale, 2.2 * shadowScale, 0, 0, Math.PI * 2);
      ctx.fill();

      // Glowing velocity trail
      ctx.save();
      ctx.strokeStyle = a.glow;
      ctx.lineWidth = a.kind === "bolt" ? 4.5 : 3;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(prevX, prevY);
      ctx.lineTo(drawX, drawY);
      ctx.stroke();

      // Projectile body oriented along velocity vector
      const ang = Math.atan2(drawY - prevY, drawX - prevX);
      ctx.translate(drawX, drawY);
      ctx.rotate(ang);
      ctx.fillStyle = a.color;
      if (a.kind === "flask") {
        ctx.beginPath();
        ctx.arc(0, 0, 3.8, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillRect(-7, -1.3, 14, 2.6);
      }
      ctx.restore();

      if (a.life >= a.maxLife || a.z <= 0.5) {
        a.active = false;
        this.spawnDebrisBurst(a.x, a.y, a.kind === "flask" ? 18 : 10, a.onImpactBurst, Math.sign(a.vx), 0.9);
        this.spawnLightHalo(a.x, a.y, a.kind === "flask" ? 78 : 54, a.color, 0.36);
        if (a.kind === "flask" || a.kind === "bolt") {
          this.spawnShockwave(a.x, a.y, a.color, 72, 190);
        }
      }
    }

    // 4. Rigid-Body Debris & Fragment Pool (2.5D gravity + floor bounce + friction + spin)
    for (const d of this.debris) {
      if (!d.active) continue;
      d.life += dt;
      if (d.life >= d.maxLife) {
        d.active = false;
        continue;
      }
      d.vx += windX * 0.25 * dt;
      d.vz -= GRAVITY * dt;
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      d.z += d.vz * dt;
      d.angle += d.spin * dt;

      // Floor collision & bounce damping
      if (d.z <= 0) {
        d.z = 0;
        if (d.bounces < 2 && Math.abs(d.vz) > 36) {
          d.vz = -d.vz * d.bounce;
          d.bounces += 1;
        } else {
          d.vz = 0;
          d.bounces = 2;
        }
        d.vx *= d.friction;
        d.vy *= d.friction;
        d.spin *= 0.72;
      }

      const alpha = Math.max(0, 1 - d.life / d.maxLife);
      // Tiny ground shadow under airborne fragment
      if (d.z > 2 && this.quality !== "perf") {
        ctx.globalAlpha = alpha * 0.35;
        ctx.fillStyle = "#000";
        ctx.beginPath();
        ctx.ellipse(d.x, d.y + 2, d.size * 0.7, d.size * 0.28, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(d.x, d.y - d.z);
      ctx.rotate(d.angle);
      ctx.fillStyle = d.color;
      if (d.kind === "wood" || d.kind === "metal") {
        ctx.fillRect(-d.size, -d.size * 0.45, d.size * 2, d.size * 0.9);
      } else if (d.kind === "spark") {
        ctx.globalCompositeOperation = "lighter";
        ctx.strokeStyle = d.color;
        ctx.lineWidth = Math.max(1.2, d.size * 0.62);
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(-d.size * 2.4, 0);
        ctx.lineTo(d.size * 0.9, 0);
        ctx.stroke();
        ctx.fillStyle = "#fff8dc";
        ctx.beginPath();
        ctx.arc(d.size * 0.6, 0, d.size * 0.42, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, d.size * 0.65, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
    // Wave 4: Zero-GC additive point-light halos (pre-baked sprites, lighter blend)
    if (!this.reducedMotion) {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      for (let i = 0; i < this.halos.length; i++) {
        const h = this.halos[i];
        if (!h.active) continue;
        h.life += dt;
        if (h.life >= h.maxLife) {
          h.active = false;
          continue;
        }
        const sp = getHaloSprite(h.tone);
        if (!sp) continue;
        const p = h.life / h.maxLife;
        const easeOut = 1 - p * p;
        const r = h.radius * (0.72 + p * 0.58);
        ctx.globalAlpha = easeOut * 0.72;
        ctx.drawImage(sp, h.x - r, h.y - r, r * 2, r * 2);
      }
      for (let i = 0; i < this.arcs.length; i++) {
        const a = this.arcs[i];
        if (!a.active || a.kind === "arrow") continue;
        const sp = getHaloSprite(classifyHaloTone(a.color));
        if (!sp) continue;
        ctx.globalAlpha = 0.52;
        ctx.drawImage(sp, a.x - 28, a.y - a.z - 28, 56, 56);
      }
      ctx.restore();
    }
    if (this.flashRemaining > 0) {
      const alpha = (this.flashRemaining / this.flashDuration) * 0.28;
      this.flashRemaining = Math.max(0, this.flashRemaining - dtClamped);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = this.flashColor;
      ctx.fillRect(0, 0, this.width, this.height);
    }
    ctx.globalAlpha = 1;
  }
}
