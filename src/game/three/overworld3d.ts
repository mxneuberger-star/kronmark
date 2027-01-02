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
import { dayMarch } from "../engine";
import { applyNightSkyEnvironment } from "./arenaBuilder";
import {
  createKronmarkRenderer,
  disposeObject3D,
  FramePerfGuard,
  shouldSkipFrame,
  type KronmarkRendererHandle,
} from "./core";
import { getQualityConfigFromGfx, type QualityConfig } from "./quality";
import {
  instantiateBarrelPropGlb,
  instantiateUnitGlb,
  type RiggedModelInstance,
} from "./gltfAssets";
import { getGrimdarkEnvMap } from "./pbrTextures";
import {
  disposeCc0EnvCaches,
  loadCc0PbrSet,
  loadEnvGlb,
  loadTwilightEnvironment,
  type Cc0PbrTextures,
} from "./pbrEnvLoader";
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

function loadRepeatTex(url: string, rx: number, ry: number, isColor: boolean, aniso = 8) {
  const t = texLoader.load(url);
  if (isColor) t.colorSpace = SRGBColorSpace;
  t.wrapS = RepeatWrapping;
  t.wrapT = RepeatWrapping;
  t.repeat.set(rx, ry);
  t.anisotropy = aniso;
  return t;
}

function hash2d(x: number, y: number, salt = 0): number {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(salt, 1442695041);
  n = (n ^ (n >>> 13)) * 1274126177;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

interface PbrMapPair {
  map: CanvasTexture;
  bumpMap: CanvasTexture;
}

function makeCanvasPair(
  size: number,
  rx: number,
  ry: number,
  aniso: number,
  draw: (albedo: CanvasRenderingContext2D, bump: CanvasRenderingContext2D, s: number) => void
): PbrMapPair {
  const cA = document.createElement("canvas");
  const cB = document.createElement("canvas");
  cA.width = cA.height = cB.width = cB.height = size;
  const ctxA = cA.getContext("2d");
  const ctxB = cB.getContext("2d");
  if (ctxA && ctxB) draw(ctxA, ctxB, size);
  const setup = (c: HTMLCanvasElement, isColor: boolean) => {
    const t = new CanvasTexture(c);
    if (isColor) t.colorSpace = SRGBColorSpace;
    t.wrapS = RepeatWrapping;
    t.wrapT = RepeatWrapping;
    t.repeat.set(rx, ry);
    t.anisotropy = aniso;
    return t;
  };
  return { map: setup(cA, true), bumpMap: setup(cB, false) };
}

/** Lightweight instant-paint terrain fallback (replaced async by CC0 Poly Haven forest_grass PBR). */
function createTerrainDetailMaps(aniso: number): PbrMapPair {
  return makeCanvasPair(128, 40, 40, aniso, (a, b, s) => {
    a.fillStyle = "#9aa391"; a.fillRect(0, 0, s, s);
    b.fillStyle = "#787878"; b.fillRect(0, 0, s, s);
    for (let i = 0; i < 420; i++) {
      const x = hash2d(i, 5, 19) * s, y = hash2d(i, 6, 19) * s, l = Math.floor(110 + hash2d(i, 9, 19) * 110);
      a.fillStyle = `rgba(${l - 8},${l + 8},${l - 14},0.55)`; a.fillRect(x, y, 3, 6);
      b.fillStyle = `rgba(${l},${l},${l},0.6)`; b.fillRect(x, y, 3, 6);
    }
  });
}

/** Lightweight instant-paint masonry/cobble fallback (replaced async by CC0 cobblestone & sandstone PBR). */
function createMasonryFallbackMaps(aniso: number, rx: number, ry: number, rows: number, cols: number, baseRgb: [number, number, number], mortar: string): PbrMapPair {
  return makeCanvasPair(128, rx, ry, aniso, (a, b, s) => {
    a.fillStyle = mortar; a.fillRect(0, 0, s, s);
    b.fillStyle = "#242424"; b.fillRect(0, 0, s, s);
    const rh = s / rows, cw = s / cols;
    for (let r = 0; r < rows; r++) {
      const shift = (r % 2) * (cw * 0.5);
      for (let c = -1; c <= cols; c++) {
        const h1 = hash2d(c + 9, r + 3, 41);
        const k = 0.85 + h1 * 0.3;
        a.fillStyle = `rgb(${Math.min(255, Math.floor(baseRgb[0] * k))},${Math.min(255, Math.floor(baseRgb[1] * k))},${Math.min(255, Math.floor(baseRgb[2] * k))})`;
        a.fillRect(c * cw + shift + 1.5, r * rh + 1.5, cw - 3, rh - 3);
        const bv = 165 + Math.floor(h1 * 70);
        b.fillStyle = `rgb(${bv},${bv},${bv})`;
        b.fillRect(c * cw + shift + 1.5, r * rh + 1.5, cw - 3, rh - 3);
      }
    }
  });
}

/** Crisp 256x256 dark blue-slate pitched roof shingle PBR map. */
function createSlateRoofMaps(aniso: number): PbrMapPair {
  return makeCanvasPair(256, 3, 3, aniso, (a, b, s) => {
    a.fillStyle = "#19212e";
    a.fillRect(0, 0, s, s);
    b.fillStyle = "#303030";
    b.fillRect(0, 0, s, s);
    const rows = 16;
    const cols = 12;
    const rw = s / cols;
    const rh = s / rows;
    for (let r = 0; r < rows; r++) {
      const shift = (r % 2) * (rw * 0.5);
      for (let c = -1; c <= cols; c++) {
        const x = c * rw + shift;
        const y = r * rh;
        const h1 = hash2d(c + 3, r + 7, 73);
        const cr = 34 + Math.floor(h1 * 24);
        const cg = 44 + Math.floor(h1 * 28);
        const cb = 58 + Math.floor(h1 * 34);
        a.fillStyle = `rgb(${cr},${cg},${cb})`;
        a.fillRect(x + 1, y + 1, rw - 2, rh - 2);
        a.fillStyle = "rgba(180,210,245,0.15)";
        a.fillRect(x + 1, y + 1, rw - 2, 2);
        a.fillStyle = "rgba(6,10,16,0.52)";
        a.fillRect(x, y + rh - 2, rw, 2);
        const bv = 135 + Math.floor(h1 * 90);
        b.fillStyle = `rgb(${bv},${bv},${bv})`;
        b.fillRect(x + 1, y + 1, rw - 2, rh - 3);
      }
    }
  });
}

/** Crisp 512x512 ribbed cyberpunk/industrial steel cladding with structural seams & lit micro-window slits. */
function createCyberPanelMaps(aniso: number): PbrMapPair {
  return makeCanvasPair(512, 1, 2, aniso, (a, b, s) => {
    a.fillStyle = "#222a36";
    a.fillRect(0, 0, s, s);
    b.fillStyle = "#686868";
    b.fillRect(0, 0, s, s);
    // Vertical structural steel ribs & plate seams
    for (let x = 0; x < s; x += 64) {
      a.fillStyle = "#141a24";
      a.fillRect(x, 0, 5, s);
      a.fillStyle = "#364356";
      a.fillRect(x + 5, 0, 4, s);
      b.fillStyle = "#222222";
      b.fillRect(x, 0, 5, s);
      b.fillStyle = "#d4d4d4";
      b.fillRect(x + 5, 0, 5, s);
    }
    // Horizontal floor-deck girders + recessed lit micro-window slits
    for (let y = 0; y < s; y += 32) {
      a.fillStyle = "#161d27";
      a.fillRect(0, y, s, 4);
      a.fillStyle = "#2f3b4d";
      a.fillRect(0, y + 4, s, 3);
      b.fillStyle = "#282828";
      b.fillRect(0, y, s, 4);
      b.fillStyle = "#bcbcbc";
      b.fillRect(0, y + 4, s, 3);
      for (let x = 12; x < s - 12; x += 32) {
        const roll = hash2d(x, y, 89);
        if (roll > 0.42) {
          a.fillStyle = roll > 0.8 ? "#5eead4" : roll > 0.64 ? "#fbbf24" : "#38bdf8";
          a.fillRect(x, y + 13, 18, 6);
          b.fillStyle = "#1e1e1e";
          b.fillRect(x, y + 13, 18, 6);
        } else {
          a.fillStyle = "#121822";
          a.fillRect(x, y + 12, 18, 8);
          b.fillStyle = "#383838";
          b.fillRect(x, y + 12, 18, 8);
        }
      }
    }
  });
}

/** Lightweight instant-paint bark fallback (replaced async by CC0 Poly Haven pine_bark PBR). */
function createBarkMaps(aniso: number): PbrMapPair {
  return makeCanvasPair(128, 2, 3, aniso, (a, b, s) => {
    a.fillStyle = "#6c5744"; a.fillRect(0, 0, s, s);
    b.fillStyle = "#707070"; b.fillRect(0, 0, s, s);
    for (let i = 0; i < 72; i++) {
      const x = hash2d(i, 1, 97) * s, w = 2 + hash2d(i, 2, 97) * 4, v = 60 + Math.floor(hash2d(i, 3, 97) * 100);
      a.fillStyle = `rgb(${v + 16},${v + 4},${v - 10})`; a.fillRect(x, 0, w, s);
      b.fillStyle = `rgb(${v + 40},${v + 40},${v + 40})`; b.fillRect(x, 0, w, s);
    }
  });
}

/** Crisp 256x256 dense overlapping conifer-needle & leaf-cluster PBR map. */
function createFoliageMaps(aniso: number): PbrMapPair {
  return makeCanvasPair(256, 3, 3, aniso, (a, b, s) => {
    a.fillStyle = "#8a9a86";
    a.fillRect(0, 0, s, s);
    b.fillStyle = "#505050";
    b.fillRect(0, 0, s, s);
    for (let i = 0; i < 1800; i++) {
      const x = hash2d(i, 1, 107) * s;
      const y = hash2d(i, 2, 107) * s;
      const len = 7 + hash2d(i, 3, 107) * 14;
      const ang = hash2d(i, 4, 107) * Math.PI * 2;
      const k = hash2d(i, 5, 107);
      const v = Math.floor(82 + k * 158);
      a.strokeStyle = `rgba(${v - 18},${Math.min(255, v + 14)},${v - 22},0.85)`;
      a.lineWidth = 1.6 + k * 1.4;
      a.beginPath(); a.moveTo(x, y); a.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len); a.stroke();
      const bv = Math.floor(70 + k * 180);
      b.strokeStyle = `rgba(${bv},${bv},${bv},0.85)`;
      b.lineWidth = 1.8;
      b.beginPath(); b.moveTo(x, y); b.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len); b.stroke();
    }
  });
}

