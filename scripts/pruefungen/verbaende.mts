// Mehrere Heere: Gaststätte, Trupps ohne Held, Übergabe, Calder, Minen, Einkommen, Spielstand.
import { readFileSync } from "node:fs";
import {
  autoResolveCombat, build, deserializeSave, endTurn, incomeOf, guardMarchLimit, inSight, moveOf, newGame, openTown, power, serializeSave, startGame, tryMove, transferGarrison, type Game, type Hero, type Stack,
} from "../../src/game/engine";
import { candidates, handOver, hireHero, MAX_HEROES, MAX_ROTTEN, nextParty, RETURN_GOLD, selectParty, sendBlock, sendTroop } from "../../src/game/marshal";
import { chiefOf, partiesOf, rosterOf } from "../../src/game/parties";

type Check = (name: string, ok: boolean, detail?: string) => void;
const heads = (a: Stack[] = []) => a.reduce((n, s) => n + s.count, 0);
/** Alle Krieger, die der Spieler irgendwo hat. */
const all = (g: Game) => partiesOf(g.players[0]).reduce((n, h) => n + heads(h.army), 0) + g.towns.filter((t) => t.owner === 0).reduce((n, t) => n + heads(t.garrison), 0);

export default function (check: Check) {
  const fresh = (seed = 11, biome: "welt" | "kronmark" = "welt"): Game => {
    const g = structuredClone(startGame(newGame(seed, "foe", biome === "welt" ? 160 : 84, "kronmark", { gameMode: "solo", biome }))) as Game;
    g.players[0].resources = { gold: 20000, wood: 50, ore: 50, crystal: 9, gems: 9 };
    if (g.campaign) g.campaign.pendingAct = null;
    return g;
  };
  /** Leere Karte ohne Gegner, damit nur das Geprüfte passiert. */
  const quiet = (g: Game): Game => ({ ...structuredClone(g), monsters: [], lord: null, chests: [], eventSites: [], merchants: [], seen: [g.terrain.map(() => true), g.seen[1]] }) as Game;
  const inn = (g: Game) => build(openTown(g, 0), "tavern");

  const g0 = fresh();
  const town = inn(g0);
  const list = candidates(town, town.towns[0]);
  check("Heere: Die Gaststätte bietet zwei Helden an, gleicher Code bringt dieselben", list.length === 2 && JSON.stringify(list) === JSON.stringify(candidates(inn(fresh()), town.towns[0])) && list[0].hero.name !== list[1].hero.name, list.map((c) => c.hero.name).join());
  const hired = hireHero(town, 0, list[0].hero.name);
  const second = hired.players[0].reserve?.[0];
  check("Heere: Der angeheuerte Held kostet genau den genannten Preis und steht in der Stadt", town.players[0].resources.gold - hired.players[0].resources.gold === list[0].gold && second?.x === hired.towns[0].x && second.mp > 0 && JSON.stringify(second.army) === JSON.stringify(list[0].hero.army));
  let full = hired;
  for (let i = 0; i < 6; i++) full = hireHero(full, 0, candidates(full, full.towns[0])[0].hero.name);
  const poor = { ...town, players: [{ ...town.players[0], resources: { ...town.players[0].resources, gold: list[0].gold - 1 } }, town.players[1]] } as Game;
  check("Heere: höchstens vier Helden, jeder teurer als der vorige, ohne Gold keiner", partiesOf(full.players[0]).length === MAX_HEROES && new Set(partiesOf(full.players[0]).map((h) => h.name)).size === MAX_HEROES && hireHero(poor, 0, list[0].hero.name) === poor && candidates(hired, hired.towns[0])[0].gold > list[0].gold);

  // Wechseln: jeder marschiert für sich, der Rest bleibt stehen.
  const map = { ...quiet(hired), mode: "map" as const, focusTown: null } as Game;
  const go = (g: Game, dx: number): Game => { const h = g.players[0].hero; for (const [x, y] of [[h.x + dx, h.y], [h.x, h.y - dx], [h.x - dx, h.y], [h.x, h.y + dx]]) { const m = tryMove(g, x, y); if (m.players[0].hero.x !== h.x || m.players[0].hero.y !== h.y) return m; } return g; };
  const chosen = selectParty(map, second!.pid!);
  const walked = go(chosen, 3);
  const back = selectParty(walked, 0);
  check("Heere: Jedes Heer hat seinen eigenen Marsch", chosen.players[0].hero.name === second!.name && walked.players[0].hero.mp < second!.mp && back.players[0].hero.mp === map.players[0].hero.mp && back.players[0].hero.x === map.players[0].hero.x && nextParty(back) === second!.pid, `${walked.note}`);
  check("Heere: Beide sehen etwas, und am Morgen marschieren alle wieder", (() => { const m = endTurn(walked); const r = rosterOf(m.players[0]); return r.every((h) => h.mp >= moveOf(h) && inSight(m, h.x, h.y)); })());
  check("Heere: Einnahmen hängen nicht davon ab, wer gerade geführt wird", (() => { const a = structuredClone(back) as Game; a.players[0].hero.skills.estates = 2; const b = selectParty(a, second!.pid!); return JSON.stringify(incomeOf(a, 0)) === JSON.stringify(incomeOf(b, 0)) && incomeOf(a, 0).gold === incomeOf(back, 0).gold + 400; })());

  // Trupps ohne Held: kein Krieger entsteht oder verschwindet.
  const army = (g: Game, st: Stack[]): Game => ({ ...g, players: [{ ...g.players[0], hero: { ...g.players[0].hero, army: st } }, g.players[1]] }) as Game;
  const home = army(map, [{ unitId: "pike", count: 30, xp: 90 }, { unitId: "bow", count: 12 }]);
  const sent = sendTroop(home, 1, 12);
  const rotte = sent.players[0].reserve!.find((h) => h.troop)!;
  check("Trupp: zieht ohne Held los, und die Zahl der Krieger bleibt gleich", !!rotte && heads(rotte.army) === 12 && all(sent) === all(home) && rotte.mp > 0 && rotte.mp <= home.players[0].hero.mp);
  check("Trupp: Der letzte Krieger bleibt beim Helden, mehr als vier Trupps gehen nicht", sendBlock(army(map, [{ unitId: "pike", count: 5 }]), 0, 5) != null && sendBlock(home, 0, 31) != null && sendBlock(home, 0, 1.5) != null && (() => { let g = home; for (let i = 0; i < 9; i++) g = sendTroop(g, 0, 2); return partiesOf(g.players[0]).filter((h) => h.troop).length === MAX_ROTTEN && all(g) === all(home); })());
  const field = (() => { const g = structuredClone(go(home, 4)) as Game; return g; })();
  const out = sendTroop(field, 0, 10);
  const o = out.players[0].reserve!.find((h) => h.troop);
  check("Trupp: Im Feld tritt er auf ein freies Nachbarfeld und zahlt den Schritt", !!o && Math.abs(o.x - field.players[0].hero.x) + Math.abs(o.y - field.players[0].hero.y) === 1 && o.mp === Math.min(15, field.players[0].hero.mp) - 2, JSON.stringify(o && [o.x, o.y, o.mp]));
  const taken = handOver(selectParty(out, o!.pid!), 0, 0, 10);
  check("Trupp: Wer alles übergibt, löst sich auf, Erfahrung und Marsch bleiben ehrlich", !partiesOf(taken.players[0]).some((h) => h.troop) && all(taken) === all(field) && taken.players[0].hero.army[0].xp === 90 && !taken.players[0].hero.pid && taken.players[0].hero.mp <= Math.min(field.players[0].hero.mp, o!.mp));
  const relay = (() => { // Ein ausgeruhter Trupp darf müde Krieger nicht weitertragen.
    const g = structuredClone(out) as Game; g.players[0].hero.mp = 0; return handOver(g, o!.pid!, 0, 5).players[0].reserve!.find((h) => h.troop)!.mp; })();
  check("Trupp: Müde Krieger machen auch das andere Heer müde", relay === 0, String(relay));
  const viaGuard = (() => { // Derselbe Trick auf dem Umweg über die Stadtwache.
    const g = structuredClone(openTown(selectParty(hired, 0), 0)) as Game;
    g.players[0].hero.army = [{ unitId: "pike", count: 20 }]; g.players[0].hero.mp = 0;
    const stored = transferGarrison(g, "pike", true, 10), other = openTown(selectParty({ ...stored, mode: "map" } as Game, second!.pid!), 0);
    const shown = guardMarchLimit(other, other.towns[0], other.players[0].hero), fetched = transferGarrison(other, "pike", false, 10);
    const own = transferGarrison(stored, "pike", false, 10), next = { ...other, day: other.day + 1 } as Game;
    return { ok: shown === 0 && fetched.players[0].hero.mp === 0 && other.players[0].hero.mp > 0 && own.players[0].hero.mp === 0 && guardMarchLimit(next, next.towns[0], next.players[0].hero) === null, mp: fetched.players[0].hero.mp }; })();
  check("Trupp: Auch über die Stadtwache bleiben müde Krieger müde, bis zum nächsten Tag", viaGuard.ok, String(viaGuard.mp));
  const mended = (() => { const g = structuredClone(hired) as Game; const r = g.players[0].reserve![0]; Object.assign(r, { x: 9999, pid: 0 }); r.army.push({ unitId: "bow", count: -5 }); return deserializeSave(serializeSave(g))!.players[0]; })();
  check("Spielstand: Kaputte Angaben eines Heeres werden beim Laden repariert", mended.reserve?.length === 1 && mended.reserve[0].x < 200 && !!mended.reserve[0].pid && mended.reserve[0].army.every((s) => s.count > 0), JSON.stringify(mended.reserve?.map((h) => [h.x, h.pid, h.army])));
  const guard = (() => { const g = openTown(selectParty(sent, rotte.pid!), 0); return transferGarrison(g, "bow", true); })();
  check("Trupp: kann ganz in die Stadtwache gehen und aus ihr wieder ausziehen", heads(guard.towns[0].garrison) === 12 && !partiesOf(guard.players[0]).some((h) => h.troop) && all(guard) === all(sent) && (() => { const g = sendTroop(guard, 0, 12, 0); const r = g.players[0].reserve!.find((h) => h.troop); return !!r && r.mp === 0 && all(g) === all(guard) && !g.towns[0].garrison!.length; })());
  check("Trupp: Zwei eigene Heere stehen nie auf demselben Feld im Freien", (() => { const g = tryMove(out, o!.x, o!.y); return g.players[0].hero.x !== o!.x || g.players[0].hero.y !== o!.y; })());
  check("Trupp: nimmt Gold, aber keine Ausrüstung und keine Orte", (() => {
    const g = structuredClone(selectParty(out, o!.pid!)) as Game;
    const h = g.players[0].hero; h.mp = 30;
    const spot = [[1, 0], [0, 1], [-1, 0], [0, -1]].map(([dx, dy]) => ({ x: h.x + dx, y: h.y + dy })).find((p) => tryMove(g, p.x, p.y).players[0].hero.x === p.x && tryMove(g, p.x, p.y).players[0].hero.y === p.y)!;
    g.chests = [{ ...spot, gold: 300, art: "sword" } as Game["chests"][number]];
    const after = tryMove(g, spot.x, spot.y);
    return after.players[0].resources.gold === g.players[0].resources.gold + 300 && after.chests.length === 1 && after.players[0].hero.bag.length === 0;
  })());

  // Niederlagen: nichts bleibt hängen.
  const fight = (h: Partial<Hero>, pid: number): Game => {
    const g = structuredClone(selectParty(out, pid)) as Game;
    Object.assign(g.players[0].hero, { mp: 30, ...h });
    const me = g.players[0].hero;
    const at = [[1, 0], [0, 1], [-1, 0], [0, -1]].map(([dx, dy]) => ({ x: me.x + dx, y: me.y + dy })).find((p) => tryMove(g, p.x, p.y).players[0].hero.x === p.x && tryMove(g, p.x, p.y).players[0].hero.y === p.y)!;
    g.monsters = [{ id: 999, name: "Übermacht", ...at, army: [{ unitId: "wyrm", count: 60 }], prize: 100 } as unknown as Game["monsters"][number]];
    return autoResolveCombat(tryMove(g, at.x, at.y));
  };
  const lostRotte = fight({}, o!.pid!);
  check("Niederlage: Ein Trupp ist verloren, sonst nichts", lostRotte.mode === "map" && !partiesOf(lostRotte.players[0]).some((h) => h.troop) && !lostRotte.players[0].hero.pid && lostRotte.players[0].resources.gold === out.players[0].resources.gold && !lostRotte.players[0].wounded?.length);
  const apart = structuredClone(out) as Game;
  const lostHero = (() => { const r = apart.players[0].reserve!.find((h) => h.pid === second!.pid)!; r.level = 4; return fight({ level: 4 }, second!.pid!); })();
  const inTown = openTown({ ...lostHero, players: [{ ...lostHero.players[0], resources: { ...lostHero.players[0].resources, gold: 5000 } }, lostHero.players[1]] } as Game, 0);
  const again = hireHero(inTown, 0, second!.name);
  check("Niederlage: Ein geschlagener Held wartet in der Gaststätte und behält seine Stufe", lostHero.players[0].wounded?.[0]?.level === 4 && again.players[0].reserve!.some((h) => h.name === second!.name && h.level === 4) && !again.players[0].wounded?.length && again.players[0].resources.gold === 5000 - RETURN_GOLD);

  // Calder: reitet Kleines nieder, misst sich mit Großem, und ein Opfer kauft keine Ruhe.
  const withLord = (n: number): Game => {
    const g = structuredClone(out) as Game;
    const r = g.players[0].reserve!.find((h) => h.troop)!;
    g.day = 20; g.lord = { ...structuredClone(g0.lord!), x: r.x + (r.x > g.players[0].hero.x ? 1 : -1), y: r.y, alive: true, stance: "neutral", army: [{ unitId: "rider", count: 60 }] } as Game["lord"];
    if (r.x === g.players[0].hero.x) { g.lord!.x = r.x; g.lord!.y = r.y + (r.y > g.players[0].hero.y ? 1 : -1); }
    r.army = [{ unitId: "pike", count: n }];
    g.players[0].hero.army = [{ unitId: "rider", count: 90 }];
    delete g.truceUntilDay;
    return g;
  };
  const trampled = endTurn(withLord(3));
  check("Calder: reitet einen kleinen Trupp nieder und gewährt dafür keine Schonzeit", !partiesOf(trampled.players[0]).some((h) => h.troop) && !trampled.lord?.reprieveUntil, JSON.stringify([trampled.mode, trampled.log.slice(0, 4)]));
  const duel = endTurn(withLord(110));
  check("Calder: Ein starker Trupp nimmt den Kampf an", duel.mode === "combat" && !!duel.players[0].hero.troop && duel.combat?.kind === "lord", JSON.stringify([duel.mode, duel.players[0].hero.name, power([{ unitId: "pike", count: 110 }]), power([{ unitId: "rider", count: 60 }])]));
  const bait = autoResolveCombat(duel);
  check("Calder: Verliert der Trupp, führt wieder der Held, ohne Schonzeit", bait.mode === "map" && !bait.players[0].hero.troop && (!bait.lord?.alive || !bait.lord.reprieveUntil), bait.mode);

  // Spielstand
  // Die gemessene Rechenzeit der KI steht mit im Stand und ist nie gleich.
  const plain = (g: Game) => serializeSave({ ...g, aiTelemetry: undefined } as Game);
  const once = deserializeSave(serializeSave(sent))!;
  const loaded = deserializeSave(serializeSave(once))!;
  check("Spielstand: Alle Heere überstehen Speichern und Laden", rosterOf(once.players[0]).every((h, i) => h.name === rosterOf(sent.players[0])[i].name && JSON.stringify(h.army) === JSON.stringify(rosterOf(sent.players[0])[i].army)) && JSON.stringify(rosterOf(loaded.players[0])) === JSON.stringify(rosterOf(once.players[0])) && plain(endTurn(loaded)) === plain(endTurn(once)));
  const old = deserializeSave(readFileSync("scripts/fixtures/saves/weltkarte-ein-held.json", "utf8"))!;
  const grown = hireHero(inn({ ...old, mode: "map", activeCrisisEvent: null, players: [{ ...old.players[0], resources: { ...old.players[0].resources, gold: 9000, wood: 20 } }, old.players[1]], towns: old.towns.map((t) => ({ ...t, builtToday: false })) } as Game), 0, candidates(old, old.towns[0])[0].hero.name);
  check("Spielstand: Eine ältere Partie ohne Gaststätte läuft weiter und kann sie bauen", partiesOf(old.players[0]).length === 1 && grown.players[0].reserve?.length === 1);

  // Zu zweit bleibt alles, wie es war.
  const duo = startGame(newGame(5, "foe", 84, "kronmark", { gameMode: "hotseat" }));
  const rich = { ...duo, players: duo.players.map((p) => ({ ...p, resources: { ...p.resources, gold: 9999, wood: 99 } })) } as unknown as Game;
  check("Heere: Zu zweit gibt es weder Gaststätte noch Trupps", !build(openTown(rich, 0), "tavern").towns[0].buildings.includes("tavern") && sendTroop(rich, 0, 3) === rich);

  // Dreißig Tage mit drei Heeren und zwei Trupps: nichts stapelt sich, gleicher Ablauf beim zweiten Mal.
  const run = (seed: number) => {
    let g = hireHero(inn(fresh(seed, seed % 2 ? "welt" : "kronmark")), 0, candidates(fresh(seed), fresh(seed).towns[0])[0].hero.name);
    g = { ...sendTroop(sendTroop(army(g, [{ unitId: "pike", count: 60 }]), 0, 15), 0, 5), mode: "map", focusTown: null } as Game;
    let bad = "";
    for (let d = 0; d < 30 && g.winner == null; d++) {
      for (const pid of rosterOf(g.players[0]).map((h) => h.pid ?? 0)) { g = selectParty(g, pid); if (g.mode === "map") g = go(g, 2 + (d + pid) % 3); if (g.mode === "combat") g = autoResolveCombat(g); }
      g = endTurn({ ...g, event: null, offer: null, deals: [], activeMapEvent: null, activeMerchantId: null, activeCrisisEvent: null, mode: "map" } as Game);
      if (g.mode === "combat") g = autoResolveCombat(g);
      const open = partiesOf(g.players[0]).filter((h) => !g.towns.some((t) => t.x === h.x && t.y === h.y)).map((h) => `${h.x},${h.y}`);
      if (new Set(open).size !== open.length) bad = `Tag ${g.day}: doppelt ${open}`;
      if (g.lord?.alive && open.includes(`${g.lord.x},${g.lord.y}`)) bad = `Tag ${g.day}: Calder auf eigenem Heer`;
      if (g.players[0].hero.troop && g.mode === "map") bad = `Tag ${g.day}: Trupp führt am Morgen`;
      if (partiesOf(g.players[0]).filter((h) => !h.pid).length !== 1 || chiefOf(g.players[0]).troop) bad = `Tag ${g.day}: Bannerherr fehlt`;
    }
    return { g, bad };
  };
  const trace = (() => { // Heere einer anderen Partie dürfen Calders Wegsuche nicht beeinflussen.
    const s = { ...fresh(3), event: null } as Game;
    s.day = 17; s.monsters = []; s.players[0].hero.army = [{ unitId: "pike", count: 5 }];
    const night = () => { const l = endTurn(structuredClone(s) as Game).lord!; return `${l.x},${l.y}`; };
    const before = night(), l = s.lord!;
    const wall = structuredClone(s) as Game;
    wall.players[0].reserve = [[1, 0], [0, 1], [-1, 0], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]].map(([dx, dy], i) => ({ ...structuredClone(s.players[0].hero), pid: i + 1, troop: true, x: l.x + dx, y: l.y + dy, army: [{ unitId: "pike", count: 900 }] }));
    endTurn(wall);
    return { moved: before !== `${l.x},${l.y}`, before, after: night() }; })();
  check("Calder: zieht gleich, egal welche Partie vorher lief", trace.moved && trace.before === trace.after, JSON.stringify(trace));
  const runs = [11, 12, 13].map(run);
  check("Heere: Dreißig Tage mit mehreren Heeren laufen sauber durch", runs.every((r) => !r.bad && (r.g.day > 25 || r.g.winner != null)), runs.map((r) => `${r.bad || "ok"} Tag ${r.g.day}`).join("; "));
  check("Heere: Gleicher Code, gleiche Züge, gleiches Ergebnis", plain(run(11).g) === plain(runs[0].g));
}
