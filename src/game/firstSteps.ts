import { BUILDINGS, RES_LABEL } from "./content";
import {
  buildPreview, canPay, effectiveRecruitCost, explored, getCampaignState, inSight, marchStep, nearTown, power, recruitDiscountOf, townCanRecruitUnit, type Game,
} from "./engine";

/** Knopf der Kartenleiste, der den Schritt auslöst. Er pulsiert, solange der Schritt dran ist. */
export type StepButton = "town" | "quest" | "end";

export interface FirstStep {
  done: number;
  total: number;
  title: string;
  /** Wo man klickt und was es bringt. */
  how: string;
  at?: { x: number; y: number };
  /** Heutiges Marschziel, falls `at` heute zu weit weg ist oder der Held an der Stadt gebraucht wird. */
  ride?: { x: number; y: number };
  button?: StepButton;
}

/** Danach übernimmt der allgemeine Zielhinweis. */
export const FIRST_STEPS_LAST_DAY = 10;
/** Ein Lager gilt als guter erster Kampf, wenn es höchstens halb so stark ist wie das eigene Heer. */
export const FIRST_FIGHT_MAX_RATIO = 0.5;

type Open = Omit<FirstStep, "done" | "total"> & { later?: boolean };

/**
 * Geführter Einstieg: sieben Handgriffe, aus dem Spielstand abgeleitet, in beliebiger Reihenfolge erfüllbar.
 * Gezeigt wird immer der erste offene Schritt, der heute geht. Nennt nur Felder, die der Spieler schon sieht.
 */
