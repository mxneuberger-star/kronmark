export const RES_KEYS = ["gold", "wood", "ore", "crystal", "gems"] as const;
export type ResKey = (typeof RES_KEYS)[number];

export type UnitId = "pike" | "bow" | "rider" | "wolf" | "bandit" | "ogre" | "wyrm" | "alchemist" | "automaton" | "inquisitor";
export type BuildingId =
  | "hall"
  | "watch"
  | "barracks"
  | "range"
  | "stable"
  | "market"
  | "citadel"
  | "spire"
  | "sawmill"
  | "foundry"
  | "silo"
  | "tavern";

export type FactionId = "crown" | "wild";

export interface UnitDef {
  id: UnitId;
  name: string;
  upgradedName: string;
  faction: FactionId;
  attack: number;
  defense: number;
  min: number;
  max: number;
  health: number;
  speed: number;
  growth: number;
  ranged: boolean;
  cost: Partial<Record<ResKey, number>>;
}

export interface BuildingDef {
  id: BuildingId;
  name: string;
  blurb: string;
  cost: Partial<Record<ResKey, number>>;
  requires: BuildingId[];
  recruits?: UnitId;
  /** So viele Tage sind die Bauleute gebunden, ohne Angabe einer. */
  days?: number;
}

export const UNITS: Record<UnitId, UnitDef> = {
  pike: {
    id: "pike",
    faction: "crown",
    name: "Pikenwache",
    upgradedName: "Blut-Hellebardier",
    attack: 4,
    defense: 5,
    min: 1,
    max: 3,
    health: 10,
    speed: 4,
    growth: 14,
    ranged: false,
    cost: { gold: 60 },
  },
  bow: {
    id: "bow",
    faction: "crown",
    name: "Langbogen",
    upgradedName: "Scharfschütze",
    attack: 6,
    defense: 3,
    min: 2,
    max: 4,
    health: 8,
    speed: 6,
    growth: 8,
    ranged: true,
    cost: { gold: 110 },
  },
  rider: {
    id: "rider",
    faction: "crown",
    name: "Rittmeister",
    upgradedName: "Eisengardist",
    attack: 8,
    defense: 6,
    min: 3,
    max: 5,
    health: 22,
    speed: 7,
    growth: 4,
    ranged: false,
    cost: { gold: 230, ore: 1 },
  },
  wolf: {
    id: "wolf",
    faction: "wild",
    name: "Wolf",
    upgradedName: "Schattenwolf",
    attack: 3,
    defense: 2,
    min: 1,
    max: 2,
    health: 6,
    speed: 6,
    growth: 0,
    ranged: false,
    cost: {},
  },
  bandit: {
    id: "bandit",
    faction: "wild",
    name: "Wegelagerer",
    upgradedName: "Henker",
    attack: 4,
    defense: 3,
    min: 2,
    max: 3,
    health: 9,
    speed: 5,
    growth: 0,
    ranged: true,
    cost: {},
  },
  ogre: {
    id: "ogre",
    faction: "wild",
    name: "Oger",
    upgradedName: "Kriegsschlächter",
    attack: 8,
    defense: 4,
    min: 4,
    max: 6,
    health: 30,
    speed: 4,
    growth: 0,
    ranged: false,
    cost: {},
  },
  wyrm: {
    id: "wyrm",
    faction: "wild",
    name: "Wyrm",
    upgradedName: "Aschewyrm",
    attack: 9,
    defense: 7,
    min: 5,
    max: 8,
    health: 40,
    speed: 7,
    growth: 0,
    ranged: false,
    cost: {},
  },
  alchemist: {
    id: "alchemist",
    faction: "crown",
    name: "Nigredo-Alchemist",
    upgradedName: "Meister-Destillateur",
    attack: 5,
    defense: 4,
    min: 2,
    max: 4,
    health: 14,
    speed: 4,
    growth: 4,
    ranged: true,
    cost: { gold: 260, crystal: 1 },
  },
  automaton: {
    id: "automaton",
    faction: "crown",
    name: "Relikt-Automat",
    upgradedName: "Archon-Koloss",
    attack: 9,
    defense: 8,
    min: 4,
    max: 6,
    health: 34,
    speed: 3,
    growth: 2,
    ranged: false,
    cost: { gold: 380, ore: 2 },
  },
  inquisitor: {
    id: "inquisitor",
    faction: "crown",
    name: "Siegel-Inquisitorin",
    upgradedName: "Pleroma-Inquisitorin",
    attack: 8,
    defense: 6,
    min: 3,
    max: 5,
    health: 20,
    speed: 6,
    growth: 3,
    ranged: false,
    cost: { gold: 320, crystal: 1, gems: 1 },
  },
};

export const BUILDINGS: BuildingDef[] = [
  {
    id: "hall",
    name: "Rathaus",
    blurb: "Steht schon. Bringt jeden Tag Gold.",
    cost: {},
    requires: [],
  },
  {
    id: "watch",
    name: "Wachturm",
    blurb: "Torhaus. Ohne ihn kein Heer. Die Stadt sieht weiter, Minen bis 7 Felder entfernt sind vor Streifzügen sicher.",
    cost: { gold: 1000, wood: 5 },
    requires: [],
  },
  {
    id: "barracks",
    name: "Kaserne",
    blurb: "Hebt Pikenwachen aus.",
    cost: { gold: 1500, wood: 5, ore: 5 },
    requires: ["watch"],
    recruits: "pike",
  },
  {
    id: "range",
    name: "Schießstand",
    blurb: "Hebt Langbogen aus.",
    cost: { gold: 1800, wood: 5, ore: 5 },
    days: 2,
    requires: ["watch"],
    recruits: "bow",
  },
  {
    id: "stable",
    name: "Stall",
    blurb: "Hebt Rittmeister aus.",
    cost: { gold: 2500, wood: 10, ore: 5 },
    days: 3,
    requires: ["barracks"],
    recruits: "rider",
  },
  {
    id: "market",
    name: "Markt",
    blurb: "Kauft und verkauft Holz, Erz, Kristall und Edelsteine. Mehr Tagesgold.",
    cost: { gold: 500, wood: 5 },
    requires: [],
  },
  {
    id: "citadel",
    name: "Zitadelle",
    blurb: "Anderthalb Wochenwuchs in jedem Haus, das schon steht.",
    cost: { gold: 2000, wood: 8, ore: 8 },
    days: 4,
    requires: ["hall"],
  },
  {
    id: "sawmill",
    name: "Holzhof",
    blurb: "Fördert jeden Tag +2 Holz direkt in der Festung.",
    cost: { gold: 900, ore: 3 },
    requires: ["hall"],
  },
  {
    id: "foundry",
    name: "Erzschmelze",
    blurb: "Fördert jeden Tag +2 Erz direkt in der Festung.",
    cost: { gold: 1000, wood: 5 },
    requires: ["hall"],
  },
  {
    id: "silo",
    name: "Rohstoffsilo",
    blurb: "Bringt täglich +300 Gold, +1 Kristall und +1 Edelstein.",
    cost: { gold: 1800, wood: 6, ore: 6 },
    days: 3,
    requires: ["market"],
  },
  {
    id: "spire",
    name: "Magierturm",
    blurb: "Der Bannerherr schlägt härter (+2 Angriff) und erhält das Zauberbuch (12 Punkte).",
    cost: { gold: 2000, ore: 5, crystal: 2 },
    days: 3,
    requires: ["watch"],
  },
  {
    id: "tavern",
    name: "Gaststätte",
    blurb: "Hier heuerst du weitere Helden an. Geschlagene Helden warten hier auf ihre Rückkehr.",
    cost: { gold: 600, wood: 5 },
    requires: ["hall"],
  },
];

export const RES_LABEL: Record<ResKey, string> = {
  gold: "Gold",
  wood: "Holz",
  ore: "Erz",
  crystal: "Kristall",
  gems: "Edelsteine",
};

export const MARKET_GOODS = ["wood", "ore", "crystal", "gems"] as const;
export type MarketGood = (typeof MARKET_GOODS)[number];

/** Festpreise im Kauf; `sellGold` ist nur noch Obergrenze, den Ankaufspreis bestimmt der Regionalmarkt (`townMarketRate`). */
export const MARKET: Record<MarketGood, { buyGold: number; buyQty: number; sellGold: number; sellQty: number }> = {
  wood: { buyGold: 500, buyQty: 2, sellGold: 250, sellQty: 2 },
  ore: { buyGold: 500, buyQty: 2, sellGold: 250, sellQty: 2 },
  crystal: { buyGold: 800, buyQty: 1, sellGold: 400, sellQty: 1 },
  gems: { buyGold: 800, buyQty: 1, sellGold: 400, sellQty: 1 },
};

export const SKILL_IDS = [
  "offense",
  "armorer",
  "archery",
  "logistics",
  "pathfinding",
  "scouting",
  "estates",
  "luck",
  "tactics",
  "runeflow",
  "shieldwall",
  "focus_channel",
] as const;
export type SkillId = (typeof SKILL_IDS)[number];

export const SKILLS: Record<SkillId, { name: string; blurb: string; max: number; branch?: TalentBranchId; tier?: 1 | 2; synergy?: string }> = {
  offense: { name: "Angriff", blurb: "Nahkampf +12% je Rang. Mit Pikenbanner noch +10%.", max: 3, branch: "warfare", tier: 1, synergy: "Pikenbanner" },
  armorer: { name: "Harnisch", blurb: "Erlittener Schaden −8% je Rang. Mit Schild: einmal je Schlacht Verteidigen.", max: 3, branch: "warfare", tier: 1, synergy: "Schild" },
  archery: { name: "Bogenkunst", blurb: "Fernkampf +15% je Rang. Mit Bogensehne: Salve.", max: 3, branch: "arcane", tier: 1, synergy: "Bogensehne" },
  logistics: { name: "Logistik", blurb: "+3 Marsch je Rang. Mit Stiefeln: einmal Eilmarsch.", max: 3, branch: "empire", tier: 1, synergy: "Marschstiefel" },
  pathfinding: { name: "Pfadkunde", blurb: "Rang 1: Wald kostet 1. Rang 2: auch Sand. Eilmarsch macht Sand schon ab Rang 1 leicht.", max: 2, branch: "empire", tier: 2, synergy: "Späher-Gespann" },
  scouting: { name: "Kundschaft", blurb: "+1 Sicht je Rang. Mit Fernglas: einmal weiter spähen.", max: 3, branch: "arcane", tier: 2, synergy: "Fernglas" },
  estates: { name: "Güter", blurb: "+200 Gold am Tag je Rang. Mit Kassenbuch: einmal sofort Gold.", max: 3, branch: "empire", tier: 1, synergy: "Kassenbuch" },
  luck: { name: "Glück", blurb: "Je Rang 12% auf anderthalben Schaden. Mit Klee einmal erzwingen.", max: 3, branch: "empire", tier: 2, synergy: "Schicksals-Siegel" },
  tactics: { name: "Taktik", blurb: "+1 Initiative je Rang. Bleibt, wenn der Haufen wartet.", max: 2, branch: "warfare", tier: 2, synergy: "Sturmbanner" },
  runeflow: { name: "Runenfluss", blurb: "+2 Mana-Regen/Tag & +8% Zaubermacht je Rang.", max: 3, branch: "arcane", tier: 1, synergy: "Aschemantel" },
  shieldwall: { name: "Schildwall", blurb: "Halten senkt Schaden zusätzlich um 15% & Gegenschlag +10% je Rang.", max: 2, branch: "warfare", tier: 2, synergy: "Runenplatte" },
  focus_channel: { name: "Fokus-Kanal", blurb: "Zauber ignorieren 20% Deckung & Wehrgang je Rang.", max: 2, branch: "arcane", tier: 2, synergy: "Runenring" },
};

// ── Welle A: 5 Kern-Attribute, Point-Buy & Breakpoints ──
export const HERO_ATTR_IDS = ["might", "fortitude", "arcana", "knowledge", "command"] as const;
export type HeroAttrId = (typeof HERO_ATTR_IDS)[number];
export type HeroAttributes = Record<HeroAttrId, number>;

export const HERO_POINT_BUY_BUDGET = 10;
export const HERO_ATTR_START_MAX = 5;
export const HERO_ATTR_CAP = 10;
export const HERO_ATTR_BREAKPOINT = 4;

export interface HeroAttrDef {
  id: HeroAttrId;
  name: string;
  short: string;
  perPoint: string;
  breakpointName: string;
  breakpointDesc: string;
}

export const HERO_ATTR_DEFS: Record<HeroAttrId, HeroAttrDef> = {
  might: {
    id: "might",
    name: "Kriegsmacht",
    short: "Macht",
    perPoint: "+1 Armee-Angriff (+5 % Waffenschaden je Überschuss).",
    breakpointName: "Brecher-Wucht",
    breakpointDesc: "Ab 4: +10 % Kombo-Schaden auf alle Status-Kombos.",
  },
  fortitude: {
    id: "fortitude",
    name: "Standhaftigkeit",
    short: "Standh.",
    perPoint: "+1 Armee-Verteidigung (spürbar weniger erlittener Schaden).",
    breakpointName: "Eisernes Geleit",
    breakpointDesc: "Ab 4: +1 Verteidigung beim Halten & Rückstoß-Immunität.",
  },
  arcana: {
    id: "arcana",
    name: "Zaubermacht",
    short: "Arkan",
    perPoint: "+12 % Zauberschaden & Wirkungsstärke in der Vorschau.",
    breakpointName: "Arkaner Fokus",
    breakpointDesc: "Ab 4: Erster Zauber je Kampf kostet −1 Mana (mindestens 1).",
  },
  knowledge: {
    id: "knowledge",
    name: "Wissen",
    short: "Wissen",
    perPoint: "+4 Max-Mana & +1 Mana-Regeneration pro Tag.",
    breakpointName: "Runengedächtnis",
    breakpointDesc: "Ab 4: +1 Kampfzauber-Platz & +1 Start-Mana im Gefecht.",
  },
  command: {
    id: "command",
    name: "Führung",
    short: "Führ.",
    perPoint: "Ungerade Pkt.: +1 Marsch · Gerade Pkt.: +1 Moral & +1 Initiative.",
    breakpointName: "Feldherrn-Präsenz",
    breakpointDesc: "Ab 4: +1 Initiative für alle eigenen Haufen in Runde 1.",
  },
};

// ── Welle A: Helden-Archetypen (Klassen) ──
export const HERO_CLASS_IDS = ["commander", "arcanist", "ranger", "marshal"] as const;
export type HeroClassId = (typeof HERO_CLASS_IDS)[number];

export interface HeroClassDef {
  id: HeroClassId;
  name: string;
  epithet: string;
  doctrine: string;
  startSkill: SkillId;
  focusAttr: HeroAttrId;
  blurb: string;
}

