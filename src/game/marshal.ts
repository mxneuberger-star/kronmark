import { HERO_CLASSES, HERO_TRAIT_IDS, SKILLS, UNITS, unitLabel, type HeroClassId } from "./content";
import { addTroop, blocked, cloneGame, HERO_BASE_START_MANA, HERO_BASE_START_SPELLS, moveOf, power, pushLog, reveal, sameTroop, tryLevel, type Game, type Hero, type HeroLook, type Stack, type Town } from "./engine";
import { canSplitUp, chiefOf, dropParty, lead, partiesOf } from "./parties";
import { MAX_TROOPS } from "./troops";

/** So viele Helden führt ein Reich, der Bannerherr zählt mit. */
export const MAX_HEROES = 4;
/** So viele Trupps ohne Held dürfen zugleich unterwegs sein. */
export const MAX_ROTTEN = 4;
/** Preis für den zweiten, dritten und vierten Helden. */
export const HIRE_GOLD = [1500, 2500, 4000] as const;
/** Ein geschlagener Held kommt für sein Handgeld zurück. */
export const RETURN_GOLD = 1000;
/** Fußvolk ohne Held marschiert etwas kürzer als ein Held (18). */
const ROTTE_MP = 15;
/** Alle zwei Wochen sind die Helden in der Gaststätte eine Stufe erfahrener. */
const LEVEL_DAYS = 14;
const HIRE_LEVEL_MAX = 6;

const HEROES: ReadonlyArray<readonly [string, HeroClassId]> = [
  ["Ritta Dornfeld", "ranger"], ["Hagen Rußmark", "commander"], ["Ysolde Grau", "arcanist"], ["Konrad Weißfang", "marshal"], ["Merle Aschwind", "ranger"],
  ["Veit Krähenfuß", "marshal"], ["Almut Eisenhand", "commander"], ["Jost Nebelreiter", "ranger"], ["Severin Kalk", "arcanist"], ["Brida Totenau", "commander"],
];
const LOOKS: Record<HeroClassId, HeroLook> = {
  commander: { armor: "#5b6068", cloak: "#6b2a1e", helm: "vollhelm" },
  arcanist: { armor: "#3c3a52", cloak: "#4a2f6b", helm: "kapuze" },
  ranger: { armor: "#4a4436", cloak: "#2f4a32", helm: "kapuze" },
  marshal: { armor: "#6d5b3a", cloak: "#27405e", helm: "ohne" },
};
const ROTTEN = ["Rotte Eber", "Rotte Falke", "Rotte Dachs", "Rotte Wolf", "Rotte Luchs", "Rotte Rabe"];

const everyone = (g: Game): Hero[] => [...partiesOf(g.players[g.turn]), ...(g.players[g.turn].wounded ?? [])];
const nextPid = (g: Game) => Math.max(0, ...everyone(g).map((h) => h.pid ?? 0)) + 1;
const heads = (army: Stack[]) => army.reduce((n, s) => n + s.count, 0);
const ownTown = (g: Game, h: { x: number; y: number }): Town | undefined => g.towns.find((t) => t.owner === g.turn && !t.lordHold && t.x === h.x && t.y === h.y);
const heroCount = (g: Game) => partiesOf(g.players[g.turn]).filter((h) => !h.troop).length;

/** Warum gerade kein Heer gewechselt oder geteilt werden kann, sonst null. */
export function commandBlock(g: Game): string | null {
  if (!canSplitUp(g)) return "Mehrere Heere gibt es nur, wenn du allein spielst.";
  if ((g.mode !== "map" && g.mode !== "town") || g.winner != null) return "Jetzt nicht.";
  if (g.offer != null || g.event || g.activeMapEvent || g.activeCrisisEvent || g.activeMerchantId != null) return "Erst die offene Entscheidung.";
  return null;
}

/** Führt ab jetzt das Heer mit dieser Nummer. */
export function selectParty(state: Game, pid: number): Game {
  const now = state.players[state.turn];
  if (commandBlock(state) || (now.hero.pid ?? 0) === pid || !now.reserve?.some((h) => (h.pid ?? 0) === pid)) return state;
  const g = cloneGame(state);
  lead(g.players[g.turn], pid);
  g.note = "";
  tryLevel(g);
  return g;
}

/** Nächstes Heer, das heute noch marschieren kann. */
export function nextParty(g: Game): number | null {
  const all = partiesOf(g.players[g.turn]).sort((a, b) => (a.pid ?? 0) - (b.pid ?? 0));
  const at = all.indexOf(g.players[g.turn].hero);
  return [...all.slice(at + 1), ...all.slice(0, at)].find((h) => h.mp > 0)?.pid ?? (at > 0 && all[0].mp > 0 ? 0 : null);
}

export interface Candidate { hero: Hero; gold: number; returning: boolean }

