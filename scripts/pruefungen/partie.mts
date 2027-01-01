// Eine Partie ist von Anfang bis Ende spielbar: Das Ziel zeigt seinen Ort, und wer dem Zielkasten folgt, gewinnt auf „Entspannt“.
import { approachStep, explored, getCampaignState, marchStep, newGame, startGame, stormOutlook, tryMove, type Game } from "../../src/game/engine";
import { goalHint } from "../../src/game/goal";
import { classifyTileIntent } from "../../src/game/tileIntent";
import { playByAdvice } from "../advice-run.mts";

type Check = (name: string, ok: boolean, detail?: string) => void;

export default function (check: Check) {
  const solo = startGame(newGame(3, "foe", 84, "relaxed", { gameMode: "solo" })), coop = startGame(newGame(3, "foe", 84, "relaxed", { gameMode: "coop" }));
  const home = solo.towns[0], rival = solo.towns[1], hero = solo.players[0].hero;
  const first = goalHint(solo);
  check("Partie: Das Ziel zeigt vom ersten Tag an, wo Nebelwehr liegt, im Koop ohne feste Festung nicht",
    first.goal.includes(rival.name) && first.goalAt?.x === rival.x && first.goalAt.y === rival.y && goalHint(coop).goalAt == null, JSON.stringify(first));

  const dim = Array.from({ length: solo.terrain.length }, (_, i) => ({ x: i % solo.w, y: Math.floor(i / solo.w) })).find((p) => !explored(solo, p.x, p.y) && !solo.towns.some((t) => t.x === p.x && t.y === p.y))!;
  check("Partie: Nebelwehr trägt auch im Nebel eine eigene Marke statt des Verbotszeichens, anderer Nebel nicht",
    !explored(solo, rival.x, rival.y) && classifyTileIntent(solo, rival.x, rival.y) === "goal" && classifyTileIntent(solo, dim.x, dim.y) === "blocked" && classifyTileIntent({ ...coop, turn: 0 }, rival.x, rival.y) === "blocked");

  const host = (count: number, patch: Partial<Game> = {}) => ({
    ...solo, campaign: { ...getCampaignState(solo), pendingAct: null }, ...patch,
    players: [{ ...solo.players[0], hero: { ...hero, army: [{ unitId: "rider" as const, count }] } }, solo.players[1]],
  }) as Game;
  const strong = host(200), weak = host(1);
  const go = goalHint(strong), tired = goalHint({ ...strong, players: [{ ...strong.players[0], hero: { ...strong.players[0].hero, mp: 0 } }, strong.players[1]] } as Game);
  check("Partie: Ein starkes Heer schickt der Rat gegen Nebelwehr, mit Ort und Weg, ein schwaches nicht",
    go.step.includes("Zieh gegen Nebelwehr") && go.at?.x === rival.x && go.march?.y === rival.y && tired.march == null && tired.step.startsWith("Beende den Zug") &&
    !goalHint(weak).step.includes("stark genug") && stormOutlook(strong, rival)?.victor === "player" && stormOutlook(weak, rival)?.victor !== "player", JSON.stringify({ go, tired, weak: goalHint(weak) }));
  const before = JSON.stringify(strong);
  stormOutlook(strong, rival, 2); approachStep(strong, rival.x, rival.y);
  check("Partie: Probesturm und Wegsuche ändern den Spielstand nicht", JSON.stringify(strong) === before);

  // Nebelwehr liegt am Anfang im Nebel: „Hinreiten“ muss trotzdem jeden Tag ein Stück näher führen.
  const quiet = { ...strong, monsters: [], lord: null, questPois: [] } as unknown as Game;
  const gap = (g: Game) => Math.abs(g.players[0].hero.x - rival.x) + Math.abs(g.players[0].hero.y - rival.y);
  let ride = quiet, days = 0;
  for (; days < 40 && ride.mode === "map"; days++) {
    const to = approachStep(ride, rival.x, rival.y);
    if (!to) break;
    ride = tryMove(ride, to.x, to.y);
    ride = { ...ride, event: null, activeMapEvent: null, activeMerchantId: null, players: [{ ...ride.players[0], hero: { ...ride.players[0].hero, mp: 17 } }, ride.players[1]] } as Game;
  }
  check("Partie: „Hinreiten“ führt auch durch unerkundetes Land bis vor Nebelwehr",
    !explored(quiet, rival.x, rival.y) && marchStep(quiet, rival.x, rival.y) == null && ride.mode === "combat" && days < 20, JSON.stringify({ days, gap: gap(ride), mode: ride.mode }));

  // Verlorene Festung: Ist Nebelwehr schlagbar und nicht weiter als der Rückweg, bleibt der Held auf Kurs.
  const fallen = { towns: solo.towns.map((t) => (t.id === home.id ? { ...t, lordHold: true } : t)), coopCapitalCountdown: { playerId: 0 as const, townId: 0, daysLeft: 2 } };
  const at = (g: Game, x: number, y: number) => ({ ...g, players: [{ ...g.players[0], hero: { ...g.players[0].hero, x, y } }, g.players[1]] }) as Game;
  check("Partie: Fällt Dornwacht kurz vor dem Sturm, schickt der Rat das Heer nicht mehr zurück",
    goalHint(at(host(200, fallen), rival.x - 6, rival.y + 6)).step.includes("Zieh gegen Nebelwehr") && goalHint(at(host(200, fallen), home.x + 4, home.y)).step.startsWith("Erobere Dornwacht zurück"));

  const runs = [1, 42, 77].map((seed) => ({ seed, ...playByAdvice(seed, "relaxed", 40) }));
  check("Partie: Wer nur dem Zielkasten folgt, gewinnt auf „Entspannt“ in 40 Tagen",
    runs.every((r) => r.end === "Sieg" && !r.stuck.length), JSON.stringify(runs.map((r) => [r.seed, r.end, r.day, r.stuck])));
}