export const HERO_CLASSES: Record<HeroClassId, HeroClassDef> = {
  commander: {
    id: "commander",
    name: "Feldherr",
    epithet: "der Eiserne",
    doctrine: "Frontlinie brechen, Moral halten, Nahkampf dominieren.",
    startSkill: "offense",
    focusAttr: "might",
    blurb: "Startet mit Angriff I (+12 % Nahkampf).",
  },
  arcanist: {
    id: "arcanist",
    name: "Arkanist",
    epithet: "der Runenweber",
    doctrine: "Zaubermacht bündeln, Mana-Fluss sichern, Feinde zersetzen.",
    startSkill: "runeflow",
    focusAttr: "arcana",
    blurb: "Startet mit Runenfluss I (+2 Mana-Regen/Tag, +8 % Zaubermacht).",
  },
  ranger: {
    id: "ranger",
    name: "Kundschafter",
    epithet: "der Schattenläufer",
    doctrine: "Fernkampf, Erstschlag-Initiative und präzise Flanken.",
    startSkill: "archery",
    focusAttr: "command",
    blurb: "Startet mit Bogenkunst I (+15 % Fernkampf).",
  },
  marshal: {
    id: "marshal",
    name: "Reichsmarschall",
    epithet: "der Kronvogt",
    doctrine: "Logistik, Nachschub und unaufhaltsame Belagerungskraft.",
    startSkill: "logistics",
    focusAttr: "fortitude",
    blurb: "Startet mit Logistik I (+3 Marschpunkte).",
  },
};

// ── Welle A: 3-Zweig-Talentbaum & Exklusive Meister-Keystones ──
export const TALENT_BRANCH_IDS = ["warfare", "arcane", "empire"] as const;
export type TalentBranchId = (typeof TALENT_BRANCH_IDS)[number];

export const HERO_KEYSTONE_IDS = [
  "breaker_doctrine",
  "iron_phalanx",
  "kill_zone",
  "pleroma_channel",
  "war_commissar",
  "blitz_march",
] as const;
export type HeroKeystoneId = (typeof HERO_KEYSTONE_IDS)[number];

export const MAX_HERO_KEYSTONES = 2;
export const TALENT_TIER2_REQ_POINTS = 2;
export const TALENT_KEYSTONE_REQ_POINTS = 4;

export interface HeroKeystoneDef {
  id: HeroKeystoneId;
  branch: TalentBranchId;
  name: string;
  blurb: string;
  synergy: string;
}

export const HERO_KEYSTONES: Record<HeroKeystoneId, HeroKeystoneDef> = {
  breaker_doctrine: {
    id: "breaker_doctrine",
    branch: "warfare",
    name: "Brecher-Doktrin",
    blurb: "+15 % Kombo-Schaden.",
    synergy: "Kriegsmacht 4+",
  },
  iron_phalanx: {
    id: "iron_phalanx",
    branch: "warfare",
    name: "Eiserne Phalanx",
    blurb: "Schild-Anker senkt Schaden mindestens um 20 %.",
    synergy: "Runenplatte",
  },
  kill_zone: {
    id: "kill_zone",
    branch: "arcane",
    name: "Todeszone",
    blurb: "+15 % Fernkampf-Schaden.",
    synergy: "Bogensehne",
  },
  pleroma_channel: {
    id: "pleroma_channel",
    branch: "arcane",
    name: "Pleroma-Kanal",
    blurb: "Erster Zauber −1 Mana & Start mit +1 Psionik-Resonanz.",
    synergy: "Aschezirkel",
  },
  war_commissar: {
    id: "war_commissar",
    branch: "empire",
    name: "Kriegskommissar",
    blurb: "−15 % Festungs-Unterhalt & +25 % Handelsrouten-Ertrag.",
    synergy: "Kassenbuch",
  },
  blitz_march: {
    id: "blitz_march",
    branch: "empire",
    name: "Blitzmarsch",
    blurb: "+2 Marschpunkte & +1 Initiative für alle Haufen in Runde 1.",
    synergy: "Späher-Gespann",
  },
};

export interface TalentBranchDef {
  id: TalentBranchId;
  label: string;
  tier1: readonly [SkillId, SkillId];
  tier2: readonly [SkillId, SkillId];
  keystones: readonly [HeroKeystoneId, HeroKeystoneId];
}

export const TALENT_TREE: Record<TalentBranchId, TalentBranchDef> = {
  warfare: {
    id: "warfare",
    label: "I. Kriegskunst",
    tier1: ["offense", "armorer"],
    tier2: ["tactics", "shieldwall"],
    keystones: ["breaker_doctrine", "iron_phalanx"],
  },
  arcane: {
    id: "arcane",
    label: "II. Arkane Macht & Fernkampf",
    tier1: ["archery", "runeflow"],
    tier2: ["scouting", "focus_channel"],
    keystones: ["kill_zone", "pleroma_channel"],
  },
  empire: {
    id: "empire",
    label: "III. Reich & Logistik",
    tier1: ["logistics", "estates"],
    tier2: ["pathfinding", "luck"],
    keystones: ["war_commissar", "blitz_march"],
  },
};

export const SLOT_IDS = ["weapon", "shield", "armor", "helm", "boots", "relic"] as const;
export type SlotId = (typeof SLOT_IDS)[number];

export const SLOT_LABEL: Record<SlotId, string> = {
  weapon: "Waffe",
  shield: "Schild",
  armor: "Rüstung",
  helm: "Helm",
  boots: "Stiefel",
  relic: "Reliquie",
};

export type ArtId =
  | "sword"
  | "mace"
  | "warhammer"
  | "shield"
  | "runeplate"
  | "ash_cloak"
  | "helm"
  | "boots"
  | "glass"
  | "ledger"
  | "string"
  | "banner"
  | "clover"
  | "ring"
  | "storm_banner"
  | "pendulum";

export const ARTS: Record<ArtId, { name: string; slot: SlotId; blurb: string; setId?: GearSetId; sourceTag?: string }> = {
  sword: { name: "Klinge", slot: "weapon", blurb: "+2 Angriff. Passiv.", sourceTag: "Schmiede" },
  mace: { name: "Streitkolben", slot: "weapon", blurb: "+1 Angriff und +10% Nahkampf, addiert zum Angriffsrang.", sourceTag: "Beute" },
  warhammer: { name: "Kriegshammer der Mark", slot: "weapon", blurb: "+2 Kriegsmacht (Angriff). Nahkampf-Haufen ignorieren 20% gegnerische Verteidigung.", sourceTag: "Ruine" },
  shield: { name: "Schild", slot: "shield", blurb: "+3 Rüstung. Mit Harnisch: einmal je Schlacht Verteidigen.", setId: "iron_crown", sourceTag: "Schmiede" },
  runeplate: { name: "Runenplatte", slot: "armor", blurb: "+3 Standhaftigkeit (Verteidigung) & Rückstoß-Immunität. Nachteil: −1 Marschpunkt.", sourceTag: "Beute" },
  ash_cloak: { name: "Aschemantel", slot: "armor", blurb: "+24% Zaubermacht & +6 Max-Mana. Erster Zauber je Kampf setzt Ziel in Brand.", setId: "ash_circle", sourceTag: "Ruine" },
  helm: { name: "Helm", slot: "helm", blurb: "+1 Angriff und +1 Rüstung. Passiv.", setId: "iron_crown", sourceTag: "Beute" },
  boots: { name: "Marschstiefel", slot: "boots", blurb: "+4 Marsch. Mit Logistik einmal Eilmarsch.", setId: "scout_rig", sourceTag: "Ruine" },
  glass: { name: "Fernglas", slot: "relic", blurb: "+2 Sicht. Mit Kundschaft einmal weiter spähen.", setId: "scout_rig", sourceTag: "Ruine" },
  ledger: { name: "Kassenbuch", slot: "relic", blurb: "+300 Gold am Tag. Mit Güter einmal sofort Gold.", sourceTag: "Beute" },
  string: { name: "Bogensehne", slot: "relic", blurb: "Mit Bogenkunst +15% Fernkampf und einmal Salve.", sourceTag: "Schmiede" },
  banner: { name: "Pikenbanner", slot: "relic", blurb: "Piken +25%. Mit Angriff +10% dazu. Einmal Ansturm.", sourceTag: "Ruine" },
  clover: { name: "Schicksals-Siegel", slot: "relic", blurb: "Ein Rang Fügung. Erzwingt beim nächsten Hieb einen kritischen Treffer.", sourceTag: "Beute" },
  ring: { name: "Runenring", slot: "relic", blurb: "+1 Angriff und +4 Max-Mana (mit Zauberbuch). Passiv.", setId: "ash_circle", sourceTag: "Schmiede" },
  pendulum: { name: "Das Pendel", slot: "relic", blurb: "Hebt den schwächeren Wert deines Helden, Angriff oder Verteidigung, um 3 und den stärkeren um 1. Sind beide gleich, steigen beide um 2.", sourceTag: "Höhle der zwei Feuer" },
  storm_banner: { name: "Sturmbanner", slot: "relic", blurb: "+2 Initiative für alle eigenen Haufen in Runde 1.", sourceTag: "Ruine" },
};

export const GEAR_SET_IDS = ["iron_crown", "ash_circle", "scout_rig"] as const;
export type GearSetId = (typeof GEAR_SET_IDS)[number];

export interface GearSetDef {
  id: GearSetId;
  name: string;
  pieces: readonly [ArtId, ArtId];
  blurb: string;
}

export const GEAR_SETS: Record<GearSetId, GearSetDef> = {
  iron_crown: {
    id: "iron_crown",
    name: "Eisenkronen-Rüstzeug",
    pieces: ["helm", "shield"],
    blurb: "+1 Moral & +10 % Verteidigung bei Belagerungen.",
  },
  ash_circle: {
    id: "ash_circle",
    name: "Aschezirkel-Insignien",
    pieces: ["ring", "ash_cloak"],
    blurb: "+15 % Zaubermacht & +2 Mana nach jedem gewonnenen Kampf.",
  },
  scout_rig: {
    id: "scout_rig",
    name: "Späher-Gespann",
    pieces: ["boots", "glass"],
    blurb: "+2 Marschpunkte & +1 Sichtweite.",
  },
};

export const BAG_MAX = 6;

export function buildingById(id: BuildingId): BuildingDef {
  return BUILDINGS.find((b) => b.id === id)!;
}

export type SpellSchool = "arcane" | "psionic";

export const PSY_SPELL_IDS = [
  "psy_mind_rend",
  "psy_telekinesis",
  "psy_aegis",
  "psy_shatter_will",
  "psy_precognition",
] as const;
export type PsySpellId = (typeof PSY_SPELL_IDS)[number];

export const SPELL_IDS = [
  "haste",
  "slow",
  "bolt",
  "bless",
  "ward",
  "shatter",
  ...PSY_SPELL_IDS,
] as const;
export type SpellId = (typeof SPELL_IDS)[number];

export interface SpellDef {
  id: SpellId;
  name: string;
  cost: number;
  target: "ally" | "enemy";
  school: SpellSchool;
  blurb: string;
}

export const PSY_SPEC = {
  mindRendBaseDmg: 20,
  mindRendArcane3Dmg: 26,
  mindRendLevelBonus: 2,
  mindRendLevelCap: 12,
  mindRendMoralePenalty: -1,
  mindRendCoverBypassPct: 0.5,
  telekinesisMaxPush: 2,
  telekinesisAutomatonPush: 1,
  telekinesisWallDmgPct: 0.14,
  telekinesisWallMinDmg: 5,
  telekinesisWallMaxDmg: 24,
  telekinesisUnitTargetDmgPct: 0.12,
  telekinesisUnitTargetMinDmg: 4,
  telekinesisUnitTargetMaxDmg: 20,
  telekinesisUnitOtherDmgPct: 0.09,
  telekinesisUnitOtherMinDmg: 3,
  telekinesisUnitOtherMaxDmg: 16,
  aegisRounds: 2,
  aegisDmgReduction: 0.3,
  shatterWillInitPenalty: 3,
  shatterWillRounds: 2,
  shatterWillAtkPenalty: 2,
  shatterWillMoralePenalty: -1,
  precognitionInitBonus: 3,
  precognitionRounds: 1,
  precognitionRetalBonus: 0.25,
  precognitionEvasionReduction: 0.2,
  resonanceThreshold: 2,
  resonanceDmgBonusPct: 0.2,
  resonanceTelekinesisBonusDmg: 4,
  minPsyMoraleDelta: -3,
} as const;

export const SPELLS: Record<SpellId, SpellDef> = {
  haste: { id: "haste", name: "Äther-Takt", cost: 3, target: "ally", school: "arcane", blurb: "+2 Initiative für einen eigenen Haufen." },
  slow: { id: "slow", name: "Langsam", cost: 3, target: "enemy", school: "arcane", blurb: "−2 Initiative für einen feindlichen Haufen." },
  bolt: { id: "bolt", name: "Blitz", cost: 4, target: "enemy", school: "arcane", blurb: "24 direkter Schaden auf einen feindlichen Haufen." },
  bless: { id: "bless", name: "Albedo-Siegel", cost: 3, target: "ally", school: "arcane", blurb: "+25% Schaden auf den nächsten Hieb." },
  ward: { id: "ward", name: "Schutzschild", cost: 3, target: "ally", school: "arcane", blurb: "−25% erlittener Schaden beim nächsten Treffer." },
  shatter: { id: "shatter", name: "Rüstungsbruch", cost: 3, target: "enemy", school: "arcane", blurb: "Macht Ziel bloß und löst Schild & Deckung." },
  psy_mind_rend: {
    id: "psy_mind_rend",
    name: "Gedankenriss",
    cost: 4,
    target: "enemy",
    school: "psionic",
    blurb: "Psionischer Schock (ignoriert Schild/Deckung teilweise) & −1 Moral auf das Ziel.",
  },
  psy_telekinesis: {
    id: "psy_telekinesis",
    name: "Telekinese-Stoß",
    cost: 4,
    target: "enemy",
    school: "psionic",
    blurb: "Stößt einen feindlichen Haufen bis zu 2 Felder zurück; Aufprall verursacht Kollisionsschaden.",
  },
  psy_aegis: {
    id: "psy_aegis",
    name: "Geistbarriere",
    cost: 3,
    target: "ally",
    school: "psionic",
    blurb: "Psionischer Schild (−30 % Schaden, 2 Rd.), löst Langsam & schützt vor Moralbruch.",
  },
  psy_shatter_will: {
    id: "psy_shatter_will",
    name: "Willensbruch",
    cost: 3,
    target: "enemy",
    school: "psionic",
    blurb: "−3 Initiative, −2 Angriff (2 Rd.) & −1 Moral auf einen feindlichen Haufen.",
  },
  psy_precognition: {
    id: "psy_precognition",
    name: "Präkognition",
    cost: 3,
    target: "ally",
    school: "psionic",
    blurb: "Taktische Voraussicht (1 Rd.): +3 Initiative, −20 % erlittener Schaden & +25 % Gegenschlag.",
  },
};

export type UnitBranch = "bulwark" | "reaper";

export interface UnitBranchDef {
  id: UnitBranch;
  name: string;
  atk: number;
  def: number;
  hpMult: number;
  dmgMult: number;
  speed: number;
  blurb: string;
}

