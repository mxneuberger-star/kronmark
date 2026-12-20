import assert from "node:assert/strict";
import { performance } from "node:perf_hooks";
import {
  CANONICAL_FACTIONS,
  CANONICAL_ZONES,
  ECONOMY_GOODS,
  TIER_THROUGHPUT_SCALE,
  assignCarriers,
  computeBottlenecks,
  createEconomyState,
  dispatchConvoy,
  getFactionEconomyProfile,
  getUsedCarriers,
  setEconomyPolicy,
  stepEconomyTick,
  upgradeBuilding,
  type Stage2FactionId,
  type ZoneId,
} from "../src/game/world/economySim.ts";
import {
  createSeededRng,
  createUniqueDrawer,
  evaluateTable,
  expandTemplate,
  generateFieldDispatch,
  generateMissionRumors,
  generateRelicLoot,
  generateSkirmishBriefing,
  parseWeightedEntry,
} from "../src/game/world/proceduralTables.ts";

let passed = 0;

function test(name: string, fn: () => void): void {
  fn();
  passed++;
  console.log("  PASS:", name);
}

console.log("=== Kronmark Stufe 2: Wirtschaft & Prozedural-Engine Verifikation ===");

test("Kanonische IDs (9 Fraktionen & 3 Zonen) exakt korrekt", () => {
  assert.deepEqual([...CANONICAL_FACTIONS], [
    "ironcrown",
    "archon",
    "ashguild",
    "wildmark",
    "cyber_syndicate",
    "inquisition",
    "swarm",
    "symbiont",
    "void_minds",
  ]);
  assert.deepEqual([...CANONICAL_ZONES], [
    "kronmark_moor",
    "sektor_muenster",
    "alien_frontier",
  ]);
});

test("100 % Determinismus bei identischem Seed über 30 Tage + Konvois + Politik", () => {
  const runScenario = (seed: number) => {
    let s = createEconomyState({ seed, faction: "ironcrown", zone: "sektor_muenster" });
    s = stepEconomyTick(s, 5);
    const up = upgradeBuilding(s, "ore_mine");
    assert.equal(up.ok, true);
    s = up.state;
    const conv = dispatchConvoy(s, {
      destination: "alien_frontier",
      good: "armor_steel",
      amount: 10,
      escortTier: 1,
    });
    assert.equal(conv.ok, true);
    s = conv.state;
    s = setEconomyPolicy(s, { tax: "harsh", propaganda: "martial_zeal" });
    s = stepEconomyTick(s, 25);
    return s;
  };

  const a = runScenario(424242);
  const b = runScenario(424242);
  assert.equal(JSON.stringify(a), JSON.stringify(b));
  assert.equal(a.day, 30);
});

test("Gebäude-Upgrade Stufe 1 -> 2 -> 3 skaliert Durchsatz & Lagerkapazität monoton", () => {
  let s = createEconomyState({ seed: 101, faction: "ironcrown", zone: "kronmark_moor" });
  // Erst 8 Tage sammeln, damit genug Vorräte für Tier 1->2->3 da sind
  s = stepEconomyTick(s, 8);
  const capTier1 = s.storageCap.raw_ore;
  const outTier1 = s.buildings.ore_mine.lastOutput;
  assert.equal(s.buildings.ore_mine.tier, 1);

  const up2 = upgradeBuilding(s, "ore_mine");
  assert.equal(up2.ok, true);
  assert.equal(up2.newTier, 2);
  s = stepEconomyTick(up2.state, 1);
  const capTier2 = s.storageCap.raw_ore;
  const outTier2 = s.buildings.ore_mine.lastOutput;
  assert.ok(capTier2 > capTier1, "Lagerkapazität Tier 2 > Tier 1");
  assert.ok(outTier2 > outTier1 * 1.4, "Durchsatz Tier 2 deutlich > Tier 1");

  // Weiter ansparen für Tier 3
  s = stepEconomyTick(s, 10);
  const up3 = upgradeBuilding(s, "ore_mine");
  assert.equal(up3.ok, true);
  assert.equal(up3.newTier, 3);
  s = stepEconomyTick(up3.state, 1);
  const capTier3 = s.storageCap.raw_ore;
  const outTier3 = s.buildings.ore_mine.lastOutput;
  assert.ok(capTier3 > capTier2, "Lagerkapazität Tier 3 > Tier 2");
  assert.ok(outTier3 > outTier2 * 1.35, "Durchsatz Tier 3 deutlich > Tier 2");
  assert.equal(TIER_THROUGHPUT_SCALE[3], 2.5);

  // Stufe > 3 muss abgelehnt werden
  const up4 = upgradeBuilding(s, "ore_mine");
  assert.equal(up4.ok, false);
});

