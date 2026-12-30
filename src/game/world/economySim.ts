/**
 * Projekt Kronmark — Stufe 2: Deterministische „Die Siedler“-Wirtschaftssimulation.
 *
 * Strikt engine-entkoppelt (keine Three.js-/DOM-/engine.ts-Abhängigkeiten),
 * 100 % deterministisch (reiner Seed-PRNG, keine Systemzeit),
 * ausgelegt auf Multi-Genre-Wiederverwendung (Strategie, cRPG, Shooter-Hub).
 */

export const CANONICAL_FACTIONS = [
  "ironcrown",
  "archon",
  "ashguild",
  "wildmark",
  "cyber_syndicate",
  "inquisition",
  "swarm",
  "symbiont",
  "void_minds",
] as const;

export type Stage2FactionId = (typeof CANONICAL_FACTIONS)[number];

export const CANONICAL_ZONES = [
  "kronmark_moor",
  "sektor_muenster",
  "alien_frontier",
] as const;

export type ZoneId = (typeof CANONICAL_ZONES)[number];

export const ECONOMY_GOODS = [
  "credits",
  "raw_ore",
  "armor_steel",
  "timber",
  "planks",
  "aether_raw",
  "munitions",
  "grain",
  "rations",
] as const;

export type EconomyGood = (typeof ECONOMY_GOODS)[number];

export type BuildingTier = 1 | 2 | 3;

export const ECONOMY_BUILDINGS = [
  "hall",
  "ore_mine",
  "foundry",
  "lumber_camp",
  "sawmill",
  "aether_well",
  "aether_relay",
  "farm_vat",
  "silo",
  "barracks",
  "market",
] as const;

export type EconomyBuildingId = (typeof ECONOMY_BUILDINGS)[number];

export type TaxPolicy = "low" | "standard" | "harsh" | "extortion";
export type PropagandaMode = "none" | "civic_duty" | "martial_zeal" | "iron_fear";

export type BottleneckKind =
  | "missing_carriers"
  | "input_starved"
  | "output_capped"
  | "low_morale"
  | "ration_deficit"
  | "convoy_disrupted";

export type BottleneckSeverity = "critical" | "warning" | "info";

export interface BuildingDef {
  readonly id: EconomyBuildingId;
  readonly name: string;
  readonly role: "command" | "extractor" | "processor" | "garrison" | "trade";
  /** Basis-Produktion pro Tag auf Stufe 1 (wird mit Tier-Skala multipliziert). */
  readonly baseOutputs: Partial<Record<EconomyGood, number>>;
  /** Basis-Verbrauch pro Tag auf Stufe 1. */
  readonly baseInputs: Partial<Record<EconomyGood, number>>;
  /** Lagerkapazitäts-Beitrag auf Stufe 1 (skaliert mit Stufe). */
  readonly storageBonus: Partial<Record<EconomyGood, number>>;
  /** Basis-Upgrade-Kosten für Stufe 1 -> 2 (Stufe 2 -> 3 kostet 1.85x). */
  readonly upgradeCostBase: Partial<Record<EconomyGood, number>>;
  /** Basis-Kredit-Unterhalt pro Tag auf Stufe 1. */
  readonly upkeepCredits: number;
}

export interface BuildingInstance {
  readonly id: EconomyBuildingId;
  readonly tier: BuildingTier;
  readonly active: boolean;
  /** Tatsächliche Auslastung im letzten Tick (0..1). */
  readonly lastUtilization: number;
  /** Produzierte Menge des Hauptguts im letzten Tick. */
  readonly lastOutput: number;
}

export interface CarrierRoute {
  readonly id: string;
  readonly label: string;
  readonly from: EconomyBuildingId;
  readonly to: EconomyBuildingId;
  readonly good: EconomyGood;
  /** Wegstrecke in normierten Segmenten (beeinflusst Trägerbedarf). */
  readonly distance: number;
  /** Zugewiesene Träger auf dieser Strecke. */
  readonly carriersAssigned: number;
  /** Empfohlene Trägerzahl für volle Lieferketten-Sättigung. */
  readonly carriersRecommended: number;
  /** Tatsächlich im letzten Tick transportierte Menge. */
  readonly lastHauled: number;
  /** Zielmenge im letzten Tick. */
  readonly lastDemand: number;
}

export interface ConvoyOrder {
  readonly id: string;
  readonly origin: ZoneId;
  readonly destination: ZoneId;
  readonly good: EconomyGood;
  readonly amount: number;
  readonly daysRemaining: number;
  readonly totalDays: number;
  readonly expectedCredits: number;
  /** Risiko 0..1 pro Konvoi für deterministische Störungsprüfung. */
  readonly risk: number;
  readonly status: "in_transit" | "arrived" | "raided";
  readonly resolvedDay?: number;
  readonly payoutCredits?: number;
}

export interface FactionEconomyProfile {
  readonly id: Stage2FactionId;
  readonly name: string;
  readonly doctrine: string;
  readonly productionMultipliers: Partial<Record<EconomyGood, number>>;
  /** Multiplikator auf Rohstoffverbrauch bei Veredelung (< 1 = effizienter). */
  readonly inputEfficiency: number;
  /** Multiplikator auf Träger-Kapazität pro Träger. */
  readonly carrierEfficiency: number;
  /** Multiplikator auf Konvoi-Erlöse. */
  readonly convoyYieldMultiplier: number;
  /** Multiplikator auf Propaganda-Moralgewinn. */
  readonly propagandaMultiplier: number;
  /** Multiplikator auf Steuer-Moralabzug (< 1 = toleranter). */
  readonly taxFrictionMultiplier: number;
  /** Multiplikator auf Gebäude-Upgrade-Kosten. */
  readonly upgradeCostMultiplier: number;
  /** Basis-Trägerpool auf Hallen-Stufe 1. */
  readonly baseCarrierPool: number;
  /** Start-Guthaben-Anpassungen. */
  readonly startingStockBonus: Partial<Record<EconomyGood, number>>;
}

export interface ZoneEconomyProfile {
  readonly id: ZoneId;
  readonly name: string;
  readonly regionType: "moorland" | "urban_ruin" | "exoworld";
  readonly yieldMultipliers: Partial<Record<EconomyGood, number>>;
  /** Basis-Gefahr für abgehende/ankommende Konvois (0..1). */
  readonly convoyRiskBase: number;
  /** Handelsprämie beim Export in diese Zone. */
  readonly tradePremium: number;
}

