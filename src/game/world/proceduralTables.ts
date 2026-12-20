/**
 * Projekt Kronmark — Stufe 2: Perchance-inspirierte deterministische Prozedural-Engine.
 *
 * Zero-Dependency, 100 % deterministisch (reiner Seed-PRNG, keine Systemzeit),
 * strikt engine-entkoppelt und wiederverwendbar für Strategie, cRPG und Shooter.
 *
 * Unterstützt:
 * - Gewichtete Einträge im Perchance-Stil ("Eintrag^3", "Eintrag^0.5") sowie strukturierte Objekte
 * - Verschachtelte {tabellen}-Referenzen (rekursiv mit Tiefenbegrenzung)
 * - Inline-Auswahlgruppen ({Option A|Option B^2|Option C})
 * - Einmalige / verbrauchbare Ziehungen ({tabelle.unique} und createUniqueDrawer)
 * - Fraktions-, Zonen-, Tier- und Tag-Kontextfilterung (alle 9 Fraktionen & 3 Zonen)
 */

import type { Stage2FactionId, ZoneId } from "./economySim";

export interface SeededRng {
  /** Liefert einen deterministischen Float in [0, 1). */
  next(): number;
  /** Liefert eine deterministische Ganzzahl in [min, max] (inklusive). */
  int(min: number, max: number): number;
  /** Liefert true mit Wahrscheinlichkeit p (0..1). */
  chance(p: number): boolean;
  /** Wählt gleichverteilt ein Element aus einem nicht-leeren Array. */
  pick<T>(items: readonly T[]): T;
  /** Erzeugt einen unabhängigen Kind-RNG für deterministische Sub-Ströme. */
  fork(salt: string | number): SeededRng;
  /** Aktueller interner 32-Bit-Zustand (für Snapshots/Debugging). */
  getState(): number;
}

export interface TableEntryObject {
  readonly text: string;
  readonly weight?: number;
  readonly factions?: readonly Stage2FactionId[];
  readonly zones?: readonly ZoneId[];
  readonly minTier?: 1 | 2 | 3;
  readonly tags?: readonly string[];
}

export type TableEntry = string | TableEntryObject;

export type ProceduralTableMap = Readonly<Record<string, readonly TableEntry[]>>;

export interface ProceduralContext {
  readonly faction?: Stage2FactionId;
  readonly zone?: ZoneId;
  readonly tier?: 1 | 2 | 3;
  readonly tags?: readonly string[];
}

export interface EvaluateOptions {
  /** Zusätzliche oder überschreibende Tabellen (werden über KRONMARK_TABLES gelegt). */
  readonly tables?: ProceduralTableMap;
  /** Optionaler Verbrauchsspeicher für {tabelle.unique}-Ziehungen über mehrere Aufrufe. */
  readonly consumed?: Map<string, Set<number>>;
  /** Maximale Rekursionstiefe für verschachtelte {table}-Referenzen (Standard: 16). */
  readonly maxDepth?: number;
}

export interface ParsedWeightedEntry {
  readonly text: string;
  readonly weight: number;
}

export interface UniqueDrawer {
  draw(): string;
  remaining(): number;
  reset(): void;
}

export interface SkirmishBriefing {
  readonly zone: ZoneId;
  readonly faction: Stage2FactionId;
  readonly modifier: string;
  readonly weather: string;
  readonly anomaly: string;
  readonly slogan: string;
  readonly rumor: string;
}

export interface RelicLootDrop {
  readonly rarity: "gewöhnlich" | "gehärtet" | "relikt" | "verboten";
  readonly tier: 1 | 2 | 3;
  readonly name: string;
  readonly quirk: string;
  readonly statBonus: {
    readonly attack: number;
    readonly defense: number;
    readonly aether: number;
  };
}

export interface FieldDispatch {
  readonly faction: Stage2FactionId;
  readonly zone: ZoneId;
  readonly sender: string;
  readonly body: string;
  readonly order: string;
}

/** FNV-1a 32-Bit-Hash für deterministische String-Seeds. */
export function hashSeedString(input: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0) || 1;
}

