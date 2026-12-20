export const RES_KEYS = ["gold", "wood", "ore", "crystal", "gems"] as const;
export type ResKey = (typeof RES_KEYS)[number];

export type UnitId = "pike" | "bow" | "rider" | "wolf" | "bandit" | "ogre" | "wyrm";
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
  | "silo";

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
    blurb: "Torhaus. Ohne ihn kein Heer. Die Stadt sieht weiter.",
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
    requires: ["watch"],
    recruits: "bow",
  },
  {
    id: "stable",
    name: "Stall",
    blurb: "Hebt Rittmeister aus.",
    cost: { gold: 2500, wood: 10, ore: 5 },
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
    requires: ["market"],
  },
  {
    id: "spire",
    name: "Magierturm",
    blurb: "Der Bannerherr schlägt härter (+2 Angriff) und erhält das Zauberbuch (12 Punkte).",
    cost: { gold: 2000, ore: 5, crystal: 2 },
    requires: ["watch"],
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
] as const;
export type SkillId = (typeof SKILL_IDS)[number];

export const SKILLS: Record<SkillId, { name: string; blurb: string; max: number }> = {
  offense: { name: "Angriff", blurb: "Nahkampf +12% je Rang. Mit Pikenbanner noch +10%.", max: 3 },
  armorer: { name: "Harnisch", blurb: "Erlittener Schaden −8% je Rang. Mit Schild: einmal Halten.", max: 3 },
  archery: { name: "Bogenkunst", blurb: "Fernkampf +15% je Rang. Mit Bogensehne: Salve.", max: 3 },
  logistics: { name: "Logistik", blurb: "+3 Marsch je Rang. Mit Stiefeln: einmal Eilmarsch.", max: 3 },
  pathfinding: { name: "Pfadkunde", blurb: "Rang 1: Wald kostet 1. Rang 2: auch Sand. Eilmarsch macht Sand schon ab Rang 1 leicht.", max: 2 },
  scouting: { name: "Kundschaft", blurb: "+1 Sicht je Rang. Mit Fernglas: einmal weiter spähen.", max: 3 },
  estates: { name: "Güter", blurb: "+200 Gold am Tag je Rang. Mit Kassenbuch: einmal sofort Gold.", max: 3 },
  luck: { name: "Glück", blurb: "Je Rang 12% auf anderthalben Schaden. Mit Klee einmal erzwingen.", max: 3 },
  tactics: { name: "Taktik", blurb: "+1 Initiative je Rang. Bleibt, wenn der Haufen wartet.", max: 2 },
};

export const SLOT_IDS = ["weapon", "shield", "helm", "boots", "relic"] as const;
export type SlotId = (typeof SLOT_IDS)[number];

export const SLOT_LABEL: Record<SlotId, string> = {
  weapon: "Waffe",
  shield: "Schild",
  helm: "Helm",
  boots: "Stiefel",
  relic: "Reliquie",
};

export type ArtId = "sword" | "mace" | "shield" | "helm" | "boots" | "glass" | "ledger" | "string" | "banner" | "clover" | "ring";

export const ARTS: Record<ArtId, { name: string; slot: SlotId; blurb: string }> = {
  sword: { name: "Klinge", slot: "weapon", blurb: "+2 Angriff. Passiv." },
  mace: { name: "Streitkolben", slot: "weapon", blurb: "+1 Angriff und +10% Nahkampf, addiert zum Angriffsrang." },
  shield: { name: "Schild", slot: "shield", blurb: "+3 Rüstung. Mit Harnisch: einmal Halten je Schlacht." },
  helm: { name: "Helm", slot: "helm", blurb: "+1 Angriff und +1 Rüstung. Passiv." },
  boots: { name: "Marschstiefel", slot: "boots", blurb: "+4 Marsch. Mit Logistik einmal Eilmarsch." },
  glass: { name: "Fernglas", slot: "relic", blurb: "+2 Sicht. Mit Kundschaft einmal weiter spähen." },
  ledger: { name: "Kassenbuch", slot: "relic", blurb: "+300 Gold am Tag. Mit Güter einmal sofort Gold." },
  string: { name: "Bogensehne", slot: "relic", blurb: "Mit Bogenkunst +15% Fernkampf und einmal Salve." },
  banner: { name: "Pikenbanner", slot: "relic", blurb: "Piken +25%. Mit Angriff +10% dazu. Einmal Ansturm." },
  clover: { name: "Klee", slot: "relic", blurb: "Ein Rang Glück. Mit Glück den nächsten Treffer erzwingen." },
  ring: { name: "Runenring", slot: "relic", blurb: "+1 Angriff und +4 Max-Mana (mit Zauberbuch). Passiv." },
};