export interface EconomyPolicy {
  readonly tax: TaxPolicy;
  readonly propaganda: PropagandaMode;
}

export interface EconomyBottleneck {
  readonly kind: BottleneckKind;
  readonly severity: BottleneckSeverity;
  readonly targetId: string;
  readonly score: number;
  readonly summary: string;
}

export interface EconomyTickReport {
  readonly day: number;
  readonly produced: Record<EconomyGood, number>;
  readonly consumed: Record<EconomyGood, number>;
  readonly netDelta: Record<EconomyGood, number>;
  readonly taxRevenue: number;
  readonly upkeepPaid: number;
  readonly convoyCreditsEarned: number;
  readonly convoysCompleted: number;
  readonly convoysRaided: number;
  readonly moraleBefore: number;
  readonly moraleAfter: number;
  readonly efficiencyFactor: number;
  readonly rationFulfillment: number;
  readonly bottlenecks: readonly EconomyBottleneck[];
}

export interface EconomyState {
  readonly seed: number;
  readonly rngState: number;
  readonly day: number;
  readonly faction: Stage2FactionId;
  readonly zone: ZoneId;
  readonly morale: number;
  readonly garrisonSize: number;
  readonly policy: EconomyPolicy;
  readonly stockpile: Record<EconomyGood, number>;
  readonly storageCap: Record<EconomyGood, number>;
  readonly buildings: Record<EconomyBuildingId, BuildingInstance>;
  readonly routes: readonly CarrierRoute[];
  readonly totalCarriers: number;
  readonly convoys: readonly ConvoyOrder[];
  readonly nextConvoySeq: number;
  readonly lastReport: EconomyTickReport | null;
}

export interface CreateEconomyOptions {
  readonly seed: number;
  readonly faction: Stage2FactionId;
  readonly zone: ZoneId;
  readonly garrisonSize?: number;
  readonly policy?: Partial<EconomyPolicy>;
}

export interface UpgradeResult {
  readonly ok: boolean;
  readonly state: EconomyState;
  readonly newTier?: BuildingTier;
  readonly cost?: Partial<Record<EconomyGood, number>>;
  readonly reason?: string;
}

export interface AssignCarriersResult {
  readonly ok: boolean;
  readonly state: EconomyState;
  readonly assigned?: number;
  readonly freeCarriers?: number;
  readonly reason?: string;
}

export interface DispatchConvoySpec {
  readonly destination: ZoneId;
  readonly good: Exclude<EconomyGood, "credits">;
  readonly amount: number;
  readonly escortTier?: 0 | 1 | 2;
}

export interface DispatchConvoyResult {
  readonly ok: boolean;
  readonly state: EconomyState;
  readonly convoy?: ConvoyOrder;
  readonly reason?: string;
}

/**
 * Stufe 1 -> 2 -> 3 Durchsatz-Skalierung (passend zu den 3D-Festungsstufen).
 * Stufe 1: 1.00x, Stufe 2: 1.65x, Stufe 3: 2.50x.
 */
export const TIER_THROUGHPUT_SCALE: Record<BuildingTier, number> = {
  1: 1.0,
  2: 1.65,
  3: 2.5,
};

/** Lagerkapazitäts-Skalierung nach Gebäudestufe 1..3. */
export const TIER_STORAGE_SCALE: Record<BuildingTier, number> = {
  1: 1.0,
  2: 1.6,
  3: 2.4,
};

/** Kosten-Multiplikator pro Upgrade-Schritt (von 1->2 = 1.0, von 2->3 = 1.85). */
export const TIER_UPGRADE_COST_MULT: Record<1 | 2, number> = {
  1: 1.0,
  2: 1.85,
};

export const GOOD_TRADE_VALUE: Record<EconomyGood, number> = {
  credits: 1,
  raw_ore: 4,
  armor_steel: 14,
  timber: 3,
  planks: 9,
  aether_raw: 8,
  munitions: 18,
  grain: 3,
  rations: 8,
};

export const BUILDING_DEFS: Record<EconomyBuildingId, BuildingDef> = {
  hall: {
    id: "hall",
    name: "Kommandohalle",
    role: "command",
    baseOutputs: { credits: 45 },
    baseInputs: {},
    storageBonus: {
      credits: 4000,
      raw_ore: 120,
      armor_steel: 80,
      timber: 120,
      planks: 90,
      aether_raw: 80,
      munitions: 80,
      grain: 120,
      rations: 100,
    },
    upgradeCostBase: { credits: 260, planks: 30, armor_steel: 18 },
    upkeepCredits: 0,
  },
  ore_mine: {
    id: "ore_mine",
    name: "Tiefschacht-Erzmine",
    role: "extractor",
    baseOutputs: { raw_ore: 14 },
    baseInputs: {},
    storageBonus: { raw_ore: 90 },
    upgradeCostBase: { credits: 140, planks: 20 },
    upkeepCredits: 6,
  },
  foundry: {
    id: "foundry",
    name: "Panzerstahl-Gießerei",
    role: "processor",
    baseOutputs: { armor_steel: 7 },
    baseInputs: { raw_ore: 12 },
    storageBonus: { armor_steel: 70 },
    upgradeCostBase: { credits: 190, planks: 24, raw_ore: 20 },
    upkeepCredits: 10,
  },
  lumber_camp: {
    id: "lumber_camp",
    name: "Forst-Kettensägewerk",
    role: "extractor",
    baseOutputs: { timber: 16 },
    baseInputs: {},
    storageBonus: { timber: 100 },
    upgradeCostBase: { credits: 110, raw_ore: 10 },
    upkeepCredits: 4,
  },
  sawmill: {
    id: "sawmill",
    name: "Verbund-Sägewerk",
    role: "processor",
    baseOutputs: { planks: 9 },
    baseInputs: { timber: 14 },
    storageBonus: { planks: 85 },
    upgradeCostBase: { credits: 150, timber: 24, armor_steel: 8 },
    upkeepCredits: 7,
  },
  aether_well: {
    id: "aether_well",
    name: "Äther-Bohrsonde",
    role: "extractor",
    baseOutputs: { aether_raw: 10 },
    baseInputs: {},
    storageBonus: { aether_raw: 75 },
    upgradeCostBase: { credits: 180, planks: 18, armor_steel: 10 },
    upkeepCredits: 9,
  },
  aether_relay: {
    id: "aether_relay",
    name: "Äther-Relais & Munitionswerk",
    role: "processor",
    baseOutputs: { munitions: 8 },
    baseInputs: { aether_raw: 9, armor_steel: 2 },
    storageBonus: { munitions: 75 },
    upgradeCostBase: { credits: 220, armor_steel: 16, aether_raw: 18 },
    upkeepCredits: 12,
  },
  farm_vat: {
    id: "farm_vat",
    name: "Hydro-Kornbecken",
    role: "extractor",
    baseOutputs: { grain: 16 },
    baseInputs: {},
    storageBonus: { grain: 110 },
    upgradeCostBase: { credits: 115, planks: 18 },
    upkeepCredits: 4,
  },
  silo: {
    id: "silo",
    name: "Rations-Silo & Feldküche",
    role: "processor",
    baseOutputs: { rations: 11 },
    baseInputs: { grain: 14 },
    storageBonus: { rations: 110 },
    upgradeCostBase: { credits: 145, planks: 22, armor_steel: 6 },
    upkeepCredits: 6,
  },
  barracks: {
    id: "barracks",
    name: "Garnisons-Kaserne",
    role: "garrison",
    baseOutputs: {},
    baseInputs: { rations: 8, munitions: 3 },
    storageBonus: { rations: 60, munitions: 50 },
    upgradeCostBase: { credits: 200, planks: 24, armor_steel: 14 },
    upkeepCredits: 11,
  },
  market: {
    id: "market",
    name: "Konvoi-Umschlagplatz",
    role: "trade",
    baseOutputs: { credits: 32 },
    baseInputs: {},
    storageBonus: { credits: 2500 },
    upgradeCostBase: { credits: 210, planks: 28, armor_steel: 10 },
    upkeepCredits: 5,
  },
};

