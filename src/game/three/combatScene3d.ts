import {
  BoxGeometry,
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
  MeshStandardMaterial,
  Object3D,
  PerspectiveCamera,
  Plane,
  PointLight,
  Raycaster,
  RingGeometry,
  Scene,
  SphereGeometry,
  Texture,
  Vector2,
  Vector3,
} from "three";
import type { GfxQuality } from "../draw";
import type { Terrain } from "../engine";
import {
  ARENA_COLS,
  ARENA_ROWS,
  buildArenaEnvironment3D,
  CELL_SIZE,
  gridToWorld,
  HALF_H,
  HALF_W,
  terrainHeight,
  worldToGrid,
} from "./arenaBuilder";
import { resolveBiomeTheme3D } from "./biomeThemes";
import { CombatVfxSystem, type ProjectileKind } from "./combatVfx";
import type { Faction9Id } from "../world/factions9";
import {
  createKronmarkRenderer,
  disposeObject3D,
  FramePerfGuard,
  shouldSkipFrame,
  type KronmarkRendererHandle,
} from "./core";
import { getQualityConfigFromGfx, type QualityConfig } from "./quality";
import {
  disposeCc0EnvCaches,
  loadCc0PbrSet,
  loadEnvGlb,
  loadTwilightEnvironment,
  type Cc0PbrSetName,
  type Cc0PbrTextures,
} from "./pbrEnvLoader";
import { getGrimdarkEnvMap } from "./pbrTextures";
import {
  createArenaProp3D,
  createUnitRig3D,
  updateUnitRig3D,
  type UnitAnimKind,
  type UnitRig3D,
} from "./unitModels";

export { ARENA_COLS, ARENA_ROWS };

export type CombatCameraPreset = "side" | "rear" | "free";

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
  host?: HTMLElement;
  terrain: Terrain;
  isSiege?: boolean;
  quality: GfxQuality;
  reducedMotion?: boolean;
  onQualityAutoDrop?: (next: GfxQuality) => void;
  onFrameProject?: (positions: UnitScreenPos[]) => void;
  onCameraPresetChange?: (preset: CombatCameraPreset) => void;
}

// [yaw, pitch, dist, fx, fz]
type Pose = [number, number, number, number, number];
const PRESETS: Record<"side" | "rear", Pose> = {
  side: [0, 0.56, 18.2, 0, -0.45],
  rear: [-1.44, 0.54, 19.6, -1.1, 0],
};
const HOLD_KEY = /^(w|a|s|d|q|e|\+|=|-|_|arrow(up|down|left|right))$/;
const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);

export class CombatArena3D {
  private readonly handle: KronmarkRendererHandle;
  private readonly scene = new Scene();
  private readonly camera = new PerspectiveCamera(37, 16 / 9, 0.5, 130);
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
  private readonly lanternLights: PointLight[] = [];
  private readonly cc0GlbGroup = new Group();
  private readonly cc0LanternFxGroup = new Group();
  private readonly cc0Textures: Texture[] = [];
  private embers: Points | null = null;
  private emberBaseY: Float32Array | null = null;
  private reliefAmp = 0.1;

  private preset: CombatCameraPreset = "side";
  private lastPreset: "side" | "rear" = "side";
  private cam: Pose = [...PRESETS.side];
  private tgt: Pose = [...PRESETS.side];
  private anim: { t: number; from: Pose; to: Pose } | null = null;
  private readonly keys = new Set<string>();
  private cleanupInput?: () => void;
  private dragged = false;
  isDragging = false;

  private quality: GfxQuality;
  private cfg: QualityConfig;
  private reducedMotion: boolean;
  private rafId = 0;
  private lastTs = 0;
  private lastRenderTs = 0;
  private elapsed = 0;
  private hitstopLeft = 0;
  private disposed = false;
  private viewW = 1280;
  private viewH = 720;
  private readonly onQualityAutoDrop?: (next: GfxQuality) => void;
  private readonly onFrameProject?: (positions: UnitScreenPos[]) => void;
  private readonly onCameraPresetChange?: (preset: CombatCameraPreset) => void;

