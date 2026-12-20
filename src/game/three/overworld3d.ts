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
  LineSegments,
  LineBasicMaterial,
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
  TorusGeometry,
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

export const OVERWORLD_TILE_SIZE = 3.2;
const WINDOW_TILES = 34; // 34x34 tiles around camera anchor = 108.8 x 108.8 world units
const TERRAIN_SEGS = 128; // crisp ~3.75 verts per tile
const SEA_LEVEL = -0.18;

export interface Overworld3DStats {
  width: number;
  height: number;
  terrainVerts: number;
  treeCount: number;
  landmarkCount: number;
  unitCount: number;
  glbLoaded: number;
  isSoftwareGl: boolean;
}

export interface Overworld3DOptions {
  canvas: HTMLCanvasElement;
  initialState: Game;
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
    case "water":
      return -0.98;
    case "road":
      return 0.24;
    case "sand":
      return 0.34;
    case "grass":
      return 0.42;
    case "forest":
      return 0.68;
    case "mountain":
      return 2.65;
    default:
      return 1.35;
  }
}

function biomeColorRGB(t: Terrain | null, height: number): [number, number, number] {
  switch (t) {
    case "water":
      return [0.09, 0.16, 0.24];
    case "road":
      return [0.58, 0.48, 0.35];
    case "sand":
      return [0.56, 0.48, 0.35];
    case "forest":
      return [0.16, 0.27, 0.18];
    case "mountain":
      if (height > 2.35) return [0.54, 0.57, 0.63];
      return [0.30, 0.33, 0.38];
    case "grass":
    default:
      return height > 0.72 ? [0.27, 0.38, 0.24] : [0.21, 0.33, 0.22];
  }
}

