import { cityOffers, JOIN_REP } from "./diplomacy";
import { tieOf, wordGiven } from "./ties";
import { heldCities, isWorld, WORLD_GOAL } from "./worldMap";
import { HIRE_GOLD } from "./marshal";
import { canSplitUp, partiesOf } from "./parties";
import { BUILDINGS, RES_LABEL, UNITS, type BuildingId, type ResKey } from "./content";
import {
  travelBlock,
  battleOutlookPreview, buildPreview, canPay, effectiveRecruitCost, explored, getCampaignState, inSight, marchStep, moveOf, nearestByMarch, nearTown, power, reachable, recruitDiscountOf, stormOutlook, threatWord, townCanRecruitUnit, upgradeCost, type Game,
} from "./engine";

export interface GoalHint {
  /** Siegbedingung der laufenden Partie, wie sie `checkWinner` prüft. */
  goal: string;
  /** Wo das Ziel liegt. Beide Festungen zeigt die Übersichtskarte von Anfang an, der Ort ist also kein Geheimnis. */
  goalAt?: { x: number; y: number };
  /** Nächster sinnvoller Schritt, nur aus dem, was der Spieler schon sieht. */
  step: string;
  /** Feld auf der Karte, zu dem der Schritt führt. */
  at?: { x: number; y: number };
  /** Heutiges Marschziel, wenn der Held selbst zu `at` muss. */
  ride?: { x: number; y: number };
  /** Marschziel ohne fertig gesuchten Weg, oft fern und halb im Nebel: Erst der Klick auf „Hinreiten“ sucht ihn (`approachStep`). */
  march?: { x: number; y: number };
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

const beatable = (w: string) => w === "leicht" || w === "fordernd";

/** Darüber lohnt keine Probeschlacht gegen die Festung. */
const STORM_MAX_RATIO = 2;
/** Nebelwehr mustert jede Woche nach, in den ersten Wochen rund die Hälfte dazu. */
const STORM_WEEK_GROWTH = 0.5;
/** Ab diesem Anteil der eigenen Macht lohnt der Rückweg zu neuen Rekruten. */
const RIDE_HOME_GAIN = 0.15;
/** In der ersten Woche gehört das Gold in Bauten und Rekruten, erst danach in Aufwertungen. */
const UPGRADE_AFTER_DAY = 7;

/** Reihenfolge, in der der Rat Bauten nennt: erst was Gold bringt, dann Truppen, dann der Rest. */
const BUILD_ORDER: readonly BuildingId[] = ["market", "range", "sawmill", "foundry", "stable", "citadel", "tavern", "silo", "spire"];

/** Grobe Reisezeit in Tagen, Umwege mit der Hälfte aufgeschlagen. */
export function marchDays(g: Game, to: { x: number; y: number }): number {
  const h = g.players[g.turn].hero;
  return Math.ceil(((Math.abs(h.x - to.x) + Math.abs(h.y - to.y)) * 1.5) / Math.max(1, moveOf(h)));
}

// Die Probeschlacht hängt an Heeren, Held und Minen, nicht an jedem Schritt: einmal rechnen reicht.
let storm = { key: "", ready: false };
/** Schlägt dieses Heer die Verteidiger, auch mit dem Nachschub, der bis zur Ankunft noch kommt? */
function canStorm(g: Game, town: Game["towns"][number]): boolean {
  const h = g.players[g.turn].hero, foe = g.players[g.turn === 0 ? 1 : 0].hero;
  const days = marchDays(g, town);
  const musters = Math.floor((g.day + days - 1) / 7) - Math.floor((g.day - 1) / 7);
  // Der gegnerische Held steht nur vor seiner eigenen Festung im Weg.
  const army = foe.x === town.x && foe.y === town.y ? foe.army : [];
  const ratio = power([...army, ...(town.garrison ?? [])]) / Math.max(1, power(h.army));
  if (ratio > STORM_MAX_RATIO) return false;
  const key = JSON.stringify([g.seed, g.mines.map((m) => [m.owner, m.lordHold]), g.lord?.army, h.army, h.attack, h.defense, h.level, h.worn, h.skills, h.bag.length, army, town.id, town.garrison, musters]);
  if (storm.key !== key) {
    const outlook = stormOutlook(g, town, 1 + STORM_WEEK_GROWTH * musters);
    // Bei offenem Ereignis oder Aufstieg gibt es keine Aussicht. Das heißt nicht „zu schwach“ und darf nicht hängen bleiben.
    if (!outlook) return false;
    storm = { key, ready: outlook.victor === "player" };
  }
  return storm.ready;
}

/** So viele Lager in der Nähe prüft der Zielhinweis höchstens. */
const CAMPS_TO_CHECK = 4;

export function goalHint(g: Game): GoalHint {
  const seat = g.coop ? undefined : nextCity(g);
  return { ...nextStep(g), ...(seat ? { goalAt: { x: seat.x, y: seat.y } } : {}) };
}

/** Die Stadt, die als Nächstes dran ist. Auf der Weltkarte erst die am schwächsten bewachte, und Nebelwehr, sobald nur noch sie zum Sieg fehlt. */
function nextCity(g: Game): Game["towns"][number] | undefined {
  if (!isWorld(g)) return g.towns.find((t) => t.owner !== g.turn);
  const open = g.towns.filter((t) => t.owner !== g.turn || t.lordHold);
  const seat = open.find((t) => t.id === 1);
  if (seat && heldCities(g, g.turn).length >= WORLD_GOAL - 1) return seat;
  // Wer unter Vertrag steht, wird nicht angegriffen.
  const free = open.filter((t) => t.id !== 1 && (t.lordHold || !tieOf(g, t.id).pact));
  const need = (t: (typeof open)[number]) => (t.lordHold ? 0 : power(t.garrison ?? [])) + marchDays(g, t) * 4;
  return free.sort((a, b) => need(a) - need(b) || a.id - b.id)[0] ?? open[0];
}

/** Reise zwischen zwei eigenen Städten, wenn sie den Ritt zum Ziel um mehr als einen Tag verkürzt. */
function shortcut(g: Game, goal: { x: number; y: number }) {
  const from = heldCities(g, g.turn).find((t) => nearTown(g, t));
  if (!from) return null;
  const inside: Game = { ...g, mode: "town", focusTown: from.id };
  const ride = (a: { x: number; y: number }) => Math.abs(a.x - goal.x) + Math.abs(a.y - goal.y);
  const to = heldCities(g, g.turn).sort((a, b) => ride(a) - ride(b))[0];
  return to !== from && ride(from) - ride(to) > moveOf(g.players[g.turn].hero) && !travelBlock(inside, to.id) ? { from, to } : null;
}

function nextStep(g: Game): GoalHint {
  const me = g.turn;
  const h = g.players[me].hero;
  const far = (m: { x: number; y: number }) => Math.max(Math.abs(m.x - h.x), Math.abs(m.y - h.y));
  const rival = g.coop ? undefined : nextCity(g);
  const targets = rival?.name ?? "";
  const goal = g.coop ? "Besiegt gemeinsam Fürst Calder" : isWorld(g) ? `Halte ${WORLD_GOAL} Städte, darunter Nebelwehr (jetzt ${heldCities(g, me).length})` : `Erobere die Festung ${targets}`;
  // Solo melden die Späher Nebelwehrs Macht jede Woche, deshalb darf der Rat sie kennen. Gegen einen Menschen bleibt sie geheim.
  // Reicht die Zeit, geht der Sturm sogar der verlorenen Festung vor, erst recht, wenn der Rückweg länger ist: Mit Nebelwehr ist der Feldzug gewonnen.
  const march = rival && { x: rival.x, y: rival.y };
  const daysLeft = g.coopCapitalCountdown?.daysLeft ?? Infinity;
  const taken = g.towns.filter((t) => t.lordHold && (t.owner === me || g.coop));
  // Auf der Weltkarte eilt eine verlorene Stadt nur, wenn es die letzte war. Sonst kommt sie an die Reihe wie jede andere.
  const lost = isWorld(g) && daysLeft === Infinity ? taken.find((t) => t === rival) : taken[0];
  const ready = rival && g.solo ? (rival.lordHold ? rival !== lost : canStorm(g, rival)) : null;
  // Steht der Held in einer eigenen Stadt, spart die Reise in eine andere oft Tage.
  const hop = isWorld(g) && rival && (ready || lost) ? shortcut(g, lost ?? rival) : null;
  if (hop) return { goal, step: `Öffne „Stadt“, blättere zu ${hop.to.name} und hole dein Heer dorthin. Das spart Tage auf dem Weg gegen ${(lost ?? rival!).name}`, at: { x: hop.from.x, y: hop.from.y } };
  const ally = !isWorld(g) ? undefined : g.towns.find((t) => t.owner == null && tieOf(g, t.id).pact && tieOf(g, t.id).rep >= JOIN_REP);
  if (ally && cityOffers(g, ally).every((o) => o.id !== "join" || !o.no)) return { goal, step: `${ally.name} will sich dir anschließen: Nimm die Stadt unter „Reich“, Diplomatie auf`, at: { x: ally.x, y: ally.y } };
  const bound = rival && ready && !rival.lordHold ? wordGiven(g, rival) : null;
  if (bound) return { goal, step: `Dein Heer ist stark genug gegen ${rival!.name}. ${bound.replace(/\.$/, "")}`, at: march };
  if (rival && ready && (marchDays(g, rival) < daysLeft || (lost && marchDays(g, rival) <= marchDays(g, lost)))) {
    return h.mp >= 1
      ? { goal, step: `Dein Heer ist stark genug: Zieh gegen ${rival.name}`, at: march, march }
      : { goal, step: `Beende den Zug. Morgen ziehst du weiter gegen ${rival.name}, dein Heer ist stark genug`, at: march };
  }
  // Hält Calder eine eigene Festung, läuft die Verlustfrist: Das geht allem anderen vor.
  if (lost) {
    const left = g.coopCapitalCountdown?.daysLeft;
    const until = left == null ? "" : `: noch ${left} ${left === 1 ? "Tag" : "Tage"}, sonst ist der Feldzug verloren`;
    // Drinnen befreit der Held nichts: Erst das Hineinziehen zählt.
    const out = h.x === lost.x && h.y === lost.y ? `. ${h.mp >= 1 ? "Verlasse" : "Beende den Zug und verlasse"} sie dafür${h.mp >= 1 ? "" : " morgen"} und zieh wieder hinein` : "";
    const door = out && h.mp >= 1 ? reachable(g) : null;
    const exit = door && [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => ({ x: lost.x + dx, y: lost.y + dy }))
      .filter((p) => door.has(`${p.x},${p.y}`) && !g.monsters.some((m) => m.x === p.x && m.y === p.y) && !(g.lord?.alive && g.lord.x === p.x && g.lord.y === p.y))
      .sort((a, b) => door.get(`${a.x},${a.y}`)! - door.get(`${b.x},${b.y}`)!)[0];
    return { goal, step: `Erobere ${lost.name} zurück${until}${out}`, at: { x: lost.x, y: lost.y }, ...(exit ? { ride: exit } : out ? {} : { march: { x: lost.x, y: lost.y } }) };
  }
  if (getCampaignState(g).pendingAct != null) return { goal, step: "Triff deine Wahl unter „Kampagne“" };

  if (!g.mines.some((m) => m.owner === me && !m.lordHold)) {
    const mine = g.mines.filter((m) => m.owner == null && explored(g, m.x, m.y)).sort((a, b) => far(a) - far(b))[0];
    return mine
      ? { goal, step: `Besetze die nächste Mine (${RES_LABEL[mine.resource]})`, at: { x: mine.x, y: mine.y }, march: { x: mine.x, y: mine.y } }
      : { goal, step: "Erkunde den Nebel und suche eine Mine" };
  }
  // Steht Calder in Sicht und dieses Heer schlägt ihn, geht das vor: Sonst nimmt er die Festung, sobald der Held fort ist.
  const lord = g.lord?.alive && g.lord.stance !== "red" && inSight(g, g.lord.x, g.lord.y) ? g.lord : null;
  const duel = lord && g.solo && outlookAt(g, lord.x, lord.y);
  if (lord && duel && duel.victor === "player") return { goal, step: `Stelle ${lord.name} zur Schlacht (${threatWord(lord.army, h.army, duel)}), bevor er deine Festung angreift`, at: { x: lord.x, y: lord.y }, march: { x: lord.x, y: lord.y } };
  // Jede weitere Mine trägt das Heer: Mit einer allein wächst Nebelwehr schneller als der Spieler.
  /** Der Marsch ist für heute verbraucht: Das begonnene Ziel bleibt stehen, statt auf das nächste zu springen (P-35). */
  const rest = (what: string, at: { x: number; y: number }): GoalHint => ({ goal, step: `Beende den Zug. Morgen reitest du weiter ${what}`, at });
  const nextMine = (wait = false): GoalHint | null => {
    const mine = nearestByMarch(g, g.mines.filter((m) => (m.lordHold || m.owner == null || (!g.coop && m.owner !== me)) && explored(g, m.x, m.y)));
    const ride = mine && marchStep(g, mine.x, mine.y);
    if (!mine || !ride) return null;
    if (ride.x === h.x && ride.y === h.y) return wait ? rest(`zur Mine (${RES_LABEL[mine.resource]})`, { x: mine.x, y: mine.y }) : null;
    return { goal, step: `Besetze eine weitere Mine (${RES_LABEL[mine.resource]}), sie bringt jeden Tag ${mine.yield} ${RES_LABEL[mine.resource]}`, at: { x: mine.x, y: mine.y }, ride };
  };
  const plus = (hint: GoalHint, then: string): GoalHint => ({ ...hint, step: `${hint.step}. ${then}` });
  // Nur Schritte nennen, die jetzt wirklich gehen: erst der Bau, der Truppen bringt, dann die Truppen, dann der Marsch.
  for (const town of g.towns.filter((t) => t.owner === me && !t.lordHold)) {
    const at = { x: town.x, y: town.y };
    const inTown: Game = { ...g, mode: "town", focusTown: town.id };
    const canBuild = (id: BuildingId) => (id === "tavern" && !isWorld(g) ? null : buildPreview(inTown, id));
    const house = (["watch", "barracks"] as const).find((id) => !town.buildings.includes(id));
    if (house) {
      const pv = canBuild(house);
      const name = pv?.buildingName ?? "";
      const missing = Object.entries(pv?.missingResources ?? {}).map(([k, v]) => `${v} ${RES_LABEL[k as ResKey]}`).join(" und ");
      // Der Wachturm bringt selbst keine Truppen, er erlaubt erst die Kaserne.
      const why = house === "watch" ? "danach die Kaserne für neue Truppen" : "das bringt neue Truppen";
      // Bis der Bau geht, soll der Held nicht herumstehen.
      if (missing || town.builtToday) {
        const wait = missing
          ? `Für neue Truppen fehlt in ${town.name} der Bau „${name}“${house === "watch" ? ", danach die Kaserne" : ""}. Sammle dafür noch ${missing}`
          : `${(town.crewUntil ?? 0) > g.day + 1 ? `Ab Tag ${town.crewUntil}` : "Morgen"} kannst du in ${town.name} „${name}“ bauen, ${why}`;
        const mine = nextMine();
        if (mine) return plus(mine, wait);
        return missing ? { goal, step: wait, at } : { goal, step: `Beende den Zug. ${wait}` };
      }
      if (pv?.allowed) return { goal, step: `Baue in ${town.name} „${name}“, ${why}`, at };
    }
    /** Macht der Rekruten, die nach Abzug von `spent` noch zu bezahlen sind, je Truppe. */
    const recruits = (spent: Partial<Record<ResKey, number>> = {}) => BUILDINGS.flatMap((b) => {
      const purse = { ...g.players[me].resources };
      for (const [k, v] of Object.entries(spent) as Array<[ResKey, number]>) purse[k] -= v;
      let n = b.recruits && townCanRecruitUnit(town, b.recruits) ? Math.floor(town.pool[b.recruits] ?? 0) : 0;
      while (n > 0 && !canPay(purse, effectiveRecruitCost(b.recruits!, n, recruitDiscountOf(town)))) n--;
      return n > 0 ? [power([{ unitId: b.recruits!, count: n }])] : [];
    });
    const worth = (list: number[]) => Math.max(0, ...list) >= power(h.army) * RIDE_HOME_GAIN;
    const gain = recruits();
    // Bauen geht auch aus der Ferne und kostet keinen Marsch, also vor dem Ritt. Es darf aber nicht das Gold für lohnende Rekruten
    // wegnehmen: Sonst bricht der Held den Rückweg ab, sobald gebaut ist (P-35).
    const next = BUILD_ORDER.find((id) => { const pv = canBuild(id); return pv?.allowed && (!worth(gain) || worth(recruits(pv.effectiveCost))); });
    if (next) return { goal, step: `Baue in ${town.name} „${canBuild(next)?.buildingName}“, heute ist noch ein Bau möglich`, at };
    if (gain.length && nearTown(g, town)) return { goal, step: `Wirb in ${town.name} neue Truppen an`, at };
    // Liegt Gold herum, macht eine Aufwertung das Heer stärker, ohne auf die nächste Woche zu warten.
    const raw = g.day > UPGRADE_AFTER_DAY && nearTown(g, town) && h.army.find((s) => !s.upgraded && s.count > 0 && BUILDINGS.some((b) => b.recruits === s.unitId && town.buildings.includes(b.id)) && canPay(g.players[me].resources, upgradeCost(s.unitId, s.count)));
    if (raw) return { goal, step: `Werte in ${town.name} „${UNITS[raw.unitId].name}“ zur Elite auf (Stadt, „Truppen“), das macht dein Heer stärker`, at };
    // Auf der Weltkarte holt ein zweites Heer Minen, während das erste kämpft. Auf kleinen Karten braucht das eine Heer das Gold selbst. Erst wenn die Kasse es hergibt.
    if (isWorld(g) && canSplitUp(g) && town.buildings.includes("tavern") && partiesOf(g.players[me]).every((p) => p === h || p.troop) && g.players[me].resources.gold >= HIRE_GOLD[0]) return { goal, step: `Heuere in ${town.name} einen zweiten Helden an (Stadt, „Helden“), er kann Minen holen, während dein Heer kämpft`, at };
    // Für eine Handvoll Rekruten lohnt kein Rückweg: sonst pendelt der Held zwischen Stadt und Karte (P-35).
    const ride = worth(gain) ? marchStep(g, town.x, town.y) : null;
    if (ride) {
      return ride.x === h.x && ride.y === h.y
        ? { goal, step: `Beende den Zug. Morgen reitest du weiter nach ${town.name}, dort warten neue Truppen`, at }
        : { goal, step: `Reite nach ${town.name} zurück, dort warten neue Truppen`, at, ride };
    }
  }
  const mine = nextMine(true);
  if (mine) return mine;
  // Das nächste sichtbare Lager, das dieses Heer nach den Probekämpfen hinter `threatWord` sicher schlägt.
  // In Reichweite zählt der Lagebericht, damit Ziel und Kartenhinweis dasselbe sagen.
  const word = (m: Game["monsters"][number]) => threatWord(m.army, h.army, outlookAt(g, m.x, m.y));
  let open = g.monsters.filter((m) => inSight(g, m.x, m.y) && beatable(threatWord(m.army, h.army)));
  let camp = nearestByMarch(g, open);
  for (let i = 1; camp && !beatable(word(camp)); i++) {
    const tooStrong = camp;
    open = open.filter((m) => m !== tooStrong);
    camp = i < CAMPS_TO_CHECK ? nearestByMarch(g, open) : null;
  }
  const way = camp && marchStep(g, camp.x, camp.y);
  if (camp && way && way.x === h.x && way.y === h.y) return rest(`zu „${camp.name}“`, { x: camp.x, y: camp.y });
  if (camp) return { goal, step: `Besiege „${camp.name}“ (${word(camp)}), das bringt Erfahrung`, at: { x: camp.x, y: camp.y }, march: { x: camp.x, y: camp.y } };
  if (g.coop) return { goal, step: "Erkundet die Karte, sucht schlagbare Gegner und stellt dann Calder" };
  const still = ready === false ? `. Gegen ${targets} reicht dein Heer noch nicht` : `. Danach zieh gegen ${targets}`;
  // Solange die Festung im Nebel liegt, deckt der Ritt in ihre Richtung Neues auf. Ist sie in Sicht, hieße hinreiten angreifen.
  const scout = march && !explored(g, march.x, march.y) && h.mp >= 1;
  return { goal, step: `Erkunde die Karte und suche Minen und Gegner, die dein Heer schlagen kann${still}`, ...(scout ? { march } : {}) };
}
