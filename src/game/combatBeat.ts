import type { Combatant } from "./engine";

export interface MoraleNews { idx: number; high: boolean }

/** Wer seit dem letzten Stand durch Moral einen Zug gewonnen oder verloren hat. Liest nur, was die Engine entschieden hat. */
export function moraleNews(prev: readonly Combatant[], next: readonly Combatant[], newRound = false): MoraleNews[] {
  const out: MoraleNews[] = [];
  next.forEach((u, idx) => {
    if (!u.moraleDone || u.count <= 0 || !prev[idx]) return;
    if (prev[idx].moraleDone && !newRound) return;
    out.push({ idx, high: !u.acted });
  });
  return out;
}

/** Zieht dieser Haufen gerade ein zweites Mal, weil die Moral gut ist? */
export const hasExtraTurn = (u: Combatant | undefined): boolean => Boolean(u && u.count > 0 && u.moraleDone && !u.acted);
