// Reichsübersicht: Die Abrechnung nennt jeden Posten und stimmt mit dem überein, was beim Zugende wirklich gebucht wird.
import { endTurn, goldBonusOf, incomeOf, newGame, recordFactionMemory, startGame, type Game, type IncomeEntry } from "../../src/game/engine";
import { RES_KEYS } from "../../src/game/content";
import { powerViews, realmLedger } from "../../src/game/realmLedger";

type Check = (name: string, ok: boolean, detail?: string) => void;

export default function (check: Check) {
  const wrong: string[] = [], seen = new Set<string>();
  let same = 0, days = 0, costs = 0;
  for (const seed of [3, 11]) {
    let g = startGame(newGame(seed, "foe", 84, "kronmark", { gameMode: "solo" }));
    const home = g.towns.find((t) => t.owner === 0)!;
    g = { ...g, towns: g.towns.map((t) => (t === home ? { ...t, buildings: [...new Set([...t.buildings, "market", "silo", "sawmill", "foundry"])] } : t)), mines: g.mines.map((m, i) => (i < 4 ? { ...m, owner: 0 } : m)) } as Game;
    g.players[0].hero.army = [{ unitId: "pike", count: 60 }, { unitId: "bow", count: 30 }];
    g.players[0].decree = "tax";
    for (let d = 0; d < 24 && g.mode === "map"; d++) {
      if (d === 20) g = { ...g, players: [{ ...g.players[0], resources: { ...g.players[0].resources, gold: 40000 } }, g.players[1]] } as Game;
      const book = realmLedger(g, 0);
      for (const k of RES_KEYS) {
        const sum = [...book.income, ...book.costs].reduce((n, r) => n + (r.amount[k] ?? 0), 0);
        if (sum !== book.net[k]) wrong.push(`Tag ${g.day} ${k}: Posten ${sum}, Summe ${book.net[k]}`);
      }
      if (book.income.some((r) => RES_KEYS.some((k) => (r.amount[k] ?? 0) < 0)) || book.costs.some((r) => RES_KEYS.some((k) => (r.amount[k] ?? 0) > 0))) wrong.push(`Tag ${g.day}: falsche Spalte`);
      for (const r of [...book.income, ...book.costs]) seen.add(r.label);
      costs += book.costs.length;
      const { event: _, offer: __, activeMapEvent: ___, activeCrisisEvent: ____, ...calm } = g;
      const next = endTurn({ ...calm, event: null, offer: null } as unknown as Game);
      if (next.day !== g.day + 1) break;
      days++;
      // Nach der Abrechnung kann auf der Karte noch etwas geschehen, deshalb zählen die Tage ohne Abweichung.
      if (RES_KEYS.every((k) => next.players[0].resources[k] === book.after[k])) same++;
      g = next.mode === "map" ? next : ({ ...next, mode: "map", combat: null } as Game);
    }
  }
  check("Reich: alle Posten zusammen ergeben genau die Summe, jede Zeile steht in der richtigen Spalte", wrong.length === 0 && costs > 10, wrong.slice(0, 4).join("; "));
  check("Reich: die Abrechnung sagt den Vorrat am nächsten Morgen voraus", days >= 30 && same >= days * 0.8, `${same} von ${days} Tagen gleich`);
  check("Reich: Hofhaltung, Kriegslast, Erlass und Minen stehen mit Namen da", ["Hofhaltung", "Kriegslast", "4 Minen"].every((n) => seen.has(n)) && [...seen].some((n) => n.startsWith("Steuererlass")), [...seen].join("; "));

  const g = startGame(newGame(3, "foe", 84, "kronmark", { gameMode: "solo" }));
  const book: IncomeEntry[] = [], plain = incomeOf(g, 0), noted = incomeOf(g, 0, book);
  check("Reich: Mitschreiben ändert den Ertrag nicht, ein Minus bekommt keinen Aufschlag", JSON.stringify(plain) === JSON.stringify(noted) && book.length > 0 && goldBonusOf({ ...g, players: [{ ...g.players[0], decree: "tax" }, g.players[1]] } as Game, 0, -500) === 0);

  const first = powerViews(g);
  for (let i = 0; i < 6; i++) { g.day += 2; recordFactionMemory(g, "guild", "caravan_trade"); }
  recordFactionMemory(g, "calder", "treaty_broken");
  const views = powerViews(g), guild = views.find((v) => v.id === "guild")!, calder = views.find((v) => v.id === "calder")!;
  check("Reich: die Gründe jeder Macht ergeben zusammen ihre Haltung, das Neueste steht oben",
    [...first, ...views].every((v) => v.reasons.reduce((n, r) => n + r.delta, 0) === v.attitude) && guild.reasons[0].text.startsWith(`Tag ${g.day}:`) && calder.reasons[0].text.includes("Eidbruch") && calder.stance === "hostile", JSON.stringify(views.map((v) => [v.attitude, v.reasons])));
  check("Reich: ein Waffenstillstand mit Calder steht mit Enddatum da", powerViews({ ...g, truceUntilDay: g.day + 4 }).find((v) => v.id === "calder")!.now === `Waffenstillstand bis Tag ${g.day + 4}` && calder.now === "Im Krieg mit dir");
}
