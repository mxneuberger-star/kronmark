import { TALENT_TREE, TECH_TREE, type ResKey, type TalentBranchId, type TechBranch, type TechId } from "./content";
import { canPay, cloneGame, COUNCIL_TECHS, getTalentBranchPoints, missingText, pay, pushLog, type CouncilPillar, type Game, type Hero, type Player } from "./engine";
import { partiesOf } from "./parties";

/** Die drei Wege verbinden Kronrat, Forschung und Talente. Ein Weg heißt wie die Säule im Kronrat. */
export const WAYS: Record<CouncilPillar, { name: string; tech: TechBranch; talent: TalentBranchId }> = {
  war: { name: "Krieg", tech: "warfare", talent: "warfare" },
  realm: { name: "Reich", tech: "economy", talent: "empire" },
  arcane: { name: "Arkana", tech: "elemental", talent: "arcane" },
};
export const WAY_IDS = ["war", "realm", "arcane"] as const;

/** So viele Techniken, Beschlüsse oder Talentpunkte braucht die Verbindung zum Nachbarsystem. */
export const WAY_NEED = 2;
/** Mit Rückhalt der Forschung öffnet die Meisterfähigkeit so viele Talentpunkte früher. */
export const KEYSTONE_EASE = 1;
export const MAX_CREEDS = 2;

export interface Creed {
  name: string;
  blurb: string;
  cost: Partial<Record<ResKey, number>>;
}

/** Zahlen der Grundsätze. Die Texte darunter nennen dieselben. */
export const CREED_FX = { chargePct: 0.25, growthPct: 20, goldPerDeed: 35, march: 2, xpPct: 0.25, mana: 4 } as const;

/** Grundsätze: je Weg einer von zweien, endgültig, höchstens MAX_CREEDS im ganzen Reich. */
export const CREEDS: Record<CouncilPillar, readonly [Creed, Creed]> = {
  war: [
    { name: "Sturmangriff", blurb: "Deine Reiter machen +25 % Schaden, wenn sie angreifen. Gilt nicht für den Gegenschlag.", cost: { gold: 1200, ore: 6 } },
    { name: "Volksheer", blurb: "+20 % Wochenwuchs in allen eigenen Städten, abgerundet, aber je Truppe mindestens einer mehr.", cost: { gold: 1200, wood: 8 } },
  ],
  realm: [
    { name: "Kronschatz", blurb: "+35 Gold am Tag für jede Technik und jeden Beschluss deines Reichs.", cost: { gold: 1200, gems: 2 } },
    { name: "Königsstraßen", blurb: "+2 Marschpunkte am Tag für alle eigenen Heere.", cost: { gold: 1200, wood: 8 } },
  ],
  arcane: [
    { name: "Kriegsschule", blurb: "Deine Helden bekommen +25 % Erfahrung aus gewonnenen Schlachten.", cost: { gold: 1200, crystal: 4 } },
    { name: "Weltenquell", blurb: "+4 Mana am Tag für alle eigenen Helden.", cost: { gold: 1200, gems: 3 } },
  ],
};

const wayOfTech = (id: TechId): CouncilPillar => WAY_IDS.find((w) => WAYS[w].tech === TECH_TREE[id].branch)!;
export const techsIn = (p: Player, way: CouncilPillar): number => (p.research?.completed ?? []).filter((id) => wayOfTech(id) === way).length;
export const decreesIn = (p: Player, way: CouncilPillar): number => COUNCIL_TECHS.filter((t) => t.pillar === way && p.council?.includes(t.id)).length;
/** Der kundigste eigene Held auf diesem Weg. */
export const scholarIn = (p: Player, way: CouncilPillar): { hero: Hero; points: number } =>
  partiesOf(p).map((hero) => ({ hero, points: getTalentBranchPoints(hero, WAYS[way].talent) })).reduce((a, b) => (b.points > a.points ? b : a));

export const hasCreed = (p: Player | undefined, way: CouncilPillar, pick: 0 | 1): boolean => p?.creeds?.[way] === pick;

/** Kurs und Held verändern die Dauer einer Forschung, die jetzt beginnt. Vor dem Koop-Rabatt, mindestens ein Tag. */
export function wayDays(p: Player, techId: TechId): { days: number; why: string[] } {
  const way = wayOfTech(techId);
  const why: string[] = [];
  let days = TECH_TREE[techId].days;
  if (p.course) {
    days += p.course === way ? -1 : 1;
    why.push(p.course === way ? "Kurs −1 Tag Arbeit" : "Anderer Kurs +1 Tag Arbeit");
  }
  const sage = scholarIn(p, way);
  if (sage.points >= WAY_NEED && days > 1) {
    days -= 1;
    why.push(`${sage.hero.name} −1 Tag Arbeit`);
  }
  return { days: Math.max(1, days), why };
}

