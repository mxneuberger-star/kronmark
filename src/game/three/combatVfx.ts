import {
  AdditiveBlending,
  Color,
  DodecahedronGeometry,
  DoubleSide,
  Group,
  InstancedMesh,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Object3D,
  PlaneGeometry,
  PointLight,
  RingGeometry,
  SphereGeometry,
  Vector3,
} from "three";
import { getBloodDecalTexture } from "./pbrTextures";

const MAX_PARTICLES = 320;
const MAX_BLOOD_DECALS = 48;

interface SlashFx {
  mesh: Mesh;
  life: number;
  maxLife: number;
  rotSpeed: number;
}

interface ProjectileFx {
  mesh: Mesh;
  start: Vector3;
  end: Vector3;
  arcH: number;
  t: number;
  dur: number;
  onArrive?: () => void;
}

/**
 * Zero-GC 3D Blood, Gore, Weapon-Slash & Sci-Fi Combat VFX System.
 * Features directional arterial blood/ichor/spark particle bursts, persistent glossy
 * 3D floor blood-splatter decals (roughness 0.14), glowing slash arcs, parabolic
 * projectiles, dynamic impact point-light flash, and damped camera shake.
 */
export class CombatVfxSystem {
  readonly root = new Group();

  private readonly particles: InstancedMesh;
  private readonly pPos = new Float32Array(MAX_PARTICLES * 3);
  private readonly pVel = new Float32Array(MAX_PARTICLES * 3);
  private readonly pScale = new Float32Array(MAX_PARTICLES);
  private readonly pLife = new Float32Array(MAX_PARTICLES);
  private readonly pMaxLife = new Float32Array(MAX_PARTICLES);
  private readonly pGravity = new Float32Array(MAX_PARTICLES);
  private readonly dummy = new Object3D();
  private readonly tmpColor = new Color();
  private pCursor = 0;

  private readonly decalGroup = new Group();
  private readonly decals: Mesh[] = [];
  private decalCursor = 0;
  private readonly decalGeo = new PlaneGeometry(1.55, 1.55);

  private readonly slashes: SlashFx[] = [];
  private readonly projectiles: ProjectileFx[] = [];
  private readonly slashGeo = new RingGeometry(0.45, 0.92, 18, 1, -Math.PI * 0.45, Math.PI * 0.9);
  private readonly projGeo = new SphereGeometry(0.16, 10, 8);

  private readonly impactLight = new PointLight(0xff3322, 0, 9.5, 1.5);
  private impactLightLife = 0;
  private shakeAmp = 0;