  constructor(opts: CombatArena3DOptions) {
    this.quality = opts.quality;
    this.cfg = getQualityConfigFromGfx(this.quality);
    this.reducedMotion = Boolean(opts.reducedMotion);
    this.onQualityAutoDrop = opts.onQualityAutoDrop;
    this.onFrameProject = opts.onFrameProject;
    this.onCameraPresetChange = opts.onCameraPresetChange;

    this.handle = createKronmarkRenderer(opts.canvas, opts.quality);
    const theme = resolveBiomeTheme3D(opts.terrain, opts.isSiege);

    this.scene.background = new Color(theme.skyHex);
    this.scene.fog = new Fog(0x0d1018, 25, 72);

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

    if (this.cfg.useEnvIbl) {
      try {
        this.scene.environment = getGrimdarkEnvMap(this.handle.renderer);
      } catch {}
      this.scene.environmentIntensity = 0.96;
      void loadTwilightEnvironment(this.handle.renderer).then((envTex) => {
        if (this.disposed || !envTex) return;
        this.scene.environment = envTex;
        this.scene.environmentIntensity = 1.02;
      });
    }

    const sun = new DirectionalLight(theme.sunHex, theme.sunIntensity * (this.cfg.useEnvIbl ? 1.15 : 1.38));
    sun.position.set(theme.sunPos[0], theme.sunPos[1], theme.sunPos[2]);
    sun.castShadow = this.cfg.shadows;
    if (this.cfg.shadows) {
      const shadowSize = Math.min(this.cfg.shadowMapSize, this.handle.isSoftwareGl ? 1024 : 2048);
      sun.shadow.mapSize.set(shadowSize, shadowSize);
    }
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
      new HemisphereLight(theme.hemiSkyHex, theme.hemiGroundHex, theme.hemiIntensity * (this.cfg.useEnvIbl ? 1.15 : 1.75))
    );

    const rim = new DirectionalLight(theme.rimHex, theme.rimIntensity * 1.25);
    rim.position.set(10, 7.5, -11);
    this.scene.add(rim);

    const fill = new DirectionalLight(0x6b88b0, 0.42);
    fill.position.set(5, 4, 12);
    this.scene.add(fill);

    const env = buildArenaEnvironment3D(opts.terrain, theme, this.cfg);
    this.reliefAmp = env.reliefAmp;
    this.brazierLights = env.brazierLights;
    this.embers = env.embers;
    this.emberBaseY = env.emberBaseY;
    this.scene.add(env.root);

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