export const UNIT_BRANCHES: Record<UnitId, Record<UnitBranch, UnitBranchDef>> = {
  pike: {
    bulwark: { id: "bulwark", name: "Phalanx-Bollwerk", atk: 1, def: 3, hpMult: 1.15, dmgMult: 1, speed: 0, blurb: "+3 Vert, +15 % LP – unerschütterlicher Schildwall." },
    reaper: { id: "reaper", name: "Henker-Pike", atk: 3, def: 0, hpMult: 1, dmgMult: 1.15, speed: 0, blurb: "+3 Ang, +15 % Schaden – spaltet Kavallerie & Bestien." },
  },
  bow: {
    bulwark: { id: "bulwark", name: "Belagerungs-Armbrust", atk: 1, def: 2, hpMult: 1.1, dmgMult: 1.1, speed: 0, blurb: "+2 Vert, +10 % LP & Schaden – durchschlägt Platten." },
    reaper: { id: "reaper", name: "Blutpfeil-Jäger", atk: 3, def: 0, hpMult: 1, dmgMult: 1.05, speed: 1, blurb: "+3 Ang, +1 Initiative – schneller Salvensturm." },
  },
  rider: {
    bulwark: { id: "bulwark", name: "Obsidian-Kataphrakt", atk: 1, def: 3, hpMult: 1.15, dmgMult: 1, speed: 0, blurb: "+3 Vert, +15 % LP – schwer gepanzerter Durchbruch." },
    reaper: { id: "reaper", name: "Blutlanzer", atk: 3, def: 0, hpMult: 1, dmgMult: 1.12, speed: 1, blurb: "+3 Ang, +12 % Schaden, +1 Initiative – verheerender Ansturm." },
  },
  wolf: {
    bulwark: { id: "bulwark", name: "Alpha-Rudelführer", atk: 1, def: 2, hpMult: 1.15, dmgMult: 1, speed: 0, blurb: "+2 Vert, +15 % LP – zähes Schattenrudel." },
    reaper: { id: "reaper", name: "Kehlenreißer", atk: 3, def: 0, hpMult: 1, dmgMult: 1.15, speed: 1, blurb: "+3 Ang, +15 % Schaden, +1 Initiative – erbarmungsloser Jäger." },
  },
  bandit: {
    bulwark: { id: "bulwark", name: "Schildbrecher", atk: 1, def: 2, hpMult: 1.1, dmgMult: 1.1, speed: 0, blurb: "+2 Vert, +10 % Schaden – bricht schwere Linien." },
    reaper: { id: "reaper", name: "Schatten-Assassine", atk: 3, def: 0, hpMult: 1, dmgMult: 1.1, speed: 2, blurb: "+3 Ang, +2 Initiative – tötet vor dem Gegenschlag." },
  },
  ogre: {
    bulwark: { id: "bulwark", name: "Belagerungsbrecher", atk: 1, def: 3, hpMult: 1.2, dmgMult: 1, speed: 0, blurb: "+3 Vert, +20 % LP – lebender Rammbock." },
    reaper: { id: "reaper", name: "Blut-Berserker", atk: 4, def: 0, hpMult: 1, dmgMult: 1.12, speed: 0, blurb: "+4 Ang, +12 % Schaden – zerschmettert ganze Reihen." },
  },
  wyrm: {
    bulwark: { id: "bulwark", name: "Obsidian-Drache", atk: 1, def: 3, hpMult: 1.2, dmgMult: 1, speed: 0, blurb: "+3 Vert, +20 % LP – undurchdringliche Schuppen." },
    reaper: { id: "reaper", name: "Karmesin-Verheerer", atk: 4, def: 0, hpMult: 1, dmgMult: 1.15, speed: 1, blurb: "+4 Ang, +15 % Schaden, +1 Initiative – apokalyptischer Atem." },
  },
  alchemist: {
    bulwark: { id: "bulwark", name: "Retorten-Wächter", atk: 1, def: 2, hpMult: 1.12, dmgMult: 1, speed: 0, blurb: "+2 Vert, +12 % LP – gehärtete Messing-Phiolen." },
    reaper: { id: "reaper", name: "Schwefel-Destillateur", atk: 2, def: 0, hpMult: 1, dmgMult: 1.12, speed: 1, blurb: "+2 Ang, +12 % Schaden, +1 Initiative – ätzende Salven." },
  },
  automaton: {
    bulwark: { id: "bulwark", name: "Demiurg-Bastion", atk: 1, def: 3, hpMult: 1.15, dmgMult: 1, speed: 0, blurb: "+3 Vert, +15 % LP – sakraler Gussstahl." },
    reaper: { id: "reaper", name: "Schlacke-Brecher", atk: 3, def: 0, hpMult: 1, dmgMult: 1.12, speed: 0, blurb: "+3 Ang, +12 % Schaden – zerschmettert Rüstung & Schilde." },
  },
  inquisitor: {
    bulwark: { id: "bulwark", name: "Siegel-Richterin", atk: 1, def: 2, hpMult: 1.12, dmgMult: 1.05, speed: 0, blurb: "+2 Vert, +12 % LP – unerschütterliche Inquisitorin." },
    reaper: { id: "reaper", name: "Pleroma-Vollstreckerin", atk: 3, def: 0, hpMult: 1, dmgMult: 1.12, speed: 1, blurb: "+3 Ang, +12 % Schaden, +1 Initiative – bricht jeden Schutz." },
  },
};

export function unitLabel(id: UnitId, upgraded?: boolean, branch?: UnitBranch): string {
  if (branch) return UNIT_BRANCHES[id][branch].name;
  return upgraded ? UNITS[id].upgradedName : UNITS[id].name;
}

// ── Pass 10: 3 Spielbare Fraktionen, Charaktereditor (Herkunft & Perks) & Aktive Einheiten-Fähigkeiten ──
export type PlayableFactionId = "crown" | "ash" | "wild" | "ironpact";

export interface PlayableFactionDef {
  id: PlayableFactionId;
  name: string;
  title: string;
  blurb: string;
  color: string;
  attackBonus: number;
  defenseBonus: number;
  mpBonus: number;
  manaBonus: number;
  startArmy: Array<{ unitId: UnitId; count: number }>;
  startSpells?: string[];
}

export const PLAYABLE_FACTION_IDS: readonly PlayableFactionId[] = ["crown", "ash", "wild", "ironpact"] as const;

export const PLAYABLE_FACTIONS: Record<PlayableFactionId, PlayableFactionDef> = {
  crown: {
    id: "crown",
    name: "Eisenkrone",
    title: "Bollwerk der alten Mark",
    blurb: "+1 Verteidigung. Startet mit disziplinierten Pikenwachen und Langbogen-Schützen.",
    color: "#d4a64a",
    attackBonus: 0,
    defenseBonus: 1,
    mpBonus: 0,
    manaBonus: 0,
    startArmy: [
      { unitId: "pike", count: 14 },
      { unitId: "bow", count: 8 },
    ],
  },
  ash: {
    id: "ash",
    name: "Aschezirkel",
    title: "Runenmagier & Blut-Alchemisten",
    blurb: "+1 Angriff, +10 Mana & Start-Zauberbuch inkl. Psionik (Äther-Takt, Blitz, Albedo-Siegel, Langsam, Gedankenriss, Telekinese).",
    color: "#a855f7",
    attackBonus: 1,
    defenseBonus: 0,
    mpBonus: 0,
    manaBonus: 10,
    startArmy: [
      { unitId: "bow", count: 10 },
      { unitId: "pike", count: 10 },
    ],
    startSpells: ["haste", "bolt", "bless", "slow", "psy_mind_rend", "psy_telekinesis"],
  },
  wild: {
    id: "wild",
    name: "Blutrudel",
    title: "Wilde Bestien & Grenz-Plünderer",
    blurb: "+1 Angriff, +2 Bewegung. Startet mit schnellen Schattenwölfen und Plünderern.",
    color: "#dc2626",
    attackBonus: 1,
    defenseBonus: 0,
    mpBonus: 2,
    manaBonus: 0,
    startArmy: [
      { unitId: "wolf", count: 16 },
      { unitId: "bandit", count: 10 },
    ],
  },
  ironpact: {
    id: "ironpact",
    name: "Eisenpakt",
    title: "Belagerungs-Ingenieure & Erz-Barone",
    blurb: "+1 Verteidigung, +500 Gold, +4 Erz & -20 % Goldkosten beim Schmieden. Startet mit Piken & Reitern.",
    color: "#64748b",
    attackBonus: 0,
    defenseBonus: 1,
    mpBonus: 0,
    manaBonus: 0,
    startArmy: [
      { unitId: "pike", count: 12 },
      { unitId: "rider", count: 5 },
    ],
  },
};

export type HeroOriginId = "warlord" | "runemage" | "treasurer" | "pathfinder";

export interface HeroOriginDef {
  id: HeroOriginId;
  name: string;
  blurb: string;
  pro: string;
  tradeoff: string;
}

export const HERO_ORIGIN_IDS: readonly HeroOriginId[] = ["warlord", "runemage", "treasurer", "pathfinder"] as const;

export const HERO_ORIGINS: Record<HeroOriginId, HeroOriginDef> = {
  warlord: {
    id: "warlord",
    name: "Kriegsherr",
    blurb: "+2 Angriff ab Tag 1 für wuchtige Erstschläge.",
    pro: "+2 Angriff ab Tag 1 für wuchtige Erstschläge.",
    tradeoff: "Höhere Sold-Disziplin: kein Start-Wirtschaftsbonus.",
  },
  runemage: {
    id: "runemage",
    name: "Runenmagier",
    blurb: "+10 Max-Mana & startet sofort mit Blitz, Albedo-Siegel, Gedankenriss und Geistbarriere.",
    pro: "+10 Max-Mana & 4 Kampfzauber ab Zug 1.",
    tradeoff: "Kein direkter Rüstungs- oder Angriffsbonus zu Beginn.",
  },
  treasurer: {
    id: "treasurer",
    name: "Schatzmeister",
    blurb: "+1.000 Gold, +4 Holz & +4 Erz für schnellen Stadtausbau.",
    pro: "+1.000 Gold (600 Koop), +4 Holz & +4 Erz ab Tag 1.",
    tradeoff: "Keine direkten Kampf- oder Marschboni am Start.",
  },
  pathfinder: {
    id: "pathfinder",
    name: "Späher",
    blurb: "+3 Bewegung & Kundschaften I ab dem ersten Zug.",
    pro: "+3 Marschpunkte & Kundschaft I ab Zug 1.",
    tradeoff: "Kein direkter Kampf- oder Schatzbonus zum Start.",
  },
};

export type HeroTraitId = "tactician" | "bloodblade" | "deadeye" | "ironwill" | "scholar" | "raider";

export interface HeroTraitDef {
  id: HeroTraitId;
  name: string;
  blurb: string;
}

export const HERO_TRAIT_IDS: readonly HeroTraitId[] = [
  "tactician",
  "bloodblade",
  "deadeye",
  "ironwill",
  "scholar",
  "raider",
] as const;

export const HERO_TRAITS: Record<HeroTraitId, HeroTraitDef> = {
  tactician: { id: "tactician", name: "Taktiker", blurb: "+1 Initiative für alle eigenen Haufen im Kampf." },
  bloodblade: { id: "bloodblade", name: "Blutklinge", blurb: "+10 % Nahkampf-Schaden in jedem Gefecht." },
  deadeye: { id: "deadeye", name: "Scharfschütze", blurb: "+15 % Fernkampf-Schaden in jedem Gefecht." },
  ironwill: { id: "ironwill", name: "Eiserner Wille", blurb: "+1 Moral im Kampf für häufigere Extrazüge." },
  scholar: { id: "scholar", name: "Gelehrter", blurb: "+20 % Erfahrung aus allen siegreichen Kämpfen." },
  raider: { id: "raider", name: "Plünderer", blurb: "+25 % Bonus-Gold aus jedem Kampfsieg." },
};

export interface UnitAbilityDef {
  id: string;
  unitId: UnitId;
  name: string;
  blurb: string;
  kind: "self" | "attack";
  cooldown: number;
  dmgMult?: number;
  ignoreDefense?: boolean;
  noRetaliation?: boolean;
  expose?: boolean;
  bleed?: number;
  burn?: number;
  stun?: number;
}

export const UNIT_ABILITIES: Record<UnitId, UnitAbilityDef> = {
  pike: {
    id: "shieldwall",
    unitId: "pike",
    name: "Schildwall",
    blurb: "Verschanzt den Haufen sofort (Schutz + Schild, -55 % eingehender Schaden).",
    kind: "self",
    cooldown: 3,
  },
  bow: {
    id: "pierce",
    unitId: "bow",
    name: "Durchbohrschuss",
    blurb: "Gezielter Pfeil (+25 % Schaden), ignoriert Schutz-Haltung & Festungsmauer.",
    kind: "attack",
    cooldown: 2,
    dmgMult: 1.25,
    ignoreDefense: true,
    noRetaliation: true,
  },
  rider: {
    id: "lance",
    unitId: "rider",
    name: "Lanzen-Sturm",
    blurb: "Wuchtiger Ansturm (+30 % Schaden), verhindert Gegenschlag & legt das Ziel bloß.",
    kind: "attack",
    cooldown: 2,
    dmgMult: 1.3,
    noRetaliation: true,
    expose: true,
  },
  wolf: {
    id: "rend",
    unitId: "wolf",
    name: "Blutbiss",
    blurb: "Zerreißender Biss (+15 % Schaden) und verursacht 3 Runden Blutung.",
    kind: "attack",
    cooldown: 2,
    dmgMult: 1.15,
    bleed: 3,
  },
  bandit: {
    id: "ambush",
    unitId: "bandit",
    name: "Kehlenhieb",
    blurb: "Heimtückischer Stich (+25 % Schaden), legt Ziel bloß & kein Gegenschlag.",
    kind: "attack",
    cooldown: 2,
    dmgMult: 1.25,
    noRetaliation: true,
    expose: true,
  },
  ogre: {
    id: "smash",
    unitId: "ogre",
    name: "Erdbeben-Hieb",
    blurb: "Zermalmender Schlag (+25 % Schaden) & betäubt das Ziel (-2 Initiative).",
    kind: "attack",
    cooldown: 3,
    dmgMult: 1.25,
    stun: 2,
  },
  wyrm: {
    id: "breath",
    unitId: "wyrm",
    name: "Asche-Odem",
    blurb: "Glühender Feuerstoß (+35 % Schaden), kein Gegenschlag & 3 Runden Brand.",
    kind: "attack",
    cooldown: 3,
    dmgMult: 1.35,
    noRetaliation: true,
    burn: 3,
  },
  alchemist: {
    id: "alch_vial",
    unitId: "alchemist",
    name: "Nigredo-Phiole",
    blurb: "Wirft eine alchemistische Phiole (+10 % Schaden) und tränkt Zielzelle + 2 Nachbarn deterministisch mit Öl (bzw. Wasser auf Feuer).",
    kind: "attack",
    cooldown: 3,
    dmgMult: 1.1,
    noRetaliation: true,
  },
  automaton: {
    id: "demiurge_slam",
    unitId: "automaton",
    name: "Demiurg-Schlag",
    blurb: "Schwerer Konstrukt-Hieb (+25 % Schaden, Rüstungsbruch) – immun gegen Blutung & Brand.",
    kind: "attack",
    cooldown: 2,
    dmgMult: 1.25,
    ignoreDefense: true,
  },
  inquisitor: {
    id: "archon_seal",
    unitId: "inquisitor",
    name: "Archon-Siegel",
    blurb: "Plasma-Relikt-Streich (+20 % Schaden), löst Schildwall/Schutz auf, kein Gegenschlag & legt Ziel bloß.",
    kind: "attack",
    cooldown: 3,
    dmgMult: 1.2,
    ignoreDefense: true,
    noRetaliation: true,
    expose: true,
  },
};

// ── Pass 10b: Stadt-Händler, Wandernde Händler & Waffen-/Rüstungs-Schmiede (Upgrades +1 bis +3) ──
export const GEAR_PRICES: Record<ArtId, number> = {
  sword: 650,
  mace: 800,
  warhammer: 1050,
  shield: 750,
  runeplate: 950,
  ash_cloak: 900,
  helm: 700,
  boots: 600,
  glass: 550,
  ledger: 900,
  string: 850,
  banner: 950,
  clover: 750,
  ring: 900,
  storm_banner: 950,
  pendulum: 1600,
};

