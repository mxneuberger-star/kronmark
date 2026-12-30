// P-37: Kein Weg über Marktplatz, Regionalmarkt und Karawane macht aus Gold sofort mehr Gold.
import { MARKET_GOODS, MERCHANT_BUNDLES, type MarketGood, type MerchantBundleId } from "../../src/game/content";
import { MARKET_MAX_INDEX, MARKET_MIN_INDEX, deserializeSave, getMarketQuotes, merchantBundlePay, newGame, openTown, serializeSave, startGame, townMarketRate, trade, tradeMarketGood, tradeMerchantBundle, tradePreview, type Game } from "../../src/game/engine";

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
  const old = scene(1, 0, 4);
  delete old.marketState;
  if (gold(trade(old, "wood", "sell")) - GOLD !== tradePreview(old, "wood", "sell")!.goldGain) bad.push("alter Stand");
  check("Markt: Marktplatz verkauft zum Kurs und auf die Tagesmenge des Regionalmarkts, auch nach dem Laden und bei alten Ständen", bad.length === 0, bad.join(", "));
}
