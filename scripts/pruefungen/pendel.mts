// Nebenaufgabe des Runenschmieds: Höhle erreichbar, Vorschau = Kampf, Lohn, Rückzug, Spielstand.
import { existsSync, readFileSync } from "node:fs";
import { PENDULUM, RUNE_SMITH } from "../../src/game/content";
import {
  acceptPendulum, autoResolveCombat, computeHeroDerivedStats, deserializeSave, endTurn, fleeCombat, merchantOpen, newGame, pendulumCave, pendulumOffering,
  pendulumQuest, pendulumShadow, power, resolveEvent, serializeSave, startGame, tryMove, type EventPick, type Game,
} from "../../src/game/engine";

type Check = (name: string, ok: boolean, detail?: string) => void;
const PICKS: EventPick[] = ["a", "b", "c"];

export default function (check: Check) {
  const atSmith = (seed: number, size = 64): Game => {
    const g = startGame(newGame(seed, "off", size, "kronmark", { gameMode: "solo" }));
    return { ...g, activeMerchantId: g.merchants!.find((m) => m.name === RUNE_SMITH.name)!.id };
  };
  /** Heer stark genug, Held direkt neben der Höhle, dann hinein. */
  const inCave = (seed: number, count = 20): Game => {
    const g = structuredClone(acceptPendulum(atSmith(seed))) as Game;
    const cave = g.sites.find((s) => s.kind === "cave")!;
    g.activeMerchantId = null;
    g.players[0].hero.army = [{ unitId: "pike", count }, { unitId: "bow", count: Math.ceil(count / 2) }];
    g.players[0].hero.mp = 99;
    return tryMove(g, cave.x, cave.y);
  };

  const seeds = [3, 7, 11, 19, 27, 42];
  const entered = seeds.map((s) => inCave(s));
  check("Pendel: Die Höhle ist nach der Annahme aufgedeckt und auf jedem Karten-Code erreichbar", entered.every((g) => g.event === "pendulum"), entered.map((g) => `${g.event} ${g.note}`).join("; "));
  const twice = acceptPendulum(acceptPendulum(atSmith(7)));
  check("Pendel: nur einmal annehmbar, nur beim Runenschmied", twice.quests.length === 1 && acceptPendulum({ ...atSmith(7), activeMerchantId: null }).quests.length === 0);
  check("Pendel: nie in Händlerware, Runenschmied empfängt auch ohne Ware",
    [3, 11, 27].every((s) => newGame(s, "off", 256).merchants!.every((m) => !m.stock.includes("pendulum"))) && merchantOpen({ ...atSmith(7).merchants![0], stock: [] }));

  let same = true, paid = true, reopened = true;
  const sides = (g: Game, side: 0 | 1) => g.combat!.units.filter((u) => u.side === side).map((u) => `${u.count} ${u.unitId}`).join();
  for (const pick of PICKS) {
    const g = entered[1];
    const fight = resolveEvent(g, pick);
    same &&= fight.mode === "combat" && sides(fight, 1) === pendulumShadow(g, pick).map((s) => `${s.count} ${s.unitId}`).join();
    const gift = pick === "c" ? pendulumOffering(g.players[0].hero.army)!.count : 0;
    same &&= fight.players[0].hero.army[0].count === 20 - gift;
    // Gewinnen: Der Gegner wird auf eine Figur gesetzt, damit nur der Lohn geprüft wird.
    const easy = structuredClone(fight) as Game;
    for (const u of easy.combat!.units) if (u.side === 1) u.count = 1;
    const won = autoResolveCombat(easy);
    paid &&= won.players[0].hero.bag.includes("pendulum") && pendulumQuest(won)!.done && !won.monsters.some((m) => m.name === PENDULUM.foe) &&
      won.sites.find((s) => s.kind === "cave")!.used && won.players[0].resources.gold - g.players[0].resources.gold >= (pick === "b" ? PENDULUM.lightGold : 0) &&
      (pick === "b") === ((won.lastCombatSummary?.loot.gold ?? 0) >= PENDULUM.lightGold) && won.lastCombatSummary?.loot.artifactName === "Das Pendel";
    const gone = fleeCombat(fight);
    reopened &&= gone.mode === "map" && !gone.sites.find((s) => s.kind === "cave")!.used && !gone.monsters.some((m) => m.name === PENDULUM.foe) && !pendulumQuest(gone)!.done && !pendulumQuest(gone)!.pick &&
      endTurn(gone).day === gone.day + 1;
  }
  check("Pendel: Gegner und Opfer im Fenster sind genau die im Kampf", same);
  check("Pendel: Sieg bringt den Gegenstand, im Licht dazu das Gold, und schließt die Aufgabe ab", paid);
  check("Pendel: Nach dem Rückzug bleibt die Höhle offen", reopened);

  const strength = PICKS.map((p) => power(pendulumShadow(entered[1], p)));
  const tiny = structuredClone(entered[1]) as Game;
  tiny.players[0].hero.army = [{ unitId: "pike", count: 1 }];
  check("Pendel: Licht stark, Mitte mittel, Dunkel schwach; ein Zwergheer bekommt keinen Zwergschatten",
    strength[1] > strength[0] && strength[0] > strength[2] && power(pendulumShadow(tiny, "a")) > power(tiny.players[0].hero.army) && pendulumOffering(tiny.players[0].hero.army) === null, strength.join());

  const lift = (attack: number, defense: number) => {
    const h = { ...structuredClone(entered[1].players[0].hero), attack, defense, worn: {} };
    const a = computeHeroDerivedStats(h), b = computeHeroDerivedStats({ ...h, worn: { relic: "pendulum" } });
    return [b.attack - a.attack, b.defense - a.defense].join();
  };
  const h0 = computeHeroDerivedStats({ ...structuredClone(entered[1].players[0].hero), attack: 0, defense: 0, worn: {} });
  const even = h0.defense - h0.attack;
  check("Pendel: hebt den schwächeren Wert um 3, den stärkeren um 1, bei Gleichstand beide um 2", lift(even + 20, 1) === "1,3" && lift(1, 30) === "3,1" && lift(10 + even, 10) === "2,2", [lift(even + 20, 1), lift(1, 30), lift(10 + even, 10)].join(" | "));

  const held = (defense: number, camp: boolean) => computeHeroDerivedStats({ ...structuredClone(entered[1].players[0].hero), attack: 10 + even, defense, worn: { relic: "pendulum" }, ...(camp ? { marchStance: "camp" as const } : {}) });
  check("Pendel: ein Bonus auf die Verteidigung (Lager, Weihe) senkt nie einen Wert",
    [8, 9, 10, 11].every((d) => held(d, true).defense >= held(d, false).defense && held(d + 1, false).defense >= held(d, false).defense));

  const split = (...counts: number[]) => pendulumOffering(counts.map((count) => ({ unitId: "pike" as const, count })));
  const many = structuredClone(entered[1]) as Game;
  many.players[0].hero.army = [6, 6, 6, 1, 1].map((count) => ({ unitId: "pike" as const, count }));
  const paidArmy = resolveEvent(many, "c").players[0].hero.army;
  check("Pendel: Truppen teilen macht das Opfer nicht kleiner", split(40)?.count === 8 && split(6, 6, 6, 6, 6, 5, 5)?.count === 8 &&
    paidArmy.reduce((n, s) => n + s.count, 0) === 16 && paidArmy.every((s) => s.count > 0));

  const cave = entered[1].sites.find((s) => s.kind === "cave")!;
  const left = resolveEvent(entered[1], "leave");
  check("Pendel: nach „Weitergehen“ öffnet ein Klick auf den eigenen Standort die Höhle wieder", !left.event && tryMove(left, cave.x, cave.y).event === cave.id);

  const duel: Game = { ...startGame(newGame(7, "off", 64, "kronmark", { gameMode: "hotseat" })), mode: "map" };
  const smithId = duel.merchants!.find((m) => m.name === RUNE_SMITH.name)!.id;
  const one = structuredClone(acceptPendulum({ ...duel, activeMerchantId: smithId })) as Game;
  const two = structuredClone({ ...one, turn: 1 }) as Game;
  two.activeMerchantId = null;
  const first = two.sites.find((s) => s.kind === "cave")!;
  Object.assign(two.players[1].hero, { x: first.x, y: first.y });
  const both = acceptPendulum({ ...two, activeMerchantId: smithId });
  check("Pendel: gegeneinander hat jeder seinen eigenen Auftrag und seine eigene Höhle",
    !duel.solo && !pendulumQuest(two) && !tryMove(two, first.x, first.y).event && pendulumQuest(both)?.by === 1 && pendulumCave(both)!.id !== first.id && pendulumCave({ ...both, turn: 0 })!.id === first.id);

  const open = acceptPendulum(atSmith(11));
  const back = deserializeSave(serializeSave(open));
  const mid = deserializeSave(serializeSave(resolveEvent(entered[1], "b")));
  check("Pendel: Spielstand behält Höhle und Auftrag, auch mitten im Kampf",
    !!back && back.sites.some((s) => s.kind === "cave" && !s.used) && pendulumQuest(back)?.done === false && !!mid && mid.mode === "combat" && pendulumQuest(mid)?.pick === "b");
  check("Pendel: gleicher Seed, gleiche Höhle; Kartenbild vorhanden, Banner-Schrift wird nie gespiegelt",
    JSON.stringify(acceptPendulum(atSmith(11)).sites) === JSON.stringify(open.sites) && existsSync("public/game/figuren/hoehle.webp") && readFileSync("src/game/draw.ts", "utf8").includes("a.dir < 0 && src !== RUNE_SMITH.figure ? -1 : 1"));
}
