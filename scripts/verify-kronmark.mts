import assert from "node:assert/strict";
import {
  activeUnit,
  aiStrike,
  armyMood,
  attackOf,
  attackTarget,
  build,
  castSpell,
  initiative,
  moraleRoll,
  newGame,
  openTown,
  preview,
  restoreGame,
  startSkirmish,
  type Game,
} from "../src/game/engine.ts";
import { MANA_MAX, SPELL_COST, SPELL_IDS } from "../src/game/content.ts";

let passed = 0;
function check(name: string, fn: () => void) {
  fn();
  passed += 1;
  console.log(`PASS ${passed} ${name}`);
}

function bank(g: Game): Game {
  const next = structuredClone(g) as Game;
  next.mode = "town";
  next.focusTown = next.towns[0].id;
  next.players[0].resources = { gold: 20000, wood: 40, ore: 40, crystal: 20, gems: 10 };
  return next;
}

function withTower(g: Game): Game {
  let next = build(bank(g), "watch");
  const town = next.towns.find((t) => t.id === next.focusTown)!;
  town.builtToday = false;
  next = build(next, "spire");
  return next;
}

function fight(g: Game): Game {
  g.players[0].hero.skills = { ...g.players[0].hero.skills, tactics: 2 };
  const next = startSkirmish(g, [{ unitId: "ogre", count: 3 }]);
  if (next.combat) next.combat.mood = ["steady", "steady"];
  return next;
}

check("Moral ist bei gleichem Wurf gleich", () => {
  assert.equal(moraleRoll(3, 1, 0, "high"), moraleRoll(3, 1, 0, "high"));
  assert.equal(moraleRoll(11, 4, 2, "low"), moraleRoll(11, 4, 2, "low"));
});

check("Ruhige Moral hält immer", () => {
  assert.equal(moraleRoll(1, 1, 0, "steady"), "hold");
});

check("Hohe Moral folgt der Saat", () => {
  const n = (3 * 17 + 1 * 13 + 0 * 5) % 100;
  assert.equal(moraleRoll(3, 1, 0, "high"), n < 20 ? "extra" : "hold");
});

check("Niedrige Moral setzt nur aus oder hält", () => {
  const roll = moraleRoll(3, 1, 0, "low");
  assert.ok(roll === "skip" || roll === "hold");
});

check("Ein Volk hebt die Moral", () => {
  assert.equal(armyMood([{ unitId: "pike", count: 10 }, { unitId: "bow", count: 4 }]), "high");
});

check("Gemischtes Heer senkt die Moral", () => {
  assert.equal(armyMood([{ unitId: "pike", count: 10 }, { unitId: "wolf", count: 4 }]), "low");
});

check("Ohne Turm ist das Mana leer", () => {
  const g = newGame(3);
  assert.equal(g.players[0].hero.mana, 0);
  assert.equal(g.players[0].hero.manaMax, 0);
});

check("Magierturm gibt 12/12 Mana", () => {
  const g = withTower(newGame(3));
  assert.equal(g.players[0].hero.mana, MANA_MAX);
  assert.equal(g.players[0].hero.manaMax, MANA_MAX);
});

check("Der Turm gibt weiter +2 Angriff", () => {
  const before = attackOf(newGame(3).players[0].hero);
  const after = attackOf(withTower(newGame(3)).players[0].hero);
  assert.equal(after, before + 2);
});

check("Es gibt genau vier Sprüche", () => {
  assert.deepEqual([...SPELL_IDS], ["haste", "slow", "bolt", "bless"]);
});

check("Eile hebt die Initiative um 2", () => {
  const g = fight(withTower(newGame(3)));
  const att = activeUnit(g.combat!)!;
  const before = initiative(att);
  const next = castSpell(g, "haste");
  const now = activeUnit(next.combat!)!;
  assert.equal(initiative(now), before + 2);
});

check("Bannen senkt die Initiative um 2", () => {
  const g = fight(withTower(newGame(3)));
  const foe = g.combat!.units.findIndex((u) => u.side === 1 && u.count > 0);
  const before = initiative(g.combat!.units[foe]);
  const next = castSpell(g, "slow", foe);
  assert.equal(initiative(next.combat!.units[foe]), before - 2);
});

check("Blitz zieht 12 Leben", () => {
  const g = fight(withTower(newGame(3)));
  const foe = g.combat!.units.findIndex((u) => u.side === 1 && u.count > 0);
  const before = g.combat!.units[foe].topHp;
  const next = castSpell(g, "bolt", foe);
  assert.equal(next.combat!.units[foe].topHp, before - 12);
});

check("Segen liegt auf dem nächsten Hieb", () => {
  const g = fight(withTower(newGame(3)));
  const next = castSpell(g, "bless");
  assert.equal(next.combat!.bless, true);
});

