import { BUILDINGS, RES_LABEL } from "./content";
import {
  buildPreview, canPay, effectiveRecruitCost, explored, getCampaignState, inSight, nearTown, power, recruitDiscountOf, townCanRecruitUnit, type Game,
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
  button?: StepButton;
}

/** Danach übernimmt der allgemeine Zielhinweis. */
export const FIRST_STEPS_LAST_DAY = 10;
/** Ein Lager gilt als guter erster Kampf, wenn es höchstens halb so stark ist wie das eigene Heer. */
export const FIRST_FIGHT_MAX_RATIO = 0.5;

type Open = Omit<FirstStep, "done" | "total">;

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
  const near = <T extends { x: number; y: number }>(list: T[]) => [...list].sort((a, b) => far(a) - far(b))[0];
  const can = (id: (typeof town.buildings)[number]) => Boolean(buildPreview({ ...g, mode: "town", focusTown: town.id }, id)?.allowed);
  const marching = h.mp >= 1;

  const buildStep = (id: "watch" | "barracks", why: string): Open | null => {
    if (!can(id)) return null;
    const name = BUILDINGS.find((b) => b.id === id)?.name ?? id;
    return { title: `Baue „${name}“`, how: `Klick unten rechts auf „Stadt“ und wähle unter „Bauen“ den Bau „${name}“. ${why}`, button: "town" };
  };

  const steps: Array<[done: boolean, open: () => Open | null]> = [
    [has("watch"), () => buildStep("watch", "Er ist die Voraussetzung für Truppen. Jede Stadt baut einmal am Tag.")],
    [g.mines.some((m) => m.owner === 0 && !m.lordHold), () => {
      const m = marching ? near(g.mines.filter((x) => x.owner == null && !x.lordHold && explored(g, x.x, x.y))) : undefined;
      return m ? { title: `Besetze eine Mine (${RES_LABEL[m.resource]})`, how: `Klick auf die Mine, dann reitet ${h.name} hin. Sie bringt dir jeden Tag ${m.yield} ${RES_LABEL[m.resource]}.`, at: { x: m.x, y: m.y } } : null;
    }],
    [(g.combatSeq ?? 0) > 0, () => {
      const mine = power(h.army);
      const camp = marching ? near(g.monsters.filter((x) => explored(g, x.x, x.y) && inSight(g, x.x, x.y) && power(x.army) <= mine * FIRST_FIGHT_MAX_RATIO)) : undefined;
      return camp ? { title: `Besiege ein schwaches Lager: ${camp.name}`, how: `Macht ${power(camp.army)} gegen deine ${mine}. Klick auf das Lager, um anzugreifen. Ein Sieg bringt Erfahrung.`, at: { x: camp.x, y: camp.y } } : null;
    }],
    [g.day > 1, () => ({ title: "Beende den Zug", how: "Am nächsten Tag kommt neues Einkommen, dein Held kann wieder marschieren und die Stadt wieder bauen.", button: "end" })],
    [getCampaignState(g).pendingAct == null, () => ({ title: "Entscheide über die Asche-Charta", how: "Klick unten rechts auf „Kampagne“. Beide Wege haben Vorteile, und die Mark erinnert sich an deine Wahl.", button: "quest" })],
    [has("barracks") || has("range"), () => buildStep("barracks", "Danach kannst du in der Stadt Truppen anwerben.")],
    [g.hired === true, () => {
      const t = own.find((x) => BUILDINGS.some((b) => b.recruits && (x.pool[b.recruits] ?? 0) > 0 && townCanRecruitUnit(x, b.recruits) &&
        canPay(me.resources, effectiveRecruitCost(b.recruits, 1, recruitDiscountOf(x)))));
      if (!t) return null;
      if (nearTown(g, t)) return { title: "Wirb Truppen an", how: "Klick auf „Stadt“ und dort auf „Truppen“. Neue Rekruten kommen jede Woche nach.", button: "town" };
      return marching ? { title: `Reite nach ${t.name} zurück`, how: "Truppen anwerben geht nur, wenn dein Held an der Stadt steht.", at: { x: t.x, y: t.y } } : null;
    }],
  ];

  const total = steps.length, done = steps.filter(([d]) => d).length;
  if (done === total) return null;
  for (const [d, open] of steps) {
    const step = d ? null : open();
    if (step) return { done, total, ...step };
  }
  return {
    done, total, title: "Beende den Zug", button: "end",
    how: marching ? "Für den nächsten Schritt fehlen noch Gold oder Rohstoffe. Morgen kommt neues Einkommen, bis dahin lohnt sich Erkunden." : `${h.name} ist heute genug marschiert. Morgen geht es weiter.`,
  };
}
