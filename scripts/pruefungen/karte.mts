// Weltkarte: Karteneffekte und Anmarsch.
import { newGame, startGame } from "../../src/game/engine";
import { staticPatches } from "../../src/game/draw";
import { mapFxActive, trackMapFx } from "../../src/game/mapFx";
import { approachRoute } from "../../src/game/heroWalk";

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

  // Nachmalen nach dem Verschieben: Die Stücke decken genau die frei gewordenen Ränder ab, ohne Überlappung.
  const area = (shift: { x: number; y: number } | null) => staticPatches(1366, 768, 1, shift).reduce((n, r) => n + (r.x1 - r.x0) * (r.y1 - r.y0), 0);
  const w = 1366 + 960, hh = 768 + 960;
  const cases = [{ x: 400, y: 0 }, { x: -400, y: 0 }, { x: 0, y: 300 }, { x: -250, y: -120 }, { x: 5000, y: 0 }];
  const off = cases.map((c) => area(c) - (w * hh - Math.max(0, w - Math.abs(c.x)) * Math.max(0, hh - Math.abs(c.y))));
  check("Kartengrund: Nach dem Verschieben werden genau die freien Ränder nachgemalt", area(null) === w * hh && off.every((d) => Math.abs(d) < 1), off.join());
}
