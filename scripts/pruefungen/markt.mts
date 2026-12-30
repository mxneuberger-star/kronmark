// P-37: Kein Weg über Marktplatz, Regionalmarkt und Karawane macht aus Gold sofort mehr Gold.
import { MARKET_GOODS, MERCHANT_BUNDLES, type MarketGood, type MerchantBundleId } from "../../src/game/content";
import { MARKET_MAX_INDEX, MARKET_MIN_INDEX, deserializeSave, endTurn, getMarketQuotes, merchantBundlePay, newGame, openTown, serializeSave, startGame, townMarketRate, trade, tradeMarketGood, tradeMerchantBundle, tradePreview, type Game } from "../../src/game/engine";

type Check = (name: string, ok: boolean, detail?: string) => void;
const GOLD = 50000;
const gold = (g: Game) => g.players[0].resources.gold;

/** Eigene Festung mit Marktplatz, Depot der Stufe `depot` und allen Kursen auf `index`; Vorräte leer. */
function scene(index: number, depot: 0 | 1 | 2 | 3, stock = 0): Game {
  const g = startGame(newGame(3701, "foe", 60, "kronmark", { gameMode: "solo" }));
  const t = g.towns.find((x) => x.owner === 0)!;
  const h = g.players[0].hero;
  Object.assign(h, { x: t.x, y: t.y });
  if (!t.buildings.includes("market")) t.buildings.push("market");
  t.economy = { slots: [depot ? { chain: "depot", tier: depot, building: null } : null, null, null, null, null, null], tax: "normal", order: 25, edict: "none", edictCooldownUntilDay: 0, rebelCooldown: 0 };
  g.players[0].resources = { gold: GOLD, wood: stock, ore: stock, crystal: stock, gems: stock };
  g.marketState = { priceIndex: { wood: index, ore: index, crystal: index, gems: index }, prevPriceIndex: { wood: 1, ore: 1, crystal: 1, gems: 1 }, dailyUsed: [{ wood: 0, ore: 0, crystal: 0, gems: 0 }, { wood: 0, ore: 0, crystal: 0, gems: 0 }] };
  g.merchants = [{ id: "karawane", name: "Wagen", x: h.x + 1, y: h.y, stock: [], discountPct: 0 }];
  return openTown(g);
}

/** Alles Vorrätige verkaufen, bis kein Markt mehr annimmt: zuerst der Marktplatz oder zuerst der Regionalmarkt. */
function sellAll(g0: Game, first: "town" | "region"): Game {
  let g = g0;
  const town = g.focusTown!;
  const viaTown = (k: MarketGood) => { while (tradePreview(g, k, "sell")!.allowed) g = trade(g, k, "sell"); };
  const viaRegion = (k: MarketGood) => {
    for (let n = Math.min(g.players[0].resources[k], getMarketQuotes(g, 0, town)[k].dailyRemaining); n > 0; n = 0) g = tradeMarketGood(g, k, "sell", n, town);
  };
  for (const k of MARKET_GOODS) for (const step of first === "town" ? [viaTown, viaRegion] : [viaRegion, viaTown]) step(k);
  return g;
}

