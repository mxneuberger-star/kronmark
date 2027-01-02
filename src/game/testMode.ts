// Testmodus: baut aus einem Link einen Spielstand mitten in Schlacht, Stadt oder Ereignis.
// Alles läuft über die normalen Regeln. Wird nur geladen, wenn die Adresse ?test= enthält.
import { BUILDINGS, CAMPAIGN_CHAPTERS_DE, RES_KEYS, RUNE_SMITH, UNITS, type ResKey, type UnitId } from "./content";
import {
  acceptPendulum, CRISIS_EVENTS, DIFFICULTIES, getCampaignState, MAP_EVENTS, maxManaOf, newGame, pendulumCave, reveal, startGame, triggerCrisisEvent, triggerMapEvent, tryLevel, tryMove, unitMaxHp, xpNeed,
  type CampaignActId, type CrisisEventId, type Difficulty, type Game, type MapEventId, type Stack, type Terrain,
} from "./engine";
import { BUNKER_SCENE_ID, BUNKER_OUTCOMES, pendingStory, STORY_SCENES } from "./story";
import { MAX_TROOPS } from "./troops";

export const TEST_MODES = { schlacht: "Schlacht", stadt: "Stadt", ereignis: "Ereignis", karte: "Karte" } as const;
export type TestMode = keyof typeof TEST_MODES;
export const TEST_FIELDS: Partial<Record<Terrain, string>> = { grass: "Wiese", forest: "Wald", sand: "Sand", road: "Straße" };
export const TEST_FOES = { lager: "Lager", belagerung: "Belagerung", calder: "Fürst Calder" } as const;
export type TestFoe = keyof typeof TEST_FOES;

/** Werte einer Truppe, die sich im Testmodus ändern lassen, mit erlaubtem Bereich. */
export const UNIT_STATS = { attack: ["Angriff", 0, 99], defense: ["Verteidigung", 0, 99], min: ["Schaden von", 1, 999], max: ["Schaden bis", 1, 999], health: ["Leben", 1, 9999], speed: ["Tempo", 1, 20] } as const;
export type UnitStat = keyof typeof UNIT_STATS;

export interface TestSpec {
  mode: TestMode;
  army: Stack[];
  foes: Stack[];
  foe: TestFoe;
  field: Terrain;
  event: string;
  day: number;
  grade: Difficulty;
  seed: number;
  gold: number;
  /** Geänderte Truppenwerte, Schlüssel „pike-attack“. */
  values: Record<string, number>;
}

export const DEFAULT_SPEC: TestSpec = {
  mode: "schlacht", army: [{ unitId: "pike", count: 30 }, { unitId: "bow", count: 12 }], foes: [{ unitId: "wolf", count: 20 }],
  foe: "lager", field: "grass", event: "krise-blood_tax_ultimatum", day: 4, grade: "kronmark", seed: 3, gold: 5000, values: {},
};

// ── Link ──
const whole = (raw: unknown, lo: number, hi: number, fallback: number) => {
  const n = raw == null || raw === "" ? NaN : Math.round(Number(raw));
  return Number.isFinite(n) ? Math.max(lo, Math.min(hi, n)) : fallback;
};
const pickKey = <T extends string>(raw: string | null, table: object, fallback: T): T => (raw != null && Object.hasOwn(table, raw) ? (raw as T) : fallback);
const troops = (raw: string | null, fallback: Stack[]): Stack[] => {
  const list = (raw ?? "").split(".").flatMap((part) => {
    const [id, n] = part.split("-");
    return Object.hasOwn(UNITS, id) ? [{ unitId: id as UnitId, count: whole(n, 1, 9999, 10) }] : [];
  });
  return list.length ? list.slice(0, MAX_TROOPS) : fallback;
};

