/**
 * Shared Multi-Genre 3D Zone & Procedural Skirmish Biome Registry.
 * Engine-agnostic (reusable across Overworld strategy, cRPG exploration, and 3rd-person sectors).
 * Connected via Bethesda-style transit gates ("Fake Open World" zone principle).
 */

export type ZoneId = "kronmark_moor" | "sektor_muenster" | "alien_frontier";
export type ZoneArchitecture = "kronmark" | "muenster" | "alien";
export type ZoneTerrainKey = "water" | "road" | "sand" | "grass" | "forest" | "mountain";
export type RGB = readonly [number, number, number];

export interface ZoneTransitGate {
  to: ZoneId;
  label: string;
  protocol: "rail" | "orbital" | "aether";
}

export interface ZoneConfig {
  id: ZoneId;
  shortLabel: string;
  name: string;
  regionTag: string;
  architecture: ZoneArchitecture;
  skirmishTags: readonly string[];
  connectedZones: readonly ZoneTransitGate[];
  skyHex: number;
  fogHex: number;
  fogDensity: number;
  hemiSky: number;
  hemiGround: number;
  hemiIntensity: number;
  keyColor: number;
  keyIntensity: number;
  rimColor: number;
  rimIntensity: number;
  heroLightColor: number;
  waterColor: number;
  waterOpacity: number;
  skirtColor: number;
  moteColor: number;
  moteSize: number;
  rockTint: number;
  stoneTint: number;
  slateTint: number;
  barkTint: number;
  emberColor: number;
  emberEmissive: number;
  accentHex: number;
  pineTints: readonly [number, number, number];
  terrainRGB: Record<ZoneTerrainKey, RGB>;
  highPeakRGB: RGB;
  highGrassRGB: RGB;
  roadLinkRGB: RGB;
  townSubtitle: string;
}

export const DEFAULT_ZONE_ID: ZoneId = "kronmark_moor";