/** So viele Talentpunkte erlässt die Forschung für die Meisterfähigkeit dieses Zweigs. */
export const keystoneEase = (p: Player, branch: TalentBranchId): number =>
  techsIn(p, WAY_IDS.find((w) => WAYS[w].talent === branch)!) >= WAY_NEED ? KEYSTONE_EASE : 0;

const weekOf = (g: Game) => Math.floor((g.day - 1) / 7) + 1;
const closed = (g: Game) => (g.mode !== "map" && g.mode !== "town") || g.winner != null;

/** Warum der Rat diesen Kurs gerade nicht setzen kann, sonst null. */
export function courseBlock(g: Game, way: CouncilPillar): string | null {
  const p = g.players[g.turn];
  if (p.course === way) return "Aktueller Kurs";
  return p.course && p.courseWeek === weekOf(g) ? `Wieder ab Tag ${weekOf(g) * 7 + 1}` : null;
}

export function setCourse(state: Game, way: CouncilPillar): Game {
  if (closed(state) || !WAYS[way] || courseBlock(state, way)) return state;
  const g = cloneGame(state);
  Object.assign(g.players[g.turn], { course: way, courseWeek: weekOf(g) });
  pushLog(g, `Der Kronrat setzt den Kurs: ${WAYS[way].name}.`);
  return g;
}

/** Was für diesen Grundsatz noch fehlt, sonst null. */
export function creedBlock(g: Game, way: CouncilPillar, pick: 0 | 1): string | null {
  const p = g.players[g.turn];
  const taken = p.creeds?.[way];
  if (taken != null) return taken === pick ? "Gilt" : "Verworfen";
  if (Object.keys(p.creeds ?? {}).length >= MAX_CREEDS) return `Dein Reich hat schon ${MAX_CREEDS} Grundsätze`;
  const techs = techsIn(p, way), deeds = decreesIn(p, way);
  if (techs < WAY_NEED) return `Techniken ${WAYS[way].name}: ${techs} von ${WAY_NEED}`;
  if (deeds < WAY_NEED) return `Beschlüsse ${WAYS[way].name}: ${deeds} von ${WAY_NEED}`;
  const sage = scholarIn(p, way).points;
  if (sage < WAY_NEED) return `Held mit Talenten ${WAYS[way].name}: ${sage} von ${WAY_NEED}`;
  if (p.course !== way) return `Erst Kurs ${WAYS[way].name} setzen`;
  const cost = CREEDS[way][pick].cost;
  return canPay(p.resources, cost) ? null : missingText(p.resources, cost);
}

export function adoptCreed(state: Game, way: CouncilPillar, pick: 0 | 1): Game {
  if (closed(state) || !CREEDS[way]?.[pick] || creedBlock(state, way, pick)) return state;
  const g = cloneGame(state);
  const p = g.players[g.turn];
  pay(p.resources, CREEDS[way][pick].cost);
  p.creeds = { ...p.creeds, [way]: pick };
  pushLog(g, `Neuer Grundsatz: ${CREEDS[way][pick].name}. ${CREEDS[way][pick].blurb}`);
  return g;
}

/** Gold am Tag aus dem Grundsatz Kronschatz. */
export const treasuryGold = (p: Player): number =>
  hasCreed(p, "realm", 0) ? CREED_FX.goldPerDeed * ((p.research?.completed.length ?? 0) + (p.council?.length ?? 0)) : 0;

/** Ist gerade etwas zu entscheiden? Für das Zeichen am Knopf Kronrat. */
export const wayChoiceOpen = (g: Game): boolean =>
  !g.players[g.turn].course || WAY_IDS.some((w) => !creedBlock(g, w, 0) || !creedBlock(g, w, 1));

/** Alte und beschädigte Stände: Unbekanntes fällt weg, Fehlendes bleibt leer. */
export function cleanWays(p: Player): void {
  if (p.course !== undefined && !WAYS[p.course]) delete p.course;
  if (p.courseWeek !== undefined && typeof p.courseWeek !== "number") delete p.courseWeek;
  if (p.creeds !== undefined) {
    if (!p.creeds || typeof p.creeds !== "object") delete p.creeds;
    else p.creeds = Object.fromEntries(Object.entries(p.creeds).filter(([k, v]) => CREEDS[k as CouncilPillar] && (v === 0 || v === 1)).slice(0, MAX_CREEDS));
  }
}

export const talentsOf = (branch: TalentBranchId) => [...TALENT_TREE[branch].tier1, ...TALENT_TREE[branch].tier2];
