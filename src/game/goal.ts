import { BUILDINGS, RES_LABEL, type BuildingId, type ResKey } from "./content";
import {
  battleOutlookPreview, buildPreview, canPay, effectiveRecruitCost, explored, getCampaignState, inSight, marchStep, nearestByMarch, nearTown, recruitDiscountOf, threatWord, townCanRecruitUnit, type Game,
} from "./engine";

export interface GoalHint {
  /** Siegbedingung der laufenden Partie, wie sie `checkWinner` prüft. */
  goal: string;
  /** Nächster sinnvoller Schritt, nur aus dem, was der Spieler schon sieht. */
  step: string;
  /** Feld auf der Karte, zu dem der Schritt führt. */
  at?: { x: number; y: number };
  /** Heutiges Marschziel, wenn der Held selbst zu `at` muss. */
  ride?: { x: number; y: number };
}

// Große Heere kosten je Lagebericht bis zu 45 ms: jedes Feld je Spielstand nur einmal rechnen.
const outlooks = new WeakMap<Game, Map<number, ReturnType<typeof battleOutlookPreview>>>();
export function outlookAt(state: Game, x: number, y: number) {
  const known = outlooks.get(state) ?? new Map<number, ReturnType<typeof battleOutlookPreview>>();
  outlooks.set(state, known);
  const key = y * state.w + x;
  if (!known.has(key)) known.set(key, battleOutlookPreview(state, x, y));
  return known.get(key) ?? null;
}

/** So viele Lager in der Nähe prüft der Zielhinweis höchstens. */
const CAMPS_TO_CHECK = 4;

export function goalHint(g: Game): GoalHint {
  const me = g.turn;
  const h = g.players[me].hero;
  const far = (m: { x: number; y: number }) => Math.max(Math.abs(m.x - h.x), Math.abs(m.y - h.y));
  const targets = g.towns.filter((t) => t.owner !== me).map((t) => t.name).join(" und ");
  const goal = g.coop ? "Besiegt gemeinsam Fürst Calder" : `Erobere die Festung ${targets}`;
  // Hält Calder eine eigene Festung, läuft die Verlustfrist: Das geht allem anderen vor.
  const lost = g.towns.find((t) => t.lordHold && (t.owner === me || g.coop));
  if (lost) {
    const left = g.coopCapitalCountdown?.daysLeft;
    const until = left == null ? "" : `: noch ${left} ${left === 1 ? "Tag" : "Tage"}, sonst ist der Feldzug verloren`;
    // Drinnen befreit der Held nichts: Erst das Hineinziehen zählt.
    const out = h.x === lost.x && h.y === lost.y ? `. ${h.mp >= 1 ? "Verlasse" : "Beende den Zug und verlasse"} sie dafür${h.mp >= 1 ? "" : " morgen"} und zieh wieder hinein` : "";
    return { goal, step: `Erobere ${lost.name} zurück${until}${out}`, at: { x: lost.x, y: lost.y } };
  }
  if (getCampaignState(g).pendingAct != null) return { goal, step: "Triff deine Wahl unter „Kampagne“" };

  if (!g.mines.some((m) => m.owner === me && !m.lordHold)) {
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
      // Der Wachturm bringt selbst keine Truppen, er erlaubt erst die Kaserne.
      const why = house === "watch" ? "danach die Kaserne für neue Truppen" : "das bringt neue Truppen";
      if (missing) return { goal, step: `Für neue Truppen fehlt in ${town.name} der Bau „${name}“${house === "watch" ? ", danach die Kaserne" : ""}. Sammle dafür noch ${missing}`, at };
      if (town.builtToday) return { goal, step: `Beende den Zug. Morgen kannst du in ${town.name} „${name}“ bauen, ${why}` };
      if (pv?.allowed) return { goal, step: `Baue in ${town.name} „${name}“, ${why}`, at };
    }
    const recruits = BUILDINGS.some(
      (b) => b.recruits && (town.pool[b.recruits] ?? 0) > 0 && townCanRecruitUnit(town, b.recruits) &&
        canPay(g.players[me].resources, effectiveRecruitCost(b.recruits, 1, recruitDiscountOf(town))),
    );
    if (recruits && nearTown(g, town)) return { goal, step: `Wirb in ${town.name} neue Truppen an`, at };
    const ride = recruits ? marchStep(g, town.x, town.y) : null;
    if (ride) {
      return ride.x === h.x && ride.y === h.y
        ? { goal, step: `Beende den Zug. Morgen reitest du weiter nach ${town.name}, dort warten neue Truppen`, at }
        : { goal, step: `Reite nach ${town.name} zurück, dort warten neue Truppen`, at, ride };
    }
    if (BUILDINGS.some((b) => canBuild(b.id)?.allowed)) return { goal, step: `Baue in ${town.name}, heute ist noch ein Bau möglich`, at };
  }
  // Das nächste sichtbare Lager, das dieses Heer nach den Probekämpfen hinter `threatWord` sicher schlägt.
  // In Reichweite zählt der Lagebericht, damit Ziel und Kartenhinweis dasselbe sagen.
  const word = (m: Game["monsters"][number]) => threatWord(m.army, h.army, outlookAt(g, m.x, m.y));
  const beatable = (w: string) => w === "leicht" || w === "fordernd";
  let open = g.monsters.filter((m) => inSight(g, m.x, m.y) && beatable(threatWord(m.army, h.army)));
  let camp = nearestByMarch(g, open);
  for (let i = 1; camp && !beatable(word(camp)); i++) {
    const tooStrong = camp;
    open = open.filter((m) => m !== tooStrong);
    camp = i < CAMPS_TO_CHECK ? nearestByMarch(g, open) : null;
  }
  if (camp) return { goal, step: `Besiege „${camp.name}“ (${word(camp)}), das bringt Erfahrung`, at: { x: camp.x, y: camp.y } };
  return { goal, step: g.coop ? "Erkundet die Karte, sucht schlagbare Gegner und stellt dann Calder" : `Erkunde die Karte und suche Gegner, die dein Heer schlagen kann. Danach zieh gegen ${targets}` };
}
