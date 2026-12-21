import {
  AdditiveBlending,
  AnimationClip,
  AnimationMixer,
  Box3,
  BoxGeometry,
  BufferGeometry,
  Color,
  CanvasTexture,
  Sprite,
  SpriteMaterial,
  CylinderGeometry,
  DirectionalLight,
  DodecahedronGeometry,
  DoubleSide,
  Float32BufferAttribute,
  FogExp2,
  Group,
  HemisphereLight,
  IcosahedronGeometry,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Object3D,
  PerspectiveCamera,
  PlaneGeometry,
  PointLight,
  Points,
  PointsMaterial,
  RepeatWrapping,
  RingGeometry,
  Scene,
  SpotLight,
  SphereGeometry,
  SRGBColorSpace,
  Texture,
  TextureLoader,
  TorusGeometry,
  Vector2,
  Vector3,
} from "three";
import { clone as cloneSkinned } from "three/examples/jsm/utils/SkeletonUtils.js";
import type { HeroOriginId, PlayableFactionId } from "../content";
import type { GfxQuality } from "../draw";
import {
  disposeCc0EnvCaches,
  loadCc0PbrSet,
  loadEnvGlb,
  loadTwilightEnvironment,
  type Cc0PbrTextures,
} from "./pbrEnvLoader";
import { getQualityConfigFromGfx, type QualityConfig } from "./quality";
import {
  createKronmarkRenderer,
  disposeObject3D,
  shouldSkipFrame,
  type KronmarkRendererHandle,
} from "./core";
import { instantiateBarrelPropGlb, loadGlbAsset, type GlbModelKey } from "./gltfAssets";
import { getGrimdarkEnvMap } from "./pbrTextures";
import { createFactionSilhouetteAttachment } from "./unitModels";
import {
  FACTIONS_9,
  mapPlayableToFaction9,
  type Faction9Id,
  type Faction9Profile,
} from "../world/factions9";

export interface TitleStage3DStats {
  glbLoaded: number;
  width: number;
  height: number;
  factionId: PlayableFactionId;
  faction9Id: Faction9Id;
  isSoftwareGl: boolean;
}

export interface TitleStage3DOptions {
  canvas: HTMLCanvasElement;
  factionId: PlayableFactionId;
  faction9Id?: Faction9Id;
  originId: HeroOriginId;
  quality?: GfxQuality;
  reducedMotion?: boolean;
}

const HERO_X = 0.62;
const HERO_Z = 0.0;
const PEDESTAL_TOP_Y = 0.42;

const texLoader = new TextureLoader();

function loadRepeatTex(url: string, rx: number, ry: number, isColor: boolean) {
  const t = texLoader.load(url);
  if (isColor) t.colorSpace = SRGBColorSpace;
  t.wrapS = RepeatWrapping;
  t.wrapT = RepeatWrapping;
  t.repeat.set(rx, ry);
  return t;
}

/** Exact deterministic heightfield for the title diorama. Flat basin around the pedestal, rugged crags behind. */
function stageTerrainY(x: number, z: number): number {
  const dx = x - HERO_X;
  const dz = z - HERO_Z;
  const r = Math.hypot(dx, dz);
  if (r < 2.65) return 0;

  const ramp = Math.min(1, (r - 2.65) / 5.5);
  const backBoost = z < -1.8 ? Math.min(2.8, (-1.8 - z) * 0.42) : 0;
  const frontClear = z > 1.8 ? Math.max(0.08, 1 - (z - 1.8) * 0.25) : 1;
  const crag =
    Math.sin(x * 0.58 + 0.4) * Math.cos(z * 0.52 - 0.3) * 0.55 +
    Math.sin(x * 1.15 - z * 0.9) * 0.22;

  return Math.max(0, (ramp * ramp * 1.35 + backBoost + crag * ramp) * frontClear);
}

/** Ground any Object3D strictly so its world-space Box3 min.y equals targetY. */
function groundObjectAtY(obj: Object3D, targetY: number) {
  obj.updateMatrixWorld(true);
  const box = new Box3().setFromObject(obj);
  if (Number.isFinite(box.min.y)) {
    obj.position.y += targetY - box.min.y;
    obj.updateMatrixWorld(true);
  }
}

function createFireSpriteTexture(): CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext("2d");
  if (!ctx) return null;
  const g = ctx.createRadialGradient(64, 80, 4, 64, 64, 60);
  g.addColorStop(0, "rgba(255, 245, 190, 0.95)");
  g.addColorStop(0.24, "rgba(255, 148, 36, 0.85)");
  g.addColorStop(0.55, "rgba(210, 52, 10, 0.42)");
  g.addColorStop(1, "rgba(120, 12, 0, 0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new CanvasTexture(c);
  tex.colorSpace = SRGBColorSpace;
  return tex;
}

