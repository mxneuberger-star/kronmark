// Ziel und nächster Schritt (P-05): Siegbedingung je Modus, nie ein Feld im Nebel verraten.
import { explored, getCampaignState, newGame, startGame } from "../../src/game/engine";
import { goalHint } from "../../src/game/goal";

type Check = (name: string, ok: boolean, detail?: string) => void;

export default function (check: Check) {
  const solo = startGame(newGame(3, "foe", 84, "kronmark", { gameMode: "solo" }));
  const coop = startGame(newGame(3, "foe", 84, "kronmark", { gameMode: "coop" }));
  const act = { ...solo, campaign: { ...getCampaignState(solo), pendingAct: null } } as typeof solo;
  const mine = goalHint(act), dark = goalHint({ ...act, seen: [act.seen[0].map(() => false), act.seen[1]] } as typeof solo);
  const owned = { ...act, mines: act.mines.map((m, i) => (i === 0 ? { ...m, owner: 0 as const } : m)) };
  const build = goalHint(owned), built = goalHint({ ...owned, towns: owned.towns.map((t) => ({ ...t, builtToday: true })) });
  check("P-05 Ziel und nächster Schritt: Siegbedingung je Modus, Kampagne, Mine, Bau, Heer; Nebel bleibt Nebel",
    goalHint(solo).goal.includes("Nebelwehr") && goalHint(solo).step.includes("Kampagne") && goalHint(coop).goal.includes("Calder") &&
    mine.at != null && explored(act, mine.at.x, mine.at.y) && dark.at == null && dark.step.includes("Nebel") &&
    build.step.startsWith("Baue in Dornwacht") && built.step.includes("Heer"),
    JSON.stringify({ solo: goalHint(solo), coop: goalHint(coop), mine, dark, build, built }));
}