test("Träger-Zuweisung (assignCarriers) & Engpass-Erkennung (computeBottlenecks)", () => {
  let s = createEconomyState({ seed: 777, faction: "archon", zone: "sektor_muenster" });
  const beforeUsed = getUsedCarriers(s);
  assert.ok(beforeUsed <= s.totalCarriers);

  // Ungültige Route ablehnen
  const badRoute = assignCarriers(s, "gibts_nicht", 1);
  assert.equal(badRoute.ok, false);

  // Überbelegung ablehnen
  const over = assignCarriers(s, "ore_to_foundry", 999);
  assert.equal(over.ok, false);

  // Alle Träger von Erzmine -> Gießerei abziehen -> kritischer Engpass + Gießerei ausgehungert
  const zero = assignCarriers(s, "ore_to_foundry", 0);
  assert.equal(zero.ok, true);
  s = stepEconomyTick(zero.state, 2);

  const bottlenecks = computeBottlenecks(s);
  assert.ok(
    bottlenecks.some((b) => b.kind === "missing_carriers" && b.targetId === "ore_to_foundry" && b.severity === "critical"),
    "Kritischer Träger-Engpass auf ore_to_foundry erkannt",
  );
  assert.ok(
    bottlenecks.some((b) => b.kind === "input_starved" && b.targetId === "foundry"),
    "Ausgehungerte Gießerei erkannt",
  );

  // Träger wieder zuweisen -> Engpass verschwindet
  const restored = assignCarriers(s, "ore_to_foundry", 3);
  assert.equal(restored.ok, true);
  s = stepEconomyTick(restored.state, 2);
  const afterBottlenecks = computeBottlenecks(s);
  assert.equal(
    afterBottlenecks.some((b) => b.kind === "missing_carriers" && b.targetId === "ore_to_foundry"),
    false,
    "Träger-Engpass nach Zuweisung behoben",
  );
});

test("Moral- & Steuer-Engpass wird bei Ausbeutung ohne Propaganda erkannt", () => {
  let s = createEconomyState({
    seed: 9001,
    faction: "ashguild",
    zone: "kronmark_moor",
    policy: { tax: "extortion", propaganda: "none" },
  });
  s = stepEconomyTick(s, 8);
  assert.ok(s.morale < 45, "Moral fällt unter 45 bei Ausbeutungssteuer ohne Propaganda");
  const bottlenecks = computeBottlenecks(s);
  assert.ok(
    bottlenecks.some((b) => b.kind === "low_morale"),
    "low_morale-Engpass erkannt",
  );
});

test("Alle 9 Fraktionen & alle 3 Zonen simulieren 30 Tage sauber mit klaren Fraktionsprofilen", () => {
  const factionTotals = new Map<Stage2FactionId, { steel: number; grain: number; aether: number; credits: number }>();

  for (const faction of CANONICAL_FACTIONS) {
    const profile = getFactionEconomyProfile(faction);
    assert.equal(profile.id, faction);
    for (const zone of CANONICAL_ZONES) {
      let s = createEconomyState({ seed: 2026, faction, zone });
      let steelProd = 0;
      let grainProd = 0;
      let aetherProd = 0;
      let creditProd = 0;
      for (let d = 0; d < 30; d++) {
        s = stepEconomyTick(s, 1);
        assert.ok(s.lastReport !== null);
        // Erste 8 Tage vor Lager-Sättigung für sauberen Durchsatz-Vergleich messen
        if (d < 8) {
          steelProd += s.lastReport.produced.armor_steel;
          grainProd += s.lastReport.produced.grain;
          aetherProd += s.lastReport.produced.aether_raw;
          creditProd += s.lastReport.produced.credits;
        }
        for (const good of ECONOMY_GOODS) {
          const v = s.stockpile[good];
          assert.ok(Number.isFinite(v) && v >= 0, "Stockpile gültig für " + faction + "/" + zone + "/" + good);
        }
      }
      if (zone === "kronmark_moor") {
        factionTotals.set(faction, {
          steel: steelProd,
          grain: grainProd,
          aether: aetherProd,
          credits: creditProd,
        });
      }
    }
  }

  assert.ok(
    factionTotals.get("ironcrown")!.steel > factionTotals.get("wildmark")!.steel,
    "Eiserne Krone produziert mehr Panzerstahl als Wildmark",
  );
  assert.ok(
    factionTotals.get("swarm")!.grain > factionTotals.get("ironcrown")!.grain,
    "Chitin-Schwarm produziert mehr Biomasse/Korn als Eiserne Krone",
  );
  assert.ok(
    factionTotals.get("void_minds")!.aether > factionTotals.get("wildmark")!.aether,
    "Leeren-Denker ernten mehr Roh-Äther als Wildmark",
  );
  assert.ok(
    factionTotals.get("cyber_syndicate")!.credits > factionTotals.get("swarm")!.credits,
    "Cyber-Syndikat erwirtschaftet mehr Credits als Chitin-Schwarm",
  );
});

