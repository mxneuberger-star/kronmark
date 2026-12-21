import {
  AdditiveBlending,
  BoxGeometry,
  BufferGeometry,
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
  SRGBColorSpace,
  TextureLoader,
  Vector2,
  Vector3,
} from "three";
import type { BuildingId } from "../content";
import type { GfxQuality } from "../draw";
import type { Town } from "../engine";
import { applyNightSkyEnvironment } from "./arenaBuilder";
import {
  createKronmarkRenderer,
  disposeObject3D,
  FramePerfGuard,
  shouldSkipFrame,
  type KronmarkRendererHandle,
} from "./core";
import { getQualityConfigFromGfx, type QualityConfig } from "./quality";
import { disposeCc0EnvCaches } from "./pbrEnvLoader";
import {
  instantiateUnitGlb,
  type RiggedModelInstance,
} from "./gltfAssets";
import { getGrimdarkEnvMap, getProceduralPbr } from "./pbrTextures";

export type StrongholdVisualTier = 0 | 1 | 2 | 3;

export interface Stronghold3DStats {
  width: number;
  height: number;
  builtCount: number;
  strongholdTier: 1 | 2 | 3;
  guardsLoaded: number;
  isSoftwareGl: boolean;
}

export interface Stronghold3DOptions {
  canvas: HTMLCanvasElement;
  town: Town;
  quality?: GfxQuality;
  reducedMotion?: boolean;
  onSelectBuilding?: (id: BuildingId) => void;
  onHoverBuilding?: (id: BuildingId | null) => void;
  onQualityAutoDrop?: (next: GfxQuality) => void;
}

interface PlotLayout {
  id: BuildingId;
  x: number;
  z: number;
  rotY: number;
  radius: number;
  elev: number;
}

export const STRONGHOLD_PLOTS: readonly PlotLayout[] = [
  { id: "hall",     x:   0.0, z: -2.8, rotY:  0.0,  radius: 3.1, elev: 0.45 },
  { id: "citadel",  x:   0.0, z: -9.8, rotY:  0.0,  radius: 3.2, elev: 0.85 },
  { id: "watch",    x:   6.4, z:  7.8, rotY: -0.35, radius: 2.1, elev: 0.15 },
  { id: "barracks", x:  -7.8, z:  2.2, rotY:  0.42, radius: 2.5, elev: 0.10 },
  { id: "range",    x:  -6.8, z:  7.8, rotY:  0.30, radius: 2.3, elev: 0.10 },
  { id: "stable",   x:  -8.4, z: -4.4, rotY:  0.65, radius: 2.5, elev: 0.15 },
  { id: "market",   x:   7.4, z:  2.0, rotY: -0.45, radius: 2.5, elev: 0.10 },
  { id: "foundry",  x:   8.6, z: -4.2, rotY: -0.60, radius: 2.6, elev: 0.15 },
  { id: "sawmill",  x: -12.6, z: -0.6, rotY:  1.45, radius: 2.3, elev: 0.0  },
  { id: "silo",     x:   6.6, z: -8.8, rotY: -0.50, radius: 2.3, elev: 0.35 },
  { id: "spire",    x:  -6.6, z: -8.8, rotY:  0.50, radius: 2.3, elev: 0.45 },
];

const texLoader = new TextureLoader();

function loadRepeatTex(url: string, rx: number, ry: number, isColor: boolean) {
  const t = texLoader.load(url);
  if (isColor) t.colorSpace = SRGBColorSpace;
  t.wrapS = RepeatWrapping;
  t.wrapT = RepeatWrapping;
  t.repeat.set(rx, ry);
  return t;
}

function hash1(n: number): number {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

export function computeStrongholdTier(town: Town): 1 | 2 | 3 {
  const n = town.buildings.length;
  const hasCitadel = town.buildings.includes("citadel");
  if (hasCitadel && n >= 6) return 3;
  if (hasCitadel || n >= 4) return 2;
  return 1;
}

export function computeBuildingVisualTier(
  town: Town,
  id: BuildingId,
  previewTier: 1 | 2 | 3 | null,
): StrongholdVisualTier {
  if (previewTier !== null) return previewTier;
  if (!town.buildings.includes(id)) return 0;
  const shTier = computeStrongholdTier(town);
  return id === "hall" || id === "citadel" ? shTier : shTier;
}

function createGnarledBoughGeo(rBottom: number, rTop: number, h: number, seed: number): CylinderGeometry {
  const geo = new CylinderGeometry(rTop, rBottom, h, 8, 3, false);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const r = Math.hypot(x, z);
    if (r > 0.04) {
      const ang = Math.atan2(z, x);
      const t = (y + h * 0.5) / h;
      const lobe = 0.78 + 0.34 * Math.sin(ang * 4 + seed) * (1 - t * 0.55);
      const droop = (1 - t) * -0.14 * (0.5 + 0.5 * Math.cos(ang * 3 - seed));
      pos.setXYZ(i, x * lobe, y + droop, z * lobe);
    }
  }
  geo.computeVertexNormals();
  return geo;
}

interface SharedMats {
  basalt: MeshStandardMaterial;
  stoneWall: MeshStandardMaterial;
  stoneDark: MeshStandardMaterial;
  timber: MeshStandardMaterial;
  iron: MeshStandardMaterial;
  brass: MeshStandardMaterial;
  roofSlate: MeshStandardMaterial;
  bannerFaction: MeshStandardMaterial;
  windowAmber: MeshStandardMaterial;
  emberCore: MeshStandardMaterial;
  conduitCyan: MeshStandardMaterial;
  vaultEmerald: MeshStandardMaterial;
  plinthStone: MeshStandardMaterial;
  plinthHover: MeshBasicMaterial;
  plinthSelect: MeshBasicMaterial;
}

interface PlotSlotEntry {
  layout: PlotLayout;
  root: Group;
  contentGroup: Group;
  hitMesh: Mesh;
  ringMesh: Mesh;
  currentTier: StrongholdVisualTier;
  buildAnim: number;
}

interface SparkBurst {
  points: Points;
  velocities: Float32Array;
  age: number;
  maxAge: number;
}

export class Stronghold3DController {
  private handle: KronmarkRendererHandle;
  private scene: Scene;
  private camera: PerspectiveCamera;
  private perfGuard: FramePerfGuard;
  private mats: SharedMats;
  private options: Stronghold3DOptions;

  private town: Town;
  private previewTier: 1 | 2 | 3 | null = null;
  private selectedId: BuildingId | null = "hall";
  private hoveredId: BuildingId | null = null;

  private worldGroup = new Group();
  private fortificationGroup = new Group();
  private plotEntries = new Map<BuildingId, PlotSlotEntry>();
  private hitMeshes: Mesh[] = [];
  private flickerLights: Array<{ light: PointLight; base: number; phase: number }> = [];
  private sparks: SparkBurst[] = [];
  private emberPoints: Points | null = null;
  private emberBaseY: Float32Array | null = null;

  private guards: Array<{
    inst: RiggedModelInstance;
    basePos: Vector3;
    patrolAxis: Vector3;
    patrolDist: number;
    phase: number;
  }> = [];

  // Heroic 3/4 establishing camera centered in the open left-center 78% viewport
  private camYaw = 0.34;
  private camPitch = 0.49;
  private camDist = 37.5;
  private targetYaw = 0.34;
  private targetPitch = 0.49;
  private targetDist = 37.5;
  private lookTarget = new Vector3(2.2, 1.5, -1.2);
  private desiredLookTarget = new Vector3(2.2, 1.5, -1.2);
  private isDragging = false;
  private dragMoved = false;
  private pointerDownPos = new Vector2();
  private lastPointerPos = new Vector2();

  private raycaster = new Raycaster();
  private pointerNdc = new Vector2(-99, -99);

  private rafId = 0;
  private lastTime = 0;
  private lastRenderTs = 0;
  private elapsed = 0;
  private disposed = false;
  private quality: GfxQuality = "high";
  private cfg: QualityConfig;
  private lastW = 0;
  private lastH = 0;
  private currentFortTier: 1 | 2 | 3 = 1;

  constructor(options: Stronghold3DOptions) {
    this.options = options;
    this.town = options.town;
    this.quality = options.quality ?? "high";
    this.cfg = getQualityConfigFromGfx(this.quality);

    this.handle = createKronmarkRenderer(options.canvas, this.quality);

    this.scene = new Scene();
    this.scene.background = new Color(0x0a0f18);
    this.scene.fog = new FogExp2(0x0d1523, 0.0105);

    if (this.cfg.useEnvIbl) {
      this.scene.environment = getGrimdarkEnvMap(this.handle.renderer);
      applyNightSkyEnvironment(this.scene, this.handle.renderer);
    }

    const w = options.canvas.clientWidth || 1280;
    const h = options.canvas.clientHeight || 720;
    this.camera = new PerspectiveCamera(41, w / Math.max(1, h), 0.5, 220);

    this.perfGuard = new FramePerfGuard();
    this.mats = this.createSharedMaterials(this.town.owner === 0);

    this.setupLighting();
    this.scene.add(this.worldGroup);
    this.buildTerrainAndPlateau();
    this.worldGroup.add(this.fortificationGroup);
    this.buildFortifications(computeStrongholdTier(this.town));
    this.initBuildingPlots();
    this.buildAmbientEmbers();
    void this.spawnGuards();

    this.syncTown(this.town, null, true);
    this.updateCamera(0.016);
    this.bindEvents();

    this.lastTime = performance.now();
    this.loop(this.lastTime);
  }