/** Liest den Link. Unbekanntes und Unsinniges wird zum Startwert, nie zu einem kaputten Spielstand. */
export function readSpec(search: string): TestSpec {
  const q = new URLSearchParams(search), d = DEFAULT_SPEC;
  const values: Record<string, number> = {};
  for (const part of (q.get("werte") ?? "").split(".")) {
    const [id, stat, n] = part.split("-");
    if (Object.hasOwn(UNITS, id) && Object.hasOwn(UNIT_STATS, stat ?? "") && n) setValue(values, id as UnitId, stat as UnitStat, Number(n));
  }
  const event = q.get("id") ?? "";
  return {
    mode: pickKey(q.get("test"), TEST_MODES, d.mode), army: troops(q.get("heer"), d.army), foes: troops(q.get("gegner"), d.foes),
    foe: pickKey(q.get("art"), TEST_FOES, d.foe), field: pickKey(q.get("feld"), TEST_FIELDS, d.field),
    event: testEvents().some((e) => e.id === event) ? event : d.event,
    day: whole(q.get("tag"), 1, 200, d.day), grade: pickKey(q.get("stufe"), DIFFICULTIES, d.grade), seed: whole(q.get("karte"), 1, 999_999, d.seed),
    gold: whole(q.get("gold"), 0, 999_999, d.gold), values,
  };
}

/** Der Link nennt nur, was zum Ort gehört und vom Startwert abweicht. */
export function specQuery(s: TestSpec): string {
  const list = (a: Stack[]) => a.map((t) => `${t.unitId}-${t.count}`).join(".");
  const d = DEFAULT_SPEC, out = [`test=${s.mode}`];
  const add = (key: string, value: string | number, normal: string | number) => { if (value !== normal) out.push(`${key}=${value}`); };
  if (s.mode === "ereignis") out.push(`id=${s.event}`);
  add("heer", list(s.army), list(d.army));
  if (s.mode === "schlacht") {
    add("gegner", list(s.foes), list(d.foes));
    add("art", s.foe, d.foe);
    add("feld", s.field, d.field);
  }
  add("tag", s.day, d.day);
  add("stufe", s.grade, d.grade);
  add("karte", s.seed, d.seed);
  add("gold", s.gold, d.gold);
  add("werte", Object.entries(s.values).map(([k, n]) => `${k}-${n}`).join("."), "");
  return "?" + out.join("&");
}

// ── Werte ──
const ORIGINAL = structuredClone(UNITS);
export const originalStat = (id: UnitId, stat: UnitStat) => ORIGINAL[id][stat];
/** Merkt einen Wert vor. Steht er wieder auf dem Original, fällt er heraus; „von“ liegt nie über „bis“. */
export function setValue(values: Record<string, number>, id: UnitId, stat: UnitStat, raw: number): void {
  const [, lo, hi] = UNIT_STATS[stat];
  const put = (key: UnitStat, n: number) => { if (n === ORIGINAL[id][key]) delete values[`${id}-${key}`]; else values[`${id}-${key}`] = n; };
  const now = (key: UnitStat) => values[`${id}-${key}`] ?? ORIGINAL[id][key];
  put(stat, whole(raw, lo, hi, now(stat)));
  if (now("min") > now("max")) put(stat === "min" ? "max" : "min", now(stat));
}

/** Setzt alle Truppenwerte auf das Original und dann die geänderten. Gilt nur in diesem Browserfenster. */
export function applyValues(values: Record<string, number>): void {
  for (const id of Object.keys(UNITS) as UnitId[]) Object.assign(UNITS[id], ORIGINAL[id]);
  for (const [key, n] of Object.entries(values)) {
    const [id, stat] = key.split("-") as [UnitId, UnitStat];
    UNITS[id][stat] = n;
  }
}

/** Wendet neue Truppenwerte sofort an, auch mitten im Kampf: Unverletzte bekommen das neue volle Leben, Verletzte höchstens das. */
export function withValues(state: Game, values: Record<string, number>): Game {
  const g = structuredClone(state) as Game;
  const full = g.combat?.units.map(unitMaxHp) ?? [];
  applyValues(values);
  g.combat?.units.forEach((u, i) => { if (u.count > 0) u.topHp = u.topHp >= full[i] ? unitMaxHp(u) : Math.min(u.topHp, unitMaxHp(u)); });
  return g;
}