export const FACTION_ECONOMY_PROFILES: Record<Stage2FactionId, FactionEconomyProfile> = {
  ironcrown: {
    id: "ironcrown",
    name: "Eisenkrone",
    doctrine: "Schwerindustrie, Panzerstahl-Gießereien & eiserne Marschdisziplin",
    productionMultipliers: { raw_ore: 1.15, armor_steel: 1.3, planks: 1.05 },
    inputEfficiency: 0.96,
    carrierEfficiency: 1.05,
    convoyYieldMultiplier: 1.0,
    propagandaMultiplier: 1.15,
    taxFrictionMultiplier: 0.9,
    upgradeCostMultiplier: 0.94,
    baseCarrierPool: 16,
    startingStockBonus: { raw_ore: 25, armor_steel: 14 },
  },
  archon: {
    id: "archon",
    name: "Archon-Direktorat",
    doctrine: "Hochpräzise Äther-Relais, Energiezellen & technokratische Logistik",
    productionMultipliers: { aether_raw: 1.15, munitions: 1.25, credits: 1.1 },
    inputEfficiency: 0.92,
    carrierEfficiency: 1.15,
    convoyYieldMultiplier: 1.08,
    propagandaMultiplier: 1.0,
    taxFrictionMultiplier: 1.0,
    upgradeCostMultiplier: 1.05,
    baseCarrierPool: 15,
    startingStockBonus: { aether_raw: 20, munitions: 12 },
  },
  ashguild: {
    id: "ashguild",
    name: "Aschegilde",
    doctrine: "Plünder-Schmelzen, Söldner-Konvois & pragmatische Schrottverwertung",
    productionMultipliers: { raw_ore: 1.1, credits: 1.15, armor_steel: 1.05 },
    inputEfficiency: 0.95,
    carrierEfficiency: 1.1,
    convoyYieldMultiplier: 1.28,
    propagandaMultiplier: 0.85,
    taxFrictionMultiplier: 1.15,
    upgradeCostMultiplier: 0.92,
    baseCarrierPool: 17,
    startingStockBonus: { credits: 120, raw_ore: 15 },
  },
  wildmark: {
    id: "wildmark",
    name: "Wildmark-Pakt",
    doctrine: "Forstwirtschaft, zähe Selbstversorgung & naturgebundene Vorratsketten",
    productionMultipliers: { timber: 1.3, planks: 1.25, grain: 1.25, rations: 1.15, armor_steel: 0.88 },
    inputEfficiency: 0.95,
    carrierEfficiency: 1.08,
    convoyYieldMultiplier: 0.95,
    propagandaMultiplier: 0.9,
    taxFrictionMultiplier: 0.85,
    upgradeCostMultiplier: 0.96,
    baseCarrierPool: 16,
    startingStockBonus: { timber: 35, grain: 30 },
  },
  cyber_syndicate: {
    id: "cyber_syndicate",
    name: "Cyber-Syndikat",
    doctrine: "Schwarzmarkt-Arbitrage, Äther-Schmuggel & automatisierte Drohnen-Träger",
    productionMultipliers: { credits: 1.35, aether_raw: 1.15, munitions: 1.18, grain: 0.9 },
    inputEfficiency: 0.94,
    carrierEfficiency: 1.22,
    convoyYieldMultiplier: 1.32,
    propagandaMultiplier: 1.1,
    taxFrictionMultiplier: 0.88,
    upgradeCostMultiplier: 1.02,
    baseCarrierPool: 15,
    startingStockBonus: { credits: 180, aether_raw: 16 },
  },
  inquisition: {
    id: "inquisition",
    name: "Sanktions-Inquisition",
    doctrine: "Eiferer-Propaganda, Munitions-Zehnt & gnadenlose Garnisonszucht",
    productionMultipliers: { munitions: 1.22, armor_steel: 1.12, rations: 1.08, credits: 0.95 },
    inputEfficiency: 0.98,
    carrierEfficiency: 1.0,
    convoyYieldMultiplier: 0.9,
    propagandaMultiplier: 1.35,
    taxFrictionMultiplier: 0.72,
    upgradeCostMultiplier: 1.0,
    baseCarrierPool: 16,
    startingStockBonus: { munitions: 16, rations: 18 },
  },
  swarm: {
    id: "swarm",
    name: "Chitin-Schwarm",
    doctrine: "Biomasse-Nährkreislauf, endloser Träger-Strom & minimale Geldabhängigkeit",
    productionMultipliers: { grain: 1.4, rations: 1.35, timber: 1.1, credits: 0.75, armor_steel: 0.85 },
    inputEfficiency: 0.9,
    carrierEfficiency: 1.25,
    convoyYieldMultiplier: 0.82,
    propagandaMultiplier: 1.05,
    taxFrictionMultiplier: 0.65,
    upgradeCostMultiplier: 0.9,
    baseCarrierPool: 22,
    startingStockBonus: { grain: 45, rations: 28 },
  },
  symbiont: {
    id: "symbiont",
    name: "Symbionten-Konklave",
    doctrine: "Geschlossene Bio-Tech-Kreisläufe mit minimalem Rohstoffverlust",
    productionMultipliers: { grain: 1.15, rations: 1.18, aether_raw: 1.15, planks: 1.1 },
    inputEfficiency: 0.82,
    carrierEfficiency: 1.12,
    convoyYieldMultiplier: 1.02,
    propagandaMultiplier: 1.08,
    taxFrictionMultiplier: 0.9,
    upgradeCostMultiplier: 0.98,
    baseCarrierPool: 17,
    startingStockBonus: { aether_raw: 14, rations: 20 },
  },
  void_minds: {
    id: "void_minds",
    name: "Leeren-Denker",
    doctrine: "Psionische Resonanz-Ernte, telekinetische Logistik & hohe Munitionsdichte",
    productionMultipliers: { aether_raw: 1.4, munitions: 1.32, raw_ore: 0.9, timber: 0.9 },
    inputEfficiency: 0.88,
    carrierEfficiency: 1.3,
    convoyYieldMultiplier: 1.1,
    propagandaMultiplier: 1.2,
    taxFrictionMultiplier: 0.95,
    upgradeCostMultiplier: 1.08,
    baseCarrierPool: 14,
    startingStockBonus: { aether_raw: 32, munitions: 18 },
  },
};

