/**
 * Projekt Kronmark — Stufe 2: Adaptiver Charakter-Creator & Multi-Genre-Projektion
 * Strikt engine-entkoppelt (keine Abhaengigkeit zu engine.ts, Three.js oder React).
 * 100 % deterministisch — kein Math.random().
 */

export const CANONICAL_FACTION_IDS = [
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

export type CanonicalFactionId = (typeof CANONICAL_FACTION_IDS)[number];

export const CANONICAL_ZONE_IDS = [
  "kronmark_moor",
  "sektor_muenster",
  "alien_frontier",
] as const;

export type CanonicalZoneId = (typeof CANONICAL_ZONE_IDS)[number];

export const CORE_ATTRIBUTE_KEYS = [
  "force",
  "reflex",
  "fortitude",
  "tactics",
  "psionics",
  "nerve",
] as const;

export type CoreAttributeKey = (typeof CORE_ATTRIBUTE_KEYS)[number];

export const SKILL_KEYS = [
  "ballistics",
  "breach",
  "command",
  "interrogation",
  "tech_splice",
  "occult_lore",
  "scavenging",
  "stealth",
] as const;

export type SkillKey = (typeof SKILL_KEYS)[number];

export const ORIGIN_IDS = [
  "ironcrown_veteran",
  "muenster_bunker_rat",
  "orbital_deserter",
  "ashguild_smuggler",
  "inquisition_defector",
  "void_survivor",
] as const;

export type OriginId = (typeof ORIGIN_IDS)[number];

export const PERK_IDS = [
  "trench_command",
  "deadpan_nerves",
  "coil_marksman",
  "aether_grounding",
  "blackmarket_ledger",
  "breach_specialist",
  "psionic_static",
  "field_butcher",
] as const;

export type PerkId = (typeof PERK_IDS)[number];

export const FLAW_IDS = [
  "shrapnel_lung",
  "bounty_on_head",
  "aether_migraine",
  "insubordinate",
  "chrome_rejection",
  "gallows_mouth",
] as const;

export type FlawId = (typeof FLAW_IDS)[number];

export type GenreTarget = "strategy" | "crpg" | "shooter";

export type CoreAttributes = Readonly<Record<CoreAttributeKey, number>>;
export type SkillRatings = Readonly<Record<SkillKey, number>>;
export type FactionReputationMap = Readonly<Record<CanonicalFactionId, number>>;

export interface FactionSpec {
  readonly id: CanonicalFactionId;
  readonly displayName: string;
  readonly archetype: string;
  readonly primaryZone: CanonicalZoneId;
  readonly attributeBonus: Readonly<Partial<Record<CoreAttributeKey, number>>>;
  readonly skillBonus: Readonly<Partial<Record<SkillKey, number>>>;
  readonly doctrineTag: string;
  readonly propagandaLine: string;
  readonly startingAllies: readonly CanonicalFactionId[];
  readonly startingRivals: readonly CanonicalFactionId[];
}

export interface OriginSpec {
  readonly id: OriginId;
  readonly displayName: string;
  readonly summary: string;
  readonly homeZone: CanonicalZoneId;
  readonly attributeBonus: Readonly<Partial<Record<CoreAttributeKey, number>>>;
  readonly skillBonus: Readonly<Partial<Record<SkillKey, number>>>;
  readonly tags: readonly string[];
  readonly startingItems: readonly string[];
}

export interface PerkSpec {
  readonly id: PerkId;
  readonly displayName: string;
  readonly description: string;
  readonly attributeBonus?: Readonly<Partial<Record<CoreAttributeKey, number>>>;
  readonly skillBonus?: Readonly<Partial<Record<SkillKey, number>>>;
  readonly tags: readonly string[];
  readonly incompatibleWith?: readonly (PerkId | FlawId)[];
}

export interface FlawSpec {
  readonly id: FlawId;
  readonly displayName: string;
  readonly description: string;
  readonly penalty: Readonly<Partial<Record<CoreAttributeKey, number>>>;
  readonly upsideSkill?: Readonly<Partial<Record<SkillKey, number>>>;
  readonly tags: readonly string[];
  readonly grantsExtraPerkSlot: boolean;
}

export interface CharacterBuildInput {
  readonly id?: string;
  readonly name: string;
  readonly callsign?: string;
  readonly factionId: CanonicalFactionId;
  readonly originId: OriginId;
  readonly baseAttributes: Readonly<Record<CoreAttributeKey, number>>;
  readonly perks: readonly PerkId[];
  readonly flaws: readonly FlawId[];
  readonly portrait?: string;
}

export interface BuildValidationResult {
  readonly valid: boolean;
  readonly errors: readonly string[];
  readonly pointsSpent: number;
  readonly pointsBudget: number;
  readonly maxPerksAllowed: number;
}

export interface CharacterSheet {
  readonly id: string;
  readonly name: string;
  readonly callsign: string;
  readonly portrait: string;
  readonly factionId: CanonicalFactionId;
  readonly originId: OriginId;
  readonly homeZone: CanonicalZoneId;
  readonly attributes: CoreAttributes;
  readonly attributeModifiers: CoreAttributes;
  readonly skills: SkillRatings;
  readonly perks: readonly PerkId[];
  readonly flaws: readonly FlawId[];
  readonly tags: readonly string[];
  readonly startingItems: readonly string[];
  readonly reputation: FactionReputationMap;
  readonly derived: {
    readonly maxHp: number;
    readonly armorRating: number;
    readonly resolve: number;
    readonly psionicCharge: number;
    readonly initiative: number;
  };
  readonly buildHash: string;
}

export interface StrategyHeroProjection {
  readonly genre: "strategy";
  readonly heroId: string;
  readonly name: string;
  readonly factionId: CanonicalFactionId;
  readonly attack: number;
  readonly defense: number;
  readonly power: number;
  readonly knowledge: number;
  readonly leadership: number;
  readonly movementAp: number;
  readonly moraleBonus: number;
  readonly startingUnitSynergy: string;
  readonly doctrineTag: string;
  readonly buildHash: string;
}

export interface CrpgCharacterProjection {
  readonly genre: "crpg";
  readonly characterId: string;
  readonly name: string;
  readonly factionId: CanonicalFactionId;
  readonly attributes: CoreAttributes;
  readonly modifiers: CoreAttributes;
  readonly skills: SkillRatings;
  readonly maxHp: number;
  readonly armorClass: number;
  readonly resolve: number;
  readonly actionPoints: number;
  readonly initiativeBonus: number;
  readonly dialogueTags: readonly string[];
  readonly reputation: FactionReputationMap;
  readonly buildHash: string;
}

export interface ShooterLoadoutProjection {
  readonly genre: "shooter";
  readonly operatorId: string;
  readonly callsign: string;
  readonly factionId: CanonicalFactionId;
  readonly archetypeClass: "vanguard" | "tactician" | "breacher" | "psion_operative";
  readonly baseHealth: number;
  readonly baseShield: number;
  readonly critMultiplier: number;
  readonly weaponHandling: number;
  readonly recoilControl: number;
  readonly abilityCooldownMult: number;
  readonly primaryWeaponClass: string;
  readonly tacticalGadget: string;
  readonly ultimateSignature: string;
  readonly buildHash: string;
}

export type GenreProjection =
  | StrategyHeroProjection
  | CrpgCharacterProjection
  | ShooterLoadoutProjection;

export const BUILD_RULES = {
  baseAttribute: 8,
  minBaseAttribute: 6,
  maxBaseAttribute: 16,
  pointBuyBudget: 24,
  baseMaxPerks: 2,
  maxFlaws: 2,
  minNameLength: 2,
  maxNameLength: 40,
} as const;

export const SKILL_GOVERNING_ATTRIBUTE: Readonly<Record<SkillKey, CoreAttributeKey>> = {
  ballistics: "reflex",
  breach: "force",
  command: "tactics",
  interrogation: "nerve",
  tech_splice: "tactics",
  occult_lore: "psionics",
  scavenging: "fortitude",
  stealth: "reflex",
};

export const CANONICAL_FACTIONS: Readonly<Record<CanonicalFactionId, FactionSpec>> = {
  ironcrown: {
    id: "ironcrown",
    displayName: "Eisenkrone",
    archetype: "Gepanzerte Belagerungs- & Garnisonsdoktrin",
    primaryZone: "kronmark_moor",
    attributeBonus: { fortitude: 2, tactics: 1 },
    skillBonus: { command: 2, breach: 1 },
    doctrineTag: "doctrine_ironcrown_bastion",
    propagandaLine: "Die Mauer bricht nicht. Und wenn doch, stehen dahinter zwei Reihen Bajonette.",
    startingAllies: ["inquisition"],
    startingRivals: ["cyber_syndicate", "swarm"],
  },
  archon: {
    id: "archon",
    displayName: "Archon-Direktorat",
    archetype: "Orbital-Technokratie & Praezisionsartillerie",
    primaryZone: "sektor_muenster",
    attributeBonus: { tactics: 2, reflex: 1 },
    skillBonus: { tech_splice: 2, ballistics: 1 },
    doctrineTag: "doctrine_archon_telemetry",
    propagandaLine: "Kollateralschaden ist nur ein Messfehler, der nicht im Quartalsbericht steht.",
    startingAllies: ["ironcrown"],
    startingRivals: ["wildmark", "void_minds"],
  },
  ashguild: {
    id: "ashguild",
    displayName: "Aschegilde",
    archetype: "Schmuggel-Kartell, Schwarzpulver & Schrott-Mechs",
    primaryZone: "kronmark_moor",
    attributeBonus: { nerve: 2, fortitude: 1 },
    skillBonus: { scavenging: 2, interrogation: 1 },
    doctrineTag: "doctrine_ashguild_salvage",
    propagandaLine: "Alles hat einen Preis — besonders Munition, die gestern noch dem Feind gehoerte.",
    startingAllies: ["cyber_syndicate"],
    startingRivals: ["inquisition", "archon"],
  },
  wildmark: {
    id: "wildmark",
    displayName: "Wildmark-Klan",
    archetype: "Grenzlaeufer, Moorjaeger & Bio-Alchemie",
    primaryZone: "kronmark_moor",
    attributeBonus: { reflex: 2, fortitude: 1 },
    skillBonus: { stealth: 2, scavenging: 1 },
    doctrineTag: "doctrine_wildmark_ambush",
    propagandaLine: "Wer im Moor eine Strasse baut, baut uns nur eine sauber beleuchtete Abschussbahn.",
    startingAllies: ["symbiont"],
    startingRivals: ["archon", "ironcrown"],
  },
  cyber_syndicate: {
    id: "cyber_syndicate",
    displayName: "Cyber-Syndikat",
    archetype: "Unterwelt-Netrunner, Chrom-Soeldner & Datenhehler",
    primaryZone: "sektor_muenster",
    attributeBonus: { reflex: 2, nerve: 1 },
    skillBonus: { tech_splice: 2, stealth: 1 },
    doctrineTag: "doctrine_syndicate_blacknet",
    propagandaLine: "Dein Kommandocode ist drei Sekunden alt. Wir haben ihn schon weiterverkauft.",
    startingAllies: ["ashguild"],
    startingRivals: ["ironcrown", "inquisition"],
  },
  inquisition: {
    id: "inquisition",
    displayName: "Sanktions-Inquisition",
    archetype: "Okkult-Abwehr, Flammenwerfer & Gnadenlose Saeuberung",
    primaryZone: "sektor_muenster",
    attributeBonus: { nerve: 2, force: 1 },
    skillBonus: { interrogation: 2, occult_lore: 1 },
    doctrineTag: "doctrine_inquisition_purge",
    propagandaLine: "Unschuld ist eine Ausrede fuer Leute, die noch nicht lange genug verhoert wurden.",
    startingAllies: ["ironcrown"],
    startingRivals: ["void_minds", "cyber_syndicate", "symbiont"],
  },
  swarm: {
    id: "swarm",
    displayName: "Chitin-Schwarm",
    archetype: "Biomechanische Schwarm-Invasion & Säure-Brecher",
    primaryZone: "alien_frontier",
    attributeBonus: { force: 2, fortitude: 1 },
    skillBonus: { breach: 2, scavenging: 1 },
    doctrineTag: "doctrine_swarm_biomass",
    propagandaLine: "Kein Funkspruch. Nur das Klicken von zehntausend Kiefern im Belueftungsschacht.",
    startingAllies: [],
    startingRivals: ["ironcrown", "archon", "inquisition"],
  },
  symbiont: {
    id: "symbiont",
    displayName: "Symbiont-Konklave",
    archetype: "Parasitaere Bio-Ruestungen & Mutierte Frontbrecher",
    primaryZone: "alien_frontier",
    attributeBonus: { fortitude: 2, psionics: 1 },
    skillBonus: { occult_lore: 2, breach: 1 },
    doctrineTag: "doctrine_symbiont_graft",
    propagandaLine: "Stahl rostet. Fleisch heilt — wenn man das richtige Ding hineinpflanzt.",
    startingAllies: ["wildmark"],
    startingRivals: ["inquisition", "archon"],
  },
  void_minds: {
    id: "void_minds",
    displayName: "Leeren-Geister",
    archetype: "Pleroma-Psioniker, Riss-Kult & Kognitive Kriegsfuehrung",
    primaryZone: "alien_frontier",
    attributeBonus: { psionics: 3 },
    skillBonus: { occult_lore: 2, interrogation: 1 },
    doctrineTag: "doctrine_void_fracture",
    propagandaLine: "Deine Befehle stammen nicht von dir. Du merkst es nur erst nach dem Abdruecken.",
    startingAllies: [],
    startingRivals: ["inquisition", "archon", "ironcrown"],
  },
};

export const CHARACTER_ORIGINS: Readonly<Record<OriginId, OriginSpec>> = {
  ironcrown_veteran: {
    id: "ironcrown_veteran",
    displayName: "Eisenkrone-Frontveteran",
    summary: "Zehn Winter im Schlamm der Mark ueberlebt; traut weder Karten noch Oberbefehlshabern.",
    homeZone: "sektor_muenster",
    attributeBonus: { tactics: 1, fortitude: 1 },
    skillBonus: { command: 2, ballistics: 1 },
    tags: ["origin_veteran", "military_protocol", "propaganda_immune"],
    startingItems: ["ironcrown_signet", "field_ration_liquor"],
  },
  muenster_bunker_rat: {
    id: "muenster_bunker_rat",
    displayName: "Muenster-Bunkerratte",
    summary: "Aufgewachsen zwischen den zerschossenen Arkaden des Prinzipalmarkts und den Dom-Krypten.",
    homeZone: "sektor_muenster",
    attributeBonus: { reflex: 1, nerve: 1 },
    skillBonus: { stealth: 2, tech_splice: 1 },
    tags: ["origin_muenster", "urban_tunnel_lore", "street_cynic"],
    startingItems: ["dom_bunker_keycard", "insulated_wirecutters"],
  },
  orbital_deserter: {
    id: "orbital_deserter",
    displayName: "Orbital-Deserteur",
    summary: "Aus einer zerbrechenden Orbitalschale abgesprungen, bevor der Befehl zum Selbstbeschuss kam.",
    homeZone: "alien_frontier",
    attributeBonus: { reflex: 1, tactics: 1 },
    skillBonus: { ballistics: 2, tech_splice: 1 },
    tags: ["origin_orbital", "zero_g_reflex", "wanted_by_archon"],
    startingItems: ["cracked_orbital_visor", "emergency_thruster_cell"],
  },
  ashguild_smuggler: {
    id: "ashguild_smuggler",
    displayName: "Aschegilde-Schmuggler",
    summary: "Bringt Munition, Schwarzchrom und verbotene Relikte ueber jede Frontlinie — gegen Vorkasse.",
    homeZone: "kronmark_moor",
    attributeBonus: { nerve: 1, fortitude: 1 },
    skillBonus: { scavenging: 2, interrogation: 1 },
    tags: ["origin_smuggler", "blackmarket_contacts", "bribe_fluent"],
    startingItems: ["forged_transit_seal", "smuggler_cipher_slate"],
  },
  inquisition_defector: {
    id: "inquisition_defector",
    displayName: "Abtruenniger Inquisitor",
    summary: "Kennt jedes Verhoerprotokoll von innen — und weiss genau, wann die eigene Seite luegt.",
    homeZone: "sektor_muenster",
    attributeBonus: { nerve: 1, psionics: 1 },
    skillBonus: { interrogation: 2, occult_lore: 1 },
    tags: ["origin_inquisition", "heresy_dossier", "iron_stomach"],
    startingItems: ["scratched_inquisitor_badge", "aether_dampener_charm"],
  },
  void_survivor: {
    id: "void_survivor",
    displayName: "Pleroma-Riss-Ueberlebender",
    summary: "Hat drei Tage in einem offenen Aether-Riss ueberlebt. Hoert manchmal Stimmen, die taktisch recht haben.",
    homeZone: "alien_frontier",
    attributeBonus: { psionics: 2 },
    skillBonus: { occult_lore: 2, stealth: 1 },
    tags: ["origin_void", "psionic_scarred", "anomaly_sense"],
    startingItems: ["blackened_pleroma_shard", "lead_lined_medkit"],
  },
};

export const CHARACTER_PERKS: Readonly<Record<PerkId, PerkSpec>> = {
  trench_command: {
    id: "trench_command",
    displayName: "Grabenkommando",
    description: "Klare Befehle unter Artilleriefeuer: +2 Taktik-Befehlsfuehrung und erhoehte Truppenmoral.",
    skillBonus: { command: 2 },
    tags: ["perk_trench_command", "battlefield_authority"],
  },
  deadpan_nerves: {
    id: "deadpan_nerves",
    displayName: "Kalt wie Moorwasser",
    description: "Luegen, Drohungen und Propaganda prallen ab: +1 Kaltschnaeuzigkeit, +1 Verhoer.",
    attributeBonus: { nerve: 1 },
    skillBonus: { interrogation: 1 },
    tags: ["perk_deadpan_nerves", "bluff_resistant"],
  },
  coil_marksman: {
    id: "coil_marksman",
    displayName: "Spulen-Scharfschuetze",
    description: "Beherrscht kinetische Magnetgewehre auf Mittel- und Langdistanz: +2 Ballistik.",
    skillBonus: { ballistics: 2 },
    tags: ["perk_coil_marksman"],
  },
  aether_grounding: {
    id: "aether_grounding",
    displayName: "Aether-Erdung",
    description: "Widersteht psionischer Stoerung und instabilen Relais: +1 Psionik, +1 Okkult-Wissen.",
    attributeBonus: { psionics: 1 },
    skillBonus: { occult_lore: 1 },
    tags: ["perk_aether_grounding"],
    incompatibleWith: ["aether_migraine"],
  },
  blackmarket_ledger: {
    id: "blackmarket_ledger",
    displayName: "Schwarzmarkt-Buchfuehrung",
    description: "Kennt jeden Preis, jede Bestechung und jeden Schrottwert: +2 Pluendern & Bergung.",
    skillBonus: { scavenging: 2 },
    tags: ["perk_blackmarket_ledger"],
  },
  breach_specialist: {
    id: "breach_specialist",
    displayName: "Bunkerbrecher",
    description: "Tueren sind nur Vorschlaege mit schlechter Schweissnaht: +2 Durchbruch.",
    skillBonus: { breach: 2 },
    tags: ["perk_breach_specialist"],
  },
  psionic_static: {
    id: "psionic_static",
    displayName: "Psionisches Rauschen",
    description: "Ueberlaedt feindliche Scanner und Gedankenleser: +1 Tech-Spleiss, +1 Heimlichkeit.",
    skillBonus: { tech_splice: 1, stealth: 1 },
    tags: ["perk_psionic_static"],
  },
  field_butcher: {
    id: "field_butcher",
    displayName: "Feldscher der alten Schule",
    description: "Flickt Schusswunden mit Draht, Schnaps und Null Mitgefuehl: +1 Zaehigkeit, +1 Bergung.",
    attributeBonus: { fortitude: 1 },
    skillBonus: { scavenging: 1 },
    tags: ["perk_field_butcher"],
  },
};

export const CHARACTER_FLAWS: Readonly<Record<FlawId, FlawSpec>> = {
  shrapnel_lung: {
    id: "shrapnel_lung",
    displayName: "Splitterlunge",
    description: "Ein Souvenir vom Aschegrat: -1 Zaehigkeit, aber +1 Verhoer durch das heisere Kroechzen.",
    penalty: { fortitude: -1 },
    upsideSkill: { interrogation: 1 },
    tags: ["flaw_shrapnel_lung"],
    grantsExtraPerkSlot: true,
  },
  bounty_on_head: {
    id: "bounty_on_head",
    displayName: "Kopfgeld im Umlauf",
    description: "Zwei Kartelle zahlen bar fuer deinen Kopf: -1 Reflex durch Paranoia, +1 Heimlichkeit.",
    penalty: { reflex: -1 },
    upsideSkill: { stealth: 1 },
    tags: ["flaw_bounty_on_head", "hunted"],
    grantsExtraPerkSlot: true,
  },
  aether_migraine: {
    id: "aether_migraine",
    displayName: "Aether-Migraene",
    description: "Hohe Psionik-Felder brennen wie Schweissbrenner im Schaedel: -1 Psionik, +1 Tech-Spleiss.",
    penalty: { psionics: -1 },
    upsideSkill: { tech_splice: 1 },
    tags: ["flaw_aether_migraine"],
    grantsExtraPerkSlot: true,
  },
  insubordinate: {
    id: "insubordinate",
    displayName: "Befehlsverweigerer",
    description: "Vorgesetzte hassen dich, Untergebene halten dich fuer den einzig Normalen: -1 Taktik-Disziplin, +2 Kommando.",
    penalty: { tactics: -1 },
    upsideSkill: { command: 2 },
    tags: ["flaw_insubordinate", "anti_brass"],
    grantsExtraPerkSlot: true,
  },
  chrome_rejection: {
    id: "chrome_rejection",
    displayName: "Chrom-Abstossung",
    description: "Kybernetik entzuendet sich bei Kaelte: -1 Kraft, +1 Bergung fuer Ersatzteile.",
    penalty: { force: -1 },
    upsideSkill: { scavenging: 1 },
    tags: ["flaw_chrome_rejection"],
    grantsExtraPerkSlot: true,
  },
  gallows_mouth: {
    id: "gallows_mouth",
    displayName: "Galgenmaul",
    description: "Kann in keiner Lage die Klappe halten: -1 diplomatische Nerven, aber +1 Verhoer und +1 Kommando.",
    penalty: { nerve: -1 },
    upsideSkill: { interrogation: 1, command: 1 },
    tags: ["flaw_gallows_mouth", "cynical_humor"],
    grantsExtraPerkSlot: true,
  },
};

function fnv1a32(input: string, seed = 0x811c9dc5): number {
  let hash = seed >>> 0;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash >>> 0;
}

export function hashBuildDeterministic(input: CharacterBuildInput): string {
  const canonicalPayload = JSON.stringify({
    name: input.name.trim(),
    callsign: (input.callsign ?? input.name).trim(),
    factionId: input.factionId,
    originId: input.originId,
    baseAttributes: CORE_ATTRIBUTE_KEYS.map((k) => [k, input.baseAttributes[k]]),
    perks: [...input.perks].sort(),
    flaws: [...input.flaws].sort(),
  });
  const h1 = fnv1a32(canonicalPayload, 0x811c9dc5).toString(16).padStart(8, "0");
  const h2 = fnv1a32(canonicalPayload, 0x9e3779b9).toString(16).padStart(8, "0");
  return `KM-BUILD-${h1.toUpperCase()}-${h2.toUpperCase()}`;
}

export function attributeModifierOf(value: number): number {
  return Math.floor((value - 10) / 2);
}

export function validateBuild(draft: CharacterBuildInput): BuildValidationResult {
  const errors: string[] = [];
  const trimmedName = draft.name.trim();

  if (
    trimmedName.length < BUILD_RULES.minNameLength ||
    trimmedName.length > BUILD_RULES.maxNameLength
  ) {
    errors.push(
      `Name muss zwischen ${BUILD_RULES.minNameLength} und ${BUILD_RULES.maxNameLength} Zeichen lang sein.`
    );
  }

  if (!(draft.factionId in CANONICAL_FACTIONS)) {
    errors.push(`Unbekannte Fraktion: ${String(draft.factionId)}`);
  }

  if (!(draft.originId in CHARACTER_ORIGINS)) {
    errors.push(`Unbekannte Herkunft: ${String(draft.originId)}`);
  }

  let pointsSpent = 0;
  for (const key of CORE_ATTRIBUTE_KEYS) {
    const val = draft.baseAttributes[key];
    if (!Number.isInteger(val)) {
      errors.push(`Attribut '${key}' muss eine Ganzzahl sein.`);
      continue;
    }
    if (val < BUILD_RULES.minBaseAttribute || val > BUILD_RULES.maxBaseAttribute) {
      errors.push(
        `Attribut '${key}' (${val}) ausserhalb des erlaubten Bereichs [${BUILD_RULES.minBaseAttribute}..${BUILD_RULES.maxBaseAttribute}].`
      );
    }
    pointsSpent += val - BUILD_RULES.baseAttribute;
  }

  if (pointsSpent > BUILD_RULES.pointBuyBudget) {
    errors.push(
      `Punktebudget ueberschritten: ${pointsSpent} von maximal ${BUILD_RULES.pointBuyBudget} vergeben.`
    );
  }

  const uniqueFlaws = new Set(draft.flaws);
  if (uniqueFlaws.size !== draft.flaws.length) {
    errors.push("Doppelte Makel (Flaws) sind nicht erlaubt.");
  }
  if (draft.flaws.length > BUILD_RULES.maxFlaws) {
    errors.push(`Maximal ${BUILD_RULES.maxFlaws} Makel erlaubt.`);
  }

  let extraPerkSlots = 0;
  for (const flawId of draft.flaws) {
    const spec = CHARACTER_FLAWS[flawId];
    if (!spec) {
      errors.push(`Unbekannter Makel: ${String(flawId)}`);
      continue;
    }
    if (spec.grantsExtraPerkSlot) {
      extraPerkSlots += 1;
    }
  }

  const maxPerksAllowed = BUILD_RULES.baseMaxPerks + extraPerkSlots;
  const uniquePerks = new Set(draft.perks);
  if (uniquePerks.size !== draft.perks.length) {
    errors.push("Doppelte Vorteile (Perks) sind nicht erlaubt.");
  }
  if (draft.perks.length > maxPerksAllowed) {
    errors.push(`Zu viele Vorteile: ${draft.perks.length} gewaehlt, maximal ${maxPerksAllowed} erlaubt.`);
  }

  for (const perkId of draft.perks) {
    const spec = CHARACTER_PERKS[perkId];
    if (!spec) {
      errors.push(`Unbekannter Vorteil: ${String(perkId)}`);
      continue;
    }
    if (spec.incompatibleWith) {
      for (const conflict of spec.incompatibleWith) {
        if (
          draft.perks.includes(conflict as PerkId) ||
          draft.flaws.includes(conflict as FlawId)
        ) {
          errors.push(`Vorteil '${perkId}' ist inkompatibel mit '${conflict}'.`);
        }
      }
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    pointsSpent,
    pointsBudget: BUILD_RULES.pointBuyBudget,
    maxPerksAllowed,
  };
}

export function createCharacter(draft: CharacterBuildInput): CharacterSheet {
  const validation = validateBuild(draft);
  if (!validation.valid) {
    throw new Error(`Ungueltiger Charakter-Build: ${validation.errors.join(" | ")}`);
  }

  const faction = CANONICAL_FACTIONS[draft.factionId];
  const origin = CHARACTER_ORIGINS[draft.originId];

  const mutableAttrs: Record<CoreAttributeKey, number> = {
    force: draft.baseAttributes.force,
    reflex: draft.baseAttributes.reflex,
    fortitude: draft.baseAttributes.fortitude,
    tactics: draft.baseAttributes.tactics,
    psionics: draft.baseAttributes.psionics,
    nerve: draft.baseAttributes.nerve,
  };

  const applyAttrDelta = (delta?: Readonly<Partial<Record<CoreAttributeKey, number>>>) => {
    if (!delta) return;
    for (const key of CORE_ATTRIBUTE_KEYS) {
      const add = delta[key];
      if (typeof add === "number") {
        mutableAttrs[key] = Math.max(4, Math.min(22, mutableAttrs[key] + add));
      }
    }
  };

  applyAttrDelta(faction.attributeBonus);
  applyAttrDelta(origin.attributeBonus);
  for (const perkId of draft.perks) {
    applyAttrDelta(CHARACTER_PERKS[perkId].attributeBonus);
  }
  for (const flawId of draft.flaws) {
    applyAttrDelta(CHARACTER_FLAWS[flawId].penalty);
  }

  const attributeModifiers = Object.fromEntries(
    CORE_ATTRIBUTE_KEYS.map((k) => [k, attributeModifierOf(mutableAttrs[k])])
  ) as Record<CoreAttributeKey, number>;

  const mutableSkills: Record<SkillKey, number> = {
    ballistics: attributeModifiers.reflex,
    breach: attributeModifiers.force,
    command: attributeModifiers.tactics,
    interrogation: attributeModifiers.nerve,
    tech_splice: attributeModifiers.tactics,
    occult_lore: attributeModifiers.psionics,
    scavenging: attributeModifiers.fortitude,
    stealth: attributeModifiers.reflex,
  };

  const applySkillDelta = (delta?: Readonly<Partial<Record<SkillKey, number>>>) => {
    if (!delta) return;
    for (const key of SKILL_KEYS) {
      const add = delta[key];
      if (typeof add === "number") {
        mutableSkills[key] += add;
      }
    }
  };

  applySkillDelta(faction.skillBonus);
  applySkillDelta(origin.skillBonus);
  for (const perkId of draft.perks) {
    applySkillDelta(CHARACTER_PERKS[perkId].skillBonus);
  }
  for (const flawId of draft.flaws) {
    applySkillDelta(CHARACTER_FLAWS[flawId].upsideSkill);
  }

  const reputation = Object.fromEntries(
    CANONICAL_FACTION_IDS.map((fid) => {
      if (fid === faction.id) return [fid, 25];
      if (faction.startingAllies.includes(fid)) return [fid, 10];
      if (faction.startingRivals.includes(fid)) return [fid, -15];
      return [fid, 0];
    })
  ) as Record<CanonicalFactionId, number>;

  const tagSet = new Set<string>([
    `faction_${faction.id}`,
    faction.doctrineTag,
    ...origin.tags,
  ]);
  for (const perkId of draft.perks) {
    for (const t of CHARACTER_PERKS[perkId].tags) tagSet.add(t);
  }
  for (const flawId of draft.flaws) {
    for (const t of CHARACTER_FLAWS[flawId].tags) tagSet.add(t);
  }

  const buildHash = hashBuildDeterministic(draft);
  const safeId =
    draft.id ??
    `char_${draft.name
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "_")
      .replace(/^_|_$/g, "")}_${buildHash.slice(-6).toLowerCase()}`;

  return {
    id: safeId,
    name: draft.name.trim(),
    callsign: (draft.callsign ?? draft.name).trim(),
    portrait: draft.portrait ?? "/assets/portraits/hero-max.webp",
    factionId: faction.id,
    originId: origin.id,
    homeZone: origin.homeZone,
    attributes: mutableAttrs,
    attributeModifiers,
    skills: mutableSkills,
    perks: [...draft.perks],
    flaws: [...draft.flaws],
    tags: [...tagSet].sort(),
    startingItems: [...origin.startingItems],
    reputation,
    derived: {
      maxHp: 24 + mutableAttrs.fortitude * 3 + Math.max(0, attributeModifiers.force) * 2,
      armorRating: 10 + Math.max(0, attributeModifiers.reflex) + Math.floor(mutableAttrs.fortitude / 4),
      resolve: 10 + mutableAttrs.nerve + Math.max(0, attributeModifiers.tactics),
      psionicCharge: Math.max(0, mutableAttrs.psionics - 6) * 2,
      initiative: attributeModifiers.reflex + Math.floor(Math.max(0, attributeModifiers.tactics) / 2),
    },
    buildHash,
  };
}

export function projectToGenre(sheet: CharacterSheet, genre: "strategy"): StrategyHeroProjection;
export function projectToGenre(sheet: CharacterSheet, genre: "crpg"): CrpgCharacterProjection;
export function projectToGenre(sheet: CharacterSheet, genre: "shooter"): ShooterLoadoutProjection;
export function projectToGenre(sheet: CharacterSheet, genre: GenreTarget): GenreProjection;
export function projectToGenre(sheet: CharacterSheet, genre: GenreTarget): GenreProjection {
  const faction = CANONICAL_FACTIONS[sheet.factionId];

  if (genre === "strategy") {
    const attack = Math.max(1, Math.round((sheet.attributes.force + sheet.attributes.reflex) / 5));
    const defense = Math.max(1, Math.round((sheet.attributes.fortitude + sheet.attributes.nerve) / 5));
    const power = Math.max(1, Math.round(sheet.attributes.psionics / 3));
    const knowledge = Math.max(1, Math.round(sheet.attributes.tactics / 3));
    const leadership = Math.max(1, 2 + sheet.skills.command);
    const movementAp = 10 + Math.max(0, sheet.attributeModifiers.reflex);
    const moraleBonus = Math.min(3, Math.max(-1, Math.floor(sheet.skills.command / 2)));

    return {
      genre: "strategy",
      heroId: sheet.id,
      name: sheet.name,
      factionId: sheet.factionId,
      attack,
      defense,
      power,
      knowledge,
      leadership,
      movementAp,
      moraleBonus,
      startingUnitSynergy: faction.archetype,
      doctrineTag: faction.doctrineTag,
      buildHash: sheet.buildHash,
    };
  }

  if (genre === "crpg") {
    return {
      genre: "crpg",
      characterId: sheet.id,
      name: sheet.name,
      factionId: sheet.factionId,
      attributes: sheet.attributes,
      modifiers: sheet.attributeModifiers,
      skills: sheet.skills,
      maxHp: sheet.derived.maxHp,
      armorClass: sheet.derived.armorRating,
      resolve: sheet.derived.resolve,
      actionPoints: 4 + (sheet.attributes.reflex >= 14 ? 1 : 0),
      initiativeBonus: sheet.derived.initiative,
      dialogueTags: sheet.tags,
      reputation: sheet.reputation,
      buildHash: sheet.buildHash,
    };
  }

  // genre === "shooter"
  const archetypeClass: ShooterLoadoutProjection["archetypeClass"] =
    sheet.attributes.psionics >= 14
      ? "psion_operative"
      : sheet.attributes.tactics >= 14
        ? "tactician"
        : sheet.attributes.force >= 14
          ? "breacher"
          : "vanguard";

  const primaryWeaponByClass: Record<ShooterLoadoutProjection["archetypeClass"], string> = {
    vanguard: "Kinetisches Spulen-Sturmgewehr",
    tactician: "Praezisions-Magnetkarabiner",
    breacher: "Schwere Druckluft-Schrotflinte",
    psion_operative: "Aether-Fokus-Impulsgewehr",
  };

  const gadgetByClass: Record<ShooterLoadoutProjection["archetypeClass"], string> = {
    vanguard: "Erschuetterungs-Blendmine",
    tactician: "Taktik-Telemetrie-Drohne",
    breacher: "Thermit-Bunkerladung",
    psion_operative: "Pleroma-Stoerimpuls",
  };

  const ultByClass: Record<ShooterLoadoutProjection["archetypeClass"], string> = {
    vanguard: "Eiserne Feuerwalze",
    tactician: "Orbitales Sperrfeuer-Leitfeuer",
    breacher: "Belagerungs-Durchbruch",
    psion_operative: "Nigredo-Risswelle",
  };

  return {
    genre: "shooter",
    operatorId: sheet.id,
    callsign: sheet.callsign,
    factionId: sheet.factionId,
    archetypeClass,
    baseHealth: 100 + sheet.attributes.fortitude * 8,
    baseShield: 50 + sheet.attributes.psionics * 5 + sheet.attributes.tactics * 3,
    critMultiplier: Number((1.5 + Math.max(0, sheet.skills.ballistics) * 0.08).toFixed(2)),
    weaponHandling: Math.min(100, 45 + sheet.attributes.reflex * 3 + sheet.skills.ballistics * 4),
    recoilControl: Math.min(100, 40 + sheet.attributes.force * 3 + sheet.attributes.fortitude * 2),
    abilityCooldownMult: Number(
      Math.max(0.65, 1.0 - Math.max(0, sheet.attributeModifiers.tactics) * 0.06).toFixed(2)
    ),
    primaryWeaponClass: primaryWeaponByClass[archetypeClass],
    tacticalGadget: gadgetByClass[archetypeClass],
    ultimateSignature: ultByClass[archetypeClass],
    buildHash: sheet.buildHash,
  };
}