export const GEAR_UPGRADE_COSTS: ReadonlyArray<{ gold: number; ore: number; crystal: number }> = [
  { gold: 450, ore: 2, crystal: 0 },
  { gold: 800, ore: 4, crystal: 1 },
  { gold: 1300, ore: 6, crystal: 2 },
] as const;

export const MAX_GEAR_TIER = 3;

// ── Pass 11: Waffen-/Rüstungs-Runen, Arena-Kampffeld-Modifikatoren & Karawanen-Rohstoffpakete ──
export type GearRuneId = "blood" | "ash" | "bastion" | "swift" | "greed";

export interface GearRuneDef {
  id: GearRuneId;
  name: string;
  blurb: string;
  cost: { gold: number; crystal: number; gems: number };
}

export const GEAR_RUNE_IDS: readonly GearRuneId[] = ["blood", "ash", "bastion", "swift", "greed"] as const;

export const GEAR_RUNES: Record<GearRuneId, GearRuneDef> = {
  blood: { id: "blood", name: "Blutrune", blurb: "+8 % Nahkampf-Schaden auf die verzauberte Ausrüstung.", cost: { gold: 500, crystal: 1, gems: 0 } },
  ash: { id: "ash", name: "Ascherune", blurb: "+10 % Fernkampf-Schaden auf die verzauberte Ausrüstung.", cost: { gold: 500, crystal: 1, gems: 0 } },
  bastion: { id: "bastion", name: "Bastionsrune", blurb: "-10 % erlittener Schaden im Kampf.", cost: { gold: 600, crystal: 1, gems: 1 } },
  swift: { id: "swift", name: "Windrune", blurb: "+1 Initiative für alle eigenen Haufen bei Kampfbeginn.", cost: { gold: 550, crystal: 0, gems: 1 } },
  greed: { id: "greed", name: "Goldrune", blurb: "+150 Gold täglich in der Schatzkammer.", cost: { gold: 650, crystal: 0, gems: 1 } },
};

export type ArenaModId = "ruins" | "bloodground" | "runestone" | "highground" | "ashfog";

export interface ArenaModDef {
  id: ArenaModId;
  name: string;
  blurb: string;
}

export const ARENA_MOD_IDS: readonly ArenaModId[] = ["ruins", "bloodground", "runestone", "highground", "ashfog"] as const;

export const ARENA_MODIFIERS: Record<ArenaModId, ArenaModDef> = {
  ruins: { id: "ruins", name: "Verfallene Ruinen", blurb: "+1 Verteidigung für alle Verteidiger; Fernkampf -5 %." },
  bloodground: { id: "bloodground", name: "Blutboden", blurb: "+10 % Nahkampf-Schaden für beide Seiten." },
  runestone: { id: "runestone", name: "Arkaner Runenstein", blurb: "Alle Kampfzauber kosten -2 Mana (mind. 1)." },
  highground: { id: "highground", name: "Anhöhe", blurb: "+10 % Fernkampf-Schaden für den Angreifer." },
  ashfog: { id: "ashfog", name: "Aschenebel", blurb: "Gegenschläge verursachen -15 % Schaden." },
};

export type MerchantBundleId = "ore_cart" | "crystal_chest" | "war_chest";

export interface MerchantBundleDef {
  id: MerchantBundleId;
  name: string;
  blurb: string;
  pay: Partial<Record<ResKey, number>>;
  gain: Partial<Record<ResKey, number>>;
}

export const MERCHANT_BUNDLES: Record<MerchantBundleId, MerchantBundleDef> = {
  ore_cart: { id: "ore_cart", name: "Erz-Fuhre", blurb: "Ab 600 Gold, bei hohem Marktkurs mehr: +6 Erz & +4 Holz.", pay: { gold: 600 }, gain: { ore: 6, wood: 4 } },
  crystal_chest: { id: "crystal_chest", name: "Kristall-Truhe", blurb: "Ab 850 Gold, bei hohem Marktkurs mehr: +3 Kristall & +2 Edelsteine.", pay: { gold: 750 }, gain: { crystal: 3, gems: 2 } },
  war_chest: { id: "war_chest", name: "Kriegskasse", blurb: "Tausche 6 Erz & 6 Holz gegen +480 Gold.", pay: { ore: 6, wood: 6 }, gain: { gold: 480 } },
};

/** Wandernder Runenschmied: ein Händler mit eigenem Gesicht, eigener Kartenfigur und Sprüchen je Tag. */
export const RUNE_SMITH = {
  name: "Max der Coole",
  figure: "/game/figuren/runenschmied.webp",
  portrait: "/game/figuren/runenschmied-portrait.webp",
  quotes: [
    "Kalter Stahl, kühler Kopf. Such dir was aus.",
    "Ich schmiede nicht schnell. Ich schmiede richtig.",
    "Calder? Der soll sich hinten anstellen.",
    "Der Hammer ist unverkäuflich. Der Rest nicht.",
    "Heiß ist hier nur die Esse.",
    "Wenn der Wyrm brüllt, nick einfach. Das macht ihn unsicher.",
    "Dualität ist ein Irrtum. Gut und Böse sind zwei Seiten einer Münze.",
    "Man kann sich in seinem Schatten verlieren und in seinem Spiegel. Halte die Balance.",
    "Schlechte Ideen brauchen Opfer.",
    "Wer die Geschichte kontrolliert, kontrolliert die Realität.",
    "Die einen hängen links an der Waage, die anderen rechts. Ich bin der Prediger der radikalen Mitte.",
    "Ursache und Wirkung sind das Gleiche. Nur der Preis kommt später.",
    "Alte Geschichten klingen nach, weil sie Wahrheit spiegeln.",
  ],
} as const;

/** Nebenaufgabe des Runenschmieds: eine Höhle, das eigene Heer als Schatten, das Pendel als Lohn. */
export const PENDULUM = {
  quest: "Das Pendel",
  foe: "Dein Schatten",
  cave: "Höhle der zwei Feuer",
  sermon: "Dualität ist ein Irrtum. Kommt das Pendel dem Licht zu nah, wirft es einen größeren Schatten. Ist es zu weit weg, wird der Schatten tiefer. Leben kann man nur in der Mitte. Das eine braucht das andere. Zwei Seiten einer Münze. In der Höhle der zwei Feuer schwingt so ein Pendel. Bring es zur Ruhe, dann gehört es dir.",
  open: "Die Höhle ist auf deiner Karte eingezeichnet. Vergiss nicht: Dort wartet jemand auf dich. Du kennst ihn besser als jeder andere.",
  done: "Du hast das Pendel. Es ist eine Sonate ohne Anfang und ohne Ende. Sie ist einfach für eine Weile.",
  text: "Zwei Feuer brennen in der Kammer, dazwischen schwingt ein Pendel. An der Wand hebt dein eigener Schatten die Waffe und führt dein Heer gegen dich. Auch wer fast allein kommt, trifft dort auf einen starken Schatten. Wo stellst du dich hin?",
  lightGold: 800,
  /** Stärke des Schattens als Anteil am eigenen Heer. */
  share: { a: 0.65, b: 0.95, c: 0.45 },
  /** So stark ist der Schatten mindestens: Grundwert und Zuwachs je Tag. */
  minPower: 60,
  minPowerPerDay: 6,
  /** Opfer im Dunkeln: Anteil der häufigsten Truppenart. */
  offering: 0.2,
} as const;

// ── Pass 13b: BG3 / Divinity-Umgebung — Zerstörbare Arena-Objekte & Elementar-Flächen ──
export type SurfaceId = "none" | "fire" | "water" | "oil" | "steam" | "electrified";
export type CombatPropKind = "oil_barrel" | "water_cask" | "rune_pylon" | "crumbling_pillar" | "siege_gate";

export interface CombatPropDef {
  name: string;
  icon: string;
  desc: string;
  element: SurfaceId;
}

export interface SurfaceInfoDef {
  name: string;
  icon: string;
  desc: string;
}

export const COMBAT_PROP_KINDS: readonly CombatPropKind[] = [
  "oil_barrel",
  "water_cask",
  "rune_pylon",
  "crumbling_pillar",
] as const;

export const COMBAT_PROPS: Record<CombatPropKind, CombatPropDef> = {
  oil_barrel: {
    name: "Ölfass",
    icon: "🛢️",
    desc: "Explodiert → erzeugt Feuerfläche (+40 % Explosionsschaden auf Öl), verursacht Flächenschaden & setzt Brand (2 Rd.) auf gegnerische Front-Einheit.",
    element: "fire",
  },
  water_cask: {
    name: "Wasserfass",
    icon: "🪣",
    desc: "Zerbirst → erzeugt Wasserfläche (auf Feuer → Dampfnebel mit −15 % Fernkampf & löscht Brand; sonst Wasser, anfällig für Blitz).",
    element: "water",
  },
  rune_pylon: {
    name: "Runen-Pylon",
    icon: "⚡",
    desc: "Entlädt Blitz → auf Wasser entsteht elektrifizierter Boden (+35 % Schock-Kettenbonus & +20 % Blitz-/Zauberschaden).",
    element: "electrified",
  },
  crumbling_pillar: {
    name: "Brüchige Säule",
    icon: "🏛️",
    desc: "Stürzt ein → rüstungsbrechender Trümmerschaden auf den stärksten lebenden gegnerischen Haufen & setzt Bloßgelegt.",
    element: "none",
  },
  siege_gate: {
    name: "Festungstor",
    icon: "🏰",
    desc: "Zerstörbares Torhaus der Belagerungsmauer. Fällt es auf 0 LP, öffnet sich die Bresche für den Durchmarsch.",
    element: "none",
  },
};

export const SURFACE_INFO: Record<SurfaceId, SurfaceInfoDef> = {
  none: { name: "Freier Boden", icon: "▫️", desc: "Kein aktiver Elementar-Effekt." },
  fire: { name: "Feuerfläche", icon: "🔥", desc: "+10 % Feuerschaden & Rundenende-Brandschaden auf dieser Seite." },
  water: { name: "Wasserfläche", icon: "💧", desc: "Löscht Brand; macht Einheiten anfällig für Blitz (+35 % Schock-Bonus → Elektrisiert)." },
  oil: { name: "Ölfläche", icon: "🛢️", desc: "Entzündet sich bei Feuer/Ölfass mit +40 % Explosionsschaden → Feuerfläche." },
  steam: { name: "Dampfnebel", icon: "🌫️", desc: "−15 % Fernkampfschaden gegen Einheiten auf dieser Seite." },
  electrified: { name: "Elektrisiert", icon: "⚡", desc: "+20 % Zauber-/Blitzschaden gegen Einheiten auf dieser Seite." },
};

// ── Pass 14: Forschungssystem (Tech Tree, 3 Zweige × 4 Stufen) ──
export type TechBranch = "economy" | "warfare" | "elemental";

export const TECH_BRANCH_LABELS: Record<TechBranch, string> = {
  economy: "Imperiale Logistik & Industrie",
  warfare: "Kriegsdoktrin & Belagerung",
  elemental: "Hermetische Alchemie & Gnosis",
};

export type TechId =
  | "eco_ledger"
  | "eco_roads"
  | "eco_quarry"
  | "eco_guild"
  | "war_drill"
  | "war_flank"
  | "war_siege"
  | "war_vanguard"
  | "ele_oils"
  | "ele_conduct"
  | "ele_wards"
  | "ele_catalyst";

export interface TechDef {
  id: TechId;
  branch: TechBranch;
  tier: 1 | 2 | 3 | 4;
  name: string;
  requires: TechId[];
  cost: Partial<Record<ResKey, number>>;
  days: number;
  summary: string;
}

export interface ResearchState {
  completed: TechId[];
  active: { id: TechId; daysLeft: number; totalDays: number } | null;
}

export const TECH_IDS: readonly TechId[] = [
  "eco_ledger",
  "eco_roads",
  "eco_quarry",
  "eco_guild",
  "war_drill",
  "war_flank",
  "war_siege",
  "war_vanguard",
  "ele_oils",
  "ele_conduct",
  "ele_wards",
  "ele_catalyst",
] as const;

export const TECH_TREE: Record<TechId, TechDef> = {
  // Zweig A: Imperiale Logistik & Industrie
  eco_ledger: {
    id: "eco_ledger",
    branch: "economy",
    tier: 1,
    name: "Zehnt-Kataster",
    requires: [],
    cost: { gold: 400, wood: 3 },
    days: 2,
    summary: "+150 Gold/Tag je eigener Stadt (höchstens +450 Gold/Tag).",
  },
  eco_roads: {
    id: "eco_roads",
    branch: "economy",
    tier: 2,
    name: "Eisen-Trassen",
    requires: ["eco_ledger"],
    cost: { gold: 650, wood: 5, ore: 3 },
    days: 3,
    summary: "+2 Marschpunkte für eigene Helden; +15 % Karawanen-Ertrag.",
  },
  eco_quarry: {
    id: "eco_quarry",
    branch: "economy",
    tier: 3,
    name: "Schlacke-Hochöfen",
    requires: ["eco_roads"],
    cost: { gold: 900, ore: 6, crystal: 2 },
    days: 3,
    summary: "+1 Erz & +1 Holz täglich bei eigener Mine; Schmiedekosten −20 % (mind. 1).",
  },
  eco_guild: {
    id: "eco_guild",
    branch: "economy",
    tier: 4,
    name: "Archonten-Konsortium",
    requires: ["eco_quarry"],
    cost: { gold: 1400, ore: 6, gems: 3 },
    days: 4,
    summary: "+15 % Wochenwachstum in eigenen Städten; −5 % eigene Baukosten.",
  },
  // Zweig B: Kriegsdoktrin & Belagerung
  war_drill: {
    id: "war_drill",
    branch: "warfare",
    tier: 1,
    name: "Exerzier-Kodex",
    requires: [],
    cost: { gold: 450, ore: 2 },
    days: 2,
    summary: "+1 Bewegungspunkt im Kampf in Runde 1 für alle eigenen Nahkämpfer.",
  },
  war_flank: {
    id: "war_flank",
    branch: "warfare",
    tier: 2,
    name: "Zangen-Doktrin",
    requires: ["war_drill"],
    cost: { gold: 700, ore: 4, wood: 3 },
    days: 3,
    summary: "Flanken- und Rückenangriffe verursachen +5 % Zusatzschaden.",
  },
  war_siege: {
    id: "war_siege",
    branch: "warfare",
    tier: 3,
    name: "Brechwerk-Pioniere",
    requires: ["war_flank"],
    cost: { gold: 1000, ore: 6, wood: 6 },
    days: 3,
    summary: "+25 % Schaden gegen Festungstore; ignoriert Trümmer-Deckungsmalus.",
  },
  war_vanguard: {
    id: "war_vanguard",
    branch: "warfare",
    tier: 4,
    name: "Eiserne Archon-Vorhut",
    requires: ["war_siege"],
    cost: { gold: 1500, ore: 8, gems: 3 },
    days: 4,
    summary: "+1 Angriff & +1 Verteidigung für alle eigenen Haufen; erste Schutz-Haltung blockt 1× Betäubung.",
  },
  // Zweig C: Hermetische Alchemie & Gnosis
  ele_oils: {
    id: "ele_oils",
    branch: "elemental",
    tier: 1,
    name: "Nigredo-Phosphor",
    requires: [],
    cost: { gold: 450, crystal: 2 },
    days: 2,
    summary: "Brand & Feuerflächen halten +1 Runde (max. 3 Runden); Feuer entzündet trockenes Gras sofort.",
  },
  ele_conduct: {
    id: "ele_conduct",
    branch: "elemental",
    tier: 2,
    name: "Archonten-Spulen",
    requires: ["ele_oils"],
    cost: { gold: 750, crystal: 4, ore: 3 },
    days: 3,
    summary: "Dein Blitz macht +10 % Schaden.",
  },
  ele_wards: {
    id: "ele_wards",
    branch: "elemental",
    tier: 3,
    name: "Siegel des Demiurgen",
    requires: ["ele_conduct"],
    cost: { gold: 1050, crystal: 5, gems: 2 },
    days: 3,
    summary: "Eigene Haufen nehmen −30 % Bodenflächen-Schaden & +15 % Zauberkraft.",
  },
  ele_catalyst: {
    id: "ele_catalyst",
    branch: "elemental",
    tier: 4,
    name: "Pleroma-Katalysator",
    requires: ["ele_wards"],
    cost: { gold: 1550, crystal: 6, gems: 4 },
    days: 4,
    summary: "Dein erster Blitz in jedem Kampf macht +20 % Schaden und gibt 2 Mana zurück.",
  },
};

