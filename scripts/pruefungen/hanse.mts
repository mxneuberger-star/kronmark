// Ruf bei der Hanse verändert die Karawanenpreise: Anzeige = Kauf, Handel hebt den Ruf, übliche Preise bei neutralem Ruf.
import { GEAR_PRICES, buyFromMerchant, deserializeSave, gearSellValue, gearUpgradeCost, getFactionMemory, getFactionTradeBonusPct, merchantGearPrice, newGame, recordFactionMemory, sellGear, serializeSave, setTownTax, tradeMerchantBundle, transmuteArtifacts, upgradeGear, type Game } from "../../src/game/engine";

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
    return { shift, stance: getFactionMemory(g).guild.stance, pct: getFactionTradeBonusPct(g, "guild"), price, paid };
  });
  check("Hanse: Ruf verändert den Karawanenpreis, angezeigter Preis = bezahlter Preis, neutral bleibt alles beim Alten",
    rows.every((r) => r.price === r.paid) && rows.map((r) => r.pct).join() === "-20,-10,0,10,10" &&
      rows.every((r) => r.price === Math.round(GEAR_PRICES.sword * 0.9 * (1 - r.pct / 100))), JSON.stringify(rows));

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

  // Bester Rabatt samt Ruf, erstes Stück voll ausgebaut: Ein zweites kaufen und verkaufen darf nie Gold bringen.
  const gains = (Object.keys(GEAR_PRICES) as (keyof typeof GEAR_PRICES)[]).filter((id) => {
    const b = scene(90);
    b.merchants![0] = { ...b.merchants![0], discountPct: 20, stock: [id] };
    b.players[0].hero.worn = {};
    b.players[0].hero.bag = [id];
    b.players[0].hero.gearUpgrades = { [id]: 3 };
    const kept = gearSellValue(b.players[0].hero, id);
    const done = sellGear(buyFromMerchant(b, "hanse", id), id);
    if (gearSellValue(done.players[0].hero, id) !== kept) return true;
    return done.players[0].resources.gold >= 9000;
  });
  check("Hanse: Zweites Stück kaufen und verkaufen bringt auch bei Ausbau +3 kein Gold, das ausgebaute behält seinen Wert", gains.length === 0, gains.join(", "));

  let tax = scene(0);
  const [a, b] = tax.towns;
  a.owner = 0;
  tax.tradeRoutes = [{ id: "r", fromTownId: a.id, toTownId: b.id }] as unknown as Game["tradeRoutes"];
  for (let i = 0; i < 4; i++) tax = setTownTax(setTownTax(tax, a.id, "extortion"), a.id, "normal");
  const once = getFactionMemory(tax).guild.attitude;
  tax.day++;
  const nextDay = getFactionMemory(setTownTax(tax, a.id, "extortion")).guild.attitude;
  check("Hanse: Hohe Steuer schadet dem Ruf höchstens einmal am Tag", once === start - 10 && nextDay === start - 20, JSON.stringify({ start, once, nextDay }));

  const twin = scene(0);
  Object.assign(twin.players[0].hero, { worn: {}, bag: ["sword", "sword"], gearUpgrades: { sword: 3 }, faction: "ironpact" });
  twin.players[0].resources = { gold: 9000, wood: 20, ore: 20, crystal: 20, gems: 20 };
  const single = structuredClone(twin);
  single.players[0].hero.bag = ["sword"];
  const full = gearSellValue(single.players[0].hero, "sword");
  const fused = gearSellValue(transmuteArtifacts(twin, "sword", "sword").players[0].hero, "sword");
  const parts = full + gearSellValue(twin.players[0].hero, "sword");
  check("Verschmelzen mit einem Zweitstück senkt den Wert des ausgebauten Stücks nicht und bleibt unter der Summe beider", fused >= full && fused < parts, JSON.stringify({ full, parts, fused }));

  twin.players[0].hero.gearUpgrades = { sword: 1 };
  const cost = gearUpgradeCost(twin, "sword")!;
  const forged = upgradeGear(twin, "sword").players[0].resources;
  check("Schmiede: angezeigte Kosten = bezahlte Kosten, auch mit Fraktionsrabatt",
    forged.gold === 9000 - cost.gold && forged.ore === 20 - cost.ore && forged.crystal === 20 - cost.crystal && cost.gold < 800, JSON.stringify({ cost, forged }));

  const damage: ((g: Game) => void)[] = [
    (x) => { delete x.factionMemory!.guild; },
    (x) => { (x as { factionMemory: unknown }).factionMemory = "kaputt"; },
    (x) => { (x as { factionMemory: unknown }).factionMemory = []; },
    (x) => { (x.factionMemory!.guild as unknown as { attitude: unknown }).attitude = "kaputt"; },
    (x) => { (x.factionMemory!.guild as unknown as { entries: unknown[] }).entries = [null]; x.factionMemory!.guild.attitude = start; },
  ];
  const states = damage.map((hurt) => {
    const x = scene(5);
    x.towns[0].owner = 0;
    x.tradeRoutes = [{ id: "r", fromTownId: x.towns[0].id, toTownId: x.towns[1].id }] as unknown as Game["tradeRoutes"];
    hurt(x);
    const loaded = deserializeSave(serializeSave(x));
    return loaded && [getFactionMemory(loaded).guild?.attitude, getFactionMemory(setTownTax(loaded, x.towns[0].id, "extortion")).guild?.attitude].join();
  });
  check("Hanse: Beschädigte Spielstände laden mit Startwert, Handel und Steuer laufen weiter", states.every((v) => v === `${start},${start - 10}`), JSON.stringify(states));
}
