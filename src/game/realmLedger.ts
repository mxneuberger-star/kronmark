import {
  courtLevy, currentWeekEvent, getFactionMemory, getFactionTradeBonusPct, getSupplyNetworkSummary, goldBonusOf, HERO_SPECS, incomeOf, stanceForAttitude,
  type Game, type IncomeEntry, type IncomeSource,
} from "./engine";
import { buyerOf, rivalPact } from "./ties";
import { BUILDINGS, DIPLOMACY_STANCE_LABELS_DE, MEMORY_REASON_SPEC, RES_KEYS, RES_LABEL, SKILLS, type DiplomacyStance, type ResKey } from "./content";

export interface LedgerRow {
  label: string;
  /** Wofür genau, in einem kurzen Satz. */
  why?: string;
  amount: Partial<Record<ResKey, number>>;
}

export interface RealmLedger {
  /** Der Tag, dessen Abrechnung hier steht: der nächste Morgen. */
  day: number;
  income: LedgerRow[];
  costs: LedgerRow[];
  /** Was blockierte und geplünderte Versorgungswege heute zurückhalten. */
  lost: LedgerRow | null;
  /** Summe aller Posten. */
  net: Record<ResKey, number>;
  /** Vorrat am nächsten Morgen, nie unter null. */
  after: Record<ResKey, number>;
  /** Reicht das Gold am nächsten Morgen nicht für den Unterhalt? */
  broke: boolean;
}

type Source = IncomeSource | "week" | "court";
const silo = BUILDINGS.find((b) => b.id === "silo")!.name;
const NAMES: Record<Source, [label: string, why?: string]> = {
  mine: ["Minen"],
  mine_bonus: ["Minen mit ausgebautem Weg", "Zusatzgold durch den Marktplatz"],
  tax: ["Steuern"],
  district: ["Bauplätze"],
  works: ["Holzhof, Schmelze und Ernte"],
  silo: [silo],
  trade: ["Handelsrouten", "Lohn der Eskorten schon abgezogen"],
  caravan: ["Karawanen", "verkaufen, was deine Minen fördern"],
  estates: [`Fertigkeit „${SKILLS.estates.name}“`],
  gear: ["Ausrüstung des Helden"],
  province: ["Herrschaft über die Minen", "du hältst genug Minen der Mark"],
  spec: [`Spezialisierung „${HERO_SPECS.warlord.name}“`],
  council: ["Kronrat"],
  creed: ["Kronschatz", "Grundsatz deines Reichs"],
  tech: ["Forschung"],
  week: ["Erntewoche und Steuererlass"],
  upkeep: ["Unterhalt der Bauplätze"],
  army: ["Sold", "für Heere über Macht 120, ab Tag 15"],
  war: ["Kriegslast", "ab Tag 16, steigt jeden Tag um 16 Gold"],
  court: ["Hofhaltung", "zehrt an sehr großen Goldvorräten"],
};

/**
 * Was am nächsten Morgen hereinkommt und hinausgeht. Jeder Posten stammt aus derselben Rechnung wie beim Zugende (`incomeOf`).
 * Was danach auf der Karte geschieht, etwa ein Überfall, steht nicht darin.
 */
export function realmLedger(g: Game, side: 0 | 1): RealmLedger {
  const next: Game = { ...g, day: g.day + 1 };
  const book: (Omit<IncomeEntry, "what"> & { what: Source })[] = [];
  const net = incomeOf(next, side, book as IncomeEntry[]);
  const have = g.players[side].resources;
  const bonus = goldBonusOf(next, side, net.gold);
  if (bonus) book.push({ res: "gold", n: bonus, what: "week" });
  net.gold += bonus;
  const court = courtLevy(have.gold + net.gold, next.day);
  if (court) book.push({ res: "gold", n: -court, what: "court" });
  net.gold -= court;

  const rows = new Map<string, LedgerRow & { plus: boolean }>();
  const mines = g.mines.filter((m) => m.owner === side && !m.lordHold && !buyerOf(g, g.supplyRoutes?.find((r) => r.owner === side && r.mineX === m.x && r.mineY === m.y))).length;
  for (const e of book) {
    const plus = e.n > 0;
    const key = `${e.what} ${e.place ?? ""} ${plus}`;
    let row = rows.get(key);
    if (!row) {
      const [name, why] = NAMES[e.what];
      const label = e.what === "mine" ? `${mines} ${mines === 1 ? "Mine" : "Minen"}` : e.what === "week" ? weekLabel(next, side) : name;
      rows.set(key, (row = { label: e.place ? `${label} (${e.place})` : label, ...(why ? { why } : {}), amount: {}, plus }));
    }
    row.amount[e.res] = (row.amount[e.res] ?? 0) + e.n;
  }
  const size = (r: LedgerRow) => Math.abs(r.amount.gold ?? 0) + RES_KEYS.reduce((n, k) => n + (k === "gold" ? 0 : Math.abs(r.amount[k] ?? 0) * 200), 0);
  const pick = (plus: boolean) => [...rows.values()].filter((r) => r.plus === plus).sort((a, b) => size(b) - size(a)).map(({ plus: _, ...r }) => r);

  const net0 = getSupplyNetworkSummary(g, side);
  const held = Object.fromEntries(RES_KEYS.filter((k) => net0.lostYield[k] > 0).map((k) => [k, net0.lostYield[k]])) as Partial<Record<ResKey, number>>;
  const bad = net0.blockadedRoutes + net0.plunderedRoutes;
  return {
    day: next.day,
    income: pick(true),
    costs: pick(false),
    lost: Object.keys(held).length ? { label: bad === 1 ? "1 Weg ist gestört" : `${bad} Wege sind gestört`, why: "Vertreibe Gegner vom Weg zwischen Mine und Festung", amount: held } : null,
    net,
    after: Object.fromEntries(RES_KEYS.map((k) => [k, Math.max(0, have[k] + net[k])])) as Record<ResKey, number>,
    broke: have.gold + net.gold < 0,
  };
}

