import {
  AdditiveBlending,
  Box3,
  BoxGeometry,
  BufferGeometry,
  CanvasTexture,
  Color,
  CylinderGeometry,
  DirectionalLight,
  DoubleSide,
  Float32BufferAttribute,
  FogExp2,
  Group,
  HemisphereLight,
  IcosahedronGeometry,
  InstancedMesh,
  LineBasicMaterial,
  LineSegments,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Object3D,
  PerspectiveCamera,
  PlaneGeometry,
  PointLight,
  Points,
  PointsMaterial,
  Raycaster,
  RepeatWrapping,
  RingGeometry,
  Scene,
  SphereGeometry,
  Sprite,
  SpriteMaterial,
  SRGBColorSpace,
  TextureLoader,
  Vector2,
  Vector3,
} from "three";
import type { GfxQuality } from "../draw";
import type { Game, Mine, Monster, Site, Terrain, Town } from "../engine";
import { applyNightSkyEnvironment } from "./arenaBuilder";
import {
  createKronmarkRenderer,
  disposeObject3D,
  FramePerfGuard,
  type KronmarkRendererHandle,
} from "./core";
import {
  instantiateBarrelPropGlb,
  instantiateUnitGlb,
  type RiggedModelInstance,
} from "./gltfAssets";
import { getGrimdarkEnvMap } from "./pbrTextures";
import { DEFAULT_ZONE_ID, ZONE_BY_ID, type ZoneConfig, type ZoneId } from "../world/zones";

export const OVERWORLD_TILE_SIZE = 3.2;
const WINDOW_TILES = 34;
const TERRAIN_SEGS = 128;
const SEA_LEVEL = -0.22;

export interface Overworld3DStats {
  width: number;
  height: number;
  terrainVerts: number;
  treeCount: number;
  landmarkCount: number;
  unitCount: number;
  glbLoaded: number;
  isSoftwareGl: boolean;
  zoneId: ZoneId;
}

export interface Overworld3DOptions {
  canvas: HTMLCanvasElement;
  initialState: Game;
  initialZoneId?: ZoneId;
  quality?: GfxQuality;
  reducedMotion?: boolean;
  onTileClick?: (gx: number, gy: number) => void;
  getPath?: (gx: number, gy: number) => Array<{ x: number; y: number }> | null;
  onTileHover?: (tile: { x: number; y: number } | null) => void;
  onQualityAutoDrop?: (next: GfxQuality) => void;
}

const texLoader = new TextureLoader();

function loadRepeatTex(url: string, rx: number, ry: number, isColor: boolean) {
  const t = texLoader.load(url);
  if (isColor) t.colorSpace = SRGBColorSpace;
  t.wrapS = RepeatWrapping;
  t.wrapT = RepeatWrapping;
  t.repeat.set(rx, ry);
  return t;
}

function hash2d(x: number, y: number, salt = 0): number {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(salt, 1442695041);
  n = (n ^ (n >>> 13)) * 1274126177;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

function biomeBaseHeight(t: Terrain | null): number {
  switch (t) {
    case "water": return -1.18;
    case "road": return 0.16;
    case "sand": return 0.28;
    case "grass": return 0.44;
    case "forest": return 0.78;
    case "mountain": return 3.05;
    default: return 1.65;
  }
}

/** Zone-parameterized terrain biome palette (shared across Kronmark, Sektor Muenster, Kepler-IX). */
function biomeColorRGB(t: Terrain | null, h: number, isRoadLink: boolean, z: ZoneConfig): readonly [number, number, number] {
  if (isRoadLink) return z.roadLinkRGB;
  switch (t) {
    case "water": return z.terrainRGB.water;
    case "road": return z.terrainRGB.road;
    case "sand": return z.terrainRGB.sand;
    case "forest": return z.terrainRGB.forest;
    case "mountain": return h > 2.6 ? z.highPeakRGB : z.terrainRGB.mountain;
    case "grass":
    default: return h > 0.9 ? z.highGrassRGB : z.terrainRGB.grass;
  }
}

/** Builds an organically jagged, drooping northern-pine bough tier (ZERO smooth Roblox cones). */
function createGnarledBoughGeo(rBottom: number, rTop: number, h: number, seed: number): CylinderGeometry {
  const geo = new CylinderGeometry(rTop, rBottom, h, 9, 4, false);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const vx = pos.getX(i);
    const vy = pos.getY(i);
    const vz = pos.getZ(i);
    const rad = Math.hypot(vx, vz);
    if (rad > 0.04) {
      const ang = Math.atan2(vz, vx);
      const tY = (vy + h * 0.5) / h; // 0 bottom .. 1 top
      const lobe = 0.78 + 0.34 * Math.sin(ang * 4.0 + seed) * (1 - tY * 0.55) + 0.18 * Math.cos(ang * 7.0 - seed * 1.7);
      const droop = (1 - tY) * (0.24 * Math.sin(ang * 4.0 + seed) - 0.18);
      pos.setXYZ(i, vx * lobe, vy + droop, vz * lobe);
    }
  }
  geo.computeVertexNormals();
  return geo;
}

/** Displaces an icosahedron into a sharp, craggy basalt rock/cliff face. */
function createCraggyRockGeo(radius: number, detail: number, seed: number, ridgeBoost = 0.35): IcosahedronGeometry {
  const geo = new IcosahedronGeometry(radius, detail);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const vx = pos.getX(i);
    const vy = pos.getY(i);
    const vz = pos.getZ(i);
    const n = 0.76 + 0.28 * Math.sin(vx * 2.6 + seed) * Math.cos(vz * 2.3 - seed) + 0.14 * Math.cos(vy * 3.4 + vx * 1.8);
    const yMul = vy > 0 ? 1 + vy * ridgeBoost : 0.85;
    pos.setXYZ(i, vx * n, vy * n * yMul, vz * n);
  }
  geo.computeVertexNormals();
  return geo;
}

function makeNameplateSprite(title: string, subtitle: string, accentHex: string): Sprite {
  const canvas = document.createElement("canvas");
  canvas.width = 300;
  canvas.height = 72;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.font = "700 20px Georgia, serif";
    const tW = ctx.measureText(title.slice(0, 20)).width;
    ctx.font = "600 14px system-ui, -apple-system, sans-serif";
    const sW = subtitle ? ctx.measureText(subtitle.slice(0, 22)).width : 0;
    const boxW = Math.min(286, Math.max(136, Math.ceil(Math.max(tW, sW) + 38)));
    const x = Math.floor((canvas.width - boxW) / 2);
    const y = 8;
    const h = 54;
    ctx.fillStyle = "rgba(7, 10, 16, 0.84)";
    ctx.fillRect(x, y, boxW, h);
    ctx.lineWidth = 1.8;
    ctx.strokeStyle = accentHex;
    ctx.strokeRect(x, y, boxW, h);
    ctx.fillStyle = accentHex;
    ctx.fillRect(x + 5, y + 8, 3.5, h - 16);

    ctx.font = "700 20px Georgia, serif";
    ctx.fillStyle = "#f4ebd8";
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText(title.slice(0, 20), x + 16, y + (subtitle ? 20 : 27));
    if (subtitle) {
      ctx.font = "600 14px system-ui, -apple-system, sans-serif";
      ctx.fillStyle = "#cbd5e1";
      ctx.fillText(subtitle.slice(0, 22), x + 16, y + 40);
    }
  }
  const tex = new CanvasTexture(canvas);
  tex.colorSpace = SRGBColorSpace;
  const sp = new Sprite(new SpriteMaterial({ map: tex, transparent: true, depthWrite: false, depthTest: false }));
  sp.scale.set(3.2, 0.78, 1);
  sp.renderOrder = 20;
  return sp;
}