export const ZONES: readonly ZoneConfig[] = [
  {
    id: "kronmark_moor",
    shortLabel: "Grenzland",
    name: "Kronmark-Grenzland",
    regionTag: "Nordmark · Sektor I",
    architecture: "kronmark",
    skirmishTags: ["twilight_moor", "northern_pine", "basalt_citadel"],
    connectedZones: [
      { to: "sektor_muenster", label: "Westfalen-Korridor", protocol: "rail" },
      { to: "alien_frontier", label: "Orbital-Sprungtor IX", protocol: "orbital" },
    ],
    skyHex: 0x0a0f1c,
    fogHex: 0x0d1322,
    fogDensity: 0.0088,
    hemiSky: 0x4b6a96,
    hemiGround: 0x131915,
    hemiIntensity: 0.82,
    keyColor: 0xffd08c,
    keyIntensity: 2.65,
    rimColor: 0x6aa8ff,
    rimIntensity: 1.18,
    heroLightColor: 0xf6c96e,
    waterColor: 0x0c243a,
    waterOpacity: 0.88,
    skirtColor: 0x161d29,
    moteColor: 0xffc870,
    moteSize: 0.22,
    rockTint: 0x69717d,
    stoneTint: 0x7c8492,
    slateTint: 0x19212e,
    barkTint: 0x2b1e16,
    emberColor: 0xffb347,
    emberEmissive: 0xff6b12,
    accentHex: 0x38bdf8,
    pineTints: [0x14271d, 0x1b3326, 0x1a3330],
    terrainRGB: {
      water: [0.06, 0.11, 0.18],
      road: [0.38, 0.31, 0.24],
      sand: [0.38, 0.33, 0.25],
      grass: [0.14, 0.20, 0.14],
      forest: [0.09, 0.15, 0.11],
      mountain: [0.20, 0.22, 0.26],
    },
    highPeakRGB: [0.40, 0.43, 0.49],
    highGrassRGB: [0.21, 0.22, 0.17],
    roadLinkRGB: [0.36, 0.30, 0.23],
    townSubtitle: "Kronmark-Feste",
  },
  {
    id: "sektor_muenster",
    shortLabel: "Sektor Münster",
    name: "Sektor Münster · Westfalen-Kronmark",
    regionTag: "Westfalen · Domplatz & Aasee",
    architecture: "muenster",
    skirmishTags: ["westphalia_urban", "prinzipalmarkt_core", "cyberpunk_spires", "aasee_canal"],
    connectedZones: [
      { to: "kronmark_moor", label: "Nordmark-Bahn", protocol: "rail" },
      { to: "alien_frontier", label: "Dom-Relais Sprung", protocol: "aether" },
    ],
    skyHex: 0x0b111c,
    fogHex: 0x101826,
    fogDensity: 0.0082,
    hemiSky: 0x5d7aa4,
    hemiGround: 0x1a1918,
    hemiIntensity: 0.9,
    keyColor: 0xffc67a,
    keyIntensity: 2.75,
    rimColor: 0x4cc9f0,
    rimIntensity: 1.32,
    heroLightColor: 0xffbe6b,
    waterColor: 0x0a222f,
    waterOpacity: 0.9,
    skirtColor: 0x151b26,
    moteColor: 0xffd28a,
    moteSize: 0.2,
    rockTint: 0x5e6570,
    stoneTint: 0xa69b88,
    slateTint: 0x1c2533,
    barkTint: 0x2c231c,
    emberColor: 0xffc266,
    emberEmissive: 0xff8a1f,
    accentHex: 0x38bdf8,
    pineTints: [0x1c2c22, 0x22362a, 0x26342c],
    terrainRGB: {
      water: [0.05, 0.13, 0.19],
      road: [0.27, 0.26, 0.28],
      sand: [0.34, 0.31, 0.27],
      grass: [0.16, 0.20, 0.16],
      forest: [0.13, 0.15, 0.17],
      mountain: [0.19, 0.21, 0.25],
    },
    highPeakRGB: [0.34, 0.38, 0.44],
    highGrassRGB: [0.22, 0.22, 0.21],
    roadLinkRGB: [0.28, 0.27, 0.30],
    townSubtitle: "Domplatz · Münster",
  },
  {
    id: "alien_frontier",
    shortLabel: "Kepler-IX",
    name: "Kepler-IX · Asche- & Kristall-Grenzplanet",
    regionTag: "Äußerer Sektor · Xeno-Front",
    architecture: "alien",
    skirmishTags: ["volcanic_ash", "biolum_crystals", "xeno_flora", "orbital_outpost"],
    connectedZones: [
      { to: "kronmark_moor", label: "Orbital-Rücksprung", protocol: "orbital" },
      { to: "sektor_muenster", label: "Westfalen-Relais", protocol: "aether" },
    ],
    skyHex: 0x17091b,
    fogHex: 0x1f0c24,
    fogDensity: 0.0092,
    hemiSky: 0x9b4dca,
    hemiGround: 0x241016,
    hemiIntensity: 0.88,
    keyColor: 0xff7b6b,
    keyIntensity: 2.55,
    rimColor: 0x22d3ee,
    rimIntensity: 1.48,
    heroLightColor: 0x38bdf8,
    waterColor: 0x1b0c29,
    waterOpacity: 0.92,
    skirtColor: 0x1a0e20,
    moteColor: 0x38f2ff,
    moteSize: 0.25,
    rockTint: 0x3b2c3d,
    stoneTint: 0x4c4459,
    slateTint: 0x1c1626,
    barkTint: 0x2b172e,
    emberColor: 0x38f2ff,
    emberEmissive: 0x06b6d4,
    accentHex: 0xe879f9,
    pineTints: [0x2a1438, 0x18303b, 0x3d142c],
    terrainRGB: {
      water: [0.10, 0.05, 0.16],
      road: [0.26, 0.18, 0.26],
      sand: [0.33, 0.19, 0.22],
      grass: [0.21, 0.13, 0.19],
      forest: [0.14, 0.09, 0.18],
      mountain: [0.17, 0.11, 0.18],
    },
    highPeakRGB: [0.38, 0.19, 0.28],
    highGrassRGB: [0.27, 0.15, 0.22],
    roadLinkRGB: [0.28, 0.19, 0.30],
    townSubtitle: "Kepler-IX Außenposten",
  },
];

export const ZONE_BY_ID: Record<ZoneId, ZoneConfig> = {
  kronmark_moor: ZONES[0],
  sektor_muenster: ZONES[1],
  alien_frontier: ZONES[2],
};