/** Wer in der Gaststätte sitzt: zuerst eigene, geschlagene Helden, dazu zwei Fremde je Woche. */
export function candidates(g: Game, town: Town): Candidate[] {
  const p = g.players[g.turn];
  const back = (p.wounded ?? []).map((hero) => ({ hero, gold: RETURN_GOLD, returning: true }));
  const taken = new Set(everyone(g).map((h) => h.name));
  const open = HEROES.filter(([name]) => !taken.has(name));
  const week = Math.floor((g.day - 1) / 7);
  const from = (g.seed + week * 3 + town.id * 2) % HEROES.length;
  const gold = HIRE_GOLD[Math.min(HIRE_GOLD.length, heroCount(g)) - 1] ?? HIRE_GOLD[0];
  const level = Math.min(HIRE_LEVEL_MAX, 1 + Math.floor((g.day - 1) / LEVEL_DAYS));
  return [...back, ...open.map((_, i) => open[(from + i) % open.length]).slice(0, 2).map(([name, classId]) => ({ hero: recruitHero(g, name, classId, level), gold, returning: false }))];
}

function recruitHero(g: Game, name: string, classId: HeroClassId, level: number): Hero {
  const start = HERO_CLASSES[classId].startSkill;
  const points = level - 1;
  const chief = chiefOf(g.players[g.turn]);
  const h: Hero = {
    name, x: 0, y: 0, mp: 0, maxMp: 18, attack: 2, defense: 2, xp: 0, level, skills: { [start]: Math.min(SKILLS[start].max, 1) }, bag: [], worn: {}, spent: [], trail: false,
    mana: HERO_BASE_START_MANA, maxMana: HERO_BASE_START_MANA, spells: [...HERO_BASE_START_SPELLS], army: [{ unitId: "pike", count: 6 + points * 2 }], classId,
    look: LOOKS[classId],
    traits: [HERO_TRAIT_IDS[(g.seed + name.length) % HERO_TRAIT_IDS.length]],
    ...(chief.faction ? { faction: chief.faction } : {}),
    ...(points ? { unspentAttrPoints: points, unspentTalentPoints: points } : {}),
  };
  return { ...h, mp: moveOf(h) };
}

/** Warum hier niemand anzuheuern ist, sonst null. */
export function hireBlock(g: Game, town: Town, c: Candidate): string | null {
  const busy = commandBlock(g);
  if (busy) return busy;
  if (town.owner !== g.turn || town.lordHold || !town.buildings.includes("tavern")) return "Dafür braucht die Stadt eine Gaststätte.";
  if (heroCount(g) >= MAX_HEROES) return `Mehr als ${MAX_HEROES} Helden folgen deinem Banner nicht.`;
  const gold = g.players[g.turn].resources.gold;
  return gold < c.gold ? `Es fehlen ${c.gold - gold} Gold.` : null;
}

export function hireHero(state: Game, townId: number, name: string): Game {
  const town = state.towns.find((t) => t.id === townId);
  const c = town && candidates(state, town).find((o) => o.hero.name === name);
  if (!town || !c || hireBlock(state, town, c)) return state;
  const g = cloneGame(state);
  const p = g.players[g.turn];
  p.resources.gold -= c.gold;
  p.reserve = [...(p.reserve ?? []), { ...structuredClone(c.hero), pid: c.hero.pid ?? nextPid(state), x: town.x, y: town.y, mp: moveOf(c.hero) }];
  if (c.returning) p.wounded = p.wounded!.filter((h) => h.name !== name);
  reveal(g, g.turn);
  pushLog(g, `${name} ${c.returning ? "kehrt unter dein Banner zurück" : "zieht für dich ins Feld"} und wartet in ${town.name}.`);
  return g;
}

/** Freies Feld neben dem Heer, auf dem ein Trupp antreten kann. In der eigenen Stadt treten alle im Hof an. */
function musterAt(g: Game): { x: number; y: number } | null {
  const h = g.players[g.turn].hero;
  if (ownTown(g, h)) return { x: h.x, y: h.y };
  for (const [dx, dy] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) {
    const x = h.x + dx, y = h.y + dy;
    if (x < 0 || y < 0 || x >= g.w || y >= g.h || blocked(g, x, y, { x, y }, g.turn)) continue;
    const taken = [...g.monsters, ...g.chests, ...g.sites.filter((s) => !s.used), ...g.towns, ...(g.eventSites ?? []).filter((s) => !s.visited), ...(g.merchants ?? []), ...(g.lord?.alive ? [g.lord] : []), ...g.players.map((p) => p.hero), ...(g.players[g.turn].reserve ?? [])];
    if (!taken.some((t) => t.x === x && t.y === y)) return { x, y };
  }
  return null;
}

/** Ein Schritt ins Nebenfeld kostet den Trupp diesen Teil des Marsches. */
const STEP_OUT = 2;