export const ZONE_ECONOMY_PROFILES: Record<ZoneId, ZoneEconomyProfile> = {
  kronmark_moor: {
    id: "kronmark_moor",
    name: "Kronmark-Moor",
    regionType: "moorland",
    yieldMultipliers: { timber: 1.2, raw_ore: 1.1, grain: 0.95, aether_raw: 0.95 },
    convoyRiskBase: 0.14,
    tradePremium: 1.0,
  },
  sektor_muenster: {
    id: "sektor_muenster",
    name: "Sektor Münster",
    regionType: "urban_ruin",
    yieldMultipliers: { credits: 1.22, armor_steel: 1.15, planks: 1.08, grain: 1.05, timber: 0.85 },
    convoyRiskBase: 0.18,
    tradePremium: 1.18,
  },
  alien_frontier: {
    id: "alien_frontier",
    name: "Alien-Frontier",
    regionType: "exoworld",
    yieldMultipliers: { aether_raw: 1.38, raw_ore: 1.22, munitions: 1.15, grain: 0.82, timber: 0.78 },
    convoyRiskBase: 0.28,
    tradePremium: 1.35,
  },
};

const TAX_CONFIG: Record<TaxPolicy, { revenueMult: number; moraleDelta: number }> = {
  low: { revenueMult: 0.7, moraleDelta: 3.0 },
  standard: { revenueMult: 1.0, moraleDelta: 0.5 },
  harsh: { revenueMult: 1.35, moraleDelta: -3.5 },
  extortion: { revenueMult: 1.75, moraleDelta: -8.0 },
};

const PROPAGANDA_CONFIG: Record<
  PropagandaMode,
  { creditCost: number; moraleDelta: number; outputBonus: number }
> = {
  none: { creditCost: 0, moraleDelta: 0, outputBonus: 1.0 },
  civic_duty: { creditCost: 12, moraleDelta: 2.2, outputBonus: 1.03 },
  martial_zeal: { creditCost: 24, moraleDelta: 4.0, outputBonus: 1.08 },
  iron_fear: { creditCost: 18, moraleDelta: -1.5, outputBonus: 1.14 },
};

/** Feste Lieferketten-Topologie im Siedler-Stil. */
const DEFAULT_ROUTES: readonly Omit<
  CarrierRoute,
  "carriersAssigned" | "carriersRecommended" | "lastHauled" | "lastDemand"
>[] = [
  { id: "ore_to_foundry", label: "Erzmine -> Gießerei", from: "ore_mine", to: "foundry", good: "raw_ore", distance: 1.2 },
  { id: "steel_to_relay", label: "Gießerei -> Äther-Relais", from: "foundry", to: "aether_relay", good: "armor_steel", distance: 1.0 },
  { id: "timber_to_sawmill", label: "Forst -> Sägewerk", from: "lumber_camp", to: "sawmill", good: "timber", distance: 1.3 },
  { id: "aether_to_relay", label: "Äther-Sonde -> Relais", from: "aether_well", to: "aether_relay", good: "aether_raw", distance: 1.4 },
  { id: "munitions_to_barracks", label: "Relais -> Garnison", from: "aether_relay", to: "barracks", good: "munitions", distance: 1.1 },
  { id: "grain_to_silo", label: "Kornbecken -> Silo", from: "farm_vat", to: "silo", good: "grain", distance: 1.1 },
  { id: "rations_to_barracks", label: "Silo -> Garnison", from: "silo", to: "barracks", good: "rations", distance: 0.9 },
];

/** Deterministischer Mulberry32-Schritt (reine Funktion: gibt [value 0..1, nextState] zurück). */
function nextDetFloat(state: number): [number, number] {
  const next = (state + 0x6d2b79f5) >>> 0;
  let t = Math.imul(next ^ (next >>> 15), 1 | next);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  const value = ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  return [value, next];
}

function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v;
}

function round2(v: number): number {
  return Math.round(v * 100) / 100;
}

function emptyGoodsRecord(): Record<EconomyGood, number> {
  return {
    credits: 0,
    raw_ore: 0,
    armor_steel: 0,
    timber: 0,
    planks: 0,
    aether_raw: 0,
    munitions: 0,
    grain: 0,
    rations: 0,
  };
}

export function getFactionEconomyProfile(faction: Stage2FactionId): FactionEconomyProfile {
  return FACTION_ECONOMY_PROFILES[faction];
}

export function getZoneEconomyProfile(zone: ZoneId): ZoneEconomyProfile {
  return ZONE_ECONOMY_PROFILES[zone];
}

function computeStorageCap(buildings: Record<EconomyBuildingId, BuildingInstance>): Record<EconomyGood, number> {
  const cap = emptyGoodsRecord();
  for (const id of ECONOMY_BUILDINGS) {
    const inst = buildings[id];
    const def = BUILDING_DEFS[id];
    const scale = TIER_STORAGE_SCALE[inst.tier];
    for (const good of ECONOMY_GOODS) {
      const bonus = def.storageBonus[good];
      if (bonus) cap[good] += Math.round(bonus * scale);
    }
  }
  return cap;
}