export function createSeededRng(seed: number | string): SeededRng {
  let state = typeof seed === "string" ? hashSeedString(seed) : ((seed >>> 0) || 1);

  const next = (): number => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  const int = (min: number, max: number): number => {
    const lo = Math.ceil(Math.min(min, max));
    const hi = Math.floor(Math.max(min, max));
    return lo + Math.floor(next() * (hi - lo + 1));
  };

  const chance = (p: number): boolean => {
    if (p <= 0) return false;
    if (p >= 1) return true;
    return next() < p;
  };

  const pick = <T>(items: readonly T[]): T => {
    if (items.length === 0) {
      throw new Error("SeededRng.pick: Leeres Array übergeben.");
    }
    return items[Math.floor(next() * items.length)];
  };

  const fork = (salt: string | number): SeededRng => {
    const saltHash = typeof salt === "string" ? hashSeedString(salt) : (salt >>> 0);
    const mixed = (Math.imul(state ^ 0x9e3779b9, 0x85ebca6b) ^ saltHash) >>> 0;
    return createSeededRng(mixed || 1);
  };

  const getState = (): number => state;

  return { next, int, chance, pick, fork, getState };
}

/**
 * Parst Perchance-Gewichtssyntax am Ende eines Strings:
 * "Eisenhagel^3" -> { text: "Eisenhagel", weight: 3 }
 * "Seltener Nebel^0.25" -> { text: "Seltener Nebel", weight: 0.25 }
 */
export function parseWeightedEntry(raw: string): ParsedWeightedEntry {
  const caretIdx = raw.lastIndexOf("^");
  if (caretIdx > 0 && caretIdx < raw.length - 1) {
    const weightStr = raw.slice(caretIdx + 1).trim();
    if (/^[0-9]+(\.[0-9]+)?$/.test(weightStr)) {
      const parsed = Number(weightStr);
      if (Number.isFinite(parsed) && parsed > 0) {
        return {
          text: raw.slice(0, caretIdx).trim(),
          weight: parsed,
        };
      }
    }
  }
  return { text: raw.trim(), weight: 1 };
}

interface NormalizedEntry {
  readonly index: number;
  readonly text: string;
  readonly weight: number;
  readonly factions?: readonly Stage2FactionId[];
  readonly zones?: readonly ZoneId[];
  readonly minTier?: 1 | 2 | 3;
  readonly tags?: readonly string[];
}

function normalizeEntries(entries: readonly TableEntry[]): NormalizedEntry[] {
  const out: NormalizedEntry[] = [];
  for (let i = 0; i < entries.length; i++) {
    const e = entries[i];
    if (typeof e === "string") {
      const parsed = parseWeightedEntry(e);
      out.push({ index: i, text: parsed.text, weight: parsed.weight });
    } else {
      const parsed = parseWeightedEntry(e.text);
      const weight = e.weight !== undefined && e.weight > 0 ? e.weight : parsed.weight;
      out.push({
        index: i,
        text: parsed.text,
        weight,
        factions: e.factions,
        zones: e.zones,
        minTier: e.minTier,
        tags: e.tags,
      });
    }
  }
  return out;
}

function matchesContext(entry: NormalizedEntry, context?: ProceduralContext): boolean {
  if (!context) {
    return !entry.factions && !entry.zones && !entry.minTier;
  }
  if (entry.factions && entry.factions.length > 0) {
    if (!context.faction || !entry.factions.includes(context.faction)) return false;
  }
  if (entry.zones && entry.zones.length > 0) {
    if (!context.zone || !entry.zones.includes(context.zone)) return false;
  }
  if (entry.minTier !== undefined) {
    const tier = context.tier ?? 1;
    if (tier < entry.minTier) return false;
  }
  if (entry.tags && entry.tags.length > 0 && context.tags && context.tags.length > 0) {
    let anyMatch = false;
    for (let i = 0; i < entry.tags.length; i++) {
      if (context.tags.includes(entry.tags[i])) {
        anyMatch = true;
        break;
      }
    }
    if (!anyMatch) return false;
  }
  return true;
}