    this.scene.add(
      this.cc0GlbGroup,
      this.cc0LanternFxGroup,
      this.reachGroup,
      this.propGroup,
      this.unitGroup,
      this.vfx.root
    );
    if (this.cfg.usePbrMaps || this.cfg.useEnvGlbs) {
      void this.upgradeCc0PbrAndProps(env.root, opts.terrain, Boolean(opts.isSiege));
    }
    if (opts.host) this.bindControls(opts.host);
    this.stepCamera(0);
    this.startLoop();
  }

  private bindControls(host: HTMLElement) {
    let on = false;
    let pan = false;
    let sx = 0, sy = 0, lx = 0, ly = 0, moved = false, pid = -1;

    const down = (e: PointerEvent) => {
      if ((e.target as HTMLElement | null)?.closest("[data-cam-hud]") || e.button > 2) return;
      if (e.button > 0) e.preventDefault();
      on = true;
      pan = e.button === 1 || (e.shiftKey && e.button !== 1);
      sx = lx = e.clientX;
      sy = ly = e.clientY;
      moved = false;
      pid = e.pointerId;
      this.dragged = false;
    };
    const move = (e: PointerEvent) => {
      if (!on) return;
      const dx = e.clientX - lx;
      const dy = e.clientY - ly;
      if (!moved && Math.hypot(e.clientX - sx, e.clientY - sy) > 6) {
        moved = true;
        this.isDragging = true;
        try { host.setPointerCapture(e.pointerId); } catch {}
      }
      if (!moved) return;
      lx = e.clientX;
      ly = e.clientY;
      this.freeCam();
      if (pan) {
        const sc = (this.tgt[2] * 1.15) / Math.max(360, this.viewH);
        const s = Math.sin(this.cam[0]), c = Math.cos(this.cam[0]);
        this.tgt[3] = clamp(this.tgt[3] + (-dx * c - dy * s) * sc, -8.5, 8.5);
        this.tgt[4] = clamp(this.tgt[4] + (dx * s - dy * c) * sc, -5.2, 5.2);
      } else {
        this.tgt[0] -= dx * 0.0068;
        this.tgt[1] = clamp(this.tgt[1] + dy * 0.0056, 0.22, 1.28);
      }
    };
    const up = () => {
      if (!on) return;
      if (moved) this.dragged = true;
      on = false;
      this.isDragging = false;
      try { if (host.hasPointerCapture(pid)) host.releasePointerCapture(pid); } catch {}
    };
    const wheel = (e: WheelEvent) => {
      e.preventDefault();
      const raw = e.deltaMode === 1 ? e.deltaY * 28 : e.deltaMode === 2 ? e.deltaY * 240 : e.deltaY;
      this.zoomBy(clamp(raw, -140, 140) * 0.00115);
    };
    const ctx = (e: MouseEvent) => e.preventDefault();
    const onKey = (e: KeyboardEvent, isDown: boolean) => {
      const tag = document.activeElement?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || e.ctrlKey || e.metaKey) return;
      const k = e.key.toLowerCase();
      if (HOLD_KEY.test(k)) {
        if (isDown && k.startsWith("arrow")) e.preventDefault();
        if (isDown) this.keys.add(k);
        else this.keys.delete(k);
      } else if (isDown && !e.repeat) {
        if (k === "c") this.setCameraPreset((this.preset === "free" ? this.lastPreset : this.preset) === "side" ? "rear" : "side");
        else if (k === "r") this.setCameraPreset(this.lastPreset);
      }
    };
    const kd = (e: KeyboardEvent) => onKey(e, true);
    const ku = (e: KeyboardEvent) => onKey(e, false);
    const bl = () => this.keys.clear();

    host.addEventListener("pointerdown", down);
    host.addEventListener("pointermove", move);
    host.addEventListener("pointerup", up);
    host.addEventListener("pointercancel", up);
    host.addEventListener("wheel", wheel, { passive: false });
    host.addEventListener("contextmenu", ctx);
    window.addEventListener("keydown", kd);
    window.addEventListener("keyup", ku);
    window.addEventListener("blur", bl);
    this.cleanupInput = () => {
      host.removeEventListener("pointerdown", down);
      host.removeEventListener("pointermove", move);
      host.removeEventListener("pointerup", up);
      host.removeEventListener("pointercancel", up);
      host.removeEventListener("wheel", wheel);
      host.removeEventListener("contextmenu", ctx);
      window.removeEventListener("keydown", kd);
      window.removeEventListener("keyup", ku);
      window.removeEventListener("blur", bl);
    };
  }

  consumeDragged() {
    const d = this.dragged;
    this.dragged = false;
    return d;
  }

  private freeCam() {
    if (this.anim) {
      this.tgt = [...this.cam];
      this.anim = null;
    }
    if (this.preset !== "free") {
      this.preset = "free";
      this.onCameraPresetChange?.("free");
    }
  }

  setCameraPreset(p: "side" | "rear" | "reset") {
    const target = p === "reset" ? this.lastPreset : p;
    const b = PRESETS[target];
    let dy = (b[0] - this.cam[0] + Math.PI) % (Math.PI * 2);
    if (dy < 0) dy += Math.PI * 2;
    const to: Pose = [this.cam[0] + dy - Math.PI, b[1], b[2], b[3], b[4]];
    this.lastPreset = target;
    this.preset = target;
    this.onCameraPresetChange?.(target);
    this.tgt = [...to];
    if (this.reducedMotion) {
      this.cam = [...to];
      this.anim = null;
    } else {
      this.anim = { t: 0, from: [...this.cam], to };
    }
  }

  zoomBy(d: number) {
    this.freeCam();
    this.tgt[2] = clamp(this.tgt[2] * Math.exp(d), 8.5, 29);
  }

  getCameraState() {
    return {
      preset: this.preset,
      yaw: this.cam[0],
      pitch: this.cam[1],
      dist: this.cam[2],
      fx: this.cam[3],
      fz: this.cam[4],
      pos: [this.camera.position.x, this.camera.position.y, this.camera.position.z] as [number, number, number],
    };
  }

  private stepCamera(dt: number) {
    if (dt > 0 && this.keys.size) {
      const k = this.keys;
      const pf = (k.has("w") || k.has("arrowup") ? 1 : 0) - (k.has("s") || k.has("arrowdown") ? 1 : 0);
      const pr = (k.has("d") || k.has("arrowright") ? 1 : 0) - (k.has("a") || k.has("arrowleft") ? 1 : 0);
      const rt = (k.has("e") ? 1 : 0) - (k.has("q") ? 1 : 0);
      const zm = (k.has("-") || k.has("_") ? 1 : 0) - (k.has("+") || k.has("=") ? 1 : 0);
      if (pf || pr || rt || zm) {
        this.freeCam();
        if (pf || pr) {
          const sp = this.tgt[2] * 0.58 * dt;
          const sy = Math.sin(this.cam[0]), cy = Math.cos(this.cam[0]);
          this.tgt[3] = clamp(this.tgt[3] + (pr * cy - pf * sy) * sp, -8.5, 8.5);
          this.tgt[4] = clamp(this.tgt[4] + (-pr * sy - pf * cy) * sp, -5.2, 5.2);
        }
        if (rt) this.tgt[0] += rt * 1.55 * dt;
        if (zm) this.tgt[2] = clamp(this.tgt[2] * Math.exp(zm * 1.15 * dt), 8.5, 29);
      }
    }

    if (this.anim && dt > 0) {
      this.anim.t += dt;
      const p = Math.min(1, this.anim.t / 0.45);
      const u = 1 - (1 - p) ** 3;
      for (let i = 0; i < 5; i++) this.cam[i] = this.anim.from[i] + (this.anim.to[i] - this.anim.from[i]) * u;
      if (p >= 1) this.anim = null;
    } else if (dt > 0) {
      const a = this.reducedMotion ? 1 : 1 - Math.exp(-11 * dt);
      for (let i = 0; i < 5; i++) this.cam[i] += (this.tgt[i] - this.cam[i]) * a;
    }

    const shake = this.vfx.cameraShakeOffset;
    const sx = shake > 0 ? Math.sin(this.elapsed * 68) * shake : 0;
    const sy = shake > 0 ? Math.cos(this.elapsed * 59) * shake * 0.6 : 0;
    const sway = this.reducedMotion || this.preset === "free" ? 0 : Math.sin(this.elapsed * 0.35) * 0.08;
    const cp = Math.cos(this.cam[1]);
    const cx = this.cam[3] + this.cam[2] * cp * Math.sin(this.cam[0]) + sway + sx;
    const cz = this.cam[4] + this.cam[2] * cp * Math.cos(this.cam[0]);
    const cy = Math.max(terrainHeight(cx, cz, this.reliefAmp) + 1.8, 0.85 + this.cam[2] * Math.sin(this.cam[1])) + sy;
    this.camera.position.set(cx, cy, cz);
    this.camera.lookAt(this.cam[3], 0.85, this.cam[4]);
  }

  getStats() {
    let glbLoaded = 0;
    for (const r of this.units.values()) if (r.glbLoaded) glbLoaded++;
    const info = this.handle.renderer.info;
    return {
      unitCount: this.units.size,
      glbLoaded,
      propCount: this.props.size,
      bloodDecals: this.vfx.bloodDecalCount,
      isSoftwareGl: this.handle.isSoftwareGl,
      width: this.viewW,
      height: this.viewH,
      cameraPreset: this.preset,
      quality: this.cfg.preset,
      calls: info.render.calls,
      triangles: info.render.triangles,
      textures: info.memory.textures,
      geometries: info.memory.geometries,
    };
  }

  sampleTerrainY = (x: number, z: number): number => terrainHeight(x, z, this.reliefAmp);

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
      const mesh = createArenaProp3D(p.kind, p.intact, this.cfg.usePbrMaps);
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
    for (let i = used; i < this.reachBrackets.length; i++) this.reachBrackets[i].visible = false;
  }

  setHoverCell(col: number | null, row: number | null, mode: "move" | "attack" | "spell" = "move") {
    if (col === null || row === null || col < 0 || col >= ARENA_COLS || row < 0 || row >= ARENA_ROWS) {
      this.hoverDecal.visible = false;
      return;
    }
    const [wx, wy, wz] = gridToWorld(col, row, this.reliefAmp);
    this.hoverDecal.position.set(wx, wy + 0.05, wz);
    (this.hoverDecal.material as MeshBasicMaterial).color.setHex(
      mode === "attack" ? 0xef4444 : mode === "spell" ? 0xc084fc : 0x38bdf8
    );
    this.hoverDecal.visible = true;
  }

  triggerCombatAction(opts: {
    actorKey: string;
    targetKey: string | null;
    kind: "melee" | "ranged" | "ability" | "spell" | "wait" | "prop";
    isCritOrKill: boolean;
    ranged?: boolean;
    actorUnitId?: string;
    spellId?: string;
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
        tx - ax,
        tz - az,
        target.goreType,
        opts.isCritOrKill,
        ty,
        target.vfxHex,
        target.vfxSecondaryHex
      );
      const pKind: ProjectileKind =
        opts.kind === "spell"
          ? opts.spellId?.startsWith("psy_")
            ? "psionic"
            : opts.spellId === "bless" || opts.spellId === "shatter"
              ? "fireball"
              : "energy"
          : opts.actorUnitId === "alchemist" || opts.actorUnitId === "wyrm"
            ? "fireball"
            : opts.actorUnitId === "inquisitor" || opts.actorUnitId === "automaton"
              ? "energy"
              : "arrow";
      if (opts.kind === "spell" || pKind === "fireball") {
        const burstHex = pKind === "fireball" ? 0xff6a1a : pKind === "psionic" ? 0xc084fc : 0x38bdf8;
        this.vfx.spawnSpellBurst(tx, ty, tz, burstHex, pKind === "fireball" ? 30 : 22);
        if (pKind === "psionic") this.vfx.spawnRiftFlash(tx, ty, tz, 0xc084fc, 1.8);
      }
      if (!this.reducedMotion) {
        this.hitstopLeft = opts.isCritOrKill || pKind === "fireball" ? 0.052 : 0.032;
      }
    };

    if (opts.ranged || opts.kind === "ranged" || opts.kind === "spell") {
      const projKind: ProjectileKind =
        opts.kind === "spell"
          ? opts.spellId?.startsWith("psy_")
            ? "psionic"
            : opts.spellId === "bless" || opts.spellId === "shatter"
              ? "fireball"
              : "energy"
          : opts.actorUnitId === "alchemist" || opts.actorUnitId === "wyrm"
            ? "fireball"
            : opts.actorUnitId === "inquisitor" || opts.actorUnitId === "automaton"
              ? "energy"
              : "arrow";
      this.vfx.spawnProjectile(
        new Vector3(ax, ay + 1.18, az),
        new Vector3(tx, ty + 0.95, tz),
        projKind,
        projKind === "energy" ? 0.19 : 0.28,
        applyImpact
      );
    } else {
      this.vfx.spawnSlashArc(tx, ty, tz, actor?.facing ?? 1, actor?.facing === 1 ? 0x5ce1ff : 0xff5a36);
      applyImpact();
    }
  }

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
      if (shouldSkipFrame(ts, this.lastRenderTs, this.cfg.targetFps)) return;
      this.lastRenderTs = ts;

      const rawDt = this.lastTs ? Math.min(0.05, (ts - this.lastTs) / 1000) : 0.016;
      this.lastTs = ts;

      this.perfGuard.sample(rawDt, () => {
        const next = this.quality === "ultra" ? "high" : this.quality === "high" ? "perf" : null;
        if (next) {
          this.quality = next;
          this.handle.setQuality(next);
          this.onQualityAutoDrop?.(next);
        }
      });

      if (this.hitstopLeft > 0) {
        this.hitstopLeft = Math.max(0, this.hitstopLeft - rawDt);
        this.renderFrame();
        return;
      }

      this.elapsed += rawDt;

      if (this.embers && this.emberBaseY && !this.reducedMotion) {
        const attr = this.embers.geometry.attributes.position as Float32BufferAttribute;
        for (let i = 0; i < this.emberBaseY.length; i++) {
          attr.setY(i, ((this.emberBaseY[i] + this.elapsed * (0.45 + (i % 5) * 0.08)) % 6.8) + 0.35);
        }
        attr.needsUpdate = true;
      }

      for (let i = 0; i < this.brazierLights.length; i++) {
        this.brazierLights[i].intensity =
          4.8 + Math.sin(this.elapsed * 7.3 + i * 2.1) * 0.65 + Math.cos(this.elapsed * 13.1 + i) * 0.3;
      }
      for (let i = 0; i < this.lanternLights.length; i++) {
        const phase = this.elapsed * (6.4 + i * 1.1) + i * 1.7;
        this.lanternLights[i].intensity = this.reducedMotion
          ? 5.0
          : 5.0 + Math.sin(phase) * 0.72 + Math.cos(phase * 2.15) * 0.32;
      }

      if (this.activeRing.visible) this.activeRing.rotation.z = this.elapsed * 0.85;
      for (const p of this.props.values()) {
        if (!p.intact) continue;
        const sr = p.group.getObjectByName("spinRing");
        if (sr) sr.rotation.z = this.elapsed * 1.1;
      }

      for (const rig of this.units.values()) {
        updateUnitRig3D(rig, rawDt, this.elapsed, this.reducedMotion, this.sampleTerrainY);
      }

      this.vfx.update(rawDt, this.sampleTerrainY);
      this.stepCamera(rawDt);
      this.renderFrame();

      if (this.onFrameProject) {
        const out: UnitScreenPos[] = [];
        for (const [key, rig] of this.units.entries()) {
          this.projVec.set(
            rig.root.position.x,
            rig.root.position.y + rig.heightHint + 0.32,
            rig.root.position.z
          );
          this.projVec.project(this.camera);
          out.push({
            key,
            x: (this.projVec.x * 0.5 + 0.5) * this.viewW,
            y: (-this.projVec.y * 0.5 + 0.5) * this.viewH,
            visible: this.projVec.z >= -1 && this.projVec.z <= 1,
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
    this.cleanupInput?.();
    this.keys.clear();
    this.vfx.dispose();
    this.reachGeo.dispose();
    this.reachMat.dispose();
    this.scene.remove(this.cc0GlbGroup);
    disposeObject3D(this.scene, true);
    for (const tex of this.cc0Textures) tex.dispose();
    this.cc0Textures.length = 0;
    disposeCc0EnvCaches();
    this.handle.dispose();
  }

  private trackCc0Textures(tex: Cc0PbrTextures) {
    for (const t of [tex.map, tex.normalMap, tex.roughnessMap]) {
      if (!this.cc0Textures.includes(t)) this.cc0Textures.push(t);
    }
  }

  private applyCc0Pbr(
    mat: MeshStandardMaterial,
    tex: Cc0PbrTextures,
    normalScale: number,
    roughness: number
  ) {
    const oldMaps = [mat.map, mat.normalMap, mat.roughnessMap];
    mat.map = tex.map;
    mat.normalMap = tex.normalMap;
    mat.roughnessMap = tex.roughnessMap;
    mat.normalScale.set(normalScale, normalScale);
    mat.roughness = roughness;
    mat.needsUpdate = true;
    for (const old of oldMaps) {
      if (old && !this.cc0Textures.includes(old)) old.dispose();
    }
    this.trackCc0Textures(tex);
  }

  private disableRaycast(root: Object3D) {
    root.traverse((obj) => {
      if (obj instanceof Mesh) {
        obj.raycast = () => {};
      }
    });
  }

  private async upgradeCc0PbrAndProps(envRoot: Group, terrain: Terrain, isSiege: boolean) {
    const groundSet: Cc0PbrSetName = isSiege
      ? "cobblestone"
      : terrain === "sand"
        ? "sandstone"
        : terrain === "mountain"
          ? "basalt_cliff"
          : "forest_grass";
    const daisSet: Cc0PbrSetName = terrain === "sand" ? "sandstone" : "cobblestone";

    const [groundTex, cliffTex, daisTex] = await Promise.all([
      loadCc0PbrSet(groundSet, { repeatX: 14, repeatY: 11, anisotropy: 8 }),
      loadCc0PbrSet("basalt_cliff", { repeatX: 2, repeatY: 2, anisotropy: 8 }),
      loadCc0PbrSet(daisSet, { repeatX: 8, repeatY: 1.5, anisotropy: 8 }),
    ]);

    if (this.disposed) {
      for (const s of [groundTex, cliffTex, daisTex]) {
        if (!s) continue;
        s.map.dispose();
        s.normalMap.dispose();
        s.roughnessMap.dispose();
      }
      return;
    }

    const groundMesh = envRoot.children[0] instanceof Mesh ? envRoot.children[0] : null;
    if (groundTex && groundMesh && groundMesh.material instanceof MeshStandardMaterial) {
      this.applyCc0Pbr(groundMesh.material, groundTex, isSiege ? 1.55 : 1.48, 0.88);
    }

    if (cliffTex) {
      const rockMats = new Set<MeshStandardMaterial>();
      envRoot.traverse((obj) => {
        if (obj === groundMesh || !(obj instanceof Mesh)) return;
        if (obj.material instanceof MeshStandardMaterial && obj.material.metalness < 0.3 && !obj.material.emissiveIntensity) {
          rockMats.add(obj.material);
        }
      });
      for (const rm of rockMats) {
        this.applyCc0Pbr(rm, cliffTex, 1.55, 0.86);
      }
    }

    // Carved CC0 PBR stone border dais framing the 9x5 tactical arena perimeter (non-interactive)
    if (daisTex) {
      this.trackCc0Textures(daisTex);
      const curbMat = new MeshStandardMaterial({
        map: daisTex.map,
        normalMap: daisTex.normalMap,
        normalScale: new Vector2(1.5, 1.5),
        roughnessMap: daisTex.roughnessMap,
        color: terrain === "sand" ? 0xa9967e : 0x7b808a,
        roughness: 0.84,
        metalness: 0.12,
      });
      const curbH = 0.24;
      const curbThick = 0.42;
      const horizGeo = new BoxGeometry(HALF_W * 2 + curbThick * 2, curbH, curbThick);
      const vertGeo = new BoxGeometry(curbThick, curbH, HALF_H * 2);
      const curbSpecs: Array<[BoxGeometry, number, number]> = [
        [horizGeo, 0, -HALF_H - curbThick * 0.65],
        [horizGeo, 0, HALF_H + curbThick * 0.65],
        [vertGeo, -HALF_W - curbThick * 0.65, 0],
        [vertGeo, HALF_W + curbThick * 0.65, 0],
      ];
      for (const [geo, cx, cz] of curbSpecs) {
        const curb = new Mesh(geo, curbMat);
        curb.position.set(cx, terrainHeight(cx, cz, this.reliefAmp) + curbH * 0.22, cz);
        curb.castShadow = true;
        curb.receiveShadow = true;
        curb.raycast = () => {};
        this.cc0LanternFxGroup.add(curb);
      }
    }

    // Sculpted CC0 GLB perimeter props (strictly outside interactive 9x5 grid, raycast disabled)
    const boulderSpecs: Array<[number, number, number, number]> = [
      [-12.6, -7.2, 2.3, 0.4],
      [12.8, -6.9, 2.15, -0.7],
      [-13.6, 1.9, 1.85, 1.5],
      [13.7, 2.1, 1.9, -1.3],
      [0.4, -10.8, 2.65, 0.9],
    ];
    const trunkSpecs: Array<[number, number, number, number, number]> = [
      [-11.8, -8.8, 3.4, 0.5, 0.06],
      [11.9, -8.4, 3.15, -0.9, -0.05],
      [-14.3, -1.7, 2.95, 1.8, 0.07],
    ];
    const lanternSpecs: Array<[number, number, number]> = [
      [-HALF_W - 1.55, -HALF_H - 1.35, 0.4],
      [HALF_W + 1.55, -HALF_H - 1.35, -0.4],
      [-HALF_W - 1.75, HALF_H + 1.1, 0.8],
      [HALF_W + 1.75, HALF_H + 1.1, -0.8],
    ];

    const [boulders, trunks, lanterns] = await Promise.all([
      Promise.all(boulderSpecs.map(([, , h]) => loadEnvGlb("boulder_rock", { targetHeight: h }))),
      Promise.all(trunkSpecs.map(([, , h]) => loadEnvGlb("dead_tree_trunk", { targetHeight: h }))),
      Promise.all(lanternSpecs.map(() => loadEnvGlb("iron_lantern", { targetHeight: 1.85 }))),
    ]);

    if (this.disposed) return;

    for (let i = 0; i < boulders.length; i++) {
      const g = boulders[i];
      if (!g) continue;
      const [x, z, , rotY] = boulderSpecs[i];
      g.position.set(x, terrainHeight(x, z, this.reliefAmp) - 0.16, z);
      g.rotation.y = rotY;
      this.disableRaycast(g);
      this.cc0GlbGroup.add(g);
    }

    for (let i = 0; i < trunks.length; i++) {
      const g = trunks[i];
      if (!g) continue;
      const [x, z, , rotY, tilt] = trunkSpecs[i];
      g.position.set(x, terrainHeight(x, z, this.reliefAmp) - 0.12, z);
      g.rotation.set(tilt, rotY, tilt * 0.6);
      this.disableRaycast(g);
      this.cc0GlbGroup.add(g);
    }

    const coreGeo = new SphereGeometry(0.085, 10, 8);
    const coreMat = new MeshStandardMaterial({
      color: 0xffd38a,
      emissive: 0xff7b24,
      emissiveIntensity: 3.4,
      roughness: 0.25,
    });
    for (let i = 0; i < lanterns.length; i++) {
      const g = lanterns[i];
      if (!g) continue;
      const [x, z, rotY] = lanternSpecs[i];
      const y = terrainHeight(x, z, this.reliefAmp);
      g.position.set(x, y - 0.04, z);
      g.rotation.y = rotY;
      this.disableRaycast(g);
      this.cc0GlbGroup.add(g);

      const core = new Mesh(coreGeo, coreMat);
      core.position.set(x, y + 0.70, z);
      core.raycast = () => {};
      this.cc0LanternFxGroup.add(core);

      const pLight = new PointLight(0xff8c38, 5.0, 11.5, 1.5);
      pLight.position.set(x, y + 0.85, z);
      this.cc0LanternFxGroup.add(pLight);
      this.lanternLights.push(pLight);
    }
  }
}