// ── Pass 14: Taktisches Kampf-Grid & Dynamische Kachel-Flächen ──
/** Größe der Kämpfe bis Ende 2026. Neue Kämpfe tragen ihre Größe im Feld selbst (battlefield.ts). */
export const COMBAT_GRID_COLS = 9;
export const COMBAT_GRID_ROWS = 5;

export type GridTileSurface =
  | "none"
  | "grass"
  | "fire"
  | "ash"
  | "oil"
  | "water"
  | "steam"
  | "electrified"
  | "rubble";

export type ObstacleKind = "boulder" | "crag" | "trunk" | "wall" | "grave";

export interface CombatGridTile {
  x: number;
  y: number;
  surface: GridTileSurface;
  ttl: number;
  propId?: string | null;
  wasGrass?: boolean;
  /** Hindernis des Geländes, sperrt nur den Weg. span steht am linken Feld eines breiten Hindernisses. */
  block?: ObstacleKind;
  span?: number;
}

export const GRID_SURFACE_INFO: Record<GridTileSurface, SurfaceInfoDef> = {
  none: { name: "Freier Boden", icon: "▫️", desc: "Passierbar (1 Bewegung). Kein aktiver Flächeneffekt." },
  grass: { name: "Trockenes Gras", icon: "🌾", desc: "Passierbar (1 Bewegung). Entzündet sich bei Feuer und brennt nach 2 Runden zu Asche ab." },
  fire: { name: "Feuerfläche", icon: "🔥", desc: "Erschwert (2 Bewegung). Betreten verursacht Brandschaden & Brand (1 Rd.)." },
  ash: { name: "Ausgebrannte Asche", icon: "⬛", desc: "Passierbar (1 Bewegung). Verbranntes Gras — nicht erneut entzündbar." },
  oil: { name: "Ölfläche", icon: "🛢️", desc: "Passierbar (1 Bewegung). Entzündet sich bei Feuer mit Kettenreaktion (max. 3 Stufen / 12 Felder)." },
  water: { name: "Wasserfläche", icon: "💧", desc: "Passierbar (1 Bewegung). Löscht Feuer zu Dampfnebel; leitet Kettenblitz über verbundene Wasserfelder." },
  steam: { name: "Dampfnebel", icon: "🌫️", desc: "Passierbar (1 Bewegung). −15 % Fernkampfschaden gegen Einheiten im Nebel." },
  electrified: { name: "Elektrisiert", icon: "⚡", desc: "Passierbar (1 Bewegung). +20 % Blitz-/Zauberschaden auf geladenem Wasser." },
  rubble: { name: "Trümmerfeld", icon: "🪨", desc: "Erschwert (2 Bewegung). −15 % Fernkampfschaden als Deckung (ignoriert durch Brechwerk-Pioniere)." },
};

// ── Pass 14: Charakter-Editor-Doktrinen & Beinamen (Grimdark Sci-Fi-Fantasy / Gnostisch-Hermetisch) ──
export type DoctrineId =
  | "ash_inquisitor"
  | "iron_technocrat"
  | "blood_mercenary"
  | "rune_corsair";

export interface OriginDoctrineDef {
  id: DoctrineId;
  name: string;
  lore: string;
  effectText: string;
}

export const ORIGIN_DOCTRINE_IDS: readonly DoctrineId[] = [
  "ash_inquisitor",
  "iron_technocrat",
  "blood_mercenary",
  "rune_corsair",
] as const;

export const ORIGIN_DOCTRINES: Record<DoctrineId, OriginDoctrineDef> = {
  ash_inquisitor: {
    id: "ash_inquisitor",
    name: "Asche-Inquisitor",
    lore: "Vollstrecker der Nigredo-Doktrin, der falsche Archonten und verbotene Kulte im Feuer der Läuterung tilgt.",
    effectText: "+10 % Schaden gegen verwundete Ziele; startet mit 1 Ascherune im Inventar.",
  },
  iron_technocrat: {
    id: "iron_technocrat",
    name: "Eisen-Technokrat",
    lore: "Hermetischer Mechaniker, der nach dem Gesetz „Wie im Kern, so im Fleisch“ tote Archonten-Spulen wieder zündet.",
    effectText: "−15 % Erz- und Kristallkosten in der Schmiede; +1 Verteidigung für alle Einheiten in Runde 1.",
  },
  blood_mercenary: {
    id: "blood_mercenary",
    name: "Blut-Söldner",
    lore: "Mit okkulten Blut-Sigillen gezeichnet — dient keinem Demiurgen, sondern nur dem Stahl, der überlebt.",
    effectText: "+120 Gold nach jeder gewonnenen Schlacht; +1 Angriff auf der ersten Kampflinie.",
  },
  rune_corsair: {
    id: "rune_corsair",
    name: "Runen-Korsar",
    lore: "Schmuggler verbotener Gnosis-Fragmente, der entlang der Pleroma-Risse zuschlägt, ehe das Signal stirbt.",
    effectText: "+2 Marschpunkte pro Tag; +1 Initiative & Flanken-Vorteil.",
  },
};

export interface HeroEpithetDef {
  id: string;
  title: string;
  blurb: string;
}

export const HERO_EPITHETS: readonly HeroEpithetDef[] = [
  {
    id: "the_cinderborn",
    title: "der Nigredo-Gezeichnete",
    blurb: "Ging durch die erste Schwärzung und kehrte kälter zurück als Stahl.",
  },
  {
    id: "iron_oathbreaker",
    title: "der Archontenbrecher",
    blurb: "Zertrat die Siegel des Stummen Demiurgen und verweigerte jedes Knie.",
  },
  {
    id: "blood_auditor",
    title: "der Siegelzöllner",
    blurb: "Treibt die okkulte Schuld der Mark mit Blut-Sigillen und Eisen ein.",
  },
  {
    id: "chrome_executioner",
    title: "der Gnosis-Richter",
    blurb: "Schneidet Lüge von Wahrheit mit kalter Klinge und ohne Berufung.",
  },
] as const;

export type OccultRelicEventId =
  | "pleroma_rift_monolith"
  | "archon_reliquary"
  | "nigredo_crucible";

export const OCCULT_RELIC_EVENT_IDS: readonly OccultRelicEventId[] = [
  "pleroma_rift_monolith",
  "archon_reliquary",
  "nigredo_crucible",
] as const;

/* ── Pass 15: Total-War Basisbau, Edikte, Steuern, Öffentliche Ordnung & Dynamischer Markt ── */

export const FORTRESS_SLOT_COUNT = 6 as const;

export interface FortressSlotMeta {
  index: number;
  name: string;
  hint: string;
}

export const FORTRESS_SLOTS: readonly FortressSlotMeta[] = [
  { index: 0, name: "Zitadellen-Kern", hint: "Zentraler Bauplatz der Festung." },
  { index: 1, name: "Industrie-Trakt", hint: "Schmieden, Öfen und Werkhallen." },
  { index: 2, name: "Sakral-Bezirk", hint: "Kathedralen, Sankten und Siegelkammern." },
  { index: 3, name: "Wehr-Ring", hint: "Bastionen, Kasematten und Wachposten." },
  { index: 4, name: "Alchemie-Gewölbe", hint: "Nigredo-Retorten und Kristall-Destillen." },
  { index: 5, name: "Karawanen-Tor", hint: "Kontore, Depots und Handelsumschlag." },
] as const;

export const CHAIN_IDS = ["forge", "tithe", "cathedral", "bastion", "refinery", "depot"] as const;
export type ChainId = (typeof CHAIN_IDS)[number];
export type BuildingTier = 1 | 2 | 3;

export interface BuildingTierEffects {
  goldPerDay?: number;
  orePerDay?: number;
  crystalPerDay?: number;
  gemsEvery3Days?: number;
  orderPerDay?: number;
  forgeDiscountPct?: number;
  extraTradeRoutes?: number;
  manaRegenPerDay?: number;
  garrisonStrengthPct?: number;
  raidReductionPct?: number;
  tradeYieldPct?: number;
  marketSpreadReductionPct?: number;
}

export interface BuildingTierDef {
  tier: BuildingTier;
  name: string;
  blurb: string;
  buildDays: number;
  cost: Partial<Record<ResKey, number>>;
  upkeepGold: number;
  effects: BuildingTierEffects;
}

export interface BuildingChainDef {
  id: ChainId;
  name: string;
  blurb: string;
  tiers: Record<BuildingTier, BuildingTierDef>;
}

export const BUILDING_CHAINS: Record<ChainId, BuildingChainDef> = {
  forge: {
    id: "forge",
    name: "Schlacke-Schmiede",
    blurb: "Erz-Produktion und Schmiede-Rabatt auf Kosten der Ordnung.",
    tiers: {
      1: {
        tier: 1,
        name: "Erz-Schmelze",
        blurb: "+1 Erz/Tag, −5 % Schmiedekosten, −2 Ordnung/Tag.",
        buildDays: 1,
        cost: { gold: 350, wood: 4 },
        upkeepGold: 25,
        effects: { orePerDay: 1, forgeDiscountPct: 5, orderPerDay: -2 },
      },
      2: {
        tier: 2,
        name: "Dampf-Hochofen",
        blurb: "+2 Erz/Tag, −10 % Schmiedekosten, −4 Ordnung/Tag.",
        buildDays: 2,
        cost: { gold: 700, wood: 4, ore: 4 },
        upkeepGold: 60,
        effects: { orePerDay: 2, forgeDiscountPct: 10, orderPerDay: -4 },
      },
      3: {
        tier: 3,
        name: "Demiurg-Manufaktur",
        blurb: "+3 Erz/Tag, −15 % Schmiedekosten, −6 Ordnung/Tag.",
        buildDays: 3,
        cost: { gold: 1250, ore: 6, crystal: 2 },
        upkeepGold: 110,
        effects: { orePerDay: 3, forgeDiscountPct: 15, orderPerDay: -6 },
      },
    },
  },
  tithe: {
    id: "tithe",
    name: "Zehnt-Kontor",
    blurb: "Tagesgold und zusätzliche Handelsrouten ab dieser Festung.",
    tiers: {
      1: {
        tier: 1,
        name: "Abgaben-Kammer",
        blurb: "+160 Gold/Tag, +1 aktive Handelsroute.",
        buildDays: 1,
        cost: { gold: 400, wood: 3 },
        upkeepGold: 20,
        effects: { goldPerDay: 160, extraTradeRoutes: 1 },
      },
      2: {
        tier: 2,
        name: "Archonten-Kontor",
        blurb: "+320 Gold/Tag, +2 aktive Handelsrouten.",
        buildDays: 2,
        cost: { gold: 800, wood: 5, ore: 3 },
        upkeepGold: 55,
        effects: { goldPerDay: 320, extraTradeRoutes: 2 },
      },
      3: {
        tier: 3,
        name: "Schwarzeisen-Börse",
        blurb: "+520 Gold/Tag, +3 aktive Handelsrouten.",
        buildDays: 3,
        cost: { gold: 1400, ore: 5, gems: 2 },
        upkeepGold: 100,
        effects: { goldPerDay: 520, extraTradeRoutes: 3 },
      },
    },
  },
  cathedral: {
    id: "cathedral",
    name: "Archonten-Kathedrale",
    blurb: "Starke öffentliche Ordnung und Mana-Regeneration im Einzugsgebiet.",
    tiers: {
      1: {
        tier: 1,
        name: "Siegel-Kapelle",
        blurb: "+5 Ordnung/Tag, +1 Mana-Regen/Tag für nahe Helden.",
        buildDays: 1,
        cost: { gold: 380, wood: 3, crystal: 1 },
        upkeepGold: 30,
        effects: { orderPerDay: 5, manaRegenPerDay: 1 },
      },
      2: {
        tier: 2,
        name: "Gnosis-Sanktum",
        blurb: "+10 Ordnung/Tag, +2 Mana-Regen/Tag für nahe Helden.",
        buildDays: 2,
        cost: { gold: 760, ore: 4, crystal: 3 },
        upkeepGold: 70,
        effects: { orderPerDay: 10, manaRegenPerDay: 2 },
      },
      3: {
        tier: 3,
        name: "Kathedrale des Pleroma",
        blurb: "+16 Ordnung/Tag, +3 Mana-Regen/Tag für nahe Helden.",
        buildDays: 3,
        cost: { gold: 1350, crystal: 5, gems: 2 },
        upkeepGold: 125,
        effects: { orderPerDay: 16, manaRegenPerDay: 3 },
      },
    },
  },
  bastion: {
    id: "bastion",
    name: "Garnisons-Bastion",
    blurb: "Ordnung, Garnisons-Stärke und Schutz vor Karawanen-Überfällen.",
    tiers: {
      1: {
        tier: 1,
        name: "Wach-Bollwerk",
        blurb: "+3 Ordnung/Tag, +15 % Garnisons-Stärke, −15 % Überfallrisiko.",
        buildDays: 1,
        cost: { gold: 420, wood: 4, ore: 2 },
        upkeepGold: 35,
        effects: { orderPerDay: 3, garrisonStrengthPct: 15, raidReductionPct: 15 },
      },
      2: {
        tier: 2,
        name: "Eisen-Kasematte",
        blurb: "+6 Ordnung/Tag, +30 % Garnisons-Stärke, −30 % Überfallrisiko.",
        buildDays: 2,
        cost: { gold: 850, ore: 6, wood: 4 },
        upkeepGold: 75,
        effects: { orderPerDay: 6, garrisonStrengthPct: 30, raidReductionPct: 30 },
      },
      3: {
        tier: 3,
        name: "Zitadelle der Vorhut",
        blurb: "+9 Ordnung/Tag, +45 % Garnisons-Stärke, −45 % Überfallrisiko.",
        buildDays: 3,
        cost: { gold: 1450, ore: 8, gems: 2 },
        upkeepGold: 130,
        effects: { orderPerDay: 9, garrisonStrengthPct: 45, raidReductionPct: 45 },
      },
    },
  },
  refinery: {
    id: "refinery",
    name: "Nigredo-Raffinerie",
    blurb: "Kristall- und Edelstein-Destillation bei spürbarer Ordnungs-Last.",
    tiers: {
      1: {
        tier: 1,
        name: "Asche-Retorte",
        blurb: "+1 Kristall/Tag, −3 Ordnung/Tag.",
        buildDays: 1,
        cost: { gold: 450, ore: 2, crystal: 2 },
        upkeepGold: 35,
        effects: { crystalPerDay: 1, orderPerDay: -3 },
      },
      2: {
        tier: 2,
        name: "Hermetik-Destille",
        blurb: "+2 Kristall/Tag, −5 Ordnung/Tag.",
        buildDays: 2,
        cost: { gold: 900, ore: 4, crystal: 4 },
        upkeepGold: 80,
        effects: { crystalPerDay: 2, orderPerDay: -5 },
      },
      3: {
        tier: 3,
        name: "Opus-Nigredo-Reaktor",
        blurb: "+3 Kristall/Tag, +1 Edelstein alle 3 Tage, −8 Ordnung/Tag.",
        buildDays: 3,
        cost: { gold: 1500, crystal: 6, gems: 3 },
        upkeepGold: 140,
        effects: { crystalPerDay: 3, gemsEvery3Days: 1, orderPerDay: -8 },
      },
    },
  },
  depot: {
    id: "depot",
    name: "Karawanen-Depot",
    blurb: "Steigert Handelsrouten-Ertrag und mildert die örtliche Preisspanne.",
    tiers: {
      1: {
        tier: 1,
        name: "Geleit-Station",
        blurb: "+12 % Handelsrouten-Ertrag, −2 % Preisspanne (min. 35 %).",
        buildDays: 1,
        cost: { gold: 320, wood: 4 },
        upkeepGold: 20,
        effects: { tradeYieldPct: 12, marketSpreadReductionPct: 2 },
      },
      2: {
        tier: 2,
        name: "Gepanzerter Umschlag",
        blurb: "+24 % Handelsrouten-Ertrag, −4 % Preisspanne (min. 35 %).",
        buildDays: 2,
        cost: { gold: 680, wood: 4, ore: 3 },
        upkeepGold: 50,
        effects: { tradeYieldPct: 24, marketSpreadReductionPct: 4 },
      },
      3: {
        tier: 3,
        name: "Reliquien-Terminal",
        blurb: "+36 % Handelsrouten-Ertrag, −6 % Preisspanne (min. 35 %).",
        buildDays: 3,
        cost: { gold: 1200, ore: 5, crystal: 2 },
        upkeepGold: 95,
        effects: { tradeYieldPct: 36, marketSpreadReductionPct: 6 },
      },
    },
  },
};