test("Multi-Zonen-Konvoi zwischen Kronmark-Moor, Sektor Münster & Alien-Frontier", () => {
  let s = createEconomyState({ seed: 1337, faction: "cyber_syndicate", zone: "sektor_muenster" });
  const sameZone = dispatchConvoy(s, { destination: "sektor_muenster", good: "armor_steel", amount: 5 });
  assert.equal(sameZone.ok, false);

  const c1 = dispatchConvoy(s, { destination: "kronmark_moor", good: "armor_steel", amount: 8, escortTier: 2 });
  assert.equal(c1.ok, true);
  assert.equal(c1.convoy?.totalDays, 2);

  const c2 = dispatchConvoy(c1.state, { destination: "alien_frontier", good: "munitions", amount: 6, escortTier: 2 });
  assert.equal(c2.ok, true);
  assert.equal(c2.convoy?.totalDays, 4);

  s = stepEconomyTick(c2.state, 5);
  const resolved = s.convoys.filter((c) => c.status === "arrived" || c.status === "raided");
  assert.equal(resolved.length, 2, "Beide Konvois nach 5 Tagen abgerechnet");
  assert.ok(resolved.every((c) => (c.payoutCredits ?? 0) > 0), "Auszahlung > 0");
});

test("Perchance-Engine: Gewichtungen (item^weight), verschachtelte {tables} & Determinismus", () => {
  assert.deepEqual(parseWeightedEntry("Eisenhagel^3"), { text: "Eisenhagel", weight: 3 });
  assert.deepEqual(parseWeightedEntry("Schatten^0.5"), { text: "Schatten", weight: 0.5 });
  assert.deepEqual(parseWeightedEntry("Klartext"), { text: "Klartext", weight: 1 });

  const customTables = {
    weighted_test: ["Dominant^9", "Selten^1"],
    nested_outer: ["Befehl: {nested_inner} ({Alpha|Beta^4})"],
    nested_inner: ["Stellung halten^2", "Flanke decken^1"],
  };

  const rng1 = createSeededRng("kronmark-perchance-seed");
  const rng2 = createSeededRng("kronmark-perchance-seed");

  let dominantCount = 0;
  for (let i = 0; i < 1000; i++) {
    const pick = evaluateTable("weighted_test", rng1, undefined, { tables: customTables });
    const pick2 = evaluateTable("weighted_test", rng2, undefined, { tables: customTables });
    assert.equal(pick, pick2);
    if (pick === "Dominant") dominantCount++;
  }
  assert.ok(dominantCount > 820 && dominantCount < 960, "Gewichtete Verteilung (~90 %) plausibel: " + String(dominantCount));

  const t1 = expandTemplate("{nested_outer}", createSeededRng(555), undefined, { tables: customTables });
  const t2 = expandTemplate("{nested_outer}", createSeededRng(555), undefined, { tables: customTables });
  assert.equal(t1, t2);
  assert.equal(t1.includes("{"), false);
  assert.equal(t1.includes("}"), false);
});