function pickWeighted(candidates: readonly NormalizedEntry[], rng: SeededRng): NormalizedEntry {
  let totalWeight = 0;
  for (let i = 0; i < candidates.length; i++) {
    totalWeight += candidates[i].weight;
  }
  if (totalWeight <= 0) return candidates[0];
  let roll = rng.next() * totalWeight;
  for (let i = 0; i < candidates.length; i++) {
    roll -= candidates[i].weight;
    if (roll <= 0) return candidates[i];
  }
  return candidates[candidates.length - 1];
}

function resolveTableEntries(
  tableId: string,
  customTables?: ProceduralTableMap,
): readonly TableEntry[] | undefined {
  if (customTables && Object.prototype.hasOwnProperty.call(customTables, tableId)) {
    return customTables[tableId];
  }
  if (Object.prototype.hasOwnProperty.call(KRONMARK_TABLES, tableId)) {
    return KRONMARK_TABLES[tableId];
  }
  return undefined;
}

function filterCandidates(
  entries: readonly TableEntry[],
  context?: ProceduralContext,
): NormalizedEntry[] {
  const normalized = normalizeEntries(entries);
  const matched = normalized.filter((e) => matchesContext(e, context));
  if (matched.length > 0) return matched;
  // Fallback auf universelle Einträge, falls Kontextfilter nichts traf
  const universal = normalized.filter((e) => !e.factions && !e.zones);
  return universal.length > 0 ? universal : normalized;
}

/**
 * Findet die erste innerste {...}-Klammergruppe ohne verschachtelte Klammern.
 * Unterstützt beliebig tief verschachtelte Perchance-Ausdrücke.
 */
function findInnermostBraceToken(text: string): { start: number; end: number; inner: string } | null {
  let openIdx = -1;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === "{") {
      openIdx = i;
    } else if (ch === "}" && openIdx !== -1) {
      return {
        start: openIdx,
        end: i,
        inner: text.slice(openIdx + 1, i),
      };
    }
  }
  return null;
}

function evaluateInlineChoice(expr: string, rng: SeededRng): string {
  const parts = expr.split("|");
  const parsed: NormalizedEntry[] = parts.map((p, idx) => {
    const item = parseWeightedEntry(p);
    return { index: idx, text: item.text, weight: item.weight };
  });
  return pickWeighted(parsed, rng).text;
}

function evaluateTableInternal(
  tableId: string,
  rng: SeededRng,
  context: ProceduralContext | undefined,
  options: EvaluateOptions,
  uniqueMode: boolean,
  depth: number,
): string {
  const maxDepth = options.maxDepth ?? 16;
  if (depth > maxDepth) {
    return "[" + tableId + "]";
  }

  const rawEntries = resolveTableEntries(tableId, options.tables);
  if (!rawEntries || rawEntries.length === 0) {
    return "[" + tableId + "]";
  }

  let candidates = filterCandidates(rawEntries, context);

  if (uniqueMode && options.consumed) {
    let used = options.consumed.get(tableId);
    if (!used) {
      used = new Set<number>();
      options.consumed.set(tableId, used);
    }
    const available = candidates.filter((c) => !used!.has(c.index));
    if (available.length > 0) {
      candidates = available;
    } else {
      // Deck erschöpft -> sauber zurücksetzen für nächste Runde
      used.clear();
    }
    const chosen = pickWeighted(candidates, rng);
    used.add(chosen.index);
    return expandTemplateInternal(chosen.text, rng, context, options, depth + 1);
  }

  const chosen = pickWeighted(candidates, rng);
  return expandTemplateInternal(chosen.text, rng, context, options, depth + 1);
}

function expandTemplateInternal(
  template: string,
  rng: SeededRng,
  context: ProceduralContext | undefined,
  options: EvaluateOptions,
  depth: number,
): string {
  const maxDepth = options.maxDepth ?? 16;
  if (depth > maxDepth) return template;

  let current = template;
  let guard = 0;

  while (guard < 64) {
    const token = findInnermostBraceToken(current);
    if (!token) break;
    guard++;

    const inner = token.inner.trim();
    let replacement: string;

    if (inner.includes("|")) {
      replacement = evaluateInlineChoice(inner, rng);
    } else if (inner.endsWith(".unique")) {
      const tableName = inner.slice(0, -".unique".length).trim();
      replacement = evaluateTableInternal(tableName, rng, context, options, true, depth + 1);
    } else {
      replacement = evaluateTableInternal(inner, rng, context, options, false, depth + 1);
    }

    current = current.slice(0, token.start) + replacement + current.slice(token.end + 1);
  }

  return current;
}