export const EDICT_IDS = [
  "none",
  "foundry_quota",
  "archon_tithe",
  "iron_vigil",
  "nigredo_harvest",
  "free_charter",
] as const;
export type EdictId = (typeof EDICT_IDS)[number];

export const EDICT_COOLDOWN_DAYS = 3 as const;

export interface ProvinceEdictDef {
  id: EdictId;
  name: string;
  blurb: string;
  orderPerDay: number;
  taxGoldMulDelta: number;
  resourceProdPct: number;
  recruitDiscountPct: number;
  growthPct: number;
  garrisonDefBonus: number;
  crystalPerDay: number;
  upkeepGold: number;
  tradeYieldPct: number;
  researchBonusEvery4Days: boolean;
}

export const PROVINCE_EDICTS: Record<EdictId, ProvinceEdictDef> = {
  none: {
    id: "none",
    name: "Kein Edikt",
    blurb: "Ausgeglichene Provinzverwaltung ohne Sondereingriff.",
    orderPerDay: 0,
    taxGoldMulDelta: 0,
    resourceProdPct: 0,
    recruitDiscountPct: 0,
    growthPct: 0,
    garrisonDefBonus: 0,
    crystalPerDay: 0,
    upkeepGold: 0,
    tradeYieldPct: 0,
    researchBonusEvery4Days: false,
  },
  foundry_quota: {
    id: "foundry_quota",
    name: "Industrie-Schmiede",
    blurb: "+25 % Erz- & Holz-Ertrag, −10 % Rekrutierungskosten, −4 Ordnung/Tag.",
    orderPerDay: -4,
    taxGoldMulDelta: 0,
    resourceProdPct: 25,
    recruitDiscountPct: 10,
    growthPct: 0,
    garrisonDefBonus: 0,
    crystalPerDay: 0,
    upkeepGold: 0,
    tradeYieldPct: 0,
    researchBonusEvery4Days: false,
  },
  archon_tithe: {
    id: "archon_tithe",
    name: "Zehnt-Edikt",
    blurb: "+20 % Gold-Steuerertrag, −5 Ordnung/Tag, −10 % Wochenwachstum.",
    orderPerDay: -5,
    taxGoldMulDelta: 0.2,
    resourceProdPct: 0,
    recruitDiscountPct: 0,
    growthPct: -10,
    garrisonDefBonus: 0,
    crystalPerDay: 0,
    upkeepGold: 0,
    tradeYieldPct: 0,
    researchBonusEvery4Days: false,
  },
  iron_vigil: {
    id: "iron_vigil",
    name: "Eiserne Wacht",
    blurb: "+8 Ordnung/Tag, +1 Garnisons-Verteidigung, −15 % Steuer-Gold.",
    orderPerDay: 8,
    taxGoldMulDelta: -0.15,
    resourceProdPct: 0,
    recruitDiscountPct: 0,
    growthPct: 0,
    garrisonDefBonus: 1,
    crystalPerDay: 0,
    upkeepGold: 0,
    tradeYieldPct: 0,
    researchBonusEvery4Days: false,
  },
  nigredo_harvest: {
    id: "nigredo_harvest",
    name: "Nigredo-Raffination",
    blurb: "+1 Kristall/Tag, +1 Forschung alle 4 Tage, −4 Ordnung/Tag, 35 Gold Unterhalt.",
    orderPerDay: -4,
    taxGoldMulDelta: 0,
    resourceProdPct: 0,
    recruitDiscountPct: 0,
    growthPct: 0,
    garrisonDefBonus: 0,
    crystalPerDay: 1,
    upkeepGold: 35,
    tradeYieldPct: 0,
    researchBonusEvery4Days: true,
  },
  free_charter: {
    id: "free_charter",
    name: "Handels-Freibrief",
    blurb: "+20 % Handelsrouten-Ertrag, +10 % Wochenwachstum, −15 % Steuer-Gold.",
    orderPerDay: 0,
    taxGoldMulDelta: -0.15,
    resourceProdPct: 0,
    recruitDiscountPct: 0,
    growthPct: 10,
    garrisonDefBonus: 0,
    crystalPerDay: 0,
    upkeepGold: 0,
    tradeYieldPct: 20,
    researchBonusEvery4Days: false,
  },
};

export const TAX_LEVEL_IDS = ["low", "normal", "high", "extortion"] as const;
export type TaxLevel = (typeof TAX_LEVEL_IDS)[number];

export interface TaxTierDef {
  id: TaxLevel;
  name: string;
  blurb: string;
  goldMul: number;
  orderPerDay: number;
  growthPct: number;
}

export const TAX_TIERS: Record<TaxLevel, TaxTierDef> = {
  low: {
    id: "low",
    name: "Gering",
    blurb: "0,75× Steuer-Gold, +6 Ordnung/Tag, +15 % Wachstum.",
    goldMul: 0.75,
    orderPerDay: 6,
    growthPct: 15,
  },
  normal: {
    id: "normal",
    name: "Normal",
    blurb: "1,00× Steuer-Gold, +1 Ordnung/Tag, normales Wachstum.",
    goldMul: 1.0,
    orderPerDay: 1,
    growthPct: 0,
  },
  high: {
    id: "high",
    name: "Hoch",
    blurb: "1,25× Steuer-Gold, −5 Ordnung/Tag, −10 % Wachstum.",
    goldMul: 1.25,
    orderPerDay: -5,
    growthPct: -10,
  },
  extortion: {
    id: "extortion",
    name: "Erpressung",
    blurb: "1,50× Steuer-Gold, −12 Ordnung/Tag, −25 % Wachstum.",
    goldMul: 1.5,
    orderPerDay: -12,
    growthPct: -25,
  },
};

export const MARKET_BASE_PRICE: Record<MarketGood, number> = {
  wood: 70,
  ore: 90,
  crystal: 180,
  gems: 320,
};

export const MARKET_MIN_INDEX = 0.7 as const;
export const MARKET_MAX_INDEX = 1.3 as const;
export const MARKET_DRIFT_PER_UNIT = 0.04 as const;
export const MARKET_DAILY_MEAN_REVERT = 0.05 as const;
export const MARKET_DAILY_UNIT_CAP = 10 as const;
export const MARKET_MIN_SPREAD_RATIO = 0.35 as const;

export const MARKET_ESCORT_COSTS: Record<0 | 1 | 2, number> = {
  0: 0,
  1: 30,
  2: 75,
};

export const MARKET_ESCORT_THREAT_REDUCTION: Record<0 | 1 | 2, number> = {
  0: 0,
  1: 30,
  2: 60,
};

export const MAX_ROUTES_PER_TOWN = 4 as const;
export const MAX_ROUTES_PER_PLAYER = 6 as const;
export const COOP_TRADE_MAX_BONUS_PCT = 20 as const;
export const COOP_TRADE_MAX_GOLD_PER_DAY = 180 as const;

export const REBEL_ORDER_THRESHOLD = -80 as const;
export const REBEL_ORDER_RESET = -30 as const;
/** Ordnung in der nächsten eigenen Festung nach einem Sieg über ein Lager bzw. über ihre Aufständischen. */
export const VICTORY_ORDER_CAMP = 6 as const;
export const VICTORY_ORDER_REBELS = 20 as const;
export const REBEL_COOLDOWN_DAYS = 5 as const;

// ── Pass 16: Einheiten-Evolution (T1→T4), 3 Spezial-Einheiten & Reliquiar-Schmiede ──
export type VetRank = 1 | 2 | 3 | 4;

export interface VeteranRankDef {
  rank: VetRank;
  title: string;
  xpThreshold: number;
  atkBonus: number;
  defBonus: number;
  hpBonusPct: number;
  blurb: string;
}

export const VETERAN_RANKS: Record<VetRank, VeteranRankDef> = {
  1: {
    rank: 1,
    title: "Rekrut",
    xpThreshold: 0,
    atkBonus: 0,
    defBonus: 0,
    hpBonusPct: 0,
    blurb: "Frisch ausgehobener Trupp der Mark ohne Kampfhärtung.",
  },
  2: {
    rank: 2,
    title: "Veteran",
    xpThreshold: 100,
    atkBonus: 1,
    defBonus: 0,
    hpBonusPct: 0.08,
    blurb: "+1 Angriff, +8 % Max-LP – schaltet die dauerhafte Verzweigungs-Evolution frei.",
  },
  3: {
    rank: 3,
    title: "Geweiht",
    xpThreshold: 260,
    atkBonus: 1,
    defBonus: 1,
    hpBonusPct: 0.16,
    blurb: "+1 Angriff, +1 Verteidigung, +16 % Max-LP – aktiviert die Evolutions-Fähigkeit.",
  },
  4: {
    rank: 4,
    title: "Archon-Klinge",
    xpThreshold: 500,
    atkBonus: 2,
    defBonus: 2,
    hpBonusPct: 0.24,
    blurb: "+2 Angriff, +2 Verteidigung, +24 % Max-LP – höchste Weihe im strikten Power-Deckel.",
  },
};

export const EVOLUTION_CAP = {
  maxAtk: 3,
  maxDef: 3,
  maxHpPct: 0.25,
  maxDmgPct: 0.25,
  maxMp: 1,
} as const;

export const EVOLUTION_IDS = [
  "ash_lancer",
  "null_halberdier",
  "phosphor_sniper",
  "aether_arbalest",
  "iron_cataphract",
  "pleroma_lancer",
] as const;
export type EvolutionId = (typeof EVOLUTION_IDS)[number];

export interface UnitEvolutionDef {
  id: EvolutionId;
  unitId: "pike" | "bow" | "rider";
  path: "A" | "B";
  name: string;
  minRank: VetRank;
  activeEffectRank: VetRank;
  atkBonus: number;
  defBonus: number;
  hpBonusPct: number;
  mpBonus: number;
  blurb: string;
  effectBlurb: string;
}

export const UNIT_EVOLUTIONS: Record<EvolutionId, UnitEvolutionDef> = {
  ash_lancer: {
    id: "ash_lancer",
    unitId: "pike",
    path: "A",
    name: "Asche-Lanzenwächter",
    minRank: 2,
    activeEffectRank: 3,
    atkBonus: 1,
    defBonus: 0,
    hpBonusPct: 0,
    mpBonus: 0,
    blurb: "+1 Angriff – immun gegen Flanken-Bonus.",
    effectBlurb: "Ab Rang 3: Treffer auf Öl zündet Feuer & 1 Rd. Brand.",
  },
  null_halberdier: {
    id: "null_halberdier",
    unitId: "pike",
    path: "B",
    name: "Null-Hellebardier",
    minRank: 2,
    activeEffectRank: 3,
    atkBonus: 0,
    defBonus: 1,
    hpBonusPct: 0,
    mpBonus: 0,
    blurb: "+1 Verteidigung – bricht Schilde & Konstrukte.",
    effectBlurb: "Ab Rang 3: Angriffe lösen Schutz/Schild (Bloßgelegt) & +20 % Schaden gegen Konstrukte.",
  },
  phosphor_sniper: {
    id: "phosphor_sniper",
    unitId: "bow",
    path: "A",
    name: "Phosphor-Scharfschütze",
    minRank: 2,
    activeEffectRank: 3,
    atkBonus: 1,
    defBonus: 0,
    hpBonusPct: 0,
    mpBonus: 0,
    blurb: "+1 Angriff – hermetische Brandgeschosse.",
    effectBlurb: "Ab Rang 3: Fernkampftreffer entzündet Gras/Öl auf dem Zielfeld (1 Rd. Brand).",
  },
  aether_arbalest: {
    id: "aether_arbalest",
    unitId: "bow",
    path: "B",
    name: "Äther-Arbalest",
    minRank: 2,
    activeEffectRank: 3,
    atkBonus: 0,
    defBonus: 0,
    hpBonusPct: 0,
    mpBonus: 0,
    blurb: "Durchschlägt Deckung & lädt Wasser mit Äther-Blitzen.",
    effectBlurb: "Ab Rang 3: Ignoriert 25 % Deckung; Treffer auf Wasser/Elektrisiert +15 % Blitzschaden.",
  },
  iron_cataphract: {
    id: "iron_cataphract",
    unitId: "rider",
    path: "A",
    name: "Eisen-Kataphrakt",
    minRank: 2,
    activeEffectRank: 3,
    atkBonus: 0,
    defBonus: 1,
    hpBonusPct: 0.1,
    mpBonus: 0,
    blurb: "+1 Verteidigung, +10 % LP (im 25-%-Gesamtdeckel) – schwerer Durchbruch.",
    effectBlurb: "Ab Rang 3: rammt Festungstore mit +50 % Schaden.",
  },
  pleroma_lancer: {
    id: "pleroma_lancer",
    unitId: "rider",
    path: "B",
    name: "Pleroma-Lanzier",
    minRank: 2,
    activeEffectRank: 3,
    atkBonus: 0,
    defBonus: 0,
    hpBonusPct: 0,
    mpBonus: 1,
    blurb: "+1 Bewegungspunkt im Kampf.",
    effectBlurb: "Ab Rang 3: Flankenangriffe legen das Ziel 1 Runde bloß.",
  },
};

