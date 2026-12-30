// Ziel und nächster Schritt auf der Karte: Siegbedingung je Modus, nur mögliche Schritte, nie ein Feld im Nebel verraten.
import { explored, getCampaignState, newGame, startGame, type Town } from "../../src/game/engine";
import { goalHint } from "../../src/game/goal";

type Check = (name: string, ok: boolean, detail?: string) => void;

export default function (check: Check) {
  const solo = startGame(newGame(3, "foe", 84, "kronmark", { gameMode: "solo" }));
  const coop = startGame(newGame(3, "foe", 84, "kronmark", { gameMode: "coop" }));
  const act = { ...solo, campaign: { ...getCampaignState(solo), pendingAct: null } } as typeof solo;
  const mine = goalHint(act), dark = goalHint({ ...act, seen: [act.seen[0].map(() => false), act.seen[1]] } as typeof solo);
  const owned = { ...act, mines: act.mines.map((m, i) => (i === 0 ? { ...m, owner: 0 as const } : m)) };
  // P-20: Karten-Code 3 bis zur Kaserne nachgespielt. Der Hinweis nennt nur, was wirklich geht.
  const home = (patch: Partial<Town>, res: Partial<Record<string, number>> = {}, hero = {}) => goalHint({
    ...owned,
    towns: owned.towns.map((t) => (t.id === 0 ? { ...t, ...patch } : t)),
    players: [{ ...owned.players[0], resources: { ...owned.players[0].resources, ...res }, hero: { ...owned.players[0].hero, ...hero } }, owned.players[1]],
  } as typeof solo).step;
  const rich = { gold: 9000, wood: 50, ore: 50 }, army = { buildings: ["hall", "watch", "barracks"] as Town["buildings"], builtToday: true };
  const steps = {
    watch: home({}, rich), tomorrow: home({ buildings: ["hall", "watch"], builtToday: true }, rich), poor: home({ buildings: ["hall", "watch"] }, { gold: 100, wood: 0, ore: 5 }),
    recruit: home({ ...army, pool: { pike: 5 } }, rich), far: home({ ...army, pool: { pike: 5 } }, rich, { x: 20 }), march: home(army, rich),
  };
  // Calder hält Dornwacht: Die Rückeroberung geht vor, auch vor der offenen Kampagnenwahl. Gewonnen ist laut Engine mit Nebelwehr allein.
  const fallen = { ...solo, towns: solo.towns.map((t) => (t.id === 0 ? { ...t, lordHold: true } : t)), coopCapitalCountdown: { playerId: 0 as const, townId: 0, daysLeft: 5 } };
  const lost = goalHint(fallen);
  check("P-05 Verlorene Festung: Rückeroberung mit Frist und Feld steht vor allem anderen, das Siegziel bleibt der Gegner",
    lost.step === "Erobere Dornwacht zurück: noch 5 Tage, sonst ist der Feldzug verloren" && lost.at?.x === solo.towns[0].x && lost.at?.y === solo.towns[0].y &&
    lost.goal === goalHint(solo).goal && !lost.goal.includes("Dornwacht"), JSON.stringify(lost));
  check("P-05/P-20 Ziel und nächster Schritt: Siegbedingung je Modus, Nebel bleibt Nebel, nur mögliche Schritte",
    goalHint(solo).goal.includes("Nebelwehr") && goalHint(solo).step.includes("Kampagne") && goalHint(coop).goal.includes("Calder") &&
    mine.at != null && explored(act, mine.at.x, mine.at.y) && dark.at == null && dark.step.includes("Nebel") &&
    steps.watch.startsWith("Baue in Dornwacht „Wachturm“") && steps.tomorrow.includes("Morgen") && steps.tomorrow.includes("Kaserne") &&
    steps.poor.includes("1400 Gold und 5 Holz") && steps.recruit.startsWith("Wirb in Dornwacht") && steps.far.startsWith("Reite nach Dornwacht zurück") && steps.march.includes("Besiege Lager"),
    JSON.stringify({ solo: goalHint(solo), coop: goalHint(coop), mine, dark, steps }));
}
