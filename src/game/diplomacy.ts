import { RES_LABEL, RES_KEYS, type ResKey } from "./content";
import { caravanYield, cloneGame, dropBrokenTrade, ensurePact, explored, getFactionMemory, pushLog, recordFactionMemory, welcomeTown, type Game, type Mine, type Town } from "./engine";
import { canSplitUp } from "./parties";
import { canDeliver, caravanMines, FRIENDLY, MAX_CARAVANS, rivalPact, shiftOthers, shiftTie, tieOf, wishOf } from "./ties";
import { heldCities, WORLD_CITIES } from "./worldMap";

/** So viele Tage liegen mindestens zwischen zwei Geschenken an denselben Empfänger. */
const GIFT_DAYS = 4;
const CITY_GIFT_REP = 8;
const PACT_GOLD = 500;
const RIVAL_PACT_GOLD = 600;
/** Ab diesem Ansehen tritt eine Stadt dem Reich bei. */
export const JOIN_REP = 60;
const SUSPICIOUS = -15;

type Cost = Partial<Record<ResKey, number>>;
/** Ein Angebot, wie es der Knopf zeigt und die Regel ausführt. `no` nennt den Grund, warum es gerade nicht geht. */
export interface Offer {
  id: "gift" | "pact" | "join" | "quit";
  cost: Cost;
  gain: string;
  no: string | null;
}

export const costText = (c: Cost): string => RES_KEYS.filter((k) => c[k]).map((k) => `${c[k]} ${RES_LABEL[k]}`).join(", ");

const solo = (g: Game) => canSplitUp(g) && g.turn === 0;
const short = (g: Game, c: Cost): string | null => {
  const have = g.players[g.turn].resources;
  const miss = RES_KEYS.filter((k) => (c[k] ?? 0) > have[k]).map((k) => `${c[k]! - have[k]} ${RES_LABEL[k]}`);
  return miss.length ? `Dir fehlen ${miss.join(", ")}` : null;
};
const wait = (g: Game, last: number | undefined): string | null => (last != null && g.day < last + GIFT_DAYS ? `Nächstes Geschenk ab Tag ${last + GIFT_DAYS}` : null);
const pay = (g: Game, c: Cost) => { for (const k of RES_KEYS) g.players[g.turn].resources[k] -= c[k] ?? 0; };

/** Freie Städte, mit denen der Spieler reden kann. Unentdeckte zählen nur. */
export function freeCities(g: Game): { known: Town[]; hidden: number } {
  const free = solo(g) ? g.towns.filter((t) => t.owner == null && !t.lordHold) : [];
  const known = free.filter((t) => explored(g, t.x, t.y));
  return { known, hidden: free.length - known.length };
}

export function cityOffers(g: Game, t: Town): Offer[] {
  const tie = tieOf(g, t.id);
  const gift: Cost = { [wishOf(g, t)]: 4 + (tie.gifts ?? 0) };
  const list: Offer[] = [{ id: "gift", cost: gift, gain: `Ansehen +${CITY_GIFT_REP}`, no: tie.rep >= 100 ? "Mehr Ansehen geht nicht" : (wait(g, tie.giftDay) ?? short(g, gift)) }];
  if (!tie.pact) {
    const fee: Cost = tie.rep >= FRIENDLY ? {} : { gold: PACT_GOLD };
    list.push({ id: "pact", cost: fee, gain: "Karawanen und Handelsrouten in diese Stadt", no: tie.rep <= SUSPICIOUS ? `Erst ab Ansehen ${SUSPICIOUS + 1}` : short(g, fee) });
    return list;
  }
  const rank = WORLD_CITIES.find(([name]) => name === t.name)?.[4] ?? 1;
  const price: Cost = { gold: 1500 + 1000 * rank + 500 * Math.max(0, heldCities(g, 0).length - 1) };
  list.push({ id: "join", cost: price, gain: "Die Stadt gehört dir, ein Drittel der Besatzung bleibt", no: tie.rep < JOIN_REP ? `Erst ab Ansehen ${JOIN_REP}` : short(g, price) });
  list.push({ id: "quit", cost: {}, gain: "Ansehen −30, bei allen anderen Städten −10", no: null });
  return list;
}

