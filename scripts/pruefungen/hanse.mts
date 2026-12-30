// Ruf bei der Hanse verändert die Karawanenpreise: Anzeige = Kauf, Handel hebt den Ruf, übliche Preise bei neutralem Ruf.
import { GEAR_PRICES, buyFromMerchant, gearSellValue, getFactionMemory, merchantDiscountPct, merchantGearPrice, newGame, recordFactionMemory, tradeMerchantBundle, type Game } from "../../src/game/engine";

type Check = (name: string, ok: boolean, detail?: string) => void;

function scene(shift: number): Game {
  const g: Game = { ...newGame(107, "off", 60), mode: "map" };
  g.players[0].resources = { gold: 9000, wood: 20, ore: 20, crystal: 5, gems: 5 };
  g.players[0].hero.bag = [];
  const h = g.players[0].hero;
  g.merchants = [{ id: "hanse", name: "Wagen", x: h.x + 1, y: h.y, stock: ["sword", "shield"], discountPct: 10 }];
  if (shift) recordFactionMemory(g, "guild", "trade_pact", shift);
  return g;
}

export default function (check: Check) {
  const rows = [-80, -40, 0, 20, 70].map((shift) => {
    const g = scene(shift);
    const m = g.merchants![0];
    const price = merchantGearPrice(g, m, "sword");
    const paid = 9000 - buyFromMerchant(g, m.id, "sword").players[0].resources.gold;
    return { shift, stance: getFactionMemory(g).guild.stance, pct: merchantDiscountPct(g, m), price, paid };
  });
  check("Hanse: Ruf verändert den Karawanenpreis, angezeigter Preis = bezahlter Preis, neutral bleibt alles beim Alten",
    rows.every((r) => r.price === r.paid) && rows.map((r) => r.pct).join() === "-10,0,10,20,20" &&
      rows[2].price === Math.max(100, Math.round(GEAR_PRICES.sword * 0.9)), JSON.stringify(rows));

  let g = scene(0);
  const start = getFactionMemory(g).guild.attitude;
  g = buyFromMerchant(g, "hanse", "sword");
  const bought = getFactionMemory(g).guild.attitude;
  g = tradeMerchantBundle(g, "hanse", "ore_cart");
  const traded = getFactionMemory(g).guild.attitude;
  const poor = scene(0);
  poor.players[0].resources.gold = 0;
  const refused = getFactionMemory(buyFromMerchant(poor, "hanse", "sword")).guild.attitude;
  check("Hanse: Jeder Handel hebt den Ruf um 4, ein abgelehnter Kauf nicht",
    bought === start + 4 && traded === start + 8 && refused === start, JSON.stringify({ start, bought, traded, refused }));

  // Höchster Rabatt des Spiels (20 %) samt Ruf: Kaufen und Weiterverkaufen darf nie Gold bringen.
  const best = scene(90);
  best.merchants![0].discountPct = 20;
  const gain = (Object.keys(GEAR_PRICES) as (keyof typeof GEAR_PRICES)[]).filter((id) => gearSellValue(best.players[0].hero, id) > merchantGearPrice(best, best.merchants![0], id));
  check("Hanse: Weiterverkauf bringt auch mit bestem Rabatt kein Gold", gain.length === 0, gain.join(", "));
}
