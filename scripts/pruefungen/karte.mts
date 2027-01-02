// Weltkarte: Karteneffekte und Anmarsch.
import { existsSync } from "node:fs";
import { RUNE_SMITH } from "../../src/game/content";
import { classifyTileIntent } from "../../src/game/tileIntent";
import { inSight, sightKey, evaluateSupplyRouteStatus, findPath, getSupplyConvoyPos, marchStep, newGame, npcAlertsFor, startGame, syncSupplyRoutes, type Game, type NpcMove } from "../../src/game/engine";
import { cartsByTile, supplyAt, supplyNote } from "../../src/game/supplyArt";
import { cameraOn, groundChange, heroHeading, iso, pickTile, setViewZoom, splitRects, spotLabel, staticPatches } from "../../src/game/draw";
import { gaitStep, legSwing } from "../../src/game/heroGait";
import { dyePixel } from "../../src/game/heroDress";
import { softRoute } from "../../src/game/heroWalk";
import { mapFxActive, trackMapFx } from "../../src/game/mapFx";
import { approachRoute } from "../../src/game/heroWalk";
import { endNpcShow, npcActorsAt, npcSpotlight, planNpcSteps, startNpcShow } from "../../src/game/npcShow";

type Check = (name: string, ok: boolean, detail?: string) => void;