check("Ein Spruch pro Runde", () => {
  const g = fight(withTower(newGame(3)));
  const once = castSpell(g, "haste");
  const twice = castSpell(once, "bless");
  assert.equal(twice.combat!.bless, false);
  assert.equal(twice.note, "Ein Spruch pro Runde.");
});

check("Ein Spruch kostet 3 Mana", () => {
  const g = fight(withTower(newGame(3)));
  const next = castSpell(g, "haste");
  assert.equal(next.players[0].hero.mana, MANA_MAX - SPELL_COST);
});

check("Ohne Mana kein Spruch", () => {
  const g = fight(withTower(newGame(3)));
  g.players[0].hero.mana = 2;
  const next = castSpell(g, "bolt", 1);
  assert.equal(next.note, "Zu wenig Mana.");
});

check("Ohne Feld kein Spruch", () => {
  const g = withTower(newGame(3));
  g.mode = "map";
  const next = castSpell(g, "bless");
  assert.equal(next.note, "Kein Feld.");
});

check("Vorschau und Schlag sind mit Segen gleich", () => {
  const g = castSpell(fight(withTower(newGame(3))), "bless");
  const foe = g.combat!.units.findIndex((u) => u.side === 1 && u.count > 0);
  const look = preview(g, foe)!;
  const struck = attackTarget(g, foe);
  const line = struck.combat?.log.find((entry) => entry.includes("trifft")) ?? "";
  assert.ok(line.includes(String(look.hit)));
  assert.equal(look.note?.includes("Segen"), true);
});

check("Segen macht den Schlag härter", () => {
  const plain = fight(withTower(newGame(3)));
  const blessed = castSpell(structuredClone(plain), "bless");
  const foe = plain.combat!.units.findIndex((u) => u.side === 1 && u.count > 0);
  const a = preview(plain, foe)!.hit;
  const b = preview(blessed, foe)!.hit;
  assert.ok(b > a);
});

check("Die eigene Stadt füllt das Mana", () => {
  const g = withTower(newGame(3));
  const town = g.towns.find((t) => t.owner === 0)!;
  g.players[0].hero.x = town.x;
  g.players[0].hero.y = town.y;
  g.players[0].hero.mana = 1;
  g.mode = "map";
  const next = openTown(g);
  assert.equal(next.players[0].hero.mana, MANA_MAX);
});

check("Die nächste Runde erlaubt wieder einen Spruch", () => {
  let g = castSpell(fight(withTower(newGame(3))), "haste");
  const foe = g.combat!.units.findIndex((u) => u.side === 1 && u.count > 0);
  g = attackTarget(g, foe);
  if (g.combat && activeUnit(g.combat)?.side === 1) g = aiStrike(g);
  assert.equal(g.combat!.round, 2);
  assert.equal(g.combat!.spellUsed, false);
  const next = castSpell(g, "bless");
  assert.equal(next.combat!.bless, true);
});

check("Alter Stand ohne Magie-Felder lädt", () => {
  const born = newGame(4);
  const raw = structuredClone(born) as Game;
  for (const p of raw.players) {
    delete (p.hero as { mana?: number }).mana;
    delete (p.hero as { manaMax?: number }).manaMax;
  }
  const back = restoreGame(raw)!;
  assert.equal(back.players[0].hero.mana, 0);
  assert.equal(back.players[1].hero.manaMax, 0);
});

check("Alter 36×36-Stand bleibt gültig", () => {
  const back = restoreGame(newGame(4))!;
  assert.equal(back.w, 36);
  assert.equal(back.h, 36);
  assert.equal(back.terrain.length, 36 * 36);
});

check("Ein größerer Stand lädt, wenn das Feld passt", () => {
  const big = newGame(4, "off", 48);
  const back = restoreGame(big)!;
  assert.equal(back.w, 48);
  assert.equal(back.terrain.length, 48 * 48);
});

check("Ein Stand ohne Orte und Fürst bricht nicht", () => {
  const raw = newGame(5);
  delete (raw as { sites?: unknown }).sites;
  delete (raw as { lord?: unknown }).lord;
  delete (raw as { quests?: unknown }).quests;
  const back = restoreGame(raw)!;
  assert.deepEqual(back.sites, []);
  assert.equal(back.lord, null);
});

check("Neue Mark kann 48 Felder haben", () => {
  const g = newGame(9, "foe", 48);
  assert.equal(g.w, 48);
  assert.equal(g.h, 48);
});

check("Neue Mark kann 64 Felder haben", () => {
  const g = newGame(9, "off", 64);
  assert.equal(g.w * g.h, g.terrain.length);
});

if (passed !== 28) {
  console.error(`expected 28, got ${passed}`);
  process.exit(1);
}
console.log(`PASS ${passed}/28`);