function weekLabel(g: Game, side: 0 | 1): string {
  const harvest = currentWeekEvent(g).id === "harvest", tax = g.players[side].decree === "tax";
  return harvest && tax ? "Erntewoche und Steuererlass" : harvest ? "Erntewoche (+25 %)" : "Steuererlass (+20 %)";
}

export const amountText = (a: Partial<Record<ResKey, number>>): string =>
  RES_KEYS.filter((k) => a[k]).map((k) => `${a[k]! > 0 ? "+" : "−"}${Math.abs(a[k]!)} ${RES_LABEL[k]}`).join(", ");

export interface PowerView {
  id: string;
  name: string;
  attitude: number;
  stance: DiplomacyStance;
  stanceName: string;
  /** Was gerade zwischen euch gilt. */
  now: string;
  /** Was die Haltung im Spiel bewirkt. */
  effect: string;
  /** Warum die Zahl so ist. Alle Posten zusammen ergeben `attitude`. */
  reasons: { text: string; delta: number }[];
}

/** So viele einzelne Ereignisse nennt die Übersicht, ältere stehen zusammengefasst darunter. */
const REASONS_SHOWN = 4;

function calderNow(g: Game): string {
  const lord = g.lord;
  if (!lord) return "Führt in dieser Partie kein Heer ins Feld";
  if (!lord.alive) return "Aus dem Spiel, er bedroht dich nicht mehr";
  if (g.coop) return "Im Krieg mit euch beiden";
  if (lord.stance === (g.turn === 0 ? "red" : "blue")) return "Kämpft auf deiner Seite";
  if (g.turn === 0 && g.truceUntilDay != null && g.day <= g.truceUntilDay) return `Waffenstillstand bis Tag ${g.truceUntilDay}`;
  return "Im Krieg mit dir";
}

function rivalNow(g: Game): string {
  if (g.coop) return "Dein Mitspieler, ihr kämpft gemeinsam";
  const dip = g.tradeDiplomacy;
  if (rivalPact(g)) return "Handelsabkommen, die Waffen ruhen";
  const trade = dip?.embargoedBy[0] || dip?.embargoedBy[1] ? "Handelsembargo" : dip?.tradePact ? "Handelsabkommen" : "kein Handelsabkommen";
  return `Kriegsgegner, ${trade}`;
}

/** Wie die Mächte zum Spieler stehen und warum. */
export function powerViews(g: Game): PowerView[] {
  return Object.values(getFactionMemory(g)).map((fm) => {
    const bonus = getFactionTradeBonusPct(g, "guild");
    const [now, effect] =
      fm.factionId === "calder" ? [calderNow(g), !g.lord?.alive ? "Die Zahl selbst ändert nichts an Preisen oder Kämpfen." : fm.attitude <= -50 ? "Er greift deinen Helden eher an als andere Ziele." : "Ab −50 greift er deinen Helden eher an als andere Ziele."]
      : fm.factionId === "rival" ? [rivalNow(g), !g.solo || g.coop ? "Die Zahl selbst ändert nichts an Preisen oder Kämpfen." : "Ab −14 ist ein Handelsabkommen möglich, ab +25 ohne Gebühr und mit besseren Preisen für deine Karawanen."]
      : fm.factionId === "guild" ? [bonus ? `Ausrüstung bei Karawanen ${Math.abs(bonus)} % ${bonus > 0 ? "günstiger" : "teurer"}` : "Karawanen verkaufen zum üblichen Preis", "Ab +25 wird Ausrüstung bei Karawanen 10 % günstiger, ab −15 teurer."]
      : ["Kein Bündnis, kein Streit", "Die Zahl selbst ändert nichts an Preisen oder Kämpfen."];
    const recent = fm.entries.slice(-REASONS_SHOWN).reverse();
    const reasons = recent.map((e) => ({ text: `Tag ${e.day}: ${MEMORY_REASON_SPEC[e.reason]?.label ?? e.reason}`, delta: e.delta }));
    const rest = fm.attitude - reasons.reduce((n, r) => n + r.delta, 0);
    if (rest) reasons.push({ text: fm.entries.length ? "Anfangshaltung, Älteres und was mit der Zeit verblasst" : "Anfangshaltung", delta: rest });
    const stance = stanceForAttitude(fm.attitude);
    return { id: fm.factionId, name: fm.factionId === "rival" && g.solo ? `${fm.name} (${g.towns.find((t) => t.id === 1)?.name})` : fm.name, attitude: fm.attitude, stance, stanceName: DIPLOMACY_STANCE_LABELS_DE[stance].name, now, effect, reasons };
  });
}