  private createSharedMaterials(isPlayer: boolean): SharedMats {
    const usePbr = this.cfg.usePbrMaps;
    const rockDiff = usePbr ? loadRepeatTex("/game/3d/textures/rock_diff.webp", 3, 3, true) : undefined;
    const rockNor = usePbr ? loadRepeatTex("/game/3d/textures/rock_nor.webp", 3, 3, false) : undefined;
    const rockArm = usePbr ? loadRepeatTex("/game/3d/textures/rock_arm.webp", 3, 3, false) : undefined;
    const basaltTex = usePbr ? loadRepeatTex("/game/pbr/basalt_stone.webp", 2, 2, true) : undefined;
    const metalTex = usePbr ? loadRepeatTex("/game/pbr/weathered_metal.webp", 2, 2, true) : undefined;
    const woodPbr = usePbr ? getProceduralPbr("wood", 2, 2) : null;
    const brassPbr = usePbr ? getProceduralPbr("brass", 2, 2) : null;

    return {
      basalt: new MeshStandardMaterial({
        color: 0x7b8391,
        map: rockDiff,
        normalMap: rockNor,
        aoMap: rockArm,
        roughnessMap: rockArm,
        roughness: 0.9,
        metalness: 0.1,
      }),
      stoneWall: new MeshStandardMaterial({
        color: 0x9aa2b0,
        map: basaltTex,
        normalMap: rockNor,
        roughness: 0.85,
        metalness: 0.14,
      }),
      stoneDark: new MeshStandardMaterial({
        color: 0x525a68,
        map: basaltTex,
        normalMap: rockNor,
        roughness: 0.84,
        metalness: 0.22,
      }),
      timber: new MeshStandardMaterial({
        color: 0x755238,
        map: woodPbr?.map,
        bumpMap: woodPbr?.bumpMap,
        bumpScale: 0.05,
        roughness: 0.88,
        metalness: 0.06,
      }),
      iron: new MeshStandardMaterial({
        color: 0x4b5563,
        map: metalTex,
        roughness: 0.48,
        metalness: 0.78,
      }),
      brass: new MeshStandardMaterial({
        color: 0xb8893c,
        map: brassPbr?.map,
        roughness: 0.42,
        metalness: 0.82,
      }),
      roofSlate: new MeshStandardMaterial({
        color: isPlayer ? 0x2a3648 : 0x42262e,
        map: metalTex,
        roughness: 0.62,
        metalness: 0.34,
      }),
      bannerFaction: new MeshStandardMaterial({
        color: isPlayer ? 0x8b1e24 : 0x1e40af,
        roughness: 0.78,
        metalness: 0.06,
        side: DoubleSide,
      }),
      // Grounded warm amber windows (NO blown-out white)
      windowAmber: new MeshStandardMaterial({
        color: 0xe69f38,
        emissive: 0xc26912,
        emissiveIntensity: 1.15,
        roughness: 0.35,
        metalness: 0.12,
      }),
      // Subtle grounded wrought-iron brazier embers
      emberCore: new MeshStandardMaterial({
        color: 0xd96b1f,
        emissive: 0xc2410c,
        emissiveIntensity: 1.35,
        roughness: 0.4,
        metalness: 0.1,
      }),
      // Subtle recessed dark-cyan Archon conduit strips (NO neon white glow!)
      conduitCyan: new MeshStandardMaterial({
        color: 0x164e63,
        emissive: 0x0891b2,
        emissiveIntensity: 0.72,
        roughness: 0.32,
        metalness: 0.45,
      }),
      vaultEmerald: new MeshStandardMaterial({
        color: 0x065f46,
        emissive: 0x059669,
        emissiveIntensity: 0.72,
        roughness: 0.32,
        metalness: 0.4,
      }),
      plinthStone: new MeshStandardMaterial({
        color: 0x525a68,
        map: basaltTex,
        roughness: 0.9,
        metalness: 0.14,
      }),
      // Subtle thin antique-gold hover/selection outline
      plinthHover: new MeshBasicMaterial({
        color: 0xd4a24c,
        transparent: true,
        opacity: 0.36,
        side: DoubleSide,
        depthWrite: false,
      }),
      plinthSelect: new MeshBasicMaterial({
        color: 0xe2b25a,
        transparent: true,
        opacity: 0.42,
        side: DoubleSide,
        depthWrite: false,
      }),
    };
  }

  private setupLighting(): void {
    const hemi = new HemisphereLight(0x6b8cc2, 0x36281f, 1.15);
    this.scene.add(hemi);

    const key = new DirectionalLight(0xffca8a, this.cfg.useEnvIbl ? 2.75 : 3.1);
    key.position.set(-24, 26, 20);
    key.castShadow = this.cfg.shadows;
    if (this.cfg.shadows) {
      const shadowRes = Math.min(this.cfg.shadowMapSize, 2048);
      key.shadow.mapSize.set(shadowRes, shadowRes);
    }
    key.shadow.camera.near = 4;
    key.shadow.camera.far = 80;
    key.shadow.camera.left = -26;
    key.shadow.camera.right = 26;
    key.shadow.camera.top = 26;
    key.shadow.camera.bottom = -26;
    key.shadow.bias = -0.0005;
    this.scene.add(key);

    const rim = new DirectionalLight(0x74b4f5, 1.35);
    rim.position.set(22, 16, -24);
    this.scene.add(rim);

    // Warm central courtyard brazier light
    const centerGlow = new PointLight(0xea7a26, 3.6, 22, 1.5);
    centerGlow.position.set(0, 3.2, 2.6);
    this.scene.add(centerGlow);
    this.flickerLights.push({ light: centerGlow, base: 3.6, phase: 0.4 });

    // Gatehouse torchlight
    const gateGlow = new PointLight(0xe06d22, 3.2, 18, 1.5);
    gateGlow.position.set(0, 3.0, 14.0);
    this.scene.add(gateGlow);
    this.flickerLights.push({ light: gateGlow, base: 3.2, phase: 2.1 });
  }

  /** Helper: dark wrought-iron brazier with warm amber ember core (NO floating blobs). */
  private addBrazier(parent: Group, x: number, y: number, z: number, scale = 1): void {
    const stand = new Mesh(new CylinderGeometry(0.12 * scale, 0.22 * scale, 0.48 * scale, 6), this.mats.iron);
    stand.position.set(x, y + 0.24 * scale, z);
    parent.add(stand);
    const bowl = new Mesh(new CylinderGeometry(0.32 * scale, 0.16 * scale, 0.22 * scale, 8), this.mats.iron);
    bowl.position.set(x, y + 0.52 * scale, z);
    parent.add(bowl);
    const coal = new Mesh(new CylinderGeometry(0.22 * scale, 0.14 * scale, 0.12 * scale, 6), this.mats.emberCore);
    coal.position.set(x, y + 0.62 * scale, z);
    parent.add(coal);
  }

  /** Helper: flat crenellated basalt battlements on top of any cylindrical/octagonal tower (ZERO wizard-hat cones). */
  private addCrenellatedCrown(parent: Group, x: number, topY: number, z: number, radius: number, tier: 1 | 2 | 3): void {
    const parapet = new Mesh(new CylinderGeometry(radius + 0.18, radius + 0.05, 0.42, 8), this.mats.stoneDark);
    parapet.position.set(x, topY + 0.21, z);
    parapet.castShadow = true;
    parent.add(parapet);

    const merlons = 8;
    for (let i = 0; i < merlons; i++) {
      const ang = (i / merlons) * Math.PI * 2;
      const m = new Mesh(new BoxGeometry(0.42, 0.48, 0.32), this.mats.stoneWall);
      m.position.set(x + Math.cos(ang) * radius, topY + 0.62, z + Math.sin(ang) * radius);
      m.rotation.y = -ang;
      m.castShadow = true;
      parent.add(m);
    }

    if (tier >= 2) {
      this.addBrazier(parent, x, topY + 0.42, z, 0.95);
    }
    if (tier === 3) {
      // Grounded dark-steel Archon relay mast with subtle dim cyan conduit strip
      const mast = new Mesh(new CylinderGeometry(0.06, 0.16, 1.85, 6), this.mats.iron);
      mast.position.set(x, topY + 1.32, z);
      mast.castShadow = true;
      parent.add(mast);
      const slit = new Mesh(new BoxGeometry(0.14, 0.65, 0.14), this.mats.conduitCyan);
      slit.position.set(x, topY + 1.65, z);
      parent.add(slit);
    }
  }

