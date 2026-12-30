/**
 * Shared, engine-agnostic 9-Faction World Data for Projekt Kronmark.
 * Reusable across Strategy (Stage 1-2), future cRPG (BG3/Divinity), and Looter-Shooter modules.
 */

export type Faction9Id =
  | "ironcrown"
  | "archon"
  | "ashguild"
  | "wildmark"
  | "cyber_syndicate"
  | "inquisition"
  | "swarm"
  | "symbiont"
  | "void_minds";

export type FactionVfxType = "blood" | "ichor" | "sparks" | "psionic";

export type SilhouetteStyle9 =
  | "imperial_crest"
  | "psionic_conduit"
  | "steam_pauldron"
  | "feral_trophies"
  | "neon_visor"
  | "zealot_halo"
  | "chitin_spines"
  | "spore_growths"
  | "void_crown";

export interface FactionRpgHooks {
  originTrait: string;
  weaponBias: string;
  dialogueTone: string;
  lootTableTag: string;
}

export interface Faction9Profile {
  id: Faction9Id;
  name: string;
  shortName: string;
  tier: "core" | "expanded";
  tagline: string;
  primaryHex: number;
  accentHex: number;
  emissiveHex: number;
  metalness: number;
  roughness: number;
  vfxType: FactionVfxType;
  vfxHex: number;
  vfxSecondaryHex: number;
  silhouetteStyle: SilhouetteStyle9;
  modelKey: "soldier" | "automaton";
  rpgHooks: FactionRpgHooks;
}

type F9Row = [
  id: Faction9Id,
  name: string,
  shortName: string,
  tier: "core" | "expanded",
  tagline: string,
  primaryHex: number,
  accentHex: number,
  emissiveHex: number,
  metalness: number,
  roughness: number,
  vfxType: FactionVfxType,
  vfxHex: number,
  vfxSecondaryHex: number,
  silhouetteStyle: SilhouetteStyle9,
  modelKey: "soldier" | "automaton",
  originTrait: string,
  weaponBias: string,
  dialogueTone: string,
  lootTableTag: string,
];

const ROWS: readonly F9Row[] = [
  ["ironcrown", "Eisenkrone", "Eisenkrone", "core", "Ordnung durch Artillerie. Dein Dienstvertrag endet erst nach der zweiten Bestattung.", 0x7e838c, 0xe6b450, 0x261a06, 0.84, 0.34, "blood", 0xa80e19, 0xd41924, "imperial_crest", "soldier", "Garnisons-Drill (+10% Durchschlag)", "Bolzengewehr & Energie-Hellebarde", "Trocken-militärisch, pflichtzynisch", "imperial_ballistic"],
  ["archon", "Archon-Direktorat", "Archonten", "core", "Das Direktorat hat deine Gedanken bereits geprüft. Der Befund ist bedauerlich.", 0x283244, 0x38e8ff, 0x072638, 0.72, 0.28, "psionic", 0x38e8ff, 0x7c3aed, "psionic_conduit", "soldier", "Neural-Sync (+15% Psionik-Reichweite)", "Fokus-Stab & Phasen-Lanze", "Kalt, okkult-technokratisch", "archon_psitech"],
  ["ashguild", "Aschegilde", "Aschegilde", "core", "Mehr Druck im Kessel, weniger Gejammer. Sicherheitsventile sind für Buchhalter.", 0x614c3b, 0xff8c2b, 0x2b1204, 0.88, 0.42, "sparks", 0xff9a2e, 0xffd166, "steam_pauldron", "automaton", "Hochdruck-Schmiede (+20% Brandschaden)", "Nietenkanone & Dampf-Hammer", "Rau, werkstatt-zynisch", "ashguild_thermic"],
  ["wildmark", "Wildmark-Pakt", "Wildmark", "core", "Kein Banner, kein Sold, keine Gnade. Wer im Moor stolpert, füttert die Meute.", 0x4c5844, 0xc2b280, 0x161f0d, 0.28, 0.78, "blood", 0x8f0d16, 0xb91c1c, "feral_trophies", "soldier", "Fährtenleser (+15% Flanken-Krit)", "Knochen-Speer & Schrot-Karabiner", "Grob, territorial, galgenhumorig", "wildmark_hunter"],
  ["cyber_syndicate", "Cyber-Syndikat", "Cyber-Synd.", "core", "Fleisch verrottet, Implantate werden geleast. Zahlungsausfall führt zur Rückführung.", 0x262933, 0xff2255, 0x2e0512, 0.94, 0.18, "sparks", 0xff2255, 0xff9a2e, "neon_visor", "soldier", "Schwarzmarkt-Reflex (+12% Initiative)", "Smart-MP & Monofilament-Klinge", "Abgebrüht, straßenhart", "chrome_street"],
  ["inquisition", "Sanktions-Inquisition", "Inquisition", "core", "Unschuld ist lediglich eine nicht ausreichend verhörte Ausrede.", 0x2b2528, 0xdc2626, 0x2b0408, 0.78, 0.36, "blood", 0x990c14, 0xef4444, "zealot_halo", "soldier", "Ketzer-Urteil (+18% vs. Psionik/Xenos)", "Flammer-Pistole & Richtschwert", "Eiskalt, fanatisch", "inquisition_purge"],
  ["swarm", "Chitin-Schwarm", "Chitin-Schwarm", "expanded", "Kein General, keine Moral, nur Biomasse mit Terminkalender. Und du bist das Buffet.", 0x354728, 0x84f527, 0x112b05, 0.36, 0.42, "ichor", 0x76e822, 0x2c6b0d, "chitin_spines", "soldier", "Säure-Carapax (Nahkampf-Säure-Rückstoß)", "Stachel-Werfer & Chitin-Klauen", "Kollektiv-instinktiv", "swarm_bioacid"],
  ["symbiont", "Symbionten-Konklave", "Symbionten", "expanded", "Tief einatmen, Rekrut. Der Wirt merkt erst nach der Beförderung, wer hier steuert.", 0x4b3352, 0xf59e0b, 0x291124, 0.24, 0.56, "ichor", 0xd97706, 0xa855f7, "spore_growths", "soldier", "Myzel-Wirt (Regeneration über Sporen)", "Sporen-Mörser & Parasiten-Injektor", "Doppelbödig, verstörend höflich", "symbiont_mycelium"],
  ["void_minds", "Leeren-Denker", "Leeren-Denker", "expanded", "Diese Hülle hatte früher einen Namen. Jetzt hat sie drei Dimensionen zu viel.", 0x241d3d, 0xc084fc, 0x240b4a, 0.65, 0.22, "psionic", 0xc084fc, 0x22d3ee, "void_crown", "soldier", "Riss-Präsenz (Ignoriert 20% Deckung)", "Äther-Risskanone & Phasen-Klinge", "Entrückt, polyphon", "void_rift"],
];

