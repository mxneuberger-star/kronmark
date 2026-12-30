// Züge der Figuren nach "Zug beenden": Händler, Streifzüge, Trupps aus Nebelwehr, Calder. Anzeige und Wirkung müssen zusammenpassen.
import {
  DIFFICULTY_RULES, NPC_TURN_SPEC, courtLevyWarning, deserializeSave, endTurn, endTurnPreview, heroSight, inSight, incomeOf, newGame, npcAlertsFor, npcMovesFor, serializeSave, type Game, type NpcMove,
} from "../../src/game/engine";

type Check = (name: string, ok: boolean, detail?: string) => void;
const dist = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
const day = (g: Game): Game => ({ ...endTurn({ ...g, turn: 1 }), activeMapEvent: null, activeCrisisEvent: null, offer: null, event: null, mode: "map" });

/** Freies Feld: eine Mine sieben Felder neben der eigenen Festung, ein Rudel fünf Felder dahinter. */
function raidScene(difficulty: Game["difficulty"], wolves = 6): Game {
  const g: Game = { ...newGame(1701, "foe", 60, difficulty, { gameMode: "solo" }), mode: "map", day: 11 };
  const t = g.towns.find((x) => x.owner === 0)!;
  const dir = t.x < g.w / 2 ? 1 : -1;
  for (let dy = -3; dy <= 3; dy++) for (let dx = -2; dx <= 18; dx++) {
    const x = t.x + dx * dir, y = t.y + dy;
    if (x > 0 && y > 0 && x < g.w - 1 && y < g.h - 1) g.terrain[y * g.w + x] = "grass";
  }
  Object.assign(g.players[0].hero, { x: t.x - dir, y: t.y, army: [{ unitId: "pike", count: 200 }] });
  g.lord = null;
  g.worldBoss = null;
  g.merchants = [];
  g.eventSites = [];
  g.mines = [{ x: t.x + 7 * dir, y: t.y, resource: "gold", yield: 200, owner: 0 }];
  g.monsters = [{ x: t.x + 12 * dir, y: t.y, name: "Wolfsrudel", army: [{ unitId: "wolf", count: wolves }] }];
  t.buildings = t.buildings.filter((b) => b !== "watch" && b !== "citadel");
  return g;
}