/**
 * Wertet eine benannte Tabelle deterministisch aus und expandiert alle verschachtelten Tokens.
 */
export function evaluateTable(
  tableId: string,
  rng: SeededRng,
  context?: ProceduralContext,
  options?: EvaluateOptions,
): string {
  const mergedOptions: EvaluateOptions = {
    tables: options?.tables,
    consumed: options?.consumed ?? new Map<string, Set<number>>(),
    maxDepth: options?.maxDepth ?? 16,
  };
  return evaluateTableInternal(tableId, rng, context, mergedOptions, false, 0);
}

/**
 * Expandiert eine beliebige Perchance-Template-Zeichenkette mit {tabelle}, {tabelle.unique}
 * und Inline-Wahl {Option A|Option B^2}.
 */
export function expandTemplate(
  template: string,
  rng: SeededRng,
  context?: ProceduralContext,
  options?: EvaluateOptions,
): string {
  const mergedOptions: EvaluateOptions = {
    tables: options?.tables,
    consumed: options?.consumed ?? new Map<string, Set<number>>(),
    maxDepth: options?.maxDepth ?? 16,
  };
  return expandTemplateInternal(template, rng, context, mergedOptions, 0);
}

/**
 * Erstellt ein verbrauchbares Deck für eine Tabelle, das garantierte Duplikatfreiheit liefert,
 * bis alle passenden Einträge einmal gezogen wurden.
 */
export function createUniqueDrawer(
  tableId: string,
  rng: SeededRng,
  context?: ProceduralContext,
  customTables?: ProceduralTableMap,
): UniqueDrawer {
  const consumed = new Map<string, Set<number>>();
  const rawEntries = resolveTableEntries(tableId, customTables) ?? [];
  const totalMatching = filterCandidates(rawEntries, context).length;

  return {
    draw(): string {
      return evaluateTableInternal(
        tableId,
        rng,
        context,
        { tables: customTables, consumed, maxDepth: 16 },
        true,
        0,
      );
    },
    remaining(): number {
      const used = consumed.get(tableId)?.size ?? 0;
      return Math.max(0, totalMatching - used);
    },
    reset(): void {
      consumed.clear();
    },
  };
}

/**
 * Eingebaute Kronmark-Tabellen (Stufe 2):
 * Trockener, zynischer Galgen-/Propagandahumor, rauer Sci-Fi-/Dark-Fantasy-Ton,
 * strikt ohne Slurs und ohne Corporate-Floskeln.
 */