  constructor() {
    const pGeo = new DodecahedronGeometry(0.085, 0);
    const pMat = new MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.22,
      metalness: 0.15,
      emissive: 0x1a0305,
      emissiveIntensity: 0.45,
    });
    this.particles = new InstancedMesh(pGeo, pMat, MAX_PARTICLES);
    this.particles.frustumCulled = false;
    this.particles.count = MAX_PARTICLES;
    this.dummy.scale.set(0, 0, 0);
    this.dummy.updateMatrix();
    for (let i = 0; i < MAX_PARTICLES; i++) {
      this.particles.setMatrixAt(i, this.dummy.matrix);
      this.particles.setColorAt(i, this.tmpColor.setHex(0x990c14));
    }
    this.particles.instanceMatrix.needsUpdate = true;
    this.root.add(this.particles);
    this.root.add(this.decalGroup);

    this.impactLight.position.set(0, 1.5, 0);
    this.root.add(this.impactLight);
  }

  get bloodDecalCount(): number {
    return this.decals.length;
  }

  get cameraShakeOffset(): number {
    return this.shakeAmp;
  }

  /** Spawns a persistent glossy 3D blood/ichor/oil splatter decal flush on the terrain. */
  spawnFloorDecal(
    x: number,
    y: number,
    z: number,
    tint: "blood" | "ichor" | "oil" = "blood",
    scale = 1.0
  ) {
    const tex = getBloodDecalTexture(this.decalCursor, tint);
    if (!tex) return;

    const mat = new MeshStandardMaterial({
      map: tex,
      transparent: true,
      opacity: tint === "blood" ? 0.92 : 0.88,
      roughness: 0.14,
      metalness: 0.08,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    });

    const mesh = new Mesh(this.decalGeo, mat);
    mesh.rotation.x = -Math.PI / 2;
    mesh.rotation.z = (this.decalCursor * 1.618) % (Math.PI * 2);
    mesh.scale.setScalar(scale * (0.85 + (this.decalCursor % 3) * 0.18));
    mesh.position.set(x, y + 0.028 + (this.decalCursor % 4) * 0.002, z);
    mesh.receiveShadow = true;

    if (this.decals.length >= MAX_BLOOD_DECALS) {
      const old = this.decals.shift();
      if (old) {
        this.decalGroup.remove(old);
        (old.material as MeshStandardMaterial).dispose();
      }
    }
    this.decalGroup.add(mesh);
    this.decals.push(mesh);
    this.decalCursor++;
  }

  /**
   * Visceral directional blood, gore, ichor or spark burst on impact/kill.
   */
  spawnGoreBurst(
    x: number,
    y: number,
    z: number,
    dirX: number,
    dirZ: number,
    goreType: "blood" | "ichor" | "oil",
    isCritOrKill: boolean,
    groundY: number
  ) {
    const count = isCritOrKill ? 46 : 24;
    const len = Math.hypot(dirX, dirZ) || 1;
    const nx = dirX / len;
    const nz = dirZ / len;

    const palette =
      goreType === "blood"
        ? [0x7a0710, 0xa80e19, 0xd41924, 0x450307]
        : goreType === "ichor"
          ? [0x4c0b3d, 0x7c1863, 0x2b0524, 0xa62683]
          : [0xff9a2e, 0xffd166, 0x1b1d22, 0x32363f];

    for (let i = 0; i < count; i++) {
      const idx = this.pCursor;
      this.pCursor = (this.pCursor + 1) % MAX_PARTICLES;

      const spreadA = ((i * 2.39996) % (Math.PI * 2));
      const cone = isCritOrKill ? 2.8 : 1.9;
      const spd = (isCritOrKill ? 4.4 : 3.0) + (i % 7) * 0.45;

      this.pPos[idx * 3] = x + Math.cos(spreadA) * 0.14;
      this.pPos[idx * 3 + 1] = y + (i % 5) * 0.11;
      this.pPos[idx * 3 + 2] = z + Math.sin(spreadA) * 0.14;

      this.pVel[idx * 3] = nx * spd + Math.cos(spreadA) * cone;
      this.pVel[idx * 3 + 1] = (isCritOrKill ? 3.8 : 2.6) + (i % 5) * 0.7;
      this.pVel[idx * 3 + 2] = nz * spd + Math.sin(spreadA) * cone;

      this.pScale[idx] = isCritOrKill && i % 4 === 0 ? 1.55 : 0.75 + (i % 4) * 0.24;
      this.pMaxLife[idx] = 0.48 + (i % 6) * 0.08;
      this.pLife[idx] = this.pMaxLife[idx];
      this.pGravity[idx] = goreType === "oil" && i % 2 === 0 ? 8.5 : 14.5;

      this.tmpColor.setHex(palette[i % palette.length]);
      this.particles.setColorAt(idx, this.tmpColor);
    }
    if (this.particles.instanceColor) this.particles.instanceColor.needsUpdate = true;

    // Persistent glossy floor splatter slightly downrange of impact
    this.spawnFloorDecal(
      x + nx * 0.35,
      groundY,
      z + nz * 0.35,
      goreType,
      isCritOrKill ? 1.45 : 0.95
    );
    if (isCritOrKill) {
      this.spawnFloorDecal(x - nx * 0.2, groundY, z + 0.25, goreType, 1.15);
    }

    // Impact light flash + camera shake
    this.impactLight.color.setHex(
      goreType === "oil" ? 0xffa630 : isCritOrKill ? 0xff2233 : 0xd92638
    );
    this.impactLight.position.set(x, y + 0.5, z);
    this.impactLight.intensity = isCritOrKill ? 8.5 : 5.2;
    this.impactLightLife = 0.16;
    this.shakeAmp = Math.max(this.shakeAmp, isCritOrKill ? 0.22 : 0.11);
  }

  /** Glowing 3D crescent weapon slash arc sweeping through impact point. */
  spawnSlashArc(x: number, y: number, z: number, facing: 1 | -1, colorHex = 0x5ce1ff) {
    const mat = new MeshBasicMaterial({
      color: colorHex,
      transparent: true,
      opacity: 0.92,
      side: DoubleSide,
      blending: AdditiveBlending,
      depthWrite: false,
    });
    const mesh = new Mesh(this.slashGeo, mat);
    mesh.position.set(x, y + 0.85, z);
    mesh.rotation.set(0.35, facing === 1 ? 0 : Math.PI, -0.45 * facing);
    this.root.add(mesh);
    this.slashes.push({ mesh, life: 0.24, maxLife: 0.24, rotSpeed: 6.5 * facing });
  }

  /** Glowing 3D parabolic projectile (arrow/plasma bolt/arcane orb) with arrival callback. */
  spawnProjectile(
    from: Vector3,
    to: Vector3,
    colorHex: number,
    dur = 0.28,
    onArrive?: () => void
  ) {
    const mat = new MeshBasicMaterial({
      color: colorHex,
      blending: AdditiveBlending,
      transparent: true,
      opacity: 0.96,
    });
    const mesh = new Mesh(this.projGeo, mat);
    mesh.position.copy(from);
    this.root.add(mesh);
    this.projectiles.push({
      mesh,
      start: from.clone(),
      end: to.clone(),
      arcH: 1.35,
      t: 0,
      dur: Math.max(0.14, dur),
      onArrive,
    });
  }

  /** Generic elemental/arcane burst (spells, prop explosions). */
  spawnSpellBurst(x: number, y: number, z: number, colorHex: number, count = 32) {
    for (let i = 0; i < count; i++) {
      const idx = this.pCursor;
      this.pCursor = (this.pCursor + 1) % MAX_PARTICLES;
      const a = (i / count) * Math.PI * 2;
      const spd = 2.2 + (i % 5) * 0.7;
      this.pPos[idx * 3] = x;
      this.pPos[idx * 3 + 1] = y + 0.5;
      this.pPos[idx * 3 + 2] = z;
      this.pVel[idx * 3] = Math.cos(a) * spd;
      this.pVel[idx * 3 + 1] = 2.4 + (i % 4) * 0.8;
      this.pVel[idx * 3 + 2] = Math.sin(a) * spd;
      this.pScale[idx] = 1.0 + (i % 3) * 0.35;
      this.pMaxLife[idx] = 0.55;
      this.pLife[idx] = 0.55;
      this.pGravity[idx] = 6.5;
      this.tmpColor.setHex(colorHex);
      this.particles.setColorAt(idx, this.tmpColor);
    }
    if (this.particles.instanceColor) this.particles.instanceColor.needsUpdate = true;

    this.impactLight.color.setHex(colorHex);
    this.impactLight.position.set(x, y + 1.0, z);
    this.impactLight.intensity = 9.0;
    this.impactLightLife = 0.22;
    this.shakeAmp = Math.max(this.shakeAmp, 0.18);
  }

  update(dt: number, sampleY: (x: number, z: number) => number) {
    // 1. Particles
    let dirty = false;
    for (let i = 0; i < MAX_PARTICLES; i++) {
      if (this.pLife[i] <= 0) continue;
      dirty = true;
      this.pLife[i] -= dt;
      if (this.pLife[i] <= 0) {
        this.dummy.scale.set(0, 0, 0);
        this.dummy.updateMatrix();
        this.particles.setMatrixAt(i, this.dummy.matrix);
        continue;
      }
      const o = i * 3;
      this.pVel[o + 1] -= this.pGravity[i] * dt;
      this.pPos[o] += this.pVel[o] * dt;
      this.pPos[o + 1] += this.pVel[o + 1] * dt;
      this.pPos[o + 2] += this.pVel[o + 2] * dt;

      const floorY = sampleY(this.pPos[o], this.pPos[o + 2]) + 0.04;
      if (this.pPos[o + 1] < floorY) {
        this.pPos[o + 1] = floorY;
        this.pVel[o] *= 0.35;
        this.pVel[o + 1] = Math.abs(this.pVel[o + 1]) * 0.22;
        this.pVel[o + 2] *= 0.35;
      }

      const ratio = this.pLife[i] / this.pMaxLife[i];
      const sc = this.pScale[i] * (0.35 + ratio * 0.85);
      this.dummy.position.set(this.pPos[o], this.pPos[o + 1], this.pPos[o + 2]);
      this.dummy.scale.set(sc, sc * 1.25, sc);
      this.dummy.rotation.set(ratio * 4, ratio * 3, 0);
      this.dummy.updateMatrix();
      this.particles.setMatrixAt(i, this.dummy.matrix);
    }
    if (dirty) this.particles.instanceMatrix.needsUpdate = true;

    // 2. Slash arcs
    for (let i = this.slashes.length - 1; i >= 0; i--) {
      const s = this.slashes[i];
      s.life -= dt;
      if (s.life <= 0) {
        this.root.remove(s.mesh);
        (s.mesh.material as MeshBasicMaterial).dispose();
        this.slashes.splice(i, 1);
        continue;
      }
      const p = s.life / s.maxLife;
      s.mesh.rotation.z += s.rotSpeed * dt;
      s.mesh.scale.setScalar(1.0 + (1 - p) * 0.65);
      (s.mesh.material as MeshBasicMaterial).opacity = p * 0.92;
    }

    // 3. Projectiles
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const pr = this.projectiles[i];
      pr.t += dt / pr.dur;
      if (pr.t >= 1) {
        this.root.remove(pr.mesh);
        (pr.mesh.material as MeshBasicMaterial).dispose();
        pr.onArrive?.();
        this.projectiles.splice(i, 1);
        continue;
      }
      const k = pr.t;
      pr.mesh.position.lerpVectors(pr.start, pr.end, k);
      pr.mesh.position.y += Math.sin(k * Math.PI) * pr.arcH;
    }

    // 4. Impact light & shake damping
    if (this.impactLightLife > 0) {
      this.impactLightLife -= dt;
      this.impactLight.intensity = Math.max(0, this.impactLight.intensity * Math.pow(0.05, dt * 3));
    } else if (this.impactLight.intensity > 0) {
      this.impactLight.intensity = 0;
    }

    if (this.shakeAmp > 0.002) {
      this.shakeAmp *= Math.pow(0.02, dt);
    } else {
      this.shakeAmp = 0;
    }
  }

  dispose() {
    this.particles.geometry.dispose();
    (this.particles.material as MeshStandardMaterial).dispose();
    this.decalGeo.dispose();
    for (const d of this.decals) {
      (d.material as MeshStandardMaterial).dispose();
    }
    this.decals.length = 0;
    this.slashGeo.dispose();
    this.projGeo.dispose();
    for (const s of this.slashes) (s.mesh.material as MeshBasicMaterial).dispose();
    for (const p of this.projectiles) (p.mesh.material as MeshBasicMaterial).dispose();
    this.slashes.length = 0;
    this.projectiles.length = 0;
  }
}