export const BAG_MAX = 6;

export function buildingById(id: BuildingId): BuildingDef {
  return BUILDINGS.find((b) => b.id === id)!;
}

export const SPELL_IDS = ["haste", "slow", "bolt", "bless", "ward", "shatter"] as const;
export type SpellId = (typeof SPELL_IDS)[number];

export interface SpellDef {
  id: SpellId;
  name: string;
  cost: number;
  target: "ally" | "enemy";
  blurb: string;
}

export const SPELLS: Record<SpellId, SpellDef> = {
  haste: { id: "haste", name: "Eile", cost: 3, target: "ally", blurb: "+2 Initiative für einen eigenen Haufen." },
  slow: { id: "slow", name: "Langsam", cost: 3, target: "enemy", blurb: "−2 Initiative für einen feindlichen Haufen." },
  bolt: { id: "bolt", name: "Blitz", cost: 4, target: "enemy", blurb: "24 direkter Schaden auf einen feindlichen Haufen." },
  bless: { id: "bless", name: "Segen", cost: 3, target: "ally", blurb: "+25% Schaden auf den nächsten Hieb." },
  ward: { id: "ward", name: "Schutzschild", cost: 3, target: "ally", blurb: "−25% erlittener Schaden beim nächsten Treffer." },
  shatter: { id: "shatter", name: "Rüstungsbruch", cost: 3, target: "enemy", blurb: "Macht Ziel bloß und löst Schild & Deckung." },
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
    blurb: "+1 Angriff, +10 Mana & volles Start-Zauberbuch (Eile, Blitz, Segen, Lähmung).",
    color: "#a855f7",
    attackBonus: 1,
    defenseBonus: 0,
    mpBonus: 0,
    manaBonus: 10,
    startArmy: [
      { unitId: "bow", count: 10 },
      { unitId: "pike", count: 10 },
    ],
    startSpells: ["haste", "bolt", "bless", "slow"],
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
}

export const HERO_ORIGIN_IDS: readonly HeroOriginId[] = ["warlord", "runemage", "treasurer", "pathfinder"] as const;

export const HERO_ORIGINS: Record<HeroOriginId, HeroOriginDef> = {
  warlord: { id: "warlord", name: "Kriegsherr", blurb: "+2 Angriff ab Tag 1 für wuchtige Erstschläge." },
  runemage: { id: "runemage", name: "Runenmagier", blurb: "+10 Max-Mana & startet sofort mit Blitz und Segen." },
  treasurer: { id: "treasurer", name: "Schatzmeister", blurb: "+1.000 Gold, +4 Holz & +4 Erz für schnellen Stadtausbau." },
  pathfinder: { id: "pathfinder", name: "Späher", blurb: "+3 Bewegung & Kundschaften I ab dem ersten Zug." },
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
};

// ── Pass 10b: Stadt-Händler, Wandernde Händler & Waffen-/Rüstungs-Schmiede (Upgrades +1 bis +3) ──
export const GEAR_PRICES: Record<ArtId, number> = {
  sword: 650,
  mace: 800,
  shield: 750,
  helm: 700,
  boots: 600,
  glass: 550,
  ledger: 900,
  string: 850,
  banner: 950,
  clover: 750,
  ring: 900,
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
  ore_cart: { id: "ore_cart", name: "Erz-Fuhre", blurb: "Tausche 600 Gold gegen +6 Erz & +4 Holz.", pay: { gold: 600 }, gain: { ore: 6, wood: 4 } },
  crystal_chest: { id: "crystal_chest", name: "Kristall-Truhe", blurb: "Tausche 750 Gold gegen +3 Kristall & +2 Edelsteine.", pay: { gold: 750 }, gain: { crystal: 3, gems: 2 } },
  war_chest: { id: "war_chest", name: "Kriegskasse", blurb: "Tausche 6 Erz & 6 Holz gegen +480 Gold.", pay: { ore: 6, wood: 6 }, gain: { gold: 480 } },
};