export const HERO_STATS = { attack: "Angriff", defense: "Verteidigung", mana: "Mana", mp: "Marsch" } as const;
export type LiveKey = keyof typeof HERO_STATS | ResKey;
export const liveValue = (g: Game, key: LiveKey): number => {
  const p = g.players[g.turn];
  return Math.floor((Object.hasOwn(HERO_STATS, key) ? p.hero[key as keyof typeof HERO_STATS] : p.resources[key as ResKey]) ?? 0);
};
/** Ändert Held oder Vorräte der laufenden Testpartie. */
export function withLive(state: Game, key: LiveKey, raw: number): Game {
  const g = structuredClone(state) as Game, p = g.players[g.turn];
  if (Object.hasOwn(HERO_STATS, key)) p.hero[key as keyof typeof HERO_STATS] = whole(raw, 0, 99, liveValue(g, key));
  else p.resources[key as ResKey] = whole(raw, 0, 999_999, liveValue(g, key));
  return g;
}

// ── Ereignisse ──
export interface TestEvent { id: string; group: string; title: string }
const PLACES = { shrine: "Wegschrein", hermit: "Eremit", camp: "Söldnerlager", watchtower: "Aussichtsturm", well: "Heilquelle", wonder: "Naturwunder" } as const;
const SPECIAL = { aufstieg: "Stufenaufstieg", haendler: "Händler", runenschmied: "Runenschmied", pendel: "Höhle des Pendels", sieg: "Sieg", niederlage: "Niederlage" } as const;
/** Zwei Fassungen derselben Szene tragen dieselbe Kennung, die zweite bekommt eine 2. */
const sceneId = (i: number) => `szene-${STORY_SCENES[i].id}${STORY_SCENES.findIndex((s) => s.id === STORY_SCENES[i].id) < i ? "2" : ""}`;

export function testEvents(): TestEvent[] {
  const rows = (group: string, prefix: string, table: object, title: (v: never) => string = (v) => v) => Object.entries(table).map(([id, v]) => ({ id: prefix + id, group, title: title(v as never) }));
  return [
    ...rows("Krisen", "krise-", CRISIS_EVENTS, (v: { title: string }) => v.title),
    ...rows("Unterwegs", "weg-", MAP_EVENTS, (v: { title: string }) => v.title),
    ...rows("Orte", "ort-", PLACES),
    ...STORY_SCENES.map((s, i) => ({ id: sceneId(i), group: "Geschichte", title: s.title })),
    { id: "szene-bunker", group: "Geschichte", title: "Bunker in Münster" },
    ...CAMPAIGN_CHAPTERS_DE.map((c, i) => ({ id: `akt-${i + 1}`, group: "Kampagne", title: c.title })),
    ...rows("Sonstiges", "", SPECIAL),
  ];
}

const atHero = (g: Game, p: { x: number; y: number }) => Object.assign(g.players[0].hero, { x: p.x, y: p.y });

/** Erfüllt die Bedingungen der Szene und hakt alle anderen ab, damit genau sie erscheint. */
function toScene(g: Game, at: number): Game {
  const scene = STORY_SCENES[at];
  const picks: Record<string, string> = { [BUNKER_SCENE_ID]: Object.keys(BUNKER_OUTCOMES)[0] };
  g.mines[0].owner = 0;
  g.combatSeq = Math.max(1, g.combatSeq ?? 0);
  g.day = Math.max(g.day, scene.day);
  if (scene.id === "courier") g.day = scene.day;
  g.story = { picks, lastDay: -99 };
  for (const s of STORY_SCENES) if (s.id !== scene.id) picks[s.id] ??= s.choices(g)[0].id;
  // Die Echos der Kampagne hängen an der Wahl im Akt: die passende suchen.
  for (const c of [0, 1]) {
    g.campaign = { ...getCampaignState(g), pendingAct: null, choices: Object.fromEntries(CAMPAIGN_CHAPTERS_DE.map((ch, i) => [i + 1, ch.choices[c].id])) };
    if (pendingStory(g) === scene) break;
  }
  return g;
}