export default function (check: Check) {
  // 1. Lange Partien: jeder Weg lückenlos über begehbares Gelände, gleicher Seed gleiches Ergebnis, Vorschau ändert nichts.
  const faults: string[] = [];
  const kinds = new Set<string>();
  const effects = new Set<string>();
  for (const seed of [3, 27, 77]) {
    let a: Game = { ...newGame(seed, "foe", 84, "kronmark", { gameMode: "solo" }), mode: "map" };
    let b: Game = structuredClone(a);
    for (let d = 0; d < 28; d++) {
      const before = JSON.stringify(a);
      endTurnPreview(a);
      if (JSON.stringify(a) !== before) faults.push(`Vorschau ändert den Stand, Seed ${seed} Tag ${a.day}`);
      a = day(a);
      b = day(b);
      if (JSON.stringify(a.dayMoves) !== JSON.stringify(b.dayMoves)) faults.push(`nicht deterministisch, Seed ${seed} Tag ${a.day}`);
      for (const m of a.dayMoves ?? []) {
        kinds.add(m.kind);
        if (m.effect) effects.add(m.effect.type);
        if (m.path.length === 0) faults.push(`leerer Weg ${m.kind}`);
        for (let i = 1; i < m.path.length; i++) if (dist(m.path[i - 1], m.path[i]) !== 1) faults.push(`Sprung ${m.kind} Tag ${a.day}`);
        for (const p of m.path) if (["water", "mountain"].includes(a.terrain[p.y * a.w + p.x]) && !a.mines.some((x) => x.x === p.x && x.y === p.y)) faults.push(`${m.kind} auf ${a.terrain[p.y * a.w + p.x]} Tag ${a.day}`);
        if (m.effect?.type === "captureMine" && !a.mines.some((x) => x.x === m.effect!.x && x.y === m.effect!.y)) faults.push("Wirkung ohne Mine");
      }
      for (const m of a.merchants ?? []) {
        const mv = (a.dayMoves ?? []).find((x) => x.kind === "merchant" && x.id === m.id);
        if (mv && dist(mv.path[mv.path.length - 1], m) !== 0) faults.push(`Händlerweg endet falsch Tag ${a.day}`);
      }
    }
  }
  check("Weltzug: Wege lückenlos und begehbar, deterministisch, Vorschau ohne Nebenwirkung; Händler, Trupps, Konvois und Calder ziehen",
    faults.length === 0 && ["merchant", "outrider", "convoy", "lord"].every((k) => kinds.has(k)) && effects.has("trade") && effects.has("captureMine"),
    `${faults.slice(0, 4).join("; ")} Arten=${[...kinds]} Wirkungen=${[...effects]}`);

  // 2. Händler zahlt genau das genannte Marktgeld.
  const pay = (withMerchant: boolean) => {
    const g = raidScene("relaxed");
    const t = g.towns.find((x) => x.owner === 0)!;
    g.monsters = [];
    g.merchants = withMerchant ? [{ id: "m1", name: "Prüfhändler", x: t.x, y: t.y + 3, stock: [], discountPct: 0, toTownId: t.id, tourUntil: 99 }] : [];
    const n = endTurn({ ...g, turn: 1 });
    return { gold: n.players[0].resources.gold, move: n.dayMoves?.find((m) => m.kind === "merchant") };
  };
  const rich = pay(true), poor = pay(false);
  check("Weltzug: Händler kommt an und zahlt genau das genannte Marktgeld",
    rich.gold - poor.gold === NPC_TURN_SPEC.merchantGold && rich.move?.effect?.type === "trade" && rich.move.effect.textDe.includes(`+${NPC_TURN_SPEC.merchantGold} Gold`),
    `${rich.gold}-${poor.gold} ${JSON.stringify(rich.move)}`);

  // 3. Streifzug: Warnung auf der Karte, dann Weg, dann Verlust, dann Rückweg. Jeder weitere Überfall braucht eine neue Warnung.
  const run = (g0: Game, days: number, each: (g: Game) => void = () => {}) => {
    let g = g0;
    const log: { day: number; warned: boolean; chronicle: boolean; lost: boolean; active: number; alerts: string[]; moves: NpcMove[] }[] = [];
    for (let i = 0; i < days; i++) {
      each(g);
      g = day(g);
      const alerts = npcAlertsFor(g, 0).map((a) => a.textDe);
      const moves = npcMovesFor(g, 0);
      log.push({
        day: g.day, alerts, moves, warned: alerts.some((a) => a.includes("auf Streifzug")), chronicle: g.log.some((l) => l.startsWith("Späher warnen: Wolfsrudel")),
        lost: moves.some((m) => m.effect?.type === "captureMine" && m.side === 0), active: g.monsters.filter((m) => m.raid).length,
      });
    }
    return { g, log };
  };
  const hit = run(raidScene("kronmark"), 9);
  const lostAt = hit.log.findIndex((l) => l.lost);
  check("Weltzug: Streifzug steht mindestens eine Nacht vorher auf der Karte und in der Chronik, der Verlust auch ohne Sicht",
    hit.log[0].warned && hit.log[0].chronicle && lostAt > 0 && hit.log[lostAt].alerts.some((a) => a.includes("verloren")), JSON.stringify(hit.log));
  check("Weltzug: Nach dem Überfall kehrt das Rudel in sein Lager zurück",
    hit.g.monsters[0].raid == null && dist(hit.g.monsters[0], raidScene("kronmark").monsters[0]) === 0, JSON.stringify(hit.g.monsters));
  // Der Spieler holt die Mine jeden Tag zurück: Vor jedem Verlust muss am Vortag eine Warnung auf der Karte gestanden haben.
  const again = run(raidScene("kronmark"), 30, (g) => { g.mines[0].owner = 0; });
  const losses = again.log.map((l, i) => ({ l, i })).filter((x) => x.l.lost);
  check("Weltzug: Jeder Überfall hat seine eigene Warnung am Vortag, auch bei täglich zurückgeholter Mine",
    losses.length >= 2 && losses.length <= 6 && losses.every((x) => x.i > 0 && again.log[x.i - 1].warned && again.log[x.i - 1].alerts.length === 1), losses.map((x) => x.l.day).join());

  // Schwacher Held (kann das Rudel nicht vertreiben) steht auf der Mine und hält sie; daneben genügt nicht.
  const guard = (onMine: boolean) => run(raidScene("kronmark", 40), 8, (g) => {
    const m = g.mines[0];
    if (g.monsters[0].raid) Object.assign(g.players[0].hero, { x: m.x, y: m.y + (onMine ? 0 : 2), army: [{ unitId: "pike", count: 6 }] });
  });
  check("Weltzug: Ein Held auf der Mine hält sie", guard(true).g.mines[0].owner === 0 && !guard(true).log.some((l) => l.lost) && guard(false).log.some((l) => l.lost));

  const tower = raidScene("kronmark");
  tower.towns.find((t) => t.owner === 0)!.buildings.push("watch");
  // Macht des Rudels knapp unter und knapp über 80 % des Helden.
  const share = (part: number) => {
    const g = raidScene("kronmark");
    g.players[0].hero.army = [{ unitId: "wolf", count: 100 }];
    g.monsters[0].army = [{ unitId: "wolf", count: Math.round(100 * part) }];
    return day(g).monsters[0].raid != null;
  };
  check("Weltzug: Wachturm schützt, Entspannt beginnt später, nur Rudel bis 80 % der Heldenmacht brechen auf",
    !run(tower, 6).log.some((l) => l.lost || l.warned || l.active) && !run(raidScene("relaxed"), 3).log.some((l) => l.warned) && share(0.75) && !share(0.85), `${share(0.75)} ${share(0.85)}`);

  // Obergrenze: zehn Minen, zehn Rudel, trotzdem nie mehr Streifzüge zugleich als erlaubt, die Grenze wird aber erreicht.
  const peak = (["relaxed", "kronmark", "iron"] as const).map((d) => {
    const g = raidScene(d);
    const m = g.mines[0], p = g.monsters[0], dir = Math.sign(p.x - m.x);
    g.day = 20;
    g.mines = Array.from({ length: 6 }, (_, i) => ({ ...m, x: m.x - (i % 2) * 2 * dir, y: m.y - 2 + 2 * Math.floor(i / 2) }));
    g.monsters = Array.from({ length: 6 }, (_, i) => ({ ...p, x: m.x + (10 + (i % 2)) * dir, y: m.y - 2 + 2 * Math.floor(i / 2), army: [{ unitId: "wolf" as const, count: 5 }] }));
    return Math.max(...run(g, 20, (n) => n.mines.forEach((x) => { x.owner = 0; })).log.map((l) => l.active));
  });
  check("Weltzug: Nie mehr Rudel zugleich unterwegs als der Grad erlaubt", peak.join() === [1, 2, 3].join() && DIFFICULTY_RULES.iron.raids === 3, peak.join());

  // Zu zweit: Die gemeinsame Chronik verrät weder Ziel noch Verlust noch Marktgeld, die eigene Meldung schon.
  const duel = raidScene("kronmark");
  duel.solo = false;
  duel.day = 11;
  const home = duel.towns.find((t) => t.owner === 0)!;
  duel.merchants = [{ id: "m1", name: "Prüfhändler", x: home.x, y: home.y + 3, stock: [], discountPct: 0, toTownId: home.id, tourUntil: 99 }];
  const secret: string[] = [];
  let own = 0, leaked = 0;
  let gd: Game = duel;
  for (let i = 0; i < 6; i++) {
    gd = day(gd);
    secret.push(...gd.log.filter((l) => l.includes("Wolfsrudel") || l.includes("Prüfhändler")));
    own += npcAlertsFor(gd, 0).length;
    leaked += npcAlertsFor(gd, 1).length + npcMovesFor(gd, 1).filter((m) => m.effect?.type === "captureMine").length;
  }
  check("Weltzug: Zu zweit erfährt nur der Betroffene von Streifzug und Marktgeld", secret.length === 0 && leaked === 0 && own > 0, `${secret[0]} leaked=${leaked} own=${own}`);

  // Händler enden nie auf Truhen, Minen oder Fundorten.
  const loot = raidScene("relaxed");
  loot.monsters = [];
  const t0 = loot.towns.find((t) => t.owner === 0)!;
  const away = t0.x < loot.w / 2 ? 1 : -1;
  loot.merchants = [{ id: "m1", name: "Prüfhändler", x: t0.x + 8 * away, y: t0.y + 1, stock: [], discountPct: 0, toTownId: t0.id, tourUntil: 99 }];
  const freeEnd = endTurn({ ...structuredClone(loot), turn: 1 }).merchants![0];
  loot.chests = [{ x: freeEnd.x, y: freeEnd.y, gold: 100 }];
  const spared = endTurn({ ...loot, turn: 1 });
  check("Weltzug: Händler bleibt nicht auf einer Truhe stehen",
    dist(freeEnd, { x: t0.x + 8 * away, y: t0.y + 1 }) === 3 && dist(spared.merchants![0], freeEnd) > 0 && spared.chests.some((c) => c.x === freeEnd.x && c.y === freeEnd.y));

  // 4. Nebelwehrs Aufrüstung hängt an seinen Minen.
  const muster = (n: number) => {
    const g = raidScene("kronmark");
    const foe = g.towns.find((t) => t.owner === 1)!;
    g.day = 14;
    g.monsters = [];
    g.mines = Array.from({ length: n }, (_, i) => ({ x: foe.x > 30 ? 40 + i : 10 + i, y: foe.y, resource: "ore" as const, yield: 1, owner: 1 as const }));
    const old = g.players[1].hero.army.reduce((s, u) => s + u.count, 0);
    return endTurn({ ...g, turn: 1 }).players[1].hero.army.reduce((s, u) => s + u.count, 0) - old;
  };
  check("Weltzug: Nebelwehr mustert ohne Minen weniger als mit dreien, mit fünfen mehr", muster(0) < muster(3) && muster(3) < muster(5), `${muster(0)} ${muster(3)} ${muster(5)}`);

  // 5. Sicht, Spielstand, Hofhaltungshinweis.
  const dark = raidScene("kronmark");
  dark.dayMoves = [
    { kind: "lord", name: "Calder", path: [{ x: 58, y: 58 }, { x: 57, y: 58 }], effect: { type: "clearCamp", x: 57, y: 58, textDe: "weit weg" } },
    { kind: "lord", name: "Calder", path: [{ x: 58, y: 58 }], effect: { type: "captureMine", x: 58, y: 58, textDe: "eigene Mine" }, side: 0 },
  ];
  const h = dark.players[0].hero;
  dark.dayMoves.push({ kind: "roamer", name: "nah", path: [{ x: h.x, y: h.y + 1 }, { x: h.x, y: h.y + 2 }] });
  // Ein Weg, der halb im Nebel liegt, wird auf den sichtbaren Teil gekürzt.
  const long = Array.from({ length: 30 }, (_, i) => ({ x: h.x, y: h.y + 1 + i }));
  const cut = npcMovesFor({ ...dark, dayMoves: [{ kind: "worldBoss", name: "Boss", path: long }] }, 0)[0]?.path ?? [];
  const sight = heroSight(dark, 0);
  check("Weltzug: Weg endet an der Sichtgrenze", cut.length >= sight && cut.length < 30 && cut[0].y === h.y + 1 && cut.every((p) => inSight({ ...dark, turn: 0 }, p.x, p.y)), JSON.stringify(cut));
  const seen = npcMovesFor(dark, 0).map((m) => m.effect?.textDe ?? m.name);
  const back = deserializeSave(serializeSave(dark));
  const old = { ...dark, dayMoves: undefined };
  const oldBack = deserializeSave(serializeSave(old));
  check("Weltzug: Züge im Nebel bleiben verborgen, eigener Verlust und nahe Züge nicht; Spielstand lädt mit und ohne Zugliste",
    seen.join() === "eigene Mine,nah" && JSON.stringify(back?.dayMoves) === JSON.stringify(dark.dayMoves) && oldBack != null && npcMovesFor(oldBack, 0).length === 0 && endTurn({ ...oldBack, turn: 1 }).day === oldBack.day + 1, seen.join());

  const broke = raidScene("kronmark");
  broke.day = 20;
  broke.monsters = [];
  broke.players[0].hero.army = [{ unitId: "pike", count: 330 }];
  broke.players[0].resources.gold = 23521;
  const inc = incomeOf(broke, 0).gold;
  const line = endTurn(broke).log.find((l) => l.startsWith("Hofhaltung")) ?? "";
  check("Hofhaltung: Hinweis steht auch bei negativem Tagesgold, sobald etwas abgezogen wird", inc < 0 && !line === !courtLevyWarning(broke) && !!line, `Einkommen ${inc}, Chronik „${line}“, Hinweis ${courtLevyWarning(broke)}`);
}