  /** Helper: pitched dark-slate gabled roof with iron ridge beam (NO smooth cones). */
  private addGabledRoof(parent: Group, w: number, h: number, d: number, yBase: number, zOff = 0): void {
    const slopeLen = Math.hypot(w * 0.54, h);
    const slopeAng = Math.atan2(h, w * 0.5);
    for (const s of [-1, 1]) {
      const panel = new Mesh(new BoxGeometry(slopeLen, 0.14, d + 0.3), this.mats.roofSlate);
      panel.position.set(s * w * 0.26, yBase + h * 0.52, zOff);
      panel.rotation.z = -s * slopeAng;
      panel.castShadow = true;
      parent.add(panel);
    }
    // Gable end stone triangles approximated cleanly with stepped masonry + iron ridge beam
    const ridge = new Mesh(new BoxGeometry(0.18, 0.22, d + 0.42), this.mats.iron);
    ridge.position.set(0, yBase + h + 0.04, zOff);
    parent.add(ridge);
    for (const sz of [-d * 0.48, d * 0.48]) {
      const g1 = new Mesh(new BoxGeometry(w * 0.72, h * 0.48, 0.16), this.mats.stoneDark);
      g1.position.set(0, yBase + h * 0.24, zOff + sz);
      parent.add(g1);
      const g2 = new Mesh(new BoxGeometry(w * 0.38, h * 0.42, 0.16), this.mats.stoneDark);
      g2.position.set(0, yBase + h * 0.66, zOff + sz);
      parent.add(g2);
    }
  }

  /** Helper: recessed mullioned amber windows framed in dark iron. */
  private addMullionedWindows(parent: Group, spanW: number, y: number, z: number, count: number): void {
    for (let i = 0; i < count; i++) {
      const wx = count === 1 ? 0 : ((i / (count - 1)) - 0.5) * spanW;
      const frame = new Mesh(new BoxGeometry(0.36, 0.58, 0.12), this.mats.iron);
      frame.position.set(wx, y, z);
      parent.add(frame);
      const pane = new Mesh(new BoxGeometry(0.24, 0.44, 0.14), this.mats.windowAmber);
      pane.position.set(wx, y, z + 0.01);
      parent.add(pane);
    }
  }

  private addBanner(parent: Group, x: number, y: number, z: number): void {
    const pole = new Mesh(new CylinderGeometry(0.035, 0.035, 1.6, 5), this.mats.iron);
    pole.position.set(x, y + 0.4, z);
    parent.add(pole);
    const bar = new Mesh(new BoxGeometry(0.55, 0.05, 0.05), this.mats.brass);
    bar.position.set(x + 0.25, y + 1.05, z);
    parent.add(bar);
    const cloth = new Mesh(new PlaneGeometry(0.46, 1.15), this.mats.bannerFaction);
    cloth.position.set(x + 0.25, y + 0.45, z);
    parent.add(cloth);
  }

  private buildTerrainAndPlateau(): void {
    const groundDiff = loadRepeatTex("/game/3d/textures/ground_diff.webp", 14, 14, true);
    const groundNor = loadRepeatTex("/game/3d/textures/ground_nor.webp", 14, 14, false);
    const groundRough = loadRepeatTex("/game/3d/textures/ground_rough.webp", 14, 14, false);

    // 1. Surrounding valley & distant mountain ring
    const valleyGeo = new PlaneGeometry(130, 130, 64, 64);
    valleyGeo.rotateX(-Math.PI / 2);
    const pos = valleyGeo.attributes.position;
    const colors = new Float32Array(pos.count * 3);
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const dist = Math.hypot(x, z);
      const ang = Math.atan2(z, x);
      let y = -3.6;
      if (dist > 22) {
        const ridge =
          Math.pow(Math.min(1, (dist - 22) / 38), 1.5) *
          (6.5 + 4.8 * Math.sin(ang * 3.0 + 0.7) + 2.8 * Math.cos(ang * 5.0 - 1.1));
        const noise = (hash1(Math.round(x * 0.5) * 13 + Math.round(z * 0.5) * 29) - 0.5) * 1.4;
        const roadCut = z > 12 && Math.abs(x) < 6.5 ? 0.25 : 1.0;
        y = -3.4 + (ridge + noise) * roadCut;
      } else {
        y = -3.2 + Math.max(0, 1 - dist / 22) * 1.2;
      }
      pos.setY(i, y);
      const hi = Math.max(0, Math.min(1, (y + 3.5) / 10));
      colors[i * 3 + 0] = 0.14 + hi * 0.17;
      colors[i * 3 + 1] = 0.17 + hi * 0.18;
      colors[i * 3 + 2] = 0.16 + hi * 0.23;
    }
    valleyGeo.setAttribute("color", new Float32BufferAttribute(colors, 3));
    valleyGeo.computeVertexNormals();

    const valleyMesh = new Mesh(
      valleyGeo,
      new MeshStandardMaterial({
        vertexColors: true,
        map: groundDiff,
        normalMap: groundNor,
        roughnessMap: groundRough,
        roughness: 0.92,
        metalness: 0.04,
      }),
    );
    valleyMesh.receiveShadow = true;
    this.worldGroup.add(valleyMesh);

    // 2. Sculpted raised basalt cliff pedestal
    const cliffGeo = new CylinderGeometry(16.6, 21.8, 4.0, 16, 4);
    const cPos = cliffGeo.attributes.position;
    for (let i = 0; i < cPos.count; i++) {
      const x = cPos.getX(i);
      const y = cPos.getY(i);
      const z = cPos.getZ(i);
      if (Math.hypot(x, z) > 12) {
        const ang = Math.atan2(z, x);
        const crag = 1 + 0.065 * Math.sin(ang * 7 + y * 1.3) + 0.045 * Math.cos(ang * 11 - y);
        cPos.setX(i, x * crag);
        cPos.setZ(i, z * crag);
      }
    }
    cliffGeo.computeVertexNormals();
    const cliffMesh = new Mesh(cliffGeo, this.mats.basalt);
    cliffMesh.position.y = -2.0;
    cliffMesh.receiveShadow = true;
    cliffMesh.castShadow = true;
    this.worldGroup.add(cliffMesh);

    // 3. Cobblestone inner courtyard surface
    const cobbleTex = loadRepeatTex("/game/pbr/ruined_cobble.webp", 8, 8, true);
    const courtMesh = new Mesh(
      new CylinderGeometry(16.0, 16.3, 0.35, 16),
      new MeshStandardMaterial({
        color: 0x9aa0ac,
        map: cobbleTex,
        roughness: 0.86,
        metalness: 0.1,
      }),
    );
    courtMesh.position.y = -0.16;
    courtMesh.receiveShadow = true;
    this.worldGroup.add(courtMesh);

    // 4. Raised northern acropolis terrace
    const acroMesh = new Mesh(new CylinderGeometry(7.8, 8.6, 0.55, 8), this.mats.stoneWall);
    acroMesh.position.set(0, 0.22, -6.2);
    acroMesh.receiveShadow = true;
    acroMesh.castShadow = true;
    this.worldGroup.add(acroMesh);

    for (let s = 0; s < 3; s++) {
      const step = new Mesh(new BoxGeometry(4.2 - s * 0.25, 0.16, 0.7), this.mats.stoneDark);
      step.position.set(0, 0.08 + s * 0.15, 0.8 - s * 0.55);
      step.receiveShadow = true;
      this.worldGroup.add(step);
    }

    // 5. Paved roads & southern causeway
    const mainRoad = new Mesh(new BoxGeometry(3.2, 0.08, 17.0), this.mats.stoneDark);
    mainRoad.position.set(0, 0.02, 5.2);
    mainRoad.receiveShadow = true;
    this.worldGroup.add(mainRoad);

    const crossRoad = new Mesh(new BoxGeometry(18.0, 0.08, 2.4), this.mats.stoneDark);
    crossRoad.position.set(0, 0.02, 2.4);
    crossRoad.receiveShadow = true;
    this.worldGroup.add(crossRoad);

    const bridge = new Mesh(new BoxGeometry(4.2, 0.8, 14.0), this.mats.stoneWall);
    bridge.position.set(0, -1.5, 20.5);
    bridge.rotation.x = 0.22;
    bridge.receiveShadow = true;
    bridge.castShadow = true;
    this.worldGroup.add(bridge);