function computeTotalCarriers(
  faction: Stage2FactionId,
  buildings: Record<EconomyBuildingId, BuildingInstance>,
): number {
  const base = FACTION_ECONOMY_PROFILES[faction].baseCarrierPool;
  const hallBonus = (buildings.hall.tier - 1) * 6;
  const marketBonus = (buildings.market.tier - 1) * 3;
  return base + hallBonus + marketBonus;
}

/** Berechnet empfohlene Trägerzahl pro Route anhand des Ziel-Bedarfs. */
function recommendedCarriersForRoute(
  route: Pick<CarrierRoute, "to" | "good" | "distance">,
  buildings: Record<EconomyBuildingId, BuildingInstance>,
  factionProfile: FactionEconomyProfile,
): number {
  const targetDef = BUILDING_DEFS[route.to];
  const targetInst = buildings[route.to];
  const baseNeed = targetDef.baseInputs[route.good] ?? 4;
  const scaledNeed = baseNeed * TIER_THROUGHPUT_SCALE[targetInst.tier] * factionProfile.inputEfficiency;
  const capacityPerCarrier = (6.5 * factionProfile.carrierEfficiency) / route.distance;
  return Math.max(1, Math.ceil(scaledNeed / capacityPerCarrier));
}

export function getBuildingUpgradeCost(
  state: EconomyState,
  buildingId: EconomyBuildingId,
): Partial<Record<EconomyGood, number>> | null {
  const inst = state.buildings[buildingId];
  if (inst.tier >= 3) return null;
  const def = BUILDING_DEFS[buildingId];
  const stepMult = TIER_UPGRADE_COST_MULT[inst.tier as 1 | 2];
  const factionMult = FACTION_ECONOMY_PROFILES[state.faction].upgradeCostMultiplier;
  const cost: Partial<Record<EconomyGood, number>> = {};
  for (const good of ECONOMY_GOODS) {
    const base = def.upgradeCostBase[good];
    if (base && base > 0) {
      cost[good] = Math.max(1, Math.round(base * stepMult * factionMult));
    }
  }
  return cost;
}

export function getUsedCarriers(state: EconomyState): number {
  let sum = 0;
  for (let i = 0; i < state.routes.length; i++) {
    sum += state.routes[i].carriersAssigned;
  }
  return sum;
}

export function createEconomyState(options: CreateEconomyOptions): EconomyState {
  const seed = (options.seed >>> 0) || 1;
  const factionProfile = FACTION_ECONOMY_PROFILES[options.faction];
  const policy: EconomyPolicy = {
    tax: options.policy?.tax ?? "standard",
    propaganda: options.policy?.propaganda ?? "civic_duty",
  };

  const buildings = {} as Record<EconomyBuildingId, BuildingInstance>;
  for (const id of ECONOMY_BUILDINGS) {
    buildings[id] = {
      id,
      tier: 1,
      active: true,
      lastUtilization: 1,
      lastOutput: 0,
    };
  }

  const storageCap = computeStorageCap(buildings);
  const stockpile: Record<EconomyGood, number> = {
    credits: 420,
    raw_ore: 32,
    armor_steel: 16,
    timber: 36,
    planks: 24,
    aether_raw: 22,
    munitions: 16,
    grain: 34,
    rations: 28,
  };

  for (const good of ECONOMY_GOODS) {
    const bonus = factionProfile.startingStockBonus[good];
    if (bonus) {
      stockpile[good] = Math.min(storageCap[good], stockpile[good] + bonus);
    }
  }

  const totalCarriers = computeTotalCarriers(options.faction, buildings);
  let remainingCarriers = totalCarriers;
  const routes: CarrierRoute[] = DEFAULT_ROUTES.map((r) => {
    const rec = recommendedCarriersForRoute(r, buildings, factionProfile);
    const assigned = Math.min(rec, remainingCarriers);
    remainingCarriers -= assigned;
    return {
      ...r,
      carriersAssigned: assigned,
      carriersRecommended: rec,
      lastHauled: 0,
      lastDemand: 0,
    };
  });

  return {
    seed,
    rngState: seed,
    day: 0,
    faction: options.faction,
    zone: options.zone,
    morale: 72,
    garrisonSize: options.garrisonSize ?? 12,
    policy,
    stockpile,
    storageCap,
    buildings,
    routes,
    totalCarriers,
    convoys: [],
    nextConvoySeq: 1,
    lastReport: null,
  };
}

export function setEconomyPolicy(
  state: EconomyState,
  policyPatch: Partial<EconomyPolicy>,
): EconomyState {
  return {
    ...state,
    policy: {
      tax: policyPatch.tax ?? state.policy.tax,
      propaganda: policyPatch.propaganda ?? state.policy.propaganda,
    },
  };
}

export function upgradeBuilding(
  state: EconomyState,
  buildingId: EconomyBuildingId,
): UpgradeResult {
  const inst = state.buildings[buildingId];
  if (!inst) {
    return { ok: false, state, reason: "Unbekanntes Gebäude: " + String(buildingId) };
  }
  if (inst.tier >= 3) {
    return { ok: false, state, reason: BUILDING_DEFS[buildingId].name + " ist bereits auf Maximalstufe 3." };
  }
  const cost = getBuildingUpgradeCost(state, buildingId);
  if (!cost) {
    return { ok: false, state, reason: "Keine Upgrade-Kosten verfügbar." };
  }

  for (const good of ECONOMY_GOODS) {
    const need = cost[good] ?? 0;
    if (need > 0 && state.stockpile[good] < need) {
      return {
        ok: false,
        state,
        cost,
        reason:
          "Zu wenig " +
          good +
          ": benötigt " +
          String(need) +
          ", vorhanden " +
          String(Math.floor(state.stockpile[good])) +
          ".",
      };
    }
  }

  const nextStockpile: Record<EconomyGood, number> = { ...state.stockpile };
  for (const good of ECONOMY_GOODS) {
    const need = cost[good] ?? 0;
    if (need > 0) nextStockpile[good] = round2(nextStockpile[good] - need);
  }

  const newTier = (inst.tier + 1) as BuildingTier;
  const nextBuildings: Record<EconomyBuildingId, BuildingInstance> = {
    ...state.buildings,
    [buildingId]: { ...inst, tier: newTier },
  };
  const nextStorageCap = computeStorageCap(nextBuildings);
  const nextTotalCarriers = computeTotalCarriers(state.faction, nextBuildings);
  const factionProfile = FACTION_ECONOMY_PROFILES[state.faction];
  const nextRoutes = state.routes.map((r) => ({
    ...r,
    carriersRecommended: recommendedCarriersForRoute(r, nextBuildings, factionProfile),
  }));

  return {
    ok: true,
    newTier,
    cost,
    state: {
      ...state,
      stockpile: nextStockpile,
      storageCap: nextStorageCap,
      buildings: nextBuildings,
      routes: nextRoutes,
      totalCarriers: nextTotalCarriers,
    },
  };
}