/** Merges multiple non-indexed/indexed BufferGeometries (with position, normal, uv, optional color) into one. */
function mergeGeos(geos: BufferGeometry[]): BufferGeometry {
  const nonIndexed = geos.map((g) => (g.index ? g.toNonIndexed() : g));
  let totalVerts = 0;
  let hasColor = false;
  for (const g of nonIndexed) {
    totalVerts += g.attributes.position.count;
    if (g.attributes.color) hasColor = true;
  }
  const pos = new Float32Array(totalVerts * 3);
  const norm = new Float32Array(totalVerts * 3);
  const uv = new Float32Array(totalVerts * 2);
  const col = hasColor ? new Float32Array(totalVerts * 3) : null;
  let off = 0;
  for (const g of nonIndexed) {
    const p = g.attributes.position;
    const n = g.attributes.normal;
    const u = g.attributes.uv;
    const c = g.attributes.color;
    const cnt = p.count;
    for (let i = 0; i < cnt; i++) {
      const i3 = (off + i) * 3;
      const i2 = (off + i) * 2;
      pos[i3] = p.getX(i); pos[i3 + 1] = p.getY(i); pos[i3 + 2] = p.getZ(i);
      if (n) { norm[i3] = n.getX(i); norm[i3 + 1] = n.getY(i); norm[i3 + 2] = n.getZ(i); }
      else { norm[i3 + 1] = 1; }
      if (u) { uv[i2] = u.getX(i); uv[i2 + 1] = u.getY(i); }
      if (col) {
        if (c) { col[i3] = c.getX(i); col[i3 + 1] = c.getY(i); col[i3 + 2] = c.getZ(i); }
        else { col[i3] = col[i3 + 1] = col[i3 + 2] = 1; }
      }
    }
    off += cnt;
    g.dispose();
  }
  const out = new BufferGeometry();
  out.setAttribute("position", new Float32BufferAttribute(pos, 3));
  out.setAttribute("normal", new Float32BufferAttribute(norm, 3));
  out.setAttribute("uv", new Float32BufferAttribute(uv, 2));
  if (col) out.setAttribute("color", new Float32BufferAttribute(col, 3));
  return out;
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

/** Builds a gnarled tree trunk with flared exposed root buttresses. */
function createFlaredTrunkGeo(height = 1.45, low = false): BufferGeometry {
  const geo = new CylinderGeometry(0.08, 0.24, height, low ? 5 : 8, low ? 1 : 4, false);
  geo.translate(0, height * 0.46, 0);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const vx = pos.getX(i);
    const vy = pos.getY(i);
    const vz = pos.getZ(i);
    const ang = Math.atan2(vz, vx);
    const tY = Math.max(0, Math.min(1, vy / height));
    const rootFlare = tY < 0.35 ? 1 + (1 - tY / 0.35) * (0.42 + 0.32 * Math.sin(ang * 5)) : 1;
    const bendX = Math.sin(tY * 2.4) * 0.05;
    pos.setXYZ(i, vx * rootFlare + bendX, vy, vz * rootFlare);
  }
  geo.computeVertexNormals();
  return geo;
}

/** Builds an organically serrated, drooping conifer frond tier with inner-canopy AO to sunlit-tip vertex colors (ZERO smooth cones). */
function createSerratedBoughGeo(rBottom: number, rTop: number, h: number, seed: number, tierNorm: number, low = false): BufferGeometry {
  const geo = new CylinderGeometry(rTop, rBottom, h, low ? 6 : 18, low ? 1 : 4, false);
  const pos = geo.attributes.position;
  const colors = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i++) {
    const vx = pos.getX(i);
    const vy = pos.getY(i);
    const vz = pos.getZ(i);
    const rad = Math.hypot(vx, vz);
    const tY = (vy + h * 0.5) / h; // 0 bottom .. 1 top
    let nx = vx;
    let ny = vy;
    let nz = vz;
    let radialFactor = 0.5;
    if (rad > 0.03) {
      const ang = Math.atan2(vz, vx);
      // Strong alternating serrated branch spokes (7 primary + 11 secondary)
      const spoke = 0.68 + 0.38 * Math.sin(ang * 7.0 + seed) * (1 - tY * 0.45) + 0.22 * Math.cos(ang * 11.0 - seed * 1.9);
      const droop = (1 - tY) * (-0.28 + 0.22 * Math.sin(ang * 7.0 + seed));
      nx = vx * spoke;
      ny = vy + droop;
      nz = vz * spoke;
      radialFactor = Math.min(1, (rad * spoke) / Math.max(0.1, rBottom));
    }
    pos.setXYZ(i, nx, ny, nz);
    // Inner-canopy AO (dark underside near trunk) -> bright sunlit outer upper tips
    const shade = 0.34 + tY * 0.36 + radialFactor * 0.26 + tierNorm * 0.24;
    colors[i * 3] = Math.min(1.25, shade * 0.88);
    colors[i * 3 + 1] = Math.min(1.3, shade * 1.06);
    colors[i * 3 + 2] = Math.min(1.15, shade * 0.82);
  }
  geo.setAttribute("color", new Float32BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  return geo;
}

/** Builds a merged 5-tier serrated northern pine canopy (single InstancedMesh draw call per tint!). */
function createPineCanopyGeo(seed: number, low = false): BufferGeometry {
  const tiers: BufferGeometry[] = low
    ? [
        createSerratedBoughGeo(1.06, 0.26, 1.35, seed + 0.4, 0.0, true),
        createSerratedBoughGeo(0.76, 0.18, 1.25, seed + 2.4, 0.5, true),
        createSerratedBoughGeo(0.46, 0.02, 1.15, seed + 4.9, 1.0, true),
      ]
    : [
        createSerratedBoughGeo(1.06, 0.30, 1.18, seed + 0.4, 0.0),
        createSerratedBoughGeo(0.88, 0.24, 1.12, seed + 1.9, 0.25),
        createSerratedBoughGeo(0.68, 0.18, 1.02, seed + 3.4, 0.5),
        createSerratedBoughGeo(0.48, 0.12, 0.92, seed + 4.9, 0.75),
        createSerratedBoughGeo(0.28, 0.02, 0.84, seed + 6.3, 1.0),
      ];
  const ys = low ? [1.25, 2.25, 3.15] : [1.18, 1.82, 2.44, 3.00, 3.52];
  for (let i = 0; i < tiers.length; i++) tiers[i].translate(0, ys[i], 0);
  return mergeGeos(tiers);
}

/** Builds a gnarled forked broadleaf oak/linden trunk with exposed roots. */
function createOakTrunkGeo(low = false): BufferGeometry {
  const main = createFlaredTrunkGeo(1.55, low);
  if (low) return main;
  const b1 = new CylinderGeometry(0.05, 0.11, 0.95, 6);
  b1.rotateZ(0.55);
  b1.translate(-0.28, 1.48, 0.12);
  const b2 = new CylinderGeometry(0.05, 0.1, 0.9, 6);
  b2.rotateZ(-0.52);
  b2.rotateY(0.7);
  b2.translate(0.26, 1.52, -0.14);
  const b3 = new CylinderGeometry(0.04, 0.09, 0.85, 6);
  b3.rotateX(0.48);
  b3.translate(0.05, 1.55, 0.28);
  return mergeGeos([main, b1, b2, b3]);
}

/** Builds a lush multi-sub-cluster Westphalian broadleaf oak/linden crown with inner-canopy AO. */
function createOakCrownGeo(seed: number, low = false): BufferGeometry {
  const specs: Array<[number, number, number, number, number]> = low
    ? [
        [0.0, 2.38, 0.0, 0.88, 0.88],
        [-0.56, 1.98, 0.32, 0.66, 0.76],
        [0.54, 2.00, -0.28, 0.66, 0.76],
      ]
    : [
        [0.0, 2.35, 0.0, 0.78, 0.88],
        [-0.58, 1.98, 0.34, 0.62, 0.76],
        [0.56, 2.02, -0.28, 0.64, 0.78],
        [0.24, 1.92, 0.56, 0.56, 0.72],
        [-0.36, 2.08, -0.52, 0.58, 0.74],
        [0.64, 1.72, 0.24, 0.48, 0.64],
        [-0.64, 1.74, -0.18, 0.46, 0.64],
        [0.06, 2.74, -0.06, 0.52, 0.72],
      ];
  const clusters: BufferGeometry[] = [];
  for (let c = 0; c < specs.length; c++) {
    const [cx, cy, cz, rx, sy] = specs[c];
    const g = new IcosahedronGeometry(rx, low ? 0 : 1);
    const p = g.attributes.position;
    const cols = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) {
      const vx = p.getX(i);
      const vy = p.getY(i);
      const vz = p.getZ(i);
      const n = 0.82 + 0.32 * Math.sin(vx * 4.2 + seed + c) * Math.cos(vz * 3.8 - c * 1.4);
      const px = vx * n + cx;
      const py = vy * n * sy + cy;
      const pz = vz * n + cz;
      p.setXYZ(i, px, py, pz);
      const hNorm = Math.max(0, Math.min(1, (py - 1.35) / 1.75));
      const shade = 0.36 + hNorm * 0.84;
      cols[i * 3] = Math.min(1.25, shade * 0.94);
      cols[i * 3 + 1] = Math.min(1.32, shade * 1.08);
      cols[i * 3 + 2] = Math.min(1.1, shade * 0.78);
    }
    g.setAttribute("color", new Float32BufferAttribute(cols, 3));
    g.computeVertexNormals();
    clusters.push(g);
  }
  return mergeGeos(clusters);
}

/** Builds a crisp 9-blade radiating 3D grass/heather tuft with dark root AO to sunlit tip gradient. */
function createGrassTuftGeo(low = false): BufferGeometry {
  const pos: number[] = [];
  const norm: number[] = [];
  const uv: number[] = [];
  const col: number[] = [];
  const bladeCount = low ? 4 : 9;
  for (let b = 0; b < bladeCount; b++) {
    const ang = (b / bladeCount) * Math.PI * 2 + (b % 3) * 0.22;
    const ca = Math.cos(ang);
    const sa = Math.sin(ang);
    const px = -sa;
    const pz = ca;
    const ox = ca * (0.04 + (b % 3) * 0.045);
    const oz = sa * (0.04 + (b % 3) * 0.045);
    const h = 0.34 + (b % 4) * 0.09;
    const w = 0.068;
    const lean = 0.14 + (b % 3) * 0.06;
    const x0 = ox - px * w; const z0 = oz - pz * w;
    const x1 = ox + px * w; const z1 = oz + pz * w;
    const xm0 = ox + ca * lean * 0.45 - px * (w * 0.55); const zm0 = oz + sa * lean * 0.45 - pz * (w * 0.55);
    const xm1 = ox + ca * lean * 0.45 + px * (w * 0.55); const zm1 = oz + sa * lean * 0.45 + pz * (w * 0.55);
    const xt = ox + ca * lean; const zt = oz + sa * lean;
    const ym = h * 0.54;
    // Two triangles for lower blade + 1 triangle for tapered tip
    const pushV = (x: number, y: number, z: number, u: number, v: number, cr: number, cg: number, cb: number) => {
      pos.push(x, y, z);
      norm.push(ca * 0.35, 0.92, sa * 0.35);
      uv.push(u, v);
      col.push(cr, cg, cb);
    };
    const r0 = 0.16, g0 = 0.24, b0 = 0.13;
    const rm = 0.44, gm = 0.60, bm = 0.33;
    const rt = 0.74, gt = 0.88, bt = 0.52;
    pushV(x0, 0, z0, 0, 0, r0, g0, b0);
    pushV(x1, 0, z1, 1, 0, r0, g0, b0);
    pushV(xm1, ym, zm1, 0.8, 0.55, rm, gm, bm);
    pushV(x0, 0, z0, 0, 0, r0, g0, b0);
    pushV(xm1, ym, zm1, 0.8, 0.55, rm, gm, bm);
    pushV(xm0, ym, zm0, 0.2, 0.55, rm, gm, bm);
    pushV(xm0, ym, zm0, 0.2, 0.55, rm, gm, bm);
    pushV(xm1, ym, zm1, 0.8, 0.55, rm, gm, bm);
    pushV(xt, h, zt, 0.5, 1, rt, gt, bt);
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new Float32BufferAttribute(pos, 3));
  g.setAttribute("normal", new Float32BufferAttribute(norm, 3));
  g.setAttribute("uv", new Float32BufferAttribute(uv, 2));
  g.setAttribute("color", new Float32BufferAttribute(col, 3));
  return g;
}

