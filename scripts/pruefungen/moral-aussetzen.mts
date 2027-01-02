// P-67: Setzten in einer Runde alle Trupps wegen schlechter Moral aus, war niemand mehr am Zug und der Kampf hing fest.
import { activeUnit, attackTarget, newGame, startGame, tryMove, type Game } from "../../src/game/engine";

type Check = (name: string, ok: boolean, detail?: string) => void;

function fight(seed: number): Game {
  const g = startGame(newGame(seed, "foe", 60, "kronmark", { gameMode: "solo" }));
  const camp = g.monsters[0];
  const beside = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => ({ x: camp.x + dx, y: camp.y + dy }))
    .find((c) => ["grass", "road", "sand", "forest"].includes(g.terrain[c.y * g.w + c.x]))!;
  // Gemischte Fraktionen auf beiden Seiten drücken die Moral.
  Object.assign(g.players[0].hero, beside, { mp: 40, army: [{ unitId: "wolf", count: 90 }, { unitId: "alchemist", count: 90 }] });
  camp.army = [{ unitId: "wyrm", count: 90 }, { unitId: "alchemist", count: 90 }] as typeof camp.army;
  g.monsters = g.monsters.filter((m) => m === camp || m.x !== beside.x || m.y !== beside.y);
  g.seen[0].fill(true);
  return tryMove(g, camp.x, camp.y);
}

export default function (check: Check) {
  const stuck: string[] = [];
  let rounds = 0, skipped = 0;
  for (const seed of [25, 77, 301]) for (let round = 1; round <= 100; round++) {
    const g = fight(seed), c = g.combat!;
    const me = c.units.findIndex((u) => u.side === 0), foe = c.units.findIndex((u) => u.side === 1);
    // Der letzte Trupp der Runde schlägt zu, danach beginnt die nächste.
    c.round = round;
    c.units.forEach((u, i) => { u.acted = i !== me; });
    c.order = [me];
    c.cursor = 0;
    const next = attackTarget(g, foe);
    if (next.mode !== "combat" || next.combat!.round === round) continue;
    rounds++;
    if (next.combat!.round > round + 1) skipped++;
    if (!activeUnit(next.combat!)) stuck.push(`Karte ${seed} Runde ${round}`);
  }
  check("Moral: Setzen alle Trupps aus, beginnt die nächste Runde, statt dass der Kampf hängen bleibt", rounds > 200 && skipped > 0 && stuck.length === 0,
    `${rounds} Rundenwechsel, ${skipped} übersprungen; hängt: ${stuck.slice(0, 4).join("; ")}`);
}
