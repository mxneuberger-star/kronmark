import { cellIdx, deployRows, FIELD, fieldCols, fieldMove, fieldRows, inField, isLongShot, placeObstacles, WIDE_FIELD } from "./battlefield";
import { buyerOf, canDeliver, CARAVAN_ORDER, caravanMines, caravanPrice, FRIENDLY, MAX_CARAVANS, rivalPact, shiftOthers, shiftTie, supplied, tickTies, tieOf, wordGiven, type CityTie, type EnvoyState } from "./ties";
import { biomeAt, cityGuard, heldCities, isWorld, WORLD_CALDER_REST, WORLD_CITIES, WORLD_GOAL, WORLD_REVEAL, WORLD_RIVAL_DAY, WORLD_SIZE } from "./worldMap";
import { canSplitUp, chiefOf, dropParty, lead, partiesOf } from "./parties";
import { bindCrew, branchFx, crewNote, freeCrew, loseCrew, TOWN_BRANCHES } from "./townBranch";
import { cleanWays, CREED_FX, CREEDS, hasCreed, keystoneEase, talentsOf, treasuryGold, wayDays } from "./ways";
import { hexDirection, hexDistance, hexNeighbors, hexStep } from "./hex";
import {
  ARTS,
  BAG_MAX,
  BUILDINGS,
  MARKET,
  RES_LABEL,
  SKILL_IDS,
  SKILLS,
  PSY_SPELL_IDS,
  PSY_SPEC,
  SPELL_IDS,
  SPELLS,
  type PsySpellId,
  UNITS,
  unitLabel,
  UNIT_BRANCHES,
  UNIT_ABILITIES,
  GEAR_PRICES,
  GEAR_UPGRADE_COSTS,
  MAX_GEAR_TIER,
  GEAR_RUNES,
  GEAR_RUNE_IDS,
  ARENA_MODIFIERS,
  ARENA_MOD_IDS,
  MERCHANT_BUNDLES,
  PENDULUM,
  RUNE_SMITH,
  PLAYABLE_FACTIONS,
  type GearRuneId,
  COMBAT_PROPS,
  COMBAT_PROP_KINDS,
  SURFACE_INFO,
  TECH_TREE,
  TECH_IDS,
  TECH_BRANCH_LABELS,
  COMBAT_GRID_COLS,
  COMBAT_GRID_ROWS,
  GRID_SURFACE_INFO,
  ORIGIN_DOCTRINES,
  ORIGIN_DOCTRINE_IDS,
  HERO_EPITHETS,
  OCCULT_RELIC_EVENT_IDS,
  MARKET_GOODS,
  FORTRESS_SLOT_COUNT,
  FORTRESS_SLOTS,
  CHAIN_IDS,
  BUILDING_CHAINS,
  EDICT_IDS,
  EDICT_COOLDOWN_DAYS,
  PROVINCE_EDICTS,
  TAX_LEVEL_IDS,
  TAX_TIERS,
  MARKET_BASE_PRICE,
  MARKET_MIN_INDEX,
  MARKET_MAX_INDEX,
  MARKET_DRIFT_PER_UNIT,
  MARKET_DAILY_MEAN_REVERT,
  MARKET_DAILY_UNIT_CAP,
  MARKET_MIN_SPREAD_RATIO,
  MARKET_ESCORT_COSTS,
  MARKET_ESCORT_THREAT_REDUCTION,
  MAX_ROUTES_PER_TOWN,
  MAX_ROUTES_PER_PLAYER,
  COOP_TRADE_MAX_BONUS_PCT,
  COOP_TRADE_MAX_GOLD_PER_DAY,
  REBEL_ORDER_THRESHOLD,
  REBEL_ORDER_RESET,
  VICTORY_ORDER_CAMP,
  VICTORY_ORDER_REBELS,
  REBEL_COOLDOWN_DAYS,
  type ChainId,
  type BuildingTier,
  type BuildingTierEffects,
  type BuildingTierDef,
  type BuildingChainDef,
  type FortressSlotMeta,
  type EdictId,
  type ProvinceEdictDef,
  type TaxLevel,
  type TaxTierDef,
  type SurfaceId,
  type CombatPropKind,
  type ArenaModId,
  type TechBranch,
  type TechId,
  type TechDef,
  type ResearchState,
  type GridTileSurface,
  type CombatGridTile,
  type DoctrineId,
  type OriginDoctrineDef,
  type HeroEpithetDef,
  type OccultRelicEventId,
  type MerchantBundleId,
  HERO_ORIGINS,
  HERO_TRAITS,
  HERO_ATTR_IDS,
  HERO_POINT_BUY_BUDGET,
  HERO_ATTR_START_MAX,
  HERO_ATTR_CAP,
  HERO_ATTR_BREAKPOINT,
  HERO_CLASSES,
  HERO_KEYSTONE_IDS,
  HERO_KEYSTONES,
  MAX_HERO_KEYSTONES,
  TALENT_BRANCH_IDS,
  TALENT_TIER2_REQ_POINTS,
  TALENT_KEYSTONE_REQ_POINTS,
  TALENT_TREE,
  GEAR_SET_IDS,
  GEAR_SETS,
  type HeroAttrId,
  type HeroAttributes,
  type HeroClassId,
  type TalentBranchId,
  type HeroKeystoneId,
  type GearSetId,
  type UnitBranch,
  type PlayableFactionId,
  type HeroOriginId,
  type HeroTraitId,
  type UnitAbilityDef,
  buildingById,
  type ArtId,
  type BuildingId,
  type MarketGood,
  type ResKey,
  type SkillId,
  type SlotId,
  type SpellId,
  type UnitId,
  VETERAN_RANKS,
  EVOLUTION_CAP,
  EVOLUTION_IDS,
  UNIT_EVOLUTIONS,
  EVOLUTION_PATHS_BY_UNIT,
  SPECIAL_UNIT_UNLOCKS,
  GNOSIS_CORE_IDS,
  GNOSIS_CORES,
  MAX_GNOSIS_CORES_PER_ARTIFACT,
  TRANSMUTE_RECIPES,
  TRANSMUTE_SELL_CAP_RATIO,
  OVERCHARGE_SPEC,
  type VetRank,
  type VeteranRankDef,
  type EvolutionId,
  type UnitEvolutionDef,
  type GnosisCoreId,
  type GnosisCoreDef,
  type ArtifactTier,
  AI_INTENT_LABELS_DE,
  CALDER_REACTIONS_DE,
  DIPLOMACY_MEMORY_DE,
  MEMORY_REASON_SPEC,
  DIPLOMACY_STANCE_LABELS_DE,
  WORLD_RUMORS_DE,
  PASS17_AI_LIMITS,
  type AiIntent,
  type CalderReactionTrigger,
  type CommanderReactionDe,
  type DiplomacyMemoryKey,
  type DiplomacyMemoryEntryDe,
  type MemoryReason,
  type DiplomacyStance,
  type WorldRumorCategory,
  type WorldRumorDe,
  FORTRESS_BATTLEFIELD_RADIUS,
  NIGREDO_RELIQUARY_DISCOUNT_PCT,
  IRON_TITHE_RELIQUARY_DISCOUNT_PCT,
  MAX_RELIQUARY_DISCOUNT_PCT,
  SEVEN_SEALS_START_DAY,
  SEVEN_SEALS_ARCHON_OATH_START_DAY,
  SEVEN_SEALS_INTERVAL_DAYS,
  SEVEN_SEALS_MAX_SEALS,
  SEVEN_SEALS_RIFT_SEAL_COST,
  SEVEN_SEALS_DEFS,
  SEAL_PHASE_LABELS_DE,
  EXPEDITION_OATH_IDS,
  EXPEDITION_OATHS,
  DIFFICULTY_SCORE_PCT,
  CALDER_TECH_COUNTER_DE,
  SIEGE_WALL_COL,
  SIEGE_GATE_ROW,
  SIEGE_GATE_PROP_ID,
  SIEGE_GATE_HP_BY_TIER,
  SIEGE_WALL_COVER_PCT,
  CAMPAIGN_CHAPTERS_DE,
  type CampaignActId,
  type CampaignChoiceDef,
  type CampaignChapterDef,
  type SealCrisisPhase,
  type SealDef,
  type ExpeditionOathId,
  type ExpeditionOathDef,
} from "./content";

export const MAP_W = 84;
export const MAP_H = 84;
export const MAP_SIZES = [36, 60, 84, 96, 160, 256] as const;
export type MapSize = (typeof MAP_SIZES)[number];
export const SAVE_KEY = "kronmark-v2";

export type Terrain = "grass" | "forest" | "water" | "mountain" | "road" | "sand";
/** "welt" ist die große Weltkarte: Sie trägt alle vier Landschaften, siehe worldMap.ts. */
export type MapBiome = "kronmark" | "frostmark" | "aschewueste" | "blutmoor" | "welt";
export const MAP_BIOME_IDS: readonly string[] = ["kronmark", "frostmark", "aschewueste", "blutmoor", "welt"];
export type HeroHelm = "krone" | "kapuze" | "vollhelm" | "ohne";
export interface HeroLook { armor: string; cloak: string; helm: HeroHelm }
const HERO_HELMS: readonly string[] = ["krone", "kapuze", "vollhelm", "ohne"];
function normalizeHeroLook(v: unknown): HeroLook | undefined {
  const l = v as Partial<HeroLook> | undefined;
  if (!l || typeof l !== "object") return undefined;
  const hex = (c: unknown, d: string) => (typeof c === "string" && c.length === 7 && c[0] === "#" ? c : d);
  return { armor: hex(l.armor, "#4b5563"), cloak: hex(l.cloak, "#7f1d1d"), helm: (HERO_HELMS.includes(l.helm as string) ? l.helm : "ohne") as HeroHelm };
}
export type Mode = "title" | "handoff" | "map" | "town" | "combat" | "victory";
export type GameMode = "solo" | "hotseat" | "coop";

// ── Pass 21: Coop Balance, Tile Reach Diagnosis & Post-Combat Summary Constants ──
export const COOP_CALDER_START_ARMY_MUL = 1.4;
export const COOP_CALDER_WEEKLY_GROWTH_MUL = 1.35;
export const COOP_CALDER_IRON_START_ARMY_MUL = 1.55;
export const COOP_CALDER_IRON_WEEKLY_GROWTH_MUL = 1.45;
export const COOP_CALDER_MAX_STACK_GROWTH = 250;
export const COOP_FLANKING_MAX_DIST = 3;
export const COOP_FLANKING_MORALE_BONUS = 1;
export const COOP_CAPITAL_RECAPTURE_DAYS = 3;
const SOLO_RECAPTURE_DAYS = 7;
export const PATH_DIAGNOSE_MAX_MP = 500;

export type TileReachReason = "ok" | "low_mp" | "blocked" | "water" | "oob" | "same_tile";

export interface TileReachDiagnosis {
  reachable: boolean;
  reason: TileReachReason;
  mpNeeded: number;
  mpLeft: number;
  daysNeeded: number;
  labelDe: string;
}

export interface CombatSummaryLoss {
  id: string;
  name: string;
  lost: number;
}

export interface CombatSummaryLoot {
  gold?: number;
  wood?: number;
  ore?: number;
  gems?: number;
  crystals?: number;
  artifactName?: string;
  /** Beutel war voll: Das Relikt liegt als Truhe auf dem Kampffeld. */
  artifactLeft?: boolean;
}

export interface CombatSummary {
  battleId: string;
  victor: "player" | "enemy" | "retreat";
  enemyName: string;
  playerLosses: CombatSummaryLoss[];
  enemyLosses: CombatSummaryLoss[];
  xpGained: number;
  leveledUp: boolean;
  loot: CombatSummaryLoot;
  gateBreached?: boolean;
  flankingBonus?: boolean;
  turnCount: number;
  quickCombat?: boolean;
  /** Ordnung, die der Sieg über ein Lager in der nächsten eigenen Festung bewirkt hat. */
  orderGain?: VictoryOrderPreview;
  /** Letzte ausgeführte Kampfaktion vor Kampfende (für vollständige Todesanimation vor Ergebnis-Overlay). */
  finalAction?: CombatAction;
}

export interface CoopCapitalCountdown {
  playerId: 0 | 1;
  townId: number;
  daysLeft: number;
}

export interface Stack {
  unitId: UnitId;
  count: number;
  vet?: number;
  upgraded?: boolean;
  bleeding?: number;
  burning?: number;
  branch?: UnitBranch;
  abilityCd?: number;
  xp?: number;
  rank?: VetRank;
  evolution?: EvolutionId;
}

export type Stance = "off" | "foe" | "red" | "blue";
export type { HeroAttrId, HeroAttributes, HeroClassId, TalentBranchId, HeroKeystoneId, GearSetId };
export type HeroStance = "normal" | "march" | "camp";
export type CrownDecree = "none" | "roads" | "tax" | "muster";
export type Difficulty = "relaxed" | "kronmark" | "iron";

export const DIFFICULTIES: Record<Difficulty, { name: string; blurb: string }> = {
  relaxed: { name: "Entspannt", blurb: "+1.000 Startgold, +4 Holz/Erz, milder Fürst Calder. Ab Tag 18 zieht höchstens ein Rudel zugleich gegen deine Minen. Lager wachsen bis Tag 57 um 4 % je Woche, Nebelwehr rüstet nur im Solo-Feldzug auf, halb so schnell." },
  kronmark: { name: "Kronmark", blurb: "Größere Lager, die bis Tag 57 jede Woche um 8 % wachsen. Ab Tag 9 ziehen bis zu zwei Rudel zugleich gegen deine Minen. Nebelwehr rüstet im Solo-Feldzug wöchentlich auf." },
  iron: { name: "Eisern", blurb: "−500 Startgold, stärkerer und schnellerer Fürst Calder. Sehr große Lager, bis Tag 57 +12 % je Woche. Ab Tag 9 ziehen bis zu drei Rudel zugleich gegen deine Minen. Nebelwehr rüstet nur im Solo-Feldzug auf, um ein Viertel schneller." },
};

/**
 * Stellschrauben je Schwierigkeitsgrad, gemessen mit scripts/measure-balance.mts.
 * campStart: Groesse der neutralen Lager zu Spielbeginn. campGrowth: ihr Zuwachs je Woche (wie in Heroes III), bis Tag GROWTH_LAST_DAY.
 * campStacks: Zahl der Haufen, in die sich ein Lager zu Kampfbeginn aufteilt (campFormation).
 * packArchers: Wegelagerer (Fernkampf) je Wolf in reinen Wolfsrudeln, damit Langbogen den Startkampf nicht allein entscheiden.
 * raids, raidFromDay, raidEveryDays: So viele Rudel sind je Spielerseite höchstens zugleich auf Streifzug, ab welchem Tag und in welchem Abstand neue aufbrechen (stepRaids).
 * defenderMuster: Faktor auf den Wochenzuwachs des Solo-Verteidigers der Gegnerfestung. Großes Feld: überall mal 0,85, das Verhältnis der Grade bleibt (Entspannt halb, Eisern ein Viertel schneller).
 */
export const DIFFICULTY_RULES: Record<Difficulty, { campStart: number; campGrowth: number; defenderMuster: number; packArchers: number; campStacks: number; raids: number; raidFromDay: number; raidEveryDays: number }> = {
  relaxed: { campStart: 1, campGrowth: 0.04, defenderMuster: 0.425, packArchers: 0, campStacks: 2, raids: 1, raidFromDay: 18, raidEveryDays: 6 },
  kronmark: { campStart: 1.3, campGrowth: 0.08, defenderMuster: 0.85, packArchers: 0.2, campStacks: 4, raids: 2, raidFromDay: 9, raidEveryDays: 3 },
  iron: { campStart: 1.6, campGrowth: 0.12, defenderMuster: 1.06, packArchers: 0.25, campStacks: 5, raids: 3, raidFromDay: 9, raidEveryDays: 3 },
};
/** Letzter Wochenbeginn, an dem Lager und Solo-Verteidiger noch wachsen. */
export const GROWTH_LAST_DAY = 57;
/** Kleinster Haufen, der beim Aufteilen eines Lagers entsteht. */
export const CAMP_STACK_MIN = 3;
/** Mehr Haufen passen nicht in die Startaufstellung einer Seite. */
export const CAMP_STACKS_MAX = 5;
/** Zuwachs des Solo-Verteidigers in der ersten Woche bei Faktor 1; steigt bis zur DEFENDER_MUSTER_MAX_WEEK auf das Vierfache. */
export const DEFENDER_MUSTER_MAX_WEEK = 4;
export const DEFENDER_WEEKLY_MUSTER: readonly { unitId: UnitId; count: number }[] = [
  { unitId: "pike", count: 10 },
  { unitId: "bow", count: 6 },
  { unitId: "rider", count: 3 },
];

export type HeroSpec = "tactician" | "archmage" | "warlord";

export const HERO_SPECS: Record<HeroSpec, { name: string; blurb: string }> = {
  tactician: { name: "Feldherr", blurb: "+1 Angriff, +1 Kampf-Initiative & +2 Marschpunkte." },
  archmage: { name: "Erzmagier", blurb: "+6 Max-Mana, +20 % Blitz-Schaden & +2 Mana über Nacht." },
  warlord: { name: "Blutvogt", blurb: "+1 Verteidigung, +10 % Nahkampf-Schaden & +100 Gold/Tag." },
};

export const HERO_STANCES: Record<HeroStance, { name: string; blurb: string }> = {
  normal: { name: "Normal", blurb: "Ausgewogener Marsch ohne Abzüge." },
  march: { name: "Eilmarsch", blurb: "+30 % Marschpunkte, aber −1 Moral im Kampf." },
  camp: { name: "Lager", blurb: "+1 Verteidigung im Kampf und +3 Mana über Nacht." },
};

export const CROWN_DECREES: Record<CrownDecree, { name: string; blurb: string }> = {
  none: { name: "Kein Erlass", blurb: "Kein aktiver Kron-Erlass." },
  roads: { name: "Wegbau", blurb: "+2 Marschpunkte für den eigenen Helden am Tagesanfang." },
  tax: { name: "Kriegssteuer", blurb: "+20 % Tagesgold aus Städten und Minen." },
  muster: { name: "Musterung", blurb: "+20 % Wochenwuchs in eigenen Städten." },
};

export type CouncilPillar = "war" | "realm" | "arcane";
export type CouncilTechId =
  | "war1" | "war2" | "war3"
  | "realm1" | "realm2" | "realm3"
  | "arcane1" | "arcane2" | "arcane3";

export interface CouncilTechDef {
  id: CouncilTechId;
  pillar: CouncilPillar;
  tier: 1 | 2 | 3;
  name: string;
  blurb: string;
  requires?: CouncilTechId;
  cost: Partial<Record<ResKey, number>>;
}

export const COUNCIL_TECHS: readonly CouncilTechDef[] = [
  { id: "war1", pillar: "war", tier: 1, name: "Waffenschmiede", blurb: "+1 Angriff für den Helden.", cost: { ore: 2, crystal: 1 } },
  { id: "war2", pillar: "war", tier: 2, name: "Kriegskunst", blurb: "+1 Angriff und +1 Verteidigung.", requires: "war1", cost: { crystal: 2, gems: 1 } },
  { id: "war3", pillar: "war", tier: 3, name: "Banner der Krone", blurb: "+1 Kampfmoral für alle eigenen Haufen.", requires: "war2", cost: { crystal: 3, gems: 2 } },
  { id: "realm1", pillar: "realm", tier: 1, name: "Zollrecht", blurb: "+150 Gold pro Tag.", cost: { wood: 2, ore: 1 } },
  { id: "realm2", pillar: "realm", tier: 2, name: "Steinbrücken", blurb: "+2 maximale Marschpunkte.", requires: "realm1", cost: { wood: 2, ore: 2 } },
  { id: "realm3", pillar: "realm", tier: 3, name: "Kronkammer", blurb: "+300 Gold und +1 Kristall pro Tag.", requires: "realm2", cost: { crystal: 2, gems: 2 } },
  { id: "arcane1", pillar: "arcane", tier: 1, name: "Runenstudium", blurb: "+4 maximales Mana.", cost: { crystal: 1, gems: 1 } },
  { id: "arcane2", pillar: "arcane", tier: 2, name: "Manakanal", blurb: "+2 Mana am Tagesanfang.", requires: "arcane1", cost: { crystal: 2, gems: 1 } },
  { id: "arcane3", pillar: "arcane", tier: 3, name: "Erzmagie", blurb: "Blitz macht +6 Grundschaden (30 / 37 auf bloß).", requires: "arcane2", cost: { crystal: 2, gems: 3 } },
];

export interface CommanderAiState {
  intent: AiIntent;
  targetId: string | null;
  targetPos: { x: number; y: number } | null;
  targetLabel?: string;
  score: number;
  reason: string;
  lockTurnsLeft: number;
  lockUntilDay: number;
  evaluatedDay: number;
  counterBranch?: TechBranch | null;
  counterStrategy?: string;
}

export interface MemoryEntry {
  reason: MemoryReason;
  delta: number;
  day: number;
  decayPerWeek: number;
}

export interface FactionMemory {
  factionId: string;
  name: string;
  attitude: number;
  stance: DiplomacyStance;
  entries: MemoryEntry[];
  lastDecayWeek?: number;
}

export interface WorldTickerEntry {
  id: string;
  day: number;
  category: WorldRumorCategory | "calder" | "diplomacy";
  text: string;
  speaker?: string;
  targetPos?: { x: number; y: number } | null;
}

export interface WorldBossState {
  id: string;
  name: string;
  x: number;
  y: number;
  waypoints: Array<{ x: number; y: number }>;
  waypointIndex: number;
  nextSectorLabel: string;
  telegraphedDay: number;
  alive: boolean;
}

export interface KnockbackResult {
  moved: boolean;
  from: { x: number; y: number };
  to: { x: number; y: number };
  collision: "none" | "wall" | "unit" | "prop";
  impactDmgTarget: number;
  impactDmgOther: number;
  otherUnitIdx?: number;
  triggeredPropId?: string;
  fireStepDmg?: number;
  exposedApplied?: boolean;
  immuneReason?: "guard" | "automaton";
}

export interface Lord {
  name: string;
  x: number;
  y: number;
  campX: number;
  campY: number;
  mp: number;
  maxMp: number;
  army: Stack[];
  alive: boolean;
  stance: Exclude<Stance, "off">;
  aiState?: CommanderAiState;
  gold?: number;
  initialPower?: number;
  reprieveUntil?: number;
  /** Weltkarte: So lange lässt er nach einer Eroberung die Städte in Ruhe. */
  cityRestUntil?: number;
  lastSeenHeroPos?: [{ x: number; y: number; day: number } | null, { x: number; y: number; day: number } | null];
}

export interface Site {
  id: string;
  x: number;
  y: number;
  kind: "shrine" | "hermit" | "camp" | "watchtower" | "well" | "wonder" | "cave";
  title: string;
  text: string;
  used: boolean;
}

export interface Quest {
  id: string;
  title: string;
  text: string;
  done: boolean;
  /** Platz in der Höhle, solange der Kampf läuft und danach. */
  pick?: EventPick;
  /** Nur gegeneinander zu zweit: wem der Auftrag gehört. Fehlt er, gilt er für alle. */
  by?: 0 | 1;
}

export type EventPick = "a" | "b" | "c";

export interface Mine {
  x: number;
  y: number;
  resource: ResKey;
  yield: number;
  owner: 0 | 1 | null;
  lordHold?: boolean;
  /** Stadt, in die der Wagen fährt, wenn der Spieler es so will. Fehlt sie, fährt er in die nächste eigene. */
  caravanTo?: number;
}

export interface Monster {
  x: number;
  y: number;
  name: string;
  army: Stack[];
  rebelTownId?: number;
  /** Streifzug gegen die Mine eines Spielers. home ist das alte Lager, back der Rückweg dorthin. */
  raid?: { x: number; y: number; home: { x: number; y: number }; back?: boolean };
}

export type NpcEffectType = "captureTown" | "captureMine" | "raidRoute" | "attack" | "trade" | "grow" | "flee" | "clearCamp";

/** Ein sichtbarer Zug einer Figur nach "Zug beenden". Nur Anzeige: Die Regeln lesen ihn nie. */
export interface NpcMove {
  kind: "lord" | "roamer" | "merchant" | "worldBoss" | "convoy" | "outrider";
  id?: string;
  name: string;
  /** Start bis Ziel, alle Felder. Ein einzelnes Feld heißt: stehen geblieben, aber gewirkt. */
  path: Array<{ x: number; y: number }>;
  effect?: { type: NpcEffectType; x: number; y: number; textDe: string };
  /** Seite, deren Besitz betroffen ist. Sie erfährt die Wirkung auch ohne Sicht. */
  side?: 0 | 1;
}

export interface Chest {
  x: number;
  y: number;
  gold: number;
  art?: ArtId;
}

export interface SlotBuildProgress {
  targetTier: BuildingTier;
  daysLeft: number;
  paidCost: Partial<Record<ResKey, number>>;
}

export interface SlotBuilding {
  chain: ChainId;
  tier: 0 | BuildingTier;
  building?: SlotBuildProgress | null;
}

export interface TownEconomy {
  slots: (SlotBuilding | null)[];
  tax: TaxLevel;
  order: number;
  edict: EdictId;
  edictCooldownUntilDay: number;
  rebelCooldown: number;
  bankruptPaused?: boolean;
}

export interface TownEconomySummary {
  townId: number;
  tax: TaxLevel;
  order: number;
  orderBand: "stable" | "neutral" | "unrest" | "revolt";
  dailyOrderDelta: number;
  edict: EdictId;
  edictCooldownDaysLeft: number;
  rebelCooldown: number;
  bankruptPaused: boolean;
  taxGoldMul: number;
  growthPct: number;
  slotGoldPerDay: number;
  slotOrePerDay: number;
  slotCrystalPerDay: number;
  slotGemsEvery3Days: number;
  upkeepGoldPerDay: number;
  forgeDiscountPct: number;
  recruitDiscountPct: number;
  extraTradeRoutes: number;
  maxTradeRoutes: number;
  manaRegenPerDay: number;
  garrisonStrengthPct: number;
  garrisonDefBonus: number;
  raidReductionPct: number;
  tradeYieldPct: number;
  marketSpreadReductionPct: number;
  activeBuildSlot: number | null;
}

export type SupplyStatus = "active" | "blockaded" | "plundered";

export interface SupplyRoute {
  id: string;
  owner: 0 | 1;
  townId: number;
  mineX: number;
  mineY: number;
  resource: ResKey;
  baseYield: number;
  tier: 1 | 2 | 3;
  path: Array<{ x: number; y: number }>;
  progress: number;
  direction: 1 | -1;
  status: SupplyStatus;
  blockaded: boolean;
  plunderCooldown: number;
  unbrokenDays: number;
}

export interface TradeRoute {
  id: string;
  owner: 0 | 1;
  fromTownId: number;
  toTownId: number;
  partnerSide: "self" | "coop" | "faction";
  baseGoldPerDay: number;
  escortLevel: 0 | 1 | 2;
  threatScore: number;
  highThreatDays: number;
  raidedDaysLeft: number;
}

export interface DynamicMarketState {
  priceIndex: Record<MarketGood, number>;
  prevPriceIndex: Record<MarketGood, number>;
  dailyUsed: [Record<MarketGood, number>, Record<MarketGood, number>];
}

export interface TradeDiplomacyState {
  tradePact: boolean;
  embargoedBy: [boolean, boolean];
  breachPenaltyUntilDay: [number, number];
}

export interface MarketQuote {
  good: MarketGood;
  basePrice: number;
  priceIndex: number;
  trend: "up" | "flat" | "down";
  buyPrice: number;
  sellPrice: number;
  spreadPct: number;
  dailyUsed: number;
  dailyRemaining: number;
  dailyCap: number;
}

export interface Town {
  id: number;
  name: string;
  x: number;
  y: number;
  /** null = freie Stadt der Weltkarte. */
  owner: 0 | 1 | null;
  buildings: BuildingId[];
  builtToday: boolean;
  /** Erster Tag, an dem die Bauleute nach einem großen Bau wieder frei sind. */
  crewUntil?: number;
  /** Gewählte Ausbauten, siehe townBranch.ts. */
  branches?: Partial<Record<BuildingId, 0 | 1>>;
  /** Ausbau, an dem die Bauleute noch arbeiten. Er wirkt erst, wenn sie frei sind. */
  growing?: BuildingId;
  pool: Partial<Record<UnitId, number>>;
  garrison?: Stack[];
  /** Wer heute Krieger in die Wache gab, und wie weit sie noch konnten. Nur bei mehreren Heeren. */
  guardMarch?: { day: number; mp: number; pid: number };
  soldGear?: ArtId[];
  economy?: TownEconomy;
  lordHold?: boolean;
}

export interface Hero {
  /** Nummer des Heeres, 0 oder nichts ist der Bannerherr. */
  pid?: number;
  /** Trupp ohne Held: kämpft, hält Minen und Städte, sammelt aber keine Erfahrung und öffnet keine Orte. */
  troop?: boolean;
  name: string;
  x: number;
  y: number;
  mp: number;
  maxMp: number;
  attack: number;
  defense: number;
  xp: number;
  level: number;
  skills: Partial<Record<SkillId, number>>;
  bag: ArtId[];
  worn: Partial<Record<SlotId, ArtId>>;
  spent: string[];
  trail: boolean;
  marchStance?: HeroStance;
  army: Stack[];
  mana?: number;
  maxMana?: number;
  spells?: SpellId[];
  spec?: HeroSpec;
  faction?: PlayableFactionId;
  origin?: HeroOriginId;
  traits?: HeroTraitId[];
  portrait?: string;
  gearUpgrades?: Partial<Record<ArtId, number>>;
  gearRunes?: Partial<Record<ArtId, GearRuneId>>;
  gearTiers?: Partial<Record<ArtId, ArtifactTier>>;
  gearCores?: Partial<Record<ArtId, GnosisCoreId>>;
  gearOvercharged?: Partial<Record<ArtId, boolean>>;
  gearSellCap?: Partial<Record<ArtId, number>>;
  doctrine?: DoctrineId;
  crest?: string;
  epithet?: string;
  freeRunes?: GearRuneId[];
  attrs?: HeroAttributes;
  unspentAttrPoints?: number;
  unspentTalentPoints?: number;
  keystones?: HeroKeystoneId[];
  classId?: HeroClassId;
  look?: HeroLook;
}

export interface Player {
  name: string;
  resources: Record<ResKey, number>;
  /** Das Heer, das gerade geführt wird. */
  hero: Hero;
  /** Weitere eigene Heere auf der Karte, siehe parties.ts. */
  reserve?: Hero[];
  /** Geschlagene Helden, die in der Gaststätte wieder anzuheuern sind. */
  wounded?: Hero[];
  decree?: CrownDecree;
  decreeWeek?: number;
  exploredTier?: number;
  council?: CouncilTechId[];
  /** Kurs des Kronrats und die Woche, in der er gesetzt wurde, siehe ways.ts. */
  course?: CouncilPillar;
  courseWeek?: number;
  /** Endgültige Grundsätze: je Weg die erste oder zweite Wahl. */
  creeds?: Partial<Record<CouncilPillar, 0 | 1>>;
  research?: ResearchState;
  warChestSpent?: Partial<Record<WarChestActionId, number>>;
}

export interface Combatant {
  side: 0 | 1;
  unitId: UnitId;
  count: number;
  topHp: number;
  acted: boolean;
  retaliated: boolean;
  waited: boolean;
  haste: number;
  guard: boolean;
  blessed?: boolean;
  warded?: boolean;
  moraleDone?: boolean;
  vet?: number;
  upgraded?: boolean;
  bleeding?: number;
  burning?: number;
  branch?: UnitBranch;
  abilityCd?: number;
  x?: number;
  y?: number;
  mp?: number;
  maxMp?: number;
  xp?: number;
  rank?: VetRank;
  evolution?: EvolutionId;
  steamVeilUsed?: boolean;
  nigredoOilUsed?: boolean;
  bloodHealRound?: number;
  bloodHealPctThisRound?: number;
  psyAegis?: number;
  psyWillBroken?: number;
  shattered?: boolean;
  psyPrecog?: number;
  /** Rückt vor, ohne zu schlagen: Bis zum Rundenende trifft Fernkampf schwächer (MARCH_SPEC). */
  marching?: boolean;
}

export type Side = 0 | 1;

export interface CombatProp {
  id: string;
  kind: CombatPropKind;
  side: Side;
  intact: boolean;
  x?: number;
  y?: number;
  hp?: number;
  allyAura?: boolean;
}

export interface FortressBattlefieldContext {
  townId: number;
  townName: string;
  owner: 0 | 1;
  /** Öllachen auf der Gegnerseite. Fehlt in älteren Spielständen. */
  oilFields?: number;
  /** Seite mit dem Segen der Kathedrale. Fehlt in älteren Spielständen. */
  blessedSide?: Side | null;
  burningRubbleTiles: number;
  unrestMoralePenalty: boolean;
  distance: number;
  summaryLabels: string[];
}

export interface SiegeBattleState {
  isSiege: boolean;
  fortressName: string;
  wallCol: number;
  gateRow: number;
  gatePropId: string;
  gateHp: number;
  gateMaxHp: number;
  gateBreached: boolean;
  wallCoverPct: number;
  bastionTier: number;
}

export const CALDER_BOSS_SPEC = {
  auraByDifficulty: {
    relaxed: { attack: 0, defense: 0 },
    kronmark: { attack: 1, defense: 1 },
    iron: { attack: 2, defense: 2 },
  },
  enrageThresholdPct: 0.5,
  enrageAttackBonus: 1,
  enrageInitBonus: 1,
  minXpReward: 36,
  manaByDifficulty: {
    relaxed: 0,
    kronmark: 10,
    iron: 16,
  },
  /**
   * Paket C1: Schadensfaktor je Seite für Schläge, Gegenschläge und Fähigkeiten in der Schlacht gegen Calder.
   * Ohne ihn verliert Calders Heer in Runde 1 schon 40-70 % seiner Lebenspunkte und die Schlacht endet in Runde 2.
   * Nur im Solo-Spiel: nur dort wächst Calders Heer mit dem Tag (NAS 2b), nur dort ist es gemessen.
   * Zauber, Fässer und Rückstoß bleiben ungedämpft. Seite 0 = Spieler, Seite 1 = Calder.
   */
  soloDamageMul: { 0: 0.55, 1: 0.43 },
  phase1Spells: ["bolt", "shatter", "slow"] as readonly SpellId[],
  phase2ExtraSpells: ["psy_mind_rend", "psy_shatter_will"] as readonly SpellId[],
} as const;

export interface CalderBossState {
  isBoss: true;
  lordName: string;
  phase: 1 | 2;
  enraged: boolean;
  enrageThresholdPower: number;
  auraAttackBonus: number;
  auraDefenseBonus: number;
  mana?: number;
  maxMana?: number;
}

export interface Combat {
  units: Combatant[];
  order: number[];
  cursor: number;
  round: number;
  log: string[];
  kind: "monster" | "hero" | "siege" | "lord";
  siegeWall?: boolean;
  siegeState?: SiegeBattleState | null;
  bossState?: CalderBossState | null;
  monsterIndex: number | null;
  destX: number;
  destY: number;
  standX: number;
  standY: number;
  waitPhase: boolean;
  prize: number;
  relicUsed: boolean;
  guardUsed: boolean;
  volley: boolean;
  bannerStrike: boolean;
  sureLuck: boolean;
  exposed: number | null;
  spellUsed?: boolean;
  terrain?: Terrain;
  lastAction?: CombatAction;
  arenaMod?: ArenaModId;
  aiAbilityRound?: number;
  aiSpellRound?: number;
  props?: CombatProp[];
  surfaces?: Record<Side, SurfaceId>;
  grid?: CombatGridTile[];
  /** Je Seite verbraucht. Ältere Stände kennen nur ein Ja oder Nein für beide. */
  catalystUsed?: boolean | Record<Side, boolean>;
  vanguardBlockUsed?: Record<Side, boolean>;
  initialFoePower?: number;
  fortressContext?: FortressBattlefieldContext | null;
  enemyName?: string;
  initialPlayerArmy?: Stack[];
  initialEnemyArmy?: Stack[];
  coopFlankingBonus?: boolean;
  /** Nachschub bei Kampfbeginn je Seite; fehlt in alten Spielständen. */
  supplied?: [boolean, boolean];
  psyResonance?: Record<Side, number>;
  psyMoraleDelta?: Record<Side, number>;
  firstSpellCast?: Record<Side, boolean>;
  firstKillMorale?: Record<Side, boolean>;
}

export interface CombatAction {
  seq: number;
  kind: "melee" | "ranged" | "ability" | "spell" | "wait" | "prop";
  actorIdx: number;
  targetIdx: number | null;
  dmg: number;
  backDmg: number;
  killed: number;
  flanking?: boolean;
  abilityId?: string;
  spellId?: string;
  ranged?: boolean;
  crit?: boolean;
  statusTag?: string;
  killedAll?: boolean;
  propKind?: CombatPropKind;
  surface?: SurfaceId;
  chainIds?: string[];
  knockback?: KnockbackResult;
  comboId?: CombatComboId;
  synergyIds?: TacticalSynergyId[];
  gateBreachedNow?: boolean;
}

export interface HeroMoveTelemetry {
  seq: number;
  side: 0 | 1;
  from: { x: number; y: number };
  to: { x: number; y: number };
}

export interface BattleScar {
  x: number;
  y: number;
  side: 0 | 1;
  heavy: boolean;
  day: number;
}

export interface Game {
  w: number;
  h: number;
  terrain: Terrain[];
  mines: Mine[];
  monsters: Monster[];
  chests: Chest[];
  towns: Town[];
  players: [Player, Player];
  turn: 0 | 1;
  day: number;
  mode: Mode;
  focusTown: number | null;
  combat: Combat | null;
  log: string[];
  chronicle?: string[];
  /** Züge der Figuren beim letzten Tageswechsel, in Zugreihenfolge. Lesen über npcMovesFor. */
  dayMoves?: NpcMove[];
  scars?: BattleScar[];
  bloodToll?: number;
  difficulty?: Difficulty;
  truceUntilDay?: number;
  activeMapEvent?: MapEventId | null;
  resolvedMapEvents?: string[];
  activeCrisisEvent?: CrisisEventId | null;
  resolvedCrisisEvents?: string[];
  crisisEventsTriggered?: number;
  eventSites?: MapEventSite[];
  merchants?: WanderingMerchant[];
  activeMerchantId?: string | null;
  note: string;
  debug: boolean;
  winner: 0 | 1 | null;
  seed: number;
  seen: [boolean[], boolean[]];
  offer: 0 | 1 | null;
  deals: SkillId[];
  lord: Lord | null;
  sites: Site[];
  quests: Quest[];
  event: string | null;
  solo?: boolean;
  coop?: boolean;
  coopOutcome?: "victory" | "defeat";
  coopCapitalCountdown?: CoopCapitalCountdown | null;
  lastCombatSummary?: CombatSummary | null;
  combatSeq?: number;
  lastMove?: HeroMoveTelemetry;
  tradeRoutes?: TradeRoute[];
  supplyRoutes?: SupplyRoute[];
  marketState?: DynamicMarketState;
  tradeDiplomacy?: TradeDiplomacyState;
  /** Verhältnis zu den freien Städten der Weltkarte, je Stadtnummer. */
  cityTies?: Record<number, CityTie>;
  envoy?: EnvoyState;
  factionMemory?: Record<string, FactionMemory>;
  worldTicker?: WorldTickerEntry[];
  worldBoss?: WorldBossState | null;
  aiTelemetry?: { lastDayMs: number; fieldsComputed: number; roamersMoved: number; day: number };
  oaths?: ExpeditionOathId[];
  sevenSeals?: SevenSealsState | null;
  campaign?: CampaignState | null;
  biome?: MapBiome;
  /** Spieler 1 hat schon einmal Truppen angeworben (geführter Einstieg). */
  hired?: boolean;
  /** Erzählte Szenen: Szene -> getroffene Wahl, dazu der Tag der letzten Szene. */
  story?: StoryState;
}

export interface StoryState {
  picks: Record<string, string>;
  lastDay: number;
}

export interface CampaignState {
  currentAct: CampaignActId;
  pendingAct: CampaignActId | null;
  choices: Partial<Record<CampaignActId, string>>;
  completedActs: CampaignActId[];
  chronicleNotes: string[];
}

export interface PleromaRift {
  id: string;
  sealIndex: number;
  x: number;
  y: number;
  sectorLabel: string;
  sealed: boolean;
  sealedBy?: 0 | 1 | null;
  sealedDay?: number;
  pairedRiftId?: string | null;
  channeledBy?: 0 | 1 | null;
  channeledDay?: number | null;
}

export interface SevenSealsState {
  phase: SealCrisisPhase;
  openedSeals: number;
  sealedCount: number;
  activeRifts: PleromaRift[];
  marketPressurePct: number;
  bossEnragePct: number;
  startedDay: number | null;
  resolvedDay: number | null;
  lastSealDay: number;
  coopSyncRequired: boolean;
  coopSyncCount: number;
}

export interface ShareSeedPayload {
  size: number;
  seed: number;
  difficulty: Difficulty;
  coop: boolean;
  oaths: ExpeditionOathId[];
  /** Fehlt bei der Kronmark und in älteren Codes. */
  biome?: MapBiome;
}

export interface ExpeditionChronicleEntry {
  id: string;
  shareCode: string;
  seed: number;
  size: number;
  difficulty: Difficulty;
  coop: boolean;
  oaths: ExpeditionOathId[];
  outcome: "victory" | "defeat" | "sealed" | "ongoing";
  days: number;
  sealsSealed: number;
  score: number;
  heroName: string;
  recordedAtDay: number;
  /** 2 = Wertung mit Schwierigkeitsgrad. Nur solche Einträge zählen für die Bestmarke. */
  rules?: 2;
  /** Zwei Rivalen an einem PC: keine Bestmarke. */
  hotseat?: true;
}

export function cloneGame(state: Game): Game {
  const { terrain, seen, ...rest } = state;
  const g = structuredClone(rest) as Game;
  g.terrain = terrain;
  g.seen = seen;
  return g;
}

function cloneCombatState(state: Game): Game {
  return {
    ...state,
    combat: state.combat ? structuredClone(state.combat) : null,
  };
}

export function blankRes(gold = 0): Record<ResKey, number> {
  return { gold, wood: 0, ore: 0, crystal: 0, gems: 0 };
}

function rng32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function idx(x: number, y: number, w = MAP_W) {
  return y * w + x;
}

export function inMap(x: number, y: number, w = MAP_W, h = MAP_H) {
  return x >= 0 && y >= 0 && x < w && y < h;
}

export function terrainAt(g: Game, x: number, y: number): Terrain {
  return g.terrain[idx(x, y, g.w)] ?? "grass";
}

export function current(g: Game): Player {
  return g.players[g.turn];
}

export function otherIndex(i: 0 | 1): 0 | 1 {
  return i === 0 ? 1 : 0;
}

export function pushLog(g: Game, line: string) {
  g.log = [line, ...g.log].slice(0, 12);
  g.chronicle = [`Tag ${g.day}: ${line}`, ...(g.chronicle ?? [])].slice(0, 60);
  g.note = line;
}

export function calendar(day: number) {
  const month = Math.floor((day - 1) / 28) + 1;
  const week = Math.floor((day - 1) / 7) + 1;
  const d = ((day - 1) % 7) + 1;
  return { month, week, day: d };
}

export function tileName(t: Terrain) {
  switch (t) {
    case "grass":
      return "Gras";
    case "forest":
      return "Wald";
    case "water":
      return "Wasser";
    case "mountain":
      return "Berg";
    case "road":
      return "Straße";
    case "sand":
      return "Sand";
  }
}

export type WeekEventId = "calm" | "harvest" | "muster" | "march" | "crown" | "frost" | "bloodmoon";

export interface WeekEventDef {
  id: WeekEventId;
  title: string;
  blurb: string;
}

const WEEK_POOL: WeekEventDef[] = [
  { id: "harvest", title: "Woche des Eisenzolls", blurb: "+25 % Goldeinkommen für beide Seiten." },
  { id: "muster", title: "Woche der Rüstung", blurb: "+20 % Wochenwuchs in allen Städten." },
  { id: "march", title: "Woche der Straßen", blurb: "+2 Marschpunkte beim Tageswechsel." },
  { id: "crown", title: "Woche der Krone", blurb: "+1 Angriff für Kronen-Truppen im Kampf." },
  { id: "frost", title: "Woche des Frosts", blurb: "−1 Rüstung für Wildnis-Truppen im Kampf." },
  { id: "bloodmoon", title: "Woche des Blutmondes", blurb: "+15 % Schaden für alle Haufen, aber −1 Kampfmoral." },
];

export function currentWeekEvent(g: Pick<Game, "seed" | "day">): WeekEventDef {
  const w = calendar(g.day).week;
  if (w <= 1) return { id: "calm", title: "Woche des Aufbruchs", blurb: "Ruhige Mark ohne Sondermodifikator." };
  const idxEvent = Math.abs(g.seed * 7 + w * 13) % WEEK_POOL.length;
  return WEEK_POOL[idxEvent];
}

export function combatTerrainNote(t?: Terrain): string | null {
  if (t === "forest") return "Wald: +1 Rüstung (Deckung)";
  if (t === "road") return "Straße: +1 Initiative";
  if (t === "sand") return "Sand: −1 Initiative, Blitz-Zauber +15 %";
  if (t === "water") return "Wasser: Blitz-Zauber +15 % Elementar-Schaden";
  return null;
}

export function regionAt(g: Pick<Game, "w" | "h" | "terrain" | "seed">, x: number, y: number): { name: string; trait: string } {
  const t = inMap(x, y, g.w, g.h) ? g.terrain[y * g.w + x] : "grass";
  const cx = g.w / 2;
  const cy = g.h / 2;
  const distCenter = Math.hypot(x - cx, y - cy) / Math.max(1, g.w * 0.5);
  if (distCenter < 0.2) return { name: "Kronherz", trait: "Umkämpftes Zentrum der Mark" };
  if (t === "water") return { name: "Scharlachküste", trait: "Blitz-Zauber +15 %" };
  if (t === "mountain") return { name: "Aschegrat", trait: "Karge Höhen & Erzadern" };
  if (t === "sand") return { name: "Knochenöde", trait: "Schwerer Marsch, Blitz +15 %" };
  if (t === "forest") return y < cy ? { name: "Krähenforst", trait: "+1 Kampf-Rüstung" } : { name: "Dunkelwald", trait: "+1 Kampf-Rüstung" };
  if (t === "road") return { name: "Königsstraße", trait: "Schneller Marsch, +1 Initiative" };
  if (x < cx && y < cy) return { name: "Blutmark", trait: "Rotes Kernland" };
  if (x >= cx && y >= cy) return { name: "Eisenmark", trait: "Blaues Kernland" };
  return y < cy ? { name: "Dornenmark", trait: "Umstrittene Nordgrenze" } : { name: "Nebelmoor", trait: "Umstrittene Südgrenze" };
}

export function exportSeedCode(g: Pick<Game, "seed" | "w" | "lord">): string {
  const stance: Stance = g.lord ? g.lord.stance : "off";
  return `KM-${g.seed}-${g.w}-${stance}`;
}

export function parseSeedCode(raw: string): { seed: number; size: MapSize; stance: Stance } | null {
  const m = raw.trim().match(/^KM-(\d+)-(\d+)-(off|foe|red|blue)$/i);
  if (!m) return null;
  const seed = Number(m[1]);
  const sizeNum = Number(m[2]);
  const stance = m[3].toLowerCase() as Stance;
  if (!Number.isFinite(seed) || !(MAP_SIZES as readonly number[]).includes(sizeNum)) return null;
  return { seed, size: sizeNum as MapSize, stance };
}


function stepPrice(t: Terrain, hero: Hero): number | null {
  if (t === "water" || t === "mountain") return null;
  const path = hero.skills?.pathfinding ?? 0;
  if (t === "forest" && path >= 1) return 1;
  if (t === "sand" && (path >= 2 || (hero.trail && path >= 1))) return 1;
  if (t === "forest" || t === "sand") return 2;
  return 1;
}

function monsterAt(g: Game, x: number, y: number) {
  return g.monsters.findIndex((m) => m.x === x && m.y === y);
}

function townAt(g: Game, x: number, y: number) {
  return g.towns.find((t) => t.x === x && t.y === y) ?? null;
}

function mineAt(g: Game, x: number, y: number) {
  return g.mines.find((m) => m.x === x && m.y === y) ?? null;
}

function heroAt(g: Game, x: number, y: number, not?: 0 | 1) {
  for (const i of [0, 1] as const) {
    if (i === not) continue;
    if (partiesOf(g.players[i]).some((h) => h.x === x && h.y === y)) return i;
  }
  return null;
}

/** Ein eigenes, gerade nicht geführtes Heer versperrt das Feld. In eigenen Städten ist Platz für alle. */
function ownPartyAt(g: Game, x: number, y: number, side: 0 | 1): boolean {
  return !!g.players[side].reserve?.some((h) => h.x === x && h.y === y) && !g.towns.some((t) => t.x === x && t.y === y && t.owner === side && !t.lordHold);
}

export function blocked(g: Game, x: number, y: number, dest: { x: number; y: number }, mover: 0 | 1) {
  if (!inMap(x, y, g.w, g.h)) return true;
  if (g.seen && !g.seen[mover][idx(x, y, g.w)]) return true;
  if (stepPrice(terrainAt(g, x, y), g.players[mover].hero) == null) return true;
  const isDest = x === dest.x && y === dest.y;
  if (monsterAt(g, x, y) >= 0 && !isDest) return true;
  if (ownPartyAt(g, x, y, mover)) return true;
  const hid = heroAt(g, x, y, mover);
  if (hid != null && (g.coop || !isDest)) return true;
  const town = townAt(g, x, y);
  if (town && town.owner !== mover && !town.lordHold && (g.coop || !isDest)) return true;
  if (town && town.lordHold && !isDest) return true;
  const lord = g.lord;
  if (lord?.alive && lord.x === x && lord.y === y) {
    const friend = (lord.stance === "red" && mover === 0) || (lord.stance === "blue" && mover === 1);
    if (friend || !isDest) return true;
  }
  return false;
}

export interface PathNode {
  x: number;
  y: number;
  cost: number;
}

const PATH_INF = 0x3fffffff;

function spread(g: Game, goal: { x: number; y: number } | null, mpCapOverride?: number, stopAt?: ReadonlySet<number>) {
  const w = g.w;
  const h = g.h;
  const n = w * h;
  const mover = g.turn;
  const hero = g.players[mover].hero;
  const maxMp = mpCapOverride != null ? Math.max(0, Math.floor(mpCapOverride)) : Math.max(0, Math.floor(hero.mp));
  const seen = g.seen?.[mover];
  // 0 = open, 1 = stop (enemy/monster/hostile town), 2 = impassable (ally/friend lord)
  const cellMask = new Uint8Array(n);
  for (const m of g.monsters) cellMask[m.y * w + m.x] = 1;
  const other = g.players[mover === 0 ? 1 : 0].hero;
  cellMask[other.y * w + other.x] = g.coop ? 2 : 1;
  for (const o of g.players[mover].reserve ?? []) if (ownPartyAt(g, o.x, o.y, mover)) cellMask[o.y * w + o.x] = 2;
  for (const t of g.towns) {
    if (t.lordHold) cellMask[t.y * w + t.x] = 1;
    else if (t.owner !== mover) cellMask[t.y * w + t.x] = g.coop ? 2 : 1;
  }
  if (g.lord?.alive) {
    const lc = g.lord.y * w + g.lord.x;
    const friend = !g.coop && ((g.lord.stance === "red" && mover === 0) || (g.lord.stance === "blue" && mover === 1));
    cellMask[lc] = friend ? 2 : 1;
  }

  const start = hero.y * w + hero.x;
  const goalCell = goal ? goal.y * w + goal.x : -1;
  const dist = new Int32Array(n);
  dist.fill(PATH_INF);
  const prev = new Int32Array(n);
  prev.fill(-1);
  const visited: number[] = [];

  // Flat binary min-heap (cost, cell)
  let heapCap = Math.min(n * 2, Math.max(256, maxMp * 16));
  let heapCost = new Int32Array(heapCap);
  let heapCell = new Int32Array(heapCap);
  let heapSize = 0;

  const pushHeap = (cost: number, cell: number) => {
    if (heapSize >= heapCap) {
      heapCap *= 2;
      const nc = new Int32Array(heapCap);
      nc.set(heapCost);
      heapCost = nc;
      const nk = new Int32Array(heapCap);
      nk.set(heapCell);
      heapCell = nk;
    }
    let i = heapSize++;
    while (i > 0) {
      const p = (i - 1) >> 1;
      const pc = heapCost[p];
      if (pc < cost || (pc === cost && heapCell[p] <= cell)) break;
      heapCost[i] = pc;
      heapCell[i] = heapCell[p];
      i = p;
    }
    heapCost[i] = cost;
    heapCell[i] = cell;
  };

  dist[start] = 0;
  pushHeap(0, start);

  while (heapSize > 0) {
    const cost = heapCost[0];
    const cur = heapCell[0];
    const lastIdx = --heapSize;
    if (lastIdx > 0) {
      const lc = heapCost[lastIdx];
      const lk = heapCell[lastIdx];
      let i = 0;
      const half = lastIdx >> 1;
      while (i < half) {
        let child = (i << 1) + 1;
        const right = child + 1;
        if (
          right < lastIdx &&
          (heapCost[right] < heapCost[child] || (heapCost[right] === heapCost[child] && heapCell[right] < heapCell[child]))
        ) {
          child = right;
        }
        const cc = heapCost[child];
        if (lc < cc || (lc === cc && lk <= heapCell[child])) break;
        heapCost[i] = cc;
        heapCell[i] = heapCell[child];
        i = child;
      }
      heapCost[i] = lc;
      heapCell[i] = lk;
    }

    if (dist[cur] !== cost) continue;
    visited.push(cur);
    if (goalCell >= 0 && cur === goalCell) return { dist, prev, visited, w, found: cur };
    if (stopAt?.has(cur)) return { dist, prev, visited, w, found: cur };
    if (cur !== start && cellMask[cur] === 1) continue;

    const cx = cur % w;
    const cy = (cur - cx) / w;
    const relax = (nk: number) => {
      const mk = cellMask[nk];
      if ((!seen || seen[nk]) && mk !== 2 && !(goalCell >= 0 && nk !== goalCell && mk === 1)) {
        const price = stepPrice(g.terrain[nk], hero);
        if (price != null) {
          const nd = cost + price;
          if (nd <= maxMp && nd < dist[nk]) {
            dist[nk] = nd;
            prev[nk] = cur;
            pushHeap(nd, nk);
          }
        }
      }
    };
    if (cx + 1 < w) relax(cur + 1);
    if (cx > 0) relax(cur - 1);
    if (cy + 1 < h) relax(cur + w);
    if (cy > 0) relax(cur - w);
  }
  return { dist, prev, visited, w, found: -1 };
}

/** Vorgänger auf dem Weg zurück. Unter gleich teuren gewinnt der nächste an der Geraden, sonst liefe der Held im rechten Winkel statt schräg. */
function stepBack(dist: Int32Array, prev: Int32Array, w: number, cell: number, from: number, to: number): number {
  const p = prev[cell];
  if (p < 0) return p;
  const fx = from % w, fy = Math.floor(from / w), dx = (to % w) - fx, dy = Math.floor(to / w) - fy;
  const off = (c: number) => Math.abs(((c % w) - fx) * dy - (Math.floor(c / w) - fy) * dx);
  let best = p;
  for (const q of [cell - 1, cell + 1, cell - w, cell + w]) {
    if (dist[q] === dist[p] && Math.abs((q % w) - (cell % w)) <= 1 && off(q) < off(best)) best = q;
  }
  return best;
}

/** Weg nach (tx, ty), ohne maxMp nur so weit, wie der Marsch heute reicht. */
export function findPath(g: Game, tx: number, ty: number, maxMp?: number): PathNode[] | null {
  if (!inMap(tx, ty, g.w, g.h)) return null;
  const hero = current(g).hero;
  if (hero.x === tx && hero.y === ty) return [];
  const dest = { x: tx, y: ty };
  if (blocked(g, tx, ty, dest, g.turn)) return null;
  const { dist, prev, w } = spread(g, dest, maxMp);
  const endCell = ty * w + tx;
  if (dist[endCell] >= PATH_INF) return null;
  const nodes: PathNode[] = [];
  let k = endCell;
  const startCell = hero.y * w + hero.x;
  while (k !== startCell) {
    const x = k % w;
    const y = (k - x) / w;
    nodes.push({ x, y, cost: dist[k] });
    k = stepBack(dist, prev, w, k, startCell, endCell);
    if (k < 0) return null;
  }
  nodes.reverse();
  return nodes;
}

/** Heutiges Marschziel auf dem Weg nach (x, y): das Ziel selbst oder das weiteste Feld davor. Der eigene Standort heißt „heute kein Marsch mehr“, null „kein Weg“. */
export function marchStep(g: Game, x: number, y: number): { x: number; y: number } | null {
  const hero = current(g).hero;
  if (!inMap(x, y, g.w, g.h) || blocked(g, x, y, { x, y }, g.turn)) return null;
  const { dist, prev, w } = spread(g, { x, y }, PATH_DIAGNOSE_MAX_MP);
  const goal = y * w + x;
  let cell = goal;
  if (dist[cell] >= PATH_INF) return null;
  while (dist[cell] > Math.max(0, Math.floor(hero.mp))) cell = stepBack(dist, prev, w, cell, hero.y * w + hero.x, goal);
  return { x: cell % w, y: Math.floor(cell / w) };
}

/**
 * Heutiges Marschziel in Richtung (x, y), auch wenn dazwischen noch Nebel liegt: Dann geht es an den Rand des Erkundeten, der dem Ziel am nächsten liegt.
 * Der eigene Standort heißt „heute kein Marsch mehr“, null „kein Weg“. Sucht das ganze erreichbare Gebiet ab, also nur auf Klick rufen.
 */
export function approachStep(g: Game, x: number, y: number): { x: number; y: number } | null {
  const direct = explored(g, x, y) ? marchStep(g, x, y) : null;
  if (direct) return direct;
  const hero = current(g).hero;
  const { dist, prev, visited, w } = spread(g, null, PATH_DIAGNOSE_MAX_MP);
  const start = hero.y * w + hero.x;
  const taken = new Set([...g.monsters, ...g.towns, ...(g.lord?.alive ? [g.lord] : [])].map((p) => p.y * w + p.x));
  let goal = -1;
  let best = Infinity;
  for (const cell of visited) {
    const cx = cell % w;
    const cy = (cell - cx) / w;
    if (cell === start || taken.has(cell)) continue;
    const dark = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => inMap(cx + dx, cy + dy, w, g.h) && !explored(g, cx + dx, cy + dy));
    // Offenes Gelände kostet 2 bis 3 Marsch je Feld: So zählt der Umweg gegen das, was danach noch fehlt.
    const score = dist[cell] + 3 * manhattan({ x: cx, y: cy }, { x, y });
    if (dark && score < best) { best = score; goal = cell; }
  }
  if (goal < 0) return null;
  let cell = goal;
  while (dist[cell] > Math.max(0, Math.floor(hero.mp))) cell = stepBack(dist, prev, w, cell, start, goal);
  return { x: cell % w, y: Math.floor(cell / w) };
}

/** Weiter als das (rund drei Tagesmärsche) sucht `nearestByMarch` nicht: Sichtbares liegt näher, und die Karte hat bis zu 65.536 Felder. */
const NEAREST_MAX_MP = 60;

/** Das von hier am schnellsten erreichbare Ziel aus der Liste. Die Suche endet am ersten Treffer und rechnet ohne Ziele gar nicht. */
export function nearestByMarch<T extends { x: number; y: number }>(g: Game, targets: readonly T[]): T | null {
  if (targets.length === 0) return null;
  const { found, w } = spread(g, null, NEAREST_MAX_MP, new Set(targets.map((t) => t.y * g.w + t.x)));
  return targets.find((t) => t.y * w + t.x === found) ?? null;
}

export function reachable(g: Game): Map<string, number> {
  const map = new Map<string, number>();
  if (g.mode !== "map") return map;
  const hero = current(g).hero;
  const startCell = hero.y * g.w + hero.x;
  const { dist, visited, w } = spread(g, null);
  for (let i = 0; i < visited.length; i++) {
    const cell = visited[i];
    if (cell === startCell) continue;
    const x = cell % w;
    const y = (cell - x) / w;
    map.set(`${x},${y}`, dist[cell]);
  }
  return map;
}

export function diagnoseTileReach(state: Game, x: number, y: number): TileReachDiagnosis {
  const hero = current(state).hero;
  const mpLeft = Math.max(0, Math.floor(hero.mp));
  if (!inMap(x, y, state.w, state.h)) {
    return { reachable: false, reason: "oob", mpNeeded: 0, mpLeft, daysNeeded: 0, labelDe: "Außerhalb der Karte" };
  }
  if (hero.x === x && hero.y === y) {
    return { reachable: true, reason: "same_tile", mpNeeded: 0, mpLeft, daysNeeded: 0, labelDe: "Aktuelle Position" };
  }
  const terrain = terrainAt(state, x, y);
  if (terrain === "water") {
    return { reachable: false, reason: "water", mpNeeded: 0, mpLeft, daysNeeded: 0, labelDe: "Wasser · unpassierbar" };
  }
  if (state.seen && !state.seen[state.turn][idx(x, y, state.w)]) {
    return { reachable: false, reason: "blocked", mpNeeded: 0, mpLeft, daysNeeded: 0, labelDe: "Im Nebel verborgen" };
  }
  if (terrain === "mountain") {
    return { reachable: false, reason: "blocked", mpNeeded: 0, mpLeft, daysNeeded: 0, labelDe: "Gebirge · unpassierbar" };
  }
  const dest = { x, y };
  if (blocked(state, x, y, dest, state.turn)) {
    return { reachable: false, reason: "blocked", mpNeeded: 0, mpLeft, daysNeeded: 0, labelDe: ownPartyAt(state, x, y, state.turn) ? "Hier steht ein eigenes Heer" : "Blockiert (Verbündeter)" };
  }
  const path = findPath(state, x, y);
  if (path && path.length > 0) {
    const mpNeeded = path[path.length - 1].cost;
    return {
      reachable: true,
      reason: "ok",
      mpNeeded,
      mpLeft,
      daysNeeded: 0,
      labelDe: `Marsch ${mpNeeded} (übrig ${Math.max(0, mpLeft - mpNeeded)})`,
    };
  }
  const { dist, w } = spread(state, dest, PATH_DIAGNOSE_MAX_MP);
  const endCell = y * w + x;
  if (dist[endCell] < PATH_INF) {
    const mpNeeded = dist[endCell];
    const dailyMp = Math.max(1, moveOf(hero));
    const remaining = Math.max(1, mpNeeded - mpLeft);
    const daysNeeded = Math.max(1, Math.ceil(remaining / dailyMp));
    const dayStr = daysNeeded === 1 ? "ca. 1 Tag" : `ca. ${daysNeeded} Tage`;
    return {
      reachable: false,
      reason: "low_mp",
      mpNeeded,
      mpLeft,
      daysNeeded,
      labelDe: `Zu wenig Marsch (benötigt ${mpNeeded}, übrig ${mpLeft} · ${dayStr})`,
    };
  }
  return { reachable: false, reason: "blocked", mpNeeded: 0, mpLeft, daysNeeded: 0, labelDe: "Blockiert · kein Weg frei" };
}

export function nearTown(g: Game, town: Town) {
  if (town.owner == null) return false;
  const h = g.players[town.owner].hero;
  return manhattan(h, town) <= 1 && g.turn === town.owner;
}

/** Sichtbarer Sperrgrund mit genauem Fehlbetrag, null wenn alles bezahlbar ist. */
export function missingText(res: Record<ResKey, number>, cost: Partial<Record<ResKey, number>>): string | null {
  const miss = (Object.keys(cost) as ResKey[]).filter((k) => res[k] < (cost[k] ?? 0));
  return miss.length ? "Fehlt: " + miss.map((k) => (cost[k] ?? 0) - res[k] + " " + RES_LABEL[k]).join(", ") : null;
}

export function canPay(res: Record<ResKey, number>, cost: Partial<Record<ResKey, number>>) {
  for (const k of Object.keys(cost) as ResKey[]) {
    if (res[k] < (cost[k] ?? 0)) return false;
  }
  return true;
}

export function pay(res: Record<ResKey, number>, cost: Partial<Record<ResKey, number>>) {
  for (const k of Object.keys(cost) as ResKey[]) res[k] -= cost[k] ?? 0;
}

export function rankForXp(xp: number): VetRank {
  const v = Math.max(0, Math.floor(xp || 0));
  if (v >= VETERAN_RANKS[4].xpThreshold) return 4;
  if (v >= VETERAN_RANKS[3].xpThreshold) return 3;
  if (v >= VETERAN_RANKS[2].xpThreshold) return 2;
  return 1;
}

export interface StackProgression {
  xp: number;
  rank: VetRank;
  title: string;
  nextXp: number | null;
  evolution: EvolutionId | null;
  evolutionActive: boolean;
  canEvolve: boolean;
  availableEvolutions: EvolutionId[];
  atkBonus: number;
  defBonus: number;
  hpBonusPct: number;
  dmgBonusPct: number;
  mpBonus: number;
}

export function getStackProgression(
  stack: Pick<Stack, "unitId" | "xp" | "rank" | "evolution"> | null | undefined,
): StackProgression {
  if (!stack) {
    return {
      xp: 0,
      rank: 1,
      title: VETERAN_RANKS[1].title,
      nextXp: VETERAN_RANKS[2].xpThreshold,
      evolution: null,
      evolutionActive: false,
      canEvolve: false,
      availableEvolutions: [],
      atkBonus: 0,
      defBonus: 0,
      hpBonusPct: 0,
      dmgBonusPct: 0,
      mpBonus: 0,
    };
  }
  const xp = Math.max(0, Math.floor(stack.xp ?? 0));
  const rawRank = stack.rank ?? rankForXp(xp);
  const rank = (Math.max(1, Math.min(4, Math.floor(rawRank))) as VetRank);
  const rDef = VETERAN_RANKS[rank];
  const evo =
    stack.evolution && UNIT_EVOLUTIONS[stack.evolution]?.unitId === stack.unitId
      ? UNIT_EVOLUTIONS[stack.evolution]
      : null;
  const paths = EVOLUTION_PATHS_BY_UNIT[stack.unitId];
  const availableEvolutions = paths ? [...paths] : [];
  const atkBonus = Math.min(EVOLUTION_CAP.maxAtk, rDef.atkBonus + (evo?.atkBonus ?? 0));
  const defBonus = Math.min(EVOLUTION_CAP.maxDef, rDef.defBonus + (evo?.defBonus ?? 0));
  const hpBonusPct = Math.min(EVOLUTION_CAP.maxHpPct, Number((rDef.hpBonusPct + (evo?.hpBonusPct ?? 0)).toFixed(4)));
  const mpBonus = Math.min(EVOLUTION_CAP.maxMp, evo?.mpBonus ?? 0);
  const nextXp = rank < 4 ? VETERAN_RANKS[(rank + 1) as VetRank].xpThreshold : null;
  return {
    xp,
    rank,
    title: rDef.title,
    nextXp,
    evolution: evo ? evo.id : null,
    evolutionActive: Boolean(evo && rank >= evo.activeEffectRank),
    canEvolve: Boolean(!evo && rank >= 2 && availableEvolutions.length > 0),
    availableEvolutions,
    atkBonus,
    defBonus,
    hpBonusPct,
    dmgBonusPct: 0,
    mpBonus,
  };
}

export function mergeStackXp(
  countA: number,
  xpA: number,
  countB: number,
  xpB: number,
): { xp: number; rank: VetRank } {
  const nA = Math.max(0, Math.floor(countA));
  const nB = Math.max(0, Math.floor(countB));
  const total = nA + nB;
  if (total <= 0) return { xp: 0, rank: 1 };
  const xp = Math.floor((Math.max(0, xpA) * nA + Math.max(0, xpB) * nB) / total);
  return { xp, rank: rankForXp(xp) };
}

/** Platz eines Trupps: `at` meint genau diesen Platz, ohne Angabe gilt der erste Trupp dieser Einheit. -1 heißt, dort steht keiner. */
export function stackIndex(army: readonly Stack[], unitId: UnitId, at?: number): number {
  const fits = (s: Stack | undefined) => s != null && s.unitId === unitId && s.count > 0;
  return at == null ? army.findIndex(fits) : fits(army[at]) ? at : -1;
}

/** Dürfen zwei Trupps zu einem werden? Nur bei gleicher Einheit und Ausbildung, sonst gingen bezahlte Aufwertungen verloren oder kämen gratis dazu. */
export function sameTroop(a: Stack, b: Stack): boolean {
  return a.unitId === b.unitId && (a.vet ?? 0) === (b.vet ?? 0) && !!a.upgraded === !!b.upgraded && a.branch === b.branch && a.evolution === b.evolution;
}

/** Der kleinste Trupp nimmt Zuwachs zuerst auf, bei Gleichstand der vordere. */
const smallest = (troops: readonly Stack[]): Stack | undefined => troops.reduce<Stack | undefined>((a, b) => (a && a.count <= b.count ? a : b), undefined);

/** Zu diesen Trupps stoßen Neue: zuerst zu denen ohne Ausbildung. Sonst machte ein einzelner abgeteilter Elite-Krieger alle Neuen gratis zur Elite. */
function recruitTroops(army: readonly Stack[], unitId: UnitId): Stack[] {
  const own = army.filter((s) => s.unitId === unitId);
  const plain = own.filter((s) => !s.upgraded && !s.vet && !s.branch && !s.evolution);
  return plain.length ? plain : own;
}

/**
 * Verteilt `n` Krieger so, dass immer der kleinste Trupp wächst. Ginge alles in einen, ließen sich vor dem Anwerben Einzelne als Köder abteilen,
 * und die Mindestgröße beim Teilen (`MIN_SHARE` in `troops.ts`) wäre umgangen. Ohne `xp` bleibt die Erfahrung der Trupps, wie sie ist.
 */
function fillTroops(troops: Stack[], n: number, xp?: number): void {
  const was = troops.map((s) => s.count);
  for (let i = 0; i < n; i++) smallest(troops)!.count++;
  if (xp == null) return;
  troops.forEach((s, i) => {
    if (s.count === was[i] || !(s.xp || s.rank || xp)) return;
    Object.assign(s, mergeStackXp(was[i], s.xp ?? 0, s.count - was[i], xp));
  });
}

/** Legt `n` Krieger aus dem Trupp `st` in ein anderes Heer: zu gleichen dazu, sonst als eigener Trupp mit allem, was er gelernt hat. */
export function addTroop(dst: Stack[], st: Stack, n: number): void {
  const match = dst.filter((s) => sameTroop(s, st));
  if (match.length) {
    fillTroops(match, n, st.xp ?? 0);
  } else {
    dst.push({
      unitId: st.unitId,
      count: n,
      ...(st.vet ? { vet: st.vet } : {}),
      ...(st.upgraded ? { upgraded: true } : {}),
      ...(st.branch ? { branch: st.branch } : {}),
      ...(st.xp ? { xp: st.xp } : {}),
      ...(st.rank ? { rank: st.rank } : {}),
      ...(st.evolution ? { evolution: st.evolution } : {}),
    });
  }
}

/** Neue Krieger stoßen zum Heer, aus der Festung oder durch ein Ereignis. */
function joinArmy(army: Stack[], unitId: UnitId, n: number, xp?: number): void {
  const troops = recruitTroops(army, unitId);
  if (troops.length) fillTroops(troops, n, xp);
  else army.push({ unitId, count: n });
}

export function unitHealth(
  unitId: UnitId,
  upgraded?: boolean,
  branch?: UnitBranch,
  prog?: Pick<Stack, "unitId" | "xp" | "rank" | "evolution"> | null,
): number {
  let hp = UNITS[unitId].health;
  if (upgraded) hp = Math.round(hp * UPGRADE_PREVIEW_SPEC.hpMultiplier);
  if (branch) hp = Math.round(hp * UNIT_BRANCHES[unitId][branch].hpMult);
  if (prog) {
    const bonusPct = getStackProgression(prog).hpBonusPct;
    if (bonusPct > 0) hp = Math.round(hp * (1 + bonusPct));
  }
  return hp;
}

function makeCombatants(side: 0 | 1, army: Stack[], haste = 0): Combatant[] {
  return army
    .filter((s) => s.count > 0)
    .map((s) => ({
      side,
      unitId: s.unitId,
      count: s.count,
      topHp: unitMaxHp(s),
      acted: false,
      retaliated: false,
      waited: false,
      haste,
      guard: false,
      ...(s.vet ? { vet: Math.min(DRILL_PREVIEW_SPEC.maxVet, s.vet) } : {}),
      ...(s.upgraded ? { upgraded: true } : {}),
      ...(s.branch ? { branch: s.branch } : {}),
      ...(s.xp ? { xp: s.xp } : {}),
      ...(s.rank ? { rank: s.rank } : {}),
      ...(s.evolution ? { evolution: s.evolution } : {}),
    }));
}

export function initiative(u: Combatant) {
  const bSpd = u.branch ? UNIT_BRANCHES[u.unitId][u.branch].speed : 0;
  return Math.max(1, UNITS[u.unitId].speed + bSpd + (u.haste ?? 0));
}

export function moraleOf(army: Stack[]): number {
  const factions = new Set(army.filter((s) => s.count > 0).map((s) => UNITS[s.unitId].faction));
  if (factions.size === 1) return 1;
  if (factions.size > 1) return -1;
  return 0;
}

export function provinceControl(g: Game, player: 0 | 1): { held: number; needed: number; active: boolean } {
  const needed = Math.max(4, Math.min(8, Math.ceil(g.mines.length * 0.4)));
  let held = 0;
  for (const m of g.mines) if (m.owner === player && !m.lordHold) held += 1;
  return { held, needed, active: held >= needed };
}

export function getGameMode(g: Pick<Game, "coop" | "solo">): GameMode {
  if (g.coop) return "coop";
  if (g.solo) return "solo";
  return "hotseat";
}

export function getCoopCalderStartArmyMul(g: Pick<Game, "coop" | "difficulty">): number {
  if (!g.coop) return 1;
  return g.difficulty === "iron" ? COOP_CALDER_IRON_START_ARMY_MUL : COOP_CALDER_START_ARMY_MUL;
}

export function getCoopCalderGrowthMul(g: Pick<Game, "coop" | "difficulty">): number {
  if (!g.coop) return 1;
  return g.difficulty === "iron" ? COOP_CALDER_IRON_WEEKLY_GROWTH_MUL : COOP_CALDER_WEEKLY_GROWTH_MUL;
}

export function hasCoopFlankingBonus(
  g: Pick<Game, "coop" | "players">,
  battleX: number,
  battleY: number,
  attackerSide: 0 | 1,
): boolean {
  if (!g.coop) return false;
  const ally = g.players[otherIndex(attackerSide)]?.hero;
  if (!ally) return false;
  if (!ally.army.some((s) => s.count > 0)) return false;
  const dist = Math.max(Math.abs(ally.x - battleX), Math.abs(ally.y - battleY));
  return dist <= COOP_FLANKING_MAX_DIST;
}

export function dismissCombatSummary(state: Game): Game {
  if (!state.lastCombatSummary) return state;
  const g = cloneGame(state);
  g.lastCombatSummary = null;
  return g;
}

export function startGame(state: Game): Game {
  if (state.mode !== "title") return state;
  const g = cloneGame(state);
  if (g.solo || g.coop) {
    g.turn = 0;
    g.mode = "map";
    reveal(g, 0);
    settleQuests(g);
  } else {
    g.mode = "handoff";
  }
  return g;
}

export const SUPPLY_LINE_RANGE = 3;
export const SUPPLY_LINE_MIN_DAYS = 2;

/** Nachschub: Eine eigene Minenroute, die seit zwei Tagen ungestört läuft, versorgt Heere in ihrer Nähe. */
export function isSuppliedAt(g: Pick<Game, "supplyRoutes">, owner: 0 | 1, x: number, y: number): boolean {
  return (g.supplyRoutes ?? []).some((r) => r.owner === owner && r.status === "active" && r.unbrokenDays >= SUPPLY_LINE_MIN_DAYS &&
    r.path.some((p) => Math.max(Math.abs(p.x - x), Math.abs(p.y - y)) <= SUPPLY_LINE_RANGE));
}

/** Alle Gründe für die Moral einer Seite. Anzeige und Kampf lesen dieselbe Liste. */
export function combatMoraleParts(g: Game, c: Combat, side: 0 | 1): { label: string; n: number }[] {
  const troops = moraleOf(armyOf(c.units, side));
  const parts = [{ label: troops > 0 ? "ein Volk" : "gemischtes Heer", n: troops }];
  const ownerSide: 0 | 1 | null = side === 0 ? g.turn : c.kind === "hero" ? (g.turn === 0 ? 1 : 0) : null;
  if (ownerSide != null) {
    const { hero, council } = g.players[ownerSide];
    const derived = computeHeroDerivedStats(hero);
    parts.push(
      { label: "Eilmarsch", n: hero.marchStance === "march" ? -1 : 0 },
      { label: "Provinz", n: provinceControl(g, ownerSide).active ? 1 : 0 },
      { label: "Kronrat", n: council?.includes("war3") ? 1 : 0 },
      { label: "Eiserner Wille", n: hero.traits?.includes("ironwill") ? 1 : 0 },
      { label: "Führung", n: Math.floor(derived.attrs.command / 2) },
      { label: "Eiserne Krone", n: derived.activeSets.includes("iron_crown") ? 1 : 0 },
      { label: "Verbündeter nah", n: side === 0 && hasCoopFlankingBonus(g, c.destX, c.destY, ownerSide) ? COOP_FLANKING_MORALE_BONUS : 0 },
      { label: "Nachschub", n: c.supplied?.[side] ? 1 : 0 },
    );
  }
  parts.push(
    { label: "Blutmond", n: currentWeekEvent(g).id === "bloodmoon" ? -1 : 0 },
    { label: "Geistangriff", n: c.psyMoraleDelta?.[side] ?? 0 },
  );
  return parts.filter((p) => p.n !== 0);
}

export function combatMoraleOf(g: Game, c: Combat, side: 0 | 1): number {
  return combatMoraleParts(g, c, side).reduce((sum, p) => sum + p.n, 0);
}

export const EXPLORATION_MILESTONES = [
  { pct: 10, gold: 200, crystals: 0, gems: 0, xp: 15, title: "Erste Kartierung" },
  { pct: 25, gold: 350, crystals: 1, gems: 0, xp: 25, title: "Grenzland-Kundschafter" },
  { pct: 50, gold: 500, crystals: 0, gems: 2, xp: 40, title: "Meister-Kartograph" },
  { pct: 75, gold: 800, crystals: 2, gems: 2, xp: 60, title: "Herr der Weltkarte" },
] as const;

export function explorationStats(g: Game, player: 0 | 1): { pct: number; tier: number; nextPct: number | null } {
  const seen = g.seen?.[player];
  if (!seen || seen.length === 0) return { pct: 0, tier: g.players[player].exploredTier ?? 0, nextPct: 10 };
  let count = 0;
  for (let i = 0; i < seen.length; i++) if (seen[i]) count += 1;
  const pct = Math.floor((count * 100) / seen.length);
  const tier = g.players[player].exploredTier ?? 0;
  const nextPct = tier < EXPLORATION_MILESTONES.length ? EXPLORATION_MILESTONES[tier].pct : null;
  return { pct, tier, nextPct };
}

export function checkExplorationMilestones(g: Game, player: 0 | 1): void {
  const p = g.players[player];
  const { pct } = explorationStats(g, player);
  let tier = p.exploredTier ?? 0;
  while (tier < EXPLORATION_MILESTONES.length && pct >= EXPLORATION_MILESTONES[tier].pct) {
    const ms = EXPLORATION_MILESTONES[tier];
    p.resources.gold += ms.gold;
    p.resources.crystal += ms.crystals;
    p.resources.gems += ms.gems;
    chiefOf(p).xp += ms.xp;
    tier += 1;
    p.exploredTier = tier;
    pushLog(g, `Entdecker-Meilenstein (${ms.pct} %): ${ms.title} (+${ms.gold} Gold, +${ms.xp} EP).`);
  }
}

export function moraleRoll(
  seed: number,
  round: number,
  unitId: UnitId,
  side: 0 | 1,
  morale: number,
): "high" | "low" | null {
  if (morale === 0) return null;
  const roll = Math.abs(seed * 31 + round * 19 + unitId.length * 11 + unitId.charCodeAt(0) * 7 + side * 5) % 100;
  const chance = Math.min(40, Math.abs(morale) * 18);
  if (roll >= chance) return null;
  return morale > 0 ? "high" : "low";
}

function byInitiative(a: { u: Combatant; i: number }, b: { u: Combatant; i: number }) {
  const ds = initiative(b.u) - initiative(a.u);
  if (ds) return ds;
  const da = UNITS[b.u.unitId].attack - UNITS[a.u.unitId].attack;
  if (da) return da;
  return a.i - b.i;
}

function orderOf(units: Combatant[]) {
  return units
    .map((u, i) => ({ u, i }))
    .sort(byInitiative)
    .map((x) => x.i);
}

export interface TurnSlot {
  index: number;
  name: string;
  side: 0 | 1;
  init: number;
  state: "now" | "later" | "wait";
}

export function turnQueue(c: Combat): TurnSlot[] {
  const out: TurnSlot[] = [];
  for (let i = c.cursor; i < c.order.length; i++) {
    const index = c.order[i];
    const u = c.units[index];
    if (!u || u.count <= 0 || u.acted) continue;
    out.push({
      index,
      name: UNITS[u.unitId].name,
      side: u.side,
      init: initiative(u),
      state: out.length === 0 ? "now" : "later",
    });
  }
  if (!c.waitPhase) {
    c.units.forEach((u, index) => {
      if (!u.waited || u.count <= 0) return;
      out.push({ index, name: UNITS[u.unitId].name, side: u.side, init: initiative(u), state: "wait" });
    });
  }
  return out;
}

function armyOf(units: Combatant[], side: 0 | 1): Stack[] {
  return units
    .filter((u) => u.side === side && u.count > 0)
    .map((u) => ({
      unitId: u.unitId,
      count: u.count,
      ...(u.vet ? { vet: u.vet } : {}),
      ...(u.upgraded ? { upgraded: true } : {}),
      ...(u.branch ? { branch: u.branch } : {}),
      ...(u.xp ? { xp: u.xp } : {}),
      ...(u.rank ? { rank: u.rank } : {}),
      ...(u.evolution ? { evolution: u.evolution } : {}),
    }));
}

export function activeUnit(c: Combat): Combatant | null {
  for (let i = c.cursor; i < c.order.length; i++) {
    const u = c.units[c.order[i]];
    if (u && u.count > 0 && !u.acted) return u;
  }
  return null;
}

function living(c: Combat, side: 0 | 1) {
  return c.units.some((u) => u.side === side && u.count > 0);
}

function applyDamage(target: Combatant, amount: number) {
  let left = amount;
  const max = unitMaxHp(target);
  if (target.topHp <= 0) target.topHp = max;
  while (left > 0 && target.count > 0) {
    if (left >= target.topHp) {
      left -= target.topHp;
      target.count -= 1;
      target.topHp = max;
    } else {
      target.topHp -= left;
      left = 0;
    }
  }
  if (target.count <= 0) {
    target.count = 0;
    target.topHp = 0;
  }
}

export function rank(h: Hero, id: SkillId) {
  return h.skills?.[id] ?? 0;
}

export function relicSetBonus(h: Hero): { tier: 0 | 1 | 2; name: string | null; attack: number; defense: number; morale: number; move: number } {
  const worn = h.worn ?? {};
  const count = Object.values(worn).filter(Boolean).length;
  if (count >= 3) return { tier: 2, name: "Kronherrschaft (3/3)", attack: 1, defense: 1, morale: 1, move: 2 };
  if (count >= 2) return { tier: 1, name: "Blutbund (2/3)", attack: 1, defense: 1, morale: 0, move: 0 };
  return { tier: 0, name: null, attack: 0, defense: 0, morale: 0, move: 0 };
}

export interface HeroActiveBreakpoints {
  might4: boolean;
  fortitude4: boolean;
  arcana4: boolean;
  knowledge4: boolean;
  command4: boolean;
}

export interface HeroDerivedStats {
  attrs: HeroAttributes;
  attack: number;
  defense: number;
  maxMana: number;
  manaRegen: number;
  spellPowerPct: number;
  spellPowerMult: number;
  march: number;
  morale: number;
  initiative: number;
  sightBonus: number;
  comboBonusPct: number;
  firstSpellDiscount: number;
  armorPenPct: number;
  knockbackImmune: boolean;
  siegeDefBonusPct: number;
  breakpoints: HeroActiveBreakpoints;
  activeSets: GearSetId[];
  setProgress: Record<GearSetId, { equipped: number; total: 2; active: boolean }>;
}

export function defaultHeroAttributes(): HeroAttributes {
  return { might: 0, fortitude: 0, arcana: 0, knowledge: 0, command: 0 };
}

export function normalizeHeroAttributes(
  raw?: Partial<HeroAttributes> | null,
  enforcePointBuy = false,
): HeroAttributes {
  const maxPer = enforcePointBuy ? HERO_ATTR_START_MAX : HERO_ATTR_CAP;
  const out = defaultHeroAttributes();
  let spent = 0;
  for (const id of HERO_ATTR_IDS) {
    const v = raw?.[id];
    const clean = typeof v === "number" && Number.isFinite(v) ? Math.floor(v) : 0;
    let clamped = Math.max(0, Math.min(maxPer, clean));
    if (enforcePointBuy) {
      const rem = Math.max(0, HERO_POINT_BUY_BUDGET - spent);
      clamped = Math.min(clamped, rem);
      spent += clamped;
    }
    out[id] = clamped;
  }
  return out;
}

export function computeHeroDerivedStats(h: Hero): HeroDerivedStats {
  const attrs = normalizeHeroAttributes(h.attrs);
  const worn = h.worn ?? {};
  const wornList = Object.values(worn).filter(Boolean) as ArtId[];
  const wornSet = new Set<ArtId>(wornList);
  const keystones = h.keystones ?? [];

  const activeSets: GearSetId[] = [];
  const setProgress = {} as Record<GearSetId, { equipped: number; total: 2; active: boolean }>;
  for (const sid of GEAR_SET_IDS) {
    const def = GEAR_SETS[sid];
    const equipped = (wornSet.has(def.pieces[0]) ? 1 : 0) + (wornSet.has(def.pieces[1]) ? 1 : 0);
    const active = equipped >= 2;
    if (active) activeSets.push(sid);
    setProgress[sid] = { equipped, total: 2, active };
  }

  const breakpoints: HeroActiveBreakpoints = {
    might4: attrs.might >= HERO_ATTR_BREAKPOINT,
    fortitude4: attrs.fortitude >= HERO_ATTR_BREAKPOINT,
    arcana4: attrs.arcana >= HERO_ATTR_BREAKPOINT,
    knowledge4: attrs.knowledge >= HERO_ATTR_BREAKPOINT,
    command4: attrs.command >= HERO_ATTR_BREAKPOINT,
  };

  const relBonus = relicSetBonus(h);
  const itemBonus = (id: ArtId | undefined) =>
    id ? (h.gearUpgrades?.[id] ?? 0) + Math.max(0, (h.gearTiers?.[id] ?? 1) - 1) : 0;

  let attack = h.attack + attrs.might;
  if (worn.weapon === "sword" || worn.weapon === "warhammer") attack += 2;
  if (worn.weapon === "mace") attack += 1;
  attack += itemBonus(worn.weapon);
  attack += itemBonus(worn.helm);
  if (worn.relic === "ring") attack += 1 + itemBonus("ring");
  if (worn.helm === "helm") attack += 1;
  attack += relBonus.attack;
  if (h.spec === "tactician") attack += 1;

  let defense = h.defense + attrs.fortitude;
  if (worn.shield === "shield") defense += 3;
  if (worn.armor === "runeplate") defense += 3;
  defense += itemBonus(worn.shield);
  defense += itemBonus(worn.armor);
  defense += itemBonus(worn.helm);
  if (worn.helm === "helm") defense += 1;
  if (h.marchStance === "camp") defense += 1;
  defense += relBonus.defense;
  if (h.spec === "warlord") defense += 1;
  if (worn.relic === "pendulum") {
    const gap = attack - defense;
    // Immer 4 Punkte zusammen. So senkt ein Bonus auf den einen Wert (Lager, Weihe) nie den anderen Gesamtwert.
    attack += (gap === 0 ? 2 : gap < 0 ? 3 : 1) + itemBonus("pendulum");
    defense += (gap === 0 ? 2 : gap > 0 ? 3 : 1) + itemBonus("pendulum");
  }

  const baseMana = h.maxMana ?? 0;
  const hasManaPool = baseMana > 0 || attrs.knowledge > 0 || worn.armor === "ash_cloak";
  const maxMana = hasManaPool
    ? baseMana +
      (worn.relic === "ring" ? 4 : 0) +
      (worn.armor === "ash_cloak" ? 6 : 0) +
      (h.spec === "archmage" ? 6 : 0) +
      attrs.knowledge * 4
    : 0;

  const manaRegen = attrs.knowledge + rank(h, "runeflow") * 2;

  const spellPowerPct =
    attrs.arcana * 12 +
    rank(h, "runeflow") * 8 +
    (worn.armor === "ash_cloak" ? 24 : 0) +
    (activeSets.includes("ash_circle") ? 15 : 0);
  const spellPowerMult = 1 + spellPowerPct / 100;

  const oddCommand = Math.ceil(attrs.command / 2);
  const evenCommand = Math.floor(attrs.command / 2);

  let march = h.maxMp + rank(h, "logistics") * 3 + oddCommand;
  if (worn.boots === "boots") march += 4;
  march += itemBonus(worn.boots);
  if (worn.armor === "runeplate") march -= 1;
  if (activeSets.includes("scout_rig")) march += 2;
  if (keystones.includes("blitz_march")) march += 2;
  if (h.marchStance === "march") march = Math.round(march * 1.3);
  march = Math.max(1, march);

  const morale =
    evenCommand +
    (h.traits?.includes("ironwill") ? 1 : 0) +
    (activeSets.includes("iron_crown") ? 1 : 0);

  const initiative =
    rank(h, "tactics") +
    evenCommand +
    (breakpoints.command4 ? 1 : 0) +
    (worn.relic === "storm_banner" ? 2 : 0) +
    (keystones.includes("blitz_march") ? 1 : 0);

  const sightBonus =
    rank(h, "scouting") +
    (worn.relic === "glass" ? 2 : 0) +
    (activeSets.includes("scout_rig") ? 1 : 0);

  const comboBonusPct =
    (breakpoints.might4 ? 10 : 0) +
    (keystones.includes("breaker_doctrine") ? 15 : 0);

  const firstSpellDiscount =
    (breakpoints.arcana4 ? 1 : 0) +
    (keystones.includes("pleroma_channel") ? 1 : 0);

  const armorPenPct = worn.weapon === "warhammer" ? 0.2 : 0;
  const knockbackImmune = breakpoints.fortitude4 || worn.armor === "runeplate";
  const siegeDefBonusPct = activeSets.includes("iron_crown") ? 0.1 : 0;

  return {
    attrs,
    attack,
    defense,
    maxMana,
    manaRegen,
    spellPowerPct,
    spellPowerMult,
    march,
    morale,
    initiative,
    sightBonus,
    comboBonusPct,
    firstSpellDiscount,
    armorPenPct,
    knockbackImmune,
    siegeDefBonusPct,
    breakpoints,
    activeSets,
    setProgress,
  };
}

export function attackOf(h: Hero) {
  return computeHeroDerivedStats(h).attack;
}

export function defenseOf(h: Hero) {
  return computeHeroDerivedStats(h).defense;
}

export function moveOf(h: Hero) {
  return computeHeroDerivedStats(h).march;
}

/** Marschpunkte, mit denen dieses Heer in den Tag geht: eigener Marsch, Woche, Erlass, Forschung und Grundsatz. */
export function dayMarch(g: Game, side: 0 | 1, h: Hero): number {
  const p = g.players[side];
  return moveOf(h) + (currentWeekEvent(g).id === "march" ? 2 : 0) + (p.decree === "roads" ? 2 : 0) + getTechBonuses(g, side).worldMp + (hasCreed(p, "realm", 1) ? CREED_FX.march : 0);
}

function igniteStack(u: Combatant, rounds: number): boolean {
  if (u.count <= 0 || u.unitId === "automaton") return false;
  u.burning = Math.max(u.burning ?? 0, rounds);
  return true;
}

function playerIdxForSide(g: Game, side: Side): 0 | 1 | null {
  if ((g.combat?.kind === "monster" || g.combat?.kind === "lord") && side === 1) return null;
  return side === 0 ? g.turn : otherIndex(g.turn);
}

function heroForSide(g: Game, side: 0 | 1): Hero | null {
  const p = playerIdxForSide(g, side);
  return p == null ? null : g.players[p].hero;
}

function luckMult(g: Game, h: Hero, att: Combatant, def: Combatant) {
  if (g.combat?.sureLuck && att.side === 0) return RELIC_INVOKE_SPEC.sureLuckMult;
  let ranks = rank(h, "luck");
  if (h.worn?.relic === "clover") ranks += 1;
  if (ranks <= 0 || !g.combat) return 1;
  const roll = (g.seed * 17 + g.combat.round * 13 + att.unitId.length * 5 + def.unitId.length + att.side * 3) % 100;
  return roll < Math.min(60, ranks * 12) ? 1.5 : 1;
}

export function isFlanking(c: Combat | null, att: Combatant, def: Combatant, defHero?: Hero | null): boolean {
  if (!c || UNITS[att.unitId].ranged) return false;
  if (def.guard || heroHasRune(defHero, "bastion")) return false;
  if (def.evolution === "ash_lancer" && getStackProgression(def).rank >= 2) return false;
  const allies = c.units.filter((u) => u.side === att.side && u.count > 0);
  if (allies.length < 2) return false;
  const idxDef = c.units.indexOf(def);
  if (def.retaliated || (idxDef >= 0 && c.exposed === idxDef)) return true;
  if (def.x != null && def.y != null && att.x != null && att.y != null) {
    const otherAdj = allies.some(
      (u) => u !== att && u.x != null && u.y != null && cellDistance(u, def) === 1,
    );
    if (otherAdj) return true;
  }
  return false;
}

export interface GearRuneSetInfo {
  bloodbond: boolean;
  ashstorm: boolean;
  labels: string[];
}

export function gearRuneSet(h: Hero | null | undefined): GearRuneSetInfo {
  const active = new Set<GearRuneId>();
  if (h?.gearRunes) {
    for (const art of Object.values(h.worn)) {
      if (art && h.gearRunes[art]) active.add(h.gearRunes[art]!);
    }
  }
  const bloodbond = active.has("blood") && active.has("bastion");
  const ashstorm = active.has("ash") && active.has("swift");
  const labels: string[] = [];
  if (bloodbond) labels.push("Runenset Blutbund (+5 % Nahkampf, -5 % erlitten)");
  if (ashstorm) labels.push("Runenset Aschensturm (+5 % Fernkampf, +1 Init)");
  return { bloodbond, ashstorm, labels };
}

function heroHasRune(h: Hero | null | undefined, rune: GearRuneId): boolean {
  if (!h?.gearRunes) return false;
  for (const art of Object.values(h.worn)) {
    if (art && h.gearRunes[art] === rune) return true;
  }
  return false;
}

export function heroHasCore(h: Hero | null | undefined, coreId: GnosisCoreId): boolean {
  if (!h?.gearCores) return false;
  for (const art of Object.values(h.worn)) {
    if (art && h.gearCores[art] === coreId) return true;
  }
  return false;
}

export function heroHasOvercharge(h: Hero | null | undefined): boolean {
  if (!h?.gearOvercharged) return false;
  for (const art of Object.values(h.worn)) {
    if (art && h.gearOvercharged[art]) return true;
  }
  return false;
}

export function computeOverchargeBurn(u: Combatant, h: Hero | null | undefined): number {
  if (!heroHasOvercharge(h) || u.count <= 0) return 0;
  const maxUnitHp = unitMaxHp(u);
  const totalHp = (u.count - 1) * maxUnitHp + Math.max(1, u.topHp);
  if (totalHp <= OVERCHARGE_SPEC.minSurvivingHp) return 0;
  const raw = Math.max(OVERCHARGE_SPEC.minSelfBurnDmg, Math.round(totalHp * OVERCHARGE_SPEC.selfBurnPct));
  return Math.min(raw, totalHp - OVERCHARGE_SPEC.minSurvivingHp);
}

function surfaceOf(c: Combat | null | undefined, side: Side): SurfaceId {
  return c?.surfaces?.[side] ?? "none";
}

export type CombatComboId = "torn_open" | "slag_burst" | "execution";

export interface CombatComboResult {
  id: CombatComboId;
  label: string;
  dmgMult: number;
  ignoreDefense: boolean;
  noRetaliation: boolean;
  consumesExposed: boolean;
}

export const COMBAT_COMBO_SPEC = {
  tornOpenMult: 1.2,
  slagBurstMult: 1.25,
  executionMult: 1.2,
} as const;

export function evaluateCombatCombo(
  c: Combat | null | undefined,
  def: Combatant,
  abilityId?: string | null,
): CombatComboResult | null {
  if ((def.burning ?? 0) > 0 && (abilityId === "pierce" || abilityId === "demiurge_slam" || abilityId === "archon_seal")) {
    return {
      id: "slag_burst",
      label: "Schlacke-Explosion (+25 %)",
      dmgMult: COMBAT_COMBO_SPEC.slagBurstMult,
      ignoreDefense: true,
      noRetaliation: false,
      consumesExposed: false,
    };
  }
  if (((def.haste ?? 0) < 0 || (def.psyWillBroken ?? 0) > 0) && (abilityId === "lance" || abilityId === "ambush")) {
    return {
      id: "execution",
      label: "Hinrichtung (+20 %)",
      dmgMult: COMBAT_COMBO_SPEC.executionMult,
      ignoreDefense: false,
      noRetaliation: true,
      consumesExposed: false,
    };
  }
  const targetIdx = c ? c.units.indexOf(def) : -1;
  if ((def.bleeding ?? 0) > 0 && c != null && targetIdx >= 0 && c.exposed === targetIdx) {
    return {
      id: "torn_open",
      label: "Aufgerissen (+20 %)",
      dmgMult: COMBAT_COMBO_SPEC.tornOpenMult,
      ignoreDefense: false,
      noRetaliation: false,
      consumesExposed: true,
    };
  }
  return null;
}

export type TacticalSynergyId = "crossfire" | "shield_anchor" | "arcane_break" | "high_ground";

export interface TacticalSynergyResult {
  ids: TacticalSynergyId[];
  labels: string[];
  offBonusPct: number;
  defMitigationPct: number;
}

export const TACTICAL_SYNERGY_SPEC = {
  crossfireBonusPct: 0.15,
  shieldAnchorMitigationPct: 0.15,
  arcaneBreakBonusPct: 0.15,
  highGroundBonusPct: 0.1,
  maxOffBonusPct: 0.3,
} as const;

function hasAdjacentAlly(
  c: Combat,
  x: number,
  y: number,
  side: Side,
  exclude: Combatant,
  predicate?: (u: Combatant) => boolean,
): boolean {
  for (const u of c.units) {
    if (u === exclude || u.count <= 0 || u.side !== side || u.x == null || u.y == null) continue;
    if (cellDistance(u, { x, y }) !== 1) continue;
    if (!predicate || predicate(u)) return true;
  }
  return false;
}

export function evaluateTacticalSynergies(
  c: Combat | null | undefined,
  att: Combatant,
  def: Combatant,
  opts?: { isRetaliation?: boolean; hasStatusCombo?: boolean },
): TacticalSynergyResult {
  const ids: TacticalSynergyId[] = [];
  const labels: string[] = [];
  let offBonusPct = 0;
  let defMitigationPct = 0;
  if (!c) return { ids, labels, offBonusPct, defMitigationPct };

  const ranged = UNITS[att.unitId].ranged;
  if (
    !opts?.isRetaliation &&
    ranged &&
    def.x != null &&
    def.y != null &&
    hasAdjacentAlly(c, def.x, def.y, att.side, att)
  ) {
    ids.push("crossfire");
    labels.push("Kreuzfeuer (+15 %)");
    offBonusPct += TACTICAL_SYNERGY_SPEC.crossfireBonusPct;
  }

  const hasDebuff =
    (def.burning ?? 0) > 0 ||
    (def.haste ?? 0) < 0 ||
    (def.psyWillBroken ?? 0) > 0 ||
    Boolean(def.shattered);
  if (!opts?.isRetaliation && !opts?.hasStatusCombo && hasDebuff) {
    ids.push("arcane_break");
    labels.push("Arkan-Bruch (+15 %)");
    offBonusPct += TACTICAL_SYNERGY_SPEC.arcaneBreakBonusPct;
  }

  // M3B Höhenvorteil: die hinteren Reihen (row 0/1) liegen erhöht. Wer von dort auf ein Ziel
  // in einer vorderen Reihe schlägt oder schießt, erhält +10 % Schaden (deterministisch, positionsbasiert).
  if (
    !opts?.isRetaliation &&
    att.y != null &&
    def.y != null &&
    att.y <= 1 &&
    def.y > att.y
  ) {
    ids.push("high_ground");
    labels.push("Höhenvorteil (+10 %)");
    offBonusPct += TACTICAL_SYNERGY_SPEC.highGroundBonusPct;
  }

  if (
    def.x != null &&
    def.y != null &&
    hasAdjacentAlly(c, def.x, def.y, def.side, def, (u) => Boolean(u.guard) || u.unitId === "pike")
  ) {
    ids.push("shield_anchor");
    labels.push("Schild-Anker (−15 %)");
    defMitigationPct = TACTICAL_SYNERGY_SPEC.shieldAnchorMitigationPct;
  }

  offBonusPct = Math.min(TACTICAL_SYNERGY_SPEC.maxOffBonusPct, offBonusPct);
  return { ids, labels, offBonusPct, defMitigationPct };
}

function nextActionSeq(c: Combat): number { return (c.lastAction?.seq ?? 0) + 1; }

function blowBetween(g: Game, att: Combatant, def: Combatant, opts?: Parameters<typeof blow>[5]) {
  return blow(g, att, def, sideBonus(g, att.side, "attack"), sideBonus(g, def.side, "defense"), opts);
}

/** Paket C1: Schadensfaktor der Calder-Schlacht für den Schlagenden (1 außerhalb des Solo-Spiels und jeder anderen Schlacht). */
function calderDamageMul(g: Pick<Game, "combat" | "solo" | "coop">, side: Side): number {
  return g.combat?.kind === "lord" && g.solo && !g.coop ? CALDER_BOSS_SPEC.soloDamageMul[side] : 1;
}

function blow(g: Game, att: Combatant, def: Combatant, atkBonus: number, defBonus: number, opts?: { ignoreDefense?: boolean; abilityMult?: number; isRetaliation?: boolean; isFire?: boolean; abilityId?: string | null }) {
  const A = UNITS[att.unitId];
  const D = UNITS[def.unitId];
  const wk = currentWeekEvent(g).id;
  const arenaMod = g.combat?.arenaMod;
  const attProg = getStackProgression(att);
  const defProg = getStackProgression(def);
  const combo = !opts?.isRetaliation ? evaluateCombatCombo(g.combat, def, opts?.abilityId) : null;
  const ignoreDef = Boolean(opts?.ignoreDefense || combo?.ignoreDefense);
  const arenaDef = !ignoreDef && arenaMod === "ruins" ? 1 : 0;
  let terrainDef = ignoreDef ? 0 : (g.combat?.terrain === "forest" ? 1 : 0) + (g.combat?.kind === "siege" && def.side === 1 && g.combat.siegeWall ? 2 : 0) + arenaDef;
  if (attProg.evolutionActive && attProg.evolution === "aether_arbalest" && terrainDef > 0) {
    terrainDef = Math.floor(terrainDef * 0.75);
  }
  const weekAtk = wk === "crown" && A.faction === "crown" ? 1 : 0;
  const weekDef = wk === "frost" && D.faction === "wild" ? -1 : 0;
  const attB = att.branch ? UNIT_BRANCHES[att.unitId][att.branch] : null;
  const defB = def.branch ? UNIT_BRANCHES[def.unitId][def.branch] : null;
  const owner = heroForSide(g, att.side);
  const overchargedPhysAtk = !opts?.isRetaliation && heroHasOvercharge(owner) && !(opts?.abilityMult && opts.abilityMult !== 1) ? OVERCHARGE_SPEC.physicalAtkBonus : 0;
  const psyWillPenalty = (att.psyWillBroken ?? 0) > 0 ? PSY_SPEC.shatterWillAtkPenalty : 0;
  const ownerDerived = owner ? computeHeroDerivedStats(owner) : null;
  const wallHero = heroForSide(g, def.side);
  const wallDerived = wallHero ? computeHeroDerivedStats(wallHero) : null;
  const a = Math.max(0, A.attack + (att.upgraded ? UPGRADE_PREVIEW_SPEC.attackBonus : 0) + (attB?.atk ?? 0) + attProg.atkBonus + atkBonus + weekAtk + overchargedPhysAtk - psyWillPenalty);
  let d = Math.max(0, D.defense + (def.upgraded ? UPGRADE_PREVIEW_SPEC.defenseBonus : 0) + (defB?.def ?? 0) + defProg.defBonus + defBonus + terrainDef + weekDef);
  if (def.guard && !ignoreDef && wallDerived?.breakpoints.fortitude4) d += 1;
  if (!A.ranged && !ignoreDef && ownerDerived && ownerDerived.armorPenPct > 0) {
    d = Math.max(0, d - Math.floor(d * ownerDerived.armorPenPct));
  }
  let factor = a >= d ? 1 + 0.05 * (a - d) : 1 / (1 + 0.05 * (d - a));
  factor = Math.max(0.3, Math.min(5, factor));
  let heroPct = 1;
  if (owner) {
    if (!A.ranged) heroPct += 0.12 * rank(owner, "offense");
    if (!A.ranged && owner.worn?.weapon === "mace") heroPct += 0.1;
    if (A.ranged) {
      heroPct += 0.15 * rank(owner, "archery");
      if (owner.worn?.relic === "string" && rank(owner, "archery") >= 1) heroPct += 0.15;
      if (g.combat?.volley && att.side === 0) heroPct += RELIC_INVOKE_SPEC.volleyDamageBonus;
    }
    if (att.unitId === "pike" && owner.worn?.relic === "banner") {
      heroPct += 0.25;
      if (rank(owner, "offense") >= 1) heroPct += 0.1;
      if (g.combat?.bannerStrike && att.side === 0) heroPct += RELIC_INVOKE_SPEC.bannerDamageBonus;
    }
    if (att.guard) heroPct += BRACE_SPEC.retaliationBonus + 0.1 * rank(owner, "shieldwall");
    if (A.ranged && owner.keystones?.includes("kill_zone")) heroPct += 0.15;
    if (att.unitId === "rider" && !opts?.isRetaliation && hasCreed(g.players[playerIdxForSide(g, att.side)!], "war", 0)) heroPct += CREED_FX.chargePct;
  }
  if (att.blessed) heroPct += 0.25;
  if (att.vet) heroPct += DRILL_PREVIEW_SPEC.damageBonusPerRank * Math.min(DRILL_PREVIEW_SPEC.maxVet, att.vet);
  if (owner?.spec === "warlord" && !A.ranged) heroPct += 0.1;
  let day1DmgBonus = 0;
  if (owner?.traits?.includes("bloodblade") && !A.ranged) day1DmgBonus += 0.1;
  if (owner?.traits?.includes("deadeye") && A.ranged) day1DmgBonus += 0.15;
  const defMaxUnitHp = unitMaxHp(def);
  const defWounded = def.topHp < defMaxUnitHp;
  if (owner?.doctrine === "ash_inquisitor" && defWounded) day1DmgBonus += 0.1;
  heroPct += Math.min(0.15, day1DmgBonus);
  const attPlayerIdx = playerIdxForSide(g, att.side);
  const attTech = attPlayerIdx != null ? getTechBonuses(g, attPlayerIdx) : null;
  const defHeroForFlank = heroForSide(g, def.side);
  if (isFlanking(g.combat, att, def, defHeroForFlank)) {
    heroPct += 0.15 + (attTech?.flankBonusPct ?? 0);
  }
  const attRuneSet = gearRuneSet(owner);
  if (attRuneSet.bloodbond && !A.ranged) heroPct += 0.05;
  if (attRuneSet.ashstorm && A.ranged) heroPct += 0.05;
  if (heroHasRune(owner, "blood") && !A.ranged) heroPct += 0.08;
  if (heroHasRune(owner, "ash") && A.ranged) heroPct += 0.1;
  if (arenaMod === "bloodground" && !A.ranged) heroPct += 0.1;
  if (arenaMod === "highground" && A.ranged) heroPct += 0.1;
  if (arenaMod === "ruins" && A.ranged) heroPct -= 0.05;
  if (opts?.abilityMult && opts.abilityMult !== 1) heroPct *= opts.abilityMult;
  if (wk === "bloodmoon") heroPct += 0.15;
  if (seasonOfWeek(g.day).id === "ashstorm" && A.ranged) heroPct -= 0.1;
  if (attB && attB.dmgMult !== 1) heroPct *= attB.dmgMult;
  const target = g.combat?.units.indexOf(def) ?? -1;
  if (g.combat && target >= 0 && g.combat.exposed === target) heroPct += A.ranged ? 0.15 : 0.25;
  const defSurface = surfaceOf(g.combat, def.side);
  const defTile = g.combat?.grid && def.x != null && def.y != null ? g.combat.grid[cellIdx(g.combat, def.x, def.y)] : null;
  // Pass 16: strikt additive Evolutions-, Gnosis-Kern- & Überladungs-Boni (hart gedeckelt)
  let evoDmgBonus = 0;
  if (attProg.evolutionActive && attProg.evolution === "null_halberdier" && def.unitId === "automaton") {
    evoDmgBonus += 0.2;
  }
  if (attProg.evolutionActive && attProg.evolution === "aether_arbalest" && (defSurface === "water" || defSurface === "electrified" || defTile?.surface === "water" || defTile?.surface === "electrified")) {
    evoDmgBonus += 0.15;
  }
  heroPct += Math.min(EVOLUTION_CAP.maxDmgPct, evoDmgBonus);
  if (heroHasCore(owner, "nigredo_lens") && (def.burning ?? 0) > 0) heroPct += 0.15;
  if (heroHasCore(owner, "blood_sigil") && ((def.bleeding ?? 0) > 0 || (g.combat && target >= 0 && g.combat.exposed === target))) heroPct += 0.12;
  if (!opts?.isRetaliation && heroHasOvercharge(owner) && opts?.abilityMult && opts.abilityMult !== 1) {
    heroPct += OVERCHARGE_SPEC.dmgBonusPct;
  }
  if (opts?.isRetaliation && (att.psyPrecog ?? 0) > 0) {
    heroPct += PSY_SPEC.precognitionRetalBonus;
  }
  const synergy = evaluateTacticalSynergies(g.combat, att, def, {
    isRetaliation: opts?.isRetaliation,
    hasStatusCombo: Boolean(combo),
  });
  const comboOffPct = combo ? combo.dmgMult - 1 + (ownerDerived ? ownerDerived.comboBonusPct / 100 : 0) : 0;
  const cappedOffBonus = Math.min(TACTICAL_SYNERGY_SPEC.maxOffBonusPct + (ownerDerived ? ownerDerived.comboBonusPct / 100 : 0), comboOffPct + synergy.offBonusPct);
  if (cappedOffBonus > 0) heroPct *= 1 + cappedOffBonus;
  let raw = ((A.min + A.max) / 2) * att.count * edge(att.unitId, def.unitId) * heroPct * (owner ? luckMult(g, owner, att, def) : 1);
  raw *= factor;
  const wall = wallHero;
  if (wall) raw *= Math.max(0.55, 1 - 0.08 * rank(wall, "armorer"));
  if (def.guard && !ignoreDef) {
    raw *= BRACE_SPEC.damageMul;
    if (wall && rank(wall, "shieldwall") > 0) raw *= Math.max(0.7, 1 - 0.15 * rank(wall, "shieldwall"));
  }
  if (wallDerived && wallDerived.siegeDefBonusPct > 0 && g.combat?.kind === "siege") {
    raw *= 1 - wallDerived.siegeDefBonusPct;
  }
  if (def.warded) raw *= 0.75;
  if (def.marching && A.ranged) raw *= MARCH_SPEC.rangedDamageMul;
  if (A.ranged && g.combat && isLongShot(g.combat, att, def)) raw *= WIDE_FIELD.longShotMul;
  if ((def.psyAegis ?? 0) > 0) raw *= 1 - PSY_SPEC.aegisDmgReduction;
  if ((def.psyPrecog ?? 0) > 0) raw *= 1 - PSY_SPEC.precognitionEvasionReduction;
  if (heroHasRune(wall, "bastion")) raw *= 0.9;
  if (gearRuneSet(wall).bloodbond) raw *= 0.95;
  if (heroHasCore(wall, "steam_veil") && A.ranged) raw *= 0.85;
  if (opts?.isRetaliation && arenaMod === "ashfog") raw *= 0.85;
  const hasSteam = defSurface === "steam" || defTile?.surface === "steam";
  const hasRubble = defTile?.surface === "rubble";
  if (hasSteam && A.ranged) raw *= 0.85;
  const ignoreRubble = Boolean((attTech && attTech.siegePropBonusPct > 0) || (attProg.evolutionActive && attProg.evolution === "aether_arbalest"));
  if (hasRubble && A.ranged && !ignoreRubble) raw *= 0.85;
  const siegeCover = g.combat ? getSiegeCoverReduction(g.combat, def, A.ranged) : 0;
  if (siegeCover > 0) raw *= 1 - siegeCover;
  if (synergy.defMitigationPct > 0) {
    const anchorMit = wall?.keystones?.includes("iron_phalanx") ? Math.max(synergy.defMitigationPct, 0.2) : synergy.defMitigationPct;
    raw *= 1 - anchorMit;
  }
  if ((defSurface === "fire" || defTile?.surface === "fire") && opts?.isFire) raw *= 1.1;
  raw *= calderDamageMul(g, att.side);
  return Math.max(1, Math.floor(raw));
}

function edge(att: UnitId, def: UnitId) {
  if (att === "pike" && def === "rider") return 1.45;
  if (att === "rider" && (def === "bow" || def === "wolf" || def === "bandit")) return 1.3;
  if (att === "bow" && (def === "pike" || def === "ogre")) return 1.15;
  return 1;
}

export function power(army: Stack[]) {
  let n = 0;
  for (const s of army) {
    if (s.count <= 0) continue;
    const u = UNITS[s.unitId];
    n += s.count * (u.min + u.max) * (u.attack + u.defense + (s.upgraded ? UPGRADE_PREVIEW_SPEC.powerStatBonus : 0));
  }
  return Math.round(n / 10);
}

/**
 * Staerke-Urteil vor dem Angriff. Grenzen aus 455 Probekaempfen ohne Zauber auf Kartenlagern (Normal, 5 Seeds):
 * unter 0,2 fast ohne Verluste, bis 0,6 immer gewonnen, bis 1 teils verloren, darueber 1 Sieg in 60 Kaempfen.
 */
export function threatDe(foe: Stack[], mine: Stack[], outlook?: AutoResolvePreview | null): string {
  const f = power(foe);
  const own = power(mine);
  return `Gegner ${f} · Du ${own} · ${threatWord(foe, mine, outlook)}`;
}

/** Liegt ein Lagebericht vor, folgt das Wort seinen Verlusten, damit beide Aussagen zusammenpassen. Sonst schätzt es nach Macht. */
export function threatWord(foe: Stack[], mine: Stack[], outlook?: AutoResolvePreview | null): "leicht" | "fordernd" | "gefährlich" | "übermächtig" {
  if (outlook) {
    if (outlook.victor === "enemy") return "übermächtig";
    const plain = (army: { unitId: UnitId; count: number }[]) => power(army.map(({ unitId, count }) => ({ unitId, count })));
    const lost = 1 - plain(outlook.playerSurviving) / Math.max(1, plain(mine));
    return outlook.victor !== "player" || lost >= 0.3 ? "gefährlich" : lost >= 0.05 ? "fordernd" : "leicht";
  }
  const r = power(foe) / Math.max(1, power(mine));
  return r < 0.2 ? "leicht" : r < 0.6 ? "fordernd" : r < 1 ? "gefährlich" : "übermächtig";
}

export function xpNeed(level: number) {
  return 40 * level;
}

export function tryLevel(g: Game) {
  if (g.winner != null || g.offer != null) return;
  const h = g.players[g.turn].hero;
  if (h.troop) return;
  const need = xpNeed(h.level);
  if (h.xp < need) return;
  h.xp -= need;
  h.level += 1;
  h.unspentAttrPoints = (h.unspentAttrPoints ?? 0) + 1;
  h.unspentTalentPoints = (h.unspentTalentPoints ?? 0) + 1;
  const deals = dealFor(g);
  if (deals.length === 0) {
    h.attack += 1;
    g.note = `${h.name} ist ausgelernt. Der Arm wird härter.`;
    pushLog(g, `${h.name}: +1 Angriff.`);
    return;
  }
  g.deals = deals;
  g.offer = g.turn;
  g.note = `${h.name} erreicht Stufe ${h.level} (+1 Attributpunkt, +1 Talentpunkt).`;
}

/** Aus jedem Talentzweig ein Vorschlag. Die zweite Reihe kommt erst mit genug Punkten im Zweig, wie im Talentbaum. */
function dealFor(g: Game): SkillId[] {
  const h = g.players[g.turn].hero;
  return TALENT_BRANCH_IDS.flatMap((branch) => {
    const deep = getTalentBranchPoints(h, branch) >= TALENT_TIER2_REQ_POINTS;
    const pool = talentsOf(branch).filter((id) => rank(h, id) < SKILLS[id].max && (deep || SKILLS[id].tier !== 2));
    return pool.length ? [pool[(h.level + g.seed + g.turn * 4) % pool.length]] : [];
  });
}

/** Punkt aufheben: Das Stufenfenster schließt, der Talentpunkt bleibt für den Talentbaum. */
export function keepGrowth(state: Game): Game {
  if (state.offer == null || state.offer !== state.turn) return state;
  const g = cloneGame(state);
  g.offer = null;
  g.deals = [];
  tryLevel(g);
  return g;
}

export function chooseGrowth(state: Game, pick: SkillId): Game {
  if (state.offer == null || state.offer !== state.turn) return state;
  if (!state.deals.includes(pick) || rank(state.players[state.turn].hero, pick) >= SKILLS[pick].max) return state;
  const g = cloneGame(state);
  const h = g.players[g.turn].hero;
  const before = moveOf(h);
  h.skills[pick] = (h.skills[pick] ?? 0) + 1;
  if ((h.unspentTalentPoints ?? 0) > 0) h.unspentTalentPoints = (h.unspentTalentPoints ?? 1) - 1;
  h.mp = Math.max(0, h.mp + moveOf(h) - before);
  g.offer = null;
  g.deals = [];
  pushLog(g, `${h.name} lernt ${SKILLS[pick].name} ${h.skills[pick]}.`);
  if (pick === "scouting") reveal(g, g.turn);
  tryLevel(g);
  return g;
}

export function getTalentBranchPoints(h: Hero, branch: TalentBranchId): number {
  const def = TALENT_TREE[branch];
  let pts = 0;
  for (const s of def.tier1) pts += rank(h, s);
  for (const s of def.tier2) pts += rank(h, s);
  return pts;
}

export function canUnlockTalent(
  h: Hero,
  skillId: SkillId,
): { ok: boolean; reason?: string; requiredBranchPts: number; currentBranchPts: number } {
  const def = SKILLS[skillId];
  const cur = rank(h, skillId);
  const branch = def.branch ?? "warfare";
  const req = def.tier === 2 ? TALENT_TIER2_REQ_POINTS : 0;
  const currentBranchPts = getTalentBranchPoints(h, branch);
  if ((h.unspentTalentPoints ?? 0) <= 0) {
    return { ok: false, reason: "Keine freien Talentpunkte.", requiredBranchPts: req, currentBranchPts };
  }
  if (cur >= def.max) {
    return { ok: false, reason: "Bereits auf Maximalrang.", requiredBranchPts: req, currentBranchPts };
  }
  if (currentBranchPts < req) {
    return { ok: false, reason: `Benötigt ${req} Punkte in ${TALENT_TREE[branch].label}.`, requiredBranchPts: req, currentBranchPts };
  }
  return { ok: true, requiredBranchPts: req, currentBranchPts };
}

export function canUnlockKeystone(
  h: Hero,
  keystoneId: HeroKeystoneId,
  /** Reich des Helden: Genug Forschung auf demselben Weg senkt die nötigen Punkte. */
  realm?: Player,
): { ok: boolean; reason?: string; requiredBranchPts: number; currentBranchPts: number } {
  const def = HERO_KEYSTONES[keystoneId];
  const currentBranchPts = getTalentBranchPoints(h, def.branch);
  const req = TALENT_KEYSTONE_REQ_POINTS - (realm ? keystoneEase(realm, def.branch) : 0);
  const owned = h.keystones ?? [];
  if (owned.includes(keystoneId)) {
    return { ok: false, reason: "Bereits freigeschaltet.", requiredBranchPts: req, currentBranchPts };
  }
  if ((h.unspentTalentPoints ?? 0) <= 0) {
    return { ok: false, reason: "Keine freien Talentpunkte.", requiredBranchPts: req, currentBranchPts };
  }
  if (owned.length >= MAX_HERO_KEYSTONES) {
    return { ok: false, reason: `Maximal ${MAX_HERO_KEYSTONES} Meisterfähigkeiten pro Held.`, requiredBranchPts: req, currentBranchPts };
  }
  const branchKeys = TALENT_TREE[def.branch].keystones;
  if (branchKeys.some((k) => owned.includes(k))) {
    return { ok: false, reason: "In diesem Zweig wurde bereits eine Meisterfähigkeit gewählt.", requiredBranchPts: req, currentBranchPts };
  }
  if (currentBranchPts < req) {
    return { ok: false, reason: `Benötigt ${req} Punkte in ${TALENT_TREE[def.branch].label}.`, requiredBranchPts: req, currentBranchPts };
  }
  return { ok: true, requiredBranchPts: req, currentBranchPts };
}

export function spendAttributePoint(state: Game, attr: HeroAttrId): Game {
  if (state.mode === "title" || state.mode === "victory" || state.mode === "handoff") return state;
  const h0 = state.players[state.turn].hero;
  if ((h0.unspentAttrPoints ?? 0) <= 0) return state;
  const curAttrs = normalizeHeroAttributes(h0.attrs);
  if (curAttrs[attr] >= HERO_ATTR_CAP) return state;
  const g = cloneGame(state);
  const h = g.players[g.turn].hero;
  const beforeMove = moveOf(h);
  const beforeMana = maxManaOf(h);
  const attrs = normalizeHeroAttributes(h.attrs);
  attrs[attr] += 1;
  h.attrs = attrs;
  h.unspentAttrPoints = Math.max(0, (h.unspentAttrPoints ?? 1) - 1);
  const moveDelta = moveOf(h) - beforeMove;
  if (moveDelta !== 0) h.mp = Math.max(0, h.mp + moveDelta);
  const manaDelta = maxManaOf(h) - beforeMana;
  if (manaDelta > 0) h.mana = Math.min(maxManaOf(h), (h.mana ?? 0) + manaDelta);
  pushLog(g, `${h.name} steigert ${attr} auf ${attrs[attr]}.`);
  return g;
}

export const allocateAttribute = spendAttributePoint;

export function spendTalentPoint(state: Game, skillId: SkillId): Game {
  if (state.mode === "title" || state.mode === "victory" || state.mode === "handoff") return state;
  const h0 = state.players[state.turn].hero;
  const check = canUnlockTalent(h0, skillId);
  if (!check.ok) return state;
  const g = cloneGame(state);
  const h = g.players[g.turn].hero;
  const beforeMove = moveOf(h);
  h.skills[skillId] = (h.skills[skillId] ?? 0) + 1;
  h.unspentTalentPoints = Math.max(0, (h.unspentTalentPoints ?? 1) - 1);
  h.mp = Math.max(0, h.mp + moveOf(h) - beforeMove);
  if (g.offer === g.turn && h.unspentTalentPoints === 0) {
    g.offer = null;
    g.deals = [];
  }
  // Das offene Stufenfenster zeigt danach nur, was noch geht.
  if (g.offer === g.turn) g.deals = dealFor(g);
  pushLog(g, `${h.name} lernt ${SKILLS[skillId].name} ${h.skills[skillId]}.`);
  if (skillId === "scouting") reveal(g, g.turn);
  tryLevel(g);
  return g;
}

export const unlockTalent = spendTalentPoint;

export function unlockKeystone(state: Game, keystoneId: HeroKeystoneId): Game {
  if (state.mode === "title" || state.mode === "victory" || state.mode === "handoff") return state;
  const h0 = state.players[state.turn].hero;
  const check = canUnlockKeystone(h0, keystoneId, state.players[state.turn]);
  if (!check.ok) return state;
  const g = cloneGame(state);
  const h = g.players[g.turn].hero;
  const beforeMove = moveOf(h);
  h.keystones = [...(h.keystones ?? []), keystoneId];
  h.unspentTalentPoints = Math.max(0, (h.unspentTalentPoints ?? 1) - 1);
  h.mp = Math.max(0, h.mp + moveOf(h) - beforeMove);
  if (g.offer === g.turn && h.unspentTalentPoints === 0) {
    g.offer = null;
    g.deals = [];
  }
  pushLog(g, `${h.name} meistert ${HERO_KEYSTONES[keystoneId].name}.`);
  tryLevel(g);
  return g;
}

function advance(c: Combat, seed?: number, g?: Game) {
  c.cursor += 1;
  const park = () => {
    while (c.cursor < c.order.length) {
      const u = c.units[c.order[c.cursor]];
      if (u && u.count > 0 && !u.acted) {
        if (seed != null && !u.moraleDone) {
          const m = g ? combatMoraleOf(g, c, u.side) : moraleOf(armyOf(c.units, u.side));
          if (m < 0 && moraleRoll(seed, c.round, u.unitId, u.side, m) === "low") {
            u.moraleDone = true;
            u.acted = true;
            pushCombatLog(c, `Schlechte Moral: ${UNITS[u.unitId].name} setzt aus.`);
            c.cursor += 1;
            continue;
          }
        }
        return;
      }
      c.cursor += 1;
    }
  };
  park();
  if (c.cursor < c.order.length) return;
  const waiting = c.units
    .map((u, i) => ({ u, i }))
    .filter((x) => x.u.waited && x.u.count > 0);
  if (waiting.length && !c.waitPhase) {
    c.waitPhase = true;
    for (const x of waiting) x.u.acted = false;
    c.order = waiting.sort(byInitiative).map((x) => x.i);
    c.cursor = 0;
    park();
    if (c.cursor < c.order.length) return;
  }
  c.waitPhase = false;
  c.spellUsed = false;
  for (const u of c.units) {
    if (u.count > 0) {
      const immuneDoT = u.unitId === "automaton";
      if (immuneDoT) {
        u.bleeding = 0;
        u.burning = 0;
      }
      if (!immuneDoT && (u.bleeding ?? 0) > 0) {
        const bd = Math.max(1, Math.round(unitMaxHp(u) * 0.08));
        applyDamage(u, bd);
        u.bleeding = Math.max(0, (u.bleeding ?? 0) - 1);
        pushCombatLog(c, `Blutung: ${unitLabel(u.unitId, u.upgraded)} verliert ${bd} LP.`);
      }
      const onFire = surfaceOf(c, u.side) === "fire";
      if (!immuneDoT && u.count > 0 && (u.burning ?? 0) > 0) {
        const fd = Math.max(1, Math.round(unitMaxHp(u) * 0.1 * (onFire ? 1.1 : 1)));
        applyDamage(u, fd);
        u.burning = Math.max(0, (u.burning ?? 0) - 1);
        pushCombatLog(c, `Brand: ${unitLabel(u.unitId, u.upgraded)} verliert ${fd} LP.`);
      }
      if (!immuneDoT && u.count > 0 && onFire) {
        const sd = Math.max(1, Math.round(unitMaxHp(u) * 0.05));
        applyDamage(u, sd);
        pushCombatLog(c, `Feuerfläche: ${unitLabel(u.unitId, u.upgraded)} verliert ${sd} LP.`);
      }
    }
    if (u.count > 0) {
      u.acted = false;
      u.retaliated = false;
      u.waited = false;
      u.guard = false;
      delete u.marching;
      if ((u.abilityCd ?? 0) > 0) u.abilityCd = Math.max(0, (u.abilityCd ?? 0) - 1);
      if ((u.psyAegis ?? 0) > 0) u.psyAegis = Math.max(0, (u.psyAegis ?? 0) - 1);
      if ((u.psyWillBroken ?? 0) > 0) u.psyWillBroken = Math.max(0, (u.psyWillBroken ?? 0) - 1);
      if ((u.psyPrecog ?? 0) > 0) u.psyPrecog = Math.max(0, (u.psyPrecog ?? 0) - 1);
      u.moraleDone = false;
    }
  }
  // GB-74 P0: Rundenbeginn-Schaden (Blutung/Brand/Feuerflaeche) kann den letzten Haufen
  // einer Seite toeten. Dann endet der Kampf sofort (Niederlage/Sieg), statt mit
  // 0 lebenden Haufen im Kampfmodus haengen zu bleiben.
  if (g && g.combat === c && g.mode === "combat") {
    if (!living(c, 0)) {
      finishCombat(g, "lose");
      return;
    }
    if (!living(c, 1)) {
      finishCombat(g, "win");
      return;
    }
  }
  if (c.grid?.length) {
    tickCombatGridRound(c);
  }
  for (const u of c.units) {
    if (u.count > 0) {
      const baseMp = fieldMove(c, Math.max(3, Math.min(6, UNITS[u.unitId].speed))) + getStackProgression(u).mpBonus;
      u.maxMp = baseMp;
      u.mp = baseMp;
    }
  }
  c.round += 1;
  c.cursor = 0;
  c.order = orderOf(c.units);
  park();
  const first = activeUnit(c);
  // Setzen alle Trupps wegen schlechter Moral aus, beginnt die nächste Runde. Sonst wäre niemand mehr am Zug.
  if (!first && living(c, 0) && living(c, 1)) return advance(c, seed, g);
  if (first) pushCombatLog(c, `Runde ${c.round}: ${UNITS[first.unitId].name} (Initiative ${initiative(first)}).`);
}

function ownTown(g: Game, player: 0 | 1) {
  return g.towns.find((t) => t.owner === player) ?? null;
}

/** Ein angeheuerter Held oder ein Trupp ist geschlagen. Helden kommen davon und warten in der Gaststätte, ein Trupp ist verloren. */
function loseParty(g: Game, p: Player, h: Hero): void {
  dropParty(p, h);
  if (!h.troop) p.wounded = [...(p.wounded ?? []), { ...h, mp: 0, army: [{ unitId: "pike", count: 6 }] }];
  pushLog(g, h.troop ? `${h.name}: aufgerieben, niemand kehrt zurück.` : `${h.name} entkommt verwundet und ist in jeder Gaststätte wieder anzuheuern.`);
}

function wipeHero(g: Game, player: 0 | 1) {
  const p = g.players[player];
  if (p.hero.pid) {
    loseParty(g, p, p.hero);
    return;
  }
  // Mit mehreren Städten flieht er in die nächste, die noch hält.
  const near = (list: Town[]) => list.sort((a, b) => manhattan(p.hero, a) - manhattan(p.hero, b))[0];
  let town = near(heldCities(g, player)) ?? ownTown(g, player);
  // Weltkarte: Verliert Nebelwehr die letzte Stadt, geht der Krieg weiter. Ihr Held setzt sich in der nächsten fest, die dir nicht gehört.
  if (!town && isWorld(g)) {
    town = near(g.towns.filter((t) => t.owner == null)) ?? near(g.towns.filter((t) => t.lordHold));
    if (town) {
      town.owner = player;
      town.lordHold = false;
    }
  }
  p.resources.gold = Math.max(0, p.resources.gold - 400);
  if (town) {
    p.hero.x = town.x;
    p.hero.y = town.y;
    p.hero.mp = 0;
    p.hero.army = [{ unitId: "pike", count: 8 }];
    // Dort führt er die Besatzung selbst. Sonst fiele die Stadt mit ihm, samt unberührter Wache.
    if (isWorld(g) && player === 1) {
      for (const s of town.garrison ?? []) {
        const own = p.hero.army.find((a) => a.unitId === s.unitId && !a.upgraded === !s.upgraded);
        if (own) own.count += s.count;
        else p.hero.army.push({ ...s });
      }
      town.garrison = [];
    }
    pushLog(g, `${p.hero.name} schleppt sich verwundet nach ${town.name}.`);
  }
}

function playerHoldsCapital(g: Game, playerId: 0 | 1): boolean {
  return g.towns.some((t) => t.owner === playerId && !t.lordHold);
}

export function syncCoopCapitalCountdown(g: Game, advanceDay: boolean): void {
  if (g.solo && !g.coop && g.winner == null) {
    const cd = g.coopCapitalCountdown;
    if (playerHoldsCapital(g, 0)) {
      if (cd) {
        g.coopCapitalCountdown = null;
        pushLog(g, "Festung zurückerobert! Der Rückeroberungs-Countdown ist abgewendet.");
      }
      return;
    }
    if (!advanceDay) return;
    const left = cd ? Math.max(0, cd.daysLeft - 1) : SOLO_RECAPTURE_DAYS;
    g.coopCapitalCountdown = { playerId: 0, townId: cd?.townId ?? (ownTown(g, 0) ?? g.towns[0]).id, daysLeft: left };
    const line = left > 0
      ? `Keine eigene Festung! Rückeroberung: noch ${left} ${left === 1 ? "Tag" : "Tage"}, sonst ist der Feldzug verloren.`
      : "Niederlage! Die Frist zur Rückeroberung einer Festung ist abgelaufen.";
    pushLog(g, line);
    pushWorldTicker(g, { day: g.day, category: "calder", speaker: g.lord?.name ?? "Kronmark", text: line });
    if (left === 0) {
      g.winner = 1;
      g.mode = "victory";
      g.combat = null;
    }
    return;
  }
  if (!g.coop || g.winner != null) return;
  const p0Held = playerHoldsCapital(g, 0);
  const p1Held = playerHoldsCapital(g, 1);
  if (p0Held && p1Held) {
    if (g.coopCapitalCountdown) {
      const savedPlayer = g.players[g.coopCapitalCountdown.playerId]?.name ?? "Verbündeter";
      g.coopCapitalCountdown = null;
      pushLog(g, `Hauptstadt von ${savedPlayer} zurückerobert! Der ${COOP_CAPITAL_RECAPTURE_DAYS}-Tage-Countdown ist abgewendet.`);
    }
    return;
  }
  if (!p0Held && !p1Held) {
    g.coopCapitalCountdown = null;
    g.winner = 1;
    g.coopOutcome = "defeat";
    g.mode = "victory";
    g.combat = null;
    pushLog(g, "Gemeinsame Niederlage! Beide Koop-Hauptstädte sind gefallen.");
    return;
  }
  const fallenPlayerId: 0 | 1 = !p0Held ? 0 : 1;
  if (!g.coopCapitalCountdown || g.coopCapitalCountdown.playerId !== fallenPlayerId) {
    const fallenTown = g.towns.find((t) => t.id === fallenPlayerId) ?? g.towns[fallenPlayerId];
    g.coopCapitalCountdown = {
      playerId: fallenPlayerId,
      townId: fallenTown?.id ?? fallenPlayerId,
      daysLeft: COOP_CAPITAL_RECAPTURE_DAYS,
    };
    pushLog(
      g,
      `${g.players[fallenPlayerId].name} hat die Hauptstadt verloren! ${COOP_CAPITAL_RECAPTURE_DAYS} Tage zur Rückeroberung.`,
    );
    return;
  }
  if (advanceDay) {
    g.coopCapitalCountdown.daysLeft = Math.max(0, g.coopCapitalCountdown.daysLeft - 1);
    if (g.coopCapitalCountdown.daysLeft <= 0) {
      g.winner = 1;
      g.coopOutcome = "defeat";
      g.mode = "victory";
      g.combat = null;
      pushLog(
        g,
        `Rückeroberungs-Frist abgelaufen! ${g.players[fallenPlayerId].name} konnte die Hauptstadt nicht rechtzeitig befreien — gemeinsame Niederlage.`,
      );
    } else {
      const d = g.coopCapitalCountdown.daysLeft;
      pushLog(
        g,
        `Rückeroberung: noch ${d} ${d === 1 ? "Tag" : "Tage"} für ${g.players[fallenPlayerId].name}.`,
      );
    }
  }
}

function checkWinner(g: Game) {
  if (g.coop) {
    if (g.lord && !g.lord.alive) {
      g.coopCapitalCountdown = null;
      g.winner = 0;
      g.coopOutcome = "victory";
      g.mode = "victory";
      g.combat = null;
      pushLog(g, `Gemeinsamer Koop-Sieg! ${g.lord.name} ist bezwungen — die Mark ist frei!`);
      return;
    }
    syncCoopCapitalCountdown(g, false);
    if (g.winner != null) return;
    const p0Alive = g.players[0].hero.army.some((s) => s.count > 0) || playerHoldsCapital(g, 0);
    const p1Alive = g.players[1].hero.army.some((s) => s.count > 0) || playerHoldsCapital(g, 1);
    if (!p0Alive && !p1Alive) {
      g.coopCapitalCountdown = null;
      g.winner = 1;
      g.coopOutcome = "defeat";
      g.mode = "victory";
      g.combat = null;
      pushLog(g, "Gemeinsame Niederlage! Beide Koop-Helden & Festungen sind gefallen.");
    }
    return;
  }
  if (g.solo) syncCoopCapitalCountdown(g, false);
  if (isWorld(g)) {
    const held = heldCities(g, 0);
    if (held.length < WORLD_GOAL || !held.some((t) => t.id === 1)) return;
    g.winner = 0;
    g.mode = "victory";
    g.combat = null;
    pushLog(g, `${g.players[0].name} herrscht über ${held.length} Städte.`);
    return;
  }
  const winner = g.towns[0].owner;
  if (winner != null && g.towns.every((t) => t.owner === winner)) {
    g.winner = winner;
    g.mode = "victory";
    g.combat = null;
    pushLog(g, `${g.players[winner].name} hält beide Festungen.`);
  }
}

function diffArmyLosses(before: Stack[], after: Stack[]): CombatSummaryLoss[] {
  const beforeMap = new Map<UnitId, number>();
  const order: UnitId[] = [];
  for (const st of before) {
    if (st.count <= 0) continue;
    if (!beforeMap.has(st.unitId)) order.push(st.unitId);
    beforeMap.set(st.unitId, (beforeMap.get(st.unitId) ?? 0) + st.count);
  }
  const afterMap = new Map<UnitId, number>();
  for (const st of after) {
    if (st.count <= 0) continue;
    afterMap.set(st.unitId, (afterMap.get(st.unitId) ?? 0) + st.count);
  }
  const out: CombatSummaryLoss[] = [];
  for (const uid of order) {
    const lost = Math.max(0, (beforeMap.get(uid) ?? 0) - (afterMap.get(uid) ?? 0));
    if (lost > 0) out.push({ id: uid, name: UNITS[uid].name, lost });
  }
  return out;
}

function nextBattleId(g: Game): string {
  const seq = (g.combatSeq ?? 0) + 1;
  g.combatSeq = seq;
  return `b-${g.seed}-${g.day}-${seq}`;
}

export interface VictoryOrderPreview {
  townId: number;
  townName: string;
  gain: number;
  orderAfter: number;
}

/**
 * Welche eigene Festung ein Sieg über das Lager auf (x, y) beruhigt und um wie viel.
 * Aufständische wirken auf ihre Herkunftsfestung, andere Lager auf die nächste eigene Festung im Umkreis.
 * finishCombat wendet genau diesen Wert an.
 */
export function victoryOrderPreview(g: Game, x: number, y: number, player: 0 | 1 = g.turn): VictoryOrderPreview | null {
  const camp = g.monsters.find((m) => m.x === x && m.y === y);
  if (!camp) return null;
  const own = g.towns.filter((t) => t.owner === player && !t.lordHold);
  const origin = camp.rebelTownId != null ? own.find((t) => t.id === camp.rebelTownId) : undefined;
  const town = origin ?? own
    .filter((t) => manhattan(t, camp) <= FORTRESS_BATTLEFIELD_RADIUS)
    .sort((a, b) => manhattan(a, camp) - manhattan(b, camp) || a.id - b.id)[0];
  if (!town) return null;
  const order = getTownEconomy(g, town.id).order;
  const orderAfter = Math.min(100, order + (origin ? VICTORY_ORDER_REBELS : VICTORY_ORDER_CAMP));
  return orderAfter > order ? { townId: town.id, townName: town.name, gain: orderAfter - order, orderAfter } : null;
}

function finishCombat(g: Game, result: "win" | "lose" | "flee") {
  const c = g.combat;
  if (!c) return;
  const me = g.turn;
  const foe = otherIndex(me);
  const initialPlayerArmy: Stack[] = c.initialPlayerArmy ?? g.players[me].hero.army.map((s) => ({ ...s }));
  const initialEnemyArmy: Stack[] =
    c.initialEnemyArmy ??
    (c.kind === "hero"
      ? g.players[foe].hero.army.map((s) => ({ ...s }))
      : c.kind === "lord"
        ? (g.lord?.army ?? []).map((s) => ({ ...s }))
        : c.monsterIndex != null && g.monsters[c.monsterIndex]
          ? g.monsters[c.monsterIndex].army.map((s) => ({ ...s }))
          : []);
  const summaryEnemyName =
    c.enemyName ??
    (c.kind === "monster" && c.monsterIndex != null
      ? (g.monsters[c.monsterIndex]?.name ?? "Gegner")
      : c.kind === "siege"
        ? (c.siegeState?.fortressName ?? townAt(g, c.destX, c.destY)?.name ?? "Festung")
        : c.kind === "lord"
          ? (g.lord?.name ?? "Fürst Calder")
          : g.players[foe].hero.name);
  const summaryFlanking = Boolean(c.coopFlankingBonus ?? hasCoopFlankingBonus(g, c.destX, c.destY, me));
  const summaryGateBreached = c.siegeState ? Boolean(c.siegeState.gateBreached) : undefined;
  const summaryTurnCount = Math.max(1, c.round);
  if (result !== "flee") {
    const survivors = c.units.reduce((sum, u) => sum + Math.max(0, u.count), 0);
    const beforeMe = g.players[me].hero.army.reduce((sum, st) => sum + st.count, 0);
    const beforeFoe =
      c.kind === "hero"
        ? g.players[foe].hero.army.reduce((sum, st) => sum + st.count, 0)
        : c.kind === "lord"
          ? (g.lord?.army ?? []).reduce((sum, st) => sum + st.count, 0)
          : c.monsterIndex != null && g.monsters[c.monsterIndex]
            ? g.monsters[c.monsterIndex].army.reduce((sum, st) => sum + st.count, 0)
            : 0;
    const fallen = Math.max(1, beforeMe + beforeFoe - survivors);
    g.bloodToll = (g.bloodToll ?? 0) + fallen;
    const scars = g.scars ? [...g.scars] : [];
    const heavy = c.kind === "hero" || c.kind === "lord" || fallen >= 10;
    const existing = scars.findIndex((sc) => sc.x === c.destX && sc.y === c.destY);
    const entry: BattleScar = { x: c.destX, y: c.destY, side: result === "win" ? me : foe, heavy, day: g.day };
    if (existing >= 0) scars[existing] = entry;
    else scars.push(entry);
    g.scars = scars.slice(-250);
  }
  if (result === "win") {
    const defeatedPower = Math.max(0, c.initialFoePower ?? c.prize * 4);
    const baseUnitXp = Math.max(15, Math.min(120, Math.round(defeatedPower * 0.15)));
    const unitXpGain = hasExpeditionOath(g, "archon_silence") ? Math.round(baseUnitXp * 1.5) : baseUnitXp;
    g.players[me].hero.army = armyOf(c.units, 0).map((st) => {
      const prevXp = Math.max(0, Math.floor(st.xp ?? 0));
      const prevRank = (st.rank ?? rankForXp(prevXp)) as VetRank;
      const rawNextXp = prevXp + unitXpGain;
      const rawNextRank = rankForXp(rawNextXp);
      const cappedRank = Math.min(4, prevRank + 1, rawNextRank) as VetRank;
      const cappedXp =
        cappedRank < rawNextRank && cappedRank < 4
          ? Math.min(rawNextXp, VETERAN_RANKS[(cappedRank + 1) as VetRank].xpThreshold - 1)
          : rawNextXp;
      return { ...st, xp: cappedXp, rank: cappedRank };
    });
    const myP = g.players[me];
    const myH = myP.hero;
    myH.x = c.destX;
    myH.y = c.destY;
    if (computeHeroDerivedStats(myH).activeSets.includes("ash_circle")) {
      const cap = maxManaOf(myH);
      if (cap > 0) myH.mana = Math.min(cap, (myH.mana ?? 0) + 2);
    }
    let lootGold = 0;
    let lootArtifactName: string | undefined;
    let lootArtifactLeft = false;
    let orderGain: VictoryOrderPreview | null = null;
    const addLootGold = (amt: number, msg: string) => { myP.resources.gold += amt; lootGold += amt; pushLog(g, msg); };
    const claimTown = (clearGarrison: boolean, verb: string) => {
      const town = townAt(g, c.destX, c.destY);
      if (!town || town.owner === me) return;
      if (clearGarrison) town.garrison = [];
      town.owner = me;
      loseCrew(town);
      pruneInvalidTradeRoutes(g);
      syncSupplyRoutes(g);
      pushLog(g, `${town.name} ${verb}.`);
      openRegion(g, town, me);
    };
    if (c.kind === "monster" && c.monsterIndex != null) {
      const camp = g.monsters[c.monsterIndex];
      const name = camp?.name ?? "Gegner";
      orderGain = camp ? victoryOrderPreview(g, camp.x, camp.y, me) : null;
      g.monsters.splice(c.monsterIndex, 1);
      pushLog(g, `${name} ist geschlagen.`);
      const calmed = orderGain && g.towns.find((t) => t.id === orderGain!.townId);
      if (orderGain && calmed) {
        ensureTownEconomy(calmed).order = orderGain.orderAfter;
        pushLog(g, `${orderGain.townName} atmet auf: Ordnung +${orderGain.gain}.`);
      }
      const art = grantTrophy(g, name, c.destX, c.destY);
      if (art) {
        lootArtifactName = ARTS[art].name;
        lootArtifactLeft = g.chests.some((ch) => ch.x === c.destX && ch.y === c.destY && ch.art === art);
      }
    } else if (c.kind === "siege") {
      claimTown(true, "ist erstürmt");
    } else if (c.kind === "lord") {
      if (g.lord) {
        g.lord.alive = false;
        g.lord.army = [];
        pushLog(g, `${myH.name} schlägt ${g.lord.name} auf dem Schlachtfeld. Der Fürst fällt.`);
        pushCalderReaction(g, "defeat", { x: c.destX, y: c.destY });
      }
    } else {
      claimTown(false, "wechselt das Banner");
      wipeHero(g, foe);
      pushLog(g, `${g.players[foe].hero.name} weicht.`);
    }
    const xpGain = myH.troop ? 0 : Math.round(c.prize * ((myH.traits?.includes("scholar") ? 1.2 : 1) + (hasCreed(g.players[g.turn], "arcane", 0) ? CREED_FX.xpPct : 0)));
    myH.xp += xpGain;
    if (myH.doctrine === "blood_mercenary") addLootGold(120, "Blut-Söldner: +120 Gold Beute nach dem Sieg.");
    if (xpGain) pushLog(g, `${myH.name} gewinnt ${xpGain} Erfahrung.`);
    if (myH.traits?.includes("raider") && c.prize > 0) {
      const bonusGold = Math.max(50, Math.round(c.prize * 0.25) * 4);
      addLootGold(bonusGold, `Plünderer-Beute: +${bonusGold} Gold.`);
    }
    if (hasExpeditionOath(g, "burning_march") && c.prize > 0) {
      const oathGold = Math.max(30, Math.round(c.prize * 0.25) * 4);
      addLootGold(oathGold, `Brennende Mark: +${oathGold} Gold Kampf-Beute.`);
    }
    const levelBefore = myH.level;
    reveal(g, me);
    g.combat = null;
    g.mode = "map";
    checkWinner(g);
    if (g.winner == null) tryLevel(g);
    const goldBeforeQuest = myP.resources.gold;
    settleQuests(g);
    lootGold += myP.resources.gold - goldBeforeQuest;
    g.lastCombatSummary = {
      battleId: nextBattleId(g),
      victor: "player",
      enemyName: summaryEnemyName,
      playerLosses: diffArmyLosses(initialPlayerArmy, g.players[me].hero.army),
      enemyLosses: diffArmyLosses(initialEnemyArmy, []),
      xpGained: xpGain,
      leveledUp: g.players[me].hero.level > levelBefore,
      loot: {
        ...(lootGold > 0 ? { gold: lootGold } : {}),
        ...(lootArtifactName ? { artifactName: lootArtifactName, ...(lootArtifactLeft ? { artifactLeft: true } : {}) } : {}),
      },
      ...(summaryGateBreached !== undefined ? { gateBreached: summaryGateBreached } : {}),
      flankingBonus: summaryFlanking,
      ...(orderGain ? { orderGain } : {}),
      turnCount: summaryTurnCount,
      ...(c.lastAction ? { finalAction: { ...c.lastAction } } : {}),
    };
    return;
  }
  if (c.kind === "siege") {
    const town = townAt(g, c.destX, c.destY);
    if (town) town.garrison = armyOf(c.units, 1);
  } else if (c.kind === "lord" && g.lord) {
    const survivingLordArmy = armyOf(c.units, 1);
    g.lord.army = survivingLordArmy.length > 0 ? survivingLordArmy : [{ unitId: "pike", count: 1 }];
    if (result === "lose") {
      // Nur die Niederlage des Bannerherrn bringt Schonzeit, kein geopferter Trupp und kein Angeheuerter.
      if (g.solo && !g.coop && !g.players[me].hero.pid) g.lord.reprieveUntil = g.day + 3;
      pushLog(g, `${g.lord.name} wirft ${g.players[me].hero.name} zurück.`);
    }
  }
  // LOK-FAIL Batch 2: Verlorene oder geflohene Solo-Verteidigung gegen Calder an/neben einer eigenen Festung laesst diese fallen.
  const soloLordLoss = (result === "lose" || result === "flee") && c.kind === "lord" && !!g.solo && !g.coop && me === 0 && !!g.lord?.alive;
  const loser = g.players[me].hero;
  const defendedAt = { x: loser.x, y: loser.y };
  let afterPlayerArmy: Stack[] = [];
  if (result === "lose") {
    wipeHero(g, me);
    afterPlayerArmy = [];
  } else {
    const retreated = armyOf(c.units, 0)
      .map((s) => ({ ...s, count: Math.floor(s.count * FLEE_SPEC.retainRatio) }))
      .filter((s) => s.count > 0);
    afterPlayerArmy = retreated;
    g.players[me].hero.army =
      retreated.length > 0 ? retreated : [{ unitId: FLEE_SPEC.fallbackUnitId, count: FLEE_SPEC.fallbackCount }];
    g.players[me].hero.x = c.standX;
    g.players[me].hero.y = c.standY;
    pushLog(g, `${g.players[me].hero.name} bricht den Kampf ab.`);
  }
  const afterEnemyArmy = armyOf(c.units, 1);
  if (c.kind === "monster" && c.monsterIndex != null && g.monsters[c.monsterIndex]?.name === PENDULUM.foe) closeCave(g, c.monsterIndex);
  g.combat = null;
  g.mode = "map";
  g.lastCombatSummary = {
    battleId: nextBattleId(g),
    victor: result === "lose" ? "enemy" : "retreat",
    enemyName: summaryEnemyName,
    playerLosses: diffArmyLosses(initialPlayerArmy, afterPlayerArmy),
    enemyLosses: diffArmyLosses(initialEnemyArmy, afterEnemyArmy),
    xpGained: 0,
    leveledUp: false,
    loot: {},
    ...(summaryGateBreached !== undefined ? { gateBreached: summaryGateBreached } : {}),
    flankingBonus: summaryFlanking,
    turnCount: summaryTurnCount,
    ...(result === "lose" && c.lastAction ? { finalAction: { ...c.lastAction } } : {}),
  };
  if (soloLordLoss && g.winner == null) {
    // Steht noch ein eigenes Heer an der Stadt, hält sie.
    const fallen = g.towns.find((tw) => tw.owner === 0 && !tw.lordHold && manhattan(defendedAt, tw) <= 1 && !partiesOf(g.players[0]).some((h) => h.pid !== loser.pid && manhattan(h, tw) <= 1 && h.army.some((st) => st.count > 0)));
    if (fallen && g.lord) {
      fallen.garrison = [];
      fallen.lordHold = true;
      restFromCities(g, g.lord);
      syncSupplyRoutes(g);
      pruneInvalidTradeRoutes(g);
      pushLog(g, g.lord.name + " besetzt " + fallen.name + "!");
      pushWorldTicker(g, { day: g.day, category: "calder", speaker: g.lord.name, text: fallen.name + " fällt unter die Eisenmark-Besatzung!", targetPos: { x: fallen.x, y: fallen.y } });
      if (!playerHoldsCapital(g, 0) && !g.coopCapitalCountdown) syncCoopCapitalCountdown(g, true);
    }
  }
}

export function getCalderBossPhase(
  c: Pick<Combat, "kind" | "units" | "initialFoePower" | "bossState"> | null | undefined,
): 1 | 2 {
  if (!c || c.kind !== "lord") return 1;
  if (c.bossState?.enraged || c.bossState?.phase === 2) return 2;
  const basePow = Math.max(0, c.initialFoePower ?? 0);
  if (basePow <= 0) return 1;
  const threshold = c.bossState?.enrageThresholdPower ?? Math.max(1, Math.floor(basePow * CALDER_BOSS_SPEC.enrageThresholdPct));
  const remPow = power(armyOf(c.units, 1));
  return remPow > 0 && remPow <= threshold ? 2 : 1;
}

export function getCalderBossBonuses(g: Pick<Game, "combat" | "difficulty">): {
  active: boolean;
  phase: 1 | 2;
  enraged: boolean;
  attack: number;
  defense: number;
  initBonus: number;
} {
  const c = g.combat;
  if (!c || c.kind !== "lord") {
    return { active: false, phase: 1, enraged: false, attack: 0, defense: 0, initBonus: 0 };
  }
  const diff = g.difficulty ?? "kronmark";
  const fallbackAura = CALDER_BOSS_SPEC.auraByDifficulty[diff];
  const auraAtk = c.bossState ? c.bossState.auraAttackBonus : fallbackAura.attack;
  const auraDef = c.bossState ? c.bossState.auraDefenseBonus : fallbackAura.defense;
  const enraged = Boolean(c.bossState?.enraged);
  return {
    active: true,
    phase: enraged ? 2 : 1,
    enraged,
    attack: auraAtk + (enraged ? CALDER_BOSS_SPEC.enrageAttackBonus : 0),
    defense: auraDef,
    initBonus: enraged ? CALDER_BOSS_SPEC.enrageInitBonus : 0,
  };
}

function syncCalderBossPhase(c: Combat): boolean {
  if (c.kind !== "lord" || !c.bossState || c.bossState.enraged) return false;
  const remPow = power(armyOf(c.units, 1));
  if (remPow <= 0 || remPow > c.bossState.enrageThresholdPower) return false;
  c.bossState.phase = 2;
  c.bossState.enraged = true;
  for (const u of c.units) {
    if (u.side === 1 && u.count > 0) {
      u.haste = (u.haste ?? 0) + CALDER_BOSS_SPEC.enrageInitBonus;
    }
  }
  pushCombatLog(c, `Phase II — Archonten-Zorn: ${c.bossState.lordName} entfesselt die Reserve-Siegel (+${CALDER_BOSS_SPEC.enrageAttackBonus} ANG, +${CALDER_BOSS_SPEC.enrageInitBonus} Init).`);
  return true;
}

/** +1 Angriff und Verteidigung nahe einer Stadt mit großer Kathedrale. Ältere Kämpfe tragen dafür einen Pylon auf dem Feld. */
function hasCathedralBlessing(c: Combat, side: Side): boolean {
  return c.fortressContext?.blessedSide === side || Boolean(c.props?.some((p) => p.intact && p.allyAura && p.side === side));
}

function sideBonus(g: Game, side: 0 | 1, stat: "attack" | "defense") {
  let val = 0;
  if (g.combat && hasCathedralBlessing(g.combat, side)) {
    val += 1;
  }
  if (side === 1 && g.combat?.kind === "lord") {
    const boss = getCalderBossBonuses(g);
    val += stat === "attack" ? boss.attack : boss.defense;
  }
  const hero = heroForSide(g, side);
  if (!hero) return val;
  const pIdx = side === 0 ? g.turn : otherIndex(g.turn);
  const tb = getTechBonuses(g, pIdx);
  val += stat === "attack" ? attackOf(hero) + tb.attack : defenseOf(hero) + tb.defense;
  if (stat === "defense" && hero.doctrine === "iron_technocrat" && (g.combat?.round ?? 1) === 1) {
    val += 1;
  }
  if (stat === "attack" && hero.doctrine === "blood_mercenary") {
    val += 1;
  }
  if (stat === "attack" && g.combat?.fortressContext?.unrestMoralePenalty && g.combat.fortressContext.owner === pIdx) {
    val -= 1;
  }
  return val;
}

function canMeleeKnockback(c: Combat, att: Combatant, def: Combatant, ranged: boolean, steps: number): boolean {
  return !ranged && def.count > 0 && Boolean(c.grid) && att.x != null && att.y != null && def.x != null && def.y != null &&
    (att.unitId === "automaton" || (att.unitId === "rider" && steps >= 2));
}

function knockbackTag(kb: KnockbackResult | undefined, movedLabel = "Rückstoß"): string {
  if (!kb) return "";
  if (kb.immuneReason) return "Standhaft";
  if (kb.collision === "wall") return `Wand −${kb.impactDmgTarget}`;
  if (kb.collision === "unit") return `Kollision −${kb.impactDmgTarget}`;
  if (kb.collision === "prop") return "Fass-Aufprall";
  return kb.moved ? movedLabel : "";
}

/**
 * Nahkampf ohne Weg zum Ziel: Der Trupp rückt so weit wie möglich vor und schlägt nicht (P-25).
 * Vor einem geschlossenen Tor rammen Angreifer das Tor, ohne Weg hält der Trupp die Stellung.
 */
export const MARCH_SPEC = { rangedDamageMul: 0.7, passUnitCost: 2 } as const;

export function meleeOutOfReach(c: Combat, att: Combatant, def: Combatant): boolean {
  return Boolean(c.grid) && !UNITS[att.unitId].ranged && att.x != null && att.y != null && def.x != null && def.y != null && cellDistance(att, def) > 1;
}

/** Kosten bis zum Ziel über mehrere Runden. Andere Trupps zählen als Umweg, Mauern und Hindernisse sperren. */
function marchField(c: Combat, att: Combatant, def: Combatant, throughProps = false): Map<number, number> {
  const start = cellIdx(c, def.x!, def.y!);
  const cost = new Map<number, number>([[start, 0]]);
  const queue = [{ idx: start, cost: 0 }];
  while (queue.length > 0) {
    queue.sort((a, b) => a.cost - b.cost || a.idx - b.idx);
    const cur = queue.shift()!;
    if (cur.cost > cost.get(cur.idx)!) continue;
    for (const nb of combatNeighbors(c, cur.idx % fieldCols(c), Math.floor(cur.idx / fieldCols(c)))) {
      if (isGroundBlocked(c, nb.x, nb.y) || (!throughProps && c.props?.some((p) => p.intact && p.x === nb.x && p.y === nb.y))) continue;
      const busy = c.units.some((u) => u !== att && u.count > 0 && u.x === nb.x && u.y === nb.y);
      const next = cur.cost + 1 + (busy ? MARCH_SPEC.passUnitCost : 0);
      if (next < (cost.get(nb.idx) ?? Infinity)) {
        cost.set(nb.idx, next);
        queue.push({ idx: nb.idx, cost: next });
      }
    }
  }
  return cost;
}

type MarchPlan = { kind: "gate" | "clear"; propId: string } | { kind: "move"; path: CombatReachCell[] } | { kind: "hold" };

function planMarch(c: Combat, att: Combatant, def: Combatant): MarchPlan {
  const field = marchField(c, att, def);
  const here = field.get(cellIdx(c, att.x!, att.y!));
  const siege = c.siegeState;
  if (here === undefined && siege?.isSiege && !siege.gateBreached && att.side === 0) return { kind: "gate", propId: siege.gatePropId };
  if (here === undefined) {
    // Ein Hindernis versperrt den einzigen Weg, etwa ein Pylon hinter der Bresche: Das erste auf der Strecke wird ausgelöst.
    const open = marchField(c, att, def, true);
    let at = cellIdx(c, att.x!, att.y!);
    while (open.has(at) && open.get(at)! > 0) {
      const prop = c.props?.find((p) => p.intact && cellIdx(c, p.x ?? -99, p.y ?? 0) === at);
      if (prop) return { kind: "clear", propId: prop.id };
      const nearer = combatNeighbors(c, at % fieldCols(c), Math.floor(at / fieldCols(c))).filter((n) => (open.get(n.idx) ?? Infinity) < open.get(at)!);
      if (!nearer.length) break;
      at = nearer.reduce((a, b) => (open.get(b.idx)! < open.get(a.idx)! ? b : a)).idx;
    }
  }
  const attIdx = c.units.indexOf(att);
  let best: CombatReachCell | null = null;
  let bestLeft = here ?? Infinity;
  for (const cell of computeReachableCells(c, attIdx)) {
    const left = field.get(cell.idx) ?? Infinity;
    if (cell.hazard || left > bestLeft || (left === bestLeft && (!best || cell.cost > best.cost || (cell.cost === best.cost && cell.idx > best.idx)))) continue;
    best = cell;
    bestLeft = left;
  }
  // Der billigste Weg kann durch Feuer führen. Das lohnt sich ohne Schlag nie: Dann bleibt der Trupp stehen.
  const path = best ? computeCombatPath(c, attIdx, best.x, best.y) : null;
  return path?.length && !path.some((step) => step.hazard) ? { kind: "move", path } : { kind: "hold" };
}

/** Beendet den Zug eines Nahkämpfers, der sein Ziel nicht erreicht. */
function marchTowards(g: Game, c: Combat, att: Combatant, def: Combatant): void {
  const plan = planMarch(c, att, def);
  if ((plan.kind === "gate" || plan.kind === "clear") && commitArenaPropAction(g, c, att, plan.propId)) return;
  if (plan.kind === "move") walkCombatPath(g, att, plan.path);
  att.marching = true;
  att.acted = true;
  c.lastAction = { seq: nextActionSeq(c), kind: "wait", actorIdx: c.units.indexOf(att), targetIdx: null, dmg: 0, backDmg: 0, killed: 0 };
  pushCombatLog(c, plan.kind === "move"
    ? `${UNITS[att.unitId].name} rückt auf ${UNITS[def.unitId].name} vor, Schilde hoch.`
    : `${UNITS[att.unitId].name} findet keinen Weg zu ${UNITS[def.unitId].name} und hält die Stellung, Schilde hoch.`);
  finishOrAdvanceCombat(g, c);
}

function marchNote(g: Game, c: Combat, att: Combatant, def: Combatant): { march: "move" | "gate" | "clear" | "hold"; note: string; cell: { x: number; y: number } | null } {
  const plan = planMarch(c, att, def);
  const cover = `Fernkampf −${Math.round((1 - MARCH_SPEC.rangedDamageMul) * 100)} % bis Rundenende`;
  if (plan.kind === "clear") return { march: "clear", note: `${COMBAT_PROPS[c.props!.find((p) => p.id === plan.propId)!.kind].name} versperrt den Weg und wird ausgelöst`, cell: null };
  if (plan.kind === "gate") {
    const dmg = resolveArenaProp(g, plan.propId)?.dmg ?? 0;
    return { march: "gate", note: `Tor versperrt den Weg, rammt das Tor −${dmg} LP`, cell: null };
  }
  const end = plan.kind === "move" ? plan.path[plan.path.length - 1] : null;
  return end
    ? { march: "move", note: `Zu weit weg: rückt vor, kein Schlag (${cover})`, cell: { x: end.x, y: end.y } }
    : { march: "hold", note: `Kein Weg zum Ziel: hält die Stellung (${cover})`, cell: null };
}

function runApproachStep(g: Game, c: Combat, att: Combatant, def: Combatant): { cell: { x: number; y: number } | null; steps: number; fireDmg: number } {
  const sx = att.x, sy = att.y;
  const ap = applyApproachMove(g, c, att, def);
  const steps = ap.movedTo && sx != null && sy != null ? cellDistance(ap.movedTo, { x: sx, y: sy }) : 0;
  return { cell: ap.movedTo, steps, fireDmg: ap.fireDmg };
}

function consumeStrikeFlags(c: Combat, att: Combatant, def: Combatant, ranged: boolean, combo: CombatComboResult | null, target: number, clearBuffs: boolean): void {
  if (combo?.consumesExposed && c.exposed === target) c.exposed = null;
  if (c.volley && att.side === 0 && ranged) c.volley = false;
  if (c.bannerStrike && att.side === 0 && att.unitId === "pike") c.bannerStrike = false;
  if (c.sureLuck && att.side === 0) c.sureLuck = false;
  if (clearBuffs) {
    if (att.blessed) att.blessed = false;
    if (def.warded) def.warded = false;
  }
}

function applyPostHitCores(g: Game, c: Combat, att: Combatant, def: Combatant, attOwner: Hero | null, defBefore: number, silent = false): number {
  const defOwner = heroForSide(g, def.side);
  if (heroHasCore(defOwner, "steam_veil") && !def.steamVeilUsed && def.count > 0) {
    def.steamVeilUsed = true;
    const dt = c.grid && def.x != null && def.y != null ? c.grid[def.y * fieldCols(c) + def.x] : null;
    if (dt) { dt.surface = "steam"; dt.ttl = 1; }
    else { c.surfaces ??= { 0: "none", 1: "none" }; c.surfaces[def.side] = "steam"; }
  }
  if (heroHasCore(attOwner, "blood_sigil") && defBefore > def.count && att.count > 0) {
    if (att.bloodHealRound !== c.round) { att.bloodHealRound = c.round; att.bloodHealPctThisRound = 0; }
    if ((att.bloodHealPctThisRound ?? 0) < 0.1) {
      const maxAttHp = unitMaxHp(att);
      att.topHp = Math.min(maxAttHp, att.topHp + Math.max(1, Math.round(maxAttHp * 0.05)));
      att.bloodHealPctThisRound = Number(((att.bloodHealPctThisRound ?? 0) + 0.05).toFixed(2));
    }
  }
  const burn = computeOverchargeBurn(att, attOwner);
  if (burn > 0) {
    applyDamage(att, burn);
    if (!silent) pushCombatLog(c, `Okkulte Überladung: ${UNITS[att.unitId].name} erleidet ${burn} Rückkopplungs-Brand.`);
  }
  return burn;
}

function applyStrikePostHitEffects(
  g: Game,
  c: Combat,
  att: Combatant,
  def: Combatant,
  attOwner: Hero | null,
  defCountBefore: number,
  flanking: boolean,
  silent = false,
): number {
  const attProg = getStackProgression(att);
  const defTile = c.grid && def.x != null && def.y != null ? c.grid[def.y * fieldCols(c) + def.x] : null;
  if (attProg.evolutionActive) {
    if (attProg.evolution === "ash_lancer" && defTile?.surface === "oil") {
      defTile.surface = "fire";
      defTile.ttl = 2;
      igniteStack(def, 1);
    } else if (attProg.evolution === "null_halberdier" && def.count > 0) {
      def.guard = false;
      def.warded = false;
      c.exposed = c.units.indexOf(def);
    } else if (attProg.evolution === "phosphor_sniper" && defTile && (defTile.surface === "grass" || defTile.surface === "oil")) {
      if (defTile.surface === "grass") defTile.wasGrass = true;
      defTile.surface = "fire";
      defTile.ttl = 2;
      igniteStack(def, 1);
    } else if (attProg.evolution === "pleroma_lancer" && flanking && def.count > 0) {
      c.exposed = c.units.indexOf(def);
    }
  }
  if (heroHasCore(attOwner, "nigredo_lens") && !att.nigredoOilUsed && defTile?.surface === "oil") {
    att.nigredoOilUsed = true;
    defTile.surface = "fire";
    defTile.ttl = 2;
    igniteStack(def, 1);
  }
  return applyPostHitCores(g, c, att, def, attOwner, defCountBefore, silent);
}

function applyRetaliation(g: Game, c: Combat, att: Combatant, def: Combatant, canRetal: boolean): number {
  if (!canRetal || def.count <= 0 || att.count <= 0 || def.retaliated) return 0;
  def.retaliated = true;
  const attWarded = !!att.warded;
  const back = blowBetween(g, def, att, { isRetaliation: true });
  if (attWarded) att.warded = false;
  applyDamage(att, back);
  pushCombatLog(c, `Gegenschlag ${back}${attWarded ? " (Schild)" : ""}.`);
  return back;
}

function strike(g: Game, att: Combatant, def: Combatant) {
  const c = g.combat!;
  const ranged = UNITS[att.unitId].ranged;
  const attStartX = att.x;
  const attStartY = att.y;
  let approachSteps = 0;
  if (!ranged && c.grid) {
    const ap = applyApproachMove(g, c, att, def);
    if (ap.movedTo && attStartX != null && attStartY != null) {
      approachSteps = cellDistance(ap.movedTo, { x: attStartX, y: attStartY });
    }
    if (att.count <= 0) {
      att.acted = true;
      if (!living(c, 0)) { finishCombat(g, "lose"); return; }
      if (!living(c, 1)) { finishCombat(g, "win"); return; }
      advance(c, g.seed, g);
      return;
    }
    if (meleeOutOfReach(c, att, def)) {
      marchTowards(g, c, att, def);
      return;
    }
    if (ap.fireDmg > 0) {
      pushCombatLog(c, `Feuerfeld: ${UNITS[att.unitId].name} nimmt ${ap.fireDmg} Anmarsch-Schaden.`);
    }
  }
  const volley = c.volley && att.side === 0 && ranged;
  const charge = c.bannerStrike && att.side === 0 && att.unitId === "pike";
  const forced = c.sureLuck && att.side === 0;
  const blessed = !!att.blessed;
  const warded = !!def.warded;
  const flanking = isFlanking(c, att, def, heroForSide(g, def.side));
  const defCountBefore = def.count;
  const attOwner = heroForSide(g, att.side);
  const crit = Boolean(forced || (attOwner && luckMult(g, attOwner, att, def) > 1));
  const combo = evaluateCombatCombo(c, def);
  const synergies = evaluateTacticalSynergies(c, att, def, { hasStatusCombo: Boolean(combo) });
  const amount = blowBetween(g, att, def);
  const defIdx = c.units.indexOf(def);
  consumeStrikeFlags(c, att, def, ranged, combo, defIdx, true);
  if (volley) c.exposed = defIdx;
  applyDamage(def, amount);
  const overchargeBurn = applyStrikePostHitEffects(g, c, att, def, attOwner, defCountBefore, flanking, false);
  let knockback: KnockbackResult | undefined;
  const shouldKnockback = canMeleeKnockback(c, att, def, ranged, approachSteps);
  if (shouldKnockback) {
    knockback = resolveKnockback(g, c, c.units.indexOf(def), { x: att.x!, y: att.y! }, att.side);
    if (knockback.collision === "wall") {
      pushCombatLog(c, `Wand-Aufprall: ${UNITS[def.unitId].name} erleidet ${knockback.impactDmgTarget} Schaden (Bloßgelegt).`);
    } else if (knockback.collision === "unit") {
      pushCombatLog(c, `Kollision: ${UNITS[def.unitId].name} (−${knockback.impactDmgTarget}) prallt auf Verbündete (−${knockback.impactDmgOther}).`);
    } else if (knockback.collision === "prop" && knockback.triggeredPropId) {
      pushCombatLog(c, `Rückstoß sprengt Hindernis (${knockback.triggeredPropId})!`);
    } else if (knockback.moved) {
      pushCombatLog(c, `Rückstoß: ${UNITS[def.unitId].name} wird 1 Feld zurückgeworfen.`);
    }
  }
  const tags = [combo ? combo.label : "", ...synergies.labels, flanking ? "Flanke" : "", volley ? "Salve" : "", charge ? "Ansturm" : "", forced ? "Glück" : "", blessed ? "Segen" : "", warded ? "Schild" : "", (def.psyAegis ?? 0) > 0 ? "Geistbarriere" : "", (def.psyPrecog ?? 0) > 0 ? "Präkognition" : "", (att.psyWillBroken ?? 0) > 0 ? "Willensbruch" : "", overchargeBurn > 0 ? `Überladung −${overchargeBurn} LP` : "", knockbackTag(knockback)].filter(Boolean).join(", ");
  pushCombatLog(c, `${UNITS[att.unitId].name} trifft ${UNITS[def.unitId].name} für ${amount}${tags ? ` (${tags})` : ""}.`);
  const backDmg = applyRetaliation(g, c, att, def, !ranged && !charge && !combo?.noRetaliation);
  c.lastAction = {
    seq: nextActionSeq(c),
    kind: ranged ? "ranged" : "melee",
    actorIdx: c.units.indexOf(att),
    targetIdx: c.units.indexOf(def),
    dmg: amount,
    backDmg,
    killed: Math.max(0, defCountBefore - def.count),
    flanking,
    ranged,
    ...(crit ? { crit: true } : {}),
    ...(volley ? { statusTag: "exposed" } : {}),
    ...(combo ? { comboId: combo.id } : {}),
    ...(synergies.ids.length ? { synergyIds: synergies.ids } : {}),
    ...(knockback ? { knockback } : {}),
    killedAll: def.count <= 0,
  };
  att.acted = true;
  if (!living(c, 0)) {
    finishCombat(g, "lose");
    return;
  }
  if (!living(c, 1)) {
    finishCombat(g, "win");
    return;
  }
  syncCalderBossPhase(c);
  if (att.count > 0 && !att.moraleDone) {
    const m = combatMoraleOf(g, c, att.side);
    if (m > 0 && moraleRoll(g.seed, c.round, att.unitId, att.side, m) === "high") {
      att.moraleDone = true;
      att.acted = false;
      pushCombatLog(c, `Gute Moral! ${UNITS[att.unitId].name} zieht noch einmal.`);
      return;
    }
  }
  advance(c, g.seed, g);
}

export function preview(
  state: Game,
  target: number,
): { hit: number; march?: "move" | "gate" | "clear" | "hold"; kills?: number; back: number | null; note: string | null; approachCell?: { x: number; y: number } | null; hazardDmg?: number; overchargeBurn?: number; knockback?: KnockbackResult; combo?: CombatComboResult; synergies?: TacticalSynergyResult } | null {
  if (!state.combat) return null;
  const g = cloneCombatState(state);
  const c = g.combat!;
  const att = activeUnit(c);
  const def = c.units[target];
  if (!att || att.side !== 0 || !def || def.count <= 0 || def.side === att.side) return null;
  const ranged = UNITS[att.unitId].ranged;
  const ap = !ranged && c.grid ? runApproachStep(g, c, att, def) : { cell: null, steps: 0, fireDmg: 0 };
  const approachCell = ap.cell, approachSteps = ap.steps, hazardDmg = ap.fireDmg;
  if (att.count <= 0) {
    return { hit: 0, back: null, note: `Feuerfeld-Anmarsch (−${hazardDmg} LP)`, approachCell, hazardDmg };
  }
  if (meleeOutOfReach(c, att, def)) {
    const { march, note, cell } = marchNote(g, c, att, def);
    return { hit: 0, kills: 0, back: null, march, note, approachCell: cell, hazardDmg };
  }
  const volley = c.volley && att.side === 0 && ranged;
  const charge = c.bannerStrike && att.side === 0 && att.unitId === "pike";
  const forced = c.sureLuck && att.side === 0;
  const combo = evaluateCombatCombo(c, def);
  const synergies = evaluateTacticalSynergies(c, att, def, { hasStatusCombo: Boolean(combo) });
  const bias = edge(att.unitId, def.unitId);
  const notes = [
    combo ? combo.label : "",
    ...synergies.labels,
    bias > 1 ? "Vorteil" : "",
    volley ? "Salve" : "",
    ranged && isLongShot(c, att, def) ? `Weitschuss −${Math.round((1 - WIDE_FIELD.longShotMul) * 100)} %` : "",
    charge ? "Ansturm" : "",
    forced ? "Glück" : "",
    att.upgraded ? "Aufgewertet" : "",
    att.blessed ? "Segen" : "",
    def.warded ? "Schild" : "",
    (def.psyAegis ?? 0) > 0 ? "Geistbarriere" : "",
    (def.psyPrecog ?? 0) > 0 ? "Präkognition" : "",
    (att.psyWillBroken ?? 0) > 0 ? "Willensbruch" : "",
    c.terrain === "forest" ? "Wald-Deckung" : "",
    calderDamageMul(g, 0) < 1 ? `Zähes Ringen −${Math.round((1 - calderDamageMul(g, 0)) * 100)} %` : "",
    c.arenaMod ? ARENA_MODIFIERS[c.arenaMod].name : "",
    ranged && surfaceOf(c, def.side) === "steam" ? "Dampfnebel −15 %" : "",
    getSiegeCoverReduction(c, def, ranged) > 0 ? `Wehrgang −${Math.round(getSiegeCoverReduction(c, def, ranged) * 100)} %` : "",
    isFlanking(c, att, def, heroForSide(g, def.side)) ? "Flanke" : "",
    att.side === 0 && hasCoopFlankingBonus(g, c.destX, c.destY, g.turn) ? "Flankierende Verbündete (+1 Moral)" : "",
    c.exposed === target ? "bloß" : "",
    hasCathedralBlessing(c, att.side) ? "Segen der Kathedrale (+1)" : "",
    c.fortressContext?.unrestMoralePenalty && c.fortressContext.owner === g.turn ? "Provinz-Unruhe (−1 ANG)" : "",
  ].filter(Boolean);
  const defCountBefore = def.count;
  const hit = blowBetween(g, att, def);
  consumeStrikeFlags(c, att, def, ranged, combo, target, true);
  if (volley) c.exposed = target;
  applyDamage(def, hit);
  const attOwnerPrev = heroForSide(g, att.side);
  const flankingPrev = isFlanking(c, att, def, heroForSide(g, def.side));
  const overchargeBurn = applyStrikePostHitEffects(g, c, att, def, attOwnerPrev, defCountBefore, flankingPrev, true);
  if (overchargeBurn > 0) {
    notes.push(`Überladung −${overchargeBurn} LP`);
  }
  let knockback: KnockbackResult | undefined;
  const shouldKnockback = canMeleeKnockback(c, att, def, ranged, approachSteps);
  if (shouldKnockback) {
    knockback = resolveKnockback(g, c, target, { x: att.x!, y: att.y! }, att.side);
    const kbNote = knockback.collision === "wall" ? `Wand-Aufprall −${knockback.impactDmgTarget} LP`
      : knockback.collision === "unit" ? `Kollision −${knockback.impactDmgTarget}/−${knockback.impactDmgOther} LP`
      : knockback.moved && knockback.fireStepDmg ? `Rückstoß (Feuer −${knockback.fireStepDmg})`
      : knockbackTag(knockback, "Rückstoß 1 Feld");
    if (kbNote) notes.push(kbNote);
  }
  const back =
    !ranged && !charge && !combo?.noRetaliation && def.count > 0 && att.count > 0 && !def.retaliated
      ? blowBetween(g, def, att, { isRetaliation: true })
      : null;
  const kills = Math.max(0, defCountBefore - def.count);
  if (hazardDmg > 0) notes.push(`Feuer-Anmarsch −${hazardDmg} LP`);
  return { hit, kills, back, note: notes.length ? notes.join(" · ") : null, approachCell, hazardDmg, overchargeBurn, ...(knockback ? { knockback } : {}), ...(combo ? { combo } : {}), ...(synergies.ids.length ? { synergies } : {}) };
}

export function waitTurn(state: Game): Game {
  if (state.mode !== "combat" || !state.combat) return state;
  const g = cloneGame(state);
  const c = g.combat!;
  const att = activeUnit(c);
  if (!att || att.side !== 0 || att.waited) return state;
  const others = c.units.some((u) => u !== att && u.count > 0 && !u.acted && !u.waited);
  if (!others) {
    g.note = "Niemand sonst zieht in dieser Runde.";
    return g;
  }
  att.waited = true;
  att.acted = true;
  c.lastAction = { seq: nextActionSeq(c), kind: "wait", actorIdx: c.units.indexOf(att), targetIdx: null, dmg: 0, backDmg: 0, killed: 0 };
  pushCombatLog(c, `${UNITS[att.unitId].name} wartet.`);
  advance(c, g.seed, g);
  return g;
}

export interface WaitPreviewResult {
  /** true, wenn waitTurn() den Zug tatsächlich aufschiebt. */
  allowed: boolean;
  /** Knapper deutscher Grund, falls nicht erlaubt (identisch zu g.note nach waitTurn, sofern gesetzt). */
  reasonDe: string | null;
  /** Index des aktiven Haufens (oder -1). */
  actorIdx: number;
  /** Index des Haufens, der nach dem Warten am Zug ist (null = Kampf/Runde ohne weiteren Akteur). */
  nextActorIdx: number | null;
  /** Anzahl wartender Haufen nach dem Aufschub. */
  waitersAfter: number;
  /** Position des Wartenden in der Warte-Reihenfolge (0-basiert, nach Initiative), -1 wenn nicht erlaubt. */
  waitSlot: number;
  summaryDe: string;
}

/** Deterministische, pure Vorschau für waitTurn(). Single Source of Truth: simuliert waitTurn() auf einer Kopie. Garantiert waitPreview() === waitTurn(). */
export function waitPreview(state: Game): WaitPreviewResult | null {
  if (state.mode !== "combat" || !state.combat) return null;
  const c0 = state.combat;
  const att = activeUnit(c0);
  const actorIdx = att ? c0.units.indexOf(att) : -1;
  const after = waitTurn(state);
  const c1 = after.combat;
  const allowed = after !== state && !!c1 && !!c1.units[actorIdx]?.waited && !c0.units[actorIdx]?.waited;
  const reasonDe = allowed ? null : (after !== state ? after.note ?? null : !att ? "Kein Haufen am Zug." : att.side !== 0 ? "Der Feind ist am Zug." : att.waited ? "Dieser Haufen hat bereits gewartet." : "Warten nicht möglich.");
  if (!allowed || !c1) {
    return { allowed: false, reasonDe, actorIdx, nextActorIdx: att ? actorIdx : null, waitersAfter: c0.units.filter((u) => u.waited && u.count > 0).length, waitSlot: -1, summaryDe: reasonDe ?? "Warten nicht möglich." };
  }
  const nxt = activeUnit(c1);
  const nextActorIdx = nxt ? c1.units.indexOf(nxt) : null;
  const waiters = c1.units.map((u, i) => ({ u, i })).filter((x) => x.u.waited && x.u.count > 0).sort(byInitiative);
  const waitSlot = waiters.findIndex((x) => x.i === actorIdx);
  const nextName = nxt ? UNITS[nxt.unitId].name : null;
  const summaryDe = UNITS[att!.unitId].name + " wartet · Warte-Platz " + (waitSlot + 1) + "/" + waiters.length + (nextName ? " · danach: " + nextName : "");
  return { allowed: true, reasonDe: null, actorIdx, nextActorIdx, waitersAfter: waiters.length, waitSlot, summaryDe };
}

export function attackTarget(state: Game, target: number): Game {
  if (state.mode !== "combat" || !state.combat) return state;
  const g = cloneGame(state);
  const c = g.combat!;
  const att = activeUnit(c);
  const def = c.units[target];
  if (!att || att.side !== 0 || !def || def.side !== 1 || def.count <= 0) return state;
  strike(g, att, def);
  return g;
}

export const AI_ABILITY_SPEC = {
  minScoreKronmark: 140,
  minScoreIron: 110,
  minScoreRelaxed: 160,
  killSwingBonus: 520,
  killConfirmBonus: 90,
  redundantKillPenalty: 340,
  dmgDeltaWeight: 4.5,
  baseDmgWeight: 1.5,
  retalSavedWeight: 3.0,
  retalPenaltyWeight: 1.2,
  overchargePenalty: 6.0,
  kbWallBonus: 190,
  kbUnitBonus: 170,
  kbPropBonus: 260,
  kbFireBonus: 130,
  kbDmgWeight: 4.0,
  comboBonusKronmark: 260,
  comboBonusIron: 360,
  flankBonusKronmark: 90,
  flankBonusIron: 160,
  exposeBonus: 140,
  bleedBonus: 110,
  burnBonus: 120,
  stunBonus: 150,
  dispelShieldBonus: 280,
  pierceArmorBonus: 170,
  alchVialBonus: 145,
  rangedTargetBonus: 110,
  selfWeakenedBonus: 180,
  selfDangerBonus: 220,
  selfArenaBonus: 120,
  selfBulwarkHealBonus: 90,
  selfSkipOnLethalStrikePenalty: 400,
} as const;

export interface AiAbilityChoice {
  unitIdx: number;
  targetIdx: number | null;
  abilityId: string;
  score: number;
  kill: boolean;
  reasons: string[];
  preview: NonNullable<ReturnType<typeof abilityPreview>>;
}

export function aiChooseAbility(g: Game): AiAbilityChoice | null {
  if (g.mode !== "combat" || !g.combat) return null;
  const c = g.combat;
  const att = activeUnit(c);
  if (!att || att.side !== 1 || att.count <= 0 || (att.abilityCd ?? 0) > 0) return null;
  // Fairness cap: max 1 AI ability per combat round globally
  if (c.aiAbilityRound === c.round) return null;
  const ab = UNIT_ABILITIES[att.unitId];
  if (!ab) return null;
  const unitIdx = c.units.indexOf(att);
  const maxUnitHp = unitMaxHp(att);
  const diff = g.difficulty ?? "kronmark";
  // Difficulty scaling: on "relaxed", never in round 1 and only when weakened (<40% topHp or single unit left)
  if (diff === "relaxed") {
    if (c.round <= 1) return null;
    if (att.count > 1 && att.topHp >= maxUnitHp * 0.4) return null;
  }
  const foes = c.units
    .map((u, i) => ({ u, i }))
    .filter((x) => x.u.side === 0 && x.u.count > 0);
  if (!foes.length) return null;

  const S = AI_ABILITY_SPEC;
  const minScore = diff === "iron" ? S.minScoreIron : diff === "relaxed" ? S.minScoreRelaxed : S.minScoreKronmark;
  const attHp = stackTotalHp(att);

  if (ab.kind === "self") {
    if (att.guard || att.warded) return null;
    const pv = abilityPreview(g, undefined, true);
    if (!pv) return null;
    const reasons: string[] = [];
    let score = 0;
    const weakened = att.topHp < maxUnitHp * 0.55 || att.count <= 3;
    const arenaFav = c.arenaMod === "highground" || c.arenaMod === "bloodground";
    const danger = foes.some((f) => blow(g, f.u, att, sideBonus(g, 0, "attack"), sideBonus(g, 1, "defense")) >= attHp * 0.5);
    const canKillWithStrike = foes.some((f) => Boolean(aiEvaluateTarget(g, f.i)?.kill));
    if (weakened) { score += S.selfWeakenedBonus; reasons.push("geschwächt"); }
    if (danger) { score += S.selfDangerBonus; reasons.push("Bedrohung"); }
    if (arenaFav) { score += S.selfArenaBonus; reasons.push("Arena-Vorteil"); }
    if (att.unitId === "pike" && att.branch === "bulwark" && att.topHp < maxUnitHp) {
      score += S.selfBulwarkHealBonus;
      reasons.push("Bollwerk-Heilung");
    }
    if (canKillWithStrike && (foes.length === 1 || !danger)) {
      score -= S.selfSkipOnLethalStrikePenalty;
    }
    const finalScore = Math.round(score);
    if (finalScore < minScore) return null;
    return { unitIdx, targetIdx: null, abilityId: ab.id, score: finalScore, kill: false, reasons, preview: pv };
  }

  const baseByIdx = new Map(foes.map((f) => [f.i, aiEvaluateTarget(g, f.i)]));
  const anyBaseKill = foes.some((f) => Boolean(baseByIdx.get(f.i)?.kill));
  let best: AiAbilityChoice | null = null;
  const defHero = heroForSide(g, 0);
  for (const f of foes) {
    const u = f.u;
    const pv = abilityPreview(g, f.i, true);
    if (!pv) continue;
    const kb = pv.knockback;
    const kbExtraDmg = kb ? kb.impactDmgTarget + (kb.fireStepDmg ?? 0) : 0;
    const totalTargetDmg = pv.hit + kbExtraDmg;
    const totalHp = stackTotalHp(u);
    const abKill = totalTargetDmg >= totalHp;
    const winsCombat = abKill && foes.length === 1;
    const abBack = pv.back ?? 0;
    const burnSelf = pv.overchargeBurn ?? 0;
    // Selbstschutz-Guard: keine selbstzerstörerische Fähigkeit, solange der Kampf nicht gewonnen wird
    if (burnSelf + abBack >= attHp && !winsCombat) continue;

    // Niemals einen garantierten Kill für reines Anchippen opfern
    if (anyBaseKill && !abKill) continue;
    const base = baseByIdx.get(f.i) ?? null;
    const baseHit = base?.estimatedHit ?? 0;
    const baseRetal = base?.estimatedRetaliation ?? 0;
    const baseKill = Boolean(base?.kill);
    const dmgDelta = totalTargetDmg - baseHit;
    const retalSaved = Math.max(0, baseRetal - abBack);

    const reasons: string[] = [];
    let score = pv.hit * S.baseDmgWeight + Math.max(0, dmgDelta) * S.dmgDeltaWeight;

    if (abKill && !baseKill) {
      score += S.killSwingBonus;
      reasons.push("Todesstoß");
    } else if (abKill && baseKill) {
      const extraUtility =
        retalSaved >= 8 ||
        Boolean(pv.combo) ||
        Boolean(kb && kb.collision === "unit" && kb.impactDmgOther > 0);
      if (extraUtility) {
        score += S.killConfirmBonus;
      } else {
        score -= S.redundantKillPenalty;
      }
    }

    if (retalSaved > 0) {
      score += retalSaved * S.retalSavedWeight;
      reasons.push("Gegenschlag vermieden");
    }
    if (abBack > 0) score -= abBack * S.retalPenaltyWeight;

    if (kb && diff !== "relaxed") {
      if (kb.collision === "wall") {
        score += S.kbWallBonus + kb.impactDmgTarget * S.kbDmgWeight;
        reasons.push("Wand-Rückstoß");
      } else if (kb.collision === "unit") {
        score += S.kbUnitBonus + (kb.impactDmgTarget + kb.impactDmgOther) * S.kbDmgWeight;
        reasons.push("Kollision");
      } else if (kb.collision === "prop") {
        score += S.kbPropBonus + kbExtraDmg * S.kbDmgWeight;
        reasons.push("Objekt-Rückstoß");
      } else if (kb.moved && (kb.fireStepDmg ?? 0) > 0) {
        score += S.kbFireBonus + (kb.fireStepDmg ?? 0) * S.kbDmgWeight;
        reasons.push("Feuer-Rückstoß");
      }
    }

    if (pv.combo && diff !== "relaxed") {
      score += diff === "iron" ? S.comboBonusIron : S.comboBonusKronmark;
      reasons.push(pv.combo.label);
    }

    if (isFlanking(c, att, u, defHero)) {
      score += diff === "iron" ? S.flankBonusIron : S.flankBonusKronmark;
      reasons.push("Flanke");
    }

    if (ab.id === "archon_seal" && (u.guard || u.warded)) {
      score += S.dispelShieldBonus;
      reasons.push("Schildbruch");
    }
    if (ab.ignoreDefense && (u.guard || u.warded || c.siegeWall || UNITS[u.unitId].defense >= 6)) {
      score += S.pierceArmorBonus;
      reasons.push("Rüstungsbruch");
    }
    if (!abKill) {
      if (ab.expose && c.exposed !== f.i) { score += S.exposeBonus; reasons.push("Bloßlegen"); }
      if ((ab.bleed ?? 0) > 0 && (u.bleeding ?? 0) === 0 && u.unitId !== "automaton") {
        score += S.bleedBonus;
        reasons.push("Blutung");
      }
      if ((ab.burn ?? 0) > 0 && (u.burning ?? 0) === 0 && u.unitId !== "automaton") {
        score += S.burnBonus;
        reasons.push("Brand");
      }
      if ((ab.stun ?? 0) > 0 && !u.acted) {
        score += S.stunBonus + initiative(u) * 12;
        reasons.push("Betäubung");
      }
    }
    if (ab.id === "alch_vial" && c.grid && u.x != null && u.y != null) {
      score += S.alchVialBonus;
      reasons.push("Alchemie-Fläche");
    }
    if (UNITS[u.unitId].ranged) score += S.rangedTargetBonus;
    if (burnSelf > 0) score -= burnSelf * S.overchargePenalty;

    const s = Math.round(score);
    if (s < minScore) continue;
    if (!best || s > best.score || (s === best.score && f.i < (best.targetIdx ?? 1e9))) {
      best = { unitIdx, targetIdx: f.i, abilityId: ab.id, score: s, kill: abKill, reasons, preview: pv };
    }
  }
  return best;
}

const AI_SCORE_KILL = 1_000_000;
const AI_SCORE_REACHABLE = 2_000_000;
const AI_SCORE_RANGED = 200;
const AI_SCORE_FLANK_KRONMARK = 140;
const AI_SCORE_FLANK_IRON = 220;
const AI_SCORE_KB_WALL = 180;
const AI_SCORE_KB_EXPOSED = 80;
const AI_SCORE_KB_UNIT = 160;
const AI_SCORE_KB_PROP = 280;
const AI_SCORE_KB_FIRE = 120;
const AI_RETAL_WEIGHT_KRONMARK = 0.35;
const AI_RETAL_WEIGHT_IRON = 0.65;
const AI_HAZARD_WEIGHT = 3;

export interface AiTargetScore {
  targetIdx: number;
  score: number;
  kill: boolean;
  reachable: boolean;
  estimatedHit: number;
  estimatedRetaliation: number;
  knockbackBonus: number;
  flankBonus: number;
  hazardPenalty: number;
}

export function aiEvaluateTarget(g: Game, targetIdx: number): AiTargetScore | null {
  if (g.mode !== "combat" || !g.combat) return null;
  const sim = cloneCombatState(g);
  const c = sim.combat!;
  const att = activeUnit(c);
  const def = c.units[targetIdx];
  if (!att || att.side !== 1 || att.count <= 0 || !def || def.side !== 0 || def.count <= 0) return null;

  const ranged = UNITS[att.unitId].ranged;
  const diff = g.difficulty ?? "kronmark";
  const hpBefore = stackTotalHp(def);
  let reachable = true, hazardDmg = 0, approachSteps = 0;
  if (!ranged && c.grid && att.x != null && att.y != null && def.x != null && def.y != null && cellDistance(att, def) !== 1) {
    const ap = runApproachStep(sim, c, att, def);
    reachable = ap.cell !== null;
    hazardDmg = ap.fireDmg;
    approachSteps = ap.steps;
  }

  if (att.count <= 0) {
    return {
      targetIdx,
      score: -AI_SCORE_KILL - Math.round(hazardDmg * AI_HAZARD_WEIGHT),
      kill: false,
      reachable,
      estimatedHit: 0,
      estimatedRetaliation: 0,
      knockbackBonus: 0,
      flankBonus: 0,
      hazardPenalty: Math.round(hazardDmg * AI_HAZARD_WEIGHT),
    };
  }

  const flanking = isFlanking(c, att, def, heroForSide(sim, 0));
  const combo = evaluateCombatCombo(c, def);
  const farOff = meleeOutOfReach(c, att, def);
  const estimatedHit = farOff ? 0 : blowBetween(sim, att, def);
  applyDamage(def, estimatedHit);

  let knockbackBonus = 0;
  let extraTargetDmg = 0;
  const shouldKnockback =
    !farOff && canMeleeKnockback(c, att, def, ranged, approachSteps);

  if (shouldKnockback) {
    const hpAfterHit = stackTotalHp(def);
    const kb = resolveKnockback(sim, c, targetIdx, { x: att.x!, y: att.y! }, att.side);
    const hpAfterKb = stackTotalHp(def);
    extraTargetDmg = Math.max(0, hpAfterHit - hpAfterKb);
    if (diff !== "relaxed") {
      if (kb.collision === "wall") {
        knockbackBonus = AI_SCORE_KB_WALL + kb.impactDmgTarget * 4 + (kb.exposedApplied ? AI_SCORE_KB_EXPOSED : 0);
      } else if (kb.collision === "unit") {
        knockbackBonus = AI_SCORE_KB_UNIT + (kb.impactDmgTarget + kb.impactDmgOther) * 4;
      } else if (kb.collision === "prop") {
        knockbackBonus = AI_SCORE_KB_PROP + extraTargetDmg * 4;
      } else if (kb.moved && (kb.fireStepDmg ?? 0) > 0) {
        knockbackBonus = AI_SCORE_KB_FIRE + (kb.fireStepDmg ?? 0) * 3;
      }
    }
  }

  const kill = def.count <= 0;
  const estimatedRetaliation =
    !farOff && !ranged && !combo?.noRetaliation && def.count > 0 && att.count > 0 && !def.retaliated
      ? blowBetween(sim, def, att, { isRetaliation: true })
      : 0;

  const rangedBonus = UNITS[def.unitId].ranged ? AI_SCORE_RANGED : 0;
  if (diff === "relaxed") {
    const score = (reachable ? AI_SCORE_REACHABLE : 0) + (kill ? AI_SCORE_KILL : 0) + rangedBonus - hpBefore;
    return {
      targetIdx,
      score,
      kill,
      reachable,
      estimatedHit,
      estimatedRetaliation,
      knockbackBonus: 0,
      flankBonus: 0,
      hazardPenalty: 0,
    };
  }

  const flankBonus = flanking ? (diff === "iron" ? AI_SCORE_FLANK_IRON : AI_SCORE_FLANK_KRONMARK) : 0;
  const comboBonus = combo ? (diff === "iron" ? 220 : 140) : 0;
  const retalWeight = diff === "iron" ? AI_RETAL_WEIGHT_IRON : AI_RETAL_WEIGHT_KRONMARK;
  const retalPenalty = Math.round(estimatedRetaliation * retalWeight);
  const hazardPenalty = Math.round(hazardDmg * AI_HAZARD_WEIGHT);
  const totalDmg = estimatedHit + extraTargetDmg;
  const score =
    (reachable ? AI_SCORE_REACHABLE : 0) +
    (kill ? AI_SCORE_KILL : 0) +
    rangedBonus +
    Math.round(totalDmg * 2) +
    flankBonus +
    comboBonus +
    knockbackBonus -
    retalPenalty -
    hazardPenalty -
    hpBefore;

  return {
    targetIdx,
    score,
    kill,
    reachable,
    estimatedHit,
    estimatedRetaliation,
    knockbackBonus,
    flankBonus,
    hazardPenalty,
  };
}

export const AI_TARGET_SPEC = {
  threatWeightKronmark: 0.5,
  threatWeightIron: 0.9,
  rangedThreatMult: 1.25,
  maxThreatBonus: 400,
} as const;

export interface AiTargetChoice {
  targetIdx: number;
  score: number;
  baseScore: number;
  threatBonus: number;
  kill: boolean;
  reasons: string[];
}

/** Pure, deterministische Zielwahl fuer KI-Standardangriffe: aiEvaluateTarget-Basis plus Bedrohungsfokus (Restschaden des ueberlebenden Ziels). */
export function aiChooseTarget(g: Game): AiTargetChoice | null {
  if (g.mode !== "combat" || !g.combat) return null;
  const c0 = g.combat;
  const att0 = activeUnit(c0);
  if (!att0 || att0.side !== 1 || att0.count <= 0) return null;
  const diff = g.difficulty ?? "kronmark";
  let best: AiTargetChoice | null = null;
  for (let i = 0; i < c0.units.length; i++) {
    const u = c0.units[i];
    if (u.side !== 0 || u.count <= 0) continue;
    const ev = aiEvaluateTarget(g, i);
    if (!ev) continue;
    let threatBonus = 0;
    const reasons: string[] = [];
    if (ev.kill) reasons.push("Tötung");
    if (diff !== "relaxed" && ev.reachable && !ev.kill) {
      const sim = cloneCombatState(g);
      const c = sim.combat!;
      const att = activeUnit(c)!;
      const def = c.units[i];
      applyDamage(def, ev.estimatedHit);
      if (def.count > 0 && att.count > 0) {
        const raw = blowBetween(sim, def, att);
        const mult = UNITS[def.unitId].ranged ? AI_TARGET_SPEC.rangedThreatMult : 1;
        const w = diff === "iron" ? AI_TARGET_SPEC.threatWeightIron : AI_TARGET_SPEC.threatWeightKronmark;
        threatBonus = Math.min(AI_TARGET_SPEC.maxThreatBonus, Math.round(raw * mult * w));
        if (threatBonus > 0) reasons.push("Bedrohung");
      }
    }
    const score = ev.score + threatBonus;
    if (!best || score > best.score) {
      best = { targetIdx: i, score, baseScore: ev.score, threatBonus, kill: ev.kill, reasons };
    }
  }
  return best;
}

export const AI_PROP_SPEC = {
  minScore: AI_SCORE_REACHABLE + 45,
  overStrikeMargin: 40,
  dmgWeight: 3.5,
  killWeight: 28,
  chainBonus: 55,
  statusBonus: 60,
  surfaceBonus: 50,
  cleanseBonus: 60,
  ironBonus: 35,
  ffPenalty: 12,
} as const;

export interface AiPropChoice {
  propId: string;
  propKind: CombatPropKind;
  score: number;
  netScore: number;
  dmg: number;
  killed: number;
  killedAll: boolean;
  targetIdx: number | null;
  surface: SurfaceId;
  chainIds: string[];
  friendlyDmg: number;
  friendlyKilled: number;
  statusTag?: string;
}

function sidePropStats(c: Combat, side: Side): [number, number, number, number, number] {
  let hp = 0, cnt = 0, st = 0, brn = 0;
  for (const u of c.units) {
    if (u.side !== side || u.count <= 0) continue;
    hp += stackTotalHp(u);
    cnt += u.count;
    st++;
    if ((u.burning ?? 0) > 0) brn++;
  }
  const auras = (c.props ?? []).filter((p) => p.intact && p.allyAura && p.side === side).length;
  return [hp, cnt, st, brn, auras];
}

export function aiChooseProp(g: Game): AiPropChoice | null {
  if (g.mode !== "combat" || !g.combat) return null;
  const c = g.combat;
  const att = activeUnit(c);
  const diff = g.difficulty ?? "kronmark";
  if (!att || att.side !== 1 || att.count <= 0 || !c.props?.length || !living(c, 0) || diff === "relaxed") return null;

  const f0 = sidePropStats(c, 0);
  const s0 = sidePropStats(c, 1);
  const fSurf0 = surfaceOf(c, 0);
  const sSurf0 = surfaceOf(c, 1);
  const sp = AI_PROP_SPEC;
  const out: AiPropChoice[] = [];

  for (const prop of c.props) {
    if (!prop.intact || prop.kind === "siege_gate" || (prop.allyAura && prop.side === 1)) continue;
    const sim = cloneCombatState(g);
    const sc = sim.combat!;
    const res = resolveArenaProp(sim, prop.id);
    if (!res) continue;

    const f1 = sidePropStats(sc, 0);
    const s1 = sidePropStats(sc, 1);
    const foeDmg = Math.max(0, f0[0] - f1[0]);
    const foeKilled = Math.max(0, f0[1] - f1[1]);
    const friendlyDmg = Math.max(0, s0[0] - s1[0]);
    const friendlyKilled = Math.max(0, s0[1] - s1[1]);
    if (friendlyKilled > 0 || s0[4] > s1[4] || (friendlyDmg > 0 && foeDmg <= friendlyDmg)) continue;

    const cleanse = Math.max(0, s0[3] - s1[3]);
    const fSurf1 = surfaceOf(sc, 0);
    const sSurf1 = surfaceOf(sc, 1);
    let net = foeDmg * sp.dmgWeight + foeKilled * sp.killWeight - friendlyDmg * sp.ffPenalty;
    if (res.chainIds.length > 1) net += (res.chainIds.length - 1) * sp.chainBonus;
    if (foeDmg > 0 && (res.statusTag === "burn" || res.statusTag === "exposed")) net += sp.statusBonus;
    if ((fSurf1 === "fire" && fSurf0 !== "fire") || (fSurf1 === "electrified" && fSurf0 !== "electrified")) net += sp.surfaceBonus;
    if (cleanse > 0) net += cleanse * sp.cleanseBonus;
    if (sSurf0 === "fire" && sSurf1 === "steam") net += sp.surfaceBonus;
    if (res.knockback && res.knockback.collision !== "none" && friendlyDmg === 0) net += sp.surfaceBonus;
    if (diff === "iron" && (res.chainIds.length > 1 || res.statusTag || fSurf1 === "electrified" || cleanse > 0)) {
      net += sp.ironBonus;
    }

    const netScore = Math.round(net);
    if (netScore < sp.minScore - AI_SCORE_REACHABLE) continue;
    const score = AI_SCORE_REACHABLE + (f1[2] < f0[2] ? AI_SCORE_KILL : 0) + netScore;
    if (score < sp.minScore) continue;
    out.push({
      propId: prop.id,
      propKind: res.propKind,
      score,
      netScore,
      dmg: res.dmg,
      killed: res.killed,
      killedAll: res.killedAll,
      targetIdx: res.targetIdx,
      surface: res.surface,
      chainIds: res.chainIds,
      friendlyDmg,
      friendlyKilled,
      ...(res.statusTag ? { statusTag: res.statusTag } : {}),
    });
  }
  if (!out.length) return null;
  out.sort((a, b) => b.score - a.score || cmpIdCodepoint(a.propId, b.propId));
  return out[0];
}

export const AI_SPELL_SPEC = {
  minScore: 140,
  killBonus: 420,
  dmgWeight: 5.5,
  moraleWeight: 85,
  initWeight: 42,
  exposeBonus: 210,
  shieldBonus: 120,
  bleedBonus: 110,
  willBonus: 110,
  buffs: { bless: 220, ward: 170, psy_aegis: 230, psy_precognition: 210, haste: 155 },
  burnPenalty: 6,
  manaPenalty: 8,
} as const;

export interface AiSpellChoice {
  spellId: SpellId;
  targetIdx: number;
  score: number;
  manaCost: number;
  preview: SpellPreviewResult;
}

function aiSpellCasterPool(g: Game): { spells: readonly SpellId[]; mana: number } | null {
  const c = g.combat;
  if (!c) return null;
  if (c.kind === "lord") {
    const bs = c.bossState;
    const mana = bs?.mana ?? 0;
    if (mana <= 0) return null;
    const spells = bs?.phase === 2 || bs?.enraged ? [...CALDER_BOSS_SPEC.phase1Spells, ...CALDER_BOSS_SPEC.phase2ExtraSpells] : CALDER_BOSS_SPEC.phase1Spells;
    return { spells, mana };
  }
  if (c.kind === "hero" || (c.kind === "siege" && townAt(g, c.destX, c.destY)?.owner === otherIndex(g.turn))) {
    const h = heroForSide(g, 1);
    if (!h || !h.spells?.length || (h.mana ?? 0) <= 0) return null;
    return { spells: h.spells, mana: h.mana ?? 0 };
  }
  return null;
}

export function aiChooseSpell(g: Game): AiSpellChoice | null {
  if (g.mode !== "combat" || !g.combat) return null;
  const c = g.combat;
  if ((g.difficulty ?? "kronmark") === "relaxed") return null;
  if (c.aiSpellRound === c.round) return null;
  const att = activeUnit(c);
  if (!att || att.side !== 1) return null;
  const pool = aiSpellCasterPool(g);
  if (!pool) return null;
  let best: AiSpellChoice | null = null;
  for (const spellId of pool.spells) {
    const def = SPELLS[spellId];
    const manaCost = spellManaCost(c, spellId);
    if (pool.mana < manaCost) continue;
    const wantSide: Side = def.target === "ally" ? 1 : 0;
    for (let i = 0; i < c.units.length; i++) {
      const u = c.units[i];
      if (u.count <= 0 || u.side !== wantSide) continue;
      const pv = spellPreview(g, spellId, i, 1);
      if (!pv) continue;
      const S = AI_SPELL_SPEC;
      const totalHp = stackTotalHp(u);
      let score = 0;
      if (spellId === "bolt" || spellId === "psy_mind_rend") {
        const d = pv.dmg ?? 0;
        score = d * S.dmgWeight + (d >= totalHp ? S.killBonus : 0) + Math.abs(pv.moraleDelta ?? 0) * S.moraleWeight;
      } else if (spellId === "psy_telekinesis") {
        const kb = pv.knockback;
        const tot = kb ? kb.impactDmgTarget + kb.impactDmgOther + (kb.fireStepDmg ?? 0) : 0;
        if (!kb || tot <= 0) continue;
        score = tot * S.dmgWeight + (kb.impactDmgTarget + (kb.fireStepDmg ?? 0) >= totalHp ? S.killBonus : 0) + (kb.collision === "wall" && c.exposed !== i ? S.exposeBonus * 0.5 : 0);
      } else if (spellId === "shatter") {
        if (c.exposed === i && !u.guard && !u.warded) continue;
        score = S.exposeBonus + (u.guard || u.warded ? S.shieldBonus : 0) + ((u.bleeding ?? 0) > 0 ? S.bleedBonus : 0);
      } else if (spellId === "slow" || spellId === "psy_shatter_will") {
        if (u.acted && spellId === "slow") continue;
        score = Math.abs(pv.initDelta ?? 0) * S.initWeight + Math.abs(pv.moraleDelta ?? 0) * S.moraleWeight + (spellId === "psy_shatter_will" && !(u.psyWillBroken ?? 0) ? S.willBonus : 0);
      } else {
        if ((spellId === "bless" && u.blessed) || (spellId === "ward" && u.warded) || (spellId === "psy_aegis" && (u.psyAegis ?? 0) > 0) || (spellId === "psy_precognition" && (u.psyPrecog ?? 0) > 0) || (spellId === "haste" && (u.acted || u.haste >= 2))) continue;
        score = S.buffs[spellId] + (u === att && spellId !== "haste" ? 35 : 0) + (u.haste < 0 && (spellId === "bless" || spellId === "psy_aegis") ? 40 : 0);
      }
      score -= (pv.overchargeBurn ?? 0) * S.burnPenalty + manaCost * S.manaPenalty;
      if (score >= S.minScore) {
        const s = Math.round(score);
        if (!best || s > best.score || (s === best.score && (spellId < best.spellId || (spellId === best.spellId && i < best.targetIdx)))) {
          best = { spellId, targetIdx: i, score: s, manaCost, preview: pv };
        }
      }
    }
  }
  return best;
}

export const AI_REPOSITION_SPEC = {
  minGainByDifficulty: {
    relaxed: Number.POSITIVE_INFINITY,
    kronmark: 25,
    iron: 15,
  },
  fireTilePenalty: 70,
  oilTilePenalty: 30,
  steamTileBonus: 28,
  siegeCoverBonus: 35,
  volatilePropPenalty: 45,
  adjacentMeleePenalty: 40,
  distancePerTileBonus: 10,
  maxDistanceBonusTiles: 4,
  firePathPenaltyPerHp: 3,
  moveCostTiePenalty: 1,
} as const;

export interface AiRepositionChoice {
  unitIdx: number;
  from: { x: number; y: number };
  to: { x: number; y: number };
  cost: number;
  currentScore: number;
  targetScore: number;
  gain: number;
  fireDmg: number;
  reasons: string[];
}

function scoreAiRangedCell(
  c: Combat,
  att: Combatant,
  x: number,
  y: number,
  foes: Combatant[],
  volatileProps: CombatProp[],
): { score: number; onFire: boolean; onOil: boolean; onSteam: boolean; siegeCover: boolean; nearProp: boolean; adjMelee: boolean; minDist: number } {
  const tile = c.grid![cellIdx(c, x, y)];
  const onFire = tile.surface === "fire";
  const onOil = tile.surface === "oil";
  const onSteam = tile.surface === "steam";
  const siegeCover = Boolean(
    c.siegeState?.isSiege && !c.siegeState.gateBreached && att.side === 1 && x >= c.siegeState.wallCol,
  );
  const nearProp = volatileProps.some((p) => cellDistance({ x, y }, p) <= 1);
  let minDist = fieldCols(c) + fieldRows(c);
  let adjMelee = false;
  for (const f of foes) {
    const d = cellDistance({ x, y }, f);
    if (d < minDist) minDist = d;
    if (d === 1 && !UNITS[f.unitId].ranged) adjMelee = true;
  }
  if (!foes.length) minDist = 0;
  let score = 0;
  if (onFire) score -= AI_REPOSITION_SPEC.fireTilePenalty;
  if (onOil) score -= AI_REPOSITION_SPEC.oilTilePenalty;
  if (onSteam) score += AI_REPOSITION_SPEC.steamTileBonus;
  if (siegeCover) score += AI_REPOSITION_SPEC.siegeCoverBonus;
  if (nearProp) score -= AI_REPOSITION_SPEC.volatilePropPenalty;
  if (adjMelee) score -= AI_REPOSITION_SPEC.adjacentMeleePenalty;
  score += Math.min(AI_REPOSITION_SPEC.maxDistanceBonusTiles, minDist) * AI_REPOSITION_SPEC.distancePerTileBonus;
  return { score, onFire, onOil, onSteam, siegeCover, nearProp, adjMelee, minDist };
}

export function aiChooseReposition(g: Game): AiRepositionChoice | null {
  if (g.mode !== "combat" || !g.combat?.grid) return null;
  const c = g.combat;
  const att = activeUnit(c);
  if (!att || att.side !== 1 || att.count <= 0) return null;
  if (!UNITS[att.unitId].ranged) return null;
  if (att.x == null || att.y == null || (att.mp ?? 0) <= 0) return null;
  const diff = g.difficulty ?? "kronmark";
  const minGain = AI_REPOSITION_SPEC.minGainByDifficulty[diff];
  if (!Number.isFinite(minGain)) return null;

  const attIdx = c.units.indexOf(att);
  if (attIdx < 0) return null;
  const reach = computeReachableCells(c, attIdx);
  if (!reach.length) return null;

  const foes = c.units.filter((u) => u.side === 0 && u.count > 0 && u.x != null && u.y != null);
  if (!foes.length) return null;
  const volatileProps = (c.props ?? []).filter(
    (p) => p.intact && (p.kind === "oil_barrel" || p.kind === "crumbling_pillar") && p.x != null && p.y != null,
  );

  const cur = scoreAiRangedCell(c, att, att.x, att.y, foes, volatileProps);
  const attHp = stackTotalHp(att);
  const stepFire = fireStepDamage(g, att);
  let best: AiRepositionChoice | null = null;
  let bestIdx = Number.POSITIVE_INFINITY;

  for (const rc of reach) {
    const path = computeCombatPath(c, attIdx, rc.x, rc.y);
    if (!path || !path.length) continue;
    let fireDmg = 0;
    for (const step of path) {
      if (step.hazard) fireDmg += stepFire;
    }
    if (fireDmg >= attHp) continue;
    const cand = scoreAiRangedCell(c, att, rc.x, rc.y, foes, volatileProps);
    const targetScore =
      cand.score -
      fireDmg * AI_REPOSITION_SPEC.firePathPenaltyPerHp -
      rc.cost * AI_REPOSITION_SPEC.moveCostTiePenalty;
    const gain = targetScore - cur.score;
    if (gain < minGain) continue;

    const reasons: string[] = [];
    if (cur.onFire && !cand.onFire) reasons.push("Feuer meiden");
    if (cur.onOil && !cand.onOil) reasons.push("Öl meiden");
    if (cur.nearProp && !cand.nearProp) reasons.push("Fass meiden");
    if (!cur.onSteam && cand.onSteam) reasons.push("Dampf-Deckung");
    if (!cur.siegeCover && cand.siegeCover) reasons.push("Wehrgang-Deckung");
    if ((cur.adjMelee && !cand.adjMelee) || cand.minDist > cur.minDist) reasons.push("Abstand gewinnen");

    const better =
      !best ||
      gain > best.gain ||
      (gain === best.gain &&
        (fireDmg < best.fireDmg ||
          (fireDmg === best.fireDmg &&
            (rc.cost < best.cost || (rc.cost === best.cost && rc.idx < bestIdx)))));
    if (better) {
      bestIdx = rc.idx;
      best = {
        unitIdx: attIdx,
        from: { x: att.x, y: att.y },
        to: { x: rc.x, y: rc.y },
        cost: rc.cost,
        currentScore: cur.score,
        targetScore,
        gain,
        fireDmg,
        reasons,
      };
    }
  }
  return best;
}

export const AI_ADVANCE_SPEC = {
  minGainByDifficulty: {
    relaxed: 18,
    kronmark: 5,
    iron: 1,
  },
  distanceStepWeight: 24,
  fireTilePenalty: 90,
  oilTilePenalty: 26,
  steamTileBonus: 16,
  siegeCoverBonus: 20,
  volatilePropPenalty: 34,
  firePathPenaltyPerHp: 3,
  moveCostTiePenalty: 1,
} as const;

export interface AiAdvanceChoice {
  unitIdx: number;
  targetIdx: number;
  from: { x: number; y: number };
  to: { x: number; y: number };
  cost: number;
  distBefore: number;
  distAfter: number;
  currentScore: number;
  targetScore: number;
  gain: number;
  fireDmg: number;
  reasons: string[];
}

function scoreAiAdvanceCell(
  c: Combat,
  att: Combatant,
  target: Combatant,
  x: number,
  y: number,
  volatileProps: CombatProp[],
): { score: number; dist: number; onFire: boolean; onOil: boolean; onSteam: boolean; siegeCover: boolean; nearProp: boolean } {
  const S = AI_ADVANCE_SPEC;
  const tile = c.grid![cellIdx(c, x, y)];
  const dist = cellDistance({ x, y }, target);
  const onFire = tile.surface === "fire";
  const onOil = tile.surface === "oil";
  const onSteam = tile.surface === "steam";
  const siegeCover = Boolean(
    c.siegeState?.isSiege && !c.siegeState.gateBreached && att.side === 1 && x >= c.siegeState.wallCol,
  );
  const nearProp = volatileProps.some((p) => cellDistance({ x, y }, p) <= 1);
  let score = -dist * S.distanceStepWeight;
  if (onFire) score -= S.fireTilePenalty;
  if (onOil) score -= S.oilTilePenalty;
  if (onSteam) score += S.steamTileBonus;
  if (siegeCover) score += S.siegeCoverBonus;
  if (nearProp) score -= S.volatilePropPenalty;
  return { score, dist, onFire, onOil, onSteam, siegeCover, nearProp };
}

/** Deterministische Nahkampf-Vormarsch-Bewertung bei blockiertem Ziel (Gefahren, Deckung, Distanz). Pur, kein RNG. */
export function aiChooseAdvance(g: Game, targetIdx?: number): AiAdvanceChoice | null {
  if (g.mode !== "combat" || !g.combat?.grid) return null;
  const c = g.combat;
  const att = activeUnit(c);
  if (!att || att.side !== 1 || att.count <= 0) return null;
  if (UNITS[att.unitId].ranged) return null;
  if (att.x == null || att.y == null || (att.mp ?? 0) <= 0) return null;

  const resolvedIdx = targetIdx !== undefined ? targetIdx : (aiChooseTarget(g)?.targetIdx ?? null);
  if (resolvedIdx == null) return null;
  const target = c.units[resolvedIdx];
  if (!target || target.side !== 0 || target.count <= 0 || target.x == null || target.y == null) return null;
  if (cellDistance(att, target) === 1) return null;
  if (pickApproachCell(c, att, target, heroForSide(g, target.side))) return null;
  const anyFreeAdj = combatNeighbors(c, target.x, target.y).some((nb) => !isCombatCellBlocked(c, nb.x, nb.y, att));
  if (anyFreeAdj) return null;

  const attIdx = c.units.indexOf(att);
  if (attIdx < 0) return null;
  const reach = computeReachableCells(c, attIdx);
  if (!reach.length) return null;

  const diff = g.difficulty ?? "kronmark";
  const minGain = AI_ADVANCE_SPEC.minGainByDifficulty[diff];
  const volatileProps = (c.props ?? []).filter(
    (p) => p.intact && (p.kind === "oil_barrel" || p.kind === "crumbling_pillar") && p.x != null && p.y != null,
  );

  const cur = scoreAiAdvanceCell(c, att, target, att.x, att.y, volatileProps);
  const attHp = stackTotalHp(att);
  const stepFire = fireStepDamage(g, att);
  let best: AiAdvanceChoice | null = null;
  let bestIdx = Number.POSITIVE_INFINITY;

  for (const rc of reach) {
    const path = computeCombatPath(c, attIdx, rc.x, rc.y);
    if (!path || !path.length) continue;
    let fireDmg = 0;
    for (const step of path) {
      if (step.hazard) fireDmg += stepFire;
    }
    if (fireDmg >= attHp) continue;
    const cand = scoreAiAdvanceCell(c, att, target, rc.x, rc.y, volatileProps);
    const targetScore =
      cand.score -
      fireDmg * AI_ADVANCE_SPEC.firePathPenaltyPerHp -
      rc.cost * AI_ADVANCE_SPEC.moveCostTiePenalty;
    const gain = targetScore - cur.score;
    if (gain < minGain) continue;

    const reasons: string[] = [];
    if (cand.dist < cur.dist) reasons.push("Distanz verkürzen");
    if (cur.onFire && !cand.onFire) reasons.push("Feuer meiden");
    if (cur.onOil && !cand.onOil) reasons.push("Öl meiden");
    if (cur.nearProp && !cand.nearProp) reasons.push("Fass meiden");
    if (!cur.onSteam && cand.onSteam) reasons.push("Dampf-Deckung");
    if (!cur.siegeCover && cand.siegeCover) reasons.push("Wehrgang-Deckung");

    const better =
      !best ||
      gain > best.gain ||
      (gain === best.gain &&
        (fireDmg < best.fireDmg ||
          (fireDmg === best.fireDmg &&
            (rc.cost < best.cost || (rc.cost === best.cost && rc.idx < bestIdx)))));
    if (better) {
      bestIdx = rc.idx;
      best = {
        unitIdx: attIdx,
        targetIdx: resolvedIdx,
        from: { x: att.x, y: att.y },
        to: { x: rc.x, y: rc.y },
        cost: rc.cost,
        distBefore: cur.dist,
        distAfter: cand.dist,
        currentScore: cur.score,
        targetScore,
        gain,
        fireDmg,
        reasons,
      };
    }
  }
  return best;
}

export const AI_DEFEND_SPEC = {
  /** Gegenschlag muss den eigenen Treffer um diesen Faktor übersteigen (Standard). */
  tradeRatioKronmark: 2,
  /** Eiserne KI liest schlechte Tauschgeschäfte früher. */
  tradeRatioIron: 1.5,
  /** Nur verteidigen, wenn der beste erreichbare Angriff netto nicht positiv ist (Basis = Erreichbarkeits-Bonus). */
  maxBestScore: AI_SCORE_REACHABLE,
  /** Anteil des Schadens, den Schutzstellung abfängt (def.guard: raw *= 0.6). */
  guardMitigation: 0.4,
} as const;

export interface AiDefendChoice {
  reason: "suicide" | "bad-trade";
  score: number;
  bestTargetIdx: number;
  bestScore: number;
  estimatedHit: number;
  estimatedRetaliation: number;
  selfHp: number;
  threats: number;
}

/** Deterministische Defend-Bewertung: Schutzstellung statt Selbstmord-/Verlust-Angriff. Pur, kein RNG. */
export function aiChooseDefend(g: Game): AiDefendChoice | null {
  if (g.mode !== "combat" || !g.combat) return null;
  const c = g.combat;
  const att = activeUnit(c);
  const diff = g.difficulty ?? "kronmark";
  if (!att || att.side !== 1 || att.count <= 0 || att.guard || diff === "relaxed") return null;
  const threats = c.units.filter((u) => u.side === 0 && u.count > 0 && !u.acted).length;
  if (threats === 0) return null;
  const S = AI_DEFEND_SPEC;
  let best: AiTargetScore | null = null;
  for (let i = 0; i < c.units.length; i++) {
    const u = c.units[i];
    if (u.side !== 0 || u.count <= 0) continue;
    const ev = aiEvaluateTarget(g, i);
    if (ev && (!best || ev.score > best.score)) best = ev;
  }
  if (!best || !best.reachable || best.kill || best.score > S.maxBestScore) return null;
  const selfHp = stackTotalHp(att);
  const ratio = diff === "iron" ? S.tradeRatioIron : S.tradeRatioKronmark;
  const suicide = best.estimatedRetaliation >= selfHp;
  if (!suicide && best.estimatedRetaliation < Math.max(1, best.estimatedHit) * ratio) return null;
  return {
    reason: suicide ? "suicide" : "bad-trade",
    score: Math.round(best.estimatedRetaliation * S.guardMitigation) + S.maxBestScore - best.score,
    bestTargetIdx: best.targetIdx,
    bestScore: best.score,
    estimatedHit: best.estimatedHit,
    estimatedRetaliation: best.estimatedRetaliation,
    selfHp,
    threats,
  };
}

export const AI_WAIT_SPEC = {
  /** Basiswert für Abwarten auf einen schnelleren ungezogenen Gegner. */
  fasterFoeBase: 160,
  /** Basiswert für Nahkampf-Ködern, wenn noch kein Gegner erreichbar ist. */
  outOfReachBase: 140,
  /** Basiswert für Abwarten, damit ein Verbündeter Schutzstellung/Gegenschlag bricht. */
  guardBaitBase: 120,
  /** Bonus je weiterem relevanten ungezogenen Stapel. */
  perUnitBonus: 25,
  /** Gegenschlag/Treffer-Faktor für guard-bait auf Kronmark. */
  baitRatioKronmark: 1.5,
  /** Gegenschlag/Treffer-Faktor für guard-bait auf Eisern. */
  baitRatioIron: 1.25,
  /** Mindestanteil der eigenen Stack-LP am Gegenschlag für Eisern-Gegenschlag-Köder. */
  baitSelfHpShare: 0.35,
} as const;

export type AiWaitReason = "faster-foe" | "out-of-reach" | "guard-bait";

export interface AiWaitChoice {
  reason: AiWaitReason;
  score: number;
  pendingUnits: number;
  fasterFoes: number;
  pendingMeleeFoes: number;
  pendingAllies: number;
  bestTargetIdx: number | null;
  bestReachable: boolean;
}

/** Deterministische taktische Warte-Bewertung (Initiative, Nahkampf-Köder, Schutzstellungs-Abbau). Pur, kein RNG. */
export function aiChooseWait(g: Game): AiWaitChoice | null {
  if (g.mode !== "combat" || !g.combat) return null;
  const c = g.combat;
  const att = activeUnit(c);
  const diff = g.difficulty ?? "kronmark";
  if (!att || att.side !== 1 || att.count <= 0 || att.waited || c.waitPhase || diff === "relaxed") return null;

  let pendingUnits = 0;
  let fasterFoes = 0;
  let pendingMeleeFoes = 0;
  let pendingAllies = 0;
  const attInit = initiative(att);
  for (const u of c.units) {
    if (u === att || u.count <= 0 || u.acted || u.waited) continue;
    pendingUnits++;
    if (u.side === 0) {
      if (initiative(u) > attInit) fasterFoes++;
      if (!UNITS[u.unitId].ranged && (u.mp == null || u.mp > 0)) pendingMeleeFoes++;
    } else {
      pendingAllies++;
    }
  }
  if (pendingUnits === 0) return null;

  let best: AiTargetScore | null = null;
  for (let i = 0; i < c.units.length; i++) {
    const u = c.units[i];
    if (u.side !== 0 || u.count <= 0) continue;
    const ev = aiEvaluateTarget(g, i);
    if (ev && (!best || ev.score > best.score)) best = ev;
  }
  if (best && best.reachable && best.kill) return null;
  // Gegen Schuetzen ist Abwarten ein Geschenk: Nahkaempfer ruecken dann vor.
  const melee = !UNITS[att.unitId].ranged;
  const shotAt = melee && c.units.some((u) => u.side === 0 && u.count > 0 && UNITS[u.unitId].ranged);

  const S = AI_WAIT_SPEC;
  if (fasterFoes > 0 && !shotAt) {
    return {
      reason: "faster-foe",
      score: S.fasterFoeBase + fasterFoes * S.perUnitBonus,
      pendingUnits,
      fasterFoes,
      pendingMeleeFoes,
      pendingAllies,
      bestTargetIdx: best?.targetIdx ?? null,
      bestReachable: Boolean(best?.reachable),
    };
  }
  const ranged = UNITS[att.unitId].ranged;
  if (!ranged && !shotAt && c.grid && att.x != null && att.y != null && (!best || !best.reachable) && pendingMeleeFoes > 0) {
    return {
      reason: "out-of-reach",
      score: S.outOfReachBase + pendingMeleeFoes * S.perUnitBonus,
      pendingUnits,
      fasterFoes,
      pendingMeleeFoes,
      pendingAllies,
      bestTargetIdx: best?.targetIdx ?? null,
      bestReachable: false,
    };
  }
  if (!ranged && best && best.reachable && pendingAllies > 0) {
    const target = c.units[best.targetIdx];
    const ratio = diff === "iron" ? S.baitRatioIron : S.baitRatioKronmark;
    const heavyRetal = !target.retaliated && best.estimatedRetaliation >= Math.max(1, best.estimatedHit) * ratio;
    const selfHp = stackTotalHp(att);
    if (target.guard || (diff === "iron" && heavyRetal && best.estimatedRetaliation >= selfHp * S.baitSelfHpShare)) {
      return {
        reason: "guard-bait",
        score: S.guardBaitBase + pendingAllies * S.perUnitBonus,
        pendingUnits,
        fasterFoes,
        pendingMeleeFoes,
        pendingAllies,
        bestTargetIdx: best.targetIdx,
        bestReachable: true,
      };
    }
  }
  return null;
}

export const AI_PLAN_PRIORITY = [
  "wait",
  "ability",
  "spell",
  "prop",
  "defend",
  "advance",
  "hold",
  "strike",
] as const;

export type AiCombatPlanKind = (typeof AI_PLAN_PRIORITY)[number];

export interface AiCombatPlanBase {
  kind: AiCombatPlanKind;
  actorIdx: number;
  targetIdx: number | null;
  score: number;
  summaryDe: string;
}

export type AiCombatPlan =
  | (AiCombatPlanBase & { kind: "wait"; wait: AiWaitChoice })
  | (AiCombatPlanBase & { kind: "ability"; ability: AiAbilityChoice })
  | (AiCombatPlanBase & { kind: "spell"; targetIdx: number; spell: AiSpellChoice })
  | (AiCombatPlanBase & { kind: "prop"; prop: AiPropChoice })
  | (AiCombatPlanBase & { kind: "defend"; defend: AiDefendChoice })
  | (AiCombatPlanBase & { kind: "advance"; targetIdx: number; advance: AiAdvanceChoice })
  | (AiCombatPlanBase & { kind: "hold"; targetIdx: number })
  | (AiCombatPlanBase & {
      kind: "strike";
      targetIdx: number;
      target: AiTargetChoice | null;
      reposition: AiRepositionChoice | null;
      ranged: boolean;
    });

/**
 * Deterministische Kampf-KI-Vorschau (Single Source of Truth für aiStrike).
 * Pur, kein RNG, 100 % Parität: aiPlanAction(state) === aiStrike(state).
 */
export function aiPlanAction(state: Game): AiCombatPlan | null {
  if (state.mode !== "combat" || !state.combat) return null;
  const c = state.combat;
  const att = activeUnit(c);
  if (!att || att.side !== 1 || att.count <= 0) return null;
  const actorIdx = c.units.indexOf(att);
  const unitName = UNITS[att.unitId].name;

  const wait = aiChooseWait(state);
  if (wait) {
    const reasonDe =
      wait.reason === "faster-foe"
        ? "schnellere Seite"
        : wait.reason === "out-of-reach"
          ? "Anmarsch abwarten"
          : "Vorstoß abwarten";
    return {
      kind: "wait",
      actorIdx,
      targetIdx: wait.bestTargetIdx,
      score: wait.score,
      summaryDe: `${unitName} wartet (${reasonDe}).`,
      wait,
    };
  }

  const ability = aiChooseAbility(state);
  if (ability) {
    const abName = UNIT_ABILITIES[att.unitId]?.name ?? ability.abilityId;
    return {
      kind: "ability",
      actorIdx,
      targetIdx: ability.targetIdx,
      score: ability.score,
      summaryDe: `${unitName} nutzt ${abName}.`,
      ability,
    };
  }

  const ranked: AiTargetScore[] = [];
  for (let i = 0; i < c.units.length; i++) {
    const u = c.units[i];
    if (u.side === 0 && u.count > 0) {
      const ev = aiEvaluateTarget(state, i);
      if (ev) ranked.push(ev);
    }
  }
  if (!ranked.length) return null;
  ranked.sort((a, b) => b.score - a.score || a.targetIdx - b.targetIdx);

  const prop = aiChooseProp(state);
  const propQualifies = Boolean(
    prop &&
      prop.score >= Math.max(AI_PROP_SPEC.minScore, (ranked[0]?.score ?? 0) + AI_PROP_SPEC.overStrikeMargin),
  );
  const spell = aiChooseSpell(state);
  if (spell && (!propQualifies || spell.score > prop!.score)) {
    const spName = SPELLS[spell.spellId]?.name ?? spell.spellId;
    return {
      kind: "spell",
      actorIdx,
      targetIdx: spell.targetIdx,
      score: spell.score,
      summaryDe: `Wirkt ${spName}.`,
      spell,
    };
  }
  if (propQualifies && prop) {
    const propName = COMBAT_PROPS[prop.propKind]?.name ?? prop.propKind;
    return {
      kind: "prop",
      actorIdx,
      targetIdx: prop.targetIdx,
      score: prop.score,
      summaryDe: `${unitName} zündet ${propName}.`,
      prop,
    };
  }

  const defend = aiChooseDefend(state);
  if (defend) {
    const reasonDe = defend.reason === "suicide" ? "Suizid-Vermeidung" : "Verlusttausch";
    return {
      kind: "defend",
      actorIdx,
      targetIdx: defend.bestTargetIdx,
      score: defend.score,
      summaryDe: `${unitName} geht in Schutzstellung (${reasonDe}).`,
      defend,
    };
  }

  const targetChoice = aiChooseTarget(state);
  const targetIdx = targetChoice?.targetIdx ?? ranked[0].targetIdx;
  const target = c.units[targetIdx];
  const targetScore = targetChoice?.score ?? ranked[0].score;
  const isRanged = Boolean(UNITS[att.unitId].ranged);

  if (!isRanged && c.grid && att.x != null && att.y != null && target.x != null && target.y != null) {
    const adjNow = cellDistance(att, target) === 1;
    const approach = adjNow ? null : pickApproachCell(c, att, target, heroForSide(state, target.side));
    const anyFreeAdj = combatNeighbors(c, target.x, target.y).some((nb) => !isCombatCellBlocked(c, nb.x, nb.y, att));
    if (!adjNow && !approach && !anyFreeAdj) {
      const adv = aiChooseAdvance(state, targetIdx);
      if (adv) {
        return {
          kind: "advance",
          actorIdx,
          targetIdx,
          score: adv.gain,
          summaryDe: `${unitName} rückt vor nach (${adv.to.x},${adv.to.y}).`,
          advance: adv,
        };
      }
      return {
        kind: "hold",
        actorIdx,
        targetIdx,
        score: 0,
        summaryDe: `${unitName} hält die Stellung.`,
      };
    }
  }

  const reposition = isRanged && c.grid ? aiChooseReposition(state) : null;
  const targetName = UNITS[target.unitId].name;
  return {
    kind: "strike",
    actorIdx,
    targetIdx,
    score: targetScore,
    summaryDe: reposition
      ? `${unitName} bezieht Stellung bei (${reposition.to.x},${reposition.to.y}) und greift ${targetName} an.`
      : targetChoice && meleeOutOfReach(c, att, target)
        ? `${unitName} rückt auf ${targetName} vor.`
        : `${unitName} greift ${targetName} an.`,
    target: targetChoice,
    reposition,
    ranged: isRanged,
  };
}

export function aiStrike(state: Game): Game {
  const plan = aiPlanAction(state);
  if (!plan) return state;
  const g = cloneGame(state);
  const c = g.combat!;
  const att = c.units[plan.actorIdx];
  if (!att || att.side !== 1 || att.count <= 0) return state;

  switch (plan.kind) {
    case "wait": {
      att.waited = true;
      att.acted = true;
      c.lastAction = {
        seq: nextActionSeq(c),
        kind: "wait",
        actorIdx: plan.actorIdx,
        targetIdx: null,
        dmg: 0,
        backDmg: 0,
        killed: 0,
      };
      const waitLog =
        plan.wait.reason === "faster-foe"
          ? `${UNITS[att.unitId].name} wartet die schnellere Seite ab.`
          : plan.wait.reason === "out-of-reach"
            ? `${UNITS[att.unitId].name} wartet den gegnerischen Anmarsch ab.`
            : `${UNITS[att.unitId].name} wartet auf den Vorstoß der Verbündeten.`;
      pushCombatLog(c, waitLog);
      advance(c, g.seed, g);
      return g;
    }
    case "ability": {
      c.aiAbilityRound = c.round;
      return applyUnitAbility(g, att, plan.ability.targetIdx ?? undefined);
    }
    case "spell": {
      return commitSpellAction(g, plan.spell.spellId, plan.spell.targetIdx, 1);
    }
    case "prop": {
      const afterProp = commitArenaPropAction(g, c, att, plan.prop.propId);
      return afterProp ?? state;
    }
    case "defend": {
      att.guard = true;
      att.acted = true;
      pushCombatLog(c, `${UNITS[att.unitId].name} meidet den Verlusttausch und geht in Schutzstellung.`);
      advance(c, g.seed, g);
      return g;
    }
    case "advance": {
      const adv = plan.advance;
      const path = computeCombatPath(c, plan.actorIdx, adv.to.x, adv.to.y);
      if (path && path.length > 0) {
        let fireDmg = 0;
        for (const step of path) {
          att.x = step.x;
          att.y = step.y;
          if (step.hazard && att.count > 0) {
            const fd = fireStepDamage(g, att);
            applyDamage(att, fd);
            att.burning = Math.max(att.burning ?? 0, 1);
            fireDmg += fd;
            if (att.count <= 0) break;
          }
        }
        att.mp = Math.max(0, (att.mp ?? 0) - adv.cost);
        const tag = adv.reasons.length ? ` (${adv.reasons.join(", ")})` : "";
        pushCombatLog(
          c,
          `${UNITS[att.unitId].name} rückt vor nach (${att.x},${att.y})${tag}${fireDmg > 0 ? ` · Feuer −${fireDmg} LP` : ""} und geht in Schutzstellung.`,
        );
        if (att.count <= 0) {
          att.acted = true;
          if (!living(c, 1)) { finishCombat(g, "win"); return g; }
          advance(c, g.seed, g);
          return g;
        }
      }
      att.guard = true;
      att.acted = true;
      advance(c, g.seed, g);
      return g;
    }
    case "hold": {
      pushCombatLog(c, `${UNITS[att.unitId].name} hält die Stellung und geht in Schutzstellung.`);
      att.guard = true;
      att.acted = true;
      advance(c, g.seed, g);
      return g;
    }
    case "strike": {
      const target = c.units[plan.targetIdx];
      if (plan.reposition && c.grid) {
        const repo = plan.reposition;
        const path = computeCombatPath(c, plan.actorIdx, repo.to.x, repo.to.y);
        if (path && path.length > 0) {
          let fireDmg = 0;
          for (const step of path) {
            att.x = step.x;
            att.y = step.y;
            if (step.hazard && att.count > 0) {
              const fd = fireStepDamage(g, att);
              applyDamage(att, fd);
              att.burning = Math.max(att.burning ?? 0, 1);
              fireDmg += fd;
              if (att.count <= 0) break;
            }
          }
          att.mp = Math.max(0, (att.mp ?? 0) - repo.cost);
          const tag = repo.reasons.length ? ` (${repo.reasons.join(", ")})` : "";
          pushCombatLog(
            c,
            `${UNITS[att.unitId].name} bezieht Stellung bei (${att.x},${att.y})${tag}${fireDmg > 0 ? ` · Feuer −${fireDmg} LP` : ""}.`,
          );
          if (att.count <= 0) {
            att.acted = true;
            if (!living(c, 1)) { finishCombat(g, "win"); return g; }
            advance(c, g.seed, g);
            return g;
          }
        }
      }
      strike(g, att, target);
      return g;
    }
  }
}

export const FLEE_SPEC = {
  /** Anteil jeder überlebenden Truppe, der den Rückzug übersteht (Math.floor(count * retainRatio)). */
  retainRatio: 0.7,
  /** Notfall-Resttruppe, falls alle Stapel beim Rückzug auf 0 fallen. */
  fallbackUnitId: "pike" as const,
  fallbackCount: 4,
} as const;

export interface FleePreviewResult {
  /** Immer true im aktiven Kampf (fleeCombat ist jederzeit möglich). */
  allowed: boolean;
  /** Überlebende Heldenarmee nach dem Rückzug (inkl. Notfall-Piken, falls alle Stapel auf 0 fallen). */
  survivingArmy: Stack[];
  /** true, wenn alle Stapel beim Rückzug auf 0 fallen und die Notfall-Resttruppe greift. */
  usedFallbackArmy: boolean;
  /** Verluste ausschließlich durch den 30-%-Rückzugsabzug (bezogen auf aktuell lebende Stapel). */
  retreatLosses: CombatSummaryLoss[];
  /** Summe der durch den Rückzug selbst verlorenen Einheiten. */
  retreatLossesTotal: number;
  /** Gesamtverluste des Spielers seit Kampfbeginn (identisch zu lastCombatSummary.playerLosses). */
  totalPlayerLosses: CombatSummaryLoss[];
  /** Verluste des Gegners seit Kampfbeginn (identisch zu lastCombatSummary.enemyLosses). */
  enemyLosses: CombatSummaryLoss[];
  /** true bei Belagerung oder Fürst Calder (Gegnerverluste bleiben dauerhaft bestehen). */
  enemyLossesPersist: boolean;
  /** Kartenkoordinaten, auf die der Held zurückweicht (identisch zu hero.x / hero.y nach fleeCombat). */
  returnPos: { x: number; y: number };
  /** Gesamtzahl der Einheiten des Helden nach dem Rückzug. */
  survivingUnitsTotal: number;
  /** Knappe deutsche Zusammenfassung für Tooltip/Bestätigung. */
  summaryDe: string;
}

export function fleeCombat(state: Game): Game {
  if (state.mode !== "combat") return state;
  const g = cloneGame(state);
  finishCombat(g, "flee");
  return g;
}

/** Deterministische, pure Vorschau für fleeCombat(). Single Source of Truth: simuliert fleeCombat() auf einer Kopie. Garantiert fleePreview() === fleeCombat(). */
export function fleePreview(state: Game): FleePreviewResult | null {
  if (state.mode !== "combat" || !state.combat) return null;
  const me = state.turn;
  const c0 = state.combat;
  const after = fleeCombat(state);
  const summary = after.lastCombatSummary;
  if (!summary) return null;
  const currentArmy = armyOf(c0.units, 0);
  const retreated = currentArmy
    .map((s) => ({ ...s, count: Math.floor(s.count * FLEE_SPEC.retainRatio) }))
    .filter((s) => s.count > 0);
  const usedFallbackArmy = retreated.length === 0;
  const survivingArmy = after.players[me].hero.army.map((s) => ({ ...s }));
  const retreatLosses = diffArmyLosses(currentArmy, retreated);
  const retreatLossesTotal = retreatLosses.reduce((sum, l) => sum + l.lost, 0);
  const totalPlayerLosses = summary.playerLosses.map((l) => ({ ...l }));
  const enemyLosses = summary.enemyLosses.map((l) => ({ ...l }));
  const enemyLossesPersist = c0.kind === "siege" || (c0.kind === "lord" && Boolean(state.lord));
  const returnPos = { x: after.players[me].hero.x, y: after.players[me].hero.y };
  const survivingUnitsTotal = survivingArmy.reduce((sum, s) => sum + s.count, 0);
  const persistNote = enemyLossesPersist && enemyLosses.length > 0 ? " · Feindverluste bleiben" : "";
  const summaryDe = usedFallbackArmy
    ? `Rückzug: −${retreatLossesTotal} Mann · Nottruppe ${FLEE_SPEC.fallbackCount} ${UNITS[FLEE_SPEC.fallbackUnitId].name} · Feld (${returnPos.x},${returnPos.y})${persistNote}`
    : `Rückzug: −${retreatLossesTotal} Mann · ${survivingUnitsTotal} verbleiben · Feld (${returnPos.x},${returnPos.y})${persistNote}`;
  return {
    allowed: true,
    survivingArmy,
    usedFallbackArmy,
    retreatLosses,
    retreatLossesTotal,
    totalPlayerLosses,
    enemyLosses,
    enemyLossesPersist,
    returnPos,
    survivingUnitsTotal,
    summaryDe,
  };
}

export interface GearLine {
  name: string;
  line: string;
  live: boolean;
}

export function gearLines(h: Hero): GearLine[] {
  const lines: GearLine[] = [];
  const relic = h.worn?.relic;
  if (relic === "string") {
    const live = rank(h, "archery") >= 1;
    lines.push({
      name: "Schützenlinie",
      line: live ? "Salve: nächster Fernschuss +50% und legt bloß." : "Bogensehne schweigt ohne Bogenkunst.",
      live,
    });
  } else if (relic === "banner") {
    const live = rank(h, "offense") >= 1;
    lines.push({
      name: "Sturmfahne",
      line: live ? "Piken +35%. Ansturm ohne Gegenschlag." : "Banner gibt +25% an Piken. Ansturm braucht Angriff.",
      live,
    });
  } else if (relic === "clover") {
    const live = rank(h, "luck") >= 1;
    lines.push({
      name: "Glückshand",
      line: live ? "Einmal den nächsten Treffer erzwingen." : "Klee zählt als Rang, erzwingen braucht Glück.",
      live,
    });
  } else if (relic === "glass") {
    const live = rank(h, "scouting") >= 1 && !h.spent?.includes("glass");
    lines.push({
      name: "Späher",
      line: live ? "Einmal heute weiter ins Dunkel sehen." : h.spent?.includes("glass") ? "Heute schon gespäht." : "Fernglas späht erst mit Kundschaft.",
      live,
    });
  } else if (relic === "ledger") {
    const live = rank(h, "estates") >= 1 && !h.spent?.includes("ledger");
    lines.push({
      name: "Feldkasse",
      line: live ? `Einmal ${RELIC_INVOKE_SPEC.ledgerGoldPerRank * rank(h, "estates")} Gold sofort.` : h.spent?.includes("ledger") ? "Die Kasse war heute schon offen." : "Kassenbuch zahlt erst mit Güter.",
      live,
    });
  }
  if (h.worn?.boots === "boots") {
    const live = rank(h, "logistics") >= 1 && !h.spent?.includes("boots");
    lines.push({
      name: "Eilmarsch",
      line: live ? "Einmal +4 Marsch. Mit Pfadkunde wird Sand leicht." : h.spent?.includes("boots") ? "Heute schon geeilt." : "Stiefel eilen erst mit Logistik.",
      live,
    });
  }
  if (h.worn?.shield === "shield") {
    const live = rank(h, "armorer") >= 1;
    lines.push({
      name: "Schildwall",
      line: live ? "Halten: weniger Schaden, härterer Gegenschlag, bis die Runde um ist." : "Schild hält erst mit Harnisch.",
      live,
    });
  }
  return lines;
}

function noted(state: Game, note: string) {
  const g = cloneGame(state);
  g.note = note;
  return g;
}

export const RELIC_INVOKE_SPEC = {
  /** Fernglas: zusätzlicher Sichtweiten-Bonus über heroSight() hinaus (+3 Felder). */
  glassSightBonus: 3,
  /** Kassenbuch (Feldkasse): Sofortgold pro Rang in Güter (150 Gold/Rang). */
  ledgerGoldPerRank: 150,
  /** Stiefel (Eilmarsch): sofortige Bewegungspunkte (+4 MP). */
  bootsMpGain: 4,
  /** Stiefel (Eilmarsch): Überkapazität über moveOf(hero) hinaus (+6 MP). */
  bootsMpOvercap: 6,
  /** Bogensehne (Salve): Schadensbonus für den nächsten Fernkampfschuss (+0.5 = +50 %, legt Ziel bloß). */
  volleyDamageBonus: 0.5,
  /** Bogensehne (Salve): Schadensbonus in Prozent (50 %). */
  volleyDamageBonusPct: 50,
  /** Sturmfahne (Ansturm): Schadensbonus für den nächsten Piken-Angriff (+0.4 = +40 %, unterdrückt Gegenschlag). */
  bannerDamageBonus: 0.4,
  /** Sturmfahne (Ansturm): Schadensbonus in Prozent (40 %). */
  bannerDamageBonusPct: 40,
  /** Glücksklee (Erzwingen): garantierter Glücksmultiplikator für den nächsten Hieb (1.5 = +50 %). */
  sureLuckMult: 1.5,
  /** Glücksklee (Erzwingen): garantierter Glücksbonus in Prozent (50 %). */
  sureLuckBonusPct: 50,
} as const;

export type RelicInvokeItem = ArtId | null;
export type RelicCombatEffect = "volley" | "bannerStrike" | "sureLuck" | null;

export interface RelicPreviewResult {
  /** true, wenn invokeRelic() die Reliquie/Stiefel tatsächlich auslöst. */
  allowed: boolean;
  /** Knapper deutscher Sperrgrund (identisch zu g.note nach invokeRelic()), sonst null. */
  reasonDe: string | null;
  /** Wirkungsbereich: Karte/Festung ("field") oder Gefecht ("combat"). */
  scope: "field" | "combat";
  /** Betroffener Gegenstand ("glass" | "ledger" | "boots" | "string" | "banner" | "clover" | "ring" | null). */
  item: RelicInvokeItem;
  /** Kampfeffekt, der im Gefecht scharfgeschaltet wird (oder null auf Karte/gesperrt). */
  combatEffect: RelicCombatEffect;
  /** Im Gefecht: Index des aktiven Haufens (sonst -1). */
  actorIdx: number;
  /** Auf Karte (Fernglas): neuer Sichtradius (sonst 0). */
  sightRadius: number;
  /** Auf Karte (Fernglas): neu aufgedeckte Felder (sonst 0). */
  tilesRevealed: number;
  /** Auf Karte (Kassenbuch): sofortiges Gold (sonst 0). */
  goldGain: number;
  /** Auf Karte (Stiefel): tatsächlich gewonnene Bewegungspunkte (sonst 0). */
  mpGain: number;
  /** Auf Karte (Stiefel + Pfadkunde): Sand-Marschbonus aktiv bis Tagesende. */
  trailGranted: boolean;
  /** Im Gefecht: Schadensbonus in Prozent aus RELIC_INVOKE_SPEC (sonst 0). */
  damageBonusPct: number;
  /** Im Gefecht (Salve): legt das Ziel bloß. */
  appliesExposed: boolean;
  /** Im Gefecht (Ansturm): unterdrückt den feindlichen Gegenschlag. */
  suppressesRetaliation: boolean;
  /** Im Gefecht: höchster erwarteter Einzeltreffer des aktiven Haufens VOR Auslösung (via preview()). */
  bestHitBefore: number;
  /** Im Gefecht: höchster erwarteter Einzeltreffer des aktiven Haufens NACH Auslösung (via preview()). */
  bestHitAfter: number;
  /** Im Gefecht: maximaler Schadensgewinn auf ein lebendes Ziel (via preview()). */
  maxDamageGain: number;
  /** Knappe deutsche Zusammenfassung für Tooltip/HUD (ohne Emojis). */
  summaryDe: string;
}

export function invokeRelic(state: Game): Game {
  const h0 = state.players[state.turn].hero;
  const relic = h0.worn?.relic;
  const hasBoots = h0.worn?.boots === "boots";
  if (state.mode === "map" || state.mode === "town") {
    if (relic === "glass" && rank(h0, "scouting") >= 1 && !h0.spent?.includes("glass")) {
      const g = cloneGame(state);
      const h = g.players[g.turn].hero;
      h.spent.push("glass");
      paintSightFor(g, g.turn, h.x, h.y, heroSight(g, g.turn) + RELIC_INVOKE_SPEC.glassSightBonus);
      g.note = "Das Fernglas öffnet den nächsten Ring.";
      return g;
    }
    if (relic === "ledger" && rank(h0, "estates") >= 1 && !h0.spent?.includes("ledger")) {
      const g = cloneGame(state);
      const h = g.players[g.turn].hero;
      const gold = RELIC_INVOKE_SPEC.ledgerGoldPerRank * rank(h, "estates");
      h.spent.push("ledger");
      g.players[g.turn].resources.gold += gold;
      pushLog(g, `Feldkasse: ${gold} Gold.`);
      return g;
    }
    if (hasBoots && rank(h0, "logistics") >= 1 && !h0.spent?.includes("boots")) {
      const g = cloneGame(state);
      const h = g.players[g.turn].hero;
      h.spent.push("boots");
      h.mp = Math.min(moveOf(h) + RELIC_INVOKE_SPEC.bootsMpOvercap, h.mp + RELIC_INVOKE_SPEC.bootsMpGain);
      if (rank(h, "pathfinding") >= 1) h.trail = true;
      g.note = h.trail ? "Eilmarsch. Sand trägt bis zum Abend." : "Eilmarsch. Vier Punkte zurück.";
      return g;
    }
    if (relic === "glass") {
      return noted(state, rank(h0, "scouting") < 1 ? "Spähen braucht Kundschaft." : "Heute schon gespäht.");
    }
    if (relic === "ledger") {
      return noted(state, rank(h0, "estates") < 1 ? "Die Feldkasse braucht Güter." : "Die Kasse war heute schon offen.");
    }
    if (hasBoots) {
      return noted(state, rank(h0, "logistics") < 1 ? "Eilmarsch braucht Logistik." : "Heute schon geeilt.");
    }
    if (!relic) return noted(state, "Keine Reliquie angelegt.");
    return noted(state, "Diese Reliquie wirkt in der Schlacht.");
  }
  if (!relic) return noted(state, "Keine Reliquie angelegt.");
  if (state.mode !== "combat" || !state.combat) return state;
  const g = cloneGame(state);
  const c = g.combat!;
  const h = g.players[g.turn].hero;
  const att = activeUnit(c);
  if (!att || att.side !== 0) return noted(state, "Jetzt zieht der Gegner.");
  if (c.relicUsed) return noted(state, "Die Reliquie hat in dieser Schlacht schon gesprochen.");
  if (relic === "string") {
    if (rank(h, "archery") < 1) return noted(state, "Salve braucht Bogenkunst.");
    if (!UNITS[att.unitId].ranged) return noted(state, "Salve nur aus einem Fernhaufen.");
    c.volley = true;
    c.relicUsed = true;
    pushCombatLog(c, "Salve liegt auf der Sehne.");
    return g;
  }
  if (relic === "banner") {
    if (rank(h, "offense") < 1) return noted(state, "Ansturm braucht Angriff.");
    if (att.unitId !== "pike") return noted(state, "Ansturm nur mit Piken.");
    c.bannerStrike = true;
    c.relicUsed = true;
    pushCombatLog(c, "Das Banner geht vor.");
    return g;
  }
  if (relic === "clover") {
    if (rank(h, "luck") < 1) return noted(state, "Erzwingen braucht Glück.");
    c.sureLuck = true;
    c.relicUsed = true;
    pushCombatLog(c, "Der Klee liegt auf dem nächsten Hieb.");
    return g;
  }
  return noted(state, "Diese Reliquie wirkt auf der Karte.");
}

/** Deterministische, pure Vorschau für invokeRelic() (Karte, Festung & Gefecht). Single Source of Truth: simuliert invokeRelic() auf einer Kopie. Garantiert relicPreview() === invokeRelic(). */
export function relicPreview(state: Game): RelicPreviewResult | null {
  if (state.mode !== "map" && state.mode !== "town" && state.mode !== "combat") return null;
  if (state.mode === "combat" && !state.combat) return null;

  const after = invokeRelic(state);
  const h0 = state.players[state.turn].hero;
  const relic: RelicInvokeItem = h0.worn?.relic ?? null;
  const hasBoots = h0.worn?.boots === "boots";

  if (state.mode === "map" || state.mode === "town") {
    const h1 = after.players[state.turn].hero;
    const spentBefore = h0.spent ?? [];
    const spentAfter = h1.spent ?? [];
    const spentAdded = (spentAfter.find((id) => !spentBefore.includes(id)) ?? null) as RelicInvokeItem;
    const allowed = spentAdded !== null;

    if (!allowed) {
      const item: RelicInvokeItem =
        relic === "glass" ? "glass" : relic === "ledger" ? "ledger" : hasBoots ? "boots" : relic;
      const reasonDe = after.note ?? "Reliquie nicht nutzbar.";
      return {
        allowed: false,
        reasonDe,
        scope: "field",
        item,
        combatEffect: null,
        actorIdx: -1,
        sightRadius: 0,
        tilesRevealed: 0,
        goldGain: 0,
        mpGain: 0,
        trailGranted: false,
        damageBonusPct: 0,
        appliesExposed: false,
        suppressesRetaliation: false,
        bestHitBefore: 0,
        bestHitAfter: 0,
        maxDamageGain: 0,
        summaryDe: reasonDe,
      };
    }

    let sightRadius = 0;
    let tilesRevealed = 0;
    let goldGain = 0;
    let mpGain = 0;
    let trailGranted = false;
    let summaryDe = "";

    if (spentAdded === "glass") {
      sightRadius = heroSight(state, state.turn) + RELIC_INVOKE_SPEC.glassSightBonus;
      const seenBefore = state.seen?.[state.turn];
      const seenAfter = after.seen?.[state.turn];
      if (seenBefore && seenAfter) {
        for (let i = 0; i < seenAfter.length; i++) {
          if (!seenBefore[i] && seenAfter[i]) tilesRevealed++;
        }
      }
      summaryDe =
        tilesRevealed > 0
          ? `Fernglas: Sichtradius ${sightRadius} (+${tilesRevealed} neue Felder).`
          : `Fernglas: Sichtradius ${sightRadius} (keine neuen Felder).`;
    } else if (spentAdded === "ledger") {
      goldGain = after.players[state.turn].resources.gold - state.players[state.turn].resources.gold;
      summaryDe = `Feldkasse: +${goldGain} Gold sofort.`;
    } else if (spentAdded === "boots") {
      mpGain = h1.mp - h0.mp;
      trailGranted = Boolean(h1.trail);
      summaryDe = trailGranted
        ? `Eilmarsch: +${mpGain} Marsch, Sand trägt bis zum Abend.`
        : `Eilmarsch: +${mpGain} Marsch.`;
    }

    return {
      allowed: true,
      reasonDe: null,
      scope: "field",
      item: spentAdded,
      combatEffect: null,
      actorIdx: -1,
      sightRadius,
      tilesRevealed,
      goldGain,
      mpGain,
      trailGranted,
      damageBonusPct: 0,
      appliesExposed: false,
      suppressesRetaliation: false,
      bestHitBefore: 0,
      bestHitAfter: 0,
      maxDamageGain: 0,
      summaryDe,
    };
  }

  // Gefechts-Vorschau
  const c0 = state.combat!;
  const c1 = after.combat!;
  const att0 = activeUnit(c0);
  const actorIdx = att0 ? c0.units.indexOf(att0) : -1;
  const allowed = !c0.relicUsed && c1.relicUsed;

  if (!allowed) {
    const reasonDe = after.note ?? "Reliquie nicht nutzbar.";
    return {
      allowed: false,
      reasonDe,
      scope: "combat",
      item: relic,
      combatEffect: null,
      actorIdx,
      sightRadius: 0,
      tilesRevealed: 0,
      goldGain: 0,
      mpGain: 0,
      trailGranted: false,
      damageBonusPct: 0,
      appliesExposed: false,
      suppressesRetaliation: false,
      bestHitBefore: 0,
      bestHitAfter: 0,
      maxDamageGain: 0,
      summaryDe: reasonDe,
    };
  }

  const combatEffect: RelicCombatEffect =
    c1.volley && !c0.volley
      ? "volley"
      : c1.bannerStrike && !c0.bannerStrike
        ? "bannerStrike"
        : c1.sureLuck && !c0.sureLuck
          ? "sureLuck"
          : null;

  const damageBonusPct =
    combatEffect === "volley"
      ? RELIC_INVOKE_SPEC.volleyDamageBonusPct
      : combatEffect === "bannerStrike"
        ? RELIC_INVOKE_SPEC.bannerDamageBonusPct
        : combatEffect === "sureLuck"
          ? RELIC_INVOKE_SPEC.sureLuckBonusPct
          : 0;

  const appliesExposed = combatEffect === "volley";
  const suppressesRetaliation = combatEffect === "bannerStrike";

  let bestHitBefore = 0;
  let bestHitAfter = 0;
  let maxDamageGain = 0;
  for (let i = 0; i < c0.units.length; i++) {
    const u = c0.units[i];
    if (u.side !== 1 || u.count <= 0) continue;
    const pBefore = preview(state, i);
    const pAfter = preview(after, i);
    if (!pBefore || !pAfter) continue;
    if (pBefore.hit > bestHitBefore) bestHitBefore = pBefore.hit;
    if (pAfter.hit > bestHitAfter) bestHitAfter = pAfter.hit;
    const gain = Math.max(0, pAfter.hit - pBefore.hit);
    if (gain > maxDamageGain) maxDamageGain = gain;
  }

  const gainTag = maxDamageGain > 0 ? ` (bis +${maxDamageGain} Schaden)` : "";
  const summaryDe =
    combatEffect === "volley"
      ? `Salve: +${damageBonusPct} % Fernschaden, legt Ziel bloß${gainTag}.`
      : combatEffect === "bannerStrike"
        ? `Ansturm: +${damageBonusPct} % Pikenschaden, kein Gegenschlag${gainTag}.`
        : `Erzwingen: garantierter Glückstreffer (+${damageBonusPct} %)${gainTag}.`;

  return {
    allowed: true,
    reasonDe: null,
    scope: "combat",
    item: relic,
    combatEffect,
    actorIdx,
    sightRadius: 0,
    tilesRevealed: 0,
    goldGain: 0,
    mpGain: 0,
    trailGranted: false,
    damageBonusPct,
    appliesExposed,
    suppressesRetaliation,
    bestHitBefore,
    bestHitAfter,
    maxDamageGain,
    summaryDe,
  };
}

export const BRACE_SPEC = {
  /** Eingehender Schaden wird in Schutzstellung mit diesem Faktor multipliziert (def.guard). */
  damageMul: 0.6,
  /** Schadensminderung der Schutzstellung in Prozent (40 %). */
  damageReductionPct: 40,
  /** Gegenschlag-Bonus bei aktiver Schutzstellung (att.guard: heroPct += 0.3). */
  retaliationBonus: 0.3,
  /** Gegenschlag-Bonus in Prozent (30 %). */
  retaliationBonusPct: 30,
  /** Schutzstellung verhindert Flankieren. */
  blocksFlanking: true,
  /** Schutzstellung verhindert Rückstoß. */
  blocksKnockback: true,
} as const;

export interface BracePreviewResult {
  /** true, wenn brace() den Zug tatsächlich als Schutzstellung ausführt. */
  allowed: boolean;
  /** Knapper deutscher Grund, falls nicht erlaubt (identisch zu g.note nach brace()). */
  reasonDe: string | null;
  /** Index des aktiven Haufens (oder -1). */
  actorIdx: number;
  /** Index des Haufens, der nach dem Halten am Zug ist (null = kein weiterer Akteur). */
  nextActorIdx: number | null;
  /** Kampfrunde nach Ausführung von brace(). */
  roundAfter: number;
  /** Noch nicht gezogene feindliche Haufen in dieser Runde vor dem Halten. */
  threatsRemaining: number;
  /** Schadensminderung der Schutzstellung in Prozent (40). */
  damageReductionPct: number;
  /** Gegenschlag-Bonus der Schutzstellung in Prozent (30). */
  retaliationBonusPct: number;
  /** Schutzstellung verhindert Flankieren. */
  blocksFlanking: boolean;
  /** Schutzstellung verhindert Rückstoß. */
  blocksKnockback: boolean;
  /** Höchster erwarteter Einzeltreffer eines noch ungezogenen Gegners VOR Schutzstellung. */
  maxIncomingBefore: number;
  /** Höchster erwarteter Einzeltreffer eines noch ungezogenen Gegners MIT Schutzstellung. */
  maxIncomingAfter: number;
  /** Maximal eingesparter Schaden beim stärksten drohenden Gegentreffer. */
  damageSavedMax: number;
  /** Knappe deutsche Zusammenfassung für Tooltip/HUD. */
  summaryDe: string;
}

export function brace(state: Game): Game {
  if (state.mode !== "combat" || !state.combat) return state;
  const h0 = state.players[state.turn].hero;
  if (h0.worn?.shield !== "shield") return noted(state, "Verteidigen braucht einen Schild in der Ausrüstung.");
  if (rank(h0, "armorer") < 1) return noted(state, "Verteidigen braucht die Fähigkeit Harnisch.");
  if (state.combat.guardUsed) return noted(state, "Verteidigen geht nur einmal je Schlacht.");
  const att0 = activeUnit(state.combat);
  if (!att0 || att0.side !== 0) return noted(state, "Jetzt zieht der Gegner.");
  if (UNITS[att0.unitId].ranged) return noted(state, "Fernkämpfer können sich nicht verteidigen.");
  if (!state.combat.units.some((u) => u.side === 1 && u.count > 0 && !u.acted)) return noted(state, "In dieser Runde schlägt kein Gegner mehr zu.");
  const g = cloneGame(state);
  const c = g.combat!;
  const att = activeUnit(c)!;
  att.guard = true;
  att.acted = true;
  c.guardUsed = true;
  pushCombatLog(c, `${UNITS[att.unitId].name} geht in Schutzstellung.`);
  advance(c, g.seed, g);
  return g;
}

/** Deterministische, pure Vorschau für brace(). Single Source of Truth: simuliert brace() auf einer Kopie. Garantiert bracePreview() === brace(). */
export function bracePreview(state: Game): BracePreviewResult | null {
  if (state.mode !== "combat" || !state.combat) return null;
  const c0 = state.combat;
  const att0 = activeUnit(c0);
  const actorIdx = att0 ? c0.units.indexOf(att0) : -1;
  const threatsRemaining = c0.units.filter((u) => u.side === 1 && u.count > 0 && !u.acted).length;
  const after = brace(state);
  const c1 = after.combat;
  const allowed =
    after !== state &&
    !!c1 &&
    !c0.guardUsed &&
    c1.guardUsed &&
    actorIdx >= 0 &&
    !!c1.units[actorIdx]?.guard &&
    !!c1.units[actorIdx]?.acted;
  const nextU = c1 ? activeUnit(c1) : null;
  const nextActorIdx = c1 && nextU ? c1.units.indexOf(nextU) : null;
  const roundAfter = c1?.round ?? c0.round;
  if (!allowed) {
    const reasonDe = after.note ?? "Schutzstellung nicht möglich.";
    return {
      allowed: false,
      reasonDe,
      actorIdx,
      nextActorIdx,
      roundAfter,
      threatsRemaining,
      damageReductionPct: BRACE_SPEC.damageReductionPct,
      retaliationBonusPct: BRACE_SPEC.retaliationBonusPct,
      blocksFlanking: BRACE_SPEC.blocksFlanking,
      blocksKnockback: BRACE_SPEC.blocksKnockback,
      maxIncomingBefore: 0,
      maxIncomingAfter: 0,
      damageSavedMax: 0,
      summaryDe: reasonDe,
    };
  }
  const gBefore = cloneCombatState(state);
  const gAfter = cloneCombatState(state);
  const defBefore = gBefore.combat!.units[actorIdx];
  const defAfter = gAfter.combat!.units[actorIdx];
  defAfter.guard = true;
  let maxIncomingBefore = 0;
  let maxIncomingAfter = 0;
  for (let i = 0; i < c0.units.length; i++) {
    const u0 = c0.units[i];
    if (u0.side !== 1 || u0.count <= 0 || u0.acted) continue;
    const hitBefore = blowBetween(gBefore, gBefore.combat!.units[i], defBefore);
    const hitAfter = blowBetween(gAfter, gAfter.combat!.units[i], defAfter);
    if (hitBefore > maxIncomingBefore) maxIncomingBefore = hitBefore;
    if (hitAfter > maxIncomingAfter) maxIncomingAfter = hitAfter;
  }
  const damageSavedMax = Math.max(0, maxIncomingBefore - maxIncomingAfter);
  const baseTag = `Schutzstellung (−${BRACE_SPEC.damageReductionPct} % Schaden, +${BRACE_SPEC.retaliationBonusPct} % Gegenschlag, immun gegen Flanke & Rückstoß)`;
  const summaryDe =
    maxIncomingBefore > 0
      ? `${baseTag}; max. Treffer ${maxIncomingBefore} → ${maxIncomingAfter} (spart bis ${damageSavedMax} LP)`
      : baseTag;
  return {
    allowed: true,
    reasonDe: null,
    actorIdx,
    nextActorIdx,
    roundAfter,
    threatsRemaining,
    damageReductionPct: BRACE_SPEC.damageReductionPct,
    retaliationBonusPct: BRACE_SPEC.retaliationBonusPct,
    blocksFlanking: BRACE_SPEC.blocksFlanking,
    blocksKnockback: BRACE_SPEC.blocksKnockback,
    maxIncomingBefore,
    maxIncomingAfter,
    damageSavedMax,
    summaryDe,
  };
}

function reorderRemaining(c: Combat) {
  const before = c.order.slice(0, c.cursor + 1);
  const rest = c.order
    .slice(c.cursor + 1)
    .map((i) => ({ u: c.units[i], i }))
    .sort(byInitiative)
    .map((x) => x.i);
  c.order = [...before, ...rest];
}

export function isPsySpell(spellId: SpellId): spellId is PsySpellId {
  return SPELLS[spellId].school === "psionic";
}

function hasMentalWard(c: Combat, side: Side): boolean {
  return c.units.some((u) => u.side === side && u.count > 0 && (u.psyAegis ?? 0) > 0);
}

type GridPushTuple = readonly [number, number, number, number, number, number, number, number, number, number, number, number];

function resolveGridPush(
  g: Game,
  c: Combat,
  targetIdx: number,
  sourcePos: { x: number; y: number } | null,
  actorSide: Side,
  sp: GridPushTuple,
): KnockbackResult {
  const [maxSteps, fallbackDx, wMin, wMax, wPct, uMin, uMax, uPct, oMin, oMax, oPct, bonus] = sp;
  const target = c.units[targetIdx];
  const sx = target?.x ?? 0, sy = target?.y ?? 0;
  const base: KnockbackResult = { moved: false, from: { x: sx, y: sy }, to: { x: sx, y: sy }, collision: "none", impactDmgTarget: 0, impactDmgOther: 0 };
  if (!c.grid || !target || target.count <= 0 || target.x == null || target.y == null) return base;
  const fallbackDir = fallbackDx > 0 ? 0 : 3;
  const pushDir = sourcePos ? hexDirection(sourcePos, { x: sx, y: sy }, fallbackDir) : fallbackDir;
  const tMaxHp = unitMaxHp(target);
  let cx = sx, cy = sy, moved = false, impactDmgTarget = 0, impactDmgOther = 0, fireStepDmg = 0, exposedApplied = false;
  let collision: KnockbackResult["collision"] = "none";
  let otherUnitIdx: number | undefined;
  let triggeredPropId: string | undefined;

  const wallHit = () => {
    const d = Math.max(wMin, Math.min(wMax, Math.round(tMaxHp * wPct))) + bonus;
    applyDamage(target, d);
    impactDmgTarget += d;
    if (target.count > 0) { c.exposed = targetIdx; exposedApplied = true; }
  };

  for (let step = 0; step < maxSteps && target.count > 0; step++) {
    const { x: nx, y: ny } = hexStep({ x: cx, y: cy }, pushDir);
    if (!inField(c, nx, ny) || isGroundBlocked(c, nx, ny)) {
      wallHit(); collision = "wall"; break;
    }
    const oi = c.units.findIndex((u, i) => i !== targetIdx && u.count > 0 && u.x === nx && u.y === ny);
    if (oi >= 0) {
      const other = c.units[oi];
      const dT = Math.max(uMin, Math.min(uMax, Math.round(tMaxHp * uPct))) + bonus;
      const dO = Math.max(oMin, Math.min(oMax, Math.round(unitMaxHp(other) * oPct)));
      applyDamage(target, dT); applyDamage(other, dO);
      impactDmgTarget += dT; impactDmgOther += dO; otherUnitIdx = oi; collision = "unit"; break;
    }
    const ti = ny * fieldCols(c) + nx;
    const tile = c.grid[ti];
    const prop = c.props?.find((p) => p.intact && ((tile?.propId && p.id === tile.propId) || (p.x === nx && p.y === ny)));
    if (prop) {
      prop.hp = (prop.hp ?? 1) - 1;
      triggeredPropId = prop.id; collision = "prop";
      if (prop.hp <= 0) {
        prop.intact = false;
        if (tile) tile.propId = null;
        const trig = prop.kind === "oil_barrel" ? "fire" : prop.kind === "water_cask" ? "water" : prop.kind === "rune_pylon" ? "lightning" : "physical";
        impactDmgTarget += resolveSurfaceChain(g, c, ti, trig, actorSide).totalDamageByUnit[targetIdx] ?? 0;
      } else wallHit();
      break;
    }
    target.x = cx = nx; target.y = cy = ny; moved = true;
    if (tile?.surface === "fire" && target.count > 0) {
      const fd = fireStepDamage(g, target);
      applyDamage(target, fd);
      fireStepDmg += fd; impactDmgTarget += fd;
      if (target.count > 0) target.burning = Math.max(target.burning ?? 0, 1);
    }
  }
  return {
    moved, from: { x: sx, y: sy }, to: { x: cx, y: cy }, collision, impactDmgTarget, impactDmgOther,
    ...(otherUnitIdx !== undefined ? { otherUnitIdx } : {}),
    ...(triggeredPropId !== undefined ? { triggeredPropId } : {}),
    ...(exposedApplied ? { exposedApplied } : {}),
    ...(fireStepDmg > 0 ? { fireStepDmg } : {}),
  };
}

export function resolveTelekinesisPush(
  g: Game, c: Combat, targetIdx: number, sourcePos: { x: number; y: number } | null, actorSide: Side = 0, resonanceTriggered = false,
): KnockbackResult {
  const t = c.units[targetIdx];
  const defHero = t ? heroForSide(g, t.side) : null;
  const immune = defHero ? computeHeroDerivedStats(defHero).knockbackImmune : false;
  return resolveGridPush(g, c, targetIdx, sourcePos, actorSide, [
    immune ? 0 : t?.unitId === "automaton" ? PSY_SPEC.telekinesisAutomatonPush : PSY_SPEC.telekinesisMaxPush,
    t?.side === 1 ? 1 : -1,
    PSY_SPEC.telekinesisWallMinDmg, PSY_SPEC.telekinesisWallMaxDmg, PSY_SPEC.telekinesisWallDmgPct,
    PSY_SPEC.telekinesisUnitTargetMinDmg, PSY_SPEC.telekinesisUnitTargetMaxDmg, PSY_SPEC.telekinesisUnitTargetDmgPct,
    PSY_SPEC.telekinesisUnitOtherMinDmg, PSY_SPEC.telekinesisUnitOtherMaxDmg, PSY_SPEC.telekinesisUnitOtherDmgPct,
    resonanceTriggered ? PSY_SPEC.resonanceTelekinesisBonusDmg : 0,
  ]);
}

export interface SpellPreviewResult {
  dmg: number | null;
  note: string;
  overchargeBurn?: number;
  knockback?: KnockbackResult;
  moraleDelta?: number;
  initDelta?: number;
  manaCost?: number;
  psyResonance?: number;
  resonanceTriggered?: boolean;
}

function spellManaCost(c: Combat, spellId: SpellId, caster?: Hero | null, casterSide: Side = 0): number {
  let cost = SPELLS[spellId].cost;
  if (c.arenaMod === "runestone") cost = Math.max(1, cost - 2);
  if (caster && !c.firstSpellCast?.[casterSide]) {
    const disc = computeHeroDerivedStats(caster).firstSpellDiscount;
    if (disc > 0) cost = Math.max(1, cost - disc);
  }
  return cost;
}

function psyMoraleDeltaFor(c: Combat, side: Side, penalty: number): { delta: number; wardBlocked: boolean } {
  const wardBlocked = hasMentalWard(c, side);
  const cur = c.psyMoraleDelta?.[side] ?? 0;
  const next = wardBlocked ? cur : Math.max(PSY_SPEC.minPsyMoraleDelta, cur + penalty);
  return { delta: next - cur, wardBlocked };
}

function applyPsyMoraleDelta(c: Combat, side: Side, delta: number | undefined): void {
  if ((delta ?? 0) < 0) {
    c.psyMoraleDelta ??= { 0: 0, 1: 0 };
    c.psyMoraleDelta[side] = Math.max(PSY_SPEC.minPsyMoraleDelta, (c.psyMoraleDelta[side] ?? 0) + delta!);
  }
}

const BURN_NOTE = "Brennend (2 Rd.)";

export function spellPreview(state: Game, spellId: SpellId, targetIndex: number, casterSide: Side = 0): SpellPreviewResult | null {
  const base = spellPreviewBase(state, spellId, targetIndex, casterSide);
  const c = state.combat;
  if (!base || !c) return base;
  // Feuer nach dem Treffer: Blitz im Wald und auf Sand, Aschemantel beim ersten Zauber. Nur wer überlebt, brennt.
  const tgt = c.units[targetIndex];
  const ashCloak = heroForSide(state, casterSide)?.worn?.armor === "ash_cloak" && !c.firstSpellCast?.[casterSide] && tgt.side !== casterSide;
  if (!ashCloak && !(spellId === "bolt" && (c.terrain === "sand" || c.terrain === "forest"))) return base;
  let after = { ...tgt };
  if (spellId === "psy_telekinesis") {
    // Der Stoß kann Ketten auslösen, die löschen oder töten: denselben Ablauf an einer Kopie durchspielen.
    const g = cloneCombatState(state);
    after = g.combat!.units[targetIndex];
    igniteStack(after, 2);
    const from = activeUnit(g.combat!);
    resolveTelekinesisPush(g, g.combat!, targetIndex, from?.x != null && from.y != null ? { x: from.x, y: from.y } : null, casterSide, Boolean(base.resonanceTriggered));
    if (after.count <= 0 || !(after.burning ?? 0)) return base;
  } else {
    applyDamage(after, base.dmg ?? 0);
    if (!igniteStack(after, 2)) return base;
  }
  return { ...base, note: base.note === "Direktschaden" ? BURN_NOTE : `${base.note}, ${BURN_NOTE}` };
}

/** Forschung Pleroma-Katalysator: Der erste Blitz des Kampfs trifft härter und gibt Mana zurück. */
const catalystSpent = (c: Combat, side: Side): boolean =>
  typeof c.catalystUsed === "object" ? c.catalystUsed[side] : Boolean(c.catalystUsed);

/** Verbraucht den Katalysator dieser Seite und schreibt ihrem Helden das Mana gut. */
function spendCatalyst(g: Game, c: Combat, side: Side): void {
  c.catalystUsed = { 0: catalystSpent(c, 0), 1: catalystSpent(c, 1), [side]: true };
  const h = heroForSide(g, side);
  if (h) h.mana = Math.min(maxManaOf(h) || 20, (h.mana ?? 0) + 2);
}

function boltCatalyst(g: Game, c: Combat, side: Side): boolean {
  const player = playerIdxForSide(g, side);
  return !catalystSpent(c, side) && player != null && getTechBonuses(g, player).catalystAvailable;
}

function spellPreviewBase(state: Game, spellId: SpellId, targetIndex: number, casterSide: Side): SpellPreviewResult | null {
  if (state.mode !== "combat" || !state.combat) return null;
  const c = state.combat;
  const tgt = c.units[targetIndex];
  if (!tgt || tgt.count <= 0) return null;
  const caster = heroForSide(state, casterSide);
  const casterPlayerIdx = casterSide === 0 ? state.turn : (c.kind === "hero" || c.kind === "siege") ? otherIndex(state.turn) : null;
  const arcane = casterPlayerIdx != null && !!state.players[casterPlayerIdx].council?.includes("arcane3");
  const arch = caster?.spec === "archmage";
  const isOvercharged = caster ? heroHasOvercharge(caster) : false;
  const actorNow = activeUnit(c);
  const overchargeBurn = caster && actorNow && actorNow.side === casterSide ? computeOverchargeBurn(actorNow, caster) : 0;
  const casterDerived = caster ? computeHeroDerivedStats(caster) : null;
  const spellPowMult = casterDerived ? casterDerived.spellPowerMult : 1;
  const focusBypass = caster ? Math.min(0.4, 0.2 * rank(caster, "focus_channel")) : 0;
  const manaCost = spellManaCost(c, spellId, caster, casterSide);
  const curRes = c.psyResonance?.[casterSide] ?? 0;
  const resonanceTriggered = isPsySpell(spellId) && curRes >= PSY_SPEC.resonanceThreshold;

  if (spellId === "bolt") {
    const combo = c.exposed === targetIndex;
    const terrainBoost = c.terrain === "water" || c.terrain === "sand";
    let dmg = arcane ? 30 : 24;
    if (spellPowMult !== 1) dmg = Math.round(dmg * spellPowMult);
    if (combo) dmg = Math.round(dmg * 1.25);
    if (terrainBoost) dmg = Math.round(dmg * 1.15);
    if (arch) dmg = Math.round(dmg * 1.2);
    const frost = seasonOfWeek(state.day).id === "bloodfrost";
    if (frost) dmg = Math.round(dmg * 1.1);
    const tgtSurface = surfaceOf(c, tgt.side);
    if (tgtSurface === "electrified") dmg = Math.round(dmg * 1.2);
    else if (tgtSurface === "water") dmg = Math.round(dmg * 1.35);
    const hasCoil = caster ? heroHasCore(caster, "archon_coil") : false;
    if (hasCoil) dmg = Math.round(dmg * 1.15);
    const tech = casterPlayerIdx != null ? getTechBonuses(state, casterPlayerIdx) : null;
    const coils = (tech?.chainLightningExtraHop ?? 0) > 0;
    if (coils) dmg = Math.round(dmg * 1.1);
    const catalyst = boltCatalyst(state, c, casterSide);
    if (catalyst) dmg = Math.round(dmg * 1.2);
    if (isOvercharged) dmg = Math.round(dmg * (1 + OVERCHARGE_SPEC.dmgBonusPct));
    const siegeCover = getSiegeCoverReduction(c, tgt, true) * (1 - focusBypass);
    if (siegeCover > 0) dmg = Math.max(1, Math.round(dmg * (1 - siegeCover)));
    const tags = [
      combo ? "bloß +25 %" : "",
      terrainBoost ? (c.terrain === "water" ? "Wasser +15 %" : "Sand +15 %") : "",
      tgtSurface === "electrified" ? "Elektrisiert +20 %" : "",
      tgtSurface === "water" ? "Wasser-Schock +35 %" : "",
      arcane ? "Erzmagie" : "",
      arch ? "Erzmagier +20 %" : "",
      frost ? "Blutfrost +10 %" : "",
      hasCoil ? "Archonten-Spule +15 %" : "",
      coils ? "Forschung Archonten-Spulen +10 %" : "",
      catalyst ? "Katalysator +20 %, +2 Mana" : "",
      siegeCover > 0 ? `Wehrgang −${Math.round(siegeCover * 100)} %` : "",
      casterSide === 0 && hasCoopFlankingBonus(state, c.destX, c.destY, state.turn) ? "Flankierende Verbündete (+1 Moral)" : "",
      isOvercharged ? `Überladung +15 % (−${overchargeBurn} LP)` : "",
    ].filter(Boolean);
    return { dmg, note: tags.length ? tags.join(", ") : "Direktschaden", overchargeBurn, manaCost };
  }

  if (spellId === "psy_mind_rend") {
    const lvlBonus = Math.min(PSY_SPEC.mindRendLevelCap, Math.max(0, (caster?.level ?? 1) - 1) * PSY_SPEC.mindRendLevelBonus);
    let dmg = (arcane ? PSY_SPEC.mindRendArcane3Dmg : PSY_SPEC.mindRendBaseDmg) + lvlBonus;
    if (spellPowMult !== 1) dmg = Math.round(dmg * spellPowMult);
    const combo = c.exposed === targetIndex;
    if (combo) dmg = Math.round(dmg * 1.15);
    if (arch) dmg = Math.round(dmg * 1.15);
    if (resonanceTriggered) dmg = Math.round(dmg * (1 + PSY_SPEC.resonanceDmgBonusPct));
    if (isOvercharged) dmg = Math.round(dmg * (1 + OVERCHARGE_SPEC.dmgBonusPct));
    const effCover = getSiegeCoverReduction(c, tgt, true) * Math.max(0, 1 - PSY_SPEC.mindRendCoverBypassPct - focusBypass);
    if (effCover > 0) dmg = Math.max(1, Math.round(dmg * (1 - effCover)));
    const { delta: moraleDelta, wardBlocked } = psyMoraleDeltaFor(c, tgt.side, PSY_SPEC.mindRendMoralePenalty);
    const tags = [
      "Psionik",
      lvlBonus > 0 ? `Stufe +${lvlBonus}` : "",
      combo ? "bloß +15 %" : "",
      arcane ? "Erzmagie" : "",
      arch ? "Erzmagier +15 %" : "",
      resonanceTriggered ? "Psy-Resonanz +20 %" : "",
      moraleDelta < 0 ? `Moral ${moraleDelta}` : wardBlocked ? "Geistbarriere schützt Moral" : "",
      isOvercharged ? `Überladung +15 % (−${overchargeBurn} LP)` : "",
    ].filter(Boolean);
    return { dmg, note: tags.join(", "), overchargeBurn, moraleDelta, manaCost, psyResonance: curRes, resonanceTriggered };
  }

  if (spellId === "psy_telekinesis") {
    const sim = cloneCombatState(state);
    const simC = sim.combat!;
    const simActor = activeUnit(simC);
    const srcPos = simActor && simActor.x != null && simActor.y != null ? { x: simActor.x, y: simActor.y } : null;
    const kb = resolveTelekinesisPush(sim, simC, targetIndex, srcPos, casterSide, resonanceTriggered);
    const tags = [
      kb.moved ? `Stoß (${kb.from.x},${kb.from.y})→(${kb.to.x},${kb.to.y})` : "",
      kb.collision === "wall" ? `Wand-Aufprall −${kb.impactDmgTarget} LP (bloß)` : "",
      kb.collision === "unit" ? `Kollision −${kb.impactDmgTarget}/−${kb.impactDmgOther} LP` : "",
      kb.collision === "prop" ? `Hindernis-Aufprall −${kb.impactDmgTarget} LP` : "",
      kb.fireStepDmg ? `Feuerfeld −${kb.fireStepDmg} LP` : "",
      resonanceTriggered ? `Psy-Resonanz (+${PSY_SPEC.resonanceTelekinesisBonusDmg} Aufprall)` : "",
      isOvercharged && overchargeBurn > 0 ? `Überladung (−${overchargeBurn} LP)` : "",
    ].filter(Boolean);
    return { dmg: kb.impactDmgTarget > 0 ? kb.impactDmgTarget : null, note: tags.length ? tags.join(", ") : "Telekinese (kein Ziel-Effekt)", overchargeBurn, knockback: kb, manaCost, psyResonance: curRes, resonanceTriggered };
  }

  if (spellId === "psy_aegis") {
    const rounds = PSY_SPEC.aegisRounds + (resonanceTriggered ? 1 : 0);
    return { dmg: null, note: `−${Math.round(PSY_SPEC.aegisDmgReduction * 100)} % Schaden (${rounds} Rd.), Mentalschutz & löst Langsam${resonanceTriggered ? " · Psy-Resonanz" : ""}`, manaCost, psyResonance: curRes, resonanceTriggered };
  }

  if (spellId === "psy_shatter_will") {
    const initDelta = -(PSY_SPEC.shatterWillInitPenalty + (resonanceTriggered ? 1 : 0));
    const { delta: moraleDelta, wardBlocked } = psyMoraleDeltaFor(c, tgt.side, PSY_SPEC.shatterWillMoralePenalty);
    const tags = [
      `${initDelta} Initiative`,
      `−${PSY_SPEC.shatterWillAtkPenalty} Angriff (${PSY_SPEC.shatterWillRounds} Rd.)`,
      moraleDelta < 0 ? `Moral ${moraleDelta}` : wardBlocked ? "Geistbarriere schützt Moral" : "",
      resonanceTriggered ? "Psy-Resonanz" : "",
    ].filter(Boolean);
    return { dmg: null, note: tags.join(", "), initDelta, moraleDelta, manaCost, psyResonance: curRes, resonanceTriggered };
  }

  if (spellId === "psy_precognition") {
    const rounds = PSY_SPEC.precognitionRounds + (resonanceTriggered ? 1 : 0);
    return { dmg: null, note: `+${PSY_SPEC.precognitionInitBonus} Initiative, −${Math.round(PSY_SPEC.precognitionEvasionReduction * 100)} % erlitten & +${Math.round(PSY_SPEC.precognitionRetalBonus * 100)} % Gegenschlag (${rounds} Rd.)${resonanceTriggered ? " · Psy-Resonanz" : ""}`, initDelta: PSY_SPEC.precognitionInitBonus, manaCost, psyResonance: curRes, resonanceTriggered };
  }

  if (spellId === "shatter") return { dmg: null, note: "Löst Schild/Deckung & setzt bloß", manaCost };
  if (spellId === "bless") return { dmg: null, note: "+25 % Schaden & löst Langsam", manaCost };
  if (spellId === "ward") return { dmg: null, note: "−25 % nächster Treffer", manaCost };
  if (spellId === "haste") return { dmg: null, note: "+2 Initiative", initDelta: 2, manaCost };
  return { dmg: null, note: "−2 Initiative", initDelta: -2, manaCost };
}

function commitSpellAction(g: Game, spellId: SpellId, targetIndex: number, casterSide: Side): Game {
  const c = g.combat!;
  const tgt = c.units[targetIndex];
  const tgtName = unitLabel(tgt.unitId, tgt.upgraded);
  const casterHero = heroForSide(g, casterSide);
  const wasFirstSpell = !c.firstSpellCast?.[casterSide];
  const prev = spellPreview(g, spellId, targetIndex, casterSide)!;
  const effCost = prev.manaCost ?? spellManaCost(c, spellId, casterHero, casterSide);
  if (casterSide === 0) {
    const h = g.players[g.turn].hero;
    h.mana = Math.max(0, (h.mana ?? 0) - effCost);
    c.spellUsed = true;
  } else {
    if (c.kind === "lord" && c.bossState) {
      c.bossState.mana = Math.max(0, (c.bossState.mana ?? 0) - effCost);
    } else {
      const eh = heroForSide(g, 1);
      if (eh) eh.mana = Math.max(0, (eh.mana ?? 0) - effCost);
    }
    c.aiSpellRound = c.round;
  }
  if (spellId === "bolt" && boltCatalyst(g, c, casterSide)) spendCatalyst(g, c, casterSide);
  c.firstSpellCast = { 0: Boolean(c.firstSpellCast?.[0]), 1: Boolean(c.firstSpellCast?.[1]), [casterSide]: true };
  if (wasFirstSpell && casterHero?.worn?.armor === "ash_cloak" && tgt.side !== casterSide) {
    igniteStack(tgt, 2);
  }

  const actorNow = activeUnit(c);
  const actorIdx = actorNow ? c.units.indexOf(actorNow) : 0;
  const tgtBefore = tgt.count;
  let spellDmg = 0;
  let spellStatus: string | undefined;
  let spellKnockback: KnockbackResult | undefined;

  if (spellId === "haste" || spellId === "slow") {
    tgt.haste += spellId === "haste" ? 2 : -2;
    reorderRemaining(c);
    spellStatus = spellId;
    pushCombatLog(c, `${spellId === "haste" ? "Eile" : "Langsam"}: ${UNITS[tgt.unitId].name} (Initiative ${initiative(tgt)}).`);
  } else if (spellId === "bless") {
    tgt.blessed = true;
    const cleansed = tgt.haste < 0;
    if (cleansed) { tgt.haste = 0; reorderRemaining(c); }
    spellStatus = "bless";
    pushCombatLog(c, `Segen liegt auf ${UNITS[tgt.unitId].name}${cleansed ? " (Langsam gelöst)" : ""}.`);
  } else if (spellId === "ward") {
    tgt.warded = true;
    spellStatus = "guard";
    pushCombatLog(c, `Schutzschild umgibt ${UNITS[tgt.unitId].name}.`);
  } else if (spellId === "shatter") {
    c.exposed = targetIndex;
    tgt.guard = false;
    tgt.warded = false;
    tgt.shattered = true;
    spellStatus = "exposed";
    pushCombatLog(c, `Rüstungsbruch macht ${UNITS[tgt.unitId].name} bloß (Schild & Deckung gelöst).`);
  } else if (spellId === "bolt") {
    const dmg = prev.dmg ?? 24;
    spellDmg = dmg;
    applyDamage(tgt, dmg);
    if (surfaceOf(c, tgt.side) === "water") {
      c.surfaces ??= { 0: "none", 1: "none" };
      c.surfaces[tgt.side] = "electrified";
    }
    const ignited = (c.terrain === "sand" || c.terrain === "forest") && igniteStack(tgt, 2);
    if (ignited) spellStatus = "burn";
    applyOverchargeBurn(c, actorNow, prev.overchargeBurn);
    pushCombatLog(c, `Blitz trifft ${tgtName} für ${dmg}${prev.note !== "Direktschaden" ? ` (${prev.note})` : ""}.`);
  } else if (spellId === "psy_mind_rend") {
    const dmg = prev.dmg ?? PSY_SPEC.mindRendBaseDmg;
    spellDmg = dmg;
    applyDamage(tgt, dmg);
    applyPsyMoraleDelta(c, tgt.side, prev.moraleDelta);
    applyOverchargeBurn(c, actorNow, prev.overchargeBurn);
    spellStatus = "psy_mind_rend";
    pushCombatLog(c, `Gedankenriss trifft ${tgtName} für ${dmg} (${prev.note}).`);
  } else if (spellId === "psy_telekinesis") {
    const srcPos = actorNow && actorNow.x != null && actorNow.y != null ? { x: actorNow.x, y: actorNow.y } : null;
    const kb = resolveTelekinesisPush(g, c, targetIndex, srcPos, casterSide, Boolean(prev.resonanceTriggered));
    spellKnockback = kb;
    spellDmg = kb.impactDmgTarget;
    applyOverchargeBurn(c, actorNow, prev.overchargeBurn);
    spellStatus = "psy_telekinesis";
    pushCombatLog(c, `Telekinese-Stoß auf ${tgtName}: ${prev.note}.`);
  } else if (spellId === "psy_aegis") {
    const rounds = PSY_SPEC.aegisRounds + (prev.resonanceTriggered ? 1 : 0);
    tgt.psyAegis = Math.max(tgt.psyAegis ?? 0, rounds);
    const cleansed = tgt.haste < 0;
    if (cleansed) { tgt.haste = 0; reorderRemaining(c); }
    spellStatus = "psy_aegis";
    pushCombatLog(c, `Geistbarriere umhüllt ${tgtName} (${rounds} Rd.${cleansed ? ", Langsam gelöst" : ""}).`);
  } else if (spellId === "psy_shatter_will") {
    tgt.haste += prev.initDelta ?? -PSY_SPEC.shatterWillInitPenalty;
    tgt.psyWillBroken = Math.max(tgt.psyWillBroken ?? 0, PSY_SPEC.shatterWillRounds);
    applyPsyMoraleDelta(c, tgt.side, prev.moraleDelta);
    reorderRemaining(c);
    spellStatus = "psy_shatter_will";
    pushCombatLog(c, `Willensbruch trifft ${tgtName} (${prev.note}).`);
  } else if (spellId === "psy_precognition") {
    const rounds = PSY_SPEC.precognitionRounds + (prev.resonanceTriggered ? 1 : 0);
    tgt.haste += PSY_SPEC.precognitionInitBonus;
    tgt.psyPrecog = Math.max(tgt.psyPrecog ?? 0, rounds);
    reorderRemaining(c);
    spellStatus = "psy_precognition";
    pushCombatLog(c, `Präkognition stärkt ${tgtName} (${rounds} Rd., Initiative ${initiative(tgt)}).`);
  }

  if (isPsySpell(spellId)) {
    c.psyResonance ??= { 0: 0, 1: 0 };
    const curRes = c.psyResonance[casterSide] ?? 0;
    c.psyResonance[casterSide] = curRes >= PSY_SPEC.resonanceThreshold ? 0 : Math.min(PSY_SPEC.resonanceThreshold, curRes + 1);
  }

  c.lastAction = {
    seq: nextActionSeq(c),
    kind: "spell",
    actorIdx,
    targetIdx: targetIndex,
    dmg: spellDmg,
    backDmg: 0,
    killed: Math.max(0, tgtBefore - tgt.count),
    spellId,
    ranged: true,
    ...(spellStatus ? { statusTag: spellStatus } : {}),
    ...(spellKnockback ? { knockback: spellKnockback } : {}),
    killedAll: tgt.count <= 0,
  };
  const foeSide: Side = casterSide === 0 ? 1 : 0;
  if ((spellId === "bolt" || spellId === "psy_mind_rend" || spellId === "psy_telekinesis") && !living(c, foeSide)) {
    finishCombat(g, casterSide === 0 ? "win" : "lose");
    return g;
  }
  syncCalderBossPhase(c);
  return g;
}

export function castSpell(state: Game, spellId: SpellId, targetIndex: number): Game {
  if (state.mode !== "combat" || !state.combat) return state;
  const h0 = state.players[state.turn].hero;
  if (!(h0.spells ?? []).includes(spellId)) return noted(state, "Kein Zauberbuch für diesen Spruch.");
  if (state.combat.spellUsed) return noted(state, "In dieser Runde wurde schon gezaubert.");
  const att0 = activeUnit(state.combat);
  if (!att0 || att0.side !== 0) return noted(state, "Jetzt zieht der Gegner.");
  const def = SPELLS[spellId];
  const mana = h0.mana ?? 0;
  const spellCost = spellManaCost(state.combat, spellId, h0, 0);
  if (mana < spellCost) return noted(state, `Zu wenig Magiepunkte (${mana}/${spellCost}).`);
  const tgt0 = state.combat.units[targetIndex];
  if (!tgt0 || tgt0.count <= 0) return noted(state, "Kein gültiges Ziel.");
  if (def.target === "ally" && tgt0.side !== 0) return noted(state, `${def.name} wirkt nur auf eigene Haufen.`);
  if (def.target === "enemy" && tgt0.side !== 1) return noted(state, `${def.name} wirkt nur auf Gegner.`);
  return commitSpellAction(cloneGame(state), spellId, targetIndex, 0);
}

export function maxManaOf(h: Hero): number {
  return computeHeroDerivedStats(h).maxMana;
}

function refillMana(g: Game, player: 0 | 1, h: Hero = g.players[player].hero) {
  if (h.troop) return;
  const hasSpire = g.towns.some((t) => t.owner === player && t.buildings.includes("spire"));
  if (hasSpire && (!h.spells || h.spells.length < SPELL_IDS.length)) {
    h.spells = [...SPELL_IDS];
    h.maxMana = Math.max(h.maxMana ?? 0, BUILD_PREVIEW_SPEC.spireBaseMaxMana);
  }
  const cap = maxManaOf(h);
  if (cap > 0) {
    h.mana = cap;
  }
}


export const AUTO_RESOLVE_SPEC = {
  maxSteps: 240,
  killBonus: 10000,
  retalPenaltyWeight: 0.5,
  hazardPenaltyWeight: 1.0,
  overchargePenaltyWeight: 2.5,
  threatBonusWeight: 0.35,
  rangedThreatBonus: 12,
  abilityMinGain: 15,
  abilityKillSwingBonus: 5000,
} as const;

export type AutoResolvePlayerAction =
  | { kind: "strike"; actorIdx: number; targetIdx: number; score: number; kill: boolean }
  | { kind: "ability"; actorIdx: number; targetIdx: number; abilityId: string; score: number; kill: boolean };

export interface AutoResolveSurvivingStack {
  unitId: UnitId;
  name: string;
  count: number;
}

export interface AutoResolvePreview {
  victor: "player" | "enemy" | "retreat" | "unresolved";
  resolved: boolean;
  steps: number;
  turnCount: number;
  playerLosses: CombatSummaryLoss[];
  enemyLosses: CombatSummaryLoss[];
  playerSurviving: AutoResolveSurvivingStack[];
  enemySurviving: AutoResolveSurvivingStack[];
  xpGained: number;
  leveledUp: boolean;
  loot: CombatSummaryLoot;
  gateBreached: boolean;
  flankingBonus: boolean;
  summaryDe: string;
}

/**
 * Deterministische Aktionswahl der Spielerseite im Schnellkampf.
 * Pur, kein RNG, 100 % Parität mit preview() / abilityPreview().
 */
export function autoChoosePlayerAction(state: Game): AutoResolvePlayerAction | null {
  if (state.mode !== "combat" || !state.combat) return null;
  const c = state.combat;
  const att = activeUnit(c);
  if (!att || att.side !== 0 || att.count <= 0) return null;
  const actorIdx = c.units.indexOf(att);
  const foes: Array<{ u: Combatant; i: number }> = [];
  for (let i = 0; i < c.units.length; i++) {
    const u = c.units[i];
    if (u.side === 1 && u.count > 0) foes.push({ u, i });
  }
  if (!foes.length) return null;

  const sp = AUTO_RESOLVE_SPEC;
  let bestStrike: { targetIdx: number; score: number; kill: boolean } | null = null;
  for (const f of foes) {
    const pv = preview(state, f.i);
    const hit = pv?.hit ?? 0;
    const back = pv?.back ?? 0;
    const hazard = pv?.hazardDmg ?? 0;
    const overcharge = pv?.overchargeBurn ?? 0;
    if (pv?.march) {
      // Unerreichbar: nur wenn kein Ziel zu schlagen ist, dann das nächste.
      const score = -100000 - cellDistance(att, f.u);
      if (!bestStrike || score > bestStrike.score) bestStrike = { targetIdx: f.i, score, kill: false };
      continue;
    }
    const totalHp = stackTotalHp(f.u);
    const kill = hit >= totalHp;
    const threat =
      (UNITS[f.u.unitId].ranged ? sp.rangedThreatBonus : 0) +
      UNITS[f.u.unitId].attack * f.u.count * sp.threatBonusWeight;
    const score = Math.round(
      (kill ? sp.killBonus : 0) +
        hit -
        back * sp.retalPenaltyWeight -
        hazard * sp.hazardPenaltyWeight -
        overcharge * sp.overchargePenaltyWeight +
        (kill ? 0 : Math.min(hit, threat)),
    );
    if (!bestStrike || score > bestStrike.score || (score === bestStrike.score && f.i < bestStrike.targetIdx)) {
      bestStrike = { targetIdx: f.i, score, kill };
    }
  }
  if (!bestStrike) return null;

  const ab = UNIT_ABILITIES[att.unitId];
  let bestAbility: { targetIdx: number; abilityId: string; score: number; kill: boolean } | null = null;
  if ((att.abilityCd ?? 0) === 0 && ab && ab.kind !== "self") {
    for (const f of foes) {
      const apv = abilityPreview(state, f.i);
      if (!apv) continue;
      const abHit = apv.hit + (apv.knockback?.impactDmgTarget ?? 0) + (apv.knockback?.fireStepDmg ?? 0);
      const abBack = apv.back ?? 0;
      const abOvercharge = apv.overchargeBurn ?? 0;
      const totalHp = stackTotalHp(f.u);
      const kill = abHit >= totalHp;
      const threat =
        (UNITS[f.u.unitId].ranged ? sp.rangedThreatBonus : 0) +
        UNITS[f.u.unitId].attack * f.u.count * sp.threatBonusWeight;
      const score = Math.round(
        (kill ? sp.killBonus : 0) +
          (kill && !bestStrike.kill ? sp.abilityKillSwingBonus : 0) +
          abHit -
          abBack * sp.retalPenaltyWeight -
          abOvercharge * sp.overchargePenaltyWeight +
          (kill ? 0 : Math.min(abHit, threat)),
      );
      if (!bestAbility || score > bestAbility.score || (score === bestAbility.score && f.i < bestAbility.targetIdx)) {
        bestAbility = { targetIdx: f.i, abilityId: ab.id, score, kill };
      }
    }
  }

  if (bestAbility && bestAbility.score >= bestStrike.score + sp.abilityMinGain) {
    return { kind: "ability", actorIdx, ...bestAbility };
  }
  return { kind: "strike", actorIdx, ...bestStrike };
}

function runAutoResolve(state: Game): { game: Game; steps: number } {
  let g = cloneGame(state);
  let steps = 0;
  for (; steps < AUTO_RESOLVE_SPEC.maxSteps && g.mode === "combat" && g.combat; steps++) {
    const c = g.combat;
    const att = activeUnit(c);
    if (!att) break;
    const prev = g;
    if (att.side === 1) {
      g = aiStrike(g);
    } else {
      const act = autoChoosePlayerAction(g);
      if (!act) break;
      g = act.kind === "ability" ? useUnitAbility(g, act.targetIdx) : attackTarget(g, act.targetIdx);
    }
    if (g === prev) break;
  }
  if (!g.combat && g.lastCombatSummary && g.lastCombatSummary.battleId !== state.lastCombatSummary?.battleId) {
    g.lastCombatSummary = { ...g.lastCombatSummary, quickCombat: true };
  }
  return { game: g, steps };
}

function toSurvivingStacks(army: readonly Stack[]): AutoResolveSurvivingStack[] {
  const out: AutoResolveSurvivingStack[] = [];
  for (const s of army) {
    if (s.count <= 0) continue;
    out.push({ unitId: s.unitId, name: UNITS[s.unitId].name, count: s.count });
  }
  return out;
}

/**
 * Deterministische Schnellkampf-Vorschau (Single Source of Truth für autoResolveCombat).
 * Pur, kein RNG, 100 % Parität: autoResolvePreview(state) === autoResolveCombat(state).
 */
export function autoResolvePreview(state: Game): AutoResolvePreview | null {
  if (state.mode !== "combat" || !state.combat) return null;
  const c0 = state.combat;
  const { game: end, steps } = runAutoResolve(state);
  const summary =
    !end.combat && end.lastCombatSummary && end.lastCombatSummary.battleId !== state.lastCombatSummary?.battleId
      ? end.lastCombatSummary
      : null;

  if (summary) {
    const playerSurviving =
      summary.victor === "player" ? toSurvivingStacks(end.players[state.turn].hero.army) : [];
    let enemyArmyAfter: readonly Stack[] = [];
    if (summary.victor !== "player") {
      if (c0.kind === "hero") enemyArmyAfter = end.players[otherIndex(state.turn)].hero.army;
      else if (c0.kind === "lord") enemyArmyAfter = end.lord?.army ?? [];
      else if (c0.kind === "monster" && c0.monsterIndex != null) enemyArmyAfter = end.monsters[c0.monsterIndex]?.army ?? [];
      else if (c0.kind === "siege") enemyArmyAfter = townAt(end, c0.destX, c0.destY)?.garrison ?? [];
    }
    const enemySurviving = toSurvivingStacks(enemyArmyAfter);
    const roundLabel = summary.turnCount + " " + (summary.turnCount === 1 ? "Runde" : "Runden");
    let summaryDe: string;
    if (summary.victor === "player") {
      if (summary.playerLosses.length === 0) {
        summaryDe = "Klarer Sieg ohne Verluste (" + roundLabel + ").";
      } else {
        const lossStr = summary.playerLosses.map((l) => l.lost + " " + l.name).join(", ");
        summaryDe = "Sieg (" + roundLabel + ") · Verluste: " + lossStr + ".";
      }
    } else if (summary.victor === "enemy") {
      summaryDe = "Niederlage nach " + roundLabel + ".";
    } else {
      summaryDe = "Rückzug nach " + roundLabel + ".";
    }
    return {
      victor: summary.victor,
      resolved: true,
      steps,
      turnCount: summary.turnCount,
      playerLosses: summary.playerLosses.map((l) => ({ ...l })),
      enemyLosses: summary.enemyLosses.map((l) => ({ ...l })),
      playerSurviving,
      enemySurviving,
      xpGained: summary.xpGained,
      leveledUp: summary.leveledUp,
      loot: { ...summary.loot },
      gateBreached: Boolean(summary.gateBreached),
      flankingBonus: Boolean(summary.flankingBonus),
      summaryDe,
    };
  }

  const endCombat = end.combat;
  const initialPlayerArmy = c0.initialPlayerArmy ?? armyOf(c0.units, 0);
  const initialEnemyArmy = c0.initialEnemyArmy ?? armyOf(c0.units, 1);
  const remPlayer = endCombat ? armyOf(endCombat.units, 0) : [];
  const remEnemy = endCombat ? armyOf(endCombat.units, 1) : [];
  const turnCount = Math.max(1, endCombat?.round ?? c0.round);
  return {
    victor: "unresolved",
    resolved: false,
    steps,
    turnCount,
    playerLosses: diffArmyLosses(initialPlayerArmy, remPlayer),
    enemyLosses: diffArmyLosses(initialEnemyArmy, remEnemy),
    playerSurviving: toSurvivingStacks(remPlayer),
    enemySurviving: toSurvivingStacks(remEnemy),
    xpGained: 0,
    leveledUp: false,
    loot: {},
    gateBreached: Boolean(endCombat?.siegeState?.gateBreached ?? c0.siegeState?.gateBreached),
    flankingBonus: Boolean(c0.coopFlankingBonus),
    summaryDe: "Unentschieden nach " + steps + " Zügen.",
  };
}

/**
 * Lagebericht vor dem Angriff: Ausgang des Schnellkampfs, wenn der Held jetzt auf (x, y) zieht.
 * Spielt genau diesen Zug und diesen Kampf an einer Kopie durch. Null, wenn dort kein Kampf beginnt oder das Feld im Nebel liegt.
 */
export function battleOutlookPreview(state: Game, x: number, y: number): AutoResolvePreview | null {
  if (state.mode !== "map" || !inSight(state, x, y)) return null;
  const hostile = monsterAt(state, x, y) >= 0 || heroAt(state, x, y, state.turn) != null || townAt(state, x, y) != null ||
    (state.lord?.alive === true && state.lord.x === x && state.lord.y === y);
  return hostile ? autoResolvePreview(tryMove(state, x, y)) : null;
}

/**
 * Aussicht für den Sturm auf die Festung des Solo-Gegners, auch wenn der Held noch fern ist: Er steht dafür in einer Kopie direkt davor.
 * `growth` rechnet die Verteidiger hoch, falls sie bis zur Ankunft noch mustern. Ohne Zauber gerechnet, also eher vorsichtig.
 * Immer mit demselben Tag: Sonst würfelt ein knapper Kampf jeden Morgen neu, und der Rat kippt ohne Anlass hin und her (P-35).
 */
export function stormOutlook(state: Game, town: Town, growth = 1): AutoResolvePreview | null {
  const side = state.turn;
  const lit = state.terrain.map(() => true);
  const day: Game = { ...state, day: 1, seen: [lit, lit] };
  const spot = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => ({ x: town.x + dx, y: town.y + dy }))
    .find((p) => inMap(p.x, p.y, state.w, state.h) && !blocked(day, p.x, p.y, p, side) && monsterAt(state, p.x, p.y) < 0);
  if (!spot || state.mode !== "map" || state.offer != null || state.event) return null;
  const grow = (army: Stack[]) => army.map((s) => ({ ...s, count: Math.ceil(s.count * growth) }));
  const players = state.players.map((p, i) => ({ ...p, hero: i === side ? { ...p.hero, ...spot, mp: 90 } : { ...p.hero, army: grow(p.hero.army) } })) as Game["players"];
  const near: Game = { ...day, players, towns: state.towns.map((t) => (t === town ? { ...t, garrison: grow(t.garrison ?? []) } : t)) };
  return autoResolvePreview(tryMove(near, town.x, town.y));
}

export function autoResolveCombat(state: Game): Game {
  if (state.mode !== "combat" || !state.combat) return state;
  return runAutoResolve(state).game;
}

/**
 * Aufstellung eines Lagers zu Kampfbeginn: Wie in Heroes III steht es in mehreren Haufen, damit ein einzelner Schlag nicht alles trifft.
 * Gesamtzahl und Macht bleiben gleich. Je nach Feld einer mehr oder weniger, fest nach Ort; der Grad bestimmt die Grundzahl.
 */
export function campFormation(g: Pick<Game, "difficulty">, army: Stack[], x: number, y: number): Stack[] {
  const shift = (((Math.imul(x, 73856093) ^ Math.imul(y, 19349663)) >>> 0) % 3) - 1;
  const goal = Math.min(CAMP_STACKS_MAX, DIFFICULTY_RULES[g.difficulty ?? "kronmark"].campStacks + shift);
  const parts = army.map(() => 1);
  for (let n = army.length; n < goal; n++) {
    let best = -1;
    let bestPower = 0;
    for (let i = 0; i < army.length; i++) {
      if (Math.floor(army[i].count / (parts[i] + 1)) < CAMP_STACK_MIN) continue;
      const each = power([army[i]]) / parts[i];
      if (each > bestPower) { best = i; bestPower = each; }
    }
    if (best < 0) break;
    parts[best]++;
  }
  return army.flatMap((s, i) => Array.from({ length: parts[i] }, (_, k) => ({ ...s, count: Math.floor(s.count / parts[i]) + (k < s.count % parts[i] ? 1 : 0) })));
}

function beginCombat(
  g: Game,
  kind: Combat["kind"],
  enemy: Stack[],
  monsterIndex: number | null,
  destX: number,
  destY: number,
  standX: number,
  standY: number,
) {
  const fieldTerrain = terrainAt(g, destX, destY);
  const terrainInit = fieldTerrain === "road" ? 1 : fieldTerrain === "sand" ? -1 : 0;
  const myHero = g.players[g.turn].hero;
  const myDerived = computeHeroDerivedStats(myHero);
  const foeHero = kind === "hero" ? g.players[otherIndex(g.turn)].hero : null;
  const foeDerived = foeHero ? computeHeroDerivedStats(foeHero) : null;
  if (myDerived.breakpoints.knowledge4 && myDerived.maxMana > 0) {
    myHero.mana = Math.min(myDerived.maxMana, (myHero.mana ?? 0) + 1);
  }
  const units = [
    ...makeCombatants(0, myHero.army, myDerived.initiative),
    ...makeCombatants(1, enemy, foeDerived ? foeDerived.initiative : 0),
  ];
  if (terrainInit !== 0) {
    for (const u of units) u.haste += terrainInit;
  }
  const terrainNote = combatTerrainNote(fieldTerrain);
  const propSeed = (g.seed ^ Math.imul(destX + 1, 73856093) ^ Math.imul(destY + 1, 19349663) ^ Math.imul(g.day, 83492791)) >>> 0;
  const fortressContext = getFortressBattlefieldContext(g, destX, destY, g.turn);
  const oilFields = (fortressContext?.oilFields ?? 0) + (hasExpeditionOath(g, "burning_march") ? 2 : 0);
  // Fässer, Säulen und Pylone gibt es nur noch in Kämpfen aus älteren Spielständen.
  const props: CombatProp[] = [];
  let siegeState: SiegeBattleState | null = null;
  if (kind === "siege") {
    const siegeTown = townAt(g, destX, destY);
    const bastionTier = siegeTown?.economy?.slots
      ? Math.max(0, ...siegeTown.economy.slots.map((s) => (s?.chain === "bastion" ? s.tier : 0)))
      : 0;
    const clampedTier = Math.max(0, Math.min(3, bastionTier));
    const gateMaxHp = SIEGE_GATE_HP_BY_TIER[clampedTier] ?? 120;
    siegeState = {
      isSiege: true,
      fortressName: siegeTown?.name ?? fortressContext?.townName ?? "Kronmark-Festung",
      wallCol: SIEGE_WALL_COL,
      gateRow: SIEGE_GATE_ROW,
      gatePropId: SIEGE_GATE_PROP_ID,
      gateHp: gateMaxHp,
      gateMaxHp,
      gateBreached: false,
      wallCoverPct: SIEGE_WALL_COVER_PCT,
      bastionTier: clampedTier,
    };
    props.push({
      id: SIEGE_GATE_PROP_ID,
      kind: "siege_gate",
      side: 1,
      intact: true,
      x: SIEGE_WALL_COL,
      y: SIEGE_GATE_ROW,
      hp: gateMaxHp,
    });
  }
  const coopFlankingBonus = hasCoopFlankingBonus(g, destX, destY, g.turn);
  const supplied: [boolean, boolean] = [
    isSuppliedAt(g, g.turn, destX, destY),
    kind === "hero" && isSuppliedAt(g, otherIndex(g.turn), destX, destY),
  ];
  const enemyName =
    kind === "monster" && monsterIndex != null
      ? (g.monsters[monsterIndex]?.name ?? "Gegner")
      : kind === "siege"
        ? (siegeState?.fortressName ?? townAt(g, destX, destY)?.name ?? "Festung")
        : kind === "lord"
          ? (g.lord?.name ?? "Fürst Calder")
          : g.players[otherIndex(g.turn)].hero.name;
  let bossState: CalderBossState | null = null;
  if (kind === "lord") {
    const diff = g.difficulty ?? "kronmark";
    const aura = CALDER_BOSS_SPEC.auraByDifficulty[diff];
    const foePow = power(enemy);
    bossState = {
      isBoss: true,
      lordName: enemyName,
      phase: 1,
      enraged: false,
      enrageThresholdPower: Math.max(1, Math.floor(foePow * CALDER_BOSS_SPEC.enrageThresholdPct)),
      auraAttackBonus: aura.attack,
      auraDefenseBonus: aura.defense,
      mana: CALDER_BOSS_SPEC.manaByDifficulty[diff],
      maxMana: CALDER_BOSS_SPEC.manaByDifficulty[diff],
    };
  }
  const startLogLine = siegeState
    ? `Belagerung von ${siegeState.fortressName}: Festungsmauer (Spalte ${siegeState.wallCol + 1}) & Torhaus (${siegeState.gateMaxHp} LP).`
    : bossState
      ? `${bossState.lordName} stellt sich zur Entscheidungsschlacht (Phase I · Aura +${bossState.auraAttackBonus}/+${bossState.auraDefenseBonus}${g.solo && !g.coop ? ` · zähes Ringen: dein Schaden −${Math.round((1 - CALDER_BOSS_SPEC.soloDamageMul[0]) * 100)} %, seiner −${Math.round((1 - CALDER_BOSS_SPEC.soloDamageMul[1]) * 100)} %` : ""}).`
      : terrainNote
        ? `Das Feld ist offen (${terrainNote}).`
        : "Das Feld ist offen.";
  const combatLog = [
    ...(coopFlankingBonus ? ["Flankierende Verbündete (+1 Moral): Partner steht in Gefechtsnähe."] : []),
    ...(supplied[0] ? [`Nachschub (+1 Moral): Eine deiner Minenrouten läuft seit mindestens ${SUPPLY_LINE_MIN_DAYS} Tagen ungestört und führt höchstens ${SUPPLY_LINE_RANGE} Felder entfernt vorbei.`] : []),
    ...(supplied[1] ? ["Der Gegner hat Nachschub (+1 Moral)."] : []),
    ...(fortressContext?.summaryLabels.length
      ? [`Festungs-Einfluss (${fortressContext.townName}): ${fortressContext.summaryLabels.join(" · ")}`]
      : []),
    startLogLine,
  ];
  const basePrize = enemy.reduce((sum, s) => sum + s.count * Math.max(1, Math.round(UNITS[s.unitId].health / 4)), 0);
  g.combat = {
    units,
    order: orderOf(units),
    cursor: 0,
    round: 1,
    terrain: fieldTerrain,
    log: combatLog,
    kind,
    ...(siegeState ? { siegeState } : {}),
    ...(bossState ? { bossState } : {}),
    monsterIndex,
    destX,
    destY,
    standX,
    standY,
    waitPhase: false,
    prize: kind === "lord" ? Math.max(CALDER_BOSS_SPEC.minXpReward, basePrize) : basePrize,
    relicUsed: false,
    guardUsed: false,
    volley: false,
    bannerStrike: false,
    sureLuck: false,
    exposed: null,
    props,
    surfaces: { 0: "none", 1: "none" },
    catalystUsed: { 0: false, 1: false },
    vanguardBlockUsed: { 0: false, 1: false },
    initialFoePower: power(enemy),
    fortressContext,
    enemyName,
    initialPlayerArmy: g.players[g.turn].hero.army.map((s) => ({ ...s })),
    initialEnemyArmy: enemy.map((s) => ({ ...s })),
    coopFlankingBonus,
    supplied,
    ...((myHero.keystones?.includes("pleroma_channel") || foeHero?.keystones?.includes("pleroma_channel"))
      ? {
          psyResonance: {
            0: myHero.keystones?.includes("pleroma_channel") ? 1 : 0,
            1: foeHero?.keystones?.includes("pleroma_channel") ? 1 : 0,
          },
        }
      : {}),
  };
  initCombatGrid(g, g.combat, propSeed, oilFields);
  g.mode = "combat";
  const first = activeUnit(g.combat);
  if (first && first.side === 1) {
    /* AI effect picks it up */
  }
}

export function tryMove(state: Game, tx: number, ty: number): Game {
  if (state.mode !== "map" || state.winner != null) return state;
  if (state.offer != null || state.event) {
    const g = cloneGame(state);
    g.note = state.event ? "Erst die Begegnung." : "Erst die Stufe wählen.";
    return g;
  }
  const g = cloneGame(state);
  const hero = g.players[g.turn].hero;
  if (hero.x === tx && hero.y === ty) {
    const town = townAt(g, tx, ty);
    if (town && town.owner === g.turn) {
      g.mode = "town";
      g.focusTown = town.id;
    } else openSite(g, tx, ty);
    return g;
  }
  const path = findPath(g, tx, ty);
  if (!path || path.length === 0) {
    g.note = diagnoseTileReach(g, tx, ty).labelDe;
    return g;
  }
  const fromX = hero.x;
  const fromY = hero.y;
  const recordMove = () => {
    if (hero.x !== fromX || hero.y !== fromY) {
      g.lastMove = {
        seq: (g.lastMove?.seq ?? 0) + 1,
        side: g.turn,
        from: { x: fromX, y: fromY },
        to: { x: hero.x, y: hero.y },
      };
    }
  };
  const dest = path[path.length - 1];
  const prev = path.length > 1 ? path[path.length - 2] : { x: hero.x, y: hero.y, cost: 0 };
  const mi = monsterAt(g, dest.x, dest.y);
  const foe = heroAt(g, dest.x, dest.y, g.turn);
  const town = townAt(g, dest.x, dest.y);
  const onLord = !!g.lord?.alive && g.lord.x === dest.x && g.lord.y === dest.y;
  const word = mi >= 0 ? null : foe != null ? wordGiven(g, "rival") : onLord ? wordGiven(g, "lord") : town && town.owner !== g.turn && !town.lordHold ? wordGiven(g, town) : null;
  if (word) {
    g.note = word;
    return g;
  }
  hero.mp -= dest.cost;
  if (mi >= 0) {
    hero.x = prev.x;
    hero.y = prev.y;
    recordMove();
    beginCombat(g, "monster", campFormation(g, g.monsters[mi].army, dest.x, dest.y), mi, dest.x, dest.y, prev.x, prev.y);
    pushLog(g, `${g.monsters[mi].name} stellt sich.`);
    return g;
  }
  if (foe != null) {
    if (g.coop) {
      hero.mp += dest.cost;
      g.note = `${g.players[foe].hero.name} ist dein Koop-Partner — kein Angriff möglich.`;
      return g;
    }
    hero.x = prev.x;
    hero.y = prev.y;
    recordMove();
    beginCombat(g, "hero", g.players[foe].hero.army, null, dest.x, dest.y, prev.x, prev.y);
    pushLog(g, `${g.players[foe].hero.name} hält das Feld.`);
    return g;
  }
  if (g.lord?.alive && g.lord.x === dest.x && g.lord.y === dest.y) {
    const friend = !g.coop && ((g.lord.stance === "red" && g.turn === 0) || (g.lord.stance === "blue" && g.turn === 1));
    if (friend) {
      hero.mp += dest.cost;
      g.note = `${g.lord.name} hält den Weg frei.`;
      return g;
    }
    hero.x = prev.x;
    hero.y = prev.y;
    recordMove();
    beginCombat(g, "lord", g.lord.army, null, dest.x, dest.y, prev.x, prev.y);
    pushLog(g, `${g.lord.name} stellt sich ${hero.name} zur Schlacht.`);
    return g;
  }
  if (town && town.lordHold) {
    hero.x = dest.x;
    hero.y = dest.y;
    recordMove();
    town.lordHold = false;
    syncSupplyRoutes(g);
    pushLog(g, `${hero.name} befreit ${town.name}!`);
    if (isWorld(g)) {
      town.owner = g.turn;
      openRegion(g, town, g.turn);
      checkWinner(g);
    } else syncCoopCapitalCountdown(g, false);
    reveal(g, g.turn);
    return g;
  }
  if (town && town.owner !== g.turn && g.coop) {
    hero.mp += dest.cost;
    g.note = `${town.name} gehört deinem Koop-Partner.`;
    return g;
  }
  hero.x = dest.x;
  hero.y = dest.y;
  recordMove();
  if (town && town.owner !== g.turn) {
    // Wer eine freie Stadt angreift, verschreckt die übrigen, je Stadt einmal.
    if (town.owner == null && tieOf(g, town.id).rep > -60) {
      shiftTie(g, town.id, -60 - tieOf(g, town.id).rep);
      shiftOthers(g, town.id, -8);
    }
    const defenders = (town.garrison ?? []).filter((st) => st.count > 0);
    if (defenders.length > 0) {
      hero.x = prev.x;
      hero.y = prev.y;
      recordMove();
      beginCombat(g, "siege", defenders, null, dest.x, dest.y, prev.x, prev.y);
      if (g.combat) g.combat.siegeWall = town.buildings.length >= 2;
      pushLog(g, `Belagerung von ${town.name} beginnt!`);
      return g;
    }
    town.owner = g.turn;
    loseCrew(town);
    pruneInvalidTradeRoutes(g);
    syncSupplyRoutes(g);
    pushLog(g, `${town.name} ist genommen.`);
    openRegion(g, town, g.turn);
    checkWinner(g);
    reveal(g, g.turn);
    return g;
  }
  const evSite = !hero.troop && g.eventSites?.find((ev) => !ev.visited && ev.x === dest.x && ev.y === dest.y);
  if (evSite) {
    evSite.visited = true;
    g.activeMapEvent = evSite.eventId;
    pushLog(g, `Unterwegs-Ereignis: ${MAP_EVENTS[evSite.eventId].title}.`);
  }
  const wand = !hero.troop && g.merchants?.find((m) => merchantOpen(m) && m.x === dest.x && m.y === dest.y);
  if (wand) {
    g.activeMerchantId = wand.id;
    pushLog(g, `Wandernder Händler: ${wand.name} bietet Ausrüstung an.`);
  }
  const mine = mineAt(g, dest.x, dest.y);
  if (mine && (mine.lordHold || mine.owner == null || (!g.coop && mine.owner !== g.turn))) {
    mine.owner = g.turn;
    mine.lordHold = false;
    syncSupplyRoutes(g);
    pushLog(g, `${g.players[g.turn].name} sichert ${labelRes(mine.resource)}.`);
  }
  const ci = g.chests.findIndex((c) => c.x === dest.x && c.y === dest.y);
  if (ci >= 0) {
    const chest = g.chests[ci];
    if (chest.gold) {
      g.players[g.turn].resources.gold += chest.gold;
      pushLog(g, `Truhe: ${chest.gold} Gold.`);
      chest.gold = 0;
    }
    if (chest.art) {
      if (takeArt(g, chest.art)) g.chests.splice(ci, 1);
      else g.note = `${hero.troop ? "Nur ein Held kann es tragen." : "Beutel voll."} ${ARTS[chest.art].name} bleibt in der Truhe.`;
    } else g.chests.splice(ci, 1);
  }
  if (town && town.owner === g.turn) {
    g.mode = "town";
    g.focusTown = town.id;
    refillMana(g, g.turn);
  }
  openSite(g, dest.x, dest.y);
  reveal(g, g.turn);
  return g;
}

/** Öffnet die Begegnung auf dem Feld. Nach „Weitergehen“ genügt ein Klick auf den eigenen Standort. */
function openSite(g: Game, x: number, y: number) {
  const site = g.sites.find((s) => !s.used && s.x === x && s.y === y);
  if (!site) return;
  if (g.players[g.turn].hero.troop) {
    g.note = NEEDS_HERO_NOTE;
    return;
  }
  if (site.kind === "cave" && site !== pendulumCave(g)) {
    g.note = "Hier brennt kein Feuer für dich. Diese Höhle wartet auf einen anderen.";
    return;
  }
  g.event = site.id;
  g.note = site.title;
}

export const OVERWORLD_MOVE_THREAT_SPEC = {
  /** Verhältnis foePower / playerPower <= 0.55: Geringes Risiko. */
  lowMaxRatio: 0.55,
  /** Verhältnis <= 0.95: Mäßiges Risiko. */
  moderateMaxRatio: 0.95,
  /** Verhältnis <= 1.35: Hohes Risiko. */
  highMaxRatio: 1.35,
} as const;

export type OverworldThreatTier = "low" | "moderate" | "high" | "extreme";

export type OverworldMoveKind =
  | "blocked"
  | "move"
  | "enter-town"
  | "liberate-town"
  | "capture-town"
  | "combat"
  | "claim-mine"
  | "loot-chest"
  | "map-event"
  | "site"
  | "merchant";

export interface MovePreviewCombatInfo {
  kind: "monster" | "hero" | "siege" | "lord";
  foeName: string;
  playerPower: number;
  foePower: number;
  powerRatio: number;
  threat: OverworldThreatTier;
  threatLabelDe: string;
  siegeWall: boolean;
  isBoss: boolean;
  coopFlankingBonus: boolean;
}

export interface MovePreviewResult {
  allowed: boolean;
  kind: OverworldMoveKind;
  outcomes: OverworldMoveKind[];
  reasonDe: string | null;
  from: { x: number; y: number };
  to: { x: number; y: number };
  target: { x: number; y: number };
  path: PathNode[];
  mpCost: number;
  mpBefore: number;
  mpAfter: number;
  reach: TileReachDiagnosis;
  nextMode: Mode;
  tilesRevealed: number;
  manaRefilled: number;
  goldDelta: number;
  artGained: ArtId | null;
  artBlockedByFullBag: boolean;
  mineClaimed: ResKey | null;
  townId: number | null;
  townName: string | null;
  mapEventId: MapEventId | null;
  mapEventTitle: string | null;
  siteId: string | null;
  siteTitle: string | null;
  merchantId: string | null;
  merchantName: string | null;
  combat: MovePreviewCombatInfo | null;
  summaryDe: string;
}

function classifyOverworldThreat(playerPower: number, foePower: number): {
  powerRatio: number;
  threat: OverworldThreatTier;
  threatLabelDe: string;
} {
  const powerRatio = Math.round((foePower / Math.max(1, playerPower)) * 100) / 100;
  if (powerRatio <= OVERWORLD_MOVE_THREAT_SPEC.lowMaxRatio) {
    return { powerRatio, threat: "low", threatLabelDe: "Gering" };
  }
  if (powerRatio <= OVERWORLD_MOVE_THREAT_SPEC.moderateMaxRatio) {
    return { powerRatio, threat: "moderate", threatLabelDe: "Mäßig" };
  }
  if (powerRatio <= OVERWORLD_MOVE_THREAT_SPEC.highMaxRatio) {
    return { powerRatio, threat: "high", threatLabelDe: "Hoch" };
  }
  return { powerRatio, threat: "extreme", threatLabelDe: "Tödlich" };
}

/** Deterministische, pure Vorschau für tryMove(state, tx, ty) auf der Weltkarte. Single Source of Truth: simuliert tryMove() auf einer Kopie und garantiert 100 % Parität (movePreview() === tryMove()). */
export function movePreview(state: Game, tx: number, ty: number): MovePreviewResult | null {
  if (state.mode !== "map" || state.winner != null) return null;

  const h0 = state.players[state.turn].hero;
  const from = { x: h0.x, y: h0.y };
  const target = { x: tx, y: ty };
  const mpBefore = h0.mp;
  const reach = diagnoseTileReach(state, tx, ty);

  const makeBlocked = (reasonDe: string, path: PathNode[] = []): MovePreviewResult => ({
    allowed: false,
    kind: "blocked",
    outcomes: [],
    reasonDe,
    from,
    to: from,
    target,
    path,
    mpCost: 0,
    mpBefore,
    mpAfter: mpBefore,
    reach,
    nextMode: state.mode,
    tilesRevealed: 0,
    manaRefilled: 0,
    goldDelta: 0,
    artGained: null,
    artBlockedByFullBag: false,
    mineClaimed: null,
    townId: null,
    townName: null,
    mapEventId: null,
    mapEventTitle: null,
    siteId: null,
    siteTitle: null,
    merchantId: null,
    merchantName: null,
    combat: null,
    summaryDe: reasonDe,
  });

  if (state.offer != null || state.event != null) {
    return makeBlocked(state.event != null ? "Erst die Begegnung." : "Erst die Stufe wählen.");
  }

  if (h0.x === tx && h0.y === ty) {
    const ownTown = townAt(state, tx, ty);
    if (!ownTown || ownTown.owner !== state.turn) {
      return makeBlocked(reach.labelDe);
    }
    const after = tryMove(state, tx, ty);
    return {
      allowed: true,
      kind: "enter-town",
      outcomes: ["enter-town"],
      reasonDe: null,
      from,
      to: from,
      target,
      path: [],
      mpCost: 0,
      mpBefore,
      mpAfter: after.players[state.turn].hero.mp,
      reach,
      nextMode: after.mode,
      tilesRevealed: 0,
      manaRefilled: 0,
      goldDelta: 0,
      artGained: null,
      artBlockedByFullBag: false,
      mineClaimed: null,
      townId: ownTown.id,
      townName: ownTown.name,
      mapEventId: null,
      mapEventTitle: null,
      siteId: null,
      siteTitle: null,
      merchantId: null,
      merchantName: null,
      combat: null,
      summaryDe: `${ownTown.name} betreten.`,
    };
  }

  if (!reach.reachable) {
    return makeBlocked(reach.labelDe);
  }

  const path = findPath(state, tx, ty) ?? [];
  if (path.length === 0) {
    return makeBlocked(reach.labelDe);
  }

  const after = tryMove(state, tx, ty);
  const h1 = after.players[state.turn].hero;
  const moved = h1.x !== h0.x || h1.y !== h0.y;
  const modeChanged = after.mode !== state.mode;
  const mpSpent = mpBefore - h1.mp;

  if (!moved && !modeChanged && mpSpent === 0) {
    return makeBlocked(after.note ?? reach.labelDe, path);
  }

  const dest = path[path.length - 1];
  const to = { x: h1.x, y: h1.y };

  let tilesRevealed = 0;
  const seenBefore = state.seen?.[state.turn];
  const seenAfter = after.seen?.[state.turn];
  if (seenBefore && seenAfter && seenBefore !== seenAfter) {
    for (let i = 0; i < seenAfter.length; i++) {
      if (!seenBefore[i] && seenAfter[i]) tilesRevealed++;
    }
  }

  if (after.mode === "combat" && after.combat) {
    const c = after.combat;
    const playerPower = power(h0.army);
    const foePower = c.initialFoePower ?? power(c.initialEnemyArmy ?? []);
    const { powerRatio, threat, threatLabelDe } = classifyOverworldThreat(playerPower, foePower);
    const foeName = c.enemyName ?? "Gegner";
    const siegeWall = Boolean(c.siegeWall);
    const isBoss = Boolean(c.bossState?.isBoss);
    const coopFlankingBonus = Boolean(c.coopFlankingBonus);
    const siegeTown = c.kind === "siege" ? townAt(state, dest.x, dest.y) : null;

    const summaryDe =
      c.kind === "siege"
        ? `Belagerung von ${foeName}${siegeWall ? " (Mauer)" : ""}: Risiko ${threatLabelDe} (${foePower} gg. ${playerPower}), Marsch -${mpSpent}.`
        : isBoss
          ? `Bosskampf gegen ${foeName}: Risiko ${threatLabelDe} (${foePower} gg. ${playerPower}), Marsch -${mpSpent}.`
          : `Kampf gegen ${foeName}: Risiko ${threatLabelDe} (${foePower} gg. ${playerPower}), Marsch -${mpSpent}.`;

    return {
      allowed: true,
      kind: "combat",
      outcomes: ["combat"],
      reasonDe: null,
      from,
      to,
      target,
      path,
      mpCost: mpSpent,
      mpBefore,
      mpAfter: h1.mp,
      reach,
      nextMode: after.mode,
      tilesRevealed,
      manaRefilled: 0,
      goldDelta: 0,
      artGained: null,
      artBlockedByFullBag: false,
      mineClaimed: null,
      townId: siegeTown?.id ?? null,
      townName: siegeTown?.name ?? null,
      mapEventId: null,
      mapEventTitle: null,
      siteId: null,
      siteTitle: null,
      merchantId: null,
      merchantName: null,
      combat: {
        kind: c.kind,
        foeName,
        playerPower,
        foePower,
        powerRatio,
        threat,
        threatLabelDe,
        siegeWall,
        isBoss,
        coopFlankingBonus,
      },
      summaryDe,
    };
  }

  const townBefore = townAt(state, dest.x, dest.y);
  const townAfter = townAt(after, dest.x, dest.y);

  if (townBefore?.lordHold && !townAfter?.lordHold) {
    return {
      allowed: true,
      kind: "liberate-town",
      outcomes: ["liberate-town"],
      reasonDe: null,
      from,
      to,
      target,
      path,
      mpCost: mpSpent,
      mpBefore,
      mpAfter: h1.mp,
      reach,
      nextMode: after.mode,
      tilesRevealed,
      manaRefilled: 0,
      goldDelta: 0,
      artGained: null,
      artBlockedByFullBag: false,
      mineClaimed: null,
      townId: townBefore.id,
      townName: townBefore.name,
      mapEventId: null,
      mapEventTitle: null,
      siteId: null,
      siteTitle: null,
      merchantId: null,
      merchantName: null,
      combat: null,
      summaryDe: `${townBefore.name} befreien (Marsch -${mpSpent}).`,
    };
  }

  if (townBefore && townBefore.owner !== state.turn && townAfter?.owner === state.turn) {
    return {
      allowed: true,
      kind: "capture-town",
      outcomes: ["capture-town"],
      reasonDe: null,
      from,
      to,
      target,
      path,
      mpCost: mpSpent,
      mpBefore,
      mpAfter: h1.mp,
      reach,
      nextMode: after.mode,
      tilesRevealed,
      manaRefilled: 0,
      goldDelta: 0,
      artGained: null,
      artBlockedByFullBag: false,
      mineClaimed: null,
      townId: townBefore.id,
      townName: townBefore.name,
      mapEventId: null,
      mapEventTitle: null,
      siteId: null,
      siteTitle: null,
      merchantId: null,
      merchantName: null,
      combat: null,
      summaryDe: `${townBefore.name} einnehmen (Marsch -${mpSpent}).`,
    };
  }

  const mineBefore = mineAt(state, dest.x, dest.y);
  const mineAfter = mineAt(after, dest.x, dest.y);
  const mineClaimed: ResKey | null =
    mineBefore &&
    (mineBefore.lordHold || mineBefore.owner !== state.turn) &&
    mineAfter?.owner === state.turn &&
    !mineAfter.lordHold
      ? mineBefore.resource
      : null;

  const goldDelta = after.players[state.turn].resources.gold - state.players[state.turn].resources.gold;
  const chestBefore = state.chests.find((c) => c.x === dest.x && c.y === dest.y) ?? null;
  const chestAfter = after.chests.find((c) => c.x === dest.x && c.y === dest.y) ?? null;
  const artGained: ArtId | null =
    chestBefore?.art && h1.bag.length > h0.bag.length ? chestBefore.art : null;
  const artBlockedByFullBag = Boolean(chestBefore?.art && !artGained && chestAfter?.art === chestBefore.art);

  const mapEventId: MapEventId | null =
    after.activeMapEvent && after.activeMapEvent !== state.activeMapEvent ? after.activeMapEvent : null;
  const mapEventTitle = mapEventId ? MAP_EVENTS[mapEventId].title : null;

  const merchantId: string | null =
    after.activeMerchantId && after.activeMerchantId !== state.activeMerchantId ? after.activeMerchantId : null;
  const merchantName = merchantId ? (after.merchants?.find((m) => m.id === merchantId)?.name ?? null) : null;

  const siteId: string | null = after.event != null && after.event !== state.event ? after.event : null;
  const siteTitle = siteId != null ? (after.sites.find((s) => s.id === siteId)?.title ?? null) : null;

  const enteredTown =
    after.mode === "town" && after.focusTown != null
      ? (after.towns.find((t) => t.id === after.focusTown) ?? null)
      : null;
  const manaRefilled = enteredTown ? Math.max(0, (h1.mana ?? 0) - (h0.mana ?? 0)) : 0;

  const outcomes: OverworldMoveKind[] = [];
  if (enteredTown) outcomes.push("enter-town");
  if (siteId != null) outcomes.push("site");
  if (mapEventId != null) outcomes.push("map-event");
  if (merchantId != null) outcomes.push("merchant");
  if (mineClaimed != null) outcomes.push("claim-mine");
  if (goldDelta > 0 || artGained != null || artBlockedByFullBag) outcomes.push("loot-chest");
  if (outcomes.length === 0) outcomes.push("move");

  const kind = outcomes[0];
  const parts: string[] = [];
  if (enteredTown) {
    parts.push(
      manaRefilled > 0
        ? `${enteredTown.name} betreten (+${manaRefilled} Mana)`
        : `${enteredTown.name} betreten`,
    );
  }
  if (siteTitle) parts.push(`Stätte: ${siteTitle}`);
  if (mapEventTitle) parts.push(`Ereignis: ${mapEventTitle}`);
  if (merchantName) parts.push(`Händler: ${merchantName}`);
  if (mineClaimed) parts.push(`${labelRes(mineClaimed)}-Mine sichern`);
  if (goldDelta > 0) parts.push(`+${goldDelta} Gold`);
  if (artGained) parts.push(`Relikt: ${ARTS[artGained].name}`);
  if (artBlockedByFullBag && chestBefore?.art) {
    parts.push(`Beutel voll (${ARTS[chestBefore.art].name} bleibt)`);
  }

  const summaryDe =
    parts.length > 0
      ? `${parts.join(" · ")} (Marsch -${mpSpent}).`
      : tilesRevealed > 0
        ? `Marsch -${mpSpent} (übrig ${h1.mp}, +${tilesRevealed} Felder aufgedeckt).`
        : `Marsch -${mpSpent} (übrig ${h1.mp}).`;

  return {
    allowed: true,
    kind,
    outcomes,
    reasonDe: null,
    from,
    to,
    target,
    path,
    mpCost: mpSpent,
    mpBefore,
    mpAfter: h1.mp,
    reach,
    nextMode: after.mode,
    tilesRevealed,
    manaRefilled,
    goldDelta,
    artGained,
    artBlockedByFullBag,
    mineClaimed,
    townId: enteredTown?.id ?? null,
    townName: enteredTown?.name ?? null,
    mapEventId,
    mapEventTitle,
    siteId,
    siteTitle,
    merchantId,
    merchantName,
    combat: null,
    summaryDe,
  };
}

function growthOf(town: Town, id: UnitId) {
  const base = UNITS[id].growth;
  return town.buildings.includes("citadel") ? Math.ceil(base * BUILD_PREVIEW_SPEC.citadelGrowthMul) : base;
}

function paintSight(seen: boolean[], w: number, h: number, cx: number, cy: number, radius: number) {
  const y0 = Math.max(0, cy - radius);
  const y1 = Math.min(h - 1, cy + radius);
  const x0 = Math.max(0, cx - radius);
  const x1 = Math.min(w - 1, cx + radius);
  for (let y = y0; y <= y1; y++) {
    const row = y * w;
    for (let x = x0; x <= x1; x++) {
      seen[row + x] = true;
    }
  }
}

function hasUnseenInRadius(seen: boolean[], w: number, h: number, cx: number, cy: number, radius: number): boolean {
  const y0 = Math.max(0, cy - radius);
  const y1 = Math.min(h - 1, cy + radius);
  const x0 = Math.max(0, cx - radius);
  const x1 = Math.min(w - 1, cx + radius);
  for (let y = y0; y <= y1; y++) {
    const row = y * w;
    for (let x = x0; x <= x1; x++) {
      if (!seen[row + x]) return true;
    }
  }
  return false;
}

export function heroSight(g: Game, player: 0 | 1) {
  return partySight(g, g.players[player].hero);
}

/** Obergrenze für partySight: 5 Felder, höchstens 3 durch Spähkunst, 3 durch Ausrüstung, mit Reserve. */
const SIGHT_MAX = 16;

function partySight(g: Game, h: Hero) {
  const radius = terrainAt(g, h.x, h.y) === "forest" ? 3 : 5;
  // Eine Rotte hat weder Fertigkeiten noch Ausrüstung.
  return h.troop ? radius : radius + computeHeroDerivedStats(h).sightBonus;
}

function townSight(town: Town) {
  return town.buildings.includes("watch") ? BUILD_PREVIEW_SPEC.watchSightRadius : BUILD_PREVIEW_SPEC.baseTownSightRadius;
}

function paintSightFor(g: Game, player: 0 | 1, cx: number, cy: number, radius: number) {
  if (!g.seen?.[player]) return;
  if (g.coop) {
    const shared = g.seen[0].slice();
    paintSight(shared, g.w, g.h, cx, cy, radius);
    g.seen = [shared, shared];
    return;
  }
  const copy = g.seen[player].slice();
  paintSight(copy, g.w, g.h, cx, cy, radius);
  g.seen = player === 0 ? [copy, g.seen[1]] : [g.seen[0], copy];
}

/** Weltkarte: Mit der Stadt öffnet sich ihr Umland. */
function openRegion(g: Game, town: Town, player: 0 | 1) {
  if (!isWorld(g)) return;
  paintSightFor(g, player, town.x, town.y, WORLD_REVEAL);
  pushLog(g, `Das Umland von ${town.name} liegt offen. Du hältst ${heldCities(g, player).length} von ${WORLD_GOAL} Städten.`);
}

/** Weltkarte, Wochenbeginn: Freie Städte mustern, und Nebelwehr schließt sich nach und nach die nächsten an. */
function stepWorldWeek(g: Game): void {
  if (!isWorld(g)) return;
  const free = g.towns.filter((t) => t.owner == null);
  const rate = DIFFICULTY_RULES[g.difficulty ?? "kronmark"].campGrowth;
  if (g.day <= GROWTH_LAST_DAY) for (const t of free) t.garrison = (t.garrison ?? []).map((s) => ({ ...s, count: s.count + Math.ceil(s.count * rate) }));
  const seat = g.towns.find((t) => t.id === 1)!;
  if (g.day < WORLD_RIVAL_DAY || (g.day - WORLD_RIVAL_DAY) % 14 !== 0 || seat.owner !== 1 || seat.lordHold) return;
  const prey = free.filter((t) => tieOf(g, t.id).rep < FRIENDLY).sort((a, b) => manhattan(a, seat) - manhattan(b, seat) || a.id - b.id)[0];
  if (!prey) return;
  prey.owner = 1;
  dropBrokenTrade(g);
  const text = `${prey.name} beugt sich ${seat.name}. ${g.players[1].name} hält jetzt ${heldCities(g, 1).length} Städte.`;
  pushLog(g, text);
  pushWorldTicker(g, { day: g.day, category: "calder", speaker: seat.name, text, targetPos: { x: prey.x, y: prey.y } });
}

export function reveal(g: Game, player: 0 | 1) {
  if (!g.seen?.[player]) return;
  if (g.coop) {
    const cur = g.seen[0];
    let dirty = false;
    for (const side of [0, 1] as const) {
      const h = g.players[side].hero;
      if (hasUnseenInRadius(cur, g.w, g.h, h.x, h.y, heroSight(g, side))) {
        dirty = true;
        break;
      }
      for (const town of g.towns) {
        if (town.owner === side && hasUnseenInRadius(cur, g.w, g.h, town.x, town.y, townSight(town))) {
          dirty = true;
          break;
        }
      }
      if (dirty) break;
    }
    if (!dirty) {
      if (g.seen[1] !== cur) g.seen = [cur, cur];
      return;
    }
    const shared = cur.slice();
    for (const side of [0, 1] as const) {
      const h = g.players[side].hero;
      paintSight(shared, g.w, g.h, h.x, h.y, heroSight(g, side));
      for (const town of g.towns) {
        if (town.owner === side) paintSight(shared, g.w, g.h, town.x, town.y, townSight(town));
      }
    }
    g.seen = [shared, shared];
    return;
  }
  const cur = g.seen[player];
  const h = g.players[player].hero;
  const hSight = heroSight(g, player);
  const own = g.towns.filter((t) => t.owner === player);
  const others = g.players[player].reserve ?? [];
  const dirty =
    hasUnseenInRadius(cur, g.w, g.h, h.x, h.y, hSight) ||
    others.some((o) => hasUnseenInRadius(cur, g.w, g.h, o.x, o.y, partySight(g, o))) ||
    own.some((town) => hasUnseenInRadius(cur, g.w, g.h, town.x, town.y, townSight(town)));
  if (!dirty) return;
  const copy = cur.slice();
  paintSight(copy, g.w, g.h, h.x, h.y, hSight);
  for (const o of others) paintSight(copy, g.w, g.h, o.x, o.y, partySight(g, o));
  for (const town of own) paintSight(copy, g.w, g.h, town.x, town.y, townSight(town));
  g.seen = player === 0 ? [copy, g.seen[1]] : [g.seen[0], copy];
}

export function explored(g: Game, x: number, y: number) {
  if (!inMap(x, y, g.w, g.h)) return false;
  return !!g.seen?.[g.turn]?.[idx(x, y, g.w)];
}

export function inSight(g: Game, x: number, y: number) {
  return inSightOf(g, x, y, g.turn);
}

function inSightOf(g: Game, x: number, y: number, viewer: 0 | 1) {
  const sides: readonly (0 | 1)[] = g.coop ? [0, 1] : [viewer];
  for (const side of sides) {
    for (const h of partiesOf(g.players[side])) {
      // Läuft je Bild für hunderte Felder: erst der billige Abstand, weiter als SIGHT_MAX sieht kein Heer.
      const d = Math.max(Math.abs(x - h.x), Math.abs(y - h.y));
      if (d <= SIGHT_MAX && d <= partySight(g, h)) return true;
    }
    for (const town of g.towns) {
      if (town.owner === side && Math.max(Math.abs(x - town.x), Math.abs(y - town.y)) <= townSight(town)) return true;
    }
  }
  return false;
}

/** Alles, wovon inSight abhängt: gleicher Schlüssel, gleiche Sicht. */
export function sightKey(g: Game): string {
  const sides: readonly (0 | 1)[] = g.coop ? [0, 1] : [g.turn];
  return sides.map((side) => {
    return `${side}:${partiesOf(g.players[side]).map((h) => `${h.x},${h.y},${partySight(g, h)}`).join("/")}${g.towns.filter((t) => t.owner === side).map((t) => `|${t.x},${t.y},${townSight(t)}`).join("")}`;
  }).join(";");
}

export function labelRes(r: ResKey) {
  if (r === "gold") return "eine Goldgrube";
  if (r === "wood") return "ein Sägewerk";
  if (r === "ore") return "eine Erzgrube";
  if (r === "crystal") return "eine Kristallader";
  return "eine Edelsteingrube";
}

const NEEDS_HERO_NOTE = "Eine Rotte ohne Held lässt diesen Ort unberührt. Schick einen Helden.";

function takeArt(g: Game, art: ArtId) {
  if (g.players[g.turn].hero.troop) return false;
  const bag = g.players[g.turn].hero.bag;
  if (bag.length >= BAG_MAX) return false;
  bag.push(art);
  pushLog(g, `${ARTS[art].name} liegt im Beutel.`);
  return true;
}

function trophyOf(name: string, x: number): ArtId | null {
  if (name.includes("Wyrm")) {
    const wyrmPool: ArtId[] = ["sword", "clover", "warhammer", "ash_cloak"];
    return wyrmPool[Math.abs(x) % wyrmPool.length];
  }
  if (name.includes("Oger")) return Math.abs(x) % 2 === 0 ? "mace" : "runeplate";
  if (name.includes("Wegelager")) return Math.abs(x) % 2 === 0 ? "ledger" : "storm_banner";
  if (name.includes("Strauch")) return "helm";
  if (name === PENDULUM.foe) return "pendulum";
  return null;
}

function grantTrophy(g: Game, name: string, x: number, y: number): ArtId | null {
  const art = trophyOf(name, x);
  if (!art) return null;
  if (takeArt(g, art)) return art;
  if (!g.chests.some((c) => c.x === x && c.y === y)) {
    g.chests.push({ x, y, gold: 0, art });
    g.note = `${g.players[g.turn].hero.troop ? "Nur ein Held kann es tragen." : "Beutel voll."} ${ARTS[art].name} bleibt liegen.`;
  }
  return art;
}

function retune(g: Game, before: number, sight: boolean) {
  const h = g.players[g.turn].hero;
  h.mp = Math.max(0, h.mp + moveOf(h) - before);
  if (sight) { reveal(g, g.turn); checkExplorationMilestones(g, g.turn); }
}

export interface EquipPreviewDelta {
  attack: number;
  defense: number;
  maxMana: number;
  manaRegen: number;
  spellPowerPct: number;
  march: number;
  morale: number;
  initiative: number;
  sightBonus: number;
}

export interface EquipPreviewResult {
  bagIndex: number;
  artId: ArtId;
  slot: SlotId;
  replacedArtId: ArtId | null;
  before: HeroDerivedStats;
  after: HeroDerivedStats;
  delta: EquipPreviewDelta;
  setsActivated: GearSetId[];
  setsDeactivated: GearSetId[];
}

function diffDerivedStats(before: HeroDerivedStats, after: HeroDerivedStats): EquipPreviewDelta {
  return {
    attack: after.attack - before.attack,
    defense: after.defense - before.defense,
    maxMana: after.maxMana - before.maxMana,
    manaRegen: after.manaRegen - before.manaRegen,
    spellPowerPct: after.spellPowerPct - before.spellPowerPct,
    march: after.march - before.march,
    morale: after.morale - before.morale,
    initiative: after.initiative - before.initiative,
    sightBonus: after.sightBonus - before.sightBonus,
  };
}

export function equipPreview(state: Game, bagIndex: number): EquipPreviewResult | null {
  const h = state.players[state.turn]?.hero;
  if (!h) return null;
  const art = h.bag[bagIndex];
  if (!art) return null;
  const slot = ARTS[art].slot;
  const replacedArtId = h.worn[slot] ?? null;
  const before = computeHeroDerivedStats(h);
  const simHero: Hero = { ...h, worn: { ...h.worn, [slot]: art } };
  const after = computeHeroDerivedStats(simHero);
  return {
    bagIndex,
    artId: art,
    slot,
    replacedArtId,
    before,
    after,
    delta: diffDerivedStats(before, after),
    setsActivated: after.activeSets.filter((s) => !before.activeSets.includes(s)),
    setsDeactivated: before.activeSets.filter((s) => !after.activeSets.includes(s)),
  };
}

export function unequipPreview(state: Game, slot: SlotId): EquipPreviewResult | null {
  const h = state.players[state.turn]?.hero;
  if (!h) return null;
  const art = h.worn[slot];
  if (!art) return null;
  const before = computeHeroDerivedStats(h);
  const nextWorn = { ...h.worn };
  delete nextWorn[slot];
  const simHero: Hero = { ...h, worn: nextWorn };
  const after = computeHeroDerivedStats(simHero);
  return {
    bagIndex: -1,
    artId: art,
    slot,
    replacedArtId: art,
    before,
    after,
    delta: diffDerivedStats(before, after),
    setsActivated: after.activeSets.filter((s) => !before.activeSets.includes(s)),
    setsDeactivated: before.activeSets.filter((s) => !after.activeSets.includes(s)),
  };
}

export function equipItem(state: Game, index: number): Game {
  if (state.mode === "combat" || state.mode === "handoff" || state.mode === "title" || state.mode === "victory") return state;
  const g = cloneGame(state);
  const h = g.players[g.turn].hero;
  const art = h.bag[index];
  if (!art) return state;
  const slot = ARTS[art].slot;
  const before = moveOf(h);
  const prev = h.worn[slot];
  const saw = h.worn.relic === "glass" || art === "glass" || prev === "glass" || art === "boots" || prev === "boots";
  h.worn[slot] = art;
  h.bag.splice(index, 1);
  if (prev) h.bag.splice(index, 0, prev);
  retune(g, before, saw);
  pushLog(g, `${ARTS[art].name} angelegt.`);
  return g;
}

export function unequipItem(state: Game, slot: SlotId): Game {
  if (state.mode === "combat" || state.mode === "handoff" || state.mode === "title" || state.mode === "victory") return state;
  const g = cloneGame(state);
  const h = g.players[g.turn].hero;
  const art = h.worn[slot];
  if (!art) return state;
  if (h.bag.length >= BAG_MAX) {
    g.note = "Der Beutel ist voll.";
    return g;
  }
  const before = moveOf(h);
  delete h.worn[slot];
  h.bag.push(art);
  retune(g, before, art === "glass" || art === "boots");
  pushLog(g, `${ARTS[art].name} abgelegt.`);
  return g;
}

export function dropItem(state: Game, bagIndex: number | null, slot: SlotId | null): Game {
  if (state.mode !== "map") return state;
  const g = cloneGame(state);
  const h = g.players[g.turn].hero;
  if (g.chests.some((c) => c.x === h.x && c.y === h.y)) {
    g.note = "Hier liegt schon etwas.";
    return g;
  }
  let art: ArtId | undefined;
  const before = moveOf(h);
  if (bagIndex != null) {
    art = h.bag[bagIndex];
    if (!art) return state;
    h.bag.splice(bagIndex, 1);
  } else if (slot) {
    art = h.worn[slot];
    if (!art) return state;
    delete h.worn[slot];
  }
  if (!art) return state;
  g.chests.push({ x: h.x, y: h.y, gold: 0, art });
  retune(g, before, art === "glass");
  pushLog(g, `${ARTS[art].name} liegt auf dem Feld.`);
  return g;
}

export function openTown(state: Game, townId?: number): Game {
  // Aus einer Stadt heraus geht es nur gezielt in die nächste.
  if ((state.mode !== "map" && !(state.mode === "town" && townId != null)) || state.offer != null) return state;
  const g = cloneGame(state);
  const hero = g.players[g.turn].hero;
  // GB-91: Eigene Stadt auch oeffnen, wenn der Held weit weg ist (Fern-Stadtbau).
  const town =
    (townId != null ? g.towns.find((t) => t.id === townId && t.owner === g.turn) : undefined) ??
    g.towns.find((t) => t.owner === g.turn && manhattan(t, hero) <= 1) ??
    g.towns.find((t) => t.owner === g.turn) ??
    null;
  if (!town) {
    g.note = "Keine eigene Stadt.";
    return g;
  }
  g.mode = "town";
  g.focusTown = town.id;
  if (nearTown(g, town)) refillMana(g, g.turn);
  return g;
}

/** Weltkarte: Der Held reist von einer eigenen Stadt in die andere. Kostet den Rest des Tages, mindestens den halben Marsch. Null heißt: geht. */
export function travelBlock(g: Game, townId: number): string | null {
  const hero = g.players[g.turn].hero;
  const own = heldCities(g, g.turn);
  const from = own.find((t) => nearTown(g, t));
  const to = own.find((t) => t.id === townId);
  if (!isWorld(g) || g.mode !== "town" || !to || from === to) return "Dorthin führt keine Reise.";
  if (!from) return "Dein Held ist unterwegs";
  if (hero.mp * 2 < moveOf(hero)) return "Heute zu wenig Marsch übrig";
  if (g.lord?.alive && (manhattan(g.lord, to) <= 1 || manhattan(g.lord, from) <= 1)) return `${g.lord.name} sperrt das Tor`;
  return null;
}

export function travelTo(state: Game, townId: number): Game {
  if (travelBlock(state, townId)) return state;
  const g = cloneGame(state);
  const hero = g.players[g.turn].hero;
  const to = g.towns.find((t) => t.id === townId)!;
  hero.x = to.x;
  hero.y = to.y;
  hero.mp = 0;
  g.focusTown = to.id;
  refillMana(g, g.turn);
  reveal(g, g.turn);
  pushLog(g, `${hero.name} reist mit dem Heer nach ${to.name}.`);
  return g;
}

export function closeTown(state: Game): Game {
  if (state.mode !== "town") return state;
  const g = cloneGame(state);
  g.mode = "map";
  g.focusTown = null;
  return g;
}

export const HERO_BASE_START_MANA = 20;
export const HERO_BASE_START_SPELLS: readonly SpellId[] = ["bolt", "haste", "ward"];

export const BUILD_PREVIEW_SPEC = {
  minDiscountedCost: 1,
  spireHeroAttackBonus: 2,
  spireBaseMaxMana: 24,
  watchSightRadius: 4,
  baseTownSightRadius: 2,
  citadelGrowthMul: 1.5,
} as const;

export type BuildPreviewStatus =
  | "ready"
  | "already_built"
  | "built_today"
  | "missing_requires"
  | "cannot_afford";

export interface BuildPreviewResult {
  allowed: boolean;
  status: BuildPreviewStatus;
  reasonDe: string | null;
  townId: number;
  townName: string;
  buildingId: BuildingId;
  buildingName: string;
  baseCost: Partial<Record<ResKey, number>>;
  effectiveCost: Partial<Record<ResKey, number>>;
  discountPct: number;
  missingRequires: BuildingId[];
  missingResources: Partial<Record<ResKey, number>>;
  resourcesAfter: Record<ResKey, number>;
  incomeBefore: Record<ResKey, number>;
  incomeAfter: Record<ResKey, number>;
  incomeDelta: Record<ResKey, number>;
  recruitsUnit: UnitId | null;
  immediatePoolAdded: number;
  weeklyGrowthDelta: Partial<Record<UnitId, number>>;
  heroAttackDelta: number;
  maxManaDelta: number;
  manaAfter: number;
  unlocksSpellbook: boolean;
  researchRateDelta: number;
  sightRadiusDelta: number;
  tilesRevealed: number;
  unlocksBuildings: BuildingId[];
  unlocksMarketTrade: boolean;
  bagLimitDelta: number;
  supplyRoutesUpgraded: number;
  summaryDe: string;
}

export function effectiveBuildingCost(
  g: Game,
  id: BuildingId,
  player: 0 | 1 = g.turn,
): Partial<Record<ResKey, number>> {
  const def = buildingById(id);
  const tbBuild = getTechBonuses(g, player);
  if (tbBuild.buildDiscountPct <= 0) return { ...def.cost };
  const out: Partial<Record<ResKey, number>> = {};
  for (const [k, v] of Object.entries(def.cost) as Array<[ResKey, number]>) {
    out[k] = Math.max(
      BUILD_PREVIEW_SPEC.minDiscountedCost,
      Math.floor(v * (1 - tbBuild.buildDiscountPct)),
    );
  }
  return out;
}

/** Deterministische, pure Vorschau für build(state, id) in der 3D-Festung. Single Source of Truth: simuliert build() auf einer Kopie und garantiert 100 % Parität (buildPreview() === build()). */
export function buildPreview(state: Game, id: BuildingId): BuildPreviewResult | null {
  if (state.mode !== "town" || state.focusTown == null || state.winner != null) return null;
  const town = state.towns.find((t) => t.id === state.focusTown);
  // GB-91: Bauvorschau haengt nicht mehr an der Heldennaehe.
  if (!town || town.owner !== state.turn) return null;
  const def = BUILDINGS.find((b) => b.id === id);
  if (!def) return null;

  const side = state.turn;
  const res = state.players[side].resources;
  const baseCost: Partial<Record<ResKey, number>> = { ...def.cost };
  const discountPct = getTechBonuses(state, side).buildDiscountPct;
  const effectiveCost = effectiveBuildingCost(state, id, side);
  const missingRequires = def.requires.filter((r) => !town.buildings.includes(r));
  const missingResources: Partial<Record<ResKey, number>> = {};
  for (const [k, v] of Object.entries(effectiveCost) as Array<[ResKey, number]>) {
    const have = res[k] ?? 0;
    if (have < v) missingResources[k] = v - have;
  }
  const incomeBefore = incomeOf(state, side);

  let status: BuildPreviewStatus = "ready";
  let reasonDe: string | null = null;
  if (town.buildings.includes(id)) {
    status = "already_built";
    reasonDe = "Steht bereits.";
  } else if (town.builtToday) {
    status = "built_today";
    reasonDe = crewNote(state, town);
  } else if (missingRequires.length > 0) {
    status = "missing_requires";
    reasonDe = "Dafür fehlt ein Vorgängerbau.";
  } else if (!canPay(res, effectiveCost)) {
    status = "cannot_afford";
    reasonDe = "Die Kasse reicht nicht.";
  }

  if (status !== "ready") {
    let summaryDe = `${def.name}: ${reasonDe}`;
    if (status === "missing_requires") {
      summaryDe = `${def.name}: Benötigt ${missingRequires.map((r) => buildingById(r).name).join(", ")}.`;
    } else if (status === "cannot_afford") {
      const missStr = (Object.entries(missingResources) as Array<[ResKey, number]>)
        .map(([k, v]) => `${v} ${RES_LABEL[k]}`)
        .join(", ");
      summaryDe = `${def.name}: Fehlt ${missStr}.`;
    }
    return {
      allowed: false,
      status,
      reasonDe,
      townId: town.id,
      townName: town.name,
      buildingId: id,
      buildingName: def.name,
      baseCost,
      effectiveCost,
      discountPct,
      missingRequires,
      missingResources,
      resourcesAfter: { ...res },
      incomeBefore,
      incomeAfter: { ...incomeBefore },
      incomeDelta: blankRes(),
      recruitsUnit: def.recruits ?? null,
      immediatePoolAdded: 0,
      weeklyGrowthDelta: {},
      heroAttackDelta: 0,
      maxManaDelta: 0,
      manaAfter: state.players[side].hero.mana ?? 0,
      unlocksSpellbook: false,
      researchRateDelta: 0,
      sightRadiusDelta: 0,
      tilesRevealed: 0,
      unlocksBuildings: [],
      unlocksMarketTrade: false,
      bagLimitDelta: 0,
      supplyRoutesUpgraded: 0,
      summaryDe,
    };
  }

  const after = build(state, id);
  const afterTown = after.towns.find((t) => t.id === town.id)!;
  const pb = state.players[side];
  const pa = after.players[side];
  const incomeAfter = incomeOf(after, side);
  const incomeDelta: Record<ResKey, number> = {
    gold: incomeAfter.gold - incomeBefore.gold,
    wood: incomeAfter.wood - incomeBefore.wood,
    ore: incomeAfter.ore - incomeBefore.ore,
    crystal: incomeAfter.crystal - incomeBefore.crystal,
    gems: incomeAfter.gems - incomeBefore.gems,
  };

  const recruitsUnit = def.recruits ?? null;
  const immediatePoolAdded = recruitsUnit
    ? (afterTown.pool[recruitsUnit] ?? 0) - (town.pool[recruitsUnit] ?? 0)
    : 0;
  const weeklyGrowthDelta: Partial<Record<UnitId, number>> = {};
  for (const b of BUILDINGS) {
    if (!b.recruits) continue;
    const gBefore = town.buildings.includes(b.id) ? growthOf(town, b.recruits) : 0;
    const gAfter = afterTown.buildings.includes(b.id) ? growthOf(afterTown, b.recruits) : 0;
    if (gAfter - gBefore > 0) weeklyGrowthDelta[b.recruits] = gAfter - gBefore;
  }

  const heroAttackDelta = pa.hero.attack - pb.hero.attack;
  const maxManaDelta = maxManaOf(pa.hero) - maxManaOf(pb.hero);
  const manaAfter = pa.hero.mana ?? 0;
  const unlocksSpellbook = (pb.hero.spells?.length ?? 0) < SPELL_IDS.length && (pa.hero.spells?.length ?? 0) === SPELL_IDS.length;
  const researchRateDelta = researchRateOf(after, side) - researchRateOf(state, side);
  const sightRadiusDelta = townSight(afterTown) - townSight(town);

  let tilesRevealed = 0;
  const seenBefore = state.seen?.[side];
  const seenAfter = after.seen?.[side];
  if (seenBefore && seenAfter && seenBefore.length === seenAfter.length) {
    for (let i = 0; i < seenAfter.length; i++) {
      if (!seenBefore[i] && seenAfter[i]) tilesRevealed++;
    }
  }

  const unlocksBuildings = BUILDINGS.filter(
    (b) =>
      b.id !== id &&
      !town.buildings.includes(b.id) &&
      b.requires.includes(id) &&
      b.requires.every((r) => afterTown.buildings.includes(r)),
  ).map((b) => b.id);
  const unlocksMarketTrade = id === "market";
  const bagLimitDelta = bagLimitOf(after, side) - bagLimitOf(state, side);

  let supplyRoutesUpgraded = 0;
  if (state.supplyRoutes?.length && after.supplyRoutes?.length) {
    const beforeTierByKey = new Map<string, number>();
    for (const r of state.supplyRoutes) {
      if (r.owner === side) beforeTierByKey.set(`${r.mineX},${r.mineY}`, r.tier);
    }
    for (const r of after.supplyRoutes) {
      if (r.owner !== side) continue;
      const prevTier = beforeTierByKey.get(`${r.mineX},${r.mineY}`);
      if (prevTier != null && r.tier > prevTier) supplyRoutesUpgraded++;
    }
  }

  const parts: string[] = [];
  for (const k of ["gold", "wood", "ore", "crystal", "gems"] as const) {
    if (incomeDelta[k] > 0) parts.push(`+${incomeDelta[k]} ${RES_LABEL[k]}/Tag`);
  }
  if (recruitsUnit && immediatePoolAdded > 0) {
    parts.push(`+${immediatePoolAdded} ${UNITS[recruitsUnit].name} sofort`);
  } else if (Object.keys(weeklyGrowthDelta).length > 0) {
    parts.push("Wochenwuchs +50 %");
  }
  if (heroAttackDelta > 0) parts.push(`+${heroAttackDelta} Angriff`);
  if (unlocksSpellbook) parts.push(`Zauberbuch (${maxManaOf(pa.hero)} Mana)`);
  if (researchRateDelta > 0) parts.push(`+${researchRateDelta} Forschung/Tag`);
  if (sightRadiusDelta > 0) {
    parts.push(
      tilesRevealed > 0
        ? `+${sightRadiusDelta} Sicht (${tilesRevealed} Felder)`
        : `+${sightRadiusDelta} Sicht`,
    );
  }
  if (unlocksMarketTrade) parts.push("Markthandel frei");
  if (bagLimitDelta > 0) parts.push(`+${bagLimitDelta} Beutelplätze`);
  if (supplyRoutesUpgraded > 0) {
    parts.push(
      supplyRoutesUpgraded === 1
        ? "1 Versorgungsroute aufgewertet"
        : `${supplyRoutesUpgraded} Versorgungsrouten aufgewertet`,
    );
  }
  if (unlocksBuildings.length > 0) {
    parts.push(`schaltet ${unlocksBuildings.map((b) => buildingById(b).name).join(", ")} frei`);
  }
  const summaryDe =
    parts.length > 0 ? `${def.name}: ${parts.join(" · ")}` : `${def.name}: ${def.blurb}`;

  return {
    allowed: true,
    status: "ready",
    reasonDe: null,
    townId: town.id,
    townName: town.name,
    buildingId: id,
    buildingName: def.name,
    baseCost,
    effectiveCost,
    discountPct,
    missingRequires: [],
    missingResources: {},
    resourcesAfter: { ...pa.resources },
    incomeBefore,
    incomeAfter,
    incomeDelta,
    recruitsUnit,
    immediatePoolAdded,
    weeklyGrowthDelta,
    heroAttackDelta,
    maxManaDelta,
    manaAfter,
    unlocksSpellbook,
    researchRateDelta,
    sightRadiusDelta,
    tilesRevealed,
    unlocksBuildings,
    unlocksMarketTrade,
    bagLimitDelta,
    supplyRoutesUpgraded,
    summaryDe,
  };
}

export function build(state: Game, id: BuildingId): Game {
  if (state.mode !== "town" || state.focusTown == null || state.winner != null) return state;
  const g = cloneGame(state);
  const town = g.towns.find((t) => t.id === g.focusTown);
  if (!town || town.owner !== g.turn) return state;
  // GB-91: Bauen in jeder eigenen Stadt, unabhaengig von der Heldenposition.
  if (town.buildings.includes(id) || (id === "tavern" && !canSplitUp(g))) return state;
  if (town.builtToday) {
    g.note = crewNote(g, town)!;
    return g;
  }
  const def = buildingById(id);
  if (def.requires.some((r) => !town.buildings.includes(r))) {
    g.note = "Dafür fehlt ein Vorgängerbau.";
    return g;
  }
  const res = g.players[g.turn].resources;
  const effCost = effectiveBuildingCost(g, id, g.turn);
  if (!canPay(res, effCost)) {
    g.note = "Die Kasse reicht nicht.";
    return g;
  }
  pay(res, effCost);
  town.buildings.push(id);
  bindCrew(g, town, def.days ?? 1);
  if (def.recruits) {
    town.pool[def.recruits] = (town.pool[def.recruits] ?? 0) + growthOf(town, def.recruits);
  }
  if (id === "spire") {
    const chief = chiefOf(g.players[g.turn]);
    chief.attack += BUILD_PREVIEW_SPEC.spireHeroAttackBonus;
    refillMana(g, g.turn, chief);
  }
  if (id === "watch") { reveal(g, g.turn); checkExplorationMilestones(g, g.turn); }
  if (id === "sawmill" || id === "foundry" || id === "silo" || id === "market" || id === "citadel" || id === "watch") {
    if (g.supplyRoutes?.length) syncSupplyRoutes(g);
  }
  pushLog(g, `${town.name}: ${def.name} steht.${town.crewUntil ? ` Die Bauleute haben dort bis Tag ${town.crewUntil} zu tun.` : ""}`);
  return g;
}


export const FORGE_PREVIEW_SPEC = {
  goldCost: 400,
  gemsCost: 2,
  statBonus: 1,
  spentKey: "forge",
} as const;

export const FORGE_COST: Partial<Record<ResKey, number>> = {
  gold: FORGE_PREVIEW_SPEC.goldCost,
  gems: FORGE_PREVIEW_SPEC.gemsCost,
};

export function setHeroStance(state: Game, stance: HeroStance): Game {
  if (state.mode !== "map" || state.winner != null) return state;
  const g = cloneGame(state);
  const h = g.players[g.turn].hero;
  const oldMax = moveOf(h);
  h.marchStance = stance;
  const newMax = moveOf(h);
  if (newMax > oldMax) h.mp += newMax - oldMax;
  else h.mp = Math.min(h.mp, newMax);
  pushLog(g, `${h.name} wählt Haltung: ${HERO_STANCES[stance].name}.`);
  return g;
}

export function setCrownDecree(state: Game, decree: CrownDecree): Game {
  if ((state.mode !== "map" && state.mode !== "town") || state.winner != null) return state;
  const week = Math.floor((state.day - 1) / 7) + 1;
  const p0 = state.players[state.turn];
  if (p0.decreeWeek === week && p0.decree && p0.decree !== "none") {
    return noted(state, "In dieser Woche wurde bereits ein Kron-Erlass verkündet.");
  }
  const g = cloneGame(state);
  const p = g.players[g.turn];
  p.decree = decree;
  p.decreeWeek = week;
  pushLog(g, `${p.name} verkündet Erlass: ${CROWN_DECREES[decree].name}.`);
  return g;
}

export function canEnactCouncilTech(g: Game, techId: CouncilTechId): boolean {
  const def = COUNCIL_TECHS.find((t) => t.id === techId);
  if (!def) return false;
  const p = g.players[g.turn];
  const owned = p.council ?? [];
  if (owned.includes(techId)) return false;
  if (def.requires && !owned.includes(def.requires)) return false;
  return canPay(p.resources, def.cost);
}

export function enactCouncilTech(state: Game, techId: CouncilTechId): Game {
  if ((state.mode !== "map" && state.mode !== "town") || state.winner != null) return state;
  const def = COUNCIL_TECHS.find((t) => t.id === techId);
  if (!def) return state;
  const p0 = state.players[state.turn];
  const owned = p0.council ?? [];
  if (owned.includes(techId)) return noted(state, `${def.name} wurde im Kronrat bereits beschlossen.`);
  if (def.requires && !owned.includes(def.requires)) {
    const req = COUNCIL_TECHS.find((t) => t.id === def.requires);
    return noted(state, `Setzt zuerst „${req?.name ?? def.requires}“ im Kronrat voraus.`);
  }
  if (!canPay(p0.resources, def.cost)) return noted(state, `Nicht genug Rohstoffe für ${def.name}.`);
  const g = cloneGame(state);
  const p = g.players[g.turn];
  pay(p.resources, def.cost);
  p.council = [...(p.council ?? []), techId];
  const chief = chiefOf(p);
  if (techId === "war1") chief.attack += 1;
  else if (techId === "war2") {
    chief.attack += 1;
    chief.defense += 1;
  } else if (techId === "realm2") {
    chief.maxMp += 2;
    chief.mp += 2;
  } else if (techId === "arcane1") {
    chief.maxMana = (chief.maxMana ?? 0) + 4;
    chief.mana = (chief.mana ?? 0) + 4;
  }
  pushLog(g, `Kronrat beschließt ${def.name}: ${def.blurb}`);
  return g;
}

export type ForgeEmpowerStat = "attack" | "defense";

export type ForgePreviewStatus = "ready" | "already_used_today" | "cannot_afford";

export interface ForgePreviewResult {
  allowed: boolean;
  status: ForgePreviewStatus;
  reasonDe: string | null;
  townId: number;
  townName: string;
  heroName: string;
  stat: ForgeEmpowerStat;
  statLabelDe: string;
  cost: Partial<Record<ResKey, number>>;
  missingResources: Partial<Record<ResKey, number>>;
  resourcesAfter: Record<ResKey, number>;
  baseStatBefore: number;
  baseStatAfter: number;
  baseStatDelta: number;
  effectiveStatBefore: number;
  effectiveStatAfter: number;
  effectiveStatDelta: number;
  usedTodayBefore: boolean;
  usedTodayAfter: boolean;
  summaryDe: string;
}

const FORGE_USED_NOTE = "Die Runenschmiede wurde heute schon genutzt.";
const forgeCannotAffordNote = () =>
  "Die Runenschmiede braucht " + FORGE_PREVIEW_SPEC.goldCost + " Gold und " + FORGE_PREVIEW_SPEC.gemsCost + " Edelsteine.";
const forgeStatLabelDe = (stat: ForgeEmpowerStat) => (stat === "attack" ? "Angriff" : "Rüstung");

export function forgeEmpower(state: Game, stat: ForgeEmpowerStat): Game {
  if (state.mode !== "town" || state.focusTown == null || state.winner != null) return state;
  const g = cloneGame(state);
  const town = g.towns.find((t) => t.id === g.focusTown);
  if (!town || town.owner !== g.turn || !nearTown(g, town)) return state;
  const hero = g.players[g.turn].hero;
  if (hero.troop) return state;
  if (hero.spent.includes(FORGE_PREVIEW_SPEC.spentKey)) {
    g.note = FORGE_USED_NOTE;
    return g;
  }
  const res = g.players[g.turn].resources;
  if (!canPay(res, FORGE_COST)) {
    g.note = forgeCannotAffordNote();
    return g;
  }
  pay(res, FORGE_COST);
  hero.spent.push(FORGE_PREVIEW_SPEC.spentKey);
  if (stat === "attack") hero.attack += FORGE_PREVIEW_SPEC.statBonus;
  else hero.defense += FORGE_PREVIEW_SPEC.statBonus;
  pushLog(g, hero.name + " stärkt " + forgeStatLabelDe(stat) + " in der Runenschmiede (+" + FORGE_PREVIEW_SPEC.statBonus + ").");
  return g;
}

/** Deterministische, pure Vorschau für forgeEmpower(state, stat) in der 3D-Festung. Single Source of Truth: simuliert forgeEmpower() auf einer Kopie und garantiert 100 % Parität (forgePreview() === forgeEmpower()). */
export function forgePreview(state: Game, stat: ForgeEmpowerStat): ForgePreviewResult | null {
  if (state.mode !== "town" || state.focusTown == null || state.winner != null) return null;
  const town = state.towns.find((t) => t.id === state.focusTown);
  if (!town || town.owner !== state.turn || !nearTown(state, town) || state.players[state.turn].hero.troop) return null;

  const side = state.turn;
  const hero = state.players[side].hero;
  const res = state.players[side].resources;
  const statLabelDe = forgeStatLabelDe(stat);
  const cost: Partial<Record<ResKey, number>> = { ...FORGE_COST };
  const baseOf = (h: Hero) => (stat === "attack" ? h.attack : h.defense);
  const effOf = (h: Hero) => (stat === "attack" ? attackOf(h) : defenseOf(h));
  const baseStatBefore = baseOf(hero);
  const effectiveStatBefore = effOf(hero);
  const usedTodayBefore = hero.spent.includes(FORGE_PREVIEW_SPEC.spentKey);

  const missingResources: Partial<Record<ResKey, number>> = {};
  let status: ForgePreviewStatus = "ready";
  let reasonDe: string | null = null;
  if (usedTodayBefore) {
    status = "already_used_today";
    reasonDe = FORGE_USED_NOTE;
  } else if (!canPay(res, cost)) {
    status = "cannot_afford";
    reasonDe = forgeCannotAffordNote();
    for (const [k, v] of Object.entries(cost) as Array<[ResKey, number]>) {
      const have = res[k] ?? 0;
      if (have < v) missingResources[k] = v - have;
    }
  }

  if (status !== "ready") {
    let summaryDe = "Runenschmiede (" + statLabelDe + "): " + reasonDe;
    if (status === "cannot_afford") {
      const missStr = (Object.entries(missingResources) as Array<[ResKey, number]>)
        .map(([k, v]) => v + " " + RES_LABEL[k])
        .join(", ");
      summaryDe = "Runenschmiede (" + statLabelDe + "): Fehlt " + missStr + ".";
    }
    return {
      allowed: false,
      status,
      reasonDe,
      townId: town.id,
      townName: town.name,
      heroName: hero.name,
      stat,
      statLabelDe,
      cost,
      missingResources,
      resourcesAfter: { ...res },
      baseStatBefore,
      baseStatAfter: baseStatBefore,
      baseStatDelta: 0,
      effectiveStatBefore,
      effectiveStatAfter: effectiveStatBefore,
      effectiveStatDelta: 0,
      usedTodayBefore,
      usedTodayAfter: usedTodayBefore,
      summaryDe,
    };
  }

  const after = forgeEmpower(state, stat);
  const heroAfter = after.players[side].hero;
  const baseStatAfter = baseOf(heroAfter);
  const effectiveStatAfter = effOf(heroAfter);
  const summaryDe =
    hero.name + ": " + statLabelDe + " " + effectiveStatBefore + " → " + effectiveStatAfter +
    " (-" + FORGE_PREVIEW_SPEC.goldCost + " Gold, -" + FORGE_PREVIEW_SPEC.gemsCost + " Edelsteine).";
  return {
    allowed: true,
    status: "ready",
    reasonDe: null,
    townId: town.id,
    townName: town.name,
    heroName: hero.name,
    stat,
    statLabelDe,
    cost,
    missingResources: {},
    resourcesAfter: { ...after.players[side].resources },
    baseStatBefore,
    baseStatAfter,
    baseStatDelta: baseStatAfter - baseStatBefore,
    effectiveStatBefore,
    effectiveStatAfter,
    effectiveStatDelta: effectiveStatAfter - effectiveStatBefore,
    usedTodayBefore,
    usedTodayAfter: heroAfter.spent.includes(FORGE_PREVIEW_SPEC.spentKey),
    summaryDe,
  };
}

export const DRILL_PREVIEW_SPEC = {
  goldCost: 300,
  oreCost: 1,
  maxVet: 3,
  damageBonusPerRank: 0.1,
  damageBonusPctPerRank: 10,
} as const;

export type DrillPreviewStatus =
  | "ready"
  | "not_in_army"
  | "max_veteran"
  | "cannot_afford";

export interface DrillPreviewResult {
  allowed: boolean;
  status: DrillPreviewStatus;
  reasonDe: string | null;
  townId: number;
  townName: string;
  unitId: UnitId;
  unitName: string;
  stackCount: number;
  cost: Partial<Record<ResKey, number>>;
  missingResources: Partial<Record<ResKey, number>>;
  resourcesAfter: Record<ResKey, number>;
  vetBefore: number;
  vetAfter: number;
  vetDelta: number;
  maxVet: number;
  damageBonusPctBefore: number;
  damageBonusPctAfter: number;
  damageBonusPctDelta: number;
  summaryDe: string;
}

/** Deterministische, pure Vorschau für drillStack(state, unitId) in der 3D-Festung. Single Source of Truth: simuliert drillStack() auf einer Kopie und garantiert 100 % Parität (drillPreview() === drillStack()). */
export function drillPreview(state: Game, unitId: UnitId, at?: number): DrillPreviewResult | null {
  if (state.mode !== "town" || state.focusTown == null || state.winner != null) return null;
  const def = UNITS[unitId];
  if (!def) return null;
  const town = state.towns.find((t) => t.id === state.focusTown);
  if (!town || town.owner !== state.turn || !nearTown(state, town)) return null;

  const side = state.turn;
  const p0 = state.players[side];
  const res = p0.resources;
  const existingStack = p0.hero.army[stackIndex(p0.hero.army, unitId, at)] ?? null;
  const unitName = unitLabel(unitId, existingStack?.upgraded, existingStack?.branch);
  const stackCount = existingStack?.count ?? 0;
  const cost: Partial<Record<ResKey, number>> = {
    gold: DRILL_PREVIEW_SPEC.goldCost,
    ore: DRILL_PREVIEW_SPEC.oreCost,
  };
  const vetBefore = Math.min(DRILL_PREVIEW_SPEC.maxVet, Math.max(0, existingStack?.vet ?? 0));
  const damageBonusPctBefore = vetBefore * DRILL_PREVIEW_SPEC.damageBonusPctPerRank;

  const missingResources: Partial<Record<ResKey, number>> = {};
  if (existingStack && vetBefore < DRILL_PREVIEW_SPEC.maxVet) {
    for (const [k, v] of Object.entries(cost) as Array<[ResKey, number]>) {
      const have = res[k] ?? 0;
      if (have < v) missingResources[k] = v - have;
    }
  }

  let status: DrillPreviewStatus = "ready";
  let reasonDe: string | null = null;
  if (!existingStack) {
    status = "not_in_army";
    reasonDe = "Dieser Haufen steht nicht im Heer.";
  } else if (vetBefore >= DRILL_PREVIEW_SPEC.maxVet) {
    status = "max_veteran";
    reasonDe = `${def.name} trägt bereits Veteranen-Rang ${DRILL_PREVIEW_SPEC.maxVet}.`;
  } else if (!canPay(res, cost)) {
    status = "cannot_afford";
    reasonDe = `Truppen-Drill kostet ${DRILL_PREVIEW_SPEC.goldCost} Gold und ${DRILL_PREVIEW_SPEC.oreCost} Erz.`;
  }

  if (status !== "ready") {
    let summaryDe = `${unitName}: ${reasonDe}`;
    if (status === "cannot_afford") {
      const missStr = (Object.entries(missingResources) as Array<[ResKey, number]>)
        .map(([k, v]) => `${v} ${RES_LABEL[k]}`)
        .join(", ");
      summaryDe = `${stackCount}× ${unitName}: Fehlt ${missStr}.`;
    }
    return {
      allowed: false,
      status,
      reasonDe,
      townId: town.id,
      townName: town.name,
      unitId,
      unitName,
      stackCount,
      cost,
      missingResources,
      resourcesAfter: { ...res },
      vetBefore,
      vetAfter: vetBefore,
      vetDelta: 0,
      maxVet: DRILL_PREVIEW_SPEC.maxVet,
      damageBonusPctBefore,
      damageBonusPctAfter: damageBonusPctBefore,
      damageBonusPctDelta: 0,
      summaryDe,
    };
  }

  const after = drillStack(state, unitId, at);
  const afterStack = after.players[side].hero.army[stackIndex(p0.hero.army, unitId, at)];
  const vetAfter = Math.min(DRILL_PREVIEW_SPEC.maxVet, Math.max(0, afterStack.vet ?? 0));
  const vetDelta = vetAfter - vetBefore;
  const damageBonusPctAfter = vetAfter * DRILL_PREVIEW_SPEC.damageBonusPctPerRank;
  const damageBonusPctDelta = damageBonusPctAfter - damageBonusPctBefore;
  const summaryDe = `${stackCount}× ${unitName}: Drill Rang ${vetBefore} -> ${vetAfter} (+${damageBonusPctAfter} % Schaden, -${DRILL_PREVIEW_SPEC.goldCost} Gold, -${DRILL_PREVIEW_SPEC.oreCost} Erz).`;

  return {
    allowed: true,
    status: "ready",
    reasonDe: null,
    townId: town.id,
    townName: town.name,
    unitId,
    unitName,
    stackCount,
    cost,
    missingResources: {},
    resourcesAfter: { ...after.players[side].resources },
    vetBefore,
    vetAfter,
    vetDelta,
    maxVet: DRILL_PREVIEW_SPEC.maxVet,
    damageBonusPctBefore,
    damageBonusPctAfter,
    damageBonusPctDelta,
    summaryDe,
  };
}

export function drillStack(state: Game, unitId: UnitId, at?: number): Game {
  if (state.mode !== "town" || state.focusTown == null || state.winner != null) return state;
  const def = UNITS[unitId];
  if (!def) return state;
  const town = state.towns.find((t) => t.id === state.focusTown);
  if (!town || town.owner !== state.turn || !nearTown(state, town)) return state;
  const p0 = state.players[state.turn];
  const st0 = p0.hero.army[stackIndex(p0.hero.army, unitId, at)];
  if (!st0) return noted(state, "Dieser Haufen steht nicht im Heer.");
  if ((st0.vet ?? 0) >= DRILL_PREVIEW_SPEC.maxVet) {
    return noted(state, `${def.name} trägt bereits Veteranen-Rang ${DRILL_PREVIEW_SPEC.maxVet}.`);
  }
  const drillCost: Partial<Record<ResKey, number>> = {
    gold: DRILL_PREVIEW_SPEC.goldCost,
    ore: DRILL_PREVIEW_SPEC.oreCost,
  };
  if (!canPay(p0.resources, drillCost)) {
    return noted(state, `Truppen-Drill kostet ${DRILL_PREVIEW_SPEC.goldCost} Gold und ${DRILL_PREVIEW_SPEC.oreCost} Erz.`);
  }
  const g = cloneGame(state);
  const p = g.players[g.turn];
  pay(p.resources, drillCost);
  const st = p.hero.army[stackIndex(p0.hero.army, unitId, at)];
  st.vet = Math.min(DRILL_PREVIEW_SPEC.maxVet, (st.vet ?? 0) + 1);
  pushLog(
    g,
    `${unitLabel(unitId, st.upgraded)} erreicht Veteranen-Rang ${st.vet} (+${st.vet * DRILL_PREVIEW_SPEC.damageBonusPctPerRank} % Schaden).`,
  );
  return g;
}

export const UPGRADE_PREVIEW_SPEC = {
  goldCostFactor: 0.45,
  minGoldPerUnit: 25,
  fallbackUnitGold: 80,
  oreUnitsPerStep: 6,
  minOre: 1,
  crystalCost: 1,
  crystalUnits: ["rider", "wyrm"] as readonly UnitId[],
  attackBonus: 2,
  defenseBonus: 2,
  hpMultiplier: 1.2,
  hpBonusPct: 20,
  powerStatBonus: 4,
} as const;

export type UpgradePreviewStatus =
  | "ready"
  | "building_missing"
  | "not_in_army"
  | "already_upgraded"
  | "cannot_afford";

export interface UpgradePreviewResult {
  allowed: boolean;
  status: UpgradePreviewStatus;
  reasonDe: string | null;
  townId: number;
  townName: string;
  unitId: UnitId;
  unitNameBefore: string;
  unitNameAfter: string;
  requiredBuildingId: BuildingId | null;
  requiredBuildingName: string | null;
  stackCount: number;
  cost: Partial<Record<ResKey, number>>;
  missingResources: Partial<Record<ResKey, number>>;
  resourcesAfter: Record<ResKey, number>;
  attackBefore: number;
  attackAfter: number;
  attackDelta: number;
  defenseBefore: number;
  defenseAfter: number;
  defenseDelta: number;
  hpBefore: number;
  hpAfter: number;
  hpDelta: number;
  armyPowerBefore: number;
  armyPowerAfter: number;
  armyPowerDelta: number;
  unlocksBranchChoice: boolean;
  summaryDe: string;
}

/** Single Source of Truth für Aufwertungskosten einer Einheit (genutzt von upgradeStack und upgradePreview). */
export function upgradeCost(unitId: UnitId, count: number): Partial<Record<ResKey, number>> {
  const n = Math.max(1, Number.isFinite(count) ? Math.floor(count) : 1);
  const baseGold = Math.max(
    UPGRADE_PREVIEW_SPEC.minGoldPerUnit,
    Math.round((UNITS[unitId].cost.gold ?? UPGRADE_PREVIEW_SPEC.fallbackUnitGold) * UPGRADE_PREVIEW_SPEC.goldCostFactor),
  );
  const cost: Partial<Record<ResKey, number>> = {
    gold: baseGold * n,
    ore: Math.max(UPGRADE_PREVIEW_SPEC.minOre, Math.ceil(n / UPGRADE_PREVIEW_SPEC.oreUnitsPerStep)),
  };
  if (UPGRADE_PREVIEW_SPEC.crystalUnits.includes(unitId)) {
    cost.crystal = UPGRADE_PREVIEW_SPEC.crystalCost;
  }
  return cost;
}

/** Deterministische, pure Vorschau für upgradeStack(state, unitId) in der 3D-Festung. Single Source of Truth: simuliert upgradeStack() auf einer Kopie und garantiert 100 % Parität (upgradePreview() === upgradeStack()). */
export function upgradePreview(state: Game, unitId: UnitId, at?: number): UpgradePreviewResult | null {
  if (state.mode !== "town" || state.focusTown == null || state.winner != null) return null;
  const def = UNITS[unitId];
  if (!def) return null;
  const town = state.towns.find((t) => t.id === state.focusTown);
  if (!town || town.owner !== state.turn || !nearTown(state, town)) return null;

  const side = state.turn;
  const p0 = state.players[side];
  const res = p0.resources;
  const armyBefore = p0.hero.army;
  const existingStack = armyBefore[stackIndex(armyBefore, unitId, at)] ?? null;
  const requiredBuilding = BUILDINGS.find((b) => b.recruits === unitId) ?? null;
  const requiredBuildingId: BuildingId | null = requiredBuilding ? requiredBuilding.id : null;
  const requiredBuildingName: string | null = requiredBuilding ? requiredBuilding.name : null;

  const unitNameBefore = unitLabel(unitId, existingStack?.upgraded, existingStack?.branch);
  const unitNameAfter = unitLabel(unitId, true, existingStack?.branch);
  const stackCount = existingStack?.count ?? 0;
  const cost: Partial<Record<ResKey, number>> = existingStack ? upgradeCost(unitId, stackCount) : {};

  const missingResources: Partial<Record<ResKey, number>> = {};
  if (existingStack && !existingStack.upgraded && (!requiredBuilding || town.buildings.includes(requiredBuilding.id))) {
    for (const [k, v] of Object.entries(cost) as Array<[ResKey, number]>) {
      const have = res[k] ?? 0;
      if (have < v) missingResources[k] = v - have;
    }
  }

  const baseAttack = def.attack + (existingStack?.upgraded ? UPGRADE_PREVIEW_SPEC.attackBonus : 0);
  const baseDefense = def.defense + (existingStack?.upgraded ? UPGRADE_PREVIEW_SPEC.defenseBonus : 0);
  const baseHp = unitHealth(unitId, existingStack?.upgraded, existingStack?.branch, existingStack);
  const armyPowerBefore = power(armyBefore);

  let status: UpgradePreviewStatus = "ready";
  let reasonDe: string | null = null;
  if (requiredBuilding && !town.buildings.includes(requiredBuilding.id)) {
    status = "building_missing";
    reasonDe = `Für die Aufwertung fehlt noch ${requiredBuilding.name}.`;
  } else if (!existingStack) {
    status = "not_in_army";
    reasonDe = "Dieser Haufen steht nicht im Heer.";
  } else if (existingStack.upgraded) {
    status = "already_upgraded";
    reasonDe = `${unitLabel(unitId, true)} ist bereits aufgewertet.`;
  } else if (!canPay(res, cost)) {
    status = "cannot_afford";
    reasonDe = "Nicht genug Mittel für die Aufwertung.";
  }

  if (status !== "ready") {
    let summaryDe = `${unitNameBefore}: ${reasonDe}`;
    if (status === "building_missing" && requiredBuilding) {
      summaryDe = `${unitNameBefore}: Benötigt ${requiredBuilding.name}.`;
    } else if (status === "cannot_afford") {
      const missStr = (Object.entries(missingResources) as Array<[ResKey, number]>)
        .map(([k, v]) => `${v} ${RES_LABEL[k]}`)
        .join(", ");
      summaryDe = `${stackCount}× ${unitNameBefore} → ${unitNameAfter}: Fehlt ${missStr}.`;
    }
    return {
      allowed: false,
      status,
      reasonDe,
      townId: town.id,
      townName: town.name,
      unitId,
      unitNameBefore,
      unitNameAfter,
      requiredBuildingId,
      requiredBuildingName,
      stackCount,
      cost,
      missingResources,
      resourcesAfter: { ...res },
      attackBefore: baseAttack,
      attackAfter: baseAttack,
      attackDelta: 0,
      defenseBefore: baseDefense,
      defenseAfter: baseDefense,
      defenseDelta: 0,
      hpBefore: baseHp,
      hpAfter: baseHp,
      hpDelta: 0,
      armyPowerBefore,
      armyPowerAfter: armyPowerBefore,
      armyPowerDelta: 0,
      unlocksBranchChoice: false,
      summaryDe,
    };
  }

  const after = upgradeStack(state, unitId, at);
  const afterArmy = after.players[side].hero.army;
  const afterStack = afterArmy[stackIndex(armyBefore, unitId, at)];
  const attackAfter = def.attack + (afterStack.upgraded ? UPGRADE_PREVIEW_SPEC.attackBonus : 0);
  const defenseAfter = def.defense + (afterStack.upgraded ? UPGRADE_PREVIEW_SPEC.defenseBonus : 0);
  const hpAfter = unitHealth(unitId, afterStack.upgraded, afterStack.branch, afterStack);
  const armyPowerAfter = power(afterArmy);
  const armyPowerDelta = armyPowerAfter - armyPowerBefore;
  const unlocksBranchChoice = Boolean(UNIT_BRANCHES[unitId]) && !afterStack.branch;

  const summaryParts: string[] = [
    `${stackCount}× ${unitNameBefore} → ${unitNameAfter}`,
    `+${attackAfter - baseAttack} Ang, +${defenseAfter - baseDefense} Vert, +${hpAfter - baseHp} LP`,
    `Kampfkraft +${armyPowerDelta}`,
  ];
  if (unlocksBranchChoice) summaryParts.push("schaltet Fraktions-Pfad frei");

  return {
    allowed: true,
    status: "ready",
    reasonDe: null,
    townId: town.id,
    townName: town.name,
    unitId,
    unitNameBefore,
    unitNameAfter,
    requiredBuildingId,
    requiredBuildingName,
    stackCount,
    cost,
    missingResources: {},
    resourcesAfter: { ...after.players[side].resources },
    attackBefore: baseAttack,
    attackAfter,
    attackDelta: attackAfter - baseAttack,
    defenseBefore: baseDefense,
    defenseAfter,
    defenseDelta: defenseAfter - baseDefense,
    hpBefore: baseHp,
    hpAfter,
    hpDelta: hpAfter - baseHp,
    armyPowerBefore,
    armyPowerAfter,
    armyPowerDelta,
    unlocksBranchChoice,
    summaryDe: summaryParts.join(" · "),
  };
}

export function upgradeStack(state: Game, unitId: UnitId, at?: number): Game {
  if (state.mode !== "town" || state.focusTown == null || state.winner != null) return state;
  if (!UNITS[unitId]) return state;
  const town = state.towns.find((t) => t.id === state.focusTown);
  if (!town || town.owner !== state.turn || !nearTown(state, town)) return state;
  const built = BUILDINGS.find((b) => b.recruits === unitId);
  if (built && !town.buildings.includes(built.id)) return noted(state, `Für die Aufwertung fehlt noch ${built.name}.`);
  const p0 = state.players[state.turn];
  const st0 = p0.hero.army[stackIndex(p0.hero.army, unitId, at)];
  if (!st0) return noted(state, "Dieser Haufen steht nicht im Heer.");
  if (st0.upgraded) return noted(state, `${unitLabel(unitId, true)} ist bereits aufgewertet.`);
  const cost = upgradeCost(unitId, st0.count);
  if (!canPay(p0.resources, cost)) return noted(state, "Nicht genug Mittel für die Aufwertung.");
  const g = cloneGame(state);
  const p = g.players[g.turn];
  pay(p.resources, cost);
  const st = p.hero.army[stackIndex(p0.hero.army, unitId, at)];
  st.upgraded = true;
  const msg = `${UNITS[unitId].name} aufgewertet zu ${UNITS[unitId].upgradedName} (+${UPGRADE_PREVIEW_SPEC.attackBonus} Ang, +${UPGRADE_PREVIEW_SPEC.defenseBonus} Vert, +${UPGRADE_PREVIEW_SPEC.hpBonusPct} % LP).`;
  pushLog(g, msg);
  g.chronicle = [`Tag ${g.day}: ${p.name} wertet ${st.count}× ${UNITS[unitId].upgradedName} auf.`, ...(g.chronicle ?? [])].slice(0, 60);
  return g;
}

export function chooseHeroSpec(state: Game, spec: HeroSpec): Game {
  const h0 = state.players[state.turn].hero;
  if (h0.level < 3) return noted(state, "Spezialisierung erst ab Heldenstufe 3 verfügbar.");
  if (h0.spec) return noted(state, `Bereits spezialisiert als ${HERO_SPECS[h0.spec].name}.`);
  const g = cloneGame(state);
  const h = g.players[g.turn].hero;
  h.spec = spec;
  if (spec === "tactician") h.mp += 2;
  if (spec === "archmage") h.mana = Math.min(maxManaOf(h), (h.mana ?? 0) + 6);
  const line = `${h.name} wählt die Spezialisierung ${HERO_SPECS[spec].name}.`;
  pushLog(g, line);
  g.chronicle = [`Tag ${g.day}: ${line}`, ...(g.chronicle ?? [])].slice(0, 60);
  return g;
}

export const GARRISON_PREVIEW_SPEC = {
  minTransferCount: 1,
  minHeroArmyWarriors: 1,
} as const;

export type GarrisonDirection = "to_garrison" | "to_hero";

export type GarrisonPreviewStatus = "ready" | "no_matching_stack" | "last_hero_warrior";

export interface GarrisonPreviewResult {
  allowed: boolean;
  status: GarrisonPreviewStatus;
  reasonDe: string | null;
  townId: number;
  townName: string;
  heroName: string;
  unitId: UnitId;
  unitLabelDe: string;
  toGarrison: boolean;
  direction: GarrisonDirection;
  requestedCount: number;
  transferCount: number;
  sourceStackCountBefore: number;
  sourceStackCountAfter: number;
  maxTransferable: number;
  willMergeWithExisting: boolean;
  willEmptySourceStack: boolean;
  destStackCountBefore: number;
  destStackCountAfter: number;
  destStackRankBefore: VetRank | null;
  destStackRankAfter: VetRank | null;
  destStackXpAfter: number;
  heroTotalUnitsBefore: number;
  heroTotalUnitsAfter: number;
  garrisonTotalUnitsBefore: number;
  garrisonTotalUnitsAfter: number;
  heroStackCountBefore: number;
  heroStackCountAfter: number;
  garrisonStackCountBefore: number;
  garrisonStackCountAfter: number;
  summaryDe: string;
}

const GARRISON_NO_STACK_NOTE = "Kein passender Haufen vorhanden.";
/** So weit kann ein Heer heute höchstens noch ziehen, wenn es aus dieser Wache Krieger holt. null = keine Grenze. */
export function guardMarchLimit(g: Game, town: Town, hero: Hero): number | null {
  const m = town.guardMarch;
  return m && m.day === g.day && m.pid !== (hero.pid ?? 0) && m.mp < hero.mp ? m.mp : null;
}

const GARRISON_LAST_WARRIOR_NOTE = "Mindestens 1 Krieger muss beim Helden bleiben.";

export function transferGarrison(state: Game, unitId: UnitId, toGarrison: boolean, count?: number, at?: number): Game {
  if (state.mode !== "town" || state.focusTown == null || state.winner != null) return state;
  const town0 = state.towns.find((t) => t.id === state.focusTown);
  if (!town0 || town0.owner !== state.turn || !nearTown(state, town0)) return state;
  const g = cloneGame(state);
  const town = g.towns.find((t) => t.id === g.focusTown)!;
  if (!town.garrison) town.garrison = [];
  const army = g.players[g.turn].hero.army;
  const src = toGarrison ? army : town.garrison;
  const dst = toGarrison ? town.garrison : army;
  const idx = stackIndex(src, unitId, at);
  if (idx < 0) return noted(state, GARRISON_NO_STACK_NOTE);
  const st = src[idx];
  const moveN = Math.max(GARRISON_PREVIEW_SPEC.minTransferCount, Math.min(count ?? st.count, st.count));
  if (toGarrison && !g.players[g.turn].hero.troop) {
    const remainingTotal = army.reduce((sum, s) => sum + s.count, 0) - moveN;
    if (remainingTotal < GARRISON_PREVIEW_SPEC.minHeroArmyWarriors) return noted(state, GARRISON_LAST_WARRIOR_NOTE);
  }
  const lead0 = g.players[g.turn].hero;
  const limit = toGarrison ? null : guardMarchLimit(g, town, lead0);
  if (limit != null) lead0.mp = limit;
  if (toGarrison && canSplitUp(g)) {
    const m = town.guardMarch?.day === g.day ? town.guardMarch : null;
    const pid = lead0.troop ? -1 : (lead0.pid ?? 0); // Nummern aufgelöster Rotten werden neu vergeben, daher keine Ausnahme für sie.
    town.guardMarch = { day: g.day, mp: Math.min(lead0.mp, m?.mp ?? lead0.mp), pid: (m && m.pid !== pid) || moveN === army.reduce((n, s) => n + s.count, 0) ? -1 : pid };
  }
  st.count -= moveN;
  addTroop(dst, st, moveN);
  if (st.count <= 0) src.splice(idx, 1);
  // Zieht der letzte Mann eines Trupps ins Tor, gibt es ihn auf der Karte nicht mehr.
  if (army.length === 0) dropParty(g.players[g.turn], g.players[g.turn].hero);
  pushLog(g, `${moveN}× ${unitLabel(unitId, st.upgraded)} ${toGarrison ? "in die Stadt-Garnison verlegt" : "ins Heer übernommen"}.`);
  return g;
}

/** Deterministische, pure Vorschau für transferGarrison(state, unitId, toGarrison, count) in der 3D-Festung. Single Source of Truth: simuliert transferGarrison() auf einer Kopie und garantiert 100 % Parität (garrisonPreview() === transferGarrison()). */
export function garrisonPreview(
  state: Game,
  unitId: UnitId,
  toGarrison: boolean,
  count?: number,
  at?: number,
): GarrisonPreviewResult | null {
  if (state.mode !== "town" || state.focusTown == null || state.winner != null) return null;
  const town = state.towns.find((t) => t.id === state.focusTown);
  if (!town || town.owner !== state.turn || !nearTown(state, town)) return null;

  const side = state.turn;
  const hero = state.players[side].hero;
  const armyBefore = hero.army;
  const garrisonBefore = town.garrison ?? [];
  const srcBefore = toGarrison ? armyBefore : garrisonBefore;
  const dstBefore = toGarrison ? garrisonBefore : armyBefore;
  const direction: GarrisonDirection = toGarrison ? "to_garrison" : "to_hero";

  const heroTotalUnitsBefore = armyBefore.reduce((sum, s) => sum + s.count, 0);
  const garrisonTotalUnitsBefore = garrisonBefore.reduce((sum, s) => sum + s.count, 0);
  const heroStackCountBefore = armyBefore.length;
  const garrisonStackCountBefore = garrisonBefore.length;

  const st = srcBefore[stackIndex(srcBefore, unitId, at)];
  if (!st) {
    const label = unitLabel(unitId, false);
    return {
      allowed: false,
      status: "no_matching_stack",
      reasonDe: GARRISON_NO_STACK_NOTE,
      townId: town.id,
      townName: town.name,
      heroName: hero.name,
      unitId,
      unitLabelDe: label,
      toGarrison,
      direction,
      requestedCount: count ?? 0,
      transferCount: 0,
      sourceStackCountBefore: 0,
      sourceStackCountAfter: 0,
      maxTransferable: 0,
      willMergeWithExisting: false,
      willEmptySourceStack: false,
      destStackCountBefore: 0,
      destStackCountAfter: 0,
      destStackRankBefore: null,
      destStackRankAfter: null,
      destStackXpAfter: 0,
      heroTotalUnitsBefore,
      heroTotalUnitsAfter: heroTotalUnitsBefore,
      garrisonTotalUnitsBefore,
      garrisonTotalUnitsAfter: garrisonTotalUnitsBefore,
      heroStackCountBefore,
      heroStackCountAfter: heroStackCountBefore,
      garrisonStackCountBefore,
      garrisonStackCountAfter: garrisonStackCountBefore,
      summaryDe: `Garnison (${label}): ${GARRISON_NO_STACK_NOTE}`,
    };
  }

  const label = unitLabel(unitId, st.upgraded);
  const requestedCount = count ?? st.count;
  const moveN = Math.max(GARRISON_PREVIEW_SPEC.minTransferCount, Math.min(requestedCount, st.count));
  const maxTransferable = toGarrison
    ? Math.max(0, Math.min(st.count, heroTotalUnitsBefore - (hero.troop ? 0 : GARRISON_PREVIEW_SPEC.minHeroArmyWarriors)))
    : st.count;
  const matchBefore = smallest(dstBefore.filter((s) => sameTroop(s, st)));
  const destStackCountBefore = matchBefore?.count ?? 0;
  const destStackRankBefore: VetRank | null = matchBefore
    ? (matchBefore.rank ?? rankForXp(matchBefore.xp ?? 0))
    : null;

  if (toGarrison && !hero.troop && heroTotalUnitsBefore - moveN < GARRISON_PREVIEW_SPEC.minHeroArmyWarriors) {
    return {
      allowed: false,
      status: "last_hero_warrior",
      reasonDe: GARRISON_LAST_WARRIOR_NOTE,
      townId: town.id,
      townName: town.name,
      heroName: hero.name,
      unitId,
      unitLabelDe: label,
      toGarrison,
      direction,
      requestedCount,
      transferCount: 0,
      sourceStackCountBefore: st.count,
      sourceStackCountAfter: st.count,
      maxTransferable,
      willMergeWithExisting: matchBefore != null,
      willEmptySourceStack: false,
      destStackCountBefore,
      destStackCountAfter: destStackCountBefore,
      destStackRankBefore,
      destStackRankAfter: destStackRankBefore,
      destStackXpAfter: matchBefore?.xp ?? 0,
      heroTotalUnitsBefore,
      heroTotalUnitsAfter: heroTotalUnitsBefore,
      garrisonTotalUnitsBefore,
      garrisonTotalUnitsAfter: garrisonTotalUnitsBefore,
      heroStackCountBefore,
      heroStackCountAfter: heroStackCountBefore,
      garrisonStackCountBefore,
      garrisonStackCountAfter: garrisonStackCountBefore,
      summaryDe: `Garnison (${label}): ${GARRISON_LAST_WARRIOR_NOTE}`,
    };
  }

  const after = transferGarrison(state, unitId, toGarrison, count, at);
  const townAfter = after.towns.find((t) => t.id === town.id)!;
  const armyAfter = partiesOf(after.players[side]).find((h) => h.pid === hero.pid)?.army ?? [];
  const garrisonAfter = townAfter.garrison ?? [];
  const dstAfter = toGarrison ? garrisonAfter : armyAfter;
  const matchAfter = dstAfter[matchBefore ? dstBefore.indexOf(matchBefore) : dstAfter.length - 1];
  const heroTotalUnitsAfter = armyAfter.reduce((sum, s) => sum + s.count, 0);
  const garrisonTotalUnitsAfter = garrisonAfter.reduce((sum, s) => sum + s.count, 0);
  const sourceStackCountAfter = st.count - moveN;
  const willEmptySourceStack = sourceStackCountAfter <= 0;
  const summaryDe = toGarrison
    ? `${moveN}× ${label} in Garnison (${heroTotalUnitsBefore} → ${heroTotalUnitsAfter} Heer, ${garrisonTotalUnitsBefore} → ${garrisonTotalUnitsAfter} Garnison).`
    : `${moveN}× ${label} ins Heer (${garrisonTotalUnitsBefore} → ${garrisonTotalUnitsAfter} Garnison, ${heroTotalUnitsBefore} → ${heroTotalUnitsAfter} Heer).`;

  return {
    allowed: true,
    status: "ready",
    reasonDe: null,
    townId: town.id,
    townName: town.name,
    heroName: hero.name,
    unitId,
    unitLabelDe: label,
    toGarrison,
    direction,
    requestedCount,
    transferCount: moveN,
    sourceStackCountBefore: st.count,
    sourceStackCountAfter,
    maxTransferable,
    willMergeWithExisting: matchBefore != null,
    willEmptySourceStack,
    destStackCountBefore,
    destStackCountAfter: matchAfter?.count ?? 0,
    destStackRankBefore,
    destStackRankAfter: matchAfter ? (matchAfter.rank ?? rankForXp(matchAfter.xp ?? 0)) : null,
    destStackXpAfter: matchAfter?.xp ?? 0,
    heroTotalUnitsBefore,
    heroTotalUnitsAfter,
    garrisonTotalUnitsBefore,
    garrisonTotalUnitsAfter,
    heroStackCountBefore,
    heroStackCountAfter: armyAfter.length,
    garrisonStackCountBefore,
    garrisonStackCountAfter: garrisonAfter.length,
    summaryDe,
  };
}

export function townCanRecruitUnit(town: Town, unitId: UnitId): boolean {
  const built = BUILDINGS.find((b) => b.recruits === unitId);
  if (built && town.buildings.includes(built.id)) return true;
  const unlock = SPECIAL_UNIT_UNLOCKS[unitId];
  if (unlock && town.economy?.slots?.some((s) => s && s.chain === unlock.chain && s.tier >= unlock.minTier)) {
    return true;
  }
  return false;
}

export function getTownRecruitableUnits(town: Town): UnitId[] {
  return (Object.keys(UNITS) as UnitId[]).filter((id) => townCanRecruitUnit(town, id));
}

export const RECRUIT_PREVIEW_SPEC = {
  minCount: 1,
  freshRecruitXp: 0,
  baseRank: 1 as VetRank,
} as const;

export type RecruitPreviewStatus =
  | "ready"
  | "building_missing"
  | "pool_empty"
  | "cannot_afford";

export interface RecruitPreviewResult {
  allowed: boolean;
  status: RecruitPreviewStatus;
  reasonDe: string | null;
  townId: number;
  townName: string;
  unitId: UnitId;
  unitName: string;
  requiredBuildingId: BuildingId | null;
  requiredSpecialSlot: { chain: ChainId; minTier: BuildingTier } | null;
  requestedCount: number;
  poolBefore: number;
  actualCount: number;
  poolAfter: number;
  clampedToPool: boolean;
  maxAffordableCount: number;
  unitCost: Partial<Record<ResKey, number>>;
  totalCost: Partial<Record<ResKey, number>>;
  missingResources: Partial<Record<ResKey, number>>;
  resourcesAfter: Record<ResKey, number>;
  mergesIntoExistingStack: boolean;
  stackUpgraded: boolean;
  stackCountBefore: number;
  stackCountAfter: number;
  stackXpBefore: number;
  stackXpAfter: number;
  stackRankBefore: VetRank;
  stackRankAfter: VetRank;
  rankDowngraded: boolean;
  armySlotsBefore: number;
  armySlotsAfter: number;
  armyPowerBefore: number;
  armyPowerAfter: number;
  armyPowerDelta: number;
  summaryDe: string;
}

/** Rekrutierungsrabatt der Stadt in Prozent (Edikt Industrie-Schmiede, Söldnerhof). */
export function recruitDiscountOf(town: Town | undefined): number {
  return (PROVINCE_EDICTS[town?.economy?.edict ?? "none"]?.recruitDiscountPct ?? 0) + branchFx(town).recruitDiscountPct;
}

/** Single Source of Truth für Rekrutierungskosten einer Einheit (genutzt von recruit, maxAffordableRecruitCount und recruitPreview). Rabatt gilt auf die Gesamtsumme, mindestens 1 je Rohstoff. */
export function effectiveRecruitCost(
  unitId: UnitId,
  count: number,
  discountPct = 0,
): Partial<Record<ResKey, number>> {
  const def = UNITS[unitId];
  const n = Number.isFinite(count) ? Math.max(0, Math.floor(count)) : 0;
  const out: Partial<Record<ResKey, number>> = {};
  if (!def || n <= 0) return out;
  for (const k of Object.keys(def.cost) as ResKey[]) {
    const unitAmt = def.cost[k] ?? 0;
    if (unitAmt > 0) out[k] = Math.max(1, Math.floor((unitAmt * n * (100 - discountPct)) / 100));
  }
  return out;
}

/** Maximale aktuell bezahlbare Rekrutenzahl aus dem Wochenpool der fokussierten Festung. */
export function maxAffordableRecruitCount(state: Game, unitId: UnitId): number {
  if (state.mode !== "town" || state.focusTown == null || state.winner != null) return 0;
  const def = UNITS[unitId];
  if (!def) return 0;
  const town = state.towns.find((t) => t.id === state.focusTown);
  if (!town || town.owner !== state.turn || !nearTown(state, town)) return 0;
  if (!townCanRecruitUnit(town, unitId)) return 0;
  const pool = Math.max(0, Math.floor(town.pool[unitId] ?? 0));
  if (pool <= 0) return 0;
  const res = state.players[state.turn].resources;
  const discount = recruitDiscountOf(town);
  let limit = pool;
  while (limit > 0 && !canPay(res, effectiveRecruitCost(unitId, limit, discount))) limit--;
  return limit;
}

/** Deterministische, pure Vorschau für recruit(state, unitId, count) in der 3D-Festung. Single Source of Truth: simuliert recruit() auf einer Kopie und garantiert 100 % Parität (recruitPreview() === recruit()). */
export function recruitPreview(
  state: Game,
  unitId: UnitId,
  count: number,
): RecruitPreviewResult | null {
  const req = Number.isFinite(count) ? Math.floor(count) : 0;
  if (
    state.mode !== "town" ||
    state.focusTown == null ||
    state.winner != null ||
    req < RECRUIT_PREVIEW_SPEC.minCount
  ) {
    return null;
  }
  const def = UNITS[unitId];
  if (!def) return null;
  const town = state.towns.find((t) => t.id === state.focusTown);
  if (!town || town.owner !== state.turn || !nearTown(state, town)) return null;

  const side = state.turn;
  const res = state.players[side].resources;
  const armyBefore = state.players[side].hero.army;
  const existingStack = smallest(recruitTroops(armyBefore, unitId));
  const unitName = unitLabel(unitId, existingStack?.upgraded, existingStack?.branch);
  const requiredBuilding = BUILDINGS.find((b) => b.recruits === unitId) ?? null;
  const requiredBuildingId: BuildingId | null = requiredBuilding ? requiredBuilding.id : null;
  const unlock = SPECIAL_UNIT_UNLOCKS[unitId] ?? null;
  const requiredSpecialSlot = unlock ? { chain: unlock.chain, minTier: unlock.minTier } : null;

  const poolBefore = Math.max(0, Math.floor(town.pool[unitId] ?? 0));
  const discount = recruitDiscountOf(town);
  const unitCost = effectiveRecruitCost(unitId, 1, discount);
  const canRecruit = townCanRecruitUnit(town, unitId);
  const actualCount = canRecruit ? Math.min(req, poolBefore) : 0;
  const clampedToPool = canRecruit && poolBefore > 0 && req > poolBefore;
  const maxAffordableCount = maxAffordableRecruitCount(state, unitId);
  const costCount = actualCount > 0 ? actualCount : req;
  const totalCost = effectiveRecruitCost(unitId, costCount, discount);

  const missingResources: Partial<Record<ResKey, number>> = {};
  if (canRecruit && actualCount > 0) {
    for (const [k, v] of Object.entries(totalCost) as Array<[ResKey, number]>) {
      const have = res[k] ?? 0;
      if (have < v) missingResources[k] = v - have;
    }
  }

  const stackCountBefore = existingStack?.count ?? 0;
  const stackXpBefore = existingStack?.xp ?? 0;
  const stackRankBefore: VetRank = existingStack?.rank ?? RECRUIT_PREVIEW_SPEC.baseRank;
  const armySlotsBefore = armyBefore.length;
  const armyPowerBefore = power(armyBefore);

  let status: RecruitPreviewStatus = "ready";
  let reasonDe: string | null = null;
  if (!canRecruit) {
    status = "building_missing";
    reasonDe = "Dieses Haus steht noch nicht.";
  } else if (actualCount <= 0) {
    status = "pool_empty";
    reasonDe = "Keine Rekruten diese Woche.";
  } else if (!canPay(res, totalCost)) {
    status = "cannot_afford";
    reasonDe = "Zu teuer.";
  }

  if (status !== "ready") {
    let summaryDe = `${unitName}: ${reasonDe}`;
    if (status === "building_missing") {
      if (requiredBuilding) {
        summaryDe = `${unitName}: Benötigt ${requiredBuilding.name}.`;
      } else if (requiredSpecialSlot) {
        const chainDef = BUILDING_CHAINS[requiredSpecialSlot.chain];
        summaryDe = `${unitName}: Benötigt ${chainDef.name} Stufe ${requiredSpecialSlot.minTier}.`;
      }
    } else if (status === "cannot_afford") {
      const missStr = (Object.entries(missingResources) as Array<[ResKey, number]>)
        .map(([k, v]) => `${v} ${RES_LABEL[k]}`)
        .join(", ");
      summaryDe = `${actualCount}× ${unitName}: Fehlt ${missStr}.`;
    }
    return {
      allowed: false,
      status,
      reasonDe,
      townId: town.id,
      townName: town.name,
      unitId,
      unitName,
      requiredBuildingId,
      requiredSpecialSlot,
      requestedCount: req,
      poolBefore,
      actualCount,
      poolAfter: poolBefore,
      clampedToPool,
      maxAffordableCount,
      unitCost,
      totalCost,
      missingResources,
      resourcesAfter: { ...res },
      mergesIntoExistingStack: existingStack != null,
      stackUpgraded: Boolean(existingStack?.upgraded),
      stackCountBefore,
      stackCountAfter: stackCountBefore,
      stackXpBefore,
      stackXpAfter: stackXpBefore,
      stackRankBefore,
      stackRankAfter: stackRankBefore,
      rankDowngraded: false,
      armySlotsBefore,
      armySlotsAfter: armySlotsBefore,
      armyPowerBefore,
      armyPowerAfter: armyPowerBefore,
      armyPowerDelta: 0,
      summaryDe,
    };
  }

  const after = recruit(state, unitId, req);
  const afterTown = after.towns.find((t) => t.id === town.id)!;
  const afterArmy = after.players[side].hero.army;
  const afterStack = existingStack ? afterArmy[armyBefore.indexOf(existingStack)] : afterArmy[afterArmy.length - 1];
  const poolAfter = afterTown.pool[unitId] ?? 0;
  const stackCountAfter = afterStack.count;
  const stackXpAfter = afterStack.xp ?? 0;
  const stackRankAfter: VetRank = afterStack.rank ?? RECRUIT_PREVIEW_SPEC.baseRank;
  const rankDowngraded = existingStack != null && stackRankAfter < stackRankBefore;
  const armySlotsAfter = afterArmy.length;
  const armyPowerAfter = power(afterArmy);
  const armyPowerDelta = armyPowerAfter - armyPowerBefore;

  const costParts = (Object.entries(totalCost) as Array<[ResKey, number]>).map(
    ([k, v]) => `-${v} ${RES_LABEL[k]}`,
  );
  const detailParts: string[] = [];
  if (armyPowerDelta > 0) detailParts.push(`+${armyPowerDelta} Kraft`);
  if (costParts.length > 0) detailParts.push(costParts.join(", "));
  if (rankDowngraded) detailParts.push(`Rang ${stackRankBefore} -> ${stackRankAfter}`);
  if (clampedToPool) detailParts.push("Pool gedeckelt");
  const summaryDe = `${actualCount}× ${unitName}${detailParts.length > 0 ? ` (${detailParts.join(", ")})` : ""}`;

  return {
    allowed: true,
    status: "ready",
    reasonDe: null,
    townId: town.id,
    townName: town.name,
    unitId,
    unitName,
    requiredBuildingId,
    requiredSpecialSlot,
    requestedCount: req,
    poolBefore,
    actualCount,
    poolAfter,
    clampedToPool,
    maxAffordableCount,
    unitCost,
    totalCost,
    missingResources: {},
    resourcesAfter: { ...after.players[side].resources },
    mergesIntoExistingStack: existingStack != null,
    stackUpgraded: Boolean(afterStack.upgraded),
    stackCountBefore,
    stackCountAfter,
    stackXpBefore,
    stackXpAfter,
    stackRankBefore,
    stackRankAfter,
    rankDowngraded,
    armySlotsBefore,
    armySlotsAfter,
    armyPowerBefore,
    armyPowerAfter,
    armyPowerDelta,
    summaryDe,
  };
}

export function recruit(state: Game, unitId: UnitId, count: number): Game {
  const req = Number.isFinite(count) ? Math.floor(count) : 0;
  if (
    state.mode !== "town" ||
    state.focusTown == null ||
    state.winner != null ||
    req < RECRUIT_PREVIEW_SPEC.minCount
  ) {
    return state;
  }
  const def = UNITS[unitId];
  if (!def) return state;
  const g = cloneGame(state);
  const town = g.towns.find((t) => t.id === g.focusTown);
  if (!town || town.owner !== g.turn || !nearTown(g, town)) return state;
  const have = town.pool[unitId] ?? 0;
  if (!townCanRecruitUnit(town, unitId)) {
    g.note = "Dieses Haus steht noch nicht.";
    return g;
  }
  const n = Math.min(req, have);
  if (n <= 0) {
    g.note = "Keine Rekruten diese Woche.";
    return g;
  }
  const cost = effectiveRecruitCost(unitId, n, recruitDiscountOf(town));
  const res = g.players[g.turn].resources;
  if (!canPay(res, cost)) {
    g.note = "Zu teuer.";
    return g;
  }
  pay(res, cost);
  town.pool[unitId] = have - n;
  const army = g.players[g.turn].hero.army;
  joinArmy(army, unitId, n, RECRUIT_PREVIEW_SPEC.freshRecruitXp);
  if (g.turn === 0) g.hired = true;
  pushLog(g, `${n} ${def.name} stoßen zum Heer.`);
  return g;
}

const MAX_SUPPLY_SEARCH_NODES = 512;
const SUPPLY_DIRS: ReadonlyArray<readonly [number, number]> = [[0, -1], [1, 0], [0, 1], [-1, 0]];

function computeSupplyTier(town: Town, resource: ResKey): 1 | 2 | 3 {
  const b = town.buildings;
  const hasMarket = b.includes("market");
  const hasSilo = b.includes("silo");
  const hasTier3Slot = town.economy?.slots?.some((s) => s != null && s.tier >= 3) ?? false;
  if (resource === "wood") {
    if (b.includes("sawmill")) return hasMarket || hasSilo || hasTier3Slot ? 3 : 2;
    return 1;
  }
  if (resource === "ore") {
    if (b.includes("foundry")) return hasMarket || hasSilo || hasTier3Slot ? 3 : 2;
    return 1;
  }
  if (resource === "crystal" || resource === "gems") {
    if (hasSilo) return hasMarket || b.includes("spire") || hasTier3Slot ? 3 : 2;
    return 1;
  }
  if (hasMarket) return hasSilo || b.includes("citadel") || hasTier3Slot ? 3 : 2;
  return 1;
}

function computeSupplyPath(g: Game, sx: number, sy: number, tx: number, ty: number, maxNodes = MAX_SUPPLY_SEARCH_NODES): Array<{ x: number; y: number }> {
  if (sx === tx && sy === ty) return [{ x: sx, y: sy }];
  const w = g.w;
  const h = g.h;
  const start = sy * w + sx;
  const goal = ty * w + tx;
  const dist = new Map<number, number>([[start, 0]]);
  const prev = new Map<number, number>();
  const closed = new Set<number>();
  // Nash C0: Binaer-Heap statt linearer Minimum-Suche ueber 'open' (O(n^2) -> O(n log n)).
  // Gleiche Ordnung: kleinste Distanz, bei Gleichstand kleinster Feldindex. Wird die Distanz eines
  // offenen Feldes gesenkt, kommt ein neuer Eintrag dazu; der alte wird beim Entnehmen uebersprungen.
  const heapK: number[] = [start];
  const heapD: number[] = [0];
  const heapPush = (k: number, d: number) => {
    let i = heapK.length;
    heapK.push(k);
    heapD.push(d);
    while (i > 0) {
      const par = (i - 1) >> 1;
      const pd = heapD[par];
      if (pd < d || (pd === d && heapK[par] <= k)) break;
      heapK[i] = heapK[par];
      heapD[i] = heapD[par];
      i = par;
    }
    heapK[i] = k;
    heapD[i] = d;
  };
  let expanded = 0;

  while (heapK.length > 0 && expanded < maxNodes) {
    const bestKey = heapK[0];
    const bestD = heapD[0];
    const lastK = heapK.pop()!;
    const lastD = heapD.pop()!;
    if (heapK.length > 0) {
      let i = 0;
      const n = heapK.length;
      for (;;) {
        let c = 2 * i + 1;
        if (c >= n) break;
        const rc = c + 1;
        if (rc < n && (heapD[rc] < heapD[c] || (heapD[rc] === heapD[c] && heapK[rc] < heapK[c]))) c = rc;
        if (lastD < heapD[c] || (lastD === heapD[c] && lastK <= heapK[c])) break;
        heapK[i] = heapK[c];
        heapD[i] = heapD[c];
        i = c;
      }
      heapK[i] = lastK;
      heapD[i] = lastD;
    }
    if (closed.has(bestKey) || bestD !== dist.get(bestKey)) continue;
    closed.add(bestKey);
    expanded += 1;
    if (bestKey === goal) {
      const rev: Array<{ x: number; y: number }> = [];
      let cur: number | undefined = goal;
      while (cur !== undefined) {
        rev.push({ x: cur % w, y: (cur / w) | 0 });
        if (cur === start) break;
        cur = prev.get(cur);
      }
      rev.reverse();
      return rev;
    }
    const cx = bestKey % w;
    const cy = (bestKey / w) | 0;
    for (let di = 0; di < 4; di++) {
      const nx = cx + SUPPLY_DIRS[di][0];
      const ny = cy + SUPPLY_DIRS[di][1];
      if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
      const nk = ny * w + nx;
      if (closed.has(nk)) continue;
      const t = g.terrain[nk];
      if (nk !== goal && (t === "water" || t === "mountain")) continue;
      const stepCost = t === "road" ? 1 : t === "forest" ? 4 : 3;
      const nd = bestD + stepCost;
      const old = dist.get(nk);
      if (old === undefined || nd < old) {
        dist.set(nk, nd);
        prev.set(nk, bestKey);
        heapPush(nk, nd);
      }
    }
  }
  return [];
}

export function getSupplyConvoyPos(route: SupplyRoute): { x: number; y: number } | null {
  if (!route.path.length) return { x: route.mineX, y: route.mineY };
  const last = route.path.length - 1;
  const clamped = Math.max(0, Math.min(100, route.progress));
  const i = Math.round((clamped / 100) * last);
  return route.path[i] ?? route.path[0];
}

export function getSupplyRoutes(g: Game): readonly SupplyRoute[] {
  return g.supplyRoutes ?? [];
}

export function syncSupplyRoutes(g: Game): SupplyRoute[] {
  const prevById = new Map<string, SupplyRoute>();
  if (Array.isArray(g.supplyRoutes)) {
    for (const r of g.supplyRoutes) prevById.set(r.id, r);
  }
  const routes: SupplyRoute[] = [];
  for (const mine of g.mines) {
    if (mine.owner == null || mine.lordHold) {
      // Eine verlorene Mine verliert ihr Ziel, sonst ließe sich die Höchstzahl umgehen.
      delete mine.caravanTo;
      continue;
    }
    const owner = mine.owner;
    const sent = mine.caravanTo == null ? undefined : g.towns.find((t) => t.id === mine.caravanTo);
    let bestTown: Town | null = sent && canDeliver(g, owner, sent, mine.resource) ? sent : null;
    if (!bestTown) delete mine.caravanTo;
    let bestDist = bestTown ? -1 : Infinity;
    for (const town of g.towns) {
      if (bestDist < 0) break;
      if (town.owner !== owner || town.lordHold) continue;
      const d = manhattan(town, mine);
      if (d < bestDist || (d === bestDist && (!bestTown || town.id < bestTown.id))) {
        bestDist = d;
        bestTown = town;
      }
    }
    if (!bestTown) continue;
    const id = `sup-${bestTown.id}-${mine.x}-${mine.y}`;
    const tier = computeSupplyTier(bestTown, mine.resource);
    const old = prevById.get(id);
    if (
      old &&
      old.owner === owner &&
      old.townId === bestTown.id &&
      old.mineX === mine.x &&
      old.mineY === mine.y &&
      Array.isArray(old.path) &&
      old.path.length > 0 &&
      old.path[0].x === mine.x &&
      old.path[0].y === mine.y &&
      old.path[old.path.length - 1].x === bestTown.x &&
      old.path[old.path.length - 1].y === bestTown.y
    ) {
      routes.push({
        ...old,
        resource: mine.resource,
        baseYield: mine.yield,
        tier,
        progress: Math.max(0, Math.min(100, Math.round(old.progress))),
        plunderCooldown: Math.max(0, Math.min(2, Math.floor(old.plunderCooldown))),
        unbrokenDays: Math.max(0, Math.floor(old.unbrokenDays)),
      });
    } else {
      const path = computeSupplyPath(g, mine.x, mine.y, bestTown.x, bestTown.y, bestTown === sent ? g.w * g.h : undefined);
      // Umleiten heilt keinen Überfall und löst keine Sperre.
      const was = [...prevById.values()].find((r) => r.owner === owner && r.mineX === mine.x && r.mineY === mine.y && r.townId !== bestTown.id);
      routes.push({
        id,
        owner,
        townId: bestTown.id,
        mineX: mine.x,
        mineY: mine.y,
        resource: mine.resource,
        baseYield: mine.yield,
        tier,
        path,
        progress: 0,
        direction: 1,
        status: was?.status ?? "active",
        blockaded: was?.blockaded ?? false,
        plunderCooldown: was?.plunderCooldown ?? 0,
        unbrokenDays: 0,
      });
    }
  }
  routes.sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  g.supplyRoutes = routes;
  return routes;
}

function isLordHostileTo(lord: Lord, side: 0 | 1 | null): boolean {
  if (!lord.alive || side == null) return false;
  if (lord.stance === "foe") return true;
  if (lord.stance === "red") return side !== 0;
  if (lord.stance === "blue") return side !== 1;
  return false;
}

function isRouteEscorted(g: Game, route: SupplyRoute, pos: { x: number; y: number }): boolean {
  for (const town of g.towns) {
    if (town.owner !== route.owner || town.lordHold) continue;
    if (!town.buildings.includes("watch") && !town.buildings.includes("citadel")) continue;
    if (manhattan(town, pos) <= FORTRESS_BATTLEFIELD_RADIUS) return true;
  }
  return false;
}

function convoyLossDe(g: Game, raider: string, r: SupplyRoute, pos: { x: number; y: number }): string {
  return `${raider} plündert bei (${pos.x},${pos.y}) den Konvoi mit ${RES_LABEL[r.resource]} von ${g.players[r.owner].name}: ${r.plunderCooldown} Tage Ausfall.`;
}

function applySupplyPlunder(g: Game, route: SupplyRoute, pos: { x: number; y: number }, raider: 0 | 1 | "lord"): number {
  const escorted = isRouteEscorted(g, route, pos);
  const rawLoot = route.resource === "gold" ? 200 * route.tier : Math.max(1, route.baseYield * 2);
  const loot = escorted ? Math.max(1, Math.floor(rawLoot * 0.75)) : rawLoot;
  const goldBonus = escorted ? 35 : 50;
  if (raider === "lord") {
    if (g.lord) g.lord.gold = (g.lord.gold ?? 0) + (route.resource === "gold" ? loot : 0) + goldBonus;
  } else {
    g.players[raider].resources[route.resource] += loot;
    g.players[raider].resources.gold += goldBonus;
  }
  route.status = "plundered";
  route.blockaded = false;
  route.plunderCooldown = 2;
  route.unbrokenDays = 0;
  if (escorted) paintSightFor(g, route.owner, pos.x, pos.y, 4);
  pushLog(g, `Konvoi bei (${pos.x},${pos.y}) geplündert (2 Tage Ausfall${escorted ? ", Geleitschutz aktiv" : ""}).`);
  return loot;
}

export function raidSupplyConvoy(state: Game, routeId: string, raider?: 0 | 1 | "lord"): Game {
  const g = cloneGame(state);
  const route = g.supplyRoutes?.find((r) => r.id === routeId);
  if (!route || route.plunderCooldown > 0 || route.status === "plundered") return state;
  const pos = getSupplyConvoyPos(route);
  if (!pos) return state;
  const actor: 0 | 1 | "lord" = raider ?? g.turn;
  if (actor === "lord") {
    if (!g.lord || !isLordHostileTo(g.lord, route.owner)) return state;
    if (Math.abs(g.lord.x - pos.x) + Math.abs(g.lord.y - pos.y) > 1) return state;
  } else {
    if (actor === route.owner || g.coop) return state;
    const h = g.players[actor].hero;
    if (manhattan(h, pos) > 1) return state;
  }
  applySupplyPlunder(g, route, pos, actor);
  return g;
}

function stepSupplyRoutes(g: Game): void {
  const routes = g.supplyRoutes;
  if (!routes || routes.length === 0) return;
  let terrainCopied = false;
  for (let i = 0; i < routes.length; i++) {
    const r = routes[i];
    if (r.plunderCooldown > 0) {
      r.plunderCooldown -= 1;
      if (r.plunderCooldown <= 0) {
        r.plunderCooldown = 0;
        r.status = "active";
        r.blockaded = false;
      } else {
        r.status = "plundered";
        r.blockaded = false;
      }
      continue;
    }
    const pos = getSupplyConvoyPos(r);
    if (!pos) continue;
    const lordTruce = r.owner === 0 && g.truceUntilDay != null && g.day <= g.truceUntilDay;
    if (g.lord && !lordTruce && isLordHostileTo(g.lord, r.owner) && g.lord.x === pos.x && g.lord.y === pos.y) {
      applySupplyPlunder(g, r, pos, "lord");
      recordMove(g, { kind: "lord", id: "lord", name: g.lord.name, path: [pos], effect: { type: "raidRoute", x: pos.x, y: pos.y, textDe: convoyLossDe(g, g.lord.name, r, pos) }, side: r.owner });
      recordFactionMemory(g, "calder", "convoy_raided");
      pushCalderReaction(g, "convoy_raid", pos);
      continue;
    }
    let blocked = false;
    if (g.lord && !lordTruce && isLordHostileTo(g.lord, r.owner)) {
      if (Math.abs(g.lord.x - pos.x) + Math.abs(g.lord.y - pos.y) <= 1) blocked = true;
    }
    if (!blocked && !g.coop && !rivalPact(g)) {
      const foe = g.players[r.owner === 0 ? 1 : 0].hero;
      if (manhattan(foe, pos) <= 1) blocked = true;
    }
    if (!blocked) {
      for (let mi = 0; mi < g.monsters.length; mi++) {
        const m = g.monsters[mi];
        if (manhattan(m, pos) <= 1) {
          blocked = true;
          break;
        }
      }
    }
    if (blocked) {
      r.blockaded = true;
      r.status = "blockaded";
      r.unbrokenDays = 0;
      continue;
    }
    r.blockaded = false;
    r.status = "active";
    r.unbrokenDays += 1;
    if (r.path.length > 1) {
      const speed = r.tier === 1 ? 4 : r.tier === 2 ? 6 : 8;
      const stepPct = Math.max(10, Math.round((speed / (r.path.length - 1)) * 100));
      let nextProg = r.progress + r.direction * stepPct;
      if (nextProg >= 100) {
        nextProg = 100;
        r.direction = -1;
      } else if (nextProg <= 0) {
        nextProg = 0;
        r.direction = 1;
      }
      const last = r.path.length - 1;
      const from = Math.round((r.progress / 100) * last);
      const to = Math.round((nextProg / 100) * last);
      if (from !== to) {
        const leg = r.path.slice(Math.min(from, to), Math.max(from, to) + 1);
        recordMove(g, { kind: "convoy", id: r.id, name: "Versorgungswagen", path: from < to ? leg : leg.reverse() });
      }
      r.progress = nextProg;
      const trampleEvery = r.tier >= 3 ? 5 : 7;
      if (r.tier >= 2 && r.unbrokenDays > 0 && r.unbrokenDays % trampleEvery === 0) {
        for (let pi = 1; pi < r.path.length - 1; pi++) {
          const pt = r.path[pi];
          const k = pt.y * g.w + pt.x;
          if (g.terrain[k] === "grass") {
            if (!terrainCopied) {
              g.terrain = g.terrain.slice();
              terrainCopied = true;
            }
            g.terrain[k] = "road";
            break;
          }
        }
      }
    }
  }
}

export function nearestLivingSource(g: Game, tileX: number, tileY: number): "convoy" | "sawmill" | "mine" | null {
  let bestKind: "convoy" | "sawmill" | "mine" | null = null;
  let bestD = 5;
  for (const r of g.supplyRoutes ?? []) {
    if (r.status === "plundered") continue;
    const pos = getSupplyConvoyPos(r);
    if (!pos) continue;
    const d = Math.abs(pos.x - tileX) + Math.abs(pos.y - tileY);
    if (d < bestD) { bestD = d; bestKind = "convoy"; }
  }
  for (const t of g.towns) {
    if (!t.buildings.includes("sawmill") && !t.buildings.includes("foundry")) continue;
    const d = Math.abs(t.x - tileX) + Math.abs(t.y - tileY);
    if (d < bestD) { bestD = d; bestKind = "sawmill"; }
  }
  for (const m of g.mines) {
    if (m.owner == null || m.lordHold) continue;
    const d = Math.abs(m.x - tileX) + Math.abs(m.y - tileY);
    if (d < bestD) { bestD = d; bestKind = "mine"; }
  }
  return bestKind;
}

function supplyRouteMineYield(g: Game, mine: Mine, route: SupplyRoute | undefined): { res: number; bonusGold: number } {
  if (!route) return { res: mine.yield, bonusGold: 0 };
  if (route.plunderCooldown > 0 || route.status === "plundered") return { res: 0, bonusGold: 0 };
  let eff = mine.yield;
  if (route.path.length === 0) {
    eff = Math.max(1, Math.floor(eff * 0.75));
  } else if (route.resource === "crystal" || route.resource === "gems") {
    if (route.tier === 2 && g.day % 3 === 0) eff += 1;
    else if (route.tier === 3 && g.day % 2 === 0) eff += 1;
  } else if (route.tier === 2) {
    eff = Math.max(eff + 1, Math.round(eff * 1.25));
  } else if (route.tier === 3) {
    eff = Math.max(eff + 1, Math.round(eff * 1.5));
  }
  const town = g.towns.find((t) => t.id === route.townId);
  if (route.blockaded || route.status === "blockaded") {
    const armored = route.tier === 3 && route.resource === "ore" && Boolean(town?.buildings.includes("foundry"));
    eff = Math.floor(eff * (armored ? 0.75 : 0.5));
    return { res: eff, bonusGold: 0 };
  }
  const bonusGold = route.tier === 3 && Boolean(town?.buildings.includes("market")) ? 50 : 0;
  return { res: eff, bonusGold };
}

/** Was diese Mine morgen brächte, wenn ihr Wagen ungestört in diese Stadt führe: Ware für den eigenen Speicher oder Gold vom Käufer. */
export function caravanYield(g: Game, mine: Mine, town: Town): { res: number; gold: number } {
  const probe = { tier: computeSupplyTier(town, mine.resource), resource: mine.resource, townId: town.id, path: [town], plunderCooldown: 0, status: "active", blockaded: false } as unknown as SupplyRoute;
  const { res, bonusGold } = supplyRouteMineYield({ ...g, day: g.day + 1 }, mine, probe);
  return town.owner === mine.owner ? { res, gold: bonusGold } : { res: 0, gold: bonusGold + res * caravanPrice(g, town, mine.resource as MarketGood) };
}

/** Schickt den Wagen einer eigenen Mine in eine andere Stadt. Null heißt: wieder in die nächste eigene. */
export function sendCaravan(state: Game, x: number, y: number, townId: number | null): Game {
  const g = cloneGame(state);
  const mine = mineAt(g, x, y);
  if (!mine || mine.owner !== g.turn || mine.lordHold) return state;
  if (townId != null && mine.caravanTo == null && caravanMines(g, g.turn).length >= MAX_CARAVANS) return noted(state, `Höchstens ${MAX_CARAVANS} Minen können zugleich in andere Städte liefern.`);
  if (townId == null) delete mine.caravanTo;
  else mine.caravanTo = townId;
  const route = syncSupplyRoutes(g).find((r) => r.mineX === x && r.mineY === y);
  if (townId != null && (mine.caravanTo !== townId || !route?.path.length)) return noted(state, "Dorthin führt kein Weg.");
  pushLog(g, `Der Wagen mit ${RES_LABEL[mine.resource]} fährt jetzt nach ${g.towns.find((t) => t.id === route?.townId)?.name}.`);
  return g;
}

export type SupplyBlockadeReason = "none" | "lord" | "enemy_hero" | "monster" | "plundered";

export interface SupplyRouteReport {
  routeId: string;
  owner: 0 | 1;
  townId: number;
  mineX: number;
  mineY: number;
  resource: ResKey;
  tier: 1 | 2 | 3;
  status: SupplyStatus;
  convoyPos: { x: number; y: number } | null;
  baseYield: number;
  effectiveYield: number;
  potentialYield: number;
  bonusGold: number;
  potentialBonusGold: number;
  escorted: boolean;
  armored: boolean;
  blockadeReason: SupplyBlockadeReason;
  threatScore: number;
  dangerWarning: boolean;
  trampleDaysLeft: number | null;
  plunderCooldown: number;
}

export interface SupplyNetworkSummary {
  owner: 0 | 1;
  totalRoutes: number;
  activeRoutes: number;
  blockadedRoutes: number;
  plunderedRoutes: number;
  escortedRoutes: number;
  dangerRoutes: number;
  dailyYield: Record<ResKey, number>;
  lostYield: Record<ResKey, number>;
  reports: SupplyRouteReport[];
}

export function evaluateSupplyRouteStatus(g: Game, routeId: string): SupplyRouteReport | null {
  const route = g.supplyRoutes?.find((r) => r.id === routeId);
  if (!route) return null;
  const pos = getSupplyConvoyPos(route);
  const mine: Mine =
    g.mines.find((m) => m.x === route.mineX && m.y === route.mineY && m.owner === route.owner && !m.lordHold) ?? {
      x: route.mineX,
      y: route.mineY,
      resource: route.resource,
      yield: route.baseYield,
      owner: route.owner,
      lordHold: false,
    };
  const eff = supplyRouteMineYield(g, mine, route);
  const pot = supplyRouteMineYield(g, mine, {
    ...route,
    status: "active",
    blockaded: false,
    plunderCooldown: 0,
  });
  const town = g.towns.find((t) => t.id === route.townId);
  const escorted = pos ? isRouteEscorted(g, route, pos) : false;
  const armored = route.tier === 3 && route.resource === "ore" && Boolean(town?.buildings.includes("foundry"));
  const lordTruce = route.owner === 0 && g.truceUntilDay != null && g.day <= g.truceUntilDay;

  let blockadeReason: SupplyBlockadeReason = "none";
  if (route.plunderCooldown > 0 || route.status === "plundered") {
    blockadeReason = "plundered";
  } else if (pos) {
    if (g.lord && !lordTruce && isLordHostileTo(g.lord, route.owner) && Math.abs(g.lord.x - pos.x) + Math.abs(g.lord.y - pos.y) <= 1) {
      blockadeReason = "lord";
    } else if (!g.coop && !rivalPact(g)) {
      const foe = g.players[route.owner === 0 ? 1 : 0].hero;
      if (manhattan(foe, pos) <= 1) blockadeReason = "enemy_hero";
    }
    if (blockadeReason === "none") {
      for (let mi = 0; mi < g.monsters.length; mi++) {
        const m = g.monsters[mi];
        if (manhattan(m, pos) <= 1) {
          blockadeReason = "monster";
          break;
        }
      }
    }
  }

  let threat = 0;
  if (route.plunderCooldown > 0 || route.status === "plundered") threat += 40;
  else if (route.blockaded || route.status === "blockaded" || blockadeReason !== "none") threat += 25;

  if (pos) {
    if (g.lord && !lordTruce && isLordHostileTo(g.lord, route.owner)) {
      const dLord = Math.abs(g.lord.x - pos.x) + Math.abs(g.lord.y - pos.y);
      if (dLord <= 10) threat += Math.max(8, (11 - dLord) * 6);
    }
    if (!g.coop && !rivalPact(g)) {
      const foe = g.players[route.owner === 0 ? 1 : 0].hero;
      const dFoe = manhattan(foe, pos);
      if (dFoe <= 8) threat += Math.max(6, (9 - dFoe) * 5);
    }
    let minMon = Infinity;
    for (let mi = 0; mi < g.monsters.length; mi++) {
      const m = g.monsters[mi];
      const dm = manhattan(m, pos);
      if (dm < minMon) minMon = dm;
    }
    if (minMon <= 6) threat += Math.max(5, (7 - minMon) * 5);

    const ownHero = g.players[route.owner].hero;
    const partnerHero = g.coop ? g.players[route.owner === 0 ? 1 : 0].hero : null;
    const heroNear =
      manhattan(ownHero, pos) <= 2 ||
      (partnerHero != null && manhattan(partnerHero, pos) <= 2);
    if (heroNear) threat -= 15;
  }
  if (escorted) threat -= 20;
  if (armored) threat -= 10;
  const threatScore = Math.max(0, Math.min(100, Math.round(threat)));
  const dangerWarning = threatScore >= 60 || route.status !== "active";

  let trampleDaysLeft: number | null = null;
  if (route.tier >= 2 && route.path.length > 2) {
    let hasGrass = false;
    for (let pi = 1; pi < route.path.length - 1; pi++) {
      const pt = route.path[pi];
      if (g.terrain[pt.y * g.w + pt.x] === "grass") {
        hasGrass = true;
        break;
      }
    }
    if (hasGrass) {
      const trampleEvery = route.tier >= 3 ? 5 : 7;
      trampleDaysLeft = trampleEvery - (route.unbrokenDays % trampleEvery);
    }
  }

  return {
    routeId: route.id,
    owner: route.owner,
    townId: route.townId,
    mineX: route.mineX,
    mineY: route.mineY,
    resource: route.resource,
    tier: route.tier,
    status: route.status,
    convoyPos: pos ? { x: pos.x, y: pos.y } : null,
    baseYield: route.baseYield,
    effectiveYield: eff.res,
    potentialYield: pot.res,
    bonusGold: eff.bonusGold,
    potentialBonusGold: pot.bonusGold,
    escorted,
    armored,
    blockadeReason,
    threatScore,
    dangerWarning,
    trampleDaysLeft,
    plunderCooldown: route.plunderCooldown,
  };
}

export function getSupplyNetworkSummary(g: Game, player: 0 | 1): SupplyNetworkSummary {
  const dailyYield = blankRes();
  const lostYield = blankRes();
  const reports: SupplyRouteReport[] = [];
  let activeRoutes = 0;
  let blockadedRoutes = 0;
  let plunderedRoutes = 0;
  let escortedRoutes = 0;
  let dangerRoutes = 0;

  for (const r of g.supplyRoutes ?? []) {
    if (r.owner !== player) continue;
    const rep = evaluateSupplyRouteStatus(g, r.id);
    if (!rep) continue;
    reports.push(rep);
    if (rep.status === "active") activeRoutes += 1;
    else if (rep.status === "blockaded") blockadedRoutes += 1;
    else if (rep.status === "plundered") plunderedRoutes += 1;
    if (rep.escorted) escortedRoutes += 1;
    if (rep.dangerWarning) dangerRoutes += 1;
    const shop = buyerOf(g, r);
    dailyYield[shop ? "gold" : rep.resource] += shop ? rep.effectiveYield * caravanPrice(g, shop, rep.resource as MarketGood) : rep.effectiveYield;
    if (rep.bonusGold > 0) dailyYield.gold += rep.bonusGold;
    const lostRes = Math.max(0, rep.potentialYield - rep.effectiveYield);
    if (lostRes > 0) lostYield[shop ? "gold" : rep.resource] += shop ? lostRes * caravanPrice(g, shop, rep.resource as MarketGood) : lostRes;
    const lostGold = Math.max(0, rep.potentialBonusGold - rep.bonusGold);
    if (lostGold > 0) lostYield.gold += lostGold;
  }

  return {
    owner: player,
    totalRoutes: reports.length,
    activeRoutes,
    blockadedRoutes,
    plunderedRoutes,
    escortedRoutes,
    dangerRoutes,
    dailyYield,
    lostYield,
    reports,
  };
}

/** Paket C2: Hofhaltung zehrt ab Tag 16 täglich am Goldvorrat über dem Freibetrag. Wer weniger hortet, zahlt nichts. */
export const COURT_LEVY_SPEC = {
  fromDay: 16,
  freeGold: 20000,
  rate: 0.4,
} as const;

/** Abzug der Hofhaltung für einen Goldvorrat am Tagesbeginn (nach dem Einkommen). Nicht in incomeOf, weil er am Vorrat hängt, nicht am Ertrag. */
export function courtLevy(gold: number, day: number): number {
  return day >= COURT_LEVY_SPEC.fromDay ? Math.max(0, Math.round((gold - COURT_LEVY_SPEC.freeGold) * COURT_LEVY_SPEC.rate)) : 0;
}

function courtLevyText(name: string, levy: number): string {
  return `Hofhaltung von ${name}: −${levy} Gold (täglich ${Math.round(COURT_LEVY_SPEC.rate * 100)} % des Vorrats über ${COURT_LEVY_SPEC.freeGold}).`;
}

/** Aufschlag auf das Tagesgold durch Erntewoche und Steuererlass. Ein Minus wird nicht vergrößert. */
export function goldBonusOf(g: Game, side: 0 | 1, gold: number): number {
  const mul = (currentWeekEvent(g).id === "harvest" ? 1.25 : 1) + (g.players[side].decree === "tax" ? 0.2 : 0);
  return gold >= 0 ? Math.round(gold * mul) - gold : 0;
}

export type IncomeSource =
  | "mine" | "mine_bonus" | "tax" | "district" | "upkeep" | "works" | "silo" | "trade" | "caravan" | "estates" | "gear" | "province" | "spec" | "council" | "creed" | "tech" | "army" | "war";

/** Ein Posten im Kassenbuch. Alle Posten zusammen ergeben genau `incomeOf`. */
export interface IncomeEntry {
  res: ResKey;
  n: number;
  what: IncomeSource;
  place?: string;
}

/** Tagesertrag vor Wochenereignis, Erlass und Hofhaltung. Mit `book` schreibt die Rechnung jeden Posten mit, damit die Reichsübersicht nie eine zweite Rechnung braucht. */
export function incomeOf(g: Game, player: 0 | 1, book?: IncomeEntry[]): Record<ResKey, number> {
  const out = blankRes();
  const add = (res: ResKey, n: number, what: IncomeSource, place?: string) => {
    out[res] += n;
    if (book && n !== 0) book.push({ res, n, what, ...(place ? { place } : {}) });
  };
  const routes = g.supplyRoutes;
  for (const mine of g.mines) {
    if (mine.owner === player && !mine.lordHold) {
      let route: SupplyRoute | undefined;
      if (routes) {
        for (let i = 0; i < routes.length; i++) {
          const r = routes[i];
          if (r.owner === player && r.mineX === mine.x && r.mineY === mine.y) {
            route = r;
            break;
          }
        }
      }
      const { res, bonusGold } = supplyRouteMineYield(g, mine, route);
      const buyer = buyerOf(g, route);
      if (buyer) add("gold", res * caravanPrice(g, buyer, mine.resource as MarketGood), "caravan", buyer.name);
      else add(mine.resource, res, "mine");
      if (bonusGold > 0) add("gold", bonusGold, "mine_bonus");
    }
  }
  const isHarvest = seasonOfWeek(g.day).id === "harvest";
  for (const town of g.towns) {
    if (town.owner !== player) continue;
    const sum = getTownEconomySummary(g, town.id);
    const baseGold = 500 + (town.buildings.includes("market") ? 250 : 0);
    const harvestGold = isHarvest ? Math.round(baseGold * 1.15) : baseGold;
    const taxedGold = Math.round(harvestGold * sum.taxGoldMul);
    add("gold", taxedGold, "tax", town.name);
    add("gold", sum.slotGoldPerDay, "district", town.name);
    add("gold", -sum.upkeepGoldPerDay, "upkeep", town.name);
    let woodTown = (isHarvest ? 1 : 0) + (town.buildings.includes("sawmill") ? 2 : 0) + branchFx(town).wood;
    let oreTown = (town.buildings.includes("foundry") ? 2 : 0) + sum.slotOrePerDay;
    if (sum.edict === "foundry_quota") {
      if (woodTown > 0) woodTown += Math.max(1, Math.round(woodTown * 0.25));
      if (oreTown > 0) oreTown += Math.max(1, Math.round(oreTown * 0.25));
    }
    add("wood", woodTown, "works", town.name);
    add("ore", oreTown, "works", town.name);
    add("crystal", sum.slotCrystalPerDay, "district", town.name);
    if (sum.slotGemsEvery3Days > 0 && g.day % 3 === 0) add("gems", sum.slotGemsEvery3Days, "district", town.name);
    if (town.buildings.includes("silo")) {
      add("gold", 300, "silo", town.name);
      add("crystal", 1, "silo", town.name);
      add("gems", 1, "silo", town.name);
    }
  }
  add("gold", tradeRouteDailyNetGold(g, player), "trade");
  // Jeder eigene Held trägt bei, ganz gleich, welcher gerade geführt wird.
  const heroes = partiesOf(g.players[player]);
  for (const hero of heroes) {
    add("gold", rank(hero, "estates") * 200, "estates");
    if (hero.worn?.relic === "ledger") add("gold", 300, "gear");
    if (hero.gearRunes) {
      for (const art of Object.values(hero.worn)) {
        if (art && hero.gearRunes[art] === "greed") add("gold", 150, "gear");
      }
    }
  }
  if (provinceControl(g, player).active) add("gold", 150, "province");
  for (const hero of heroes) if (hero.spec === "warlord") add("gold", 100, "spec");
  const council = g.players[player].council ?? [];
  if (council.includes("realm1")) add("gold", 150, "council");
  if (council.includes("realm3")) {
    add("gold", 300, "council");
    add("crystal", 1, "council");
  }
  const treasury = treasuryGold(g.players[player]);
  if (treasury) add("gold", treasury, "creed");
  const techB = getTechBonuses(g, player);
  if (techB.townGoldBonusCap > 0) {
    const ownedTowns = g.towns.filter((t) => t.owner === player).length;
    add("gold", Math.min(techB.townGoldBonusCap, ownedTowns * 150), "tech");
  }
  if (g.day >= 15) {
    const armyPow = heroes.reduce((n, h) => n + power(h.army), 0);
    if (armyPow > 120) add("gold", -Math.round((armyPow - 120) * 2.5), "army");
  }
  // M5: Laufender Reichs- & Heeresunterhalt ab Tag 16, steigt mit der Kriegsdauer.
  // Bremst den passiven Goldstau im späten Spiel, ohne die frühe Wirtschaft (Tag 1–15) zu verändern.
  if (g.day > 15) {
    const lateDays = g.day - 15;
    const realmLevy = 300 + lateDays * 16;
    add("gold", -realmLevy, "war");
  }
  if (techB.dailyMineBonus > 0) {
    const hasMine = g.mines.some((m) => m.owner === player && !m.lordHold) ||
      g.towns.some((t) => t.owner === player && (t.buildings.includes("sawmill") || t.buildings.includes("foundry")));
    if (hasMine) {
      add("ore", techB.dailyMineBonus, "tech");
      add("wood", techB.dailyMineBonus, "tech");
    }
  }
  return out;
}

export const TRADE_PREVIEW_SPEC = {
  requiredBuilding: "market" as BuildingId,
  minGoldAmount: 1,
  minResourceQty: 1,
} as const;

export type TradeDirection = "buy" | "sell";

export type TradePreviewStatus = "ready" | "no_market" | "cannot_afford_gold" | "insufficient_resource" | "daily_limit";

export interface TradePreviewResult {
  allowed: boolean;
  status: TradePreviewStatus;
  reasonDe: string | null;
  townId: number;
  townName: string;
  resource: MarketGood;
  resourceLabelDe: string;
  dir: TradeDirection;
  goldCost: number;
  goldGain: number;
  resourceQty: number;
  goldDelta: number;
  resourceDelta: number;
  missingResources: Partial<Record<ResKey, number>>;
  maxRepeatsAffordable: number;
  resourcesBefore: Record<ResKey, number>;
  resourcesAfter: Record<ResKey, number>;
  summaryDe: string;
}

const TRADE_NO_MARKET_NOTE = "Diese Stadt hat keinen Marktplatz.";
const TRADE_NEED_GOLD_NOTE = "Der Markt will mehr Gold.";
const tradeNeedResourceNote = (resource: MarketGood) => `Zu wenig ${RES_LABEL[resource]}.`;
const tradeDailyLimitNote = (resource: MarketGood, left: number) =>
  `${RES_LABEL[resource]}: heute noch ${left} von ${MARKET_DAILY_UNIT_CAP} Einheiten handelbar (Käufe im Regionalmarkt zählen mit), nötig sind ${MARKET[resource].sellQty}. Morgen wieder.`;

/**
 * Preise des Marktplatzes. Gekauft wird zum Festpreis ohne Tageslimit. Verkauft wird zum Kurs des
 * Regionalmarkts und auf dessen Tagesmenge: Zwei Ankaufspreise für dieselbe Ware wären eine Geldmaschine.
 */
export function townMarketRate(g: Game, townId: number, resource: MarketGood) {
  const rate = MARKET[resource];
  const q = getMarketQuotes(g, g.turn, townId)[resource];
  return { ...rate, sellGold: Math.min(rate.sellGold, q.sellPrice * rate.sellQty), sellsLeft: Math.floor(q.dailyRemaining / rate.sellQty), regionalBuy: q.buyPrice, limitDe: q.dailyRemaining < rate.sellQty ? tradeDailyLimitNote(resource, q.dailyRemaining) : null };
}

export function trade(state: Game, resource: MarketGood, dir: TradeDirection): Game {
  if (state.mode !== "town" || state.focusTown == null || state.winner != null) return state;
  if (!MARKET[resource]) return state;
  const town0 = state.towns.find((t) => t.id === state.focusTown);
  if (!town0 || town0.owner !== state.turn || !nearTown(state, town0) || !town0.buildings.includes(TRADE_PREVIEW_SPEC.requiredBuilding)) {
    return state;
  }
  const rate = townMarketRate(state, town0.id, resource);
  const g = cloneGame(state);
  const res = g.players[g.turn].resources;
  const name = RES_LABEL[resource];
  if (dir === "buy") {
    if (res.gold < rate.buyGold) {
      g.note = TRADE_NEED_GOLD_NOTE;
      return g;
    }
    res.gold -= rate.buyGold;
    res[resource] += rate.buyQty;
    pushLog(g, `Gekauft: ${rate.buyQty} ${name} für ${rate.buyGold} Gold.`);
  } else {
    if (res[resource] < rate.sellQty) {
      g.note = tradeNeedResourceNote(resource);
      return g;
    }
    if (rate.sellsLeft < 1) {
      g.note = rate.limitDe ?? "";
      return g;
    }
    const ms = ensureMarketState(g);
    res[resource] -= rate.sellQty;
    res.gold += rate.sellGold;
    ms.dailyUsed[g.turn][resource] += rate.sellQty;
    ms.priceIndex[resource] = clampMarketIndex(ms.priceIndex[resource] - MARKET_DRIFT_PER_UNIT * rate.sellQty);
    pushLog(g, `Verkauft: ${rate.sellQty} ${name} für ${rate.sellGold} Gold.`);
  }
  return g;
}

/** Deterministische, pure Vorschau für trade(state, resource, dir) am Marktplatz der 3D-Festung. Single Source of Truth: simuliert trade() auf einer Kopie und garantiert 100 % Parität (tradePreview() === trade()). */
export function tradePreview(
  state: Game,
  resource: MarketGood,
  dir: TradeDirection,
): TradePreviewResult | null {
  if (state.mode !== "town" || state.focusTown == null || state.winner != null) return null;
  if (!MARKET[resource]) return null;
  const town = state.towns.find((t) => t.id === state.focusTown);
  if (!town || town.owner !== state.turn || !nearTown(state, town)) return null;
  const rate = townMarketRate(state, town.id, resource);

  const side = state.turn;
  const res = state.players[side].resources;
  const resourcesBefore: Record<ResKey, number> = { ...res };
  const resourceLabelDe = RES_LABEL[resource];
  const goldCost = dir === "buy" ? rate.buyGold : 0;
  const goldGain = dir === "sell" ? rate.sellGold : 0;
  const resourceQty = dir === "buy" ? rate.buyQty : rate.sellQty;
  const hasMarket = town.buildings.includes(TRADE_PREVIEW_SPEC.requiredBuilding);
  const maxRepeatsAffordable = !hasMarket
    ? 0
    : dir === "buy"
      ? Math.floor(res.gold / Math.max(TRADE_PREVIEW_SPEC.minGoldAmount, rate.buyGold))
      : Math.min(rate.sellsLeft, Math.floor(res[resource] / Math.max(TRADE_PREVIEW_SPEC.minResourceQty, rate.sellQty)));

  const missingResources: Partial<Record<ResKey, number>> = {};
  let status: TradePreviewStatus = "ready";
  let reasonDe: string | null = null;
  if (!hasMarket) {
    status = "no_market";
    reasonDe = TRADE_NO_MARKET_NOTE;
  } else if (dir === "buy" && res.gold < rate.buyGold) {
    status = "cannot_afford_gold";
    reasonDe = TRADE_NEED_GOLD_NOTE;
    missingResources.gold = rate.buyGold - res.gold;
  } else if (dir === "sell" && res[resource] < rate.sellQty) {
    status = "insufficient_resource";
    reasonDe = tradeNeedResourceNote(resource);
    missingResources[resource] = rate.sellQty - res[resource];
  } else if (dir === "sell" && rate.sellsLeft < 1) {
    status = "daily_limit";
    reasonDe = rate.limitDe;
  }

  if (status !== "ready") {
    return {
      allowed: false,
      status,
      reasonDe,
      townId: town.id,
      townName: town.name,
      resource,
      resourceLabelDe,
      dir,
      goldCost,
      goldGain,
      resourceQty,
      goldDelta: 0,
      resourceDelta: 0,
      missingResources,
      maxRepeatsAffordable: 0,
      resourcesBefore,
      resourcesAfter: { ...res },
      summaryDe: `Marktplatz (${resourceLabelDe}): ${reasonDe}`,
    };
  }

  const after = trade(state, resource, dir);
  const resourcesAfter: Record<ResKey, number> = { ...after.players[side].resources };
  const goldDelta = resourcesAfter.gold - resourcesBefore.gold;
  const resourceDelta = resourcesAfter[resource] - resourcesBefore[resource];
  const summaryDe = dir === "buy"
    ? `Marktplatz: ${resourceQty} ${resourceLabelDe} für ${goldCost} Gold kaufen (Gold: ${resourcesBefore.gold} → ${resourcesAfter.gold}, ${resourceLabelDe}: ${resourcesBefore[resource]} → ${resourcesAfter[resource]})`
    : `Marktplatz: ${resourceQty} ${resourceLabelDe} für ${goldGain} Gold verkaufen (${resourceLabelDe}: ${resourcesBefore[resource]} → ${resourcesAfter[resource]}, Gold: ${resourcesBefore.gold} → ${resourcesAfter.gold})`;

  return {
    allowed: true,
    status: "ready",
    reasonDe: null,
    townId: town.id,
    townName: town.name,
    resource,
    resourceLabelDe,
    dir,
    goldCost,
    goldGain,
    resourceQty,
    goldDelta,
    resourceDelta,
    missingResources: {},
    maxRepeatsAffordable,
    resourcesBefore,
    resourcesAfter,
    summaryDe,
  };
}

function thin(army: Stack[], keep: number): Stack[] {
  const out: Stack[] = [];
  for (const s of army) {
    const n = Math.max(0, Math.ceil(s.count * keep));
    if (n > 0) out.push({ unitId: s.unitId, count: n });
  }
  return out;
}



// Nash Profil + ALB-Fund: KI-Tie-Break per Codepoint statt localeCompare. localeCompare haengt von
// Browsersprache/ICU-Version ab (Determinismus) und initialisiert beim ersten Aufruf die ICU-Kollation
// (~6 ms CPU im ersten Tageswechsel). Fuer die IDs (a-z, 0-9, ":", ",", "-") gleiche Reihenfolge.
function cmpIdCodepoint(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

const lordTerrainCostCache = new WeakMap<Terrain[], Uint8Array>();

function getLordTerrainCosts(terrain: Terrain[]): Uint8Array {
  let costs = lordTerrainCostCache.get(terrain);
  if (costs && costs.length === terrain.length) return costs;
  const n = terrain.length;
  costs = new Uint8Array(n);
  for (let i = 0; i < n; i++) {
    const t = terrain[i];
    if (t === "water" || t === "mountain") costs[i] = 0;
    else if (t === "forest" || t === "sand") costs[i] = 2;
    else costs[i] = 1;
  }
  lordTerrainCostCache.set(terrain, costs);
  lordTerrainCostBuilds++;
  return costs;
}

let lordTerrainCostBuilds = 0;

/** Nur fuer Tests: liefert die Anzahl der Terrain-Kostentabellen-Builds seit dem letzten Aufruf und setzt sie auf 0. */
export function takeLordTerrainCostBuildsForTest(): number {
  const n = lordTerrainCostBuilds;
  lordTerrainCostBuilds = 0;
  return n;
}

interface LordFieldScratch {
  cap: number;
  distArr: Int32Array;
  prevArr: Int32Array;
  townMask: Uint8Array;
  stopMask: Uint8Array;
  b0: Int32Array;
  b1: Int32Array;
  b2: Int32Array;
}

let lordFieldScratch: LordFieldScratch | null = null;
let lordFieldScratchBuilds = 0;

/** Nur fuer Tests: verwirft den lordField-Scratch, damit der naechste Aufruf neu alloziert. */
export function resetLordFieldScratchForTest(): void {
  lordFieldScratch = null;
}

/** Nur fuer Tests: liefert die Anzahl der Scratch-Allokationen seit dem letzten Aufruf und setzt sie auf 0. */
export function takeLordFieldScratchBuildsForTest(): number {
  const n = lordFieldScratchBuilds;
  lordFieldScratchBuilds = 0;
  return n;
}

function ensureLordFieldScratch(n: number): LordFieldScratch {
  if (!lordFieldScratch || lordFieldScratch.cap < n) {
    lordFieldScratch = {
      cap: n,
      distArr: new Int32Array(n),
      prevArr: new Int32Array(n),
      townMask: new Uint8Array(n),
      stopMask: new Uint8Array(n),
      b0: new Int32Array(n),
      b1: new Int32Array(n),
      b2: new Int32Array(n),
    };
    lordFieldScratchBuilds++;
  }
  return lordFieldScratch;
}

let dailyAiPathWarmed = false;
let dailyAiPathWarmRuns = 0;

/** Nur fuer Tests: setzt die einmalige Klon-Vorwaermung zurueck und liefert die bisherige Laufzahl. */
export function resetDailyAiWarmForTest(): void {
  dailyAiPathWarmed = false;
  dailyAiPathWarmRuns = 0;
}

/** Nur fuer Tests: Anzahl der Klon-Vorwaermungen seit dem letzten Reset. */
export function dailyAiWarmRunsForTest(): number {
  return dailyAiPathWarmRuns;
}

/** Nur fuer Tests: erzwingt eine Klon-Vorwaermung auf genau diesem Spielstand (Isolationspruefung). */
export function warmDailyAiPathForTest(game: Game): void {
  dailyAiPathWarmed = false;
  warmDailyAiPathOnce(game);
}

// Nash Profil: Einmalige, deterministische, seiteneffektfreie Klon-Vorwaermung des Tages-KI-Pfads
// (actLord/lordField/evaluateCommanderIntent/Tages-Ticks) bei newGame/deserializeSave, damit V8
// Lazy-Bytecode + Ignition/IC-Kaltstart (~4 ms) nicht im ersten Tageswechsel liegen.
function warmDailyAiPathOnce(game: Game): void {
  if (dailyAiPathWarmed) return;
  dailyAiPathWarmed = true;
  const probe = cloneGame(game);
  probe.terrain = game.terrain;
  actLord(probe, [false]);
  syncCoopCapitalCountdown(probe, true);
  evaluateRoamerBehavior(probe);
  stepRaids(probe);
  tickWorldBoss(probe);
  tickSevenSeals(probe);
  tickCampaignChapter(probe);
  emitDailyWorldRumors(probe);
  dailyAiPathWarmRuns++;
}

function lordField(g: Game, lord: Lord, _stub: Hero) {
  const w = g.w;
  const h = g.h;
  const n = w * h;
  const start = lord.y * w + lord.x;
  const INF = 1_000_000;
  const sc = ensureLordFieldScratch(n);
  const distArr = sc.distArr;
  const prevArr = sc.prevArr;
  const townMask = sc.townMask;
  const stopMask = sc.stopMask;
  distArr.fill(INF, 0, n);
  prevArr.fill(-1, 0, n);

  const costs = getLordTerrainCosts(g.terrain);
  const towns = g.towns;
  const monsters = g.monsters;
  const p0 = g.players[0].hero;
  const p1 = g.players[1].hero;
  for (let i = 0; i < towns.length; i++) townMask[towns[i].y * w + towns[i].x] = 1;
  for (let i = 0; i < monsters.length; i++) stopMask[monsters[i].y * w + monsters[i].x] = 1;
  stopMask[p0.y * w + p0.x] = 1;
  stopMask[p1.y * w + p1.x] = 1;
  for (const o of g.players[0].reserve ?? []) stopMask[o.y * w + o.x] = 1;

  const maxCost = Math.min(200, Math.max(90, Math.floor((w + h) * 0.6)));
  distArr[start] = 0;
  const buckets = [sc.b0, sc.b1, sc.b2] as const;
  let len0 = 1;
  let len1 = 0;
  let len2 = 0;
  sc.b0[0] = start;
  const wMinus1 = w - 1;
  const hMinus1 = h - 1;

  for (let cost = 0; cost <= maxCost; cost++) {
    const slot = cost % 3;
    const curLen = slot === 0 ? len0 : slot === 1 ? len1 : len2;
    if (curLen === 0) {
      if (len0 === 0 && len1 === 0 && len2 === 0) break;
      continue;
    }
    const bucket = buckets[slot];
    const slot1 = slot === 2 ? 0 : slot + 1;
    const slot2 = slot1 === 2 ? 0 : slot1 + 1;
    const bNext1 = buckets[slot1];
    const bNext2 = buckets[slot2];
    let nextLen1 = slot1 === 0 ? len0 : slot1 === 1 ? len1 : len2;
    let nextLen2 = slot2 === 0 ? len0 : slot2 === 1 ? len1 : len2;

    for (let i = 0; i < curLen; i++) {
      const cur = bucket[i];
      if (distArr[cur] !== cost) continue;
      if (cur !== start && stopMask[cur]) continue;
      const x = cur % w;
      const y = (cur - x) / w;

      // Exact neighbor order: [+1,0], [-1,0], [0,+1], [0,-1]
      if (x < wMinus1) {
        const nk = cur + 1;
        if (!townMask[nk]) {
          const price = costs[nk];
          if (price !== 0) {
            const nd = cost + price;
            if (nd <= maxCost && nd < distArr[nk]) {
              distArr[nk] = nd;
              prevArr[nk] = cur;
              if (price === 1) bNext1[nextLen1++] = nk;
              else bNext2[nextLen2++] = nk;
            }
          }
        }
      }
      if (x > 0) {
        const nk = cur - 1;
        if (!townMask[nk]) {
          const price = costs[nk];
          if (price !== 0) {
            const nd = cost + price;
            if (nd <= maxCost && nd < distArr[nk]) {
              distArr[nk] = nd;
              prevArr[nk] = cur;
              if (price === 1) bNext1[nextLen1++] = nk;
              else bNext2[nextLen2++] = nk;
            }
          }
        }
      }
      if (y < hMinus1) {
        const nk = cur + w;
        if (!townMask[nk]) {
          const price = costs[nk];
          if (price !== 0) {
            const nd = cost + price;
            if (nd <= maxCost && nd < distArr[nk]) {
              distArr[nk] = nd;
              prevArr[nk] = cur;
              if (price === 1) bNext1[nextLen1++] = nk;
              else bNext2[nextLen2++] = nk;
            }
          }
        }
      }
      if (y > 0) {
        const nk = cur - w;
        if (!townMask[nk]) {
          const price = costs[nk];
          if (price !== 0) {
            const nd = cost + price;
            if (nd <= maxCost && nd < distArr[nk]) {
              distArr[nk] = nd;
              prevArr[nk] = cur;
              if (price === 1) bNext1[nextLen1++] = nk;
              else bNext2[nextLen2++] = nk;
            }
          }
        }
      }
    }

    if (slot === 0) {
      len0 = 0;
      len1 = nextLen1;
      len2 = nextLen2;
    } else if (slot === 1) {
      len1 = 0;
      len2 = nextLen1;
      len0 = nextLen2;
    } else {
      len2 = 0;
      len0 = nextLen1;
      len1 = nextLen2;
    }
  }

  // Clear only the sparse entity mask bits we set
  for (let i = 0; i < towns.length; i++) townMask[towns[i].y * w + towns[i].x] = 0;
  for (let i = 0; i < monsters.length; i++) stopMask[monsters[i].y * w + monsters[i].x] = 0;
  stopMask[p0.y * w + p0.x] = 0;
  stopMask[p1.y * w + p1.x] = 0;
  for (const o of g.players[0].reserve ?? []) stopMask[o.y * w + o.x] = 0;

  const dist = {
    has: (k: number) => k >= 0 && k < n && distArr[k] < INF,
    get: (k: number) => (k >= 0 && k < n && distArr[k] < INF ? distArr[k] : undefined),
  };
  const prev = {
    get: (k: number) => (k >= 0 && k < n && prevArr[k] >= 0 ? prevArr[k] : undefined),
  };
  return { dist, prev, start, w, h };
}


const CALDER_CONTACT_OPEN_DAY = 12;

/** Ohne Pause nahm er auf der Weltkarte alle zwei Tage dieselbe Stadt, und der Held ritt nur noch hinterher. */
function restFromCities(g: Game, lord: Lord): void {
  if (isWorld(g)) lord.cityRestUntil = g.day + WORLD_CALDER_REST;
}
const sparesCities = (g: Game, lord: Lord) => isWorld(g) && g.day < (lord.cityRestUntil ?? 0);


function calderPathOpen(field: ReturnType<typeof lordField>, lord: Lord, goal: { x: number; y: number }): boolean {
  if (goal.x === lord.x && goal.y === lord.y) return false;
  const path = reconstructLordPath(field, goal);
  return path.length > 0;
}

function homeForAvoid(g: Game): { x: number; y: number } {
  return g.towns.find((t) => t.owner === 0) ?? g.players[0].hero;
}

function calderPatrolGoal(
  g: Game,
  lord: Lord,
  field: ReturnType<typeof lordField>,
  avoidPlayer: boolean,
): { x: number; y: number } | null {
  const home = g.towns.find((t) => t.owner === 0) ?? g.players[0].hero;
  const mines = g.mines
    .filter((m) => !(m.x === lord.x && m.y === lord.y))
    .filter((m) => !avoidPlayer || manhattan(m, home) >= 20)
    .filter((m) => calderPathOpen(field, lord, m))
    .sort((a, b) => manhattan(lord, a) - manhattan(lord, b) || a.x - b.x || a.y - b.y);
  if (mines.length) {
    const pick = mines[(g.day + g.seed) % mines.length];
    return { x: pick.x, y: pick.y };
  }
  const w = g.w;
  const h = g.h;
  let best: { x: number; y: number; score: number } | null = null;
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      if (x === lord.x && y === lord.y) continue;
      if (!field.dist.has(y * w + x)) continue;
      if (avoidPlayer && manhattan({ x, y }, home) < 20) continue;
      const score = manhattan(lord, { x, y });
      if (score < 3 || score > 8) continue;
      if (!best || score > best.score || (score === best.score && (y < best.y || (y === best.y && x < best.x)))) {
        best = { x, y, score };
      }
    }
  }
  return best ? { x: best.x, y: best.y } : null;
}

function tuneCalderActivity(g: Game, lord: Lord, field: ReturnType<typeof lordField>, aiState: CommanderAiState): void {
  if (!lord.alive || g.coop) return;
  // Auf der Weltkarte zieht er gegen die nächste Stadt, nicht immer gegen die Heimat.
  const playerTown = sparesCities(g, lord) ? null : heldCities(g, 0).sort((a, b) => manhattan(lord, a) - manhattan(lord, b) || a.id - b.id)[0] ?? null;
  const contacted = g.towns.some((t) => t.lordHold && t.owner === 0);
  if (g.day < CALDER_CONTACT_OPEN_DAY) {
    const goal = aiState.targetPos;
    const targetsPlayer =
      aiState.targetId === "hero:0" ||
      (aiState.targetId?.startsWith("town:") === true &&
        g.towns.some((t) => t.owner === 0 && aiState.targetId === `town:${t.id}`));
    const hostilePush = (aiState.intent === "siege" || aiState.intent === "attack") && targetsPlayer;
    const nearPlayer =
      manhattan(lord, homeForAvoid(g)) < 22 ||
      (goal != null &&
        (manhattan(goal, g.players[0].hero) <= 12 || g.towns.some((t) => t.owner === 0 && manhattan(goal, t) <= 12)));
    const stuck = !goal || !calderPathOpen(field, lord, goal);
    if (hostilePush || nearPlayer || stuck || aiState.intent === "secure") {
      const patrol = calderPatrolGoal(g, lord, field, true);
      if (patrol) {
        aiState.intent = "raid";
        aiState.targetId = `patrol:${patrol.x},${patrol.y}`;
        aiState.targetPos = patrol;
        aiState.targetLabel = "Streifzug";
        aiState.reason = "GB74 Streifzug vor dem ersten Kontakt";
      }
    }
    return;
  }
  if (g.day <= 18 && playerTown && !contacted) {
    aiState.intent = "siege";
    aiState.targetId = `town:${playerTown.id}`;
    aiState.targetPos = { x: playerTown.x, y: playerTown.y };
    aiState.targetLabel = playerTown.name;
    aiState.reason = "GB74-Kontakt Vorstoss auf die Spielerfestung";
    return;
  }
  const stuck = !aiState.targetPos || !calderPathOpen(field, lord, aiState.targetPos);
  if (stuck || aiState.intent === "secure") {
    const owned = g.mines
      .filter((m) => m.owner === 0 && !m.lordHold && !(m.x === lord.x && m.y === lord.y) && calderPathOpen(field, lord, m))
      .sort((a, b) => manhattan(lord, a) - manhattan(lord, b) || a.x - b.x || a.y - b.y);
    if (owned.length) {
      aiState.intent = "raid";
      aiState.targetId = `mine:${owned[0].x},${owned[0].y}`;
      aiState.targetPos = { x: owned[0].x, y: owned[0].y };
      aiState.targetLabel = "Spielermine";
      aiState.reason = "GB74 Druck auf Spielerminen";
      return;
    }
    if (playerTown) {
      aiState.intent = "siege";
      aiState.targetId = `town:${playerTown.id}`;
      aiState.targetPos = { x: playerTown.x, y: playerTown.y };
      aiState.targetLabel = playerTown.name;
      aiState.reason = "GB74 Druck auf die Spielerfestung";
      return;
    }
    const patrol = calderPatrolGoal(g, lord, field, false);
    if (patrol) {
      aiState.intent = "raid";
      aiState.targetId = `patrol:${patrol.x},${patrol.y}`;
      aiState.targetPos = patrol;
      aiState.targetLabel = "Streifzug";
      aiState.reason = "GB74 Streifzug";
    }
  }
}

/** Wochenbeginn: Lager der Wildnis wachsen. Bruchteile verteilt ein Feld-Hash, damit auch 3 Oger im Schnitt genau um den Prozentsatz wachsen. */
function growCampsWeekly(g: Game): void {
  const rate = DIFFICULTY_RULES[g.difficulty ?? "kronmark"].campGrowth;
  if (rate <= 0 || g.day > GROWTH_LAST_DAY) return;
  let grown = false;
  for (const m of g.monsters) {
    if (m.rebelTownId != null) continue;
    m.army = m.army.map((s, i) => {
      const add = s.count * rate;
      const dice = ((Math.imul(m.x, 73856093) ^ Math.imul(m.y, 19349663) ^ Math.imul(g.day + i, 83492791) ^ Math.imul(g.seed, 2654435761)) >>> 0) % 1000;
      const n = Math.floor(add) + (dice < (add % 1) * 1000 ? 1 : 0);
      if (n > 0) grown = true;
      return n > 0 ? { ...s, count: s.count + n } : s;
    });
  }
  if (grown) pushLog(g, `Die Lager der Wildnis wachsen (rund +${Math.round(rate * 100)} % je Woche).`);
}

/** Wochenbeginn im Solo-Spiel: Der Verteidiger der Gegnerfestung wirbt an, solange er seine Festung haelt. */
function musterSoloDefender(g: Game): void {
  if (!g.solo || g.coop || g.day > GROWTH_LAST_DAY) return;
  const town = g.towns.find((t) => t.owner === 1 && !t.lordHold);
  if (!town) return;
  const mul = DIFFICULTY_RULES[g.difficulty ?? "kronmark"].defenderMuster * Math.min(DEFENDER_MUSTER_MAX_WEEK, Math.floor((g.day - 1) / 7)) * defenderMineFactor(g);
  const army = g.players[1].hero.army.map((s) => ({ ...s }));
  for (const { unitId, count } of DEFENDER_WEEKLY_MUSTER) {
    const n = Math.round(count * mul);
    const own = army.find((s) => s.unitId === unitId && !s.upgraded);
    if (own) own.count += n;
    else army.push({ unitId, count: n });
  }
  g.players[1].hero.army = army;
  const held = g.mines.filter((m) => m.owner === 1).length;
  pushLog(g, `${town.name} mustert neue Verteidiger, versorgt aus ${held} ${held === 1 ? "Mine" : "Minen"}. Späher schätzen das Heer auf Macht ${power(army)}.`);
}

/** Regeln für die Züge der Figuren beim Tageswechsel. Entfernungen in Feldern, waagrecht plus senkrecht. */
export const NPC_TURN_SPEC = {
  merchantSteps: 3,
  merchantTourDays: 14,
  merchantGold: 80,
  raidSteps: 2,
  raidRange: 12,
  /** Nur Rudel bis zu diesem Anteil der Heldenmacht brechen auf, damit der Spieler sie schlagen kann. */
  raidMaxPowerShare: 0.8,
  outriderEveryDays: 3,
  outriderRange: 14,
  searchNodes: 900,
} as const;

function recordMove(g: Game, move: NpcMove): void {
  (g.dayMoves ??= []).push(move);
}

/** Züge des letzten Tageswechsels, die diese Seite sehen darf: Wege nur im Sichtbereich, Schäden am eigenen Besitz immer. */
export function npcMovesFor(g: Game, side: 0 | 1): NpcMove[] {
  const out: NpcMove[] = [];
  for (const m of g.dayMoves ?? []) {
    let from = 0;
    let to = m.path.length - 1;
    while (from <= to && !inSightOf(g, m.path[from].x, m.path[from].y, side)) from++;
    while (to >= from && !inSightOf(g, m.path[to].x, m.path[to].y, side)) to--;
    const own = m.side != null && (g.coop || m.side === side);
    const seesEffect = m.effect != null && (own || inSightOf(g, m.effect.x, m.effect.y, side));
    if (from > to && !seesEffect) continue;
    const path = from <= to ? m.path.slice(from, to + 1) : [{ x: m.effect!.x, y: m.effect!.y }];
    if (path.length === 1 && !seesEffect) continue;
    out.push({ ...m, path, effect: seesEffect ? m.effect : undefined });
  }
  return out;
}

function npcBlockedCells(g: Game): Set<number> {
  const cells = new Set<number>();
  for (const t of g.towns) cells.add(t.y * g.w + t.x);
  for (const p of g.players) for (const h of partiesOf(p)) cells.add(h.y * g.w + h.x);
  for (const m of g.monsters) cells.add(m.y * g.w + m.x);
  for (const m of g.merchants ?? []) cells.add(m.y * g.w + m.x);
  if (g.lord?.alive) cells.add(g.lord.y * g.w + g.lord.x);
  return cells;
}

let npcPrev = new Int32Array(0);
let npcMark = new Int32Array(0);
let npcSearch = 1;

/**
 * Kürzester Weg bis neben das Ziel, ohne Startfeld. A* mit Knotengrenze: Reicht sie nicht, führt der Weg
 * zum nächstgelegenen erreichten Feld. Jeder Schritt führt näher ans Ziel oder kostet genau zwei Felder Umweg,
 * deshalb genügen zwei Stapel statt eines Heaps.
 */
function npcPath(g: Game, from: { x: number; y: number }, to: { x: number; y: number }, blocked: Set<number>): Array<{ x: number; y: number }> {
  const w = g.w;
  const start = from.y * w + from.x;
  if (npcPrev.length < w * g.h) {
    npcPrev = new Int32Array(w * g.h);
    npcMark = new Int32Array(w * g.h);
  }
  const prev = npcPrev;
  const mark = npcMark;
  // Je Suche zwei neue Marken: erreicht und abgeschlossen. So muss nichts gelöscht werden.
  const reached = (npcSearch += 2);
  mark[start] = reached;
  let closed = 0;
  let now = [start];
  let later: number[] = [];
  let best = start;
  let bestD = manhattan(from, to);
  while (bestD > 1 && closed < NPC_TURN_SPEC.searchNodes) {
    if (now.length === 0) {
      if (later.length === 0) break;
      now = later.reverse();
      later = [];
    }
    const k = now.pop()!;
    if (mark[k] === reached + 1) continue;
    mark[k] = reached + 1;
    closed += 1;
    const cx = k % w;
    const cy = (k / w) | 0;
    const d = Math.abs(cx - to.x) + Math.abs(cy - to.y);
    if (d < bestD) {
      best = k;
      bestD = d;
    }
    for (const [dx, dy] of SUPPLY_DIRS) {
      const x = cx + dx;
      const y = cy + dy;
      if (x < 1 || y < 1 || x >= w - 1 || y >= g.h - 1) continue;
      const nk = y * w + x;
      if (mark[nk] >= reached || blocked.has(nk)) continue;
      const t = g.terrain[nk];
      if (t === "water" || t === "mountain") continue;
      prev[nk] = k;
      mark[nk] = reached;
      (Math.abs(x - to.x) + Math.abs(y - to.y) < d ? now : later).push(nk);
    }
  }
  const path: Array<{ x: number; y: number }> = [];
  for (let k = best; k !== start; k = prev[k]) path.push({ x: k % w, y: (k / w) | 0 });
  return path.reverse();
}

/** Händler ziehen von Festung zu Festung. Bei der Ankunft zahlen sie dem Besitzer Marktgeld. */
function stepMerchants(g: Game): void {
  if (!g.merchants?.length) return;
  const blocked = npcBlockedCells(g);
  const kept = new Set<number>();
  for (const m of g.mines) kept.add(m.y * g.w + m.x);
  for (const c of g.chests) kept.add(c.y * g.w + c.x);
  for (const s of g.sites) if (!s.used) kept.add(s.y * g.w + s.x);
  for (const e of g.eventSites ?? []) if (!e.visited) kept.add(e.y * g.w + e.x);
  g.merchants.forEach((m, i) => {
    const from = { x: m.x, y: m.y };
    const home = m.toTownId;
    let goal = g.towns.find((t) => t.id === home);
    if (!goal || goal.lordHold || g.day > (m.tourUntil ?? 0)) {
      const open = g.towns.filter((t) => !t.lordHold && t.id !== home && manhattan(t, m) > 1);
      if (open.length === 0) return;
      goal = open[(g.seed + g.day + i * 5) % open.length];
      m.toTownId = goal.id;
      m.tourUntil = g.day + Math.max(NPC_TURN_SPEC.merchantTourDays, Math.ceil(manhattan(goal, m) / NPC_TURN_SPEC.merchantSteps) * 2);
    }
    blocked.delete(m.y * g.w + m.x);
    const steps = npcPath(g, m, goal, blocked).slice(0, NPC_TURN_SPEC.merchantSteps);
    while (steps.length && kept.has(steps[steps.length - 1].y * g.w + steps[steps.length - 1].x)) steps.pop();
    const end = steps[steps.length - 1] ?? from;
    m.x = end.x;
    m.y = end.y;
    blocked.add(m.y * g.w + m.x);
    const path = [from, ...steps];
    if (manhattan(m, goal) > 1) {
      if (steps.length) recordMove(g, { kind: "merchant", id: m.id, name: m.name, path });
      return;
    }
    m.tourUntil = 0;
    let textDe = `${m.name} handelt in ${goal.name}.`;
    if (goal.owner != null) {
      g.players[goal.owner].resources.gold += NPC_TURN_SPEC.merchantGold;
      textDe = `${m.name} handelt in ${goal.name}: +${NPC_TURN_SPEC.merchantGold} Gold Marktgeld für ${g.players[goal.owner].name}.`;
      if (sharedLog(g, goal.owner)) pushLog(g, textDe);
    }
    recordMove(g, { kind: "merchant", id: m.id, name: m.name, path, effect: { type: "trade", x: goal.x, y: goal.y, textDe }, ...(goal.owner != null ? { side: goal.owner } : {}) });
  });
}

/** Wachturm oder Zitadelle halten Streifzüge von den Minen im Umkreis ihrer Festung fern. */
function mineGuarded(g: Game, mine: Mine): boolean {
  return g.towns.some(
    (t) => t.owner === mine.owner && !t.lordHold && (t.buildings.includes("watch") || t.buildings.includes("citadel")) && manhattan(t, mine) <= FORTRESS_BATTLEFIELD_RADIUS,
  );
}

/** Die Chronik lesen zu zweit beide Spieler. Was nur eine Seite wissen darf, steht dort nur solo oder im Koop. */
function sharedLog(g: Game, side: 0 | 1): boolean {
  return !!g.coop || (!!g.solo && side === 0);
}

/**
 * Streifzüge: Rudel ziehen zu Minen der Spieler, vertreiben dort die Arbeiter und kehren in ihr Lager zurück.
 * Jeder Überfall beginnt mit einer Warnung (npcAlertsFor), das Rudel zieht erst in der nächsten Nacht los.
 */
function stepRaids(g: Game): void {
  const rule = DIFFICULTY_RULES[g.difficulty ?? "kronmark"];
  if (g.day < rule.raidFromDay) return;
  const raiders = g.monsters.filter((m) => m.raid); // Wer heute aufbricht, zieht erst morgen: eine Nacht Vorwarnung.
  const sides: ReadonlyArray<0 | 1> = g.solo || g.coop ? [0] : [0, 1];

  if (g.day % rule.raidEveryDays === 0) {
    for (const side of sides) {
      // Ein Rudel zählt zu der Seite, deren Festung seinem Ziel am nächsten liegt; im Solo und Koop gibt es nur eine.
      const running = g.monsters.filter((m) => m.raid && (sides.length === 1 || nearestTownOwner(g, m.raid) === side)).length;
      if (running >= rule.raids) continue;
      const limit = Math.max(...partiesOf(g.players[side]).map((h) => power(h.army)), g.coop ? power(g.players[1].hero.army) : 0) * NPC_TURN_SPEC.raidMaxPowerShare;
      const packs = g.monsters.filter((m) => !m.raid && m.rebelTownId == null && power(m.army) <= limit);
      const options: { pack: Monster; mine: Mine; d: number }[] = [];
      for (const mine of g.mines) {
        if (mine.owner == null || mine.lordHold || (!g.coop && mine.owner !== side)) continue;
        if (mineGuarded(g, mine) || g.monsters.some((m) => m.raid?.x === mine.x && m.raid.y === mine.y)) continue;
        for (const pack of packs) {
          const d = manhattan(pack, mine);
          if (d <= NPC_TURN_SPEC.raidRange) options.push({ pack, mine, d });
        }
      }
      // Nächstes Paar mit wirklich begehbarem Weg, höchstens sechs Versuche je Tag.
      const walls = options.length ? npcBlockedCells(g) : null;
      const pick = options.sort((a, b) => a.d - b.d).slice(0, 6).find(({ pack, mine }) => {
        const way = npcPath(g, pack, mine, walls!);
        return manhattan(way[way.length - 1] ?? pack, mine) <= 1;
      });
      if (!pick) continue;
      const { pack, mine } = pick;
      pack.raid = { x: mine.x, y: mine.y, home: { x: pack.x, y: pack.y } };
      if (sharedLog(g, mine.owner!)) {
        pushLog(g, `Späher warnen: ${pack.name} auf Streifzug, Ziel ist ${labelRes(mine.resource)} von ${g.players[mine.owner!].name} bei (${mine.x},${mine.y}). Ein Wachturm schützt Minen im Umkreis von ${FORTRESS_BATTLEFIELD_RADIUS} Feldern.`);
      }
    }
  }

  if (raiders.length === 0) return;
  const blocked = npcBlockedCells(g);
  for (const mine of g.mines) blocked.add(mine.y * g.w + mine.x);
  for (const m of raiders) {
    const raid = m.raid!;
    const mine = mineAt(g, raid.x, raid.y);
    const owner = mine?.owner ?? null;
    if (!mine || owner == null || mine.lordHold || mineGuarded(g, mine)) raid.back = true;
    // Ein überlegener Held in der Nähe hat Vorrang: Dann flieht das Rudel (evaluateRoamerBehavior).
    if (g.players.some((p) => partiesOf(p).some((h) => manhattan(h, m) <= 5 && power(h.army) >= power(m.army) * 1.4))) continue;
    if (g.dayMoves?.some((d) => d.effect?.type === "flee" && d.effect.x === m.x && d.effect.y === m.y)) continue;
    const goal = raid.back ? raid.home : raid;
    const from = { x: m.x, y: m.y };
    blocked.delete(m.y * g.w + m.x);
    const way = npcPath(g, m, goal, blocked);
    // Der Weg endet neben dem Ziel. Ins eigene Lager geht es ganz hinein, sonst rückte es mit jedem Streifzug näher.
    if (raid.back && !blocked.has(goal.y * g.w + goal.x) && manhattan(way[way.length - 1] ?? m, goal) === 1) way.push({ x: goal.x, y: goal.y });
    const steps = way.slice(0, NPC_TURN_SPEC.raidSteps);
    const end = steps[steps.length - 1] ?? from;
    m.x = end.x;
    m.y = end.y;
    blocked.add(m.y * g.w + m.x);
    const move: NpcMove = { kind: "roamer", name: m.name, path: [from, ...steps] };
    if (!raid.back && mine && owner != null && manhattan(m, mine) <= 1 && !mineHeldByHero(g, mine, m)) {
      mine.owner = null;
      raid.back = true;
      syncSupplyRoutes(g);
      const textDe = `Überfall: ${m.name} vertreibt die Arbeiter von ${g.players[owner].name}, ${labelRes(mine.resource)} bei (${mine.x},${mine.y}) ist verloren.`;
      if (sharedLog(g, owner)) pushLog(g, textDe);
      recordMove(g, { ...move, effect: { type: "captureMine", x: mine.x, y: mine.y, textDe }, side: owner });
      continue;
    }
    if (steps.length) recordMove(g, move);
    else if (!raid.back && mine && manhattan(m, mine) > 1) raid.back = true; // Weg versperrt: Rückzug
    if (raid.back && (steps.length === 0 || manhattan(m, raid.home) === 0)) delete m.raid;
  }
}

/** Ein Held mit Truppen auf der eigenen Mine hält sie gegen Streifzüge, ein Trupp ohne Held nur, wenn er halb so stark ist wie das Rudel. */
function mineHeldByHero(g: Game, mine: Mine, raider: Monster): boolean {
  return g.players.some((p, i) => (g.coop || i === mine.owner) && partiesOf(p).some((h) => h.x === mine.x && h.y === mine.y && (h.troop ? power(h.army) * 2 >= power(raider.army) : h.army.some((s) => s.count > 0))));
}

const LOSSES = new Set<NpcEffectType>(["captureTown", "captureMine", "raidRoute"]);
/** Meldungen für die Karte dieser Seite: laufende Streifzüge gegen eigene Minen und Verluste der letzten Nacht. */
export function npcAlertsFor(g: Game, side: 0 | 1): Array<{ x: number; y: number; textDe: string }> {
  const out: Array<{ x: number; y: number; textDe: string }> = [];
  for (const m of g.dayMoves ?? []) {
    const e = m.effect;
    if (!e || m.side == null || (!g.coop && m.side !== side) || !LOSSES.has(e.type)) continue;
    // Calder kann eine Mine auch für den eigenen Spieler sichern: Was jetzt ihm gehört, ist kein Verlust.
    const at = e.type === "raidRoute" ? null : e.type === "captureTown" ? g.towns.find((t) => t.x === e.x && t.y === e.y) : mineAt(g, e.x, e.y);
    if (at?.owner === m.side && !at.lordHold) continue;
    out.push({ x: e.x, y: e.y, textDe: e.textDe });
  }
  // P-83: Calder zieht gegen eine eigene Stadt. Die Warnung nennt auch, wer sie hält.
  const lord = g.lord;
  const prey = lord?.alive && !sparesCities(g, lord) && lord.aiState?.intent === "siege" ? g.towns.find((t) => lord.aiState!.targetId === `town:${t.id}` && !t.lordHold && (t.owner === side || (g.coop && t.owner != null))) : undefined;
  if (lord && prey && manhattan(lord, prey) <= lord.maxMp * 2) {
    const men = (prey.garrison ?? []).reduce((n, s) => n + s.count, 0);
    out.push({ x: prey.x, y: prey.y, textDe: `${lord.name} zieht gegen ${prey.name}. ${men ? `Die Wache zählt ${men}` : "Dort steht keine Wache"}. Schick ein Heer oder leg Truppen in die Garnison.` });
  }
  for (const m of g.monsters) {
    if (!m.raid || m.raid.back) continue;
    const mine = mineAt(g, m.raid.x, m.raid.y);
    if (!mine || mine.owner == null || mine.lordHold || (!g.coop && mine.owner !== side) || mineGuarded(g, mine)) continue;
    const nights = Math.max(1, Math.ceil((manhattan(m, mine) - 1) / NPC_TURN_SPEC.raidSteps));
    const when = nights === 1 ? "schon in der nächsten Nacht" : `frühestens in ${nights} Nächten`;
    out.push({ x: mine.x, y: mine.y, textDe: `${m.name} auf Streifzug gegen ${labelRes(mine.resource)} bei (${mine.x},${mine.y}), Überfall ${when}. ${canSplitUp(g) ? "Ein Held oder eine starke Rotte" : "Ein Held"} auf der Mine hält sie.` });
  }
  return out;
}

function nearestTownOwner(g: Game, pos: { x: number; y: number }): 0 | 1 | null {
  let best: Town | null = null;
  for (const t of g.towns) if (t.owner != null && (!best || manhattan(t, pos) < manhattan(best, pos))) best = t;
  return best?.owner ?? null;
}

/** Nebelwehrs Nachschub: Drei Minen halten den bisherigen Wochenzuwachs, jede weitere oder fehlende ändert ihn um ein Zehntel. */
function defenderMineFactor(g: Game): number {
  return 0.7 + 0.1 * Math.min(5, g.mines.filter((m) => m.owner === 1 && !m.lordHold).length);
}

/** Solo: Die Gegnerfestung schickt regelmäßig einen Trupp zur nächsten freien Mine auf ihrer Seite der Karte. */
function stepOutriders(g: Game): void {
  if (!g.solo || g.coop || g.day % NPC_TURN_SPEC.outriderEveryDays !== 0) return;
  const town = g.towns.find((t) => t.owner === 1 && !t.lordHold);
  if (!town) return;
  let mine: Mine | null = null;
  for (const m of g.mines) {
    if (m.owner != null || m.lordHold || manhattan(m, town) > NPC_TURN_SPEC.outriderRange) continue;
    if (g.towns.some((t) => t.owner === 0 && manhattan(t, m) <= manhattan(town, m))) continue;
    if (partiesOf(g.players[0]).some((h) => manhattan(h, m) <= 1) || g.monsters.some((c) => manhattan(c, m) <= 1)) continue;
    if (!mine || manhattan(m, town) < manhattan(mine, town)) mine = m;
  }
  if (!mine) return;
  const steps = npcPath(g, town, mine, npcBlockedCells(g));
  const end = steps[steps.length - 1] ?? town;
  if (manhattan(end, mine) > 1) return;
  mine.owner = 1;
  syncSupplyRoutes(g);
  recordMove(g, {
    kind: "outrider",
    name: `Trupp aus ${town.name}`,
    path: [{ x: town.x, y: town.y }, ...steps, { x: mine.x, y: mine.y }],
    effect: { type: "captureMine", x: mine.x, y: mine.y, textDe: `Ein Trupp aus ${town.name} besetzt ${labelRes(mine.resource)}.` },
    side: 1,
  });
}

/** Trupps, die Calder so weit unterlegen sind, hält er nicht für eine Schlacht an: Er reitet über sie hinweg. */
const OVERRUN_RATIO = 3;

/** Calder misst sich mit dem Heer, das ihm im Weg steht: dem stärksten an seiner Seite oder an der Stadt, die er bedrängt, sonst dem nächsten. */
function faceLord(g: Game, lord: Lord): void {
  const p = g.players[0];
  if (!p.reserve?.length) return;
  const towns = g.towns.filter((t) => t.owner === 0 && !t.lordHold && manhattan(t, lord) <= 1);
  const inReach = (h: Hero) => manhattan(h, lord) <= 1 || towns.some((t) => manhattan(h, t) <= 1);
  if (lord.stance !== "red" && g.day >= CALDER_CONTACT_OPEN_DAY && g.day > (lord.reprieveUntil ?? 0) && !(g.truceUntilDay != null && g.day <= g.truceUntilDay)) {
    for (const h of partiesOf(p)) {
      if (!h.troop || manhattan(h, lord) > 1 || power(h.army) * OVERRUN_RATIO >= power(lord.army)) continue;
      const textDe = `${lord.name} reitet ${h.name} nieder.`;
      recordMove(g, { kind: "lord", id: "lord", name: lord.name, path: [{ x: lord.x, y: lord.y }], effect: { type: "attack", x: h.x, y: h.y, textDe }, side: 0 });
      pushLog(g, textDe);
      loseParty(g, p, h);
    }
  }
  const near = partiesOf(p).sort((a, b) => Number(inReach(b)) - Number(inReach(a)) || (inReach(a) ? power(b.army) - power(a.army) : manhattan(a, lord) - manhattan(b, lord)) || (a.pid ?? 0) - (b.pid ?? 0))[0];
  lead(p, near.pid ?? 0);
}

function actLord(g: Game, clash: [boolean]): number {
  const lord = g.lord;
  if (!lord) return 0;
  if (lord.gold == null) lord.gold = 400;
  if (lord.initialPower == null) lord.initialPower = Math.max(1, power(lord.army));
  if (!lord.lastSeenHeroPos) lord.lastSeenHeroPos = [null, null];

  // Transparentes Einkommen (kein Offscreen-Cheating): Basis-Lager + gehaltene Minen
  const heldMines = g.mines.filter((m) => m.lordHold).length;
  // NAS 2b: Solo-Wachstum skaliert Einkommen und Wochen-Rekrutierung mit dem Tag (gedeckelt ab Tag 35).
  const grow = g.solo && !g.coop ? Math.min(g.day, 35) * (g.difficulty === "relaxed" ? 0.9 : g.difficulty === "iron" ? 1.55 : 1.3) : 0;
  lord.gold += 80 + heldMines * 60 + Math.round(grow * 85);

  if (!lord.alive) {
    if (!g.coop && g.day % 7 === 0 && lord.gold >= 300) {
      const wolves = Math.min(grow ? Math.round(grow * 4) : 8, Math.floor((lord.gold * 0.6) / 60));
      const bandits = Math.min(grow ? Math.round(grow * 0.8) : 4, Math.floor((lord.gold - wolves * 60) / 90));
      const spent = wolves * 60 + bandits * 90;
      if (wolves + bandits > 0) {
        lord.gold = Math.max(0, lord.gold - spent);
        lord.alive = true;
        lord.x = lord.campX;
        lord.y = lord.campY;
        lord.army = [
          ...(wolves > 0 ? [{ unitId: "wolf" as UnitId, count: wolves }] : []),
          ...(bandits > 0 ? [{ unitId: "bandit" as UnitId, count: bandits }] : []),
        ];
        lord.initialPower = Math.max(1, power(lord.army));
        pushLog(g, `${lord.name} wirbt im Lager regulär für ${spent} Gold neu.`);
      }
    }
    return 0;
  }

  // Pass 21 Koop-Skalierung: deterministisches Wochenwachstum für Fürst Calder (+35 %, Eisern +45 %)
  if (g.coop && g.day > 1 && (g.day - 1) % 7 === 0 && lord.army.length > 0) {
    const growthMul = getCoopCalderGrowthMul(g);
    lord.army = lord.army.map((st) => ({
      ...st,
      count: Math.min(COOP_CALDER_MAX_STACK_GROWTH, Math.max(st.count + 1, Math.round(st.count * growthMul))),
    }));
    pushLog(
      g,
      `${lord.name} zieht wöchentliche Koop-Verstärkung heran (+${Math.round((growthMul - 1) * 100)} %).`,
    );
  }

  // Transparente Wochen-Rekrutierung (nur aus eigenem Goldpool, kein Gratis-Spawn; im Lager günstiger als Feldsöldner)
  const atCamp = Math.abs(lord.x - lord.campX) + Math.abs(lord.y - lord.campY) <= 2;
  const hasOutpost = heldMines > 0 || g.towns.some((t) => t.lordHold);
  if (!g.coop && g.day > 1 && (g.day - 1) % 7 === 0 && lord.gold >= 180) {
    const wolfCost = atCamp || hasOutpost ? 60 : 75;
    const banditCost = atCamp || hasOutpost ? 90 : 110;
    const buyBandits = Math.min(grow ? Math.round(grow * 1.2) : 2, Math.floor((lord.gold * (grow ? 0.35 : 0.45)) / banditCost));
    const remGold = lord.gold - buyBandits * banditCost;
    const buyWolves = Math.min(grow ? Math.round(grow * 6) : 5, Math.floor((remGold * (grow ? 1 : 0.75)) / wolfCost));
    const spent = buyBandits * banditCost + buyWolves * wolfCost;
    if (buyWolves + buyBandits > 0 && spent <= lord.gold) {
      lord.gold -= spent;
      if (buyWolves > 0) {
        const existingW = lord.army.find((st) => st.unitId === "wolf");
        if (existingW) existingW.count += buyWolves;
        else lord.army.push({ unitId: "wolf", count: buyWolves });
      }
      if (buyBandits > 0) {
        const existingB = lord.army.find((st) => st.unitId === "bandit");
        if (existingB) existingB.count += buyBandits;
        else lord.army.push({ unitId: "bandit", count: buyBandits });
      }
      const where = atCamp ? "im Lager" : hasOutpost ? "an seinen Stützpunkten" : "im Feld";
      const parts: string[] = [];
      if (buyWolves > 0) parts.push(`+${buyWolves} Wölfe`);
      if (buyBandits > 0) parts.push(`+${buyBandits} Banditen`);
      pushLog(g, `${lord.name} verstärkt sich ${where} (${parts.join(", ")} für ${spent} Gold).`);
    }
  }

  // Anti-Maphack: Sichtprüfung für Helden (Radius 10 um Calder, 6 um Lager, 5 um eigene Minen)
  updateLordVision(g, lord);

  lord.mp = lord.maxMp;
  const stub = { skills: {}, trail: false } as Hero;
  // Richter AI1: Höchstens 1 Distanzfeld pro Tag!
  const field = lordField(g, lord, stub);
  const aiState = evaluateCommanderIntent(g, lord, field);
  tuneCalderActivity(g, lord, field, aiState);
  lord.aiState = aiState;

  if (aiState.intent === "retreat") {
    pushCalderReaction(g, "retreat", aiState.targetPos);
  } else if (aiState.intent === "siege" && aiState.targetId?.startsWith("town:")) {
    const tid = Number(aiState.targetId.slice(5));
    const t = g.towns.find((tw) => tw.id === tid);
    if (t && (t.economy?.order ?? 25) < -25) {
      pushCalderReaction(g, "siege_unrest", aiState.targetPos);
    }
  }

  let moved = false;
  let trail: Array<{ x: number; y: number }> = [{ x: lord.x, y: lord.y }];
  const act = (type: NpcEffectType, x: number, y: number, textDe: string, side?: 0 | 1 | null) => {
    recordMove(g, { kind: "lord", id: "lord", name: lord.name, path: trail, effect: { type, x, y, textDe }, ...(side != null ? { side } : {}) });
    trail = [{ x: lord.x, y: lord.y }];
  };
  for (const preyIdx of [0, 1] as const) {
    if (lord.stance === "red" && preyIdx === 0) continue;
    if (lord.stance === "blue" && preyIdx === 1) continue;
    const foe = g.players[preyIdx].hero;
    const distFoe = manhattan(lord, foe);
    const truceActive = preyIdx === 0 && g.truceUntilDay != null && g.day <= g.truceUntilDay;
    const earlyContactBlocked = !g.coop && g.day < CALDER_CONTACT_OPEN_DAY && preyIdx === 0;
    // NAS 2a: Solo-Held kaempft selbst; auch wenn er eine belagerte eigene Festung von der Nachbarseite deckt.
    const realClash = preyIdx === 0 && !!g.solo && !g.coop && foe.army.some((st) => st.count > 0);
    const guardedSiege = realClash && g.towns.some((tw) => tw.owner === 0 && !tw.lordHold && manhattan(lord, tw) <= 1 && manhattan(foe, tw) <= 1);
    const reprieved = realClash && g.day <= (lord.reprieveUntil ?? 0);
    // LOK-FAIL Batch 2: Calder erzwingt keinen Kampf gegen einen Helden, der auf seiner gefallenen eigenen Festung sitzt.
    const onFallenHome = realClash && g.towns.some((tw) => tw.owner === 0 && tw.lordHold && tw.x === foe.x && tw.y === foe.y);
    if (!onFallenHome && !reprieved && !earlyContactBlocked && !truceActive && (distFoe === 1 || guardedSiege) && aiState.intent !== "retreat" && power(lord.army) >= power(foe.army) * 1.05) {
      if (realClash) {
        clash[0] = true;
        act("attack", foe.x, foe.y, `${lord.name} greift ${foe.name} an!`, preyIdx);
        return 1;
      }
      act("attack", foe.x, foe.y, `${lord.name} greift ${foe.name} an!`, preyIdx);
      const ap = Math.max(1, power(lord.army));
      const dp = Math.max(1, power(foe.army));
      if (ap >= dp) {
        lord.army = thin(lord.army, Math.max(0.86, 1 - (dp / ap) * 0.18));
        wipeHero(g, preyIdx);
        pushLog(g, `${lord.name} schlägt ${foe.name}.`);
      } else {
        foe.army = thin(foe.army, Math.max(0.45, 1 - (ap / dp) * 0.4));
        lord.alive = false;
        lord.army = [];
        pushLog(g, `${foe.name} hält ${lord.name} auf.`);
        pushCalderReaction(g, "defeat", { x: lord.x, y: lord.y });
        if (g.coop) checkWinner(g);
      }
      moved = true;
      return 1;
    }
  }

  let goal = aiState.targetPos;
  if (goal && lord.alive && !g.coop && reconstructLordPath(field, goal).length === 0 && !(goal.x === lord.x && goal.y === lord.y)) {
    // Ziel unerreichbar (z. B. Monster sperrt den einzigen Weg): zum naechsten erreichbaren Feld in Zielrichtung.
    // Nash C0: Monster-Index einmal pro Fallback statt monsterAt() (findIndex ueber alle Monster) pro Feld.
    // Gleiche Auswahl inkl. Tie-Break; ohne Objekt-/Closure-Allokation pro Feld.
    const fw = g.w;
    const monsterIdxAt = new Int32Array(fw * g.h).fill(-1);
    for (let i = g.monsters.length - 1; i >= 0; i--) {
      const m = g.monsters[i];
      monsterIdxAt[m.y * fw + m.x] = i;
    }
    const lordPow = power(lord.army);
    let hasBest = false;
    let bestX = 0;
    let bestY = 0;
    let bestD = 0;
    let bestFd = 0;
    let hasBestMonster = false;
    let bmX = 0;
    let bmY = 0;
    let bmD = 0;
    let bmFd = 0;
    for (let y = 0; y < g.h; y++) {
      for (let x = 0; x < fw; x++) {
        const k = y * fw + x;
        const fd = field.dist.get(k);
        if (fd == null || (x === lord.x && y === lord.y)) continue;
        const d = Math.abs(x - goal.x) + Math.abs(y - goal.y);
        if (
          !hasBest || d < bestD || (d === bestD && fd < bestFd) ||
          (d === bestD && fd === bestFd && (y < bestY || (y === bestY && x < bestX)))
        ) {
          hasBest = true;
          bestX = x;
          bestY = y;
          bestD = d;
          bestFd = fd;
        }
        const mi = monsterIdxAt[k];
        if (
          mi >= 0 && lordPow >= power(g.monsters[mi].army) * 0.55 &&
          (!hasBestMonster || d < bmD || (d === bmD && fd < bmFd) ||
            (d === bmD && fd === bmFd && (y < bmY || (y === bmY && x < bmX))))
        ) {
          hasBestMonster = true;
          bmX = x;
          bmY = y;
          bmD = d;
          bmFd = fd;
        }
      }
    }
    if (hasBestMonster) goal = { x: bmX, y: bmY };
    else if (hasBest) goal = { x: bestX, y: bestY };

  }
  if (goal && lord.alive) {
    const path = reconstructLordPath(field, goal);
    for (const step of path) {
      if (!lord.alive || lord.mp <= 0) break;
      const price = stepPrice(terrainAt(g, step.x, step.y), stub);
      if (price == null || price > lord.mp) break;
      const mi = monsterAt(g, step.x, step.y);
      if (mi >= 0) {
        const m = g.monsters[mi];
        if (power(lord.army) < power(m.army) * 0.55) break;
        const ap = Math.max(1, power(lord.army));
        lord.army = thin(lord.army, Math.max(0.78, 1 - (power(m.army) / ap) * 0.28));
        if (lord.army.length === 0) {
          lord.alive = false;
          pushLog(g, `${m.name} reibt ${lord.name} auf.`);
          pushCalderReaction(g, "defeat", { x: lord.x, y: lord.y });
          break;
        }
        lord.mp -= price;
        lord.x = step.x;
        lord.y = step.y;
        trail.push({ x: step.x, y: step.y });
        g.monsters.splice(mi, 1);
        pushLog(g, `${lord.name} räumt ${m.name} weg.`);
        act("clearCamp", step.x, step.y, `${lord.name} räumt ein Lager weg: ${m.name}.`);
        moved = true;
        continue;
      }
      if (heroAt(g, step.x, step.y) != null) break;
      const stepTown = townAt(g, step.x, step.y);
      if (stepTown && sparesCities(g, lord)) break;
      if (stepTown && !stepTown.lordHold && isLordHostileTo(lord, stepTown.owner)) {
        const townTruce = stepTown.owner === 0 && g.truceUntilDay != null && g.day <= g.truceUntilDay;
        if (townTruce) break;
        if (!g.coop && g.day < CALDER_CONTACT_OPEN_DAY && stepTown.owner === 0) break;
        const defenders = (stepTown.garrison ?? []).filter((st) => st.count > 0);
        const wallMul = wallMulOf(g, stepTown);
        const garPow = power(defenders) * wallMul;
        const lordPow = Math.max(1, power(lord.army));
        if (lordPow < garPow) break;
        if (garPow > 0) {
          lord.army = thin(lord.army, Math.max(0.55, 1 - (garPow / lordPow) * 0.45));
          if (lord.army.length === 0) {
            lord.alive = false;
            pushLog(g, `Die Garnison von ${stepTown.name} reibt ${lord.name} auf.`);
            pushCalderReaction(g, "defeat", { x: step.x, y: step.y });
            break;
          }
        }
        lord.mp -= price;
        lord.x = step.x;
        lord.y = step.y;
        trail.push({ x: step.x, y: step.y });
        moved = true;
        stepTown.garrison = [];
        stepTown.lordHold = true;
        restFromCities(g, lord);
        lord.gold = (lord.gold ?? 0) + 220;
        syncSupplyRoutes(g);
        pruneInvalidTradeRoutes(g);
        syncCoopCapitalCountdown(g, false);
        recordFactionMemory(g, "calder", "convoy_raided");
        pushLog(g, `${lord.name} besetzt ${stepTown.name}!`);
        act("captureTown", step.x, step.y, `${lord.name} besetzt ${stepTown.name}!`, stepTown.owner);
        pushWorldTicker(g, {
          day: g.day,
          category: "calder",
          speaker: lord.name,
          text: `${stepTown.name} fällt unter die Eisenmark-Besatzung!`,
          targetPos: { x: stepTown.x, y: stepTown.y },
        });
        continue;
      }
      lord.mp -= price;
      lord.x = step.x;
      lord.y = step.y;
      trail.push({ x: step.x, y: step.y });
      moved = true;
      if (g.supplyRoutes?.length) {
        for (let si = 0; si < g.supplyRoutes.length; si++) {
          const sr = g.supplyRoutes[si];
          if (sr.plunderCooldown > 0 || sr.status === "plundered") continue;
          if (!isLordHostileTo(lord, sr.owner)) continue;
          const srTruce = sr.owner === 0 && g.truceUntilDay != null && g.day <= g.truceUntilDay;
          if (srTruce) continue;
          const cPos = getSupplyConvoyPos(sr);
          if (cPos && cPos.x === step.x && cPos.y === step.y) {
            applySupplyPlunder(g, sr, cPos, "lord");
            act("raidRoute", cPos.x, cPos.y, convoyLossDe(g, lord.name, sr, cPos), sr.owner);
            recordFactionMemory(g, "calder", "convoy_raided");
            pushCalderReaction(g, "convoy_raid", cPos);
          }
        }
      }
      const mine = mineAt(g, step.x, step.y);
      if (mine && !(mine.owner === 0 && truceHolds(g))) {
        if (lord.stance === "foe") {
          const robbed = mine.owner;
          const wasPlayerOwned = robbed != null;
          if (!mine.lordHold) act("captureMine", step.x, step.y, `${lord.name} besetzt ${labelRes(mine.resource)}.`, robbed);
          mine.owner = null;
          mine.lordHold = true;
          syncSupplyRoutes(g);
          lord.gold = (lord.gold ?? 0) + 120;
          pushLog(g, `${lord.name} besetzt ${labelRes(mine.resource)}.`);
          if (wasPlayerOwned) {
            recordFactionMemory(g, "calder", "convoy_raided");
            pushCalderReaction(g, "convoy_raid", { x: step.x, y: step.y });
          }
        } else {
          const friend = lord.stance === "red" ? 0 : 1;
          if (mine.owner !== friend) act("captureMine", step.x, step.y, `${lord.name} sichert ${labelRes(mine.resource)} für ${g.players[friend].name}.`, friend);
          mine.owner = friend;
          mine.lordHold = false;
          syncSupplyRoutes(g);
          pushLog(g, `${lord.name} sichert ${labelRes(mine.resource)} für ${g.players[friend].name}.`);
        }
      }
    }
  }
  // P0.1: Belagerungs-Auflösung aus direkter Nachbarschaft (lordField blockt Stadt-Felder im Routing)
  if (lord.alive && aiState.intent === "siege" && aiState.targetId?.startsWith("town:")) {
    const tid = Number(aiState.targetId.slice(5));
    const siegeTown = g.towns.find((tw) => tw.id === tid);
    if (
      siegeTown &&
      !siegeTown.lordHold &&
      isLordHostileTo(lord, siegeTown.owner) &&
      manhattan(lord, siegeTown) <= 1
    ) {
      const townTruce = siegeTown.owner === 0 && g.truceUntilDay != null && g.day <= g.truceUntilDay;
      const earlySiegeBlocked = !g.coop && g.day < CALDER_CONTACT_OPEN_DAY && siegeTown.owner === 0;
      const heroDefending = g.players.some(
        (pl, pi) =>
          (pi === siegeTown.owner || g.coop) &&
          partiesOf(pl).some((h) => h.army.some((st) => st.count > 0) && manhattan(h, siegeTown) <= 1),
      );
      const coopDoubleCapBlocked = Boolean(g.coop && g.coopCapitalCountdown != null);
      if (!townTruce && !earlySiegeBlocked && !heroDefending && !coopDoubleCapBlocked) {
        const defenders = (siegeTown.garrison ?? []).filter((st) => st.count > 0);
        const wallMul = wallMulOf(g, siegeTown);
        const garPow = Math.max(20, power(defenders)) * wallMul;
        const lordPow = Math.max(1, power(lord.army));
        if (lordPow >= garPow) {
          if (garPow > 0) {
            lord.army = thin(lord.army, Math.max(0.55, 1 - (garPow / lordPow) * 0.45));
            if (lord.army.length === 0) {
              lord.alive = false;
              pushLog(g, `Die Garnison von ${siegeTown.name} reibt ${lord.name} auf.`);
              pushCalderReaction(g, "defeat", { x: siegeTown.x, y: siegeTown.y });
            }
          }
          if (lord.alive) {
            siegeTown.garrison = [];
            siegeTown.lordHold = true;
            restFromCities(g, lord);
            lord.gold = (lord.gold ?? 0) + 220;
            syncSupplyRoutes(g);
            pruneInvalidTradeRoutes(g);
            syncCoopCapitalCountdown(g, false);
            recordFactionMemory(g, "calder", "convoy_raided");
            pushLog(g, `${lord.name} besetzt ${siegeTown.name}!`);
            act("captureTown", siegeTown.x, siegeTown.y, `${lord.name} besetzt ${siegeTown.name}!`, siegeTown.owner);
            pushWorldTicker(g, {
              day: g.day,
              category: "calder",
              speaker: lord.name,
              text: `${siegeTown.name} fällt unter die Eisenmark-Besatzung!`,
              targetPos: { x: siegeTown.x, y: siegeTown.y },
            });
            moved = true;
          }
        }
      }
    }
  }
  if (trail.length > 1) recordMove(g, { kind: "lord", id: "lord", name: lord.name, path: trail });
  if (lord.alive && !moved) pushLog(g, `${lord.name} hält Position (${AI_INTENT_LABELS_DE[aiState.intent].name}).`);
  return 1;
}

/** Max der Coole empfängt auch mit leerem Karren: Bei ihm gibt es mehr als Ware. */
export function merchantOpen(m: WanderingMerchant): boolean {
  return m.stock.length > 0 || m.name === RUNE_SMITH.name;
}

/** Gegeneinander hat jeder Spieler seinen eigenen Auftrag und seine eigene Höhle, solo und im Koop gibt es einen gemeinsamen. */
export const pendulumQuest = (g: Game): Quest | undefined => g.quests?.find((q) => q.id === "pendulum" && (q.by == null || q.by === g.turn));
const caveId = (by?: 0 | 1) => (by == null ? "pendulum" : `pendulum-${by}`);
export const pendulumCave = (g: Game): Site | undefined => {
  const quest = pendulumQuest(g);
  return quest && g.sites.find((s) => s.id === caveId(quest.by));
};

/** Nimmt die Aufgabe an: Die Höhle entsteht einen kurzen Ritt entfernt, der Weg dorthin wird aufgedeckt. */
export function acceptPendulum(state: Game): Game {
  const smith = state.merchants?.find((m) => m.id === state.activeMerchantId && m.name === RUNE_SMITH.name);
  if (state.mode !== "map" || !smith || pendulumQuest(state)) return state;
  const g = cloneGame(state);
  const hero = g.players[g.turn].hero;
  const taken = new Set<number>();
  for (const o of [...g.towns, ...g.monsters, ...g.mines, ...g.chests, ...g.sites, ...(g.eventSites ?? []), ...(g.merchants ?? []), ...(g.sevenSeals?.activeRifts ?? []), ...g.players.map((p) => p.hero), ...(g.lord?.alive ? [g.lord] : [])]) taken.add(idx(o.x, o.y, g.w));
  const start = idx(hero.x, hero.y, g.w);
  const from = new Map<number, { back: number; d: number }>([[start, { back: -1, d: 0 }]]);
  const free: number[] = [];
  // Die Karte wächst beim Durchlaufen: Breitensuche über begehbare, unbesetzte Felder.
  for (const [cell, { d }] of from) {
    if (d >= 7) free.push(cell);
    if (d >= 11) continue;
    for (const [dx, dy] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) {
      const x = (cell % g.w) + dx, y = Math.floor(cell / g.w) + dy, next = idx(x, y, g.w);
      if (x < 1 || y < 1 || x >= g.w - 1 || y >= g.h - 1 || from.has(next) || taken.has(next) || stepPrice(terrainAt(g, x, y), hero) == null) continue;
      from.set(next, { back: cell, d: d + 1 });
    }
  }
  const spots = free.length ? free : [...from.keys()].slice(1);
  if (!spots.length) return noted(state, "Hier ist kein Weg frei. Sprich ihn an einem offenen Ort noch einmal an.");
  const spot = spots[(g.seed + g.day) % spots.length];
  for (let c = spot; c >= 0; c = from.get(c)!.back) paintSightFor(g, g.turn, c % g.w, Math.floor(c / g.w), c === spot ? 3 : 1);
  const by = g.solo || g.coop ? undefined : g.turn;
  g.sites.push({ id: caveId(by), x: spot % g.w, y: Math.floor(spot / g.w), kind: "cave", title: PENDULUM.cave, text: PENDULUM.text, used: false });
  g.quests.push({ id: "pendulum", title: PENDULUM.quest, text: `${RUNE_SMITH.name} schickt dich in die ${PENDULUM.cave}.`, done: false, ...(by == null ? {} : { by }) });
  pushLog(g, `Auftrag von ${RUNE_SMITH.name}: Die ${PENDULUM.cave} ist auf der Karte eingezeichnet.`);
  return g;
}

/** Was das Dunkel verlangt: ein Fünftel der häufigsten Truppenart, egal auf wie viele Trupps sie verteilt ist. Null, wenn das Heer dafür zu klein ist. */
export function pendulumOffering(army: Stack[]): { unitId: Stack["unitId"]; count: number } | null {
  const sum = (id: Stack["unitId"]) => army.reduce((n, s) => n + (s.unitId === id ? s.count : 0), 0);
  const unitId = army.reduce<Stack["unitId"] | null>((best, s) => (best == null || sum(s.unitId) > sum(best) ? s.unitId : best), null);
  if (!unitId) return null;
  const count = Math.max(1, Math.floor(sum(unitId) * PENDULUM.offering));
  return sum(unitId) > count ? { unitId, count } : null;
}

/** Das Heer des Schattens, genau so, wie es danach im Kampf steht. */
export function pendulumShadow(g: Game, pick: EventPick): Stack[] {
  const army = g.players[g.turn].hero.army.filter((s) => s.count > 0);
  const least = (PENDULUM.minPower + PENDULUM.minPowerPerDay * g.day) * PENDULUM.share[pick];
  const share = Math.max(PENDULUM.share[pick], least / Math.max(1, power(army)));
  return army.map((s) => ({ unitId: s.unitId, count: Math.max(1, Math.round(s.count * share)) }));
}

function enterCave(g: Game, site: Site, pick: EventPick): Game {
  const hero = g.players[g.turn].hero;
  const quest = pendulumQuest(g);
  const shadow = pendulumShadow(g, pick);
  if (!quest || !shadow.length) return g;
  if (pick === "c") {
    const gift = pendulumOffering(hero.army);
    if (!gift) {
      g.note = "Dein Heer ist zu klein für ein Opfer.";
      return g;
    }
    let owed = gift.count;
    for (const s of hero.army.filter((t) => t.unitId === gift.unitId).sort((a, b) => b.count - a.count)) {
      const given = Math.min(owed, s.count);
      s.count -= given;
      owed -= given;
    }
    hero.army = hero.army.filter((s) => s.count > 0);
    pushLog(g, `Das Dunkel behält ${UNITS[gift.unitId].name} ×${gift.count}.`);
  }
  quest.pick = pick;
  site.used = true;
  g.event = null;
  g.note = "";
  const side = [[0, 1], [1, 0], [-1, 0], [0, -1]].map(([dx, dy]) => ({ x: site.x + dx, y: site.y + dy })).find((p) => !blocked(g, p.x, p.y, { x: -1, y: -1 }, g.turn)) ?? site;
  hero.x = side.x;
  hero.y = side.y;
  g.monsters.push({ x: site.x, y: site.y, name: PENDULUM.foe, army: shadow });
  beginCombat(g, "monster", shadow, g.monsters.length - 1, site.x, site.y, side.x, side.y);
  pushLog(g, `${PENDULUM.foe} löst sich von der Wand.`);
  return g;
}

/** Niederlage oder Rückzug: Der Schatten verschwindet, die Höhle bleibt offen. */
function closeCave(g: Game, at: number) {
  g.monsters.splice(at, 1);
  const site = pendulumCave(g);
  if (site) site.used = false;
  delete pendulumQuest(g)?.pick;
}

function settleQuests(g: Game) {
  const p = pendulumQuest(g);
  if (p?.pick && !p.done && !g.combat) {
    p.done = true;
    if (p.pick === "b") {
      g.players[g.turn].resources.gold += PENDULUM.lightGold;
      pushLog(g, `Im Licht lag Gold: +${PENDULUM.lightGold} Gold.`);
    }
    pushLog(g, "Das Pendel steht still, für eine Weile.");
  }
  const q = g.quests?.find((item) => item.id === "wyrm" && !item.done);
  if (!q) return;
  if (g.monsters.some((m) => /wyrm/i.test(m.name) || m.army.some((s) => s.unitId === "wyrm"))) return;
  q.done = true;
  g.players[g.turn].resources.gold += 800;
  pushLog(g, "Der Eremit hält Wort. 800 Gold für den Wyrm.");
}

export function resolveEvent(state: Game, pick: EventPick | "leave"): Game {
  if (!state.event || state.mode === "combat") return state;
  const g = cloneGame(state);
  const site = g.sites.find((s) => s.id === g.event);
  if (!site || site.used) {
    g.event = null;
    return g;
  }
  if (pick === "leave") {
    g.event = null;
    g.note = "";
    return g;
  }
  const hero = g.players[g.turn].hero;
  const res = g.players[g.turn].resources;
  if (site.kind === "cave") return enterCave(g, site, pick);
  if (site.kind === "shrine") {
    if (pick === "a") {
      res.gold += 500;
      pushLog(g, "Der Schrein gibt 500 Gold.");
    } else {
      hero.maxMp += 2;
      hero.mp += 2;
      pushLog(g, "Der Schrein weitet den Marsch.");
    }
  } else if (site.kind === "hermit") {
    if (pick === "a") {
      if (!g.quests.some((q) => q.id === "wyrm")) {
        g.quests.push({
          id: "wyrm",
          title: "Der Wyrm",
          text: "Der Eremit zahlt 800 Gold, wenn der Jungwyrm fällt.",
          done: false,
        });
      }
      res.gold += 100;
      pushLog(g, "Der Eremit gibt den Auftrag und 100 Gold.");
      settleQuests(g);
    } else {
      hero.xp += 40;
      pushLog(g, "Eine Geschichte, und Erfahrung.");
      tryLevel(g);
    }
  } else if (site.kind === "watchtower") {
    if (pick === "a") {
      paintSightFor(g, g.turn, site.x, site.y, 12);
      pushLog(g, "Der Aussichtsturm lichtet den Nebel weithin.");
    } else {
      hero.xp += 30;
      pushLog(g, "Die Karten des Turms geben Erfahrung.");
      tryLevel(g);
    }
  } else if (site.kind === "well") {
    if (pick === "a") {
      hero.mp = Math.max(hero.mp, moveOf(hero)) + 4;
      const cap = maxManaOf(hero);
      if (cap > 0) hero.mana = cap;
      pushLog(g, cap > 0 ? "Die Heilquelle füllt Marsch und Mana auf." : "Die Heilquelle frischt den Marsch auf (+4).");
    } else {
      res.crystal += 1;
      res.gems += 1;
      hero.xp += 20;
      pushLog(g, "Die Quelle schenkt Kristall, Edelstein und Erfahrung.");
      tryLevel(g);
    }
  } else if (site.kind === "wonder") {
    if (pick === "a") {
      hero.attack += 1;
      hero.defense += 1;
      paintSightFor(g, g.turn, site.x, site.y, 14);
      checkExplorationMilestones(g, g.turn);
      pushLog(g, `${site.title} weiht ${hero.name}: +1 Angriff, +1 Verteidigung & weite Sicht.`);
    } else {
      res.gold += 600;
      res.crystal += 2;
      res.gems += 2;
      hero.xp += 45;
      pushLog(g, `${site.title} birgt Schätze: +600 Gold, +2 Kristalle, +2 Edelsteine & +45 EP.`);
      tryLevel(g);
    }
  } else if (res.gold < 300 && pick === "a") {
    g.note = "Das Lager will 300 Gold.";
    return g;
  } else if (pick === "a") {
    res.gold -= 300;
    joinArmy(hero.army, "wolf", 4);
    pushLog(g, "Vier Wölfe stoßen gegen Gold dazu.");
  } else {
    hero.mp += 6;
    pushLog(g, "Rast. Sechs Marsch zurück.");
  }
  site.used = true;
  g.event = null;
  settleQuests(g);
  return g;
}

export function endTurn(state: Game): Game {
  if (state.mode !== "map" || state.winner != null) return state;
  if (state.offer != null || state.event) {
    const held = cloneGame(state);
    held.note = state.event ? "Erst die Begegnung." : "Erst die Stufe wählen.";
    return held;
  }
  if (state.turn === 0 && !(state.solo && !state.coop)) {
    return {
      ...state,
      turn: 1,
      mode: "handoff",
      note: `${state.players[1].name} übernimmt.`,
    };
  }
  const g = cloneGame(state);
  g.day += 1;
  if (g.day % 7 === 1) {
    for (const t of g.towns) t.soldGear = [];
  }
  g.dayMoves = [];
  stepMerchants(g);
  const weekEv = currentWeekEvent(g);
  for (const side of [0, 1] as const) {
    const inc = incomeOf(g, side);
    const bag = g.players[side].resources;
    bag.gold += inc.gold + goldBonusOf(g, side, inc.gold);
    const levy = courtLevy(bag.gold, g.day);
    if (levy > 0) {
      bag.gold -= levy;
      if (!(g.solo && side === 1)) pushLog(g, courtLevyText(g.players[side].name, levy));
    }
    bag.wood = Math.max(0, bag.wood + inc.wood);
    bag.ore = Math.max(0, bag.ore + inc.ore);
    bag.crystal = Math.max(0, bag.crystal + inc.crystal);
    bag.gems = Math.max(0, bag.gems + inc.gems);
    if (bag.gold < 0) {
      bag.gold = 0;
      for (const town of g.towns) {
        if (town.owner !== side) continue;
        const eco = ensureTownEconomy(town);
        eco.bankruptPaused = true;
        eco.order = Math.max(-100, Math.min(100, eco.order - END_TURN_PREVIEW_SPEC.bankruptcyOrderPenalty));
      }
      pushLog(g, `Schatzkammer von ${g.players[side].name} erschöpft: Unterhalt unbezahlt (−10 Ordnung, Bau-Stopp).`);
    } else {
      for (const town of g.towns) {
        if (town.owner === side && town.economy) town.economy.bankruptPaused = false;
      }
    }
  }
  for (const town of g.towns) {
    if (g.day < (town.crewUntil ?? 0)) {
      town.builtToday = true;
      continue;
    }
    const grown = freeCrew(town);
    if (grown) pushLog(g, `${town.name}: ${grown.name} ist fertig. ${grown.blurb}`);
  }
  tickTownEconomies(g);
  tickTradeRoutesAndMarket(g);
  stepSupplyRoutes(g);
  tickTies(g);
  if (g.day > 1 && (g.day - 1) % END_TURN_PREVIEW_SPEC.weekLengthDays === 0) {
    for (const town of g.towns) {
      // Freie und von Nebelwehr eingenommene Städte halten ihre Rekruten der ersten Woche bereit, sonst brächte spätes Erobern ein fertiges Heer.
      if (town.owner == null || (isWorld(g) && town.owner === 1)) continue;
      const ecoSum = getTownEconomySummary(g, town.id);
      const ecoGrowthDelta = ecoSum.growthPct / 100;
      for (const b of town.buildings) {
        const def = buildingById(b);
        if (!def.recruits) continue;
        const baseG = growthOf(town, def.recruits);
        const decreeMuster = town.owner != null && g.players[town.owner]?.decree === "muster";
        const guildBonus = town.owner != null && getResearchState(g, town.owner).completed.includes("eco_guild") ? 0.15 : 0;
        const mul = Math.max(0.25, (weekEv.id === "muster" ? 1.2 : 1) + (decreeMuster ? 0.2 : 0) + guildBonus + ecoGrowthDelta);
        const addG = weekGrowth(g, town, mul, (m) => m !== 1
          ? Math.max(1, m > 1 ? Math.max(baseG + (guildBonus > 0 ? 1 : 0), Math.floor(baseG * m)) : Math.floor(baseG * m))
          : baseG);
        town.pool[def.recruits] = (town.pool[def.recruits] ?? 0) + addG;
      }
      for (const specId of Object.keys(SPECIAL_UNIT_UNLOCKS) as UnitId[]) {
        if (!townCanRecruitUnit(town, specId)) continue;
        const baseG = growthOf(town, specId);
        const decreeMuster = town.owner != null && g.players[town.owner]?.decree === "muster";
        const guildBonus = town.owner != null && getResearchState(g, town.owner).completed.includes("eco_guild") ? 0.15 : 0;
        const mul = Math.max(0.25, (weekEv.id === "muster" ? 1.2 : 1) + (decreeMuster ? 0.2 : 0) + guildBonus + ecoGrowthDelta);
        const addG = weekGrowth(g, town, mul, (m) => (m !== 1 ? Math.max(1, Math.floor(baseG * m)) : baseG));
        town.pool[specId] = (town.pool[specId] ?? 0) + addG;
      }
    }
    pushLog(g, `${weekEv.title}: ${weekEv.blurb}`);
  } else {
    pushLog(g, `Tag ${g.day} bricht an.`);
  }
  for (const side of [0, 1] as const) {
    const p = g.players[side];
    for (const h of partiesOf(p)) h.mp = dayMarch(g, side, h);
    tickPlayerResearch(g, side);
    if (g.day % 4 === 0 && g.towns.some((t) => t.owner === side && t.economy?.edict === "nigredo_harvest")) {
      const rs = p.research;
      if (rs?.active) {
        rs.active.daysLeft -= 1;
        const def = TECH_TREE[rs.active.id];
        if (rs.active.daysLeft <= 0) {
          if (!rs.completed.includes(rs.active.id)) rs.completed.push(rs.active.id);
          rs.active = null;
          pushLog(g, `Nigredo-Raffination vollendet Forschung: ${def.name}.`);
        }
      }
    }
    for (const h of partiesOf(p)) {
      h.spent = [];
      h.trail = false;
      let cathedralMana = 0;
      for (const t of g.towns) {
        if (t.owner !== side) continue;
        if (Math.abs(t.x - h.x) + Math.abs(t.y - h.y) <= 6) {
          cathedralMana += getTownEconomySummary(g, t.id).manaRegenPerDay;
        }
      }
      const manaRegen = (h.marchStance === "camp" ? 3 : 0) + (p.council?.includes("arcane2") ? 2 : 0) + (hasCreed(p, "arcane", 1) ? CREED_FX.mana : 0) + cathedralMana + computeHeroDerivedStats(h).manaRegen;
      if (manaRegen > 0) {
        const cap = maxManaOf(h);
        if (cap > 0) h.mana = Math.min(cap, (h.mana ?? 0) + manaRegen);
      }
      if (g.towns.some((t) => t.owner === side && Math.abs(t.x - h.x) + Math.abs(t.y - h.y) <= 1)) {
        refillMana(g, side, h);
      }
    }
  }
  const aiT0 = typeof performance !== "undefined" ? performance.now() : Date.now();
  if (g.day > 1 && (g.day - 1) % 7 === 0) {
    tickFactionMemoryWeekly(g);
    growCampsWeekly(g);
    musterSoloDefender(g);
    stepWorldWeek(g);
  }
  const clash: [boolean] = [false];
  const me = g.players[0];
  // Nach der Nacht führt der Spieler wieder, wen er zuletzt führte. Ein Trupp ohne Held tritt ab, Ereignisse brauchen einen Helden.
  const led = me.hero.troop ? 0 : (me.hero.pid ?? 0);
  if (g.lord?.alive) faceLord(g, g.lord);
  const fieldsComputed = actLord(g, clash);
  const engage = clash[0] && !g.activeCrisisEvent && !g.activeMapEvent;
  if (!engage) lead(me, led);
  syncCoopCapitalCountdown(g, true);
  const roamersMoved = evaluateRoamerBehavior(g);
  stepRaids(g);
  stepOutriders(g);
  tickWorldBoss(g);
  tickSevenSeals(g);
  tickCampaignChapter(g);
  emitDailyWorldRumors(g);
  if (!engage && g.day >= 4 && g.day % 4 === 0 && g.winner == null && !g.event && !g.activeMapEvent && g.offer == null) {
    maybeTriggerDailyCrisis(g);
  }
  const aiElapsed = Math.max(0, (typeof performance !== "undefined" ? performance.now() : Date.now()) - aiT0);
  g.aiTelemetry = {
    lastDayMs: Number(aiElapsed.toFixed(3)),
    fieldsComputed,
    roamersMoved,
    day: g.day,
  };
  if (g.winner != null) {
    g.mode = "victory";
    return g;
  }
  g.turn = 0;
  if (g.solo && !g.coop) {
    g.mode = "map";
    reveal(g, 0);
    settleQuests(g);
    g.note = `Tag ${g.day} bricht an.` + (g.coopCapitalCountdown ? ` Rückeroberung: noch ${g.coopCapitalCountdown.daysLeft} Tage.` : "");
    if (engage && g.lord?.alive && !g.event && g.offer == null) {
      const dh = g.players[0].hero;
      beginCombat(g, "lord", g.lord.army, null, dh.x, dh.y, dh.x, dh.y);
      pushLog(g, `${g.lord.name} greift ${dh.name} an!`);
    }
  } else {
    g.mode = "handoff";
  }
  return g;
}

export const END_TURN_PREVIEW_SPEC = {
  unspentMpWarnMin: 1,
  lowOrderWarnThreshold: -30,
  weekLengthDays: 7,
  bankruptcyOrderPenalty: 10,
} as const;

export type EndTurnKind = "blocked" | "handoff" | "advance-day" | "victory";

export interface EndTurnWeekEventInfo {
  id: WeekEventId;
  title: string;
  blurb: string;
}

export interface EndTurnTownLossInfo {
  townId: number;
  name: string;
  previousOwner: 0 | 1;
  newOwner: 0 | 1 | null;
  lordHold: boolean;
}

export interface EndTurnPlayerPreview {
  side: 0 | 1;
  name: string;
  resourceDelta: Record<ResKey, number>;
  resourcesAfter: Record<ResKey, number>;
  bankruptAfter: boolean;
  bankruptcyTriggered: boolean;
  mpBefore: number;
  mpAfter: number;
  manaBefore: number;
  manaAfter: number;
  manaDelta: number;
  researchCompleted: TechId | null;
  researchDaysLeftAfter: number | null;
  townsOwnedBefore: number;
  townsOwnedAfter: number;
  recruitsAdded: number;
  lowOrderTownsAfter: number;
}

export interface EndTurnPreviewResult {
  allowed: boolean;
  kind: EndTurnKind;
  reasonDe: string | null;
  advancesDay: boolean;
  dayBefore: number;
  dayAfter: number;
  turnBefore: 0 | 1;
  nextTurn: 0 | 1;
  nextMode: Mode;
  winnerAfter: 0 | 1 | null;
  coopOutcomeAfter: "victory" | "defeat" | null;
  isNewWeek: boolean;
  weekEvent: EndTurnWeekEventInfo | null;
  seasonBefore: SeasonId;
  seasonAfter: SeasonId;
  seasonChanged: boolean;
  remainingMp: number;
  unbuiltTowns: number;
  activePlayer: EndTurnPlayerPreview;
  players: readonly [EndTurnPlayerPreview, EndTurnPlayerPreview];
  lordMoved: boolean;
  lordDistanceAfter: number | null;
  roamersMoved: number;
  townsLost: EndTurnTownLossInfo[];
  coopCapitalDaysLeft: number | null;
  sealsOpenedBefore: number;
  sealsOpenedAfter: number;
  campaignActBefore: CampaignActId | null;
  campaignActAfter: CampaignActId | null;
  campaignPendingActAfter: CampaignActId | null;
  worldBossActiveAfter: boolean;
  warningsDe: string[];
  summaryDe: string;
}

function buildEndTurnPlayerPreview(
  before: Game,
  after: Game,
  side: 0 | 1,
  advancesDay: boolean,
): EndTurnPlayerPreview {
  const pb = before.players[side];
  const pa = after.players[side];
  const resourceDelta: Record<ResKey, number> = {
    gold: pa.resources.gold - pb.resources.gold,
    wood: pa.resources.wood - pb.resources.wood,
    ore: pa.resources.ore - pb.resources.ore,
    crystal: pa.resources.crystal - pb.resources.crystal,
    gems: pa.resources.gems - pb.resources.gems,
  };
  const resourcesAfter: Record<ResKey, number> = {
    gold: pa.resources.gold,
    wood: pa.resources.wood,
    ore: pa.resources.ore,
    crystal: pa.resources.crystal,
    gems: pa.resources.gems,
  };
  const bankruptAfter = after.towns.some((t) => t.owner === side && Boolean(t.economy?.bankruptPaused));
  const bankruptPrefix = `Tag ${after.day}: Schatzkammer von ${pa.name} erschöpft`;
  const bankruptcyTriggered =
    advancesDay && Boolean(after.chronicle?.some((entry) => entry.startsWith(bankruptPrefix)));
  const manaBefore = pb.hero.mana ?? 0;
  const manaAfter = pa.hero.mana ?? 0;

  const completedBefore = new Set(pb.research?.completed ?? []);
  const researchCompleted =
    (pa.research?.completed ?? []).find((id) => !completedBefore.has(id)) ?? null;
  const researchDaysLeftAfter = pa.research?.active ? pa.research.active.daysLeft : null;

  let townsOwnedBefore = 0;
  for (const t of before.towns) {
    if (t.owner === side) townsOwnedBefore++;
  }
  let townsOwnedAfter = 0;
  let recruitsAdded = 0;
  let lowOrderTownsAfter = 0;
  const beforeTownById = new Map(before.towns.map((t) => [t.id, t]));
  for (const t of after.towns) {
    if (t.owner !== side) continue;
    townsOwnedAfter++;
    const order = t.economy?.order ?? 0;
    if (order <= END_TURN_PREVIEW_SPEC.lowOrderWarnThreshold) lowOrderTownsAfter++;
    if (advancesDay) {
      const bt = beforeTownById.get(t.id);
      if (bt) {
        for (const [u, cnt] of Object.entries(t.pool) as Array<[UnitId, number]>) {
          const delta = (cnt ?? 0) - (bt.pool[u] ?? 0);
          if (delta > 0) recruitsAdded += delta;
        }
      }
    }
  }

  return {
    side,
    name: pa.name,
    resourceDelta,
    resourcesAfter,
    bankruptAfter,
    bankruptcyTriggered,
    mpBefore: pb.hero.mp,
    mpAfter: pa.hero.mp,
    manaBefore,
    manaAfter,
    manaDelta: manaAfter - manaBefore,
    researchCompleted,
    researchDaysLeftAfter,
    townsOwnedBefore,
    townsOwnedAfter,
    recruitsAdded,
    lowOrderTownsAfter,
  };
}

/**
 * Warnung am Knopf "Zug beenden", wenn die Hofhaltung ueber Nacht Gold kostet. Rechnet die Vorschau nur bei vollen Kassen.
 * Spieler 1 gibt zu zweit nur weiter: Sein Abzug faellt erst nach dem Zug von Spieler 2 an, der ihn noch verschieben kann, daher "rund".
 */
export function courtLevyWarning(state: Game): string | null {
  if (state.mode !== "map" || state.day + 1 < COURT_LEVY_SPEC.fromDay || state.players[state.turn].resources.gold + Math.max(0, incomeOf(state, state.turn).gold * 1.5) <= COURT_LEVY_SPEC.freeGold) return null;
  if (state.turn === 1 || (state.solo && !state.coop)) return endTurnPreview(state)?.warningsDe.find((w) => w.startsWith("Hofhaltung")) ?? null;
  const night = endTurn({ ...state, turn: 1 });
  const prefix = `Tag ${night.day}: Hofhaltung von ${state.players[0].name}: `;
  const line = night.chronicle?.find((entry) => entry.startsWith(prefix));
  return line ? `Hofhaltung: rund ${line.slice(prefix.length)}` : null;
}

/** Deterministische, pure Vorschau für endTurn(state) (Zugübergabe oder Tageswechsel). Single Source of Truth: simuliert endTurn() auf einer Kopie und garantiert 100 % Parität (endTurnPreview() === endTurn()). */
export function endTurnPreview(state: Game): EndTurnPreviewResult | null {
  if (state.mode !== "map" || state.winner != null) return null;

  const remainingMp = state.players[state.turn].hero.mp;
  let unbuiltTowns = 0;
  for (const t of state.towns) {
    if (t.owner === state.turn && !t.builtToday && !t.economy?.bankruptPaused) {
      unbuiltTowns++;
    }
  }
  const seasonBefore = seasonOfWeek(state.day).id;
  const sealsOpenedBefore = state.sevenSeals?.openedSeals ?? 0;
  const campaignActBefore = state.campaign?.currentAct ?? null;

  if (state.offer != null || state.event != null) {
    const reasonDe = state.event ? "Erst die Begegnung." : "Erst die Stufe wählen.";
    const players: readonly [EndTurnPlayerPreview, EndTurnPlayerPreview] = [
      buildEndTurnPlayerPreview(state, state, 0, false),
      buildEndTurnPlayerPreview(state, state, 1, false),
    ];
    const lordDist =
      state.lord?.alive
        ? Math.abs(state.lord.x - state.players[state.turn].hero.x) +
          Math.abs(state.lord.y - state.players[state.turn].hero.y)
        : null;
    return {
      allowed: false,
      kind: "blocked",
      reasonDe,
      advancesDay: false,
      dayBefore: state.day,
      dayAfter: state.day,
      turnBefore: state.turn,
      nextTurn: state.turn,
      nextMode: state.mode,
      winnerAfter: state.winner,
      coopOutcomeAfter: state.coopOutcome ?? null,
      isNewWeek: false,
      weekEvent: null,
      seasonBefore,
      seasonAfter: seasonBefore,
      seasonChanged: false,
      remainingMp,
      unbuiltTowns,
      activePlayer: players[state.turn],
      players,
      lordMoved: false,
      lordDistanceAfter: lordDist,
      roamersMoved: 0,
      townsLost: [],
      coopCapitalDaysLeft: state.coopCapitalCountdown ? state.coopCapitalCountdown.daysLeft : null,
      sealsOpenedBefore,
      sealsOpenedAfter: sealsOpenedBefore,
      campaignActBefore,
      campaignActAfter: campaignActBefore,
      campaignPendingActAfter: state.campaign?.pendingAct ?? null,
      worldBossActiveAfter: Boolean(state.worldBoss?.alive),
      warningsDe: [reasonDe],
      summaryDe: reasonDe,
    };
  }

  const after = endTurn(state);
  const advancesDay = after.day > state.day;
  const players: readonly [EndTurnPlayerPreview, EndTurnPlayerPreview] = [
    buildEndTurnPlayerPreview(state, after, 0, advancesDay),
    buildEndTurnPlayerPreview(state, after, 1, advancesDay),
  ];
  const activePlayer = players[state.turn];
  const seasonAfterInfo = seasonOfWeek(after.day);
  const seasonAfter = seasonAfterInfo.id;
  const seasonChanged = seasonBefore !== seasonAfter;
  const isNewWeek =
    advancesDay && after.day > 1 && (after.day - 1) % END_TURN_PREVIEW_SPEC.weekLengthDays === 0;
  const weekEv = advancesDay ? currentWeekEvent(after) : null;
  const weekEvent: EndTurnWeekEventInfo | null = weekEv
    ? { id: weekEv.id, title: weekEv.title, blurb: weekEv.blurb }
    : null;

  const lordMoved = Boolean(
    advancesDay &&
      state.lord?.alive &&
      after.lord?.alive &&
      (state.lord.x !== after.lord.x || state.lord.y !== after.lord.y),
  );
  const lordDistanceAfter =
    after.lord?.alive
      ? Math.abs(after.lord.x - after.players[state.turn].hero.x) +
        Math.abs(after.lord.y - after.players[state.turn].hero.y)
      : null;
  const roamersMoved = advancesDay ? (after.aiTelemetry?.roamersMoved ?? 0) : 0;

  const townsLost: EndTurnTownLossInfo[] = [];
  if (advancesDay) {
    const afterTownById = new Map(after.towns.map((t) => [t.id, t]));
    for (const bt of state.towns) {
      if (bt.owner === null) continue;
      const at = afterTownById.get(bt.id);
      if (!at) continue;
      if (at.owner !== bt.owner || (!bt.lordHold && Boolean(at.lordHold))) {
        townsLost.push({
          townId: bt.id,
          name: bt.name,
          previousOwner: bt.owner,
          newOwner: at.owner,
          lordHold: Boolean(at.lordHold),
        });
      }
    }
  }

  const coopCapitalDaysLeft = after.coopCapitalCountdown
    ? after.coopCapitalCountdown.daysLeft
    : null;
  const sealsOpenedAfter = after.sevenSeals?.openedSeals ?? sealsOpenedBefore;
  const campaignActAfter = after.campaign?.currentAct ?? null;
  const campaignPendingActAfter = after.campaign?.pendingAct ?? null;
  const worldBossActiveAfter = Boolean(after.worldBoss?.alive);

  const kind: EndTurnKind = !advancesDay
    ? "handoff"
    : after.winner != null || after.mode === "victory"
      ? "victory"
      : "advance-day";

  const warningsDe: string[] = [];
  if (remainingMp >= END_TURN_PREVIEW_SPEC.unspentMpWarnMin) {
    warningsDe.push(
      remainingMp === 1
        ? "Noch 1 Marschpunkt ungenutzt."
        : `Noch ${remainingMp} Marschpunkte ungenutzt.`,
    );
  }
  const idle = (state.players[state.turn].reserve ?? []).filter((h) => h.mp >= moveOf(h) && !h.troop).map((h) => h.name);
  if (idle.length) warningsDe.push(`Heute noch nicht gezogen: ${idle.join(", ")}.`);
  if (activePlayer.bankruptcyTriggered) {
    warningsDe.push(
      `Schatzkammer erschöpft: Unterhalt unbezahlt (−${END_TURN_PREVIEW_SPEC.bankruptcyOrderPenalty} Ordnung, Bau-Stopp).`,
    );
  }
  if (advancesDay) {
    const levyPrefix = `Tag ${after.day}: Hofhaltung von ${after.players[state.turn].name}: `;
    const levyLine = after.chronicle?.find((entry) => entry.startsWith(levyPrefix));
    if (levyLine) warningsDe.push(`Hofhaltung: ${levyLine.slice(levyPrefix.length)}`);
  }
  for (const tl of townsLost) {
    if (tl.previousOwner === state.turn || Boolean(state.coop)) {
      warningsDe.push(`Festung fällt: ${tl.name}.`);
    }
  }
  if (sealsOpenedAfter > sealsOpenedBefore) {
    warningsDe.push(`Siegel bricht (${sealsOpenedAfter}/7).`);
  }
  if (advancesDay && coopCapitalDaysLeft != null) {
    warningsDe.push(
      `Hauptstadt-Countdown: noch ${coopCapitalDaysLeft} ${coopCapitalDaysLeft === 1 ? "Tag" : "Tage"}.`,
    );
  }
  if (kind === "victory") {
    warningsDe.push("Partie endet nach diesem Tageswechsel.");
  }

  let summaryDe: string;
  if (kind === "handoff") {
    summaryDe = `Zug an ${state.players[1].name} übergeben (Tag ${state.day} läuft weiter).`;
  } else if (kind === "victory") {
    const label = after.coopOutcome === "defeat" ? "Niederlage" : "Entscheidung";
    summaryDe = `Tag ${after.day}: Partie endet (${label}).`;
  } else {
    const goldSign = activePlayer.resourceDelta.gold >= 0 ? "+" : "";
    const parts: string[] = [
      `${goldSign}${activePlayer.resourceDelta.gold} Gold`,
      `${activePlayer.mpAfter} MP`,
    ];
    if (activePlayer.recruitsAdded > 0) parts.push(`+${activePlayer.recruitsAdded} Rekruten`);
    if (activePlayer.researchCompleted) {
      parts.push(`Forschung: ${TECH_TREE[activePlayer.researchCompleted].name}`);
    }
    const header = isNewWeek && weekEvent
      ? `Tag ${after.day} (Wochenwechsel: ${weekEvent.title})`
      : `Tag ${after.day} (${seasonAfterInfo.name})`;
    summaryDe = `${header}: ${parts.join(", ")}.`;
  }

  return {
    allowed: true,
    kind,
    reasonDe: null,
    advancesDay,
    dayBefore: state.day,
    dayAfter: after.day,
    turnBefore: state.turn,
    nextTurn: after.turn,
    nextMode: after.mode,
    winnerAfter: after.winner,
    coopOutcomeAfter: after.coopOutcome ?? null,
    isNewWeek,
    weekEvent,
    seasonBefore,
    seasonAfter,
    seasonChanged,
    remainingMp,
    unbuiltTowns,
    activePlayer,
    players,
    lordMoved,
    lordDistanceAfter,
    roamersMoved,
    townsLost,
    coopCapitalDaysLeft,
    sealsOpenedBefore,
    sealsOpenedAfter,
    campaignActBefore,
    campaignActAfter,
    campaignPendingActAfter,
    worldBossActiveAfter,
    warningsDe,
    summaryDe,
  };
}

export function takeSeat(state: Game): Game {
  if (state.mode !== "handoff") return state;
  const wyrmPending = state.quests?.some((item) => item.id === "wyrm" && !item.done) ?? false;
  if (wyrmPending) {
    const g = cloneGame(state);
    g.mode = "map";
    reveal(g, g.turn);
    settleQuests(g);
    return g;
  }
  const g: Game = { ...state, mode: "map" };
  reveal(g, g.turn);
  return g;
}

export function toggleDebug(state: Game): Game {
  const g = cloneGame(state);
  g.debug = !g.debug;
  return g;
}

export function debugGrant(state: Game): Game {
  const g = cloneGame(state);
  const r = g.players[g.turn].resources;
  r.gold += 2000;
  r.wood += 8;
  r.ore += 8;
  r.crystal += 3;
  r.gems += 3;
  g.players[g.turn].hero.mp = g.players[g.turn].hero.maxMp;
  g.note = "Werkbank: Vorrat und Marsch aufgefüllt.";
  return g;
}

type Pt = { x: number; y: number };

function mirrorPt(p: Pt, w: number, h: number): Pt {
  return { x: w - 1 - p.x, y: h - 1 - p.y };
}

function cheb(a: Pt, b: Pt) {
  return Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y));
}

function route(start: Pt, goal: Pt, w: number, h: number, priceAt: (x: number, y: number) => number): Pt[] {
  const key = (x: number, y: number) => y * w + x;
  const startK = key(start.x, start.y);
  const goalK = key(goal.x, goal.y);
  const dist = new Map<number, number>([[startK, 0]]);
  const prev = new Map<number, number>();
  const buckets: number[][] = [[startK]];
  const dirs = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ] as const;
  for (let cost = 0; cost < buckets.length; cost++) {
    const bucket = buckets[cost];
    if (!bucket) continue;
    for (let i = 0; i < bucket.length; i++) {
      const cur = bucket[i];
      if (dist.get(cur) !== cost) continue;
      if (cur === goalK) {
        const path: Pt[] = [];
        let k: number | undefined = goalK;
        while (k !== undefined) {
          path.push({ x: k % w, y: Math.floor(k / w) });
          if (k === startK) break;
          k = prev.get(k);
        }
        path.reverse();
        return path;
      }
      const x = cur % w;
      const y = Math.floor(cur / w);
      for (const [dx, dy] of dirs) {
        const nx = x + dx;
        const ny = y + dy;
        if (nx <= 0 || ny <= 0 || nx >= w - 1 || ny >= h - 1) continue;
        const price = priceAt(nx, ny);
        const nd = cost + price;
        const nk = key(nx, ny);
        if (nd < (dist.get(nk) ?? 1e9)) {
          dist.set(nk, nd);
          prev.set(nk, cur);
          if (!buckets[nd]) buckets[nd] = [];
          buckets[nd].push(nk);
        }
      }
    }
  }
  return [start, goal];
}

function buildMap(rand: () => number, w: number, h: number, biome: MapBiome = "kronmark") {
  const pad = Math.max(4, Math.round(w * 0.14));
  const red: Pt = { x: pad, y: h - 1 - pad };
  const blue = mirrorPt(red, w, h);
  const terrain: Terrain[] = Array.from({ length: w * h }, () => "grass" as Terrain);
  const gw = Math.max(7, Math.round(w / 5));
  const gh = Math.max(7, Math.round(h / 5));
  const grid: number[] = [];
  for (let i = 0; i < gw * gh; i++) grid.push(rand());
  const sample = (x: number, y: number) => {
    const fx = (x / (w - 1)) * (gw - 1);
    const fy = (y / (h - 1)) * (gh - 1);
    const x0 = Math.floor(fx);
    const y0 = Math.floor(fy);
    const x1 = Math.min(gw - 1, x0 + 1);
    const y1 = Math.min(gh - 1, y0 + 1);
    const tx = fx - x0;
    const ty = fy - y0;
    const at = (ix: number, iy: number) => grid[iy * gw + ix];
    const a = at(x0, y0) * (1 - tx) + at(x1, y0) * tx;
    const b = at(x0, y1) * (1 - tx) + at(x1, y1) * tx;
    return a * (1 - ty) + b * ty;
  };
  const field = (x: number, y: number) => (sample(x, y) + sample(w - 1 - x, h - 1 - y)) / 2;
  const home = (x: number, y: number) => Math.min(cheb({ x, y }, red), cheb({ x, y }, blue));
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (x === 0 || y === 0 || x === w - 1 || y === h - 1) {
        terrain[idx(x, y, w)] = "mountain";
        continue;
      }
      const d = home(x, y);
      if (d <= 3) continue;
      const n = field(x, y);
      // Biome thresholds (kronmark keeps the exact original values)
      const tw = biome === "frostmark" ? 0.35 : biome === "aschewueste" ? 0.21 : biome === "blutmoor" ? 0.39 : 0.3;
      const tm = biome === "frostmark" ? 0.64 : biome === "aschewueste" ? 0.81 : biome === "blutmoor" ? 0.79 : 0.74;
      const tf = biome === "frostmark" ? 0.52 : biome === "aschewueste" ? 0.6 : biome === "blutmoor" ? 0.38 : 0.46;
      if (n < tw && d > 6) terrain[idx(x, y, w)] = "water";
      else if (n > tm && d > 5) terrain[idx(x, y, w)] = "mountain";
      else if (n > tf && (x * 13 + y * 7) % 5 !== 0 && d > 4) terrain[idx(x, y, w)] = "forest";
    }
  }
  const cx = Math.floor(w / 2);
  const cy = Math.floor(h / 2);
  const mid: Pt = { x: cx - 1, y: cy };
  const first = route(red, mid, w, h, (x, y) => {
    const t = terrain[idx(x, y, w)];
    if (t === "mountain") return 12;
    if (t === "water") return 8;
    if (t === "forest") return 3;
    return 1;
  });
  const door: Pt[] = [mid, { x: cx, y: cy }, { x: cx, y: cy - 1 }];
  const road = [...first, ...door, ...first.map((p) => mirrorPt(p, w, h)).reverse()];
  for (const p of road) {
    if (p.x <= 0 || p.y <= 0 || p.x >= w - 1 || p.y >= h - 1) continue;
    terrain[idx(p.x, p.y, w)] = "road";
  }
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      if (terrain[idx(x, y, w)] !== "grass") continue;
      if (
        terrain[idx(x - 1, y, w)] === "water" ||
        terrain[idx(x + 1, y, w)] === "water" ||
        terrain[idx(x, y - 1, w)] === "water" ||
        terrain[idx(x, y + 1, w)] === "water"
      ) {
        terrain[idx(x, y, w)] = "sand";
      }
    }
  }
  terrain[idx(red.x, red.y, w)] = "road";
  terrain[idx(blue.x, blue.y, w)] = "road";
  if (biome === "aschewueste") {
    for (let i = 0; i < terrain.length; i++) if (terrain[i] === "grass") terrain[i] = "sand";
  } else if (biome === "frostmark") {
    for (let i = 0; i < terrain.length; i++) if (terrain[i] === "sand") terrain[i] = "grass";
  }
  return { terrain, red, blue };
}

/** Freie Städte der Weltkarte: Platz ebnen und jede mit einer Straße an die Heimat oder an eine nähere Stadt anschließen. */
function foundCities(terrain: Terrain[], w: number, h: number, red: Pt, difficulty: Difficulty): Town[] {
  const linked: Pt[] = [red, { x: Math.floor(w / 2), y: Math.floor(h / 2) }, mirrorPt(red, w, h)];
  const price: Partial<Record<Terrain, number>> = { road: 1, mountain: 24, water: 14, forest: 5 };
  const mul = DIFFICULTY_RULES[difficulty].campStart;
  return WORLD_CITIES.map(([name, fx, fy, , rank], i) => {
    const at: Pt = { x: Math.round(fx * (w - 1)), y: Math.round(fy * (h - 1)) };
    for (let y = at.y - 2; y <= at.y + 2; y++) for (let x = at.x - 2; x <= at.x + 2; x++) {
      const t = terrain[idx(x, y, w)];
      if (t === "water" || t === "mountain") terrain[idx(x, y, w)] = "grass";
    }
    const hub = linked.reduce((a, b) => (cheb(at, b) < cheb(at, a) ? b : a));
    for (const p of route(at, hub, w, h, (x, y) => price[terrain[idx(x, y, w)]] ?? 2)) {
      if (p.x > 0 && p.y > 0 && p.x < w - 1 && p.y < h - 1) terrain[idx(p.x, p.y, w)] = "road";
    }
    linked.push(at);
    const buildings: BuildingId[] = ["hall", "watch", "barracks", ...(rank > 1 ? (["range"] as const) : []), ...(rank > 2 ? (["stable"] as const) : [])];
    const pool: Town["pool"] = {};
    for (const b of buildings) {
      const unit = buildingById(b).recruits;
      if (unit) pool[unit] = UNITS[unit].growth;
    }
    return { id: i + 2, name, ...at, owner: null, buildings, builtToday: false, pool, garrison: cityGuard(rank).map((s) => ({ ...s, count: Math.round(s.count * mul) })) };
  });
}

function spotNear(
  terrain: Terrain[],
  w: number,
  h: number,
  origin: Pt,
  other: Pt,
  minD: number,
  maxD: number,
  occupied: Set<string>,
  onRoad: boolean,
): Pt | null {
  for (let d = minD; d <= maxD; d++) {
    for (let y = origin.y - d; y <= origin.y + d; y++) {
      for (let x = origin.x - d; x <= origin.x + d; x++) {
        if (Math.max(Math.abs(x - origin.x), Math.abs(y - origin.y)) !== d) continue;
        if (x <= 0 || y <= 0 || x >= w - 1 || y >= h - 1) continue;
        if (cheb({ x, y }, origin) > cheb({ x, y }, other)) continue;
        const t = terrain[idx(x, y, w)];
        if (t === "water" || t === "mountain") continue;
        if (onRoad && t !== "road") continue;
        if (occupied.has(`${x},${y}`)) continue;
        const twin = mirrorPt({ x, y }, w, h);
        if (occupied.has(`${twin.x},${twin.y}`)) continue;
        const tt = terrain[idx(twin.x, twin.y, w)];
        if (tt === "water" || tt === "mountain") continue;
        return { x, y };
      }
    }
  }
  return null;
}

export interface HeroConfig {
  name?: string;
  faction?: PlayableFactionId;
  origin?: HeroOriginId;
  traits?: HeroTraitId[];
  portrait?: string;
  coop?: boolean;
  solo?: boolean;
  gameMode?: GameMode;
  doctrine?: DoctrineId;
  crest?: string;
  epithet?: string;
  heroCfgP2?: HeroConfig;
  oaths?: ExpeditionOathId[];
  attrs?: Partial<HeroAttributes>;
  classId?: HeroClassId;
  look?: HeroLook;
  biome?: MapBiome;
}

export function newGame(
  seed = 3,
  stance: Stance = "foe",
  size: number = MAP_W,
  difficulty: Difficulty = "kronmark",
  heroCfg?: HeroConfig,
  coop = false,
  heroCfgP2?: HeroConfig,
): Game {
  const isCoopMode = Boolean(coop || heroCfg?.coop || heroCfg?.gameMode === "coop");
  const isSoloMode = !isCoopMode && Boolean(heroCfg?.solo || heroCfg?.gameMode === "solo");
  const effectiveStance: Stance = isCoopMode ? "foe" : stance;
  const w = Math.max(24, Math.min(256, Math.floor(size)));
  const h = w;
  const scale = w / 36;
  const sc = (n: number) => Math.max(1, Math.round(n * scale));
  const cx = Math.floor(w / 2);
  const cy = Math.floor(h / 2);

  const rand = rng32(seed);
  const wanted = heroCfg?.biome && MAP_BIOME_IDS.includes(heroCfg.biome) ? heroCfg.biome : "kronmark";
  const biome: MapBiome = wanted === "welt" && (!isSoloMode || w < WORLD_SIZE) ? "kronmark" : wanted;
  const { terrain, red, blue } = buildMap(rand, w, h, biome);
  const cities = biome === "welt" ? foundCities(terrain, w, h, red, difficulty) : [];

  const occupied = new Set([`${red.x},${red.y}`, `${blue.x},${blue.y}`]);
  for (const c of cities) occupied.add(`${c.x},${c.y}`);
  const claim = (p: Pt) => {
    occupied.add(`${p.x},${p.y}`);
    const m = mirrorPt(p, w, h);
    occupied.add(`${m.x},${m.y}`);
  };
  const pair = (minD: number, maxD: number, onRoad = false) => {
    const p = spotNear(terrain, w, h, red, blue, minD, maxD, occupied, onRoad);
    if (!p) return null;
    claim(p);
    return [p, mirrorPt(p, w, h)] as const;
  };
  const pairAround = (origin: Pt, minD: number, maxD: number) => {
    const p = spotNear(terrain, w, h, origin, mirrorPt(origin, w, h), minD, maxD, occupied, false);
    if (!p) return null;
    claim(p);
    return [p, mirrorPt(p, w, h)] as const;
  };

  const mines: Mine[] = [];
  const mineAt = (minD: number, maxD: number, resource: Mine["resource"], yieldN: number) => {
    const found = pair(minD, maxD);
    if (!found) return;
    for (const p of found) mines.push({ x: p.x, y: p.y, resource, yield: yieldN, owner: null });
  };
  mineAt(2, Math.max(4, sc(4)), "wood", 2);
  mineAt(3, Math.max(6, sc(6)), "ore", 2);
  mineAt(sc(8), sc(13), "gold", 1000);
  const rare = pair(sc(12), sc(16));
  if (rare) {
    mines.push({ x: rare[0].x, y: rare[0].y, resource: "crystal", yield: 1, owner: null });
    mines.push({ x: rare[1].x, y: rare[1].y, resource: "gems", yield: 1, owner: null });
    claim(rare[0]);
  }
  if (w >= 54) {
    const wingA: Pt = { x: Math.round(w * 0.22), y: Math.round(h * 0.35) };
    const wingB: Pt = { x: Math.round(w * 0.42), y: Math.round(h * 0.78) };
    for (const [origin, res, yld] of [
      [wingA, "wood", 2],
      [wingA, "ore", 2],
      [wingB, "gold", 1000],
      [wingB, "crystal", 1],
    ] as const) {
      const found = pairAround(origin, 2, 10);
      if (found) {
        for (const p of found) mines.push({ x: p.x, y: p.y, resource: res, yield: yld, owner: null });
      }
    }
    if (w >= 76) {
      const outer: Pt = { x: Math.round(w * 0.16), y: Math.round(h * 0.22) };
      for (const [res, yld] of [
        ["gold", 1000],
        ["gems", 1],
        ["wood", 2],
        ["ore", 2],
      ] as const) {
        const found = pairAround(outer, 2, 12);
        if (found) {
          for (const p of found) mines.push({ x: p.x, y: p.y, resource: res, yield: yld, owner: null });
        }
      }
    }
  }

  const monsters: Monster[] = [];
  const pack = (minD: number, maxD: number, name: string, army: Stack[], onRoad = false) => {
    const found = pair(minD, maxD, onRoad);
    if (!found) return;
    for (const p of found) monsters.push({ x: p.x, y: p.y, name, army: army.map((s) => ({ ...s })) });
  };
  pack(5, Math.max(7, sc(7)), "Wolfsrudel", [{ unitId: "wolf", count: 10 }]);
  pack(sc(7), sc(10), "Wolfsrudel", [{ unitId: "wolf", count: 16 }], true);
  pack(sc(9), sc(13), "Strauchdiebe", [{ unitId: "bandit", count: 8 }]);
  pack(sc(12), sc(16), "Wegelagerer", [
    { unitId: "wolf", count: 8 },
    { unitId: "bandit", count: 6 },
  ]);
  pack(sc(14), sc(18), "Ogertrupp", [{ unitId: "ogre", count: 3 }]);
  if (w >= 54) {
    const extraAnchors: Array<[Pt, string, Stack[]]> = [
      [{ x: Math.round(w * 0.25), y: Math.round(h * 0.55) }, "Wolfsrudel", [{ unitId: "wolf", count: 14 }]],
      [{ x: Math.round(w * 0.35), y: Math.round(h * 0.65) }, "Strauchdiebe", [{ unitId: "bandit", count: 10 }]],
      [{ x: Math.round(w * 0.2), y: Math.round(h * 0.32) }, "Wegelagerer", [{ unitId: "wolf", count: 10 }, { unitId: "bandit", count: 8 }]],
      [{ x: Math.round(w * 0.44), y: Math.round(h * 0.74) }, "Ogertrupp", [{ unitId: "ogre", count: 4 }]],
    ];
    if (w >= 76) {
      extraAnchors.push(
        [{ x: Math.round(w * 0.18), y: Math.round(h * 0.18) }, "Ogertrupp", [{ unitId: "ogre", count: 5 }]],
        [{ x: Math.round(w * 0.32), y: Math.round(h * 0.38) }, "Wegelagerer", [{ unitId: "wolf", count: 12 }, { unitId: "bandit", count: 9 }]],
        [{ x: Math.round(w * 0.46), y: Math.round(h * 0.58) }, "Strauchdiebe", [{ unitId: "bandit", count: 12 }]],
      );
    }
    for (const [origin, name, army] of extraAnchors) {
      const found = pairAround(origin, 2, 10);
      if (found) {
        for (const p of found) monsters.push({ x: p.x, y: p.y, name, army: army.map((s) => ({ ...s })) });
      }
    }
  }

  const chests: Chest[] = [];
  const boot = pair(3, Math.max(5, sc(5)));
  if (boot) {
    chests.push({ x: boot[0].x, y: boot[0].y, gold: 250, art: "boots" });
    chests.push({ x: boot[1].x, y: boot[1].y, gold: 250, art: "glass" });
  }
  const purse = pair(sc(6), sc(9));
  if (purse) {
    chests.push({ x: purse[0].x, y: purse[0].y, gold: 700 });
    chests.push({ x: purse[1].x, y: purse[1].y, gold: 700 });
  }
  if (w >= 54) {
    for (const [origin, gold] of [
      [{ x: Math.round(w * 0.24), y: Math.round(h * 0.42) }, 800],
      [{ x: Math.round(w * 0.4), y: Math.round(h * 0.7) }, 950],
      ...(w >= 76 ? ([[{ x: Math.round(w * 0.2), y: Math.round(h * 0.2) }, 1200]] as const) : []),
    ] as const) {
      const found = pairAround(origin, 2, 10);
      if (found) {
        chests.push({ x: found[0].x, y: found[0].y, gold });
        chests.push({ x: found[1].x, y: found[1].y, gold });
      }
    }
  }

  const mid = spotNear(terrain, w, h, { x: cx - 1, y: cy }, { x: cx, y: cy - 1 }, 1, Math.max(4, sc(4)), occupied, false);
  if (mid) {
    occupied.add(`${mid.x},${mid.y}`);
    monsters.push({ x: mid.x, y: mid.y, name: "Jungwyrm", army: [{ unitId: "wyrm", count: 2 }] });
  }
  // Pass 9b: Heroes-Welt-Dichte (skaliert sauber nach Kartengröße für 36×36 bis 256×256)
  const eventSites: MapEventSite[] = [];
  {
    const areaScale = Math.max(1, (w * h) / (36 * 36));
    const extraMinePairs = Math.min(48, Math.max(2, Math.round(areaScale * 2.2)));
    const extraMonsterPairs = Math.min(95, Math.max(5, Math.round(areaScale * 4.5)));
    const extraChestPairs = Math.min(36, Math.max(3, Math.round(areaScale * 1.8)));
    const extraEventPairs = Math.min(28, Math.max(3, Math.round(areaScale * 1.6)));

    const freeAt = (rx: number, ry: number): Pt | null => {
      const x = Math.max(2, Math.min(w - 3, rx));
      const y = Math.max(2, Math.min(h - 3, ry));
      const t = terrain[idx(x, y, w)];
      if (t === "water" || t === "mountain") return null;
      const m = mirrorPt({ x, y }, w, h);
      const tm = terrain[idx(m.x, m.y, w)];
      if (tm === "water" || tm === "mountain") return null;
      if (occupied.has(`${x},${y}`) || occupied.has(`${m.x},${m.y}`)) return null;
      if (Math.hypot(x - red.x, y - red.y) < 3 || Math.hypot(x - blue.x, y - blue.y) < 3) return null;
      return { x, y };
    };

    const pickFreePair = (salt: number): readonly [Pt, Pt] | null => {
      for (let tries = 0; tries < 24; tries++) {
        const h1 = ((seed + 17) * 2654435761 + (salt + 1) * 1597334677 + tries * 3812015801) >>> 0;
        const h2 = ((seed + 31) * 2246822519 + (salt + 7) * 3266489917 + tries * 668265263) >>> 0;
        const rx = 2 + (h1 % Math.max(1, Math.floor(w / 2) - 2));
        const ry = 2 + (h2 % Math.max(1, h - 4));
        const p = freeAt(rx, ry);
        if (p) {
          claim(p);
          return [p, mirrorPt(p, w, h)] as const;
        }
      }
      return null;
    };

    const mineCycle: ReadonlyArray<readonly [Mine["resource"], number]> = [
      ["wood", 2],
      ["ore", 2],
      ["gold", 1000],
      ["crystal", 1],
      ["gems", 1],
    ];
    for (let i = 0; i < extraMinePairs; i++) {
      const found = pickFreePair(100 + i);
      if (!found) continue;
      const [res, yld] = mineCycle[i % mineCycle.length];
      for (const p of found) mines.push({ x: p.x, y: p.y, resource: res, yield: yld, owner: null });
    }

    const monsterTiers: ReadonlyArray<readonly [string, Stack[]]> = [
      ["Streuner-Wölfe", [{ unitId: "wolf", count: 5 }]],
      ["Plünderer-Bande", [{ unitId: "bandit", count: 5 }]],
      ["Schattenrudel", [{ unitId: "wolf", count: 9 }]],
      ["Grenz-Räuber", [{ unitId: "bandit", count: 8 }, { unitId: "wolf", count: 5 }]],
      ["Knochen-Oger", [{ unitId: "ogre", count: 3 }]],
      ["Blut-Plünderer", [{ unitId: "bandit", count: 10 }, { unitId: "ogre", count: 2 }]],
      ["Kriegs-Oger-Horde", [{ unitId: "ogre", count: 4 }, { unitId: "bandit", count: 8 }]],
    ];
    for (let i = 0; i < extraMonsterPairs; i++) {
      const found = pickFreePair(500 + i);
      if (!found) continue;
      const dNorm = Math.min(1, Math.hypot(found[0].x - red.x, found[0].y - red.y) / Math.max(12, Math.hypot(w, h) * 0.45));
      const tierIdx = Math.min(monsterTiers.length - 1, Math.floor(dNorm * monsterTiers.length));
      const [name, army] = monsterTiers[tierIdx];
      for (const p of found) monsters.push({ x: p.x, y: p.y, name, army: army.map((s) => ({ ...s })) });
    }

    for (let i = 0; i < extraChestPairs; i++) {
      const found = pickFreePair(900 + i);
      if (!found) continue;
      const gold = 350 + (i % 5) * 200;
      for (const p of found) chests.push({ x: p.x, y: p.y, gold });
    }

    for (let i = 0; i < extraEventPairs; i++) {
      const found = pickFreePair(1300 + i);
      if (!found) continue;
      const evId = MAP_EVENT_IDS[i % MAP_EVENT_IDS.length];
      for (const p of found) eventSites.push({ x: p.x, y: p.y, eventId: evId });
    }
  }

  // Pass 10b: Wandernde Händler-Karawanen auf der Weltkarte
  const merchants: WanderingMerchant[] = [];
  {
    const mNames = ["Asche-Karawane", "Gildenkrämer Varek", "Eisenhändler Orin", "Reliquien-Kutsche", "Schmiedezug der Mark"];
    // Das Pendel gibt es nur in der Höhle. Ohne diese Ausnahme hätten außerdem alle Karten-Codes neue Händlerware.
    const allArts = (Object.keys(ARTS) as ArtId[]).filter((id) => id !== "pendulum");
    const mCount = Math.max(2, Math.min(10, Math.round(w / 24)));
    for (let i = 0; i < mCount; i++) {
      const p = spotNear(terrain, w, h, red, blue, 4, Math.max(10, Math.floor(w * 0.45)), occupied, i % 2 === 0);
      if (!p) continue;
      occupied.add(`${p.x},${p.y}`);
      const s0 = allArts[(seed + i * 3) % allArts.length];
      const s1 = allArts[(seed + i * 3 + 4) % allArts.length];
      const s2 = allArts[(seed + i * 3 + 8) % allArts.length];
      merchants.push({
        id: `merchant-${i + 1}`,
        name: i === 0 ? RUNE_SMITH.name : mNames[i % mNames.length],
        x: p.x,
        y: p.y,
        stock: Array.from(new Set([s0, s1, s2])),
        discountPct: 10 + (i % 3) * 5,
      });
    }
  }

  const banner = spotNear(
    terrain,
    w,
    h,
    { x: Math.max(2, cx - 2), y: Math.max(2, cy - 2) },
    { x: Math.min(w - 3, cx + 1), y: Math.min(h - 3, cy + 1) },
    2,
    Math.max(5, sc(5)),
    occupied,
    false,
  );
  if (banner) chests.push({ x: banner.x, y: banner.y, gold: 0, art: "banner" });

  const openNear = (origin: { x: number; y: number }, minD: number, maxD: number) => {
    for (let d = minD; d <= maxD; d++) {
      for (let y = origin.y - d; y <= origin.y + d; y++) {
        for (let x = origin.x - d; x <= origin.x + d; x++) {
          if (Math.max(Math.abs(x - origin.x), Math.abs(y - origin.y)) !== d) continue;
          if (x <= 0 || y <= 0 || x >= w - 1 || y >= h - 1) continue;
          const t = terrain[idx(x, y, w)];
          if (t === "water" || t === "mountain") continue;
          const key = `${x},${y}`;
          if (occupied.has(key)) continue;
          occupied.add(key);
          return { x, y };
        }
      }
    }
    return null;
  };
  const sites: Site[] = [];
  const addSite = (id: string, p: { x: number; y: number } | null, kind: Site["kind"], title: string, text: string) => {
    if (p) sites.push({ id, x: p.x, y: p.y, kind, title, text, used: false });
  };
  const SHRINE_TXT = "Ein steinerner Schrein. Gold oder ein weiter Marsch.";
  const CAMP_TXT = "Wölfe gegen Gold, oder eine Rast.";
  const WONDER_TXT = "Ein uraltes Naturwunder. Weihe (+1 Ang/+1 Vert & Sicht) oder Schatz bergen?";
  addSite("shrine-a", openNear(red, 3, Math.max(6, sc(6))), "shrine", "Wegschrein", SHRINE_TXT);
  addSite("shrine-b", openNear(blue, 3, Math.max(6, sc(6))), "shrine", "Wegschrein", SHRINE_TXT);
  addSite("hermit", openNear({ x: cx, y: cy }, 2, Math.max(7, sc(7))), "hermit", "Eremit", "Er kennt den Wyrm. Ein Auftrag, oder nur eine Geschichte.");
  addSite("camp", openNear({ x: Math.round(w / 3), y: Math.round((h * 5) / 9) }, 2, Math.max(8, sc(8))), "camp", "Söldnerlager", CAMP_TXT);
  if (w >= 54) {
    addSite("camp-b", openNear({ x: Math.round((w * 2) / 3), y: Math.round((h * 4) / 9) }, 2, 10), "camp", "Söldnerlager", CAMP_TXT);
    const addSitePair = (a: string, b: string, fx: number, fy: number, rad: number, kind: Site["kind"], title: string, txt: string) => {
      const pair = pairAround({ x: Math.round(w * fx), y: Math.round(h * fy) }, 2, rad);
      if (pair) { addSite(a, pair[0], kind, title, txt); addSite(b, pair[1], kind, title, txt); }
    };
    addSitePair("shrine-c", "shrine-d", 0.28, 0.3, 10, "shrine", "Wegschrein", SHRINE_TXT);
    addSitePair("watch-a", "watch-b", 0.34, 0.24, 12, "watchtower", "Aussichtsturm", "Weite Sicht über die Mark, oder alte Karten studieren.");
    addSitePair("well-a", "well-b", 0.28, 0.72, 12, "well", "Heilquelle", "Klares Quellwasser. Marsch & Mana auffüllen oder Kristallwasser schöpfen.");
    const wonders = pairAround({ x: Math.round(w * 0.38), y: Math.round(h * 0.22) }, 2, 14);
    if (wonders) {
      addSite("wonder-a", wonders[0], "wonder", "Pleroma-Krater", WONDER_TXT);
      addSite("wonder-b", wonders[1], "wonder", "Obelisk der Kalten Sonne", WONDER_TXT);
    }
    if (w >= 160) {
      addSite("wonder-c", openNear({ x: cx, y: cy }, 3, 18), "wonder", "Weltenbaum", "Das Herz der Riesenkarte. Weihe (+1 Ang/+1 Vert & Sicht) oder Schatz bergen?");
    }
  }
  const den = openNear({ x: cx, y: Math.max(4, Math.round(h * 0.28)) }, 1, Math.max(8, sc(8)));
  const lord: Lord | null =
    effectiveStance === "off" || !den
      ? null
      : {
          name: "Fürst Calder",
          x: den.x,
          y: den.y,
          campX: den.x,
          campY: den.y,
          mp: 16,
          maxMp: 16,
          army: [
            { unitId: "wolf", count: 10 },
            { unitId: "bandit", count: 6 },
          ],
          alive: true,
          stance: effectiveStance,
        };

  const startRes = (): Record<ResKey, number> => ({ gold: 1600, wood: 7, ore: 5, crystal: 0, gems: 0 });
  const hero = (name: string, x: number, y: number): Hero => ({
    name,
    x,
    y,
    mp: 18,
    maxMp: 18,
    attack: 2,
    defense: 2,
    xp: 0,
    level: 1,
    skills: {},
    bag: ["runeplate"],
    worn: { relic: "glass" },
    spent: [],
    trail: false,
    mana: HERO_BASE_START_MANA,
    maxMana: HERO_BASE_START_MANA,
    spells: [...HERO_BASE_START_SPELLS],
    army: [{ unitId: "pike", count: 14 }],
  });
  const seen: [boolean[], boolean[]] = [
    Array.from({ length: w * h }, () => false),
    Array.from({ length: w * h }, () => false),
  ];
  const game: Game = {
    difficulty,
    w,
    h,
    terrain,
    mines,
    monsters,
    chests,
    towns: [
      {
        id: 0,
        name: "Dornwacht",
        x: red.x,
        y: red.y,
        owner: 0,
        buildings: ["hall"],
        builtToday: false,
        pool: {},
      },
      {
        id: 1,
        name: "Nebelwehr",
        x: blue.x,
        y: blue.y,
        owner: 1,
        buildings: ["hall"],
        builtToday: false,
        pool: {},
      },
      ...cities,
    ],
    players: [
      { name: "Rotsiegel", resources: startRes(), hero: hero("Severin", red.x, red.y) },
      { name: "Blaupakt", resources: startRes(), hero: hero("Maelis", blue.x, blue.y) },
    ],
    turn: 0,
    day: 1,
    mode: "title",
    focusTown: null,
    combat: null,
    log: ["Eine neue Mark. Zwei Festungen, eine Straße, der Rest im Nebel."],
    note: "",
    debug: false,
    winner: null,
    seed,
    seen,
    offer: null,
    deals: [],
    lord,
    sites,
    eventSites,
    merchants,
    activeMerchantId: null,
    quests: [],
    event: null,
    oaths: Array.isArray(heroCfg?.oaths)
      ? Array.from(new Set(heroCfg.oaths.filter((o): o is ExpeditionOathId => (EXPEDITION_OATH_IDS as readonly string[]).includes(o))))
      : [],
  };
  game.difficulty = difficulty;
  const { campStart, packArchers } = DIFFICULTY_RULES[difficulty];
  for (const m of game.monsters) {
    const archers = m.army.length === 1 && m.army[0].unitId === "wolf" ? Math.round(m.army[0].count * packArchers) : 0;
    m.army = m.army.map((s) => ({ ...s, count: Math.max(1, Math.round(s.count * campStart)) }));
    if (archers > 0) m.army.push({ unitId: "bandit", count: archers });
  }
  if (difficulty === "relaxed") {
    for (const p of game.players) {
      p.resources.gold += 1000;
      p.resources.wood += 4;
      p.resources.ore += 4;
    }
    if (game.lord) {
      game.lord.maxMp = 10;
      game.lord.mp = 10;
      const mul = isCoopMode ? 0.8 * COOP_CALDER_START_ARMY_MUL : 0.8;
      game.lord.army = game.lord.army.map((s) => ({ ...s, count: Math.max(2, Math.round(s.count * mul)) }));
    }
  } else if (difficulty === "iron") {
    for (const p of game.players) p.resources.gold = Math.max(500, p.resources.gold - 500);
    if (game.lord) {
      game.lord.maxMp = 14;
      game.lord.mp = 14;
      const mul = isCoopMode ? COOP_CALDER_IRON_START_ARMY_MUL : 1.25;
      game.lord.army = game.lord.army.map((s) => ({ ...s, count: Math.round(s.count * mul) }));
    }
  } else if (isCoopMode && game.lord) {
    game.lord.army = game.lord.army.map((s) => ({ ...s, count: Math.round(s.count * COOP_CALDER_START_ARMY_MUL) }));
  }
  if (game.lord) {
    game.lord.initialPower = Math.max(1, power(game.lord.army));
  }
  if (heroCfg) {
    applyHeroConfig(game, 0, heroCfg, isCoopMode);
  }
  const cfgP2 = heroCfgP2 ?? heroCfg?.heroCfgP2;
  if (cfgP2) {
    applyHeroConfig(game, 1, cfgP2, isCoopMode);
  }
  if (isCoopMode) {
    game.coop = true;
    game.log = ["Koop-Feldzug: Rotsiegel & Blaupakt vereint gegen Fürst Calder!"];
  } else if (isSoloMode) {
    game.solo = true;
    if (!cfgP2) {
      // Solo-Verteidiger von Nebelwehr: haelt einem Direktmarsch der Startarmee stand.
      const k = difficulty === "relaxed" ? 0.8 : difficulty === "iron" ? 1.25 : 1;
      game.players[1].hero.army = [
        { unitId: "pike", count: Math.round(28 * k) },
        { unitId: "bow", count: Math.round(12 * k) },
        { unitId: "rider", count: Math.round(4 * k) },
      ];
    }
    game.log = ["Solo-Feldzug: Rotsiegel zieht allein in die Kronmark."];
  }
  if (biome !== "kronmark") {
    game.biome = biome;
    applyBiomePoiMix(game);
    if (biome === "welt") game.log = ["Die Welt ist größer als die Kronmark. Sechs freie Städte liegen zwischen dir und Nebelwehr."];
  }
  reveal(game, 0);
  reveal(game, 1);
  // Nash Profil: Calder-Gelaendekosten + lordField-Scratch + KI-Pfad einmal bei Spielerstellung statt im ersten Tageswechsel.
  getLordTerrainCosts(game.terrain);
  ensureLordFieldScratch(game.w * game.h);
  warmDailyAiPathOnce(game);
  return game;
}

/** Biome POI mix: deterministic renames/resource shifts by tile hash (no RNG consumption). */
function applyBiomePoiMix(g: Game) {
  // Prefix keeps original name keywords (Strauch/Dieb/Wegelager/Oger/Wyrm) so trophy & sprite mapping stays intact
  for (const m of g.monsters) {
    const biome = biomeAt(g, m.x, m.y);
    if (biome === "kronmark") continue;
    const pre = biome === "frostmark" ? "Frost-" : biome === "aschewueste" ? "Aschen-" : "Moor-";
    const ids = m.army.map((s) => s.unitId as string);
    if (ids.includes("wyrm")) continue;
    const hsh = ((m.x * 73856093) ^ (m.y * 19349663)) >>> 0;
    m.name = pre + m.name + (hsh % 3 === 0 ? " (Horde)" : "");
    if (biome === "blutmoor" && !ids.includes("bandit") && !ids.includes("ogre") && hsh % 4 === 0) m.army = m.army.map((s) => ({ ...s, count: s.count + 2 }));
    if (biome === "aschewueste" && ids.includes("bandit") && hsh % 4 === 1) m.army = m.army.map((s) => ({ ...s, count: s.count + 1 }));
  }
  for (const m of g.mines) {
    const biome = biomeAt(g, m.x, m.y);
    const hsh = ((m.x * 83492791) ^ (m.y * 2971215073)) >>> 0;
    if (biome === "frostmark" && m.resource === "wood" && hsh % 2 === 0) { m.resource = "ore"; }
    else if (biome === "frostmark" && m.resource === "gold" && hsh % 3 === 0) { m.resource = "crystal"; m.yield = 1; }
    else if (biome === "aschewueste" && (m.resource === "wood" || m.resource === "ore") && hsh % 3 === 0) { m.resource = "gold"; m.yield = 1000; }
    else if (biome === "blutmoor" && m.resource === "ore" && hsh % 2 === 1) { m.resource = "gems"; m.yield = 1; }
    else if (biome === "blutmoor" && m.resource === "wood" && hsh % 3 === 2) { m.resource = "crystal"; m.yield = 1; }
  }
}

export const SAVE_SLOTS = [1, 2, 3] as const;
export type SaveSlot = (typeof SAVE_SLOTS)[number];

export interface SaveSlotMeta {
  slot: SaveSlot;
  savedAt: number;
  day: number;
  turnName: string;
  size: string;
  seedCode: string;
  label: string;
}

interface StoredSlot {
  meta: SaveSlotMeta;
  game: Game;
}

function slotKey(slot: SaveSlot) {
  return `${SAVE_KEY}-slot-${slot}`;
}

const T_TO_C: Record<Terrain, string> = { grass: "g", forest: "f", sand: "s", road: "r", water: "w", mountain: "m" };
const C_TO_T: Record<string, Terrain> = { g: "grass", f: "forest", s: "sand", r: "road", w: "water", m: "mountain" };

function encodeTerrainRle(terrain: Terrain[]): string {
  if (!terrain.length) return "";
  let out = "";
  let cur = T_TO_C[terrain[0]] ?? "g";
  let run = 1;
  for (let i = 1; i < terrain.length; i++) {
    const ch = T_TO_C[terrain[i]] ?? "g";
    if (ch === cur) run += 1;
    else {
      out += run > 1 ? `${run}${cur}` : cur;
      cur = ch;
      run = 1;
    }
  }
  out += run > 1 ? `${run}${cur}` : cur;
  return out;
}

function decodeTerrainRle(rle: string): Terrain[] {
  const out: Terrain[] = [];
  let num = 0;
  for (let i = 0; i < rle.length; i++) {
    const code = rle.charCodeAt(i);
    if (code >= 48 && code <= 57) {
      num = num * 10 + (code - 48);
    } else {
      const t = C_TO_T[rle[i]] ?? "grass";
      const count = num || 1;
      for (let k = 0; k < count; k++) out.push(t);
      num = 0;
    }
  }
  return out;
}


function decodeSeenHex(hex: string, len: number): boolean[] {
  const out = Array.from({ length: len }, () => false);
  for (let i = 0; i < hex.length; i++) {
    const v = parseInt(hex[i], 16);
    if (!Number.isFinite(v)) continue;
    const base = i * 4;
    if (base < len) out[base] = (v & 1) !== 0;
    if (base + 1 < len) out[base + 1] = (v & 2) !== 0;
    if (base + 2 < len) out[base + 2] = (v & 4) !== 0;
    if (base + 3 < len) out[base + 3] = (v & 8) !== 0;
  }
  return out;
}

const B64_ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
const B64_LOOKUP = (() => {
  const arr = new Int16Array(128).fill(-1);
  for (let i = 0; i < B64_ALPHABET.length; i++) arr[B64_ALPHABET.charCodeAt(i)] = i;
  return arr;
})();

function bytesToBase64(bytes: Uint8Array): string {
  let out = "";
  for (let i = 0; i < bytes.length; i += 3) {
    const b0 = bytes[i];
    const b1 = i + 1 < bytes.length ? bytes[i + 1] : 0;
    const b2 = i + 2 < bytes.length ? bytes[i + 2] : 0;
    out += B64_ALPHABET[b0 >> 2];
    out += B64_ALPHABET[((b0 & 3) << 4) | (b1 >> 4)];
    out += i + 1 < bytes.length ? B64_ALPHABET[((b1 & 15) << 2) | (b2 >> 6)] : "=";
    out += i + 2 < bytes.length ? B64_ALPHABET[b2 & 63] : "=";
  }
  return out;
}

function base64ToBytes(b64: string): Uint8Array {
  let cleanLen = b64.length;
  while (cleanLen > 0 && b64.charCodeAt(cleanLen - 1) === 61) cleanLen--;
  const outLen = Math.floor((cleanLen * 3) / 4);
  const out = new Uint8Array(outLen);
  let p = 0;
  for (let i = 0; i < cleanLen; i += 4) {
    const c0 = B64_LOOKUP[b64.charCodeAt(i) & 127] ?? 0;
    const c1 = i + 1 < cleanLen ? (B64_LOOKUP[b64.charCodeAt(i + 1) & 127] ?? 0) : 0;
    const c2 = i + 2 < cleanLen ? (B64_LOOKUP[b64.charCodeAt(i + 2) & 127] ?? 0) : 0;
    const c3 = i + 3 < cleanLen ? (B64_LOOKUP[b64.charCodeAt(i + 3) & 127] ?? 0) : 0;
    if (p < outLen) out[p++] = ((c0 << 2) | (c1 >> 4)) & 255;
    if (p < outLen) out[p++] = (((c1 & 15) << 4) | (c2 >> 2)) & 255;
    if (p < outLen) out[p++] = (((c2 & 3) << 6) | c3) & 255;
  }
  return out;
}

/** Pass 18: 2-Bit-pro-Kachel (0/1/2) Base64-Bitset-Kompression für Fog-of-War / Sicht-Arrays */
export function encodeFogBitset(seen: ReadonlyArray<boolean | number>): string {
  const byteLen = Math.ceil(seen.length / 4);
  const bytes = new Uint8Array(byteLen);
  for (let i = 0; i < seen.length; i++) {
    const raw = seen[i];
    const v = typeof raw === "number" ? (raw <= 0 ? 0 : raw >= 2 ? 2 : 1) : raw ? 1 : 0;
    if (v !== 0) {
      bytes[i >> 2] |= (v & 3) << ((i & 3) * 2);
    }
  }
  return "b64v2:" + bytesToBase64(bytes);
}

export function decodeFogBitsetLevels(encoded: string, len: number): Uint8Array {
  const payload = encoded.startsWith("b64v2:") ? encoded.slice(6) : encoded;
  const bytes = base64ToBytes(payload);
  const out = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    const byteIdx = i >> 2;
    if (byteIdx >= bytes.length) break;
    out[i] = (bytes[byteIdx] >> ((i & 3) * 2)) & 3;
  }
  return out;
}

export function decodeFogBitset(encoded: string, len: number): boolean[] {
  const levels = decodeFogBitsetLevels(encoded, len);
  const out = new Array<boolean>(len);
  for (let i = 0; i < len; i++) out[i] = levels[i] > 0;
  return out;
}

function decodeSeenEntry(entry: unknown, len: number): boolean[] | null {
  if (typeof entry === "string") {
    if (entry.startsWith("b64v2:")) return decodeFogBitset(entry, len);
    return decodeSeenHex(entry, len);
  }
  if (Array.isArray(entry) && entry.length === len) {
    return entry.map((v) => Boolean(v));
  }
  return null;
}

// Befehl D Punkt 5: Deterministische Prüfsumme (FNV-1a 32-Bit + IEEE CRC32, 0 externe Abhängigkeiten, 0 Math.random)
export const SAVE_CHECKSUM_PREFIX = "km1:";

const CRC32_TABLE: Uint32Array = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) {
      c = (c & 1) !== 0 ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    }
    table[i] = c >>> 0;
  }
  return table;
})();

/** Reine, deterministische 64-Bit-Prüfsumme (FNV-1a + CRC32) über eine kanonische JSON-Payload. */
export function computeSaveChecksum(payloadStr: string): string {
  let fnv = 0x811c9dc5;
  let crc = 0xffffffff;
  for (let i = 0; i < payloadStr.length; i++) {
    const code = payloadStr.charCodeAt(i);
    const lo = code & 0xff;
    fnv ^= lo;
    fnv = Math.imul(fnv, 0x01000193);
    crc = CRC32_TABLE[(crc ^ lo) & 0xff] ^ (crc >>> 8);
    if (code > 0xff) {
      const hi = (code >>> 8) & 0xff;
      fnv ^= hi;
      fnv = Math.imul(fnv, 0x01000193);
      crc = CRC32_TABLE[(crc ^ hi) & 0xff] ^ (crc >>> 8);
    }
  }
  const h1 = (fnv >>> 0).toString(16).padStart(8, "0");
  const h2 = ((crc ^ 0xffffffff) >>> 0).toString(16).padStart(8, "0");
  return SAVE_CHECKSUM_PREFIX + h1 + h2;
}

function stringifyWithoutChecksum(obj: Record<string, unknown>): string {
  const rest: Record<string, unknown> = {};
  for (const k of Object.keys(obj)) {
    if (k !== "_checksum") rest[k] = obj[k];
  }
  return JSON.stringify(rest);
}

function packGameBody(g: Game): Record<string, unknown> {
  const seen0 = encodeFogBitset(g.seen[0]);
  const seen1 = g.coop ? "b64v2:@0" : encodeFogBitset(g.seen[1]);
  return {
    ...g,
    terrain: encodeTerrainRle(g.terrain),
    seen: [seen0, seen1],
    _packed: 2,
  };
}

function packGame(g: Game): Record<string, unknown> {
  const body = packGameBody(g);
  const checksum = computeSaveChecksum(JSON.stringify(body));
  return {
    ...body,
    _checksum: checksum,
  };
}

export function serializeSave(g: Game): string {
  const body = packGameBody(g);
  const bodyJson = JSON.stringify(body);
  const checksum = computeSaveChecksum(bodyJson);
  return bodyJson.slice(0, -1) + `,"_checksum":${JSON.stringify(checksum)}}`;
}

export function deserializeSave(raw: string): Game | null {
  try {
    const loaded = normalizeLoadedGame(JSON.parse(raw));
    // Nash Profil: gleicher Cache + Scratch + KI-Pfad wie bei newGame, damit der erste Tageswechsel nach dem Laden sie nicht baut.
    if (loaded) {
      getLordTerrainCosts(loaded.terrain);
      ensureLordFieldScratch(loaded.w * loaded.h);
      warmDailyAiPathOnce(loaded);
    }
    return loaded;
  } catch {
    return null;
  }
}

export type SaveVerifyFailureReason = "parse" | "checksum" | "schema";

export type SaveVerifyResult =
  | { ok: true; game: Game; warning?: string; legacy?: boolean; checksum?: string }
  | { ok: false; errorDe: string; reason: SaveVerifyFailureReason };

/**
 * Prüft einen serialisierten Spielstand (direkt oder { meta, game }-Umschlag):
 * - Ungültiges JSON -> reason: "parse"
 * - Vorhandene _checksum stimmt nicht -> reason: "checksum"
 * - Fehlende _checksum -> legacy: true (100 % kronmark-v2-Rückwärtskompatibilität)
 * - Ungültiges Spielschema -> reason: "schema"
 */
export function verifyAndParseSave(raw: string): SaveVerifyResult {
  if (typeof raw !== "string" || !raw.trim()) {
    return {
      ok: false,
      reason: "parse",
      errorDe: "Spielstand ist leer oder kein gültiger Text.",
    };
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return {
      ok: false,
      reason: "parse",
      errorDe: "Spielstand ist beschädigt (ungültiges JSON-Format).",
    };
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    return {
      ok: false,
      reason: "schema",
      errorDe: "Ungültiger Spielstand: Erwartet wurde ein JSON-Objekt.",
    };
  }

  const root = parsed as Record<string, unknown>;
  let target: Record<string, unknown> = root;

  // Unterstützt sowohl direkte Game-Saves als auch { meta, game }-Umschläge (Slots/Autosaves)
  if (
    root.w === undefined &&
    root.game &&
    typeof root.game === "object" &&
    !Array.isArray(root.game)
  ) {
    if ("_checksum" in root && root._checksum !== undefined) {
      if (typeof root._checksum !== "string" || !root._checksum) {
        return {
          ok: false,
          reason: "checksum",
          errorDe: "Spielstand beschädigt: Ungültige Prüfsumme im Umschlag.",
        };
      }
      const expectedRoot = computeSaveChecksum(stringifyWithoutChecksum(root));
      if (root._checksum !== expectedRoot) {
        return {
          ok: false,
          reason: "checksum",
          errorDe: "Spielstand beschädigt: Prüfsumme stimmt nicht überein (Datei verändert oder unvollständig gespeichert).",
        };
      }
    }
    target = root.game as Record<string, unknown>;
  }

  let legacy = false;
  let checksum: string | undefined;
  if ("_checksum" in target && target._checksum !== undefined) {
    if (typeof target._checksum !== "string" || !target._checksum) {
      return {
        ok: false,
        reason: "checksum",
        errorDe: "Spielstand beschädigt: Ungültige Prüfsumme.",
      };
    }
    const expected = computeSaveChecksum(stringifyWithoutChecksum(target));
    if (target._checksum !== expected) {
      return {
        ok: false,
        reason: "checksum",
        errorDe: "Spielstand beschädigt: Prüfsumme stimmt nicht überein (Datei verändert oder unvollständig gespeichert).",
      };
    }
    checksum = target._checksum;
  } else {
    legacy = true;
  }

  const game = normalizeLoadedGame(target);
  if (!game) {
    return {
      ok: false,
      reason: "schema",
      errorDe: "Ungültiger Spielstand: Welt-, Karten- oder Spielerdaten fehlen oder sind beschädigt.",
    };
  }

  return legacy ? { ok: true, game, legacy: true } : { ok: true, game, checksum };
}

function normalizeLoadedGame(parsed: unknown): Game | null {
  const rawObj = parsed as any;
  if (!rawObj || typeof rawObj.w !== "number" || typeof rawObj.h !== "number" || rawObj.w < 24 || rawObj.h < 24) {
    return null;
  }
  const cellsCheck = rawObj.w * rawObj.h;
  const terrainArr = typeof rawObj.terrain === "string" ? decodeTerrainRle(rawObj.terrain) : rawObj.terrain;
  if (!Array.isArray(terrainArr) || terrainArr.length !== cellsCheck || !Array.isArray(rawObj.players) || rawObj.players.length !== 2) {
    return null;
  }
  const g: Game = { ...rawObj, terrain: terrainArr };
  if (Array.isArray(rawObj.seen) && rawObj.seen.length === 2) {
    const s0 = decodeSeenEntry(rawObj.seen[0], cellsCheck);
    const s1 =
      rawObj.seen[1] === "b64v2:@0" && s0
        ? [...s0]
        : decodeSeenEntry(rawObj.seen[1], cellsCheck);
    if (s0 && s1) {
      g.seen = [s0, s1];
    }
  }
  delete (g as any)._packed;
  delete (g as any)._checksum;
  delete (g as any)._formatVersion;
  const cells = g.w * g.h;
  if (!g.seen || g.seen.length !== 2 || g.seen[0]?.length !== cells || g.seen[1]?.length !== cells) {
    g.seen = [
      Array.from({ length: cells }, () => false),
      Array.from({ length: cells }, () => false),
    ];
  }
  g.offer ??= null;
  g.deals ||= [];
  // Nach Spielende darf keine haengende Stufenwahl das Siegbild verdecken.
  if (g.winner != null && g.offer != null) {
    g.offer = null;
    g.deals = [];
  }
  g.sites ||= [];
  g.quests ||= [];
  g.chronicle ||= [...(g.log ?? [])];
  g.event ??= null;
  g.lord ??= null;
  if (g.story !== undefined) {
    const picks = Object.entries(g.story?.picks ?? {}).filter(([, v]) => typeof v === "string");
    g.story = { picks: Object.fromEntries(picks), lastDay: Number.isFinite(g.story?.lastDay) ? Math.max(0, Math.min(g.day, g.story!.lastDay)) : 0 };
  }
  for (const p of g.players) {
    for (const key of ["reserve", "wounded"] as const) {
      if (p[key] === undefined) continue;
      const list = (Array.isArray(p[key]) ? p[key]! : []).filter((h) => h && Array.isArray(h.army) && Number.isFinite(h.x) && Number.isFinite(h.y)).slice(0, 12);
      const pids = new Set([p.hero.pid ?? 0]);
      const home = g.towns?.find((t) => t.owner === g.players.indexOf(p)) ?? p.hero;
      for (const h of list) {
        h.army = h.army.filter((s) => s && UNITS[s.unitId] && Number.isFinite(s.count) && s.count >= 1);
        if (!inMap(h.x, h.y, g.w, g.h)) Object.assign(h, { x: home.x, y: home.y });
        if (key === "reserve") {
          if (pids.has(h.pid ?? 0)) h.pid = Math.max(0, ...pids, ...list.map((o) => o.pid ?? 0)) + 1;
          pids.add(h.pid ?? 0);
        }
      }
      const kept = key === "reserve" ? list.filter((h) => h.army.length) : list;
      if (kept.length) p[key] = kept;
      else delete p[key];
    }
    for (const h of [...partiesOf(p), ...(p.wounded ?? [])]) {
    h.xp ??= 0; h.mana ??= 0; h.maxMana ??= 0; h.level ??= 1; h.trail ??= false;
    h.spells ||= []; h.skills ||= {}; h.bag ||= []; h.worn ||= {}; h.spent ||= [];
    h.attrs = normalizeHeroAttributes(h.attrs);
    if (h.look !== undefined) h.look = normalizeHeroLook(h.look);
    h.unspentAttrPoints = Math.max(0, Math.floor(typeof h.unspentAttrPoints === "number" ? h.unspentAttrPoints : 0));
    h.unspentTalentPoints = Math.max(0, Math.floor(typeof h.unspentTalentPoints === "number" ? h.unspentTalentPoints : 0));
    h.keystones = Array.isArray(h.keystones)
      ? h.keystones.filter((k): k is HeroKeystoneId => (HERO_KEYSTONE_IDS as readonly string[]).includes(k)).slice(0, MAX_HERO_KEYSTONES)
      : [];
    if (h.maxMana > 0 && h.spells.length > 0) {
      if (!h.spells.includes("ward")) h.spells = [...h.spells, "ward"];
      // Pass 5c: nur Alt-Zauberbuecher vor den Tag-1-Startzaubern nachruesten.
      const book = h.spells;
      if (!book.includes("shatter") && HERO_BASE_START_SPELLS.some((s, i) => book[i] !== s)) h.spells = [...book, "shatter"];
    }
    }
    cleanWays(p);
    if (p.research) {
      // Nur bekannte Techniken, jede einmal: Unbekanntes ließe das Forschungsfenster abstürzen.
      p.research.completed = Array.isArray(p.research.completed) ? [...new Set(p.research.completed)].filter((id) => TECH_TREE[id]) : [];
      if (p.research.active && !TECH_TREE[p.research.active.id]) p.research.active = null;
      p.research.active ??= null;
    }
  }
  for (const t of g.towns ?? []) {
    if (t.crewUntil !== undefined && !Number.isFinite(t.crewUntil)) delete t.crewUntil;
    if (t.crewUntil === undefined) delete t.growing;
    if (t.branches !== undefined) {
      if (!t.branches || typeof t.branches !== "object") delete t.branches;
      else for (const [k, v] of Object.entries(t.branches)) if (!TOWN_BRANCHES[k as BuildingId] || (v !== 0 && v !== 1)) delete t.branches[k as BuildingId];
    }
    if (t.economy) {
      const e = ensureTownEconomy(t);
      if (!TAX_LEVEL_IDS.includes(e.tax)) e.tax = "normal";
      e.order = Math.max(-100, Math.min(100, Math.round(typeof e.order === "number" && !Number.isNaN(e.order) ? e.order : 25)));
      if (!EDICT_IDS.includes(e.edict)) e.edict = "none";
      if (typeof e.edictCooldownUntilDay !== "number") e.edictCooldownUntilDay = 0;
      if (typeof e.rebelCooldown !== "number") e.rebelCooldown = 0;
    }
  }
  if (g.tradeRoutes && !Array.isArray(g.tradeRoutes)) g.tradeRoutes = [];
  if (g.cityTies && (typeof g.cityTies !== "object" || Object.values(g.cityTies).some((t) => typeof t?.rep !== "number" || Number.isNaN(t.rep)))) delete g.cityTies;
  if (g.envoy && (typeof g.envoy !== "object" || Object.values(g.envoy).some((n) => !Number.isFinite(n)))) delete g.envoy;
  if (g.supplyRoutes !== undefined && !Array.isArray(g.supplyRoutes)) {
    g.supplyRoutes = undefined;
  }
  if (g.supplyRoutes === undefined) {
    if (g.mines.some((m) => m.owner != null && !m.lordHold)) syncSupplyRoutes(g);
    else g.supplyRoutes = [];
  } else {
    syncSupplyRoutes(g);
  }
  if (g.marketState) {
    for (const good of MARKET_GOODS) {
      const pi = g.marketState.priceIndex?.[good];
      if (typeof pi !== "number" || Number.isNaN(pi)) {
        if (!g.marketState.priceIndex) g.marketState.priceIndex = { wood: 1, ore: 1, crystal: 1, gems: 1 };
        g.marketState.priceIndex[good] = 1;
      } else {
        g.marketState.priceIndex[good] = clampMarketIndex(pi);
      }
    }
    if (!g.marketState.prevPriceIndex) g.marketState.prevPriceIndex = { ...g.marketState.priceIndex };
    if (!Array.isArray(g.marketState.dailyUsed) || g.marketState.dailyUsed.length !== 2) {
      g.marketState.dailyUsed = [blankMarketUsage(), blankMarketUsage()];
    }
  }
  if (g.factionMemory != null && (typeof g.factionMemory !== "object" || Array.isArray(g.factionMemory))) delete g.factionMemory;
  if (g.factionMemory && typeof g.factionMemory === "object") {
    const fresh = getFactionMemory({ ...g, factionMemory: undefined });
    for (const [fid, fm] of Object.entries(g.factionMemory)) {
      if (!fm || typeof fm !== "object") {
        delete g.factionMemory[fid];
        continue;
      }
      fm.attitude = clampFactionAttitude(typeof fm.attitude === "number" ? fm.attitude : (fresh[fid]?.attitude ?? 0));
      fm.stance = stanceForAttitude(fm.attitude);
      fm.entries = Array.isArray(fm.entries) ? fm.entries.filter((e) => e && typeof e === "object").slice(-PASS17_AI_LIMITS.FACTION_MEMORY_MAX_ENTRIES) : [];
    }
    g.factionMemory = { ...fresh, ...g.factionMemory };
  }
  if (g.worldTicker && !Array.isArray(g.worldTicker)) {
    g.worldTicker = [];
  } else if (Array.isArray(g.worldTicker) && g.worldTicker.length > PASS17_AI_LIMITS.WORLD_TICKER_MAX) {
    g.worldTicker = g.worldTicker.slice(0, PASS17_AI_LIMITS.WORLD_TICKER_MAX);
  }
  if (Array.isArray(g.oaths)) {
    g.oaths = Array.from(
      new Set(g.oaths.filter((o): o is ExpeditionOathId => (EXPEDITION_OATH_IDS as readonly string[]).includes(o)))
    );
  }
  const clamp0 = (v: unknown, hi: number) => Math.max(0, Math.min(hi, Math.floor(typeof v === "number" ? v : 0)));
  const ss = g.sevenSeals;
  if (ss && typeof ss === "object") {
    if (!Array.isArray(ss.activeRifts)) ss.activeRifts = [];
    ss.openedSeals = clamp0(ss.openedSeals, SEVEN_SEALS_MAX_SEALS);
    ss.sealedCount = clamp0(ss.sealedCount, SEVEN_SEALS_MAX_SEALS);
  }
  const cp = g.campaign;
  if (cp && typeof cp === "object") {
    const validAct = (a: unknown): a is CampaignActId => a === 1 || a === 2 || a === 3;
    cp.currentAct = validAct(cp.currentAct) ? cp.currentAct : 1;
    cp.pendingAct = validAct(cp.pendingAct) ? cp.pendingAct : null;
    if (!cp.choices || typeof cp.choices !== "object") cp.choices = {};
    cp.completedActs = Array.isArray(cp.completedActs) ? Array.from(new Set(cp.completedActs.filter(validAct))).sort((a, b) => a - b) : [];
    cp.chronicleNotes = Array.isArray(cp.chronicleNotes) ? cp.chronicleNotes.filter((n): n is string => typeof n === "string").slice(0, 12) : [];
  }
  if (g.solo != null) g.solo = Boolean(g.solo) && !g.coop;
  if (g.coopCapitalCountdown != null) {
    const cc = g.coopCapitalCountdown;
    if (
      typeof cc !== "object" ||
      (cc.playerId !== 0 && cc.playerId !== 1) ||
      typeof cc.daysLeft !== "number" ||
      Number.isNaN(cc.daysLeft)
    ) {
      g.coopCapitalCountdown = null;
    } else {
      g.coopCapitalCountdown = {
        playerId: cc.playerId,
        townId: typeof cc.townId === "number" ? cc.townId : cc.playerId,
        daysLeft: clamp0(cc.daysLeft, g.solo ? SOLO_RECAPTURE_DAYS : COOP_CAPITAL_RECAPTURE_DAYS),
      };
    }
  }
  if (g.lastCombatSummary != null) {
    const lcs = g.lastCombatSummary;
    if (
      typeof lcs !== "object" ||
      typeof lcs.battleId !== "string" ||
      (lcs.victor !== "player" && lcs.victor !== "enemy" && lcs.victor !== "retreat")
    ) {
      g.lastCombatSummary = null;
    }
  }
  if (g.coop) {
    const merged = new Array<boolean>(cells);
    for (let i = 0; i < cells; i++) merged[i] = Boolean(g.seen[0][i] || g.seen[1][i]);
    g.seen = [merged, merged];
  }
  reveal(g, 0);
  reveal(g, 1);
  return g;
}

export interface SaveWriteResult {
  ok: boolean;
  errorDe?: string;
}

export const SAVE_FAILED_DE = "Speichern fehlgeschlagen: Der Browser-Speicher ist voll oder nicht verfügbar. Der Spielstand wurde nicht geschrieben.";

export function saveGame(g: Game): SaveWriteResult {
  let written = false;
  try {
    localStorage.setItem(SAVE_KEY, serializeSave(g));
    written = true;
  } catch {
    /* GB-86 B3: Fehler wird gemeldet statt verschluckt */
  }
  // GB-86 B1: Zeitpunkt des aktuellen Spielstands (Nebenschluessel, kronmark-v2 unveraendert).
  if (written) {
    try {
      localStorage.setItem(SAVE_SAVED_AT_KEY, String(Date.now()));
    } catch {
      /* Zeitstempel optional */
    }
    return { ok: true };
  }
  return { ok: false, errorDe: SAVE_FAILED_DE };
}

export function loadGame(): Game | null {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    return deserializeSave(raw);
  } catch {
    return null;
  }
}

export function saveToSlot(g: Game, slot: SaveSlot, label?: string): SaveSlotMeta | null {
  try {
    const meta: SaveSlotMeta = {
      slot,
      savedAt: Date.now(),
      day: g.day,
      turnName: g.players[g.turn]?.name ?? "Rotsiegel",
      size: `${g.w}×${g.h}`,
      seedCode: exportSeedCode(g),
      label: (label?.trim() || `Tag ${g.day} · ${g.players[g.turn]?.name ?? "Rotsiegel"}`).slice(0, 48),
    };
    const payload = { meta, game: packGame(g) };
    localStorage.setItem(slotKey(slot), JSON.stringify(payload));
    return meta;
  } catch {
    return null;
  }
}

export function listSaveSlots(): (SaveSlotMeta | null)[] {
  return SAVE_SLOTS.map((slot) => {
    try {
      const raw = localStorage.getItem(slotKey(slot));
      if (!raw) return null;
      const parsed = JSON.parse(raw) as StoredSlot;
      if (!parsed?.meta || !parsed?.game) return null;
      return parsed.meta;
    } catch {
      return null;
    }
  });
}

export function loadFromSlot(slot: SaveSlot): Game | null {
  try {
    const raw = localStorage.getItem(slotKey(slot));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StoredSlot;
    return normalizeLoadedGame(parsed?.game);
  } catch {
    return null;
  }
}

export function deleteSaveSlot(slot: SaveSlot) {
  try {
    localStorage.removeItem(slotKey(slot));
  } catch {
    /* ignore */
  }
}

export function exportSaveJson(g: Game): string {
  return serializeSave(g);
}

export function importSaveJson(raw: string): Game | null {
  try {
    if (!raw || !raw.trim()) return null;
    return normalizeLoadedGame(JSON.parse(raw));
  } catch {
    return null;
  }
}

/** Befehl D Punkt 5: Lokaler Datei-Export mit deterministischer Prüfsumme. */
export function exportSaveFileJson(g: Game): string {
  return serializeSave(g);
}

/** Befehl D Punkt 5: Prüfsummen-gesicherter Datei-Import mit deutscher Fehlermeldung (Alt-Saves ohne Prüfsumme bleiben ladbar). */
export function importSaveFileJson(raw: string): SaveVerifyResult {
  return verifyAndParseSave(raw);
}

export function adjacentOwnTown(g: Game) {
  if (g.mode !== "map") return false;
  const h = current(g).hero;
  return g.towns.some((t) => t.owner === g.turn && manhattan(t, h) <= 1);
}

export type SeasonId = "thaw" | "harvest" | "bloodfrost" | "ashstorm";

export interface SeasonInfo {
  id: SeasonId;
  name: string;
  effect: string;
}

export const SEASONS: Record<SeasonId, SeasonInfo> = {
  thaw: { id: "thaw", name: "Tauwetter", effect: "Klare Wege, ausgewogene Erträge." },
  harvest: { id: "harvest", name: "Erntezeit", effect: "+15 % Stadt-Gold & +1 Holz je Stadt/Tag." },
  bloodfrost: { id: "bloodfrost", name: "Blutfrost", effect: "+10 % Blitz-Zauberschaden im Kampf." },
  ashstorm: { id: "ashstorm", name: "Aschesturm", effect: "Fernkämpfer −10 % Schaden im Aschenebel." },
};

const SEASON_ORDER: SeasonId[] = ["thaw", "harvest", "bloodfrost", "ashstorm"];

export function seasonOfWeek(day: number): SeasonInfo {
  const weekIdx = Math.floor((Math.max(1, day) - 1) / 7);
  return SEASONS[SEASON_ORDER[weekIdx % SEASON_ORDER.length]];
}

const truceHolds = (g: Game) => g.truceUntilDay != null && g.day <= g.truceUntilDay;

/** Jeder Tribut macht den nächsten teurer, sonst wäre Frieden auf Dauer billiger als ein Heer. */
export const tributeCost = (g: Game): number => 450 + 150 * (g.envoy?.tributes ?? 0);
const GRUDGE_DAYS = 7;

/** Warum Calder gerade kein Gold nimmt. Null heißt: Er nimmt es. */
export function tributeBlock(g: Game): string | null {
  if (!g.lord?.alive) return "Fürst Calder ist derzeit nicht im Feld.";
  if (hasExpeditionOath(g, "archon_silence")) return "Schweigen der Archonten: Kein Tribut-Pakt mit Fürst Calder möglich.";
  if ((g.truceUntilDay ?? 0) > g.day) return `Der Waffenstillstand läuft noch bis Tag ${g.truceUntilDay}.`;
  if ((g.envoy?.grudgeUntil ?? 0) > g.day) return `Nach deinem Wortbruch nimmt Calder bis Tag ${g.envoy!.grudgeUntil} kein Gold.`;
  const cost = tributeCost(g);
  return g.players[0].resources.gold < cost ? `Fürst Calder fordert ${cost} Gold Tribut.` : null;
}

export type DiplomacyKind = "tribute" | "provoke";

export function diplomacyAction(state: Game, kind: DiplomacyKind): Game {
  if (!state.lord || !state.lord.alive) return noted(state, "Fürst Calder ist derzeit nicht im Feld.");
  if (state.turn !== 0) return state;
  const g = cloneGame(state);
  const p = g.players[0];
  if (kind === "tribute") {
    const no = tributeBlock(state);
    if (no) return noted(state, no);
    const cost = tributeCost(state);
    p.resources.gold -= cost;
    g.envoy = { ...g.envoy, tributes: (g.envoy?.tributes ?? 0) + 1 };
    g.truceUntilDay = g.day + 4;
    if (g.lord) g.lord.gold = (g.lord.gold ?? 400) + cost;
    recordFactionMemory(g, "calder", "tribute_paid");
    pushLog(g, `Tribut an ${g.lord!.name} (${cost} Gold): Waffenstillstand bis Tag ${g.truceUntilDay}.`);
    return g;
  }
  if (!state.truceUntilDay || state.truceUntilDay < state.day) {
    return noted(state, "Kein aktiver Waffenstillstand zum Brechen vorhanden.");
  }
  g.truceUntilDay = undefined;
  g.envoy = { ...g.envoy, grudgeUntil: g.day + GRUDGE_DAYS };
  chiefOf(p).xp += 150;
  g.lord!.mp += 2;
  recordFactionMemory(g, "calder", "treaty_broken");
  pushCalderReaction(g, "truce_broken", g.lord ? { x: g.lord.x, y: g.lord.y } : null);
  pushLog(g, `Herausforderung an ${g.lord!.name}: Waffenstillstand gebrochen (+150 EP).`);
  return g;
}

export function applyCombatStatus(state: Game, targetIndex: number, kind: "bleeding" | "burning", rounds = 2): Game {
  if (state.mode !== "combat" || !state.combat) return state;
  const tgt0 = state.combat.units[targetIndex];
  if (!tgt0 || tgt0.count <= 0) return state;
  const g = cloneGame(state);
  const tgt = g.combat!.units[targetIndex];
  tgt[kind] = Math.max(tgt[kind] ?? 0, Math.max(1, rounds));
  return g;
}

export const LEGACY_AUTOSAVE_KEY = `${SAVE_KEY}-autosave` as const;
const AUTOSAVE_KEY = LEGACY_AUTOSAVE_KEY;

export const AUTOSAVE_SLOT_KEYS = [
  "kronmark-v2-autosave-0",
  "kronmark-v2-autosave-1",
  "kronmark-v2-autosave-2",
] as const;
export type AutosaveSlotKey = (typeof AUTOSAVE_SLOT_KEYS)[number];
export const AUTOSAVE_RING_INDEX_KEY = "kronmark-v2-autosave-index" as const;

export interface SaveStorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem?(key: string): void;
}

export interface AutosaveMeta {
  savedAt: number;
  day: number;
  turnName: string;
  size: string;
  seedCode: string;
  label: string;
  slotIndex?: 0 | 1 | 2;
  seq?: number;
}

interface AutosaveRingIndex {
  lastSlot: 0 | 1 | 2;
  seq: number;
}

export interface AutosaveRotateResult {
  ok: boolean;
  slotIndex: 0 | 1 | 2;
  slotKey: AutosaveSlotKey;
  meta: AutosaveMeta | null;
  errorDe?: string;
}

export type AutosaveLoadResult =
  | {
      ok: true;
      game: Game;
      slot: AutosaveSlotKey | typeof LEGACY_AUTOSAVE_KEY | typeof SAVE_KEY;
      slotIndex: 0 | 1 | 2 | null;
      meta: AutosaveMeta | null;
      recoveredFromCorruption: boolean;
      corruptedSlots: string[];
      noticeDe?: string;
    }
  | {
      ok: false;
      errorDe: string;
      corruptedSlots: string[];
    };

function readAutosaveRingIndex(storage: SaveStorageLike): AutosaveRingIndex | null {
  try {
    const raw = storage.getItem(AUTOSAVE_RING_INDEX_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<AutosaveRingIndex>;
    if (
      (parsed.lastSlot === 0 || parsed.lastSlot === 1 || parsed.lastSlot === 2) &&
      typeof parsed.seq === "number" &&
      Number.isFinite(parsed.seq) &&
      parsed.seq >= 0
    ) {
      return { lastSlot: parsed.lastSlot, seq: Math.floor(parsed.seq) };
    }
    return null;
  } catch {
    return null;
  }
}

function buildAutosaveMeta(g: Game, timestampMs: number, slotIndex?: 0 | 1 | 2, seq?: number): AutosaveMeta {
  const turnName = g.players[g.turn]?.name ?? "Rotsiegel";
  return {
    savedAt: timestampMs,
    day: g.day,
    turnName,
    size: `${g.w}×${g.h}`,
    seedCode: exportSeedCode(g),
    label: `Auto · Tag ${g.day} · ${turnName}`,
    ...(slotIndex !== undefined ? { slotIndex } : {}),
    ...(seq !== undefined ? { seq } : {}),
  };
}

/**
 * Befehl D Punkt 5: 3-Slot-Autosave-Ring (0 -> 1 -> 2 -> 0) mit Prüfsumme.
 * Überschreibt niemals die beiden vorherigen gültigen Slots.
 */
export function saveAutosaveRotated(
  storage: SaveStorageLike,
  g: Game,
  timestampMs?: number
): AutosaveRotateResult {
  const idx = readAutosaveRingIndex(storage);
  const nextSlot = (idx ? ((idx.lastSlot + 1) % 3) : 0) as 0 | 1 | 2;
  const nextSeq = idx ? idx.seq + 1 : 1;
  const slotKey = AUTOSAVE_SLOT_KEYS[nextSlot];
  const ts = typeof timestampMs === "number" && Number.isFinite(timestampMs) ? timestampMs : Date.now();
  const meta = buildAutosaveMeta(g, ts, nextSlot, nextSeq);
  try {
    const packedGame = packGame(g);
    const envelope = {
      _formatVersion: 1,
      seq: nextSeq,
      slotIndex: nextSlot,
      meta,
      game: packedGame,
    };
    storage.setItem(slotKey, JSON.stringify(envelope));
    storage.setItem(AUTOSAVE_RING_INDEX_KEY, JSON.stringify({ lastSlot: nextSlot, seq: nextSeq }));
    return { ok: true, slotIndex: nextSlot, slotKey, meta };
  } catch {
    return {
      ok: false,
      slotIndex: nextSlot,
      slotKey,
      meta: null,
      errorDe: "Automatische Sicherung konnte nicht gespeichert werden (Speicher voll oder nicht verfügbar).",
    };
  }
}

/**
 * Befehl D Punkt 5: Lädt den neuesten gültigen Autosave aus dem 3-Slot-Ring
 * (mit automatischem Rückfall auf ältere Slots und Legacy-Autosave bei Korruption).
 */
export function loadBestAutosave(storage: SaveStorageLike): AutosaveLoadResult {
  const ring = readAutosaveRingIndex(storage);
  const slotOrder: (0 | 1 | 2)[] = ring
    ? [ring.lastSlot, ((ring.lastSlot + 2) % 3) as 0 | 1 | 2, ((ring.lastSlot + 1) % 3) as 0 | 1 | 2]
    : [0, 1, 2];

  // Wenn kein gültiger Ring-Index vorliegt, parsebare Slots nach (seq, savedAt) absteigend sortieren
  if (!ring) {
    const rankOf = (slotIdx: 0 | 1 | 2): { seq: number; savedAt: number } => {
      try {
        const raw = storage.getItem(AUTOSAVE_SLOT_KEYS[slotIdx]);
        if (!raw) return { seq: -1, savedAt: -1 };
        const parsed = JSON.parse(raw) as { seq?: number; meta?: { seq?: number; savedAt?: number } };
        const seq = typeof parsed?.seq === "number" ? parsed.seq : typeof parsed?.meta?.seq === "number" ? parsed.meta.seq : 0;
        const savedAt = typeof parsed?.meta?.savedAt === "number" ? parsed.meta.savedAt : 0;
        return { seq, savedAt };
      } catch {
        return { seq: Number.MAX_SAFE_INTEGER, savedAt: Number.MAX_SAFE_INTEGER };
      }
    };
    slotOrder.sort((a, b) => {
      const ra = rankOf(a);
      const rb = rankOf(b);
      if (rb.seq !== ra.seq) return rb.seq - ra.seq;
      return rb.savedAt - ra.savedAt;
    });
  }

  const candidates: Array<{ key: AutosaveSlotKey | typeof LEGACY_AUTOSAVE_KEY; slotIndex: 0 | 1 | 2 | null }> = [
    ...slotOrder.map((slotIndex) => ({ key: AUTOSAVE_SLOT_KEYS[slotIndex], slotIndex })),
    { key: LEGACY_AUTOSAVE_KEY, slotIndex: null },
  ];

  const corruptedSlots: string[] = [];

  for (const cand of candidates) {
    let raw: string | null = null;
    try {
      raw = storage.getItem(cand.key);
    } catch {
      raw = null;
    }
    if (raw === null) continue;

    const verified = verifyAndParseSave(raw);
    if (verified.ok) {
      let meta: AutosaveMeta | null = null;
      try {
        const parsed = JSON.parse(raw) as { meta?: AutosaveMeta };
        if (parsed?.meta && typeof parsed.meta === "object") meta = parsed.meta;
      } catch {
        /* ignore */
      }
      const recoveredFromCorruption = corruptedSlots.length > 0;
      const slotLabel = cand.slotIndex !== null ? `Platz ${cand.slotIndex + 1}` : "Legacy-Autosave";
      const noticeDe = recoveredFromCorruption
        ? `Die neueste automatische Sicherung war beschädigt (${corruptedSlots.length} übersprungen) — automatisch auf gültigen Spielstand (Tag ${verified.game.day}, ${slotLabel}) zurückgefallen.`
        : undefined;
      return {
        ok: true,
        game: verified.game,
        slot: cand.key,
        slotIndex: cand.slotIndex,
        meta,
        recoveredFromCorruption,
        corruptedSlots,
        ...(noticeDe ? { noticeDe } : {}),
      };
    }

    corruptedSlots.push(cand.key);
  }

  // M5: Kein gültiger Autosave — auf den normalen Spielstand (kronmark-v2) zurückfallen,
  // damit "Fortsetzen" nicht scheitert, obwohl ein Save existiert.
  let manualRaw: string | null = null;
  try {
    manualRaw = storage.getItem(SAVE_KEY);
  } catch {
    manualRaw = null;
  }
  if (manualRaw) {
    const manual = verifyAndParseSave(manualRaw);
    if (manual.ok) {
      return {
        ok: true,
        game: manual.game,
        slot: SAVE_KEY,
        slotIndex: null,
        meta: null,
        recoveredFromCorruption: corruptedSlots.length > 0,
        corruptedSlots,
        noticeDe: `Keine automatische Sicherung vorhanden — letzter gespeicherter Spielstand (Tag ${manual.game.day}) geladen.`,
      };
    }
  }

  if (corruptedSlots.length === 0) {
    return {
      ok: false,
      errorDe: "Keine automatische Sicherung vorhanden.",
      corruptedSlots: [],
    };
  }

  return {
    ok: false,
    errorDe: `Alle automatischen Sicherungen (${corruptedSlots.length}) sind beschädigt und konnten nicht geladen werden.`,
    corruptedSlots,
  };
}

/**
 * GB-86 B1/B2: Zeitstempel des aktuellen Spielstands (kronmark-v2) als eigener Nebenschluessel.
 * Das Save-Format kronmark-v2 selbst bleibt unveraendert; fehlt der Schluessel (Alt-Stand),
 * gilt der aktuelle Spielstand als zuletzt geschriebener Stand, weil er bei jeder Zustandsaenderung
 * gesichert wird, waehrend die automatische Sicherung nur beim Tagesende entsteht.
 */
export const SAVE_SAVED_AT_KEY = `${SAVE_KEY}-saved-at` as const;

function readManualSavedAt(storage: SaveStorageLike): number | null {
  try {
    const raw = storage.getItem(SAVE_SAVED_AT_KEY);
    if (raw === null) return null;
    const n = Number(raw);
    return Number.isFinite(n) && n > 0 ? n : null;
  } catch {
    return null;
  }
}

function readAutosaveSavedAt(raw: string): number {
  try {
    const parsed = JSON.parse(raw) as { meta?: { savedAt?: number } };
    const t = parsed?.meta?.savedAt;
    return typeof t === "number" && Number.isFinite(t) ? t : 0;
  } catch {
    return 0;
  }
}

/**
 * GB-86 B1/B2: "Fortsetzen" und "Spielstand laden" laden den wirklich neuesten gueltigen Stand:
 * aktueller Spielstand (kronmark-v2) oder eine automatische Sicherung, verglichen ueber savedAt.
 * Bei Gleichstand gewinnt der aktuelle Spielstand. Beschaedigte Staende werden uebersprungen,
 * nichts wird geloescht. Die reine Autosave-Auswahl (loadBestAutosave) bleibt unveraendert.
 */
export function loadNewestSave(storage: SaveStorageLike): AutosaveLoadResult {
  type Cand = {
    key: AutosaveSlotKey | typeof LEGACY_AUTOSAVE_KEY | typeof SAVE_KEY;
    slotIndex: 0 | 1 | 2 | null;
    savedAt: number;
    manual: boolean;
    raw: string;
    valid: boolean;
    game: Game | null;
    meta: AutosaveMeta | null;
  };
  const cands: Cand[] = [];
  const autoKeys: Array<{ key: AutosaveSlotKey | typeof LEGACY_AUTOSAVE_KEY; slotIndex: 0 | 1 | 2 | null }> = [
    ...AUTOSAVE_SLOT_KEYS.map((key, i) => ({ key, slotIndex: i as 0 | 1 | 2 })),
    { key: LEGACY_AUTOSAVE_KEY, slotIndex: null },
  ];
  for (const a of autoKeys) {
    let raw: string | null = null;
    try {
      raw = storage.getItem(a.key);
    } catch {
      raw = null;
    }
    if (raw === null) continue;
    const v = verifyAndParseSave(raw);
    let meta: AutosaveMeta | null = null;
    try {
      const parsed = JSON.parse(raw) as { meta?: AutosaveMeta };
      if (parsed?.meta && typeof parsed.meta === "object") meta = parsed.meta;
    } catch {
      /* ignore */
    }
    cands.push({ key: a.key, slotIndex: a.slotIndex, savedAt: readAutosaveSavedAt(raw), manual: false, raw, valid: v.ok, game: v.ok ? v.game : null, meta });
  }
  let manualRaw: string | null = null;
  try {
    manualRaw = storage.getItem(SAVE_KEY);
  } catch {
    manualRaw = null;
  }
  if (manualRaw !== null) {
    const v = verifyAndParseSave(manualRaw);
    const t = readManualSavedAt(storage);
    cands.push({ key: SAVE_KEY, slotIndex: null, savedAt: t ?? Number.POSITIVE_INFINITY, manual: true, raw: manualRaw, valid: v.ok, game: v.ok ? v.game : null, meta: null });
  }

  const corruptedSlots = cands.filter((c) => !c.valid).map((c) => c.key);
  const valid = cands.filter((c) => c.valid && c.game);
  if (valid.length === 0) {
    if (corruptedSlots.length === 0) return { ok: false, errorDe: "Kein Spielstand vorhanden.", corruptedSlots: [] };
    return {
      ok: false,
      errorDe: `Alle vorhandenen Spielstände (${corruptedSlots.length}) sind beschädigt und konnten nicht geladen werden.`,
      corruptedSlots,
    };
  }
  valid.sort((a, b) => {
    if (b.savedAt !== a.savedAt) return b.savedAt - a.savedAt;
    if (a.manual !== b.manual) return a.manual ? -1 : 1;
    return 0;
  });
  const best = valid[0];
  // Beschaedigt und nachweislich neuer als der gewaehlte Stand?
  const newerCorrupted = cands.filter((c) => !c.valid && c.savedAt > best.savedAt).length;
  const recoveredFromCorruption = newerCorrupted > 0;
  const noticeDe = recoveredFromCorruption
    ? `Neuester Spielstand war beschaedigt (${newerCorrupted} uebersprungen) — automatisch auf gueltigen Spielstand (Tag ${best.game!.day}) zurueckgefallen.`
    : undefined;
  return {
    ok: true,
    game: best.game!,
    slot: best.key,
    slotIndex: best.slotIndex,
    meta: best.meta,
    recoveredFromCorruption,
    corruptedSlots,
    ...(noticeDe ? { noticeDe } : {}),
  };
}

export function saveAutosave(g: Game): AutosaveMeta | null {
  try {
    const res = saveAutosaveRotated(localStorage, g);
    return res.ok ? res.meta : null;
  } catch {
    return null;
  }
}

export function getAutosaveMeta(): AutosaveMeta | null {
  try {
    const best = loadBestAutosave(localStorage);
    if (!best.ok) return null;
    if (best.meta) return best.meta;
    return buildAutosaveMeta(best.game, Date.now(), best.slotIndex ?? undefined);
  } catch {
    return null;
  }
}

export function loadAutosave(): Game | null {
  try {
    const best = loadBestAutosave(localStorage);
    return best.ok ? best.game : null;
  } catch {
    return null;
  }
}

export interface CampaignStats {
  day: number;
  week: number;
  season: SeasonInfo;
  difficulty: Difficulty;
  bloodToll: number;
  scarsCount: number;
  townsOwned: number;
  townsTotal: number;
  minesOwned: number;
  minesTotal: number;
  armyPower: number;
  garrisonPower: number;
  heroLevel: number;
  heroSpec: HeroSpec | null;
  relicSet: string | null;
  exploredPct: number;
  truceDaysLeft: number;
  winProgress: number;
}

export function campaignStats(g: Game, player: 0 | 1 = g.turn): CampaignStats {
  const p = g.players[player];
  const townsOwned = g.towns.filter((t) => t.owner === player).length;
  const minesOwned = g.mines.filter((m) => m.owner === player && !m.lordHold).length;
  const garrisonPower = g.towns
    .filter((t) => t.owner === player)
    .reduce((sum, t) => sum + power(t.garrison ?? []), 0);
  const exp = explorationStats(g, player);
  const truceDaysLeft = player === 0 && g.truceUntilDay != null ? Math.max(0, g.truceUntilDay - g.day) : 0;
  const winProgress = Math.min(100, Math.round((townsOwned / (isWorld(g) ? WORLD_GOAL : Math.max(1, g.towns.length))) * 100));
  return {
    day: g.day,
    week: Math.floor((Math.max(1, g.day) - 1) / 7) + 1,
    season: seasonOfWeek(g.day),
    difficulty: g.difficulty ?? "kronmark",
    bloodToll: g.bloodToll ?? 0,
    scarsCount: g.scars?.length ?? 0,
    townsOwned,
    townsTotal: g.towns.length,
    minesOwned,
    minesTotal: g.mines.length,
    armyPower: power(p.hero.army),
    garrisonPower,
    heroLevel: p.hero.level,
    heroSpec: p.hero.spec ?? null,
    relicSet: relicSetBonus(p.hero).name,
    exploredPct: exp.pct,
    truceDaysLeft,
    winProgress,
  };
}

export const BRANCH_COST: Partial<Record<ResKey, number>> = { gold: 250, ore: 2, crystal: 1 };

export function chooseUnitBranch(state: Game, unitId: UnitId, branch: UnitBranch, at?: number): Game {
  if (state.mode !== "town" || state.focusTown == null) return state;
  const town0 = state.towns.find((t) => t.id === state.focusTown);
  if (!town0 || town0.owner !== state.turn || !nearTown(state, town0)) return state;
  const army0 = state.players[state.turn].hero.army;
  const st0 = army0[stackIndex(army0, unitId, at)];
  if (!st0) return noted(state, "Kein passender Haufen im Heer.");
  if (!st0.upgraded) return noted(state, "Erst auf Elite aufwerten, dann Fraktions-Pfad wählen.");
  if (st0.branch) return noted(state, "Dieser Haufen hat seinen Fraktions-Pfad bereits gewählt.");
  if (!canPay(state.players[state.turn].resources, BRANCH_COST)) {
    return noted(state, "Benötigt 250 Gold, 2 Erz und 1 Kristall.");
  }
  const g = cloneGame(state);
  pay(g.players[g.turn].resources, BRANCH_COST);
  const st = g.players[g.turn].hero.army[stackIndex(army0, unitId, at)];
  st.branch = branch;
  const def = UNIT_BRANCHES[unitId][branch];
  pushLog(g, `Fraktions-Pfad gewählt: ${def.name} (${def.blurb})`);
  return g;
}

export type MapEventId =
  | "blood_altar"
  | "relic_wagon"
  | "iron_deserters"
  | "heretic_library"
  | "plague_caravan"
  | "bloodmoon_forge"
  | "shadow_scouts"
  | "ashlord_pact"
  | "pleroma_rift_monolith"
  | "archon_reliquary"
  | "nigredo_crucible";

export interface MapEventChoice {
  label: string;
  hint: string;
}

export interface MapEventDef {
  id: MapEventId;
  title: string;
  text: string;
  choices: MapEventChoice[];
}

export const MAP_EVENTS: Record<MapEventId, MapEventDef> = {
  blood_altar: {
    id: "blood_altar",
    title: "Blutaltar der Asche",
    text: "Ein pulsierender Obsidian-Altar am Wegesrand fordert einen Schwur unter karmesinrotem Himmel.",
    choices: [
      { label: "Blutopfer darbringen", hint: "+2 Angriff dauerhaft & +150 EP (kostet 200 Gold)" },
      { label: "Altargold plündern", hint: "+500 Gold, aber −2 Mana" },
      { label: "Altar läutern", hint: "+6 Mana & +100 EP" },
    ],
  },
  relic_wagon: {
    id: "relic_wagon",
    title: "Versunkener Reliquien-Karren",
    text: "Im schwarzen Morast ragt ein zerborstener Schatzwagen des alten Kronrats empor.",
    choices: [
      { label: "Kiste aufbrechen", hint: "+3 Edelsteine & +2 Kristalle" },
      { label: "Fallen entschärfen & bergen", hint: "+400 Gold & +150 EP" },
    ],
  },
  iron_deserters: {
    id: "iron_deserters",
    title: "Deserteure der Eisenmark",
    text: "Zersprengte Söldner mit verrosteten Hellebarden bieten ihre Klingen gegen Sold an.",
    choices: [
      { label: "Anwerben (300 Gold)", hint: "+6 Hellebardiere sofort ins Heer" },
      { label: "Entwaffnen", hint: "+3 Erz & +200 Gold" },
    ],
  },
  heretic_library: {
    id: "heretic_library",
    title: "Ketzer-Bibliothek",
    text: "Zwischen verkohlten Säulen liegen versiegelte Folianten über Blutmagie und Belagerungskunst.",
    choices: [
      { label: "Verbotenen Band studieren", hint: "+8 Mana & +220 EP" },
      { label: "Schriften dem Feuer übergeben", hint: "+1 Verteidigung dauerhaft & +250 Gold" },
    ],
  },
  plague_caravan: {
    id: "plague_caravan",
    title: "Seuchen-Karawane",
    text: "Eine abgeriegelte Handelskolonne fleht um Vorräte – oder birgt unbewachte Kriegskassen.",
    choices: [
      { label: "Vorräte teilen (200 Gold)", hint: "+2 Edelsteine & +250 EP" },
      { label: "Kriegskasse beschlagnahmen", hint: "+650 Gold & +2 Holz" },
    ],
  },
  bloodmoon_forge: {
    id: "bloodmoon_forge",
    title: "Schmiede des Blutmondes",
    text: "Ein verlassener Schmelzofen glüht noch von vulkanischer Asche – ideal zum Härten von Stahl.",
    choices: [
      { label: "Klingen härten (2 Erz)", hint: "+1 Angriff & +1 Verteidigung dauerhaft" },
      { label: "Ascheglut verkaufen", hint: "+420 Gold & +1 Kristall" },
    ],
  },
  shadow_scouts: {
    id: "shadow_scouts",
    title: "Späher der Schatten",
    text: "Vermummte Kundschafter bieten Karten der Grenzmark und das Versteck feindlicher Patrouillen.",
    choices: [
      { label: "Karten kaufen (150 Gold)", hint: "+3 Marschpunkte sofort & +180 EP" },
      { label: "Späher in den Dienst zwingen", hint: "+4 Schattenwölfe & +100 EP" },
    ],
  },
  ashlord_pact: {
    id: "ashlord_pact",
    title: "Pakt des Aschefürsten",
    text: "Ein Bote in geschwärztem Eisen überbringt ein besiegeltes Angebot aus den Aschelanden.",
    choices: [
      { label: "Tribut-Pakt annehmen", hint: "+700 Gold & +2 Kristalle" },
      { label: "Siegel zerbrechen", hint: "+2 Verteidigung dauerhaft & +250 EP" },
    ],
  },
  pleroma_rift_monolith: {
    id: "pleroma_rift_monolith",
    title: "Pleroma-Riss am Grenzstein",
    text: "Ein haarfeiner Spalt aus weißem Licht brennt lautlos über einem geborstenen Reaktor-Altar. Wer hineinstarrt, hört die Zahnräder der Welt aus dem Takt geraten.",
    choices: [
      { label: "Gnosis-Fragment mit Zangen bergen", hint: "+3 Kristalle, +8 Mana & +200 EP" },
      { label: "Spalt mit Blut-Sigille versiegeln", hint: "+4 Erz, +1 Verteidigung dauerhaft & +150 EP" },
    ],
  },
  archon_reliquary: {
    id: "archon_reliquary",
    title: "Reliquiar der Archonten-Maschine",
    text: "In einer versunkenen Kammer schlägt noch immer ein eingekapseltes Messingherz im Takt des Stummen Demiurgen. Auf dem Deckel steht in alter Schrift: „Wie im Kern, so im Fleisch.“",
    choices: [
      { label: "Albedo-Transmutation erzwingen", hint: "+1 Angriff, +1 Verteidigung dauerhaft & +180 EP" },
      { label: "Reliquiar zerschlagen und plündern", hint: "+3 Edelsteine, +2 Kristalle & +350 Gold" },
    ],
  },
  nigredo_crucible: {
    id: "nigredo_crucible",
    title: "Tiegel der Schwärzung",
    text: "Am Rand einer toten Mine kocht alchemistischer Ruß in einem geborstenen Schmelztiegel. Ein blinder Kultist bietet an, deine Klinge durch die Nigredo zu führen.",
    choices: [
      { label: "Blut-Sigille im Tiegel härten", hint: "+2 Angriff dauerhaft & +200 EP (kostet 2 Kristalle)" },
      { label: "Tiegel umstoßen und Vorräte sichern", hint: "+550 Gold & +3 Erz" },
    ],
  },
};

const MAP_EVENT_IDS = Object.keys(MAP_EVENTS) as MapEventId[];

export function triggerMapEvent(state: Game, eventId?: MapEventId): Game {
  const g = cloneGame(state);
  const pick = eventId ?? MAP_EVENT_IDS[(g.seed + g.day * 7 + g.players[g.turn].hero.x + g.players[g.turn].hero.y) % MAP_EVENT_IDS.length];
  g.activeMapEvent = pick;
  pushLog(g, `Ereignis auf der Karte: ${MAP_EVENTS[pick].title}.`);
  return g;
}

export function resolveMapEvent(state: Game, choiceIndex: number): Game {
  const id = state.activeMapEvent;
  if (!id) return state;
  const def = MAP_EVENTS[id];
  if (!def || choiceIndex < 0 || choiceIndex >= def.choices.length) return state;
  const g = cloneGame(state);
  const p = g.players[g.turn];
  const h = p.hero;
  const r = p.resources;
  const addArmy = (uid: UnitId, cnt: number) => joinArmy(h.army, uid, cnt);
  const pay = (k: ResKey, amt: number, msg: string) => (r[k] < amt ? noted(state, msg) : ((r[k] -= amt), null));
  const c0 = choiceIndex === 0;
  let blocked: Game | null = null;
  if (id === "blood_altar") {
    if (c0) { if ((blocked = pay("gold", 200, "Benötigt 200 Gold für das Blutopfer."))) return blocked; h.attack += 2; h.xp += 150; }
    else if (choiceIndex === 1) { r.gold += 500; h.mana = Math.max(0, (h.mana ?? 0) - 2); }
    else { h.mana = (h.mana ?? 0) + 6; h.xp += 100; }
  } else if (id === "relic_wagon") { if (c0) { r.gems += 3; r.crystal += 2; } else { r.gold += 400; h.xp += 150; } }
  else if (id === "iron_deserters") {
    if (c0) { if ((blocked = pay("gold", 300, "Benötigt 300 Gold zum Anwerben."))) return blocked; addArmy("pike", 6); }
    else { r.ore += 3; r.gold += 200; }
  } else if (id === "heretic_library") { if (c0) { h.mana = (h.mana ?? 0) + 8; h.xp += 220; } else { h.defense += 1; r.gold += 250; } }
  else if (id === "plague_caravan") {
    if (c0) { if ((blocked = pay("gold", 200, "Benötigt 200 Gold für die Vorräte."))) return blocked; r.gems += 2; h.xp += 250; }
    else { r.gold += 650; r.wood += 2; }
  } else if (id === "bloodmoon_forge") {
    if (c0) { if ((blocked = pay("ore", 2, "Benötigt 2 Erz zum Härten."))) return blocked; h.attack += 1; h.defense += 1; }
    else { r.gold += 420; r.crystal += 1; }
  } else if (id === "shadow_scouts") {
    if (c0) { if ((blocked = pay("gold", 150, "Benötigt 150 Gold für die Karten."))) return blocked; h.mp += 3; h.xp += 180; }
    else { addArmy("wolf", 4); h.xp += 100; }
  } else if (id === "ashlord_pact") { if (c0) { r.gold += 700; r.crystal += 2; } else { h.defense += 2; h.xp += 250; } }
  else if (id === "pleroma_rift_monolith") { if (c0) { r.crystal += 3; h.mana = (h.mana ?? 0) + 8; h.xp += 200; } else { r.ore += 4; h.defense += 1; h.xp += 150; } }
  else if (id === "archon_reliquary") { if (c0) { h.attack += 1; h.defense += 1; h.xp += 180; } else { r.gems += 3; r.crystal += 2; r.gold += 350; } }
  else if (id === "nigredo_crucible") {
    if (c0) { if ((blocked = pay("crystal", 2, "Benötigt 2 Kristalle für den Nigredo-Ritus."))) return blocked; h.attack += 2; h.xp += 200; }
    else { r.gold += 550; r.ore += 3; }
  }
  g.activeMapEvent = null;
  g.resolvedMapEvents = [...(g.resolvedMapEvents ?? []), `${id}@${g.day}`].slice(-60);
  pushLog(g, `${def.title}: ${def.choices[choiceIndex].label}.`);
  return g;
}

export interface MapEventSite {
  x: number;
  y: number;
  eventId: MapEventId;
  visited?: boolean;
}

// ── Phase 2 M2: Dynamische Hochdruck-Krisen-Ereignisse & Late-Game Kriegskasse ──
export type CrisisEventId =
  | "blood_tax_ultimatum"
  | "calder_convoy_ambush"
  | "cursed_archon_gamble"
  | "iron_legion_pact"
  | "border_mutiny"
  | "ash_omen_war_council";

export interface CrisisEventChoice {
  label: string;
  hint: string;
  baseGold?: number;
  goldPerDay?: number;
}

export interface CrisisEventDef {
  id: CrisisEventId;
  title: string;
  tagline: string;
  text: string;
  choices: readonly [CrisisEventChoice, CrisisEventChoice, CrisisEventChoice];
}

export const CRISIS_EVENTS: Record<CrisisEventId, CrisisEventDef> = {
  blood_tax_ultimatum: {
    id: "blood_tax_ultimatum",
    title: "Blutsteuer-Ultimatum der Eisernen Kompanie",
    tagline: "STRAẞENBLOCKADE · ERPRESSUNG",
    text: "Schwarze Söldnerreiter versperren die Heerstraße. Ihr Hauptmann schleudert einen blutigen Fehdehandschuh vor dein Pferd: „Zahlt Tribut — oder eure Nachschublinien brennen bis auf die Knochen.“",
    choices: [
      { label: "Kriegskasse öffnen & Söldner brechen", hint: "+4 Ritter, +2 Angriff dauerhaft & +180 EP", baseGold: 450, goldPerDay: 45 },
      { label: "Hinterhalt! Kein Kupfer für Blutsauger", hint: "−15 % Verluste im stärksten Trupp, aber +650 Gold Beute, +1 Angriff & +280 EP" },
      { label: "Provinz-Zehnt eintreiben", hint: "−12 Ordnung in eigenen Städten, aber +450 Gold & +2 Marschpunkte" },
    ],
  },
  calder_convoy_ambush: {
    id: "calder_convoy_ambush",
    title: "Calders Schwarzer Nachschubkonvoi",
    tagline: "FRONT-CHANCE · HOCHRISIKO",
    text: "Späher melden einen gepanzerten Munitionszug Fürst Calders in einer engen Schlucht. Du kannst dem Bastard die Kehle zudrücken — aber seine Leibwache ist bis an die Zähne bewaffnet.",
    choices: [
      { label: "Voller Sturmangriff auf die Schlucht", hint: "−20 % im stärksten Trupp, aber Calders Heer verliert 20 %, +4 Erz, +3 Kristalle & +320 EP" },
      { label: "Sprengmeister & Söldner anheuern", hint: "Keine Verluste, Calders Heer verliert 15 %, +2 Edelsteine & +220 EP", baseGold: 550, goldPerDay: 50 },
      { label: "Routen kartieren & Flanke sichern", hint: "+4 Marschpunkte sofort, +8 Mana & +1 Verteidigung dauerhaft" },
    ],
  },
  cursed_archon_gamble: {
    id: "cursed_archon_gamble",
    title: "Verfluchtes Archonten-Siegel",
    tagline: "OKKULTES WAGNISSPIEL",
    text: "Unter einem geborstenen Schlachtfeld pulsiert ein lebender Okkult-Reaktor. Deine Psioniker knurren: „Wer hineingreift, wird zum Kriegsgott — oder verbrennt im eigenen Fleisch.“",
    choices: [
      { label: "Mit bloßer Hand zugreifen (Wagnis)", hint: "Ein Griff, zwei Ausgänge. Beide verändern dich." },
      { label: "Bann-Schmiede finanzieren", hint: "Sichere Bindung: +2 Angriff, +2 Verteidigung dauerhaft & +250 EP", baseGold: 650, goldPerDay: 55 },
      { label: "Reaktor sprengen & Schrott bergen", hint: "+450 Gold, +4 Erz & +120 EP, aber −4 Mana" },
    ],
  },
  iron_legion_pact: {
    id: "iron_legion_pact",
    title: "Pakt der Verdammten Garde",
    tagline: "ELITE-SÖLDNER · MACHTPROBE",
    text: "Veteranen der zerschlagenen Kron-Garde lagern vor deinen Toren — Narben im Gesicht, Mordlust in den Augen. Sie kämpfen nicht für Ideale, nur für schweres Gold oder Blut.",
    choices: [
      { label: "Vollkontrakt unterzeichnen", hint: "+3 Ritter, +6 Armbrustschützen sofort ins Heer & +150 EP", baseGold: 850, goldPerDay: 65 },
      { label: "Hauptmann im Zweikampf brechen", hint: "Kostet −6 Mana & −2 Marschpunkte, aber +4 Hellebardiere, +2 Angriff & +260 EP" },
      { label: "Vom Hof jagen & Wegzoll kassieren", hint: "+400 Gold & +2 Holz, aber Calders Feldheer gewinnt +10 % Verstärkung" },
    ],
  },
  border_mutiny: {
    id: "border_mutiny",
    title: "Meuterei in der Grenzmark",
    tagline: "REBELLION · INNERER DRUCK",
    text: "Die Steuereintreiber hängen an den Stadttoren. Veteranen und Bauern fordern Sold, Brot oder deinen Kopf. Zögerst du, brennt die ganze Provinz.",
    choices: [
      { label: "Doppelten Sold & Kriegsprämie zahlen", hint: "+15 Ordnung in eigenen Städten, +4 Hellebardiere & +1 Verteidigung dauerhaft", baseGold: 600, goldPerDay: 50 },
      { label: "Exempel statuieren — Eisen & Feuer", hint: "−10 Ordnung in eigenen Städten, aber +2 Angriff dauerhaft, +550 Gold & +200 EP" },
      { label: "Zwangsrekrutierung & Brotkorn", hint: "+8 Ordnung, +5 Bogenschützen & +120 EP", baseGold: 250, goldPerDay: 15 },
    ],
  },
  ash_omen_war_council: {
    id: "ash_omen_war_council",
    title: "Blutmond-Kriegsrat",
    tagline: "GROẞOFFENSIVE · ESKALATION",
    text: "Ein roter Komet reißt den Himmel über der Kronmark auf. Deine Offiziere hämmern auf die Kriegskarte: „Entweder wir schlagen jetzt mit voller Wucht zu, oder Calder überrollt uns.“",
    choices: [
      { label: "Großoffensive ausrüsten", hint: "+5 Marschpunkte, +12 Mana, +2 Angriff dauerhaft & +220 EP", baseGold: 750, goldPerDay: 60 },
      { label: "Bollwerke & Eisenwälle härten", hint: "Kostet 3 Holz & 3 Erz: +10 Ordnung, +2 Verteidigung dauerhaft & +220 EP" },
      { label: "Okkulte Blut-Mobilmachung", hint: "−10 % im stärksten Trupp, aber +15 Mana, +4 Kristalle & +300 EP" },
    ],
  },
};

export const CRISIS_EVENT_IDS = Object.keys(CRISIS_EVENTS) as CrisisEventId[];

export function crisisEventCost(id: CrisisEventId, choiceIndex: number, day: number): number {
  const ch = CRISIS_EVENTS[id]?.choices[choiceIndex];
  if (!ch || !ch.baseGold) return 0;
  return ch.baseGold + Math.max(0, day) * (ch.goldPerDay ?? 0);
}

function maybeTriggerDailyCrisis(g: Game): void {
  const count = g.crisisEventsTriggered ?? 0;
  const lastTag = g.resolvedCrisisEvents?.[g.resolvedCrisisEvents.length - 1]?.split("@")[0];
  let pickIdx = Math.abs(g.seed + g.day * 11 + count * 5) % CRISIS_EVENT_IDS.length;
  if (CRISIS_EVENT_IDS[pickIdx] === lastTag) pickIdx = (pickIdx + 1) % CRISIS_EVENT_IDS.length;
  const pick = CRISIS_EVENT_IDS[pickIdx];
  g.activeCrisisEvent = pick;
  g.crisisEventsTriggered = count + 1;
  pushLog(g, `Krisen-Ereignis: ${CRISIS_EVENTS[pick].title}.`);
}

export function triggerCrisisEvent(state: Game, eventId?: CrisisEventId): Game {
  const g = cloneGame(state);
  const pick = eventId ?? CRISIS_EVENT_IDS[Math.abs(g.seed + g.day * 11 + (g.crisisEventsTriggered ?? 0) * 5) % CRISIS_EVENT_IDS.length];
  g.activeCrisisEvent = pick;
  g.crisisEventsTriggered = (g.crisisEventsTriggered ?? 0) + 1;
  pushLog(g, `Krisen-Ereignis: ${CRISIS_EVENTS[pick].title}.`);
  return g;
}

function scaleArmyCounts(army: Stack[], pctLoss: number): number {
  let lost = 0;
  let best: Stack | null = null;
  for (const st of army) {
    if (st.count > 1 && (!best || st.count > best.count)) best = st;
  }
  if (!best) return 0;
  const d = Math.max(1, Math.min(best.count - 1, Math.round(best.count * pctLoss)));
  best.count -= d;
  lost += d;
  return lost;
}

function damageCalderArmy(g: Game, pctLoss: number): number {
  if (!g.lord?.alive) return 0;
  let lost = 0;
  for (const st of g.lord.army) {
    if (st.count <= 1) continue;
    const d = Math.max(1, Math.min(st.count - 1, Math.round(st.count * pctLoss)));
    st.count -= d;
    lost += d;
  }
  return lost;
}

function shiftPlayerOrder(g: Game, side: 0 | 1, delta: number): void {
  for (const t of g.towns) {
    if (t.owner !== side) continue;
    const eco = ensureTownEconomy(t);
    eco.order = Math.max(-100, Math.min(100, eco.order + delta));
  }
}

/** `forceWin` spielt beim Wagnis einen Ausgang durch, nur für die Vorschau. Im Spiel entscheidet der Seed. */
export function resolveCrisisEvent(state: Game, choiceIndex: number, forceWin?: boolean): Game {
  const id = state.activeCrisisEvent;
  if (!id) return state;
  const def = CRISIS_EVENTS[id];
  if (!def || choiceIndex < 0 || choiceIndex >= def.choices.length) return state;
  const g = cloneGame(state);
  const side = g.turn;
  const p = g.players[side];
  const h = p.hero;
  const r = p.resources;
  const addArmy = (uid: UnitId, cnt: number) => joinArmy(h.army, uid, cnt);
  const goldCost = crisisEventCost(id, choiceIndex, g.day);
  if (goldCost > 0) {
    if (r.gold < goldCost) return noted(state, `Benötigt ${goldCost} Gold.`);
    r.gold -= goldCost;
  }
  let outcome = "";
  if (id === "blood_tax_ultimatum") {
    if (choiceIndex === 0) { addArmy("rider", 4); h.attack += 2; h.xp += 180; }
    else if (choiceIndex === 1) { scaleArmyCounts(h.army, 0.15); r.gold += 650; h.attack += 1; h.xp += 280; }
    else { shiftPlayerOrder(g, side, -12); r.gold += 450; h.mp += 2; }
  } else if (id === "calder_convoy_ambush") {
    if (choiceIndex === 0) { scaleArmyCounts(h.army, 0.2); damageCalderArmy(g, 0.2); r.ore += 4; r.crystal += 3; h.xp += 320; }
    else if (choiceIndex === 1) { damageCalderArmy(g, 0.15); r.gems += 2; h.xp += 220; }
    else { h.mp += 4; h.mana = (h.mana ?? 0) + 8; h.defense += 1; }
  } else if (id === "cursed_archon_gamble") {
    if (choiceIndex === 0) {
      const won = forceWin ?? Math.abs(g.seed + g.day * 13 + h.x * 3 + h.y) % 2 === 0;
      outcome = won ? " Es gelingt." : " Es misslingt.";
      if (won) { h.attack += 3; h.defense += 2; h.mana = (h.mana ?? 0) + 10; h.xp += 350; }
      else { scaleArmyCounts(h.army, 0.25); r.gold = Math.max(0, r.gold - 500); h.attack += 2; h.xp += 120; }
    } else if (choiceIndex === 1) { h.attack += 2; h.defense += 2; h.xp += 250; }
    else { r.gold += 450; r.ore += 4; h.xp += 120; h.mana = Math.max(0, (h.mana ?? 0) - 4); }
  } else if (id === "iron_legion_pact") {
    if (choiceIndex === 0) { addArmy("rider", 3); addArmy("bow", 6); h.xp += 150; }
    else if (choiceIndex === 1) {
      if ((h.mana ?? 0) < 6) return noted(state, "Benötigt 6 Mana für den Zweikampf.");
      h.mana = (h.mana ?? 0) - 6;
      h.mp = Math.max(0, h.mp - 2);
      addArmy("pike", 4); h.attack += 2; h.xp += 260;
    } else {
      r.gold += 400; r.wood += 2;
      if (g.lord?.alive) {
        for (const st of g.lord.army) st.count += Math.max(1, Math.round(st.count * 0.1));
      }
    }
  } else if (id === "border_mutiny") {
    if (choiceIndex === 0) { shiftPlayerOrder(g, side, 15); addArmy("pike", 4); h.defense += 1; }
    else if (choiceIndex === 1) { shiftPlayerOrder(g, side, -10); h.attack += 2; r.gold += 550; h.xp += 200; }
    else { shiftPlayerOrder(g, side, 8); addArmy("bow", 5); h.xp += 120; }
  } else if (id === "ash_omen_war_council") {
    if (choiceIndex === 0) { h.mp += 5; h.mana = (h.mana ?? 0) + 12; h.attack += 2; h.xp += 220; }
    else if (choiceIndex === 1) {
      if (r.wood < 3 || r.ore < 3) return noted(state, "Benötigt 3 Holz und 3 Erz.");
      r.wood -= 3; r.ore -= 3; shiftPlayerOrder(g, side, 10); h.defense += 2; h.xp += 220;
    } else { scaleArmyCounts(h.army, 0.1); h.mana = (h.mana ?? 0) + 15; r.crystal += 4; h.xp += 300; }
  }
  g.activeCrisisEvent = null;
  g.resolvedCrisisEvents = [...(g.resolvedCrisisEvents ?? []), `${id}@${g.day}`].slice(-60);
  pushLog(g, `${def.title}: ${def.choices[choiceIndex].label}.${outcome}`);
  return g;
}

/** Was eine erzählte Wahl bewirkt. Die Anzeige im Dialog entsteht aus genau diesen Daten. */
export interface StoryEffect {
  res?: Partial<Record<ResKey, number>>;
  xp?: number;
  mp?: number;
  attack?: number;
  defense?: number;
  /** Ordnung in allen eigenen Städten. */
  order?: number;
  units?: { id: UnitId; count: number };
  /** Ansehen bei der Hanse beziehungsweise beim Orden der Siegelwächter. */
  guild?: number;
  keepers?: number;
  /** Deckt die Gegend um Calders Lager auf. */
  scout?: boolean;
}

export function canAffordStory(g: Game, fx: StoryEffect): boolean {
  const purse = g.players[g.turn].resources;
  return (Object.entries(fx.res ?? {}) as [ResKey, number][]).every(([k, v]) => purse[k] + v >= 0);
}

/** Hält die Wahl fest und wendet ihre Folgen an. Jede Szene zählt einmal. */
/** Was von Ordnung und Ansehen wirklich ankommt: Beide Skalen enden bei 100. Ordnung als kleinste und größte Änderung über alle eigenen Städte. */
export function storyShift(g: Game, fx: StoryEffect): { order: [min: number, max: number]; guild: number; keepers: number } {
  const orders = fx.order
    ? g.towns.filter((t) => t.owner === g.turn).map((t) => {
        const now = (t.economy ?? defaultTownEconomy()).order;
        return Math.max(-100, Math.min(100, now + fx.order!)) - now;
      })
    : [];
  const memory = getFactionMemory(g);
  const moved = (id: string, by = 0) => (by ? clampFactionAttitude(memory[id].attitude + by) - memory[id].attitude : 0);
  return { order: orders.length ? [Math.min(...orders), Math.max(...orders)] : [0, 0], guild: moved("guild", fx.guild), keepers: moved("order", fx.keepers) };
}

export function applyStory(state: Game, scene: string, pick: string, fx: StoryEffect, line: string): Game {
  if (state.mode !== "map" || state.winner != null || state.story?.picks[scene] != null) return state;
  if (!canAffordStory(state, fx)) return noted(state, "Dafür reicht die Kasse nicht.");
  const g = cloneGame(state);
  const p = g.players[g.turn], h = p.hero;
  g.story = { picks: { ...(g.story?.picks ?? {}), [scene]: pick }, lastDay: g.day };
  for (const [k, v] of Object.entries(fx.res ?? {}) as [ResKey, number][]) p.resources[k] += v;
  h.mp += fx.mp ?? 0;
  h.attack += fx.attack ?? 0;
  h.defense += fx.defense ?? 0;
  if (fx.units) {
    joinArmy(h.army, fx.units.id, fx.units.count);
  }
  if (fx.order) shiftPlayerOrder(g, g.turn, fx.order);
  if (fx.guild) recordFactionMemory(g, "guild", fx.guild > 0 ? "trade_pact" : "high_tariff", fx.guild);
  if (fx.keepers) recordFactionMemory(g, "order", fx.keepers > 0 ? "shared_defense" : "treaty_broken", fx.keepers);
  if (fx.scout && g.lord) paintSightFor(g, g.turn, g.lord.campX, g.lord.campY, 7);
  pushLog(g, line);
  if (fx.xp) { h.xp += fx.xp; tryLevel(g); }
  return g;
}

export interface CrisisEventPreviewResult {
  allowed: boolean;
  reasonDe: string | null;
  goldCost: number;
  goldDelta: number;
  attackDelta: number;
  defenseDelta: number;
  manaDelta: number;
  mpDelta: number;
  xpDelta: number;
  armyCountDelta: number;
  calderArmyDelta: number;
  summaryDe: string;
}

/** Aussicht des Wagnisses: gerade Summe aus Seed, Tag und Ort, also jeder zweite Fall. */
export const CRISIS_GAMBLE_PCT = 50;

/** Beide Ausgänge eines Wagnisses, oder null, wenn der Ausgang feststeht. */
export function crisisGamble(state: Game, choiceIndex: number): { win: CrisisEventPreviewResult; lose: CrisisEventPreviewResult } | null {
  if (state.activeCrisisEvent !== "cursed_archon_gamble" || choiceIndex !== 0) return null;
  return { win: crisisEventPreview(state, choiceIndex, true)!, lose: crisisEventPreview(state, choiceIndex, false)! };
}

export function crisisEventPreview(state: Game, choiceIndex: number, forceWin?: boolean): CrisisEventPreviewResult | null {
  const id = state.activeCrisisEvent;
  if (!id || !CRISIS_EVENTS[id]) return null;
  const goldCost = crisisEventCost(id, choiceIndex, state.day);
  const after = resolveCrisisEvent(state, choiceIndex, forceWin);
  const allowed = after.activeCrisisEvent === null;
  const pb = state.players[state.turn];
  const pa = after.players[state.turn];
  const armyCnt = (a: Stack[]) => a.reduce((s, x) => s + x.count, 0);
  const calderBefore = state.lord?.alive ? armyCnt(state.lord.army) : 0;
  const calderAfter = after.lord?.alive ? armyCnt(after.lord.army) : 0;
  const goldDelta = pa.resources.gold - pb.resources.gold;
  const attackDelta = pa.hero.attack - pb.hero.attack;
  const defenseDelta = pa.hero.defense - pb.hero.defense;
  const manaDelta = (pa.hero.mana ?? 0) - (pb.hero.mana ?? 0);
  const mpDelta = pa.hero.mp - pb.hero.mp;
  const xpDelta = pa.hero.xp - pb.hero.xp;
  const armyCountDelta = armyCnt(pa.hero.army) - armyCnt(pb.hero.army);
  const calderArmyDelta = calderAfter - calderBefore;
  const parts: string[] = [];
  if (goldDelta !== 0) parts.push(`${goldDelta > 0 ? "+" : ""}${goldDelta} G`);
  if (armyCountDelta !== 0) parts.push(`${armyCountDelta > 0 ? "+" : ""}${armyCountDelta} Truppen`);
  if (calderArmyDelta !== 0) parts.push(`Calder ${calderArmyDelta > 0 ? "+" : ""}${calderArmyDelta}`);
  if (attackDelta !== 0) parts.push(`+${attackDelta} Ang`);
  if (defenseDelta !== 0) parts.push(`+${defenseDelta} Vert`);
  if (mpDelta !== 0) parts.push(`${mpDelta > 0 ? "+" : ""}${mpDelta} MP`);
  if (manaDelta !== 0) parts.push(`${manaDelta > 0 ? "+" : ""}${manaDelta} Mana`);
  if (xpDelta !== 0) parts.push(`+${xpDelta} EP`);
  return {
    allowed,
    reasonDe: allowed ? null : after.note,
    goldCost,
    goldDelta,
    attackDelta,
    defenseDelta,
    manaDelta,
    mpDelta,
    xpDelta,
    armyCountDelta,
    calderArmyDelta,
    summaryDe: allowed ? (parts.join(" · ") || "Ausführen") : after.note,
  };
}

export type WarChestActionId = "elite_garde" | "war_arsenal" | "bounty_strike";

export interface WarChestDef {
  id: WarChestActionId;
  title: string;
  desc: string;
  baseGold: number;
  stepGold: number;
  maxUses: number;
}

export const WAR_CHEST_ACTIONS: Record<WarChestActionId, WarChestDef> = {
  elite_garde: {
    id: "elite_garde",
    title: "Eiserne Garde ausheben",
    desc: "+3 Ritter & +6 Hellebardiere sofort ins Heldenheer + 150 EP.",
    baseGold: 1500,
    stepGold: 750,
    maxUses: 8,
  },
  war_arsenal: {
    id: "war_arsenal",
    title: "Kriegsarsenal & Runen-Härtung",
    desc: "+2 Angriff & +2 Verteidigung dauerhaft für deinen Helden + 10 Mana.",
    baseGold: 2200,
    stepGold: 1100,
    maxUses: 6,
  },
  bounty_strike: {
    id: "bounty_strike",
    title: "Kopfgeld & Sabotage gegen Calder",
    desc: "Calders Feldheer verliert 15 % Truppen, +10 Ordnung in Städten & +3 Marschpunkte.",
    baseGold: 2800,
    stepGold: 1200,
    maxUses: 6,
  },
};

export const WAR_CHEST_IDS = Object.keys(WAR_CHEST_ACTIONS) as WarChestActionId[];

export function warChestCost(state: Game, actionId: WarChestActionId, side: 0 | 1 = state.turn): number {
  const def = WAR_CHEST_ACTIONS[actionId];
  const uses = state.players[side].warChestSpent?.[actionId] ?? 0;
  return def.baseGold + uses * def.stepGold;
}

export function spendWarChest(state: Game, actionId: WarChestActionId): Game {
  if ((state.mode !== "map" && state.mode !== "town") || state.winner != null) return state;
  const def = WAR_CHEST_ACTIONS[actionId];
  const side = state.turn;
  const uses = state.players[side].warChestSpent?.[actionId] ?? 0;
  if (uses >= def.maxUses) return noted(state, `${def.title}: Maximum (${def.maxUses}/${def.maxUses}) erreicht.`);
  if (actionId === "bounty_strike" && !state.lord?.alive) {
    return noted(state, "Fürst Calder ist bereits gefallen.");
  }
  const cost = warChestCost(state, actionId, side);
  if (state.players[side].resources.gold < cost) {
    return noted(state, `Benötigt ${cost} Gold für ${def.title}.`);
  }
  const g = cloneGame(state);
  const p = g.players[side];
  const h = p.hero.troop ? chiefOf(p) : p.hero;
  p.resources.gold -= cost;
  p.warChestSpent = { ...(p.warChestSpent ?? {}), [actionId]: uses + 1 };
  if (actionId === "elite_garde") {
    const add = (uid: UnitId, cnt: number) => joinArmy(h.army, uid, cnt);
    add("rider", 3);
    add("pike", 6);
    h.xp += 150;
  } else if (actionId === "war_arsenal") {
    h.attack += 2;
    h.defense += 2;
    h.mana = (h.mana ?? 0) + 10;
  } else if (actionId === "bounty_strike") {
    damageCalderArmy(g, 0.15);
    shiftPlayerOrder(g, side, 10);
    h.mp += 3;
  }
  g.note = `Kriegskasse: ${def.title} (−${cost} Gold).`;
  pushLog(g, `Kriegskasse (${p.name}): ${def.title} (−${cost} Gold).`);
  return g;
}

export interface WarChestPreviewResult {
  allowed: boolean;
  reasonDe: string | null;
  goldCost: number;
  uses: number;
  maxUses: number;
  goldAfter: number;
  attackDelta: number;
  defenseDelta: number;
  armyCountDelta: number;
  calderArmyDelta: number;
  mpDelta: number;
  manaDelta: number;
  xpDelta: number;
}

export function warChestPreview(state: Game, actionId: WarChestActionId): WarChestPreviewResult {
  const def = WAR_CHEST_ACTIONS[actionId];
  const side = state.turn;
  const uses = state.players[side].warChestSpent?.[actionId] ?? 0;
  const goldCost = warChestCost(state, actionId, side);
  const after = spendWarChest(state, actionId);
  const pb = state.players[side];
  const pa = after.players[side];
  const allowed = (pa.warChestSpent?.[actionId] ?? 0) === uses + 1;
  const armyCnt = (a: Stack[]) => a.reduce((s, x) => s + x.count, 0);
  const calderBefore = state.lord?.alive ? armyCnt(state.lord.army) : 0;
  const calderAfter = after.lord?.alive ? armyCnt(after.lord.army) : 0;
  return {
    allowed,
    reasonDe: allowed ? null : after.note,
    goldCost,
    uses,
    maxUses: def.maxUses,
    goldAfter: pa.resources.gold,
    attackDelta: pa.hero.attack - pb.hero.attack,
    defenseDelta: pa.hero.defense - pb.hero.defense,
    armyCountDelta: armyCnt(pa.hero.army) - armyCnt(pb.hero.army),
    calderArmyDelta: calderAfter - calderBefore,
    mpDelta: pa.hero.mp - pb.hero.mp,
    manaDelta: (pa.hero.mana ?? 0) - (pb.hero.mana ?? 0),
    xpDelta: pa.hero.xp - pb.hero.xp,
  };
}

// ── Pass 10: Aktive Einheiten-Fähigkeiten im Kampf (mit exakter Vorschau-Parität) ──
function tryAbilityKnockback(g: Game, c: Combat, abId: string, att: Combatant, def: Combatant, target: number): KnockbackResult | undefined {
  return (abId === "smash" || abId === "lance" || att.unitId === "automaton") && def.count > 0 && c.grid && att.x != null && att.y != null && def.x != null && def.y != null
    ? resolveKnockback(g, c, target, { x: att.x, y: att.y }, att.side)
    : undefined;
}

export function abilityPreview(
  state: Game,
  target?: number,
  allowAi = false
): { ability: UnitAbilityDef; hit: number; kills?: number; back: number | null; note: string; overchargeBurn?: number; knockback?: KnockbackResult; combo?: CombatComboResult; synergies?: TacticalSynergyResult } | null {
  if (state.mode !== "combat" || !state.combat) return null;
  const g = cloneCombatState(state);
  const c = g.combat!;
  const att = activeUnit(c);
  if (!att || (!allowAi && att.side !== 0) || (att.abilityCd ?? 0) > 0) return null;
  const ab = UNIT_ABILITIES[att.unitId];
  if (ab.kind === "self") {
    return { ability: ab, hit: 0, back: null, note: `${ab.name}: Schutz + Schild` };
  }
  if (target == null) return null;
  const def = c.units[target];
  if (!def || def.side === att.side || def.count <= 0) return null;
  if (meleeOutOfReach(c, att, def)) {
    applyApproachMove(g, c, att, def);
    if (att.count <= 0 || meleeOutOfReach(c, att, def)) return null;
  }
  const defCountBefore = def.count;
  const combo = evaluateCombatCombo(c, def, ab.id);
  const synergies = evaluateTacticalSynergies(c, att, def, { hasStatusCombo: Boolean(combo) });
  const hit = blowBetween(g, att, def, {
    ignoreDefense: ab.ignoreDefense,
    abilityMult: ab.dmgMult ?? 1,
    isFire: Boolean(ab.burn),
    abilityId: ab.id,
  });
  const ranged = UNITS[att.unitId].ranged;
  consumeStrikeFlags(c, att, def, ranged, combo, target, true);
  applyDamage(def, hit);
  if (ab.id === "archon_seal") {
    def.guard = false;
    def.warded = false;
  }
  const attOwnerAb = heroForSide(g, att.side);
  const overchargeBurn = applyPostHitCores(g, c, att, def, attOwnerAb, defCountBefore, true);
  const knockback = tryAbilityKnockback(g, c, ab.id, att, def, target);
  const back =
    !ranged && !ab.noRetaliation && !combo?.noRetaliation && def.count > 0 && att.count > 0 && !def.retaliated
      ? blowBetween(g, def, att, { isRetaliation: true })
      : null;
  const tags = [
    ab.name,
    combo ? combo.label : "",
    ...synergies.labels,
    ab.ignoreDefense ? "Rüstungsbruch" : "",
    ab.noRetaliation ? "Kein Gegenschlag" : "",
    ab.expose ? "Legt bloß" : "",
    ab.bleed ? `Blutung (${ab.bleed})` : "",
    ab.burn ? `Brand (${ab.burn})` : "",
    ab.stun ? `Betäubt (-${ab.stun} Init)` : "",
    ab.id === "alch_vial" ? "Öl/Wasser-Phiole (3 Felder)" : "",
    ab.id === "archon_seal" ? "Löst Schild & Schutz" : "",
    getSiegeCoverReduction(c, def, ranged) > 0 ? `Wehrgang −${Math.round(getSiegeCoverReduction(c, def, ranged) * 100)} %` : "",
    att.side === 0 && hasCoopFlankingBonus(g, c.destX, c.destY, g.turn) ? "Flankierende Verbündete (+1 Moral)" : "",
    overchargeBurn > 0 ? `Überladung −${overchargeBurn} LP` : "",
    knockbackTag(knockback, "Rückstoß 1 Feld"),
  ].filter(Boolean);
  const kills = Math.max(0, defCountBefore - def.count);
  return { ability: ab, hit, kills, back, note: tags.join(" · "), overchargeBurn, ...(knockback ? { knockback } : {}), ...(combo ? { combo } : {}), ...(synergies.ids.length ? { synergies } : {}) };
}

function applyUnitAbility(g: Game, att: Combatant, target?: number): Game {
  const c = g.combat!;
  const ab = UNIT_ABILITIES[att.unitId];
  const actorIdx = c.units.indexOf(att);
  if (ab.kind === "self") {
    att.guard = true;
    att.warded = true;
    if (att.unitId === "pike" && att.branch === "bulwark") {
      const maxHp = unitHealth(att.unitId, att.upgraded, att.branch);
      att.topHp = Math.min(maxHp, att.topHp + Math.max(1, Math.round(maxHp * 0.2)));
    }
    att.abilityCd = ab.cooldown;
    att.acted = true;
    c.lastAction = {
      seq: nextActionSeq(c),
      kind: "ability",
      actorIdx,
      targetIdx: actorIdx,
      dmg: 0,
      backDmg: 0,
      killed: 0,
      abilityId: ab.id,
      ranged: false,
      statusTag: "guard",
      killedAll: false,
    };
    pushCombatLog(c, `${UNITS[att.unitId].name} nutzt ${ab.name} (Schutz + Schild).`);
    advance(c, g.seed, g);
    return g;
  }
  if (target == null) return g;
  const def = c.units[target];
  if (!def || def.side === att.side || def.count <= 0) return g;
  if (meleeOutOfReach(c, att, def)) {
    applyApproachMove(g, c, att, def);
    if (att.count <= 0) {
      att.acted = true;
      return finishOrAdvanceCombat(g, c);
    }
    if (meleeOutOfReach(c, att, def)) return noted(g, `${UNITS[def.unitId].name} ist zu weit weg für ${ab.name}.`);
  }
  const defBefore = def.count;
  const flanking = isFlanking(c, att, def, heroForSide(g, def.side));
  const attOwner = heroForSide(g, att.side);
  const forced = c.sureLuck && att.side === 0;
  const crit = Boolean(forced || (attOwner && luckMult(g, attOwner, att, def) > 1));
  const combo = evaluateCombatCombo(c, def, ab.id);
  const synergies = evaluateTacticalSynergies(c, att, def, { hasStatusCombo: Boolean(combo) });
  const hit = blowBetween(g, att, def, {
    ignoreDefense: ab.ignoreDefense,
    abilityMult: ab.dmgMult ?? 1,
    isFire: Boolean(ab.burn),
    abilityId: ab.id,
  });
  const rangedAb = UNITS[att.unitId].ranged;
  consumeStrikeFlags(c, att, def, rangedAb, combo, target, true);
  applyDamage(def, hit);
  if (ab.id === "archon_seal") {
    def.guard = false;
    def.warded = false;
  }
  if (ab.id === "alch_vial" && c.grid && def.x != null && def.y != null) {
    const centerIdx = def.y * fieldCols(c) + def.x;
    const centerTile = c.grid[centerIdx];
    const applySurface: GridTileSurface = centerTile.surface === "fire" ? "water" : "oil";
    const targets = [centerIdx, ...combatNeighbors(c, def.x, def.y).map((nb) => nb.idx).sort((a, b) => a - b).slice(0, 2)];
    for (const ti of targets) {
      const t = c.grid[ti];
      if (applySurface === "water" && t.surface === "fire") {
        t.surface = "steam";
        t.ttl = 2;
      } else {
        t.surface = applySurface;
        t.ttl = 3;
      }
    }
  }
  if (ab.expose) c.exposed = target;
  const extraBleed = att.unitId === "bow" && att.branch === "reaper" && ab.id === "pierce" ? 2 : 0;
  const totalBleed = Math.max(ab.bleed ?? 0, extraBleed);
  if (totalBleed > 0 && def.count > 0 && def.unitId !== "automaton") def.bleeding = Math.max(def.bleeding ?? 0, totalBleed);
  if (ab.burn) igniteStack(def, ab.burn);
  if (ab.stun && def.count > 0) def.haste = (def.haste ?? 0) - ab.stun;
  applyPostHitCores(g, c, att, def, attOwner, defBefore);
  const knockback = tryAbilityKnockback(g, c, ab.id, att, def, target);
  att.abilityCd = ab.cooldown;
  const abTagList = [combo ? combo.label : "", ...synergies.labels].filter(Boolean).join(", ");
  pushCombatLog(c, `${UNITS[att.unitId].name} nutzt ${ab.name} auf ${UNITS[def.unitId].name} für ${hit}!${abTagList ? ` (${abTagList})` : ""}`);
  const ranged = UNITS[att.unitId].ranged;
  const backDmg = applyRetaliation(g, c, att, def, !ranged && !ab.noRetaliation && !combo?.noRetaliation);
  const statusTag = totalBleed > 0 ? "bleed" : ab.burn ? "burn" : ab.stun ? "stun" : ab.expose ? "exposed" : undefined;
  c.lastAction = {
    seq: nextActionSeq(c),
    kind: "ability",
    actorIdx,
    targetIdx: target,
    dmg: hit,
    backDmg,
    killed: Math.max(0, defBefore - def.count),
    flanking,
    abilityId: ab.id,
    ranged,
    ...(crit ? { crit: true } : {}),
    ...(statusTag ? { statusTag } : {}),
    ...(combo ? { comboId: combo.id } : {}),
    ...(synergies.ids.length ? { synergyIds: synergies.ids } : {}),
    ...(knockback ? { knockback } : {}),
    killedAll: def.count <= 0,
  };
  att.acted = true;
  return finishOrAdvanceCombat(g, c);
}

export function useUnitAbility(state: Game, target?: number): Game {
  if (state.mode !== "combat" || !state.combat) return state;
  const g = cloneGame(state);
  const c = g.combat!;
  const att = activeUnit(c);
  if (!att || att.side !== 0) return state;
  if ((att.abilityCd ?? 0) > 0) {
    g.note = `Fähigkeit lädt noch (${att.abilityCd} Runden).`;
    return g;
  }
  const ab = UNIT_ABILITIES[att.unitId];
  if (ab.kind !== "self") {
    if (target == null) return state;
    const def = c.units[target];
    if (!def || def.side !== 1 || def.count <= 0) return state;
  }
  return applyUnitAbility(g, att, target);
}

export { PLAYABLE_FACTIONS, PLAYABLE_FACTION_IDS, HERO_ORIGINS, HERO_ORIGIN_IDS, HERO_TRAITS, HERO_TRAIT_IDS, UNIT_ABILITIES, type PlayableFactionId, type HeroOriginId, type HeroTraitId, type UnitAbilityDef } from "./content";
export {
  HERO_ATTR_IDS,
  HERO_ATTR_DEFS,
  HERO_POINT_BUY_BUDGET,
  HERO_ATTR_START_MAX,
  HERO_ATTR_CAP,
  HERO_ATTR_BREAKPOINT,
  HERO_CLASS_IDS,
  HERO_CLASSES,
  TALENT_BRANCH_IDS,
  TALENT_TREE,
  HERO_KEYSTONE_IDS,
  HERO_KEYSTONES,
  MAX_HERO_KEYSTONES,
  TALENT_TIER2_REQ_POINTS,
  TALENT_KEYSTONE_REQ_POINTS,
  SLOT_IDS,
  GEAR_SET_IDS,
  GEAR_SETS,
  type HeroAttrDef,
  type HeroClassDef,
  type HeroKeystoneDef,
  type TalentBranchDef,
  type GearSetDef,
} from "./content";

// ── Pass 10b: Stadt-Händler, Wandernde Händler & Waffen-/Rüstungs-Upgrades ──
export interface WanderingMerchant {
  id: string;
  name: string;
  x: number;
  y: number;
  stock: ArtId[];
  discountPct: number;
  tradesLeft?: number;
  /** Reiseziel und letzter Reisetag; ist er verstrichen, sucht der Händler eine andere Festung. */
  toTownId?: number;
  tourUntil?: number;
}

export function townMerchantOffer(g: Game, townId: number): Array<{ artId: ArtId; price: number }> {
  const town = g.towns.find((t) => t.id === townId);
  if (!town) return [];
  const week = Math.floor((g.day - 1) / 7) + 1;
  const weapons: ArtId[] = ["sword", "mace", "warhammer"];
  const armors: ArtId[] = ["shield", "runeplate", "ash_cloak", "helm", "boots"];
  const relics: ArtId[] = ["glass", "ledger", "string", "banner", "clover", "ring", "storm_banner"];
  const h = (g.seed * 31 + week * 17 + townId * 13) >>> 0;
  const pick: ArtId[] = [
    weapons[h % weapons.length],
    armors[(h >>> 2) % armors.length],
    relics[(h >>> 4) % relics.length],
    relics[((h >>> 4) + 3) % relics.length],
  ];
  const sold = new Set(town.soldGear ?? []);
  return Array.from(new Set(pick))
    .filter((id) => !sold.has(id))
    .map((artId) => ({ artId, price: GEAR_PRICES[artId] }));
}

export function bagLimitOf(g: Game, player: 0 | 1): number {
  const expanded = g.towns.some((t) => t.owner === player && t.buildings.includes("market") && t.buildings.includes("foundry"));
  return expanded ? BAG_MAX + 2 : BAG_MAX;
}

function grantGearToHero(h: Hero, artId: ArtId, maxBag = BAG_MAX): boolean {
  if (h.troop) return false;
  const slot = ARTS[artId].slot;
  if (!h.worn[slot]) {
    h.worn[slot] = artId;
    return true;
  }
  if (h.bag.length >= maxBag) return false;
  h.bag.push(artId);
  return true;
}

export function buyTownGear(state: Game, townId: number, artId: ArtId): Game {
  const town0 = state.towns.find((t) => t.id === townId);
  if (!town0 || town0.owner !== state.turn) return state;
  const offer = townMerchantOffer(state, townId).find((o) => o.artId === artId);
  if (!offer) return noted(state, "Dieser Gegenstand ist beim Stadt-Händler ausverkauft.");
  const p0 = state.players[state.turn];
  if (p0.resources.gold < offer.price) return noted(state, `Zu wenig Gold (${offer.price} benötigt).`);
  const g = cloneGame(state);
  const p = g.players[g.turn];
  const town = g.towns.find((t) => t.id === townId)!;
  if (!grantGearToHero(p.hero, artId, bagLimitOf(g, g.turn))) return noted(state, "Rucksack ist voll.");
  p.resources.gold -= offer.price;
  town.soldGear = [...(town.soldGear ?? []), artId];
  pushLog(g, `${p.hero.name} kauft ${ARTS[artId].name} beim Stadt-Händler (-${offer.price} Gold).`);
  return g;
}

/** Verkaufswert, den Knopf, Verkauf und Verschmelzen nutzen. Ausbauten gehören zum letzten Exemplar: Ein zweites Stück bringt nur seinen Grundwert. */
export function gearSellValue(hero: Hero, artId: ArtId): number {
  return gearValue(hero, artId, Object.values(hero.worn).filter((id) => id === artId).length + hero.bag.filter((id) => id === artId).length > 1);
}

function gearValue(hero: Hero, artId: ArtId, spare: boolean): number {
  const upg = spare ? 0 : hero.gearUpgrades?.[artId] ?? 0;
  const base = Math.round(GEAR_PRICES[artId] * 0.5) + upg * 200;
  const t = spare ? 1 : hero.gearTiers?.[artId] ?? 1;
  let val = base;
  if (t === 2) val = Math.floor(base * 1.4);
  else if (t >= 3) val = Math.floor(Math.floor(base * 1.4) * 1.4);
  const cap = spare ? undefined : hero.gearSellCap?.[artId];
  if (cap != null) val = Math.min(val, cap);
  return Math.max(1, val);
}

export function sellGear(state: Game, artId: ArtId): Game {
  const idxBag = state.players[state.turn].hero.bag.indexOf(artId);
  if (idxBag < 0) return noted(state, "Nur unangelegte Gegenstände aus dem Rucksack können verkauft werden.");
  const g = cloneGame(state);
  const p = g.players[g.turn];
  const value = gearSellValue(p.hero, artId);
  p.hero.bag.splice(idxBag, 1);
  const stillOwns = Object.values(p.hero.worn).includes(artId) || p.hero.bag.includes(artId);
  if (!stillOwns) {
    if (p.hero.gearUpgrades) delete p.hero.gearUpgrades[artId];
    if (p.hero.gearRunes) delete p.hero.gearRunes[artId];
    if (p.hero.gearTiers) delete p.hero.gearTiers[artId];
    if (p.hero.gearCores) delete p.hero.gearCores[artId];
    if (p.hero.gearOvercharged) delete p.hero.gearOvercharged[artId];
    if (p.hero.gearSellCap) delete p.hero.gearSellCap[artId];
  }
  p.resources.gold += value;
  pushLog(g, `${p.hero.name} verkauft ${ARTS[artId].name} für +${value} Gold.`);
  return g;
}

/** Preis, den Fenster und Kauf gemeinsam nutzen: erst der Rabatt der Karawane, darauf der Ruf bei der Hanse, der sie gehört. */
export function merchantGearPrice(g: Game, m: { discountPct: number }, artId: ArtId): number {
  return Math.max(100, Math.round(GEAR_PRICES[artId] * (1 - m.discountPct / 100) * (1 - getFactionTradeBonusPct(g, "guild") / 100)));
}

export function buyFromMerchant(state: Game, merchantId: string, artId: ArtId): Game {
  const m0 = state.merchants?.find((m) => m.id === merchantId);
  if (!m0 || !m0.stock.includes(artId)) return noted(state, "Beim Wanderhändler nicht mehr verfügbar.");
  const price = merchantGearPrice(state, m0, artId);
  if (state.players[state.turn].resources.gold < price) return noted(state, `Zu wenig Gold (${price} benötigt).`);
  const g = cloneGame(state);
  const p = g.players[g.turn];
  const m = g.merchants!.find((x) => x.id === merchantId)!;
  if (!grantGearToHero(p.hero, artId, bagLimitOf(g, g.turn))) return noted(state, "Rucksack ist voll.");
  p.resources.gold -= price;
  m.stock = m.stock.filter((id) => id !== artId);
  if (!merchantOpen(m) && g.activeMerchantId === merchantId) g.activeMerchantId = null;
  pushLog(g, `${p.hero.name} kauft ${ARTS[artId].name} von ${m.name} (-${price} Gold).`);
  recordFactionMemory(g, "guild", "caravan_trade");
  return g;
}

/** Zuschlag der Wache durch Bastion und Bollwerk. */
const guardMulOf = (g: Game, town: Town) => 1 + getTownEconomySummary(g, town.id).garrisonStrengthPct / 100;

/** Wie viel stärker die Wache samt Mauern zählt, wenn Calder angreift. */
export function wallMulOf(g: Game, town: Town): number {
  return (town.buildings.length >= 2 ? 1.15 : 1) * guardMulOf(g, town);
}

/** Schmiedekosten der nächsten Stufe samt Rabatten; Knopf und Schmiede nutzen dieselben Zahlen. Null auf Maximalstufe. */
export function gearUpgradeCost(state: Game, artId: ArtId): { gold: number; ore: number; crystal: number } | null {
  const h0 = state.players[state.turn].hero;
  const rawCost = GEAR_UPGRADE_COSTS[h0.gearUpgrades?.[artId] ?? 0];
  if (!rawCost) return null;
  const tbGear = getTechBonuses(state, state.turn);
  const goldMult = Math.max(0.5, 1 - (h0.faction === "ironpact" ? 0.2 : 0) - tbGear.forgeDiscountPct);
  const matMult = Math.max(0.5, 1 - tbGear.forgeDiscountPct - (h0.doctrine === "iron_technocrat" ? 0.15 : 0));
  return {
    gold: Math.max(1, Math.round(rawCost.gold * goldMult)),
    ore: rawCost.ore > 0 ? Math.max(1, Math.round(rawCost.ore * matMult)) : 0,
    crystal: rawCost.crystal > 0 ? Math.max(1, Math.round(rawCost.crystal * matMult)) : 0,
  };
}

export function upgradeGear(state: Game, artId: ArtId): Game {
  const h0 = state.players[state.turn].hero;
  const owns = Object.values(h0.worn).includes(artId) || h0.bag.includes(artId);
  if (!owns) return noted(state, "Gegenstand nicht im Besitz.");
  const tier = h0.gearUpgrades?.[artId] ?? 0;
  const cost = gearUpgradeCost(state, artId);
  if (!cost) return noted(state, `${ARTS[artId].name} ist bereits auf Maximalstufe +${MAX_GEAR_TIER}.`);
  const res = state.players[state.turn].resources;
  if (res.gold < cost.gold || res.ore < cost.ore || res.crystal < cost.crystal) {
    return noted(state, `Schmiedekosten nicht gedeckt (${cost.gold}G, ${cost.ore} Erz, ${cost.crystal} Kristall).`);
  }
  const g = cloneGame(state);
  const p = g.players[g.turn];
  p.resources.gold -= cost.gold;
  p.resources.ore -= cost.ore;
  p.resources.crystal -= cost.crystal;
  p.hero.gearUpgrades = { ...(p.hero.gearUpgrades ?? {}), [artId]: tier + 1 };
  pushLog(g, `${p.hero.name} schmiedet ${ARTS[artId].name} auf +${tier + 1}!`);
  return g;
}

export { GEAR_PRICES, GEAR_UPGRADE_COSTS, MAX_GEAR_TIER } from "./content";

// ── Pass 11: Runen-Verzauberung & Karawanen-Rohstoffpakete ──
export function enchantGear(state: Game, artId: ArtId, runeId: GearRuneId): Game {
  const h0 = state.players[state.turn].hero;
  const owns = Object.values(h0.worn).includes(artId) || h0.bag.includes(artId);
  if (!owns) return noted(state, "Gegenstand nicht im Besitz.");
  if (h0.gearRunes?.[artId] === runeId) return noted(state, `${GEAR_RUNES[runeId].name} ist bereits in ${ARTS[artId].name} eingeprägt.`);
  const rune = GEAR_RUNES[runeId];
  const freeIdx = h0.freeRunes?.indexOf(runeId) ?? -1;
  const usesFreeRune = freeIdx >= 0;
  const res = state.players[state.turn].resources;
  if (!usesFreeRune && (res.gold < rune.cost.gold || res.crystal < rune.cost.crystal || res.gems < rune.cost.gems)) {
    return noted(state, `Runenkosten nicht gedeckt (${rune.cost.gold}G, ${rune.cost.crystal} Kristall, ${rune.cost.gems} Edelsteine).`);
  }
  const g = cloneGame(state);
  const p = g.players[g.turn];
  const prevRuneId = p.hero.gearRunes?.[artId];
  if (usesFreeRune && p.hero.freeRunes) {
    p.hero.freeRunes = [...p.hero.freeRunes];
    p.hero.freeRunes.splice(freeIdx, 1);
  } else {
    p.resources.gold -= rune.cost.gold;
    p.resources.crystal -= rune.cost.crystal;
    p.resources.gems -= rune.cost.gems;
  }
  if (prevRuneId && prevRuneId !== runeId) {
    const prev = GEAR_RUNES[prevRuneId];
    p.resources.crystal += Math.ceil(prev.cost.crystal * 0.5);
    p.resources.gems += Math.ceil(prev.cost.gems * 0.5);
  }
  p.hero.gearRunes = { ...(p.hero.gearRunes ?? {}), [artId]: runeId };
  pushLog(g, `${p.hero.name} prägt die ${rune.name} in ${ARTS[artId].name}!`);
  return g;
}

/**
 * Heutiger Preis eines Rohstoffpakets, für Fenster und Tausch. Pakete gegen Gold kosten mindestens
 * etwas mehr, als der Regionalmarkt für die Ware zahlt: zum heutigen Kurs, mindestens zum üblichen.
 * Sonst drückt der Spieler den Kurs mit eigenen Verkäufen, kauft billig nach und verkauft nach der Erholung.
 */
export function merchantBundlePay(g: Game, bundleId: MerchantBundleId): Partial<Record<ResKey, number>> {
  const { pay, gain } = MERCHANT_BUNDLES[bundleId];
  if (!pay.gold) return pay;
  const ms = g.marketState;
  const priceIndex = { ...ms?.priceIndex } as Record<MarketGood, number>;
  for (const k of MARKET_GOODS) priceIndex[k] = Math.max(1, priceIndex[k] ?? 1);
  const quotes = getMarketQuotes(ms ? { ...g, marketState: { ...ms, priceIndex } } : g);
  const worth = MARKET_GOODS.reduce((sum, k) => sum + (gain[k] ?? 0) * quotes[k].sellPrice, 0);
  return { ...pay, gold: Math.max(pay.gold, (Math.floor(worth / 10) + 1) * 10) };
}

export function tradeMerchantBundle(state: Game, merchantId: string, bundleId: MerchantBundleId): Game {
  const m0 = state.merchants?.find((m) => m.id === merchantId);
  if (!m0) return noted(state, "Händler-Karawane nicht gefunden.");
  const h0 = state.players[state.turn].hero;
  const dist = manhattan(h0, m0);
  if (dist > 1 && state.activeMerchantId !== merchantId) {
    return noted(state, "Zu weit entfernt — reite zuerst zur Händler-Karawane.");
  }
  const left = m0.tradesLeft ?? 3;
  if (left <= 0) return noted(state, `${m0.name} hat heute keine Rohstoffpakete mehr übrig.`);
  const b = MERCHANT_BUNDLES[bundleId];
  const pay = Object.entries(merchantBundlePay(state, bundleId)) as Array<[ResKey, number]>;
  const res0 = state.players[state.turn].resources;
  for (const [k, v] of pay) {
    if (res0[k] < v) return noted(state, `Zu wenig ${RES_LABEL[k]} für ${b.name}.`);
  }
  const g = cloneGame(state);
  const res = g.players[g.turn].resources;
  for (const [k, v] of pay) res[k] -= v;
  for (const [k, v] of Object.entries(b.gain) as Array<[ResKey, number]>) res[k] += v;
  const m = g.merchants!.find((x) => x.id === merchantId)!;
  m.tradesLeft = Math.max(0, (m.tradesLeft ?? 3) - 1);
  pushLog(g, `${g.players[g.turn].hero.name} handelt ${b.name} mit ${m.name}.`);
  recordFactionMemory(g, "guild", "caravan_trade");
  return g;
}

export { GEAR_RUNES, GEAR_RUNE_IDS, ARENA_MODIFIERS, ARENA_MOD_IDS, MERCHANT_BUNDLES, type GearRuneId, type ArenaModId, type MerchantBundleId } from "./content";

// ── Pass 13: Koop-Modus UI-Hooks & Ressourcen-Transfer ──
export function isCoop(g: Game): boolean {
  return Boolean(g.coop);
}

export interface ActiveCoopPlayerInfo {
  side: 0 | 1;
  name: string;
  heroName: string;
  partnerSide: 0 | 1;
  partnerName: string;
  partnerHeroName: string;
}

export function activeCoopPlayer(g: Game): ActiveCoopPlayerInfo | null {
  if (!g.coop) return null;
  const side = g.turn;
  const partnerSide = otherIndex(side);
  return {
    side,
    name: g.players[side].name,
    heroName: g.players[side].hero.name,
    partnerSide,
    partnerName: g.players[partnerSide].name,
    partnerHeroName: g.players[partnerSide].hero.name,
  };
}

export interface CoopPlayerSummary {
  side: 0 | 1;
  name: string;
  heroName: string;
  power: number;
  gold: number;
  towns: number;
}

export interface CoopSummary {
  active: boolean;
  turn: 0 | 1;
  day: number;
  outcome: "ongoing" | "victory" | "defeat";
  lordAlive: boolean;
  lordPower: number;
  players: [CoopPlayerSummary, CoopPlayerSummary];
  sharedExploredPct: number;
}

export function coopSummary(g: Game): CoopSummary {
  const seenArr = g.seen?.[0] ?? [];
  let seenCount = 0;
  for (let i = 0; i < seenArr.length; i++) if (seenArr[i]) seenCount++;
  const sharedExploredPct = seenArr.length > 0 ? Math.round((seenCount / seenArr.length) * 100) : 0;
  const mkPlayer = (side: 0 | 1): CoopPlayerSummary => ({
    side,
    name: g.players[side].name,
    heroName: g.players[side].hero.name,
    power: power(g.players[side].hero.army),
    gold: g.players[side].resources.gold,
    towns: g.towns.filter((t) => t.owner === side).length,
  });
  return {
    active: Boolean(g.coop),
    turn: g.turn,
    day: g.day,
    outcome: g.coopOutcome ?? "ongoing",
    lordAlive: Boolean(g.lord?.alive),
    lordPower: g.lord?.alive ? power(g.lord.army) : 0,
    players: [mkPlayer(0), mkPlayer(1)],
    sharedExploredPct,
  };
}

export function sendCoopResources(
  state: Game,
  fromSide: 0 | 1,
  transfer: Partial<Record<ResKey, number>>
): Game {
  if (!state.coop || state.winner != null) return state;
  if (state.mode !== "map" && state.mode !== "town") {
    return noted(state, "Rohstoff-Transfer nur auf der Karte oder in der Stadt möglich.");
  }
  if (fromSide !== state.turn) return noted(state, "Nur der aktive Koop-Spieler kann Rohstoffe senden.");
  const toSide = otherIndex(fromSide);
  const keys: ResKey[] = ["gold", "wood", "ore", "crystal", "gems"];
  const entries: Array<[ResKey, number]> = [];
  for (const k of keys) {
    const raw = transfer[k];
    if (raw === undefined || raw === 0) continue;
    if (typeof raw !== "number" || !Number.isFinite(raw) || !Number.isInteger(raw) || raw < 0) {
      return noted(state, "Ungültige Transfermenge (nur ganze positive Zahlen erlaubt).");
    }
    entries.push([k, raw]);
  }
  if (entries.length === 0) {
    return noted(state, "Keine Rohstoffe zum Senden gewählt.");
  }
  const srcRes = state.players[fromSide].resources;
  for (const [k, amt] of entries) {
    if ((srcRes[k] ?? 0) < amt) {
      return noted(state, `Nicht genug ${RES_LABEL[k]} für den Koop-Transfer.`);
    }
  }
  const g = cloneGame(state);
  for (const [k, amt] of entries) {
    g.players[fromSide].resources[k] -= amt;
    g.players[toSide].resources[k] += amt;
  }
  const parts = entries.map(([k, amt]) => `${amt} ${RES_LABEL[k]}`);
  pushLog(g, `Koop-Transfer: ${g.players[fromSide].name} sendet ${parts.join(", ")} an ${g.players[toSide].name}.`);
  return g;
}

// ── Pass 13b: BG3 / Divinity-Umgebung — Zerstörbare Arena-Objekte & Elementar-Ketten ──
export interface PropPreviewResult {
  propId: string;
  propKind: CombatPropKind;
  side: Side;
  dmg: number;
  killed: number;
  killedAll: boolean;
  targetIdx: number | null;
  surface: SurfaceId;
  chainIds: string[];
  statusTag?: string;
  note: string;
  knockback?: KnockbackResult;
  gateBreachedNow?: boolean;
  gateHpRemaining?: number;
  /** Nur in der Vorschau: Wirkung je Haufen, die ganze Kettenreaktion eingerechnet. */
  hits?: { idx: number; dmg: number; killed: number }[];
}

const MAX_PROP_CHAIN_STEPS = 3;

function frontLivingIdx(c: Combat, side: Side): number {
  for (let i = 0; i < c.units.length; i++) {
    if (c.units[i].side === side && c.units[i].count > 0) return i;
  }
  return -1;
}

function manhattan(a: { x?: number; y?: number }, b: { x?: number; y?: number }): number {
  return Math.abs((a.x ?? 0) - (b.x ?? 0)) + Math.abs((a.y ?? 0) - (b.y ?? 0));
}

export function unitMaxHp(u: Stack | Combatant): number {
  return unitHealth(u.unitId, u.upgraded, u.branch, u);
}

function stackTotalHp(u: Combatant): number {
  return (u.count - 1) * unitMaxHp(u) + u.topHp;
}

function strongestLivingIdx(c: Combat, side: Side): number {
  let best = -1;
  let bestHp = -1;
  for (let i = 0; i < c.units.length; i++) {
    const u = c.units[i];
    if (u.side !== side || u.count <= 0) continue;
    const hp = stackTotalHp(u);
    if (hp > bestHp) {
      bestHp = hp;
      best = i;
    }
  }
  return best;
}

function resolveArenaProp(g: Game, propId: string): PropPreviewResult | null {
  const c = g.combat;
  if (!c || !c.props) return null;
  const root = c.props.find((p) => p.id === propId && p.intact);
  if (!root) return null;
  c.surfaces ??= { 0: "none", 1: "none" };
  const attActor = activeUnit(c);
  const actorSide: Side = attActor ? attActor.side : (root.side === 0 ? 1 : 0);
  const foeSide: Side = actorSide === 0 ? 1 : 0;
  const rootTargetSide: Side =
    root.kind === "rune_pylon" && attActor !== null && attActor.side === root.side && !root.allyAura
      ? foeSide
      : root.side;

  const visited = new Set<string>();
  const queue: CombatProp[] = [root];
  const chainIds: string[] = [];
  const notes: string[] = [];
  let totalDmg = 0;
  let totalKilled = 0;
  let primaryTargetIdx: number | null = null;
  let lastStatus: string | undefined;
  let firstKnockback: KnockbackResult | undefined;
  let gateBreachedNow = false;
  let gateHpRemaining: number | undefined;

  const applyHit = (tIdx: number, dmg: number): Combatant | null => {
    if (tIdx < 0) return null;
    if (primaryTargetIdx === null) primaryTargetIdx = tIdx;
    const tgt = c.units[tIdx];
    const before = tgt.count;
    applyDamage(tgt, dmg);
    totalDmg += dmg;
    totalKilled += Math.max(0, before - tgt.count);
    return tgt;
  };
  const enqueueChain = (targetSide: Side, k1: CombatPropKind, k2: CombatPropKind) => {
    if (chainIds.length >= MAX_PROP_CHAIN_STEPS) return;
    const nextChain = c.props!.find(
      (p) => p.intact && !visited.has(p.id) && p.side === targetSide && (p.kind === k1 || p.kind === k2)
    );
    if (nextChain) queue.push(nextChain);
  };

  while (queue.length > 0 && chainIds.length < MAX_PROP_CHAIN_STEPS) {
    const prop = queue.shift()!;
    if (!prop.intact || visited.has(prop.id)) continue;
    visited.add(prop.id);
    chainIds.push(prop.id);

    if (prop.kind === "siege_gate") {
      const att = activeUnit(c);
      const attUnit = att ? UNITS[att.unitId] : null;
      const base = att && attUnit ? Math.max(12, Math.round(((attUnit.min + attUnit.max) / 2) * att.count)) : 28;
      const isHeavySiege = Boolean(att && (att.unitId === "ogre" || att.unitId === "automaton" || att.unitId === "wyrm" || att.unitId === "rider"));
      const ram = att ? getStackProgression(att) : null;
      const cataphract = Boolean(ram?.evolutionActive && ram.evolution === "iron_cataphract");
      const techSiegeBonus = getTechBonuses(g, att && att.side === 0 ? g.turn : otherIndex(g.turn)).siegePropBonusPct ?? 0;
      const gateDmg = Math.max(
        10,
        Math.round(base * (isHeavySiege ? 1.5 : 1) * (cataphract ? 1.5 : 1) * (attUnit?.ranged && techSiegeBonus <= 0 ? 0.75 : 1) * (1 + techSiegeBonus))
      );
      if (c.siegeState?.isSiege && !c.siegeState.gateBreached) {
        c.siegeState.gateHp = Math.max(0, c.siegeState.gateHp - gateDmg);
        prop.hp = c.siegeState.gateHp;
        gateHpRemaining = c.siegeState.gateHp;
        totalDmg += gateDmg;
        if (c.siegeState.gateHp <= 0) {
          c.siegeState.gateBreached = true;
          prop.intact = false;
          if (c.grid && prop.x != null && prop.y != null) {
            const gt = c.grid[cellIdx(c, prop.x, prop.y)];
            if (gt) gt.propId = null;
          }
          gateBreachedNow = true;
          lastStatus = "breach";
          notes.push(`Torhaus zerstört (−${gateDmg} LP) · Bresche offen!`);
          pushCombatLog(c, `Bresche! Das Festungstor von ${c.siegeState.fortressName} zerbirst (−${gateDmg} LP) — der Durchmarsch ist offen!`);
        } else {
          prop.intact = true;
          notes.push(`Torhaus −${gateDmg} LP (${c.siegeState.gateHp}/${c.siegeState.gateMaxHp}${isHeavySiege ? " · Belagerungs-Bonus" : ""})`);
          pushCombatLog(c, `${attUnit ? attUnit.name : "Angreifer"} rammt das Festungstor (−${gateDmg} LP, Rest ${c.siegeState.gateHp}/${c.siegeState.gateMaxHp}).`);
        }
      } else {
        prop.intact = false;
      }
      continue;
    }

    prop.intact = false;
    const side = prop.side;
    const curSurface = surfaceOf(c, side);

    if (prop.kind === "oil_barrel") {
      let dmg = 25;
      if (curSurface === "oil") { dmg = Math.round(dmg * 1.4); notes.push("Öl-Explosion +40 %"); }
      else if (curSurface === "fire") { dmg = Math.round(dmg * 1.1); notes.push("Feuer-Verstärkung +10 %"); }
      const nextSurface: SurfaceId = curSurface === "water" ? "steam" : "fire";
      c.surfaces[side] = nextSurface;
      const tgt = applyHit(frontLivingIdx(c, side), dmg);
      if (tgt) {
        if (nextSurface === "fire" && tgt.count > 0) {
          tgt.burning = Math.max(tgt.burning ?? 0, 2);
          lastStatus = "burn";
        }
        pushCombatLog(c, `${COMBAT_PROPS.oil_barrel.name} explodiert (${dmg} Schaden → ${SURFACE_INFO[nextSurface].name}).`);
      } else {
        pushCombatLog(c, `${COMBAT_PROPS.oil_barrel.name} explodiert → ${SURFACE_INFO[nextSurface].name}.`);
      }
      notes.push(SURFACE_INFO[nextSurface].name);
      if (c.grid && prop.x != null && prop.y != null) {
        const adjKb = applyBlastKnockbackAdjacent(g, c, prop.x, prop.y, actorSide);
        if (!firstKnockback && adjKb) firstKnockback = adjKb;
      }
      enqueueChain(side, "oil_barrel", "rune_pylon");
    } else if (prop.kind === "water_cask") {
      const nextSurface: SurfaceId = curSurface === "fire" ? "steam" : "water";
      c.surfaces[side] = nextSurface;
      for (const u of c.units) if (u.side === side && u.count > 0 && (u.burning ?? 0) > 0) u.burning = 0;
      const tIdx = frontLivingIdx(c, side);
      if (primaryTargetIdx === null && tIdx >= 0) primaryTargetIdx = tIdx;
      notes.push(nextSurface === "steam" ? "Dampfnebel (−15 % Fernkampf)" : "Wasserfläche");
      pushCombatLog(c, `${COMBAT_PROPS.water_cask.name} zerbirst → ${SURFACE_INFO[nextSurface].name} (Brand gelöscht).`);
    } else if (prop.kind === "rune_pylon") {
      const isChanneledAlliedPylon = prop === root && attActor !== null && attActor.side === prop.side && !prop.allyAura;
      const targetSide: Side = isChanneledAlliedPylon ? foeSide : side;
      const pylonSurface = surfaceOf(c, targetSide);
      let dmg = 28;
      let nextSurface: SurfaceId = pylonSurface;
      if (pylonSurface === "water") { dmg = Math.round(dmg * 1.35); nextSurface = "electrified"; notes.push("Schock-Kette +35 % → Elektrisiert"); }
      else if (pylonSurface === "electrified") { dmg = Math.round(dmg * 1.2); nextSurface = "electrified"; notes.push("Elektrisiert +20 %"); }
      else { notes.push(isChanneledAlliedPylon ? "Archonten-Blitz" : "Blitzschlag"); }
      c.surfaces[targetSide] = nextSurface;
      const tgt = applyHit(frontLivingIdx(c, targetSide), dmg);
      pushCombatLog(
        c,
        tgt
          ? `${COMBAT_PROPS.rune_pylon.name} ${isChanneledAlliedPylon ? "kanalisiert Archonten-Blitz" : "entlädt Blitz"} (${dmg} Schaden${nextSurface === "electrified" ? " → Elektrisiert" : ""}).`
          : `${COMBAT_PROPS.rune_pylon.name} entlädt sich.`
      );
      if (!isChanneledAlliedPylon && c.grid && prop.x != null && prop.y != null) {
        const adjKb = applyBlastKnockbackAdjacent(g, c, prop.x, prop.y, actorSide);
        if (!firstKnockback && adjKb) firstKnockback = adjKb;
      }
      if (pylonSurface === "water" || nextSurface === "electrified") enqueueChain(targetSide, "oil_barrel", "rune_pylon");
    } else if (prop.kind === "crumbling_pillar") {
      const dmg = 30;
      const tIdx = strongestLivingIdx(c, side);
      const tgt = applyHit(tIdx, dmg);
      if (tgt) {
        if (tgt.count > 0) { c.exposed = tIdx; lastStatus = "exposed"; }
        pushCombatLog(c, `${COMBAT_PROPS.crumbling_pillar.name} stürzt ein (${dmg} rüstungsbrechender Schaden, Bloßgelegt).`);
      } else {
        pushCombatLog(c, `${COMBAT_PROPS.crumbling_pillar.name} stürzt ein.`);
      }
      notes.push("Rüstungsbrechend · Bloßgelegt");
      enqueueChain(side, "oil_barrel", "water_cask");
    }
  }

  return {
    propId: root.id,
    propKind: root.kind,
    side: root.side,
    dmg: totalDmg,
    killed: totalKilled,
    killedAll: primaryTargetIdx !== null ? c.units[primaryTargetIdx].count <= 0 : false,
    targetIdx: primaryTargetIdx,
    surface: surfaceOf(c, rootTargetSide),
    chainIds,
    ...(lastStatus ? { statusTag: lastStatus } : {}),
    ...(firstKnockback ? { knockback: firstKnockback } : {}),
    ...(gateBreachedNow ? { gateBreachedNow: true } : {}),
    ...(gateHpRemaining !== undefined ? { gateHpRemaining } : {}),
    note: notes.join(" · "),
  };
}

export function propPreview(state: Game, propId: string): PropPreviewResult | null {
  if (state.mode !== "combat" || !state.combat) return null;
  const att = activeUnit(state.combat);
  if (!att || att.side !== 0) return null;
  if (!state.combat.props?.some((p) => p.id === propId && p.intact)) return null;
  const g = cloneCombatState(state);
  const res = resolveArenaProp(g, propId);
  if (!res) return null;
  const hp = (u: Combatant) => (u.count > 0 ? (u.count - 1) * unitMaxHp(u) + (u.topHp > 0 ? u.topHp : unitMaxHp(u)) : 0);
  const hits = state.combat.units.flatMap((before, idx) => {
    const after = g.combat!.units[idx];
    const dmg = hp(before) - hp(after);
    return dmg > 0 ? [{ idx, dmg, killed: before.count - after.count }] : [];
  });
  return { ...res, hits };
}

function applyOverchargeBurn(c: Combat, actor: Combatant | null, burn?: number) {
  if (actor && actor.side === 0 && (burn ?? 0) > 0) {
    applyDamage(actor, burn!);
    pushCombatLog(c, `Okkulte Überladung: ${UNITS[actor.unitId].name} erleidet ${burn} Rückkopplungs-Brand.`);
  }
}

function finishOrAdvanceCombat(g: Game, c: Combat): Game {
  if (!living(c, 0)) { finishCombat(g, "lose"); return g; }
  if (!living(c, 1)) { finishCombat(g, "win"); return g; }
  syncCalderBossPhase(c);
  advance(c, g.seed, g);
  return g;
}

function pushCombatLog(c: Combat, msg: string) {
  c.log = [msg, ...c.log].slice(0, 8);
}

function commitArenaPropAction(g: Game, c: Combat, att: Combatant, propId: string): Game | null {
  const actorIdx = c.units.indexOf(att);
  const res = resolveArenaProp(g, propId);
  if (!res) return null;
  c.lastAction = {
    seq: nextActionSeq(c),
    kind: "prop",
    actorIdx,
    targetIdx: res.targetIdx,
    dmg: res.dmg,
    backDmg: 0,
    killed: res.killed,
    ranged: true,
    propKind: res.propKind,
    surface: res.surface,
    chainIds: res.chainIds,
    ...(res.statusTag ? { statusTag: res.statusTag } : {}),
    ...(res.knockback ? { knockback: res.knockback } : {}),
    ...(res.gateBreachedNow ? { gateBreachedNow: true } : {}),
    killedAll: res.killedAll,
  };
  att.acted = true;
  return finishOrAdvanceCombat(g, c);
}

export function triggerArenaProp(state: Game, propId: string): Game {
  if (state.mode !== "combat" || !state.combat) return state;
  const att0 = activeUnit(state.combat);
  if (!att0 || att0.side !== 0) return noted(state, "Jetzt zieht der Gegner.");
  if (!state.combat.props?.some((p) => p.id === propId && p.intact)) {
    return noted(state, "Dieses Arena-Objekt wurde bereits ausgelöst.");
  }
  const g = cloneGame(state);
  const c = g.combat!;
  const att = activeUnit(c);
  if (!att || att.side !== 0) return state;
  return commitArenaPropAction(g, c, att, propId) ?? state;
}

export {
  COMBAT_PROPS,
  COMBAT_PROP_KINDS,
  SURFACE_INFO,
  type SurfaceId,
  type CombatPropKind,
  type CombatPropDef,
  type SurfaceInfoDef,
} from "./content";


// ══════════════════════════════════════════════════════════════════════════════
// Pass 14: Forschungssystem (Tech Tree), Taktisches Kampf-Grid & Doktrinen
// ══════════════════════════════════════════════════════════════════════════════

// ── 14A: Charakter-Editor-Konfiguration mit Tag-1-Balance-Deckeln (P1 & P2) ──
function applyHeroConfig(game: Game, playerIdx: 0 | 1, cfg: HeroConfig, isCoopMode: boolean) {
  const p = game.players[playerIdx];
  const h = p.hero;
  if (cfg.name && cfg.name.trim()) h.name = cfg.name.trim().slice(0, 28);
  if (cfg.portrait) h.portrait = cfg.portrait;
  if (cfg.crest) h.crest = cfg.crest.slice(0, 32);
  if (cfg.look) h.look = normalizeHeroLook(cfg.look);
  if (cfg.epithet) h.epithet = cfg.epithet.slice(0, 48);

  if (cfg.faction && PLAYABLE_FACTIONS[cfg.faction]) {
    const f = PLAYABLE_FACTIONS[cfg.faction];
    h.faction = f.id;
    h.attack += f.attackBonus;
    h.defense += f.defenseBonus;
    h.maxMp += f.mpBonus;
    h.mp = h.maxMp;
    if (f.manaBonus > 0) {
      h.maxMana = (h.maxMana ?? HERO_BASE_START_MANA) + f.manaBonus;
      h.mana = maxManaOf(h);
    }
    h.army = f.startArmy.map((s) => ({ ...s }));
    if (f.startSpells?.length) {
      h.spells = Array.from(new Set([...(h.spells ?? []), ...(f.startSpells as SpellId[])]));
    }
    if (f.id === "ironpact") {
      p.resources.gold += 500;
      p.resources.ore += 4;
    }
  }

  // Harte Tag-1-Deckel über Herkunft + max. 2 Merkmale + 1 Doktrin (richter-perf-audit)
  let atkDelta = 0;
  let defDelta = 0;
  let mpDelta = 0;
  let goldDelta = 0;
  let woodDelta = 0;
  let oreDelta = 0;

  if (cfg.origin && HERO_ORIGINS[cfg.origin]) {
    h.origin = cfg.origin;
    if (cfg.origin === "warlord") {
      atkDelta += 2;
    } else if (cfg.origin === "runemage") {
      h.maxMana = (h.maxMana ?? HERO_BASE_START_MANA) + 10;
      h.mana = maxManaOf(h);
      h.spells = Array.from(new Set([...(h.spells ?? []), "bolt", "bless", "psy_mind_rend", "psy_aegis"])) as SpellId[];
    } else if (cfg.origin === "treasurer") {
      // Koop-Schutz gegen Tag-1-Gold-Pooling: Schatzmeister auf +600 Gold im Koop deckeln
      goldDelta += isCoopMode ? 600 : 1000;
      woodDelta += 4;
      oreDelta += 4;
    } else if (cfg.origin === "pathfinder") {
      mpDelta += 3;
      h.skills.scouting = Math.max(1, h.skills.scouting ?? 0);
    }
  }

  if (cfg.traits?.length) {
    const validTraits = cfg.traits.filter((t): t is HeroTraitId => Boolean(HERO_TRAITS[t]));
    h.traits = Array.from(new Set(validTraits)).slice(0, 2);
  }

  if (cfg.doctrine && ORIGIN_DOCTRINES[cfg.doctrine]) {
    h.doctrine = cfg.doctrine;
    if (cfg.doctrine === "ash_inquisitor") {
      h.freeRunes = [...(h.freeRunes ?? []), "ash"];
    } else if (cfg.doctrine === "rune_corsair") {
      mpDelta += 2;
    }
  }

  // Harte Obergrenzen anwenden: max +2 ATK/DEF, max +3 Weltkarten-MP, max +1000G (600G Koop-Schatzmeister), max +4 Holz/Erz
  const cappedAtk = Math.min(2, atkDelta);
  const cappedDef = Math.min(2, defDelta);
  const cappedMp = Math.min(3, mpDelta);
  const cappedGold = Math.min(isCoopMode && cfg.origin === "treasurer" ? 600 : 1000, goldDelta);
  const cappedWood = Math.min(4, woodDelta);
  const cappedOre = Math.min(4, oreDelta);

  h.attack += cappedAtk;
  h.defense += cappedDef;
  h.maxMp += cappedMp;
  p.resources.gold += cappedGold;
  p.resources.wood += cappedWood;
  p.resources.ore += cappedOre;

  if (cfg.classId && HERO_CLASSES[cfg.classId]) {
    const cls = HERO_CLASSES[cfg.classId];
    h.classId = cfg.classId;
    h.skills[cls.startSkill] = Math.min(SKILLS[cls.startSkill].max, (h.skills[cls.startSkill] ?? 0) + 1);
    if (!h.epithet) h.epithet = cls.epithet;
  }
  if (cfg.attrs) {
    h.attrs = normalizeHeroAttributes(cfg.attrs, true);
  }
  h.mp = moveOf(h);
  const nextCap = maxManaOf(h);
  if (nextCap > 0) h.mana = nextCap;
}

// ── 14B: Civilization / Total-War Forschungssystem (Tech Tree) ──
export interface TechBonuses {
  attack: number;
  defense: number;
  combatMpRound1: number;
  worldMp: number;
  flankBonusPct: number;
  siegePropBonusPct: number;
  econBonusPct: number;
  elementalBonusPct: number;
  surfaceDamageReductionPct: number;
  forgeDiscountPct: number;
  buildDiscountPct: number;
  townGoldBonusCap: number;
  dailyMineBonus: number;
  fireExtraTtl: number;
  chainLightningExtraHop: number;
  catalystAvailable: boolean;
  vanguardStunBlock: boolean;
}

export function getResearchState(g: Game, player: 0 | 1 = g.turn): ResearchState {
  const raw = g.players[player]?.research;
  if (!raw) return { completed: [], active: null };
  return {
    completed: Array.isArray(raw.completed) ? raw.completed : [],
    active: raw.active ?? null,
  };
}

export const RESEARCH_PREVIEW_SPEC = {
  spireBuilding: "spire" as BuildingId,
  baseDailyRate: 1,
  spireDailyRate: 2,
  coopDiscountDays: 1,
  minResearchDays: 1,
  cancelRefundRatio: 0.5,
  cancelRefundPct: 50,
} as const;

export type ResearchPreviewStatus =
  | "ready"
  | "already_completed"
  | "active_research_running"
  | "missing_prerequisites"
  | "cannot_afford";

export interface ResearchPreviewResult {
  allowed: boolean;
  status: ResearchPreviewStatus;
  reasonDe: string | null;
  techId: TechId;
  techName: string;
  branch: TechBranch;
  tier: TechDef["tier"];
  effectDe: string;
  cost: Partial<Record<ResKey, number>>;
  missingResources: Partial<Record<ResKey, number>>;
  missingPrereqs: TechId[];
  activeTechId: TechId | null;
  activeTechName: string | null;
  baseDays: number;
  coopDiscountDays: number;
  /** Was Kurs und Helden an der Dauer ändern, in Worten. */
  wayDe: string[];
  totalDays: number;
  dailyRate: number;
  estimatedTurns: number;
  completionDay: number;
  resourcesBefore: Record<ResKey, number>;
  resourcesAfter: Record<ResKey, number>;
  unlockedNextTechs: TechId[];
  summaryDe: string;
}

export type CancelResearchPreviewStatus = "ready" | "no_active_research";

export interface CancelResearchPreviewResult {
  allowed: boolean;
  status: CancelResearchPreviewStatus;
  reasonDe: string | null;
  activeTechId: TechId | null;
  activeTechName: string | null;
  daysLeft: number;
  totalDays: number;
  daysInvested: number;
  refund: Partial<Record<ResKey, number>>;
  refundPct: number;
  resourcesBefore: Record<ResKey, number>;
  resourcesAfter: Record<ResKey, number>;
  summaryDe: string;
}

const researchAlreadyDoneNote = (name: string) => name + " wurde bereits erforscht.";
const researchActiveNote = (activeName: string) => "Es läuft bereits eine Forschung (" + activeName + ").";
const researchPrereqNote = (name: string) => "Voraussetzung für " + name + " fehlt.";
const researchCannotAffordNote = (name: string) => "Ressourcen für " + name + " reichen nicht aus.";
const RESEARCH_NO_ACTIVE_NOTE = "Keine aktive Forschung zum Abbrechen.";

export function researchRateOf(g: Game, player: 0 | 1 = g.turn): number {
  const hasMages = g.towns.some(
    (t) => t.owner === player && t.buildings.includes(RESEARCH_PREVIEW_SPEC.spireBuilding),
  );
  const lens = g.towns.some((t) => t.owner === player && !t.lordHold && branchFx(t).research > 0) ? 1 : 0;
  return (hasMages ? RESEARCH_PREVIEW_SPEC.spireDailyRate : RESEARCH_PREVIEW_SPEC.baseDailyRate) + lens;
}

export function getAvailableTechs(g: Game, player: 0 | 1 = g.turn): TechId[] {
  const rs = getResearchState(g, player);
  const done = new Set<TechId>(rs.completed);
  return TECH_IDS.filter((id) => {
    if (done.has(id)) return false;
    if (rs.active?.id === id) return false;
    return TECH_TREE[id].requires.every((req) => done.has(req));
  });
}

export function getTechBonuses(g: Game, player: 0 | 1 = g.turn): TechBonuses {
  const rs = getResearchState(g, player);
  const has = (id: TechId) => rs.completed.includes(id);

  // Strikt additiv & hart gedeckelt nach richter-perf-audit:
  // max +2 ATK/DEF, max +1 Kampf-MP, max +15 % Wirtschafts- oder Elementarbonus
  const attack = Math.min(2, has("war_vanguard") ? 1 : 0);
  const defense = Math.min(2, has("war_vanguard") ? 1 : 0);
  const combatMpRound1 = Math.min(1, has("war_drill") ? 1 : 0);
  const worldMp = has("eco_roads") ? 2 : 0;
  const flankBonusPct = has("war_flank") ? 0.05 : 0;
  const siegePropBonusPct = has("war_siege") ? 0.25 : 0;
  const econBonusPct = Math.min(0.15, (has("eco_roads") || has("eco_guild")) ? 0.15 : 0);
  const elementalBonusPct = Math.min(
    0.15,
    (has("ele_wards") ? 0.15 : 0) + (has("ele_conduct") ? 0.05 : 0),
  );
  const surfaceDamageReductionPct = has("ele_wards") ? 0.3 : 0;
  const forgeDiscountPct = has("eco_quarry") ? 0.2 : 0;
  const buildDiscountPct = has("eco_guild") ? 0.05 : 0;
  const townGoldBonusCap = has("eco_ledger") ? 450 : 0;
  const dailyMineBonus = has("eco_quarry") ? 1 : 0;
  const fireExtraTtl = has("ele_oils") ? 1 : 0;
  const chainLightningExtraHop = has("ele_conduct") ? 1 : 0;

  return {
    attack,
    defense,
    combatMpRound1,
    worldMp,
    flankBonusPct,
    siegePropBonusPct,
    econBonusPct,
    elementalBonusPct,
    surfaceDamageReductionPct,
    forgeDiscountPct,
    buildDiscountPct,
    townGoldBonusCap,
    dailyMineBonus,
    fireExtraTtl,
    chainLightningExtraHop,
    catalystAvailable: has("ele_catalyst"),
    vanguardStunBlock: has("war_vanguard"),
  };
}

export function startResearch(state: Game, techId: TechId): Game {
  if (state.winner != null) return state;
  if (state.mode !== "map" && state.mode !== "town") {
    return noted(state, "Forschung kann nur auf der Karte oder in der Stadt gestartet werden.");
  }
  const def = TECH_TREE[techId];
  if (!def) return noted(state, "Unbekannte Technologie.");
  const rs0 = getResearchState(state, state.turn);
  if (rs0.completed.includes(techId)) {
    return noted(state, researchAlreadyDoneNote(def.name));
  }
  if (rs0.active) {
    return noted(state, researchActiveNote(TECH_TREE[rs0.active.id].name));
  }
  if (!def.requires.every((req) => rs0.completed.includes(req))) {
    return noted(state, researchPrereqNote(def.name));
  }
  const res0 = state.players[state.turn].resources;
  if (!canPay(res0, def.cost)) {
    return noted(state, researchCannotAffordNote(def.name));
  }

  const g = cloneGame(state);
  const p = g.players[g.turn];
  pay(p.resources, def.cost);

  // Koop-Wissensaustausch: -1 Tag (mind. 1), falls Partner diese Tech bereits hat (kein Doppel-Stacking)
  const partnerDone = g.coop && getResearchState(g, otherIndex(g.turn)).completed.includes(techId);
  const way = wayDays(p, techId);
  const totalDays = Math.max(RESEARCH_PREVIEW_SPEC.minResearchDays, way.days - (partnerDone ? RESEARCH_PREVIEW_SPEC.coopDiscountDays : 0));

  const cur = getResearchState(g, g.turn);
  p.research = {
    completed: [...cur.completed],
    active: { id: techId, daysLeft: totalDays, totalDays },
  };
  pushLog(
    g,
    "Forschung gestartet: " + def.name + " (" + totalDays + " " + (totalDays === 1 ? "Tag" : "Tage") + [...way.why, ...(partnerDone ? ["Koop-Wissensaustausch"] : [])].map((w) => ", " + w).join("") + ").",
  );
  return g;
}

/** Deterministische, pure Vorschau für startResearch(state, techId) auf Weltkarte und in der 3D-Festung. Single Source of Truth: simuliert startResearch() auf einer Kopie und garantiert 100 % Parität (researchPreview() === startResearch()). */
export function researchPreview(state: Game, techId: TechId): ResearchPreviewResult | null {
  if (state.winner != null) return null;
  if (state.mode !== "map" && state.mode !== "town") return null;
  const def = TECH_TREE[techId];
  if (!def) return null;

  const side = state.turn;
  const rs = getResearchState(state, side);
  const res = state.players[side].resources;
  const resourcesBefore: Record<ResKey, number> = { ...res };
  const cost: Partial<Record<ResKey, number>> = { ...def.cost };
  const missingResources: Partial<Record<ResKey, number>> = {};
  for (const [k, rawNeed] of Object.entries(def.cost) as Array<[ResKey, number | undefined]>) {
    const need = rawNeed ?? 0;
    if (need > res[k]) missingResources[k] = need - res[k];
  }
  const missingPrereqs = def.requires.filter((req) => !rs.completed.includes(req));
  const activeTechId = rs.active ? rs.active.id : null;
  const activeTechName = activeTechId ? TECH_TREE[activeTechId].name : null;

  const partnerDone = Boolean(state.coop && getResearchState(state, otherIndex(side)).completed.includes(techId));
  const way = wayDays(state.players[side], techId);
  const totalDays = Math.max(RESEARCH_PREVIEW_SPEC.minResearchDays, way.days - (partnerDone ? RESEARCH_PREVIEW_SPEC.coopDiscountDays : 0));
  const coopDiscountDays = way.days - totalDays;
  const dailyRate = researchRateOf(state, side);
  const estimatedTurns = Math.ceil(totalDays / dailyRate);
  const completionDay = state.day + estimatedTurns;

  const doneAfter = new Set<TechId>([...rs.completed, techId]);
  const unlockedNextTechs = TECH_IDS.filter((id) => {
    if (doneAfter.has(id)) return false;
    const t = TECH_TREE[id];
    return t.requires.includes(techId) && t.requires.every((req) => doneAfter.has(req));
  });

  const blocked = (status: ResearchPreviewStatus, reasonDe: string, summaryDe: string): ResearchPreviewResult => ({
    allowed: false,
    status,
    reasonDe,
    techId,
    techName: def.name,
    branch: def.branch,
    tier: def.tier,
    effectDe: def.summary,
    cost,
    missingResources,
    missingPrereqs,
    activeTechId,
    activeTechName,
    baseDays: def.days,
    coopDiscountDays,
    wayDe: way.why,
    totalDays,
    dailyRate,
    estimatedTurns,
    completionDay,
    resourcesBefore,
    resourcesAfter: { ...resourcesBefore },
    unlockedNextTechs,
    summaryDe,
  });

  if (rs.completed.includes(techId)) {
    const reasonDe = researchAlreadyDoneNote(def.name);
    return blocked("already_completed", reasonDe, def.name + ": Bereits erforscht.");
  }
  if (rs.active) {
    const reasonDe = researchActiveNote(activeTechName ?? rs.active.id);
    return blocked("active_research_running", reasonDe, def.name + " gesperrt: " + reasonDe);
  }
  if (missingPrereqs.length > 0) {
    const reasonDe = researchPrereqNote(def.name);
    const reqNames = missingPrereqs.map((id) => TECH_TREE[id].name).join(", ");
    return blocked("missing_prerequisites", reasonDe, def.name + " gesperrt: Benötigt " + reqNames + ".");
  }
  if (!canPay(res, def.cost)) {
    const reasonDe = researchCannotAffordNote(def.name);
    const missText = (Object.entries(missingResources) as Array<[ResKey, number]>)
      .map(([k, v]) => v + " " + RES_LABEL[k])
      .join(", ");
    return blocked("cannot_afford", reasonDe, def.name + " gesperrt: Es fehlen " + missText + ".");
  }

  const next = startResearch(state, techId);
  const nextActive = getResearchState(next, side).active;
  const simTotalDays = nextActive ? nextActive.totalDays : totalDays;
  const simEstimatedTurns = Math.ceil(simTotalDays / dailyRate);
  const simCompletionDay = state.day + simEstimatedTurns;
  const resourcesAfter: Record<ResKey, number> = { ...next.players[side].resources };
  const turnLabel = simEstimatedTurns === 1 ? "Tag" : "Tage";
  const coopTag = coopDiscountDays > 0 ? ", Koop -1 Tag" : "";
  const rateTag = dailyRate > RESEARCH_PREVIEW_SPEC.baseDailyRate ? ", Tempo " + dailyRate + "/Tag" : "";
  return {
    allowed: true,
    status: "ready",
    reasonDe: null,
    techId,
    techName: def.name,
    branch: def.branch,
    tier: def.tier,
    effectDe: def.summary,
    cost,
    missingResources: {},
    missingPrereqs: [],
    activeTechId: null,
    activeTechName: null,
    baseDays: def.days,
    coopDiscountDays,
    wayDe: way.why,
    totalDays: simTotalDays,
    dailyRate,
    estimatedTurns: simEstimatedTurns,
    completionDay: simCompletionDay,
    resourcesBefore,
    resourcesAfter,
    unlockedNextTechs,
    summaryDe: def.name + ": fertig in " + simEstimatedTurns + " " + turnLabel + " (Tag " + simCompletionDay + rateTag + coopTag + ").",
  };
}

export function cancelResearch(state: Game): Game {
  if (state.winner != null) return state;
  if (state.mode !== "map" && state.mode !== "town") {
    return noted(state, "Forschung kann nur auf der Karte oder in der Stadt abgebrochen werden.");
  }
  const rs0 = getResearchState(state, state.turn);
  if (!rs0.active) return noted(state, RESEARCH_NO_ACTIVE_NOTE);

  const g = cloneGame(state);
  const p = g.players[g.turn];
  const def = TECH_TREE[rs0.active.id];
  // Max. 50 % Rückerstattung (abgerundet, verhindert Gold-Parken)
  for (const [k, v] of Object.entries(def.cost)) {
    const refund = Math.floor((v as number) * RESEARCH_PREVIEW_SPEC.cancelRefundRatio);
    if (refund > 0) p.resources[k as ResKey] += refund;
  }
  p.research = {
    completed: [...rs0.completed],
    active: null,
  };
  pushLog(g, "Forschung abgebrochen: " + def.name + " (" + RESEARCH_PREVIEW_SPEC.cancelRefundPct + " % Rückerstattung).");
  return g;
}

/** Deterministische, pure Vorschau für cancelResearch(state) auf Weltkarte und in der 3D-Festung. Single Source of Truth: simuliert cancelResearch() auf einer Kopie und garantiert 100 % Parität (cancelResearchPreview() === cancelResearch()). */
export function cancelResearchPreview(state: Game): CancelResearchPreviewResult | null {
  if (state.winner != null) return null;
  if (state.mode !== "map" && state.mode !== "town") return null;

  const side = state.turn;
  const rs = getResearchState(state, side);
  const resourcesBefore: Record<ResKey, number> = { ...state.players[side].resources };

  if (!rs.active) {
    return {
      allowed: false,
      status: "no_active_research",
      reasonDe: RESEARCH_NO_ACTIVE_NOTE,
      activeTechId: null,
      activeTechName: null,
      daysLeft: 0,
      totalDays: 0,
      daysInvested: 0,
      refund: {},
      refundPct: RESEARCH_PREVIEW_SPEC.cancelRefundPct,
      resourcesBefore,
      resourcesAfter: { ...resourcesBefore },
      summaryDe: RESEARCH_NO_ACTIVE_NOTE,
    };
  }

  const def = TECH_TREE[rs.active.id];
  const next = cancelResearch(state);
  const resourcesAfter: Record<ResKey, number> = { ...next.players[side].resources };
  const refund: Partial<Record<ResKey, number>> = {};
  for (const k of Object.keys(resourcesBefore) as ResKey[]) {
    const delta = resourcesAfter[k] - resourcesBefore[k];
    if (delta > 0) refund[k] = delta;
  }
  const daysInvested = Math.max(0, rs.active.totalDays - rs.active.daysLeft);
  const refundText = (Object.entries(refund) as Array<[ResKey, number]>)
    .map(([k, v]) => "+" + v + " " + RES_LABEL[k])
    .join(", ");
  return {
    allowed: true,
    status: "ready",
    reasonDe: null,
    activeTechId: rs.active.id,
    activeTechName: def.name,
    daysLeft: rs.active.daysLeft,
    totalDays: rs.active.totalDays,
    daysInvested,
    refund,
    refundPct: RESEARCH_PREVIEW_SPEC.cancelRefundPct,
    resourcesBefore,
    resourcesAfter,
    summaryDe: "Abbruch " + def.name + ": Rückerstattung " + (refundText || "0") + " (" + RESEARCH_PREVIEW_SPEC.cancelRefundPct + " %).",
  };
}

function tickPlayerResearch(g: Game, side: 0 | 1) {
  const rs = getResearchState(g, side);
  if (!rs.active) return;
  const rate = researchRateOf(g, side);
  const left = rs.active.daysLeft - rate;
  if (left <= 0) {
    const doneId = rs.active.id;
    const completed = rs.completed.includes(doneId) ? [...rs.completed] : [...rs.completed, doneId];
    g.players[side].research = { completed, active: null };
    pushLog(g, `${g.players[side].name}: Forschung abgeschlossen — ${TECH_TREE[doneId].name}!`);
  } else {
    g.players[side].research = {
      completed: [...rs.completed],
      active: { ...rs.active, daysLeft: left },
    };
  }
}

// ── 14C: Taktisches Kampf-Grid, 6er-BFS & Deterministische Kettenreaktionen ──
export interface CombatReachCell {
  x: number;
  y: number;
  idx: number;
  cost: number;
  hazard: boolean;
}

export interface SurfaceChainResult {
  affectedIndices: number[];
  chainDepth: number;
  totalDamageByUnit: Record<number, number>;
  ignitedProps: string[];
}

const MAX_GRID_CHAIN_DEPTH = 3;
const MAX_GRID_CHAIN_CELLS = 12;

/** Schritte auf dem Kampffeld (Hexfelder). Für die Weltkarte gilt weiter manhattan(). */
function cellDistance(a: { x?: number; y?: number }, b: { x?: number; y?: number }): number {
  return hexDistance({ x: a.x ?? 0, y: a.y ?? 0 }, { x: b.x ?? 0, y: b.y ?? 0 });
}

function combatNeighbors(f: Combat | CombatGridTile[], x: number, y: number) {
  return hexNeighbors(x, y, fieldCols(f), fieldRows(f));
}

export function isSiegeWallBlocked(c: Combat, x: number, y: number): boolean {
  const ss = c.siegeState;
  if (!ss || !ss.isSiege) return false;
  if (x !== ss.wallCol) return false;
  if (y === ss.gateRow) return !ss.gateBreached;
  return true;
}

/** Festungsmauer oder Hindernis des Geländes: Hier kommt niemand durch. */
export function isGroundBlocked(c: Combat, x: number, y: number): boolean {
  return isSiegeWallBlocked(c, x, y) || Boolean(c.grid?.[cellIdx(c, x, y)]?.block);
}

export function getSiegeCoverReduction(c: Combat, target: Combatant, isRanged: boolean): number {
  const ss = c.siegeState;
  if (!ss || !ss.isSiege || ss.gateBreached || !isRanged || target.side !== 1) return 0;
  if (target.x != null && target.x < ss.wallCol) return 0;
  return Math.max(0, Math.min(0.6, ss.wallCoverPct));
}

function isCombatCellBlocked(c: Combat, x: number, y: number, self?: Combatant): boolean {
  if (!inField(c, x, y)) return true;
  if (isGroundBlocked(c, x, y)) return true;
  const tile = c.grid?.[cellIdx(c, x, y)];
  if (tile?.propId) {
    const prop = c.props?.find((p) => p.id === tile.propId && p.intact);
    if (prop) return true;
  }
  for (const u of c.units) {
    if (u === self || u.count <= 0) continue;
    if (u.x === x && u.y === y) return true;
  }
  return false;
}

function tileStepCost(surface: GridTileSurface): number {
  return surface === "fire" || surface === "rubble" ? 2 : 1;
}

export function isCombatGridConnected(grid: CombatGridTile[], props?: CombatProp[]): boolean {
  const blocked = new Set<number>();
  for (const p of props ?? []) {
    if (p.intact && p.x != null && p.y != null) {
      blocked.add(cellIdx(grid, p.x, p.y));
    }
  }
  for (let k = 0; k < grid.length; k++) if (grid[k].block) blocked.add(k);
  const visited = new Set<number>();
  const queue: number[] = [];
  for (let y = 0; y < fieldRows(grid); y++) {
    for (const x of [0, 1]) {
      const k = cellIdx(grid, x, y);
      if (!blocked.has(k)) {
        visited.add(k);
        queue.push(k);
      }
    }
  }
  let head = 0;
  while (head < queue.length) {
    const cur = queue[head++];
    const cx = cur % fieldCols(grid);
    const cy = Math.floor(cur / fieldCols(grid));
    if (cx >= fieldCols(grid) - 2) return true;
    for (const nb of combatNeighbors(grid, cx, cy)) {
      if (visited.has(nb.idx) || blocked.has(nb.idx)) continue;
      visited.add(nb.idx);
      queue.push(nb.idx);
    }
  }
  return false;
}

function initCombatGrid(g: Game, c: Combat, seed: number, oilFields = 0) {
  const { cols, rows } = FIELD;
  const grid: CombatGridTile[] = [];
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      grid.push({ x, y, surface: "none", ttl: 0, propId: null });
    }
  }

  // Beide Seiten über die ganze Höhe verteilen: Nahkampf in der vorderen Spalte, Schützen in der hinteren
  const p0Tech = getTechBonuses(g, g.turn);
  const p1Tech = c.kind === "hero" ? getTechBonuses(g, otherIndex(g.turn)) : null;

  for (const side of [0, 1] as const) {
    const sideUnits = c.units.filter((u) => u.side === side && u.count > 0);
    const [frontX, backX] = side === 0 ? [1, 0] : [cols - 2, cols - 1];
    const spots = deployRows(sideUnits.length, rows);
    for (const [i, u] of sideUnits.entries()) {
      const isRanged = UNITS[u.unitId].ranged;
      // Ab vier Trupps steht jeder zweite Nahkämpfer ein Feld weiter vorn, sonst verdecken sie sich.
      const step = sideUnits.length > 3 && i % 2 === 1 ? (side === 0 ? 1 : -1) : 0;
      const [first, second] = isRanged ? [backX, frontX] : [frontX + step, backX];
      u.y = spots[i];
      u.x = sideUnits.some((o) => o !== u && o.x === first && o.y === u.y) ? second : first;
      const baseMp = fieldMove(grid, Math.max(3, Math.min(6, UNITS[u.unitId].speed))) + getStackProgression(u).mpBonus;
      const drillBonus =
        !isRanged && c.round === 1
          ? side === 0
            ? p0Tech.combatMpRound1
            : (p1Tech?.combatMpRound1 ?? 0)
          : 0;
      u.maxMp = baseMp + drillBonus;
      u.mp = u.maxMp;
    }
  }

  // Deterministische Gras-/Geländefelder in Arena-Mitte
  const rng = rng32((seed ^ 0x51f15e) >>> 0);
  const grassProb = hasExpeditionOath(g, "burning_march") ? 0.44 : 0.22;
  if (c.terrain === "grass" || c.terrain === "forest" || !c.terrain) {
    for (let y = 0; y < rows; y++) {
      for (let x = 2; x <= cols - 3; x++) {
        if (rng() < grassProb) {
          grid[cellIdx(grid, x, y)].surface = "grass";
        }
      }
    }
  }

  // Arena-Props zwischen den Linien platzieren
  const usedPropCells = new Set<number>();
  if (c.siegeState?.isSiege) {
    for (let wy = 0; wy < rows; wy++) {
      const wk = cellIdx(grid, c.siegeState.wallCol, wy);
      usedPropCells.add(wk);
      grid[wk].surface = "none";
    }
  }
  const low = rows - 1;
  const gate = c.siegeState?.isSiege ? c.props?.find((p) => p.kind === "siege_gate" && p.intact) : undefined;
  if (gate && c.siegeState) {
    [gate.x, gate.y] = [c.siegeState.wallCol, c.siegeState.gateRow];
    grid[cellIdx(grid, gate.x, gate.y)].propId = gate.id;
  }
  // Öllachen auf der Gegnerseite (Raffinerie, Feuermarsch): je ein Feld und zwei seiner Nachbarn, abwechselnd an beiden Flanken.
  const oilRows = rng() < 0.5 ? [2, low - 2, 4, low - 4] : [low - 2, 2, low - 4, 4];
  for (const y of oilRows.slice(0, oilFields)) {
    const x = cols - 4;
    for (const k of [cellIdx(grid, x, y), ...combatNeighbors(grid, x, y).map((nb) => nb.idx).slice(0, 2)]) {
      if (!usedPropCells.has(k)) grid[k].surface = "oil";
    }
  }

  if (c.fortressContext && c.fortressContext.burningRubbleTiles > 0) {
    const edgeCells: ReadonlyArray<{ x: number; y: number }> = [
      { x: 2, y: 0 },
      { x: cols - 3, y: low },
      { x: 2, y: low },
      { x: cols - 3, y: 0 },
    ];
    let placedRubble = 0;
    for (const ec of edgeCells) {
      if (placedRubble >= c.fortressContext.burningRubbleTiles) break;
      const k = cellIdx(grid, ec.x, ec.y);
      if (grid[k].propId != null) continue;
      grid[k].surface = "fire";
      grid[k].ttl = 3;
      placedRubble += 1;
    }
  }
  const siege = c.siegeState?.isSiege ? c.siegeState : null;
  const taken = new Set(usedPropCells);
  // Vor dem Tor bleibt der Weg frei.
  if (siege) for (const x of [siege.wallCol - 1, siege.wallCol - 2]) for (const dy of [-1, 0, 1]) taken.add(cellIdx(grid, x, siege.gateRow + dy));
  placeObstacles(grid, siege ? "road" : c.terrain, rng32((seed ^ 0x0b57ac1e) >>> 0), taken, siege ? siege.wallCol - 2 : cols - 5);
  c.grid = grid;
}

function computeReachableCells(c: Combat, unitIdx: number): CombatReachCell[] {
  if (!c.grid?.length) return [];
  const u = c.units[unitIdx];
  if (!u || u.count <= 0 || u.x == null || u.y == null) return [];
  const maxCost = Math.max(0, u.mp ?? 0);
  if (maxCost <= 0) return [];

  const startIdx = cellIdx(c, u.x, u.y);
  const bestCost = new Map<number, number>([[startIdx, 0]]);
  const queue: Array<{ idx: number; cost: number }> = [{ idx: startIdx, cost: 0 }];

  while (queue.length > 0) {
    // Deterministischer Tie-Break: kleinste Kosten, dann kleinster Zellen-Index
    queue.sort((a, b) => a.cost - b.cost || a.idx - b.idx);
    const cur = queue.shift()!;
    if (cur.cost > (bestCost.get(cur.idx) ?? Infinity)) continue;
    const cx = cur.idx % fieldCols(c);
    const cy = Math.floor(cur.idx / fieldCols(c));
    for (const nb of combatNeighbors(c, cx, cy)) {
      if (isCombatCellBlocked(c, nb.x, nb.y, u)) continue;
      const tile = c.grid[nb.idx];
      const nextCost = cur.cost + tileStepCost(tile.surface);
      if (nextCost > maxCost) continue;
      if (nextCost < (bestCost.get(nb.idx) ?? Infinity)) {
        bestCost.set(nb.idx, nextCost);
        queue.push({ idx: nb.idx, cost: nextCost });
      }
    }
  }

  const res: CombatReachCell[] = [];
  for (const [k, cost] of bestCost.entries()) {
    if (k === startIdx) continue;
    const x = k % fieldCols(c);
    const y = Math.floor(k / fieldCols(c));
    res.push({ x, y, idx: k, cost, hazard: c.grid[k].surface === "fire" });
  }
  res.sort((a, b) => a.idx - b.idx);
  return res;
}

function computeCombatPath(c: Combat, unitIdx: number, tx: number, ty: number): CombatReachCell[] | null {
  if (!c.grid?.length) return null;
  if (!inField(c, tx, ty)) return null;
  const u = c.units[unitIdx];
  if (!u || u.count <= 0 || u.x == null || u.y == null) return null;
  if (u.x === tx && u.y === ty) return [];
  if (isCombatCellBlocked(c, tx, ty, u)) return null;

  const maxCost = Math.max(0, u.mp ?? 0);
  const startIdx = cellIdx(c, u.x, u.y);
  const goalIdx = cellIdx(c, tx, ty);
  const bestCost = new Map<number, number>([[startIdx, 0]]);
  const prev = new Map<number, number>();
  const queue: Array<{ idx: number; cost: number }> = [{ idx: startIdx, cost: 0 }];

  while (queue.length > 0) {
    queue.sort((a, b) => a.cost - b.cost || a.idx - b.idx);
    const cur = queue.shift()!;
    if (cur.cost > (bestCost.get(cur.idx) ?? Infinity)) continue;
    if (cur.idx === goalIdx) break;
    const cx = cur.idx % fieldCols(c);
    const cy = Math.floor(cur.idx / fieldCols(c));
    for (const nb of combatNeighbors(c, cx, cy)) {
      if (isCombatCellBlocked(c, nb.x, nb.y, u)) continue;
      const nextCost = cur.cost + tileStepCost(c.grid[nb.idx].surface);
      if (nextCost > maxCost) continue;
      const known = bestCost.get(nb.idx);
      if (known === undefined || nextCost < known || (nextCost === known && cur.idx < (prev.get(nb.idx) ?? Infinity))) {
        bestCost.set(nb.idx, nextCost);
        prev.set(nb.idx, cur.idx);
        queue.push({ idx: nb.idx, cost: nextCost });
      }
    }
  }

  if (!bestCost.has(goalIdx)) return null;
  const rev: CombatReachCell[] = [];
  let cur = goalIdx;
  while (cur !== startIdx) {
    const x = cur % fieldCols(c);
    const y = Math.floor(cur / fieldCols(c));
    rev.push({ x, y, idx: cur, cost: bestCost.get(cur)!, hazard: c.grid[cur].surface === "fire" });
    const p = prev.get(cur);
    if (p === undefined) return null;
    cur = p;
  }
  rev.reverse();
  return rev;
}

export const APPROACH_SCORE_SPEC = {
  fireHazardPenalty: 200,
  flankBonus: 24,
  knockbackWallBonus: 36,
  knockbackUnitBonus: 32,
  knockbackPropBonus: 34,
  knockbackFireBonus: 28,
  coverBonus: 14,
  oilPenalty: 18,
  stepCostWeight: 4,
} as const;

export interface ApproachCellScore {
  cell: CombatReachCell;
  score: number;
  flank: boolean;
  knockbackKind: "wall" | "unit" | "prop" | "fire" | null;
  cover: boolean;
  oil: boolean;
}

export function scoreApproachCell(
  c: Combat,
  att: Combatant,
  def: Combatant,
  cell: CombatReachCell,
  defHero?: Hero | null,
): ApproachCellScore {
  const startX = att.x;
  const startY = att.y;
  const approachSteps =
    startX != null && startY != null ? cellDistance(cell, { x: startX, y: startY }) : cell.cost;

  let flank = false;
  let knockbackKind: ApproachCellScore["knockbackKind"] = null;
  try {
    att.x = cell.x;
    att.y = cell.y;
    flank = isFlanking(c, att, def, defHero);
    if (
      c.grid &&
      def.x != null &&
      def.y != null &&
      !def.guard &&
      def.unitId !== "automaton" &&
      canMeleeKnockback(c, att, def, false, approachSteps)
    ) {
      const { x: nx, y: ny } = hexStep({ x: def.x, y: def.y }, hexDirection(cell, { x: def.x, y: def.y }));
      if (!inField(c, nx, ny) || isGroundBlocked(c, nx, ny)) {
        knockbackKind = "wall";
      } else if (c.units.some((u) => u !== def && u.count > 0 && u.x === nx && u.y === ny)) {
        knockbackKind = "unit";
      } else {
        const ti = cellIdx(c, nx, ny);
        const targetTile = c.grid[ti];
        const hasProp = Boolean(
          c.props?.some(
            (p) => p.intact && ((targetTile?.propId && p.id === targetTile.propId) || (p.x === nx && p.y === ny)),
          ),
        );
        if (hasProp) {
          knockbackKind = "prop";
        } else if (targetTile?.surface === "fire") {
          knockbackKind = "fire";
        }
      }
    }
  } finally {
    att.x = startX;
    att.y = startY;
  }

  const tile = c.grid?.[cellIdx(c, cell.x, cell.y)];
  const hazard = cell.hazard || tile?.surface === "fire";
  const oil = tile?.surface === "oil";
  const siegeCover = Boolean(
    c.siegeState?.isSiege && !c.siegeState.gateBreached && att.side === 1 && cell.x >= c.siegeState.wallCol,
  );
  const cover = tile?.surface === "steam" || siegeCover;

  let score = -cell.cost * APPROACH_SCORE_SPEC.stepCostWeight;
  if (hazard) score -= APPROACH_SCORE_SPEC.fireHazardPenalty;
  if (flank) score += APPROACH_SCORE_SPEC.flankBonus;
  if (knockbackKind === "wall") score += APPROACH_SCORE_SPEC.knockbackWallBonus;
  else if (knockbackKind === "unit") score += APPROACH_SCORE_SPEC.knockbackUnitBonus;
  else if (knockbackKind === "prop") score += APPROACH_SCORE_SPEC.knockbackPropBonus;
  else if (knockbackKind === "fire") score += APPROACH_SCORE_SPEC.knockbackFireBonus;
  if (cover) score += APPROACH_SCORE_SPEC.coverBonus;
  if (oil) score -= APPROACH_SCORE_SPEC.oilPenalty;

  return { cell, score, flank, knockbackKind, cover, oil };
}

// Gemeinsame Anmarsch-Funktion für preview() === strike() Parität
export function pickApproachCell(
  c: Combat,
  att: Combatant,
  def: Combatant,
  defHero?: Hero | null,
): CombatReachCell | null {
  if (!c.grid || att.x == null || att.y == null || def.x == null || def.y == null) return null;
  if (cellDistance(att, def) === 1) return null;
  const attIdx = c.units.indexOf(att);
  if (attIdx < 0) return null;
  const reach = computeReachableCells(c, attIdx);
  const reachMap = new Map(reach.map((r) => [r.idx, r]));
  const scored: ApproachCellScore[] = [];
  for (const nb of combatNeighbors(c, def.x, def.y)) {
    const cell = reachMap.get(nb.idx);
    if (cell) scored.push(scoreApproachCell(c, att, def, cell, defHero));
  }
  if (!scored.length) return null;
  scored.sort(
    (a, b) =>
      b.score - a.score ||
      Number(a.cell.hazard) - Number(b.cell.hazard) ||
      a.cell.cost - b.cell.cost ||
      a.cell.idx - b.cell.idx,
  );
  return scored[0].cell;
}

function fireStepDamage(g: Game, u: Combatant): number {
  const maxHp = unitHealth(u.unitId, u.upgraded, u.branch);
  let dmg = Math.max(2, Math.min(15, Math.round(maxHp * 0.08)));
  const pIdx = playerIdxForSide(g, u.side);
  if (pIdx != null) {
    const red = getTechBonuses(g, pIdx).surfaceDamageReductionPct;
    if (red > 0) dmg = Math.max(1, Math.round(dmg * (1 - red)));
  }
  return dmg;
}

function applyApproachMove(
  g: Game,
  c: Combat,
  att: Combatant,
  def: Combatant,
): { movedTo: { x: number; y: number } | null; fireDmg: number } {
  const approach = pickApproachCell(c, att, def, heroForSide(g, def.side));
  if (!approach) return { movedTo: null, fireDmg: 0 };
  const attIdx = c.units.indexOf(att);
  const path = computeCombatPath(c, attIdx, approach.x, approach.y);
  if (!path || !path.length) return { movedTo: null, fireDmg: 0 };
  let totalFire = 0;
  for (const step of path) {
    att.x = step.x;
    att.y = step.y;
    if (step.hazard && att.count > 0) {
      const fd = fireStepDamage(g, att);
      applyDamage(att, fd);
      att.burning = Math.max(att.burning ?? 0, 1);
      totalFire += fd;
      if (att.count <= 0) break;
    }
  }
  att.mp = Math.max(0, (att.mp ?? 0) - approach.cost);
  return { movedTo: { x: approach.x, y: approach.y }, fireDmg: totalFire };
}

export function getCombatTile(state: Game, x: number, y: number): CombatGridTile | null {
  if (!state.combat?.grid) return null;
  if (!inField(state.combat, x, y)) return null;
  return state.combat.grid[cellIdx(state.combat, x, y)] ?? null;
}

export function getReachableCells(state: Game, unitIdx?: number): CombatReachCell[] {
  if (state.mode !== "combat" || !state.combat?.grid) return [];
  const c = state.combat;
  const idx = unitIdx ?? (activeUnit(c) ? c.units.indexOf(activeUnit(c)!) : -1);
  if (idx < 0) return [];
  return computeReachableCells(c, idx);
}

export function getCombatPath(state: Game, tx: number, ty: number, unitIdx?: number): CombatReachCell[] | null {
  if (state.mode !== "combat" || !state.combat?.grid) return null;
  const c = state.combat;
  const idx = unitIdx ?? (activeUnit(c) ? c.units.indexOf(activeUnit(c)!) : -1);
  if (idx < 0) return null;
  return computeCombatPath(c, idx, tx, ty);
}

interface CombatPathWalkResult {
  fireDmg: number;
  hazardSteps: number;
  steps: CombatReachCell[];
}

// Single Source of Truth für den Pfadlauf (Feuerschaden, Brand, Verluste, MP-Abzug); mutiert nur die übergebene Kopie
function walkCombatPath(g: Game, att: Combatant, path: CombatReachCell[]): CombatPathWalkResult {
  const lastStep = path[path.length - 1];
  const steps: CombatReachCell[] = [];
  let fireDmg = 0;
  let hazardSteps = 0;
  for (const step of path) {
    att.x = step.x;
    att.y = step.y;
    steps.push({ ...step });
    if (step.hazard && att.count > 0) {
      const fd = fireStepDamage(g, att);
      applyDamage(att, fd);
      att.burning = Math.max(att.burning ?? 0, 1);
      fireDmg += fd;
      hazardSteps += 1;
      if (att.count <= 0) break;
    }
  }
  att.mp = Math.max(0, (att.mp ?? 0) - lastStep.cost);
  return { fireDmg, hazardSteps, steps };
}

// Kampfende bei Totalverlust nach dem Pfadlauf (identisch für Zug und Vorschau)
function settleCombatWalkLoss(g: Game, c: Combat, att: Combatant): "lose" | null {
  if (att.count > 0) return null;
  att.acted = true;
  if (!living(c, 0)) {
    finishCombat(g, "lose");
    return "lose";
  }
  advance(c, g.seed, g);
  return null;
}

export interface CombatMovePreview {
  actorIdx: number;
  from: { x: number; y: number };
  to: { x: number; y: number };
  path: CombatReachCell[];
  cost: number;
  mpBefore: number;
  mpAfter: number;
  hazardSteps: number;
  hazardDmg: number;
  unitLosses: number;
  survivingCount: number;
  fatal: boolean;
  appliesBurning: boolean;
  destinationSurface: CombatGridTile["surface"];
  /** Deckung am Zielfeld: ID einer intakten Requisite auf dem Feld, sonst null (CombatGridTile kennt kein eigenes cover-Feld). */
  destinationCover: CombatGridTile["propId"];
  siegeCoverReduction: number;
  adjacentEnemies: number;
  rangedEngaged: boolean;
  endsCombat: "lose" | null;
  summaryDe: string;
}

export function combatMovePreview(state: Game, tx: number, ty: number, unitIdx?: number): CombatMovePreview | null {
  if (state.mode !== "combat" || !state.combat?.grid) return null;
  const c0 = state.combat;
  let actorIdx: number;
  if (unitIdx === undefined) {
    const a0 = activeUnit(c0);
    if (!a0 || a0.side !== 0) return null;
    actorIdx = c0.units.indexOf(a0);
  } else {
    actorIdx = unitIdx;
  }
  const u0 = c0.units[actorIdx];
  if (!u0 || u0.count <= 0 || u0.x == null || u0.y == null) return null;
  const path = computeCombatPath(c0, actorIdx, tx, ty);
  if (!path || path.length === 0) return null;

  const g = cloneGame(state);
  const c = g.combat!;
  const att = c.units[actorIdx];
  const countBefore = att.count;
  const mpBefore = att.mp ?? 0;
  const burningBefore = att.burning ?? 0;
  const walk = walkCombatPath(g, att, path);
  const to = { x: att.x!, y: att.y! };
  const survivingCount = att.count;
  const mpAfter = att.mp ?? 0;
  const fatal = survivingCount <= 0;
  const appliesBurning = (att.burning ?? 0) > burningBefore;
  const unitLosses = countBefore - survivingCount;
  const endsCombat = att.side === 0 ? settleCombatWalkLoss(g, c, att) : null;

  const tile = c.grid?.[cellIdx(c, to.x, to.y)];
  const coverProp = tile?.propId ? c.props?.find((p) => p.id === tile.propId && p.intact) : undefined;
  const destinationCover: CombatGridTile["propId"] = coverProp ? coverProp.id : null;
  const destinationSurface: CombatGridTile["surface"] = tile?.surface ?? "none";
  const isRanged = Boolean(UNITS[att.unitId].ranged);
  const probe: Combatant = { ...att, x: to.x, y: to.y };
  const siegeCoverReduction = getSiegeCoverReduction(c, probe, isRanged);
  let adjacentEnemies = 0;
  if (!fatal) {
    for (const n of combatNeighbors(c, to.x, to.y)) {
      if (c.units.some((o) => o.side !== att.side && o.count > 0 && o.x === n.x && o.y === n.y)) adjacentEnemies += 1;
    }
  }
  const rangedEngaged = isRanged && adjacentEnemies > 0;

  const name = UNITS[att.unitId].name;
  const parts: string[] = [`${name}: (${u0.x},${u0.y}) nach (${to.x},${to.y}), Kosten ${walk.steps[walk.steps.length - 1].cost} BP, Rest ${mpAfter} BP`];
  if (walk.hazardSteps > 0) parts.push(`Feuer ${walk.hazardSteps}× −${walk.fireDmg} LP, ${unitLosses} Verluste`);
  if (fatal) parts.push(endsCombat === "lose" ? "Stapel vernichtet, Niederlage" : "Stapel vernichtet");
  else {
    if (adjacentEnemies > 0) parts.push(`${adjacentEnemies} Gegner angrenzend`);
    if (rangedEngaged) parts.push("Fernkampf gebunden");
    if (destinationCover) parts.push("Deckung");
  }

  return {
    actorIdx,
    from: { x: u0.x, y: u0.y },
    to,
    path: walk.steps,
    cost: path[path.length - 1].cost,
    mpBefore,
    mpAfter,
    hazardSteps: walk.hazardSteps,
    hazardDmg: walk.fireDmg,
    unitLosses,
    survivingCount,
    fatal,
    appliesBurning,
    destinationSurface,
    destinationCover,
    siegeCoverReduction,
    adjacentEnemies,
    rangedEngaged,
    endsCombat,
    summaryDe: parts.join("; ") + ".",
  };
}

export function moveCombatUnit(state: Game, tx: number, ty: number): Game {
  if (state.mode !== "combat" || !state.combat?.grid) return state;
  const att0 = activeUnit(state.combat);
  if (!att0 || att0.side !== 0) return noted(state, "Jetzt zieht der Gegner.");
  const attIdx = state.combat.units.indexOf(att0);
  const path = computeCombatPath(state.combat, attIdx, tx, ty);
  if (!path || path.length === 0) return noted(state, "Feld nicht erreichbar.");

  const g = cloneGame(state);
  const c = g.combat!;
  const att = c.units[attIdx];
  const { fireDmg } = walkCombatPath(g, att, path);
  pushCombatLog(c, `${UNITS[att.unitId].name} zieht nach (${att.x},${att.y})${fireDmg > 0 ? ` (Feuer −${fireDmg} LP)` : ""}.`);
  settleCombatWalkLoss(g, c, att);
  return g;
}

// Deterministische Geländekettenreaktion (max. 3 Stufen, max. 12 Kacheln, Visited-Set)
export function resolveSurfaceChain(
  g: Game,
  c: Combat,
  startIdx: number,
  trigger: "fire" | "water" | "lightning" | "physical",
  actorSide: Side = 0,
): SurfaceChainResult {
  const result: SurfaceChainResult = {
    affectedIndices: [],
    chainDepth: 0,
    totalDamageByUnit: {},
    ignitedProps: [],
  };
  if (!c.grid || startIdx < 0 || startIdx >= c.grid.length) return result;

  const actorPlayerIdx = playerIdxForSide(g, actorSide);
  const actorTech = actorPlayerIdx != null ? getTechBonuses(g, actorPlayerIdx) : null;
  const fireTtl = Math.min(3, 2 + (actorTech?.fireExtraTtl ?? 0));

  const visited = new Set<number>();
  const queue: Array<{ idx: number; depth: number; kind: "fire" | "water" | "lightning" | "physical" }> = [
    { idx: startIdx, depth: 0, kind: trigger },
  ];

  const damageUnitOnTile = (tileIdx: number, baseDmg: number, status?: "burn" | "exposed" | "clear_burn") => {
    const tx = tileIdx % fieldCols(c);
    const ty = Math.floor(tileIdx / fieldCols(c));
    for (let ui = 0; ui < c.units.length; ui++) {
      const u = c.units[ui];
      if (u.count <= 0 || u.x !== tx || u.y !== ty) continue;
      if (status === "clear_burn") {
        u.burning = 0;
        continue;
      }
      let dmg = baseDmg;
      const uPlayerIdx = playerIdxForSide(g, u.side);
      if (uPlayerIdx != null) {
        const red = getTechBonuses(g, uPlayerIdx).surfaceDamageReductionPct;
        if (red > 0) dmg = Math.max(1, Math.round(dmg * (1 - red)));
      }
      if (dmg > 0) {
        applyDamage(u, dmg);
        result.totalDamageByUnit[ui] = (result.totalDamageByUnit[ui] ?? 0) + dmg;
      }
      if (status === "burn") igniteStack(u, Math.min(3, 2 + (actorTech?.fireExtraTtl ?? 0)));
      if (status === "exposed" && u.count > 0) {
        c.exposed = ui;
      }
    }
  };

  while (queue.length > 0 && visited.size < MAX_GRID_CHAIN_CELLS) {
    // Deterministisch: nach Tiefe, dann aufsteigendem Zellen-Index
    queue.sort((a, b) => a.depth - b.depth || a.idx - b.idx);
    const cur = queue.shift()!;
    if (visited.has(cur.idx)) continue;
    if (cur.depth >= MAX_GRID_CHAIN_DEPTH) continue;

    const tile = c.grid[cur.idx];
    visited.add(cur.idx);
    result.affectedIndices.push(cur.idx);
    result.chainDepth = Math.max(result.chainDepth, cur.depth + 1);

    const cx = cur.idx % fieldCols(c);
    const cy = Math.floor(cur.idx / fieldCols(c));
    const prop = tile.propId ? c.props?.find((p) => p.id === tile.propId && p.intact) : undefined;

    if (cur.kind === "fire") {
      if (tile.surface === "ash") continue; // Ausgebrannte Asche entzündet sich nie wieder
      const wasOil = tile.surface === "oil" || prop?.kind === "oil_barrel";
      const wasGrass = tile.surface === "grass";
      if (prop && prop.kind === "oil_barrel") {
        prop.intact = false;
        tile.propId = null;
        result.ignitedProps.push(prop.id);
      }
      if (wasOil || wasGrass || cur.depth === 0) {
        tile.surface = "fire";
        tile.ttl = fireTtl;
        if (wasGrass) tile.wasGrass = true;
        if (wasOil) {
          let blastDmg = 18;
          if (actorTech?.catalystAvailable && !catalystSpent(c, actorSide) && prop) {
            spendCatalyst(g, c, actorSide);
            blastDmg = Math.round(blastDmg * 1.2);
          }
          damageUnitOnTile(cur.idx, blastDmg, "burn");
          if (cur.depth + 1 < MAX_GRID_CHAIN_DEPTH) {
            for (const nb of combatNeighbors(c, cx, cy)) {
              if (visited.has(nb.idx)) continue;
              const nt = c.grid[nb.idx];
              const np = nt.propId ? c.props?.find((p) => p.id === nt.propId && p.intact) : undefined;
              if (nt.surface === "oil" || np?.kind === "oil_barrel" || nt.surface === "grass") {
                queue.push({ idx: nb.idx, depth: cur.depth + 1, kind: "fire" });
              }
            }
          }
        } else if (wasGrass) {
          damageUnitOnTile(cur.idx, 6, "burn");
        }
      }
    } else if (cur.kind === "water") {
      if (prop && prop.kind === "water_cask") {
        prop.intact = false;
        tile.propId = null;
        result.ignitedProps.push(prop.id);
      }
      tile.surface = tile.surface === "fire" ? "steam" : "water";
      tile.ttl = tile.surface === "steam" ? 2 : 3;
      tile.wasGrass = false;
      damageUnitOnTile(cur.idx, 0, "clear_burn");
      if (cur.depth === 0) {
        for (const nb of combatNeighbors(c, cx, cy)) {
          if (visited.has(nb.idx)) continue;
          const nt = c.grid[nb.idx];
          const np = nt.propId ? c.props?.find((p) => p.id === nt.propId && p.intact) : undefined;
          if (np?.kind === "crumbling_pillar") continue;
          queue.push({ idx: nb.idx, depth: 1, kind: "water" });
        }
      }
    } else if (cur.kind === "lightning") {
      if (prop && prop.kind === "rune_pylon") {
        prop.intact = false;
        tile.propId = null;
        result.ignitedProps.push(prop.id);
      }
      const isWet = tile.surface === "water" || tile.surface === "electrified";
      if (isWet || cur.depth === 0) {
        if (isWet) {
          tile.surface = "electrified";
          tile.ttl = 1;
        }
        const actorHero = heroForSide(g, actorSide);
        const coilBonus = heroHasCore(actorHero, "archon_coil") ? 1.15 : 1;
        const shockMult = isWet ? (actorTech && actorTech.chainLightningExtraHop > 0 ? 1.4 : 1.35) : 1;
        const dmg = Math.round(14 * shockMult * coilBonus);
        damageUnitOnTile(cur.idx, dmg);
        if (cur.depth + 1 < MAX_GRID_CHAIN_DEPTH) {
          for (const nb of combatNeighbors(c, cx, cy)) {
            if (visited.has(nb.idx)) continue;
            const nt = c.grid[nb.idx];
            if (nt.surface === "water") {
              queue.push({ idx: nb.idx, depth: cur.depth + 1, kind: "lightning" });
            }
          }
        }
      }
    } else if (cur.kind === "physical") {
      if (prop && prop.kind === "crumbling_pillar") {
        prop.intact = false;
        tile.propId = null;
        result.ignitedProps.push(prop.id);
        tile.surface = "rubble";
        tile.ttl = 99;
        for (const nb of combatNeighbors(c, cx, cy)) {
          damageUnitOnTile(nb.idx, 10, "exposed");
        }
      }
    }
  }

  return result;
}

function tickCombatGridRound(c: Combat) {
  if (!c.grid?.length) return;
  // Schritt 1: Aktive Feuerfelder mit ttl >= 2 entzünden direkt angrenzendes trockenes Gras (ohne weitere Kette)
  const toIgnite: number[] = [];
  for (let i = 0; i < c.grid.length; i++) {
    const t = c.grid[i];
    if (t.surface === "fire" && t.ttl >= 2) {
      for (const nb of combatNeighbors(c, t.x, t.y)) {
        if (c.grid[nb.idx].surface === "grass") toIgnite.push(nb.idx);
      }
    }
  }
  for (const idx of new Set(toIgnite)) {
    c.grid[idx].surface = "fire";
    c.grid[idx].ttl = 1;
    c.grid[idx].wasGrass = true;
  }
  // Schritt 2: TTL herunterzählen; ausgebranntes Gras wird zu nicht-entzündbarer Asche ("ash")
  for (const t of c.grid) {
    if (t.surface === "none" || t.surface === "grass" || t.surface === "ash" || t.surface === "rubble") continue;
    if (t.ttl > 0) t.ttl -= 1;
    if (t.ttl <= 0) {
      if (t.surface === "fire" && t.wasGrass) {
        t.surface = "ash";
        t.wasGrass = false;
      } else {
        t.surface = "none";
      }
      t.ttl = 0;
    }
  }
}


/* ── Pass 15: Total-War Basisbau, Edikte, Steuern, Öffentliche Ordnung, Handelsrouten & Dynamischer Markt ── */

function blankMarketUsage(): Record<MarketGood, number> {
  return { wood: 0, ore: 0, crystal: 0, gems: 0 };
}

function clampMarketIndex(v: number): number {
  const clamped = Math.max(MARKET_MIN_INDEX, Math.min(MARKET_MAX_INDEX, v));
  return Math.round(clamped * 100) / 100;
}

function defaultTownEconomy(): TownEconomy {
  return {
    slots: Array.from({ length: FORTRESS_SLOT_COUNT }, () => null),
    tax: "normal",
    order: 25,
    edict: "none",
    edictCooldownUntilDay: 0,
    rebelCooldown: 0,
    bankruptPaused: false,
  };
}

function ensureTownEconomy(town: Town): TownEconomy {
  if (!town.economy) {
    town.economy = defaultTownEconomy();
  }
  if (!Array.isArray(town.economy.slots) || town.economy.slots.length !== FORTRESS_SLOT_COUNT) {
    const prev = Array.isArray(town.economy.slots) ? town.economy.slots : [];
    town.economy.slots = Array.from({ length: FORTRESS_SLOT_COUNT }, (_, i) => prev[i] ?? null);
  }
  return town.economy;
}

function ensureMarketState(g: Game): DynamicMarketState {
  if (!g.marketState) {
    g.marketState = {
      priceIndex: { wood: 1, ore: 1, crystal: 1, gems: 1 },
      prevPriceIndex: { wood: 1, ore: 1, crystal: 1, gems: 1 },
      dailyUsed: [blankMarketUsage(), blankMarketUsage()],
    };
  }
  return g.marketState;
}

function ensureTradeDiplomacy(g: Game): TradeDiplomacyState {
  if (!g.tradeDiplomacy) {
    g.tradeDiplomacy = {
      tradePact: Boolean(g.coop),
      embargoedBy: [false, false],
      breachPenaltyUntilDay: [0, 0],
    };
  }
  return g.tradeDiplomacy;
}

export function getTownEconomy(g: Game, townId: number): TownEconomy {
  const town = g.towns.find((t) => t.id === townId);
  if (!town || !town.economy) return defaultTownEconomy();
  return {
    ...town.economy,
    slots: town.economy.slots.map((s) =>
      s ? { ...s, building: s.building ? { ...s.building, paidCost: { ...s.building.paidCost } } : null } : null
    ),
  };
}

/** Wochenwuchs einer Truppe. Mit Volksheer kommt immer wenigstens einer mehr als ohne, auch wenn das Abrunden ihn schlucken würde. */
function weekGrowth(g: Game, town: Town, mul: number, grow: (mul: number) => number): number {
  const all = grow(mul);
  return town.owner != null && hasCreed(g.players[town.owner], "war", 1) ? Math.max(all, grow(Math.max(0.25, mul - CREED_FX.growthPct / 100)) + 1) : all;
}

export function getTownEconomySummary(g: Game, townId: number): TownEconomySummary {
  const town = g.towns.find((t) => t.id === townId);
  const eco = town?.economy ?? defaultTownEconomy();
  const taxDef = TAX_TIERS[eco.tax] ?? TAX_TIERS.normal;
  const edictDef = PROVINCE_EDICTS[eco.edict] ?? PROVINCE_EDICTS.none;

  const grown = branchFx(town);
  let slotGoldPerDay = grown.goldPerDay;
  let slotOrePerDay = grown.ore;
  let slotCrystalPerDay = edictDef.crystalPerDay;
  let slotGemsEvery3Days = 0;
  let upkeepGoldPerDay = edictDef.upkeepGold;
  let slotOrderPerDay = grown.orderPerDay;
  let forgeDiscountPct = 0;
  let extraTradeRoutes = 0;
  let manaRegenPerDay = grown.mana;
  let garrisonStrengthPct = grown.garrisonPct;
  let raidReductionPct = 0;
  let tradeYieldPct = edictDef.tradeYieldPct + grown.tradeYieldPct;
  let marketSpreadReductionPct = 0;
  let activeBuildSlot: number | null = null;

  for (let i = 0; i < FORTRESS_SLOT_COUNT; i++) {
    const slot = eco.slots[i];
    if (!slot) continue;
    if (slot.building) activeBuildSlot = i;
    if (slot.tier >= 1) {
      const tDef = BUILDING_CHAINS[slot.chain].tiers[slot.tier as BuildingTier];
      upkeepGoldPerDay += tDef.upkeepGold;
      const ef = tDef.effects;
      slotGoldPerDay += ef.goldPerDay ?? 0;
      slotOrePerDay += ef.orePerDay ?? 0;
      slotCrystalPerDay += ef.crystalPerDay ?? 0;
      slotGemsEvery3Days += ef.gemsEvery3Days ?? 0;
      slotOrderPerDay += ef.orderPerDay ?? 0;
      forgeDiscountPct += ef.forgeDiscountPct ?? 0;
      extraTradeRoutes += ef.extraTradeRoutes ?? 0;
      manaRegenPerDay += ef.manaRegenPerDay ?? 0;
      garrisonStrengthPct += ef.garrisonStrengthPct ?? 0;
      raidReductionPct += ef.raidReductionPct ?? 0;
      tradeYieldPct += ef.tradeYieldPct ?? 0;
      marketSpreadReductionPct += ef.marketSpreadReductionPct ?? 0;
    }
  }

  if (hasExpeditionOath(g, "iron_tithe") && upkeepGoldPerDay > 0) {
    upkeepGoldPerDay = Math.round(upkeepGoldPerDay * 1.3);
  }
  const owner = town && (town.owner === 0 || town.owner === 1) ? g.players[town.owner] : null;
  const hasWarCommissar = Boolean(owner && partiesOf(owner).some((h) => h.keystones?.includes("war_commissar")));
  if (hasWarCommissar && upkeepGoldPerDay > 0) {
    upkeepGoldPerDay = Math.round(upkeepGoldPerDay * 0.85);
  }
  const order = Math.max(-100, Math.min(100, eco.order));
  const orderBand: TownEconomySummary["orderBand"] =
    order >= 50 ? "stable" : order >= -24 ? "neutral" : order >= -74 ? "unrest" : "revolt";

  const orderTaxDelta = orderBand === "revolt" ? -0.4 : orderBand === "unrest" ? -0.2 : 0;
  const orderGrowthPct = orderBand === "stable" ? 10 : orderBand === "unrest" ? -15 : orderBand === "revolt" ? -20 : 0;
  const orderTradePct = orderBand === "stable" ? 5 : 0;

  const taxGoldMul = Math.max(0.2, Math.round((taxDef.goldMul + orderTaxDelta + edictDef.taxGoldMulDelta + grown.taxMul) * 100) / 100);
  const dailyOrderDelta = taxDef.orderPerDay + edictDef.orderPerDay + slotOrderPerDay + (town && supplied(g, town) ? CARAVAN_ORDER : 0);
  const growthPct = taxDef.growthPct + edictDef.growthPct + orderGrowthPct + grown.growthPct + (town?.owner != null && hasCreed(g.players[town.owner], "war", 1) ? CREED_FX.growthPct : 0);
  const maxTradeRoutes = Math.min(MAX_ROUTES_PER_TOWN, 1 + extraTradeRoutes);

  return {
    townId,
    tax: eco.tax,
    order,
    orderBand,
    dailyOrderDelta,
    edict: eco.edict,
    edictCooldownDaysLeft: Math.max(0, eco.edictCooldownUntilDay - g.day),
    rebelCooldown: eco.rebelCooldown,
    bankruptPaused: Boolean(eco.bankruptPaused),
    taxGoldMul,
    growthPct,
    slotGoldPerDay,
    slotOrePerDay,
    slotCrystalPerDay,
    slotGemsEvery3Days,
    upkeepGoldPerDay,
    forgeDiscountPct,
    recruitDiscountPct: recruitDiscountOf(town),
    extraTradeRoutes,
    maxTradeRoutes,
    manaRegenPerDay,
    garrisonStrengthPct,
    garrisonDefBonus: edictDef.garrisonDefBonus,
    raidReductionPct,
    tradeYieldPct: tradeYieldPct + orderTradePct + (hasWarCommissar ? 25 : 0),
    marketSpreadReductionPct,
    activeBuildSlot,
  };
}

export const SLOT_BUILD_PREVIEW_SPEC = {
  maxSlots: FORTRESS_SLOT_COUNT,
  maxConcurrentBuilds: 1,
  maxTier: 3 as BuildingTier,
  cancelRefundRatio: 0.5,
  cancelRefundPct: 50,
  demolishRefundPct: 0,
} as const;

export type SlotBuildPreviewStatus =
  | "ready"
  | "bankrupt_paused"
  | "build_in_progress"
  | "duplicate_chain"
  | "wrong_chain"
  | "max_tier"
  | "cannot_afford";

export interface SlotBuildPreviewResult {
  allowed: boolean;
  status: SlotBuildPreviewStatus;
  reasonDe: string | null;
  townId: number;
  townName: string;
  slotIndex: number;
  chain: ChainId;
  chainName: string;
  isUpgrade: boolean;
  prevTier: 0 | BuildingTier;
  targetTier: BuildingTier | null;
  targetName: string | null;
  buildDays: number;
  completionDay: number | null;
  cost: Partial<Record<ResKey, number>>;
  missingResources: Partial<Record<ResKey, number>>;
  upkeepGoldDelta: number;
  resourcesBefore: Record<ResKey, number>;
  resourcesAfter: Record<ResKey, number>;
  activeBuildSlot: number | null;
  summaryDe: string;
}

export type CancelSlotBuildPreviewStatus = "ready" | "no_active_build";

export interface CancelSlotBuildPreviewResult {
  allowed: boolean;
  status: CancelSlotBuildPreviewStatus;
  reasonDe: string | null;
  townId: number;
  townName: string;
  slotIndex: number;
  chain: ChainId | null;
  chainName: string | null;
  prevTier: 0 | BuildingTier;
  targetTier: BuildingTier | null;
  targetName: string | null;
  daysLeft: number;
  totalBuildDays: number;
  daysInvested: number;
  refund: Partial<Record<ResKey, number>>;
  refundPct: number;
  slotCleared: boolean;
  resourcesBefore: Record<ResKey, number>;
  resourcesAfter: Record<ResKey, number>;
  summaryDe: string;
}

export type DemolishSlotPreviewStatus = "ready" | "empty_slot";

export interface DemolishSlotPreviewResult {
  allowed: boolean;
  status: DemolishSlotPreviewStatus;
  reasonDe: string | null;
  townId: number;
  townName: string;
  slotIndex: number;
  chain: ChainId | null;
  chainName: string | null;
  tier: 0 | BuildingTier;
  hadActiveBuild: boolean;
  activeTargetTier: BuildingTier | null;
  upkeepGoldDelta: number;
  refundPct: number;
  summaryDe: string;
}

const SLOT_BUILD_BANKRUPT_NOTE = "Bau-Stopp wegen erschöpfter Schatzkammer.";
const SLOT_BUILD_IN_PROGRESS_NOTE =
  "In dieser Festung läuft bereits ein Bauprojekt (max. " + SLOT_BUILD_PREVIEW_SPEC.maxConcurrentBuilds + " gleichzeitig).";
const slotBuildDuplicateChainNote = (chainName: string) => chainName + " steht bereits in dieser Festung.";
const SLOT_BUILD_WRONG_CHAIN_NOTE = "Auf diesem Bauplatz steht ein anderes Gebäude.";
const SLOT_BUILD_MAX_TIER_NOTE = "Höchste Ausbaustufe (" + SLOT_BUILD_PREVIEW_SPEC.maxTier + ") bereits erreicht.";
const SLOT_BUILD_CANNOT_AFFORD_NOTE = "Ressourcen reichen für diesen Ausbau nicht.";
const SLOT_CANCEL_NO_ACTIVE_NOTE = "Auf diesem Bauplatz wird nicht gebaut.";
const SLOT_DEMOLISH_EMPTY_NOTE = "Dieser Bauplatz ist bereits leer.";

function cloneOwnedTownEco(state: Game, townId: number, slotIndex?: number): { g: Game; town: Town; eco: TownEconomy } | null {
  if (state.winner != null) return null;
  if (slotIndex != null && (!Number.isInteger(slotIndex) || slotIndex < 0 || slotIndex >= SLOT_BUILD_PREVIEW_SPEC.maxSlots)) return null;
  const g = cloneGame(state);
  const town = g.towns.find((t) => t.id === townId);
  if (!town || town.owner !== g.turn) return null;
  return { g, town, eco: ensureTownEconomy(town) };
}

export function startSlotBuild(state: Game, townId: number, slotIndex: number, chain: ChainId): Game {
  if (!CHAIN_IDS.includes(chain)) return state;
  const ctx = cloneOwnedTownEco(state, townId, slotIndex);
  if (!ctx) return state;
  const { g, town, eco } = ctx;
  if (eco.bankruptPaused) {
    g.note = SLOT_BUILD_BANKRUPT_NOTE;
    return g;
  }
  if (eco.slots.some((s) => s?.building != null)) {
    g.note = SLOT_BUILD_IN_PROGRESS_NOTE;
    return g;
  }
  const existing = eco.slots[slotIndex];
  let targetTier: BuildingTier = 1;
  let prevTier: 0 | BuildingTier = 0;
  if (!existing) {
    if (eco.slots.some((s, i) => i !== slotIndex && s?.chain === chain)) {
      g.note = slotBuildDuplicateChainNote(BUILDING_CHAINS[chain].name);
      return g;
    }
    targetTier = 1;
    prevTier = 0;
  } else {
    if (existing.chain !== chain) {
      g.note = SLOT_BUILD_WRONG_CHAIN_NOTE;
      return g;
    }
    if (existing.tier >= SLOT_BUILD_PREVIEW_SPEC.maxTier) {
      g.note = SLOT_BUILD_MAX_TIER_NOTE;
      return g;
    }
    prevTier = existing.tier;
    targetTier = (existing.tier + 1) as BuildingTier;
  }
  const tierDef = BUILDING_CHAINS[chain].tiers[targetTier];
  const res = g.players[g.turn].resources;
  if (!canPay(res, tierDef.cost)) {
    g.note = SLOT_BUILD_CANNOT_AFFORD_NOTE;
    return g;
  }
  pay(res, tierDef.cost);
  eco.slots[slotIndex] = {
    chain,
    tier: prevTier,
    building: {
      targetTier,
      daysLeft: tierDef.buildDays,
      paidCost: { ...tierDef.cost },
    },
  };
  pushLog(g, `${town.name}: Bau von ${tierDef.name} (Stufe ${targetTier}, ${tierDef.buildDays} ${tierDef.buildDays === 1 ? "Tag" : "Tage"}) begonnen.`);
  return g;
}

/** Deterministische, pure Vorschau für startSlotBuild(state, townId, slotIndex, chain) in der 3D-Festung. Single Source of Truth: simuliert startSlotBuild() auf einer Kopie und garantiert 100 % Parität (slotBuildPreview() === startSlotBuild()). */
export function slotBuildPreview(
  state: Game,
  townId: number,
  slotIndex: number,
  chain: ChainId,
): SlotBuildPreviewResult | null {
  if (state.winner != null) return null;
  if (!CHAIN_IDS.includes(chain)) return null;
  if (!Number.isInteger(slotIndex) || slotIndex < 0 || slotIndex >= SLOT_BUILD_PREVIEW_SPEC.maxSlots) return null;
  const town = state.towns.find((t) => t.id === townId);
  if (!town || town.owner !== state.turn) return null;

  const eco = getTownEconomy(state, townId);
  const chainDef = BUILDING_CHAINS[chain];
  const existing = eco.slots[slotIndex] ?? null;
  const activeBuildSlot = eco.slots.findIndex((s) => s?.building != null);
  const activeSlotIdx = activeBuildSlot >= 0 ? activeBuildSlot : null;
  const res = state.players[state.turn].resources;
  const resourcesBefore: Record<ResKey, number> = { ...res };

  const isSameChainExisting = existing !== null && existing.chain === chain;
  const prevTier: 0 | BuildingTier = isSameChainExisting ? existing.tier : 0;
  const isUpgrade = isSameChainExisting && existing.tier >= 1;
  const nextTier: BuildingTier | null =
    !existing
      ? 1
      : isSameChainExisting && existing.tier < SLOT_BUILD_PREVIEW_SPEC.maxTier
        ? ((existing.tier + 1) as BuildingTier)
        : null;
  const tierDef = nextTier !== null ? chainDef.tiers[nextTier] : null;
  const cost: Partial<Record<ResKey, number>> = tierDef ? { ...tierDef.cost } : {};
  const missingResources: Partial<Record<ResKey, number>> = {};
  if (tierDef) {
    for (const [k, rawNeed] of Object.entries(tierDef.cost) as Array<[ResKey, number | undefined]>) {
      const need = rawNeed ?? 0;
      if (need > res[k]) missingResources[k] = need - res[k];
    }
  }
  const prevUpkeep = prevTier !== 0 ? chainDef.tiers[prevTier].upkeepGold : 0;
  const upkeepGoldDelta = tierDef ? tierDef.upkeepGold - prevUpkeep : 0;
  const buildDays = tierDef ? tierDef.buildDays : 0;
  const completionDay = tierDef ? state.day + buildDays : null;

  const blocked = (status: SlotBuildPreviewStatus, reasonDe: string, summaryDe: string): SlotBuildPreviewResult => ({
    allowed: false,
    status,
    reasonDe,
    townId: town.id,
    townName: town.name,
    slotIndex,
    chain,
    chainName: chainDef.name,
    isUpgrade,
    prevTier,
    targetTier: nextTier,
    targetName: tierDef?.name ?? null,
    buildDays,
    completionDay,
    cost,
    missingResources,
    upkeepGoldDelta,
    resourcesBefore,
    resourcesAfter: { ...resourcesBefore },
    activeBuildSlot: activeSlotIdx,
    summaryDe,
  });

  if (eco.bankruptPaused) {
    return blocked("bankrupt_paused", SLOT_BUILD_BANKRUPT_NOTE, town.name + ": Bau-Stopp (Schatzkammer erschöpft).");
  }
  if (activeSlotIdx !== null) {
    return blocked("build_in_progress", SLOT_BUILD_IN_PROGRESS_NOTE, town.name + ": Bauprojekt läuft bereits.");
  }
  if (!existing) {
    if (eco.slots.some((s, i) => i !== slotIndex && s?.chain === chain)) {
      const reasonDe = slotBuildDuplicateChainNote(chainDef.name);
      return blocked("duplicate_chain", reasonDe, chainDef.name + ": Bereits in dieser Festung errichtet.");
    }
  } else {
    if (existing.chain !== chain) {
      return blocked("wrong_chain", SLOT_BUILD_WRONG_CHAIN_NOTE, "Bauplatz " + (slotIndex + 1) + ": Mit anderem Gebäude belegt.");
    }
    if (existing.tier >= SLOT_BUILD_PREVIEW_SPEC.maxTier) {
      return blocked("max_tier", SLOT_BUILD_MAX_TIER_NOTE, chainDef.name + ": Maximale Stufe T" + SLOT_BUILD_PREVIEW_SPEC.maxTier + " erreicht.");
    }
  }
  if (!tierDef || !canPay(res, tierDef.cost)) {
    return blocked("cannot_afford", SLOT_BUILD_CANNOT_AFFORD_NOTE, (tierDef?.name ?? chainDef.name) + ": Ressourcen reichen nicht.");
  }

  const after = startSlotBuild(state, townId, slotIndex, chain);
  const afterEco = getTownEconomy(after, townId);
  const startedSlot = afterEco.slots[slotIndex];
  const actualBuildDays = startedSlot?.building?.daysLeft ?? buildDays;
  const actualTargetTier = startedSlot?.building?.targetTier ?? nextTier!;
  const actualTierDef = chainDef.tiers[actualTargetTier];

  return {
    allowed: true,
    status: "ready",
    reasonDe: null,
    townId: town.id,
    townName: town.name,
    slotIndex,
    chain,
    chainName: chainDef.name,
    isUpgrade,
    prevTier,
    targetTier: actualTargetTier,
    targetName: actualTierDef.name,
    buildDays: actualBuildDays,
    completionDay: state.day + actualBuildDays,
    cost,
    missingResources: {},
    upkeepGoldDelta,
    resourcesBefore,
    resourcesAfter: { ...after.players[state.turn].resources },
    activeBuildSlot: slotIndex,
    summaryDe:
      town.name +
      ": " +
      actualTierDef.name +
      " (T" +
      actualTargetTier +
      ", " +
      actualBuildDays +
      " " +
      (actualBuildDays === 1 ? "Tag" : "Tage") +
      ", fertig Tag " +
      (state.day + actualBuildDays) +
      ").",
  };
}

export function cancelSlotBuild(state: Game, townId: number, slotIndex: number): Game {
  const ctx = cloneOwnedTownEco(state, townId, slotIndex);
  if (!ctx) return state;
  const { g, town, eco } = ctx;
  const slot = eco.slots[slotIndex];
  if (!slot || !slot.building) return state;
  const res = g.players[g.turn].resources;
  const paid = slot.building.paidCost;
  for (const k of Object.keys(paid) as ResKey[]) {
    const refund = Math.floor((paid[k] ?? 0) * SLOT_BUILD_PREVIEW_SPEC.cancelRefundRatio);
    if (refund > 0) res[k] += refund;
  }
  const targetName = BUILDING_CHAINS[slot.chain].tiers[slot.building.targetTier].name;
  if (slot.tier === 0) {
    eco.slots[slotIndex] = null;
  } else {
    slot.building = null;
  }
  pushLog(g, `${town.name}: Bau von ${targetName} abgebrochen (${SLOT_BUILD_PREVIEW_SPEC.cancelRefundPct} % Erstattung).`);
  return g;
}

/** Deterministische, pure Vorschau für cancelSlotBuild(state, townId, slotIndex). Garantiert 100 % Parität zu cancelSlotBuild() inkl. 50-%-Rückerstattung und Slot-Freigabe. */
export function cancelSlotBuildPreview(
  state: Game,
  townId: number,
  slotIndex: number,
): CancelSlotBuildPreviewResult | null {
  if (state.winner != null) return null;
  if (!Number.isInteger(slotIndex) || slotIndex < 0 || slotIndex >= SLOT_BUILD_PREVIEW_SPEC.maxSlots) return null;
  const town = state.towns.find((t) => t.id === townId);
  if (!town || town.owner !== state.turn) return null;

  const eco = getTownEconomy(state, townId);
  const slot = eco.slots[slotIndex] ?? null;
  const resourcesBefore: Record<ResKey, number> = { ...state.players[state.turn].resources };

  if (!slot || !slot.building) {
    return {
      allowed: false,
      status: "no_active_build",
      reasonDe: SLOT_CANCEL_NO_ACTIVE_NOTE,
      townId: town.id,
      townName: town.name,
      slotIndex,
      chain: slot?.chain ?? null,
      chainName: slot ? BUILDING_CHAINS[slot.chain].name : null,
      prevTier: slot?.tier ?? 0,
      targetTier: null,
      targetName: null,
      daysLeft: 0,
      totalBuildDays: 0,
      daysInvested: 0,
      refund: {},
      refundPct: SLOT_BUILD_PREVIEW_SPEC.cancelRefundPct,
      slotCleared: false,
      resourcesBefore,
      resourcesAfter: { ...resourcesBefore },
      summaryDe: SLOT_CANCEL_NO_ACTIVE_NOTE,
    };
  }

  const chainDef = BUILDING_CHAINS[slot.chain];
  const targetTier = slot.building.targetTier;
  const tierDef = chainDef.tiers[targetTier];
  const daysLeft = slot.building.daysLeft;
  const totalBuildDays = tierDef.buildDays;
  const daysInvested = Math.max(0, totalBuildDays - daysLeft);

  const after = cancelSlotBuild(state, townId, slotIndex);
  const resourcesAfter: Record<ResKey, number> = { ...after.players[state.turn].resources };
  const refund: Partial<Record<ResKey, number>> = {};
  for (const k of Object.keys(resourcesAfter) as ResKey[]) {
    const delta = resourcesAfter[k] - resourcesBefore[k];
    if (delta > 0) refund[k] = delta;
  }
  const slotCleared = getTownEconomy(after, townId).slots[slotIndex] === null;

  return {
    allowed: true,
    status: "ready",
    reasonDe: null,
    townId: town.id,
    townName: town.name,
    slotIndex,
    chain: slot.chain,
    chainName: chainDef.name,
    prevTier: slot.tier,
    targetTier,
    targetName: tierDef.name,
    daysLeft,
    totalBuildDays,
    daysInvested,
    refund,
    refundPct: SLOT_BUILD_PREVIEW_SPEC.cancelRefundPct,
    slotCleared,
    resourcesBefore,
    resourcesAfter,
    summaryDe:
      town.name +
      ": Bau von " +
      tierDef.name +
      " abbrechen (" +
      SLOT_BUILD_PREVIEW_SPEC.cancelRefundPct +
      " % Erstattung" +
      (slotCleared ? ", Bauplatz frei" : ", Stufe " + slot.tier + " bleibt") +
      ").",
  };
}

export function demolishSlotBuilding(state: Game, townId: number, slotIndex: number): Game {
  const ctx = cloneOwnedTownEco(state, townId, slotIndex);
  if (!ctx) return state;
  const { g, town, eco } = ctx;
  const slot = eco.slots[slotIndex];
  if (!slot) return state;
  const name = BUILDING_CHAINS[slot.chain].name;
  eco.slots[slotIndex] = null;
  pushLog(g, `${town.name}: ${name} abgerissen (Bauplatz frei, ${SLOT_BUILD_PREVIEW_SPEC.demolishRefundPct} % Erstattung).`);
  return g;
}

/** Deterministische, pure Vorschau für demolishSlotBuilding(state, townId, slotIndex). Garantiert 100 % Parität inkl. Unterhalts-Entlastung und 0 % Erstattung. */
export function demolishSlotPreview(
  state: Game,
  townId: number,
  slotIndex: number,
): DemolishSlotPreviewResult | null {
  if (state.winner != null) return null;
  if (!Number.isInteger(slotIndex) || slotIndex < 0 || slotIndex >= SLOT_BUILD_PREVIEW_SPEC.maxSlots) return null;
  const town = state.towns.find((t) => t.id === townId);
  if (!town || town.owner !== state.turn) return null;

  const eco = getTownEconomy(state, townId);
  const slot = eco.slots[slotIndex] ?? null;
  if (!slot) {
    return {
      allowed: false,
      status: "empty_slot",
      reasonDe: SLOT_DEMOLISH_EMPTY_NOTE,
      townId: town.id,
      townName: town.name,
      slotIndex,
      chain: null,
      chainName: null,
      tier: 0,
      hadActiveBuild: false,
      activeTargetTier: null,
      upkeepGoldDelta: 0,
      refundPct: SLOT_BUILD_PREVIEW_SPEC.demolishRefundPct,
      summaryDe: SLOT_DEMOLISH_EMPTY_NOTE,
    };
  }

  const chainDef = BUILDING_CHAINS[slot.chain];
  const beforeSummary = getTownEconomySummary(state, townId);
  const after = demolishSlotBuilding(state, townId, slotIndex);
  const afterSummary = getTownEconomySummary(after, townId);
  const upkeepGoldDelta = afterSummary.upkeepGoldPerDay - beforeSummary.upkeepGoldPerDay;
  const hadActiveBuild = slot.building != null;
  const activeTargetTier = slot.building?.targetTier ?? null;

  return {
    allowed: true,
    status: "ready",
    reasonDe: null,
    townId: town.id,
    townName: town.name,
    slotIndex,
    chain: slot.chain,
    chainName: chainDef.name,
    tier: slot.tier,
    hadActiveBuild,
    activeTargetTier,
    upkeepGoldDelta,
    refundPct: SLOT_BUILD_PREVIEW_SPEC.demolishRefundPct,
    summaryDe:
      town.name +
      ": " +
      chainDef.name +
      (slot.tier >= 1 ? " (T" + slot.tier + ")" : " (im Bau)") +
      " abreißen (Bauplatz frei, " +
      SLOT_BUILD_PREVIEW_SPEC.demolishRefundPct +
      " % Erstattung).",
  };
}

export function setProvinceEdict(state: Game, townId: number, edict: EdictId): Game {
  if (!EDICT_IDS.includes(edict)) return state;
  const ctx = cloneOwnedTownEco(state, townId);
  if (!ctx) return state;
  const { g, town, eco } = ctx;
  if (eco.edict === edict) return state;
  if (g.day < eco.edictCooldownUntilDay) {
    g.note = `Edikt-Wechselsperre aktiv bis Tag ${eco.edictCooldownUntilDay}.`;
    return g;
  }
  eco.edict = edict;
  eco.edictCooldownUntilDay = g.day + EDICT_COOLDOWN_DAYS;
  pushLog(g, `${town.name}: Provinz-Edikt „${PROVINCE_EDICTS[edict].name}“ erlassen (3 Tage Sperre).`);
  return g;
}

export function setTownTax(state: Game, townId: number, tax: TaxLevel): Game {
  if (!TAX_LEVEL_IDS.includes(tax)) return state;
  const ctx = cloneOwnedTownEco(state, townId);
  if (!ctx) return state;
  const { g, town, eco } = ctx;
  if (eco.tax === tax) return state;
  eco.tax = tax;
  if (tax === "extortion" && (g.tradeRoutes ?? []).some((r) => r.fromTownId === townId || r.toTownId === townId)) {
    // Umschalten am selben Tag zählt nur einmal, sonst zerstört Ausprobieren den Ruf.
    if (!getFactionMemory(g).guild.entries.some((e) => e.reason === "high_tariff" && e.day === g.day)) recordFactionMemory(g, "guild", "high_tariff");
  }
  pushLog(g, `${town.name}: Steuersatz auf „${TAX_TIERS[tax].name}“ gesetzt.`);
  return g;
}

function findRebelSpawnTile(g: Game, town: Town): { x: number; y: number } | null {
  const isOccupied = (x: number, y: number) =>
    g.towns.some((t) => t.x === x && t.y === y) ||
    g.monsters.some((m) => m.x === x && m.y === y) ||
    g.mines.some((m) => m.x === x && m.y === y) ||
    g.chests.some((c) => c.x === x && c.y === y) ||
    g.sites.some((s) => s.x === x && s.y === y) ||
    heroAt(g, x, y) != null ||
    (g.lord?.alive && g.lord.x === x && g.lord.y === y);

  const isWalkableFree = (x: number, y: number) => {
    if (x < 1 || y < 1 || x >= g.w - 1 || y >= g.h - 1) return false;
    const ter = g.terrain[idx(x, y, g.w)];
    if (ter === "water" || ter === "mountain") return false;
    return !isOccupied(x, y);
  };

  const orthoAdj: Array<{ x: number; y: number }> = [];
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
    if (isWalkableFree(town.x + dx, town.y + dy)) orthoAdj.push({ x: town.x + dx, y: town.y + dy });
  }
  const ring2: Array<{ x: number; y: number }> = [];
  for (let dy = -2; dy <= 2; dy++) {
    for (let dx = -2; dx <= 2; dx++) {
      if (Math.abs(dx) + Math.abs(dy) !== 2) continue;
      if (isWalkableFree(town.x + dx, town.y + dy)) ring2.push({ x: town.x + dx, y: town.y + dy });
    }
  }
  if (ring2.length > 0) return ring2[0];
  if (orthoAdj.length >= 2) return orthoAdj[0];
  return null;
}

function tickTownEconomies(g: Game) {
  for (const town of g.towns) {
    if (town.owner == null) continue;
    const eco = ensureTownEconomy(town);
    if (!eco.bankruptPaused) {
      for (const slot of eco.slots) {
        if (!slot || !slot.building) continue;
        slot.building.daysLeft -= 1;
        if (slot.building.daysLeft <= 0) {
          const doneTier = slot.building.targetTier;
          slot.tier = doneTier;
          slot.building = null;
          const def = BUILDING_CHAINS[slot.chain].tiers[doneTier];
          pushLog(g, `${town.name}: ${def.name} (Stufe ${doneTier}) vollendet.`);
          for (const specId of Object.keys(SPECIAL_UNIT_UNLOCKS) as UnitId[]) {
            const unlock = SPECIAL_UNIT_UNLOCKS[specId]!;
            if (unlock.chain === slot.chain && doneTier === unlock.minTier) {
              town.pool[specId] = (town.pool[specId] ?? 0) + growthOf(town, specId);
            }
          }
        }
      }
    }

    const sum = getTownEconomySummary(g, town.id);
    eco.order = Math.max(-100, Math.min(100, eco.order + sum.dailyOrderDelta));
    if (eco.rebelCooldown > 0) eco.rebelCooldown = Math.max(0, eco.rebelCooldown - 1);

    if (eco.order <= REBEL_ORDER_THRESHOLD) {
      const hasActiveRebel = g.monsters.some((m) => m.rebelTownId === town.id);
      if (!hasActiveRebel && eco.rebelCooldown === 0) {
        const spot = findRebelSpawnTile(g, town);
        if (spot) {
          const builtTiers = eco.slots.reduce((acc, s) => acc + (s ? s.tier : 0), 0);
          const scale = Math.min(14, 5 + Math.floor(builtTiers / 2));
          g.monsters.push({
            x: spot.x,
            y: spot.y,
            name: `Aufständische von ${town.name}`,
            army: [
              { unitId: "bandit", count: scale },
              { unitId: "pike", count: Math.max(3, Math.floor(scale * 0.6)) },
            ],
            rebelTownId: town.id,
          });
          eco.order = REBEL_ORDER_RESET;
          eco.rebelCooldown = REBEL_COOLDOWN_DAYS;
          pushLog(g, `Aufstand bei ${town.name}: Rebellen-Haufen formiert — Ordnung entlädt sich auf ${REBEL_ORDER_RESET}.`);
        }
      }
    }
  }
}

function townPairKey(a: number, b: number): string {
  return a < b ? `${a}::${b}` : `${b}::${a}`;
}

function computeRouteThreat(g: Game, fromTown: Town, toTown: Town, escortLevel: 0 | 1 | 2): number {
  const midX = Math.round((fromTown.x + toTown.x) / 2);
  const midY = Math.round((fromTown.y + toTown.y) / 2);
  let threat = 0;
  for (const m of g.monsters) {
    const dFrom = manhattan(m, fromTown);
    const dTo = manhattan(m, toTown);
    const dMid = Math.abs(m.x - midX) + Math.abs(m.y - midY);
    if (Math.min(dFrom, dTo, dMid) <= 6) threat += 25;
  }
  if (g.lord?.alive) {
    const dLord = Math.min(
      Math.abs(g.lord.x - fromTown.x) + Math.abs(g.lord.y - fromTown.y),
      Math.abs(g.lord.x - toTown.x) + Math.abs(g.lord.y - toTown.y),
      Math.abs(g.lord.x - midX) + Math.abs(g.lord.y - midY),
    );
    if (dLord <= 6) threat += 35;
  }
  const bastionRed =
    getTownEconomySummary(g, fromTown.id).raidReductionPct +
    getTownEconomySummary(g, toTown.id).raidReductionPct;
  const escortRed = MARKET_ESCORT_THREAT_REDUCTION[escortLevel];
  return Math.max(0, Math.min(100, threat - Math.round(bastionRed * 0.5) - escortRed));
}

function computeRouteDailyYield(g: Game, route: TradeRoute): number {
  const fromTown = g.towns.find((t) => t.id === route.fromTownId);
  if (!fromTown) return 0;
  const sum = getTownEconomySummary(g, fromTown.id);
  let yieldPct = sum.tradeYieldPct;
  if (route.partnerSide === "coop") {
    yieldPct += Math.min(COOP_TRADE_MAX_BONUS_PCT, 15);
  }
  let gross = Math.round(route.baseGoldPerDay * (1 + yieldPct / 100));
  if (route.raidedDaysLeft > 0) gross = Math.floor(gross * 0.5);
  const dip = g.tradeDiplomacy;
  if (dip && g.day <= dip.breachPenaltyUntilDay[route.owner]) {
    gross = Math.floor(gross * 0.9);
  }
  if (route.partnerSide === "coop") {
    gross = Math.min(COOP_TRADE_MAX_GOLD_PER_DAY, gross);
  }
  return Math.max(0, gross - MARKET_ESCORT_COSTS[route.escortLevel]);
}

function tradeRouteDailyNetGold(g: Game, player: 0 | 1): number {
  const routes = g.tradeRoutes ?? [];
  let total = 0;
  for (const r of routes) {
    if (r.owner === player) {
      total += computeRouteDailyYield(g, r);
    } else if (r.partnerSide === "coop" && g.coop) {
      const target = g.towns.find((t) => t.id === r.toTownId);
      if (target && target.owner === player) {
        total += computeRouteDailyYield(g, r);
      }
    }
  }
  return total;
}

function pruneInvalidTradeRoutes(g: Game) {
  if (!g.tradeRoutes?.length) return;
  const dip = g.tradeDiplomacy;
  const embargoed = Boolean(dip?.embargoedBy[0] || dip?.embargoedBy[1]);
  g.tradeRoutes = g.tradeRoutes.filter((r) => {
    const from = g.towns.find((t) => t.id === r.fromTownId);
    const to = g.towns.find((t) => t.id === r.toTownId);
    if (!from || !to || from.owner !== r.owner) return false;
    if (r.partnerSide === "self" && to.owner !== r.owner) return false;
    if (r.partnerSide === "coop" && (!g.coop || to.owner === r.owner)) return false;
    if (to.owner == null) return !!tieOf(g, to.id).pact;
    if (r.partnerSide === "faction" && (to.owner === r.owner || embargoed || !dip?.tradePact)) return false;
    return true;
  });
}

/** Nach einem gekündigten Vertrag: Routen enden, Karawanen fahren wieder nach Hause. */
export function dropBrokenTrade(g: Game): void {
  pruneInvalidTradeRoutes(g);
  syncSupplyRoutes(g);
}

/** Eine freie Stadt schließt sich ohne Kampf an. */
export function welcomeTown(g: Game, town: Town): void {
  town.owner = g.turn;
  loseCrew(town);
  dropBrokenTrade(g);
  openRegion(g, town, g.turn);
  checkWinner(g);
  reveal(g, g.turn);
}

export function ensurePact(g: Game, on: boolean): void {
  const dip = ensureTradeDiplomacy(g);
  dip.tradePact = on;
  if (on) dip.embargoedBy = [false, false];
  else dip.breachPenaltyUntilDay[g.turn] = g.day + 2;
}

function tickTradeRoutesAndMarket(g: Game) {
  pruneInvalidTradeRoutes(g);
  for (const r of g.tradeRoutes ?? []) {
    const from = g.towns.find((t) => t.id === r.fromTownId);
    const to = g.towns.find((t) => t.id === r.toTownId);
    if (!from || !to) continue;
    r.threatScore = computeRouteThreat(g, from, to, r.escortLevel);
    if (r.raidedDaysLeft > 0) {
      r.raidedDaysLeft -= 1;
    } else if (r.threatScore > 65) {
      r.highThreatDays += 1;
      if (r.highThreatDays >= 2) {
        r.raidedDaysLeft = 2;
        r.highThreatDays = 0;
        recordFactionMemory(g, "guild", "convoy_raided");
        pushCalderReaction(g, "convoy_raid", { x: Math.round((from.x + to.x) / 2), y: Math.round((from.y + to.y) / 2) });
        pushLog(g, `Karawane ${from.name}–${to.name} überfallen: 50 % Ertrag für 2 Tage.`);
      }
    } else {
      r.highThreatDays = 0;
    }
  }

  const ms = ensureMarketState(g);
  ms.prevPriceIndex = { ...ms.priceIndex };
  for (const good of MARKET_GOODS) {
    const cur = ms.priceIndex[good];
    if (cur > 1) {
      ms.priceIndex[good] = clampMarketIndex(Math.max(1, cur - MARKET_DAILY_MEAN_REVERT));
    } else if (cur < 1) {
      ms.priceIndex[good] = clampMarketIndex(Math.min(1, cur + MARKET_DAILY_MEAN_REVERT));
    }
  }
  ms.dailyUsed = [blankMarketUsage(), blankMarketUsage()];
}

export function getTradeRoutes(g: Game, player?: 0 | 1): TradeRoute[] {
  const routes = g.tradeRoutes ?? [];
  if (player === undefined) return routes.map((r) => ({ ...r }));
  return routes
    .filter((r) => r.owner === player || (r.partnerSide === "coop" && g.coop && g.towns.some((t) => t.id === r.toTownId && t.owner === player)))
    .map((r) => ({ ...r }));
}

export function establishTradeRoute(
  state: Game,
  fromTownId: number,
  toTownId: number,
  escortLevel: 0 | 1 | 2 = 0,
): Game {
  if (fromTownId === toTownId) return state;
  const g = cloneGame(state);
  const from = g.towns.find((t) => t.id === fromTownId);
  const to = g.towns.find((t) => t.id === toTownId);
  if (!from || !to || from.owner !== g.turn) return state;
  if (!g.tradeRoutes) g.tradeRoutes = [];

  const pair = townPairKey(fromTownId, toTownId);
  if (g.tradeRoutes.some((r) => townPairKey(r.fromTownId, r.toTownId) === pair)) {
    g.note = "Zwischen diesen Festungen besteht bereits eine Handelsroute.";
    return g;
  }

  let partnerSide: TradeRoute["partnerSide"];
  if (to.owner === g.turn) {
    partnerSide = "self";
  } else if (g.coop) {
    partnerSide = "coop";
  } else if (to.owner == null) {
    if (!tieOf(g, to.id).pact) {
      g.note = `Dafür brauchst du einen Handelsvertrag mit ${to.name} (Reiter Diplomatie).`;
      return g;
    }
    partnerSide = "faction";
  } else {
    const dip = ensureTradeDiplomacy(g);
    if (dip.embargoedBy[0] || dip.embargoedBy[1]) {
      g.note = "Embargo aktiv — Handelsroute gesperrt.";
      return g;
    }
    if (!dip.tradePact) {
      g.note = "Für Fremd-Handelsrouten ist ein aktives Handelsabkommen nötig (Reiter Diplomatie).";
      return g;
    }
    partnerSide = "faction";
  }

  const fromSum = getTownEconomySummary(g, from.id);
  const fromCount = g.tradeRoutes.filter((r) => r.fromTownId === from.id || r.toTownId === from.id).length;
  if (fromCount >= fromSum.maxTradeRoutes) {
    g.note = `Maximale Routenzahl (${fromSum.maxTradeRoutes}) für ${from.name} erreicht.`;
    return g;
  }
  const ownerCount = g.tradeRoutes.filter((r) => r.owner === g.turn).length;
  if (ownerCount >= MAX_ROUTES_PER_PLAYER) {
    g.note = `Maximale Routenzahl (${MAX_ROUTES_PER_PLAYER}) pro Spieler erreicht.`;
    return g;
  }

  const dist = Math.min(28, manhattan(from, to));
  const compBonus =
    (from.buildings.includes("sawmill") !== to.buildings.includes("sawmill") ? 15 : 0) +
    (from.buildings.includes("foundry") !== to.buildings.includes("foundry") ? 15 : 0);
  const baseGoldPerDay = Math.min(150, 60 + Math.round(dist * 3) + compBonus);
  const threatScore = computeRouteThreat(g, from, to, escortLevel);

  const routeObj: TradeRoute = {
    id: `route-${pair}`,
    owner: g.turn,
    fromTownId,
    toTownId,
    partnerSide,
    baseGoldPerDay,
    escortLevel,
    threatScore,
    highThreatDays: 0,
    raidedDaysLeft: 0,
  };
  g.tradeRoutes.push(routeObj);
  pushLog(g, `Handelsroute ${from.name} ↔ ${to.name} eröffnet (~${computeRouteDailyYield(g, routeObj)} Gold/Tag).`);
  return g;
}

export function setTradeRouteEscort(state: Game, routeId: string, escortLevel: 0 | 1 | 2): Game {
  const g = cloneGame(state);
  const routeObj = g.tradeRoutes?.find((r) => r.id === routeId && r.owner === g.turn);
  if (!routeObj) return state;
  routeObj.escortLevel = escortLevel;
  const from = g.towns.find((t) => t.id === routeObj.fromTownId);
  const to = g.towns.find((t) => t.id === routeObj.toTownId);
  if (from && to) routeObj.threatScore = computeRouteThreat(g, from, to, escortLevel);
  pushLog(g, `Karawanen-Geleit auf Stufe ${escortLevel} angepasst.`);
  return g;
}

export function cancelTradeRoute(state: Game, routeId: string): Game {
  const g = cloneGame(state);
  if (!g.tradeRoutes) return state;
  const idxR = g.tradeRoutes.findIndex((r) => r.id === routeId && r.owner === g.turn);
  if (idxR === -1) return state;
  g.tradeRoutes.splice(idxR, 1);
  pushLog(g, "Handelsroute aufgelöst.");
  return g;
}

export function setTradeDiplomacy(state: Game, action: "pact" | "embargo" | "lift_embargo"): Game {
  const g = cloneGame(state);
  const dip = ensureTradeDiplomacy(g);
  const side = g.turn;
  if (action === "pact") {
    if (dip.embargoedBy[0] || dip.embargoedBy[1]) {
      g.note = "Embargo muss zuerst aufgehoben werden.";
      return g;
    }
    dip.tradePact = true;
    recordFactionMemory(g, "rival", "trade_pact");
    pushLog(g, "Handelsabkommen zwischen den Fraktionen unterzeichnet.");
  } else if (action === "embargo") {
    const hadPact = dip.tradePact;
    dip.embargoedBy[side] = true;
    dip.tradePact = false;
    if (hadPact) {
      shiftOthers(g, -1, -10);
      dip.breachPenaltyUntilDay[side] = g.day + 2;
      recordFactionMemory(g, "rival", "treaty_broken");
    } else {
      recordFactionMemory(g, "rival", "embargo");
    }
    dropBrokenTrade(g);
    pushLog(g, `${g.players[side].name} verhängt ein Handels-Embargo.`);
  } else {
    dip.embargoedBy[side] = false;
    pushLog(g, `${g.players[side].name} hebt das Embargo auf.`);
  }
  return g;
}

export function getMarketQuotes(
  g: Game,
  player: 0 | 1 = g.turn,
  townId?: number,
): Record<MarketGood, MarketQuote> {
  const ms = g.marketState ?? {
    priceIndex: { wood: 1, ore: 1, crystal: 1, gems: 1 },
    prevPriceIndex: { wood: 1, ore: 1, crystal: 1, gems: 1 },
    dailyUsed: [blankMarketUsage(), blankMarketUsage()] as [Record<MarketGood, number>, Record<MarketGood, number>],
  };
  let depotReduction = 0;
  if (townId != null) {
    const t = g.towns.find((tw) => tw.id === townId && tw.owner === player);
    if (t) depotReduction = getTownEconomySummary(g, t.id).marketSpreadReductionPct;
  } else {
    for (const t of g.towns) {
      if (t.owner === player) {
        depotReduction = Math.max(depotReduction, getTownEconomySummary(g, t.id).marketSpreadReductionPct);
      }
    }
  }

  const out = {} as Record<MarketGood, MarketQuote>;
  for (const good of MARKET_GOODS) {
    const base = MARKET_BASE_PRICE[good];
    const pi = clampMarketIndex(ms.priceIndex[good] ?? 1);
    const prev = clampMarketIndex(ms.prevPriceIndex[good] ?? pi);
    const buyPrice = Math.max(2, Math.ceil(base * pi * (1.22 - depotReduction / 200)));
    const rawSell = Math.max(1, Math.floor(base * pi * (0.72 + depotReduction / 200)));
    const sellPrice = Math.max(1, Math.min(rawSell, Math.floor(buyPrice * (1 - MARKET_MIN_SPREAD_RATIO))));
    const spreadPct = Math.round(((buyPrice - sellPrice) / buyPrice) * 100);
    const used = ms.dailyUsed[player]?.[good] ?? 0;
    out[good] = {
      good,
      basePrice: base,
      priceIndex: pi,
      trend: pi > prev + 0.005 ? "up" : pi < prev - 0.005 ? "down" : "flat",
      buyPrice,
      sellPrice,
      spreadPct,
      dailyUsed: used,
      dailyRemaining: Math.max(0, MARKET_DAILY_UNIT_CAP - used),
      dailyCap: MARKET_DAILY_UNIT_CAP,
    };
  }
  return out;
}

export function tradeMarketGood(
  state: Game,
  good: MarketGood,
  dir: "buy" | "sell",
  qty = 1,
  townId?: number,
): Game {
  if (!MARKET_GOODS.includes(good) || !Number.isInteger(qty) || qty <= 0) return state;
  const g = cloneGame(state);
  const side = g.turn;
  const ms = ensureMarketState(g);
  const quotes = getMarketQuotes(g, side, townId);
  const q = quotes[good];
  if (qty > q.dailyRemaining) {
    g.note = `Tageslimit für ${RES_LABEL[good]} erreicht (noch ${q.dailyRemaining}/${MARKET_DAILY_UNIT_CAP}).`;
    return g;
  }
  const res = g.players[side].resources;
  if (dir === "buy") {
    const totalGold = q.buyPrice * qty;
    if (res.gold < totalGold) {
      g.note = "Nicht genug Gold für den Markt-Ankauf.";
      return g;
    }
    res.gold -= totalGold;
    res[good] += qty;
    ms.dailyUsed[side][good] = q.dailyUsed + qty;
    ms.priceIndex[good] = clampMarketIndex(q.priceIndex + MARKET_DRIFT_PER_UNIT * qty);
    pushLog(g, `Regionalmarkt: ${qty} ${RES_LABEL[good]} für ${totalGold} Gold gekauft.`);
  } else {
    if (res[good] < qty) {
      g.note = `Zu wenig ${RES_LABEL[good]} im Lager.`;
      return g;
    }
    const totalGold = q.sellPrice * qty;
    res[good] -= qty;
    res.gold += totalGold;
    ms.dailyUsed[side][good] = q.dailyUsed + qty;
    ms.priceIndex[good] = clampMarketIndex(q.priceIndex - MARKET_DRIFT_PER_UNIT * qty);
    pushLog(g, `Regionalmarkt: ${qty} ${RES_LABEL[good]} für ${totalGold} Gold verkauft.`);
  }
  return g;
}



// ── Pass 16: Einheiten-Evolution & Reliquiar-Schmiede (Public Engine API) ──

export function evolveUnitStack(state: Game, unitId: UnitId, evolutionId: EvolutionId, at?: number): Game {
  if (state.mode !== "map" && state.mode !== "town") {
    return noted(state, "Einheiten-Evolution ist nur außerhalb des Kampfes möglich.");
  }
  const evo = UNIT_EVOLUTIONS[evolutionId];
  if (!evo || evo.unitId !== unitId) {
    return noted(state, "Ungültige Verzweigungs-Evolution für diesen Trupp.");
  }
  const army0 = state.players[state.turn].hero.army;
  const idx = stackIndex(army0, unitId, at);
  if (idx < 0) return noted(state, "Kein passender Haufen im Heer.");
  const st0 = army0[idx];
  if (st0.evolution) {
    return noted(state, `${UNITS[unitId].name} ist bereits dauerhaft als ${UNIT_EVOLUTIONS[st0.evolution].name} geweiht.`);
  }
  const prog = getStackProgression(st0);
  if (prog.rank < evo.minRank) {
    return noted(state, `Mindestens Rang ${evo.minRank} (${VETERAN_RANKS[evo.minRank].title}) für ${evo.name} erforderlich.`);
  }
  const g = cloneGame(state);
  const st = g.players[g.turn].hero.army[idx];
  st.evolution = evolutionId;
  st.rank = prog.rank;
  pushLog(g, `${UNITS[unitId].name} empfängt die dauerhafte Weihe: ${evo.name}.`);
  return g;
}

function heroOwnsArtifact(hero: Hero, artId: ArtId): boolean {
  return hero.bag.includes(artId) || Object.values(hero.worn).includes(artId);
}

export function socketGnosisCore(state: Game, artId: ArtId, coreId: GnosisCoreId): Game {
  if (state.mode !== "map" && state.mode !== "town") {
    return noted(state, "Reliquiar-Sockelung ist nur außerhalb des Kampfes möglich.");
  }
  const core = GNOSIS_CORES[coreId];
  if (!core) return noted(state, "Unbekannter Gnosis-Kern.");
  const h0 = state.players[state.turn].hero;
  if (!heroOwnsArtifact(h0, artId)) return noted(state, "Artefakt nicht im Besitz.");
  if (h0.gearCores?.[artId] === coreId) {
    return noted(state, `${core.name} ist bereits in ${ARTS[artId].name} gesockelt.`);
  }
  const effCost = getEffectiveSocketCost(state, coreId);
  const res0 = state.players[state.turn].resources;
  if (!canPay(res0, effCost)) {
    return noted(state, `Ressourcen für ${core.name} reichen nicht (${effCost.gold ?? 0} Gold, ${effCost.crystal ?? 0} Kristall).`);
  }
  const g = cloneGame(state);
  const p = g.players[g.turn];
  pay(p.resources, effCost);
  const prevCore = p.hero.gearCores?.[artId];
  p.hero.gearCores = { ...(p.hero.gearCores ?? {}), [artId]: coreId };
  pushLog(
    g,
    `Reliquiar: ${core.name} in ${ARTS[artId].name} gesockelt${prevCore ? ` (${GNOSIS_CORES[prevCore].name} zerfallen)` : ""}.`,
  );
  return g;
}

export function transmuteArtifacts(state: Game, targetArtId: ArtId, sacrificeArtId: ArtId): Game {
  if (state.mode !== "map" && state.mode !== "town") {
    return noted(state, "Transmutation ist nur außerhalb des Kampfes möglich.");
  }
  const h0 = state.players[state.turn].hero;
  const bag = h0.bag;
  const targetIdx = bag.indexOf(targetArtId);
  if (targetIdx < 0) return noted(state, "Ziel-Artefakt muss unangelegt im Rucksack liegen.");
  const sacIdx = targetArtId === sacrificeArtId ? bag.indexOf(sacrificeArtId, targetIdx + 1) : bag.indexOf(sacrificeArtId);
  if (sacIdx < 0) return noted(state, "Zweites Artefakt muss ebenfalls unangelegt im Rucksack liegen.");

  const tierA = (h0.gearTiers?.[targetArtId] ?? 1) as ArtifactTier;
  const tierB = (h0.gearTiers?.[sacrificeArtId] ?? 1) as ArtifactTier;
  if (tierA !== tierB) return noted(state, "Nur Artefakte derselben Stufe können transmutiert werden.");
  if (tierA >= 3) return noted(state, `${ARTS[targetArtId].name} ist bereits auf der höchsten Stufe.`);

  const recipe = TRANSMUTE_RECIPES[tierA as 1 | 2];
  const effCost = getEffectiveTransmuteCost(state, tierA as 1 | 2);
  const res0 = state.players[state.turn].resources;
  if (!canPay(res0, effCost)) {
    return noted(state, "Ressourcen für die Transmutation reichen nicht aus.");
  }

  const g = cloneGame(state);
  const p = g.players[g.turn];
  // Das Ziel behält seinen Ausbau, geopfert wird höchstens das Zweitstück.
  const sellA = gearValue(p.hero, targetArtId, false);
  const sellB = gearSellValue(p.hero, sacrificeArtId);
  const sellCap = Math.floor((sellA + sellB) * TRANSMUTE_SELL_CAP_RATIO);

  pay(p.resources, effCost);
  p.hero.bag.splice(sacIdx, 1);

  const stillOwnsSac = Object.values(p.hero.worn).includes(sacrificeArtId) || p.hero.bag.includes(sacrificeArtId);
  if (!stillOwnsSac && sacrificeArtId !== targetArtId) {
    if (p.hero.gearUpgrades) delete p.hero.gearUpgrades[sacrificeArtId];
    if (p.hero.gearRunes) delete p.hero.gearRunes[sacrificeArtId];
    if (p.hero.gearTiers) delete p.hero.gearTiers[sacrificeArtId];
    if (p.hero.gearCores) delete p.hero.gearCores[sacrificeArtId];
    if (p.hero.gearOvercharged) delete p.hero.gearOvercharged[sacrificeArtId];
    if (p.hero.gearSellCap) delete p.hero.gearSellCap[sacrificeArtId];
  }

  p.hero.gearTiers = { ...(p.hero.gearTiers ?? {}), [targetArtId]: recipe.toTier };
  p.hero.gearSellCap = { ...(p.hero.gearSellCap ?? {}), [targetArtId]: sellCap };
  pushLog(
    g,
    `Reliquiar-Tiegel: ${ARTS[targetArtId].name} auf Stufe ${recipe.toTier} transmutiert (${ARTS[sacrificeArtId].name} geopfert).`,
  );
  return g;
}

export function toggleArtifactOvercharge(state: Game, artId: ArtId): Game {
  if (state.mode !== "map" && state.mode !== "town") {
    return noted(state, "Okkulte Überladung kann nur außerhalb des Kampfes umgeschaltet werden.");
  }
  const h0 = state.players[state.turn].hero;
  if (!heroOwnsArtifact(h0, artId)) return noted(state, "Artefakt nicht im Besitz.");
  const g = cloneGame(state);
  const p = g.players[g.turn];
  const next = !Boolean(p.hero.gearOvercharged?.[artId]);
  p.hero.gearOvercharged = { ...(p.hero.gearOvercharged ?? {}), [artId]: next };
  pushLog(g, `${ARTS[artId].name}: Okkulte Überladung ${next ? "AKTIVIERT" : "deaktiviert"}.`);
  return g;
}

export {
  TECH_TREE,
  TECH_IDS,
  TECH_BRANCH_LABELS,
  COMBAT_GRID_COLS,
  COMBAT_GRID_ROWS,
  GRID_SURFACE_INFO,
  ORIGIN_DOCTRINES,
  ORIGIN_DOCTRINE_IDS,
  HERO_EPITHETS,
  OCCULT_RELIC_EVENT_IDS,
  type TechBranch,
  type TechId,
  type TechDef,
  type ResearchState,
  type GridTileSurface,
  type CombatGridTile,
  type DoctrineId,
  type OriginDoctrineDef,
  type HeroEpithetDef,
  type OccultRelicEventId,
  FORTRESS_SLOT_COUNT,
  FORTRESS_SLOTS,
  CHAIN_IDS,
  BUILDING_CHAINS,
  EDICT_IDS,
  EDICT_COOLDOWN_DAYS,
  PROVINCE_EDICTS,
  TAX_LEVEL_IDS,
  TAX_TIERS,
  MARKET_BASE_PRICE,
  MARKET_MIN_INDEX,
  MARKET_MAX_INDEX,
  MARKET_DRIFT_PER_UNIT,
  MARKET_DAILY_MEAN_REVERT,
  MARKET_DAILY_UNIT_CAP,
  MARKET_MIN_SPREAD_RATIO,
  MARKET_ESCORT_COSTS,
  MARKET_ESCORT_THREAT_REDUCTION,
  MAX_ROUTES_PER_TOWN,
  MAX_ROUTES_PER_PLAYER,
  COOP_TRADE_MAX_BONUS_PCT,
  COOP_TRADE_MAX_GOLD_PER_DAY,
  REBEL_ORDER_THRESHOLD,
  REBEL_ORDER_RESET,
  REBEL_COOLDOWN_DAYS,
  type ChainId,
  type BuildingTier,
  type BuildingTierEffects,
  type BuildingTierDef,
  type BuildingChainDef,
  type FortressSlotMeta,
  type EdictId,
  type ProvinceEdictDef,
  type TaxLevel,
  type TaxTierDef,
  VETERAN_RANKS,
  EVOLUTION_CAP,
  EVOLUTION_IDS,
  UNIT_EVOLUTIONS,
  EVOLUTION_PATHS_BY_UNIT,
  SPECIAL_UNIT_UNLOCKS,
  GNOSIS_CORE_IDS,
  GNOSIS_CORES,
  MAX_GNOSIS_CORES_PER_ARTIFACT,
  TRANSMUTE_RECIPES,
  TRANSMUTE_SELL_CAP_RATIO,
  OVERCHARGE_SPEC,
  type VetRank,
  type VeteranRankDef,
  type EvolutionId,
  type UnitEvolutionDef,
  type GnosisCoreId,
  type GnosisCoreDef,
  type ArtifactTier,
} from "./content";

// ── Pass 17: Deterministische Taktik-Rückstoß- & Kollisions-Physik (Abschnitt 6, 100 % preview === strike) ──

export function resolveKnockback(
  g: Game, c: Combat, targetIdx: number, sourcePos: { x: number; y: number }, actorSide: Side = 0,
): KnockbackResult {
  const t = c.units[targetIdx];
  const tx = t?.x ?? 0, ty = t?.y ?? 0;
  const base: KnockbackResult = { moved: false, from: { x: tx, y: ty }, to: { x: tx, y: ty }, collision: "none", impactDmgTarget: 0, impactDmgOther: 0 };
  if (!c.grid || !t || t.count <= 0 || t.x == null || t.y == null) return base;
  if (t.guard) return { ...base, immuneReason: "guard" };
  if (t.unitId === "automaton") return { ...base, immuneReason: "automaton" };
  return resolveGridPush(g, c, targetIdx, sourcePos, actorSide, [1, 1, 4, 22, 0.12, 3, 18, 0.1, 3, 15, 0.08, 0]);
}

function applyBlastKnockbackAdjacent(
  g: Game,
  c: Combat,
  bx: number,
  by: number,
  actorSide: Side,
): KnockbackResult | undefined {
  let first: KnockbackResult | undefined;
  for (let ui = 0; ui < c.units.length; ui++) {
    const u = c.units[ui];
    if (u.count <= 0 || u.x == null || u.y == null) continue;
    const dist = cellDistance(u, { x: bx, y: by });
    if (dist !== 1) continue;
    const kb = resolveKnockback(g, c, ui, { x: bx, y: by }, actorSide);
    if (!first) first = kb;
  }
  return first;
}

// ── Pass 17: Lebendige Welt, Utility-KI (Fürst Calder), Diplomatie-Gedächtnis & Welt-Ticker ──

export function clampFactionAttitude(val: number): number {
  return Math.max(
    PASS17_AI_LIMITS.FACTION_ATTITUDE_MIN,
    Math.min(PASS17_AI_LIMITS.FACTION_ATTITUDE_MAX, Math.round(val))
  );
}

export function stanceForAttitude(attitude: number): DiplomacyStance {
  const a = clampFactionAttitude(attitude);
  if (a <= -50) return "hostile";
  if (a <= -15) return "suspicious";
  if (a <= 24) return "neutral";
  if (a <= 59) return "favorable";
  return "sworn";
}

function defaultFactionName(factionId: string): string {
  switch (factionId) {
    case "calder":
      return "Fürst Calder (Eisenmark)";
    case "rival":
      return "Gegenhaus der Mark";
    case "guild":
      return "Hanse der Dampfkarawanen";
    case "order":
      return "Zirkel der Siegelwächter";
    default:
      return factionId;
  }
}

export function ensureFactionMemory(g: Game): Record<string, FactionMemory> {
  return g.factionMemory ?? (g.factionMemory = getFactionMemory(g));
}

export function getFactionMemory(g: Game): Record<string, FactionMemory> {
  if (g.factionMemory) return g.factionMemory;
  return {
    calder: {
      factionId: "calder",
      name: defaultFactionName("calder"),
      attitude: g.lord?.stance === "red" ? 20 : -30,
      stance: stanceForAttitude(g.lord?.stance === "red" ? 20 : -30),
      entries: [],
    },
    rival: {
      factionId: "rival",
      name: defaultFactionName("rival"),
      attitude: g.coop ? 45 : 0,
      stance: stanceForAttitude(g.coop ? 45 : 0),
      entries: [],
    },
    guild: {
      factionId: "guild",
      name: defaultFactionName("guild"),
      attitude: 10,
      stance: "neutral",
      entries: [],
    },
    order: {
      factionId: "order",
      name: defaultFactionName("order"),
      attitude: 5,
      stance: "neutral",
      entries: [],
    },
  };
}

export function getFactionTradeBonusPct(g: Game, factionId = "rival"): number {
  const fm = getFactionMemory(g)[factionId];
  if (!fm) return 0;
  if (fm.stance === "sworn" || fm.stance === "favorable") return 10;
  if (fm.stance === "suspicious") return -10;
  if (fm.stance === "hostile") return -20;
  return 0;
}

export function pushWorldTicker(g: Game, entry: Omit<WorldTickerEntry, "id">): void {
  if (!g.worldTicker) g.worldTicker = [];
  const id = `wt-${entry.day}-${entry.category}-${g.worldTicker.length}`;
  if (g.worldTicker.some((e) => e.day === entry.day && e.text === entry.text)) return;
  g.worldTicker.unshift({ id, ...entry });
  if (g.worldTicker.length > PASS17_AI_LIMITS.WORLD_TICKER_MAX) {
    g.worldTicker.length = PASS17_AI_LIMITS.WORLD_TICKER_MAX;
  }
}

export function getWorldTicker(g: Game): readonly WorldTickerEntry[] {
  return g.worldTicker ?? [];
}

function pushCalderReaction(
  g: Game,
  trigger: CalderReactionTrigger,
  targetPos?: { x: number; y: number } | null,
): void {
  const line = CALDER_REACTIONS_DE[trigger];
  pushWorldTicker(g, {
    day: g.day,
    category: "calder",
    speaker: g.lord?.name ?? "Fürst Calder",
    text: line.calder,
    targetPos: targetPos ?? null,
  });
}

export function recordFactionMemory(
  g: Game,
  factionId: string,
  reason: MemoryReason,
  customDelta?: number,
): FactionMemory {
  const mems = ensureFactionMemory(g);
  if (!mems[factionId]) {
    mems[factionId] = {
      factionId,
      name: defaultFactionName(factionId),
      attitude: 0,
      stance: "neutral",
      entries: [],
    };
  }
  const fm = mems[factionId];
  const spec = MEMORY_REASON_SPEC[reason];
  const delta = customDelta ?? spec.delta;
  fm.entries.push({
    reason,
    delta,
    day: g.day,
    decayPerWeek: spec.decayPerWeek,
  });
  if (fm.entries.length > PASS17_AI_LIMITS.FACTION_MEMORY_MAX_ENTRIES) {
    fm.entries = fm.entries.slice(-PASS17_AI_LIMITS.FACTION_MEMORY_MAX_ENTRIES);
  }
  fm.attitude = clampFactionAttitude(fm.attitude + delta);
  fm.stance = stanceForAttitude(fm.attitude);

  const lore = DIPLOMACY_MEMORY_DE[spec.loreKey];
  pushWorldTicker(g, {
    day: g.day,
    category: "diplomacy",
    speaker: fm.name,
    text: `${lore.label} (${delta >= 0 ? "+" : ""}${delta}): ${lore.line}`,
  });
  return fm;
}

export function tickFactionMemoryWeekly(g: Game): void {
  const mems = ensureFactionMemory(g);
  const week = Math.floor((g.day - 1) / 7);
  for (const fm of Object.values(mems)) {
    if (fm.lastDecayWeek === week) continue;
    fm.lastDecayWeek = week;
    if (fm.attitude > 0) {
      fm.attitude = clampFactionAttitude(Math.max(0, fm.attitude - PASS17_AI_LIMITS.FACTION_WEEKLY_DECAY));
    } else if (fm.attitude < 0) {
      fm.attitude = clampFactionAttitude(Math.min(0, fm.attitude + PASS17_AI_LIMITS.FACTION_WEEKLY_DECAY));
    }
    fm.stance = stanceForAttitude(fm.attitude);
  }
}

function updateLordVision(g: Game, lord: Lord): void {
  if (!lord.lastSeenHeroPos) lord.lastSeenHeroPos = [null, null];
  const r = PASS17_AI_LIMITS.LORD_VISION_RADIUS;
  for (const side of [0, 1] as const) {
    const h = g.players[side].hero;
    const nearLord = manhattan(lord, h) <= r;
    const nearCamp = Math.abs(lord.campX - h.x) + Math.abs(lord.campY - h.y) <= 6;
    const nearHold = g.mines.some((m) => m.lordHold && manhattan(m, h) <= 5);
    if (nearLord || nearCamp || nearHold) {
      lord.lastSeenHeroPos[side] = { x: h.x, y: h.y, day: g.day };
    }
  }
}

function reconstructLordPath(
  field: ReturnType<typeof lordField>,
  goal: { x: number; y: number },
): Array<{ x: number; y: number }> {
  const { dist, prev, start, w, h } = field;
  let key = goal.y * w + goal.x;
  if (!dist.has(key)) {
    // Stadt-Felder sind in lordField maskiert: auf den nächsten erreichbaren Nachbarn routen
    let bestKey = -1;
    let bestDist = Infinity;
    const dirs = [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ] as const;
    for (const [dx, dy] of dirs) {
      const nx = goal.x + dx;
      const ny = goal.y + dy;
      if (nx < 0 || nx >= w || ny < 0 || ny >= h) continue;
      const nk = ny * w + nx;
      if (nk === start) return [];
      const nd = dist.get(nk);
      if (nd != null && nd < bestDist) {
        bestDist = nd;
        bestKey = nk;
      }
    }
    if (bestKey < 0) return [];
    key = bestKey;
  }
  if (key === start) return [];
  const rev: Array<{ x: number; y: number }> = [];
  let k = key;
  let guard = 0;
  while (k !== start && guard < w * h) {
    rev.push({ x: k % w, y: Math.floor(k / w) });
    const back = prev.get(k);
    if (back == null) return [];
    k = back;
    guard += 1;
  }
  if (k !== start) return [];
  rev.reverse();
  return rev;
}

const INTENT_TIE_PRIO: Record<AiIntent, number> = {
  retreat: 0,
  secure: 1,
  siege: 2,
  attack: 3,
  raid: 4,
};

export function evaluateCommanderIntent(
  g: Game,
  lord: Lord,
  field?: ReturnType<typeof lordField>,
): CommanderAiState {
  const myPower = Math.max(1, power(lord.army));
  const initialPow = Math.max(myPower, lord.initialPower ?? myPower);
  const hostileSides: Array<0 | 1> =
    lord.stance === "red" ? [1] : lord.stance === "blue" ? [0] : [0, 1];
  const friendSide: 0 | 1 | null = lord.stance === "red" ? 0 : lord.stance === "blue" ? 1 : null;

  const distTo = (pos: { x: number; y: number }) => {
    const fDist = field?.dist.get(pos.y * g.w + pos.x);
    if (fDist != null) return fDist;
    return manhattan(lord, pos);
  };

  interface Candidate {
    intent: AiIntent;
    targetId: string;
    targetPos: { x: number; y: number };
    targetLabel: string;
    dist: number;
    score: number;
    reason: string;
    emergency?: boolean;
  }

  const candidates: Candidate[] = [];
  const primaryHostile = hostileSides[0] ?? 0;
  const techInfo = detectLeadingTechBranch(g, primaryHostile);
  const counterBranch = techInfo.branch;
  const counterStrategy = counterBranch ? CALDER_TECH_COUNTER_DE[counterBranch].strategy : undefined;

  // 1. Rückzug (retreat)
  let worstNearRatio = 1;
  for (const s of hostileSides) {
    const seen = lord.lastSeenHeroPos?.[s];
    const h = g.players[s].hero;
    const isVisible =
      manhattan(lord, h) <= PASS17_AI_LIMITS.LORD_VISION_RADIUS ||
      (seen != null && g.day - seen.day <= 1);
    if (!isVisible) continue;
    const d = manhattan(lord, h);
    if (d <= 6) {
      const ratio = myPower / Math.max(1, power(h.army));
      if (ratio < worstNearRatio) worstNearRatio = ratio;
    }
  }
  const lowStrength = myPower < initialPow * 0.45;
  if (lowStrength || worstNearRatio < 0.75) {
    const effRatio = lowStrength ? Math.min(worstNearRatio, myPower / initialPow) : worstNearRatio;
    const campPos = { x: lord.campX, y: lord.campY };
    candidates.push({
      intent: "retreat",
      targetId: "camp:calder",
      targetPos: campPos,
      targetLabel: "Eisenmark-Lager",
      dist: distTo(campPos),
      score: Math.round(85 + (0.75 - Math.min(0.75, effRatio)) * 40),
      reason: lowStrength ? "Armee unter 45 % Sollstärke" : "Überlegener Feind in Schlagweite",
      emergency: true,
    });
  }

  // 2. Sicherung (secure)
  for (const mine of g.mines) {
    if (!mine.lordHold) continue;
    const threatened = hostileSides.some((s) => {
      const h = g.players[s].hero;
      return manhattan(mine, h) <= 5;
    });
    if (!threatened) continue;
    const d = distTo(mine);
    candidates.push({
      intent: "secure",
      targetId: `mine:${mine.x},${mine.y}`,
      targetPos: { x: mine.x, y: mine.y },
      targetLabel: `${labelRes(mine.resource)}-Mine`,
      dist: d,
      score: Math.round(75 + 20 - d * 2),
      reason: "Eigene Mine unmittelbar bedroht",
    });
  }
  if (friendSide != null) {
    for (const town of g.towns) {
      if (town.owner !== friendSide) continue;
      const order = town.economy?.order ?? 25;
      const threatened = hostileSides.some((s) => {
        const h = g.players[s].hero;
        return manhattan(town, h) <= 5;
      });
      if (!threatened && order >= -40) continue;
      const d = distTo(town);
      candidates.push({
        intent: "secure",
        targetId: `town:${town.id}`,
        targetPos: { x: town.x, y: town.y },
        targetLabel: town.name,
        dist: d,
        score: Math.round(75 + (threatened ? 20 : 0) + (order < -40 ? 15 : 0) - d * 2),
        reason: threatened ? `${town.name} bedroht` : `Unruhe in ${town.name} (${order})`,
      });
    }
  }

  // 3. Belagerung (siege)
  for (const town of g.towns) {
    if (sparesCities(g, lord)) break;
    if (town.lordHold) continue;
    if (town.owner == null || !hostileSides.includes(town.owner)) continue;
    const guardedByStrongerHero = g.players.some(
      (pl, pi) =>
        (pi === town.owner || g.coop) &&
        partiesOf(pl).some((h) => manhattan(h, town) <= 1 && power(h.army) >= myPower * 0.95),
    );
    if (guardedByStrongerHero) continue;
    const truceActive = town.owner === 0 && g.truceUntilDay != null && g.day <= g.truceUntilDay;
    if (truceActive) continue;
    const mDist = manhattan(lord, town);
    if (mDist > 26 && field?.dist.get(town.y * g.w + town.x) == null) continue;
    // Mit demselben Zuschlag wie beim Sturm, sonst stünde er tatenlos vor einer Stadt, die er nicht nehmen kann.
    const garPow = Math.max(20, power(town.garrison ?? [])) * guardMulOf(g, town);
    const ratio = myPower / garPow;
    if (ratio < 1.15) continue;
    const order = town.economy?.order ?? 25;
    const d = distTo(town);
    candidates.push({
      intent: "siege",
      targetId: `town:${town.id}`,
      targetPos: { x: town.x, y: town.y },
      targetLabel: town.name,
      dist: d,
      score: Math.round(60 + (order < -25 ? 20 : 0) + Math.min(25, (ratio - 1) * 30) - d * 3),
      reason: order < -25 ? `Unruhige Festung ${town.name} (Ordnung ${order})` : `Schwache Garnison in ${town.name}`,
    });
  }

  // 4. Angriff (attack)
  for (const s of hostileSides) {
    const truceActive = s === 0 && g.truceUntilDay != null && g.day <= g.truceUntilDay;
    if (truceActive) continue;
    const h = g.players[s].hero;
    const directDist = manhattan(lord, h);
    const seen = lord.lastSeenHeroPos?.[s];
    const targetPos =
      directDist <= PASS17_AI_LIMITS.LORD_VISION_RADIUS
        ? { x: h.x, y: h.y }
        : seen && g.day - seen.day <= 3
          ? { x: seen.x, y: seen.y }
          : null;
    if (!targetPos) continue;
    const ratio = myPower / Math.max(1, power(h.army));
    if (ratio < 1.1) continue;
    const d = distTo(targetPos);
    const warBias = getFactionMemory(g).calder?.stance === "hostile" ? 10 : 0;
    candidates.push({
      intent: "attack",
      targetId: `hero:${s}`,
      targetPos,
      targetLabel: h.name,
      dist: d,
      score: Math.round(55 + warBias + Math.min(20, (ratio - 1) * 25) - d * 4),
      reason: `${h.name} in Reichweite (Stärke ×${ratio.toFixed(2)})`,
    });
  }

  // 5. Plünderung (raid)
  for (const sr of g.supplyRoutes ?? []) {
    if (!hostileSides.includes(sr.owner)) continue;
    if (sr.plunderCooldown > 0 || sr.status === "plundered") continue;
    const truceActive = sr.owner === 0 && g.truceUntilDay != null && g.day <= g.truceUntilDay;
    if (truceActive) continue;
    const cPos = getSupplyConvoyPos(sr);
    if (!cPos) continue;
    const mDist = manhattan(lord, cPos);
    if (mDist > 18 && field?.dist.get(cPos.y * g.w + cPos.x) == null) continue;
    const d = distTo(cPos);
    const escorted = isRouteEscorted(g, sr, cPos);
    const ownerHero = g.players[sr.owner].hero;
    const partnerHero = g.coop ? g.players[sr.owner === 0 ? 1 : 0].hero : null;
    const heroGuarded =
      (manhattan(ownerHero, cPos) <= 2 && power(ownerHero.army) >= myPower * 0.75) ||
      (partnerHero != null &&
        manhattan(partnerHero, cPos) <= 2 &&
        power(partnerHero.army) >= myPower * 0.75);
    const tierBonus = (sr.tier - 1) * 8;
    const resBonus = sr.resource === "crystal" || sr.resource === "gems" ? 8 : sr.resource === "gold" ? 6 : 0;
    const score = Math.round(52 + tierBonus + resBonus + (escorted ? -12 : 10) + (heroGuarded ? -25 : 0) - d * 3);
    candidates.push({
      intent: "raid",
      targetId: `supply:${sr.id}`,
      targetPos: cPos,
      targetLabel: `Konvoi (${labelRes(sr.resource)})`,
      dist: d,
      score,
      reason: heroGuarded
        ? `Eskortierter ${labelRes(sr.resource)}-Konvoi (St. ${sr.tier})`
        : escorted
          ? `Gesicherter ${labelRes(sr.resource)}-Konvoi (St. ${sr.tier})`
          : `Ungeschützter ${labelRes(sr.resource)}-Konvoi (St. ${sr.tier})`,
    });
  }
  for (const r of g.tradeRoutes ?? []) {
    if (!hostileSides.includes(r.owner) || r.escortLevel > 1) continue;
    const from = g.towns.find((t) => t.id === r.fromTownId);
    const to = g.towns.find((t) => t.id === r.toTownId);
    if (!from || !to) continue;
    const mid = { x: Math.round((from.x + to.x) / 2), y: Math.round((from.y + to.y) / 2) };
    const d = distTo(mid);
    if (d > 22) continue;
    candidates.push({
      intent: "raid",
      targetId: `route:${r.id}`,
      targetPos: mid,
      targetLabel: `Karawane ${from.name}–${to.name}`,
      dist: d,
      score: Math.round(50 + (r.escortLevel === 0 ? 15 : 0) - d * 3),
      reason: r.escortLevel === 0 ? "Ungeschützte Karawane" : "Schwach gesicherte Karawane",
    });
  }
  for (const mine of g.mines) {
    if (mine.lordHold) continue;
    if (friendSide != null && mine.owner === friendSide) continue;
    if (mine.owner === 0 && truceHolds(g)) continue;
    const mDist = manhattan(lord, mine);
    if (mDist > 18 && field?.dist.get(mine.y * g.w + mine.x) == null) continue;
    const d = distTo(mine);
    const isHostileMine = mine.owner != null && hostileSides.includes(mine.owner);
    candidates.push({
      intent: "raid",
      targetId: `mine:${mine.x},${mine.y}`,
      targetPos: { x: mine.x, y: mine.y },
      targetLabel: `${labelRes(mine.resource)}-Mine`,
      dist: d,
      score: Math.round(50 + (isHostileMine ? 10 : 0) - d * 3),
      reason: isHostileMine ? "Feindliche Rohstoffmine" : "Freie Rohstoffmine",
    });
  }

  if (candidates.length === 0) {
    const campPos = { x: lord.campX, y: lord.campY };
    return {
      intent: "secure",
      targetId: "camp:calder",
      targetPos: campPos,
      targetLabel: "Eisenmark-Lager",
      score: 30,
      reason: "Sichert das Eisenmark-Lager",
      lockTurnsLeft: 0,
      lockUntilDay: g.day,
      evaluatedDay: g.day,
    };
  }

  if (counterBranch) {
    for (const c of candidates) {
      if (counterBranch === "economy" && c.intent === "raid") {
        c.score += 18;
        c.reason = `${c.reason} [${CALDER_TECH_COUNTER_DE.economy.label}]`;
      } else if (counterBranch === "elemental" && c.intent === "siege") {
        c.score += 16;
        c.reason = `${c.reason} [${CALDER_TECH_COUNTER_DE.elemental.label}]`;
      } else if (counterBranch === "elemental" && c.intent === "secure") {
        c.score += 8;
      } else if (counterBranch === "warfare" && c.intent === "secure") {
        c.score += 14;
        c.reason = `${c.reason} [${CALDER_TECH_COUNTER_DE.warfare.label}]`;
      } else if (counterBranch === "warfare" && c.intent === "attack") {
        c.score += 10;
      }
    }
  }

  candidates.sort(
    (a, b) =>
      b.score - a.score ||
      INTENT_TIE_PRIO[a.intent] - INTENT_TIE_PRIO[b.intent] ||
      a.dist - b.dist ||
      cmpIdCodepoint(a.targetId, b.targetId)
  );
  const top = candidates.slice(0, PASS17_AI_LIMITS.MAX_CANDIDATES);

  const prev = lord.aiState;
  const lockActive =
    prev != null &&
    prev.targetId != null &&
    (g.day <= prev.lockUntilDay || prev.lockTurnsLeft > 0);
  const emergencyBest = top.find((c) => c.emergency);

  let chosen = top[0];
  let keptLock = false;
  if (lockActive && !emergencyBest) {
    const lockedCand = top.find((c) => c.targetId === prev!.targetId);
    if (lockedCand) {
      const lockedEffective = Math.max(
        Math.round(lockedCand.score * (1 + PASS17_AI_LIMITS.HYSTERESIS_BONUS_PCT)),
        lockedCand.score + PASS17_AI_LIMITS.HYSTERESIS_FLAT_BONUS
      );
      if (top[0].score <= lockedEffective) {
        chosen = lockedCand;
        keptLock = true;
      }
    }
  }

  const nextLockTurns = keptLock
    ? Math.max(0, (prev?.lockTurnsLeft ?? 1) - 1)
    : PASS17_AI_LIMITS.HYSTERESIS_LOCK_DAYS;
  const nextLockUntil = keptLock
    ? (prev?.lockUntilDay ?? g.day)
    : g.day + PASS17_AI_LIMITS.HYSTERESIS_LOCK_DAYS;

  return {
    intent: chosen.intent,
    targetId: chosen.targetId,
    targetPos: chosen.targetPos,
    targetLabel: chosen.targetLabel,
    score: chosen.score,
    reason: chosen.reason,
    lockTurnsLeft: nextLockTurns,
    lockUntilDay: nextLockUntil,
    evaluatedDay: g.day,
    counterBranch,
    counterStrategy,
  };
}

export function getLordIntent(g: Game): CommanderAiState | null {
  if (!g.lord || !g.lord.alive) return null;
  if (g.lord.aiState) return g.lord.aiState;
  return evaluateCommanderIntent(g, g.lord);
}

export function evaluateRoamerBehavior(g: Game): number {
  if (!g.monsters.length) return 0;
  const occupied = new Set<number>();
  for (const t of g.towns) occupied.add(t.y * g.w + t.x);
  for (const p of g.players) for (const h of partiesOf(p)) occupied.add(h.y * g.w + h.x);
  if (g.lord?.alive) occupied.add(g.lord.y * g.w + g.lord.x);
  for (const m of g.monsters) occupied.add(m.y * g.w + m.x);

  const dirs: ReadonlyArray<readonly [number, number]> = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ];

  const activeIndices: Array<{ idx: number; dist: number }> = [];
  for (let i = 0; i < g.monsters.length; i++) {
    const m = g.monsters[i];
    let minD = 999;
    for (const p of g.players) for (const h of partiesOf(p)) {
      const d = Math.abs(m.x - h.x) + Math.abs(m.y - h.y);
      if (d < minD) minD = d;
    }
    if (minD <= 6) activeIndices.push({ idx: i, dist: minD });
  }
  activeIndices.sort((a, b) => a.dist - b.dist || a.idx - b.idx);
  const selected = activeIndices.slice(0, PASS17_AI_LIMITS.MAX_MOBILE_ROAMERS_PER_DAY);

  let movedCount = 0;
  for (const { idx: mi } of selected) {
    const m = g.monsters[mi];
    const mPow = Math.max(1, power(m.army));
    let nearestHero: Hero | null = null;
    let nearestDist = 999;
    for (const p of g.players) for (const h of partiesOf(p)) {
      const d = Math.abs(m.x - h.x) + Math.abs(m.y - h.y);
      if (d < nearestDist) {
        nearestDist = d;
        nearestHero = h;
      }
    }
    if (!nearestHero) continue;
    const hPow = Math.max(1, power(nearestHero.army));
    const shouldFlee = nearestDist <= 5 && hPow >= mPow * 1.4;
    const shouldAdvance = nearestDist <= 6 && mPow >= hPow * 1.15;
    if (!shouldFlee && (!shouldAdvance || m.raid)) continue; // Wer auf Streifzug ist, behält sein Ziel.

    let bestPos: { x: number; y: number; score: number } | null = null;
    for (const [dx, dy] of dirs) {
      const nx = m.x + dx;
      const ny = m.y + dy;
      if (nx < 1 || ny < 1 || nx >= g.w - 1 || ny >= g.h - 1) continue;
      const key = ny * g.w + nx;
      if (occupied.has(key)) continue;
      const ter = g.terrain[key];
      if (ter === "water" || ter === "mountain") continue;
      const newDist = Math.abs(nx - nearestHero.x) + Math.abs(ny - nearestHero.y);
      const score = shouldFlee
        ? newDist * 10 + (ter === "forest" ? 3 : 0)
        : (20 - newDist) * 10;
      if (!bestPos || score > bestPos.score) {
        bestPos = { x: nx, y: ny, score };
      }
    }
    if (bestPos) {
      occupied.delete(m.y * g.w + m.x);
      recordMove(g, {
        kind: "roamer",
        name: m.name,
        path: [{ x: m.x, y: m.y }, { x: bestPos.x, y: bestPos.y }],
        ...(shouldFlee ? { effect: { type: "flee" as const, x: bestPos.x, y: bestPos.y, textDe: `Vor ${nearestHero.name} auf der Flucht: ${m.name}.` } } : {}),
      });
      m.x = bestPos.x;
      m.y = bestPos.y;
      occupied.add(bestPos.y * g.w + bestPos.x);
      movedCount += 1;
    }
  }
  return movedCount;
}

export interface RouteSafetyReport {
  routeId: string;
  threatScore: number;
  dangerWarning: boolean;
  recommendedEscort: 0 | 1 | 2;
  marketSignal: "surge" | "stable" | "dip";
}

export function evaluateRouteSafety(g: Game, routeId: string): RouteSafetyReport | null {
  const r = g.tradeRoutes?.find((item) => item.id === routeId);
  if (!r) return null;
  const ms = g.marketState;
  const avgPrice = ms
    ? (ms.priceIndex.wood + ms.priceIndex.ore + ms.priceIndex.crystal + ms.priceIndex.gems) / 4
    : 1;
  const marketSignal: "surge" | "stable" | "dip" =
    avgPrice >= 1.15 ? "surge" : avgPrice <= 0.88 ? "dip" : "stable";
  const dangerWarning = r.threatScore >= 65;
  const recommendedEscort: 0 | 1 | 2 =
    r.threatScore >= 85 ? 2 : r.threatScore >= 55 ? 1 : 0;
  return {
    routeId: r.id,
    threatScore: r.threatScore,
    dangerWarning,
    recommendedEscort,
    marketSignal,
  };
}

function tickWorldBoss(g: Game): void {
  const boss = g.worldBoss;
  if (!boss || !boss.alive || boss.waypoints.length === 0) return;
  const target = boss.waypoints[boss.waypointIndex % boss.waypoints.length];
  const dx = Math.sign(target.x - boss.x);
  const dy = Math.sign(target.y - boss.y);
  const candidates: Array<{ x: number; y: number }> = [];
  if (dx !== 0) candidates.push({ x: boss.x + dx, y: boss.y });
  if (dy !== 0) candidates.push({ x: boss.x, y: boss.y + dy });

  for (const cand of candidates) {
    if (cand.x < 2 || cand.y < 2 || cand.x >= g.w - 2 || cand.y >= g.h - 2) continue;
    const ter = g.terrain[cand.y * g.w + cand.x];
    if (ter === "water" || ter === "mountain") continue;
    if (g.towns.some((t) => manhattan(t, cand) <= 1)) continue;
    let passableNeighbors = 0;
    for (const [ox, oy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
      const nt = g.terrain[(cand.y + oy) * g.w + (cand.x + ox)];
      if (nt && nt !== "water" && nt !== "mountain") passableNeighbors += 1;
    }
    if (passableNeighbors < 2) continue;
    recordMove(g, { kind: "worldBoss", id: boss.id, name: boss.name, path: [{ x: boss.x, y: boss.y }, { x: cand.x, y: cand.y }] });
    boss.x = cand.x;
    boss.y = cand.y;
    break;
  }

  if (boss.x === target.x && boss.y === target.y) {
    boss.waypointIndex = (boss.waypointIndex + 1) % boss.waypoints.length;
    const nextWp = boss.waypoints[boss.waypointIndex];
    boss.nextSectorLabel = regionAt(g, nextWp.x, nextWp.y).name;
    boss.telegraphedDay = g.day;
    pushWorldTicker(g, {
      day: g.day,
      category: "archon_beast",
      speaker: boss.name,
      text: `${boss.name} wendet seinen Kurs Richtung ${boss.nextSectorLabel}.`,
      targetPos: nextWp,
    });
  }
}

function emitDailyWorldRumors(g: Game): void {
  const hasDangerRoute =
    (g.tradeRoutes ?? []).some((r) => r.threatScore >= 65 || r.raidedDaysLeft > 0) ||
    (g.supplyRoutes ?? []).some((r) => r.status !== "active" || r.blockaded || r.plunderCooldown > 0);
  const hasUnrest = g.towns.some((t) => (t.economy?.order ?? 25) < -25);
  let cat: WorldRumorCategory = "pleroma";
  if (hasDangerRoute) cat = "caravan";
  else if (hasUnrest) cat = "rebellion";
  else if (g.worldBoss?.alive || g.monsters.some((m) => /wyrm/i.test(m.name))) cat = "archon_beast";

  const matching = WORLD_RUMORS_DE.filter((r) => r.category === cat);
  const pool = matching.length > 0 ? matching : WORLD_RUMORS_DE;
  const pick = pool[(g.seed + g.day) % pool.length];
  pushWorldTicker(g, {
    day: g.day,
    category: pick.category,
    text: pick.text,
  });
}

export {
  AI_INTENT_LABELS_DE,
  CALDER_REACTIONS_DE,
  DIPLOMACY_MEMORY_DE,
  MEMORY_REASON_SPEC,
  DIPLOMACY_STANCE_LABELS_DE,
  WORLD_RUMORS_DE,
  PASS17_AI_LIMITS,
  type AiIntent,
  type CalderReactionTrigger,
  type CommanderReactionDe,
  type DiplomacyMemoryKey,
  type DiplomacyMemoryEntryDe,
  type MemoryReason,
  type DiplomacyStance,
  type WorldRumorCategory,
  type WorldRumorDe,
} from "./content";

// ── Pass 18: Phase-2 System-Synergien, Sieben Siegel des Demiurgen, Schwüre, Share-Seeds & Chronik ──

export function hasExpeditionOath(g: Game, oath: ExpeditionOathId): boolean {
  return Boolean(g.oaths?.includes(oath));
}

export function getFortressBattlefieldContext(
  g: Game,
  x: number,
  y: number,
  attackerSide: 0 | 1 = g.turn,
): FortressBattlefieldContext | null {
  let bestTown: Town | null = null;
  let bestDist = Infinity;
  for (const t of g.towns) {
    if (t.owner == null) continue;
    const d = Math.abs(t.x - x) + Math.abs(t.y - y);
    if (d > FORTRESS_BATTLEFIELD_RADIUS) continue;
    if (
      d < bestDist ||
      (d === bestDist && bestTown != null && t.owner === attackerSide && bestTown.owner !== attackerSide) ||
      (d === bestDist && bestTown != null && t.owner === bestTown.owner && t.id < bestTown.id)
    ) {
      bestDist = d;
      bestTown = t;
    }
  }
  if (!bestTown || bestTown.owner == null) return null;

  const eco = bestTown.economy;
  let refineryTier = 0;
  let cathedralTier = 0;
  if (eco?.slots) {
    for (const sl of eco.slots) {
      if (!sl) continue;
      if (sl.chain === "refinery" && sl.tier > refineryTier) refineryTier = sl.tier;
      if (sl.chain === "cathedral" && sl.tier > cathedralTier) cathedralTier = sl.tier;
    }
  }
  const oilFields = refineryTier >= 2 ? 2 : refineryTier === 1 ? 1 : 0;
  const blessedSide: Side | null = cathedralTier >= 2 ? (bestTown.owner === attackerSide ? 0 : 1) : null;
  const order = eco?.order ?? 25;
  const burningRubbleTiles = order <= -60 ? 3 : order < -25 ? 2 : 0;
  const unrestMoralePenalty = order < -25;

  const summaryLabels: string[] = [];
  if (oilFields > 0) summaryLabels.push(`${oilFields === 1 ? "eine Öllache" : `${oilFields} Öllachen`} (Raffinerie T${refineryTier})`);
  if (blessedSide != null) summaryLabels.push(`Segen der Kathedrale (+1 ANG/VER${blessedSide === 1 ? " für den Gegner" : ""}, Kathedrale T${cathedralTier})`);
  if (burningRubbleTiles > 0) summaryLabels.push(`${burningRubbleTiles} brennende Trümmer · Unruhe −1 ANG`);

  if (summaryLabels.length === 0) return null;
  return {
    townId: bestTown.id,
    townName: bestTown.name,
    owner: bestTown.owner,
    oilFields,
    blessedSide,
    burningRubbleTiles,
    unrestMoralePenalty,
    distance: bestDist,
    summaryLabels,
  };
}

export function getReliquaryDiscount(
  g: Game,
  side: 0 | 1 = g.turn,
): { discountPct: number; costMul: number; edictActive: boolean; oathActive: boolean; campaignActive: boolean } {
  const edictActive = g.towns.some((t) => t.owner === side && t.economy?.edict === "nigredo_harvest");
  const oathActive = hasExpeditionOath(g, "iron_tithe");
  const campaignActive = g.campaign?.choices?.[2] === "relic_dissection";
  const rawPct =
    (edictActive ? NIGREDO_RELIQUARY_DISCOUNT_PCT : 0) +
    (oathActive ? IRON_TITHE_RELIQUARY_DISCOUNT_PCT : 0) +
    (campaignActive ? 10 : 0);
  const discountPct = Math.min(MAX_RELIQUARY_DISCOUNT_PCT, rawPct);
  const costMul = Math.round((1 - discountPct / 100) * 100) / 100;
  return { discountPct, costMul, edictActive, oathActive, campaignActive };
}

function applyCostDiscount(cost: Partial<Record<ResKey, number>>, costMul: number): Partial<Record<ResKey, number>> {
  if (costMul >= 1) return { ...cost };
  const out: Partial<Record<ResKey, number>> = {};
  for (const [k, v] of Object.entries(cost) as Array<[ResKey, number | undefined]>) {
    if (v != null && v > 0) {
      out[k] = Math.max(1, Math.floor(v * costMul));
    }
  }
  return out;
}

export function getEffectiveSocketCost(g: Game, coreId: GnosisCoreId, side: 0 | 1 = g.turn): Partial<Record<ResKey, number>> {
  const core = GNOSIS_CORES[coreId];
  const { costMul } = getReliquaryDiscount(g, side);
  return applyCostDiscount(core.cost, costMul);
}

export function getEffectiveTransmuteCost(g: Game, fromTier: 1 | 2, side: 0 | 1 = g.turn): Partial<Record<ResKey, number>> {
  const recipe = TRANSMUTE_RECIPES[fromTier];
  const { costMul } = getReliquaryDiscount(g, side);
  return applyCostDiscount(recipe.cost, costMul);
}

export function detectLeadingTechBranch(
  g: Game,
  side: 0 | 1,
): { branch: TechBranch | null; score: number; counterLabel: string | null } {
  const rs = g.players[side]?.research;
  if (!rs) return { branch: null, score: 0, counterLabel: null };
  const counts: Record<TechBranch, number> = { warfare: 0, economy: 0, elemental: 0 };
  for (const tid of rs.completed) {
    const def = TECH_TREE[tid];
    if (def) counts[def.branch] += 1;
  }
  if (rs.active) {
    const def = TECH_TREE[rs.active.id];
    if (def) counts[def.branch] += 0.5;
  }
  const order: readonly TechBranch[] = ["warfare", "economy", "elemental"];
  let best: TechBranch | null = null;
  let bestScore = 0;
  for (const b of order) {
    if (counts[b] > bestScore) {
      bestScore = counts[b];
      best = b;
    }
  }
  return {
    branch: best,
    score: bestScore,
    counterLabel: best ? CALDER_TECH_COUNTER_DE[best].label : null,
  };
}

function defaultSevenSealsState(coop = false): SevenSealsState {
  return {
    phase: "dormant",
    openedSeals: 0,
    sealedCount: 0,
    activeRifts: [],
    marketPressurePct: 0,
    bossEnragePct: 0,
    startedDay: null,
    resolvedDay: null,
    lastSealDay: 0,
    coopSyncRequired: coop,
    coopSyncCount: 0,
  };
}

export function getSevenSealsSummary(g: Game): SevenSealsState {
  return g.sevenSeals ?? defaultSevenSealsState(Boolean(g.coop));
}

function pickDeterministicRiftTile(g: Game, sealIndex: number, salt = 0): { x: number; y: number } {
  const cx = Math.floor(g.w / 2);
  const cy = Math.floor(g.h / 2);
  const radius = Math.max(4, Math.min(18, Math.floor(g.w * 0.28)));
  const h = ((g.seed ^ Math.imul(sealIndex, 2654435761) ^ Math.imul(salt + 1, 2246822519)) >>> 0);
  for (let attempt = 0; attempt < 48; attempt++) {
    const angleIdx = (h + attempt * 7) % 16;
    const rad = Math.max(2, radius - (attempt % 5) * 2);
    const angle = (angleIdx / 16) * Math.PI * 2;
    const rx = Math.max(2, Math.min(g.w - 3, Math.round(cx + Math.cos(angle) * rad)));
    const ry = Math.max(2, Math.min(g.h - 3, Math.round(cy + Math.sin(angle) * rad)));
    const ter = g.terrain[ry * g.w + rx];
    if (ter === "water" || ter === "mountain") continue;
    if (g.towns.some((t) => Math.abs(t.x - rx) + Math.abs(t.y - ry) <= 2)) continue;
    if (g.sevenSeals?.activeRifts.some((r) => r.x === rx && r.y === ry)) continue;
    return { x: rx, y: ry };
  }
  return { x: Math.max(2, Math.min(g.w - 3, cx)), y: Math.max(2, Math.min(g.h - 3, cy)) };
}

function recomputeSealCrisisMetrics(g: Game, ss: SevenSealsState): void {
  const openRifts = ss.activeRifts.filter((r) => !r.sealed);
  const sealedRifts = ss.activeRifts.filter((r) => r.sealed);
  ss.sealedCount = sealedRifts.length;
  if (ss.phase === "sealed") {
    ss.marketPressurePct = 0;
    ss.bossEnragePct = 0;
    return;
  }
  if (ss.openedSeals === 0) {
    ss.phase = "dormant";
    ss.marketPressurePct = 0;
    ss.bossEnragePct = 0;
    return;
  }
  if (openRifts.length === 0 && ss.sealedCount >= 3) {
    ss.phase = "sealed";
    ss.resolvedDay = g.day;
    ss.marketPressurePct = 0;
    ss.bossEnragePct = 0;
    return;
  }
  const sealDef = SEVEN_SEALS_DEFS[Math.min(SEVEN_SEALS_DEFS.length - 1, Math.max(0, ss.openedSeals - 1))];
  ss.marketPressurePct = Math.min(30, openRifts.length * 5);
  ss.bossEnragePct = openRifts.length > 0 ? sealDef.bossPowerBonusPct : 0;
  if (ss.openedSeals >= SEVEN_SEALS_MAX_SEALS && openRifts.length > 0) ss.phase = "apocalypse";
  else if (ss.openedSeals >= 4) ss.phase = "escalation";
  else ss.phase = "awakening";
}

export function tickSevenSeals(g: Game): SevenSealsState {
  if (!g.sevenSeals) g.sevenSeals = defaultSevenSealsState(Boolean(g.coop));
  const ss = g.sevenSeals;
  ss.coopSyncRequired = Boolean(g.coop);
  if (ss.phase === "sealed") return ss;

  const startDay = hasExpeditionOath(g, "archon_silence")
    ? SEVEN_SEALS_ARCHON_OATH_START_DAY
    : SEVEN_SEALS_START_DAY;
  if (g.day < startDay) return ss;

  const shouldOpen =
    ss.openedSeals === 0 ||
    (ss.openedSeals < SEVEN_SEALS_MAX_SEALS && g.day - ss.lastSealDay >= SEVEN_SEALS_INTERVAL_DAYS);

  if (shouldOpen) {
    ss.openedSeals += 1;
    if (ss.startedDay == null) ss.startedDay = g.day;
    ss.lastSealDay = g.day;
    const def = SEVEN_SEALS_DEFS[ss.openedSeals - 1];
    const pos = pickDeterministicRiftTile(g, ss.openedSeals, 0);
    const riftId = `rift-${ss.openedSeals}a`;
    const isPairedCoop = Boolean(g.coop) && (ss.openedSeals === 2 || ss.openedSeals === 4 || ss.openedSeals === 6);
    const pairedId = isPairedCoop ? `rift-${ss.openedSeals}b` : null;

    ss.activeRifts.push({
      id: riftId,
      sealIndex: ss.openedSeals,
      x: pos.x,
      y: pos.y,
      sectorLabel: regionAt(g, pos.x, pos.y).name,
      sealed: false,
      pairedRiftId: pairedId,
    });

    if (isPairedCoop && pairedId) {
      const posB = pickDeterministicRiftTile(g, ss.openedSeals, 1);
      ss.activeRifts.push({
        id: pairedId,
        sealIndex: ss.openedSeals,
        x: posB.x,
        y: posB.y,
        sectorLabel: regionAt(g, posB.x, posB.y).name,
        sealed: false,
        pairedRiftId: riftId,
      });
    }

    if (g.marketState) {
      for (const good of MARKET_GOODS) {
        const drift = def.marketDrift[good];
        if (drift) {
          g.marketState.priceIndex[good] = clampMarketIndex(g.marketState.priceIndex[good] + drift);
        }
      }
    }

    if (g.worldBoss?.alive) {
      g.worldBoss.waypoints = [{ x: pos.x, y: pos.y }, ...g.worldBoss.waypoints.slice(0, 3)];
      g.worldBoss.waypointIndex = 0;
      g.worldBoss.nextSectorLabel = regionAt(g, pos.x, pos.y).name;
    }

    pushWorldTicker(g, {
      day: g.day,
      category: "pleroma",
      speaker: `Siegel ${def.roman}`,
      text: `${def.name} bricht in ${regionAt(g, pos.x, pos.y).name}: ${def.blurb}`,
      targetPos: pos,
    });
    pushLog(g, `Die Sieben Siegel — ${def.roman}. ${def.name} öffnet sich (${regionAt(g, pos.x, pos.y).name}).`);
  }

  recomputeSealCrisisMetrics(g, ss);
  return ss;
}

export function sealPleromaRift(state: Game, riftId: string): Game {
  if (state.mode !== "map" && state.mode !== "town") {
    return noted(state, "Pleroma-Risse können nur auf der Weltkarte versiegelt werden.");
  }
  const ss0 = state.sevenSeals;
  if (!ss0) return noted(state, "Derzeit ist kein Pleroma-Riss aktiv.");
  const r0 = ss0.activeRifts.find((r) => r.id === riftId);
  if (!r0) return noted(state, "Unbekannter Pleroma-Riss.");
  if (r0.sealed) return noted(state, "Dieser Pleroma-Riss ist bereits versiegelt.");

  const p0 = state.players[state.turn];
  const dist = Math.abs(p0.hero.x - r0.x) + Math.abs(p0.hero.y - r0.y);
  if (dist > 2) {
    return noted(state, `Held muss in Reichweite (≤ 2 Felder) zum Riss stehen (aktuell ${dist}).`);
  }
  const canUseMana = (p0.hero.mana ?? 0) >= SEVEN_SEALS_RIFT_SEAL_COST.manaAlt;
  const resCost: Partial<Record<ResKey, number>> = {
    gold: SEVEN_SEALS_RIFT_SEAL_COST.gold,
    crystal: SEVEN_SEALS_RIFT_SEAL_COST.crystal,
  };
  if (!canUseMana && !canPay(p0.resources, resCost)) {
    return noted(
      state,
      `Benötigt ${SEVEN_SEALS_RIFT_SEAL_COST.manaAlt} Mana oder ${SEVEN_SEALS_RIFT_SEAL_COST.gold} Gold & ${SEVEN_SEALS_RIFT_SEAL_COST.crystal} Kristall.`,
    );
  }

  const g = cloneGame(state);
  const p = g.players[g.turn];
  const ss = g.sevenSeals!;
  const rift = ss.activeRifts.find((r) => r.id === riftId)!;

  if (canUseMana) {
    p.hero.mana = Math.max(0, (p.hero.mana ?? 0) - SEVEN_SEALS_RIFT_SEAL_COST.manaAlt);
  } else {
    pay(p.resources, resCost);
  }

  if (g.coop && rift.pairedRiftId) {
    const partner = ss.activeRifts.find((r) => r.id === rift.pairedRiftId);
    if (partner && !partner.sealed) {
      const partnerChanneled =
        partner.channeledBy != null &&
        partner.channeledBy !== g.turn &&
        partner.channeledDay != null &&
        g.day - partner.channeledDay <= 1;
      if (!partnerChanneled) {
        rift.channeledBy = g.turn;
        rift.channeledDay = g.day;
        pushLog(
          g,
          `${p.hero.name} kanalisiert das Koop-Siegel-Tor in ${rift.sectorLabel} — Partner muss das Gegentor bis Tag ${g.day + 1} schließen!`,
        );
        return g;
      }
      rift.sealed = true;
      rift.sealedBy = g.turn;
      rift.sealedDay = g.day;
      partner.sealed = true;
      partner.sealedBy = partner.channeledBy ?? otherIndex(g.turn);
      partner.sealedDay = g.day;
      ss.coopSyncCount += 1;
      g.players[0].resources.gold += 250;
      g.players[1].resources.gold += 250;
      g.players[0].resources.crystal += 2;
      g.players[1].resources.crystal += 2;
      recordFactionMemory(g, "guild", "common_enemy");
      recomputeSealCrisisMetrics(g, ss);
      pushWorldTicker(g, {
        day: g.day,
        category: "pleroma",
        speaker: "Koop-Versiegelung",
        text: `Synchrones Siegel-Tor in ${rift.sectorLabel} & ${partner.sectorLabel} geschlossen (+250 G, +2 K je Seite).`,
        targetPos: { x: rift.x, y: rift.y },
      });
      pushLog(g, `Koop-Siegel-Tore synchron versiegelt! (+250 Gold & +2 Kristall für beide Helden)`);
      return g;
    }
  }

  rift.sealed = true;
  rift.sealedBy = g.turn;
  rift.sealedDay = g.day;
  p.resources.gold += 200;
  if (!p.hero.troop) p.hero.xp += 180;
  recomputeSealCrisisMetrics(g, ss);
  if (ss.phase === "sealed") {
    p.resources.gold += 600;
    p.resources.crystal += 4;
    pushWorldTicker(g, {
      day: g.day,
      category: "pleroma",
      speaker: "Pleroma gebändigt",
      text: `Die Sieben Siegel des Demiurgen wurden an Tag ${g.day} gebändigt — die Kronmark übersteht die Endkrise!`,
    });
    pushLog(g, `Endkrise gemeistert: Die Sieben Siegel des Demiurgen sind versiegelt (+600 Gold, +4 Kristall)!`);
  } else {
    pushLog(g, `Pleroma-Riss in ${rift.sectorLabel} versiegelt (+200 Gold${p.hero.troop ? "" : ", +180 EP"}).`);
  }
  return g;
}

const DIFF_TO_CODE: Record<Difficulty, string> = {
  relaxed: "R",
  kronmark: "K",
  iron: "I",
};
const CODE_TO_DIFF: Record<string, Difficulty> = {
  R: "relaxed",
  K: "kronmark",
  I: "iron",
};

/** Siebter Teil des Codes; die Kronmark selbst hat keinen, damit alte Codes gleich bleiben. */
const BIOME_TO_CODE: Partial<Record<MapBiome, string>> = { frostmark: "F", aschewueste: "A", blutmoor: "B", welt: "W" };

export function encodeShareSeed(payload: ShareSeedPayload): string {
  const size = Math.max(24, Math.min(256, Math.floor(payload.size)));
  const seed = (Math.floor(payload.seed) >>> 0);
  const diffCode = DIFF_TO_CODE[payload.difficulty] ?? "K";
  const coopCode = payload.coop ? "C" : "S";
  let oathMask = 0;
  for (let i = 0; i < EXPEDITION_OATH_IDS.length; i++) {
    if (payload.oaths.includes(EXPEDITION_OATH_IDS[i])) oathMask |= 1 << i;
  }
  const biomeCode = payload.biome ? BIOME_TO_CODE[payload.biome] : undefined;
  return `KM2-${size}-${seed.toString(36).toUpperCase()}-${diffCode}-${coopCode}-${oathMask}${biomeCode ? `-${biomeCode}` : ""}`;
}

export function decodeShareSeed(code: string): ShareSeedPayload | null {
  if (typeof code !== "string") return null;
  const parts = code.trim().toUpperCase().split("-");
  if ((parts.length !== 6 && parts.length !== 7) || parts[0] !== "KM2") return null;
  const biome = (Object.keys(BIOME_TO_CODE) as MapBiome[]).find((b) => BIOME_TO_CODE[b] === parts[6]);
  if (parts.length === 7 && !biome) return null;
  if (!/^\d+$/.test(parts[1]) || !/^[0-9A-Z]+$/.test(parts[2]) || !/^\d+$/.test(parts[5])) return null;
  const size = Number.parseInt(parts[1], 10);
  const seed = Number.parseInt(parts[2], 36);
  const difficulty = CODE_TO_DIFF[parts[3]];
  const coop = parts[4] === "C" ? true : parts[4] === "S" ? false : null;
  const oathMask = Number.parseInt(parts[5], 10);
  if (
    !Number.isFinite(size) || size < 24 || size > 256 ||
    !Number.isFinite(seed) || seed < 0 || seed > 0xffffffff ||
    !difficulty || coop === null ||
    !Number.isFinite(oathMask) || oathMask < 0 || oathMask >= (1 << EXPEDITION_OATH_IDS.length)
  ) {
    return null;
  }
  const oaths: ExpeditionOathId[] = [];
  for (let i = 0; i < EXPEDITION_OATH_IDS.length; i++) {
    if ((oathMask & (1 << i)) !== 0) oaths.push(EXPEDITION_OATH_IDS[i]);
  }
  return { size, seed, difficulty, coop, oaths, ...(parts.length === 7 ? { biome } : {}) };
}

export type ExpeditionSeedDecodeResult =
  | { ok: true; payload: ShareSeedPayload; format: "km2" | "km1" }
  | { ok: false; errorDe: string };

/** Befehl D Punkt 5: Deterministischer Expeditions-Seed-Code-Encoder (KM2-Format). */
export function encodeExpeditionSeedCode(payload: ShareSeedPayload): string {
  return encodeShareSeed(payload);
}

/**
 * Befehl D Punkt 5: Deterministischer Expeditions-Seed-Code-Decoder.
 * Unterstützt KM2-Codes (vollständig) sowie Legacy-KM-Codes mit klarer deutscher Fehlermeldung.
 */
export function decodeExpeditionSeedCode(code: string): ExpeditionSeedDecodeResult {
  if (typeof code !== "string" || !code.trim()) {
    return {
      ok: false,
      errorDe: "Bitte gib einen gültigen Expeditions-Seed-Code ein (z. B. KM2-84-3VE3-K-S-0).",
    };
  }
  const trimmed = code.trim();
  const km2 = decodeShareSeed(trimmed);
  if (km2) return { ok: true, payload: km2, format: "km2" };

  const km1 = parseSeedCode(trimmed);
  if (km1) {
    return {
      ok: true,
      format: "km1",
      payload: {
        size: km1.size,
        seed: km1.seed,
        difficulty: "kronmark",
        coop: false,
        oaths: [],
      },
    };
  }

  return {
    ok: false,
    errorDe: "Ungültiger Expeditions-Seed-Code. Erwartetes Format: KM2-<Größe>-<Seed>-<R|K|I>-<S|C>-<Schwüre> oder KM-<Seed>-<Größe>-<Haltung>.",
  };
}

export const EXPEDITION_CHRONICLE_KEY = "kronmark-chronicle-v1";

/** Wertung einer Partie, Zeile für Zeile. Die Zeilen ergeben zusammen genau `total`. */
export function expeditionScore(
  g: Game,
  outcome: ExpeditionChronicleEntry["outcome"],
): { total: number; lines: { label: string; points: number }[] } {
  const won = outcome === "victory" || outcome === "sealed";
  const seals = g.sevenSeals?.sealedCount ?? 0;
  const towns = g.towns.filter((t) => t.owner === 0 || (g.coop && t.owner === 1)).length;
  const difficulty = g.difficulty ?? "kronmark";
  const lines = [
    won ? { label: "Sieg", points: 1000 } : { label: "Feldzug gewagt", points: outcome === "ongoing" ? 300 : 150 },
    // Nur ein Sieg wird durch Tempo besser; wer verliert, bekommt Punkte fürs Durchhalten.
    outcome === "defeat"
      ? { label: `${g.day} ${g.day === 1 ? "Tag" : "Tage"} standgehalten`, points: Math.min(60, g.day) * 5 }
      : { label: `Tempo: Tag ${g.day}`, points: Math.max(0, 60 - g.day) * 10 },
    { label: `Festungen: ${towns}`, points: towns * 150 },
    { label: `Siegel verschlossen: ${seals}`, points: seals * 250 },
  ].filter((l) => l.points > 0);
  const base = lines.reduce((sum, l) => sum + l.points, 0);
  const add = (label: string, pct: number) => { if (pct) lines.push({ label: `${label} (${pct > 0 ? "+" : "−"}${Math.abs(pct)} %)`, points: Math.round((base * pct) / 100) }); };
  add(`Schwierigkeit ${DIFFICULTIES[difficulty].name}`, DIFFICULTY_SCORE_PCT[difficulty]);
  for (const o of g.oaths ?? []) add(`Schwur ${EXPEDITION_OATHS[o].name}`, EXPEDITION_OATHS[o].scoreBonusPct);
  return { total: lines.reduce((sum, l) => sum + l.points, 0), lines };
}

export function buildExpeditionChronicleEntry(
  g: Game,
  outcome: ExpeditionChronicleEntry["outcome"],
): ExpeditionChronicleEntry {
  const oaths = g.oaths ?? [];
  const sealsSealed = g.sevenSeals?.sealedCount ?? 0;
  const score = expeditionScore(g, outcome).total;
  const shareCode = encodeShareSeed({
    size: g.w,
    seed: g.seed,
    difficulty: g.difficulty ?? "kronmark",
    coop: Boolean(g.coop),
    oaths,
    biome: g.biome,
  });
  return {
    id: `chr-${shareCode}-${g.day}-${outcome}-${score}`,
    shareCode,
    seed: g.seed,
    size: g.w,
    difficulty: g.difficulty ?? "kronmark",
    coop: Boolean(g.coop),
    oaths: [...oaths],
    outcome,
    days: g.day,
    sealsSealed,
    score,
    heroName: g.players[0].hero.name,
    recordedAtDay: g.day,
    rules: 2,
    ...(getGameMode(g) === "hotseat" ? { hotseat: true as const } : {}),
  };
}

/** Der beste frühere Feldzug dieser Spielweise und der beste auf derselben Karte; die laufende Partie zählt nicht mit. */
export function expeditionBest(
  g: Game,
  outcome: ExpeditionChronicleEntry["outcome"],
): { best: ExpeditionChronicleEntry | null; onMap: ExpeditionChronicleEntry | null } {
  const own = buildExpeditionChronicleEntry(g, outcome);
  const earlier = loadExpeditionChronicle().filter((e) => e.id !== own.id && isRanked(e) && e.coop === own.coop);
  const map = (e: ExpeditionChronicleEntry) => `${e.seed} ${e.size} ${decodeShareSeed(e.shareCode)?.biome ?? "kronmark"}`;
  return { best: topEntry(earlier), onMap: topEntry(earlier.filter((e) => map(e) === map(own))) };
}

const isRanked = (e: ExpeditionChronicleEntry) => e.rules === 2 && !e.hotseat;
const topEntry = (list: ExpeditionChronicleEntry[]) => list.reduce<ExpeditionChronicleEntry | null>((top, e) => (top && top.score >= e.score ? top : e), null);

export function loadExpeditionChronicle(): ExpeditionChronicleEntry[] {
  try {
    const raw = localStorage.getItem(EXPEDITION_CHRONICLE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.slice(0, 20) : [];
  } catch {
    return [];
  }
}

export function recordExpeditionChronicle(
  g: Game,
  outcome: ExpeditionChronicleEntry["outcome"],
): ExpeditionChronicleEntry {
  const entry = buildExpeditionChronicleEntry(g, outcome);
  try {
    const prev = loadExpeditionChronicle().filter((e) => e.id !== entry.id);
    const all = [entry, ...prev];
    // Beim Kürzen bleiben je Spielweise die zwei besten Partien stehen: die Bestmarke und die Marke davor.
    const tops = [false, true].flatMap((coop) => all.filter((e) => isRanked(e) && e.coop === coop).sort((a, b) => b.score - a.score).slice(0, 2));
    while (all.length > 20) all.splice(all.lastIndexOf(all.filter((e) => !tops.includes(e)).at(-1)!), 1);
    localStorage.setItem(EXPEDITION_CHRONICLE_KEY, JSON.stringify(all));
  } catch {
    /* ignore storage quota */
  }
  return entry;
}

export function clearExpeditionChronicle(): void {
  try {
    localStorage.removeItem(EXPEDITION_CHRONICLE_KEY);
  } catch {
    /* ignore */
  }
}


// ── Pass 20: 3-Akt-Kampagne mit verzweigten Entscheidungen ──

function createInitialCampaignState(day: number): CampaignState {
  return {
    currentAct: 1,
    pendingAct: day >= 1 ? 1 : null,
    choices: {},
    completedActs: [],
    chronicleNotes: [],
  };
}

export function getCampaignState(g: Game): CampaignState {
  if (!g.campaign) {
    return createInitialCampaignState(g.day);
  }
  return {
    currentAct: g.campaign.currentAct,
    pendingAct: g.campaign.pendingAct,
    choices: { ...g.campaign.choices },
    completedActs: [...g.campaign.completedActs],
    chronicleNotes: [...g.campaign.chronicleNotes],
  };
}

export function tickCampaignChapter(g: Game): CampaignState {
  if (!g.campaign) {
    g.campaign = createInitialCampaignState(g.day);
  }
  const c = g.campaign;
  const act1Done = Boolean(c.choices[1]);
  const act2Done = Boolean(c.choices[2]);
  const act3Done = Boolean(c.choices[3]);

  if (!act1Done) {
    c.currentAct = 1;
    c.pendingAct = g.day >= 1 ? 1 : null;
    return getCampaignState(g);
  }

  if (!act2Done) {
    if (g.day >= 11) {
      const newlyUnlocked = c.pendingAct !== 2;
      c.currentAct = 2;
      c.pendingAct = 2;
      if (newlyUnlocked) {
        const ch = CAMPAIGN_CHAPTERS_DE[1];
        pushWorldTicker(g, {
          day: g.day,
          category: "diplomacy",
          speaker: "Kronmark-Chronik",
          text: `${ch.title} erwacht — eine Entscheidung über das Gefäß des Demiurgen steht an.`,
        });
      }
    } else {
      c.currentAct = 1;
      c.pendingAct = null;
    }
    return getCampaignState(g);
  }

  if (!act3Done) {
    const crisisActive = Boolean(g.sevenSeals && g.sevenSeals.openedSeals > 0);
    if (g.day >= 25 || crisisActive) {
      const newlyUnlocked = c.pendingAct !== 3;
      c.currentAct = 3;
      c.pendingAct = 3;
      if (newlyUnlocked) {
        const ch = CAMPAIGN_CHAPTERS_DE[2];
        pushWorldTicker(g, {
          day: g.day,
          category: "diplomacy",
          speaker: "Kronmark-Chronik",
          text: `${ch.title} bricht an — die Wahl zwischen Pleroma-Opfer und Archonten-Tribut entscheidet die Endkrise.`,
        });
      }
    } else {
      c.currentAct = 2;
      c.pendingAct = null;
    }
    return getCampaignState(g);
  }

  c.currentAct = 3;
  c.pendingAct = null;
  return getCampaignState(g);
}

export function chooseCampaignBranch(state: Game, actId: CampaignActId, choiceId: string): Game {
  const chapter = CAMPAIGN_CHAPTERS_DE.find((ch) => ch.act === actId);
  if (!chapter) return state;
  const choice = chapter.choices.find((ch) => ch.id === choiceId);
  if (!choice) return state;

  const existing = state.campaign;
  if (existing?.choices?.[actId]) return state; // Einmal pro Akt wählbar (idempotent)
  if (actId === 2 && !existing?.choices?.[1]) return state;
  if (actId === 3 && !existing?.choices?.[2]) return state;
  const crisisActive = Boolean(state.sevenSeals && state.sevenSeals.openedSeals > 0);
  if (state.day < chapter.minDay && !(actId === 3 && crisisActive)) return state;

  const g = cloneGame(state);
  if (!g.campaign) {
    g.campaign = createInitialCampaignState(g.day);
  }
  const c = g.campaign;
  const side = g.turn;
  const p = g.players[side];
  const ownTowns = g.towns.filter((t) => t.owner === side);

  if (actId === 1 && choiceId === "iron_confiscation") {
    p.resources.gold += 500;
    p.resources.ore += 5;
    for (const t of ownTowns) {
      const eco = ensureTownEconomy(t);
      eco.order = Math.max(-100, Math.min(100, eco.order - 12));
    }
    recordFactionMemory(g, "guild", "high_tariff", -10);
    recordFactionMemory(g, "order", "embargo", -15);
  } else if (actId === 1 && choiceId === "hermetic_pact") {
    p.resources.gold = Math.max(0, p.resources.gold - 250);
    if (p.research?.active) {
      p.research.active.daysLeft = Math.max(1, p.research.active.daysLeft - 2);
    } else {
      const h = chiefOf(p);
      h.xp = (h.xp ?? 0) + 250;
      h.maxMana = (h.maxMana ?? 0) + 10;
      h.mana = Math.min(h.maxMana, (h.mana ?? 0) + 10);
    }
    recordFactionMemory(g, "order", "shared_defense", 18);
    recordFactionMemory(g, "guild", "trade_pact", 15);
  } else if (actId === 2 && choiceId === "relic_dissection") {
    p.resources.crystal += 2;
    p.resources.gems += 2;
    recordFactionMemory(g, "calder", "embargo", -18);
  } else if (actId === 2 && choiceId === "seal_anchoring") {
    for (const t of ownTowns) {
      const eco = ensureTownEconomy(t);
      eco.order = Math.max(-100, Math.min(100, eco.order + 15));
      for (const slot of eco.slots) {
        if (slot?.chain === "bastion" && slot.building) {
          slot.building.daysLeft = Math.max(1, slot.building.daysLeft - 1);
        }
      }
      if (!t.garrison) t.garrison = [];
      const pikeStack = t.garrison.find((s) => s.unitId === "pike");
      if (pikeStack) pikeStack.count += 4;
      else t.garrison.push({ unitId: "pike", count: 4 });
    }
    recordFactionMemory(g, "order", "shared_defense", 15);
  } else if (actId === 3 && choiceId === "pleroma_sacrifice") {
    p.resources.gold = Math.max(0, p.resources.gold - 300);
    p.resources.crystal = Math.max(0, p.resources.crystal - 2);
    p.resources.gems = Math.max(0, p.resources.gems - 1);
    const openRift = g.sevenSeals?.activeRifts.find((r) => !r.sealed);
    if (openRift && g.sevenSeals) {
      openRift.sealed = true;
      openRift.sealedBy = side;
      openRift.sealedDay = g.day;
      g.sevenSeals.sealedCount = g.sevenSeals.activeRifts.filter((r) => r.sealed).length;
      if (g.sevenSeals.openedSeals > 0 && g.sevenSeals.sealedCount >= g.sevenSeals.openedSeals) {
        g.sevenSeals.phase = "sealed";
        g.sevenSeals.resolvedDay = g.day;
      }
    }
    const h = chiefOf(p);
    h.attack += 1;
    h.xp = (h.xp ?? 0) + 300;
    recordFactionMemory(g, "order", "common_enemy", 20);
  } else if (actId === 3 && choiceId === "archon_tribute") {
    p.resources.gold += 400;
    for (const tr of g.tradeRoutes ?? []) {
      if (tr.owner === side) {
        tr.escortLevel = Math.max(1, tr.escortLevel) as 0 | 1 | 2;
        tr.raidedDaysLeft = 0;
      }
    }
    recordFactionMemory(g, "guild", "trade_pact", 18);
    recordFactionMemory(g, "order", "treaty_broken", -20);
  }

  c.choices[actId] = choiceId;
  if (!c.completedActs.includes(actId)) {
    c.completedActs = [...c.completedActs, actId].sort((a, b) => a - b);
  }
  c.pendingAct = null;

  const note = `Tag ${g.day} · ${chapter.title}: ${choice.title} (${choice.consequenceLabel})`;
  c.chronicleNotes = [...c.chronicleNotes, note].slice(-12);
  pushLog(g, `Kampagne — ${chapter.title}: ${choice.title} gewählt.`);
  pushWorldTicker(g, {
    day: g.day,
    category: "diplomacy",
    speaker: "Kronmark-Chronik",
    text: `${chapter.title}: ${choice.title} — ${choice.subtitle}.`,
  });

  tickCampaignChapter(g);
  return g;
}

export {
  SIEGE_WALL_COL,
  SIEGE_GATE_ROW,
  SIEGE_GATE_PROP_ID,
  SIEGE_GATE_HP_BY_TIER,
  SIEGE_WALL_COVER_PCT,
  CAMPAIGN_CHAPTERS_DE,
  type CampaignActId,
  type CampaignChoiceDef,
  type CampaignChapterDef,
  FORTRESS_BATTLEFIELD_RADIUS,
  NIGREDO_RELIQUARY_DISCOUNT_PCT,
  IRON_TITHE_RELIQUARY_DISCOUNT_PCT,
  MAX_RELIQUARY_DISCOUNT_PCT,
  SEVEN_SEALS_START_DAY,
  SEVEN_SEALS_ARCHON_OATH_START_DAY,
  SEVEN_SEALS_INTERVAL_DAYS,
  SEVEN_SEALS_MAX_SEALS,
  SEVEN_SEALS_RIFT_SEAL_COST,
  SEVEN_SEALS_DEFS,
  SEAL_PHASE_LABELS_DE,
  EXPEDITION_OATH_IDS,
  EXPEDITION_OATHS,
  CALDER_TECH_COUNTER_DE,
  type SealCrisisPhase,
  type SealDef,
  type ExpeditionOathId,
  type ExpeditionOathDef,
} from "./content";

export const ENGINE_BLURB_ROOTS: readonly unknown[] = [DIFFICULTIES, HERO_SPECS, HERO_STANCES, CROWN_DECREES, COUNCIL_TECHS, CALDER_BOSS_SPEC, WAR_CHEST_ACTIONS, MAP_EVENTS, CRISIS_EVENTS, TRADE_PREVIEW_SPEC, TOWN_BRANCHES, CREEDS];
