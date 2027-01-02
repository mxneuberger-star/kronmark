import { mergeStackXp, rankForXp, sameTroop, type Game, type Stack } from "./engine";
import type { VetRank } from "./content";

/** So viele Trupps darf ein Heer durch Teilen haben, wie in Heroes III. Größere Heere bleiben erlaubt, nur weiter teilen geht dann nicht. */
export const MAX_TROOPS = 7;

/**
 * Jeder Teil braucht mindestens diesen Anteil aller Krieger seiner Art im Heer. Gemessen: Der Gegner schlägt zuerst, was er ganz vernichten kann.
 * Fünf einzelne Pikeniere als Köder machten so aus 1 Sieg in 30 knappen Kämpfen 15, mit einem Viertel bleibt es wie ohne Teilen.
 */
export const MIN_SHARE = 0.25;

const army = (g: Game): Stack[] => g.players[g.turn].hero.army;
const closed = (g: Game): boolean => (g.mode !== "map" && g.mode !== "town") || g.winner != null;

function withArmy(g: Game, next: Stack[]): Game {
  return { ...g, players: g.players.map((p, i) => (i === g.turn ? { ...p, hero: { ...p.hero, army: next } } : p)) as Game["players"] };
}

/** Kleinste erlaubte Größe beider Teile. */
export function minPart(g: Game, at: number): number {
  const id = army(g)[at]?.unitId;
  return Math.max(1, Math.ceil(army(g).reduce((n, s) => n + (s.unitId === id ? s.count : 0), 0) * MIN_SHARE));
}

/** Warum der Trupp auf diesem Platz nicht geteilt werden kann, sonst null. */
export function splitBlock(g: Game, at: number): string | null {
  const s = army(g)[at];
  if (closed(g) || !s) return "Teilen geht nur außerhalb des Kampfes.";
  if (s.count < 2) return "Ein einzelner Krieger lässt sich nicht teilen.";
  if (s.count < 2 * minPart(g, at)) return `Zu klein zum Teilen: Jeder Teil braucht mindestens ein Viertel dieser Truppe im Heer, hier ${minPart(g, at)}.`;
  if (army(g).length >= MAX_TROOPS) return `Mehr als ${MAX_TROOPS} Trupps führt dein Held nicht. Lege erst zwei zusammen.`;
  return null;
}

/** Teilt `n` Krieger ab. Der neue Trupp steht direkt hinter dem alten und behält Erfahrung und Ausbildung. */
export function splitTroop(g: Game, at: number, n: number): Game {
  const s = army(g)[at];
  if (splitBlock(g, at) || !Number.isInteger(n) || n < minPart(g, at) || s.count - n < minPart(g, at)) return g;
  return withArmy(g, army(g).flatMap((o, i) => (i === at ? [{ ...o, count: o.count - n }, { ...o, count: n }] : [o])));
}

/** Plätze, mit denen sich der Trupp zusammenlegen lässt. */
export function mergeTargets(g: Game, at: number): number[] {
  const s = army(g)[at];
  return closed(g) || !s ? [] : army(g).flatMap((o, i) => (i !== at && o.count > 0 && sameTroop(o, s) ? [i] : []));
}

export const troopRank = (s: Stack): VetRank => s.rank ?? rankForXp(s.xp ?? 0);

/** Der Trupp, der beim Zusammenlegen entsteht. Erfahrung verteilt sich auf alle Köpfe, der Rang kann dadurch sinken. */
export function mergedTroop(into: Stack, from: Stack): Stack {
  const { xp, rank } = mergeStackXp(into.count, into.xp ?? 0, from.count, from.xp ?? 0);
  const evolution = into.evolution ?? from.evolution;
  return { ...into, count: into.count + from.count, ...(into.xp || from.xp ? { xp, rank } : {}), ...(evolution ? { evolution } : {}) };
}

/** Legt Trupp `from` zu Trupp `into`. */
export function mergeTroops(g: Game, from: number, into: number): Game {
  if (!mergeTargets(g, from).includes(into)) return g;
  const all = army(g);
  return withArmy(g, all.flatMap((o, i) => (i === from ? [] : [i === into ? mergedTroop(o, all[from]) : o])));
}
