/**
 * Projekt Kronmark — Stufe 2: Deterministische Verifikation fuer Held Max, Character Creator & Dialog-Engine
 * Ausfuehren: npx tsx scripts/verify-rpg.mts
 */

import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

import {
  CANONICAL_FACTION_IDS,
  CANONICAL_ZONE_IDS,
  ORIGIN_IDS,
  createCharacter,
  hashBuildDeterministic,
  projectToGenre,
  validateBuild,
  type CharacterBuildInput,
} from "../src/game/rpg/characterCreator.ts";
import {
  HERO_MAX_PORTRAIT_PATH,
  HERO_MAX_PROFILE,
  toCrpgCharacterSheet,
  toShooterLoadoutHook,
  toStrategyHeroStats,
} from "../src/game/world/heroMax.ts";
import {
  SEKTOR_MUENSTER_RELAIS_SCENE,
  advanceDialogue,
  createDialogueState,
  deterministicD20,
  getAvailableChoices,
} from "../src/game/rpg/dialogueEngine.ts";

let passed = 0;

function test(name: string, fn: () => void): void {
  fn();
  passed += 1;
}

// ---------------------------------------------------------------------------
// 1. Portrait Asset & Static Determinism Gate
// ---------------------------------------------------------------------------

test("Portrait hero-max.webp exists, valid WebP header, within 25-45 KB budget", () => {
  const portraitAbs = path.resolve(process.cwd(), "public/assets/portraits/hero-max.webp");
  assert.ok(fs.existsSync(portraitAbs), "hero-max.webp must exist");
  const buf = fs.readFileSync(portraitAbs);
  assert.equal(buf.subarray(0, 4).toString("ascii"), "RIFF", "Valid RIFF container");
  assert.equal(buf.subarray(8, 12).toString("ascii"), "WEBP", "Valid WEBP signature");
  assert.ok(
    buf.length >= 25_000 && buf.length <= 45_000,
    `Portrait size ${buf.length} bytes should be within 25-45 KB`
  );
});

test("Zero Math.random() in all new RPG/Hero modules", () => {
  const files = [
    "src/game/world/heroMax.ts",
    "src/game/rpg/characterCreator.ts",
    "src/game/rpg/dialogueEngine.ts",
  ];
  for (const rel of files) {
    const content = fs.readFileSync(path.resolve(process.cwd(), rel), "utf8");
    const nonCommentLines = content
      .split("\n")
      .filter((line) => !line.trim().startsWith("*") && !line.trim().startsWith("//"));
    assert.ok(
      !nonCommentLines.join("\n").includes("Math.random"),
      `Math.random found in executable code of ${rel}`
    );
  }
});

// ---------------------------------------------------------------------------
// 2. Hero Max Profile & Multi-Genre Projections
// ---------------------------------------------------------------------------

test("Hero Max canonical profile & build validation", () => {
  assert.equal(HERO_MAX_PROFILE.id, "hero_max");
  assert.equal(HERO_MAX_PROFILE.name, "Max");
  assert.equal(HERO_MAX_PROFILE.portrait, HERO_MAX_PORTRAIT_PATH);
  assert.equal(HERO_MAX_PROFILE.factionId, "ironcrown");
  assert.equal(HERO_MAX_PROFILE.homeZone, "sektor_muenster");
  assert.ok(HERO_MAX_PROFILE.voiceDirection.lines.length >= 8);

  const val = validateBuild(HERO_MAX_PROFILE.baseBuild);
  assert.equal(val.valid, true, `Hero Max baseBuild invalid: ${val.errors.join(", ")}`);
  assert.equal(val.pointsSpent, 24);
});