function makeNameplateSprite(title: string, subtitle: string, accentHex: string): Sprite {
  const canvas = document.createElement("canvas");
  canvas.width = 320;
  canvas.height = 80;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.font = "700 22px Georgia, serif";
    const tW = ctx.measureText(title.slice(0, 20)).width;
    ctx.font = "600 15px system-ui, -apple-system, sans-serif";
    const sW = subtitle ? ctx.measureText(subtitle.slice(0, 24)).width : 0;
    const boxW = Math.min(304, Math.max(152, Math.ceil(Math.max(tW, sW) + 46)));
    const x = Math.floor((canvas.width - boxW) / 2);
    const y = 10;
    const h = 60;
    const r = 8;
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + boxW - r, y);
    ctx.quadraticCurveTo(x + boxW, y, x + boxW, y + r);
    ctx.lineTo(x + boxW, y + h - r);
    ctx.quadraticCurveTo(x + boxW, y + h, x + boxW - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();

    ctx.fillStyle = "rgba(8, 11, 18, 0.86)";
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = accentHex;
    ctx.stroke();

    ctx.fillStyle = accentHex;
    ctx.fillRect(x + 7, y + 10, 4, h - 20);

    ctx.font = "700 22px Georgia, serif";
    ctx.fillStyle = "#f6eedc";
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText(title.slice(0, 20), x + 20, y + (subtitle ? 22 : 30));

    if (subtitle) {
      ctx.font = "600 15px system-ui, -apple-system, sans-serif";
      ctx.fillStyle = "#cbd5e1";
      ctx.fillText(subtitle.slice(0, 24), x + 20, y + 44);
    }
  }

  const tex = new CanvasTexture(canvas);
  tex.colorSpace = SRGBColorSpace;
  const mat = new SpriteMaterial({
    map: tex,
    transparent: true,
    depthWrite: false,
    depthTest: false,
  });
  const sp = new Sprite(mat);
  sp.scale.set(3.8, 0.95, 1);
  sp.renderOrder = 20;
  return sp;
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
  private width = 1280;
  private height = 720;
  private disposed = false;
  private rafId = 0;
  private lastTs = 0;
  private elapsed = 0;

  private camTarget = new Vector3(0, 0, 0);
  private camDesiredTarget = new Vector3(0, 0, 0);
  private camDist = 23.5;
  private camDesiredDist = 23.5;
  private camYaw = 0.18;
  private camDesiredYaw = 0.18;
  private camPitch = 0.62;

  private keyLight: DirectionalLight;
  private heroLight: PointLight;
  private townLights: PointLight[] = [];

  private terrainMesh: Mesh;
  private terrainGeo: PlaneGeometry;
  private outerSkirtMesh: Mesh;
  private waterMesh: Mesh;
  private waterNormalTex: ReturnType<typeof loadRepeatTex>;
  private mistMesh: Mesh;
  private motes: Points;
  private moteBaseY: Float32Array;

  private worldContentGroup = new Group();
  private unitsGroup = new Group();
  private pathGroup = new Group();
  private hoverRing: Mesh;
  private heroAuraRing: Mesh;

  private anchorTileX = -9999;
  private anchorTileY = -9999;
  private lastStateSignature = "";

  private rockMat: MeshStandardMaterial;
  private stoneWallMat: MeshStandardMaterial;
  private slateRoofMat: MeshStandardMaterial;
  private brassMat: MeshStandardMaterial;
  private barkMat: MeshStandardMaterial;
  private pineMatDark: MeshStandardMaterial;
  private pineMatMid: MeshStandardMaterial;
  private pineMatLight: MeshStandardMaterial;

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
    this.quality = opts.quality ?? "ultra";
    this.reducedMotion = Boolean(opts.reducedMotion);
    this.onTileClick = opts.onTileClick;
    this.getPath = opts.getPath;
    this.onTileHover = opts.onTileHover;
    this.onQualityAutoDrop = opts.onQualityAutoDrop;

    this.handle = createKronmarkRenderer(this.canvas, this.quality);
    const renderer = this.handle.renderer;
    renderer.toneMappingExposure = 1.34;

    this.scene = new Scene();
    this.scene.background = new Color(0x0d1320);
    this.scene.fog = new FogExp2(0x101726, 0.0096);
    this.scene.environment = getGrimdarkEnvMap(renderer);
    applyNightSkyEnvironment(this.scene, renderer);

    this.camera = new PerspectiveCamera(42, 16 / 9, 0.5, 340);

    const hemi = new HemisphereLight(0x6382ad, 0x1d261f, 0.95);
    this.scene.add(hemi);

    this.keyLight = new DirectionalLight(0xdce8ff, 2.4);
    this.keyLight.castShadow = this.quality !== "perf";
    this.keyLight.shadow.mapSize.set(2048, 2048);
    this.keyLight.shadow.camera.near = 4;
    this.keyLight.shadow.camera.far = 140;
    const d = 48;
    this.keyLight.shadow.camera.left = -d;
    this.keyLight.shadow.camera.right = d;
    this.keyLight.shadow.camera.top = d;
    this.keyLight.shadow.camera.bottom = -d;
    this.keyLight.shadow.bias = -0.0005;
    this.keyLight.shadow.normalBias = 0.04;
    this.scene.add(this.keyLight);
    this.scene.add(this.keyLight.target);

    const rimDir = new DirectionalLight(0xffb566, 1.02);
    rimDir.position.set(-42, 22, -38);
    this.scene.add(rimDir);

    this.heroLight = new PointLight(0xf6c96e, 2.6, 16, 1.5);
    this.scene.add(this.heroLight);

    const groundDiff = loadRepeatTex("/game/3d/textures/ground_diff.webp", 22, 22, true);
    const groundNor = loadRepeatTex("/game/3d/textures/ground_nor.webp", 22, 22, false);
    const groundRough = loadRepeatTex("/game/3d/textures/ground_rough.webp", 22, 22, false);

    const rockDiff = loadRepeatTex("/game/3d/textures/rock_diff.webp", 2, 2, true);
    const rockNor = loadRepeatTex("/game/3d/textures/rock_nor.webp", 2, 2, false);
    const rockArm = loadRepeatTex("/game/3d/textures/rock_arm.webp", 2, 2, false);

    this.rockMat = new MeshStandardMaterial({
      map: rockDiff,
      normalMap: rockNor,
      normalScale: new Vector2(1.4, 1.4),
      roughnessMap: rockArm,
      roughness: 0.88,
      metalness: 0.12,
      color: new Color(0x88919e),
    });

    this.stoneWallMat = new MeshStandardMaterial({
      map: rockDiff,
      normalMap: rockNor,
      normalScale: new Vector2(1.1, 1.1),
      roughnessMap: rockArm,
      roughness: 0.8,
      metalness: 0.18,
      color: new Color(0xa3aab6),
    });

    this.slateRoofMat = new MeshStandardMaterial({
      color: new Color(0x1f2836),
      roughness: 0.62,
      metalness: 0.35,
    });

    this.brassMat = new MeshStandardMaterial({
      color: new Color(0xd4a64a),
      roughness: 0.34,
      metalness: 0.85,
      emissive: new Color(0x2e1f06),
      emissiveIntensity: 0.5,
    });

    this.barkMat = new MeshStandardMaterial({
      color: new Color(0x3a281d),
      roughness: 0.92,
      metalness: 0.04,
    });

    this.pineMatDark = new MeshStandardMaterial({
      color: new Color(0x1c3824),
      roughness: 0.86,
      metalness: 0.04,
    });
    this.pineMatMid = new MeshStandardMaterial({
      color: new Color(0x24472d),
      roughness: 0.84,
      metalness: 0.05,
    });
    this.pineMatLight = new MeshStandardMaterial({
      color: new Color(0x2f5938),
      roughness: 0.82,
      metalness: 0.05,
    });

    const windowWorld = WINDOW_TILES * OVERWORLD_TILE_SIZE;
    this.terrainGeo = new PlaneGeometry(windowWorld, windowWorld, TERRAIN_SEGS, TERRAIN_SEGS);
    this.terrainGeo.rotateX(-Math.PI / 2);
    const vCount = this.terrainGeo.attributes.position.count;
    this.terrainGeo.setAttribute("color", new Float32BufferAttribute(new Float32Array(vCount * 3), 3));

    const terrainMat = new MeshStandardMaterial({
      map: groundDiff,
      normalMap: groundNor,
      normalScale: new Vector2(1.45, 1.45),
      roughnessMap: groundRough,
      roughness: 0.88,
      metalness: 0.06,
      vertexColors: true,
    });
    this.terrainMesh = new Mesh(this.terrainGeo, terrainMat);
    this.terrainMesh.receiveShadow = true;
    this.scene.add(this.terrainMesh);

    const skirtGeo = new PlaneGeometry(360, 360, 48, 48);
    skirtGeo.rotateX(-Math.PI / 2);
    const sPos = skirtGeo.attributes.position;
    for (let i = 0; i < sPos.count; i++) {
      const sx = sPos.getX(i);
      const sz = sPos.getZ(i);
      const dist = Math.hypot(sx, sz);
      const hill = dist > 56 ? Math.min(9.5, (dist - 56) * 0.095) * (0.65 + 0.35 * Math.sin(sx * 0.07) * Math.cos(sz * 0.07)) : -0.55;
      sPos.setY(i, hill);
    }
    skirtGeo.computeVertexNormals();
    const skirtMat = new MeshStandardMaterial({
      map: rockDiff,
      normalMap: rockNor,
      color: new Color(0x1b2430),
      roughness: 0.94,
      metalness: 0.05,
    });
    this.outerSkirtMesh = new Mesh(skirtGeo, skirtMat);
    this.outerSkirtMesh.position.y = -0.35;
    this.scene.add(this.outerSkirtMesh);

    this.waterNormalTex = loadRepeatTex("/game/3d/textures/ground_nor.webp", 28, 28, false);
    const waterGeo = new PlaneGeometry(300, 300, 1, 1);
    waterGeo.rotateX(-Math.PI / 2);
    const waterMat = new MeshStandardMaterial({
      color: new Color(0x143a56),
      normalMap: this.waterNormalTex,
      normalScale: new Vector2(0.45, 0.45),
      roughness: 0.14,
      metalness: 0.68,
      transparent: true,
      opacity: 0.86,
      envMapIntensity: 1.9,
    });
    this.waterMesh = new Mesh(waterGeo, waterMat);
    this.waterMesh.position.y = SEA_LEVEL;
    this.waterMesh.receiveShadow = true;
    this.scene.add(this.waterMesh);

    const mistGeo = new PlaneGeometry(260, 260, 1, 1);
    mistGeo.rotateX(-Math.PI / 2);
    const mistMat = new MeshBasicMaterial({
      color: new Color(0x1b2a42),
      transparent: true,
      opacity: 0.11,
      depthWrite: false,
    });
    this.mistMesh = new Mesh(mistGeo, mistMat);
    this.mistMesh.position.y = 0.25;
    this.scene.add(this.mistMesh);

    const moteCount = 90;
    const motePos = new Float32Array(moteCount * 3);
    this.moteBaseY = new Float32Array(moteCount);
    for (let i = 0; i < moteCount; i++) {
      motePos[i * 3] = (hash2d(i, 1, 7) - 0.5) * 90;
      const by = 1.2 + hash2d(i, 2, 7) * 7.5;
      motePos[i * 3 + 1] = by;
      this.moteBaseY[i] = by;
      motePos[i * 3 + 2] = (hash2d(i, 3, 7) - 0.5) * 90;
    }
    const moteGeo = new BufferGeometry();
    moteGeo.setAttribute("position", new Float32BufferAttribute(motePos, 3));
    const moteMat = new PointsMaterial({
      color: 0xffd280,
      size: 0.26,
      transparent: true,
      opacity: 0.65,
      blending: AdditiveBlending,
      depthWrite: false,
    });
    this.motes = new Points(moteGeo, moteMat);
    this.scene.add(this.motes);

    this.scene.add(this.worldContentGroup);
    this.scene.add(this.unitsGroup);
    this.scene.add(this.pathGroup);

    const hoverGeo = new RingGeometry(OVERWORLD_TILE_SIZE * 0.36, OVERWORLD_TILE_SIZE * 0.48, 32);
    hoverGeo.rotateX(-Math.PI / 2);
    this.hoverRing = new Mesh(
      hoverGeo,
      new MeshBasicMaterial({
        color: 0xf4c862,
        transparent: true,
        opacity: 0.85,
        side: DoubleSide,
        depthWrite: false,
      })
    );
    this.hoverRing.visible = false;
    this.scene.add(this.hoverRing);

    const auraGeo = new RingGeometry(OVERWORLD_TILE_SIZE * 0.32, OVERWORLD_TILE_SIZE * 0.44, 36);
    auraGeo.rotateX(-Math.PI / 2);
    this.heroAuraRing = new Mesh(
      auraGeo,
      new MeshBasicMaterial({
        color: 0x60a5fa,
        transparent: true,
        opacity: 0.78,
        side: DoubleSide,
        depthWrite: false,
      })
    );
    this.scene.add(this.heroAuraRing);

    const activeHero = this.state.players[this.state.turn].hero;
    const [hx, hz] = this.tileToWorld(activeHero.x, activeHero.y);
    this.camTarget.set(hx, 0, hz);
    this.camDesiredTarget.set(hx, 0, hz);

    this.syncState(this.state, true);
    this.updateCameraTransform();
    this.bindInput();

    this.lastTs = performance.now();
    this.loop(this.lastTs);
  }

  public tileToWorld(gx: number, gy: number): [number, number] {
    const x = (gx - this.state.w / 2 + 0.5) * OVERWORLD_TILE_SIZE;
    const z = (gy - this.state.h / 2 + 0.5) * OVERWORLD_TILE_SIZE;
    return [x, z];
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

  public terrainHeight(wx: number, wz: number): number {
    const fx = wx / OVERWORLD_TILE_SIZE + this.state.w / 2 - 0.5;
    const fz = wz / OVERWORLD_TILE_SIZE + this.state.h / 2 - 0.5;
    const x0 = Math.floor(fx);
    const z0 = Math.floor(fz);
    const tx = Math.max(0, Math.min(1, fx - x0));
    const tz = Math.max(0, Math.min(1, fz - z0));
    const sx = tx * tx * (3 - 2 * tx);
    const sz = tz * tz * (3 - 2 * tz);

    const h00 = biomeBaseHeight(this.sampleTile(x0, z0));
    const h10 = biomeBaseHeight(this.sampleTile(x0 + 1, z0));
    const h01 = biomeBaseHeight(this.sampleTile(x0, z0 + 1));
    const h11 = biomeBaseHeight(this.sampleTile(x0 + 1, z0 + 1));

    const h0 = h00 + (h10 - h00) * sx;
    const h1 = h01 + (h11 - h01) * sx;
    const base = h0 + (h1 - h0) * sz;

    const undulation =
      Math.sin(wx * 0.11 + 0.7) * Math.cos(wz * 0.10 - 0.4) * 0.42 +
      Math.sin(wx * 0.28 - wz * 0.24) * 0.14;

    return base + undulation;
  }

  private sampleSmoothSeen(wx: number, wz: number): number {
    const fx = wx / OVERWORLD_TILE_SIZE + this.state.w / 2 - 0.5;
    const fz = wz / OVERWORLD_TILE_SIZE + this.state.h / 2 - 0.5;
    const x0 = Math.floor(fx);
    const z0 = Math.floor(fz);
    const tx = Math.max(0, Math.min(1, fx - x0));
    const tz = Math.max(0, Math.min(1, fz - z0));

    const s00 = this.sampleSeen(x0, z0);
    const s10 = this.sampleSeen(x0 + 1, z0);
    const s01 = this.sampleSeen(x0, z0 + 1);
    const s11 = this.sampleSeen(x0 + 1, z0 + 1);

    const s0 = s00 + (s10 - s00) * tx;
    const s1 = s01 + (s11 - s01) * tx;
    return s0 + (s1 - s0) * tz;
  }

  private sampleSmoothColor(wx: number, wz: number, h: number): [number, number, number] {
    const fx = wx / OVERWORLD_TILE_SIZE + this.state.w / 2 - 0.5;
    const fz = wz / OVERWORLD_TILE_SIZE + this.state.h / 2 - 0.5;
    const x0 = Math.floor(fx);
    const z0 = Math.floor(fz);
    const tx = Math.max(0, Math.min(1, fx - x0));
    const tz = Math.max(0, Math.min(1, fz - z0));

    const c00 = biomeColorRGB(this.sampleTile(x0, z0), h);
    const c10 = biomeColorRGB(this.sampleTile(x0 + 1, z0), h);
    const c01 = biomeColorRGB(this.sampleTile(x0, z0 + 1), h);
    const c11 = biomeColorRGB(this.sampleTile(x0 + 1, z0 + 1), h);

    const r = (c00[0] * (1 - tx) + c10[0] * tx) * (1 - tz) + (c01[0] * (1 - tx) + c11[0] * tx) * tz;
    const g = (c00[1] * (1 - tx) + c10[1] * tx) * (1 - tz) + (c01[1] * (1 - tx) + c11[1] * tx) * tz;
    const b = (c00[2] * (1 - tx) + c10[2] * tx) * (1 - tz) + (c01[2] * (1 - tx) + c11[2] * tx) * tz;
    return [r, g, b];
  }

  public centerOnTile(gx: number, gy: number, instant = false) {
    const [wx, wz] = this.tileToWorld(gx, gy);
    this.camDesiredTarget.set(wx, 0, wz);
    if (instant) {
      this.camTarget.set(wx, 0, wz);
    }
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
    };
  }

  public syncState(nextState: Game, forceRebuild = false) {
    this.state = nextState;

    const p0 = nextState.players[0].hero;
    const p1 = nextState.players[1].hero;
    const sig = [
      nextState.seed,
      nextState.day,
      nextState.turn,
      p0.x,
      p0.y,
      p1.x,
      p1.y,
      nextState.lord?.x ?? -1,
      nextState.lord?.y ?? -1,
      nextState.monsters.length,
      nextState.chests.length,
      nextState.towns.map((t) => String(t.id) + ":" + String(t.owner)).join(","),
      nextState.mines.map((m) => String(m.x) + "," + String(m.y) + ":" + String(m.owner)).join(","),
      nextState.sites.map((s) => (s.used ? "1" : "0")).join(""),
      nextState.supplyRoutes?.length ?? 0,
    ].join("|");

    const centerTile = this.worldToTile(this.camTarget.x, this.camTarget.z) ?? {
      x: p0.x,
      y: p0.y,
    };

    const anchorMoved =
      Math.abs(centerTile.x - this.anchorTileX) >= 4 ||
      Math.abs(centerTile.y - this.anchorTileY) >= 4;

    if (forceRebuild || anchorMoved || sig !== this.lastStateSignature) {
      this.anchorTileX = centerTile.x;
      this.anchorTileY = centerTile.y;
      this.lastStateSignature = sig;
      this.rebuildTerrainWindow();
      this.rebuildWorldContent();
    }

    this.syncDynamicUnits();
    if (this.hoveredTile) {
      this.rebuildPathPreview(this.hoveredTile.x, this.hoveredTile.y, true);
    }
  }

  private rebuildTerrainWindow() {
    const [cx, cz] = this.tileToWorld(this.anchorTileX, this.anchorTileY);
    this.terrainMesh.position.set(cx, 0, cz);
    this.outerSkirtMesh.position.set(cx, -0.35, cz);
    this.waterMesh.position.set(cx, SEA_LEVEL, cz);
    this.mistMesh.position.set(cx, 0.25, cz);
    this.motes.position.set(cx, 0, cz);

    const pos = this.terrainGeo.attributes.position;
    const col = this.terrainGeo.attributes.color;

    for (let i = 0; i < pos.count; i++) {
      const lx = pos.getX(i);
      const lz = pos.getZ(i);
      const wx = cx + lx;
      const wz = cz + lz;
      const h = this.terrainHeight(wx, wz);
      pos.setY(i, h);

      const [r, g, b] = this.sampleSmoothColor(wx, wz, h);
      const seen = this.sampleSmoothSeen(wx, wz);
      const fogMul = 0.28 + 0.72 * seen;
      col.setXYZ(i, r * fogMul, g * fogMul, b * fogMul + (1 - seen) * 0.04);
    }

    pos.needsUpdate = true;
    col.needsUpdate = true;
    this.terrainGeo.computeVertexNormals();
  }

  private rebuildWorldContent() {
    disposeObject3D(this.worldContentGroup);
    this.worldContentGroup.clear();
    this.townLights = [];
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

    const treeTransforms: Array<{ x: number; y: number; z: number; scale: number; rot: number; leanX: number; leanZ: number }> = [];
    const peakTransforms: Array<{ x: number; y: number; z: number; sx: number; sy: number; sz: number; rot: number }> = [];
    const boulderTransforms: Array<{ x: number; y: number; z: number; s: number; rot: number }> = [];
    const shrubTransforms: Array<{ x: number; y: number; z: number; s: number; rot: number }> = [];
    const roadPostTransforms: Array<{ x: number; y: number; z: number; rot: number }> = [];

    for (let gy = minY; gy <= maxY; gy++) {
      for (let gx = minX; gx <= maxX; gx++) {
        const terr = this.sampleTile(gx, gy);
        if (!terr) continue;
        const key = String(gx) + "," + String(gy);
        const [wx, wz] = this.tileToWorld(gx, gy);

        if (terr === "forest" && !occupied.has(key)) {
          const count = 4 + Math.floor(hash2d(gx, gy, 11) * 3);
          for (let k = 0; k < count; k++) {
            const ox = (hash2d(gx, gy, 20 + k * 3) - 0.5) * OVERWORLD_TILE_SIZE * 0.88;
            const oz = (hash2d(gx, gy, 21 + k * 3) - 0.5) * OVERWORLD_TILE_SIZE * 0.88;
            const tx = wx + ox;
            const tz = wz + oz;
            const ty = this.terrainHeight(tx, tz);
            if (ty < SEA_LEVEL + 0.08) continue;
            const scale = 0.78 + hash2d(gx, gy, 22 + k * 3) * 0.68;
            const rot = hash2d(gx, gy, 23 + k * 3) * Math.PI * 2;
            const leanX = (hash2d(gx, gy, 24 + k * 3) - 0.5) * 0.08;
            const leanZ = (hash2d(gx, gy, 25 + k * 3) - 0.5) * 0.08;
            treeTransforms.push({ x: tx, y: ty - 0.12, z: tz, scale, rot, leanX, leanZ });
          }
        } else if (terr === "grass" && !occupied.has(key)) {
          if (hash2d(gx, gy, 71) > 0.56) {
            const ox = (hash2d(gx, gy, 72) - 0.5) * OVERWORLD_TILE_SIZE * 0.8;
            const oz = (hash2d(gx, gy, 73) - 0.5) * OVERWORLD_TILE_SIZE * 0.8;
            const bx = wx + ox;
            const bz = wz + oz;
            const by = this.terrainHeight(bx, bz);
            if (by > SEA_LEVEL + 0.12) {
              boulderTransforms.push({ x: bx, y: by - 0.1, z: bz, s: 0.24 + hash2d(gx, gy, 74) * 0.34, rot: hash2d(gx, gy, 75) * 6.28 });
            }
          }
          const shrubs = hash2d(gx, gy, 81) > 0.35 ? 2 : 0;
          for (let k = 0; k < shrubs; k++) {
            const ox = (hash2d(gx, gy, 82 + k * 3) - 0.5) * OVERWORLD_TILE_SIZE * 0.88;
            const oz = (hash2d(gx, gy, 83 + k * 3) - 0.5) * OVERWORLD_TILE_SIZE * 0.88;
            const sx = wx + ox;
            const sz = wz + oz;
            const sy = this.terrainHeight(sx, sz);
            if (sy > SEA_LEVEL + 0.1) {
              shrubTransforms.push({ x: sx, y: sy - 0.04, z: sz, s: 0.32 + hash2d(gx, gy, 84 + k * 3) * 0.36, rot: hash2d(gx, gy, 85 + k * 3) * 6.28 });
            }
          }
        } else if (terr === "road" && !occupied.has(key) && (gx + gy) % 3 === 0) {
          const rx = wx + 1.05;
          const rz = wz + 0.85;
          const ry = this.terrainHeight(rx, rz);
          if (ry > SEA_LEVEL + 0.1) {
            roadPostTransforms.push({ x: rx, y: ry, z: rz, rot: hash2d(gx, gy, 91) * 0.6 });
          }
        } else if (terr === "mountain" && !occupied.has(key)) {
          const peaks = 2 + Math.floor(hash2d(gx, gy, 51) * 2);
          for (let k = 0; k < peaks; k++) {
            const ox = (hash2d(gx, gy, 60 + k * 3) - 0.5) * OVERWORLD_TILE_SIZE * 0.68;
            const oz = (hash2d(gx, gy, 61 + k * 3) - 0.5) * OVERWORLD_TILE_SIZE * 0.68;
            const px = wx + ox;
            const pz = wz + oz;
            const py = this.terrainHeight(px, pz) - 0.85;
            const sx = 1.05 + hash2d(gx, gy, 62 + k * 3) * 0.95;
            const sy = 1.35 + hash2d(gx, gy, 63 + k * 3) * 1.45;
            const sz = 1.05 + hash2d(gx, gy, 64 + k * 3) * 0.95;
            const rot = hash2d(gx, gy, 65 + k * 3) * Math.PI * 2;
            peakTransforms.push({ x: px, y: py, z: pz, sx, sy, sz, rot });
          }
        }
      }
    }

    this.treeCount = treeTransforms.length;
    if (treeTransforms.length > 0) {
      const n = treeTransforms.length;
      const trunkGeo = new CylinderGeometry(0.11, 0.18, 0.95, 6);
      trunkGeo.translate(0, 0.45, 0);
      const tier1Geo = new CylinderGeometry(0, 0.76, 1.35, 7);
      tier1Geo.translate(0, 1.25, 0);
      const tier2Geo = new CylinderGeometry(0, 0.58, 1.18, 7);
      tier2Geo.translate(0, 1.98, 0);
      const tier3Geo = new CylinderGeometry(0, 0.38, 0.98, 7);
      tier3Geo.translate(0, 2.65, 0);

      const mTrunk = new InstancedMesh(trunkGeo, this.barkMat, n);
      const mT1 = new InstancedMesh(tier1Geo, this.pineMatDark, n);
      const mT2 = new InstancedMesh(tier2Geo, this.pineMatMid, n);
      const mT3 = new InstancedMesh(tier3Geo, this.pineMatLight, n);

      mTrunk.castShadow = true;
      mT1.castShadow = true;
      mT1.receiveShadow = true;
      mT2.castShadow = true;
      mT2.receiveShadow = true;
      mT3.castShadow = true;

      const dummy = new Object3D();
      for (let i = 0; i < n; i++) {
        const t = treeTransforms[i];
        dummy.position.set(t.x, t.y, t.z);
        dummy.rotation.set(t.leanX, t.rot, t.leanZ);
        dummy.scale.setScalar(t.scale);
        dummy.updateMatrix();
        mTrunk.setMatrixAt(i, dummy.matrix);
        mT1.setMatrixAt(i, dummy.matrix);
        mT2.setMatrixAt(i, dummy.matrix);
        mT3.setMatrixAt(i, dummy.matrix);
      }
      mTrunk.instanceMatrix.needsUpdate = true;
      mT1.instanceMatrix.needsUpdate = true;
      mT2.instanceMatrix.needsUpdate = true;
      mT3.instanceMatrix.needsUpdate = true;
      this.worldContentGroup.add(mTrunk, mT1, mT2, mT3);
    }

    if (peakTransforms.length > 0) {
      const peakGeo = new IcosahedronGeometry(1.35, 1);
      const pAttr = peakGeo.attributes.position;
      for (let i = 0; i < pAttr.count; i++) {
        const vx = pAttr.getX(i);
        const vy = pAttr.getY(i);
        const vz = pAttr.getZ(i);
        const ridge = vy > 0 ? 1 + vy * 0.48 : 0.9;
        const crag = 0.85 + 0.25 * Math.sin(vx * 3.1 + vz * 2.4);
        pAttr.setXYZ(i, vx * crag * (vy > 0.3 ? 0.65 : 1.05), vy * ridge, vz * crag * (vy > 0.3 ? 0.65 : 1.05));
      }
      peakGeo.computeVertexNormals();
      const mPeaks = new InstancedMesh(peakGeo, this.rockMat, peakTransforms.length);
      mPeaks.castShadow = true;
      mPeaks.receiveShadow = true;

      const d = new Object3D();
      for (let i = 0; i < peakTransforms.length; i++) {
        const p = peakTransforms[i];
        d.position.set(p.x, p.y, p.z);
        d.rotation.set(0, p.rot, 0);
        d.scale.set(p.sx, p.sy, p.sz);
        d.updateMatrix();
        mPeaks.setMatrixAt(i, d.matrix);
      }
      mPeaks.instanceMatrix.needsUpdate = true;
      this.worldContentGroup.add(mPeaks);
    }

    if (boulderTransforms.length > 0) {
      const bGeo = new IcosahedronGeometry(0.85, 1);
      const mB = new InstancedMesh(bGeo, this.rockMat, boulderTransforms.length);
      mB.castShadow = true;
      mB.receiveShadow = true;
      const d = new Object3D();
      for (let i = 0; i < boulderTransforms.length; i++) {
        const b = boulderTransforms[i];
        d.position.set(b.x, b.y, b.z);
        d.rotation.set(b.rot * 0.4, b.rot, 0);
        d.scale.set(b.s * 1.25, b.s * 0.72, b.s);
        d.updateMatrix();
        mB.setMatrixAt(i, d.matrix);
      }
      mB.instanceMatrix.needsUpdate = true;
      this.worldContentGroup.add(mB);
    }

    if (shrubTransforms.length > 0) {
      const sGeo = new IcosahedronGeometry(0.55, 0);
      const mS = new InstancedMesh(sGeo, this.pineMatMid, shrubTransforms.length);
      mS.castShadow = true;
      mS.receiveShadow = true;
      const d = new Object3D();
      for (let i = 0; i < shrubTransforms.length; i++) {
        const sh = shrubTransforms[i];
        d.position.set(sh.x, sh.y + sh.s * 0.25, sh.z);
        d.rotation.set(0, sh.rot, 0);
        d.scale.set(sh.s * 1.3, sh.s * 0.75, sh.s * 1.15);
        d.updateMatrix();
        mS.setMatrixAt(i, d.matrix);
      }
      mS.instanceMatrix.needsUpdate = true;
      this.worldContentGroup.add(mS);
    }

    if (roadPostTransforms.length > 0) {
      const postGeo = new CylinderGeometry(0.05, 0.08, 1.35, 6);
      postGeo.translate(0, 0.65, 0);
      const lampGeo = new BoxGeometry(0.22, 0.28, 0.22);
      lampGeo.translate(0, 1.35, 0);
      const lampMat = new MeshStandardMaterial({ color: 0xffd27d, emissive: 0xffa630, emissiveIntensity: 2.2, roughness: 0.2 });
      const mPost = new InstancedMesh(postGeo, this.barkMat, roadPostTransforms.length);
      const mLamp = new InstancedMesh(lampGeo, lampMat, roadPostTransforms.length);
      const d = new Object3D();
      for (let i = 0; i < roadPostTransforms.length; i++) {
        const rp = roadPostTransforms[i];
        d.position.set(rp.x, rp.y, rp.z);
        d.rotation.set(0, rp.rot, 0);
        d.scale.setScalar(1);
        d.updateMatrix();
        mPost.setMatrixAt(i, d.matrix);
        mLamp.setMatrixAt(i, d.matrix);
      }
      mPost.instanceMatrix.needsUpdate = true;
      mLamp.instanceMatrix.needsUpdate = true;
      this.worldContentGroup.add(mPost, mLamp);
    }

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

    if (this.state.supplyRoutes) {
      for (const route of this.state.supplyRoutes) {
        if (route.path.length < 2) continue;
        const pts: Vector3[] = [];
        let anyInWindow = false;
        for (const step of route.path) {
          if (step.x >= minX && step.x <= maxX && step.y >= minY && step.y <= maxY) {
            anyInWindow = true;
          }
          const [wx, wz] = this.tileToWorld(step.x, step.y);
          pts.push(new Vector3(wx, this.terrainHeight(wx, wz) + 0.14, wz));
        }
        if (!anyInWindow) continue;
        const lineGeo = new BufferGeometry().setFromPoints(pts);
        const lineMat = new LineBasicMaterial({
          color: route.status === "active" ? 0xf5c451 : 0xef4444,
          transparent: true,
          opacity: 0.72,
        });
        this.worldContentGroup.add(new LineSegments(lineGeo, lineMat));

        const idx = Math.max(0, Math.min(route.path.length - 1, Math.floor(route.progress)));
        const st = route.path[idx];
        if (st.x >= minX && st.x <= maxX && st.y >= minY && st.y <= maxY) {
          const [cx, cz] = this.tileToWorld(st.x, st.y);
          const cy = this.terrainHeight(cx, cz);
          const cart = new Group();
          cart.position.set(cx, cy, cz);
          const body = new Mesh(new BoxGeometry(0.92, 0.48, 0.58), this.barkMat);
          body.position.y = 0.36;
          body.castShadow = true;
          const canopy = new Mesh(
            new CylinderGeometry(0.32, 0.32, 0.88, 8, 1, false, 0, Math.PI),
            new MeshStandardMaterial({ color: 0xcab998, roughness: 0.85 })
          );
          canopy.rotation.z = Math.PI / 2;
          canopy.position.y = 0.62;
          cart.add(body, canopy);
          this.worldContentGroup.add(cart);
        }
      }
    }
  }

  private buildCastleLandmark(town: Town): Group {
    const g = new Group();
    const [wx, wz] = this.tileToWorld(town.x, town.y);
    const wy = this.terrainHeight(wx, wz);
    g.position.set(wx, wy, wz);

    const isPlayer = town.owner === 0;
    const accentNum = town.lordHold ? 0xa855f7 : isPlayer ? 0x3b82f6 : 0xef4444;
    const accentHex = town.lordHold ? "#a855f7" : isPlayer ? "#60a5fa" : "#f87171";

    // Stepped stone bastion foundation plinth
    const plinth = new Mesh(new BoxGeometry(3.4, 1.5, 3.4), this.rockMat);
    plinth.position.y = -0.35;
    plinth.receiveShadow = true;
    plinth.castShadow = true;
    g.add(plinth);

    const courtyard = new Mesh(new BoxGeometry(2.85, 0.3, 2.85), this.stoneWallMat);
    courtyard.position.y = 0.42;
    courtyard.receiveShadow = true;
    g.add(courtyard);

    // Curtain walls with crenellations (merlons)
    const wall = new Mesh(new BoxGeometry(2.55, 1.25, 2.55), this.stoneWallMat);
    wall.position.y = 1.02;
    wall.castShadow = true;
    wall.receiveShadow = true;
    g.add(wall);

    const merlonGeo = new BoxGeometry(0.28, 0.28, 0.22);
    for (let i = -3; i <= 3; i += 2) {
      const m1 = new Mesh(merlonGeo, this.stoneWallMat);
      m1.position.set(i * 0.32, 1.78, 1.2);
      const m2 = new Mesh(merlonGeo, this.stoneWallMat);
      m2.position.set(i * 0.32, 1.78, -1.2);
      const m3 = new Mesh(merlonGeo, this.stoneWallMat);
      m3.position.set(1.2, 1.78, i * 0.32);
      m3.rotation.y = Math.PI / 2;
      const m4 = new Mesh(merlonGeo, this.stoneWallMat);
      m4.position.set(-1.2, 1.78, i * 0.32);
      m4.rotation.y = Math.PI / 2;
      g.add(m1, m2, m3, m4);
    }

    // 4 Corner watchtowers with slate spires & brass finials
    const towerGeo = new CylinderGeometry(0.38, 0.46, 2.45, 10);
    const roofGeo = new CylinderGeometry(0, 0.52, 1.15, 10);
    const offsets = [
      [-1.25, -1.25],
      [1.25, -1.25],
      [-1.25, 1.25],
      [1.25, 1.25],
    ];
    for (const [ox, oz] of offsets) {
      const tw = new Mesh(towerGeo, this.stoneWallMat);
      tw.position.set(ox, 1.45, oz);
      tw.castShadow = true;
      const rf = new Mesh(roofGeo, this.slateRoofMat);
      rf.position.set(ox, 3.22, oz);
      rf.castShadow = true;
      g.add(tw, rf);
    }

    // Central Gothic Keep + illuminated lancet windows
    const keep = new Mesh(new BoxGeometry(1.36, 2.5, 1.36), this.stoneWallMat);
    keep.position.y = 2.25;
    keep.castShadow = true;
    g.add(keep);

    const winMat = new MeshBasicMaterial({ color: 0xffc86b });
    for (const sx of [-0.34, 0.34]) {
      const wFront = new Mesh(new BoxGeometry(0.14, 0.58, 0.08), winMat);
      wFront.position.set(sx, 2.65, 0.69);
      const wSide = new Mesh(new BoxGeometry(0.08, 0.58, 0.14), winMat);
      wSide.position.set(0.69, 2.65, sx);
      g.add(wFront, wSide);
    }

    const spire = new Mesh(new CylinderGeometry(0, 0.88, 2.25, 8), this.slateRoofMat);
    spire.position.y = 4.6;
    spire.castShadow = true;
    g.add(spire);

    const crownRing = new Mesh(new TorusGeometry(0.62, 0.07, 8, 20), this.brassMat);
    crownRing.rotation.x = Math.PI / 2;
    crownRing.position.y = 3.55;
    g.add(crownRing);

    const beaconMat = new MeshStandardMaterial({
      color: accentNum,
      emissive: accentNum,
      emissiveIntensity: 2.2,
      roughness: 0.2,
      metalness: 0.3,
    });
    const beacon = new Mesh(new IcosahedronGeometry(0.24, 0), beaconMat);
    beacon.position.y = 5.9;
    g.add(beacon);

    // Gatehouse arch & twin glowing braziers
    const gateFrame = new Mesh(new BoxGeometry(1.05, 1.15, 0.42), this.stoneWallMat);
    gateFrame.position.set(0, 0.98, 1.32);
    const gateGlow = new Mesh(new BoxGeometry(0.62, 0.82, 0.18), new MeshBasicMaterial({ color: 0xffb347 }));
    gateGlow.position.set(0, 0.85, 1.48);
    g.add(gateFrame, gateGlow);

    const fireMat = new MeshStandardMaterial({ color: 0xffaa33, emissive: 0xff6a00, emissiveIntensity: 2.6, roughness: 0.2 });
    for (const bx of [-0.68, 0.68]) {
      const bowl = new Mesh(new CylinderGeometry(0.18, 0.12, 0.48, 8), this.brassMat);
      bowl.position.set(bx, 0.65, 1.62);
      const flame = new Mesh(new IcosahedronGeometry(0.16, 0), fireMat);
      flame.position.set(bx, 0.98, 1.62);
      g.add(bowl, flame);
    }

    if (this.townLights.length < 4) {
      const pl = new PointLight(0xffa942, 3.2, 16, 1.5);
      pl.position.set(0, 2.4, 2.2);
      g.add(pl);
      this.townLights.push(pl);
    }

    const label = makeNameplateSprite(
      town.name,
      town.lordHold ? "Archonten-Feste" : isPlayer ? "Kronmark-Feste" : "Feindliche Feste",
      accentHex
    );
    label.position.set(0, 6.85, 0);
    g.add(label);

    return g;
  }

  private buildMineLandmark(mine: Mine): Group {
    const g = new Group();
    const [wx, wz] = this.tileToWorld(mine.x, mine.y);
    const wy = this.terrainHeight(wx, wz);
    g.position.set(wx, wy, wz);

    // Craggy rock hillside backing
    const mound = new Mesh(new IcosahedronGeometry(1.18, 1), this.rockMat);
    mound.scale.set(1.3, 0.95, 1.05);
    mound.position.set(0, 0.42, -0.42);
    mound.castShadow = true;
    mound.receiveShadow = true;
    g.add(mound);

    // Timber headframe & slanted slate roof
    const leftPost = new Mesh(new BoxGeometry(0.18, 1.25, 0.18), this.barkMat);
    leftPost.position.set(-0.56, 0.6, 0.42);
    const rightPost = new Mesh(new BoxGeometry(0.18, 1.25, 0.18), this.barkMat);
    rightPost.position.set(0.56, 0.6, 0.42);
    const lintel = new Mesh(new BoxGeometry(1.42, 0.2, 0.34), this.barkMat);
    lintel.position.set(0, 1.22, 0.42);
    const roof = new Mesh(new BoxGeometry(1.68, 0.14, 1.15), this.slateRoofMat);
    roof.position.set(0, 1.45, 0.25);
    roof.rotation.x = 0.22;
    roof.castShadow = true;
    const portalDark = new Mesh(new BoxGeometry(0.86, 0.98, 0.15), new MeshBasicMaterial({ color: 0x07090d }));
    portalDark.position.set(0, 0.48, 0.28);
    g.add(leftPost, rightPost, lintel, roof, portalDark);

    // Warm mine lantern hanging at entrance
    const lantern = new Mesh(
      new BoxGeometry(0.16, 0.22, 0.16),
      new MeshStandardMaterial({ color: 0xffd27d, emissive: 0xff9f2e, emissiveIntensity: 2.2 })
    );
    lantern.position.set(-0.42, 1.02, 0.56);
    g.add(lantern);

    // Realistic embedded ore/crystal vein beside portal
    const resColor =
      mine.resource === "gold"
        ? 0xd99b26
        : mine.resource === "crystal"
          ? 0x38bdf8
          : mine.resource === "gems"
            ? 0xc026d3
            : mine.resource === "ore"
              ? 0x94a3b8
              : 0x92400e;

    const veinMat = new MeshStandardMaterial({
      color: resColor,
      emissive: resColor,
      emissiveIntensity: 0.95,
      roughness: 0.32,
      metalness: 0.72,
    });
    const crate = new Mesh(new BoxGeometry(0.62, 0.36, 0.44), this.barkMat);
    crate.position.set(0.82, 0.22, 0.58);
    crate.castShadow = true;
    g.add(crate);
    for (let i = 0; i < 3; i++) {
      const nugget = new Mesh(new IcosahedronGeometry(0.14 + (i % 2) * 0.05, 0), veinMat);
      nugget.position.set(0.66 + i * 0.16, 0.44, 0.56 + (i === 1 ? 0.08 : -0.04));
      g.add(nugget);
    }

    if (mine.owner !== null) {
      const pole = new Mesh(new CylinderGeometry(0.04, 0.04, 2.2, 6), this.brassMat);
      pole.position.set(1.05, 1.1, 0.0);
      const flag = new Mesh(
        new BoxGeometry(0.68, 0.38, 0.05),
        new MeshStandardMaterial({
          color: mine.owner === 0 ? 0x3b82f6 : 0xef4444,
          emissive: mine.owner === 0 ? 0x1d4ed8 : 0x991b1b,
          emissiveIntensity: 0.55,
        })
      );
      flag.position.set(1.38, 1.92, 0.0);
      g.add(pole, flag);
    }

    return g;
  }

  private buildSiteLandmark(site: Site): Group {
    const g = new Group();
    const [wx, wz] = this.tileToWorld(site.x, site.y);
    const wy = this.terrainHeight(wx, wz);
    g.position.set(wx, wy, wz);

    const base = new Mesh(new CylinderGeometry(0.85, 1.05, 0.45, 8), this.stoneWallMat);
    base.position.y = 0.15;
    base.castShadow = true;
    g.add(base);

    const obelisk = new Mesh(new CylinderGeometry(0.16, 0.38, 2.45, 6), this.stoneWallMat);
    obelisk.position.y = 1.48;
    obelisk.castShadow = true;
    g.add(obelisk);

    const glowHex = site.used ? 0x475569 : site.kind === "wonder" ? 0xf59e0b : 0x38bdf8;
    const rune = new Mesh(
      new TorusGeometry(0.58, 0.05, 8, 24),
      new MeshStandardMaterial({
        color: glowHex,
        emissive: glowHex,
        emissiveIntensity: site.used ? 0.2 : 1.8,
        roughness: 0.25,
      })
    );
    rune.rotation.x = Math.PI / 2;
    rune.position.y = 1.95;
    g.add(rune);

    return g;
  }

  private buildChestProp(gx: number, gy: number): Group {
    const g = new Group();
    const [wx, wz] = this.tileToWorld(gx, gy);
    const wy = this.terrainHeight(wx, wz);
    g.position.set(wx, wy, wz);

    const chestBox = new Mesh(new BoxGeometry(0.75, 0.48, 0.52), this.barkMat);
    chestBox.position.y = 0.26;
    chestBox.castShadow = true;
    const band = new Mesh(new BoxGeometry(0.78, 0.14, 0.55), this.brassMat);
    band.position.y = 0.38;
    g.add(chestBox, band);

    void instantiateBarrelPropGlb(0xb89668).then((barrel) => {
      if (this.disposed || !barrel) return;
      barrel.scale.setScalar(0.55);
      barrel.position.set(0.68, 0, -0.25);
      g.add(barrel);
    });

    return g;
  }

  private syncDynamicUnits() {
    const desired = new Map<
      string,
      { gx: number; gy: number; unitId: string; side: 0 | 1; title: string; subtitle: string; accent: string; isHero: boolean }
    >();

    for (let side = 0; side <= 1; side++) {
      const p = this.state.players[side as 0 | 1];
      if (!p.hero) continue;
      if (side === 1 && !this.sampleSeen(p.hero.x, p.hero.y)) continue;
      desired.set("hero-" + String(side), {
        gx: p.hero.x,
        gy: p.hero.y,
        unitId: p.hero.faction === "ironpact" ? "automaton" : "soldier",
        side: side as 0 | 1,
        title: p.hero.name,
        subtitle: "St. " + String(p.hero.level) + " · " + String(p.hero.mp) + "/" + String(p.hero.maxMp) + " MP",
        accent: side === 0 ? "#60a5fa" : "#f87171",
        isHero: true,
      });
    }

    if (this.state.lord?.alive && this.sampleSeen(this.state.lord.x, this.state.lord.y)) {
      desired.set("lord", {
        gx: this.state.lord.x,
        gy: this.state.lord.y,
        unitId: "automaton",
        side: 1,
        title: this.state.lord.name,
        subtitle: "Archonten-Kommandant",
        accent: "#c084fc",
        isHero: true,
      });
    }

    const halfWin = Math.floor(WINDOW_TILES / 2) - 1;
    let monsterCount = 0;
    for (let i = 0; i < this.state.monsters.length && monsterCount < 14; i++) {
      const m: Monster = this.state.monsters[i];
      if (Math.abs(m.x - this.anchorTileX) > halfWin || Math.abs(m.y - this.anchorTileY) > halfWin) {
        continue;
      }
      if (!this.sampleSeen(m.x, m.y)) continue;
      const leadId = m.army[0]?.unitId ?? "wolf";
      const totalUnits = m.army.reduce((acc, s) => acc + s.count, 0);
      desired.set("mon-" + String(m.x) + "-" + String(m.y) + "-" + m.name, {
        gx: m.x,
        gy: m.y,
        unitId: leadId === "automaton" ? "automaton" : "wolf",
        side: 1,
        title: m.name,
        subtitle: String(totalUnits) + " Einheiten",
        accent: "#f87171",
        isHero: false,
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
        wx += 1.05;
        wz += 2.65;
      }
      const wy = this.terrainHeight(wx, wz);
      const existing = this.units.get(key);

      if (existing) {
        const dx = wx - existing.targetPos.x;
        const dz = wz - existing.targetPos.z;
        if (Math.hypot(dx, dz) > 0.1) {
          existing.facingY = Math.atan2(dx, dz);
        }
        existing.targetPos.set(wx, wy, wz);
        continue;
      }

      const group = new Group();
      group.position.set(wx, wy, wz);

      const disc = new Mesh(
        new RingGeometry(0.15, 0.92, 20),
        new MeshBasicMaterial({
          color: 0x05070c,
          transparent: true,
          opacity: 0.45,
          side: DoubleSide,
          depthWrite: false,
        })
      );
      disc.rotation.x = -Math.PI / 2;
      disc.position.y = 0.06;
      group.add(disc);

      const label = makeNameplateSprite(spec.title, spec.subtitle, spec.accent);
      label.position.set(0, spec.isHero ? 3.75 : 2.95, 0);
      group.add(label);

      const entry: DynamicUnitEntry = {
        key,
        group,
        rig: null,
        targetPos: new Vector3(wx, wy, wz),
        facingY: 0,
        isHero: spec.isHero,
      };
      this.units.set(key, entry);
      this.unitsGroup.add(group);

      void instantiateUnitGlb(spec.unitId, spec.side).then((rig) => {
        if (this.disposed || !rig || this.units.get(key) !== entry) return;
        const scaleMul = spec.isHero ? 1.38 : 1.12;
        rig.group.scale.setScalar(scaleMul);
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

    const dotGeo = new SphereGeometry(0.24, 10, 8);
    const dotMat = new MeshStandardMaterial({
      color: 0xf7d06b,
      emissive: 0xeab308,
      emissiveIntensity: 1.4,
      roughness: 0.25,
    });
    const outMat = new MeshStandardMaterial({
      color: 0x94a3b8,
      emissive: 0x475569,
      emissiveIntensity: 0.7,
      roughness: 0.4,
    });

    for (let i = 0; i < path.length; i++) {
      const step = path[i];
      const [wx, wz] = this.tileToWorld(step.x, step.y);
      const wy = this.terrainHeight(wx, wz);
      const reachableNow = i < hero.mp;
      const dot = new Mesh(dotGeo, reachableNow ? dotMat : outMat);
      dot.position.set(wx, wy + 0.24, wz);
      this.pathGroup.add(dot);
    }

    const last = path[path.length - 1];
    const [dx, dz] = this.tileToWorld(last.x, last.y);
    const dy = this.terrainHeight(dx, dz);
    const destGeo = new RingGeometry(0.65, 0.92, 24);
    destGeo.rotateX(-Math.PI / 2);
    const destRing = new Mesh(
      destGeo,
      new MeshBasicMaterial({
        color: path.length <= hero.mp ? 0xf5c451 : 0x94a3b8,
        transparent: true,
        opacity: 0.9,
        side: DoubleSide,
        depthWrite: false,
      })
    );
    destRing.position.set(dx, dy + 0.14, dz);
    this.pathGroup.add(destRing);
  }

  private raycastTileFromClient(clientX: number, clientY: number): { x: number; y: number } | null {
    const rect = this.canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    this.pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    this.pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.pointerNdc, this.camera);

    const hits = this.raycaster.intersectObject(this.terrainMesh, false);
    if (hits.length > 0) {
      return this.worldToTile(hits[0].point.x, hits[0].point.z);
    }
    return null;
  }

  private bindInput() {
    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0 && e.button !== 1 && e.button !== 2) return;
      this.dragging = true;
      this.dragButton = e.button;
      this.dragMoved = false;
      this.dragStartX = e.clientX;
      this.dragStartY = e.clientY;
      this.lastPointerX = e.clientX;
      this.lastPointerY = e.clientY;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (this.dragging) {
        const dx = e.clientX - this.lastPointerX;
        const dy = e.clientY - this.lastPointerY;
        this.lastPointerX = e.clientX;
        this.lastPointerY = e.clientY;
        if (Math.hypot(e.clientX - this.dragStartX, e.clientY - this.dragStartY) > 6) {
          this.dragMoved = true;
        }
        if (this.dragMoved) {
          if (this.dragButton === 2) {
            this.camDesiredYaw -= dx * 0.0065;
          } else {
            const panScale = this.camDist * 0.0017;
            const cos = Math.cos(this.camYaw);
            const sin = Math.sin(this.camYaw);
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
          disposeObject3D(this.pathGroup);
          this.pathGroup.clear();
          this.lastPathKey = "";
        }
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      const wasClick = this.dragging && !this.dragMoved && this.dragButton === 0;
      this.dragging = false;
      if (wasClick) {
        const tile = this.raycastTileFromClient(e.clientX, e.clientY);
        if (tile) {
          this.onTileClick?.(tile.x, tile.y);
        }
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
    const onKeyUp = (e: KeyboardEvent) => {
      this.keysDown.delete(e.key.toLowerCase());
    };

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
    const cy = Math.max(groundY + 5, vert);

    this.camera.position.set(cx, cy, cz);
    this.camera.lookAt(this.camTarget.x, groundY + 0.6, this.camTarget.z);

    this.keyLight.position.set(this.camTarget.x + 28, 42, this.camTarget.z + 22);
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
        if (this.quality === "ultra") {
          this.setQuality("high");
          this.onQualityAutoDrop?.("high");
        } else if (this.quality === "high") {
          this.setQuality("perf");
          this.onQualityAutoDrop?.("perf");
        }
      });
    }

    const panSpeed = this.camDist * 0.85 * dt;
    const cos = Math.cos(this.camYaw);
    const sin = Math.sin(this.camYaw);
    let mx = 0;
    let mz = 0;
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
    if (
      curTile &&
      (Math.abs(curTile.x - this.anchorTileX) >= 4 || Math.abs(curTile.y - this.anchorTileY) >= 4)
    ) {
      this.anchorTileX = curTile.x;
      this.anchorTileY = curTile.y;
      this.rebuildTerrainWindow();
      this.rebuildWorldContent();
      this.syncDynamicUnits();
    }

    this.updateCameraTransform();

    if (!this.reducedMotion) {
      this.waterNormalTex.offset.x = (this.elapsed * 0.018) % 1;
      this.waterNormalTex.offset.y = (this.elapsed * 0.012) % 1;

      const mPos = this.motes.geometry.attributes.position as Float32BufferAttribute;
      for (let i = 0; i < this.moteBaseY.length; i++) {
        mPos.setY(i, this.moteBaseY[i] + Math.sin(this.elapsed * 0.9 + i * 1.7) * 0.45);
      }
      mPos.needsUpdate = true;

      for (let i = 0; i < this.townLights.length; i++) {
        this.townLights[i].intensity = 2.0 + Math.sin(this.elapsed * 6.2 + i * 2.1) * 0.35;
      }
    }

    const activeHeroKey = "hero-" + String(this.state.turn);
    for (const entry of this.units.values()) {
      entry.group.position.lerp(entry.targetPos, Math.min(1, dt * 10));
      if (entry.rig) {
        entry.rig.group.rotation.y = entry.facingY;
        if (entry.rig.mixer && !this.reducedMotion) {
          entry.rig.mixer.update(dt);
        }
      }
      if (entry.key === activeHeroKey) {
        this.heroAuraRing.position.set(
          entry.group.position.x,
          entry.group.position.y + 0.14,
          entry.group.position.z
        );
        this.heroLight.position.set(
          entry.group.position.x,
          entry.group.position.y + 3.2,
          entry.group.position.z + 0.8
        );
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
