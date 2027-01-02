import { BUILDINGS, TECH_TREE, type BuildingId, type ResKey, type TechId } from "./content";
import { canPay, cloneGame, getResearchState, missingText, pushLog, type Game, type Town } from "./engine";

/** Was ein Ausbau der Stadt bringt. Gelesen wird das nur über getTownEconomySummary, researchRateOf und wallMulOf. */
export interface BranchFx {
  growthPct?: number;
  recruitDiscountPct?: number;
  goldPerDay?: number;
  taxMul?: number;
  orderPerDay?: number;
  wood?: number;
  ore?: number;
  tradeYieldPct?: number;
  garrisonPct?: number;
  mana?: number;
  research?: number;
}

export interface TownBranch {
  name: string;
  blurb: string;
  needs: TechId;
  cost: Partial<Record<ResKey, number>>;
  fx: BranchFx;
}

/** Zweigpunkte: Ein stehendes Haus wächst in eine von zwei Richtungen, endgültig für diese Stadt. */
export const TOWN_BRANCHES: Partial<Record<BuildingId, readonly [TownBranch, TownBranch]>> = {
  barracks: [
    { name: "Wehrdorf", blurb: "+20 % Wochenwuchs aller Truppen in dieser Stadt.", needs: "war_drill", cost: { gold: 1500, wood: 8, ore: 4 }, fx: { growthPct: 20 } },
    { name: "Söldnerhof", blurb: "Anwerben kostet in dieser Stadt 12 % weniger.", needs: "eco_ledger", cost: { gold: 1500, ore: 8 }, fx: { recruitDiscountPct: 12 } },
  ],
  market: [
    { name: "Stapelhaus", blurb: "+200 Gold am Tag.", needs: "eco_ledger", cost: { gold: 2000, wood: 8 }, fx: { goldPerDay: 200 } },
    { name: "Fernkontor", blurb: "+2 Holz und +2 Erz am Tag. Handelsrouten dieser Stadt bringen 25 % mehr.", needs: "eco_roads", cost: { gold: 1800, wood: 10 }, fx: { wood: 2, ore: 2, tradeYieldPct: 25 } },
  ],
  citadel: [
    { name: "Bollwerk", blurb: "+40 % auf die Grundstärke der Wache, wenn Calder angreift. +4 Ordnung am Tag.", needs: "war_flank", cost: { gold: 2200, ore: 12 }, fx: { garrisonPct: 40, orderPerDay: 4 } },
    { name: "Residenz", blurb: "+25 % auf die Grundsteuer, +2 Ordnung am Tag.", needs: "eco_roads", cost: { gold: 2500, wood: 6, gems: 2 }, fx: { taxMul: 0.25, orderPerDay: 2 } },
  ],
  spire: [
    { name: "Sternwarte", blurb: "Forschung geht jeden Tag einen Schritt weiter. Zählt im Reich nur einmal.", needs: "ele_oils", cost: { gold: 2000, crystal: 4 }, fx: { research: 1 } },
    { name: "Quellhof", blurb: "+3 Mana am Tag für eigene Helden bis 6 Felder um die Stadt.", needs: "ele_conduct", cost: { gold: 1800, crystal: 3, gems: 1 }, fx: { mana: 3 } },
  ],
};

/** So lange sind die Bauleute mit einem Ausbau beschäftigt. */
export const BRANCH_DAYS = 3;

/** Summe aller fertigen Ausbauten einer Stadt. */
export function branchFx(town: Town | undefined): Required<BranchFx> {
  const sum: Required<BranchFx> = { growthPct: 0, recruitDiscountPct: 0, goldPerDay: 0, taxMul: 0, orderPerDay: 0, wood: 0, ore: 0, tradeYieldPct: 0, garrisonPct: 0, mana: 0, research: 0 };
  for (const [id, pick] of Object.entries(town?.branches ?? {}) as Array<[BuildingId, 0 | 1]>) {
    if (id === town?.growing) continue;
    const fx = TOWN_BRANCHES[id]?.[pick]?.fx ?? {};
    for (const k of Object.keys(fx) as Array<keyof BranchFx>) sum[k] += fx[k] ?? 0;
  }
  return sum;
}

/** Die Bauleute sind ab jetzt so viele Tage gebunden, heute zählt mit. */
export function bindCrew(g: Game, town: Town, days: number): void {
  town.builtToday = true;
  if (days > 1) town.crewUntil = g.day + days;
  else delete town.crewUntil;
}

/** Die Bauleute sind frei. Gibt den Ausbau zurück, der damit fertig ist. */
export function freeCrew(town: Town): TownBranch | null {
  const id = town.growing, pick = id ? town.branches?.[id] : undefined;
  town.builtToday = false;
  delete town.crewUntil;
  delete town.growing;
  return id && pick != null ? TOWN_BRANCHES[id]?.[pick] ?? null : null;
}

/** Die Stadt wechselt den Besitzer: Ein halbfertiger Ausbau ist verloren, der neue Herr wählt selbst. */
export function loseCrew(town: Town): void {
  if (town.growing && town.branches) delete town.branches[town.growing];
  freeCrew(town);
}

/** Warum heute nicht gebaut werden kann, sonst null. */
export function crewNote(g: Pick<Game, "day">, town: Town): string | null {
  if (!town.builtToday) return null;
  return (town.crewUntil ?? 0) > g.day ? `Die Bauleute haben bis Tag ${town.crewUntil} zu tun.` : "Heute steht schon ein Bau.";
}

/** Warum dieser Ausbau gerade nicht geht, sonst null. Knopf und Regel lesen dieselbe Antwort. */
export function branchBlock(g: Game, town: Town, id: BuildingId, pick: 0 | 1): string | null {
  const def = TOWN_BRANCHES[id]?.[pick];
  if (!def || g.mode !== "town" || g.winner != null || town.owner !== g.turn || town.lordHold || !town.buildings.includes(id)) return "Jetzt nicht.";
  if (town.branches?.[id] != null) return "Schon entschieden.";
  if (!getResearchState(g).completed.includes(def.needs)) return `Erst erforschen: ${TECH_TREE[def.needs].name}`;
  return crewNote(g, town) ?? missingText(g.players[g.turn].resources, def.cost);
}

/** Baut ein Haus in eine Richtung aus. */
export function chooseBranch(state: Game, id: BuildingId, pick: 0 | 1): Game {
  const at = state.towns.findIndex((t) => t.id === state.focusTown);
  const def = TOWN_BRANCHES[id]?.[pick];
  if (at < 0 || !def || branchBlock(state, state.towns[at], id, pick)) return state;
  const g = cloneGame(state);
  const town = g.towns[at];
  const bag = g.players[g.turn].resources;
  if (!canPay(bag, def.cost)) return state;
  for (const [k, n] of Object.entries(def.cost) as Array<[ResKey, number]>) bag[k] -= n;
  town.branches = { ...town.branches, [id]: pick };
  bindCrew(g, town, BRANCH_DAYS);
  town.growing = id;
  pushLog(g, `${town.name}: ${BUILDINGS.find((b) => b.id === id)?.name} wird zum ${def.name}, fertig an Tag ${town.crewUntil}.`);
  return g;
}

/** Welche Ausbauten eine Technik erlaubt, für das Forschungsfenster. */
export const branchesOf = (tech: TechId): string[] =>
  (Object.keys(TOWN_BRANCHES) as BuildingId[]).flatMap((id) => TOWN_BRANCHES[id]!.filter((b) => b.needs === tech).map((b) => `${b.name} (${BUILDINGS.find((h) => h.id === id)?.name})`));
