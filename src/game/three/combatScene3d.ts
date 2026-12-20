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
  private readonly onCameraPresetChange?: (preset: CombatCameraPreset) => void;

  constructor(opts: CombatArena3DOptions) {
    this.quality = opts.quality;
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

    try {
      this.scene.environment = getGrimdarkEnvMap(this.handle.renderer);
    } catch {}
    applyNightSkyEnvironment(this.scene, this.handle.renderer);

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

    const fill = new DirectionalLight(0x6b88b0, 0.42);
    fill.position.set(5, 4, 12);
    this.scene.add(fill);

    const env = buildArenaEnvironment3D(opts.terrain, theme);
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

    this.scene.add(this.reachGroup, this.propGroup, this.unitGroup, this.vfx.root);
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
    return {
      unitCount: this.units.size,
      glbLoaded,
      propCount: this.props.size,
      bloodDecals: this.vfx.bloodDecalCount,
      isSoftwareGl: this.handle.isSoftwareGl,
      width: this.viewW,
      height: this.viewH,
      cameraPreset: this.preset,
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
    disposeObject3D(this.scene);
    this.handle.dispose();
  }
}
