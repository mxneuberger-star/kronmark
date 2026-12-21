import {
  AdditiveBlending,
  BoxGeometry,
  BufferGeometry,
  Color,
  CylinderGeometry,
  DodecahedronGeometry,
  EquirectangularReflectionMapping,
  Float32BufferAttribute,
  Group,
  IcosahedronGeometry,
  LineBasicMaterial,
  LineSegments,
  Mesh,
  MeshLambertMaterial,
  MeshStandardMaterial,
  PlaneGeometry,
  PMREMGenerator,
  PointLight,
  Points,
  PointsMaterial,
  RepeatWrapping,
  Scene,
  SRGBColorSpace,
  TextureLoader,
  Vector2,
  WebGLRenderer,
} from "three";
import type { Terrain } from "../engine";
import type { BiomeTheme3D } from "./biomeThemes";
import type { QualityConfig } from "./quality";

export const ARENA_COLS = 9;
export const ARENA_ROWS = 5;
export const CELL_SIZE = 2.15;
export const HALF_W = (ARENA_COLS * CELL_SIZE) / 2;
export const HALF_H = (ARENA_ROWS * CELL_SIZE) / 2;

const texLoader = new TextureLoader();

function loadRepeatTex(url: string, rx: number, ry: number, isColor: boolean) {
  const t = texLoader.load(url);
  if (isColor) t.colorSpace = SRGBColorSpace;
  t.wrapS = RepeatWrapping;
  t.wrapT = RepeatWrapping;
  t.repeat.set(rx, ry);
  return t;
}

/**
 * Shared exact mathematical heightfield for the 3D arena & surrounding landscape.
 * Every unit, prop, decal, and tactical highlight sits flush at y = terrainHeight(x, z).
 */
export function terrainHeight(x: number, z: number, reliefAmp = 0.11): number {
  const nx = Math.abs(x) / HALF_W;
  const nz = Math.abs(z) / HALF_H;
  const edgeDist = Math.max(0, Math.max(nx, nz) - 1.03);

  const arenaWave =
    (Math.sin(x * 0.42 + 0.3) * Math.cos(z * 0.54 - 0.2) * 0.65 +
      Math.sin(x * 0.95 - z * 0.72) * 0.35) *
    reliefAmp;

  if (edgeDist <= 0) return arenaWave;

  const hillRamp = Math.min(4.2, edgeDist * edgeDist * 0.95 + edgeDist * 0.65);
  const crag =
    (Math.sin(x * 0.31 + z * 0.24) * 0.65 + Math.cos(x * 0.57 - z * 0.41) * 0.35) *
    Math.min(1.5, edgeDist * 0.95);

  const frontClear = z > HALF_H ? Math.max(0.05, 1.0 - (z - HALF_H) * 0.14) : 1.0;
  return arenaWave + (hillRamp + crag) * frontClear;
}

export function gridToWorld(col: number, row: number, reliefAmp = 0.11): [number, number, number] {
  const x = (col - (ARENA_COLS - 1) / 2) * CELL_SIZE;
  const z = (row - (ARENA_ROWS - 1) / 2) * CELL_SIZE;
  const y = terrainHeight(x, z, reliefAmp);
  return [x, y, z];
}

export function worldToGrid(x: number, z: number): { x: number; y: number } | null {
  const col = Math.floor((x + HALF_W) / CELL_SIZE);
  const row = Math.floor((z + HALF_H) / CELL_SIZE);
  if (col < 0 || col >= ARENA_COLS || row < 0 || row >= ARENA_ROWS) return null;
  return { x: col, y: row };
}

/**
 * Loads the real CC0 Poly Haven night-sky equirectangular texture (blaubeuren_night)
 * into PMREMGenerator so metallic armor, brass, rocks & wet blood catch genuine sky reflections.
 */
export function applyNightSkyEnvironment(scene: Scene, renderer: WebGLRenderer) {
  texLoader.load("/game/3d/textures/night_sky_env.webp", (tex) => {
    tex.colorSpace = SRGBColorSpace;
    tex.mapping = EquirectangularReflectionMapping;
    try {
      const pmrem = new PMREMGenerator(renderer);
      const envRT = pmrem.fromEquirectangular(tex);
      scene.environment = envRT.texture;
      scene.background = tex;
      scene.backgroundIntensity = 0.55;
      scene.backgroundBlurriness = 0.06;
      pmrem.dispose();
    } catch {
      scene.background = tex;
    }
  });
}