export const EVOLUTION_PATHS_BY_UNIT: Partial<Record<UnitId, readonly [EvolutionId, EvolutionId]>> = {
  pike: ["ash_lancer", "null_halberdier"],
  bow: ["phosphor_sniper", "aether_arbalest"],
  rider: ["iron_cataphract", "pleroma_lancer"],
};

export const SPECIAL_UNIT_UNLOCKS: Partial<Record<UnitId, { chain: ChainId; minTier: BuildingTier }>> = {
  alchemist: { chain: "refinery", minTier: 2 },
  automaton: { chain: "forge", minTier: 2 },
  inquisitor: { chain: "cathedral", minTier: 2 },
};

export const GNOSIS_CORE_IDS = ["nigredo_lens", "archon_coil", "blood_sigil", "steam_veil"] as const;
export type GnosisCoreId = (typeof GNOSIS_CORE_IDS)[number];

export interface GnosisCoreDef {
  id: GnosisCoreId;
  name: string;
  cost: { gold: number; crystal: number };
  blurb: string;
}

export const GNOSIS_CORES: Record<GnosisCoreId, GnosisCoreDef> = {
  nigredo_lens: {
    id: "nigredo_lens",
    name: "Nigredo-Linse",
    cost: { gold: 150, crystal: 1 },
    blurb: "+15 % Schaden gegen brennende Ziele; erster Treffer pro Kampf auf Öl zündet Feuer.",
  },
  archon_coil: {
    id: "archon_coil",
    name: "Archonten-Spulenkern",
    cost: { gold: 150, crystal: 1 },
    blurb: "+15 % Blitzschaden; Kettenblitz über Wasser springt +1 Feld weiter (max. 3 Stufen / 12 Felder).",
  },
  blood_sigil: {
    id: "blood_sigil",
    name: "Blut-Sigille",
    cost: { gold: 150, crystal: 1 },
    blurb: "+12 % Schaden gegen blutende/bloßgelegte Ziele; bei Kill heilt der Träger 5 % Max-LP (max. 10 %/Rd.).",
  },
  steam_veil: {
    id: "steam_veil",
    name: "Dampf-Schleier-Kern",
    cost: { gold: 150, crystal: 1 },
    blurb: "−15 % erlittener Fernkampfschaden; erster erlittener Treffer pro Kampf legt Dampfnebel (1 Rd.).",
  },
};

export const MAX_GNOSIS_CORES_PER_ARTIFACT = 1;

export type ArtifactTier = 1 | 2 | 3;

export const TRANSMUTE_RECIPES: Record<1 | 2, { fromTier: 1 | 2; toTier: 2 | 3; cost: Partial<Record<ResKey, number>> }> = {
  1: { fromTier: 1, toTier: 2, cost: { gold: 300, crystal: 2 } },
  2: { fromTier: 2, toTier: 3, cost: { gold: 600, gems: 2 } },
};

export const TRANSMUTE_SELL_CAP_RATIO = 0.85;

export const OVERCHARGE_SPEC = {
  dmgBonusPct: 0.15,
  physicalAtkBonus: 2,
  selfBurnPct: 0.06,
  minSelfBurnDmg: 1,
  minSurvivingHp: 1,
  blurb: "+15 % Fähigkeits-/Zauberschaden (+2 Angriff physisch) gegen 6 % Max-LP Rückkopplungs-Brand pro Angriff/Zauber (tötet nie die letzte Einheit).",
} as const;

// ── Pass 17: Lebendige Welt, NPC-Utility-KI & Diplomatie-Gedächtnis (DE) ──

export type AiIntent = "attack" | "raid" | "retreat" | "siege" | "secure";

export const AI_INTENT_LABELS_DE: Record<AiIntent, { name: string; badge: string; blurb: string }> = {
  attack: {
    name: "Angriff",
    badge: "⚔ Angriff",
    blurb: "Sucht die offene Entscheidung gegen feindliche Helden.",
  },
  raid: {
    name: "Plünderung",
    badge: "🔥 Plünderung",
    blurb: "Zielt auf ungeschützte Karawanen und offene Minen.",
  },
  retreat: {
    name: "Rückzug",
    badge: "↩ Rückzug",
    blurb: "Weicht zur Festung oder ins Lager zurück, um Kräfte zu sammeln.",
  },
  siege: {
    name: "Belagerung",
    badge: "🏰 Belagerung",
    blurb: "Marschiert gegen geschwächte oder unruhige Festungen.",
  },
  secure: {
    name: "Sicherung",
    badge: "🛡 Sicherung",
    blurb: "Sichert bedrohte Stellungen und dämpft Provinz-Unruhe.",
  },
};

export type CalderReactionTrigger =
  | "retreat"
  | "convoy_raid"
  | "siege_unrest"
  | "truce_broken"
  | "defeat";

export interface CommanderReactionDe {
  calder: string;
  commander: string;
}

export const CALDER_REACTIONS_DE: Record<CalderReactionTrigger, CommanderReactionDe> = {
  retreat: {
    calder: "Weicht ruhig zurück — auch der kürzeste Atemzug trägt noch den Staub der Mark.",
    commander: "Wir räumen das Feld nicht aus Furcht, sondern damit überhaupt jemand morgen noch das Banner hält.",
  },
  convoy_raid: {
    calder: "Ihr verbrennt mein Korn und nennt es Freiheit, während eure eigenen Dörfer im Frost zählen, was fehlt.",
    commander: "Die Wagen brennen, die Kutscher schweigen — notiert die Namen, ehe der Rauch sie frisst.",
  },
  siege_unrest: {
    calder: "Eine Provinz, die gegen den Takt des Demiurgen aufbegehrt, zerbricht nicht an mir, sondern an ihrer eigenen Leere.",
    commander: "Auf den Mauern stehen keine Rebellen mehr, nur ausgehungerte Schatten, die zu spät auf Gnade hofften.",
  },
  truce_broken: {
    calder: "Euer Siegel hielt kürzer als Asche im Wind; ab heute verhandelt nur noch das Eisen.",
    commander: "Der Waffenstillstand ist tot — schließt die Visiere, denn diesmal stirbt kein Wort mehr vor der Klinge.",
  },
  defeat: {
    calder: "Nimm meinen Thron aus Schlacke, wenn du den Mut hast — bald wirst du hören, was unter ihm flüstert.",
    commander: "Unsere Linie ist gebrochen, doch wir gehen aufrecht in die Nigredo.",
  },
};

export type DiplomacyMemoryKey =
  | "loyal_trade"
  | "treaty_broken"
  | "embargo"
  | "common_enemy"
  | "pleroma_rift";

export interface DiplomacyMemoryEntryDe {
  key: DiplomacyMemoryKey;
  label: string;
  line: string;
}

export const DIPLOMACY_MEMORY_DE: Record<DiplomacyMemoryKey, DiplomacyMemoryEntryDe> = {
  loyal_trade: {
    key: "loyal_trade",
    label: "Treuer Handel",
    line: "Eure Wagen kamen selbst durch den Ruß — in einer sterbenden Welt wiegt Verlässlichkeit schwerer als Gold.",
  },
  treaty_broken: {
    key: "treaty_broken",
    label: "Vertragsbruch",
    line: "Das Wachs eures Siegels ist noch warm, und schon riecht es nach Verrat; unsere Tore vergessen nie.",
  },
  embargo: {
    key: "embargo",
    label: "Embargo",
    line: "Ihr schneidet unsere Kessel von Erz und Brot ab — merkt euch die Gesichter derer, die diesen Winter nicht überstehen.",
  },
  common_enemy: {
    key: "common_enemy",
    label: "Gemeinsamer Feind",
    line: "Uns verbindet kein Schwur, nur derselbe Schatten vor den Mauern — halten wir die Linie, solange unsere Hände tragen.",
  },
  pleroma_rift: {
    key: "pleroma_rift",
    label: "Pleroma-Riss",
    line: "Wo der Himmel reißt und fremdes Licht sickert, schweigen alte Fehden — entweder versiegeln wir den Spalt gemeinsam oder vergehen getrennt.",
  },
};

export type MemoryReason =
  | "treaty_broken"
  | "convoy_raided"
  | "embargo"
  | "high_tariff"
  | "trade_pact"
  | "common_enemy"
  | "tribute_paid"
  | "caravan_trade"
  | "shared_defense"
  | "gift";

export const MEMORY_REASON_SPEC: Record<
  MemoryReason,
  { label: string; delta: number; decayPerWeek: number; loreKey: DiplomacyMemoryKey }
> = {
  treaty_broken: { label: "Eidbruch", delta: -40, decayPerWeek: 2, loreKey: "treaty_broken" },
  convoy_raided: { label: "Konvoi-Überfall", delta: -20, decayPerWeek: 4, loreKey: "embargo" },
  embargo: { label: "Embargo", delta: -15, decayPerWeek: 5, loreKey: "embargo" },
  high_tariff: { label: "Erpressungs-Zoll", delta: -10, decayPerWeek: 5, loreKey: "embargo" },
  trade_pact: { label: "Handelsabkommen", delta: 15, decayPerWeek: 0, loreKey: "loyal_trade" },
  common_enemy: { label: "Gemeinsamer Feind", delta: 25, decayPerWeek: 0, loreKey: "common_enemy" },
  tribute_paid: { label: "Tribut / Reliquie", delta: 12, decayPerWeek: -3, loreKey: "loyal_trade" },
  caravan_trade: { label: "Karawanenhandel", delta: 4, decayPerWeek: 0, loreKey: "loyal_trade" },
  shared_defense: { label: "Entsatz", delta: 18, decayPerWeek: -2, loreKey: "common_enemy" },
  gift: { label: "Geschenk", delta: 10, decayPerWeek: 0, loreKey: "loyal_trade" },
};

export type DiplomacyStance = "hostile" | "suspicious" | "neutral" | "favorable" | "sworn";

export const DIPLOMACY_STANCE_LABELS_DE: Record<
  DiplomacyStance,
  { name: string; min: number; max: number; blurb: string }
> = {
  hostile: {
    name: "Feindselig",
    min: -100,
    max: -50,
    blurb: "Sofortiges Embargo, kein Handelspakt, Kriegs-Score +25.",
  },
  suspicious: {
    name: "Misstrauisch",
    min: -49,
    max: -15,
    blurb: "Waffenstillstand nur gegen Tribut (350 Gold oder 3 Erz), kein Handelspakt.",
  },
  neutral: {
    name: "Kühl",
    min: -14,
    max: 24,
    blurb: "Regulärer Handel gegen Gebühr möglich.",
  },
  favorable: {
    name: "Gewogen",
    min: 25,
    max: 59,
    blurb: "Handelsabkommen ohne Gebühr, +10 % Routenertrag.",
  },
  sworn: {
    name: "Eidverbunden",
    min: 60,
    max: 100,
    blurb: "Bündnisangebot & koordinierter Kampf gegen gemeinsame Feinde.",
  },
};

export type WorldRumorCategory = "caravan" | "rebellion" | "archon_beast" | "pleroma";

export interface WorldRumorDe {
  id: string;
  category: WorldRumorCategory;
  text: string;
}

export const WORLD_RUMORS_DE: readonly WorldRumorDe[] = [
  {
    id: "caravans_detour_ashroad",
    category: "caravan",
    text: "Die Dampfkarawanen meiden die Südschneise — kein Händler riskiert mehr seine letzte Achse für ein paar brennende Dörfer.",
  },
  {
    id: "caravans_silent_lanterns",
    category: "caravan",
    text: "Konvois fahren wieder mit gelöschten Laternen; wer auf den Kriegsstraßen leuchtet, lädt nur Klingen ein.",
  },
  {
    id: "unrest_cinder_miners",
    category: "rebellion",
    text: "In den unruhigen Ostprovinzen haben Bergleute die Zollstempel eingeschmolzen — sie wissen, dass der Winter sie holt, doch sie sterben ohne Siegel.",
  },
  {
    id: "unrest_broken_banners",
    category: "rebellion",
    text: "Rebellen hängen die Erkennungsmarken Gefallener an die Meilensteine, damit kein Marschbefehl ihre Namen auslöscht.",
  },
  {
    id: "archon_wyrm_crossing",
    category: "archon_beast",
    text: "Ein Chrom-Wyrm zieht entlang der alten Gleise nach Norden; wo seine Schuppen knistern, bleiben die Kompasse stumm.",
  },
  {
    id: "archon_juggernaut_echo",
    category: "archon_beast",
    text: "Späher hörten das dumpfe Stampfen eines Asche-Juggernauts im Nebel — ein vergessenes Werkzeug des Demiurgen, das noch immer seine tote Runde geht.",
  },
  {
    id: "pleroma_white_ash",
    category: "pleroma",
    text: "Über dem Grenzstein fiel weißer Staub aus einem Pleroma-Riss; die Alten nannten es Albedo, die Soldaten nur ein schlechtes Omen.",
  },
  {
    id: "caravan_orphan_mail",
    category: "caravan",
    text: "Ein Kurier der Nordroute brachte nur versiegelte Abschiedsbriefe statt Erz — die Garnison dahinter antwortet seit drei Tagen nicht mehr.",
  },
];

export const PASS17_AI_LIMITS = {
  MAX_CANDIDATES: 8,
  HYSTERESIS_BONUS_PCT: 0.2,
  HYSTERESIS_FLAT_BONUS: 15,
  HYSTERESIS_LOCK_DAYS: 2,
  MAX_MOBILE_ROAMERS_PER_DAY: 6,
  FACTION_MEMORY_MAX_ENTRIES: 8,
  FACTION_ATTITUDE_MIN: -100,
  FACTION_ATTITUDE_MAX: 100,
  FACTION_WEEKLY_DECAY: 2,
  WORLD_TICKER_MAX: 12,
  LORD_VISION_RADIUS: 10,
} as const;

// ── Pass 18: Phase-2 System-Synergien, Sieben Siegel des Demiurgen & Expeditions-Schwüre ──

export const FORTRESS_BATTLEFIELD_RADIUS = 7 as const;
export const NIGREDO_RELIQUARY_DISCOUNT_PCT = 25 as const;
export const IRON_TITHE_RELIQUARY_DISCOUNT_PCT = 20 as const;
export const MAX_RELIQUARY_DISCOUNT_PCT = 40 as const;

export const SEVEN_SEALS_START_DAY = 29 as const;
export const SEVEN_SEALS_ARCHON_OATH_START_DAY = 22 as const;
export const SEVEN_SEALS_INTERVAL_DAYS = 4 as const;
export const SEVEN_SEALS_MAX_SEALS = 7 as const;
export const SEVEN_SEALS_RIFT_SEAL_COST = { gold: 150, crystal: 2, manaAlt: 6 } as const;

export type SealCrisisPhase = "dormant" | "awakening" | "escalation" | "apocalypse" | "sealed";

export interface SealDef {
  index: number;
  roman: string;
  name: string;
  blurb: string;
  marketDrift: Partial<Record<MarketGood, number>>;
  bossPowerBonusPct: number;
}

