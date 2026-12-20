import {
  BackSide,
  BoxGeometry,
  BufferGeometry,
  CanvasTexture,
  Color,
  CylinderGeometry,
  DodecahedronGeometry,
  Float32BufferAttribute,
  Group,
  LineBasicMaterial,
  LineSegments,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PlaneGeometry,
  PointLight,
  SphereGeometry,
  SRGBColorSpace,
} from "three";
import type { Terrain } from "../engine";
import type { BiomeTheme3D } from "./biomeThemes";
import { getPbrTexture } from "./core";
import { getProceduralPbr } from "./pbrTextures";

export const ARENA_COLS = 9;
export const ARENA_ROWS = 5;
export const CELL_SIZE = 2.15;
export const HALF_W = (ARENA_COLS * CELL_SIZE) / 2;
export const HALF_H = (ARENA_ROWS * CELL_SIZE) / 2;

/**
 * Shared exact mathematical heightfield for the 3D arena & surrounding landscape.
 * Every unit, prop, decal, and tactical cell highlight queries this exact function
 * so feet and bases sit 100% flush at y = terrainHeight(x, z) (ZERO floating!).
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

  const hillRamp = Math.min(3.8, edgeDist * edgeDist * 0.95 + edgeDist * 0.6);
  const crag =
    (Math.sin(x * 0.31 + z * 0.24) * 0.65 + Math.cos(x * 0.57 - z * 0.41) * 0.35) *
    Math.min(1.4, edgeDist * 0.95);

  // Keep camera foreground (+Z) gently sloped down so nothing blocks the low cinematic camera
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

function createSkyDome(theme: BiomeTheme3D): Mesh {
  const geo = new SphereGeometry(72, 28, 18);
  let tex: CanvasTexture | null = null;
  if (typeof document !== "undefined") {
    const c = document.createElement("canvas");
    c.width = 128;
    c.height = 256;
    const ctx = c.getContext("2d");
    if (ctx) {
      // Dramatic Grimdark Twilight Sky: deep obsidian zenith -> stormy indigo -> ember/mist horizon
      const g = ctx.createLinearGradient(0, 0, 0, 256);
      g.addColorStop(0.0, "#05070d");
      g.addColorStop(0.32, "#0d1322");
      g.addColorStop(0.46, "#1f2333");
      g.addColorStop(0.53, "#4a332a");
      g.addColorStop(0.58, "#18171f");
      g.addColorStop(1.0, "#06070a");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 128, 256);

      // Subtle atmospheric cloud strata along horizon
      ctx.fillStyle = "rgba(255, 168, 102, 0.08)";
      for (let i = 0; i < 14; i++) {
        const y = 112 + (i % 5) * 6;
        ctx.fillRect((i * 19) % 128, y, 36 + (i % 3) * 14, 2.5);
      }
      tex = new CanvasTexture(c);
      tex.colorSpace = SRGBColorSpace;
    }
  }
  const mat = new MeshBasicMaterial({
    map: tex ?? undefined,
    color: tex ? 0xffffff : theme.skyHex,
    side: BackSide,
    depthWrite: false,
    fog: false,
  });
  return new Mesh(geo, mat);
}

export interface ArenaEnvironment3D {
  root: Group;
  brazierLights: PointLight[];
  reliefAmp: number;
}

/**
 * Builds the dark-fantasy / grimdark sci-fi 3D sculpted terrain with vertex-color
 * moisture/mud/moss variation, gothic-sci-fi ruined arches & monoliths, craggy basalt
 * cliffs, and warm flickering iron braziers.
 */