export const KRONMARK_TABLES: ProceduralTableMap = {
  // --- 1. Prozedurale Gefechts-Modifikatoren & Wetter ---
  weather_hazard: [
    "Saurer Schlackenregen (Sicht -20 %, Metall rostet schneller als die Moral)^3",
    "Äther-Gewitter mit Funkausfall — Befehle kommen nur noch per Brüllrohr^2",
    "Trockener Aschesturm: Fernkämpfer fluchen, Nahkämpfer finden es gemütlich^2",
    "Gefrierender Moornebel — jeder Schritt knirscht wie gebrochenes Glas^2",
    { text: "Stehender Prinzipalmarkt-Smog aus brennenden Trafostationen^3", zones: ["sektor_muenster"] },
    { text: "Säure-Niesel über dem Aasee-Kanal — Stiefelsohlen halten zwei Stunden^2", zones: ["sektor_muenster"] },
    { text: "Sporen-Monsun mit grünem Statik-Schimmer — Filter prüfen oder husten^3", zones: ["alien_frontier"] },
    { text: "Orbitaler Mikro-Meteorschauer: Deckung suchen, Helm zulassen^2", zones: ["alien_frontier"] },
    { text: "Dichter Torfqualm aus dem Kronmark-Moor — kein Schuss über zwanzig Meter^3", zones: ["kronmark_moor"] },
  ],

  tactical_anomaly: [
    "Überladener Äther-Kondensator im Zentrum: wer zuerst schießt, grillt beide Seiten^3",
    "Eingestürzte Munitionskaverne — jede schwere Detonation weckt alte Blindgänger^2",
    "Defekte Propagandalautsprecher dröhnen Dauerschleifen und übertönen Flankenmanöver^2",
    "Instabile Gravitationssenke: Granaten fliegen kürzer, dafür schmerzhafter^1",
    { text: "Verbarrikadierte Arkaden am Prinzipalmarkt — perfekte Todeszone für Scharfschützen^3", zones: ["sektor_muenster"] },
    { text: "Alte Straßenbahnschienen unter Strom: unfreiwillige Bodenheizung im Sektor^2", zones: ["sektor_muenster"] },
    { text: "Pulsierender Xenolith-Monolith — verstärkt Psionik, frittiert Billig-Optiken^3", zones: ["alien_frontier"] },
    { text: "Lebendes Myzel-Feld frisst liegengebliebene Energiezellen in drei Runden^2", zones: ["alien_frontier"] },
    { text: "Versunkener Eisenbahn-Damm bietet harte Deckung, aber null Rückzugsweg^3", zones: ["kronmark_moor"] },
  ],

  propaganda_slogan: [
    "„Überstunden an der Front werden als Urlaub im Jenseits gutgeschrieben.“^3",
    "„Wer noch meckert, hat offenbar zu viel Munition und zu wenig Feindkontakt.“^3",
    "„Die Ration schmeckt nach Zinn? Hervorragend — dann wirkt die Panzerung auch von innen.“^2",
    "„Rückzug ist kein Befehl, sondern ein Rechenfehler der Feldküche.“^2",
    "„Freiwillige Meldungen für das Himmelfahrtskommando enden vor zehn Minuten.“^2",
    "„Wollen Sie mehr wissen? Dann überleben Sie erstmal die nächste Schicht.“^3",
  ],

  skirmish_modifier: [
    "{weather_hazard} | Anomalie: {tactical_anomaly}",
  ],

  // --- 2. Zonen-Wahrzeichen & Missions-Gerüchte (Münster, Alien-Frontier, Kronmark-Moor) ---
  zone_landmark: [
    { text: "am zerstörten Prinzipalmarkt-Bogen^3", zones: ["sektor_muenster"] },
    { text: "unter der Domplatz-Kratersperre^3", zones: ["sektor_muenster"] },
    { text: "an der überfluteten Aasee-Schleuse^2", zones: ["sektor_muenster"] },
    { text: "entlang des verminten Promenaden-Rings^2", zones: ["sektor_muenster"] },
    { text: "im tiefen Xenolith-Graben^3", zones: ["alien_frontier"] },
    { text: "auf dem Sporen-Plateau Sektor Neun^3", zones: ["alien_frontier"] },
    { text: "im Orbital-Wrackfeld der ‚Eisernen Vesper‘^2", zones: ["alien_frontier"] },
    { text: "am verschlammten Nebel-Damm^3", zones: ["kronmark_moor"] },
    { text: "an der alten Eisen-Furt^3", zones: ["kronmark_moor"] },
    { text: "auf dem ausgebrannten Schlacken-Kamm^2", zones: ["kronmark_moor"] },
  ],

  rumor_source: [
    "Ein halb erfrorener Kurier^3",
    "Der Quartiermeister nach dem dritten Fusel^2",
    "Ein geknackter Funkspruch aus der Sperrzone^3",
    "Eine Söldner-Späherin ohne linke Stiefelsohle^2",
    "Die schwarze Kladde eines vermissten Pioniers^2",
  ],

  rumor_twist: [
    "behauptet, dass {zone_landmark} eine versiegelte Vorkriegs-Waffenkammer offensteht — allerdings samt hungriger Bewachung.^3",
    "schwört, dass {zone_landmark} ein abgestürzter Konvoi-Läufer noch vollen Äther-Tank hat — nur das Notsignal lockt schon drei Fraktionen an.^3",
    "meldet seltsame Klopfzeichen {zone_landmark}: entweder Überlebende oder etwas, das gelernt hat, wie Menschen anzuklopfen.^2",
    "hat {zone_landmark} eine Schwarzmarkt-Übergabe beobachtet — genug Panzerstahl für eine ganze Kompanie, wenn man schneller schießt als verhandelt.^2",
    "warnt vor einem abtrünnigen Geschützturm {zone_landmark}, der auf alles feuert, was wärmer ist als nasser Beton.^2",
  ],

  mission_rumor: [
    "{rumor_source} {rumor_twist}",
  ],

  // --- 3. Relikt- & Loot-Affixe (wiederverwendbar für Strategie, cRPG & Shooter) ---
  loot_rarity: [
    "gewöhnlich^5",
    "gehärtet^3",
    "relikt^1.5",
    { text: "verboten^0.8", minTier: 2 },
  ],

  relic_prefix: [
    "Schlackengehärteter^3",
    "Äther-getränkter^2",
    "Geplünderter^3",
    "Kaltgeschmiedeter^2",
    "Psionisch verzerrter^1.5",
    "Schwarzmarkt-modifizierter^2",
    { text: "Inquisitorischer^2", factions: ["inquisition"] },
    { text: "Chitin-verwachsener^2", factions: ["swarm"] },
    { text: "Telekinetisch ausbalancierter^2", factions: ["void_minds"] },
    { text: "Kronen-gestempelter^2", factions: ["ironcrown"] },
  ],

  relic_base: [
    "Impulskarabiner^3",
    "Graben-Säbel^2",
    "Relais-Verstärker^2",
    "Panzerplatten-Kern^3",
    "Zieloptik-Monokel^2",
    "Äther-Zellmagazin^2",
    "Pionier-Schlagbolzen^2",
  ],

  relic_suffix: [
    "der letzten Schicht^3",
    "aus Sektor Münster^2",
    "der eisernen Rationen^2",
    "vom Xenolith-Rand^2",
    "ohne Rückgaberecht^3",
    "mit fragwürdiger Kalibrierung^2",
  ],

  relic_quirk: [
    "Brummt leise, sobald feindliche Psioniker in Hörweite sind.^2",
    "Wird im Dauerfeuer heiß genug, um Dosenravioli aufzuwärmen.^3",
    "Die Seriennummer wurde dreimal herausgefeilt — ein gutes Zeichen für Haltbarkeit.^3",
    "Hinterlässt bei jedem Treffer eine dünne Schicht blauen Äther-Rußes.^2",
    "Riecht permanent nach Ozon, kaltem Kaffee und schlechten Entscheidungen.^2",
  ],

  // --- 4. Fraktions-Feldmeldungen für alle 9 kanonischen Fraktionen ---
  faction_sender: [
    { text: "Gießerei-Kommandantur der Eisernen Krone^3", factions: ["ironcrown"] },
    { text: "Logistik-Prätor des Archon-Direktorats^3", factions: ["archon"] },
    { text: "Schrott-Broker der Aschegilde^3", factions: ["ashguild"] },
    { text: "Fährten-Ältester des Wildmark-Pakts^3", factions: ["wildmark"] },
    { text: "Proxy-Knoten 09 // Cyber-Syndikat^3", factions: ["cyber_syndicate"] },
    { text: "Feld-Inquisitor der Reinigungskolonne^3", factions: ["inquisition"] },
    { text: "Brut-Synapse des Chitin-Schwarms^3", factions: ["swarm"] },
    { text: "Resonanz-Wirt des Symbionten-Konklaves^3", factions: ["symbiont"] },
    { text: "Gedanken-Relais der Leeren-Denker^3", factions: ["void_minds"] },
  ],

  dispatch_status: [
    "Die Lage {zone_landmark} ist stabil, solange niemand das Wort ‚Nachschub‘ laut ausspricht.^3",
    "Unsere Späher melden erhöhten Feinddruck {zone_landmark}; die Feldrationen reichen noch bis Dienstag, wenn niemand zweimal isst.^2",
    "Trägerkolonne hat den Abschnitt {zone_landmark} passiert — drei Karren verloren, vier erbeutet, Bilanz also positiv.^2",
    "Sensoren {zone_landmark} spielen verrückt: entweder ein Äther-Leck oder ein sehr unhöflicher Hinterhalt.^2",
  ],

  dispatch_order: [
    "Stellung halten, Munition sparen, erst schießen wenn das Weiße im Visier teuer aussieht.^3",
    "Sofort Konvoi-Eskorte verstärken — die Zentrale zahlt keinen Cent für versunkene Fracht.^2",
    "Gießerei-Schicht verdoppeln; wer müde ist, darf im Stehen schlafen.^2",
    "Sektor {zone_landmark} abriegeln und alles bergen, was nicht bei drei zurückschießt.^3",
  ],

  field_dispatch: [
    "[{faction_sender}] {dispatch_status} Befehl: {dispatch_order}",
  ],
};