function toEvent(g: Game, id: string): Game {
  const cut = id.indexOf("-"), kind = id.slice(0, Math.max(0, cut)), name = id.slice(cut + 1);
  if (kind === "krise") return triggerCrisisEvent(g, name as CrisisEventId);
  if (kind === "weg") return triggerMapEvent(g, name as MapEventId);
  if (kind === "ort") {
    const site = g.sites.find((s) => s.kind === name)!;
    atHero(g, site);
    g.event = site.id;
    return g;
  }
  if (id === "szene-bunker") {
    g.story = { picks: { radio_call: "listen" }, lastDay: g.day };
    return g;
  }
  if (kind === "szene") return toScene(g, STORY_SCENES.findIndex((_, i) => sceneId(i) === id));
  if (kind === "akt") {
    const act = Number(name) as CampaignActId;
    // An Tag 1 öffnet sich die Chronik nie von selbst.
    g.day = Math.max(g.day, 2);
    g.campaign = { ...getCampaignState(g), currentAct: act, pendingAct: act };
    return g;
  }
  if (id === "aufstieg") {
    const h = g.players[0].hero;
    h.xp = xpNeed(h.level);
    tryLevel(g);
    return g;
  }
  if (id === "sieg" || id === "niederlage") {
    g.winner = id === "sieg" ? 0 : 1;
    g.mode = "victory";
    return g;
  }
  const trader = g.merchants!.find((m) => (m.name === RUNE_SMITH.name) === (id !== "haendler"))!;
  atHero(g, trader);
  g.activeMerchantId = trader.id;
  if (id !== "pendel") return g;
  const next = acceptPendulum(g), cave = pendulumCave(next)!;
  next.activeMerchantId = null;
  atHero(next, cave);
  next.event = cave.id;
  return next;
}

// ── Spielstand ──
function toBattle(g: Game, s: TestSpec): Game {
  const hero = g.players[0].hero, keep = g.towns[1];
  const open = (p: { x: number; y: number }) => p.x > 0 && p.y > 0 && p.x < g.w - 1 && p.y < g.h - 1 && !["water", "mountain"].includes(g.terrain[p.y * g.w + p.x]);
  const beside = (p: { x: number; y: number }) => [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => ({ x: p.x + dx, y: p.y + dy })).filter(open);
  // Nur ein Gegner auf der Karte, damit niemand im Weg steht.
  g.monsters = [];
  let spot = beside(hero)[0];
  if (s.foe === "belagerung") {
    // Der Verteidiger steht sonst vor der Stadt, dann wäre es eine Feldschlacht.
    atHero(g, beside(keep)[0]);
    Object.assign(g.players[1].hero, beside(g.players[0].hero).find((p) => p.x !== keep.x || p.y !== keep.y)!, { army: [] });
    Object.assign(keep, { garrison: s.foes, buildings: ["hall", "watch", "barracks"] });
    spot = keep;
  } else if (s.foe === "calder") Object.assign(g.lord!, { x: spot.x, y: spot.y, army: s.foes });
  else g.monsters = [{ x: spot.x, y: spot.y, name: "Testlager", army: s.foes }];
  g.terrain[spot.y * g.w + spot.x] = s.field;
  hero.mp = 99;
  reveal(g, 0);
  const c = tryMove(g, spot.x, spot.y);
  c.players[0].hero.mp = hero.maxMp;
  return c;
}

/** Derselbe Link ergibt immer denselben Spielstand. */
export function buildTest(s: TestSpec): Game {
  applyValues(s.values);
  const g = startGame(newGame(s.seed, "foe", 84, s.grade, { gameMode: "solo" }));
  const p = g.players[0];
  g.day = s.day;
  g.campaign = { ...getCampaignState(g), pendingAct: null };
  // Geschichten sollen nicht dazwischenkommen, außer sie sind gemeint.
  g.story = { picks: {}, lastDay: s.day };
  p.hero.army = structuredClone(s.army);
  p.hero.mana = maxManaOf(p.hero);
  for (const k of RES_KEYS) p.resources[k] = k === "gold" ? s.gold : Math.floor(s.gold / 100);
  if (s.mode === "schlacht") return toBattle(g, { ...s, foes: structuredClone(s.foes) });
  if (s.mode === "ereignis") {
    const e = toEvent(g, s.event);
    reveal(e, 0);
    return e;
  }
  if (s.mode === "stadt") {
    const town = g.towns[0];
    town.buildings = BUILDINGS.map((b) => b.id);
    for (const id of Object.keys(UNITS) as UnitId[]) town.pool[id] = UNITS[id].growth;
    g.mode = "town";
    g.focusTown = town.id;
  }
  return g;
}