export const FACTION9_IDS: readonly Faction9Id[] = ROWS.map((r) => r[0]);

export const FACTIONS_9 = Object.fromEntries(
  ROWS.map((r) => [
    r[0],
    {
      id: r[0],
      name: r[1],
      shortName: r[2],
      tier: r[3],
      tagline: r[4],
      primaryHex: r[5],
      accentHex: r[6],
      emissiveHex: r[7],
      metalness: r[8],
      roughness: r[9],
      vfxType: r[10],
      vfxHex: r[11],
      vfxSecondaryHex: r[12],
      silhouetteStyle: r[13],
      modelKey: r[14],
      rpgHooks: {
        originTrait: r[15],
        weaponBias: r[16],
        dialogueTone: r[17],
        lootTableTag: r[18],
      },
    } satisfies Faction9Profile,
  ])
) as Record<Faction9Id, Faction9Profile>;

export function hexToCss(hex: number): string {
  return "#" + hex.toString(16).padStart(6, "0");
}

export function isFaction9Id(id: string): id is Faction9Id {
  return id in FACTIONS_9;
}

export function mapPlayableToFaction9(id: string): Faction9Id {
  if (isFaction9Id(id)) return id;
  if (id === "ash") return "archon";
  if (id === "wild") return "wildmark";
  if (id === "ironpact") return "ashguild";
  return "ironcrown";
}

export function resolveUnitFaction9(
  unitId: string,
  side: 0 | 1,
  explicitFaction?: string
): Faction9Profile {
  if (explicitFaction) return FACTIONS_9[mapPlayableToFaction9(explicitFaction)];
  const u = unitId.toLowerCase();
  if (/automaton|golem|mech|steam/.test(u)) return FACTIONS_9.ashguild;
  if (/swarm|chitin|bug|wyrm/.test(u)) return FACTIONS_9.swarm;
  if (/spore|symbiont|fung/.test(u)) return FACTIONS_9.symbiont;
  if (/void|aether|wraith|rift/.test(u)) return FACTIONS_9.void_minds;
  if (/cyber|chrome|stalker|assassin/.test(u)) return FACTIONS_9.cyber_syndicate;
  if (/archon|mage|cultist|runemage|psion/.test(u)) return FACTIONS_9.archon;
  if (/wolf|beast|wild|ranger/.test(u)) return FACTIONS_9.wildmark;
  if (/inquis|zealot|witch/.test(u)) return FACTIONS_9.inquisition;
  return side === 0 ? FACTIONS_9.ironcrown : FACTIONS_9.inquisition;
}