// ── Pass 13b: BG3 / Divinity-Umgebung — Zerstörbare Arena-Objekte & Elementar-Flächen ──
export type SurfaceId = "none" | "fire" | "water" | "oil" | "steam" | "electrified";
export type CombatPropKind = "oil_barrel" | "water_cask" | "rune_pylon" | "crumbling_pillar";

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
    summary: "+150 Gold/Tag je eigener Stadt (hart gedeckelt auf +450 Gold/Tag).",
  },
  eco_roads: {
    id: "eco_roads",
    branch: "economy",
    tier: 2,
    name: "Eisen-Trassen",
    requires: ["eco_ledger"],
    cost: { gold: 650, wood: 5, ore: 3 },
    days: 3,
    summary: "+2 Weltkarten-MP für eigene Helden; +15 % Karawanen-Ertrag.",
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
    summary: "+1 Kampf-MP auf dem 9×5-Grid in Runde 1 für alle eigenen Nahkämpfer.",
  },
  war_flank: {
    id: "war_flank",
    branch: "warfare",
    tier: 2,
    name: "Zangen-Doktrin",
    requires: ["war_drill"],
    cost: { gold: 700, ore: 4, wood: 3 },
    days: 3,
    summary: "Flanken- und Rückenangriffe auf dem 9×5-Grid verursachen +5 % Zusatzschaden (additiv).",
  },
  war_siege: {
    id: "war_siege",
    branch: "warfare",
    tier: 3,
    name: "Brechwerk-Pioniere",
    requires: ["war_flank"],
    cost: { gold: 1000, ore: 6, wood: 6 },
    days: 3,
    summary: "+25 % Schaden gegen Arena-Objekte & Stadtmauern; ignoriert Trümmer-Deckungsmalus.",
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
    summary: "Blitz auf Wasser gibt +40 % (statt +35 %) und kettet über 1 weiteres verbundenes Wasserfeld (max. 3 Stufen).",
  },
  ele_wards: {
    id: "ele_wards",
    branch: "elemental",
    tier: 3,
    name: "Siegel des Demiurgen",
    requires: ["ele_conduct"],
    cost: { gold: 1050, crystal: 5, gems: 2 },
    days: 3,
    summary: "Eigene Haufen nehmen −30 % Bodenflächen-Schaden & +15 % Zauberkraft (additiv).",
  },
  ele_catalyst: {
    id: "ele_catalyst",
    branch: "elemental",
    tier: 4,
    name: "Pleroma-Katalysator",
    requires: ["ele_wards"],
    cost: { gold: 1550, crystal: 6, gems: 4 },
    days: 4,
    summary: "1× pro Kampf: Elementar-Treffer auf Fass/Pylon gibt +20 % Explosionsschaden & +2 Mana.",
  },
};

// ── Pass 14: Taktisches 9×5-Kampf-Grid & Dynamische Kachel-Flächen ──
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

export interface CombatGridTile {
  x: number;
  y: number;
  surface: GridTileSurface;
  ttl: number;
  propId?: string | null;
  wasGrass?: boolean;
}

export const GRID_SURFACE_INFO: Record<GridTileSurface, SurfaceInfoDef> = {
  none: { name: "Freier Boden", icon: "▫️", desc: "Passierbar (1 MP). Kein aktiver Flächeneffekt." },
  grass: { name: "Trockenes Gras", icon: "🌾", desc: "Passierbar (1 MP). Entzündet sich bei Feuer und brennt nach 2 Runden zu Asche ab." },
  fire: { name: "Feuerfläche", icon: "🔥", desc: "Erschwert (2 MP). Betreten verursacht deterministischen Brandschaden & Brand (1 Rd.)." },
  ash: { name: "Ausgebrannte Asche", icon: "⬛", desc: "Passierbar (1 MP). Verbranntes Gras — nicht erneut entzündbar." },
  oil: { name: "Ölfläche", icon: "🛢️", desc: "Passierbar (1 MP). Entzündet sich bei Feuer mit Kettenreaktion (max. 3 Stufen / 12 Felder)." },
  water: { name: "Wasserfläche", icon: "💧", desc: "Passierbar (1 MP). Löscht Feuer zu Dampfnebel; leitet Kettenblitz über verbundene Wasserfelder." },
  steam: { name: "Dampfnebel", icon: "🌫️", desc: "Passierbar (1 MP). −15 % Fernkampfschaden gegen Einheiten im Nebel." },
  electrified: { name: "Elektrisiert", icon: "⚡", desc: "Passierbar (1 MP). +20 % Blitz-/Zauberschaden auf geladenem Wasser." },
  rubble: { name: "Trümmerfeld", icon: "🪨", desc: "Erschwert (2 MP). −15 % Fernkampfschaden als Deckung (ignoriert durch Brechwerk-Pioniere)." },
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
