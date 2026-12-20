/**
 * Projekt Kronmark — Stufe 2: Spielbarer Held „Max“ (Kanon-Profil & Multi-Genre-Projektionen)
 * Strikt engine-entkoppelt; funktioniert nahtlos in Strategie, cRPG und Looter-Shooter.
 * 100 % deterministisch — kein Math.random().
 */

import {
  createCharacter,
  projectToGenre,
  type CanonicalFactionId,
  type CanonicalZoneId,
  type CharacterBuildInput,
  type CharacterSheet,
  type CrpgCharacterProjection,
  type ShooterLoadoutProjection,
  type StrategyHeroProjection,
} from "../rpg/characterCreator.ts";

export const HERO_MAX_PORTRAIT_PATH = "/assets/portraits/hero-max.webp" as const;

export interface HeroVoiceLine {
  readonly id: string;
  readonly context:
    | "select"
    | "attack"
    | "kill"
    | "low_hp"
    | "victory"
    | "crpg_greeting"
    | "crpg_threat"
    | "crpg_cynical";
  readonly text: string;
}

export interface HeroMaxProfile {
  readonly id: "hero_max";
  readonly name: "Max";
  readonly callsign: "Kommandant Max";
  readonly title: string;
  readonly portrait: typeof HERO_MAX_PORTRAIT_PATH;
  readonly factionId: CanonicalFactionId;
  readonly homeZone: CanonicalZoneId;
  readonly originSummary: string;
  readonly visualNotes: string;
  readonly canonicalTraits: readonly string[];
  readonly voiceDirection: {
    readonly tone: string;
    readonly dspHint: string;
    readonly lines: readonly HeroVoiceLine[];
  };
  readonly baseBuild: CharacterBuildInput;
}

export interface StrategyHeroStats extends StrategyHeroProjection {
  readonly portrait: typeof HERO_MAX_PORTRAIT_PATH;
  readonly title: string;
  readonly signatureAura: {
    readonly id: string;
    readonly name: string;
    readonly description: string;
    readonly squadArmorBonus: number;
    readonly squadCritBonusPct: number;
  };
  readonly startingRelicId: string;
}

export interface CrpgHeroMaxSheet {
  readonly profile: HeroMaxProfile;
  readonly sheet: CharacterSheet;
  readonly projection: CrpgCharacterProjection;
  readonly uniqueDialogueTags: readonly string[];
}

export interface ShooterHeroMaxLoadout extends ShooterLoadoutProjection {
  readonly portrait: typeof HERO_MAX_PORTRAIT_PATH;
  readonly signatureWeapon: {
    readonly id: string;
    readonly name: string;
    readonly damageType: "kinetic_coil";
    readonly magazineSize: number;
    readonly rpm: number;
    readonly flavorText: string;
  };
  readonly signatureGadget: {
    readonly id: string;
    readonly name: string;
    readonly description: string;
  };
  readonly signatureUltimate: {
    readonly id: string;
    readonly name: string;
    readonly description: string;
  };
}

export const HERO_MAX_PROFILE: HeroMaxProfile = {
  id: "hero_max",
  name: "Max",
  callsign: "Kommandant Max",
  title: "Eiserner Kommandant der Kronmark",
  portrait: HERO_MAX_PORTRAIT_PATH,
  factionId: "ironcrown",
  homeZone: "sektor_muenster",
  originSummary:
    "Ueberlebte drei Belagerungen im Moor und den Zusammenbruch der Muenster-Relaiskette. Haelt Befehle vom Oberkommando fuer grobe Orientierungshilfen und vertraut nur Munition, Sichtlinien und Leuten, die bei Beschuss nicht beten.",
  visualNotes:
    "Dunkelblauer Offiziersrock mit Messinglitzen, scharlachrote Feldschaerpe, schwerer Pelzumhang, geschorene Seiten und kurzer Kinnbart.",
  canonicalTraits: [
    "hero_max",
    "eiserner_pragmatiker",
    "muenster_veteran",
    "propaganda_resistent",
    "bunker_taktiker",
  ],
  voiceDirection: {
    tone: "Tief, trocken, staubige Kommandostimme ohne Pathos; knapper Galgenhumor unter Beschuss.",
    dspHint: "EQ 140Hz +2dB, 3.2kHz +1.5dB, leichte Feld-Funk-Kompression, -16 LUFS.",
    lines: [
      {
        id: "max_select_01",
        context: "select",
        text: "Lage melden. Und spar dir den Teil, in dem wir angeblich gewinnen.",
      },
      {
        id: "max_attack_01",
        context: "attack",
        text: "Feuer frei. Wer zuerst nachlaedt, ueberlebt die Besprechung.",
      },
      {
        id: "max_kill_01",
        context: "kill",
        text: "Ziel ausgeschaltet. Streich ihn aus dem Propaganda-Bericht.",
      },
      {
        id: "max_low_hp_01",
        context: "low_hp",
        text: "Ruestung im Eimer, Laune auch. Jetzt wird es persoenlich.",
      },
      {
        id: "max_victory_01",
        context: "victory",
        text: "Sektor gehalten. Das Oberkommando schickt bestimmt gleich eine Medaille statt Munition.",
      },
      {
        id: "max_crpg_greet_01",
        context: "crpg_greeting",
        text: "Mach's kurz. Draussen saegt die Inquisition an der Tuer, und mein Kaffee ist kalt.",
      },
      {
        id: "max_crpg_threat_01",
        context: "crpg_threat",
        text: "Du hast genau zwei Optionen: den Code rausruecken oder testen, wie gut deine Implantate gegen 9-Millimeter-Stahlkern sind.",
      },
      {
        id: "max_crpg_cynical_01",
        context: "crpg_cynical",
        text: "Freiwilliger Dienst in der Kronmark — weil Zwangsdienst auf den Plakaten so unfreundlich klingt.",
      },
    ],
  },
  baseBuild: {
    id: "hero_max",
    name: "Max",
    callsign: "Kommandant Max",
    factionId: "ironcrown",
    originId: "ironcrown_veteran",
    portrait: HERO_MAX_PORTRAIT_PATH,
    // Point-buy: (12-8)+(12-8)+(12-8)+(14-8)+(10-8)+(12-8) = 4+4+4+6+2+4 = 24 / 24
    baseAttributes: {
      force: 12,
      reflex: 12,
      fortitude: 12,
      tactics: 14,
      psionics: 10,
      nerve: 12,
    },
    perks: ["trench_command", "deadpan_nerves", "coil_marksman"],
    flaws: ["gallows_mouth"],
  },
};