    // Central courtyard wrought-iron brazier monument (grounded, NO floating polygon)
    const ped = new Mesh(new CylinderGeometry(0.95, 1.25, 0.45, 8), this.mats.stoneDark);
    ped.position.set(0, 0.22, 3.0);
    ped.castShadow = true;
    this.worldGroup.add(ped);
    this.addBrazier(this.worldGroup, 0, 0.45, 3.0, 1.55);

    this.buildValleyFoliageAndCrags();
  }

  private buildValleyFoliageAndCrags(): void {
    const trunkGeo = new CylinderGeometry(0.11, 0.24, 1.6, 6);
    trunkGeo.translate(0, 0.8, 0);
    const bough1 = createGnarledBoughGeo(1.15, 0.22, 1.7, 1.3);
    bough1.translate(0, 1.75, 0);
    const bough2 = createGnarledBoughGeo(0.78, 0.12, 1.4, 3.7);
    bough2.translate(0, 2.85, 0);

    const trunkMat = new MeshStandardMaterial({ color: 0x3b2a1e, roughness: 0.92 });
    const leafMat = new MeshStandardMaterial({ color: 0x16261d, roughness: 0.88, metalness: 0.04 });

    const treePositions: Array<{ x: number; y: number; z: number; s: number; r: number }> = [];
    for (let i = 0; i < 110; i++) {
      const ang = hash1(i * 3.1 + 1.0) * Math.PI * 2;
      const dist = 23.0 + hash1(i * 7.3 + 2.0) * 28.0;
      const x = Math.cos(ang) * dist;
      const z = Math.sin(ang) * dist;
      if (z > 12 && Math.abs(x) < 6.8) continue;
      const ridge =
        Math.pow(Math.min(1, (dist - 22) / 38), 1.5) *
        (6.5 + 4.8 * Math.sin(ang * 3.0 + 0.7) + 2.8 * Math.cos(ang * 5.0 - 1.1));
      treePositions.push({ x, y: -3.4 + ridge, z, s: 0.85 + hash1(i * 11.7) * 0.95, r: hash1(i * 5.9) * Math.PI * 2 });
    }

    const n = treePositions.length;
    const trunks = new InstancedMesh(trunkGeo, trunkMat, n);
    const lowBoughs = new InstancedMesh(bough1, leafMat, n);
    const hiBoughs = new InstancedMesh(bough2, leafMat, n);
    const dummy = new Object3D();
    for (let i = 0; i < n; i++) {
      const t = treePositions[i];
      dummy.position.set(t.x, t.y, t.z);
      dummy.rotation.set(0, t.r, 0);
      dummy.scale.setScalar(t.s);
      dummy.updateMatrix();
      trunks.setMatrixAt(i, dummy.matrix);
      lowBoughs.setMatrixAt(i, dummy.matrix);
      hiBoughs.setMatrixAt(i, dummy.matrix);
    }
    this.worldGroup.add(trunks, lowBoughs, hiBoughs);

    const cragGeo = new IcosahedronGeometry(1.5, 0);
    const crags = new InstancedMesh(cragGeo, this.mats.basalt, 26);
    for (let i = 0; i < 26; i++) {
      const ang = (i / 26) * Math.PI * 2 + hash1(i * 2.1) * 0.18;
      if (Math.sin(ang) > 0.75 && Math.abs(Math.cos(ang)) < 0.3) continue;
      const dist = 19.2 + hash1(i * 4.7) * 4.0;
      dummy.position.set(Math.cos(ang) * dist, -2.5 + hash1(i * 9.3) * 1.1, Math.sin(ang) * dist);
      dummy.rotation.set(hash1(i) * 2, hash1(i + 5) * 3, hash1(i + 9));
      dummy.scale.set(0.9 + hash1(i * 6.1) * 1.2, 1.0 + hash1(i * 3.9) * 1.4, 0.9 + hash1(i * 8.2));
      dummy.updateMatrix();
      crags.setMatrixAt(i, dummy.matrix);
    }
    crags.castShadow = true;
    crags.receiveShadow = true;
    this.worldGroup.add(crags);
  }

  /** Outer curtain walls, flat crenellated bastions & gatehouse (ZERO wizard-hat cones, ZERO bright white wall strips). */
  private buildFortifications(tier: 1 | 2 | 3): void {
    this.currentFortTier = tier;
    disposeObject3D(this.fortificationGroup);
    this.fortificationGroup.clear();

    const wallH = tier === 1 ? 2.1 : tier === 2 ? 3.2 : 4.0;
    const radius = 14.8;
    const sides = 8;
    const verts: Vector3[] = [];
    for (let i = 0; i < sides; i++) {
      const ang = (i / sides) * Math.PI * 2 + Math.PI / sides;
      verts.push(new Vector3(Math.sin(ang) * radius, 0, Math.cos(ang) * radius));
    }

    for (let i = 0; i < sides; i++) {
      const a = verts[i];
      const b = verts[(i + 1) % sides];
      const isSouthGate = i === sides - 1;
      const mid = a.clone().add(b).multiplyScalar(0.5);
      const len = a.distanceTo(b);
      const angle = Math.atan2(b.x - a.x, b.z - a.z);

      if (isSouthGate) {
        const gateGroup = new Group();
        gateGroup.position.set(0, 0, mid.z);

        for (const sx of [-3.1, 3.1]) {
          const tH = wallH + (tier === 3 ? 2.4 : tier === 2 ? 1.6 : 1.0);
          const tower = new Mesh(new CylinderGeometry(1.35, 1.55, tH, 8), this.mats.stoneWall);
          tower.position.set(sx, tH * 0.5, 0);
          tower.castShadow = true;
          tower.receiveShadow = true;
          gateGroup.add(tower);
          this.addCrenellatedCrown(gateGroup, sx, tH, 0, 1.38, tier);
          this.addBrazier(gateGroup, sx * 0.72, 1.9, 1.38, 0.72);
        }

        const lintel = new Mesh(new BoxGeometry(5.6, 1.3, 1.85), this.mats.stoneDark);
        lintel.position.set(0, wallH + 0.15, 0);
        lintel.castShadow = true;
        gateGroup.add(lintel);

        // Crenellations along gatehouse bridge
        for (let gx = -2.0; gx <= 2.01; gx += 0.8) {
          const m = new Mesh(new BoxGeometry(0.45, 0.45, 0.35), this.mats.stoneWall);
          m.position.set(gx, wallH + 0.95, 0.75);
          gateGroup.add(m);
        }

        // Iron portcullis bars
        for (let bar = -1.6; bar <= 1.61; bar += 0.53) {
          const pBar = new Mesh(new CylinderGeometry(0.05, 0.05, wallH * 0.85, 6), this.mats.iron);
          pBar.position.set(bar, wallH * 0.55, 0.1);
          gateGroup.add(pBar);
        }

        for (const sx of [-2.05, 2.05]) {
          const banner = new Mesh(new PlaneGeometry(0.7, 1.95), this.mats.bannerFaction);
          banner.position.set(sx, wallH - 0.15, 1.48);
          gateGroup.add(banner);
        }

        this.fortificationGroup.add(gateGroup);
        continue;
      }

      const wall = new Mesh(
        new BoxGeometry(tier === 1 ? 0.95 : 1.4, wallH, len - 1.4),
        tier === 1 ? this.mats.timber : this.mats.stoneWall,
      );
      wall.position.set(mid.x, wallH * 0.5, mid.z);
      wall.rotation.y = angle;
      wall.castShadow = true;
      wall.receiveShadow = true;
      this.fortificationGroup.add(wall);

      const dir = b.clone().sub(a).normalize();
      if (tier >= 2) {
        // Crenellations + outer stone buttresses
        for (let m = 0; m < 6; m++) {
          const t = (m + 0.5) / 6 - 0.5;
          const merlon = new Mesh(new BoxGeometry(1.5, 0.52, 0.72), this.mats.stoneDark);
          merlon.position.copy(mid).addScaledVector(dir, t * (len - 2.2));
          merlon.position.y = wallH + 0.26;
          merlon.rotation.y = angle;
          merlon.castShadow = true;
          this.fortificationGroup.add(merlon);
        }
      }
      if (tier === 3) {
        // Heavy iron parapet rail & subtle recessed dark-iron Archon pylons (NO bright white line!)
        const rail = new Mesh(new BoxGeometry(1.55, 0.18, len - 1.8), this.mats.iron);
        rail.position.set(mid.x, wallH - 0.35, mid.z);
        rail.rotation.y = angle;
        this.fortificationGroup.add(rail);
      }
    }

    // Corner bastions with flat crenellated battlements
    for (let i = 0; i < sides; i++) {
      const v = verts[i];
      const bH = wallH + (tier === 3 ? 2.1 : tier === 2 ? 1.3 : 0.75);
      const rad = tier === 1 ? 1.2 : 1.55;
      const bastion = new Mesh(new CylinderGeometry(rad, rad + 0.22, bH, 8), this.mats.stoneWall);
      bastion.position.set(v.x, bH * 0.5, v.z);
      bastion.castShadow = true;
      bastion.receiveShadow = true;
      this.fortificationGroup.add(bastion);
      this.addCrenellatedCrown(this.fortificationGroup, v.x, bH, v.z, rad, tier);
    }
  }

  private initBuildingPlots(): void {
    for (const layout of STRONGHOLD_PLOTS) {
      const root = new Group();
      root.position.set(layout.x, layout.elev, layout.z);
      root.rotation.y = layout.rotY;

      const plinth = new Mesh(
        new CylinderGeometry(layout.radius, layout.radius * 1.08, 0.28, 8),
        this.mats.plinthStone,
      );
      plinth.position.y = 0.14;
      plinth.receiveShadow = true;
      plinth.castShadow = true;
      root.add(plinth);

      // Subtle thin antique-gold selection ring
      const ring = new Mesh(
        new RingGeometry(layout.radius * 1.02, layout.radius * 1.06, 32),
        this.mats.plinthHover,
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.3;
      ring.visible = false;
      root.add(ring);

      const hitMesh = new Mesh(
        new CylinderGeometry(layout.radius * 1.05, layout.radius * 1.05, 4.2, 10),
        new MeshBasicMaterial({ visible: false }),
      );
      hitMesh.position.y = 2.1;
      hitMesh.userData.buildingId = layout.id;
      root.add(hitMesh);
      this.hitMeshes.push(hitMesh);

      const contentGroup = new Group();
      contentGroup.position.y = 0.28;
      root.add(contentGroup);

      this.worldGroup.add(root);
      this.plotEntries.set(layout.id, {
        layout,
        root,
        contentGroup,
        hitMesh,
        ringMesh: ring,
        currentTier: 0,
        buildAnim: 1,
      });
    }
  }

  private populatePlotMesh(entry: PlotSlotEntry, tier: StrongholdVisualTier): void {
    disposeObject3D(entry.contentGroup);
    entry.contentGroup.clear();
    entry.currentTier = tier;

    const g = entry.contentGroup;
    const id = entry.layout.id;

    // St. 0 = UNBUILT: Carved basalt foundation with low ruin stones & timber/iron survey stakes
    if (tier === 0) {
      const r = entry.layout.radius * 0.66;
      const curb = new Mesh(new BoxGeometry(r * 1.65, 0.16, r * 1.65), this.mats.stoneDark);
      curb.position.y = 0.08;
      curb.receiveShadow = true;
      g.add(curb);

      // 4 timber/iron survey stakes with crossbars
      for (let i = 0; i < 4; i++) {
        const ang = (i / 4) * Math.PI * 2 + Math.PI / 4;
        const stake = new Mesh(new CylinderGeometry(0.055, 0.065, 0.72, 5), this.mats.timber);
        stake.position.set(Math.cos(ang) * r, 0.36, Math.sin(ang) * r);
        stake.castShadow = true;
        g.add(stake);
        const cap = new Mesh(new BoxGeometry(0.14, 0.1, 0.14), this.mats.iron);
        cap.position.set(Math.cos(ang) * r, 0.68, Math.sin(ang) * r);
        g.add(cap);
      }

      // Low weathered ruin stones on the unbuilt foundation
      for (let s = 0; s < 3; s++) {
        const sx = (s - 1) * 0.62;
        const sz = (s % 2 === 0 ? 0.35 : -0.4);
        const stone = new Mesh(
          new BoxGeometry(0.55 + (s % 2) * 0.25, 0.28 + s * 0.08, 0.42),
          this.mats.basalt,
        );
        stone.position.set(sx, 0.24, sz);
        stone.rotation.y = s * 0.7;
        stone.castShadow = true;
        stone.receiveShadow = true;
        g.add(stone);
      }
      return;
    }

    switch (id) {
      case "hall": {
        // Monumental Gothic-Industrial Keep (NO wizard-hat cone roof!)
        const bodyW = tier === 1 ? 3.2 : tier === 2 ? 3.8 : 4.2;
        const bodyH = tier === 1 ? 2.4 : tier === 2 ? 3.4 : 4.4;
        const main = new Mesh(new BoxGeometry(bodyW, bodyH, 3.0), this.mats.stoneWall);
        main.position.y = bodyH * 0.5;
        main.castShadow = true;
        main.receiveShadow = true;
        g.add(main);

        // Heavy stone corner buttresses
        for (const sx of [-1, 1]) {
          for (const sz of [-1.05, 1.05]) {
            const btr = new Mesh(new BoxGeometry(0.45, bodyH * 0.94, 0.58), this.mats.stoneDark);
            btr.position.set(sx * (bodyW * 0.5 + 0.14), bodyH * 0.47, sz);
            btr.castShadow = true;
            g.add(btr);
          }
        }

        this.addMullionedWindows(g, bodyW * 0.62, bodyH * 0.56, 1.52, tier + 2);
        this.addGabledRoof(g, bodyW + 0.2, tier === 1 ? 1.15 : 1.55, 3.05, bodyH);

        // Arched iron gate porch
        const porch = new Mesh(new BoxGeometry(1.65, 1.45, 0.95), this.mats.stoneDark);
        porch.position.set(0, 0.72, 1.78);
        porch.castShadow = true;
        g.add(porch);
        const gate = new Mesh(new BoxGeometry(0.86, 1.1, 0.14), this.mats.iron);
        gate.position.set(0, 0.58, 2.24);
        g.add(gate);
        const glow = new Mesh(new BoxGeometry(0.56, 0.82, 0.16), this.mats.windowAmber);
        glow.position.set(0, 0.55, 2.25);
        g.add(glow);

        if (tier >= 2) {
          // Twin flat-crenellated flanking keep towers
          for (const sx of [-2.15, 2.15]) {
            const tH = bodyH + 1.35;
            const tw = new Mesh(new CylinderGeometry(0.62, 0.76, tH, 8), this.mats.stoneDark);
            tw.position.set(sx, tH * 0.5, 0.55);
            tw.castShadow = true;
            g.add(tw);
            this.addCrenellatedCrown(g, sx, tH, 0.55, 0.64, 2);
            this.addBanner(g, sx, tH * 0.52, 1.35);
          }
        }
        if (tier === 3) {
          // Grounded gothic-industrial dark-iron spire & stepped Archon relay (NO floating rings/blobs)
          const belfry = new Mesh(new BoxGeometry(1.5, 1.8, 1.5), this.mats.stoneDark);
          belfry.position.set(0, bodyH + 2.0, 0);
          belfry.castShadow = true;
          g.add(belfry);
          for (const [cx, cz] of [[-0.62, 0.62], [0.62, 0.62], [-0.62, -0.62], [0.62, -0.62]]) {
            const pin = new Mesh(new BoxGeometry(0.24, 2.6, 0.24), this.mats.iron);
            pin.position.set(cx, bodyH + 2.6, cz);
            g.add(pin);
          }
          const mast = new Mesh(new CylinderGeometry(0.1, 0.34, 3.1, 8), this.mats.iron);
          mast.position.set(0, bodyH + 4.1, 0);
          mast.castShadow = true;
          g.add(mast);
          const conduit = new Mesh(new BoxGeometry(0.18, 1.4, 0.18), this.mats.conduitCyan);
          conduit.position.set(0, bodyH + 4.2, 0.22);
          g.add(conduit);
        }
        break;
      }

      case "citadel": {
        // Heavy Armored Inner Citadel Bastion (flat crenellated crown + industrial turrets)
        const h = tier === 1 ? 3.2 : tier === 2 ? 4.6 : 6.0;
        const base = new Mesh(new CylinderGeometry(2.2, 2.65, h, 8), this.mats.stoneWall);
        base.position.y = h * 0.5;
        base.castShadow = true;
        base.receiveShadow = true;
        g.add(base);
        this.addCrenellatedCrown(g, 0, h, 0, 2.22, tier);
        this.addMullionedWindows(g, 2.2, h * 0.58, 2.25, 3);

        if (tier >= 2) {
          for (let i = 0; i < 4; i++) {
            const ang = (i / 4) * Math.PI * 2 + Math.PI / 4;
            const turret = new Mesh(new CylinderGeometry(0.45, 0.56, h + 1.1, 6), this.mats.iron);
            turret.position.set(Math.cos(ang) * 2.15, (h + 1.1) * 0.5, Math.sin(ang) * 2.15);
            turret.castShadow = true;
            g.add(turret);
          }
          this.addBanner(g, 0, h * 0.45, 2.55);
        }
        if (tier === 3) {
          // Grounded dark-steel command bunker & subtle cyan conduit slits
          const bunker = new Mesh(new CylinderGeometry(1.15, 1.35, 1.6, 8), this.mats.iron);
          bunker.position.y = h + 0.9;
          bunker.castShadow = true;
          g.add(bunker);
          for (let i = 0; i < 4; i++) {
            const ang = (i / 4) * Math.PI * 2;
            const slit = new Mesh(new BoxGeometry(0.14, 0.9, 0.14), this.mats.conduitCyan);
            slit.position.set(Math.cos(ang) * 1.26, h + 1.0, Math.sin(ang) * 1.26);
            g.add(slit);
          }
        }
        break;
      }

      case "watch": {
        // Fortified Signal Watchtower with flat crenellations & wrought-iron brazier
        const h = tier === 1 ? 3.2 : tier === 2 ? 4.6 : 5.8;
        const shaft = new Mesh(
          new CylinderGeometry(0.75, 1.05, h, 8),
          tier === 1 ? this.mats.timber : this.mats.stoneWall,
        );
        shaft.position.y = h * 0.5;
        shaft.castShadow = true;
        g.add(shaft);
        this.addCrenellatedCrown(g, 0, h, 0, 0.85, tier);
        this.addMullionedWindows(g, 0, h * 0.62, 0.86, 1);
        break;
      }

      case "barracks": {
        // Garrison Hall with gabled slate roof, iron weapon yard & battlements
        const h = tier === 1 ? 1.8 : tier === 2 ? 2.5 : 3.2;
        const hall = new Mesh(new BoxGeometry(3.2, h, 2.2), tier === 1 ? this.mats.timber : this.mats.stoneWall);
        hall.position.set(0, h * 0.5, -0.35);
        hall.castShadow = true;
        g.add(hall);
        this.addGabledRoof(g, 3.3, 0.95, 2.3, h, -0.35);
        this.addMullionedWindows(g, 2.0, h * 0.55, 0.78, 3);
        this.addBanner(g, 1.4, h * 0.45, 0.95);
        if (tier >= 2) {
          const wall = new Mesh(new BoxGeometry(3.4, 0.65, 0.28), this.mats.stoneDark);
          wall.position.set(0, 0.32, 1.25);
          g.add(wall);
        }
        if (tier === 3) {
          const turret = new Mesh(new BoxGeometry(1.1, h + 1.4, 1.1), this.mats.iron);
          turret.position.set(-1.35, (h + 1.4) * 0.5, -0.35);
          turret.castShadow = true;
          g.add(turret);
          this.addBrazier(g, -1.35, h + 1.4, -0.35, 0.75);
        }
        break;
      }

      case "range": {
        // Covered Archery & Ballistics Gallery
        const h = tier === 1 ? 1.6 : tier === 2 ? 2.3 : 3.0;
        const deck = new Mesh(new BoxGeometry(2.8, h, 1.6), this.mats.timber);
        deck.position.set(0, h * 0.5, -0.5);
        deck.castShadow = true;
        g.add(deck);
        this.addGabledRoof(g, 2.9, 0.75, 1.7, h, -0.5);
        for (const tx of [-0.8, 0, 0.8]) {
          const post = new Mesh(new BoxGeometry(0.12, 0.65, 0.12), this.mats.timber);
          post.position.set(tx, 0.32, 1.1);
          g.add(post);
          const tgt = new Mesh(new CylinderGeometry(0.26, 0.26, 0.1, 10), this.mats.brass);
          tgt.rotation.x = Math.PI / 2;
          tgt.position.set(tx, 0.62, 1.05);
          g.add(tgt);
        }
        if (tier >= 2) {
          const tower = new Mesh(new BoxGeometry(1.1, h + 1.2, 1.1), this.mats.stoneWall);
          tower.position.set(1.15, (h + 1.2) * 0.5, -0.5);
          tower.castShadow = true;
          g.add(tower);
        }
        if (tier === 3) {
          const rail = new Mesh(new BoxGeometry(0.22, 0.22, 1.5), this.mats.iron);
          rail.position.set(1.15, h + 1.45, -0.1);
          g.add(rail);
          const strip = new Mesh(new BoxGeometry(0.1, 0.1, 1.2), this.mats.conduitCyan);
          strip.position.set(1.15, h + 1.52, -0.1);
          g.add(strip);
        }
        break;
      }

      case "stable": {
        // Armored Cavalry Stables with gabled slate roof & stone gate
        const h = tier === 1 ? 1.6 : tier === 2 ? 2.2 : 2.8;
        const barn = new Mesh(new BoxGeometry(3.1, h, 2.0), this.mats.timber);
        barn.position.set(0, h * 0.5, -0.3);
        barn.castShadow = true;
        g.add(barn);
        this.addGabledRoof(g, 3.2, 0.9, 2.1, h, -0.3);
        for (let i = -1.2; i <= 1.21; i += 0.6) {
          const post = new Mesh(new BoxGeometry(0.1, 0.55, 0.1), this.mats.timber);
          post.position.set(i, 0.28, 1.15);
          g.add(post);
        }
        const rail = new Mesh(new BoxGeometry(2.6, 0.08, 0.08), this.mats.timber);
        rail.position.set(0, 0.42, 1.15);
        g.add(rail);
        if (tier >= 2) {
          const arch = new Mesh(new BoxGeometry(1.4, 1.75, 0.42), this.mats.stoneWall);
          arch.position.set(0, 0.88, 0.72);
          g.add(arch);
        }
        if (tier === 3) {
          this.addBanner(g, -1.2, h * 0.55, 0.8);
          this.addBanner(g, 1.2, h * 0.55, 0.8);
        }
        break;
      }

      case "market": {
        // Guild Trade Hall & Vaulted Colonnade (REPLACED weird orange bulb dome!)
        const h = tier === 1 ? 1.8 : tier === 2 ? 2.5 : 3.2;
        const hall = new Mesh(new BoxGeometry(3.0, h, 2.2), this.mats.stoneWall);
        hall.position.set(0, h * 0.5, -0.3);
        hall.castShadow = true;
        g.add(hall);
        this.addGabledRoof(g, 3.15, 1.05, 2.3, h, -0.3);
        this.addMullionedWindows(g, 2.0, h * 0.55, 0.82, 3);

        // Timber/iron market awning + supply crates
        const awning = new Mesh(new BoxGeometry(2.9, 0.1, 1.05), this.mats.bannerFaction);
        awning.position.set(0, 1.25, 1.12);
        awning.rotation.x = 0.24;
        g.add(awning);
        for (const cx of [-0.9, 0.85]) {
          const crate = new Mesh(new BoxGeometry(0.45, 0.4, 0.45), this.mats.timber);
          crate.position.set(cx, 0.2, 1.25);
          g.add(crate);
        }
        if (tier >= 2) {
          // Stone clock/bell gable turret (grounded architecture)
          const belfry = new Mesh(new BoxGeometry(1.15, 1.25, 1.15), this.mats.stoneDark);
          belfry.position.set(0, h + 1.05, -0.3);
          belfry.castShadow = true;
          g.add(belfry);
          this.addGabledRoof(g, 1.25, 0.55, 1.25, h + 1.65, -0.3);
        }
        if (tier === 3) {
          this.addBrazier(g, -1.25, 0, 1.35, 0.72);
          this.addBrazier(g, 1.25, 0, 1.35, 0.72);
        }
        break;
      }

      case "foundry": {
        // Dark-Iron Ore Smelter & Heavy Industrial Chimneys
        const h = tier === 1 ? 2.0 : tier === 2 ? 2.8 : 3.5;
        const block = new Mesh(new BoxGeometry(3.1, h, 2.4), this.mats.stoneDark);
        block.position.set(0, h * 0.5, 0);
        block.castShadow = true;
        g.add(block);
        // Recessed iron-grated furnace hearth
        const frame = new Mesh(new BoxGeometry(1.3, 1.05, 0.18), this.mats.iron);
        frame.position.set(0, 0.65, 1.2);
        g.add(frame);
        const hearth = new Mesh(new BoxGeometry(0.95, 0.75, 0.2), this.mats.emberCore);
        hearth.position.set(0, 0.62, 1.22);
        g.add(hearth);
        const stackCount = tier === 1 ? 1 : tier === 2 ? 2 : 3;
        for (let i = 0; i < stackCount; i++) {
          const sx = stackCount === 1 ? 0.75 : (i - (stackCount - 1) * 0.5) * 0.95;
          const stH = h + 1.6 + i * 0.4;
          const stack = new Mesh(new CylinderGeometry(0.24, 0.36, stH, 8), this.mats.iron);
          stack.position.set(sx, stH * 0.5, -0.55);
          stack.castShadow = true;
          g.add(stack);
          const collar = new Mesh(new CylinderGeometry(0.32, 0.28, 0.18, 8), this.mats.stoneDark);
          collar.position.set(sx, stH, -0.55);
          g.add(collar);
        }
        break;
      }

      case "sawmill": {
        // Timber Mill & Iron Gantry Crane
        const h = tier === 1 ? 1.5 : tier === 2 ? 2.1 : 2.7;
        const shed = new Mesh(new BoxGeometry(2.6, h, 1.8), this.mats.timber);
        shed.position.set(0, h * 0.5, -0.3);
        shed.castShadow = true;
        g.add(shed);
        this.addGabledRoof(g, 2.7, 0.72, 1.9, h, -0.3);
        for (let l = 0; l < 3; l++) {
          const log = new Mesh(new CylinderGeometry(0.18, 0.18, 1.6, 8), this.mats.timber);
          log.rotation.z = Math.PI / 2;
          log.position.set(0, 0.2 + l * 0.28, 1.0 - l * 0.12);
          g.add(log);
        }
        if (tier >= 2) {
          const crane = new Mesh(new BoxGeometry(0.22, 2.9, 0.22), this.mats.iron);
          crane.position.set(1.15, 1.45, 0.5);
          g.add(crane);
          const arm = new Mesh(new BoxGeometry(1.85, 0.18, 0.18), this.mats.iron);
          arm.position.set(0.4, 2.75, 0.5);
          g.add(arm);
        }
        break;
      }

      case "silo": {
        // Armored Basalt & Iron Crystal Vault (NO floating octahedrons or hula hoops!)
        const h = tier === 1 ? 2.1 : tier === 2 ? 3.0 : 3.9;
        const vault = new Mesh(new CylinderGeometry(1.3, 1.5, h, 8), this.mats.stoneDark);
        vault.position.y = h * 0.5;
        vault.castShadow = true;
        g.add(vault);
        this.addCrenellatedCrown(g, 0, h, 0, 1.32, 1);
        for (let i = 0; i < 4; i++) {
          const ang = (i / 4) * Math.PI * 2;
          const rib = new Mesh(new BoxGeometry(0.22, h * 0.85, 0.22), this.mats.iron);
          rib.position.set(Math.cos(ang) * 1.42, h * 0.45, Math.sin(ang) * 1.42);
          g.add(rib);
          if (tier >= 2) {
            const slit = new Mesh(new BoxGeometry(0.1, h * 0.55, 0.1), this.mats.vaultEmerald);
            slit.position.set(Math.cos(ang) * 1.48, h * 0.5, Math.sin(ang) * 1.48);
            g.add(slit);
          }
        }
        if (tier === 3) {
          const cap = new Mesh(new CylinderGeometry(0.65, 1.0, 0.9, 8), this.mats.iron);
          cap.position.y = h + 0.75;
          g.add(cap);
        }
        break;
      }

      case "spire": {
        // Grounded Gothic Obsidian Mage Spire with stepped buttresses & subtle recessed cyan rune slits
        const h = tier === 1 ? 3.6 : tier === 2 ? 5.0 : 6.4;
        const obelisk = new Mesh(new CylinderGeometry(0.55, 1.2, h, 6), this.mats.stoneDark);
        obelisk.position.y = h * 0.5;
        obelisk.castShadow = true;
        g.add(obelisk);
        for (let i = 0; i < 3; i++) {
          const ang = (i / 3) * Math.PI * 2;
          const fin = new Mesh(new BoxGeometry(0.24, h * 0.78, 0.65), this.mats.iron);
          fin.position.set(Math.cos(ang) * 0.95, h * 0.39, Math.sin(ang) * 0.95);
          fin.rotation.y = -ang;
          fin.castShadow = true;
          g.add(fin);
          const rune = new Mesh(new BoxGeometry(0.09, h * 0.52, 0.12), this.mats.conduitCyan);
          rune.position.set(Math.cos(ang) * 1.18, h * 0.48, Math.sin(ang) * 1.18);
          rune.rotation.y = -ang;
          g.add(rune);
        }
        this.addCrenellatedCrown(g, 0, h, 0, 0.68, tier);
        break;
      }
    }
  }

  private buildAmbientEmbers(): void {
    const count = Math.max(16, Math.round(65 * this.cfg.particleScale));
    const positions = new Float32Array(count * 3);
    const baseY = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      const ang = hash1(i * 4.1) * Math.PI * 2;
      const dist = 2.0 + hash1(i * 9.7) * 13.5;
      positions[i * 3 + 0] = Math.cos(ang) * dist;
      const y = 0.6 + hash1(i * 6.3) * 7.5;
      positions[i * 3 + 1] = y;
      baseY[i] = y;
      positions[i * 3 + 2] = Math.sin(ang) * dist;
    }
    const geo = new BufferGeometry();
    geo.setAttribute("position", new Float32BufferAttribute(positions, 3));
    const mat = new PointsMaterial({
      color: 0xe68a38,
      size: 0.16,
      transparent: true,
      opacity: 0.55,
      blending: AdditiveBlending,
      depthWrite: false,
    });
    this.emberPoints = new Points(geo, mat);
    this.emberBaseY = baseY;
    this.worldGroup.add(this.emberPoints);
  }

  private spawnBuildSparks(x: number, y: number, z: number): void {
    const count = 32;
    const positions = new Float32Array(count * 3);
    const velocities = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 1.6 + Math.random() * 2.8;
      positions[i * 3 + 0] = x + (Math.random() - 0.5) * 1.4;
      positions[i * 3 + 1] = y + 0.6;
      positions[i * 3 + 2] = z + (Math.random() - 0.5) * 1.4;
      velocities[i * 3 + 0] = Math.cos(ang) * spd;
      velocities[i * 3 + 1] = 3.0 + Math.random() * 3.4;
      velocities[i * 3 + 2] = Math.sin(ang) * spd;
    }
    const geo = new BufferGeometry();
    geo.setAttribute("position", new Float32BufferAttribute(positions, 3));
    const mat = new PointsMaterial({
      color: 0xf0b254,
      size: 0.28,
      transparent: true,
      opacity: 0.9,
      blending: AdditiveBlending,
      depthWrite: false,
    });
    const pts = new Points(geo, mat);
    this.worldGroup.add(pts);
    this.sparks.push({ points: pts, velocities, age: 0, maxAge: 1.1 });
  }

  private async spawnGuards(): Promise<void> {
    const specs = [
      { pos: new Vector3(-2.1, 0.05, 11.4), axis: new Vector3(0, 0, 0), dist: 0, yaw: 0.15 },
      { pos: new Vector3(2.1, 0.05, 11.4), axis: new Vector3(0, 0, 0), dist: 0, yaw: -0.15 },
      { pos: new Vector3(-3.2, 0.05, 2.6), axis: new Vector3(1, 0, 0), dist: 2.2, yaw: Math.PI / 2 },
      { pos: new Vector3(3.4, 0.05, 5.8), axis: new Vector3(0, 0, 1), dist: 2.4, yaw: 0 },
    ];
    for (let i = 0; i < specs.length; i++) {
      if (this.disposed) return;
      const s = specs[i];
      const inst = await instantiateUnitGlb("pike", this.town.owner === 0 ? 0 : 1);
      if (this.disposed || !inst) continue;
      inst.group.position.copy(s.pos);
      inst.group.rotation.y = s.yaw;
      inst.group.scale.setScalar(0.85);
      inst.playClip(s.dist > 0 ? ["Walk", "Run", "Idle"] : ["Idle"]);
      this.worldGroup.add(inst.group);
      this.guards.push({
        inst,
        basePos: s.pos.clone(),
        patrolAxis: s.axis,
        patrolDist: s.dist,
        phase: i * 1.7,
      });
    }
  }

  public syncTown(town: Town, previewTier: 1 | 2 | 3 | null, initial = false): void {
    this.town = town;
    this.previewTier = previewTier;

    const targetFortTier: 1 | 2 | 3 = previewTier ?? computeStrongholdTier(town);
    if (targetFortTier !== this.currentFortTier) {
      this.buildFortifications(targetFortTier);
    }

    for (const [id, entry] of this.plotEntries) {
      const nextTier = computeBuildingVisualTier(town, id, previewTier);
      if (nextTier !== entry.currentTier || initial) {
        const wasZero = entry.currentTier === 0 && nextTier > 0 && !initial;
        this.populatePlotMesh(entry, nextTier);
        if (wasZero) {
          entry.buildAnim = 0.01;
          entry.contentGroup.scale.set(1, 0.05, 1);
          this.spawnBuildSparks(entry.layout.x, entry.layout.elev + 0.5, entry.layout.z);
        } else {
          entry.buildAnim = 1;
          entry.contentGroup.scale.set(1, 1, 1);
        }
      }
    }
    this.updateRingHighlights();
  }

  public setSelectedBuilding(id: BuildingId | null): void {
    this.selectedId = id;
    if (id) {
      const entry = this.plotEntries.get(id);
      if (entry) {
        this.desiredLookTarget.set(2.0 + entry.layout.x * 0.3, 1.5, -1.0 + entry.layout.z * 0.3);
      }
    } else {
      this.desiredLookTarget.set(2.2, 1.5, -1.2);
    }
    this.updateRingHighlights();
  }

  public setQuality(quality: GfxQuality): void {
    this.quality = quality;
    this.handle.setQuality(quality);
  }

  public getStats(): Stronghold3DStats {
    return {
      width: this.options.canvas.clientWidth || 1280,
      height: this.options.canvas.clientHeight || 720,
      builtCount: this.town.buildings.length,
      strongholdTier: this.currentFortTier,
      guardsLoaded: this.guards.length,
      isSoftwareGl: this.handle.isSoftwareGl,
    };
  }

  private updateRingHighlights(): void {
    for (const [id, entry] of this.plotEntries) {
      if (id === this.selectedId) {
        entry.ringMesh.visible = true;
        entry.ringMesh.material = this.mats.plinthSelect;
      } else if (id === this.hoveredId) {
        entry.ringMesh.visible = true;
        entry.ringMesh.material = this.mats.plinthHover;
      } else {
        entry.ringMesh.visible = false;
      }
    }
  }

  private bindEvents(): void {
    const el = this.options.canvas;
    el.addEventListener("pointerdown", this.onPointerDown);
    window.addEventListener("pointermove", this.onPointerMove);
    window.addEventListener("pointerup", this.onPointerUp);
    el.addEventListener("wheel", this.onWheel, { passive: false });
    el.addEventListener("contextmenu", this.onContextMenu);
  }

  private onContextMenu = (e: MouseEvent) => e.preventDefault();

  private onPointerDown = (e: PointerEvent) => {
    this.isDragging = true;
    this.dragMoved = false;
    this.pointerDownPos.set(e.clientX, e.clientY);
    this.lastPointerPos.set(e.clientX, e.clientY);
  };

  private onPointerMove = (e: PointerEvent) => {
    const rect = this.options.canvas.getBoundingClientRect();
    this.pointerNdc.set(
      ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1,
      -((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 + 1,
    );

    if (this.isDragging) {
      const dx = e.clientX - this.lastPointerPos.x;
      const dy = e.clientY - this.lastPointerPos.y;
      if (Math.hypot(e.clientX - this.pointerDownPos.x, e.clientY - this.pointerDownPos.y) > 5) {
        this.dragMoved = true;
      }
      this.targetYaw -= dx * 0.0055;
      this.targetPitch = Math.max(0.28, Math.min(1.08, this.targetPitch + dy * 0.0045));
      this.lastPointerPos.set(e.clientX, e.clientY);
      return;
    }

    this.raycaster.setFromCamera(this.pointerNdc, this.camera);
    const hits = this.raycaster.intersectObjects(this.hitMeshes, false);
    const hitId = (hits[0]?.object.userData.buildingId as BuildingId | undefined) ?? null;
    if (hitId !== this.hoveredId) {
      this.hoveredId = hitId;
      this.options.canvas.style.cursor = hitId ? "pointer" : "grab";
      this.updateRingHighlights();
      this.options.onHoverBuilding?.(hitId);
    }
  };

  private onPointerUp = (e: PointerEvent) => {
    if (!this.isDragging) return;
    this.isDragging = false;
    if (!this.dragMoved) {
      const rect = this.options.canvas.getBoundingClientRect();
      this.pointerNdc.set(
        ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1,
        -((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 + 1,
      );
      this.raycaster.setFromCamera(this.pointerNdc, this.camera);
      const hits = this.raycaster.intersectObjects(this.hitMeshes, false);
      const hitId = (hits[0]?.object.userData.buildingId as BuildingId | undefined) ?? null;
      if (hitId) {
        this.setSelectedBuilding(hitId);
        this.options.onSelectBuilding?.(hitId);
      }
    }
  };

  private onWheel = (e: WheelEvent) => {
    e.preventDefault();
    this.targetDist = Math.max(18, Math.min(48, this.targetDist + e.deltaY * 0.022));
  };

  private updateCamera(dt: number): void {
    const k = Math.min(1, dt * 7.5);
    if (!this.isDragging && !this.options.reducedMotion) {
      this.targetYaw += dt * 0.024;
    }
    this.camYaw += (this.targetYaw - this.camYaw) * k;
    this.camPitch += (this.targetPitch - this.camPitch) * k;
    this.camDist += (this.targetDist - this.camDist) * k;
    this.lookTarget.lerp(this.desiredLookTarget, Math.min(1, dt * 4.5));

    const horiz = Math.cos(this.camPitch) * this.camDist;
    this.camera.position.set(
      this.lookTarget.x + Math.sin(this.camYaw) * horiz,
      this.lookTarget.y + Math.sin(this.camPitch) * this.camDist,
      this.lookTarget.z + Math.cos(this.camYaw) * horiz,
    );
    this.camera.lookAt(this.lookTarget);
  }

  private loop = (now: number) => {
    if (this.disposed) return;
    this.rafId = requestAnimationFrame(this.loop);
    if (shouldSkipFrame(now, this.lastRenderTs, this.cfg.targetFps)) return;
    this.lastRenderTs = now;

    const dt = Math.min(0.05, Math.max(0.001, (now - this.lastTime) / 1000));
    this.lastTime = now;
    this.elapsed += dt;

    this.perfGuard.sample(dt, () => {
      const next: GfxQuality = this.quality === "ultra" ? "high" : "perf";
      if (next !== this.quality) {
        this.quality = next;
        this.handle.setQuality(next);
        this.options.onQualityAutoDrop?.(next);
      }
    });

    const cw = this.options.canvas.clientWidth || 1280;
    const ch = this.options.canvas.clientHeight || 720;
    if (cw !== this.lastW || ch !== this.lastH) {
      this.lastW = cw;
      this.lastH = ch;
      this.handle.resize(cw, ch);
      this.camera.aspect = cw / Math.max(1, ch);
      this.camera.updateProjectionMatrix();
    }

    this.updateCamera(dt);

    for (const f of this.flickerLights) {
      f.light.intensity = f.base + Math.sin(this.elapsed * 5.2 + f.phase) * 0.28;
    }

    for (const entry of this.plotEntries.values()) {
      if (entry.buildAnim < 1) {
        entry.buildAnim = Math.min(1, entry.buildAnim + dt * 2.4);
        const ease = 1 - Math.pow(1 - entry.buildAnim, 3);
        entry.contentGroup.scale.set(1, Math.max(0.05, ease), 1);
      }
    }

    if (this.emberPoints && this.emberBaseY && !this.options.reducedMotion) {
      const posAttr = this.emberPoints.geometry.attributes.position;
      for (let i = 0; i < posAttr.count; i++) {
        let y = posAttr.getY(i) + dt * (0.4 + (i % 5) * 0.1);
        if (y > 9.5) y = 0.5;
        posAttr.setY(i, y);
      }
      posAttr.needsUpdate = true;
    }

    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const s = this.sparks[i];
      s.age += dt;
      if (s.age >= s.maxAge) {
        this.worldGroup.remove(s.points);
        s.points.geometry.dispose();
        (s.points.material as PointsMaterial).dispose();
        this.sparks.splice(i, 1);
        continue;
      }
      const posAttr = s.points.geometry.attributes.position;
      for (let p = 0; p < posAttr.count; p++) {
        s.velocities[p * 3 + 1] -= dt * 8.5;
        posAttr.setXYZ(
          p,
          posAttr.getX(p) + s.velocities[p * 3 + 0] * dt,
          Math.max(0.2, posAttr.getY(p) + s.velocities[p * 3 + 1] * dt),
          posAttr.getZ(p) + s.velocities[p * 3 + 2] * dt,
        );
      }
      posAttr.needsUpdate = true;
      (s.points.material as PointsMaterial).opacity = 1 - s.age / s.maxAge;
    }

    for (const g of this.guards) {
      g.inst.mixer?.update(dt);
      if (g.patrolDist > 0 && !this.options.reducedMotion) {
        const s = Math.sin(this.elapsed * 0.55 + g.phase);
        g.inst.group.position.copy(g.basePos).addScaledVector(g.patrolAxis, s * g.patrolDist);
        const dir = Math.cos(this.elapsed * 0.55 + g.phase) >= 0 ? 1 : -1;
        g.inst.group.rotation.y = Math.atan2(g.patrolAxis.x * dir, g.patrolAxis.z * dir);
      }
    }

    this.handle.renderer.render(this.scene, this.camera);
  };

  public dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.rafId);
    const el = this.options.canvas;
    el.removeEventListener("pointerdown", this.onPointerDown);
    window.removeEventListener("pointermove", this.onPointerMove);
    window.removeEventListener("pointerup", this.onPointerUp);
    el.removeEventListener("wheel", this.onWheel);
    el.removeEventListener("contextmenu", this.onContextMenu);
    disposeObject3D(this.scene, true);
    disposeCc0EnvCaches();
    this.handle.dispose();
  }
}
