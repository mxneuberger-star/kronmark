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