export function assignCarriers(
  state: EconomyState,
  routeId: string,
  count: number,
): AssignCarriersResult {
  if (!Number.isInteger(count) || count < 0) {
    return { ok: false, state, reason: "Trägeranzahl muss eine nicht-negative Ganzzahl sein." };
  }
  const idx = state.routes.findIndex((r) => r.id === routeId);
  if (idx === -1) {
    return { ok: false, state, reason: "Unbekannte Lieferroute: " + routeId };
  }

  const usedOther = getUsedCarriers(state) - state.routes[idx].carriersAssigned;
  if (usedOther + count > state.totalCarriers) {
    const available = Math.max(0, state.totalCarriers - usedOther);
    return {
      ok: false,
      state,
      freeCarriers: available,
      reason:
        "Nicht genug freie Träger: angefordert " +
        String(count) +
        ", verfügbar " +
        String(available) +
        ".",
    };
  }

  const nextRoutes = state.routes.map((r, i) =>
    i === idx ? { ...r, carriersAssigned: count } : r,
  );
  const freeCarriers = state.totalCarriers - (usedOther + count);

  return {
    ok: true,
    assigned: count,
    freeCarriers,
    state: {
      ...state,
      routes: nextRoutes,
    },
  };
}

export function dispatchConvoy(
  state: EconomyState,
  spec: DispatchConvoySpec,
): DispatchConvoyResult {
  if (spec.destination === state.zone) {
    return { ok: false, state, reason: "Konvoi-Ziel muss eine andere Zone sein." };
  }
  if (spec.amount <= 0 || !Number.isFinite(spec.amount)) {
    return { ok: false, state, reason: "Konvoi-Menge muss > 0 sein." };
  }
  if (state.stockpile[spec.good] < spec.amount) {
    return {
      ok: false,
      state,
      reason:
        "Zu wenig " +
        spec.good +
        " im Lager für Konvoi (" +
        String(Math.floor(state.stockpile[spec.good])) +
        "/" +
        String(spec.amount) +
        ").",
    };
  }

  const escortTier = spec.escortTier ?? 1;
  const escortCost = escortTier * 20;
  if (state.stockpile.credits < escortCost) {
    return {
      ok: false,
      state,
      reason:
        "Zu wenig Credits für Konvoi-Eskorte (" +
        String(Math.floor(state.stockpile.credits)) +
        "/" +
        String(escortCost) +
        ").",
    };
  }

  const originProfile = ZONE_ECONOMY_PROFILES[state.zone];
  const destProfile = ZONE_ECONOMY_PROFILES[spec.destination];
  const factionProfile = FACTION_ECONOMY_PROFILES[state.faction];
  const marketBonus = 1 + (state.buildings.market.tier - 1) * 0.14;

  const isInterplanetary =
    state.zone === "alien_frontier" || spec.destination === "alien_frontier";
  const totalDays = isInterplanetary ? 4 : 2;
  const rawRisk = (originProfile.convoyRiskBase + destProfile.convoyRiskBase) * 0.5;
  const risk = clamp(round2(rawRisk - escortTier * 0.08), 0.02, 0.45);
  const expectedCredits = Math.round(
    spec.amount *
      GOOD_TRADE_VALUE[spec.good] *
      destProfile.tradePremium *
      factionProfile.convoyYieldMultiplier *
      marketBonus,
  );

  const convoy: ConvoyOrder = {
    id: "convoy-" + String(state.nextConvoySeq),
    origin: state.zone,
    destination: spec.destination,
    good: spec.good,
    amount: spec.amount,
    daysRemaining: totalDays,
    totalDays,
    expectedCredits,
    risk,
    status: "in_transit",
  };

  const nextStockpile: Record<EconomyGood, number> = {
    ...state.stockpile,
    [spec.good]: round2(state.stockpile[spec.good] - spec.amount),
    credits: round2(state.stockpile.credits - escortCost),
  };

  return {
    ok: true,
    convoy,
    state: {
      ...state,
      stockpile: nextStockpile,
      convoys: [...state.convoys, convoy],
      nextConvoySeq: state.nextConvoySeq + 1,
    },
  };
}

/**
 * Analysiert den aktuellen Wirtschaftszustand und liefert priorisierte Engpässe.
 */