export default function (check: Check) {
  const leaks: string[] = [];
  let tried = 0;
  const steps = Math.round((MARKET_MAX_INDEX - MARKET_MIN_INDEX) * 20);
  for (let i = 0; i <= steps; i++) for (const depot of [0, 1, 2, 3] as const) {
    const g = scene(MARKET_MIN_INDEX + i / 20, depot);
    const buys: [string, Game][] = [];
    for (const k of MARKET_GOODS) {
      for (const n of [1, 2, 5, 8]) buys.push([`Regional ${n} ${k}`, tradeMarketGood(g, k, "buy", n, g.focusTown!)]);
      buys.push([`Marktplatz ${k}`, trade(g, k, "buy")]);
    }
    for (const id of (Object.keys(MERCHANT_BUNDLES) as MerchantBundleId[]).filter((x) => MERCHANT_BUNDLES[x].pay.gold)) {
      const bought = tradeMerchantBundle(g, "karawane", id);
      if (GOLD - gold(bought) !== merchantBundlePay(g, id).gold) leaks.push(`Karawane ${id}: Anzeige weicht vom Preis ab`);
      buys.push([`Karawane ${id}`, bought]);
    }
    for (const [name, bought] of buys) for (const first of ["town", "region"] as const) {
      tried++;
      const done = gold(sellAll(bought, first));
      if (gold(bought) >= GOLD || done >= GOLD) leaks.push(`${name}, Kurs ${(MARKET_MIN_INDEX + i / 20).toFixed(2)}, Depot ${depot}: ${done - GOLD}`);
    }
  }
  check("Markt: Kein Kauf mit sofortigem Verkauf bringt Gold (alle Waren, Märkte, Karawanen, Kurse, Depots)", tried > 1000 && leaks.length === 0, `${tried} Wege, ${leaks.length} Lecks: ${leaks.slice(0, 4).join(" | ")}`);

  // Über echte Tage: Paket kaufen, mit einem Teil den Kurs drücken, billiger nachkaufen, den Rest erst nach der Kurserholung verkaufen.
  let best = { gain: -Infinity, how: "" };
  let rounds = 0;
  const prices = new Set<number>();
  const stock = (g: Game) => MARKET_GOODS.reduce((n, k) => n + g.players[0].resources[k], 0);
  for (const index of [MARKET_MIN_INDEX, 1, MARKET_MAX_INDEX]) for (const depot of [0, 3] as const) for (const id of ["ore_cart", "crystal_chest"] as const)
    for (const buyDays of [1, 2]) for (const first of [0, 1, 3, 9]) for (const then of [0, 1, 3]) for (const perDay of [1, 3]) {
      let g: Game = { ...scene(index, depot), mode: "map" };
      const town = g.towns.find((x) => x.owner === 0)!.id;
      const sell = (max: number, floor: number) => {
        for (const k of MARKET_GOODS) {
          const q = getMarketQuotes(g, 0, town)[k];
          const n = Math.min(max, g.players[0].resources[k], q.dailyRemaining);
          if (n > 0 && q.priceIndex >= floor) g = tradeMarketGood(g, k, "sell", n, town);
        }
      };
      for (let day = 0; day < buyDays || (day < 60 && stock(g) > 0); day++) {
        if (day < buyDays) for (let n = 0; n < 3; n++) {
          prices.add(merchantBundlePay(g, id).gold!);
          g = tradeMerchantBundle(g, "karawane", id);
          if (n < 2) sell(n ? then : first, 0);
        } else sell(perDay, 0.999);
        // Einkommen, Szenen und die wandernde Karawane zählen nicht mit: nur der Handel darf Gold verändern.
        const { resources } = g.players[0];
        const { merchants } = g;
        g = { ...endTurn({ ...g, turn: 1 }), activeMapEvent: null, activeCrisisEvent: null, offer: null, event: null, mode: "map" };
        g.players[0].resources = { ...resources };
        g.merchants = merchants!.map((m) => ({ ...m, tradesLeft: 3 }));
      }
      rounds++;
      if (stock(g) > 0) best = { gain: Infinity, how: `nicht zu Ende gespielt: ${id}, ${stock(g)} übrig, Tag ${g.day}` };
      if (gold(g) - GOLD > best.gain) best = { gain: gold(g) - GOLD, how: `${id}, Kurs ${index}, Depot ${depot}, ${buyDays} Kauftage, sofort ${first} und ${then}, später ${perDay} je Tag` };
    }
  check("Markt: Auch über mehrere echte Tage bringt Kaufen, Kurs drücken und Nachkaufen bei der Karawane kein Gold", rounds === 576 && prices.size > 2 && best.gain < 0, `${rounds} Verläufe, bester ${best.gain} (${best.how})`);

  // Beide Märkte teilen Ankaufspreis, Kurs und Tagesmenge; die Vorschau nennt den Grund, wenn Schluss ist.
  const bad: string[] = [];
  for (const k of MARKET_GOODS) {
    let g = scene(1, 0, 40);
    let sold = 0;
    for (let n = 0; n < 40; n++) {
      const p = tradePreview(g, k, "sell")!;
      const after = trade(g, k, "sell");
      if (!p.allowed) {
        if (p.status !== "daily_limit" || p.reasonDe !== after.note || gold(after) !== gold(g)) bad.push(`${k}: Sperre`);
        break;
      }
      const q = getMarketQuotes(g, 0, g.focusTown!)[k];
      if (p.goldGain !== q.sellPrice * p.resourceQty || gold(after) - gold(g) !== p.goldDelta || p.goldDelta !== p.goldGain) bad.push(`${k}: Preis`);
      sold += p.resourceQty;
      g = after;
    }
    const q = getMarketQuotes(g, 0, g.focusTown!)[k];
    if (sold !== q.dailyCap || q.dailyRemaining !== 0 || q.priceIndex >= 1) bad.push(`${k}: Menge ${sold}`);
    const kept = deserializeSave(serializeSave(g))!;
    if (townMarketRate(kept, kept.focusTown!, k).sellsLeft !== 0) bad.push(`${k}: Laden`);
    if (!tradePreview(g, k, "buy")!.allowed) bad.push(`${k}: Kauf gesperrt`);
  }
  const near = tradeMarketGood(scene(1, 0, 40), "wood", "buy", 9);
  const full = tradeMarketGood(near, "wood", "buy", 1);
  for (const [g, left] of [[near, 1], [full, 0]] as const) if (!tradePreview(g, "wood", "sell")!.reasonDe?.includes(`noch ${left} von 10`)) bad.push(`Grund bei Rest ${left}`);
  const old = scene(1, 0, 4);
  delete old.marketState;
  if (gold(trade(old, "wood", "sell")) - GOLD !== tradePreview(old, "wood", "sell")!.goldGain) bad.push("alter Stand");
  check("Markt: Marktplatz verkauft zum Kurs und auf die Tagesmenge des Regionalmarkts, auch nach dem Laden und bei alten Ständen", bad.length === 0, bad.join(", "));
}
