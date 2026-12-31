// Hexfelder: Mathematik gegen eine unabhängige Breitensuche, Kampfregeln auf sechs Nachbarn, Bild und Finger treffen dasselbe Feld.
import { arenaProps, CombatArena25D } from "../../src/game/combat25d";
import { FIELD } from "../../src/game/battlefield";
import { hexAt, hexCenterU, hexCorners, hexDirection, hexDistance, hexNeighbors, hexStep } from "../../src/game/hex";
import { attackTarget, combatMovePreview, deserializeSave, getReachableCells, isFlanking, moveCombatUnit, newGame, preview, resolveKnockback, serializeSave, startGame, tryMove, type Combatant, type Game } from "../../src/game/engine";

type Check = (name: string, ok: boolean, detail?: string) => void;
const W = 9, H = 5;
const cells = Array.from({ length: W * H }, (_, i) => ({ x: i % W, y: Math.floor(i / W) }));

/** Nachbarn allein aus der Geometrie: Mittelpunkte genau eine Feldbreite entfernt. */
const touching = (a: { x: number; y: number }) => cells.filter((b) => {
  const du = hexCenterU(a.x, a.y) - hexCenterU(b.x, b.y), dv = (a.y - b.y) * Math.sqrt(3) / 2;
  return Math.abs(Math.hypot(du, dv) - 1) < 1e-9;
});