export function toStrategyHeroStats(
  overrides?: Partial<Pick<StrategyHeroStats, "attack" | "defense" | "leadership" | "movementAp">>
): StrategyHeroStats {
  const sheet = createCharacter(HERO_MAX_PROFILE.baseBuild);
  const base = projectToGenre(sheet, "strategy");

  return {
    ...base,
    attack: overrides?.attack ?? base.attack,
    defense: overrides?.defense ?? base.defense,
    leadership: overrides?.leadership ?? base.leadership,
    movementAp: overrides?.movementAp ?? base.movementAp,
    portrait: HERO_MAX_PROFILE.portrait,
    title: HERO_MAX_PROFILE.title,
    signatureAura: {
      id: "aura_iron_line",
      name: "Kein Schritt zurueck (ausser fuer bessere Schusslinie)",
      description:
        "Verbuendete Trupps im Kommandoradius erhalten +1 Ruestung und +8 % kritische Trefferchance gegen flankierte Ziele.",
      squadArmorBonus: 1,
      squadCritBonusPct: 8,
    },
    startingRelicId: "relic_muenster_relay_compass",
  };
}

export function toCrpgCharacterSheet(
  extraTags: readonly string[] = []
): CrpgHeroMaxSheet {
  const baseSheet = createCharacter(HERO_MAX_PROFILE.baseBuild);
  const mergedTags = Array.from(
    new Set([...baseSheet.tags, ...HERO_MAX_PROFILE.canonicalTraits, ...extraTags])
  ).sort();

  const sheet: CharacterSheet = {
    ...baseSheet,
    tags: mergedTags,
  };

  return {
    profile: HERO_MAX_PROFILE,
    sheet,
    projection: projectToGenre(sheet, "crpg"),
    uniqueDialogueTags: HERO_MAX_PROFILE.canonicalTraits,
  };
}

export function toShooterLoadoutHook(
  overrides?: Partial<Pick<ShooterHeroMaxLoadout, "baseHealth" | "baseShield">>
): ShooterHeroMaxLoadout {
  const sheet = createCharacter(HERO_MAX_PROFILE.baseBuild);
  const base = projectToGenre(sheet, "shooter");

  return {
    ...base,
    baseHealth: overrides?.baseHealth ?? base.baseHealth,
    baseShield: overrides?.baseShield ?? base.baseShield,
    portrait: HERO_MAX_PROFILE.portrait,
    signatureWeapon: {
      id: "wpn_prinzipal_7",
      name: "Prinzipal-7 Spulenkarabiner",
      damageType: "kinetic_coil",
      magazineSize: 28,
      rpm: 540,
      flavorText:
        "Aus den Werkstaetten unter dem Prinzipalmarkt. Schwer, laut, und weigert sich bei Regen zu klemmen.",
    },
    signatureGadget: {
      id: "gadget_bunkerbrecher",
      name: "Bunkerbrecher-Richtladung",
      description:
        "Sprengt Deckung und schwere Panzertueren in einem 6-Meter-Kegel; betauebt Ziele dahinter fuer 1.5s.",
    },
    signatureUltimate: {
      id: "ult_kronmark_sperrfeuer",
      name: "Kronmark-Sperrfeuer",
      description:
        "Markiert eine Zone fuer drei gestaffelte Orbital-Schrapnell-Salven mit garantierter Ruestungsbrechung.",
    },
  };
}
