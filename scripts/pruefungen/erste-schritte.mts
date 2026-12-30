// Geführter Einstieg: nennt immer genau einen Handgriff, der heute geht, und verrät nichts aus dem Nebel.
import { FIRST_STEPS_LAST_DAY, firstSteps } from "../../src/game/firstSteps";
import { build, chooseCampaignBranch, closeTown, endTurn, explored, inSight, newGame, openTown, power, recruit, startGame, tryMove, type Game } from "../../src/game/engine";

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

  // Vierzig Karten mit kurzem bis vollem Marsch: Ohne `ride` muss das Ziel heute erreicht werden, mit `ride` das genannte Feld davor.
  const missed: string[] = [];
  let hints = 0;
  for (let seed = 1; seed <= 40; seed++) {
    const s0 = startGame(newGame(seed, "foe", 84, "kronmark", { gameMode: "solo" }));
    for (const mp of [1, 3, 6, 10, 99]) for (const own of [false, true]) {
      const g = {
        ...s0, towns: s0.towns.map((t) => (t.owner === 0 ? { ...t, buildings: [...t.buildings, "watch"] } : t)), mines: s0.mines.map((m, i) => (own && i === 0 ? { ...m, owner: 0 } : m)),
        players: [{ ...s0.players[0], hero: { ...s0.players[0].hero, mp } }, s0.players[1]],
      } as Game;
      const s = firstSteps(g);
      if (!s?.at) continue;
      hints++;
      const to = s.ride ?? s.at, n = tryMove(g, to.x, to.y), h = n.players[0].hero;
      if (n.mode === "map" && (h.x !== to.x || h.y !== to.y)) missed.push(`Karte ${seed}, Marsch ${mp}: ${s.title}`);
    }
  }
  check("Erste Schritte: kein Ziel gilt als heute erreichbar, das es nicht ist", missed.length === 0 && hints > 300, JSON.stringify({ hints, missed: missed.slice(0, 5) }));

  // Tag 2, Marsch verbraucht, Kampagnenwahl offen: Die Wahl geht noch heute, also nicht „Beende den Zug“.
  const idle = Array.from({ length: 30 }, (_, i) => i + 1).filter((seed) => {
    const s0 = startGame(newGame(seed, "foe", 84, "kronmark", { gameMode: "solo" }));
    const g = { ...s0, day: 2, towns: s0.towns.map((t) => (t.owner === 0 ? { ...t, buildings: [...t.buildings, "watch"] } : t)), players: [{ ...s0.players[0], hero: { ...s0.players[0].hero, mp: 0 } }, s0.players[1]] } as Game;
    return firstSteps(g)?.button !== "quest";
  });
  check("Erste Schritte: Zugende erst, wenn heute wirklich nichts mehr geht", idle.length === 0, `Karten ${idle.join()}`);

  // Zwölf Karten, zehn Tage: wörtlich tun, was der Hinweis sagt. Jeder Ritt muss heute gelingen, kein Rat darf sich festfahren.
  const broken: string[] = [];
  let rides = 0, reached = 0;
  for (let seed = 1; seed <= 12; seed++) {
    let g = startGame(newGame(seed, "foe", 84, "kronmark", { gameMode: "solo" })), sameDay = 0;
    for (let i = 0; i < 80 && g.mode === "map"; i++) {
      g = { ...g, event: null, activeMapEvent: null, activeCrisisEvent: null, activeMerchantId: null, offer: null } as Game;
      const s = firstSteps(g);
      if (!s) break;
      const day = g.day, h = g.players[0].hero;
      if (s.at) {
        const to = s.ride ?? s.at, r = tryMove(g, to.x, to.y), n = r.mode === "town" ? closeTown(r) : r, nh = n.players[0].hero;
        rides++;
        if (nh.x === h.x && nh.y === h.y && n.mode === "map") { broken.push(`Karte ${seed} Tag ${day}: ${s.title}`); break; }
        if (!s.ride) {
          reached++;
          if (n.mode === "map" && !n.mines.some((m) => m.x === to.x && m.y === to.y && m.owner === 0) && !s.title.includes("zurück")) broken.push(`Karte ${seed} Tag ${day}: nicht angekommen, ${s.title}`);
        }
        // Der Kampf selbst ist hier nicht Thema: als gewonnen weiterspielen.
        g = n.mode === "map" ? n : ({ ...g, combatSeq: 1, monsters: g.monsters.filter((m) => m.x !== to.x || m.y !== to.y) } as Game);
      } else if (s.button === "end") {
        if (g.towns[0].builtToday && s.how.includes("nichts mehr zu tun")) broken.push(`Karte ${seed} Tag ${day}: falscher Grund`);
        g = endTurn(g);
      } else if (s.button === "quest") g = chooseCampaignBranch(g, 1, "iron_confiscation");
      else if (s.title.startsWith("Baue")) g = closeTown(build(openTown(g), s.title.includes("Wachturm") ? "watch" : "barracks"));
      else g = closeTown(recruit(openTown(g), "pike", 1));
      sameDay = g.day === day ? sameDay + 1 : 0;
      if (sameDay > 12) { broken.push(`Karte ${seed} Tag ${day}: dreht sich im Kreis, ${s.title}`); break; }
    }
  }
  check("Erste Schritte: Auf zwölf Karten führt jeder genannte Ritt heute wirklich dorthin", broken.length === 0 && rides > 30 && reached > 12, JSON.stringify({ rides, reached, broken: broken.slice(0, 6) }));
}