export default function (check: Check) {
  // Effekte entstehen nur aus einem echten Wechsel des Spielstands, nicht beim Laden und nicht bei reduzierter Bewegung.
  const a = startGame(newGame(3, "off", 84, "kronmark", { gameMode: "solo" }));
  const h = a.players[0].hero;
  a.chests = [{ ...a.chests[0], x: h.x + 1, y: h.y }];
  const looted = { ...a, chests: [] };
  trackMapFx({ ...a, seed: a.seed + 1 }, 0, false);
  trackMapFx(a, 0, false);
  const onLoad = mapFxActive();
  trackMapFx(looted, 10, false);
  const onLoot = mapFxActive();
  trackMapFx(a, 20, true);
  trackMapFx(looted, 30, true);
  const onReduced = mapFxActive();
  check("Karteneffekte: Truhe löst aus, Laden und reduzierte Bewegung nicht", !onLoad && onLoot && !onReduced, JSON.stringify({ onLoad, onLoot, onReduced }));

  // Vor Kampf, Stadt, Ort und Händler läuft der Held erst hin; ein gewöhnlicher Zug bleibt unberührt.
  const from = { x: 1, y: 1 }, path = [{ x: 2, y: 1 }, { x: 3, y: 1 }, { x: 4, y: 1 }], map = { mode: "map" };
  const fight = approachRoute(map, { mode: "combat" }, from, path, path[1]);
  const event = approachRoute(map, { mode: "map", activeMapEvent: {} }, from, path, path[2]);
  const trade = approachRoute(map, { mode: "map", activeMerchantId: "m1" }, from, path, path[2]);
  check("Anmarsch: Weg endet am Halteplatz, gewöhnlicher Zug und Stehenbleiben ohne Anmarsch",
    JSON.stringify(fight) === JSON.stringify([from, path[0], path[1]]) && event?.length === 4 && trade?.length === 4 &&
      approachRoute(map, map, from, path, path[2]) === null && approachRoute(map, { mode: "combat" }, from, path, from) === null,
    JSON.stringify({ fight, event, trade }));

  // Versorgung auf der Karte: Der Wagen steht dort, wo die Regeln ihn führen, gleitet nach dem Tageswechsel weiter und nennt Ursache und Ertrag.
  {
    const base = startGame(newGame(3, "off", 84, "kronmark", { gameMode: "solo" }));
    base.monsters = [];
    base.lord = null as never;
    const home = base.towns.find((t) => t.owner === 0)!;
    const mine = base.mines.filter((m) => Math.abs(m.x - home.x) + Math.abs(m.y - home.y) > 8)
      .sort((a, b) => Math.abs(a.x - home.x) + Math.abs(a.y - home.y) - Math.abs(b.x - home.x) - Math.abs(b.y - home.y))[0];
    for (const m of base.mines) m.owner = null;
    mine.owner = 0;
    mine.lordHold = false;
    const route = syncSupplyRoutes(base)[0];
    route.progress = 50;
    const at = getSupplyConvoyPos(route)!;
    const cartOf = (g: Game, t: number) => [...cartsByTile(g, t, false).values()].flat()[0];
    const parked = cartOf(base, 0);
    const near = Math.abs(parked.x - at.x) + Math.abs(parked.y - at.y) <= 1 && !parked.rolling;
    const moved = { ...base, supplyRoutes: [{ ...route, progress: 70 }] } as Game;
    const start = cartOf(moved, 1000);
    const middle = cartOf(moved, 2200);
    const end = cartOf(moved, 9000);
    const gliding = start.rolling && middle.rolling && !end.rolling && Math.abs(start.x - parked.x) + Math.abs(start.y - parked.y) < 0.01;
    const calm = supplyNote(evaluateSupplyRouteStatus(base, route.id)!) === "";
    const beast = newGame(3, "off", 84, "kronmark", { gameMode: "solo" }).monsters[0];
    const stuck = { ...base, monsters: [{ ...beast, x: at.x, y: at.y }], supplyRoutes: [{ ...route, status: "blockaded" as const, blockaded: true }] } as Game;
    const rep = supplyAt(stuck, mine.x, mine.y)!;
    const note = supplyNote(rep);
    check("Versorgung auf der Karte: Wagenplatz, Gleiten und Hinweis stimmen mit den Regeln überein",
      near && gliding && calm && note.includes("Ungeheuer") && note.includes(`+${rep.effectiveYield} statt +${rep.potentialYield}`) && rep.effectiveYield < rep.potentialYield,
      JSON.stringify({ near, gliding, calm, note, at, parked: [parked.x, parked.y, parked.rolling], path: route.path.length }));
  }

  // Runenschmied: genau einer je Karte, sonst ein normaler Händler; seine Bilder liegen im Spiel.
  {
    const maps = [3, 11, 27].map((seed) => newGame(seed, "off", 256, "kronmark", { gameMode: "solo" }).merchants ?? []);
    const single = maps.every((ms) => ms.filter((m) => m.name === RUNE_SMITH.name).length === 1 && ms.every((m) => m.stock.length > 0 && m.discountPct >= 10 && m.discountPct <= 20));
    const files = [RUNE_SMITH.figure, RUNE_SMITH.portrait].every((f) => existsSync("public" + f));
    check("Runenschmied: genau einer je Karte, normale Händlerregeln, Bilder vorhanden", single && files, JSON.stringify({ single, files }));
  }

  // Züge der Figuren: vorher am alten Platz, danach am neuen, nie doppelt; was aus dem Nebel kommt, steht vorher nicht da.
  {
    const old = newGame(3, "off", 84, "kronmark", { gameMode: "solo" });
    const pack = old.monsters[0], trader = old.merchants![0];
    const before = JSON.stringify(old);
    const line = (p: { x: number; y: number }, n: number) => Array.from({ length: n }, (_, i) => ({ x: p.x + i, y: p.y }));
    const full: NpcMove[] = [
      { kind: "merchant", id: trader.id, name: trader.name, path: line(trader, 4) },
      { kind: "roamer", name: pack.name, path: line(pack, 3), effect: { type: "captureMine", x: pack.x + 3, y: pack.y, textDe: "Mine verloren." } },
      { kind: "lord", id: "lord", name: "Calder", path: line({ x: 5, y: 5 }, 4), effect: { type: "clearCamp", x: 9, y: 5, textDe: "a" } },
      { kind: "lord", id: "lord", name: "Calder", path: line({ x: 8, y: 5 }, 2), effect: { type: "attack", x: 9, y: 5, textDe: "b" } },
      { kind: "convoy", name: "Wagen", path: line({ x: 1, y: 1 }, 2) },
    ];
    // Calder tritt erst auf dem zweiten Feld aus dem Nebel.
    const seen = full.map((m, i) => (i === 2 ? { ...m, path: m.path.slice(1) } : m));
    const show = startNpcShow(old, seen, full, 1000)!;
    const first = npcActorsAt(1000), last = npcActorsAt(1000 + show.total), all = [0, 0.2, 0.4, 0.6, 0.8, 1].map((u) => npcActorsAt(1000 + show.total * u));
    const where = (list: typeof first, kind: string) => list.filter((a) => a.move.kind === kind).map((a) => `${a.x},${a.y}`).join();
    check("Züge der Figuren: Start am alten, Ende am neuen Platz, jede Figur einmal, Spielstand unberührt",
      where(first, "roamer") === `${pack.x},${pack.y}` && where(first, "merchant") === `${trader.x},${trader.y}` && where(first, "lord") === "" &&
        where(last, "roamer") === `${pack.x + 2},${pack.y}` && where(last, "merchant") === `${trader.x + 3},${trader.y}` && where(last, "lord") === "9,5" &&
        all.every((l) => new Set(l.map((a) => a.key)).size === l.length && !l.some((a) => a.move.kind === "convoy")) &&
        !show.stage.monsters.includes(pack) && !show.stage.merchants!.some((m) => m.id === trader.id) && JSON.stringify(old) === before && show.total < 12000,
      JSON.stringify({ first: first.map((a) => [a.move.kind, a.x, a.y]), last: last.map((a) => [a.move.kind, a.x, a.y]), total: show.total }));
    endNpcShow();
    const lordStep = show.steps.find((x) => x.move.effect?.type === "attack")!;
    startNpcShow(old, seen, full, 1000);
    const going = npcSpotlight(1000 + lordStep.at + 1), there = npcSpotlight(1000 + lordStep.at + lordStep.walk + 100);
    check("Züge der Figuren: Bei einer Bedrohung wird die Sicht auf ihren Urheber freigehalten, sonst auf den Helden",
      !!going && Math.abs(going.x - lordStep.move.path[0].x) < 0.1 && npcSpotlight(1000 + show.steps[0].at + 50) === undefined, JSON.stringify([going]));
    check("Züge der Figuren: Nach dem Lauf bleibt der Ort der Wirkung frei sichtbar", there?.x === lordStep.move.effect!.x && there.y === lordStep.move.effect!.y, JSON.stringify([there]));
    endNpcShow();
    const trade: NpcMove = { ...full[0], effect: { type: "trade", x: trader.x + 3, y: trader.y, textDe: "Der Händler handelt in Dornwacht: +80 Gold Marktgeld für Rotsiegel." } };
    const took: NpcMove = { ...trade, effect: { ...trade.effect!, type: "captureMine" } };
    const lasts = (m: NpcMove[]) => Math.max(...planNpcSteps(m).map((x) => x.end));
    const market = lasts(["a", "b", "c", "d"].map((id) => ({ ...trade, id }))), threat = lasts([took]);
    check("Züge der Figuren: Ein harmloser Handel hält das Zugende höchstens gut zwei Sekunden auf, eine Bedrohung länger", lasts([trade]) <= 2200 && threat > 2200, `${threat}`);
    check("Züge der Figuren: Vier Händler zusammen halten das Zugende höchstens zweieinhalb Sekunden auf", market <= 2500, `${market}`);

    // Verluste der letzten Nacht bleiben auf der Karte nachlesbar, aber nur für den Betroffenen und nur, was wirklich verloren ist.
    const mine = { ...old.mines[0], owner: 0 as const, lordHold: true };
    const loss = (type: "captureMine" | "raidRoute" | "attack", side: 0 | 1): NpcMove => ({ kind: "lord", id: "lord", name: "Calder", path: [mine], effect: { type, x: mine.x, y: mine.y, textDe: type }, side });
    const night = { ...old, monsters: [], mines: [mine], dayMoves: [loss("captureMine", 0), loss("raidRoute", 0), loss("attack", 0), loss("raidRoute", 1)] } as Game;
    const told = (g: Game, side: 0 | 1) => npcAlertsFor(g, side).map((a) => a.textDe).join();
    const kept = { ...night, mines: [{ ...mine, lordHold: false }] } as Game;
    check("Verluste der Nacht: Mine und Konvoi stehen danach auf der Karte, gesicherte Minen und fremde Verluste nicht",
      told(night, 0) === "captureMine,raidRoute" && told(night, 1) === "raidRoute" && told(kept, 0) === "raidRoute", JSON.stringify([told(night, 0), told(night, 1), told(kept, 0)]));
    check("Züge der Figuren: ohne sichtbaren Zug keine Vorführung", startNpcShow(old, [], full, 0) === null && npcActorsAt(0).length === 0);
  }
  // Nachmalen nach dem Verschieben: Die Stücke decken genau die frei gewordenen Ränder ab, ohne Überlappung.
  const area = (shift: { x: number; y: number } | null) => staticPatches(1366, 768, 1, shift).reduce((n, r) => n + (r.x1 - r.x0) * (r.y1 - r.y0), 0);
  const w = 1366 + 960, hh = 768 + 960;
  const cases = [{ x: 400, y: 0 }, { x: -400, y: 0 }, { x: 0, y: 300 }, { x: -250, y: -120 }, { x: 5000, y: 0 }];
  const off = cases.map((c) => area(c) - (w * hh - Math.max(0, w - Math.abs(c.x)) * Math.max(0, hh - Math.abs(c.y))));
  check("Kartengrund: Nach dem Verschieben werden genau die freien Ränder nachgemalt", area(null) === w * hh && off.every((d) => Math.abs(d) < 1), off.join());

  // Marschweg: Bei gleichen Kosten geht es geradeaus aufs Ziel, nicht im rechten Winkel; heutiger Halt liegt auf demselben Weg.
  const flat = startGame(newGame(3, "off", 84, "kronmark", { gameMode: "solo" }));
  Object.assign(flat, { mode: "map", monsters: [], mines: [], towns: [], terrain: flat.terrain.map(() => "grass" as const), lord: null });
  flat.seen[0].fill(true);
  const me = flat.players[0].hero;
  Object.assign(me, { x: 40, y: 40, mp: 60 });
  const far = findPath(flat, 47, 47)!;
  const bow = Math.max(...far.map((n) => Math.abs(n.x - n.y)));
  const smooth = softRoute([me, ...far]);
  me.mp = Math.floor(far[7].cost);
  const halt = marchStep(flat, 47, 47)!;
  check("Marsch: Schräg gegenüber läuft der Held gerade hin, gleich teuer, und hält unterwegs auf demselben Weg",
    bow <= 1 && far.length === 14 && smooth.every((q) => Math.abs(q.x - q.y) <= 0.5) && far.some((n) => n.x === halt.x && n.y === halt.y), JSON.stringify({ bow, smooth, halt }));
  const route = findPath(flat, 47, 47, 500)!;
  const today = route.filter((n) => n.cost <= me.mp).pop()!;
  const tired = { ...flat, players: flat.players.map((q, i) => (i ? q : { ...q, hero: { ...q.hero, mp: 0 } })) } as Game;
  check("Marsch: Ein fernes Feld ist anklickbar, der gezeigte Weg geht bis zum Ziel und der heutige Halt liegt darauf; ohne Marsch ist es gesperrt",
    findPath(flat, 47, 47) === null && route.length === 14 && today.x === halt.x && today.y === halt.y
    && classifyTileIntent(flat, 47, 47) === "walk" && classifyTileIntent(tired, 47, 47) === "blocked", JSON.stringify({ today, halt }));
  const elbow = [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 2, y: 0 }, { x: 3, y: 0 }, { x: 3, y: 1 }, { x: 3, y: 2 }, { x: 3, y: 3 }];
  check("Marsch: Echte Ecken bleiben Ecken, Start und Ziel bleiben genau", JSON.stringify(softRoute(elbow)) === JSON.stringify([elbow[0], elbow[3], elbow[6]]));
  const swing = (beat: number) => Array.from({ length: 12 }, (_, i) => legSwing(beat, i / 12, 1).hip);
  check("Marsch: Die Beine schwingen gegengleich und ruhen im Stand", swing(0).every((v, i) => Math.abs(v + swing(0.5)[i]) < 1e-9) && Math.max(...swing(0)) > 0.3 && [0, 0.3, 0.7].every((q) => Math.abs(legSwing(0, q, 0).hip) + legSwing(0, q, 0).knee === 0));

  // Kartengrund: Ein Schritt ohne neues Gebiet, ein Besitzerwechsel oder ein neuer Tag malen nichts neu, neues Gebiet nur dort.
  const calm = { ...flat, day: flat.day + 1, players: flat.players.map((q, i) => (i ? q : { ...q, hero: { ...q.hero, x: 41 } })) } as Game;
  const lit = { ...flat, seen: [flat.seen[0].slice(), flat.seen[1]] } as Game;
  lit.seen[0][10 * flat.w + 20] = false;
  check("Kartengrund: Nur aufgedecktes Gebiet wird nachgemalt, ein Marsch oder ein neuer Tag allein nicht",
    groundChange(flat, calm) === null && JSON.stringify(groundChange(lit, flat)) === JSON.stringify({ sx0: 10, sx1: 10, sy0: 30, sy1: 30 }), JSON.stringify([groundChange(flat, calm), groundChange(lit, flat)]));

  // Orte: Die Fahne zählt zum Ort, auch neben seinem Feld; das Schild nennt Name und Besitzer.
  const spot = { x: 44, y: 38, resource: "ore" as const, yield: 2, owner: 0 as 0 | 1 | null, lordHold: false };
  const land = { ...flat, mines: [spot] } as Game;
  Object.assign(land.players[0].hero, { x: 40, y: 40 });
  setViewZoom(1);
  const cam = cameraOn(40, 40, 1366, 768);
  const p = iso(spot.x, spot.y, cam);
  const flag = { x: p.x + 46, y: p.y - 40 };
  const hits = (owner: 0 | 1 | null) => {
    spot.owner = owner;
    const t = pickTile(flag.x, flag.y, cam, land);
    return t?.x === spot.x && t?.y === spot.y;
  };
  const picked = [hits(0), hits(1), hits(null)];
  const names = ([[0, false], [1, false], [null, false], [0, true]] as const).map(([owner, lordHold]) => {
    Object.assign(spot, { owner, lordHold });
    return spotLabel(land, spot.x, spot.y)?.text;
  });
  check("Orte: Klick auf die Fahne wählt den Ort, das Schild nennt Name und Lager",
    picked.join() === "true,true,false" && names.join("|") === `Erzgrube · gehört dir|Erzgrube · gehört ${land.players[1].name}|Erzgrube · frei|Erzgrube · besetzt von Calder` && spotLabel(land, 41, 40) === null, JSON.stringify({ picked, names }));

  // Bäume vor Figuren: Überlappende Ausschnitte werden lückenlos und ohne doppelte Fläche zerlegt.
  const cuts = [{ x0: 0, x1: 10, y0: 0, y1: 10 }, { x0: 5, x1: 15, y0: 5, y1: 15 }, { x0: 2, x1: 8, y0: 2, y1: 20 }, { x0: 6, x1: 7, y0: 6, y1: 7 }];
  const pieces = splitRects(cuts);
  const inside = (r: { x0: number; x1: number; y0: number; y1: number }, x: number, y: number) => x > r.x0 && x < r.x1 && y > r.y0 && y < r.y1;
  let wrong = 0;
  for (let y = 0.5; y < 22; y++) for (let x = 0.5; x < 17; x++) if (pieces.filter((r) => inside(r, x, y)).length !== (cuts.some((r) => inside(r, x, y)) ? 1 : 0)) wrong++;
  check("Karte: Bäume vor Figuren liegen auch bei mehreren Figuren nur einmal übereinander", wrong === 0, `${wrong} Felder falsch`);

  // Bodenkontakt: In jedem Bild des Ritts und im Stand steht mindestens ein Huf auf dem Boden, keiner steckt darin.
  const gaps = [0, 0.4, 1].flatMap((v) => Array.from({ length: 12 }, (_, i) => gaitStep((i + 0.5) / 12, v).hooves.map((q) => q.gap)));
  check("Held: In jedem Bild berührt mindestens ein Huf den Boden, keiner sinkt ein", gaps.every((q) => Math.abs(Math.min(...q)) < 1e-9 && q.length === 4) && gaitStep(0, 0).dip === 0, JSON.stringify(gaps.map((q) => Math.min(...q))));

  // Reiter: nie gequetscht, auch nicht beim Wenden; im Stand ruhig und in voller Breite; der Kopf zeigt, wohin es geht.
  const ride = (dx: number, dy: number, moving: boolean, frames: number) => Array.from({ length: frames }, () => ({ ...heroHeading(9, dx, dy, moving, 1 / 60, false) }));
  const legs = ([[1, 0], [0, 1], [-1, 0], [0, -1], [0.7, 0.7], [-0.7, -0.7], [0.7, -0.7], [-0.7, 0.7]] as const).map(([dx, dy]) => ride(dx, dy, true, 40));
  const rest = ride(1, 0, false, 90);
  const last = legs.map((l) => l[39]);
  check("Held: Reiter wird in keiner Richtung gequetscht, hält im Stand still und neigt sich in Laufrichtung",
    [...legs.flat(), ...rest].every((p) => p.narrow >= 0.75 && Math.abs(p.flip) === 1) && last.map((p) => Math.sign(Math.round(p.slope * 50))).join() === "1,1,-1,-1,1,-1,0,0" &&
      last.map((p) => p.flip).join() === "1,-1,-1,1,1,1,1,-1" && rest.slice(60).every((p) => p.narrow > 0.999 && Math.abs(p.slope) < 0.001), JSON.stringify(last));

  // Aussehen: Umhang und Rüstung nehmen die gewählte Farbe an; Fahne, Fell und Goldsaum bleiben gemalt.
  const dye = (x: number, y: number, c: number[]) => dyePixel(x, y, c, [30, 58, 138], [229, 231, 235]);
  const cape = dye(60, 120, [170, 25, 25]), steel = dye(145, 125, [120, 112, 98]);
  check("Held: Gewählte Farben färben Umhang und Rüstung, nicht Fahne, Fell und Goldsaum",
    !!cape && cape[2] > cape[0] * 2 && !!steel && steel[0] > 150 && [dye(230, 60, [170, 25, 25]), dye(180, 260, [120, 60, 30]), dye(40, 115, [220, 150, 60])].every((c) => c === null), JSON.stringify({ cape, steel }));

  // Sicht: Ändert sich irgendwo inSight, ändert sich auch der Schlüssel, nach dem der Schleier neu gebaut wird.
  const base = startGame(newGame(3, "off", 84, "kronmark", { gameMode: "solo" }));
  const variants: Game[] = [base, structuredClone(base), structuredClone(base), structuredClone(base), structuredClone(base), structuredClone(base)];
  variants[1].players[0].hero.x += 3;
  variants[2].towns.find((t) => t.owner === 1)!.owner = 0;
  variants[3].turn = 1;
  variants[4].coop = true;
  variants[5].day += 1;
  const view = variants.map((g) => g.terrain.map((_, i) => (inSight(g, i % g.w, Math.floor(i / g.w)) ? 1 : 0)).join(""));
  const keys = variants.map(sightKey);
  check("Schleier: Schlüssel und Sicht ändern sich gemeinsam", view.every((v, i) => (v === view[0]) === (keys[i] === keys[0])) && new Set(keys).size === 5, keys.join(" "));
}