/** `garrison`: Stadt, aus deren Wache der Trupp kommt. Sonst kommt er aus dem geführten Heer. */
export function sendBlock(g: Game, at: number, n: number, garrison?: number): string | null {
  const busy = commandBlock(g);
  if (busy) return busy;
  const h = g.players[g.turn].hero;
  const town = garrison == null ? undefined : g.towns.find((t) => t.id === garrison && t.owner === g.turn && !t.lordHold);
  const src = garrison == null ? h.army : (town?.garrison ?? []);
  if (!src[at] || !Number.isInteger(n) || n < 1 || n > src[at].count) return "So viele Krieger stehen hier nicht.";
  if (partiesOf(g.players[g.turn]).filter((o) => o.troop).length >= MAX_ROTTEN) return `Mehr als ${MAX_ROTTEN} Trupps ohne Held sind nicht zu führen.`;
  if (garrison != null) return null;
  if (heads(h.army) - n < 1) return h.troop ? "Der ganze Trupp zieht schon selbst." : "Ein Krieger muss beim Helden bleiben.";
  if (!ownTown(g, h) && h.mp < STEP_OUT) return "Heute zu wenig Marsch übrig. In der Stadt geht es immer.";
  return musterAt(g) ? null : "Ringsum ist kein Platz für einen Trupp.";
}

/** Schickt `n` Krieger ohne Held los. Aus dem Heer behalten sie dessen Restmarsch, aus der Garnison ziehen sie morgen. */
export function sendTroop(state: Game, at: number, n: number, garrison?: number): Game {
  if (sendBlock(state, at, n, garrison)) return state;
  const g = cloneGame(state);
  const p = g.players[g.turn];
  const town = garrison == null ? undefined : g.towns.find((t) => t.id === garrison)!;
  const spot = town ?? musterAt(g)!;
  const src = town ? town.garrison! : p.hero.army;
  const name = ROTTEN.find((r) => !everyone(g).some((h) => h.name === r)) ?? ROTTEN[0];
  const rotte: Hero = {
    pid: nextPid(g), troop: true, name, x: spot.x, y: spot.y, mp: 0, maxMp: ROTTE_MP, attack: 0, defense: 0, xp: 0, level: 1, skills: {}, bag: [], worn: {}, spent: [], trail: false, mana: 0, maxMana: 0, spells: [], army: [],
    ...(p.hero.faction ? { faction: p.hero.faction } : {}),
  };
  const st = src[at];
  addTroop(rotte.army, st, n);
  st.count -= n;
  if (st.count <= 0) src.splice(at, 1);
  if (!town) rotte.mp = Math.max(0, Math.min(moveOf(rotte), p.hero.mp) - (ownTown(g, spot) ? 0 : STEP_OUT));
  p.reserve = [...(p.reserve ?? []), rotte];
  reveal(g, g.turn);
  pushLog(g, `${name} bricht auf: ${n}× ${unitLabel(st.unitId, st.upgraded)}${town ? ` aus ${town.name}. Abmarsch ist morgen` : ""}.`);
  return g;
}

/** Eigene Heere, denen das geführte Krieger geben kann: auf demselben oder dem nächsten Feld. */
export function neighbours(g: Game): Hero[] {
  const p = g.players[g.turn];
  return (p.reserve ?? []).filter((h) => Math.abs(h.x - p.hero.x) + Math.abs(h.y - p.hero.y) <= 1);
}

export function handBlock(g: Game, pid: number, at: number, n: number): string | null {
  const busy = commandBlock(g);
  if (busy) return busy;
  const h = g.players[g.turn].hero;
  const to = neighbours(g).find((o) => (o.pid ?? 0) === pid);
  const st = h.army[at];
  if (!to) return "Das andere Heer steht nicht neben dir.";
  if (!st || !Number.isInteger(n) || n < 1 || n > st.count) return "So viele Krieger stehen hier nicht.";
  if (!h.troop && heads(h.army) - n < 1) return "Ein Krieger muss beim Helden bleiben.";
  if (to.army.length >= MAX_TROOPS && !to.army.some((o) => sameTroop(o, st))) return `${to.name} führt schon ${MAX_TROOPS} Truppen.`;
  return null;
}

/** Gibt Krieger an ein Heer daneben. Es marschiert danach höchstens so weit, wie die Neuen noch können. */
export function handOver(state: Game, pid: number, at: number, n: number): Game {
  if (handBlock(state, pid, at, n)) return state;
  const g = cloneGame(state);
  const p = g.players[g.turn];
  const from = p.hero;
  const to = p.reserve!.find((h) => (h.pid ?? 0) === pid)!;
  const st = from.army[at];
  addTroop(to.army, st, n);
  st.count -= n;
  if (st.count <= 0) from.army.splice(at, 1);
  to.mp = Math.min(to.mp, from.mp);
  pushLog(g, `${n}× ${unitLabel(st.unitId, st.upgraded)} gehen von ${from.name} zu ${to.name}.`);
  if (!from.army.length) {
    lead(p, pid);
    dropParty(p, from);
    pushLog(g, `${from.name} geht in ${to.name} auf.`);
  }
  return g;
}

/** Stärkste Truppe eines Heeres, für Karte und Listen. */
export const mainUnit = (h: Hero) => [...h.army].sort((a, b) => power([b]) - power([a]))[0]?.unitId ?? "pike";
export const partyRole = (h: Hero): string => (h.troop ? UNITS[mainUnit(h)].name : h.classId ? HERO_CLASSES[h.classId].name : "Bannerherr");
/** Die Stadt, in der ein Heer gerade steht. */
export const partyTown = (g: Game, h: Hero): Town | undefined => ownTown(g, h);

