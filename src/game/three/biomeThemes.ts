import type { Terrain } from "../engine";

export interface BiomeTheme3D {
  skyHex: number;
  fogHex: number;
  fogNear: number;
  fogFar: number;
  sunHex: number;
  sunIntensity: number;
  sunPos: [number, number, number];
  hemiSkyHex: number;
  hemiGroundHex: number;
  hemiIntensity: number;
  rimHex: number;
  rimIntensity: number;
  groundTintHex: number;
  pbrUrl: string;
  reliefAmp: number;
  roughness: number;
  metalness: number;
}

export const BIOME_THEMES_3D: Record<Terrain | "siege", BiomeTheme3D> = {
  grass: {
    skyHex: 0x161d24,
    fogHex: 0x182128,
    fogNear: 15,
    fogFar: 36,
    sunHex: 0xffe4c4,
    sunIntensity: 2.3,
    sunPos: [-9, 13, 7],
    hemiSkyHex: 0x6b8da8,
    hemiGroundHex: 0x263523,
    hemiIntensity: 0.75,
    rimHex: 0x38bdf8,
    rimIntensity: 0.9,
    groundTintHex: 0x3a4d34,
    pbrUrl: "/game/pbr/ruined_cobble.webp",
    reliefAmp: 0.14,
    roughness: 0.9,
    metalness: 0.05,
  },
  forest: {
    skyHex: 0x0f181a,
    fogHex: 0x121f21,
    fogNear: 13,
    fogFar: 32,
    sunHex: 0xd8f3dc,
    sunIntensity: 2.0,
    sunPos: [-10, 14, 6],
    hemiSkyHex: 0x4b7778,
    hemiGroundHex: 0x1c2b21,
    hemiIntensity: 0.72,
    rimHex: 0x2dd4bf,
    rimIntensity: 0.95,
    groundTintHex: 0x2b3e2e,
    pbrUrl: "/game/pbr/basalt_stone.webp",
    reliefAmp: 0.18,
    roughness: 0.92,
    metalness: 0.06,
  },
  mountain: {
    skyHex: 0x131722,
    fogHex: 0x171c28,
    fogNear: 14,
    fogFar: 34,
    sunHex: 0xe2e8f0,
    sunIntensity: 2.4,
    sunPos: [-8, 15, 8],
    hemiSkyHex: 0x7c8ea8,
    hemiGroundHex: 0x262933,
    hemiIntensity: 0.7,
    rimHex: 0x60a5fa,
    rimIntensity: 1.05,
    groundTintHex: 0x474c57,
    pbrUrl: "/game/pbr/basalt_stone.webp",
    reliefAmp: 0.24,
    roughness: 0.85,
    metalness: 0.14,
  },
  sand: {
    skyHex: 0x211916,
    fogHex: 0x261d18,
    fogNear: 14,
    fogFar: 34,
    sunHex: 0xffcfa3,
    sunIntensity: 2.6,
    sunPos: [-10, 12, 8],
    hemiSkyHex: 0xa68567,
    hemiGroundHex: 0x3b2c20,
    hemiIntensity: 0.75,
    rimHex: 0xf59e0b,
    rimIntensity: 0.9,
    groundTintHex: 0x6e5942,
    pbrUrl: "/game/pbr/ruined_cobble.webp",
    reliefAmp: 0.16,
    roughness: 0.92,
    metalness: 0.05,
  },
  road: {
    skyHex: 0x14161e,
    fogHex: 0x191c26,
    fogNear: 14,
    fogFar: 34,
    sunHex: 0xfde6c4,
    sunIntensity: 2.35,
    sunPos: [-9, 13, 8],
    hemiSkyHex: 0x7b889e,
    hemiGroundHex: 0x2b2928,
    hemiIntensity: 0.72,
    rimHex: 0x38bdf8,
    rimIntensity: 1.0,
    groundTintHex: 0x524e4b,
    pbrUrl: "/game/pbr/ruined_cobble.webp",
    reliefAmp: 0.08,
    roughness: 0.84,
    metalness: 0.12,
  },
  water: {
    skyHex: 0x0e1824,
    fogHex: 0x112030,
    fogNear: 13,
    fogFar: 32,
    sunHex: 0xcbe8ff,
    sunIntensity: 2.2,
    sunPos: [-8, 13, 8],
    hemiSkyHex: 0x5e90b8,
    hemiGroundHex: 0x182b3b,
    hemiIntensity: 0.78,
    rimHex: 0x22d3ee,
    rimIntensity: 1.1,
    groundTintHex: 0x2f4b5e,
    pbrUrl: "/game/pbr/weathered_metal.webp",
    reliefAmp: 0.1,
    roughness: 0.45,
    metalness: 0.35,
  },
  siege: {
    skyHex: 0x171219,
    fogHex: 0x1e1620,
    fogNear: 13,
    fogFar: 32,
    sunHex: 0xffd2a6,
    sunIntensity: 2.45,
    sunPos: [-9, 14, 7],
    hemiSkyHex: 0x8a758c,
    hemiGroundHex: 0x2b2024,
    hemiIntensity: 0.7,
    rimHex: 0xf97316,
    rimIntensity: 1.15,
    groundTintHex: 0x4b464a,
    pbrUrl: "/game/pbr/weathered_metal.webp",
    reliefAmp: 0.1,
    roughness: 0.78,
    metalness: 0.24,
  },
};

export function resolveBiomeTheme3D(terrain: Terrain, isSiege?: boolean): BiomeTheme3D {
  if (isSiege) return BIOME_THEMES_3D.siege;
  return BIOME_THEMES_3D[terrain] ?? BIOME_THEMES_3D.grass;
}