test("Perchance-Engine: Unique / verbrauchbare Ziehungen ohne Duplikate", () => {
  const customTables = {
    relic_deck: ["Alpha", "Beta", "Gamma", "Delta", "Epsilon"],
  };
  const drawer = createUniqueDrawer("relic_deck", createSeededRng("unique-deck-1"), undefined, customTables);
  const drawn = new Set<string>();
  for (let i = 0; i < 5; i++) {
    drawn.add(drawer.draw());
  }
  assert.equal(drawn.size, 5, "Alle 5 Einträge exakt einmal gezogen");
  assert.equal(drawer.remaining(), 0);

  // Auch über Template-Syntax {rumor_source.unique}
  const rumors = generateMissionRumors("muenster-rumors-7", "sektor_muenster", 4, "ironcrown");
  assert.equal(rumors.length, 4);
  assert.equal(new Set(rumors).size, 4, "4 Missions-Gerüchte sind alle einzigartig");
});

test("Eingebaute Kronmark-Tabellen: Zonen-Filter (Münster/Frontier/Moor) & alle 9 Fraktionen", () => {
  const muensterBriefing = generateSkirmishBriefing("skirmish-ms-1", "sektor_muenster", "ironcrown");
  const muensterBriefing2 = generateSkirmishBriefing("skirmish-ms-1", "sektor_muenster", "ironcrown");
  assert.deepEqual(muensterBriefing, muensterBriefing2);
  assert.equal(muensterBriefing.modifier.includes("{"), false);
  assert.equal(muensterBriefing.rumor.includes("{"), false);

  const loot1 = generateRelicLoot("loot-tier3-99", 3, "void_minds", "alien_frontier");
  const loot2 = generateRelicLoot("loot-tier3-99", 3, "void_minds", "alien_frontier");
  assert.deepEqual(loot1, loot2);
  assert.ok(loot1.name.length > 10 && !loot1.name.includes("{"));

  const senders = new Set<string>();
  for (const faction of CANONICAL_FACTIONS) {
    const zone: ZoneId =
      faction === "void_minds" || faction === "swarm"
        ? "alien_frontier"
        : faction === "ironcrown" || faction === "cyber_syndicate"
          ? "sektor_muenster"
          : "kronmark_moor";
    const dispatch = generateFieldDispatch("dispatch-" + faction, faction, zone);
    assert.ok(dispatch.sender.length > 5 && !dispatch.sender.includes("["));
    assert.ok(dispatch.body.length > 15 && !dispatch.body.includes("{"));
    assert.ok(dispatch.order.length > 15 && !dispatch.order.includes("{"));
    senders.add(dispatch.sender);
  }
  assert.equal(senders.size, 9, "Alle 9 Fraktionen haben eigene Feldmeldungs-Absender");
});

test("Performance-Benchmark: Tages-Tick deutlich unter 1 ms (< 1.0 ms)", () => {
  let state = createEconomyState({ seed: 8888, faction: "ironcrown", zone: "sektor_muenster" });
  // Warmup (100 Ticks)
  state = stepEconomyTick(state, 100);

  const iterations = 1000;
  const durations: number[] = [];
  const totalStart = performance.now();
  for (let i = 0; i < iterations; i++) {
    const t0 = performance.now();
    state = stepEconomyTick(state, 1);
    durations.push(performance.now() - t0);
  }
  const totalMs = performance.now() - totalStart;
  durations.sort((a, b) => a - b);

  const avgMs = totalMs / iterations;
  const p95Ms = durations[Math.floor(iterations * 0.95)];
  const maxMs = durations[durations.length - 1];

  console.log(
    "  BENCHMARK (1000 Tages-Ticks): avg=" +
      avgMs.toFixed(4) +
      " ms | p95=" +
      p95Ms.toFixed(4) +
      " ms | max=" +
      maxMs.toFixed(4) +
      " ms | total=" +
      totalMs.toFixed(2) +
      " ms",
  );

  assert.ok(avgMs < 1.0, "Durchschnittliche Tick-Latenz muss < 1 ms sein (war " + avgMs.toFixed(4) + " ms)");
  assert.ok(p95Ms < 1.0, "p95 Tick-Latenz muss < 1 ms sein (war " + p95Ms.toFixed(4) + " ms)");
});

console.log("\nALL_ECONOMY_TESTS_PASSED (" + String(passed) + "/" + String(passed) + ")");