export function computeBottlenecks(state: EconomyState): EconomyBottleneck[] {
  const list: EconomyBottleneck[] = [];

  if (state.morale < 45) {
    list.push({
      kind: "low_morale",
      severity: state.morale < 25 ? "critical" : "warning",
      targetId: "hall",
      score: Math.round((50 - state.morale) * 2),
      summary:
        "Niedrige Moral (" +
        String(Math.round(state.morale)) +
        "/100) drosselt Produktion und Trägerleistung.",
    });
  }

  for (let i = 0; i < state.routes.length; i++) {
    const r = state.routes[i];
    if (r.carriersAssigned === 0 && r.carriersRecommended > 0) {
      list.push({
        kind: "missing_carriers",
        severity: "critical",
        targetId: r.id,
        score: 95,
        summary:
          "Route „" +
          r.label +
          "“ hat 0 Träger (" +
          String(r.carriersRecommended) +
          " empfohlen) — Nachschub steht still.",
      });
    } else if (r.carriersAssigned < r.carriersRecommended) {
      const ratio = r.carriersAssigned / r.carriersRecommended;
      list.push({
        kind: "missing_carriers",
        severity: ratio < 0.5 ? "critical" : "warning",
        targetId: r.id,
        score: Math.round((1 - ratio) * 80),
        summary:
          "Route „" +
          r.label +
          "“ unterbesetzt (" +
          String(r.carriersAssigned) +
          "/" +
          String(r.carriersRecommended) +
          " Träger).",
      });
    }
  }

  for (const id of ECONOMY_BUILDINGS) {
    const inst = state.buildings[id];
    const def = BUILDING_DEFS[id];
    if (!inst.active) continue;

    if (def.role === "processor" && inst.lastUtilization < 0.7) {
      list.push({
        kind: "input_starved",
        severity: inst.lastUtilization < 0.35 ? "critical" : "warning",
        targetId: id,
        score: Math.round((1 - inst.lastUtilization) * 85),
        summary:
          def.name +
          " läuft nur auf " +
          String(Math.round(inst.lastUtilization * 100)) +
          " % (Rohstoff- oder Träger-Engpass).",
      });
    }

    if (id === "barracks" && inst.lastUtilization < 0.8) {
      list.push({
        kind: "ration_deficit",
        severity: inst.lastUtilization < 0.4 ? "critical" : "warning",
        targetId: "barracks",
        score: Math.round((1 - inst.lastUtilization) * 90),
        summary:
          "Garnisons-Versorgung unter Soll (" +
          String(Math.round(inst.lastUtilization * 100)) +
          " %) — Rationen/Munition knapp.",
      });
    }
  }

  for (const good of ECONOMY_GOODS) {
    if (good === "credits") continue;
    const cap = state.storageCap[good];
    if (cap > 0 && state.stockpile[good] >= cap * 0.96) {
      list.push({
        kind: "output_capped",
        severity: "info",
        targetId: good,
        score: 30,
        summary:
          "Lager für " +
          good +
          " nahezu voll (" +
          String(Math.floor(state.stockpile[good])) +
          "/" +
          String(cap) +
          ") — Überproduktion verpufft.",
      });
    }
  }

  for (let i = 0; i < state.convoys.length; i++) {
    const c = state.convoys[i];
    if (c.status === "raided" && c.resolvedDay === state.day) {
      list.push({
        kind: "convoy_disrupted",
        severity: "warning",
        targetId: c.id,
        score: 65,
        summary:
          "Konvoi " +
          c.id +
          " nach " +
          ZONE_ECONOMY_PROFILES[c.destination].name +
          " wurde überfallen.",
      });
    }
  }

  // Nash Profil + ALB-Fund: Codepoint statt localeCompare (locale-unabhaengig, deterministisch).
  list.sort((a, b) => b.score - a.score || (a.targetId < b.targetId ? -1 : a.targetId > b.targetId ? 1 : 0));
  return list;
}

/**
 * Führt genau 1 oder mehrere deterministische Wirtschaftstage aus.
 * Reine Funktion: mutiert state nicht.
 */
export function stepEconomyTick(state: EconomyState, ticks = 1): EconomyState {
  if (ticks <= 0) return state;
  let current = state;
  for (let step = 0; step < ticks; step++) {
    current = runSingleDayTick(current);
  }
  return current;
}