export function buildArenaEnvironment3D(
  terrain: Terrain,
  theme: BiomeTheme3D,
  _isSiege = false
): ArenaEnvironment3D {
  const root = new Group();
  const brazierLights: PointLight[] = [];
  const reliefAmp = Math.min(0.12, Math.max(0.06, theme.reliefAmp * 0.6));

  // 1. Atmospheric Grimdark Sky Dome
  root.add(createSkyDome(theme));

  // 2. Sculpted 3D Terrain Mesh with Rich Vertex Color Contrast (dark mud, moss flanks, battleground center)
  const groundGeo = new PlaneGeometry(90, 68, 108, 84);
  groundGeo.rotateX(-Math.PI / 2);
  const pos = groundGeo.attributes.position;
  const colors = new Float32Array(pos.count * 3);

  const cCenter = new Color(theme.groundTintHex).multiplyScalar(0.68);
  const cDark = new Color(theme.groundTintHex).multiplyScalar(0.36);
  const cFlank =
    terrain === "grass" || terrain === "forest"
      ? new Color(0x1f2d22)
      : terrain === "sand"
        ? new Color(0x3d2e20)
        : new Color(0x1f232c);
  const tmp = new Color();

  for (let i = 0; i < pos.count; i++) {
    const vx = pos.getX(i);
    const vz = pos.getZ(i);
    const vy = terrainHeight(vx, vz, reliefAmp);
    pos.setY(i, vy);

    // Organic vertex shading: darker in troughs & flanks, subtle battle-worn texture in arena
    const n =
      Math.sin(vx * 0.37 + vz * 0.29) * 0.5 +
      Math.cos(vx * 0.83 - vz * 0.61) * 0.5;
    const dist = Math.hypot(vx / (HALF_W * 1.15), vz / (HALF_H * 1.25));
    const flankMix = Math.min(1, Math.max(0, (dist - 0.72) * 0.95));

    tmp.copy(cCenter).lerp(cDark, Math.max(0, Math.min(1, 0.35 - n * 0.32)));
    tmp.lerp(cFlank, flankMix * 0.75);
    colors[i * 3] = tmp.r;
    colors[i * 3 + 1] = tmp.g;
    colors[i * 3 + 2] = tmp.b;
  }
  groundGeo.setAttribute("color", new Float32BufferAttribute(colors, 3));
  groundGeo.computeVertexNormals();

  const detailPbr = getProceduralPbr("terrain_detail", 14, 11);
  const albedoMap = getPbrTexture(theme.pbrUrl, 16, 12);
  const groundMat = new MeshStandardMaterial({
    map: albedoMap,
    bumpMap: detailPbr?.bumpMap ?? undefined,
    bumpScale: 0.18,
    roughnessMap: detailPbr?.roughnessMap ?? undefined,
    vertexColors: true,
    roughness: Math.max(0.62, theme.roughness),
    metalness: Math.min(0.22, theme.metalness + 0.06),
  });
  const groundMesh = new Mesh(groundGeo, groundMat);
  groundMesh.receiveShadow = true;
  root.add(groundMesh);

  // 3. Weathered Stone & Obsidian Materials for Gothic-Sci-Fi Architecture
  const stonePbr = getProceduralPbr("stone", 2, 2);
  const stoneMat = new MeshStandardMaterial({
    map: stonePbr?.map ?? undefined,
    bumpMap: stonePbr?.bumpMap ?? undefined,
    bumpScale: 0.11,
    roughnessMap: stonePbr?.roughnessMap ?? undefined,
    color: 0x454a54,
    roughness: 0.85,
    metalness: 0.18,
  });
  const obsidianMat = new MeshStandardMaterial({
    map: stonePbr?.map ?? undefined,
    bumpMap: stonePbr?.bumpMap ?? undefined,
    bumpScale: 0.1,
    color: 0x1e232e,
    roughness: 0.52,
    metalness: 0.45,
  });
  const runeGlowMat = new MeshStandardMaterial({
    color: 0x5ce1ff,
    emissive: 0x38bdf8,
    emissiveIntensity: 2.8,
    roughness: 0.15,
  });
  const emberGlowMat = new MeshStandardMaterial({
    color: 0xffb347,
    emissive: 0xff4d12,
    emissiveIntensity: 3.4,
    roughness: 0.2,
  });

  // 4. Iron Fire Braziers framing the 4 arena corners (casting warm pools of firelight!)
  const cornerCoords: [number, number][] = [
    [-HALF_W - 0.8, -HALF_H - 0.7],
    [HALF_W + 0.8, -HALF_H - 0.7],
    [-HALF_W - 0.9, HALF_H + 0.5],
    [HALF_W + 0.9, HALF_H + 0.5],
  ];
  const brazierPedGeo = new CylinderGeometry(0.28, 0.48, 1.45, 6);
  const brazierBowlGeo = new CylinderGeometry(0.46, 0.24, 0.36, 6);
  const emberGeo = new DodecahedronGeometry(0.28, 0);

  for (let i = 0; i < cornerCoords.length; i++) {
    const [cx, cz] = cornerCoords[i];
    const cy = terrainHeight(cx, cz, reliefAmp);
    const grp = new Group();
    grp.position.set(cx, cy, cz);

    const ped = new Mesh(brazierPedGeo, obsidianMat);
    ped.position.y = 0.72;
    ped.castShadow = true;
    ped.receiveShadow = true;
    grp.add(ped);

    const bowl = new Mesh(brazierBowlGeo, stoneMat);
    bowl.position.y = 1.54;
    bowl.castShadow = true;
    grp.add(bowl);

    const ember = new Mesh(emberGeo, emberGlowMat);
    ember.position.y = 1.78;
    grp.add(ember);

    const pLight = new PointLight(0xff6e24, i < 2 ? 7.5 : 4.2, 16, 1.45);
    pLight.position.set(0, 2.2, 0);
    grp.add(pLight);
    brazierLights.push(pLight);

    root.add(grp);
  }

  // 5. Ultra-subtle ground-conforming etched tactical grid lines (low opacity so terrain rules!)
  const gridVerts: number[] = [];
  const yLift = 0.028;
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
      new LineBasicMaterial({ color: 0xc9b07a, transparent: true, opacity: 0.14 })
    )
  );

  // 6. Dramatic Gothic-Sci-Fi Ruined Citadel Backdrop (tall arches, monoliths, angular crags — ZERO toy cones/spheres!)
  const archColGeo = new BoxGeometry(0.95, 5.8, 0.95);
  const archCapGeo = new BoxGeometry(4.8, 0.85, 1.15);
  const buttressGeo = new BoxGeometry(0.65, 3.6, 1.65);
  const monolithGeo = new CylinderGeometry(0.38, 1.15, 8.2, 5);
  const cragGeo = new CylinderGeometry(0.25, 1.45, 3.4, 5);

  const backdropSpots: [number, number, number, number, "arch" | "monolith" | "wall"][] = [
    [-14.5, -10.5, 1.15, 0.22, "monolith"],
    [-7.8, -11.8, 1.25, -0.06, "arch"],
    [-0.5, -14.2, 1.45, 0.04, "monolith"],
    [7.2, -11.6, 1.22, 0.1, "arch"],
    [14.8, -10.2, 1.18, -0.2, "monolith"],
    [-15.8, -3.5, 1.05, 0.45, "wall"],
    [16.0, -3.2, 1.08, -0.42, "wall"],
  ];

  for (let i = 0; i < backdropSpots.length; i++) {
    const [bx, bz, sc, rotY, kind] = backdropSpots[i];
    const by = terrainHeight(bx, bz, reliefAmp) - 0.5;
    const g = new Group();
    g.position.set(bx, by, bz);
    g.rotation.y = rotY;
    g.scale.setScalar(sc);

    if (kind === "arch") {
      const pL = new Mesh(archColGeo, stoneMat);
      pL.position.set(-1.75, 2.9, 0);
      pL.castShadow = true;
      pL.receiveShadow = true;
      g.add(pL);
      const pR = new Mesh(archColGeo, stoneMat);
      pR.position.set(1.75, 2.9, 0);
      pR.castShadow = true;
      pR.receiveShadow = true;
      g.add(pR);
      const lintel = new Mesh(archCapGeo, obsidianMat);
      lintel.position.set(0, 5.75, 0);
      lintel.rotation.z = i % 2 === 0 ? -0.05 : 0.06;
      lintel.castShadow = true;
      g.add(lintel);
      // Glowing imperial sigil strip under arch
      const rune = new Mesh(new BoxGeometry(0.14, 3.4, 0.14), runeGlowMat);
      rune.position.set(-1.75, 2.8, 0.52);
      g.add(rune);
    } else if (kind === "wall") {
      const w = new Mesh(archCapGeo, stoneMat);
      w.scale.set(1.1, 3.2, 0.8);
      w.position.y = 1.4;
      w.castShadow = true;
      w.receiveShadow = true;
      g.add(w);
      const b1 = new Mesh(buttressGeo, obsidianMat);
      b1.position.set(-1.6, 1.7, 0.5);
      b1.castShadow = true;
      g.add(b1);
      const b2 = new Mesh(buttressGeo, obsidianMat);
      b2.position.set(1.6, 1.7, 0.5);
      b2.castShadow = true;
      g.add(b2);
    } else {
      const mono = new Mesh(monolithGeo, obsidianMat);
      mono.position.y = 3.9;
      mono.rotation.z = (i % 2 === 0 ? 1 : -1) * 0.08;
      mono.castShadow = true;
      mono.receiveShadow = true;
      g.add(mono);
      const rune = new Mesh(new BoxGeometry(0.16, 5.2, 0.16), runeGlowMat);
      rune.position.set(0, 4.1, 0.72);
      g.add(rune);
    }
    root.add(g);
  }

  // Sharp angular basalt crag formations along the outer rim (NO smooth spheres!)
  const cragSpots: [number, number, number, number][] = [
    [-12.4, -7.8, 1.1, 0.3],
    [-13.6, 1.2, 0.95, 1.1],
    [12.8, -7.4, 1.15, -0.4],
    [13.8, 1.6, 1.0, 0.8],
    [-4.2, -9.6, 0.85, 0.2],
    [4.6, -9.4, 0.9, -0.5],
  ];
  for (let i = 0; i < cragSpots.length; i++) {
    const [cx, cz, sc, rot] = cragSpots[i];
    const cy = terrainHeight(cx, cz, reliefAmp) - 0.35;
    const grp = new Group();
    grp.position.set(cx, cy, cz);
    grp.rotation.y = rot;
    const main = new Mesh(cragGeo, stoneMat);
    main.scale.set(sc * 1.1, sc * 1.25, sc * 0.9);
    main.position.y = 1.4 * sc;
    main.rotation.z = (i % 2 === 0 ? 1 : -1) * 0.18;
    main.castShadow = true;
    main.receiveShadow = true;
    grp.add(main);

    const sub = new Mesh(cragGeo, obsidianMat);
    sub.scale.set(sc * 0.75, sc * 0.8, sc * 0.7);
    sub.position.set(0.85 * sc, 0.85 * sc, 0.45 * sc);
    sub.rotation.z = (i % 2 === 0 ? -1 : 1) * 0.25;
    sub.castShadow = true;
    grp.add(sub);
    root.add(grp);
  }

  return { root, brazierLights, reliefAmp };
}
