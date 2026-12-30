// Das Wagnis in der Krise: Chance und beide Ausgänge stehen vorher da, und genau einer davon tritt ein.
import { crisisEventPreview, CRISIS_EVENT_IDS, CRISIS_GAMBLE_PCT, crisisGamble, newGame, resolveCrisisEvent, startGame, triggerCrisisEvent, type Game } from "../../src/game/engine";

type Check = (name: string, ok: boolean, detail?: string) => void;

export default function (check: Check) {
  const base = startGame(newGame(23, "foe", 84, "kronmark"));
  let wins = 0, wrong = 0;
  const N = 1000;
  for (let i = 0; i < N; i++) {
    // Der Seed allein entscheidet hier; Tag und Ort bleiben gleich.
    const g = { ...triggerCrisisEvent({ ...base, day: 16 } as Game, "cursed_archon_gamble"), seed: (i * 7919 + 13) % 99991 };
    const both = crisisGamble(g, 0)!;
    const before = g.players[g.turn], after = resolveCrisisEvent(g, 0).players[g.turn];
    const men = (p: typeof before) => p.hero.army.reduce((s, u) => s + u.count, 0);
    const won = after.hero.defense > before.hero.defense;
    if (won) wins++;
    const told = won ? both.win : both.lose;
    if (told.goldDelta !== after.resources.gold - before.resources.gold || told.attackDelta !== after.hero.attack - before.hero.attack || told.xpDelta !== after.hero.xp - before.hero.xp ||
      told.armyCountDelta !== men(after) - men(before) || JSON.stringify(told) !== JSON.stringify(crisisEventPreview(g, 0)) || both.win.summaryDe === both.lose.summaryDe) wrong++;
  }
  check("Krise: das Wagnis nennt beide Ausgänge genau, und die genannte Chance stimmt", wrong === 0 && Math.abs((wins / N) * 100 - CRISIS_GAMBLE_PCT) < 4, JSON.stringify({ wrong, wins, N }));
  const sure = CRISIS_EVENT_IDS.flatMap((id) => [0, 1, 2].filter((c) => crisisGamble(triggerCrisisEvent({ ...base, day: 16 } as Game, id), c)).map((c) => `${id}/${c}`));
  check("Krise: nur das Wagnis hat zwei Ausgänge", sure.join() === "cursed_archon_gamble/0", sure.join());
}