/** Builds an L-shaped broken masonry ruin corner with jagged parapet & rubble plinth (ZERO plain brown cubes). */
function createRuinWallGeo(): BufferGeometry {
  const parts: BufferGeometry[] = [];
  const addPart = (w: number, h: number, d: number, x: number, y: number, z: number, rz = 0) => {
    const b = new BoxGeometry(w, h, d);
    if (rz) b.rotateZ(rz);
    b.translate(x, y, z);
    parts.push(b);
  };
  // Heavy foundation rubble skirt
  addPart(1.18, 0.18, 1.08, 0, 0.09, 0);
  // Broken corner walls (L-shape with stepped crumbled top)
  addPart(0.96, 0.92, 0.20, 0.02, 0.55, -0.36);
  addPart(0.46, 0.36, 0.20, -0.22, 1.18, -0.36);
  addPart(0.22, 0.78, 0.94, -0.38, 0.48, 0.04);
  addPart(0.22, 0.34, 0.42, -0.38, 1.02, -0.18);
  // Collapsed stone block rubble pile inside corner
  addPart(0.32, 0.22, 0.28, 0.18, 0.24, 0.16, 0.24);
  addPart(0.26, 0.18, 0.24, -0.05, 0.22, 0.22, -0.18);
  return mergeGeos(parts);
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
  private lastRenderTs = 0;
  private elapsed = 0;
  private cfg: QualityConfig;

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
  private terrainMat: MeshStandardMaterial;
  private terrainGeo: PlaneGeometry;
  private outerSkirtMesh: Mesh;
  private skirtMat: MeshStandardMaterial;
  private waterMesh: Mesh;
  private waterMat: MeshStandardMaterial;
  private waterNormalTex: ReturnType<typeof loadRepeatTex> | null = null;
  private motes: Points;
  private moteMat: PointsMaterial;
  private moteBaseY: Float32Array;

  private worldContentGroup = new Group();
  private envPropsGroup = new Group();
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
  private sandstoneMat: MeshStandardMaterial;
  private sandstoneWarmMat: MeshStandardMaterial;
  private sandstonePaleMat: MeshStandardMaterial;
  private ruinSandstoneMat: MeshStandardMaterial;
  private cobbleMat: MeshStandardMaterial;
  private cc0GrassLoaded = false;
  private cc0BarkLoaded = false;
  private envGlbTemplates: { boulder: Group | null; trunk: Group | null; lantern: Group | null } = {
    boulder: null,
    trunk: null,
    lantern: null,
  };
  private lanternCoreGeo = new SphereGeometry(0.08, 8, 8);
  private lampPostGeo = new CylinderGeometry(0.032, 0.06, 1.18, 6);
  private lampBaseGeo = new CylinderGeometry(0.10, 0.14, 0.12, 8);
  private glbBoulderSpots: Array<{ x: number; y: number; z: number; scale: number; rotY: number; tiltX: number; tiltZ: number }> = [];
  private glbTrunkSpots: Array<{ x: number; y: number; z: number; scale: number; rotY: number }> = [];
  private glbLanternSpots: Array<{ x: number; y: number; z: number; rotY: number }> = [];
  private slateRoofMat: MeshStandardMaterial;
  private copperMat: MeshStandardMaterial;
  private cyberPanelMat: MeshStandardMaterial;
  private ironMat: MeshStandardMaterial;
  private slateMat: MeshStandardMaterial;
  private brassMat: MeshStandardMaterial;
  private barkMat: MeshStandardMaterial;
  private emberMat: MeshStandardMaterial;
  private pineMats: MeshStandardMaterial[];
  private oakMats: MeshStandardMaterial[];
  private grassMat: MeshStandardMaterial;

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

    this.cfg = getQualityConfigFromGfx(this.quality);
    this.handle = createKronmarkRenderer(this.canvas, this.quality);
    const renderer = this.handle.renderer;
    renderer.toneMappingExposure = this.cfg.useEnvIbl ? 1.28 : 1.36;

    this.scene = new Scene();
    this.scene.background = new Color(0x0a0f1c);
    this.scene.fog = new FogExp2(0x0d1322, 0.0066);
    if (this.cfg.useEnvIbl) {
      this.scene.environment = getGrimdarkEnvMap(renderer);
      applyNightSkyEnvironment(this.scene, renderer);
    }
    this.skyBgTex = this.scene.background;

    this.camera = new PerspectiveCamera(42, 16 / 9, 0.5, 360);

    // Zone-driven atmospheric lighting
    this.hemiLight = new HemisphereLight(
      this.zone.hemiSky,
      this.zone.hemiGround,
      this.zone.hemiIntensity * (this.cfg.useEnvIbl ? 1 : 1.28)
    );
    this.scene.add(this.hemiLight);

    this.keyLight = new DirectionalLight(0xf6dca8, this.cfg.useEnvIbl ? 3.15 : 3.45);
    this.keyLight.castShadow = this.cfg.shadows;
    if (this.cfg.shadows) {
      this.keyLight.shadow.mapSize.set(this.cfg.shadowMapSize, this.cfg.shadowMapSize);
    }
    this.keyLight.shadow.camera.near = 4;
    this.keyLight.shadow.camera.far = 150;
    const d = 50;
    this.keyLight.shadow.camera.left = -d;
    this.keyLight.shadow.camera.right = d;
    this.keyLight.shadow.camera.top = d;
    this.keyLight.shadow.camera.bottom = -d;
    this.keyLight.shadow.bias = -0.0004;
    this.keyLight.shadow.normalBias = 0.032;
    this.scene.add(this.keyLight);
    this.scene.add(this.keyLight.target);

    this.rimLight = new DirectionalLight(this.zone.rimColor, this.zone.rimIntensity);
    this.rimLight.position.set(-38, 22, -34);
    this.scene.add(this.rimLight);

    this.heroLight = new PointLight(0xf6c96e, 2.4, 14, 1.6);
    this.scene.add(this.heroLight);

    const usePbr = this.cfg.usePbrMaps;
    const aniso = Math.min(this.cfg.anisotropy, renderer.capabilities.getMaxAnisotropy() || 4);
    const terrainPbr = usePbr ? createTerrainDetailMaps(aniso) : null;
    const cobblePbr = usePbr ? createMasonryFallbackMaps(aniso, 3, 3, 8, 6, [132, 138, 146], "#2b2f36") : null;
    const sandstonePbr = usePbr ? createMasonryFallbackMaps(aniso, 2, 2, 6, 4, [204, 185, 150], "#5c5142") : null;
    const slateRoofPbr = usePbr ? createSlateRoofMaps(aniso) : null;
    const cyberPbr = usePbr ? createCyberPanelMaps(aniso) : null;
    const barkPbr = usePbr ? createBarkMaps(aniso) : null;
    const foliagePbr = usePbr ? createFoliageMaps(aniso) : null;
    const rockDiff = usePbr ? loadRepeatTex("/game/3d/textures/rock_diff.webp", 2, 2, true, aniso) : undefined;
    const rockNor = usePbr ? loadRepeatTex("/game/3d/textures/rock_nor.webp", 2, 2, false, aniso) : undefined;
    const rockArm = usePbr ? loadRepeatTex("/game/3d/textures/rock_arm.webp", 2, 2, false, aniso) : undefined;

    this.rockMat = new MeshStandardMaterial({
      ...(usePbr ? { map: rockDiff, normalMap: rockNor, normalScale: new Vector2(1.75, 1.75), roughnessMap: rockArm } : {}),
      roughness: 0.88, metalness: 0.14, color: new Color(usePbr ? 0x798290 : 0x3b4250),
    });
    this.stoneMat = new MeshStandardMaterial({
      ...(usePbr ? { map: rockDiff, normalMap: rockNor, normalScale: new Vector2(1.3, 1.3), roughnessMap: rockArm } : {}),
      roughness: 0.8, metalness: 0.18, color: new Color(usePbr ? 0x9aa2ae : 0x525a68),
    });
    this.sandstoneMat = new MeshStandardMaterial({
      ...(sandstonePbr ? { map: sandstonePbr.map, bumpMap: sandstonePbr.bumpMap, bumpScale: 0.18 } : {}),
      roughness: 0.82, metalness: 0.05, color: new Color(usePbr ? 0xd6c7aa : 0x9a8c72),
    });
    this.sandstoneWarmMat = new MeshStandardMaterial({
      ...(sandstonePbr ? { map: sandstonePbr.map, bumpMap: sandstonePbr.bumpMap, bumpScale: 0.18 } : {}),
      roughness: 0.84, metalness: 0.05, color: new Color(usePbr ? 0xc7b390 : 0x8e7c5f),
    });
    this.sandstonePaleMat = new MeshStandardMaterial({
      ...(sandstonePbr ? { map: sandstonePbr.map, bumpMap: sandstonePbr.bumpMap, bumpScale: 0.16 } : {}),
      roughness: 0.80, metalness: 0.05, color: new Color(usePbr ? 0xe2d5bc : 0xa89b84),
    });
    this.ruinSandstoneMat = new MeshStandardMaterial({
      ...(sandstonePbr ? { map: sandstonePbr.map, bumpMap: sandstonePbr.bumpMap, bumpScale: 0.22 } : {}),
      roughness: 0.90, metalness: 0.06, color: new Color(usePbr ? 0x7e776c : 0x5e5850),
    });
    this.cobbleMat = new MeshStandardMaterial({
      ...(cobblePbr ? { map: cobblePbr.map, bumpMap: cobblePbr.bumpMap, bumpScale: 0.24 } : {}),
      roughness: 0.78, metalness: 0.08, color: new Color(usePbr ? 0xc2cad6 : 0x535a68),
    });
    this.slateRoofMat = new MeshStandardMaterial({
      ...(slateRoofPbr ? { map: slateRoofPbr.map, bumpMap: slateRoofPbr.bumpMap, bumpScale: 0.16 } : {}),
      roughness: 0.56, metalness: 0.28, color: new Color(usePbr ? 0xd0dce8 : 0x3b485a),
    });
    this.copperMat = new MeshStandardMaterial({
      color: new Color(0x3b7668), roughness: 0.44, metalness: 0.58,
    });
    this.cyberPanelMat = new MeshStandardMaterial({
      ...(cyberPbr ? { map: cyberPbr.map, bumpMap: cyberPbr.bumpMap, bumpScale: 0.22 } : {}),
      roughness: 0.42, metalness: 0.68, color: new Color(usePbr ? 0xdce6f2 : 0x45546a),
    });
    this.ironMat = new MeshStandardMaterial({
      color: new Color(0x2a3340), roughness: 0.36, metalness: 0.82, envMapIntensity: 1.5,
    });
    this.slateMat = new MeshStandardMaterial({
      color: new Color(0x222c3c), roughness: 0.54, metalness: 0.4,
    });
    this.brassMat = new MeshStandardMaterial({
      color: new Color(0xd4a44a), roughness: 0.32, metalness: 0.86, emissive: new Color(0x2a1b05), emissiveIntensity: 0.5,
    });
    this.barkMat = new MeshStandardMaterial({
      ...(barkPbr ? { map: barkPbr.map, bumpMap: barkPbr.bumpMap, bumpScale: 0.24 } : {}),
      color: new Color(0x6e543e), roughness: 0.92, metalness: 0.04,
    });
    this.emberMat = new MeshStandardMaterial({
      color: new Color(0xffb347), emissive: new Color(0xff6b12), emissiveIntensity: 2.8, roughness: 0.2,
    });
    const fMap = foliagePbr ? { map: foliagePbr.map, bumpMap: foliagePbr.bumpMap, bumpScale: 0.22 } : {};
    this.pineMats = [
      new MeshStandardMaterial({ ...fMap, color: new Color(0x244632), roughness: 0.84, metalness: 0.04, vertexColors: true }),
      new MeshStandardMaterial({ ...fMap, color: new Color(0x2d543a), roughness: 0.82, metalness: 0.05, vertexColors: true }),
      new MeshStandardMaterial({ ...fMap, color: new Color(0x213d34), roughness: 0.84, metalness: 0.05, vertexColors: true }),
    ];
    this.oakMats = [
      new MeshStandardMaterial({ ...fMap, color: new Color(0x3a6432), roughness: 0.82, metalness: 0.04, vertexColors: true }),
      new MeshStandardMaterial({ ...fMap, color: new Color(0x4b7438), roughness: 0.8, metalness: 0.04, vertexColors: true }),
    ];
    this.grassMat = new MeshStandardMaterial({
      color: new Color(0xffffff), roughness: 0.78, metalness: 0.04, side: DoubleSide, vertexColors: true,
    });

    // Continuous sculpted heightfield terrain with crisp procedural micro-detail PBR
    const windowWorld = WINDOW_TILES * OVERWORLD_TILE_SIZE;
    const terrainSegs = usePbr ? TERRAIN_SEGS : Math.min(48, TERRAIN_SEGS);
    this.terrainGeo = new PlaneGeometry(windowWorld, windowWorld, terrainSegs, terrainSegs);
    this.terrainGeo.rotateX(-Math.PI / 2);
    const vCount = this.terrainGeo.attributes.position.count;
    this.terrainGeo.setAttribute("color", new Float32BufferAttribute(new Float32Array(vCount * 3), 3));
    this.terrainMat = new MeshStandardMaterial({
      ...(terrainPbr ? { map: terrainPbr.map, bumpMap: terrainPbr.bumpMap, bumpScale: 0.48 } : {}),
      roughness: 0.88, metalness: 0.04, vertexColors: true,
    });
    this.terrainMesh = new Mesh(this.terrainGeo, this.terrainMat);
    this.terrainMesh.receiveShadow = this.cfg.shadows;
    this.scene.add(this.terrainMesh);

    // Vast outer rolling mountain skirt (eliminates any black void)
    const skirtSegs = usePbr ? 48 : 18;
    const skirtGeo = new PlaneGeometry(360, 360, skirtSegs, skirtSegs);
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
    this.skirtMat = new MeshStandardMaterial({ ...(usePbr ? { map: rockDiff, normalMap: rockNor } : {}), color: new Color(this.zone.skirtColor), roughness: 0.95 });
    this.outerSkirtMesh = new Mesh(skirtGeo, this.skirtMat);
    this.outerSkirtMesh.position.y = -0.35;
    this.scene.add(this.outerSkirtMesh);

    // Shimmering dark twilight specular water plane
    this.waterNormalTex = usePbr ? loadRepeatTex("/game/3d/textures/ground_nor.webp", 28, 28, false) : null;
    const waterGeo = new PlaneGeometry(300, 300, 1, 1);
    waterGeo.rotateX(-Math.PI / 2);
    this.waterMat = new MeshStandardMaterial({
      color: new Color(this.zone.waterColor),
      ...(this.waterNormalTex ? { normalMap: this.waterNormalTex, normalScale: new Vector2(0.5, 0.5) } : {}),
      roughness: 0.18, metalness: 0.65, transparent: true, opacity: this.zone.waterOpacity, envMapIntensity: 1.5,
    });
    this.waterMesh = new Mesh(waterGeo, this.waterMat);
    this.waterMesh.position.y = SEA_LEVEL;
    this.waterMesh.receiveShadow = true;
    this.scene.add(this.waterMesh);

    // Subtle atmospheric twilight embers/spores
    const moteCount = Math.max(16, Math.round(72 * this.cfg.particleScale));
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
    this.scene.add(this.envPropsGroup);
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
    if (this.cfg.usePbrMaps || this.cfg.useEnvIbl || this.cfg.useEnvGlbs) {
      this.loadCc0EnvironmentAssets(renderer, aniso);
    }
    this.lastTs = performance.now();
    this.loop(this.lastTs);
  }

  /** Async upgrade: Real CC0 Poly Haven Twilight HDRI IBL, photographic PBR maps, and sculpted GLB props. */
  private loadCc0EnvironmentAssets(renderer: KronmarkRendererHandle["renderer"], aniso: number) {
    // 1. Real Twilight HDRI IBL
    loadTwilightEnvironment(renderer).then((envTex) => {
      if (this.disposed || !envTex) return;
      this.scene.environment = envTex;
      this.scene.environmentIntensity = 0.9;
    });

    const applyPbr = (mat: MeshStandardMaterial, pbr: Cc0PbrTextures, nx: number, ny = nx, roughness?: number) => {
      mat.map = pbr.map;
      mat.normalMap = pbr.normalMap;
      mat.normalScale.set(nx, ny);
      mat.roughnessMap = pbr.roughnessMap;
      mat.bumpMap = null;
      if (roughness !== undefined) mat.roughness = roughness;
      mat.needsUpdate = true;
    };

    // 2. Real Photographic CC0 PBR Texture Sets (parallel)
    Promise.all([
      loadCc0PbrSet("forest_grass", { repeatX: 40, repeatY: 40, anisotropy: aniso }),
      loadCc0PbrSet("cobblestone", { repeatX: 3, repeatY: 3, anisotropy: aniso }),
      loadCc0PbrSet("sandstone", { repeatX: 2, repeatY: 2, anisotropy: aniso }),
      loadCc0PbrSet("pine_bark", { repeatX: 2, repeatY: 3, anisotropy: aniso }),
      loadCc0PbrSet("basalt_cliff", { repeatX: 2, repeatY: 2, anisotropy: aniso }),
      loadCc0PbrSet("basalt_cliff", { repeatX: 12, repeatY: 12, anisotropy: aniso }),
    ]).then(([grassPbr, cobblePbr, sandstonePbr, barkPbr, basaltPbr, skirtBasaltPbr]) => {
      if (this.disposed) return;
      if (grassPbr) {
        applyPbr(this.terrainMat, grassPbr, 1.25, 1.25, 0.92);
        this.cc0GrassLoaded = true;
      }
      if (cobblePbr) {
        applyPbr(this.cobbleMat, cobblePbr, 1.45, 1.45, 0.86);
        this.cobbleMat.color.setHex(0xd8e0ea);
      }
      if (sandstonePbr) {
        applyPbr(this.sandstoneMat, sandstonePbr, 1.35, 1.35, 0.86);
        applyPbr(this.sandstoneWarmMat, sandstonePbr, 1.35, 1.35, 0.88);
        applyPbr(this.sandstonePaleMat, sandstonePbr, 1.25, 1.25, 0.84);
        applyPbr(this.ruinSandstoneMat, sandstonePbr, 1.5, 1.5, 0.92);
      }
      if (barkPbr) {
        applyPbr(this.barkMat, barkPbr, 1.4, 1.4, 0.94);
        this.cc0BarkLoaded = true;
      }
      if (basaltPbr) {
        applyPbr(this.rockMat, basaltPbr, 1.65, 1.65, 0.90);
        applyPbr(this.stoneMat, basaltPbr, 1.3, 1.3, 0.84);
      }
      if (skirtBasaltPbr) {
        applyPbr(this.skirtMat, skirtBasaltPbr, 1.35, 1.35, 0.95);
      }
      this.applyZoneAtmosphere();
    });

    // 3. Real Sculpted CC0 GLB Environment Props (loaded once, cloned deterministically)
    Promise.all([
      loadEnvGlb("boulder_rock", { targetHeight: 1.15, castShadow: true, receiveShadow: true }),
      loadEnvGlb("dead_tree_trunk", { targetHeight: 1.05, castShadow: true, receiveShadow: true }),
      loadEnvGlb("iron_lantern", { targetHeight: 0.48, castShadow: true, receiveShadow: false }),
    ]).then(([boulder, trunk, lantern]) => {
      if (this.disposed) return;
      this.envGlbTemplates = { boulder, trunk, lantern };
      if (boulder) this.glbLoadedCount++;
      if (trunk) this.glbLoadedCount++;
      if (lantern) this.glbLoadedCount++;
      this.populateEnvGlbProps();
    });
  }

  /** Deterministically clones & places sculpted CC0 GLB boulders, fallen trunks, and glowing street lanterns. */
  private populateEnvGlbProps() {
    this.envPropsGroup.clear();
    const { boulder, trunk, lantern } = this.envGlbTemplates;

    if (boulder) {
      for (const sp of this.glbBoulderSpots) {
        const inst = boulder.clone(true);
        inst.position.set(sp.x, sp.y, sp.z);
        inst.rotation.set(sp.tiltX, sp.rotY, sp.tiltZ);
        inst.scale.setScalar(sp.scale);
        this.envPropsGroup.add(inst);
      }
    }

    if (trunk) {
      for (const sp of this.glbTrunkSpots) {
        const inst = trunk.clone(true);
        inst.position.set(sp.x, sp.y, sp.z);
        inst.rotation.set(0, sp.rotY, 0);
        inst.scale.setScalar(sp.scale);
        this.envPropsGroup.add(inst);
      }
    }

    if (lantern) {
      for (const sp of this.glbLanternSpots) {
        const lamp = new Group();
        lamp.position.set(sp.x, sp.y, sp.z);
        lamp.rotation.set(0, sp.rotY, 0);
        const base = new Mesh(this.lampBaseGeo, this.ironMat);
        base.position.y = 0.06;
        const post = new Mesh(this.lampPostGeo, this.ironMat);
        post.position.y = 0.65;
        post.castShadow = true;
        const head = lantern.clone(true);
        head.position.y = 1.22;
        const core = new Mesh(this.lanternCoreGeo, this.emberMat);
        core.position.set(0, 1.44, 0);
        lamp.add(base, post, head, core);
        this.envPropsGroup.add(lamp);
      }
    }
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

  public getStats(): Overworld3DStats & { quality: string; calls: number; triangles: number; textures: number; geometries: number } {
    const info = this.handle.renderer.info;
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
      quality: this.cfg.preset,
      calls: info.render.calls,
      triangles: info.render.triangles,
      textures: info.memory.textures,
      geometries: info.memory.geometries,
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
    if (this.cc0BarkLoaded) this.barkMat.color.multiplyScalar(1.65);
    if (this.cc0GrassLoaded) {
      const lift = z.architecture === "alien" ? 1.32 : 1.52;
      this.terrainMat.color.setRGB(lift, lift, lift);
    } else {
      this.terrainMat.color.setHex(0xffffff);
    }
    this.emberMat.color.setHex(z.emberColor);
    this.emberMat.emissive.setHex(z.emberEmissive);
    for (let i = 0; i < 3; i++) this.pineMats[i].color.setHex(z.pineTints[i]);
    if (z.architecture === "alien") {
      this.oakMats[0].color.setHex(0x4a2264);
      this.oakMats[1].color.setHex(0x1f5c68);
    } else if (z.architecture === "muenster") {
      this.oakMats[0].color.setHex(0x284b25);
      this.oakMats[1].color.setHex(0x375d2d);
    } else {
      this.oakMats[0].color.setHex(0x234221);
      this.oakMats[1].color.setHex(0x305228);
    }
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
      nextState.seen[nextState.turn]?.reduce((a, b) => a + (b ? 1 : 0), 0) ?? 0,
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
      pos.setY(i, this.terrainHeight(wx, wz));
    }
    pos.needsUpdate = true;
    this.terrainGeo.computeVertexNormals();
    const norm = this.terrainGeo.attributes.normal;
    const rockRGB = this.zone.terrainRGB.mountain;
    for (let i = 0; i < pos.count; i++) {
      const wx = cx + pos.getX(i);
      const wz = cz + pos.getZ(i);
      const h = pos.getY(i);
      let [r, g, b] = this.sampleSmoothColor(wx, wz, h);
      // Expose crisp rock strata on steep slopes (AoW4 / Total War terrain clarity)
      const ny = norm ? norm.getY(i) : 1;
      if (ny < 0.88 && h > SEA_LEVEL + 0.1) {
        const slopeT = Math.min(1, (0.88 - ny) / 0.28);
        r = r + (rockRGB[0] - r) * slopeT;
        g = g + (rockRGB[1] - g) * slopeT;
        b = b + (rockRGB[2] - b) * slopeT;
      }
      // Subtle high-frequency macro-patch variation so open meadows never look flat
      const patch = 0.91 + 0.18 * (0.5 + 0.5 * Math.sin(wx * 0.28 + Math.cos(wz * 0.24) * 1.4));
      const seen = this.sampleSmoothSeen(wx, wz);
      const fogMul = (0.28 + 0.72 * seen) * patch;
      col.setXYZ(i, r * fogMul, g * fogMul, b * fogMul + (1 - seen) * 0.032);
    }
    col.needsUpdate = true;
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
    const townWorldPos: Array<[number, number]> = [];
    for (const t of this.state.towns) {
      occupied.add(String(t.x) + "," + String(t.y));
      townWorldPos.push(this.tileToWorld(t.x, t.y));
    }
    for (const m of this.state.mines) occupied.add(String(m.x) + "," + String(m.y));
    for (const s of this.state.sites) occupied.add(String(s.x) + "," + String(s.y));
    for (const c of this.state.chests) occupied.add(String(c.x) + "," + String(c.y));

    const arch = this.zone.architecture;
    const nearTownPlaza = (wx: number, wz: number) => {
      const rSq = arch === "muenster" ? 16.5 : 10.0;
      for (const [tx, tz] of townWorldPos) {
        const dx = wx - tx;
        const dz = wz - tz;
        if (dx * dx + dz * dz < rSq) return true;
      }
      return false;
    };
    const pines: Array<{ x: number; y: number; z: number; scale: number; rot: number; lx: number; lz: number; tint: number }> = [];
    const oaks: Array<{ x: number; y: number; z: number; scale: number; rot: number; lx: number; lz: number; tint: number }> = [];
    const tufts: Array<{ x: number; y: number; z: number; sx: number; sy: number; rot: number; tint: number }> = [];
    const roadSlabs: Array<{ x: number; y: number; z: number; rot: number }> = [];
    const quayBlocks: Array<{ x: number; y: number; z: number; rot: number }> = [];
    const peaks: Array<{ x: number; y: number; z: number; sx: number; sy: number; sz: number; rot: number }> = [];
    const edgeRocks: Array<{ x: number; y: number; z: number; s: number; rot: number }> = [];
    const zoneSpires: Array<{ x: number; y: number; z: number; sx: number; sy: number; sz: number; rot: number; tilt: number }> = [];
    const zoneRuins: Array<{ x: number; y: number; z: number; sx: number; sy: number; sz: number; rot: number }> = [];
    this.glbBoulderSpots = [];
    this.glbTrunkSpots = [];
    this.glbLanternSpots = [];

    for (let gy = minY; gy <= maxY; gy++) {
      for (let gx = minX; gx <= maxX; gx++) {
        const terr = this.sampleTile(gx, gy);
        if (!terr || !this.sampleSeen(gx, gy)) continue;
        const key = String(gx) + "," + String(gy);
        const [wx, wz] = this.tileToWorld(gx, gy);

        // Cobblestone road paving slabs on roads & Muenster roadLinks
        const isRoad = terr === "road" || (arch === "muenster" && this.roadLinks.has(key) && terr !== "water");
        if (isRoad && !occupied.has(key)) {
          const ry = this.terrainHeight(wx, wz);
          if (ry > SEA_LEVEL + 0.08 && !nearTownPlaza(wx, wz)) {
            const horiz = this.sampleTile(gx + 1, gy) === "road" || this.sampleTile(gx - 1, gy) === "road";
            roadSlabs.push({ x: wx, y: ry + 0.02, z: wz, rot: horiz ? Math.PI / 2 : 0 });
          }
        }

        // Aasee stone quay embankments along water edges in Sektor Muenster
        if (arch === "muenster" && terr !== "water" && this.hasNeighborTerrain(gx, gy, "water") && !occupied.has(key)) {
          const dirs: Array<[number, number, number]> = [[1, 0, Math.PI / 2], [-1, 0, Math.PI / 2], [0, 1, 0], [0, -1, 0]];
          for (const [dx, dz, rot] of dirs) {
            if (this.sampleTile(gx + dx, gy + dz) === "water") {
              const qx = wx + dx * OVERWORLD_TILE_SIZE * 0.44;
              const qz = wz + dz * OVERWORLD_TILE_SIZE * 0.44;
              quayBlocks.push({ x: qx, y: SEA_LEVEL + 0.14, z: qz, rot });
            }
          }
        }

        if (occupied.has(key)) continue;

        if (terr === "forest") {
          const dRoll = hash2d(gx, gy, 19);
          if (arch === "muenster" && dRoll < 0.30) {
            // Contrasting decayed/ruined outer stone quarters (L-shaped broken masonry walls + rubble)
            for (let k = 0; k < 2; k++) {
              const rx = wx + (hash2d(gx, gy, 30 + k * 3) - 0.5) * OVERWORLD_TILE_SIZE * 0.72;
              const rz = wz + (hash2d(gx, gy, 31 + k * 3) - 0.5) * OVERWORLD_TILE_SIZE * 0.72;
              const ry = this.terrainHeight(rx, rz);
              if (ry < SEA_LEVEL + 0.12 || nearTownPlaza(rx, rz)) continue;
              zoneRuins.push({
                x: rx, y: ry, z: rz,
                sx: 0.78 + hash2d(gx, gy, 32 + k * 3) * 0.55,
                sy: 0.75 + hash2d(gx, gy, 33 + k * 3) * 0.65,
                sz: 0.78 + hash2d(gx, gy, 34 + k * 3) * 0.55,
                rot: Math.floor(hash2d(gx, gy, 35 + k * 3) * 4) * (Math.PI / 2),
              });
            }
          } else if (arch === "muenster" && dRoll < 0.54) {
            // Multi-tier cyberpunk/industrial skyline towers (NEVER plain black sticks)
            const ry = this.terrainHeight(wx, wz);
            if (ry >= SEA_LEVEL + 0.12 && !nearTownPlaza(wx, wz)) {
              zoneSpires.push({
                x: wx, y: ry, z: wz,
                sx: 0.92 + hash2d(gx, gy, 41) * 0.45,
                sy: 2.8 + hash2d(gx, gy, 42) * 2.5,
                sz: 0.92 + hash2d(gx, gy, 43) * 0.45,
                rot: Math.floor(hash2d(gx, gy, 44) * 4) * (Math.PI / 2),
                tilt: 0,
              });
            }
          } else {
            const count = arch === "muenster" ? 3 : 4 + Math.floor(hash2d(gx, gy, 11) * 3);
            for (let k = 0; k < count; k++) {
              const tx = wx + (hash2d(gx, gy, 20 + k * 4) - 0.5) * OVERWORLD_TILE_SIZE * 0.92;
              const tz = wz + (hash2d(gx, gy, 21 + k * 4) - 0.5) * OVERWORLD_TILE_SIZE * 0.92;
              const ty = this.terrainHeight(tx, tz);
              if (ty < SEA_LEVEL + 0.12 || nearTownPlaza(tx, tz)) continue;
              if (arch === "alien" && k % 3 === 0) {
                zoneSpires.push({
                  x: tx, y: ty - 0.1, z: tz,
                  sx: 0.30 + hash2d(gx, gy, 22 + k * 4) * 0.36,
                  sy: 1.75 + hash2d(gx, gy, 23 + k * 4) * 2.45,
                  sz: 0.30 + hash2d(gx, gy, 24 + k * 4) * 0.36,
                  rot: hash2d(gx, gy, 25 + k * 4) * Math.PI * 2,
                  tilt: (hash2d(gx, gy, 26 + k * 4) - 0.5) * 0.42,
                });
              } else {
                const treeEntry = {
                  x: tx, y: ty - 0.14, z: tz,
                  scale: 0.72 + hash2d(gx, gy, 22 + k * 4) * 0.68,
                  rot: hash2d(gx, gy, 23 + k * 4) * Math.PI * 2,
                  lx: (hash2d(gx, gy, 24 + k * 4) - 0.5) * 0.10,
                  lz: (hash2d(gx, gy, 25 + k * 4) - 0.5) * 0.10,
                  tint: k % 3,
                };
                const speciesRoll = hash2d(gx, gy, 90 + k);
                const oakChance = arch === "muenster" ? 0.58 : arch === "kronmark" ? 0.28 : 0.35;
                if (speciesRoll < oakChance) {
                  oaks.push({ ...treeEntry, tint: k % 2 });
                } else {
                  pines.push(treeEntry);
                }
              }
            }
          }
          // Sculpted weathered fallen tree trunk at forest borders
          if (
            this.glbTrunkSpots.length < 14 &&
            (this.hasNeighborTerrain(gx, gy, "grass") || this.hasNeighborTerrain(gx, gy, "road") || this.hasNeighborTerrain(gx, gy, "sand")) &&
            hash2d(gx, gy, 151) > 0.56
          ) {
            const tx = wx + (hash2d(gx, gy, 152) - 0.5) * OVERWORLD_TILE_SIZE * 0.65;
            const tz = wz + (hash2d(gx, gy, 153) - 0.5) * OVERWORLD_TILE_SIZE * 0.65;
            const ty = this.terrainHeight(tx, tz);
            if (ty > SEA_LEVEL + 0.14 && !nearTownPlaza(tx, tz)) {
              this.glbTrunkSpots.push({
                x: tx, y: ty - 0.06, z: tz,
                scale: 0.75 + hash2d(gx, gy, 154) * 0.55,
                rotY: hash2d(gx, gy, 155) * Math.PI * 2,
              });
            }
          }
          // Understory ferns / grass tufts on forest floor
          for (let k = 0; k < 3; k++) {
            const gx2 = wx + (hash2d(gx, gy, 110 + k * 3) - 0.5) * OVERWORLD_TILE_SIZE * 0.92;
            const gz2 = wz + (hash2d(gx, gy, 111 + k * 3) - 0.5) * OVERWORLD_TILE_SIZE * 0.92;
            const gy2 = this.terrainHeight(gx2, gz2);
            if (gy2 > SEA_LEVEL + 0.12 && !nearTownPlaza(gx2, gz2)) {
              tufts.push({
                x: gx2, y: gy2 - 0.04, z: gz2,
                sx: 0.85 + hash2d(gx, gy, 112 + k * 3) * 0.65,
                sy: 0.80 + hash2d(gx, gy, 113 + k * 3) * 0.65,
                rot: hash2d(gx, gy, 114 + k * 3) * 6.28,
                tint: hash2d(gx, gy, 115 + k * 3),
              });
            }
          }
        } else if (terr === "mountain") {
          if (arch === "muenster" && hash2d(gx, gy, 57) > 0.48) {
            zoneSpires.push({
              x: wx, y: this.terrainHeight(wx, wz) - 0.35, z: wz,
              sx: 1.08, sy: 4.4 + hash2d(gx, gy, 58) * 2.5, sz: 1.08,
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
          // Organic clustered 3D meadow grass & heather patches (skip roadLinks & town plazas)
          if (!isRoad && !nearTownPlaza(wx, wz)) {
            const patchDensity = hash2d(gx, gy, 129);
            const clusters = terr === "grass" ? (patchDensity > 0.32 ? 3 : 1) : 1;
            for (let c = 0; c < clusters; c++) {
              const cx2 = wx + (hash2d(gx, gy, 130 + c * 9) - 0.5) * OVERWORLD_TILE_SIZE * 0.78;
              const cz2 = wz + (hash2d(gx, gy, 131 + c * 9) - 0.5) * OVERWORLD_TILE_SIZE * 0.78;
              const bladesInCluster = terr === "grass" ? 3 : 2;
              for (let k = 0; k < bladesInCluster; k++) {
                const gx2 = cx2 + (hash2d(gx, gy, 132 + c * 9 + k * 3) - 0.5) * 0.78;
                const gz2 = cz2 + (hash2d(gx, gy, 133 + c * 9 + k * 3) - 0.5) * 0.78;
                const gy2 = this.terrainHeight(gx2, gz2);
                if (gy2 > SEA_LEVEL + 0.14 && !nearTownPlaza(gx2, gz2)) {
                  tufts.push({
                    x: gx2, y: gy2 - 0.04, z: gz2,
                    sx: 0.65 + hash2d(gx, gy, 134 + c * 9 + k * 3) * 0.72,
                    sy: (terr === "grass" ? 0.56 : 0.44) + hash2d(gx, gy, 135 + c * 9 + k * 3) * 0.54,
                    rot: hash2d(gx, gy, 136 + c * 9 + k * 3) * 6.28,
                    tint: hash2d(gx, gy, 137 + c * 9 + k * 3),
                  });
                }
              }
            }
          }
          // Natural craggy moss-rock clusters along shorelines, cliffs & forest borders
          const onEdge =
            this.hasNeighborTerrain(gx, gy, "water") ||
            this.hasNeighborTerrain(gx, gy, "mountain") ||
            this.hasNeighborTerrain(gx, gy, "forest");
          if (onEdge && hash2d(gx, gy, 71) > 0.58 && !nearTownPlaza(wx, wz)) {
            const rx = wx + (hash2d(gx, gy, 72) - 0.5) * OVERWORLD_TILE_SIZE * 0.72;
            const rz = wz + (hash2d(gx, gy, 73) - 0.5) * OVERWORLD_TILE_SIZE * 0.72;
            const ry = this.terrainHeight(rx, rz);
            if (ry > SEA_LEVEL + 0.06) {
              const rScale = 0.48 + hash2d(gx, gy, 74) * 0.62;
              const rRot = hash2d(gx, gy, 75) * 6.28;
              if (this.glbBoulderSpots.length < 28 && hash2d(gx, gy, 163) > 0.32) {
                this.glbBoulderSpots.push({
                  x: rx, y: ry - 0.10, z: rz,
                  scale: rScale * 1.15,
                  rotY: rRot,
                  tiltX: (hash2d(gx, gy, 164) - 0.5) * 0.22,
                  tiltZ: (hash2d(gx, gy, 165) - 0.5) * 0.22,
                });
              } else {
                edgeRocks.push({ x: rx, y: ry - 0.14, z: rz, s: rScale, rot: rRot });
              }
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
            const by = this.terrainHeight(bx, bz);
            if (this.glbLanternSpots.length < 22) {
              this.glbLanternSpots.push({ x: bx, y: by - 0.04, z: bz, rotY: hash2d(gx, gy, 171) * Math.PI * 2 });
            } else {
              this.worldContentGroup.add(this.buildWroughtBrazier(bx, by, bz));
            }
          }
        }
      }
    }

    const dummy = new Object3D();
    const thinArr = <T>(arr: T[], scale: number): T[] => {
      if (scale >= 0.99 || arr.length === 0) return arr;
      const step = Math.max(1, Math.round(1 / Math.max(0.05, scale)));
      return arr.filter((_, i) => i % step === 0);
    };
    const activeTufts = thinArr(tufts, this.cfg.grassScale);
    if (this.cfg.treeScale < 0.99) {
      pines.splice(0, pines.length, ...thinArr(pines, this.cfg.treeScale));
      oaks.splice(0, oaks.length, ...thinArr(oaks, this.cfg.treeScale));
    }

    // 0. Instanced 3D Meadow Grass & Heather Tufts (single draw call!)
    if (activeTufts.length > 0) {
      tufts.splice(0, tufts.length, ...activeTufts);
      const tuftGeo = createGrassTuftGeo(!this.cfg.usePbrMaps);
      const mTufts = new InstancedMesh(tuftGeo, this.grassMat, tufts.length);
      mTufts.receiveShadow = true;
      const tmpCol = new Color();
      for (let i = 0; i < tufts.length; i++) {
        const tf = tufts[i];
        dummy.position.set(tf.x, tf.y, tf.z);
        dummy.rotation.set(0, tf.rot, 0);
        dummy.scale.set(tf.sx, tf.sy, tf.sx);
        dummy.updateMatrix();
        mTufts.setMatrixAt(i, dummy.matrix);
        if (arch === "alien") {
          tmpCol.setRGB(0.45 + tf.tint * 0.35, 0.25 + (1 - tf.tint) * 0.45, 0.65 + tf.tint * 0.25);
        } else if (arch === "muenster") {
          tmpCol.setRGB(0.24 + tf.tint * 0.18, 0.40 + tf.tint * 0.18, 0.18 + tf.tint * 0.08);
        } else {
          tmpCol.setRGB(0.22 + tf.tint * 0.18, 0.37 + tf.tint * 0.16, 0.17 + tf.tint * 0.08);
        }
        mTufts.setColorAt(i, tmpCol);
      }
      mTufts.instanceMatrix.needsUpdate = true;
      if (mTufts.instanceColor) mTufts.instanceColor.needsUpdate = true;
      this.worldContentGroup.add(mTufts);
    }

    // 0b. Seamless Terrain-Conforming Cobblestone Road Ribbon (ZERO terrain clipping!)
    if (roadSlabs.length > 0) {
      const rPos: number[] = [];
      const rNorm: number[] = [];
      const rUv: number[] = [];
      const segs = 3;
      const halfW = OVERWORLD_TILE_SIZE * 0.30;
      const halfL = OVERWORLD_TILE_SIZE * 0.52;
      for (let i = 0; i < roadSlabs.length; i++) {
        const s = roadSlabs[i];
        const cosR = Math.cos(s.rot);
        const sinR = Math.sin(s.rot);
        const pt = (u: number, v: number): [number, number, number] => {
          const lx = (u - 0.5) * 2 * halfW;
          const lz = (v - 0.5) * 2 * halfL;
          const wx = s.x + lx * cosR + lz * sinR;
          const wz = s.z - lx * sinR + lz * cosR;
          return [wx, this.terrainHeight(wx, wz) + 0.055, wz];
        };
        for (let iu = 0; iu < segs; iu++) {
          for (let iv = 0; iv < segs; iv++) {
            const u0 = iu / segs, u1 = (iu + 1) / segs;
            const v0 = iv / segs, v1 = (iv + 1) / segs;
            const p00 = pt(u0, v0), p10 = pt(u1, v0), p11 = pt(u1, v1), p01 = pt(u0, v1);
            const pushT = (p: [number, number, number], uu: number, vv: number) => {
              rPos.push(p[0], p[1], p[2]);
              rNorm.push(0, 1, 0);
              rUv.push(uu * 0.7, vv * 1.1);
            };
            pushT(p00, u0, v0); pushT(p01, u0, v1); pushT(p11, u1, v1);
            pushT(p00, u0, v0); pushT(p11, u1, v1); pushT(p10, u1, v0);
          }
        }
      }
      const roadGeo = new BufferGeometry();
      roadGeo.setAttribute("position", new Float32BufferAttribute(rPos, 3));
      roadGeo.setAttribute("normal", new Float32BufferAttribute(rNorm, 3));
      roadGeo.setAttribute("uv", new Float32BufferAttribute(rUv, 2));
      roadGeo.computeVertexNormals();
      const roadMesh = new Mesh(roadGeo, this.cobbleMat);
      roadMesh.receiveShadow = true;
      this.worldContentGroup.add(roadMesh);
    }

    // 0c. Aasee Stone Quay Embankments (Sektor Muenster)
    if (quayBlocks.length > 0) {
      const qGeo = new BoxGeometry(OVERWORLD_TILE_SIZE * 0.96, 0.56, 0.44);
      const mQuay = new InstancedMesh(qGeo, this.rockMat, quayBlocks.length);
      mQuay.castShadow = mQuay.receiveShadow = true;
      for (let i = 0; i < quayBlocks.length; i++) {
        const q = quayBlocks[i];
        dummy.position.set(q.x, q.y, q.z);
        dummy.rotation.set(0, q.rot, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        mQuay.setMatrixAt(i, dummy.matrix);
      }
      mQuay.instanceMatrix.needsUpdate = true;
      this.worldContentGroup.add(mQuay);
    }

    // 1. AAA Multi-Species Trees: Serrated 5-Tier Northern Pines + Gnarled Broadleaf Westphalian Oaks
    this.treeCount = pines.length + oaks.length;
    if (pines.length > 0) {
      const trunkGeo = createFlaredTrunkGeo(1.45, !this.cfg.usePbrMaps);
      const mTrunk = new InstancedMesh(trunkGeo, this.barkMat, pines.length);
      mTrunk.castShadow = true;
      mTrunk.receiveShadow = true;
      for (let i = 0; i < pines.length; i++) {
        const t = pines[i];
        dummy.position.set(t.x, t.y, t.z);
        dummy.rotation.set(t.lx, t.rot, t.lz);
        dummy.scale.setScalar(t.scale);
        dummy.updateMatrix();
        mTrunk.setMatrixAt(i, dummy.matrix);
      }
      mTrunk.instanceMatrix.needsUpdate = true;
      this.worldContentGroup.add(mTrunk);

      for (let idx = 0; idx < 3; idx++) {
        const list = pines.filter((tr) => tr.tint === idx);
        if (list.length === 0) continue;
        const canopyGeo = createPineCanopyGeo(1.3 + idx * 2.1, !this.cfg.usePbrMaps);
        const im = new InstancedMesh(canopyGeo, this.pineMats[idx], list.length);
        im.castShadow = true;
        im.receiveShadow = true;
        for (let i = 0; i < list.length; i++) {
          const t = list[i];
          dummy.position.set(t.x, t.y, t.z);
          dummy.rotation.set(t.lx, t.rot, t.lz);
          dummy.scale.setScalar(t.scale);
          dummy.updateMatrix();
          im.setMatrixAt(i, dummy.matrix);
        }
        im.instanceMatrix.needsUpdate = true;
        this.worldContentGroup.add(im);
      }
    }
    if (oaks.length > 0) {
      const oakTrunkGeo = createOakTrunkGeo(!this.cfg.usePbrMaps);
      const mOakTrunk = new InstancedMesh(oakTrunkGeo, this.barkMat, oaks.length);
      mOakTrunk.castShadow = true;
      mOakTrunk.receiveShadow = true;
      for (let i = 0; i < oaks.length; i++) {
        const t = oaks[i];
        dummy.position.set(t.x, t.y, t.z);
        dummy.rotation.set(t.lx, t.rot, t.lz);
        dummy.scale.setScalar(t.scale);
        dummy.updateMatrix();
        mOakTrunk.setMatrixAt(i, dummy.matrix);
      }
      mOakTrunk.instanceMatrix.needsUpdate = true;
      this.worldContentGroup.add(mOakTrunk);

      for (let idx = 0; idx < 2; idx++) {
        const list = oaks.filter((tr) => tr.tint === idx);
        if (list.length === 0) continue;
        const crownGeo = createOakCrownGeo(2.5 + idx * 3.7, !this.cfg.usePbrMaps);
        const im = new InstancedMesh(crownGeo, this.oakMats[idx], list.length);
        im.castShadow = true;
        im.receiveShadow = true;
        for (let i = 0; i < list.length; i++) {
          const t = list[i];
          dummy.position.set(t.x, t.y, t.z);
          dummy.rotation.set(t.lx, t.rot, t.lz);
          dummy.scale.setScalar(t.scale);
          dummy.updateMatrix();
          im.setMatrixAt(i, dummy.matrix);
        }
        im.instanceMatrix.needsUpdate = true;
        this.worldContentGroup.add(im);
      }
    }

    // 2. Jagged Craggy Basalt Mountain Peaks
    if (peaks.length > 0) {
      const peakGeo = createCraggyRockGeo(1.45, 2, 1.9, 0.55);
      const mPeaks = new InstancedMesh(peakGeo, this.rockMat, peaks.length);
      mPeaks.castShadow = true;
      mPeaks.receiveShadow = true;
      for (let i = 0; i < peaks.length; i++) {
        const p = peaks[i];
        dummy.position.set(p.x, p.y, p.z);
        dummy.rotation.set(0, p.rot, 0);
        dummy.scale.set(p.sx, p.sy, p.sz);
        dummy.updateMatrix();
        mPeaks.setMatrixAt(i, dummy.matrix);
      }
      mPeaks.instanceMatrix.needsUpdate = true;
      this.worldContentGroup.add(mPeaks);
    }

    // 3. Craggy Edge Rocks along shorelines, cliffs & forest borders
    if (edgeRocks.length > 0) {
      const rGeo = createCraggyRockGeo(0.95, 1, 3.3, 0.12);
      const mR = new InstancedMesh(rGeo, this.rockMat, edgeRocks.length);
      mR.castShadow = true;
      mR.receiveShadow = true;
      for (let i = 0; i < edgeRocks.length; i++) {
        const r = edgeRocks[i];
        dummy.position.set(r.x, r.y, r.z);
        dummy.rotation.set(r.rot * 0.25, r.rot, 0);
        dummy.scale.set(r.s * 1.35, r.s * 0.72, r.s * 1.1);
        dummy.updateMatrix();
        mR.setMatrixAt(i, dummy.matrix);
      }
      mR.instanceMatrix.needsUpdate = true;
      this.worldContentGroup.add(mR);
    }

    // 3b. Contrasting Outer Districts: Broken Masonry Ruins (L-shaped walls + rubble + rafters) & Multi-Tier Cyberpunk Skyline
    if (zoneRuins.length > 0) {
      const ruinGeo = createRuinWallGeo();
      const mRuins = new InstancedMesh(ruinGeo, this.ruinSandstoneMat, zoneRuins.length);
      mRuins.castShadow = mRuins.receiveShadow = true;
      const beamGeo = new BoxGeometry(1.15, 0.08, 0.09);
      const mBeams = new InstancedMesh(beamGeo, this.ironMat, zoneRuins.length);
      mBeams.castShadow = true;
      for (let i = 0; i < zoneRuins.length; i++) {
        const r = zoneRuins[i];
        dummy.position.set(r.x, r.y - 0.06, r.z);
        dummy.rotation.set(0, r.rot, 0);
        dummy.scale.set(r.sx, r.sy, r.sz);
        dummy.updateMatrix();
        mRuins.setMatrixAt(i, dummy.matrix);
        dummy.position.set(r.x, r.y + r.sy * 0.72, r.z);
        dummy.rotation.set(0.18, r.rot + 0.35, -0.32);
        dummy.scale.set(r.sx, 1, r.sz);
        dummy.updateMatrix();
        mBeams.setMatrixAt(i, dummy.matrix);
      }
      mRuins.instanceMatrix.needsUpdate = mBeams.instanceMatrix.needsUpdate = true;
      this.worldContentGroup.add(mRuins, mBeams);
    }
    if (zoneSpires.length > 0) {
      if (arch === "alien") {
        const crysGeo = new CylinderGeometry(0.05, 0.48, 1.0, 6);
        crysGeo.translate(0, 0.5, 0);
        const crysMat = new MeshStandardMaterial({
          color: 0x38bdf8, emissive: 0x9333ea, emissiveIntensity: 1.7, roughness: 0.16, metalness: 0.38,
        });
        const mCrys = new InstancedMesh(crysGeo, crysMat, zoneSpires.length);
        mCrys.castShadow = true;
        for (let i = 0; i < zoneSpires.length; i++) {
          const s = zoneSpires[i];
          dummy.position.set(s.x, s.y, s.z);
          dummy.rotation.set(s.tilt, s.rot, s.tilt * 0.6);
          dummy.scale.set(s.sx, s.sy, s.sz);
          dummy.updateMatrix();
          mCrys.setMatrixAt(i, dummy.matrix);
        }
        mCrys.instanceMatrix.needsUpdate = true;
        this.worldContentGroup.add(mCrys);
      } else {
        // Multi-tier industrial/cyberpunk skyline towers: basalt plinth, ribbed steel core, cantilevered deck, upper penthouse, glowing cyan/amber strips & relay dish!
        const boxGeo = new BoxGeometry(1, 1, 1);
        boxGeo.translate(0, 0.5, 0);
        const dishGeo = new CylinderGeometry(0.28, 0.06, 0.22, 8);
        const stripGeo = new BoxGeometry(0.08, 1, 0.08);
        const cyanStripMat = new MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x38bdf8, emissiveIntensity: 2.5, roughness: 0.2 });
        const amberStripMat = new MeshStandardMaterial({ color: 0xffb84d, emissive: 0xff8c1a, emissiveIntensity: 2.3, roughness: 0.2 });

        const mPlinth = new InstancedMesh(boxGeo, this.rockMat, zoneSpires.length);
        const mCore = new InstancedMesh(boxGeo, this.cyberPanelMat, zoneSpires.length);
        const mDeck = new InstancedMesh(boxGeo, this.ironMat, zoneSpires.length);
        const mPenthouse = new InstancedMesh(boxGeo, this.cyberPanelMat, zoneSpires.length);
        const mDish = new InstancedMesh(dishGeo, this.ironMat, zoneSpires.length);
        const mStripL = new InstancedMesh(stripGeo, cyanStripMat, zoneSpires.length);
        const mStripR = new InstancedMesh(stripGeo, amberStripMat, zoneSpires.length);
        mPlinth.castShadow = mCore.castShadow = mDeck.castShadow = mPenthouse.castShadow = true;
        mPlinth.receiveShadow = mCore.receiveShadow = mDeck.receiveShadow = mPenthouse.receiveShadow = true;

        for (let i = 0; i < zoneSpires.length; i++) {
          const s = zoneSpires[i];
          const cosR = Math.cos(s.rot);
          const sinR = Math.sin(s.rot);
          // 1. Heavy basalt/concrete foundation plinth
          dummy.position.set(s.x, s.y - 0.14, s.z);
          dummy.rotation.set(0, s.rot, 0);
          dummy.scale.set(s.sx * 1.24, Math.max(0.55, s.sy * 0.18), s.sz * 1.24);
          dummy.updateMatrix();
          mPlinth.setMatrixAt(i, dummy.matrix);
          // 2. Ribbed steel main tower core
          const coreH = s.sy * 0.56;
          dummy.position.set(s.x, s.y + s.sy * 0.12, s.z);
          dummy.scale.set(s.sx * 0.88, coreH, s.sz * 0.88);
          dummy.updateMatrix();
          mCore.setMatrixAt(i, dummy.matrix);
          // 3. Cantilevered steel observation collar / mid-deck
          dummy.position.set(s.x, s.y + s.sy * 0.64, s.z);
          dummy.scale.set(s.sx * 1.18, 0.24, s.sz * 1.18);
          dummy.updateMatrix();
          mDeck.setMatrixAt(i, dummy.matrix);
          // 4. Stepped upper industrial relay penthouse
          dummy.position.set(s.x, s.y + s.sy * 0.68, s.z);
          dummy.scale.set(s.sx * 0.56, s.sy * 0.30, s.sz * 0.56);
          dummy.updateMatrix();
          mPenthouse.setMatrixAt(i, dummy.matrix);
          // 5. Rooftop communications relay dish
          dummy.position.set(s.x + cosR * 0.14, s.y + s.sy * 1.02, s.z - sinR * 0.14);
          dummy.rotation.set(0.35, s.rot + 0.6, 0.22);
          dummy.scale.set(1, 1, 1);
          dummy.updateMatrix();
          mDish.setMatrixAt(i, dummy.matrix);
          // 6. Vertical corner cyan & amber light conduits
          const cOffX = (cosR * s.sx * 0.44 - sinR * s.sz * 0.44);
          const cOffZ = (-sinR * s.sx * 0.44 - cosR * s.sz * 0.44);
          dummy.position.set(s.x + cOffX, s.y + s.sy * 0.16, s.z + cOffZ);
          dummy.rotation.set(0, s.rot, 0);
          dummy.scale.set(1, s.sy * 0.78, 1);
          dummy.updateMatrix();
          mStripL.setMatrixAt(i, dummy.matrix);
          dummy.position.set(s.x - cOffX, s.y + s.sy * 0.16, s.z - cOffZ);
          dummy.scale.set(1, s.sy * 0.52, 1);
          dummy.updateMatrix();
          mStripR.setMatrixAt(i, dummy.matrix);
        }
        mPlinth.instanceMatrix.needsUpdate = mCore.instanceMatrix.needsUpdate = mDeck.instanceMatrix.needsUpdate = true;
        mPenthouse.instanceMatrix.needsUpdate = mDish.instanceMatrix.needsUpdate = mStripL.instanceMatrix.needsUpdate = mStripR.instanceMatrix.needsUpdate = true;
        this.worldContentGroup.add(mPlinth, mCore, mDeck, mPenthouse, mDish, mStripL, mStripR);
      }
    }

    // Sculpted boulders accenting ruins
    for (let i = 0; i < zoneRuins.length && this.glbBoulderSpots.length < 28; i += 3) {
      const r = zoneRuins[i];
      this.glbBoulderSpots.push({
        x: r.x + 0.92, y: r.y - 0.08, z: r.z + 0.72,
        scale: 0.55 + (i % 3) * 0.16,
        rotY: r.rot + 0.7,
        tiltX: 0.08,
        tiltZ: -0.06,
      });
    }

    // 4. Monumental Dark-Fantasy / Sci-Fi Landmarks
    for (const town of this.state.towns) {
      if (town.x < minX || town.x > maxX || town.y < minY || town.y > maxY) continue;
      this.worldContentGroup.add(this.buildCastleLandmark(town));
      this.landmarkCount++;
      // Sculpted wrought-iron street lanterns along Prinzipalmarkt / Domplatz promenade & steps
      if (arch === "muenster") {
        const [twx, twz] = this.tileToWorld(town.x, town.y);
        const twy = this.terrainHeight(twx, twz) + 0.48;
        const offsets: Array<[number, number, number]> = [
          [-1.32, 3.12, 0.2],
          [1.32, 3.12, -0.2],
          [-1.96, 1.56, Math.PI / 2],
          [1.96, 1.56, -Math.PI / 2],
        ];
        for (const [ox, oz, ry] of offsets) {
          if (this.glbLanternSpots.length < 26) {
            this.glbLanternSpots.push({ x: twx + ox, y: twy, z: twz + oz, rotY: ry });
          }
        }
      }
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

    this.populateEnvGlbProps();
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

  /** Sektor Muenster (Westfalen-Kronmark): Monumental twin-tower St.-Paulus-Dom + Prinzipalmarkt stepped-gable arcade facades (Stufengiebel & Bogengaenge). */
  private buildMuensterLandmark(g: Group, town: Town, accentHex: string, glowMat: MeshStandardMaterial, winMat: MeshBasicMaterial): Group {
    const recessMat = new MeshStandardMaterial({ color: 0x10141c, roughness: 0.95, metalness: 0.05 });
    const sandstoneWarm = this.sandstoneWarmMat;
    const sandstonePale = this.sandstonePaleMat;

    // 0. Grand tiered Cobblestone Domplatz & Prinzipalmarkt Plaza Plinth with cut sandstone curbs & entrance steps
    addBox(g, 6.8, 0.72, 6.4, this.rockMat, 0, -0.08, 0.2, true);
    addBox(g, 6.45, 0.24, 6.05, this.cobbleMat, 0, 0.36, 0.2, true);
    // Raised sandstone perimeter curb rim around plaza
    addBox(g, 6.55, 0.14, 0.16, this.sandstoneMat, 0, 0.50, -2.82, true);
    addBox(g, 0.16, 0.14, 6.1, this.sandstoneMat, -3.22, 0.50, 0.2, true);
    addBox(g, 0.16, 0.14, 6.1, this.sandstoneMat, 3.22, 0.50, 0.2, true);
    // Wide stepped front stone stairs leading onto Prinzipalmarkt
    addBox(g, 2.2, 0.18, 0.42, this.sandstoneMat, 0, 0.34, 3.28, true);
    addBox(g, 2.5, 0.16, 0.42, this.sandstoneMat, 0, 0.18, 3.58, true);

    // 1. St.-Paulus-Dom: Monumental Baumberger Sandstone Cruciform Nave, Transept, Buttresses & Dark-Slate / Copper-Verdigris Roofs
    addBox(g, 2.1, 2.25, 2.95, this.sandstoneMat, 0, 1.58, -0.85, true);
    addBox(g, 3.35, 1.98, 1.15, this.sandstoneMat, 0, 1.44, -1.05, true);
    // Steep dark-slate pitched nave & transept roofs + copper-verdigris ridge & crossing fleche spire
    addBox(g, 1.48, 0.18, 3.04, this.slateRoofMat, -0.56, 3.02, -0.85, true).rotation.z = 0.64;
    addBox(g, 1.48, 0.18, 3.04, this.slateRoofMat, 0.56, 3.02, -0.85, true).rotation.z = -0.64;
    addBox(g, 3.45, 0.16, 0.85, this.slateRoofMat, 0, 2.66, -1.32, true).rotation.x = -0.62;
    addBox(g, 3.45, 0.16, 0.85, this.slateRoofMat, 0, 2.66, -0.78, true).rotation.x = 0.62;
    addBox(g, 0.2, 0.24, 3.12, this.copperMat, 0, 3.48, -0.85);
    addCyl(g, 0.04, 0.18, 1.35, 8, this.copperMat, 0, 4.18, -1.05, true);
    // External gothic stone buttresses + glowing amber lancet windows along nave
    for (const bz of [-1.95, -1.25, -0.55, 0.12]) {
      addBox(g, 0.24, 2.15, 0.24, sandstonePale, -1.14, 1.52, bz, true);
      addBox(g, 0.24, 2.15, 0.24, sandstonePale, 1.14, 1.52, bz, true);
      addBox(g, 0.06, 0.88, 0.18, winMat, 1.07, 1.82, bz);
      addBox(g, 0.06, 0.88, 0.18, winMat, -1.07, 1.82, bz);
    }

    // 2. Iconic Twin Westwerk Towers of St.-Paulus-Dom (Baumberger sandstone shafts, tiered stone cornices, recessed belfries, copper-patina spires & brass finials)
    for (const tx of [-0.94, 0.94]) {
      addBox(g, 0.88, 4.15, 0.88, this.sandstoneMat, tx, 2.54, 0.56, true);
      // 3 distinct stepped stone stringcourses / cornices
      addBox(g, 1.02, 0.16, 1.02, sandstonePale, tx, 2.28, 0.56, true);
      addBox(g, 1.04, 0.18, 1.04, sandstonePale, tx, 3.42, 0.56, true);
      addBox(g, 1.08, 0.22, 1.08, sandstonePale, tx, 4.58, 0.56, true);
      // Recessed dark belfry louver arches + warm belfry glow
      addBox(g, 0.34, 0.72, 0.10, recessMat, tx, 3.98, 0.98);
      addBox(g, 0.18, 0.54, 0.12, winMat, tx, 3.96, 1.0);
      addBox(g, 0.10, 0.72, 0.34, recessMat, tx + (tx > 0 ? 0.42 : -0.42), 3.98, 0.56);
      // Steep dark-slate + copper-verdigris pyramidal spire & brass finial
      addCyl(g, 0.36, 0.62, 0.88, 4, this.slateRoofMat, tx, 5.10, 0.56, true).rotation.y = Math.PI / 4;
      addCyl(g, 0.04, 0.38, 1.25, 4, this.copperMat, tx, 6.12, 0.56, true).rotation.y = Math.PI / 4;
      addCyl(g, 0.025, 0.06, 0.55, 6, this.brassMat, tx, 6.95, 0.56);
    }

    // 3. Monumental Westwerk Portal & Illuminated Cyan Archon Rose Window with Gothic Stone Tracery
    addBox(g, 1.05, 3.45, 0.78, sandstoneWarm, 0, 2.2, 0.52, true);
    const roseOuter = addCyl(g, 0.54, 0.54, 0.18, 16, sandstonePale, 0, 3.08, 0.94);
    roseOuter.rotation.x = Math.PI / 2;
    const roseGlow = addCyl(g, 0.40, 0.40, 0.22, 16, glowMat, 0, 3.08, 0.97);
    roseGlow.rotation.x = Math.PI / 2;
    // Gothic stone wheel tracery spokes across rose window
    for (let s = 0; s < 4; s++) {
      const spoke = addBox(g, 0.76, 0.055, 0.06, this.ironMat, 0, 3.08, 1.08);
      spoke.rotation.z = (s * Math.PI) / 4;
    }
    // Recessed pointed sandstone portal arch with warm cathedral glow
    addBox(g, 0.82, 1.18, 0.22, recessMat, 0, 1.06, 0.88);
    addBox(g, 0.46, 0.88, 0.16, winMat, 0, 0.94, 0.94);

    // 4. Prinzipalmarkt Merchant Townhouses (True Recessed Bogengaenge Arcades + Pale Baumberger Sandstone + 5-Tier Stufengiebel + Steep Slate Roofs)
    const houseMats = [this.sandstoneMat, sandstoneWarm, sandstonePale];
    const addGableHouse = (hx: number, hz: number, ry: number, hMul: number, matIdx: number) => {
      const h = new Group();
      const facadeMat = houseMats[matIdx % houseMats.length];
      h.position.set(hx, 0.48, hz);
      h.rotation.y = ry;
      // Deep recessed dark Bogengaenge walkway cavity + glowing shopfront back wall + warm hanging lantern
      addBox(h, 1.06, 0.82, 0.44, recessMat, 0, 0.41, -0.14);
      addBox(h, 0.62, 0.44, 0.06, winMat, 0, 0.40, 0.09);
      addBox(h, 0.12, 0.14, 0.12, winMat, 0, 0.68, 0.26);
      // True freestanding sandstone arcade piers & horizontal lintel beam in front of walkway
      for (const px of [-0.46, 0, 0.46]) addBox(h, 0.14, 0.82, 0.16, facadeMat, px, 0.41, 0.34, true);
      addBox(h, 1.12, 0.14, 0.22, sandstonePale, 0, 0.86, 0.34, true);
      // Upper Westphalian sandstone facade + cornice moldings + framed mullion windows
      const bodyH = 1.02 * hMul;
      addBox(h, 1.08, bodyH, 0.84, facadeMat, 0, 0.88 + bodyH * 0.5, 0.02, true);
      addBox(h, 1.14, 0.08, 0.90, sandstonePale, 0, 0.88 + bodyH, 0.02);
      for (const wx2 of [-0.26, 0.26]) {
        addBox(h, 0.20, 0.34, 0.06, recessMat, wx2, 0.88 + bodyH * 0.54, 0.43);
        addBox(h, 0.14, 0.28, 0.06, winMat, wx2, 0.88 + bodyH * 0.54, 0.45);
      }
      // Crisp 5-tier Westphalian stepped gable (Stufengiebel) with pale stone coping & steep dark-slate roof behind
      const gBase = 0.88 + bodyH;
      for (let t = 0; t < 5; t++) {
        const w = 1.06 - t * 0.19;
        addBox(h, w, 0.20, 0.16, facadeMat, 0, gBase + 0.10 + t * 0.19, 0.38, true);
        addBox(h, w + 0.04, 0.05, 0.20, sandstonePale, 0, gBase + 0.21 + t * 0.19, 0.38);
        addBox(h, Math.max(0.16, w - 0.06), 0.19, 0.72, this.slateRoofMat, 0, gBase + 0.09 + t * 0.19, -0.04, true);
      }
      g.add(h);
    };

    // Front Prinzipalmarkt row flanking the Domplatz entrance
    addGableHouse(-2.22, 2.18, 0, 1.16, 0);
    addGableHouse(-1.10, 2.24, 0, 0.98, 1);
    addGableHouse(1.10, 2.24, 0, 1.06, 2);
    addGableHouse(2.22, 2.18, 0, 1.20, 0);
    // West & East arcade colonnade wings framing the square
    addGableHouse(-2.52, 0.92, Math.PI / 2, 1.05, 2);
    addGableHouse(-2.52, -0.24, Math.PI / 2, 0.94, 1);
    addGableHouse(2.52, 0.92, -Math.PI / 2, 1.08, 1);
    addGableHouse(2.52, -0.24, -Math.PI / 2, 0.96, 2);

    // Sculpted CC0 iron_lantern streetlamps are placed along the Domplatz promenade in rebuildWorldContent
    if (this.flickerLights.length < 4) {
      const pl = new PointLight(0xffb454, 5.2, 24, 1.45);
      pl.position.set(0, 3.2, 2.4);
      g.add(pl);
      this.flickerLights.push(pl);
    }
    const label = makeNameplateSprite(town.name, this.zone.townSubtitle, accentHex);
    label.position.set(0, 7.9, 0);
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
        subtitle: "St. " + String(p.hero.level) + " · " + String(p.hero.mp) + "/" + String(Math.max(p.hero.maxMp, dayMarch(this.state, side as 0 | 1, p.hero))) + " MP",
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
    if (shouldSkipFrame(ts, this.lastRenderTs, this.cfg.targetFps)) return;
    this.lastRenderTs = ts;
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
      if (this.waterNormalTex) {
        this.waterNormalTex.offset.x = (this.elapsed * 0.016) % 1;
        this.waterNormalTex.offset.y = (this.elapsed * 0.011) % 1;
      }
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
    this.envPropsGroup.clear();
    this.lanternCoreGeo.dispose();
    this.lampPostGeo.dispose();
    this.lampBaseGeo.dispose();
    disposeObject3D(this.scene, true);
    disposeCc0EnvCaches();
    this.handle.dispose();
  }
}
