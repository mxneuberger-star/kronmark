// Züge der Figuren nach "Zug beenden": Händler, Streifzüge, Trupps aus Nebelwehr, Calder. Anzeige und Wirkung müssen zusammenpassen.
import {
  DIFFICULTY_RULES, NPC_TURN_SPEC, courtLevyWarning, deserializeSave, endTurn, endTurnPreview, incomeOf, newGame, npcMovesFor, serializeSave, type Game, type NpcMove,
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

  // 3. Streifzug: erst Warnung, dann Weg, dann Verlust der Mine. Wachturm und Entspannt schützen.
  const run = (g0: Game, days: number) => {
    let g = g0;
    const log: { day: number; warned: boolean; lost: boolean; note: string; moves: NpcMove[] }[] = [];
    for (let i = 0; i < days; i++) {
      g = day(g);
      log.push({ day: g.day, warned: g.log.some((l) => l.startsWith("Späher warnen: Wolfsrudel")) || g.note.includes("Wolfsrudel auf Streifzug"), lost: g.mines[0].owner == null, note: g.note, moves: npcMovesFor(g, 0) });
    }
    return { g, log };
  };
  const hit = run(raidScene("kronmark"), 6);
  const warnedAt = hit.log.findIndex((l) => l.warned), lostAt = hit.log.findIndex((l) => l.lost);
  const loss = hit.log[lostAt]?.moves.find((m) => m.effect?.type === "captureMine");
  const tower = raidScene("kronmark");
  tower.towns.find((t) => t.owner === 0)!.buildings.push("watch");
  check("Weltzug: Streifzug warnt mindestens eine Nacht vorher, nimmt dann die Mine und meldet es auch ohne Sicht",
    warnedAt === 0 && lostAt > warnedAt && !!loss && loss.effect!.textDe.includes("verloren") && hit.log[lostAt].note.includes(loss.effect!.textDe) && hit.log[0].note.includes("Wolfsrudel auf Streifzug"), JSON.stringify(hit.log));
  check("Weltzug: Wachturm schützt, Entspannt beginnt später, übermächtige Rudel bleiben stehen",
    !run(tower, 6).log.some((l) => l.lost || l.warned) && !run(raidScene("relaxed"), 6 - 3).log.some((l) => l.warned) &&
      DIFFICULTY_RULES.relaxed.raidFromDay > DIFFICULTY_RULES.kronmark.raidFromDay && !run(raidScene("kronmark", 5000), 6).log.some((l) => l.warned));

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
