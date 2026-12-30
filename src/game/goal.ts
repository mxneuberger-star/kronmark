import { BUILDINGS, RES_LABEL } from "./content";
import { buildPreview, explored, getCampaignState, type Game } from "./engine";

export interface GoalHint {
  /** Siegbedingung der laufenden Partie, wie sie `checkWinner` prüft. */
  goal: string;
  /** Nächster sinnvoller Schritt, nur aus dem, was der Spieler schon sieht. */
  step: string;
  /** Feld auf der Karte, zu dem der Schritt führt. */
  at?: { x: number; y: number };
}

export function goalHint(g: Game): GoalHint {
  const me = g.turn;
  const targets = g.towns.filter((t) => t.owner !== me || t.lordHold).map((t) => t.name).join(" und ");
  const goal = g.coop ? "Besiegt gemeinsam Fürst Calder" : `Erobere ${targets} und halte beide Festungen`;
  if (getCampaignState(g).pendingAct != null) return { goal, step: "Triff deine Wahl unter „Kampagne“" };

  if (!g.mines.some((m) => m.owner === me && !m.lordHold)) {
    const h = g.players[me].hero;
    const far = (m: { x: number; y: number }) => Math.max(Math.abs(m.x - h.x), Math.abs(m.y - h.y));
    const mine = g.mines.filter((m) => m.owner == null && explored(g, m.x, m.y)).sort((a, b) => far(a) - far(b))[0];
    return mine
      ? { goal, step: `Besetze die nächste Mine (${RES_LABEL[mine.resource]})`, at: { x: mine.x, y: mine.y } }
      : { goal, step: "Erkunde den Nebel und suche eine Mine" };
  }
  const town = g.towns.find(
    (t) => t.owner === me && !t.lordHold && !t.builtToday &&
      BUILDINGS.some((b) => buildPreview({ ...g, mode: "town", focusTown: t.id }, b.id)?.allowed),
  );
  if (town) return { goal, step: `Baue in ${town.name}, heute ist noch ein Bau möglich`, at: { x: town.x, y: town.y } };
  return { goal, step: g.coop ? "Stärkt eure Heere und stellt Calder" : "Stärke dein Heer mit Truppen aus der Stadt und zieh gegen den Gegner" };
}
