import { MARKET_BASE_PRICE, type MarketGood, type ResKey } from "./content";
import type { Game, Mine, SupplyRoute, Town } from "./engine";
import { biomeAt } from "./worldMap";

/** Wie eine freie Stadt der Weltkarte zum Spieler steht. Ohne Eintrag gilt 0 und kein Vertrag. */
export interface CityTie {
  rep: number;
  pact?: boolean;
  gifts?: number;
  giftDay?: number;
}
/** Was Boten schon ausgerichtet haben. */
export interface EnvoyState {
  tributes?: number;
  /** Bis zu diesem Tag nimmt Calder nach einem Bruch kein Gold. */
  grudgeUntil?: number;
  rivalGifts?: number;
  rivalGiftDay?: number;
}

/** Ab hier gilt eine Stadt als gewogen: Vertrag ohne Gebühr, bessere Preise, Nebelwehr lässt sie in Ruhe. */
export const FRIENDLY = 25;
/** So viele Minen dürfen zugleich in eine andere Stadt liefern. */
export const MAX_CARAVANS = 4;
/** Ordnung am Tag in einer eigenen Stadt, die eine Karawane beliefert. */
export const CARAVAN_ORDER = 2;

export const tieOf = (g: Game, townId: number): CityTie => g.cityTies?.[townId] ?? { rep: 0 };

/** Die Ware, die eine freie Stadt am dringendsten braucht: im Eis und im Moor Holz, sonst Erz. */
export const wishOf = (g: Game, t: Town): MarketGood => {
  const land = biomeAt(g, t.x, t.y);
  return land === "frostmark" || land === "blutmoor" ? "wood" : "ore";
};

/** Gilt zwischen den beiden Kriegsherren ein Handelsabkommen? Dann ruhen ihre Waffen. */
export const rivalPact = (g: Game): boolean => {
  const d = g.tradeDiplomacy;
  return !g.coop && !!d?.tradePact && !d.embargoedBy[0] && !d.embargoedBy[1];
};

/** Darf eine Mine dieser Seite in diese Stadt liefern? Gold geht nur in eigene Städte. */
export function canDeliver(g: Game, side: 0 | 1, t: Town, good: ResKey): boolean {
  if (t.lordHold) return false;
  if (t.owner === side) return true;
  if (good === "gold" || g.coop) return false;
  return t.owner == null ? side === 0 && !!tieOf(g, t.id).pact : rivalPact(g);
}

/** Preis je Einheit, den eine fremde Stadt einer Karawane zahlt: mehr als der Markt, aber weniger, als dort ein Kauf kostet. */
export function caravanPrice(g: Game, t: Town, good: MarketGood): number {
  const free = t.owner == null;
  const rep = free ? tieOf(g, t.id).rep : (g.factionMemory?.rival?.attitude ?? 0);
  const share = 0.85 + (free && wishOf(g, t) === good ? 0.1 : 0) + (rep >= FRIENDLY ? 0.05 : 0);
  return Math.round(MARKET_BASE_PRICE[good] * (g.marketState?.priceIndex?.[good] ?? 1) * share);
}

/** Die fremde Stadt am Ende des Weges, sonst undefined. */
export function buyerOf(g: Game, route: SupplyRoute | undefined): Town | undefined {
  if (!route) return undefined;
  const t = g.towns.find((o) => o.id === route.townId);
  return t && t.owner !== route.owner ? t : undefined;
}

export const caravanMines = (g: Game, side: 0 | 1): Mine[] => g.mines.filter((m) => m.owner === side && !m.lordHold && m.caravanTo != null);

const rolls = (g: Game, side: 0 | 1, townId: number) =>
  (g.supplyRoutes ?? []).filter((r) => r.owner === side && r.townId === townId && r.status === "active" && g.mines.some((m) => m.x === r.mineX && m.y === r.mineY && m.caravanTo === townId));

/** Bekommt diese eigene Stadt heute Waren von einer umgeleiteten Mine? */
export const supplied = (g: Game, t: Town): boolean => t.owner != null && rolls(g, t.owner, t.id).length > 0;

/** Ansehen, das der Handel einer Stadt am Tag bringt: 1 je Weg, 2 für die Wunschware, höchstens 2. */
export function dailyRep(g: Game, t: Town): number {
  const wish = wishOf(g, t);
  const roads = (g.tradeRoutes ?? []).filter((r) => r.owner === 0 && r.toTownId === t.id && r.raidedDaysLeft === 0).length;
  return Math.min(2, roads + rolls(g, 0, t.id).reduce((n, r) => n + (r.resource === wish ? 2 : 1), 0));
}

export function shiftTie(g: Game, townId: number, by: number): void {
  const tie = tieOf(g, townId);
  g.cityTies = { ...g.cityTies, [townId]: { ...tie, rep: Math.max(-100, Math.min(100, tie.rep + by)) } };
}

/** Alle übrigen freien Städte hören davon. */
export function shiftOthers(g: Game, except: number, by: number): void {
  for (const t of g.towns) if (t.owner == null && t.id !== except) shiftTie(g, t.id, by);
}

export function tickTies(g: Game): void {
  for (const t of g.towns) {
    const up = t.owner == null && tieOf(g, t.id).pact ? dailyRep(g, t) : 0;
    if (up) shiftTie(g, t.id, up);
  }
}

/** Steht der Spieler vor jemandem, dem er sein Wort gab? Dann nennt der Satz den Grund, sonst null. */
export function wordGiven(g: Game, target: Town | "rival" | "lord"): string | null {
  const quit = "Kündige zuerst unter Reich, Diplomatie.";
  if (target === "lord") return g.turn === 0 && !g.coop && (g.truceUntilDay ?? 0) >= g.day ? `Bis Tag ${g.truceUntilDay} gilt ein Waffenstillstand mit ${g.lord?.name}. ${quit}` : null;
  if (target === "rival" || target.owner != null) return rivalPact(g) ? `Mit ${g.players[g.turn === 0 ? 1 : 0].name} gilt ein Handelsabkommen. ${quit}` : null;
  return tieOf(g, target.id).pact ? `Mit ${target.name} gilt ein Handelsvertrag. ${quit}` : null;
}

/** Dasselbe für ein Feld der Karte. `live`: Der Spieler sieht, wer dort steht. */
export function wordAt(g: Game, x: number, y: number, live: boolean): string | null {
  const here = (o: { x: number; y: number }) => o.x === x && o.y === y;
  if (live && !g.coop && here(g.players[g.turn === 0 ? 1 : 0].hero)) return wordGiven(g, "rival");
  if (live && g.lord?.alive && here(g.lord)) return wordGiven(g, "lord");
  const town = g.towns.find(here);
  return town && town.owner !== g.turn && !town.lordHold ? wordGiven(g, town) : null;
}
