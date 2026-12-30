// Geführter Einstieg: nennt immer genau einen Handgriff, der heute geht, und verrät nichts aus dem Nebel.
import { FIRST_STEPS_LAST_DAY, firstSteps } from "../../src/game/firstSteps";
import { build, chooseCampaignBranch, closeTown, endTurn, explored, inSight, newGame, openTown, power, recruit, startGame, type Game } from "../../src/game/engine";

type Check = (name: string, ok: boolean, detail?: string) => void;

export default function (check: Check) {
  const solo = startGame(newGame(3, "foe", 84, "kronmark", { gameMode: "solo" }));
  const a = firstSteps(solo);
  const watch = closeTown(build(openTown(solo), "watch"));
  const b = firstSteps(watch);
  const mined = { ...watch, mines: watch.mines.map((m, i) => (i === 0 ? { ...m, owner: 0 as const } : m)) } as Game;
  const c = firstSteps(mined);
  const camp = c?.at && mined.monsters.find((m) => m.x === c.at!.x && m.y === c.at!.y);
  const fought = { ...mined, combatSeq: 1 } as Game;
  const d = firstSteps(fought);
  const day2 = { ...endTurn(fought), activeCrisisEvent: null } as Game;
  const e = firstSteps(day2);
  const chosen = chooseCampaignBranch(day2, 1, "iron_confiscation");
  const rich = { ...chosen, players: [{ ...chosen.players[0], resources: { gold: 9000, wood: 40, ore: 40, crystal: 9, gems: 9 } }, chosen.players[1]] } as Game;
  const f = firstSteps(rich);
  const housed = closeTown(build(openTown(rich), "barracks"));
  const h = firstSteps(housed);
  const unit = Object.keys(housed.towns[0].pool)[0] as Parameters<typeof recruit>[1];
  const hired = closeTown(recruit(openTown(housed), unit, 1));
  const run = { a, b, c, d, e, f, h, last: firstSteps(hired) };
  check("Erste Schritte: Wachturm, Mine, schwaches Lager, Zugende, Charta, Kaserne, Truppen, dann Schluss",
    a?.title.includes("Wachturm") === true && a.button === "town" && a.done === 0 && a.total === 7 &&
    b?.title.startsWith("Besetze eine Mine") === true && b.done === 1 && b.at != null && explored(watch, b.at.x, b.at.y) &&
    camp != null && inSight(mined, camp!.x, camp!.y) && power(camp!.army) * 2 <= power(mined.players[0].hero.army) &&
    d?.button === "end" && e?.button === "quest" && f?.title.includes("Kaserne") === true && h?.title === "Wirb Truppen an" && hired.hired === true && run.last === null,
    JSON.stringify(run));

  const dark = { ...watch, seen: [watch.seen[0].map(() => false), watch.seen[1]] } as Game;
  const tired = { ...watch, day: 3, players: [{ ...watch.players[0], hero: { ...watch.players[0].hero, mp: 0 } }, watch.players[1]], campaign: { ...chosen.campaign!, pendingAct: null } } as Game;
  check("Erste Schritte: Nebel bleibt Nebel, ohne Marsch heißt es Zug beenden, nicht zu zweit gegeneinander und nicht ewig",
    firstSteps(dark)?.at == null && firstSteps(tired)?.button === "end" && firstSteps(tired)?.at == null &&
    firstSteps({ ...solo, day: FIRST_STEPS_LAST_DAY + 1 } as Game) === null && firstSteps(startGame(newGame(3, "foe", 84, "kronmark", { gameMode: "hotseat" }))) === null &&
    firstSteps({ ...solo, towns: solo.towns.map((t) => (t.owner === 0 ? { ...t, lordHold: true } : t)) } as Game) === null,
    JSON.stringify({ dark: firstSteps(dark), tired: firstSteps(tired) }));
}