/**
 * Erzeugt ein komplettes deterministisches Gefechts-Briefing für Zone & Fraktion.
 */
export function generateSkirmishBriefing(
  seed: number | string,
  zone: ZoneId,
  faction: Stage2FactionId,
): SkirmishBriefing {
  const rng = createSeededRng(seed);
  const ctx: ProceduralContext = { zone, faction };
  const consumed = new Map<string, Set<number>>();
  const opts: EvaluateOptions = { consumed };

  const weather = evaluateTable("weather_hazard", rng, ctx, opts);
  const anomaly = evaluateTable("tactical_anomaly", rng, ctx, opts);
  const slogan = evaluateTable("propaganda_slogan", rng, ctx, opts);
  const rumor = evaluateTable("mission_rumor", rng, ctx, opts);

  return {
    zone,
    faction,
    modifier: weather + " | Anomalie: " + anomaly,
    weather,
    anomaly,
    slogan,
    rumor,
  };
}

/**
 * Erzeugt ein deterministisches Relikt / Loot-Item (Strategie, cRPG & Shooter).
 */
export function generateRelicLoot(
  seed: number | string,
  tier: 1 | 2 | 3,
  faction?: Stage2FactionId,
  zone?: ZoneId,
): RelicLootDrop {
  const rng = createSeededRng(seed);
  const ctx: ProceduralContext = { tier, faction, zone };
  const rarity = evaluateTable("loot_rarity", rng, ctx) as RelicLootDrop["rarity"];
  const name = expandTemplate("{relic_prefix} {relic_base} {relic_suffix}", rng, ctx);
  const quirk = evaluateTable("relic_quirk", rng, ctx);

  const rarityMult =
    rarity === "verboten" ? 2.1 : rarity === "relikt" ? 1.6 : rarity === "gehärtet" ? 1.25 : 1.0;
  const baseScale = tier * rarityMult;

  return {
    rarity,
    tier,
    name,
    quirk,
    statBonus: {
      attack: Math.max(1, Math.round(baseScale * (1 + rng.next() * 0.8))),
      defense: Math.max(1, Math.round(baseScale * (0.8 + rng.next() * 0.7))),
      aether: Math.max(0, Math.round(baseScale * (0.5 + rng.next() * 0.9))),
    },
  };
}