function createCraggyRockGeo(radius: number, seed: number): IcosahedronGeometry {
  const geo = new IcosahedronGeometry(radius, 2);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const vx = pos.getX(i);
    const vy = pos.getY(i);
    const vz = pos.getZ(i);
    const n =
      0.8 +
      0.2 * Math.sin(vx * 2.3 + seed) * Math.cos(vy * 1.8 - seed * 0.6) +
      0.14 * Math.cos(vz * 2.5 + vx * 1.3);
    pos.setXYZ(i, vx * n, vy * n * 0.82, vz * n);
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Baldur's Gate 3 / Diablo IV style live 3D Title & Hero Stage Diorama.
 * Reuses verified Poly Haven photogrammetry PBR textures & rigged CC0/MIT GLB units.
 */
export class TitleStage3DEngine {
  private handle: KronmarkRendererHandle;
  private scene: Scene;
  private camera: PerspectiveCamera;
  private reducedMotion: boolean;

  private factionId: PlayableFactionId;
  private faction9Id: Faction9Id;
  private originId: HeroOriginId;
  private glbLoaded = 0;
  private disposed = false;
  private rafId = 0;
  private lastTs = 0;
  private lastRenderTs = 0;
  private cfg: QualityConfig;
  private elapsed = 0;
  private width = 1;
  private height = 1;

  // Dynamic lights & faction accents
  private rimLight: SpotLight;
  private accentPoint: PointLight;
  private brazierLights: PointLight[] = [];
  private lanternLights: PointLight[] = [];
  private flameSprites: Sprite[] = [];
  private groundMat: MeshStandardMaterial | null = null;
  private pedestalMat: MeshStandardMaterial | null = null;
  private rockMat: MeshStandardMaterial | null = null;
  private readonly cc0GlbGroup = new Group();
  private readonly cc0LanternFxGroup = new Group();
  private readonly cc0Textures: Texture[] = [];
  private runeMat: MeshBasicMaterial;
  private targetRimColor = new Color(0xf4be52);
  private targetRuneColor = new Color(0xd4a64a);

  // Embers
  private embers: Points;
  private emberMat: PointsMaterial;
  private emberBaseY: Float32Array;
  private emberSpeeds: Float32Array;

  // Rigged GLB actors
  private heroGroup: Group | null = null;
  private heroGlbNode: Object3D | null = null;
  private heroAttachment: Group | null = null;
  private switchPulse = 0;
  private heroMixer: AnimationMixer | null = null;
  private heroModelKey: GlbModelKey | null = null;
  private heroLoadSeq = 0;

  private wolfGroup: Group | null = null;
  private wolfMixer: AnimationMixer | null = null;

  // Mouse parallax
  private pointerTarget = new Vector2(0, 0);
  private pointerSmooth = new Vector2(0, 0);
  private baseCamPos = new Vector3(-0.62, 1.86, 5.55);
  private baseLookAt = new Vector3(-0.36, 1.48, 0.0);

  private onPointerMove: (e: PointerEvent) => void;

  constructor(opts: TitleStage3DOptions) {
    this.factionId = opts.factionId;
    this.faction9Id = opts.faction9Id ?? mapPlayableToFaction9(opts.factionId);
    this.originId = opts.originId;
    this.reducedMotion = Boolean(opts.reducedMotion);

    const quality: GfxQuality = opts.quality ?? "ultra";
    this.cfg = getQualityConfigFromGfx(quality);
    this.handle = createKronmarkRenderer(opts.canvas, quality);
    const { renderer } = this.handle;
    renderer.toneMappingExposure = this.cfg.useEnvIbl ? 1.28 : 1.36;

    this.scene = new Scene();
    this.scene.background = new Color(0x06070c);
    this.scene.fog = new FogExp2(0x070910, 0.052);
    if (this.cfg.useEnvIbl) {
      this.scene.environment = getGrimdarkEnvMap(renderer);
      this.scene.environmentIntensity = 1.04;
      void loadTwilightEnvironment(renderer).then((envTex) => {
        if (this.disposed || !envTex) return;
        this.scene.environment = envTex;
        this.scene.environmentIntensity = 1.08;
      });
    }

    this.camera = new PerspectiveCamera(38, 16 / 9, 0.1, 90);
    this.camera.position.copy(this.baseCamPos);
    this.camera.lookAt(this.baseLookAt);

    // 1. Lighting Rig (Key + Cool Moon Hemisphere + Dramatic Faction Rim + Underfill)
    const hemi = new HemisphereLight(0x6e85ad, 0x1a1418, this.cfg.useEnvIbl ? 0.72 : 1.05);
    this.scene.add(hemi);

    const keyLight = new DirectionalLight(0xffdfb8, this.cfg.useEnvIbl ? 2.35 : 2.75);
    keyLight.position.set(-4.2, 7.6, 5.8);
    keyLight.castShadow = this.cfg.shadows;
    if (this.cfg.shadows) {
      const shadowRes = Math.min(this.cfg.shadowMapSize, this.handle.isSoftwareGl ? 1024 : 2048);
      keyLight.shadow.mapSize.set(shadowRes, shadowRes);
    }
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 22;
    keyLight.shadow.camera.left = -6;
    keyLight.shadow.camera.right = 6;
    keyLight.shadow.camera.top = 6;
    keyLight.shadow.camera.bottom = -4;
    keyLight.shadow.bias = -0.0005;
    this.scene.add(keyLight);

    const f9 = FACTIONS_9[this.faction9Id];
    this.targetRimColor.setHex(f9.accentHex);
    this.targetRuneColor.setHex(f9.vfxHex);

    this.rimLight = new SpotLight(f9.accentHex, 38, 18, Math.PI * 0.28, 0.55, 1.35);
    this.rimLight.position.set(HERO_X + 2.6, 4.4, -3.1);
    this.rimLight.target.position.set(HERO_X, 1.65, HERO_Z);
    this.scene.add(this.rimLight);
    this.scene.add(this.rimLight.target);

    this.accentPoint = new PointLight(f9.accentHex, 5.2, 9, 1.5);
    this.accentPoint.position.set(HERO_X - 1.1, 1.4, 1.55);
    this.scene.add(this.accentPoint);

    // 2. Sculpted PBR Environment (Ground + Basalt Pedestal + Ruined Monoliths + Braziers)
    this.runeMat = new MeshBasicMaterial({
      color: f9.vfxHex,
      transparent: true,
      opacity: 0.72,
      side: DoubleSide,
      blending: AdditiveBlending,
      depthWrite: false,
    });
    this.buildEnvironment();
    this.scene.add(this.cc0GlbGroup, this.cc0LanternFxGroup);
    if (this.cfg.usePbrMaps || this.cfg.useEnvGlbs) void this.upgradeCc0PbrAndProps();

    // 3. Drifting Ember Particles (scaled by quality profile)
    const emberCount = Math.max(24, Math.round(140 * this.cfg.particleScale));
    const positions = new Float32Array(emberCount * 3);
    this.emberBaseY = new Float32Array(emberCount);
    this.emberSpeeds = new Float32Array(emberCount);
    for (let i = 0; i < emberCount; i++) {
      positions[i * 3] = HERO_X + (Math.random() - 0.5) * 9.5;
      const y = 0.25 + Math.random() * 4.8;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 7.5 - 0.6;
      this.emberBaseY[i] = y;
      this.emberSpeeds[i] = 0.22 + Math.random() * 0.36;
    }
    const emberGeo = new BufferGeometry();
    emberGeo.setAttribute("position", new Float32BufferAttribute(positions, 3));
    this.emberMat = new PointsMaterial({
      color: f9.accentHex,
      size: 0.055,
      transparent: true,
      opacity: 0.85,
      blending: AdditiveBlending,
      depthWrite: false,
    });
    this.embers = new Points(emberGeo, this.emberMat);
    this.scene.add(this.embers);

    // 4. Load Rigged GLB Hero, Shadow Wolf Companion & Photogrammetry Barrels
    void this.loadHero9(this.faction9Id, this.originId);
    void this.loadCompanionWolf();
    void this.loadBarrels();

    // 5. Subtle mouse parallax listener
    this.onPointerMove = (e: PointerEvent) => {
      if (this.reducedMotion) return;
      const nx = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      const ny = (e.clientY / Math.max(1, window.innerHeight)) * 2 - 1;
      this.pointerTarget.set(nx, ny);
    };
    if (typeof window !== "undefined") {
      window.addEventListener("pointermove", this.onPointerMove, { passive: true });
    }

    this.lastTs = performance.now();
    this.loop(this.lastTs);
  }

  private buildEnvironment() {
    // Ground mesh using Poly Haven photogrammetry ground PBR
    const groundGeo = new PlaneGeometry(46, 40, 72, 64);
    groundGeo.rotateX(-Math.PI / 2);
    const pos = groundGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const vx = pos.getX(i);
      const vz = pos.getZ(i);
      pos.setY(i, stageTerrainY(vx, vz));
    }
    groundGeo.computeVertexNormals();

    const useTex = this.cfg.usePbrMaps;
    const groundMat = new MeshStandardMaterial({
      ...(useTex ? {
        map: loadRepeatTex("/game/3d/textures/ground_diff.webp", 8, 7, true),
        normalMap: loadRepeatTex("/game/3d/textures/ground_nor.webp", 8, 7, false),
        normalScale: new Vector2(1.45, 1.45),
        roughnessMap: loadRepeatTex("/game/3d/textures/ground_rough.webp", 8, 7, false),
      } : {}),
      color: useTex ? 0x5c6068 : 0x262a34,
      roughness: 0.92,
      metalness: 0.1,
    });
    this.groundMat = groundMat;
    const ground = new Mesh(groundGeo, groundMat);
    ground.receiveShadow = this.cfg.shadows;
    this.scene.add(ground);

    const rockMat = new MeshStandardMaterial({
      ...(useTex ? {
        map: loadRepeatTex("/game/3d/textures/rock_diff.webp", 2, 2, true),
        normalMap: loadRepeatTex("/game/3d/textures/rock_nor.webp", 2, 2, false),
        normalScale: new Vector2(1.35, 1.35),
        roughnessMap: loadRepeatTex("/game/3d/textures/rock_arm.webp", 2, 2, false),
      } : {}),
      color: useTex ? 0x6f747d : 0x353a46,
      roughness: 0.86,
      metalness: 0.15,
    });
    this.rockMat = rockMat;

    const pedestalMat = new MeshStandardMaterial({
      ...(useTex ? {
        map: loadRepeatTex("/game/3d/textures/rock_diff.webp", 2, 1.5, true),
        normalMap: loadRepeatTex("/game/3d/textures/rock_nor.webp", 2, 1.5, false),
        normalScale: new Vector2(1.45, 1.45),
        roughnessMap: loadRepeatTex("/game/3d/textures/rock_arm.webp", 2, 1.5, false),
      } : {}),
      color: useTex ? 0x827f7a : 0x454340,
      roughness: 0.82,
      metalness: 0.14,
    });
    this.pedestalMat = pedestalMat;

    const brassMat = new MeshStandardMaterial({
      color: 0x9c7b3c,
      roughness: 0.36,
      metalness: 0.86,
    });

    const ironMat = new MeshStandardMaterial({
      ...(useTex ? {
        map: loadRepeatTex("/game/3d/textures/rock_diff.webp", 1, 1, true),
        normalMap: loadRepeatTex("/game/3d/textures/rock_nor.webp", 1, 1, false),
      } : {}),
      color: 0x353944,
      roughness: 0.44,
      metalness: 0.82,
    });

    const coalMat = new MeshStandardMaterial({
      color: 0x1a1110,
      emissive: 0x991f05,
      emissiveIntensity: 0.95,
      roughness: 0.88,
      metalness: 0.1,
    });

    const fireTex = createFireSpriteTexture();
    const flameSpriteMat = new SpriteMaterial({
      map: fireTex ?? undefined,
      color: 0xff9438,
      transparent: true,
      opacity: 0.82,
      blending: AdditiveBlending,
      depthWrite: false,
    });
    const flameCoreMat = new SpriteMaterial({
      map: fireTex ?? undefined,
      color: 0xffd27a,
      transparent: true,
      opacity: 0.9,
      blending: AdditiveBlending,
      depthWrite: false,
    });

    // Sculpted 2-tier octagonal basalt hero pedestal (exact top y = PEDESTAL_TOP_Y = 0.42)
    const pedestal = new Group();
    pedestal.position.set(HERO_X, 0, HERO_Z);

    const step1 = new Mesh(new CylinderGeometry(1.52, 1.78, 0.22, 8), pedestalMat);
    step1.position.y = 0.08; // bottom -0.03 sunk into terrain, top 0.19
    step1.castShadow = true;
    step1.receiveShadow = true;
    pedestal.add(step1);

    const step2 = new Mesh(new CylinderGeometry(1.16, 1.36, 0.24, 8), pedestalMat);
    step2.position.y = 0.30; // bottom 0.18, top exact 0.42
    step2.castShadow = true;
    step2.receiveShadow = true;
    pedestal.add(step2);

    const brassTrim = new Mesh(new TorusGeometry(1.14, 0.024, 10, 48), brassMat);
    brassTrim.rotation.x = Math.PI / 2;
    brassTrim.position.y = PEDESTAL_TOP_Y - 0.005;
    pedestal.add(brassTrim);

    const runeRing = new Mesh(new RingGeometry(0.86, 0.96, 48), this.runeMat);
    runeRing.rotation.x = -Math.PI / 2;
    runeRing.position.y = PEDESTAL_TOP_Y + 0.005;
    pedestal.add(runeRing);

    this.scene.add(pedestal);

    // Carved ruined flagstones fanning around the hero pedestal
    const slabGeo = new BoxGeometry(0.92, 0.11, 0.68);
    const slabAngles = [-2.6, -2.05, -1.45, -0.78, -0.22, 0.42, 1.05, 1.72, 2.38];
    for (let i = 0; i < slabAngles.length; i++) {
      const ang = slabAngles[i];
      const rad = 1.98 + (i % 2) * 0.46;
      const sx = HERO_X + Math.cos(ang) * rad;
      const sz = HERO_Z + Math.sin(ang) * rad * 0.85;
      const slab = new Mesh(slabGeo, pedestalMat);
      slab.position.set(sx, stageTerrainY(sx, sz) + 0.015, sz);
      slab.rotation.set((i % 3 - 1) * 0.03, -ang + 0.25, ((i + 1) % 3 - 1) * 0.025);
      slab.scale.set(0.88 + (i % 3) * 0.14, 1, 0.85 + ((i + 1) % 2) * 0.22);
      slab.castShadow = true;
      slab.receiveShadow = true;
      this.scene.add(slab);
    }

    // Flanking Iron Fire Braziers (grounded mathematically via stageTerrainY)
    const brazierCoords: [number, number][] = [
      [HERO_X - 1.56, -0.52],
      [HERO_X + 1.62, -0.62],
    ];
    const pedGeo = new CylinderGeometry(0.18, 0.36, 1.32, 8);
    const bowlGeo = new CylinderGeometry(0.42, 0.18, 0.32, 8);
    const coalGeo = new DodecahedronGeometry(0.24, 1);

    for (let i = 0; i < brazierCoords.length; i++) {
      const [bx, bz] = brazierCoords[i];
      const by = stageTerrainY(bx, bz);
      const grp = new Group();
      grp.position.set(bx, 0, bz);

      const p = new Mesh(pedGeo, ironMat);
      p.position.y = 0.66;
      p.castShadow = true;
      p.receiveShadow = true;
      grp.add(p);

      const bowl = new Mesh(bowlGeo, ironMat);
      bowl.position.y = 1.42;
      bowl.castShadow = true;
      grp.add(bowl);

      const coal = new Mesh(coalGeo, coalMat);
      coal.scale.set(1.18, 0.45, 1.18);
      coal.position.y = 1.54;
      grp.add(coal);

      const flameHalo = new Sprite(flameSpriteMat);
      flameHalo.position.set(0, 1.94, 0);
      flameHalo.scale.set(0.95, 1.25, 1);
      grp.add(flameHalo);
      this.flameSprites.push(flameHalo);

      const flameCore = new Sprite(flameCoreMat);
      flameCore.position.set(0.02, 1.80, 0.02);
      flameCore.scale.set(0.55, 0.78, 1);
      grp.add(flameCore);
      this.flameSprites.push(flameCore);

      groundObjectAtY(grp, by - 0.03);

      const light = new PointLight(0xff7228, 10.5, 14, 1.45);
      light.position.set(0, 2.05, 0);
      grp.add(light);
      this.brazierLights.push(light);
      this.scene.add(grp);
    }

    // Gothic Ruined Monoliths & Craggy Boulders in semicircle behind the hero
    const monolithSpecs: Array<{ x: number; z: number; h: number; w: number; tiltZ: number; rotY: number }> = [
      { x: HERO_X - 3.6, z: -3.6, h: 5.4, w: 0.78, tiltZ: 0.05, rotY: 0.25 },
      { x: HERO_X - 1.75, z: -4.6, h: 6.4, w: 0.88, tiltZ: -0.03, rotY: 0.12 },
      { x: HERO_X + 0.55, z: -5.4, h: 4.8, w: 0.92, tiltZ: 0.04, rotY: -0.18 },
      { x: HERO_X + 2.55, z: -4.4, h: 6.1, w: 0.84, tiltZ: -0.06, rotY: 0.31 },
      { x: HERO_X + 4.35, z: -3.2, h: 5.0, w: 0.76, tiltZ: 0.07, rotY: -0.22 },
    ];

    for (let i = 0; i < monolithSpecs.length; i++) {
      const m = monolithSpecs[i];
      const col = new Group();
      col.position.set(m.x, 0, m.z);
      col.rotation.set(0, m.rotY, m.tiltZ);

      const plinth = new Mesh(new BoxGeometry(m.w * 1.42, 0.55, m.w * 1.42), rockMat);
      plinth.position.y = 0.275;
      plinth.castShadow = true;
      plinth.receiveShadow = true;
      col.add(plinth);

      const shaft = new Mesh(new BoxGeometry(m.w, m.h, m.w), rockMat);
      shaft.position.y = 0.55 + m.h / 2;
      shaft.castShadow = true;
      shaft.receiveShadow = true;
      col.add(shaft);

      const cap = new Mesh(new BoxGeometry(m.w * 1.24, 0.32, m.w * 1.24), rockMat);
      cap.position.y = 0.55 + m.h + 0.14;
      cap.rotation.z = (i % 2 === 0 ? 1 : -1) * 0.08;
      cap.castShadow = true;
      col.add(cap);

      groundObjectAtY(col, stageTerrainY(m.x, m.z) - 0.18);
      this.scene.add(col);
    }

    // Craggy background boulders grounding the ruin silhouette
    const boulders: Array<[number, number, number, number]> = [
      [HERO_X - 2.9, -2.5, 1.05, 1.1],
      [HERO_X + 3.2, -2.4, 1.25, 2.3],
      [HERO_X - 0.9, -3.7, 0.95, 3.7],
      [HERO_X + 1.6, -3.6, 1.15, 4.9],
      [HERO_X + 3.8, -0.8, 0.85, 6.2],
    ];
    for (const [rx, rz, rad, seed] of boulders) {
      const rock = new Mesh(createCraggyRockGeo(rad, seed), rockMat);
      rock.position.set(rx, 0, rz);
      rock.rotation.set(seed * 0.4, seed, seed * 0.2);
      rock.castShadow = true;
      rock.receiveShadow = true;
      groundObjectAtY(rock, stageTerrainY(rx, rz) - rad * 0.32);
      this.scene.add(rock);
    }
  }

  private mountHeroAttachment(wrapper: Group, f9: Faction9Profile) {
    if (this.heroAttachment) {
      wrapper.remove(this.heroAttachment);
      disposeObject3D(this.heroAttachment);
      this.heroAttachment = null;
    }
    const attach = createFactionSilhouetteAttachment(
      f9.silhouetteStyle,
      f9.primaryHex,
      f9.accentHex,
      f9.metalness,
      f9.roughness
    );
    attach.scale.setScalar(f9.modelKey === "automaton" ? 1.04 : 0.98);
    wrapper.add(attach);
    this.heroAttachment = attach;
  }

  private async loadHero9(faction9Id: Faction9Id, originId: HeroOriginId) {
    const seq = ++this.heroLoadSeq;
    const f9 = FACTIONS_9[faction9Id];
    const desiredKey: GlbModelKey = f9.modelKey;

    // If same rigged GLB is already mounted, live-swap PBR armor material & 3D silhouette attachment!
    if (this.heroGroup && this.heroGlbNode && this.heroModelKey === desiredKey) {
      this.applyHero9Tint(this.heroGlbNode, f9, originId);
      this.mountHeroAttachment(this.heroGroup, f9);
      return;
    }

    try {
      const gltf = await loadGlbAsset(desiredKey);
      if (this.disposed || seq !== this.heroLoadSeq) return;

      if (this.heroGroup) {
        this.scene.remove(this.heroGroup);
        disposeObject3D(this.heroGroup);
        this.heroGroup = null;
        this.heroGlbNode = null;
        this.heroAttachment = null;
        this.heroMixer = null;
      }

      const cloned = cloneSkinned(gltf.scene);
      const wrapper = new Group();
      wrapper.add(cloned);

      cloned.updateMatrixWorld(true);
      const rawBox = new Box3().setFromObject(cloned);
      const rawSize = new Vector3();
      rawBox.getSize(rawSize);

      const targetHeight = desiredKey === "automaton" ? 2.48 : 2.38;
      const scale = rawSize.y > 0.001 ? targetHeight / rawSize.y : 1;
      cloned.scale.multiplyScalar(scale);

      cloned.updateMatrixWorld(true);
      const scaledBox = new Box3().setFromObject(cloned);
      const scaledCenter = new Vector3();
      scaledBox.getCenter(scaledCenter);
      cloned.position.x -= scaledCenter.x;
      cloned.position.z -= scaledCenter.z;
      cloned.position.y -= scaledBox.min.y;

      if (desiredKey === "soldier") {
        cloned.rotation.y = Math.PI;
      }

      this.applyHero9Tint(cloned, f9, originId);

      // Ground strictly onto basalt pedestal BEFORE adding dorsal attachments
      wrapper.position.set(HERO_X, PEDESTAL_TOP_Y, HERO_Z);
      wrapper.rotation.y = -0.24;
      this.scene.add(wrapper);
      groundObjectAtY(wrapper, PEDESTAL_TOP_Y);

      // Mount faction 3D silhouette attachment in local wrapper space (feet stay locked at y = PEDESTAL_TOP_Y)
      this.mountHeroAttachment(wrapper, f9);

      const clips: AnimationClip[] = gltf.animations ?? [];
      const mixer = clips.length > 0 ? new AnimationMixer(cloned) : null;
      if (mixer && clips.length > 0) {
        const idleClip =
          clips.find((c) => /idle|standing|survey/i.test(c.name)) ?? clips[0];
        const act = mixer.clipAction(idleClip);
        act.timeScale = 0.85;
        act.play();
      }

      this.heroGroup = wrapper;
      this.heroGlbNode = cloned;
      this.heroMixer = mixer;
      this.heroModelKey = desiredKey;
      this.glbLoaded++;
    } catch {
      // Fail gracefully without crashing the title screen
    }
  }

  private applyHero9Tint(root: Object3D, f9: Faction9Profile, originId: HeroOriginId) {
    const tint = new Color(f9.primaryHex);
    const emissive = new Color(f9.emissiveHex);
    if (originId === "runemage") {
      emissive.lerp(new Color(0x5b21b6), 0.25);
    } else if (originId === "warlord") {
      emissive.lerp(new Color(0x7f1d1d), 0.2);
    }

    root.traverse((obj: Object3D) => {
      const m = obj as Mesh;
      if (!m.isMesh) return;
      m.castShadow = true;
      m.receiveShadow = true;
      const mats = Array.isArray(m.material) ? m.material : [m.material];
      const nextMats = mats.map((orig) => {
        const mat = orig.clone() as MeshStandardMaterial;
        if (mat.color) mat.color.copy(tint);
        if (mat.emissive) {
          mat.emissive.copy(emissive);
          mat.emissiveIntensity = 0.5;
        }
        if (typeof mat.metalness === "number") {
          mat.metalness = f9.metalness;
        }
        if (typeof mat.roughness === "number") {
          mat.roughness = f9.roughness;
        }
        mat.envMapIntensity = 1.65;
        mat.needsUpdate = true;
        return mat;
      });
      m.material = Array.isArray(m.material) ? nextMats : nextMats[0];
    });
  }

  private async loadCompanionWolf() {
    try {
      const gltf = await loadGlbAsset("wolf");
      if (this.disposed) return;

      const cloned = cloneSkinned(gltf.scene);
      const wrapper = new Group();
      wrapper.add(cloned);

      cloned.updateMatrixWorld(true);
      const rawBox = new Box3().setFromObject(cloned);
      const rawSize = new Vector3();
      rawBox.getSize(rawSize);
      const scale = rawSize.y > 0.001 ? 1.02 / rawSize.y : 1;
      cloned.scale.multiplyScalar(scale);

      cloned.updateMatrixWorld(true);
      const sBox = new Box3().setFromObject(cloned);
      const sCenter = new Vector3();
      sBox.getCenter(sCenter);
      cloned.position.x -= sCenter.x;
      cloned.position.z -= sCenter.z;
      cloned.position.y -= sBox.min.y;

      const wolfTint = new Color(0x4c5869);
      cloned.traverse((obj: Object3D) => {
        const m = obj as Mesh;
        if (!m.isMesh) return;
        m.castShadow = true;
        m.receiveShadow = true;
        const mats = Array.isArray(m.material) ? m.material : [m.material];
        const nextMats = mats.map((orig) => {
          const mat = orig.clone() as MeshStandardMaterial;
          if (mat.color) mat.color.multiply(wolfTint);
          if (typeof mat.roughness === "number") mat.roughness = 0.78;
          if (typeof mat.metalness === "number") mat.metalness = 0.14;
          mat.envMapIntensity = 1.25;
          mat.needsUpdate = true;
          return mat;
        });
        m.material = Array.isArray(m.material) ? nextMats : nextMats[0];
      });

      const wx = HERO_X + 1.42;
      const wz = 0.10;
      const wy = stageTerrainY(wx, wz);
      wrapper.position.set(wx, wy, wz);
      wrapper.rotation.y = -0.68;
      groundObjectAtY(wrapper, wy);
      this.scene.add(wrapper);

      const clips: AnimationClip[] = gltf.animations ?? [];
      const mixer = clips.length > 0 ? new AnimationMixer(cloned) : null;
      if (mixer && clips.length > 0) {
        const survey = clips.find((c) => /survey|idle/i.test(c.name)) ?? clips[0];
        const act = mixer.clipAction(survey);
        act.timeScale = 0.75;
        act.play();
      }

      this.wolfGroup = wrapper;
      this.wolfMixer = mixer;
      this.glbLoaded++;
    } catch {
      // Optional companion
    }
  }

  private async loadBarrels() {
    const spots: Array<[number, number, number]> = [
      [HERO_X - 2.32, -1.75, 0.4],
      [HERO_X - 1.68, -2.35, 1.3],
    ];
    for (const [bx, bz, rot] of spots) {
      const barrel = await instantiateBarrelPropGlb(0x7c746b);
      if (!barrel || this.disposed) continue;
      const by = stageTerrainY(bx, bz);
      barrel.position.set(bx, by, bz);
      barrel.rotation.y = rot;
      groundObjectAtY(barrel, by - 0.02);
      this.scene.add(barrel);
      this.glbLoaded++;
    }
  }

  public setHeroShowcase(factionId: PlayableFactionId, originId: HeroOriginId) {
    const mapped = mapPlayableToFaction9(factionId);
    this.factionId = factionId;
    this.setFaction9Showcase(mapped, originId);
  }

  public setFaction9Showcase(faction9Id: Faction9Id, originId: HeroOriginId) {
    if (this.faction9Id === faction9Id && this.originId === originId && this.heroGroup) return;
    this.faction9Id = faction9Id;
    this.originId = originId;
    const f9 = FACTIONS_9[faction9Id];
    this.targetRimColor.setHex(f9.accentHex);
    this.targetRuneColor.setHex(f9.vfxHex);
    this.emberMat.color.setHex(f9.accentHex);
    this.switchPulse = 1.0;
    void this.loadHero9(faction9Id, originId);
  }

  public resize(width: number, height: number) {
    this.width = Math.max(1, Math.floor(width));
    this.height = Math.max(1, Math.floor(height));
    this.camera.aspect = this.width / this.height;
    this.camera.updateProjectionMatrix();
    this.handle.resize(this.width, this.height);
  }

  public getStats(): TitleStage3DStats & { quality: string; calls: number; triangles: number; textures: number; geometries: number } {
    const info = this.handle.renderer.info;
    return {
      glbLoaded: this.glbLoaded,
      width: this.width,
      height: this.height,
      factionId: this.factionId,
      faction9Id: this.faction9Id,
      isSoftwareGl: this.handle.isSoftwareGl,
      quality: this.cfg.preset,
      calls: info.render.calls,
      triangles: info.render.triangles,
      textures: info.memory.textures,
      geometries: info.memory.geometries,
    };
  }

  private loop = (ts: number) => {
    if (this.disposed) return;
    this.rafId = requestAnimationFrame(this.loop);
    if (shouldSkipFrame(ts, this.lastRenderTs, this.cfg.targetFps)) return;
    this.lastRenderTs = ts;

    const dt = Math.min(0.05, Math.max(0.001, (ts - this.lastTs) / 1000));
    this.lastTs = ts;
    this.elapsed += dt;

    // Update rigged GLB animations
    if (!this.reducedMotion) {
      this.heroMixer?.update(dt);
      this.wolfMixer?.update(dt);
    }

    // Smoothly lerp faction rim-light & rune accent colors
    const lerpAlpha = Math.min(1, dt * 5.5);
    this.rimLight.color.lerp(this.targetRimColor, lerpAlpha);
    this.accentPoint.color.lerp(this.targetRimColor, lerpAlpha);
    this.runeMat.color.lerp(this.targetRuneColor, lerpAlpha);
    if (this.switchPulse > 0.001) {
      this.switchPulse = Math.max(0, this.switchPulse - dt * 2.4);
    }
    this.rimLight.intensity = 38 + this.switchPulse * 24;
    this.accentPoint.intensity = 5.2 + this.switchPulse * 4.5;
    this.runeMat.opacity = Math.min(1, 0.62 + Math.sin(this.elapsed * 2.2) * 0.14 + this.switchPulse * 0.35);

    // Flickering warm brazier & sculpted lantern firelights
    for (let i = 0; i < this.brazierLights.length; i++) {
      const phase = this.elapsed * (6.2 + i * 1.4) + i * 2.1;
      const flicker =
        10.2 + Math.sin(phase) * 1.45 + Math.sin(phase * 2.3) * 0.65;
      this.brazierLights[i].intensity = this.reducedMotion ? 10.2 : flicker;
    }
    for (let i = 0; i < this.lanternLights.length; i++) {
      const phase = this.elapsed * (5.8 + i * 1.3) + i * 2.7;
      this.lanternLights[i].intensity = this.reducedMotion
        ? 5.4
        : 5.4 + Math.sin(phase) * 0.78 + Math.cos(phase * 2.2) * 0.34;
    }
    if (!this.reducedMotion) {
      for (let i = 0; i < this.flameSprites.length; i++) {
        const sp = this.flameSprites[i];
        const isCore = i % 2 === 1;
        const p = this.elapsed * (7.8 + i * 1.5) + i * 1.9;
        const bx = isCore ? 0.55 : 0.95;
        const by = isCore ? 0.78 : 1.25;
        sp.scale.set(
          bx * (0.94 + Math.sin(p * 1.3) * 0.08),
          by * (0.90 + Math.sin(p) * 0.14),
          1
        );
      }
    }

    // Drifting golden/crimson ember particles
    if (!this.reducedMotion) {
      const posAttr = this.embers.geometry.attributes.position as Float32BufferAttribute;
      for (let i = 0; i < posAttr.count; i++) {
        let y = posAttr.getY(i) + this.emberSpeeds[i] * dt;
        if (y > 5.2) y = 0.25;
        const x = posAttr.getX(i) + Math.sin(this.elapsed * 0.9 + i) * 0.08 * dt;
        posAttr.setXYZ(i, x, y, posAttr.getZ(i));
      }
      posAttr.needsUpdate = true;
    }

    // Subtle mouse-parallax camera sway
    this.pointerSmooth.lerp(this.pointerTarget, Math.min(1, dt * 3.5));
    const swayX = this.reducedMotion ? 0 : this.pointerSmooth.x * 0.22 + Math.sin(this.elapsed * 0.35) * 0.06;
    const swayY = this.reducedMotion ? 0 : -this.pointerSmooth.y * 0.10 + Math.cos(this.elapsed * 0.28) * 0.03;
    this.camera.position.set(
      this.baseCamPos.x + swayX,
      this.baseCamPos.y + swayY,
      this.baseCamPos.z
    );
    this.camera.lookAt(this.baseLookAt);

    this.handle.renderer.render(this.scene, this.camera);
  };

  public dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.rafId);
    if (typeof window !== "undefined") {
      window.removeEventListener("pointermove", this.onPointerMove);
    }
    this.heroMixer?.stopAllAction();
    this.wolfMixer?.stopAllAction();
    this.scene.remove(this.cc0GlbGroup);
    if (this.heroGroup) disposeObject3D(this.heroGroup);
    if (this.wolfGroup) disposeObject3D(this.wolfGroup);
    disposeObject3D(this.scene, true);
    for (const tex of this.cc0Textures) tex.dispose();
    this.cc0Textures.length = 0;
    disposeCc0EnvCaches();
    this.handle.dispose();
  }

  private applyCc0Pbr(
    mat: MeshStandardMaterial | null,
    tex: Cc0PbrTextures | null,
    normalScale: number,
    roughness: number,
    colorHex: number
  ) {
    if (!mat || !tex) return;
    const oldMaps = [mat.map, mat.normalMap, mat.roughnessMap];
    mat.map = tex.map;
    mat.normalMap = tex.normalMap;
    mat.roughnessMap = tex.roughnessMap;
    mat.normalScale.set(normalScale, normalScale);
    mat.roughness = roughness;
    mat.color.setHex(colorHex);
    mat.needsUpdate = true;
    for (const old of oldMaps) {
      if (old && !this.cc0Textures.includes(old)) old.dispose();
    }
    for (const t of [tex.map, tex.normalMap, tex.roughnessMap]) {
      if (!this.cc0Textures.includes(t)) this.cc0Textures.push(t);
    }
  }

  private async upgradeCc0PbrAndProps() {
    const [cobbleTex, sandstoneTex, basaltTex] = await Promise.all([
      loadCc0PbrSet("cobblestone", { repeatX: 10, repeatY: 9, anisotropy: 8 }),
      loadCc0PbrSet("sandstone", { repeatX: 3, repeatY: 1.5, anisotropy: 8 }),
      loadCc0PbrSet("basalt_cliff", { repeatX: 2, repeatY: 2, anisotropy: 8 }),
    ]);

    if (this.disposed) {
      for (const s of [cobbleTex, sandstoneTex, basaltTex]) {
        if (!s) continue;
        s.map.dispose();
        s.normalMap.dispose();
        s.roughnessMap.dispose();
      }
      return;
    }

    this.applyCc0Pbr(this.groundMat, cobbleTex, 1.55, 0.86, 0x828894);
    this.applyCc0Pbr(this.pedestalMat, sandstoneTex, 1.6, 0.8, 0x908b84);
    this.applyCc0Pbr(this.rockMat, basaltTex, 1.55, 0.84, 0x7a808c);

    const boulderSpecs: Array<[number, number, number, number]> = [
      [HERO_X - 2.35, -2.05, 1.24, 0.55],
      [HERO_X + 2.55, -1.85, 1.52, -0.85],
      [HERO_X + 0.15, -3.35, 1.38, 1.4],
    ];
    const lanternSpecs: Array<[number, number, number, number]> = [
      [HERO_X - 1.88, 0.88, 1.18, 0.35],
      [HERO_X + 2.15, 0.42, 1.28, -0.45],
    ];

    const [boulders, lanterns] = await Promise.all([
      Promise.all(boulderSpecs.map(([, , h]) => loadEnvGlb("boulder_rock", { targetHeight: h }))),
      Promise.all(lanternSpecs.map(([, , h]) => loadEnvGlb("iron_lantern", { targetHeight: h }))),
    ]);

    if (this.disposed) return;

    for (let i = 0; i < boulders.length; i++) {
      const g = boulders[i];
      if (!g) continue;
      const [x, z, , rotY] = boulderSpecs[i];
      g.position.set(x, stageTerrainY(x, z) - 0.08, z);
      g.rotation.y = rotY;
      this.cc0GlbGroup.add(g);
    }

    const coreGeo = new SphereGeometry(0.052, 10, 8);
    const coreMat = new MeshStandardMaterial({
      color: 0xffd796,
      emissive: 0xff8028,
      emissiveIntensity: 3.5,
      roughness: 0.25,
    });
    for (let i = 0; i < lanterns.length; i++) {
      const g = lanterns[i];
      if (!g) continue;
      const [x, z, h, rotY] = lanternSpecs[i];
      const y = stageTerrainY(x, z);
      g.position.set(x, y - 0.02, z);
      g.rotation.y = rotY;
      this.cc0GlbGroup.add(g);

      const core = new Mesh(coreGeo, coreMat);
      core.position.set(x, y + h * 0.38, z);
      this.cc0LanternFxGroup.add(core);

      const pLight = new PointLight(0xff8a36, 5.4, 9.5, 1.5);
      pLight.position.set(x, y + h * 0.44, z);
      this.cc0LanternFxGroup.add(pLight);
      this.lanternLights.push(pLight);
    }
  }
}