test("Hero Max multi-genre projections (Strategy, cRPG, Shooter) are deterministic and consistent", () => {
  const strat1 = toStrategyHeroStats();
  const strat2 = toStrategyHeroStats();
  assert.deepEqual(strat1, strat2);
  assert.equal(strat1.genre, "strategy");
  assert.equal(strat1.heroId, "hero_max");
  assert.ok(strat1.attack >= 4 && strat1.defense >= 4 && strat1.leadership >= 5);

  const crpg1 = toCrpgCharacterSheet();
  const crpg2 = toCrpgCharacterSheet();
  assert.deepEqual(crpg1, crpg2);
  assert.equal(crpg1.projection.genre, "crpg");
  assert.equal(crpg1.sheet.id, "hero_max");
  assert.ok(crpg1.sheet.tags.includes("hero_max"));
  assert.ok(crpg1.sheet.tags.includes("perk_trench_command"));

  const shooter1 = toShooterLoadoutHook();
  const shooter2 = toShooterLoadoutHook();
  assert.deepEqual(shooter1, shooter2);
  assert.equal(shooter1.genre, "shooter");
  assert.equal(shooter1.signatureWeapon.id, "wpn_prinzipal_7");
  assert.ok(shooter1.baseHealth >= 180 && shooter1.critMultiplier >= 1.5);

  // Same build hash shared across all 3 genres for cross-genre save compatibility
  assert.equal(strat1.buildHash, crpg1.projection.buildHash);
  assert.equal(strat1.buildHash, shooter1.buildHash);
});

// ---------------------------------------------------------------------------
// 3. Character Creator — All 9 Factions, All 6 Origins, Validation & Hashing
// ---------------------------------------------------------------------------