export function firstSteps(g: Game): FirstStep | null {
  if (!(g.solo || g.coop) || g.turn !== 0 || g.mode !== "map" || g.winner != null || g.day > FIRST_STEPS_LAST_DAY) return null;
  if (g.towns.some((t) => t.lordHold && (t.owner === 0 || g.coop))) return null;
  const me = g.players[0], h = me.hero;
  const own = g.towns.filter((t) => t.owner === 0);
  const town = own[0];
  if (!town) return null;
  const has = (id: (typeof town.buildings)[number]) => own.some((t) => t.buildings.includes(id));
  const far = (p: { x: number; y: number }) => Math.max(Math.abs(p.x - h.x), Math.abs(p.y - h.y));
  const can = (id: (typeof town.buildings)[number]) => Boolean(buildPreview({ ...g, mode: "town", focusTown: town.id }, id)?.allowed);
  /** Weg zum Ziel: heute erreichbar, ein Stück heute, erst ab morgen. Null heißt: kein Weg. */
  const way = (p: { x: number; y: number }) => {
    const ride = marchStep(g, p.x, p.y);
    if (!ride) return null;
    return { ride, today: ride.x === p.x && ride.y === p.y, stuck: ride.x === h.x && ride.y === h.y };
  };
  /** Nächstes Ziel aus der Liste, das überhaupt erreichbar ist. Heute Erreichbares geht vor. */
  const target = <T extends { x: number; y: number }>(list: T[]) => {
    const open = [...list].sort((a, b) => far(a) - far(b)).slice(0, 6).flatMap((p) => { const w = way(p); return w ? [{ p, ...w }] : []; });
    return open.find((o) => o.today) ?? open[0];
  };
  const tomorrow = (what: string): Open => ({ title: "Beende den Zug", how: `${what} ist heute zu weit weg. Morgen reitet ${h.name} weiter.`, button: "end", later: true });

  const buildStep = (id: "watch" | "barracks", why: string): Open | null => {
    if (!can(id)) return null;
    const name = BUILDINGS.find((b) => b.id === id)?.name ?? id;
    return { title: `Baue „${name}“`, how: `Öffne „Stadt“ und wähle unter „Bauen“ den Bau „${name}“. ${why}`, button: "town" };
  };

  const steps: Array<[done: boolean, open: () => Open | null]> = [
    [has("watch"), () => buildStep("watch", "Er ist die Voraussetzung für Truppen. Jede Stadt baut einmal am Tag.")],
    [g.mines.some((m) => m.owner === 0 && !m.lordHold), () => {
      const o = target(g.mines.filter((x) => x.owner == null && !x.lordHold && explored(g, x.x, x.y))), m = o?.p;
      if (!m) return null;
      if (o.stuck) return tomorrow("Die nächste Mine");
      if (!o.today) return { title: `Reite in Richtung der Mine (${RES_LABEL[m.resource]})`, how: `Sie ist weiter als ein Tagesmarsch entfernt. Wähle „Hinreiten“ und besetze sie an einem der nächsten Tage.`, at: { x: m.x, y: m.y }, ride: o.ride };
      return { title: `Besetze eine Mine (${RES_LABEL[m.resource]})`, how: `Wähle die Mine auf der Karte, dann reitet ${h.name} hin. Sie bringt dir jeden Tag ${m.yield} ${RES_LABEL[m.resource]}.`, at: { x: m.x, y: m.y } };
    }],
    [(g.combatSeq ?? 0) > 0, () => {
      const mine = power(h.army);
      const o = target(g.monsters.filter((x) => explored(g, x.x, x.y) && inSight(g, x.x, x.y) && power(x.army) <= mine * FIRST_FIGHT_MAX_RATIO)), camp = o?.p;
      if (!camp) return null;
      if (o.stuck) return tomorrow(`Das Lager „${camp.name}“`);
      if (!o.today) return { title: `Reite in Richtung des Lagers: ${camp.name}`, how: `Macht ${power(camp.army)} gegen deine ${mine}. Es ist weiter als ein Tagesmarsch entfernt.`, at: { x: camp.x, y: camp.y }, ride: o.ride };
      return { title: `Besiege ein schwaches Lager: ${camp.name}`, how: `Macht ${power(camp.army)} gegen deine ${mine}. Wähle das Lager auf der Karte, um anzugreifen. Ein Sieg bringt Erfahrung.`, at: { x: camp.x, y: camp.y } };
    }],
    [g.day > 1, () => ({ title: "Beende den Zug", how: "Am nächsten Tag kommt neues Einkommen, dein Held kann wieder marschieren und die Stadt wieder bauen.", button: "end" })],
    [getCampaignState(g).pendingAct == null, () => ({ title: "Entscheide über die Asche-Charta", how: "Öffne „Kampagne“. Beide Wege haben Vorteile, und die Mark erinnert sich an deine Wahl.", button: "quest" })],
    [has("barracks") || has("range"), () => buildStep("barracks", "Danach kannst du in der Stadt Truppen anwerben.")],
    [g.hired === true, () => {
      const t = own.find((x) => BUILDINGS.some((b) => b.recruits && (x.pool[b.recruits] ?? 0) > 0 && townCanRecruitUnit(x, b.recruits) &&
        canPay(me.resources, effectiveRecruitCost(b.recruits, 1, recruitDiscountOf(x)))));
      if (!t) return null;
      if (nearTown(g, t)) return { title: "Wirb Truppen an", how: "Öffne „Stadt“ und dort „Truppen“. Neue Rekruten kommen jede Woche nach.", button: "town" };
      const w = way(t);
      if (!w) return null;
      return w.stuck ? tomorrow(t.name) : { title: `Reite nach ${t.name} zurück`, how: "Truppen anwerben geht nur, wenn dein Held an der Stadt steht.", at: { x: t.x, y: t.y }, ride: w.ride };
    }],
  ];

  const total = steps.length, done = steps.filter(([d]) => d).length;
  if (done === total) return null;
  // „Morgen“ erst raten, wenn heute auch kein späterer Schritt mehr geht.
  let wait: Omit<Open, "later"> | null = null;
  for (const [d, open] of steps) {
    const step = d ? null : open();
    if (!step) continue;
    const { later, ...now } = step;
    if (!later) return { done, total, ...now };
    wait ??= now;
  }
  if (wait) return { done, total, ...wait };
  return {
    done, total, title: "Beende den Zug", button: "end",
    how: town.builtToday
      ? `${town.crewUntil ? `In ${town.name} haben die Bauleute bis Tag ${town.crewUntil} zu tun. Dann` : `${town.name} hat heute schon gebaut. Morgen`} geht es weiter, bis dahin lohnt sich Erkunden.`
      : "Heute ist für den nächsten Schritt nichts mehr zu tun. Morgen kommt neues Einkommen, bis dahin lohnt sich Erkunden.",
  };
}