export const SEVEN_SEALS_DEFS: readonly SealDef[] = [
  {
    index: 1,
    roman: "I",
    name: "Siegel der Kalten Asche",
    blurb: "Erster Pleroma-Riss am Grenzstein — Holzkohle und Bauholz verknappen sich unter grauem Staub.",
    marketDrift: { wood: 0.06, ore: 0.03 },
    bossPowerBonusPct: 8,
  },
  {
    index: 2,
    roman: "II",
    name: "Siegel des Gespaltenen Glases",
    blurb: "Kristalladern singen falsch; im Koop öffnen sich zwei gekoppelte Riss-Tore zugleich.",
    marketDrift: { crystal: 0.08, wood: 0.03 },
    bossPowerBonusPct: 16,
  },
  {
    index: 3,
    roman: "III",
    name: "Siegel der Rostigen Waage",
    blurb: "Handelskarawanen zahlen doppelte Wegzölle, während Erz unter dem Rissdruck anzieht.",
    marketDrift: { ore: 0.08, gems: 0.05 },
    bossPowerBonusPct: 24,
  },
  {
    index: 4,
    roman: "IV",
    name: "Siegel des Blinden Archonten",
    blurb: "Die Weltbestien wittern das offene Pleroma und steuern ungeschützte Schreine an.",
    marketDrift: { crystal: 0.07, gems: 0.07 },
    bossPowerBonusPct: 32,
  },
  {
    index: 5,
    roman: "V",
    name: "Siegel der Schwarzen Sonne",
    blurb: "Albedo erlischt zu Nigredo; die Märkte schwanken unter der Last belagerter Provinzen.",
    marketDrift: { wood: 0.05, ore: 0.06, crystal: 0.06 },
    bossPowerBonusPct: 40,
  },
  {
    index: 6,
    roman: "VI",
    name: "Siegel des Geborstenen Pleromas",
    blurb: "Zwei gekoppelte Risse zerren an den Festungsmauern — nur synchrones Schließen bändigt den Strom.",
    marketDrift: { crystal: 0.09, gems: 0.09 },
    bossPowerBonusPct: 48,
  },
  {
    index: 7,
    roman: "VII",
    name: "Siegel des Demiurgen",
    blurb: "Das siebte Siegel bricht: Alle verbliebenen Risse speisen den Demiurgen, bis die Kronmark sie schließt.",
    marketDrift: { wood: 0.06, ore: 0.08, crystal: 0.1, gems: 0.1 },
    bossPowerBonusPct: 60,
  },
] as const;

export const SEAL_PHASE_LABELS_DE: Record<SealCrisisPhase, { name: string; badge: string; blurb: string }> = {
  dormant: {
    name: "Schlummernd",
    badge: "Siegel ruhen",
    blurb: "Die Sieben Siegel des Demiurgen schweigen noch bis Woche 5.",
  },
  awakening: {
    name: "Erwachen",
    badge: "Risse öffnen sich",
    blurb: "Erste Pleroma-Risse verzerren die Regionalmärkte und locken Archon-Bestien.",
  },
  escalation: {
    name: "Eskalation",
    badge: "Pleroma-Druck",
    blurb: "Mehrere Siegel stehen offen — Schließen der Risse verhindert den Marktkollaps.",
  },
  apocalypse: {
    name: "Siebtes Siegel",
    badge: "Endkrise aktiv",
    blurb: "Das Siegel des Demiurgen brennt offen — versiegle die verbliebenen Risse zum Triumph.",
  },
  sealed: {
    name: "Versiegelt",
    badge: "Pleroma gebändigt",
    blurb: "Die Pleroma-Risse sind geschlossen; die Kronmark hat der Endkrise standgehalten.",
  },
};

export const EXPEDITION_OATH_IDS = ["burning_march", "iron_tithe", "archon_silence"] as const;
export type ExpeditionOathId = (typeof EXPEDITION_OATH_IDS)[number];

export interface ExpeditionOathDef {
  id: ExpeditionOathId;
  name: string;
  icon: string;
  blurb: string;
  riskLabel: string;
  rewardLabel: string;
  scoreBonusPct: number;
}

export const EXPEDITION_OATHS: Record<ExpeditionOathId, ExpeditionOathDef> = {
  burning_march: {
    id: "burning_march",
    name: "Brennende Mark",
    icon: "🔥",
    blurb: "Zwei Öllachen auf der Gegnerseite, doppelt so oft Trockengras auf Wiesen und im Wald.",
    riskLabel: "Feuer findet auf dem Schlachtfeld mehr Nahrung",
    rewardLabel: "Extragold nach jedem Sieg, etwa so viel wie die Erfahrung, mindestens 30 · +10 % Wertung",
    scoreBonusPct: 10,
  },
  iron_tithe: {
    id: "iron_tithe",
    name: "Eiserner Zehnt",
    icon: "⛓️",
    blurb: "Die Eisenkammern fordern härteren Unterhalt, öffnen jedoch den Reliquiar-Tiegel günstiger.",
    riskLabel: "+30 % Festungs-Unterhalt",
    rewardLabel: "−20 % Reliquiar-Kosten · +25 % Wertung",
    scoreBonusPct: 25,
  },
  archon_silence: {
    id: "archon_silence",
    name: "Schweigen der Archonten",
    icon: "🌑",
    blurb: "Kein Tribut-Pakt mit Fürst Calder; die Sieben Siegel erwachen bereits an Tag 22.",
    riskLabel: "Kein Waffenstillstand · Krise ab Tag 22",
    rewardLabel: "+50 % Veteranen-EP · +30 % Wertung",
    scoreBonusPct: 30,
  },
};

/** Zuschlag auf die Wertung je Schwierigkeitsgrad, in Prozent; zählt mit den Schwüren zusammen. */
export const DIFFICULTY_SCORE_PCT = { relaxed: -25, kronmark: 0, iron: 40 } as const;

export const CALDER_TECH_COUNTER_DE: Record<TechBranch, { label: string; strategy: string }> = {
  economy: {
    label: "Konter: Ökonomie",
    strategy: "Verstärkte Karawanen- und Minen-Überfälle gegen Handelsnetze.",
  },
  elemental: {
    label: "Konter: Elementar",
    strategy: "Vorgezogener Belagerungsdruck auf Festungen und Kathedralen.",
  },
  warfare: {
    label: "Konter: Kriegskunst",
    strategy: "Stützpunkt-Sicherung und gezielte Überzahl-Angriffe.",
  },
};

// ── Pass 20: Phase 3 — Taktische Belagerungskämpfe (9×5) & 3-Akt-Kampagne ──

export const SIEGE_WALL_COL = 9;
export const SIEGE_GATE_ROW = 5;
export const SIEGE_GATE_PROP_ID = "siege-gate";
export const SIEGE_GATE_HP_BY_TIER: readonly [number, number, number, number] = [120, 180, 250, 340] as const;
export const SIEGE_WALL_COVER_PCT = 0.25;

export type CampaignActId = 1 | 2 | 3;

export interface CampaignChoiceDef {
  id: string;
  title: string;
  subtitle: string;
  summary: string;
  consequenceLabel: string;
}

export interface CampaignChapterDef {
  act: CampaignActId;
  minDay: number;
  title: string;
  subtitle: string;
  intro: string;
  choices: readonly [CampaignChoiceDef, CampaignChoiceDef];
}

export const CAMPAIGN_CHAPTERS_DE: readonly CampaignChapterDef[] = [
  {
    act: 1,
    minDay: 1,
    title: "Akt I: Die Asche-Charta",
    subtitle: "Tag 1–10 · Grundlegung der Mark",
    intro:
      "Die Hochöfen der Kronmark glühen kalt, während die ersten Konvois im Nebel verschwinden. Der Rat verlangt eine erste Charta: eiserne Enteignung für schnelle Kriegskassen oder ein kostspieliger Pakt mit den hermetischen Zirkeln.",
    choices: [
      {
        id: "iron_confiscation",
        title: "Eiserne Konfiskation",
        subtitle: "Sofortige Kriegskasse auf Kosten der Ordnung",
        summary: "Beschlagnahme der Gildenlager füllt Schatzkammer und Schmieden, schürt jedoch Misstrauen und Unruhe.",
        consequenceLabel: "+500 Gold · +5 Erz · −12 Provinz-Ordnung · −Diplomatie (Gilde & Orden)",
      },
      {
        id: "hermetic_pact",
        title: "Hermetischer Pakt",
        subtitle: "Wissen und Vertrauen der Zirkel erkaufen",
        summary: "Gold fließt an die hermetischen Archive; im Gegenzug beschleunigt sich die Forschung und der Orden schwört Beistand.",
        consequenceLabel: "−250 Gold · +2 Forschungstage (oder +250 EP & +1 Wissen) · +Diplomatie (Orden & Gilde)",
      },
    ],
  },
  {
    act: 2,
    minDay: 11,
    title: "Akt II: Das Gefäß des Demiurgen",
    subtitle: "Tag 11–24 · Zwischen Gnosis und Bastion",
    intro:
      "Unter den Basaltbrüchen wurde ein pulsierendes Archonten-Gefäß geborgen. Seine Zerlegung verspricht dunkle Reliquiar-Schmiedekunst — weckt jedoch Fürst Calders Zorn. Alternativ versiegelt sein Gewicht die Festungsmauern.",
    choices: [
      {
        id: "relic_dissection",
        title: "Relikt-Sezierung",
        subtitle: "Gnosis-Kerne schürfen, Calder provozieren",
        summary: "Die Tiegel öffnen das Gefäß: frische Kristalle, Edelsteine und dauerhafter Reliquiar-Rabatt, doch Calder rückt aggressiver vor.",
        consequenceLabel: "+2 Kristalle · +2 Edelsteine · −10 % Reliquiar-Kosten · +Calder-Aggression",
      },
      {
        id: "seal_anchoring",
        title: "Siegel-Sicherung",
        subtitle: "Bollwerke und Provinz-Ordnung verankern",
        summary: "Das Gefäß wird als Anker in die Grundmauern eingelassen — Unruhe schwindet und die Garnisonen gewinnen an Stärke.",
        consequenceLabel: "+15 Provinz-Ordnung · Bastions- & Garnisons-Verstärkung · +Diplomatie (Orden)",
      },
    ],
  },
  {
    act: 3,
    minDay: 25,
    title: "Akt III: Stunde der Bresche",
    subtitle: "Tag 25+ · Im Schatten der Sieben Siegel",
    intro:
      "Die Sieben Siegel des Demiurgen brennen am Horizont. Nur zwei Wege bleiben: ein schweres Pleroma-Opfer, das einen Riss direkt zerreißt und die Truppen stählt, oder ein kalter Archonten-Tribut an die Handelsfürsten.",
    choices: [
      {
        id: "pleroma_sacrifice",
        title: "Pleroma-Opfer",
        subtitle: "Ressourcen verbrennen, Riss brechen, Moral stählen",
        summary: "Ein gezieltes Opfer dämpft die Endkrise sofort (schließt den ersten offenen Riss oder stärkt den Feldherrn) und eint den Orden.",
        consequenceLabel: "−300 Gold, −2 Kristalle, −1 Edelstein · Schwächt/schließt 1 Pleroma-Riss · +Kampfmoral & +Orden",
      },
      {
        id: "archon_tribute",
        title: "Archonten-Tribut",
        subtitle: "Handelsnetz und Eskorten absichern",
        summary: "Geleitschutz-Verträge sichern alle Karawanen und füllen die Kasse, doch die Puristen des Ordens wenden sich ab.",
        consequenceLabel: "+400 Gold · Eskorten-Schutz & Überfall-Löschung · +Gilde · −Orden",
      },
    ],
  },
] as const;

// ── M4B: Chronik & Lore (kompakt wegen Bundle-Budget) ──
export type LoreCategoryId = "biome" | "faction" | "relic" | "hero";
export const LORE_CATEGORIES: readonly { id: LoreCategoryId; label: string }[] = [
  { id: "biome", label: "Biome" },
  { id: "faction", label: "Fraktionen & Häuser" },
  { id: "relic", label: "Relikte & Bauwerke" },
  { id: "hero", label: "Helden" },
];
export const LORE_CODEX: readonly (readonly [LoreCategoryId, string, string])[] = [
  ["biome", "Kronmark", "Zerfallende Grenzmark unter toten Orbitalschalen; im Kronherz ringen Rotsiegel und Blaupakt."],
  ["biome", "Frostmark", "Eisige Nordlande, deren alte Wachtürme unter Schnee begraben liegen."],
  ["biome", "Aschewüste", "Verbrannte Weite aus Schlacke und Glas; Karawanen folgen den Knochen früherer Züge."],
  ["biome", "Blutmoor", "Rotes Sumpfland, das die Gefallenen bewahrt und Weg wie Blut fordert."],
  ["faction", "Eisenkrone", "Bollwerk der alten Mark mit Pikenwachen und Langbogen-Schützen."],
  ["faction", "Aschezirkel", "Runenmagier und Blut-Alchemisten, die Gnosis in Stahl brennen."],
  ["faction", "Blutrudel", "Wilde Bestien und Grenz-Plünderer mit schnellen Schattenwölfen."],
  ["faction", "Eisenpakt", "Belagerungs-Ingenieure und Erz-Barone, deren Schmieden für den Krieg arbeiten."],
  ["faction", "Fürst Calder · Eisenmark", "Archont des Kesselthrons, der die Siegel an sich riss und Widerstand Zinsrückstand nennt."],
  ["faction", "Hanse & Siegelwächter", "Die Dampfkarawanen-Hanse hält den Nachschub, der Zirkel der Siegelwächter die Archive."],
  ["relic", "Die Sieben Siegel", "Von der Kalten Asche bis zum Siegel des Demiurgen: sieben Stufen der Endzeit."],
  ["relic", "Archonten-Maschine", "Unter der Schlacke pulsiert die zerbrochene Maschine und taktet das Schicksal der Mark."],
  ["relic", "Gnosis-Kerne", "Nigredo-Linse, Spulenkern, Blut-Sigil und Dampf-Schleier-Kern veredeln Artefakte."],
  ["relic", "Kesselthron", "Calders Sitz aus Schlacke; unter ihm, so flüstert man, spricht noch etwas."],
  ["hero", "Severin · Rotsiegel", "Knapp und nüchtern; er hält die Linie, damit morgen noch jemand das Banner trägt."],
  ["hero", "Maelis · Blaupakt", "Präzise und beobachtend; sie will die Pleroma-Risse entschlüsseln."],
  ["hero", "Fürst Calder", "Kalt und sakral-bürokratisch; er hält sich für den Herrn der Maschine und ist ihr Werkzeug."],
  ["hero", "Max · Stimme aus dem Äther", "Seltene Legende der Chronisten: Wo Max das Banner führt, verstummen Calders Herolde."],
];

export const BLURB_ROOTS: readonly unknown[] = [BUILDINGS, SKILLS, HERO_CLASSES, HERO_KEYSTONES, ARTS, GEAR_SETS, SPELLS, UNIT_BRANCHES, PLAYABLE_FACTIONS, HERO_ORIGINS, HERO_TRAITS, UNIT_ABILITIES, GEAR_RUNES, ARENA_MODIFIERS, MERCHANT_BUNDLES, HERO_EPITHETS, BUILDING_CHAINS, PROVINCE_EDICTS, TAX_TIERS, VETERAN_RANKS, UNIT_EVOLUTIONS, GNOSIS_CORES, OVERCHARGE_SPEC, AI_INTENT_LABELS_DE, DIPLOMACY_STANCE_LABELS_DE, SEVEN_SEALS_DEFS, SEAL_PHASE_LABELS_DE, EXPEDITION_OATHS, COMBAT_PROPS, SURFACE_INFO, GRID_SURFACE_INFO, FORTRESS_SLOTS, WORLD_RUMORS_DE];
