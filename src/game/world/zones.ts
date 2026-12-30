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

/** Nur das Grenzland hat eine Karte in der Engine; die übrigen Sektoren sind gesperrt. */
export function zoneLockedDe(z: ZoneConfig): string | null {
  return z.id === DEFAULT_ZONE_ID ? null : `${z.shortLabel}: noch nicht bereisbar. Dieser Sektor hat noch keine Karte, gespielt wird nur im Grenzland.`;
}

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
    skyHex: 0x0c1324,
    fogHex: 0x10192b,
    fogDensity: 0.0076,
    hemiSky: 0x678cc2,
    hemiGround: 0x182119,
    hemiIntensity: 0.76,
    keyColor: 0xffdca0,
    keyIntensity: 2.75,
    rimColor: 0x74b5ff,
    rimIntensity: 1.38,
    heroLightColor: 0xf6c96e,
    waterColor: 0x0c2842,
    waterOpacity: 0.88,
    skirtColor: 0x1a2230,
    moteColor: 0xffcf78,
    moteSize: 0.2,
    rockTint: 0x798290,
    stoneTint: 0x9aa2ae,
    slateTint: 0x222c3c,
    barkTint: 0x4b382a,
    emberColor: 0xffb347,
    emberEmissive: 0xff6b12,
    accentHex: 0x38bdf8,
    pineTints: [0x244632, 0x2d543a, 0x213d34],
    terrainRGB: {
      water: [0.08, 0.16, 0.24],
      road: [0.46, 0.43, 0.37],
      sand: [0.50, 0.45, 0.36],
      grass: [0.19, 0.31, 0.16],
      forest: [0.11, 0.19, 0.12],
      mountain: [0.28, 0.31, 0.36],
    },
    highPeakRGB: [0.52, 0.56, 0.63],
    highGrassRGB: [0.25, 0.33, 0.19],
    roadLinkRGB: [0.44, 0.41, 0.36],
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
    skyHex: 0x0e1728,
    fogHex: 0x131f33,
    fogDensity: 0.0072,
    hemiSky: 0x7aa2d8,
    hemiGround: 0x21241f,
    hemiIntensity: 0.80,
    keyColor: 0xffe0aa,
    keyIntensity: 2.85,
    rimColor: 0x56d0ff,
    rimIntensity: 1.52,
    heroLightColor: 0xffc876,
    waterColor: 0x0c2b3d,
    waterOpacity: 0.9,
    skirtColor: 0x192332,
    moteColor: 0xffd794,
    moteSize: 0.19,
    rockTint: 0x767f8c,
    stoneTint: 0xcbb896,
    slateTint: 0x253042,
    barkTint: 0x4f3c2d,
    emberColor: 0xffc66e,
    emberEmissive: 0xff8a1f,
    accentHex: 0x38bdf8,
    pineTints: [0x274c35, 0x335d3e, 0x2a4b40],
    terrainRGB: {
      water: [0.07, 0.18, 0.26],
      road: [0.31, 0.33, 0.37],
      sand: [0.54, 0.49, 0.40],
      grass: [0.20, 0.32, 0.17],
      forest: [0.12, 0.21, 0.14],
      mountain: [0.27, 0.30, 0.36],
    },
    highPeakRGB: [0.48, 0.53, 0.60],
    highGrassRGB: [0.27, 0.35, 0.20],
    roadLinkRGB: [0.31, 0.33, 0.37],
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
    skyHex: 0x190b22,
    fogHex: 0x220f2c,
    fogDensity: 0.0084,
    hemiSky: 0xae5ee0,
    hemiGround: 0x28131c,
    hemiIntensity: 0.96,
    keyColor: 0xff8c78,
    keyIntensity: 2.85,
    rimColor: 0x22e3f8,
    rimIntensity: 1.62,
    heroLightColor: 0x38bdf8,
    waterColor: 0x1f0e32,
    waterOpacity: 0.92,
    skirtColor: 0x1e1026,
    moteColor: 0x38f2ff,
    moteSize: 0.24,
    rockTint: 0x4d3c52,
    stoneTint: 0x625874,
    slateTint: 0x241d32,
    barkTint: 0x3a2040,
    emberColor: 0x38f2ff,
    emberEmissive: 0x06b6d4,
    accentHex: 0xe879f9,
    pineTints: [0x3d1e54, 0x1d4654, 0x541d3c],
    terrainRGB: {
      water: [0.12, 0.07, 0.21],
      road: [0.36, 0.28, 0.39],
      sand: [0.46, 0.28, 0.31],
      grass: [0.29, 0.19, 0.29],
      forest: [0.20, 0.14, 0.27],
      mountain: [0.24, 0.17, 0.27],
    },
    highPeakRGB: [0.48, 0.27, 0.38],
    highGrassRGB: [0.38, 0.23, 0.33],
    roadLinkRGB: [0.37, 0.29, 0.41],
    townSubtitle: "Kepler-IX Außenposten",
  },
];

export const ZONE_BY_ID: Record<ZoneId, ZoneConfig> = {
  kronmark_moor: ZONES[0],
  sektor_muenster: ZONES[1],
  alien_frontier: ZONES[2],
};