function runSingleDayTick(state: EconomyState): EconomyState {
  const day = state.day + 1;
  let rngState = state.rngState;
  const factionProfile = FACTION_ECONOMY_PROFILES[state.faction];
  const zoneProfile = ZONE_ECONOMY_PROFILES[state.zone];
  const taxCfg = TAX_CONFIG[state.policy.tax];
  const propCfg = PROPAGANDA_CONFIG[state.policy.propaganda];

  const stock: Record<EconomyGood, number> = { ...state.stockpile };
  const produced = emptyGoodsRecord();
  const consumed = emptyGoodsRecord();

  // Effizienzfaktor aus aktueller Moral (0..100 -> 0.55x .. 1.30x) + Propaganda-Arbeitsdruck
  const moraleFactor = 0.55 + (clamp(state.morale, 0, 100) / 100) * 0.75;
  const efficiencyFactor = round2(moraleFactor * propCfg.outputBonus);

  const nextBuildings: Record<EconomyBuildingId, BuildingInstance> = { ...state.buildings };

  // Phase 1: Rohstoff-Extraktoren & Kommando/Markt
  let taxRevenue = 0;
  let upkeepPaid = 0;

  for (const id of ECONOMY_BUILDINGS) {
    const inst = state.buildings[id];
    const def = BUILDING_DEFS[id];
    if (!inst.active) continue;

    const tierScale = TIER_THROUGHPUT_SCALE[inst.tier];
    upkeepPaid += def.upkeepCredits * (1 + (inst.tier - 1) * 0.45);

    if (def.role === "extractor" || def.role === "command" || def.role === "trade") {
      let mainOut = 0;
      for (const good of ECONOMY_GOODS) {
        const base = def.baseOutputs[good];
        if (!base) continue;
        const fMult = factionProfile.productionMultipliers[good] ?? 1.0;
        const zMult = zoneProfile.yieldMultipliers[good] ?? 1.0;
        let amount = base * tierScale * fMult * zMult * efficiencyFactor;
        if (good === "credits" && id === "hall") {
          amount *= taxCfg.revenueMult;
          taxRevenue += amount;
        }
        const headroom = Math.max(0, state.storageCap[good] - stock[good]);
        const added = Math.min(amount, headroom);
        stock[good] = round2(stock[good] + added);
        produced[good] = round2(produced[good] + added);
        mainOut += added;
      }
      nextBuildings[id] = {
        ...inst,
        lastUtilization: 1,
        lastOutput: round2(mainOut),
      };
    }
  }

  // Phase 2: Träger-Kapazität pro Lieferroute berechnen
  const routeDeliverCap = new Map<string, number>();
  const nextRoutes: CarrierRoute[] = state.routes.map((route) => {
    const rec = recommendedCarriersForRoute(route, nextBuildings, factionProfile);
    const capPerCarrier = (6.5 * factionProfile.carrierEfficiency * moraleFactor) / route.distance;
    const maxHaul = route.carriersAssigned * capPerCarrier;
    const key = route.to + ":" + route.good;
    routeDeliverCap.set(key, (routeDeliverCap.get(key) ?? 0) + maxHaul);
    return {
      ...route,
      carriersRecommended: rec,
      lastHauled: 0,
      lastDemand: 0,
    };
  });

  // Phase 3: Veredelungs-Ketten in topologischer Reihenfolge (Gießerei vor Äther-Relais, Silo vor Kaserne)
  const processingOrder: EconomyBuildingId[] = ["foundry", "sawmill", "aether_relay", "silo", "barracks"];
  const routeUsage = new Map<string, { hauled: number; demand: number }>();
  let rationFulfillment = 1;

  for (const id of processingOrder) {
    const inst = state.buildings[id];
    const def = BUILDING_DEFS[id];
    if (!inst.active) continue;

    const tierScale = TIER_THROUGHPUT_SCALE[inst.tier];
    const garrisonScale = id === "barracks" ? Math.max(0.5, state.garrisonSize / 12) : 1;

    // Bestimme limitierenden Faktor über alle benötigten Inputs (Lager + Trägerkapazität)
    let ratio = 1;
    const requiredInputs: Partial<Record<EconomyGood, number>> = {};
    for (const good of ECONOMY_GOODS) {
      const baseIn = def.baseInputs[good];
      if (!baseIn) continue;
      const need = baseIn * tierScale * garrisonScale * factionProfile.inputEfficiency;
      requiredInputs[good] = need;
      const key = id + ":" + good;
      const haulCap = routeDeliverCap.get(key) ?? need;
      const available = Math.min(stock[good], haulCap);
      const inputRatio = need > 0 ? clamp(available / need, 0, 1) : 1;
      if (inputRatio < ratio) ratio = inputRatio;
      routeUsage.set(key, { hauled: 0, demand: round2(need) });
    }

    // Verbrauch anwenden
    for (const good of ECONOMY_GOODS) {
      const need = requiredInputs[good];
      if (!need) continue;
      const used = round2(need * ratio);
      stock[good] = round2(Math.max(0, stock[good] - used));
      consumed[good] = round2(consumed[good] + used);
      const key = id + ":" + good;
      const prev = routeUsage.get(key);
      if (prev) routeUsage.set(key, { hauled: used, demand: prev.demand });
    }

    if (id === "barracks") {
      rationFulfillment = round2(ratio);
      nextBuildings[id] = {
        ...inst,
        lastUtilization: round2(ratio),
        lastOutput: 0,
      };
      continue;
    }

    // Output anwenden
    let mainOut = 0;
    for (const good of ECONOMY_GOODS) {
      const baseOut = def.baseOutputs[good];
      if (!baseOut) continue;
      const fMult = factionProfile.productionMultipliers[good] ?? 1.0;
      const zMult = zoneProfile.yieldMultipliers[good] ?? 1.0;
      const targetOut = baseOut * tierScale * fMult * zMult * efficiencyFactor * ratio;
      const headroom = Math.max(0, state.storageCap[good] - stock[good]);
      const added = Math.min(targetOut, headroom);
      stock[good] = round2(stock[good] + added);
      produced[good] = round2(produced[good] + added);
      mainOut += added;
    }

    nextBuildings[id] = {
      ...inst,
      lastUtilization: round2(ratio),
      lastOutput: round2(mainOut),
    };
  }

  // Routen-Telemetrie aktualisieren
  const finalRoutes: CarrierRoute[] = nextRoutes.map((route) => {
    const usage = routeUsage.get(route.to + ":" + route.good);
    return usage
      ? { ...route, lastHauled: usage.hauled, lastDemand: usage.demand }
      : route;
  });

  // Phase 4: Konvoi-Fortschritt & deterministische Ankunft/Überfall-Prüfung
  let convoyCreditsEarned = 0;
  let convoysCompleted = 0;
  let convoysRaided = 0;
  const nextConvoys: ConvoyOrder[] = [];

  for (let i = 0; i < state.convoys.length; i++) {
    const c = state.convoys[i];
    if (c.status !== "in_transit") {
      if (c.resolvedDay !== undefined && day - c.resolvedDay <= 5) {
        nextConvoys.push(c);
      }
      continue;
    }

    const rem = c.daysRemaining - 1;
    if (rem > 0) {
      nextConvoys.push({ ...c, daysRemaining: rem });
    } else {
      const [roll, nextRng] = nextDetFloat(rngState);
      rngState = nextRng;
      if (roll < c.risk) {
        convoysRaided++;
        const salvage = Math.round(c.expectedCredits * 0.25);
        convoyCreditsEarned += salvage;
        stock.credits = round2(Math.min(state.storageCap.credits, stock.credits + salvage));
        produced.credits = round2(produced.credits + salvage);
        nextConvoys.push({
          ...c,
          daysRemaining: 0,
          status: "raided",
          resolvedDay: day,
          payoutCredits: salvage,
        });
      } else {
        convoysCompleted++;
        convoyCreditsEarned += c.expectedCredits;
        stock.credits = round2(Math.min(state.storageCap.credits, stock.credits + c.expectedCredits));
        produced.credits = round2(produced.credits + c.expectedCredits);
        nextConvoys.push({
          ...c,
          daysRemaining: 0,
          status: "arrived",
          resolvedDay: day,
          payoutCredits: c.expectedCredits,
        });
      }
    }
  }

  // Phase 5: Unterhalt, Propaganda-Kosten & Moral-Entwicklung
  const totalCreditDrain = round2(upkeepPaid + propCfg.creditCost);
  const actualDrain = Math.min(stock.credits, totalCreditDrain);
  stock.credits = round2(stock.credits - actualDrain);
  consumed.credits = round2(consumed.credits + actualDrain);

  const moraleBefore = state.morale;
  const taxMorale =
    taxCfg.moraleDelta < 0
      ? taxCfg.moraleDelta * factionProfile.taxFrictionMultiplier
      : taxCfg.moraleDelta;
  const propMorale =
    propCfg.moraleDelta > 0
      ? propCfg.moraleDelta * factionProfile.propagandaMultiplier
      : propCfg.moraleDelta;
  const rationMorale = rationFulfillment >= 0.9 ? 1.5 : -(1 - rationFulfillment) * 9.0;
  const unpaidPenalty = actualDrain < totalCreditDrain ? -4.0 : 0;
  const meanReversion = (65 - moraleBefore) * 0.04;
  const moraleAfter = round2(
    clamp(moraleBefore + taxMorale + propMorale + rationMorale + unpaidPenalty + meanReversion, 0, 100),
  );

  const netDelta = emptyGoodsRecord();
  for (const good of ECONOMY_GOODS) {
    netDelta[good] = round2(produced[good] - consumed[good]);
  }

  const nextStateBase: EconomyState = {
    ...state,
    rngState,
    day,
    morale: moraleAfter,
    stockpile: stock,
    buildings: nextBuildings,
    routes: finalRoutes,
    convoys: nextConvoys,
    lastReport: null,
  };

  const bottlenecks = computeBottlenecks(nextStateBase);
  const report: EconomyTickReport = {
    day,
    produced,
    consumed,
    netDelta,
    taxRevenue: round2(taxRevenue),
    upkeepPaid: round2(upkeepPaid),
    convoyCreditsEarned: round2(convoyCreditsEarned),
    convoysCompleted,
    convoysRaided,
    moraleBefore,
    moraleAfter,
    efficiencyFactor,
    rationFulfillment,
    bottlenecks,
  };

  return {
    ...nextStateBase,
    lastReport: report,
  };
}