export function rivalOffers(g: Game): Offer[] {
  if (!solo(g)) return [];
  const rep = getFactionMemory(g).rival.attitude, n = g.envoy?.rivalGifts ?? 0;
  const gift: Cost = { gold: 400 + 200 * n };
  const list: Offer[] = [{ id: "gift", cost: gift, gain: "Ansehen +10", no: rep >= 100 ? "Mehr Ansehen geht nicht" : (wait(g, g.envoy?.rivalGiftDay) ?? short(g, gift)) }];
  if (rivalPact(g)) list.push({ id: "quit", cost: {}, gain: "Ansehen −40, bei freien Städten −10. Danach kannst du angreifen", no: null });
  else {
    const fee: Cost = rep >= FRIENDLY ? {} : { gold: RIVAL_PACT_GOLD };
    list.push({ id: "pact", cost: fee, gain: "Karawanen und Handelsrouten zum Gegner. Kein Angriff, bis du kündigst", no: rep <= SUSPICIOUS ? `Erst ab Ansehen ${SUSPICIOUS + 1}` : short(g, fee) });
  }
  return list;
}

/** Schickt einen Boten. Gilt das Angebot gerade nicht, bleibt alles, wie es ist. */
export function sendEnvoy(state: Game, to: "rival" | number, id: Offer["id"]): Game {
  const city0 = to === "rival" ? undefined : freeCities(state).known.find((t) => t.id === to);
  const offer = (to === "rival" ? rivalOffers(state) : city0 ? cityOffers(state, city0) : []).find((o) => o.id === id);
  if (!offer || offer.no || state.winner != null || (state.mode !== "map" && state.mode !== "town")) return state;
  const g = cloneGame(state);
  pay(g, offer.cost);
  if (to === "rival") {
    const foe = g.players[1];
    if (id === "gift") {
      foe.resources.gold += offer.cost.gold!;
      g.envoy = { ...g.envoy, rivalGifts: (g.envoy?.rivalGifts ?? 0) + 1, rivalGiftDay: g.day };
      recordFactionMemory(g, "rival", "gift");
      pushLog(g, `Dein Bote bringt ${foe.name} ${offer.cost.gold} Gold.`);
    } else if (id === "pact") {
      ensurePact(g, true);
      recordFactionMemory(g, "rival", "trade_pact");
      pushLog(g, `Handelsabkommen mit ${foe.name} geschlossen. Die Waffen ruhen, bis du kündigst.`);
    } else {
      ensurePact(g, false);
      recordFactionMemory(g, "rival", "treaty_broken");
      shiftOthers(g, -1, -10);
      dropBrokenTrade(g);
      pushLog(g, `Du kündigst ${foe.name} das Handelsabkommen.`);
    }
    return g;
  }
  const t = g.towns.find((o) => o.id === to)!;
  const tie = tieOf(g, t.id);
  if (id === "gift") {
    g.cityTies = { ...g.cityTies, [t.id]: { ...tie, gifts: (tie.gifts ?? 0) + 1, giftDay: g.day } };
    shiftTie(g, t.id, CITY_GIFT_REP);
    pushLog(g, `${t.name} dankt dir für ${costText(offer.cost)}.`);
  } else if (id === "pact") {
    g.cityTies = { ...g.cityTies, [t.id]: { ...tie, pact: true } };
    pushLog(g, `Handelsvertrag mit ${t.name} geschlossen.`);
  } else if (id === "quit") {
    g.cityTies = { ...g.cityTies, [t.id]: { ...tie, pact: false } };
    shiftTie(g, t.id, -30);
    shiftOthers(g, t.id, -10);
    dropBrokenTrade(g);
    pushLog(g, `Du kündigst den Vertrag mit ${t.name}.`);
  } else {
    t.garrison = (t.garrison ?? []).map((s) => ({ ...s, count: Math.floor(s.count / 3) })).filter((s) => s.count > 0);
    welcomeTown(g, t);
    pushLog(g, `${t.name} öffnet dir die Tore und hisst dein Banner.`);
  }
  return g;
}

export interface CaravanChoice {
  town: Town;
  res: number;
  gold: number;
  /** Entfernung in Feldern, Luftlinie. */
  far: number;
  own: boolean;
}

/** Alle Ziele, die eine Mine beliefern darf, das nächste eigene zuerst. */
export function caravanChoices(g: Game, mine: Mine): CaravanChoice[] {
  return g.towns.filter((t) => canDeliver(g, g.turn, t, mine.resource))
    .map((town) => ({ town, ...caravanYield(g, mine, town), far: Math.abs(town.x - mine.x) + Math.abs(town.y - mine.y), own: town.owner === g.turn }))
    .sort((a, b) => Number(b.own) - Number(a.own) || a.far - b.far || a.town.id - b.town.id);
}

/** Ist das Kontingent an Karawanen erschöpft? Eine schon umgeleitete Mine darf ihr Ziel immer wechseln. */
export const caravanFull = (g: Game, mine: Mine): boolean => mine.caravanTo == null && caravanMines(g, g.turn).length >= MAX_CARAVANS;