/** Displaces an Icosahedron into an organic craggy photogrammetry-textured boulder. */
function createCraggyBoulderGeo(seed: number): IcosahedronGeometry {
  const geo = new IcosahedronGeometry(1.35, 2);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const vx = pos.getX(i);
    const vy = pos.getY(i);
    const vz = pos.getZ(i);
    const n =
      0.78 +
      0.22 * Math.sin(vx * 2.1 + seed) * Math.cos(vy * 1.9 - seed * 0.7) +
      0.16 * Math.cos(vz * 2.7 + vx * 1.4);
    pos.setXYZ(i, vx * n, vy * n * 0.78, vz * n);
  }
  geo.computeVertexNormals();
  return geo;
}

export interface ArenaEnvironment3D {
  root: Group;
  brazierLights: PointLight[];
  embers: Points;
  emberBaseY: Float32Array;
  reliefAmp: number;
}

/**
 * Builds the AAA 3D battleground with real Poly Haven CC0 photogrammetry PBR ground
 * (diffuse + normal + roughness), displaced photogrammetry boulders, weathered stone
 * ruined arches, iron fire braziers, and drifting glowing embers.
 */
export function buildArenaEnvironment3D(
  terrain: Terrain,
  theme: BiomeTheme3D,
  cfg?: QualityConfig
): ArenaEnvironment3D {
  const root = new Group();
  const brazierLights: PointLight[] = [];
  const usePbr = cfg ? cfg.usePbrMaps : true;
  const particleScale = cfg ? cfg.particleScale : 1;
  const reliefAmp = Math.min(0.12, Math.max(0.06, theme.reliefAmp * 0.6));

  // 1. Ground mesh (lean subdivision & Lambert shading on low preset)
  const groundGeo = new PlaneGeometry(92, 70, usePbr ? 112 : 32, usePbr ? 88 : 24);
  groundGeo.rotateX(-Math.PI / 2);
  const pos = groundGeo.attributes.position;
  const colors = new Float32Array(pos.count * 3);

  const biomeTint =
    terrain === "sand"
      ? new Color(0x9e8364)
      : terrain === "mountain"
        ? new Color(0x6e7580)
        : terrain === "forest"
          ? new Color(0x5c6e5a)
          : new Color(0x7c8276);
  const flankTint = new Color(0x282d35);
  const tmp = new Color();

  for (let i = 0; i < pos.count; i++) {
    const vx = pos.getX(i);
    const vz = pos.getZ(i);
    pos.setY(i, terrainHeight(vx, vz, reliefAmp));
    const dist = Math.hypot(vx / (HALF_W * 1.18), vz / (HALF_H * 1.25));
    const flankMix = Math.min(1, Math.max(0, (dist - 0.72) * 0.92));
    tmp.copy(biomeTint).lerp(flankTint, flankMix * 0.72);
    colors[i * 3] = tmp.r;
    colors[i * 3 + 1] = tmp.g;
    colors[i * 3 + 2] = tmp.b;
  }
  groundGeo.setAttribute("color", new Float32BufferAttribute(colors, 3));
  groundGeo.computeVertexNormals();

  const groundMat = usePbr
    ? new MeshStandardMaterial({
        map: loadRepeatTex("/game/3d/textures/ground_diff.webp", 12, 9, true),
        normalMap: loadRepeatTex("/game/3d/textures/ground_nor.webp", 12, 9, false),
        normalScale: new Vector2(1.4, 1.4),
        roughnessMap: loadRepeatTex("/game/3d/textures/ground_rough.webp", 12, 9, false),
        vertexColors: true,
        roughness: 0.92,
        metalness: 0.08,
      })
    : new MeshLambertMaterial({ vertexColors: true, color: 0xa8b0bc });
  const groundMesh = new Mesh(groundGeo, groundMat);
  groundMesh.receiveShadow = cfg ? cfg.shadows : true;
  root.add(groundMesh);

  const rockMat = usePbr
    ? new MeshStandardMaterial({
        map: loadRepeatTex("/game/3d/textures/rock_diff.webp", 2, 2, true),
        normalMap: loadRepeatTex("/game/3d/textures/rock_nor.webp", 2, 2, false),
        normalScale: new Vector2(1.3, 1.3),
        roughnessMap: loadRepeatTex("/game/3d/textures/rock_arm.webp", 2, 2, false),
        color: 0x8e9299,
        roughness: 0.88,
        metalness: 0.12,
      })
    : new MeshLambertMaterial({ color: 0x646c7a });

  const ironMat = usePbr
    ? new MeshStandardMaterial({
        map: loadRepeatTex("/game/3d/textures/rock_diff.webp", 1, 1, true),
        normalMap: loadRepeatTex("/game/3d/textures/rock_nor.webp", 1, 1, false),
        color: 0x3b3f4a,
        roughness: 0.45,
        metalness: 0.78,
      })
    : new MeshStandardMaterial({ color: 0x323744, roughness: 0.46, metalness: 0.72 });

  const emberGlowMat = new MeshStandardMaterial({
    color: 0xffc066,
    emissive: 0xff5214,
    emissiveIntensity: 3.6,
    roughness: 0.2,
  });

  // 3. Iron Fire Braziers framing the 4 arena corners (real flickering warm firelight!)
  const cornerCoords: [number, number][] = [
    [-HALF_W - 0.85, -HALF_H - 0.75],
    [HALF_W + 0.85, -HALF_H - 0.75],
    [-HALF_W - 0.95, HALF_H + 0.55],
    [HALF_W + 0.95, HALF_H + 0.55],
  ];
  const pedGeo = new CylinderGeometry(0.24, 0.46, 1.45, 8);
  const bowlGeo = new CylinderGeometry(0.48, 0.22, 0.36, 8);
  const emberGeo = new DodecahedronGeometry(0.27, 1);

  for (let i = 0; i < cornerCoords.length; i++) {
    const [cx, cz] = cornerCoords[i];
    const cy = terrainHeight(cx, cz, reliefAmp);
    const grp = new Group();
    grp.position.set(cx, cy, cz);

    const ped = new Mesh(pedGeo, ironMat);
    ped.position.y = 0.72;
    ped.castShadow = true;
    ped.receiveShadow = true;
    grp.add(ped);

    const bowl = new Mesh(bowlGeo, ironMat);
    bowl.position.y = 1.54;
    bowl.castShadow = true;
    grp.add(bowl);

    const coal = new Mesh(emberGeo, emberGlowMat);
    coal.position.y = 1.78;
    grp.add(coal);

    const pLight = new PointLight(0xff7228, i < 2 ? 9.5 : 5.2, 18, 1.4);
    pLight.position.set(0, 2.25, 0);
    grp.add(pLight);
    brazierLights.push(pLight);

    root.add(grp);
  }

  // 4. Ultra-subtle etched tactical grid lines (just enough to read 9x5 cells cleanly)
  const gridVerts: number[] = [];
  const yLift = 0.025;
  for (let c = 0; c <= ARENA_COLS; c++) {
    const x = -HALF_W + c * CELL_SIZE;
    for (let s = 0; s < ARENA_ROWS * 2; s++) {
      const z0 = -HALF_H + (s / (ARENA_ROWS * 2)) * (HALF_H * 2);
      const z1 = -HALF_H + ((s + 1) / (ARENA_ROWS * 2)) * (HALF_H * 2);
      gridVerts.push(x, terrainHeight(x, z0, reliefAmp) + yLift, z0);
      gridVerts.push(x, terrainHeight(x, z1, reliefAmp) + yLift, z1);
    }
  }
  for (let r = 0; r <= ARENA_ROWS; r++) {
    const z = -HALF_H + r * CELL_SIZE;
    for (let s = 0; s < ARENA_COLS * 2; s++) {
      const x0 = -HALF_W + (s / (ARENA_COLS * 2)) * (HALF_W * 2);
      const x1 = -HALF_W + ((s + 1) / (ARENA_COLS * 2)) * (HALF_W * 2);
      gridVerts.push(x0, terrainHeight(x0, z, reliefAmp) + yLift, z);
      gridVerts.push(x1, terrainHeight(x1, z, reliefAmp) + yLift, z);
    }
  }
  const gridGeo = new BufferGeometry();
  gridGeo.setAttribute("position", new Float32BufferAttribute(gridVerts, 3));
  root.add(
    new LineSegments(
      gridGeo,
      new LineBasicMaterial({ color: 0xe2c888, transparent: true, opacity: 0.28 })
    )
  );

  // 5. Weathered Ruined Stone Arches & Shattered Fortress Pillars (photogrammetry rock PBR, ZERO flat stripes!)
  const archPillarGeo = new BoxGeometry(0.95, 5.2, 0.95);
  const archLintelGeo = new BoxGeometry(4.8, 0.85, 1.15);
  const archSpots: [number, number, number, number][] = [
    [-8.4, -11.4, 1.25, -0.1],
    [7.8, -11.2, 1.2, 0.12],
  ];
  for (const [ax, az, sc, rotY] of archSpots) {
    const ay = terrainHeight(ax, az, reliefAmp) - 0.5;
    const g = new Group();
    g.position.set(ax, ay, az);
    g.rotation.y = rotY;
    g.scale.setScalar(sc);

    const pL = new Mesh(archPillarGeo, rockMat);
    pL.position.set(-1.75, 2.6, 0);
    pL.castShadow = true;
    pL.receiveShadow = true;
    g.add(pL);

    const pR = new Mesh(archPillarGeo, rockMat);
    pR.position.set(1.75, 2.6, 0);
    pR.castShadow = true;
    pR.receiveShadow = true;
    g.add(pR);

    const top = new Mesh(archLintelGeo, rockMat);
    top.position.set(0, 5.15, 0);
    top.rotation.z = rotY > 0 ? 0.06 : -0.05;
    top.castShadow = true;
    g.add(top);

    root.add(g);
  }

  // 6. Displaced Organic Photogrammetry Rock Boulders along the perimeter
  const boulderGeos = [createCraggyBoulderGeo(1.1), createCraggyBoulderGeo(3.7), createCraggyBoulderGeo(6.4)];
  const boulderSpots: [number, number, number, number][] = [
    [-13.5, -8.8, 1.8, 0.4],
    [-15.2, -2.6, 1.45, 1.2],
    [-12.8, 3.8, 1.2, 2.1],
    [-1.2, -13.2, 2.3, 0.7],
    [13.8, -8.4, 1.75, -0.5],
    [15.4, -2.2, 1.5, -1.1],
    [13.1, 4.1, 1.15, 0.9],
    [-4.8, -9.8, 1.05, 1.7],
    [4.6, -9.6, 1.1, -0.8],
  ];
  for (let i = 0; i < boulderSpots.length; i++) {
    const [bx, bz, sc, rot] = boulderSpots[i];
    const by = terrainHeight(bx, bz, reliefAmp) - 0.15 * sc;
    const m = new Mesh(boulderGeos[i % boulderGeos.length], rockMat);
    m.position.set(bx, by + 0.55 * sc, bz);
    m.scale.set(sc * 1.15, sc * 0.85, sc * 0.95);
    m.rotation.set(0.15 * (i % 3), rot, 0.1 * ((i % 2) - 0.5));
    m.castShadow = true;
    m.receiveShadow = true;
    root.add(m);
  }

  // 7. Drifting Atmospheric Embers floating across the battlefield
  const emberCount = Math.max(24, Math.round(140 * particleScale));
  const emberPos = new Float32Array(emberCount * 3);
  const emberBaseY = new Float32Array(emberCount);
  for (let i = 0; i < emberCount; i++) {
    emberPos[i * 3] = ((i * 73.13) % 28) - 14;
    emberBaseY[i] = 0.4 + ((i * 19.7) % 6.5);
    emberPos[i * 3 + 1] = emberBaseY[i];
    emberPos[i * 3 + 2] = ((i * 41.3) % 18) - 9;
  }
  const emberBuf = new BufferGeometry();
  emberBuf.setAttribute("position", new Float32BufferAttribute(emberPos, 3));
  const embers = new Points(
    emberBuf,
    new PointsMaterial({
      color: 0xffa448,
      size: 0.11,
      transparent: true,
      opacity: 0.72,
      blending: AdditiveBlending,
      depthWrite: false,
    })
  );
  root.add(embers);

  return { root, brazierLights, embers, emberBaseY, reliefAmp };
}