/**
 * Erzeugt eine deterministische Feldmeldung für eine der 9 kanonischen Fraktionen.
 */
export function generateFieldDispatch(
  seed: number | string,
  faction: Stage2FactionId,
  zone: ZoneId,
): FieldDispatch {
  const rng = createSeededRng(seed);
  const ctx: ProceduralContext = { faction, zone };
  const sender = evaluateTable("faction_sender", rng, ctx);
  const body = evaluateTable("dispatch_status", rng, ctx);
  const order = evaluateTable("dispatch_order", rng, ctx);

  return {
    faction,
    zone,
    sender,
    body,
    order,
  };
}

/**
 * Erzeugt N duplikatfreie Missions-Gerüchte für eine Zone.
 */
export function generateMissionRumors(
  seed: number | string,
  zone: ZoneId,
  count: number,
  faction?: Stage2FactionId,
): string[] {
  const rng = createSeededRng(seed);
  const ctx: ProceduralContext = { zone, faction };
  const consumed = new Map<string, Set<number>>();
  const opts: EvaluateOptions = { consumed };
  const results: string[] = [];

  for (let i = 0; i < count; i++) {
    results.push(expandTemplate("{rumor_source.unique} {rumor_twist.unique}", rng, ctx, opts));
  }
  return results;
}
