// Lagebericht vor dem Angriff: Was der Kartenhinweis verspricht, muss der Schnellkampf danach liefern.
import { autoResolveCombat, autoResolvePreview, battleOutlookPreview, getTownEconomy, inSight, newGame, tryMove, type Game } from "../../src/game/engine";

type Check = (name: string, ok: boolean, detail?: string) => void;

function scene(own: number, foe: number): Game {
  const g: Game = { ...newGame(1801, "foe", 60), mode: "map" };
  const t = g.towns[0];
  t.owner = 0;
  t.economy = getTownEconomy(g, t.id);
  for (let i = 0; i <= 4; i++) g.terrain[t.y * g.w + t.x + i] = "grass";
  Object.assign(g.players[0].hero, { x: t.x + 1, y: t.y, mp: 20, army: [{ unitId: "pike", count: own }] });
  g.seen[0].fill(true);
  g.monsters = [{ x: t.x + 3, y: t.y, name: "Lager", army: [{ unitId: "bandit", count: foe }] }];
  return g;
}

export default function (check: Check) {
  const runs = [[400, 1], [30, 25], [12, 14], [2, 60]].map(([own, foe]) => {
    const g = scene(own, foe);
    const { x, y } = g.monsters[0];
    const before = JSON.stringify(g);
    const t0 = performance.now();
    const pv = battleOutlookPreview(g, x, y);
    const ms = performance.now() - t0;
    const after = autoResolveCombat(tryMove(g, x, y)).lastCombatSummary;
    return {
      own, foe, ms: Math.round(ms), says: pv?.summaryDe, victor: pv?.victor,
      same: pv != null && pv.victor === after?.victor && pv.turnCount === after.turnCount &&
        JSON.stringify(pv.playerLosses) === JSON.stringify(after.playerLosses) && JSON.stringify(pv.enemyLosses) === JSON.stringify(after.enemyLosses),
      pure: JSON.stringify(g) === before,
    };
  });
  check("Lagebericht: Ansage vor dem Angriff = Ergebnis des Schnellkampfs, Sieg und Niederlage, Spielstand bleibt unberührt",
    runs.every((r) => r.same && r.pure) && runs[0].victor === "player" && runs[3].victor === "enemy", JSON.stringify(runs));

  const g = scene(30, 25);
  const { x, y } = g.monsters[0];
  const free = battleOutlookPreview(g, x - 1, y);
  const far = structuredClone(g);
  far.players[0].hero.mp = 0;
  // Nebel: Das Lager steht erreichbar, aber hinter der Sichtweite. Ohne Sichtschutz käme hier ein Bericht heraus.
  const fog = structuredClone(g);
  for (const t of fog.towns) t.owner = null;
  const h = fog.players[0].hero;
  for (let i = 0; i <= 20; i++) fog.terrain[h.y * fog.w + h.x + i] = "grass";
  h.mp = 99;
  fog.monsters[0].x = h.x + 2;
  while (inSight(fog, fog.monsters[0].x, y)) fog.monsters[0].x++;
  const fx = fog.monsters[0].x;
  check("Lagebericht: schweigt bei freiem Feld, außer Reichweite und im Nebel",
    free === null && battleOutlookPreview(far, x, y) === null && autoResolvePreview(tryMove(fog, fx, y)) !== null && battleOutlookPreview(fog, fx, y) === null);
  console.log(`Lagebericht: ${runs.map((r) => `${r.own}:${r.foe} ${r.ms} ms "${r.says}"`).join(" | ")}`);
}