function addBox(parent: Group, w: number, h: number, d: number, mat: MeshStandardMaterial | MeshBasicMaterial, x: number, y: number, z: number, shadow = false) {
  const m = new Mesh(new BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  if (shadow) { m.castShadow = true; m.receiveShadow = true; }
  parent.add(m);
  return m;
}
function addCyl(parent: Group, rt: number, rb: number, h: number, segs: number, mat: MeshStandardMaterial | MeshBasicMaterial, x: number, y: number, z: number, shadow = false) {
  const m = new Mesh(new CylinderGeometry(rt, rb, h, segs), mat);
  m.position.set(x, y, z);
  if (shadow) { m.castShadow = true; m.receiveShadow = true; }
  parent.add(m);
  return m;
}

function groundObjectAtY(obj: Object3D, targetY: number) {
  obj.updateMatrixWorld(true);
  const box = new Box3().setFromObject(obj);
  if (Number.isFinite(box.min.y)) {
    obj.position.y += targetY - box.min.y;
    obj.updateMatrixWorld(true);
  }
}

interface DynamicUnitEntry {
  key: string;
  group: Group;
  rig: RiggedModelInstance | null;
  targetPos: Vector3;
  facingY: number;
  isHero: boolean;
}

export class Overworld3DEngine {
  private canvas: HTMLCanvasElement;
  private handle: KronmarkRendererHandle;
  private scene: Scene;
  private camera: PerspectiveCamera;
  private quality: GfxQuality;
  private reducedMotion: boolean;
  private perfGuard = new FramePerfGuard();
  private onTileClick?: (gx: number, gy: number) => void;
  private getPath?: (gx: number, gy: number) => Array<{ x: number; y: number }> | null;
  private onTileHover?: (tile: { x: number; y: number } | null) => void;
  private onQualityAutoDrop?: (next: GfxQuality) => void;

  private state: Game;
  private zoneId: ZoneId;
  private zone: ZoneConfig;
  private width = 1280;
  private height = 720;
  private disposed = false;
  private rafId = 0;
  private lastTs = 0;
  private elapsed = 0;

  // Majestic Total War / AoW4 strategic twilight vista camera
  private camTarget = new Vector3(0, 0, 0);
  private camDesiredTarget = new Vector3(0, 0, 0);
  private camDist = 27.5;
  private camDesiredDist = 27.5;
  private camYaw = 0.24;
  private camDesiredYaw = 0.24;
  private camPitch = 0.74;

  private skyBgTex: Scene["background"] = null;
  private hemiLight: HemisphereLight;
  private keyLight: DirectionalLight;
  private rimLight: DirectionalLight;
  private heroLight: PointLight;
  private flickerLights: PointLight[] = [];

  private terrainMesh: Mesh;
  private terrainGeo: PlaneGeometry;
  private outerSkirtMesh: Mesh;
  private skirtMat: MeshStandardMaterial;
  private waterMesh: Mesh;
  private waterMat: MeshStandardMaterial;
  private waterNormalTex: ReturnType<typeof loadRepeatTex>;
  private motes: Points;
  private moteMat: PointsMaterial;
  private moteBaseY: Float32Array;

  private worldContentGroup = new Group();
  private unitsGroup = new Group();
  private pathGroup = new Group();
  private hoverRing: Mesh;
  private heroAuraRing: Mesh;

  private anchorTileX = -9999;
  private anchorTileY = -9999;
  private lastStateSignature = "";
  private roadLinks = new Set<string>();

  // Shared dark-fantasy PBR materials
  private rockMat: MeshStandardMaterial;
  private stoneMat: MeshStandardMaterial;
  private ironMat: MeshStandardMaterial;
  private slateMat: MeshStandardMaterial;
  private brassMat: MeshStandardMaterial;
  private barkMat: MeshStandardMaterial;
  private emberMat: MeshStandardMaterial;
  private pineMats: MeshStandardMaterial[];

  private units = new Map<string, DynamicUnitEntry>();
  private glbLoadedCount = 0;
  private treeCount = 0;
  private landmarkCount = 0;

  private raycaster = new Raycaster();
  private pointerNdc = new Vector2();
  private keysDown = new Set<string>();
  private dragging = false;
  private dragButton = 0;
  private dragMoved = false;
  private dragStartX = 0;
  private dragStartY = 0;
  private lastPointerX = 0;
  private lastPointerY = 0;
  private hoveredTile: { x: number; y: number } | null = null;
  private lastPathKey = "";
  private cleanupInput: () => void = () => {};

  constructor(opts: Overworld3DOptions) {
    this.canvas = opts.canvas;
    this.state = opts.initialState;
    this.zoneId = opts.initialZoneId ?? DEFAULT_ZONE_ID;
    this.zone = ZONE_BY_ID[this.zoneId];
    this.quality = opts.quality ?? "ultra";
    this.reducedMotion = Boolean(opts.reducedMotion);
    this.onTileClick = opts.onTileClick;
    this.getPath = opts.getPath;
    this.onTileHover = opts.onTileHover;
    this.onQualityAutoDrop = opts.onQualityAutoDrop;

    this.handle = createKronmarkRenderer(this.canvas, this.quality);
    const renderer = this.handle.renderer;
    renderer.toneMappingExposure = 1.28;

    this.scene = new Scene();
    this.scene.background = new Color(0x0a0f1c);
    this.scene.fog = new FogExp2(0x0d1322, 0.0088);
    this.scene.environment = getGrimdarkEnvMap(renderer);
    applyNightSkyEnvironment(this.scene, renderer);
    this.skyBgTex = this.scene.background;

    this.camera = new PerspectiveCamera(42, 16 / 9, 0.5, 360);

    // Zone-driven atmospheric lighting
    this.hemiLight = new HemisphereLight(this.zone.hemiSky, this.zone.hemiGround, this.zone.hemiIntensity);
    this.scene.add(this.hemiLight);

    this.keyLight = new DirectionalLight(0xffd08c, 2.65);
    this.keyLight.castShadow = this.quality !== "perf";
    this.keyLight.shadow.mapSize.set(2048, 2048);
    this.keyLight.shadow.camera.near = 4;
    this.keyLight.shadow.camera.far = 150;
    const d = 50;
    this.keyLight.shadow.camera.left = -d;
    this.keyLight.shadow.camera.right = d;
    this.keyLight.shadow.camera.top = d;
    this.keyLight.shadow.camera.bottom = -d;
    this.keyLight.shadow.bias = -0.0005;
    this.keyLight.shadow.normalBias = 0.045;
    this.scene.add(this.keyLight);
    this.scene.add(this.keyLight.target);

    this.rimLight = new DirectionalLight(this.zone.rimColor, this.zone.rimIntensity);
    this.rimLight.position.set(-38, 20, -34);
    this.scene.add(this.rimLight);

    this.heroLight = new PointLight(0xf6c96e, 2.4, 14, 1.6);
    this.scene.add(this.heroLight);

    // Poly Haven photogrammetry PBR textures
    const groundDiff = loadRepeatTex("/game/3d/textures/ground_diff.webp", 24, 24, true);
    const groundNor = loadRepeatTex("/game/3d/textures/ground_nor.webp", 24, 24, false);
    const groundRough = loadRepeatTex("/game/3d/textures/ground_rough.webp", 24, 24, false);
    const rockDiff = loadRepeatTex("/game/3d/textures/rock_diff.webp", 2, 2, true);
    const rockNor = loadRepeatTex("/game/3d/textures/rock_nor.webp", 2, 2, false);
    const rockArm = loadRepeatTex("/game/3d/textures/rock_arm.webp", 2, 2, false);

    this.rockMat = new MeshStandardMaterial({
      map: rockDiff, normalMap: rockNor, normalScale: new Vector2(1.6, 1.6),
      roughnessMap: rockArm, roughness: 0.9, metalness: 0.14, color: new Color(0x69717d),
    });
    this.stoneMat = new MeshStandardMaterial({
      map: rockDiff, normalMap: rockNor, normalScale: new Vector2(1.25, 1.25),
      roughnessMap: rockArm, roughness: 0.82, metalness: 0.22, color: new Color(0x7c8492),
    });
    this.ironMat = new MeshStandardMaterial({
      color: new Color(0x252b34), roughness: 0.38, metalness: 0.82, envMapIntensity: 1.5,
    });
    this.slateMat = new MeshStandardMaterial({
      color: new Color(0x19212e), roughness: 0.56, metalness: 0.42,
    });
    this.brassMat = new MeshStandardMaterial({
      color: new Color(0xc99a42), roughness: 0.34, metalness: 0.86, emissive: new Color(0x241704), emissiveIntensity: 0.45,
    });
    this.barkMat = new MeshStandardMaterial({
      color: new Color(0x2b1e16), roughness: 0.94, metalness: 0.04,
    });
    this.emberMat = new MeshStandardMaterial({
      color: new Color(0xffb347), emissive: new Color(0xff6b12), emissiveIntensity: 2.8, roughness: 0.2,
    });
    this.pineMats = [
      new MeshStandardMaterial({ color: new Color(0x14271d), roughness: 0.88, metalness: 0.05 }),
      new MeshStandardMaterial({ color: new Color(0x1b3326), roughness: 0.86, metalness: 0.06 }),
      new MeshStandardMaterial({ color: new Color(0x1a3330), roughness: 0.84, metalness: 0.08 }),
    ];

    // Continuous sculpted heightfield terrain
    const windowWorld = WINDOW_TILES * OVERWORLD_TILE_SIZE;
    this.terrainGeo = new PlaneGeometry(windowWorld, windowWorld, TERRAIN_SEGS, TERRAIN_SEGS);
    this.terrainGeo.rotateX(-Math.PI / 2);
    const vCount = this.terrainGeo.attributes.position.count;
    this.terrainGeo.setAttribute("color", new Float32BufferAttribute(new Float32Array(vCount * 3), 3));
    this.terrainMesh = new Mesh(
      this.terrainGeo,
      new MeshStandardMaterial({
        map: groundDiff, normalMap: groundNor, normalScale: new Vector2(1.55, 1.55),
        roughnessMap: groundRough, roughness: 0.9, metalness: 0.06, vertexColors: true,
      })
    );
    this.terrainMesh.receiveShadow = true;
    this.scene.add(this.terrainMesh);

    // Vast outer rolling mountain skirt (eliminates any black void)
    const skirtGeo = new PlaneGeometry(360, 360, 48, 48);
    skirtGeo.rotateX(-Math.PI / 2);
    const sPos = skirtGeo.attributes.position;
    for (let i = 0; i < sPos.count; i++) {
      const sx = sPos.getX(i);
      const sz = sPos.getZ(i);
      const dist = Math.hypot(sx, sz);
      const hill = dist > 54 ? Math.min(11, (dist - 54) * 0.11) * (0.65 + 0.35 * Math.sin(sx * 0.07) * Math.cos(sz * 0.07)) : -0.65;
      sPos.setY(i, hill);
    }
    skirtGeo.computeVertexNormals();
    this.skirtMat = new MeshStandardMaterial({ map: rockDiff, normalMap: rockNor, color: new Color(this.zone.skirtColor), roughness: 0.95 });
    this.outerSkirtMesh = new Mesh(skirtGeo, this.skirtMat);
    this.outerSkirtMesh.position.y = -0.35;
    this.scene.add(this.outerSkirtMesh);

    // Shimmering dark twilight specular water plane
    this.waterNormalTex = loadRepeatTex("/game/3d/textures/ground_nor.webp", 28, 28, false);
    const waterGeo = new PlaneGeometry(300, 300, 1, 1);
    waterGeo.rotateX(-Math.PI / 2);
    this.waterMat = new MeshStandardMaterial({
      color: new Color(this.zone.waterColor), normalMap: this.waterNormalTex, normalScale: new Vector2(0.5, 0.5),
      roughness: 0.12, metalness: 0.72, transparent: true, opacity: this.zone.waterOpacity, envMapIntensity: 2.0,
    });
    this.waterMesh = new Mesh(waterGeo, this.waterMat);
    this.waterMesh.position.y = SEA_LEVEL;
    this.waterMesh.receiveShadow = true;
    this.scene.add(this.waterMesh);

    // Subtle atmospheric twilight embers/spores
    const moteCount = 72;
    const motePos = new Float32Array(moteCount * 3);
    this.moteBaseY = new Float32Array(moteCount);
    for (let i = 0; i < moteCount; i++) {
      motePos[i * 3] = (hash2d(i, 1, 7) - 0.5) * 90;
      const by = 1.4 + hash2d(i, 2, 7) * 7.2;
      motePos[i * 3 + 1] = by;
      this.moteBaseY[i] = by;
      motePos[i * 3 + 2] = (hash2d(i, 3, 7) - 0.5) * 90;
    }
    const moteGeo = new BufferGeometry();
    moteGeo.setAttribute("position", new Float32BufferAttribute(motePos, 3));
    this.moteMat = new PointsMaterial({ color: this.zone.moteColor, size: this.zone.moteSize, transparent: true, opacity: 0.55, blending: AdditiveBlending, depthWrite: false });
    this.motes = new Points(moteGeo, this.moteMat);
    this.scene.add(this.motes);

    this.scene.add(this.worldContentGroup);
    this.scene.add(this.unitsGroup);
    this.scene.add(this.pathGroup);

    const hoverGeo = new RingGeometry(OVERWORLD_TILE_SIZE * 0.36, OVERWORLD_TILE_SIZE * 0.46, 32);
    hoverGeo.rotateX(-Math.PI / 2);
    this.hoverRing = new Mesh(hoverGeo, new MeshBasicMaterial({ color: 0xf4c862, transparent: true, opacity: 0.85, side: DoubleSide, depthWrite: false }));
    this.hoverRing.visible = false;
    this.scene.add(this.hoverRing);

    const auraGeo = new RingGeometry(OVERWORLD_TILE_SIZE * 0.28, OVERWORLD_TILE_SIZE * 0.38, 32);
    auraGeo.rotateX(-Math.PI / 2);
    this.heroAuraRing = new Mesh(auraGeo, new MeshBasicMaterial({ color: 0x60a5fa, transparent: true, opacity: 0.72, side: DoubleSide, depthWrite: false }));
    this.scene.add(this.heroAuraRing);

    const activeHero = this.state.players[this.state.turn].hero;
    const [hx, hz] = this.tileToWorld(activeHero.x, activeHero.y);
    this.camTarget.set(hx, 0, hz);
    this.camDesiredTarget.set(hx, 0, hz);

    this.applyZoneAtmosphere();
    this.syncState(this.state, true);
    this.updateCameraTransform();
    this.bindInput();
    this.lastTs = performance.now();
    this.loop(this.lastTs);
  }

  public tileToWorld(gx: number, gy: number): [number, number] {
    return [(gx - this.state.w / 2 + 0.5) * OVERWORLD_TILE_SIZE, (gy - this.state.h / 2 + 0.5) * OVERWORLD_TILE_SIZE];
  }

  public worldToTile(wx: number, wz: number): { x: number; y: number } | null {
    const gx = Math.floor(wx / OVERWORLD_TILE_SIZE + this.state.w / 2);
    const gy = Math.floor(wz / OVERWORLD_TILE_SIZE + this.state.h / 2);
    if (gx < 0 || gy < 0 || gx >= this.state.w || gy >= this.state.h) return null;
    return { x: gx, y: gy };
  }

  private sampleTile(gx: number, gy: number): Terrain | null {
    if (gx < 0 || gy < 0 || gx >= this.state.w || gy >= this.state.h) return null;
    return this.state.terrain[gy * this.state.w + gx] ?? null;
  }

  private sampleSeen(gx: number, gy: number): number {
    if (gx < 0 || gy < 0 || gx >= this.state.w || gy >= this.state.h) return 0;
    const seenArr = this.state.seen[this.state.turn];
    return seenArr && seenArr[gy * this.state.w + gx] ? 1 : 0;
  }

  /** Compute worn cobblestone/dirt road links connecting towns to nearby mines & sites. */
  private computeRoadLinks() {
    this.roadLinks.clear();
    const addLine = (x0: number, y0: number, x1: number, y1: number) => {
      let cx = x0;
      let cy = y0;
      for (let step = 0; step < 12; step++) {
        const t = this.sampleTile(cx, cy);
        if (t && t !== "water" && t !== "mountain") {
          this.roadLinks.add(String(cx) + "," + String(cy));
        }
        if (cx === x1 && cy === y1) break;
        if (Math.abs(x1 - cx) >= Math.abs(y1 - cy)) cx += Math.sign(x1 - cx);
        else cy += Math.sign(y1 - cy);
      }
    };
    for (const town of this.state.towns) {
      for (const m of this.state.mines) {
        if (Math.hypot(m.x - town.x, m.y - town.y) <= 5.5) addLine(town.x, town.y, m.x, m.y);
      }
      for (const s of this.state.sites) {
        if (Math.hypot(s.x - town.x, s.y - town.y) <= 5.0) addLine(town.x, town.y, s.x, s.y);
      }
    }
  }

  public terrainHeight(wx: number, wz: number): number {
    const fx = wx / OVERWORLD_TILE_SIZE + this.state.w / 2 - 0.5;
    const fz = wz / OVERWORLD_TILE_SIZE + this.state.h / 2 - 0.5;
    const x0 = Math.floor(fx);
    const z0 = Math.floor(fz);
    const tx = Math.max(0, Math.min(1, fx - x0));
    const tz = Math.max(0, Math.min(1, fz - z0));
    const sx = tx * tx * (3 - 2 * tx);
    const sz = tz * tz * (3 - 2 * tz);

    const hAt = (gx: number, gy: number) => {
      const baseH = biomeBaseHeight(this.sampleTile(gx, gy));
      return this.roadLinks.has(String(gx) + "," + String(gy)) ? Math.min(baseH, 0.22) : baseH;
    };
    const h0 = hAt(x0, z0) + (hAt(x0 + 1, z0) - hAt(x0, z0)) * sx;
    const h1 = hAt(x0, z0 + 1) + (hAt(x0 + 1, z0 + 1) - hAt(x0, z0 + 1)) * sx;
    const base = h0 + (h1 - h0) * sz;
    const undulation =
      Math.sin(wx * 0.095 + 0.7) * Math.cos(wz * 0.09 - 0.4) * 0.58 +
      Math.sin(wx * 0.26 - wz * 0.22) * 0.16;
    return base + undulation;
  }

  private sampleSmoothSeen(wx: number, wz: number): number {
    const fx = wx / OVERWORLD_TILE_SIZE + this.state.w / 2 - 0.5;
    const fz = wz / OVERWORLD_TILE_SIZE + this.state.h / 2 - 0.5;
    const x0 = Math.floor(fx);
    const z0 = Math.floor(fz);
    const tx = Math.max(0, Math.min(1, fx - x0));
    const tz = Math.max(0, Math.min(1, fz - z0));
    const s0 = this.sampleSeen(x0, z0) * (1 - tx) + this.sampleSeen(x0 + 1, z0) * tx;
    const s1 = this.sampleSeen(x0, z0 + 1) * (1 - tx) + this.sampleSeen(x0 + 1, z0 + 1) * tx;
    return s0 * (1 - tz) + s1 * tz;
  }

  private sampleSmoothColor(wx: number, wz: number, h: number): [number, number, number] {
    const fx = wx / OVERWORLD_TILE_SIZE + this.state.w / 2 - 0.5;
    const fz = wz / OVERWORLD_TILE_SIZE + this.state.h / 2 - 0.5;
    const x0 = Math.floor(fx);
    const z0 = Math.floor(fz);
    const tx = Math.max(0, Math.min(1, fx - x0));
    const tz = Math.max(0, Math.min(1, fz - z0));
    const cAt = (gx: number, gy: number) => biomeColorRGB(this.sampleTile(gx, gy), h, this.roadLinks.has(String(gx) + "," + String(gy)), this.zone);
    const c00 = cAt(x0, z0);
    const c10 = cAt(x0 + 1, z0);
    const c01 = cAt(x0, z0 + 1);
    const c11 = cAt(x0 + 1, z0 + 1);
    return [
      (c00[0] * (1 - tx) + c10[0] * tx) * (1 - tz) + (c01[0] * (1 - tx) + c11[0] * tx) * tz,
      (c00[1] * (1 - tx) + c10[1] * tx) * (1 - tz) + (c01[1] * (1 - tx) + c11[1] * tx) * tz,
      (c00[2] * (1 - tx) + c10[2] * tx) * (1 - tz) + (c01[2] * (1 - tx) + c11[2] * tx) * tz,
    ];
  }

  public centerOnTile(gx: number, gy: number, instant = false) {
    const [wx, wz] = this.tileToWorld(gx, gy);
    this.camDesiredTarget.set(wx, 0, wz);
    if (instant) this.camTarget.set(wx, 0, wz);
  }

  public centerOnHero(instant = false) {
    const hero = this.state.players[this.state.turn].hero;
    this.centerOnTile(hero.x, hero.y, instant);
  }

  public setQuality(q: GfxQuality) {
    this.quality = q;
    this.handle.setQuality(q);
    this.keyLight.castShadow = q !== "perf";
  }

  public resize(w: number, h: number) {
    this.width = Math.max(1, Math.floor(w));
    this.height = Math.max(1, Math.floor(h));
    this.handle.resize(this.width, this.height);
    this.camera.aspect = this.width / this.height;
    this.camera.updateProjectionMatrix();
  }

  public getStats(): Overworld3DStats {
    return {
      width: this.width,
      height: this.height,
      terrainVerts: this.terrainGeo.attributes.position.count,
      treeCount: this.treeCount,
      landmarkCount: this.landmarkCount,
      unitCount: this.units.size,
      glbLoaded: this.glbLoadedCount,
      isSoftwareGl: this.handle.isSoftwareGl,
      zoneId: this.zoneId,
    };
  }

  public getZone(): ZoneId {
    return this.zoneId;
  }

  public setZone(nextZoneId: ZoneId) {
    if (this.zoneId === nextZoneId || !ZONE_BY_ID[nextZoneId]) return;
    this.zoneId = nextZoneId;
    this.zone = ZONE_BY_ID[nextZoneId];
    this.applyZoneAtmosphere();
    this.rebuildTerrainWindow();
    this.rebuildWorldContent();
  }

  private applyZoneAtmosphere() {
    const z = this.zone;
    this.scene.background = z.architecture === "alien" ? new Color(z.skyHex) : (this.skyBgTex ?? new Color(z.skyHex));
    const fog = this.scene.fog as FogExp2;
    fog.color.setHex(z.fogHex);
    fog.density = z.fogDensity;
    this.hemiLight.color.setHex(z.hemiSky);
    this.hemiLight.groundColor.setHex(z.hemiGround);
    this.hemiLight.intensity = z.hemiIntensity;
    this.keyLight.color.setHex(z.keyColor);
    this.keyLight.intensity = z.keyIntensity;
    this.rimLight.color.setHex(z.rimColor);
    this.rimLight.intensity = z.rimIntensity;
    this.heroLight.color.setHex(z.heroLightColor);
    this.waterMat.color.setHex(z.waterColor);
    this.waterMat.opacity = z.waterOpacity;
    this.skirtMat.color.setHex(z.skirtColor);
    this.moteMat.color.setHex(z.moteColor);
    this.moteMat.size = z.moteSize;
    this.rockMat.color.setHex(z.rockTint);
    this.stoneMat.color.setHex(z.stoneTint);
    this.slateMat.color.setHex(z.slateTint);
    this.barkMat.color.setHex(z.barkTint);
    this.emberMat.color.setHex(z.emberColor);
    this.emberMat.emissive.setHex(z.emberEmissive);
    for (let i = 0; i < 3; i++) this.pineMats[i].color.setHex(z.pineTints[i]);
  }

  public syncState(nextState: Game, forceRebuild = false) {
    this.state = nextState;
    const p0 = nextState.players[0].hero;
    const p1 = nextState.players[1].hero;
    const sig = [
      nextState.seed, nextState.day, nextState.turn,
      p0.x, p0.y, p1.x, p1.y,
      nextState.lord?.x ?? -1, nextState.lord?.y ?? -1,
      nextState.monsters.length, nextState.chests.length,
      nextState.towns.map((t) => String(t.id) + ":" + String(t.owner)).join(","),
      nextState.mines.map((m) => String(m.x) + "," + String(m.y) + ":" + String(m.owner)).join(","),
      nextState.sites.map((s) => (s.used ? "1" : "0")).join(""),
      nextState.supplyRoutes?.length ?? 0,
    ].join("|");

    const centerTile = this.worldToTile(this.camTarget.x, this.camTarget.z) ?? { x: p0.x, y: p0.y };
    const anchorMoved = Math.abs(centerTile.x - this.anchorTileX) >= 4 || Math.abs(centerTile.y - this.anchorTileY) >= 4;

    if (forceRebuild || anchorMoved || sig !== this.lastStateSignature) {
      this.anchorTileX = centerTile.x;
      this.anchorTileY = centerTile.y;
      this.lastStateSignature = sig;
      this.computeRoadLinks();
      this.rebuildTerrainWindow();
      this.rebuildWorldContent();
    }

    this.syncDynamicUnits();
    if (this.hoveredTile) this.rebuildPathPreview(this.hoveredTile.x, this.hoveredTile.y, true);
  }

  private rebuildTerrainWindow() {
    const [cx, cz] = this.tileToWorld(this.anchorTileX, this.anchorTileY);
    this.terrainMesh.position.set(cx, 0, cz);
    this.outerSkirtMesh.position.set(cx, -0.35, cz);
    this.waterMesh.position.set(cx, SEA_LEVEL, cz);
    this.motes.position.set(cx, 0, cz);

    const pos = this.terrainGeo.attributes.position;
    const col = this.terrainGeo.attributes.color;
    for (let i = 0; i < pos.count; i++) {
      const wx = cx + pos.getX(i);
      const wz = cz + pos.getZ(i);
      const h = this.terrainHeight(wx, wz);
      pos.setY(i, h);
      const [r, g, b] = this.sampleSmoothColor(wx, wz, h);
      const seen = this.sampleSmoothSeen(wx, wz);
      const fogMul = 0.25 + 0.75 * seen;
      col.setXYZ(i, r * fogMul, g * fogMul, b * fogMul + (1 - seen) * 0.035);
    }
    pos.needsUpdate = true;
    col.needsUpdate = true;
    this.terrainGeo.computeVertexNormals();
  }

  private hasNeighborTerrain(gx: number, gy: number, target: Terrain): boolean {
    return (
      this.sampleTile(gx + 1, gy) === target ||
      this.sampleTile(gx - 1, gy) === target ||
      this.sampleTile(gx, gy + 1) === target ||
      this.sampleTile(gx, gy - 1) === target
    );
  }

  private buildWroughtBrazier(x: number, y: number, z: number): Group {
    const g = new Group();
    g.position.set(x, y, z);
    addCyl(g, 0.06, 0.14, 0.85, 6, this.ironMat, 0, 0.42, 0);
    addCyl(g, 0.24, 0.11, 0.24, 8, this.ironMat, 0, 0.92, 0);
    const f = new Mesh(new IcosahedronGeometry(0.15, 0), this.emberMat);
    f.position.y = 1.08;
    g.add(f);
    return g;
  }

  private rebuildWorldContent() {
    disposeObject3D(this.worldContentGroup);
    this.worldContentGroup.clear();
    this.flickerLights = [];
    this.treeCount = 0;
    this.landmarkCount = 0;

    const halfWin = Math.floor(WINDOW_TILES / 2) - 1;
    const minX = Math.max(0, this.anchorTileX - halfWin);
    const maxX = Math.min(this.state.w - 1, this.anchorTileX + halfWin);
    const minY = Math.max(0, this.anchorTileY - halfWin);
    const maxY = Math.min(this.state.h - 1, this.anchorTileY + halfWin);

    const occupied = new Set<string>();
    for (const t of this.state.towns) occupied.add(String(t.x) + "," + String(t.y));
    for (const m of this.state.mines) occupied.add(String(m.x) + "," + String(m.y));
    for (const s of this.state.sites) occupied.add(String(s.x) + "," + String(s.y));
    for (const c of this.state.chests) occupied.add(String(c.x) + "," + String(c.y));

    const arch = this.zone.architecture;
    const trees: Array<{ x: number; y: number; z: number; scale: number; rot: number; lx: number; lz: number; tint: number }> = [];
    const peaks: Array<{ x: number; y: number; z: number; sx: number; sy: number; sz: number; rot: number }> = [];
    const edgeRocks: Array<{ x: number; y: number; z: number; s: number; rot: number }> = [];
    const zoneSpires: Array<{ x: number; y: number; z: number; sx: number; sy: number; sz: number; rot: number; tilt: number }> = [];
    const zoneRuins: Array<{ x: number; y: number; z: number; sx: number; sy: number; sz: number; rot: number }> = [];

    for (let gy = minY; gy <= maxY; gy++) {
      for (let gx = minX; gx <= maxX; gx++) {
        const terr = this.sampleTile(gx, gy);
        if (!terr) continue;
        const key = String(gx) + "," + String(gy);
        if (occupied.has(key)) continue;
        const [wx, wz] = this.tileToWorld(gx, gy);

        if (terr === "forest") {
          const dRoll = hash2d(gx, gy, 19);
          if (arch === "muenster" && dRoll < 0.36) {
            // Contrasting decayed/ruined outer stone quarters
            for (let k = 0; k < 3; k++) {
              const rx = wx + (hash2d(gx, gy, 30 + k * 3) - 0.5) * OVERWORLD_TILE_SIZE * 0.78;
              const rz = wz + (hash2d(gx, gy, 31 + k * 3) - 0.5) * OVERWORLD_TILE_SIZE * 0.78;
              const ry = this.terrainHeight(rx, rz);
              if (ry < SEA_LEVEL + 0.1) continue;
              zoneRuins.push({
                x: rx, y: ry, z: rz,
                sx: 0.55 + hash2d(gx, gy, 32 + k * 3) * 0.65,
                sy: 0.65 + hash2d(gx, gy, 33 + k * 3) * 1.15,
                sz: 0.45 + hash2d(gx, gy, 34 + k * 3) * 0.55,
                rot: Math.floor(hash2d(gx, gy, 35 + k * 3) * 4) * (Math.PI / 2),
              });
            }
          } else if (arch === "muenster" && dRoll < 0.62) {
            // Evolved sci-fi/cyberpunk industrial spires & glowing steel pylons
            const ry = this.terrainHeight(wx, wz);
            if (ry >= SEA_LEVEL + 0.1) {
              zoneSpires.push({
                x: wx, y: ry, z: wz,
                sx: 0.65 + hash2d(gx, gy, 41) * 0.4,
                sy: 2.6 + hash2d(gx, gy, 42) * 2.4,
                sz: 0.65 + hash2d(gx, gy, 43) * 0.4,
                rot: Math.floor(hash2d(gx, gy, 44) * 4) * (Math.PI / 2),
                tilt: 0,
              });
            }
          } else {
            const count = arch === "muenster" ? 3 : 5 + Math.floor(hash2d(gx, gy, 11) * 3);
            for (let k = 0; k < count; k++) {
              const tx = wx + (hash2d(gx, gy, 20 + k * 4) - 0.5) * OVERWORLD_TILE_SIZE * 0.94;
              const tz = wz + (hash2d(gx, gy, 21 + k * 4) - 0.5) * OVERWORLD_TILE_SIZE * 0.94;
              const ty = this.terrainHeight(tx, tz);
              if (ty < SEA_LEVEL + 0.1) continue;
              if (arch === "alien" && k % 3 === 0) {
                zoneSpires.push({
                  x: tx, y: ty - 0.1, z: tz,
                  sx: 0.28 + hash2d(gx, gy, 22 + k * 4) * 0.34,
                  sy: 1.65 + hash2d(gx, gy, 23 + k * 4) * 2.35,
                  sz: 0.28 + hash2d(gx, gy, 24 + k * 4) * 0.34,
                  rot: hash2d(gx, gy, 25 + k * 4) * Math.PI * 2,
                  tilt: (hash2d(gx, gy, 26 + k * 4) - 0.5) * 0.42,
                });
              } else {
                trees.push({
                  x: tx, y: ty - 0.16, z: tz,
                  scale: 0.72 + hash2d(gx, gy, 22 + k * 4) * 0.82,
                  rot: hash2d(gx, gy, 23 + k * 4) * Math.PI * 2,
                  lx: (hash2d(gx, gy, 24 + k * 4) - 0.5) * 0.12,
                  lz: (hash2d(gx, gy, 25 + k * 4) - 0.5) * 0.12,
                  tint: k % 3,
                });
              }
            }
          }
        } else if (terr === "mountain") {
          if (arch === "muenster" && hash2d(gx, gy, 57) > 0.45) {
            zoneSpires.push({
              x: wx, y: this.terrainHeight(wx, wz) - 0.4, z: wz,
              sx: 0.9, sy: 4.2 + hash2d(gx, gy, 58) * 2.6, sz: 0.9,
              rot: Math.floor(hash2d(gx, gy, 59) * 4) * (Math.PI / 2), tilt: 0,
            });
          }
          const count = 2 + Math.floor(hash2d(gx, gy, 51) * 2);
          for (let k = 0; k < count; k++) {
            const px = wx + (hash2d(gx, gy, 60 + k * 3) - 0.5) * OVERWORLD_TILE_SIZE * 0.65;
            const pz = wz + (hash2d(gx, gy, 61 + k * 3) - 0.5) * OVERWORLD_TILE_SIZE * 0.65;
            peaks.push({
              x: px, y: this.terrainHeight(px, pz) - 0.95, z: pz,
              sx: 1.15 + hash2d(gx, gy, 62 + k * 3) * 1.05,
              sy: 1.55 + hash2d(gx, gy, 63 + k * 3) * 1.65,
              sz: 1.15 + hash2d(gx, gy, 64 + k * 3) * 1.05,
              rot: hash2d(gx, gy, 65 + k * 3) * Math.PI * 2,
            });
          }
        } else if (terr === "grass" || terr === "sand") {
          // Natural sparse moss-rock clusters ONLY along shorelines, cliffs & forest edges (NEVER Playmobil dots on open plains)
          const onEdge =
            this.hasNeighborTerrain(gx, gy, "water") ||
            this.hasNeighborTerrain(gx, gy, "mountain") ||
            this.hasNeighborTerrain(gx, gy, "forest");
          if (onEdge && hash2d(gx, gy, 71) > 0.64) {
            const rx = wx + (hash2d(gx, gy, 72) - 0.5) * OVERWORLD_TILE_SIZE * 0.72;
            const rz = wz + (hash2d(gx, gy, 73) - 0.5) * OVERWORLD_TILE_SIZE * 0.72;
            const ry = this.terrainHeight(rx, rz);
            if (ry > SEA_LEVEL + 0.04) {
              edgeRocks.push({ x: rx, y: ry - 0.14, z: rz, s: 0.42 + hash2d(gx, gy, 74) * 0.55, rot: hash2d(gx, gy, 75) * 6.28 });
            }
          }
        } else if (terr === "road") {
          // Wrought-iron brazier ONLY at road junctions (3+ road neighbors)
          const rn =
            (this.sampleTile(gx + 1, gy) === "road" ? 1 : 0) +
            (this.sampleTile(gx - 1, gy) === "road" ? 1 : 0) +
            (this.sampleTile(gx, gy + 1) === "road" ? 1 : 0) +
            (this.sampleTile(gx, gy - 1) === "road" ? 1 : 0);
          if (rn >= 3) {
            const bx = wx + 1.15;
            const bz = wz + 1.15;
            this.worldContentGroup.add(this.buildWroughtBrazier(bx, this.terrainHeight(bx, bz), bz));
          }
        }
      }
    }

    // 1. Gnarled Dark Northern Pines (4 organically displaced jagged drooping bough tiers + gnarled bark)
    this.treeCount = trees.length;
    if (trees.length > 0) {
      const trunkGeo = new CylinderGeometry(0.09, 0.19, 1.15, 6);
      trunkGeo.translate(0, 0.52, 0);
      const b1 = createGnarledBoughGeo(0.95, 0.34, 1.25, 1.1);
      b1.translate(0, 1.28, 0);
      const b2 = createGnarledBoughGeo(0.76, 0.26, 1.18, 2.7);
      b2.translate(0, 2.02, 0);
      const b3 = createGnarledBoughGeo(0.56, 0.18, 1.08, 4.3);
      b3.translate(0, 2.72, 0);
      const b4 = createGnarledBoughGeo(0.36, 0.04, 0.96, 5.9);
      b4.translate(0, 3.36, 0);

      const mTrunk = new InstancedMesh(trunkGeo, this.barkMat, trees.length);
      mTrunk.castShadow = true;
      const buckets = [0, 1, 2].map((t) => trees.filter((tr) => tr.tint === t));
      const dummy = new Object3D();
      for (let i = 0; i < trees.length; i++) {
        const t = trees[i];
        dummy.position.set(t.x, t.y, t.z);
        dummy.rotation.set(t.lx, t.rot, t.lz);
        dummy.scale.setScalar(t.scale);
        dummy.updateMatrix();
        mTrunk.setMatrixAt(i, dummy.matrix);
      }
      mTrunk.instanceMatrix.needsUpdate = true;
      this.worldContentGroup.add(mTrunk);

      buckets.forEach((list, idx) => {
        if (list.length === 0) return;
        const mat = this.pineMats[idx];
        const layers = [b1, b2, b3, b4].map((geo) => {
          const im = new InstancedMesh(geo, mat, list.length);
          im.castShadow = true;
          im.receiveShadow = true;
          return im;
        });
        for (let i = 0; i < list.length; i++) {
          const t = list[i];
          dummy.position.set(t.x, t.y, t.z);
          dummy.rotation.set(t.lx, t.rot, t.lz);
          dummy.scale.setScalar(t.scale);
          dummy.updateMatrix();
          for (const im of layers) im.setMatrixAt(i, dummy.matrix);
        }
        for (const im of layers) {
          im.instanceMatrix.needsUpdate = true;
          this.worldContentGroup.add(im);
        }
      });
    }

    // 2. Jagged Craggy Basalt Mountain Peaks
    if (peaks.length > 0) {
      const peakGeo = createCraggyRockGeo(1.45, 2, 1.9, 0.55);
      const mPeaks = new InstancedMesh(peakGeo, this.rockMat, peaks.length);
      mPeaks.castShadow = true;
      mPeaks.receiveShadow = true;
      const d = new Object3D();
      for (let i = 0; i < peaks.length; i++) {
        const p = peaks[i];
        d.position.set(p.x, p.y, p.z);
        d.rotation.set(0, p.rot, 0);
        d.scale.set(p.sx, p.sy, p.sz);
        d.updateMatrix();
        mPeaks.setMatrixAt(i, d.matrix);
      }
      mPeaks.instanceMatrix.needsUpdate = true;
      this.worldContentGroup.add(mPeaks);
    }

    // 3. Sparse Craggy Edge Rocks along shorelines, cliffs & forest borders ONLY
    if (edgeRocks.length > 0) {
      const rGeo = createCraggyRockGeo(0.95, 1, 3.3, 0.12);
      const mR = new InstancedMesh(rGeo, this.rockMat, edgeRocks.length);
      mR.castShadow = true;
      mR.receiveShadow = true;
      const d = new Object3D();
      for (let i = 0; i < edgeRocks.length; i++) {
        const r = edgeRocks[i];
        d.position.set(r.x, r.y, r.z);
        d.rotation.set(r.rot * 0.25, r.rot, 0);
        d.scale.set(r.s * 1.35, r.s * 0.72, r.s * 1.1);
        d.updateMatrix();
        mR.setMatrixAt(i, d.matrix);
      }
      mR.instanceMatrix.needsUpdate = true;
      this.worldContentGroup.add(mR);
    }

    // 3b. Zone-specific contrasting district props (Muenster ruined outer quarters & sci-fi spires / Kepler-IX crystal spires)
    if (zoneRuins.length > 0) {
      const ruinGeo = new BoxGeometry(1, 1, 1);
      ruinGeo.translate(0, 0.5, 0);
      const mRuins = new InstancedMesh(ruinGeo, this.rockMat, zoneRuins.length);
      mRuins.castShadow = true;
      mRuins.receiveShadow = true;
      const d = new Object3D();
      for (let i = 0; i < zoneRuins.length; i++) {
        const r = zoneRuins[i];
        d.position.set(r.x, r.y - 0.08, r.z);
        d.rotation.set(0, r.rot, (i % 3 - 1) * 0.05);
        d.scale.set(r.sx, r.sy, r.sz);
        d.updateMatrix();
        mRuins.setMatrixAt(i, d.matrix);
      }
      mRuins.instanceMatrix.needsUpdate = true;
      this.worldContentGroup.add(mRuins);
    }
    if (zoneSpires.length > 0) {
      const d = new Object3D();
      if (arch === "alien") {
        const crysGeo = new CylinderGeometry(0.06, 0.48, 1.0, 6);
        crysGeo.translate(0, 0.5, 0);
        const crysMat = new MeshStandardMaterial({
          color: 0x38bdf8, emissive: 0x9333ea, emissiveIntensity: 1.55, roughness: 0.18, metalness: 0.35,
        });
        const mCrys = new InstancedMesh(crysGeo, crysMat, zoneSpires.length);
        mCrys.castShadow = true;
        for (let i = 0; i < zoneSpires.length; i++) {
          const s = zoneSpires[i];
          d.position.set(s.x, s.y, s.z);
          d.rotation.set(s.tilt, s.rot, s.tilt * 0.6);
          d.scale.set(s.sx, s.sy, s.sz);
          d.updateMatrix();
          mCrys.setMatrixAt(i, d.matrix);
        }
        mCrys.instanceMatrix.needsUpdate = true;
        this.worldContentGroup.add(mCrys);
      } else {
        const towerGeo = new BoxGeometry(1, 1, 1);
        towerGeo.translate(0, 0.5, 0);
        const mBase = new InstancedMesh(towerGeo, this.slateMat, zoneSpires.length);
        const mCrown = new InstancedMesh(towerGeo, this.ironMat, zoneSpires.length);
        mBase.castShadow = mCrown.castShadow = true;
        mBase.receiveShadow = mCrown.receiveShadow = true;
        const beaconGeo = new BoxGeometry(0.12, 0.95, 0.12);
        const beaconMat = new MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x38bdf8, emissiveIntensity: 2.4, roughness: 0.2 });
        const mBeacon = new InstancedMesh(beaconGeo, beaconMat, zoneSpires.length);
        for (let i = 0; i < zoneSpires.length; i++) {
          const s = zoneSpires[i];
          d.position.set(s.x, s.y - 0.12, s.z);
          d.rotation.set(0, s.rot, 0);
          d.scale.set(s.sx, s.sy * 0.68, s.sz);
          d.updateMatrix();
          mBase.setMatrixAt(i, d.matrix);
          d.position.set(s.x, s.y + s.sy * 0.62, s.z);
          d.scale.set(s.sx * 0.56, s.sy * 0.42, s.sz * 0.56);
          d.updateMatrix();
          mCrown.setMatrixAt(i, d.matrix);
          d.position.set(s.x, s.y + s.sy * 0.92, s.z);
          d.scale.set(1, 1, 1);
          d.updateMatrix();
          mBeacon.setMatrixAt(i, d.matrix);
        }
        mBase.instanceMatrix.needsUpdate = true;
        mCrown.instanceMatrix.needsUpdate = true;
        mBeacon.instanceMatrix.needsUpdate = true;
        this.worldContentGroup.add(mBase, mCrown, mBeacon);
      }
    }

    // 4. Monumental Dark-Fantasy / Sci-Fi Landmarks
    for (const town of this.state.towns) {
      if (town.x < minX || town.x > maxX || town.y < minY || town.y > maxY) continue;
      this.worldContentGroup.add(this.buildCastleLandmark(town));
      this.landmarkCount++;
    }
    for (const mine of this.state.mines) {
      if (mine.x < minX || mine.x > maxX || mine.y < minY || mine.y > maxY) continue;
      if (!this.sampleSeen(mine.x, mine.y)) continue;
      this.worldContentGroup.add(this.buildMineLandmark(mine));
      this.landmarkCount++;
    }
    for (const site of this.state.sites) {
      if (site.x < minX || site.x > maxX || site.y < minY || site.y > maxY) continue;
      if (!this.sampleSeen(site.x, site.y)) continue;
      this.worldContentGroup.add(this.buildSiteLandmark(site));
      this.landmarkCount++;
    }
    for (const chest of this.state.chests) {
      if (chest.x < minX || chest.x > maxX || chest.y < minY || chest.y > maxY) continue;
      if (!this.sampleSeen(chest.x, chest.y)) continue;
      this.worldContentGroup.add(this.buildChestProp(chest.x, chest.y));
      this.landmarkCount++;
    }

    // 5. Golden Supply Routes & Grounded Convoys
    if (this.state.supplyRoutes) {
      for (const route of this.state.supplyRoutes) {
        if (route.path.length < 2) continue;
        const pts: Vector3[] = [];
        let anyIn = false;
        for (const step of route.path) {
          if (step.x >= minX && step.x <= maxX && step.y >= minY && step.y <= maxY) anyIn = true;
          const [wx, wz] = this.tileToWorld(step.x, step.y);
          pts.push(new Vector3(wx, this.terrainHeight(wx, wz) + 0.14, wz));
        }
        if (!anyIn) continue;
        const segPts: Vector3[] = [];
        for (let i = 0; i < pts.length - 1; i++) segPts.push(pts[i], pts[i + 1]);
        this.worldContentGroup.add(
          new LineSegments(
            new BufferGeometry().setFromPoints(segPts),
            new LineBasicMaterial({ color: route.status === "active" ? 0xe5b84b : 0xef4444, transparent: true, opacity: 0.7 })
          )
        );
        const st = route.path[Math.max(0, Math.min(route.path.length - 1, Math.floor(route.progress)))];
        if (st.x >= minX && st.x <= maxX && st.y >= minY && st.y <= maxY) {
          const [cx, cz] = this.tileToWorld(st.x, st.y);
          const cart = new Group();
          cart.position.set(cx, this.terrainHeight(cx, cz), cz);
          const body = new Mesh(new BoxGeometry(0.95, 0.44, 0.56), this.barkMat);
          body.position.y = 0.34;
          body.castShadow = true;
          const trim = new Mesh(new BoxGeometry(0.98, 0.12, 0.58), this.ironMat);
          trim.position.y = 0.52;
          cart.add(body, trim);
          this.worldContentGroup.add(cart);
        }
      }
    }
  }

  /** Monumental Zone-Aware Town Landmark: Kronmark Citadel, Sektor Muenster (St.-Paulus-Dom + Prinzipalmarkt), or Kepler-IX Orbital Outpost. */
  private buildCastleLandmark(town: Town): Group {
    const g = new Group();
    const [wx, wz] = this.tileToWorld(town.x, town.y);
    g.position.set(wx, this.terrainHeight(wx, wz), wz);
    const isPlayer = town.owner === 0;
    const accentNum = town.lordHold ? 0xa855f7 : isPlayer ? 0x38bdf8 : 0xef4444;
    const accentHex = town.lordHold ? "#c084fc" : isPlayer ? "#60a5fa" : "#f87171";
    const glowMat = new MeshStandardMaterial({ color: accentNum, emissive: accentNum, emissiveIntensity: 2.0, roughness: 0.25 });
    const winMat = new MeshBasicMaterial({ color: 0xffb85c });

    if (this.zone.architecture === "muenster") {
      return this.buildMuensterLandmark(g, town, accentHex, glowMat, winMat);
    }
    if (this.zone.architecture === "alien") {
      return this.buildAlienOutpostLandmark(g, town, accentHex, glowMat);
    }

    addCyl(g, 2.35, 2.75, 1.45, 8, this.rockMat, 0, -0.35, 0, true).rotation.y = Math.PI / 8;
    addBox(g, 3.2, 0.36, 3.2, this.stoneMat, 0, 0.45, 0, true);
    addBox(g, 2.8, 1.25, 2.8, this.stoneMat, 0, 1.15, 0, true);
    addBox(g, 2.9, 0.14, 2.9, this.ironMat, 0, 1.72, 0);

    const merlonGeo = new BoxGeometry(0.28, 0.3, 0.24);
    for (let i = -3; i <= 3; i += 2) {
      for (const [mx, mz, ry] of [[i * 0.34, -1.32, 0], [i * 0.34, 1.32, 0], [1.32, i * 0.34, Math.PI / 2], [-1.32, i * 0.34, Math.PI / 2]]) {
        const mm = new Mesh(merlonGeo, this.stoneMat); mm.position.set(mx, 1.92, mz); mm.rotation.y = ry; g.add(mm);
      }
    }

    for (const [ox, oz] of [[-1.38, -1.38], [1.38, -1.38], [-1.38, 1.38], [1.38, 1.38]]) {
      addBox(g, 0.86, 2.65, 0.86, this.stoneMat, ox, 1.65, oz, true);
      addBox(g, 1.02, 0.24, 1.02, this.ironMat, ox, 3.02, oz);
      for (const [mx, mz] of [[-0.36, -0.36], [0.36, -0.36], [-0.36, 0.36], [0.36, 0.36]]) {
        addBox(g, 0.24, 0.28, 0.24, this.stoneMat, ox + mx, 3.26, oz + mz);
      }
    }

    addBox(g, 1.62, 2.95, 1.62, this.stoneMat, 0, 2.55, 0, true);
    for (const [rx, rz] of [[-0.84, -0.84], [0.84, -0.84], [-0.84, 0.84], [0.84, 0.84]]) {
      addBox(g, 0.18, 3.2, 0.18, this.ironMat, rx, 2.55, rz);
    }
    addBox(g, 1.18, 0.18, 1.88, this.slateMat, -0.46, 4.38, 0, true).rotation.z = 0.62;
    addBox(g, 1.18, 0.18, 1.88, this.slateMat, 0.46, 4.38, 0, true).rotation.z = -0.62;
    addBox(g, 0.24, 0.28, 1.94, this.ironMat, 0, 4.74, 0);

    addCyl(g, 0.18, 0.34, 0.65, 6, this.ironMat, 0, 5.05, 0);
    addCyl(g, 0.05, 0.12, 1.35, 6, this.ironMat, 0, 5.95, 0);
    addCyl(g, 0.09, 0.09, 0.52, 6, glowMat, 0, 5.65, 0);

    for (const sx of [-0.36, 0, 0.36]) {
      addBox(g, 0.12, 0.68, 0.06, winMat, sx, 3.05, 0.82);
      addBox(g, 0.06, 0.68, 0.12, winMat, 0.82, 3.05, sx);
    }

    addBox(g, 1.24, 1.38, 0.52, this.ironMat, 0, 1.12, 1.48);
    addBox(g, 0.72, 0.94, 0.16, new MeshBasicMaterial({ color: 0xffa940 }), 0, 0.95, 1.68);
    g.add(this.buildWroughtBrazier(-0.88, 0.55, 1.88), this.buildWroughtBrazier(0.88, 0.55, 1.88));

    if (this.flickerLights.length < 4) {
      const pl = new PointLight(0xff9c3b, 3.6, 17, 1.5);
      pl.position.set(0, 2.2, 2.6);
      g.add(pl);
      this.flickerLights.push(pl);
    }

    const label = makeNameplateSprite(town.name, town.lordHold ? "Archonten-Feste" : isPlayer ? "Kronmark-Feste" : "Feindliche Feste", accentHex);
    label.position.set(0, 7.25, 0);
    g.add(label);
    return g;
  }

  /** Sektor Muenster (Westfalen-Kronmark): Monumental twin-tower St.-Paulus-Dom + Prinzipalmarkt stepped-gable arcade facades (Stufengiebel). */
  private buildMuensterLandmark(g: Group, town: Town, accentHex: string, glowMat: MeshStandardMaterial, winMat: MeshBasicMaterial): Group {
    // Cobblestone Domplatz & Prinzipalmarkt stepped terrace plinth
    addBox(g, 5.2, 0.65, 5.0, this.rockMat, 0, -0.05, 0.15, true);
    addBox(g, 4.85, 0.24, 4.65, this.stoneMat, 0, 0.34, 0.15, true);

    // 1. St.-Paulus-Dom: Central Nave, Transept & Dark-Slate Pitched Roofs + Gothic-Industrial Iron Buttresses
    addBox(g, 1.72, 1.95, 2.45, this.stoneMat, 0, 1.42, -0.62, true);
    addBox(g, 2.55, 1.72, 0.92, this.stoneMat, 0, 1.32, -0.82, true);
    addBox(g, 1.15, 0.16, 2.52, this.slateMat, -0.45, 2.66, -0.62, true).rotation.z = 0.62;
    addBox(g, 1.15, 0.16, 2.52, this.slateMat, 0.45, 2.66, -0.62, true).rotation.z = -0.62;
    addBox(g, 0.18, 0.24, 2.58, this.ironMat, 0, 3.04, -0.62);
    for (const bz of [-1.45, -0.82, -0.18]) {
      addBox(g, 0.16, 1.85, 0.2, this.ironMat, -0.94, 1.35, bz);
      addBox(g, 0.16, 1.85, 0.2, this.ironMat, 0.94, 1.35, bz);
      addBox(g, 0.06, 0.72, 0.14, winMat, 0.87, 1.62, bz);
      addBox(g, 0.06, 0.72, 0.14, winMat, -0.87, 1.62, bz);
    }

    // 2. Iconic Twin West Towers of St.-Paulus-Dom (sandstone shafts, iron belfries, stepped slate spires)
    for (const tx of [-0.78, 0.78]) {
      addBox(g, 0.72, 3.75, 0.72, this.stoneMat, tx, 2.32, 0.46, true);
      addBox(g, 0.82, 0.18, 0.82, this.ironMat, tx, 3.15, 0.46);
      addBox(g, 0.84, 0.22, 0.84, this.ironMat, tx, 4.18, 0.46);
      addBox(g, 0.56, 0.68, 0.56, this.slateMat, tx, 4.62, 0.46, true);
      addBox(g, 0.36, 0.65, 0.36, this.slateMat, tx, 5.26, 0.46, true);
      addCyl(g, 0.03, 0.11, 0.85, 6, this.ironMat, tx, 5.95, 0.46);
      addBox(g, 0.16, 0.55, 0.08, winMat, tx, 3.68, 0.83);
    }

    // 3. Modernized Archon Rose-Window & Relay Conduit between the Twin Towers
    const roseFrame = addCyl(g, 0.42, 0.42, 0.16, 12, this.ironMat, 0, 2.38, 0.72);
    roseFrame.rotation.x = Math.PI / 2;
    const roseGlow = addCyl(g, 0.3, 0.3, 0.18, 12, glowMat, 0, 2.38, 0.75);
    roseGlow.rotation.x = Math.PI / 2;
    addBox(g, 0.62, 0.92, 0.14, this.ironMat, 0, 0.92, 0.64);
    addBox(g, 0.36, 0.68, 0.16, winMat, 0, 0.82, 0.66);

    // 4. Prinzipalmarkt Stepped-Gable Arcade Row (Stufengiebel + Vaulted Colonnades + Warm Street-Lanterns)
    const addGableHouse = (hx: number, hz: number, ry: number, hMul: number) => {
      const h = new Group();
      h.position.set(hx, 0.46, hz);
      h.rotation.y = ry;
      // Ground vaulted colonnade piers + dark recessed arcade + warm lantern
      addBox(h, 0.92, 0.68, 0.56, this.slateMat, 0, 0.34, -0.06);
      for (const px of [-0.4, 0, 0.4]) addBox(h, 0.12, 0.68, 0.16, this.stoneMat, px, 0.34, 0.26, true);
      addBox(h, 0.12, 0.14, 0.12, winMat, 0, 0.56, 0.14);
      // Upper Westphalian sandstone facade + dark-iron conduit
      const bodyH = 0.85 * hMul;
      addBox(h, 0.94, bodyH, 0.72, this.stoneMat, 0, 0.68 + bodyH * 0.5, 0, true);
      addBox(h, 0.06, bodyH + 0.68, 0.06, this.ironMat, 0.48, (bodyH + 0.68) * 0.5, 0.34);
      for (const wx2 of [-0.22, 0.22]) addBox(h, 0.12, 0.24, 0.05, winMat, wx2, 0.68 + bodyH * 0.55, 0.37);
      // Authentic 4-tier Westphalian stepped gable (Stufengiebel)
      const gBase = 0.68 + bodyH;
      for (let t = 0; t < 4; t++) {
        const w = 0.92 - t * 0.2;
        addBox(h, w, 0.19, 0.16, this.stoneMat, 0, gBase + 0.1 + t * 0.18, 0.28, true);
        addBox(h, w - 0.04, 0.17, 0.58, this.slateMat, 0, gBase + 0.09 + t * 0.18, -0.06);
      }
      g.add(h);
    };
    addGableHouse(-1.72, 1.52, 0, 1.12);
    addGableHouse(-0.74, 1.58, 0, 0.96);
    addGableHouse(0.74, 1.58, 0, 1.04);
    addGableHouse(1.72, 1.52, 0, 1.18);
    addGableHouse(-1.92, 0.32, Math.PI / 2, 1.02);
    addGableHouse(1.92, 0.32, -Math.PI / 2, 0.94);

    g.add(this.buildWroughtBrazier(-0.36, 0.46, 1.98), this.buildWroughtBrazier(0.36, 0.46, 1.98));
    if (this.flickerLights.length < 4) {
      const pl = new PointLight(0xffaa44, 4.2, 20, 1.5);
      pl.position.set(0, 2.6, 2.3);
      g.add(pl);
      this.flickerLights.push(pl);
    }
    const label = makeNameplateSprite(town.name, this.zone.townSubtitle, accentHex);
    label.position.set(0, 7.1, 0);
    g.add(label);
    return g;
  }

  /** Kepler-IX Orbital Dropship Outpost & Armored Command Citadel. */
  private buildAlienOutpostLandmark(g: Group, town: Town, accentHex: string, glowMat: MeshStandardMaterial): Group {
    addCyl(g, 2.45, 2.8, 0.55, 8, this.ironMat, 0, 0.22, 0, true);
    addCyl(g, 1.85, 2.05, 0.24, 8, this.slateMat, 0, 0.62, 0);
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2 + Math.PI / 4;
      addBox(g, 0.22, 0.16, 0.22, glowMat, Math.cos(a) * 2.15, 0.56, Math.sin(a) * 2.15);
    }
    // Central armored command bunker
    addBox(g, 2.25, 1.55, 2.05, this.stoneMat, 0, 1.48, 0, true);
    addBox(g, 2.45, 0.22, 2.25, this.ironMat, 0, 2.32, 0);
    addBox(g, 1.35, 0.26, 0.12, glowMat, 0, 1.85, 1.06);
    // Twin angled orbital thruster nacelles
    for (const sx of [-1.45, 1.45]) {
      const pod = addCyl(g, 0.34, 0.44, 1.85, 8, this.ironMat, sx, 1.65, -0.15, true);
      pod.rotation.z = sx > 0 ? -0.16 : 0.16;
      addCyl(g, 0.26, 0.32, 0.24, 8, glowMat, sx * 1.06, 0.85, -0.15);
    }
    // Orbital comms / jump-relay mast
    addCyl(g, 0.14, 0.32, 2.8, 6, this.ironMat, 0, 3.75, 0, true);
    addCyl(g, 0.48, 0.12, 0.35, 8, this.slateMat, 0, 4.35, 0);
    addCyl(g, 0.12, 0.12, 0.85, 6, glowMat, 0, 5.15, 0);
    if (this.flickerLights.length < 4) {
      const pl = new PointLight(0x38bdf8, 3.8, 18, 1.5);
      pl.position.set(0, 3.2, 2.1);
      g.add(pl);
      this.flickerLights.push(pl);
    }
    const label = makeNameplateSprite(town.name, this.zone.townSubtitle, accentHex);
    label.position.set(0, 6.8, 0);
    g.add(label);
    return g;
  }

  /** Sculpted Industrial Dark-Fantasy Mine (jagged rock cliff, recessed tunnel, iron A-frame gantry, warm forge lantern, iron rail & ore cart). */
  private buildMineLandmark(mine: Mine): Group {
    const g = new Group();
    const [wx, wz] = this.tileToWorld(mine.x, mine.y);
    g.position.set(wx, this.terrainHeight(wx, wz), wz);
    const cliff = new Mesh(createCraggyRockGeo(1.42, 2, mine.x * 3.1 + mine.y, 0.28), this.rockMat);
    cliff.scale.set(1.25, 0.98, 1.0);
    cliff.position.set(0, 0.65, -0.55);
    cliff.castShadow = true;
    cliff.receiveShadow = true;
    g.add(cliff);
    addBox(g, 1.02, 1.12, 0.45, new MeshBasicMaterial({ color: 0x05070b }), 0, 0.56, 0.25);
    addBox(g, 0.18, 1.48, 0.2, this.ironMat, -0.62, 0.72, 0.48).rotation.z = -0.14;
    addBox(g, 0.18, 1.48, 0.2, this.ironMat, 0.62, 0.72, 0.48).rotation.z = 0.14;
    addBox(g, 1.56, 0.22, 0.36, this.barkMat, 0, 1.42, 0.48, true);
    addBox(g, 1.28, 0.14, 0.85, this.ironMat, 0, 1.56, 0.28);
    addBox(g, 0.18, 0.24, 0.18, this.emberMat, 0, 1.15, 0.46);
    addBox(g, 0.06, 0.05, 1.45, this.ironMat, -0.26, 0.06, 1.02);
    addBox(g, 0.06, 0.05, 1.45, this.ironMat, 0.26, 0.06, 1.02);
    addBox(g, 0.68, 0.4, 0.82, this.ironMat, 0, 0.28, 1.12, true);
    const resColor = mine.resource === "gold" ? 0xeab308 : mine.resource === "crystal" ? 0x38bdf8 : mine.resource === "gems" ? 0xc026d3 : mine.resource === "ore" ? 0x94a3b8 : 0x92400e;
    const oreMat = new MeshStandardMaterial({ color: resColor, emissive: resColor, emissiveIntensity: 1.1, roughness: 0.3, metalness: 0.7 });
    for (let i = 0; i < 3; i++) {
      const chunk = new Mesh(new IcosahedronGeometry(0.16, 0), oreMat);
      chunk.position.set((i - 1) * 0.18, 0.54, 1.06 + (i === 1 ? 0.12 : -0.05));
      g.add(chunk);
    }
    addBox(g, 0.46, 0.42, 0.46, this.barkMat, 0.95, 0.22, 0.68, true).rotation.y = 0.35;
    if (mine.owner !== null) {
      addCyl(g, 0.04, 0.05, 2.2, 6, this.ironMat, -1.05, 1.1, 0.35);
      addBox(g, 0.68, 0.36, 0.05, new MeshStandardMaterial({ color: mine.owner === 0 ? 0x3b82f6 : 0xef4444, emissive: mine.owner === 0 ? 0x1d4ed8 : 0x991b1b, emissiveIntensity: 0.55 }), -0.7, 1.92, 0.35);
    }
    return g;
  }

  /** Fluted Dark Obsidian Monolith / Fortified Watchtower on stepped stone dais with embedded glowing runes (NO stick + floating ring). */
  private buildSiteLandmark(site: Site): Group {
    const g = new Group();
    const [wx, wz] = this.tileToWorld(site.x, site.y);
    g.position.set(wx, this.terrainHeight(wx, wz), wz);
    addCyl(g, 1.18, 1.38, 0.36, 8, this.rockMat, 0, 0.14, 0, true);
    addCyl(g, 0.84, 0.98, 0.28, 8, this.stoneMat, 0, 0.44, 0);
    addCyl(g, 0.18, 0.48, 2.85, 6, this.slateMat, 0, 1.95, 0, true);
    addCyl(g, 0, 0.19, 0.45, 6, this.ironMat, 0, 3.6, 0);
    const glowHex = site.used ? 0x475569 : site.kind === "wonder" ? 0xf59e0b : 0x38bdf8;
    const runeMat = new MeshStandardMaterial({ color: glowHex, emissive: glowHex, emissiveIntensity: site.used ? 0.25 : 2.1, roughness: 0.2 });
    for (let i = 0; i < 3; i++) {
      const a = (i * Math.PI * 2) / 3;
      addBox(g, 0.08, 1.65, 0.08, runeMat, Math.cos(a) * 0.34, 1.92, Math.sin(a) * 0.34);
      const shard = addCyl(g, 0.06, 0.22, 1.25, 5, this.slateMat, Math.cos(a + 0.5) * 0.72, 0.92, Math.sin(a + 0.5) * 0.72, true);
      shard.rotation.z = Math.cos(a) * 0.18;
    }
    return g;
  }

  private buildChestProp(gx: number, gy: number): Group {
    const g = new Group();
    const [wx, wz] = this.tileToWorld(gx, gy);
    g.position.set(wx, this.terrainHeight(wx, wz), wz);

    const chestBox = new Mesh(new BoxGeometry(0.75, 0.46, 0.52), this.barkMat);
    chestBox.position.y = 0.25;
    chestBox.castShadow = true;
    const band = new Mesh(new BoxGeometry(0.78, 0.14, 0.55), this.brassMat);
    band.position.y = 0.37;
    g.add(chestBox, band);

    void instantiateBarrelPropGlb(0xa88658).then((barrel) => {
      if (this.disposed || !barrel) return;
      barrel.scale.setScalar(0.58);
      barrel.position.set(0.72, 0, -0.22);
      g.add(barrel);
    });
    return g;
  }

  private syncDynamicUnits() {
    const desired = new Map<string, { gx: number; gy: number; unitId: string; side: 0 | 1; title: string; subtitle: string; accent: string; isHero: boolean }>();

    for (let side = 0; side <= 1; side++) {
      const p = this.state.players[side as 0 | 1];
      if (!p.hero) continue;
      if (side === 1 && !this.sampleSeen(p.hero.x, p.hero.y)) continue;
      desired.set("hero-" + String(side), {
        gx: p.hero.x, gy: p.hero.y,
        unitId: p.hero.faction === "ironpact" ? "automaton" : "soldier",
        side: side as 0 | 1, title: p.hero.name,
        subtitle: "St. " + String(p.hero.level) + " · " + String(p.hero.mp) + "/" + String(p.hero.maxMp) + " MP",
        accent: side === 0 ? "#60a5fa" : "#f87171", isHero: true,
      });
    }

    if (this.state.lord?.alive && this.sampleSeen(this.state.lord.x, this.state.lord.y)) {
      desired.set("lord", {
        gx: this.state.lord.x, gy: this.state.lord.y, unitId: "automaton", side: 1,
        title: this.state.lord.name, subtitle: "Archonten-Kommandant", accent: "#c084fc", isHero: true,
      });
    }

    const halfWin = Math.floor(WINDOW_TILES / 2) - 1;
    let monsterCount = 0;
    for (let i = 0; i < this.state.monsters.length && monsterCount < 14; i++) {
      const m: Monster = this.state.monsters[i];
      if (Math.abs(m.x - this.anchorTileX) > halfWin || Math.abs(m.y - this.anchorTileY) > halfWin) continue;
      if (!this.sampleSeen(m.x, m.y)) continue;
      const leadId = m.army[0]?.unitId ?? "wolf";
      const totalUnits = m.army.reduce((acc, s) => acc + s.count, 0);
      desired.set("mon-" + String(m.x) + "-" + String(m.y) + "-" + m.name, {
        gx: m.x, gy: m.y, unitId: leadId === "automaton" ? "automaton" : "wolf", side: 1,
        title: m.name, subtitle: String(totalUnits) + " Einheiten", accent: "#f87171", isHero: false,
      });
      monsterCount++;
    }

    for (const [key, entry] of this.units.entries()) {
      if (!desired.has(key)) {
        this.unitsGroup.remove(entry.group);
        disposeObject3D(entry.group);
        this.units.delete(key);
      }
    }

    for (const [key, spec] of desired.entries()) {
      let [wx, wz] = this.tileToWorld(spec.gx, spec.gy);
      if (spec.isHero && this.state.towns.some((t) => t.x === spec.gx && t.y === spec.gy)) {
        wx += 1.15;
        wz += 2.95;
      }
      const wy = this.terrainHeight(wx, wz);
      const existing = this.units.get(key);
      if (existing) {
        const dx = wx - existing.targetPos.x;
        const dz = wz - existing.targetPos.z;
        if (Math.hypot(dx, dz) > 0.1) existing.facingY = Math.atan2(dx, dz);
        existing.targetPos.set(wx, wy, wz);
        continue;
      }

      const group = new Group();
      group.position.set(wx, wy, wz);
      const disc = new Mesh(
        new RingGeometry(0.15, 0.88, 20),
        new MeshBasicMaterial({ color: 0x05070c, transparent: true, opacity: 0.45, side: DoubleSide, depthWrite: false })
      );
      disc.rotation.x = -Math.PI / 2;
      disc.position.y = 0.06;
      group.add(disc);

      const label = makeNameplateSprite(spec.title, spec.subtitle, spec.accent);
      label.position.set(0, spec.isHero ? 3.85 : 2.85, 0);
      group.add(label);

      const entry: DynamicUnitEntry = { key, group, rig: null, targetPos: new Vector3(wx, wy, wz), facingY: 0, isHero: spec.isHero };
      this.units.set(key, entry);
      this.unitsGroup.add(group);

      void instantiateUnitGlb(spec.unitId, spec.side).then((rig) => {
        if (this.disposed || !rig || this.units.get(key) !== entry) return;
        rig.group.scale.setScalar(spec.isHero ? 1.36 : 1.12);
        groundObjectAtY(rig.group, 0);
        group.add(rig.group);
        entry.rig = rig;
        this.glbLoadedCount++;
      });
    }
  }

  private rebuildPathPreview(gx: number, gy: number, force = false) {
    const hero = this.state.players[this.state.turn].hero;
    const key = String(hero.x) + "," + String(hero.y) + "->" + String(gx) + "," + String(gy) + "@" + String(hero.mp);
    if (!force && key === this.lastPathKey) return;
    this.lastPathKey = key;
    disposeObject3D(this.pathGroup);
    this.pathGroup.clear();
    if (gx === hero.x && gy === hero.y) return;
    const path = this.getPath ? this.getPath(gx, gy) : null;
    if (!path || path.length === 0) return;

    const dotGeo = new SphereGeometry(0.22, 10, 8);
    const dotMat = new MeshStandardMaterial({ color: 0xf7d06b, emissive: 0xeab308, emissiveIntensity: 1.5, roughness: 0.25 });
    const outMat = new MeshStandardMaterial({ color: 0x94a3b8, emissive: 0x475569, emissiveIntensity: 0.7, roughness: 0.4 });
    for (let i = 0; i < path.length; i++) {
      const [wx, wz] = this.tileToWorld(path[i].x, path[i].y);
      const dot = new Mesh(dotGeo, i < hero.mp ? dotMat : outMat);
      dot.position.set(wx, this.terrainHeight(wx, wz) + 0.24, wz);
      this.pathGroup.add(dot);
    }
    const last = path[path.length - 1];
    const [dx, dz] = this.tileToWorld(last.x, last.y);
    const destGeo = new RingGeometry(0.65, 0.9, 24);
    destGeo.rotateX(-Math.PI / 2);
    const destRing = new Mesh(destGeo, new MeshBasicMaterial({ color: path.length <= hero.mp ? 0xf5c451 : 0x94a3b8, transparent: true, opacity: 0.9, side: DoubleSide, depthWrite: false }));
    destRing.position.set(dx, this.terrainHeight(dx, dz) + 0.14, dz);
    this.pathGroup.add(destRing);
  }

  private raycastTileFromClient(clientX: number, clientY: number): { x: number; y: number } | null {
    const rect = this.canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    this.pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    this.pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.pointerNdc, this.camera);
    const hits = this.raycaster.intersectObject(this.terrainMesh, false);
    return hits.length > 0 ? this.worldToTile(hits[0].point.x, hits[0].point.z) : null;
  }

  private bindInput() {
    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0 && e.button !== 1 && e.button !== 2) return;
      this.dragging = true; this.dragButton = e.button; this.dragMoved = false;
      this.dragStartX = e.clientX; this.dragStartY = e.clientY;
      this.lastPointerX = e.clientX; this.lastPointerY = e.clientY;
    };
    const onPointerMove = (e: PointerEvent) => {
      if (this.dragging) {
        const dx = e.clientX - this.lastPointerX;
        const dy = e.clientY - this.lastPointerY;
        this.lastPointerX = e.clientX; this.lastPointerY = e.clientY;
        if (Math.hypot(e.clientX - this.dragStartX, e.clientY - this.dragStartY) > 6) this.dragMoved = true;
        if (this.dragMoved) {
          if (this.dragButton === 2) this.camDesiredYaw -= dx * 0.0065;
          else {
            const panScale = this.camDist * 0.0017;
            const cos = Math.cos(this.camYaw); const sin = Math.sin(this.camYaw);
            this.camDesiredTarget.x -= (dx * cos + dy * sin) * panScale;
            this.camDesiredTarget.z -= (-dx * sin + dy * cos) * panScale;
          }
          return;
        }
      }
      const tile = this.raycastTileFromClient(e.clientX, e.clientY);
      if (tile?.x !== this.hoveredTile?.x || tile?.y !== this.hoveredTile?.y) {
        this.hoveredTile = tile;
        this.onTileHover?.(tile);
        if (tile) {
          const [wx, wz] = this.tileToWorld(tile.x, tile.y);
          this.hoverRing.position.set(wx, this.terrainHeight(wx, wz) + 0.14, wz);
          this.hoverRing.visible = true;
          this.rebuildPathPreview(tile.x, tile.y);
        } else {
          this.hoverRing.visible = false;
          disposeObject3D(this.pathGroup); this.pathGroup.clear(); this.lastPathKey = "";
        }
      }
    };
    const onPointerUp = (e: PointerEvent) => {
      const wasClick = this.dragging && !this.dragMoved && this.dragButton === 0;
      this.dragging = false;
      if (wasClick) {
        const tile = this.raycastTileFromClient(e.clientX, e.clientY);
        if (tile) this.onTileClick?.(tile.x, tile.y);
      }
    };
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      this.camDesiredDist = Math.max(17, Math.min(54, this.camDesiredDist + (e.deltaY > 0 ? 3.2 : -3.2)));
    };
    const onContextMenu = (e: MouseEvent) => e.preventDefault();
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      this.keysDown.add(e.key.toLowerCase());
    };
    const onKeyUp = (e: KeyboardEvent) => this.keysDown.delete(e.key.toLowerCase());

    this.canvas.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    this.canvas.addEventListener("wheel", onWheel, { passive: false });
    this.canvas.addEventListener("contextmenu", onContextMenu);
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    this.cleanupInput = () => {
      this.canvas.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      this.canvas.removeEventListener("wheel", onWheel);
      this.canvas.removeEventListener("contextmenu", onContextMenu);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }

  private updateCameraTransform() {
    const horiz = Math.cos(this.camPitch) * this.camDist;
    const vert = Math.sin(this.camPitch) * this.camDist;
    const cx = this.camTarget.x + Math.sin(this.camYaw) * horiz;
    const cz = this.camTarget.z + Math.cos(this.camYaw) * horiz;
    const groundY = this.terrainHeight(this.camTarget.x, this.camTarget.z);
    this.camera.position.set(cx, Math.max(groundY + 5, vert), cz);
    this.camera.lookAt(this.camTarget.x, groundY + 0.8, this.camTarget.z);

    // Low-angle dramatic golden-amber key light for crisp long shadows
    this.keyLight.position.set(this.camTarget.x + 38, 26, this.camTarget.z + 18);
    this.keyLight.target.position.set(this.camTarget.x, 0, this.camTarget.z);
    this.keyLight.target.updateMatrixWorld();
  }

  private loop = (ts: number) => {
    if (this.disposed) return;
    this.rafId = requestAnimationFrame(this.loop);
    const dt = Math.min(0.05, Math.max(0.001, (ts - this.lastTs) / 1000));
    this.lastTs = ts;
    this.elapsed += dt;

    if (!this.handle.isSoftwareGl) {
      this.perfGuard.sample(dt, () => {
        if (this.quality === "ultra") { this.setQuality("high"); this.onQualityAutoDrop?.("high"); }
        else if (this.quality === "high") { this.setQuality("perf"); this.onQualityAutoDrop?.("perf"); }
      });
    }

    const panSpeed = this.camDist * 0.85 * dt;
    const cos = Math.cos(this.camYaw); const sin = Math.sin(this.camYaw);
    let mx = 0; let mz = 0;
    if (this.keysDown.has("w") || this.keysDown.has("arrowup")) mz -= 1;
    if (this.keysDown.has("s") || this.keysDown.has("arrowdown")) mz += 1;
    if (this.keysDown.has("a") || this.keysDown.has("arrowleft")) mx -= 1;
    if (this.keysDown.has("d") || this.keysDown.has("arrowright")) mx += 1;
    if (mx !== 0 || mz !== 0) {
      this.camDesiredTarget.x += (mx * cos + mz * sin) * panSpeed;
      this.camDesiredTarget.z += (-mx * sin + mz * cos) * panSpeed;
    }
    if (this.keysDown.has("q")) this.camDesiredYaw += 1.25 * dt;
    if (this.keysDown.has("e")) this.camDesiredYaw -= 1.25 * dt;

    const maxHalfX = (this.state.w / 2) * OVERWORLD_TILE_SIZE;
    const maxHalfZ = (this.state.h / 2) * OVERWORLD_TILE_SIZE;
    this.camDesiredTarget.x = Math.max(-maxHalfX, Math.min(maxHalfX, this.camDesiredTarget.x));
    this.camDesiredTarget.z = Math.max(-maxHalfZ, Math.min(maxHalfZ, this.camDesiredTarget.z));

    const lerpAmt = this.reducedMotion ? 1 : Math.min(1, dt * 8.5);
    this.camTarget.lerp(this.camDesiredTarget, lerpAmt);
    this.camDist += (this.camDesiredDist - this.camDist) * lerpAmt;
    this.camYaw += (this.camDesiredYaw - this.camYaw) * lerpAmt;

    const curTile = this.worldToTile(this.camTarget.x, this.camTarget.z);
    if (curTile && (Math.abs(curTile.x - this.anchorTileX) >= 4 || Math.abs(curTile.y - this.anchorTileY) >= 4)) {
      this.anchorTileX = curTile.x;
      this.anchorTileY = curTile.y;
      this.rebuildTerrainWindow();
      this.rebuildWorldContent();
      this.syncDynamicUnits();
    }
    this.updateCameraTransform();

    if (!this.reducedMotion) {
      this.waterNormalTex.offset.x = (this.elapsed * 0.016) % 1;
      this.waterNormalTex.offset.y = (this.elapsed * 0.011) % 1;
      const mPos = this.motes.geometry.attributes.position as Float32BufferAttribute;
      for (let i = 0; i < this.moteBaseY.length; i++) {
        mPos.setY(i, this.moteBaseY[i] + Math.sin(this.elapsed * 0.85 + i * 1.7) * 0.42);
      }
      mPos.needsUpdate = true;
      for (let i = 0; i < this.flickerLights.length; i++) {
        this.flickerLights[i].intensity = 3.3 + Math.sin(this.elapsed * 6.4 + i * 2.1) * 0.45;
      }
    }

    const activeHeroKey = "hero-" + String(this.state.turn);
    for (const entry of this.units.values()) {
      entry.group.position.lerp(entry.targetPos, Math.min(1, dt * 10));
      if (entry.rig) {
        entry.rig.group.rotation.y = entry.facingY;
        if (entry.rig.mixer && !this.reducedMotion) entry.rig.mixer.update(dt);
      }
      if (entry.key === activeHeroKey) {
        this.heroAuraRing.position.set(entry.group.position.x, entry.group.position.y + 0.14, entry.group.position.z);
        this.heroLight.position.set(entry.group.position.x, entry.group.position.y + 3.2, entry.group.position.z + 0.8);
      }
    }
    this.handle.renderer.render(this.scene, this.camera);
  };

  public dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.rafId);
    this.cleanupInput();
    disposeObject3D(this.scene);
    this.handle.dispose();
  }
}
