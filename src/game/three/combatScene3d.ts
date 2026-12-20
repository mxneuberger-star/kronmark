import {
  BufferGeometry,
  Color,
  DirectionalLight,
  Float32BufferAttribute,
  LineBasicMaterial,
  LineSegments,
  Points,
  Fog,
  Group,
  HemisphereLight,
  Mesh,
  MeshBasicMaterial,
  PerspectiveCamera,
  Plane,
  PointLight,
  Raycaster,
  RingGeometry,
  Scene,
  Vector2,
  Vector3,
} from "three";
import type { GfxQuality } from "../draw";
import type { Terrain } from "../engine";
import {
  applyNightSkyEnvironment,
  ARENA_COLS,
  ARENA_ROWS,
  buildArenaEnvironment3D,
  CELL_SIZE,
  gridToWorld,
  terrainHeight,
  worldToGrid,
} from "./arenaBuilder";
import { resolveBiomeTheme3D } from "./biomeThemes";
import { CombatVfxSystem } from "./combatVfx";
import type { Faction9Id } from "../world/factions9";
import {
  createKronmarkRenderer,
  disposeObject3D,
  FramePerfGuard,
  type KronmarkRendererHandle,
} from "./core";
import { getGrimdarkEnvMap } from "./pbrTextures";
import {
  createArenaProp3D,
  createUnitRig3D,
  updateUnitRig3D,
  type UnitAnimKind,
  type UnitRig3D,
} from "./unitModels";

export { ARENA_COLS, ARENA_ROWS };

export interface CombatUnitSnapshot3D {
  key: string;
  unitId: string;
  side: 0 | 1;
  col: number;
  row: number;
  alive: boolean;
  factionId?: Faction9Id | string;
}

export interface CombatPropSnapshot3D {
  id: string;
  kind: string;
  col: number;
  row: number;
  intact: boolean;
}

export interface UnitScreenPos {
  key: string;
  x: number;
  y: number;
  visible: boolean;
}

export interface CombatArena3DOptions {
  canvas: HTMLCanvasElement;
  terrain: Terrain;
  isSiege?: boolean;
  quality: GfxQuality;
  reducedMotion?: boolean;
  onQualityAutoDrop?: (next: GfxQuality) => void;
  onFrameProject?: (positions: UnitScreenPos[]) => void;
}

/**
 * Full AAA Three.js / WebGL2 9x5 3D Combat Arena.
 * Sculpted terrain heightfield, procedural PBR + PMREM reflections, articulated 3D units & props,
 * PCFSoftShadowMap + subtle UnrealBloomPass, visceral 3D blood/gore/slash/projectile VFX,
 * persistent glossy blood floor decals, and Zero-GC render loop.
 */
export class CombatArena3D {
  private readonly handle: KronmarkRendererHandle;
  private readonly scene = new Scene();
  private readonly camera = new PerspectiveCamera(37, 16 / 9, 0.5, 120);
  private readonly perfGuard = new FramePerfGuard();
  private readonly raycaster = new Raycaster();
  private readonly ndc = new Vector2();
  private readonly groundPlane = new Plane(new Vector3(0, 1, 0), 0);
  private readonly hitPoint = new Vector3();
  private readonly projVec = new Vector3();

  private readonly unitGroup = new Group();
  private readonly propGroup = new Group();
  private readonly reachGroup = new Group();
  private readonly units = new Map<string, UnitRig3D>();
  private readonly props = new Map<string, { group: Group; intact: boolean; kind: string }>();
  private readonly vfx = new CombatVfxSystem();

  private readonly activeRing: Mesh;
  private readonly hoverDecal: Mesh;
  private readonly reachBrackets: LineSegments[] = [];
  private readonly reachGeo: BufferGeometry;
  private readonly reachMat = new LineBasicMaterial({
    color: 0xf0c975,
    transparent: true,
    opacity: 0.55,
  });

  private brazierLights: PointLight[] = [];
  private embers: Points | null = null;
  private emberBaseY: Float32Array | null = null;
  private reliefAmp = 0.1;

  private quality: GfxQuality;
  private reducedMotion: boolean;
  private rafId = 0;
  private lastTs = 0;
  private elapsed = 0;
  private hitstopLeft = 0;
  private disposed = false;
  private viewW = 1280;
  private viewH = 720;
  private readonly onQualityAutoDrop?: (next: GfxQuality) => void;
  private readonly onFrameProject?: (positions: UnitScreenPos[]) => void;

