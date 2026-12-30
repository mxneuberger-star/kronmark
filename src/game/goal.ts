import { BUILDINGS, RES_LABEL, type BuildingId, type ResKey } from "./content";
import {
  buildPreview, canPay, effectiveRecruitCost, explored, getCampaignState, nearTown, recruitDiscountOf, townCanRecruitUnit, type Game,
} from "./engine";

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
  const targets = g.towns.filter((t) => t.owner !== me).map((t) => t.name).join(" und ");
  const goal = g.coop ? "Besiegt gemeinsam Fürst Calder" : `Erobere die Festung ${targets}`;
  // Hält Calder eine eigene Festung, läuft die Verlustfrist: Das geht allem anderen vor.
  const lost = g.towns.find((t) => t.lordHold && (t.owner === me || g.coop));
  if (lost) {
    const left = g.coopCapitalCountdown?.daysLeft;
    const until = left == null ? "" : `: noch ${left} ${left === 1 ? "Tag" : "Tage"}, sonst ist der Feldzug verloren`;
    return { goal, step: `Erobere ${lost.name} zurück${until}`, at: { x: lost.x, y: lost.y } };
  }
  if (getCampaignState(g).pendingAct != null) return { goal, step: "Triff deine Wahl unter „Kampagne“" };

  if (!g.mines.some((m) => m.owner === me && !m.lordHold)) {
    const h = g.players[me].hero;
    const far = (m: { x: number; y: number }) => Math.max(Math.abs(m.x - h.x), Math.abs(m.y - h.y));
    const mine = g.mines.filter((m) => m.owner == null && explored(g, m.x, m.y)).sort((a, b) => far(a) - far(b))[0];
    return mine
      ? { goal, step: `Besetze die nächste Mine (${RES_LABEL[mine.resource]})`, at: { x: mine.x, y: mine.y } }
      : { goal, step: "Erkunde den Nebel und suche eine Mine" };
  }
  // Nur Schritte nennen, die jetzt wirklich gehen: erst der Bau, der Truppen bringt, dann die Truppen, dann der Marsch.
  for (const town of g.towns.filter((t) => t.owner === me && !t.lordHold)) {
    const at = { x: town.x, y: town.y };
    const inTown: Game = { ...g, mode: "town", focusTown: town.id };
    const canBuild = (id: BuildingId) => buildPreview(inTown, id);
    const house = (["watch", "barracks"] as const).find((id) => !town.buildings.includes(id));
    if (house) {
      const pv = canBuild(house);
      const name = pv?.buildingName ?? "";
      const missing = Object.entries(pv?.missingResources ?? {}).map(([k, v]) => `${v} ${RES_LABEL[k as ResKey]}`).join(" und ");
      if (missing) return { goal, step: `Für neue Truppen fehlt in ${town.name} der Bau „${name}“. Sammle dafür noch ${missing}`, at };
      if (town.builtToday) return { goal, step: `Beende den Zug. Morgen kannst du in ${town.name} „${name}“ bauen, das bringt neue Truppen` };
      if (pv?.allowed) return { goal, step: `Baue in ${town.name} „${name}“, das bringt neue Truppen`, at };
    }
    const recruits = BUILDINGS.some(
      (b) => b.recruits && (town.pool[b.recruits] ?? 0) > 0 && townCanRecruitUnit(town, b.recruits) &&
        canPay(g.players[me].resources, effectiveRecruitCost(b.recruits, 1, recruitDiscountOf(town))),
    );
    if (recruits) return { goal, step: nearTown(g, town) ? `Wirb in ${town.name} neue Truppen an` : `Reite nach ${town.name} zurück, dort warten neue Truppen`, at };
    if (BUILDINGS.some((b) => canBuild(b.id)?.allowed)) return { goal, step: `Baue in ${town.name}, heute ist noch ein Bau möglich`, at };
  }
  return { goal, step: g.coop ? "Besiegt Lager, sammelt Erfahrung und stellt Calder" : `Besiege Lager, sammle Erfahrung und zieh dann gegen ${targets}` };
}
