import { BUILDINGS } from "./content";
import type { Game, Hero, Player } from "./engine";

/**
 * Mehrere Heere je Spieler, nur im Solo-Feldzug. `player.hero` ist immer das Heer, das gerade geführt wird, die übrigen stehen in `player.reserve`.
 * So gelten Marsch, Kampf und Vorschau ohne zweite Fassung für jedes Heer. Alte Spielstände ohne `reserve` haben genau eines.
 */
export const partiesOf = (p: Player): Hero[] => (p.reserve?.length ? [p.hero, ...p.reserve] : [p.hero]);

/** Der Bannerherr: trägt, was Reich und Kronrat ihm geben, auch wenn gerade ein anderer geführt wird. */
export const chiefOf = (p: Player): Hero => partiesOf(p).find((h) => !h.pid) ?? p.hero;

/** Alle eigenen Heere in fester Reihenfolge, damit die Liste beim Wechseln nicht springt. */
export const rosterOf = (p: Player): Hero[] => partiesOf(p).sort((a, b) => (a.pid ?? 0) - (b.pid ?? 0));

export const canSplitUp = (g: Pick<Game, "solo" | "coop">): boolean => !!g.solo && !g.coop;

/** Setzt ein anderes Heer an die Spitze. Ändert den übergebenen Spieler. */
export function lead(p: Player, pid: number): void {
  const next = (p.reserve ?? []).find((h) => (h.pid ?? 0) === pid);
  if (!next) return;
  p.reserve = [...p.reserve!.filter((h) => h !== next), p.hero];
  p.hero = next;
}

/** Nimmt ein Heer aus dem Spiel. War es das geführte, übernimmt der Bannerherr. */
export function dropParty(p: Player, h: Hero): void {
  if (p.hero === h) lead(p, 0);
  p.reserve = (p.reserve ?? []).filter((o) => o !== h);
}

/** Bauten, die es in dieser Partie gibt. Die Gaststätte braucht mehrere Heere. */
export const buildingsIn = (g: Pick<Game, "solo" | "coop">) => BUILDINGS.filter((b) => b.id !== "tavern" || canSplitUp(g));