  constructor(opts: CombatArena3DOptions) {
    this.quality = opts.quality;
    this.reducedMotion = Boolean(opts.reducedMotion);
    this.onQualityAutoDrop = opts.onQualityAutoDrop;
    this.onFrameProject = opts.onFrameProject;

    this.handle = createKronmarkRenderer(opts.canvas, opts.quality);
    const theme = resolveBiomeTheme3D(opts.terrain, opts.isSiege);

    this.scene.background = new Color(theme.skyHex);
    this.scene.fog = new Fog(0x0d1018, 19, 54);

    // Build delicate L-bracket corner geometry for reachable tactical cells (NO boxy squares!)
    const s = CELL_SIZE * 0.43;
    const t = CELL_SIZE * 0.14;
    const verts = [
      -s, 0, -s, -s + t, 0, -s,  -s, 0, -s, -s, 0, -s + t,
       s, 0, -s,  s - t, 0, -s,   s, 0, -s,  s, 0, -s + t,
      -s, 0,  s, -s + t, 0,  s,  -s, 0,  s, -s, 0,  s - t,
       s, 0,  s,  s - t, 0,  s,   s, 0,  s,  s, 0,  s - t,
    ];
    this.reachGeo = new BufferGeometry();
    this.reachGeo.setAttribute("position", new Float32BufferAttribute(verts, 3));

    // PMREM reflections + real Poly Haven night-sky equirectangular environment
    try {
      this.scene.environment = getGrimdarkEnvMap(this.handle.renderer);
    } catch {
      // Safe fallback
    }
    applyNightSkyEnvironment(this.scene, this.handle.renderer);

    // Cinematic low-horizon 3/4 tactical camera showcasing sky, gothic ruins & heroic 3D units
    this.camera.position.set(0, 7.6, 16.4);
    this.camera.lookAt(0, 1.45, -1.6);

    // 3-Point Grimdark Lighting (Key Sun + Hemisphere Sky/Ground + Cyan/Amber Rim)
    const sun = new DirectionalLight(theme.sunHex, theme.sunIntensity * 1.15);
    sun.position.set(theme.sunPos[0], theme.sunPos[1], theme.sunPos[2]);
    sun.castShadow = true;
    const shadowSize = this.handle.isSoftwareGl ? 1024 : 2048;
    sun.shadow.mapSize.set(shadowSize, shadowSize);
    sun.shadow.camera.near = 2;
    sun.shadow.camera.far = 42;
    sun.shadow.camera.left = -14;
    sun.shadow.camera.right = 14;
    sun.shadow.camera.top = 10;
    sun.shadow.camera.bottom = -10;
    sun.shadow.bias = -0.0005;
    sun.shadow.normalBias = 0.025;
    this.scene.add(sun);

    this.scene.add(
      new HemisphereLight(theme.hemiSkyHex, theme.hemiGroundHex, theme.hemiIntensity * 1.15)
    );

    const rim = new DirectionalLight(theme.rimHex, theme.rimIntensity * 1.25);
    rim.position.set(10, 7.5, -11);
    this.scene.add(rim);

    // Subtle cool front fill so shadowed armor faces retain sculpted detail
    const fill = new DirectionalLight(0x6b88b0, 0.42);
    fill.position.set(5, 4, 12);
    this.scene.add(fill);

    // Sculpted 3D Photogrammetry Terrain, Ruined Arches, Boulders, Braziers & Embers
    const env = buildArenaEnvironment3D(opts.terrain, theme);
    this.reliefAmp = env.reliefAmp;
    this.brazierLights = env.brazierLights;
    this.embers = env.embers;
    this.emberBaseY = env.emberBaseY;
    this.scene.add(env.root);

    // Tactical Cell Overlays (Active spinning ring + Hover target + Reachable tiles)
    const activeGeo = new RingGeometry(0.68, 0.88, 28);
    activeGeo.rotateX(-Math.PI / 2);
    this.activeRing = new Mesh(
      activeGeo,
      new MeshBasicMaterial({ color: 0xf5d07a, transparent: true, opacity: 0.72, depthWrite: false })
    );
    this.activeRing.visible = false;
    this.scene.add(this.activeRing);

    const hoverGeo = new RingGeometry(0.76, 0.94, 4);
    hoverGeo.rotateX(-Math.PI / 2);
    hoverGeo.rotateY(Math.PI / 4);
    this.hoverDecal = new Mesh(
      hoverGeo,
      new MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.68, depthWrite: false })
    );
    this.hoverDecal.visible = false;
    this.scene.add(this.hoverDecal);

    this.scene.add(this.reachGroup);
    this.scene.add(this.propGroup);
    this.scene.add(this.unitGroup);
    this.scene.add(this.vfx.root);

    this.startLoop();
  }

  getStats() {
    let glbLoaded = 0;
    for (const r of this.units.values()) if (r.glbLoaded) glbLoaded++;
    return {
      unitCount: this.units.size,
      glbLoaded,
      propCount: this.props.size,
      bloodDecals: this.vfx.bloodDecalCount,
      isSoftwareGl: this.handle.isSoftwareGl,
      width: this.viewW,
      height: this.viewH,
    };
  }

  sampleTerrainY = (x: number, z: number): number => {
    return terrainHeight(x, z, this.reliefAmp);
  };

  resize(width: number, height: number) {
    if (this.disposed) return;
    this.viewW = Math.max(1, Math.floor(width));
    this.viewH = Math.max(1, Math.floor(height));
    this.camera.aspect = this.viewW / this.viewH;
    this.camera.updateProjectionMatrix();
    this.handle.resize(this.viewW, this.viewH);
  }

  syncUnits(snapshots: CombatUnitSnapshot3D[], activeKey: string | null) {
    const seen = new Set<string>();
    for (const s of snapshots) {
      seen.add(s.key);
      const [wx, wy, wz] = gridToWorld(s.col, s.row, this.reliefAmp);
      let rig = this.units.get(s.key);
      if (!rig) {
        rig = createUnitRig3D(s.unitId, s.side, s.factionId);
        rig.root.position.set(wx, wy, wz);
        rig.fromX = wx;
        rig.fromZ = wz;
        rig.toX = wx;
        rig.toZ = wz;
        rig.moveT = 1;
        this.units.set(s.key, rig);
        this.unitGroup.add(rig.root);
      } else if (Math.hypot(rig.toX - wx, rig.toZ - wz) > 0.08) {
        rig.fromX = rig.root.position.x;
        rig.fromZ = rig.root.position.z;
        rig.toX = wx;
        rig.toZ = wz;
        rig.moveT = 0;
        rig.moveDur = 0.34;
        if (s.alive && rig.anim === "idle") rig.anim = "walk";
      }

      if (!s.alive && rig.anim !== "dead") {
        rig.anim = "dead";
        rig.animT = 0;
        // Death blood pool underneath collapsed unit
        this.vfx.spawnFloorDecal(wx, wy, wz, rig.goreType, 1.35);
      }

      if (s.key === activeKey && s.alive) {
        this.activeRing.position.set(wx, wy + 0.045, wz);
        this.activeRing.visible = true;
      }
    }

    if (!activeKey) this.activeRing.visible = false;

    for (const [k, rig] of this.units.entries()) {
      if (!seen.has(k)) {
        this.unitGroup.remove(rig.root);
        disposeObject3D(rig.root);
        this.units.delete(k);
      }
    }
  }

  syncProps(props: CombatPropSnapshot3D[]) {
    const seen = new Set<string>();
    for (const p of props) {
      seen.add(p.id);
      const prev = this.props.get(p.id);
      if (prev && prev.intact === p.intact && prev.kind === p.kind) continue;
      if (prev) {
        this.propGroup.remove(prev.group);
        disposeObject3D(prev.group);
        // Trigger shatter burst when prop breaks!
        if (prev.intact && !p.intact) {
          const [px, py, pz] = gridToWorld(p.col, p.row, this.reliefAmp);
          this.vfx.spawnSpellBurst(
            px,
            py,
            pz,
            p.kind === "oil_barrel" ? 0xff6b22 : p.kind === "water_cask" ? 0x38bdf8 : 0xa3a3a3,
            34
          );
        }
      }
      const mesh = createArenaProp3D(p.kind, p.intact);
      const [wx, wy, wz] = gridToWorld(p.col, p.row, this.reliefAmp);
      mesh.position.set(wx, wy, wz);
      this.props.set(p.id, { group: mesh, intact: p.intact, kind: p.kind });
      this.propGroup.add(mesh);
    }

    for (const [id, entry] of this.props.entries()) {
      if (!seen.has(id)) {
        this.propGroup.remove(entry.group);
        disposeObject3D(entry.group);
        this.props.delete(id);
      }
    }
  }

  setReachableCells(cells: ReadonlyMap<string, number>) {
    let used = 0;
    for (const key of cells.keys()) {
      const [cs, rs] = key.split(",");
      const col = Number(cs);
      const row = Number(rs);
      if (!Number.isFinite(col) || !Number.isFinite(row)) continue;
      let m = this.reachBrackets[used];
      if (!m) {
        m = new LineSegments(this.reachGeo, this.reachMat);
        this.reachBrackets.push(m);
        this.reachGroup.add(m);
      }
      const [wx, wy, wz] = gridToWorld(col, row, this.reliefAmp);
      m.position.set(wx, wy + 0.045, wz);
      m.visible = true;
      used++;
    }
    for (let i = used; i < this.reachBrackets.length; i++) {
      this.reachBrackets[i].visible = false;
    }
  }

  setHoverCell(col: number | null, row: number | null, mode: "move" | "attack" | "spell" = "move") {
    if (col === null || row === null || col < 0 || col >= ARENA_COLS || row < 0 || row >= ARENA_ROWS) {
      this.hoverDecal.visible = false;
      return;
    }
    const [wx, wy, wz] = gridToWorld(col, row, this.reliefAmp);
    this.hoverDecal.position.set(wx, wy + 0.05, wz);
    const mat = this.hoverDecal.material as MeshBasicMaterial;
    mat.color.setHex(mode === "attack" ? 0xef4444 : mode === "spell" ? 0xc084fc : 0x38bdf8);
    this.hoverDecal.visible = true;
  }

  /**
   * Triggers a complete 3D combat strike: attacker lunge/shoot/cast, weapon slash or projectile,
   * directional blood/gore particle burst, persistent glossy floor blood decal, hit-stop & shake!
   */
  triggerCombatAction(opts: {
    actorKey: string;
    targetKey: string | null;
    kind: "melee" | "ranged" | "ability" | "spell" | "wait" | "prop";
    isCritOrKill: boolean;
    ranged?: boolean;
  }) {
    const actor = this.units.get(opts.actorKey);
    const target = opts.targetKey ? this.units.get(opts.targetKey) : undefined;
    const anim: UnitAnimKind =
      opts.kind === "spell" ? "cast" : opts.ranged || opts.kind === "ranged" ? "shoot" : "lunge";

    if (actor && opts.kind !== "wait") {
      actor.anim = anim;
      actor.animT = 0;
      actor.animDur = anim === "lunge" ? 0.44 : 0.38;
    }

    if (!target) return;

    const ax = actor ? actor.root.position.x : target.root.position.x - 2;
    const ay = actor ? actor.root.position.y : target.root.position.y;
    const az = actor ? actor.root.position.z : target.root.position.z;
    const tx = target.root.position.x;
    const ty = target.root.position.y;
    const tz = target.root.position.z;
    const dirX = tx - ax;
    const dirZ = tz - az;

    const applyImpact = () => {
      if (target.anim !== "dead") {
        target.anim = "hit";
        target.animT = 0;
        target.animDur = 0.32;
      }
      this.vfx.spawnGoreBurst(
        tx,
        ty + 0.95,
        tz,
        dirX,
        dirZ,
        target.goreType,
        opts.isCritOrKill,
        ty,
        target.vfxHex,
        target.vfxSecondaryHex
      );
      if (opts.kind === "spell") {
        this.vfx.spawnSpellBurst(tx, ty, tz, 0xa855f7, 22);
      }
      if (!this.reducedMotion) {
        this.hitstopLeft = opts.isCritOrKill ? 0.055 : 0.032;
      }
    };

    if (opts.ranged || opts.kind === "ranged" || opts.kind === "spell") {
      const projCol = opts.kind === "spell" ? 0xc084fc : actor?.facing === 1 ? 0x38bdf8 : 0xff6b35;
      this.vfx.spawnProjectile(
        new Vector3(ax, ay + 1.15, az),
        new Vector3(tx, ty + 0.95, tz),
        projCol,
        0.24,
        applyImpact
      );
    } else {
      // Melee energy slash arc + visceral immediate blood burst
      this.vfx.spawnSlashArc(tx, ty, tz, actor?.facing ?? 1, actor?.facing === 1 ? 0x5ce1ff : 0xff5a36);
      applyImpact();
    }
  }

  /** Raycasts client coordinates onto the 9x5 tactical grid. */
  pickCell(clientX: number, clientY: number, rect: DOMRect): { x: number; y: number } | null {
    if (rect.width <= 0 || rect.height <= 0) return null;
    this.ndc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    this.ndc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.ndc, this.camera);
    if (!this.raycaster.ray.intersectPlane(this.groundPlane, this.hitPoint)) return null;
    return worldToGrid(this.hitPoint.x, this.hitPoint.z);
  }

  private startLoop() {
    const tick = (ts: number) => {
      if (this.disposed) return;
      this.rafId = requestAnimationFrame(tick);

      const rawDt = this.lastTs ? Math.min(0.05, (ts - this.lastTs) / 1000) : 0.016;
      this.lastTs = ts;

      this.perfGuard.sample(rawDt, () => {
        if (this.quality === "ultra") {
          this.quality = "high";
          this.handle.setQuality("high");
                    this.onQualityAutoDrop?.("high");
        } else if (this.quality === "high") {
          this.quality = "perf";
          this.handle.setQuality("perf");
                    this.onQualityAutoDrop?.("perf");
        }
      });

      if (this.hitstopLeft > 0) {
        this.hitstopLeft = Math.max(0, this.hitstopLeft - rawDt);
        this.renderFrame();
        return;
      }

      this.elapsed += rawDt;

      // Animate drifting atmospheric embers
      if (this.embers && this.emberBaseY && !this.reducedMotion) {
        const attr = this.embers.geometry.attributes.position as Float32BufferAttribute;
        for (let i = 0; i < this.emberBaseY.length; i++) {
          const y = ((this.emberBaseY[i] + this.elapsed * (0.45 + (i % 5) * 0.08)) % 6.8) + 0.35;
          attr.setY(i, y);
        }
        attr.needsUpdate = true;
      }

      // Subtle brazier firelight flicker
      for (let i = 0; i < this.brazierLights.length; i++) {
        this.brazierLights[i].intensity =
          4.8 + Math.sin(this.elapsed * 7.3 + i * 2.1) * 0.65 + Math.cos(this.elapsed * 13.1 + i) * 0.3;
      }

      // Spin active tactical ring & rune pylon rings
      if (this.activeRing.visible) {
        this.activeRing.rotation.z = this.elapsed * 0.85;
      }
      for (const p of this.props.values()) {
        if (!p.intact) continue;
        const sr = p.group.getObjectByName("spinRing");
        if (sr) sr.rotation.z = this.elapsed * 1.1;
      }

      // Update all grounded articulated 3D units
      for (const rig of this.units.values()) {
        updateUnitRig3D(rig, rawDt, this.elapsed, this.reducedMotion, this.sampleTerrainY);
      }

      // Update blood/gore particles, slashes, projectiles & shake
      this.vfx.update(rawDt, this.sampleTerrainY);

      // Subtle camera breathing + impact shake
      const shake = this.vfx.cameraShakeOffset;
      const sx = shake > 0 ? Math.sin(this.elapsed * 68) * shake : 0;
      const sy = shake > 0 ? Math.cos(this.elapsed * 59) * shake * 0.6 : 0;
      const swayX = this.reducedMotion ? 0 : Math.sin(this.elapsed * 0.35) * 0.14;
      this.camera.position.set(swayX + sx, 7.6 + sy, 16.4);
      this.camera.lookAt(0, 1.45, -1.6);

      this.renderFrame();

      // Project living unit anchor points for crisp diegetic floating HUD badges
      if (this.onFrameProject) {
        const out: UnitScreenPos[] = [];
        for (const [key, rig] of this.units.entries()) {
          this.projVec.set(
            rig.root.position.x,
            rig.root.position.y + rig.heightHint + 0.32,
            rig.root.position.z
          );
          this.projVec.project(this.camera);
          const visible = this.projVec.z >= -1 && this.projVec.z <= 1;
          out.push({
            key,
            x: (this.projVec.x * 0.5 + 0.5) * this.viewW,
            y: (-this.projVec.y * 0.5 + 0.5) * this.viewH,
            visible,
          });
        }
        this.onFrameProject(out);
      }
    };
    this.rafId = requestAnimationFrame(tick);
  }

  private renderFrame() {
    this.handle.renderer.render(this.scene, this.camera);
  }

  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    cancelAnimationFrame(this.rafId);
    this.vfx.dispose();
    this.reachGeo.dispose();
    this.reachMat.dispose();
    disposeObject3D(this.scene);
    this.handle.dispose();
  }
}