export default function (check: Check) {
  const bad: string[] = [];
  for (const a of cells) {
    const near = touching(a).map((c) => c.y * W + c.x).join();
    if (hexNeighbors(a.x, a.y, W, H).map((n) => n.idx).join() !== near) bad.push(`Nachbarn ${a.x},${a.y}`);
    for (let d = 0; d < 6; d++) {
      const n = hexStep(a, d), back = hexStep(n, (d + 3) % 6), far = hexStep(hexStep(n, d), d);
      if (back.x !== a.x || back.y !== a.y || hexDirection(a, n) !== d || hexDirection(a, far) !== d || hexDistance(a, far) !== 3) bad.push(`Richtung ${d} von ${a.x},${a.y}`);
    }
    const dist = new Map([[a.y * W + a.x, 0]]), queue = [a];
    for (const cur of queue) for (const n of touching(cur)) {
      if (dist.has(n.y * W + n.x)) continue;
      dist.set(n.y * W + n.x, dist.get(cur.y * W + cur.x)! + 1);
      queue.push(n);
    }
    for (const b of cells) if (hexDistance(a, b) !== dist.get(b.y * W + b.x)) bad.push(`Abstand ${a.x},${a.y} nach ${b.x},${b.y}`);
  }
  check("Hex: Nachbarn, Richtungen und Abstände stimmen mit der Breitensuche über alle 45 Felder überein", bad.length === 0, bad.slice(0, 5).join("; "));

  const miss: string[] = [];
  for (const c of cells) {
    const u = hexCenterU(c.x, c.y), v = c.y + 0.5;
    for (const [cu, cv] of [[u, v], ...hexCorners(c.x, c.y)]) {
      const hit = hexAt(u + (cu - u) * 0.93, v + (cv - v) * 0.93, W, H);
      if (hit?.x !== c.x || hit?.y !== c.y) miss.push(`${c.x},${c.y}`);
    }
  }
  // Echter Weg vom Finger zum Feld, auch auf Handygröße: Mitte und Ecken jedes gezeichneten Felds.
  type Arena = { gridToScreen(u: number, v: number): { x: number; y: number }; pickCell: CombatArena25D["pickCell"] };
  for (const [cols, rows] of [[W, H], [FIELD.cols, FIELD.rows]]) for (const [width, height] of [[1366, 768], [1920, 1080], [844, 390], [390, 700]]) {
    const arena = Object.assign(Object.create(CombatArena25D.prototype), { width, height, cols, rows, units: [] }) as Arena;
    for (const c of Array.from({ length: cols * rows }, (_, i) => ({ x: i % cols, y: Math.floor(i / cols) }))) {
      const u = hexCenterU(c.x, c.y), v = c.y + 0.5;
      for (const [cu, cv] of [[u, v], ...hexCorners(c.x, c.y)]) {
        const p = arena.gridToScreen(u + (cu - u) * 0.9, v + (cv - v) * 0.9);
        const hit = arena.pickCell(p.x + 7, p.y + 11, { left: 7, top: 11 } as DOMRect);
        if (hit?.x !== c.x || hit?.y !== c.y) miss.push(`${width}×${height}: ${c.x},${c.y} trifft ${hit ? `${hit.x},${hit.y}` : "nichts"}`);
      }
    }
  }
  check("Hex: Tippen auf Mitte und Ecken trifft genau das gezeichnete Feld, am Rechner und auf Handygröße", miss.length === 0, miss.slice(0, 5).join("; "));

  // Echter Kampf aus dem Spiel, danach nur Aufstellung und Boden festgelegt.
  const map = startGame(newGame(3, "foe", 84, "kronmark", { gameMode: "solo" }));
  const camp = map.monsters[0];
  const hero = map.players[0].hero;
  const beside = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => ({ x: camp.x + dx, y: camp.y + dy }))
    .find((c) => ["grass", "road", "sand", "forest"].includes(map.terrain[c.y * map.w + c.x]))!;
  const start = { ...map, seen: [map.seen[0].map(() => true), map.seen[1]], players: [{ ...map.players[0], hero: { ...hero, ...beside, mp: 40 } }, map.players[1]] } as Game;
  const base = tryMove(start, camp.x, camp.y);
  const unit = (side: 0 | 1, unitId: Combatant["unitId"], x: number, y: number, count = 6): Combatant =>
    ({ ...base.combat!.units[0], side, unitId, count, topHp: 12, x, y, mp: 6, maxMp: 6, guard: false, retaliated: false, acted: false });
  const field = (units: Combatant[], patch: object = {}): Game => ({ ...base, combat: {
    ...base.combat!, units, order: units.map((_, i) => i), cursor: 0, props: [], siegeState: undefined, exposed: null,
    grid: cells.map((c) => ({ ...c, surface: "none" as const, ttl: 0, propId: null })), ...patch } });
  const six = Array.from({ length: 6 }, (_, d) => ({ d, from: hexStep({ x: 4, y: 2 }, (d + 3) % 6), to: hexStep({ x: 4, y: 2 }, d) }));

  const rules = six.flatMap(({ d, from, to }) => {
    const out: string[] = [];
    const g = field([unit(0, "automaton", from.x, from.y), unit(1, "ogre", 4, 2)]);
    const look = preview(g, 1), hit = attackTarget(g, 1).combat!;
    if (look?.hit !== hit.lastAction?.dmg) out.push(`Vorschau ${look?.hit} statt ${hit.lastAction?.dmg} aus Richtung ${d}`);
    if (hit.units[1].x !== to.x || hit.units[1].y !== to.y) out.push(`Schlag ${d} schiebt nach ${hit.units[1].x},${hit.units[1].y}`);
    const k = structuredClone(field([unit(0, "rider", from.x, from.y), unit(1, "ogre", 4, 2)]));
    const kb = resolveKnockback(k, k.combat!, 1, from, 0);
    if (!kb.moved || kb.to.x !== to.x || kb.to.y !== to.y) out.push(`Rückstoß ${d} nach ${kb.to.x},${kb.to.y}`);
    const f = field([unit(0, "pike", 3, 2), unit(0, "squire", to.x, to.y), unit(1, "ogre", 4, 2)]).combat!;
    if ((to.x !== 3 || to.y !== 2) && !isFlanking(f, f.units[0], f.units[2])) out.push(`Flanke ${d} fehlt`);
    return out;
  });
  check("Hex: Aus allen sechs Richtungen stimmt die Vorschau, der Rückstoß geht geradeaus weiter und Verbündete flankieren", rules.length === 0, rules.join("; "));

  const walk = field([unit(0, "pike", 4, 2), unit(1, "ogre", 8, 4)]);
  const step = six.map(({ to }) => ({ to, look: combatMovePreview(walk, to.x, to.y), at: moveCombatUnit(walk, to.x, to.y).combat!.units[0] }));
  check("Hex: Jeder der sechs Nachbarn kostet genau einen Schritt, Vorschau und Zug enden auf demselben Feld",
    step.every((s) => s.look?.cost === 1 && s.at.x === s.to.x && s.at.y === s.to.y && s.at.mp === 5 && s.look.mpAfter === 5), JSON.stringify(step.map((s) => [s.to, s.look?.cost, s.at.mp])));

  const siege = field([unit(0, "pike", 1, 2), unit(1, "ogre", 8, 4)], {
    siegeState: { isSiege: true, fortressName: "Prüfburg", wallCol: 6, gateRow: 2, gateHp: 50, gateMaxHp: 50, gateBreached: false, wallCoverPct: 0.3 } });
  siege.combat!.units[0].mp = 40;
  const outside = getReachableCells(siege);
  const open = structuredClone(siege);
  open.combat!.siegeState!.gateBreached = true;
  check("Hex: Die Festungsmauer hält dicht, erst die Bresche im Tor lässt hindurch",
    outside.length === 29 && outside.every((c) => c.x < 6) && getReachableCells(open).some((c) => c.x > 6), `${outside.length} Felder davor`);

  const saved = deserializeSave(serializeSave(walk));
  check("Hex: Ein Spielstand mitten im Kampf lädt mit derselben Aufstellung", JSON.stringify(saved?.combat?.units.map((u) => [u.x, u.y])) === "[[4,2],[8,4]]" && saved?.combat?.grid?.length === 45);

  // Dasselbe Lager an 40 Tagen: Jedes Objekt steht aus einem Grund da, wo es steht.
  const odd: string[] = [];
  let supplies = 0;
  for (let day = 1; day <= 40; day++) {
    const c = tryMove({ ...start, day } as Game, camp.x, camp.y).combat!;
    const props = (c.props ?? []).filter((p) => p.intact);
    const own = (p: { side: number; x?: number }) => (p.side === 1 ? p.x! >= FIELD.cols - 5 : p.x! <= 4);
    for (const p of props) {
      if (p.kind === "crumbling_pillar" ? p.y !== 0 && p.y !== FIELD.rows - 1 : !own(p)) odd.push(`Tag ${day}: ${p.kind} auf ${p.x},${p.y}`);
      if (c.units.some((u) => u.x === p.x && u.y === p.y)) odd.push(`Tag ${day}: ${p.kind} steht auf einer Einheit`);
    }
    const stock = props.filter((p) => p.side === 1 && (p.kind === "oil_barrel" || p.kind === "water_cask"));
    if (stock.length > 1) supplies++;
    if (stock.length > 1 && !stock.every((p) => stock.some((q) => q !== p && hexDistance({ x: p.x!, y: p.y! }, { x: q.x!, y: q.y! }) === 1))) odd.push(`Tag ${day}: Fässer verstreut`);
  }
  check("Kampffeld: Fässer stehen beisammen im Lager ihrer Seite, Säulen am Rand, Pylone vor ihrer Linie", odd.length === 0 && supplies > 5, `${supplies} Lager; ${odd.slice(0, 4).join("; ")}`);

  const walls = arenaProps(siege.combat!).filter((p) => p.kind === "siege_wall");
  check("Belagerung: Die Mauer ist auf jedem Feld zu sehen, das sie sperrt, das Tor bleibt frei",
    walls.length === 4 && walls.every((w) => w.col === 6 && w.row !== 2) && arenaProps(walk.combat!).length === 0, JSON.stringify(walls));
}