test("Canonical IDs match exact 9 factions and 3 zones", () => {
  assert.deepEqual([...CANONICAL_FACTION_IDS], [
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
  assert.deepEqual([...CANONICAL_ZONE_IDS], [
    "kronmark_moor",
    "sektor_muenster",
    "alien_frontier",
  ]);
});

test("All 9 canonical factions create valid characters and project cleanly to all 3 genres", () => {
  for (let i = 0; i < CANONICAL_FACTION_IDS.length; i += 1) {
    const factionId = CANONICAL_FACTION_IDS[i];
    const originId = ORIGIN_IDS[i % ORIGIN_IDS.length];
    const draft: CharacterBuildInput = {
      name: `Agent ${factionId}`,
      factionId,
      originId,
      baseAttributes: {
        force: 12,
        reflex: 12,
        fortitude: 12,
        tactics: 12,
        psionics: 12,
        nerve: 12,
      },
      perks: ["trench_command", "deadpan_nerves"],
      flaws: [],
    };
    const sheet = createCharacter(draft);
    assert.equal(sheet.factionId, factionId);
    assert.equal(sheet.reputation[factionId], 25);
    assert.ok(sheet.buildHash.startsWith("KM-BUILD-"));

    const s = projectToGenre(sheet, "strategy");
    const c = projectToGenre(sheet, "crpg");
    const sh = projectToGenre(sheet, "shooter");
    assert.equal(s.buildHash, sheet.buildHash);
    assert.equal(c.buildHash, sheet.buildHash);
    assert.equal(sh.buildHash, sheet.buildHash);
  }
});

test("All 6 origins apply distinct tags and starting items", () => {
  const seenTags = new Set<string>();
  for (const originId of ORIGIN_IDS) {
    const sheet = createCharacter({
      name: `Test ${originId}`,
      factionId: "ironcrown",
      originId,
      baseAttributes: { force: 10, reflex: 10, fortitude: 10, tactics: 10, psionics: 10, nerve: 10 },
      perks: ["coil_marksman"],
      flaws: [],
    });
    assert.ok(sheet.startingItems.length >= 2);
    seenTags.add(sheet.tags.join(","));
  }
  assert.equal(seenTags.size, ORIGIN_IDS.length);
});

test("Build validator rejects over-budget, out-of-range, duplicate perks, and incompatible pairs", () => {
  const overBudget = validateBuild({
    name: "Gierig",
    factionId: "archon",
    originId: "orbital_deserter",
    baseAttributes: { force: 16, reflex: 16, fortitude: 16, tactics: 16, psionics: 10, nerve: 10 },
    perks: [],
    flaws: [],
  });
  assert.equal(overBudget.valid, false);
  assert.ok(overBudget.errors.some((e) => e.includes("Punktebudget")));

  const badConflict = validateBuild({
    name: "Konflikt",
    factionId: "void_minds",
    originId: "void_survivor",
    baseAttributes: { force: 10, reflex: 10, fortitude: 10, tactics: 10, psionics: 14, nerve: 10 },
    perks: ["aether_grounding"],
    flaws: ["aether_migraine"],
  });
  assert.equal(badConflict.valid, false);
  assert.ok(badConflict.errors.some((e) => e.includes("inkompatibel")));

  const dupPerks = validateBuild({
    name: "Doppelt",
    factionId: "ashguild",
    originId: "ashguild_smuggler",
    baseAttributes: { force: 10, reflex: 10, fortitude: 10, tactics: 10, psionics: 10, nerve: 10 },
    perks: ["coil_marksman", "coil_marksman"],
    flaws: [],
  });
  assert.equal(dupPerks.valid, false);
});

test("Deterministic build hash is invariant to perk/flaw order and sensitive to stat changes", () => {
  const baseA: CharacterBuildInput = {
    name: "Max",
    factionId: "ironcrown",
    originId: "ironcrown_veteran",
    baseAttributes: { force: 12, reflex: 12, fortitude: 12, tactics: 14, psionics: 10, nerve: 12 },
    perks: ["trench_command", "deadpan_nerves"],
    flaws: ["gallows_mouth"],
  };
  const baseB: CharacterBuildInput = {
    ...baseA,
    perks: ["deadpan_nerves", "trench_command"],
  };
  const altered: CharacterBuildInput = {
    ...baseA,
    baseAttributes: { ...baseA.baseAttributes, force: 13, reflex: 11 },
  };
  assert.equal(hashBuildDeterministic(baseA), hashBuildDeterministic(baseB));
  assert.notEqual(hashBuildDeterministic(baseA), hashBuildDeterministic(altered));
});

// ---------------------------------------------------------------------------
// 4. Dialogue Engine — Determinism, Immutability, Skill Checks & All Endings
// ---------------------------------------------------------------------------

test("Deterministic d20 stays within [1..20] and varies across salts/seeds", () => {
  const rolls = new Set<number>();
  for (let i = 0; i < 60; i += 1) {
    const r = deterministicD20("seed-alpha", `salt-${i}`);
    assert.ok(r >= 1 && r <= 20 && Number.isInteger(r));
    rolls.add(r);
  }
  assert.ok(rolls.size >= 12, "PRNG should have solid d20 spread");
});

test("Dialogue replay determinism & pure immutability in Sektor Muenster scene", () => {
  const maxSheet = toCrpgCharacterSheet().sheet;
  const init1 = createDialogueState(SEKTOR_MUENSTER_RELAIS_SCENE, maxSheet, { seed: "replay-seed-42" });
  const init2 = createDialogueState(SEKTOR_MUENSTER_RELAIS_SCENE, maxSheet, { seed: "replay-seed-42" });
  const initSnapshot = JSON.stringify(init1);

  assert.equal(SEKTOR_MUENSTER_RELAIS_SCENE.zoneId, "sektor_muenster");
  assert.equal(init1.quests.q_muenster_blackbox, "confrontation_dom_bunker");

  const choices = getAvailableChoices(SEKTOR_MUENSTER_RELAIS_SCENE, init1);
  assert.equal(choices.length, 4);
  assert.ok(choices.every((c) => c.available));

  const step1a = advanceDialogue(SEKTOR_MUENSTER_RELAIS_SCENE, init1, "inspect_courier_blunt");
  const step1b = advanceDialogue(SEKTOR_MUENSTER_RELAIS_SCENE, init2, "inspect_courier_blunt");

  // Input state was never mutated
  assert.equal(JSON.stringify(init1), initSnapshot);
  // Exact replay parity
  assert.deepEqual(step1a, step1b);
  assert.ok(step1a.checkResult !== undefined);
  assert.equal(step1a.checkResult.rollMode, "advantage", "Hero Max has perk_deadpan_nerves advantage");
  assert.equal(step1a.checkResult.rawRolls.length, 2);
});

test("All 4 terminal endings in Sektor Muenster scene are reachable with accurate side effects", () => {
  const maxSheet = toCrpgCharacterSheet().sheet;

  // Ending 1: Syndicate pact (direct deterministic branch)
  const s1 = createDialogueState(SEKTOR_MUENSTER_RELAIS_SCENE, maxSheet, { seed: "end-syndicate" });
  const r1 = advanceDialogue(SEKTOR_MUENSTER_RELAIS_SCENE, s1, "cut_syndicate_deal");
  assert.equal(r1.state.ended, true);
  assert.equal(r1.state.outcomeTag, "syndicate_pact_sealed");
  assert.ok(r1.state.inventory.includes("syndicate_backdoor_token"));
  assert.ok(r1.state.reputation.cyber_syndicate > s1.reputation.cyber_syndicate);

  // Ending 2: Ironcrown victory (find a deterministic seed where command check passes)
  let ironcrownReached = false;
  for (let i = 0; i < 40; i += 1) {
    const st = createDialogueState(SEKTOR_MUENSTER_RELAIS_SCENE, maxSheet, { seed: `iron-seed-${i}` });
    const stepA = advanceDialogue(SEKTOR_MUENSTER_RELAIS_SCENE, st, "seize_bunker_grid");
    if (stepA.checkResult?.passed) {
      const stepB = advanceDialogue(SEKTOR_MUENSTER_RELAIS_SCENE, stepA.state, "claim_for_ironcrown");
      assert.equal(stepB.state.ended, true);
      assert.equal(stepB.state.outcomeTag, "bunker_secured_ironcrown");
      assert.ok(stepB.state.inventory.includes("aasee_orbital_blackbox"));
      ironcrownReached = true;
      break;
    }
  }
  assert.ok(ironcrownReached, "bunker_secured_ironcrown ending must be reachable");

  // Ending 3: Inquisition purge ambush
  let ambushReached = false;
  for (let i = 0; i < 40; i += 1) {
    const st = createDialogueState(SEKTOR_MUENSTER_RELAIS_SCENE, maxSheet, { seed: `ambush-seed-${i}` });
    const stepA = advanceDialogue(SEKTOR_MUENSTER_RELAIS_SCENE, st, "seize_bunker_grid");
    if (stepA.checkResult?.passed) {
      const stepB = advanceDialogue(SEKTOR_MUENSTER_RELAIS_SCENE, stepA.state, "open_fire_on_dorn");
      assert.equal(stepB.state.ended, true);
      assert.equal(stepB.state.outcomeTag, "inquisition_purge_ambush");
      assert.ok(stepB.state.flags.includes("dorn_ambushed_at_dom"));
      ambushReached = true;
      break;
    }
  }
  assert.ok(ambushReached, "inquisition_purge_ambush ending must be reachable");

  // Ending 4: Blackbox psionic breach (using a tech-savvy character or deterministic high roll)
  const muensterHacker = createCharacter({
    name: "Muenster Splice",
    factionId: "cyber_syndicate",
    originId: "muenster_bunker_rat",
    baseAttributes: { force: 8, reflex: 12, fortitude: 10, tactics: 16, psionics: 14, nerve: 12 },
    perks: ["psionic_static", "aether_grounding"],
    flaws: [],
  });
  let breachReached = false;
  for (let i = 0; i < 40; i += 1) {
    const st = createDialogueState(SEKTOR_MUENSTER_RELAIS_SCENE, muensterHacker, { seed: `breach-${i}` });
    const step = advanceDialogue(SEKTOR_MUENSTER_RELAIS_SCENE, st, "splice_blackbox_direct");
    if (step.checkResult?.passed) {
      assert.equal(step.state.ended, true);
      assert.equal(step.state.outcomeTag, "blackbox_psionic_breach");
      assert.ok(step.state.flags.includes("dom_rift_anomaly_revealed"));
      assert.ok(step.state.inventory.includes("muenster_orbital_cipher"));
      breachReached = true;
      break;
    }
  }
  assert.ok(breachReached, "blackbox_psionic_breach ending must be reachable");
});

test("Dialogue engine rejects invalid choice IDs and advancing after terminal node", () => {
  const maxSheet = toCrpgCharacterSheet().sheet;
  const st = createDialogueState(SEKTOR_MUENSTER_RELAIS_SCENE, maxSheet, { seed: "err-test" });
  assert.throws(() => advanceDialogue(SEKTOR_MUENSTER_RELAIS_SCENE, st, "non_existent_choice"));
  const ended = advanceDialogue(SEKTOR_MUENSTER_RELAIS_SCENE, st, "cut_syndicate_deal").state;
  assert.throws(() => advanceDialogue(SEKTOR_MUENSTER_RELAIS_SCENE, ended, "cut_syndicate_deal"));
});

console.log(`RPG_VERIFY_OK: ${passed}/${passed} tests passed`);
