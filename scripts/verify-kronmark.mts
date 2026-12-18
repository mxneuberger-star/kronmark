import {
  newGame,
  takeSeat,
  findPath,
  tryMove,
  endTurn,
  openTown,
  build,
  incomeOf,
  preview,
  attackTarget,
  waitTurn,
  aiStrike,
  turnQueue,
  initiative,
  invokeRelic,
  gearLines,
  resolveEvent,
  moraleOf,
  moraleRoll,
  castSpell,
  saveGame,
  loadGame,
  SAVE_KEY,
  MAP_SIZES,
  type Game,
  type Combat,
  type Combatant,
} from "../src/game/engine.ts";
import { UNITS, SPELLS } from "../src/game/content.ts";

let passed = 0;
let failed = 0;
function check(name: string, ok: boolean, detail = "") {
  if (ok) {
    passed++;
    console.log(`PASS: ${name}`);
  } else {
    failed++;
    console.log(`FAIL: ${name}${detail ? " — " + detail : ""}`);
  }
}

function startMapGame(seed = 3, stance: "off" | "foe" | "red" | "blue" = "foe"): Game {
  const g = newGame(seed, stance);
  g.mode = "map";
  return g;
}

function makeUnit(side: 0 | 1, unitId: keyof typeof UNITS, count: number, extra: Partial<Combatant> = {}): Combatant {
  return {
    side,
    unitId,
    count,
    topHp: UNITS[unitId].health,
    acted: false,
    retaliated: false,
    waited: false,
    haste: 0,
    guard: false,
    ...extra,
  };
}

function makeCombat(units: Combatant[], order: number[]): Combat {
  return {
    units,
    order,
    cursor: 0,
    round: 1,
    log: [],
    kind: "monster",
    monsterIndex: null,
    destX: 0,
    destY: 0,
    standX: 0,
    standY: 0,
    waitPhase: false,
    prize: 0,
    relicUsed: false,
    guardUsed: false,
    volley: false,
    bannerStrike: false,
    sureLuck: false,
    exposed: null,
  };
}

function totalHp(u: Combatant) {
  if (u.count <= 0) return 0;
  return (u.count - 1) * UNITS[u.unitId].health + u.topHp;
}

// === PASS 1 CHECKS ===

// 1. Vorschau vs. Schlag (partial hit, lethal hit, sureLuck)
{
  const g = startMapGame();
  g.mode = "combat";
  g.combat = makeCombat(
    [makeUnit(0, "rider", 10), makeUnit(1, "pike", 10)],
    [0, 1]
  );
  const p1 = preview(g, 1)!;
  const defHpBefore = totalHp(g.combat.units[1]);
  const attHpBefore = totalHp(g.combat.units[0]);
  const after = attackTarget(g, 1);
  const actualHit = defHpBefore - totalHp(after.combat!.units[1]);
  const actualBack = attHpBefore - totalHp(after.combat!.units[0]);
  check("Vorschau=Schlag (Erstschlag)", p1.hit === actualHit, `preview=${p1.hit}, actual=${actualHit}`);
  check("Vorschau=Schlag (Gegenschlag nach Verlusten)", p1.back === actualBack, `preview=${p1.back}, actual=${actualBack}`);

  const gKill = structuredClone(g);
  gKill.combat!.units[1].count = 1;
  gKill.combat!.units[1].topHp = 1;
  const pKill = preview(gKill, 1)!;
  const attBeforeKill = totalHp(gKill.combat!.units[0]);
  const afterKill = attackTarget(gKill, 1);
  const actualBackKill = afterKill.combat ? attBeforeKill - totalHp(afterKill.combat.units[0]) : 0;
  check("Vorschau=Schlag (Kill -> kein Gegenschlag)", pKill.back === null && actualBackKill === 0, `preview.back=${pKill.back}, actualBack=${actualBackKill}`);

  const gLuck = structuredClone(g);
  gLuck.combat!.sureLuck = true;
  const pLuck = preview(gLuck, 1)!;
  const defLuckBefore = totalHp(gLuck.combat!.units[1]);
  const attLuckBefore = totalHp(gLuck.combat!.units[0]);
  const afterLuck = attackTarget(gLuck, 1);
  const actualLuckHit = defLuckBefore - totalHp(afterLuck.combat!.units[1]);
  const actualLuckBack = attLuckBefore - totalHp(afterLuck.combat!.units[0]);
  check("Vorschau=Schlag (sureLuck verbraucht vor Gegenschlag)", pLuck.hit === actualLuckHit && pLuck.back === actualLuckBack, `p=(${pLuck.hit},${pLuck.back}) a=(${actualLuckHit},${actualLuckBack})`);
}

// 2. Initiative, turnQueue, Warten, Taktik-Bonus
{
  const g = startMapGame();
  g.mode = "combat";
  g.combat = makeCombat(
    [makeUnit(0, "pike", 5), makeUnit(0, "bow", 5, { haste: 1 }), makeUnit(1, "wolf", 5)],
    [1, 2, 0]
  );
  const qBefore = turnQueue(g.combat);
  check("turnQueue liefert now/later", qBefore.length === 3 && qBefore[0].state === "now" && qBefore[1].state === "later");
  const waited = waitTurn(g);
  const qAfter = turnQueue(waited.combat!);
  const waitedSlot = qAfter.find((s) => s.index === 1);
  check("Warten setzt Haufen ans Rundenende mit Taktik-Bonus", waitedSlot?.state === "wait" && waitedSlot.init === UNITS.bow.speed + 1);
}

// 3. KI: Warten + Kill bevorzugen
{
  const gWait = startMapGame();
  gWait.mode = "combat";
  gWait.combat = makeCombat(
    [makeUnit(1, "pike", 5), makeUnit(0, "rider", 5)],
    [0, 1]
  );
  const afterWait = aiStrike(gWait);
  check("KI wartet bei schnellerem ungezogenem Feind", afterWait.combat!.units[0].waited === true);

  const gKill = startMapGame();
  gKill.mode = "combat";
  gKill.combat = makeCombat(
    [
      makeUnit(1, "rider", 10, { haste: 5 }),
      makeUnit(0, "pike", 1, { topHp: 1 }),
      makeUnit(0, "rider", 20),
    ],
    [0, 1, 2]
  );
  const afterAi = aiStrike(gKill);
  check("KI bevorzugt Kill vor Anchippen", afterAi.combat!.units[1].count === 0 && afterAi.combat!.units[2].count === 20);
}

// 4. Stadtbau + lordHold-Mine
{
  const g = startMapGame();
  g.players[0].resources = { gold: 50000, wood: 50, ore: 50, crystal: 50, gems: 50 };
  const ownTown = g.towns.find((t) => t.owner === 0)!;
  const opened = openTown(g);
  const built1 = build(opened, "market");
  const built2 = build(built1, "archery");
  const town1 = built1.towns.find((t) => t.id === ownTown.id)!;
  const town2 = built2.towns.find((t) => t.id === ownTown.id)!;
  check("Stadtbau: 1 Bau pro Tag", town1.buildings.includes("market") && town1.builtToday && !town2.buildings.includes("archery"));

  const gMine = startMapGame();
  const m = gMine.mines[0];
  m.owner = 0;
  m.lordHold = false;
  const incFree = incomeOf(gMine, 0)[m.resource];
  m.lordHold = true;
  const incHeld = incomeOf(gMine, 0)[m.resource];
  check("Vom Fürsten besetzte Mine zahlt niemandem", incHeld === incFree - m.yield);
}

// 5. Held: Marschstiefel + Rang-Prüfung
{
  const g = startMapGame();
  const h = g.players[0].hero;
  h.worn.boots = "boots";
  h.worn.relic = null;
  h.skills.logistics = 0;
  h.mp = 2;
  const noRank = invokeRelic(g);
  check("Held: Keine Wirkung ohne Rang", noRank.players[0].hero.mp === 2 && !noRank.players[0].hero.trail);

  h.skills.logistics = 1;
  h.skills.pathfinding = 1;
  const lines = gearLines(h);
  const hasEilmarsch = lines.some((l) => l.name === "Eilmarsch" && l.live);
  const afterRelic = invokeRelic(g);
  check("Marschstiefel Eilmarsch im Boots-Slot auslösbar", hasEilmarsch && afterRelic.players[0].hero.mp > 2 && afterRelic.players[0].hero.trail === true);
}

// 6. Aufträge: Schrein, Eremit (+ Jungwyrm), Lager
{
  const g = startMapGame();
  const shrine = g.sites.find((s) => s.kind === "shrine")!;
  g.event = shrine.id;
  const s1 = resolveEvent(g, "a");
  const g1 = s1.players[0].resources.gold;
  s1.event = shrine.id;
  const s2 = resolveEvent(s1, "a");
  check("Schrein einmalig auslösbar", s1.sites.find((s) => s.id === shrine.id)!.used && s2.players[0].resources.gold === g1);

  // While Jungwyrm is alive, Hermit gives 100 Gold & open quest (NOT 800 Gold)
  const gHermitAlive = startMapGame();
  const hermitAlive = gHermitAlive.sites.find((s) => s.kind === "hermit")!;
  const goldAliveBefore = gHermitAlive.players[0].resources.gold;
  gHermitAlive.event = hermitAlive.id;
  const hAlive = resolveEvent(gHermitAlive, "a");
  const qAlive = hAlive.quests.find((q) => q.id === "wyrm");
  check("Eremit zahlt Wyrm-Lohn NICHT solange Jungwyrm lebt", !!qAlive && !qAlive.done && hAlive.players[0].resources.gold === goldAliveBefore + 100);

  // When Jungwyrm is already defeated, Hermit settles Wyrm-Lohn immediately & once
  const gHermitDead = startMapGame();
  gHermitDead.monsters = gHermitDead.monsters.filter((m) => !/wyrm/i.test(m.name) && !m.army.some((a) => a.unitId === "wyrm"));
  const hermitDead = gHermitDead.sites.find((s) => s.kind === "hermit")!;
  const goldDeadBefore = gHermitDead.players[0].resources.gold;
  gHermitDead.event = hermitDead.id;
  const hDead = resolveEvent(gHermitDead, "a");
  const qDead = hDead.quests.find((q) => q.id === "wyrm");
  check("Eremit + Wyrm-Lohn auslösbar wenn Jungwyrm fiel & einmalig", !!qDead?.done && hDead.players[0].resources.gold === goldDeadBefore + 900);

  const gCamp = startMapGame();
  const camp = gCamp.sites.find((s) => s.kind === "camp")!;
  gCamp.event = camp.id;
  const c1 = resolveEvent(gCamp, "b");
  check("Lager einmalig auslösbar", c1.sites.find((s) => s.id === camp.id)!.used === true);
}

// 7. Karte: Zug + Tageswechsel mit Fürst
{
  const gMove = startMapGame();
  const h = gMove.players[0].hero;
  let moved = gMove;
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const p = findPath(gMove, h.x + dx, h.y + dy);
    if (p && p.length > 0) {
      const candidate = tryMove(gMove, h.x + dx, h.y + dy);
      if (candidate.mode === "map" && !candidate.event && candidate.offer == null) {
        moved = candidate;
        break;
      }
    }
  }
  const day1 = takeSeat(endTurn(moved));
  const day2 = takeSeat(endTurn(day1));
  check("Zug auf Karte + Tageswechsel mit Fürst + Tagesreset", day2.day === 2 && day2.players[0].hero.spent.length === 0 && day2.players[0].hero.trail === false);
}

// === PASS 2 CHECKS: MORAL & MAGIE & SAVE-KOMPATIBILITÄT ===

// 8. Moral: Fraktionsmischung + Determinismus
{
  check("Moral: Reine Fraktion gibt +1", moraleOf([{ unitId: "pike", count: 5 }, { unitId: "bow", count: 3 }]) === 1);
  check("Moral: Gemischtes Heer gibt -1", moraleOf([{ unitId: "pike", count: 5 }, { unitId: "wolf", count: 3 }]) === -1);
  check("Moral: Leeres Heer gibt 0", moraleOf([]) === 0);
  const r1 = moraleRoll(3, 2, "pike", 0, 1);
  const r2 = moraleRoll(3, 2, "pike", 0, 1);
  check("Moral: Deterministisch bei gleicher Saat/Runde/Haufen", r1 === r2);
}

// 9. Magie: Magierturm, Zauberbuch, 4 Sprüche, 1/Runde, Segen Vorschau=Schlag, Mana-Auffüllung
{
  const g = startMapGame();
  g.players[0].resources = { gold: 50000, wood: 50, ore: 50, crystal: 50, gems: 50 };
  const ownTown = g.towns.find((t) => t.owner === 0)!;
  ownTown.buildings.push("watch");
  const opened = openTown(g);
  const builtSpire = build(opened, "spire");
  const hero = builtSpire.players[0].hero;
  check("Magie: Magierturm schaltet Zauberbuch & 12/12 Mana frei", (hero.spells?.length ?? 0) === 4 && hero.maxMana === 12 && hero.mana === 12, `spells=${hero.spells?.length}, mana=${hero.mana}/${hero.maxMana}`);

  // Combat with Haste, Slow, Bolt, Bless + 1/round + preview=strike
  const gSpell = structuredClone(builtSpire);
  gSpell.mode = "combat";
  gSpell.combat = makeCombat(
    [makeUnit(0, "rider", 10), makeUnit(1, "pike", 10)],
    [0, 1]
  );

  // Haste on own unit 0 -> +2 init, spellUsed blocks 2nd spell in same round
  const afterHaste = castSpell(gSpell, "haste", 0);
  const initAfterHaste = initiative(afterHaste.combat!.units[0]);
  const manaAfterHaste = afterHaste.players[0].hero.mana!;
  const secondSpellSameRound = castSpell(afterHaste, "slow", 1);
  check("Magie: Eile erhöht Initiative (+2) & sperrt 2. Spruch in derselben Runde", initAfterHaste === UNITS.rider.speed + 2 && manaAfterHaste === 12 - SPELLS.haste.cost && secondSpellSameRound.players[0].hero.mana === manaAfterHaste);

  // Slow on enemy unit 1 -> -2 init (min 1)
  const afterSlow = castSpell(gSpell, "slow", 1);
  check("Magie: Langsam senkt Initiative (-2, min 1)", initiative(afterSlow.combat!.units[1]) === Math.max(1, UNITS.pike.speed - 2));

  // Bolt on enemy unit 1 -> 24 direct damage
  const hpBeforeBolt = totalHp(gSpell.combat.units[1]);
  const afterBolt = castSpell(gSpell, "bolt", 1);
  const boltDmg = hpBeforeBolt - totalHp(afterBolt.combat!.units[1]);
  check("Magie: Direkter Schaden (Blitz) zieht 24 TP ab", boltDmg === 24, `boltDmg=${boltDmg}`);

  // Bless on own unit 0 -> preview === strike!
  const afterBless = castSpell(gSpell, "bless", 0);
  const pBless = preview(afterBless, 1)!;
  const defBeforeBless = totalHp(afterBless.combat!.units[1]);
  const attBeforeBless = totalHp(afterBless.combat!.units[0]);
  const hitAfterBless = attackTarget(afterBless, 1);
  const actualBlessHit = defBeforeBless - totalHp(hitAfterBless.combat!.units[1]);
  const actualBlessBack = attBeforeBless - totalHp(hitAfterBless.combat!.units[0]);
  check("Magie: Segen in Vorschau = Schlag identisch", pBless.hit === actualBlessHit && pBless.back === actualBlessBack && (pBless.note?.includes("Segen") ?? false), `p=(${pBless.hit},${pBless.back},${pBless.note}) a=(${actualBlessHit},${actualBlessBack})`);

  // Mana refill in own town
  const gRefill = structuredClone(builtSpire);
  gRefill.mode = "map";
  gRefill.players[0].hero.mana = 2;
  const reopened = openTown(gRefill);
  check("Magie: Eigene Stadt füllt Mana voll auf", reopened.players[0].hero.mana === reopened.players[0].hero.maxMana);
}

// 10. Abwärtskompatibilität alter Spielstände (ohne Moral/Magie-Felder)
{
  const store = new Map<string, string>();
  (globalThis as unknown as { localStorage: Storage }).localStorage = {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => { store.set(k, v); },
    removeItem: (k: string) => { store.delete(k); },
    clear: () => { store.clear(); },
    key: () => null,
    length: 0,
  };
  const gOld = startMapGame();
  delete (gOld.players[0].hero as Partial<typeof gOld.players[0]["hero"]>).mana;
  delete (gOld.players[0].hero as Partial<typeof gOld.players[0]["hero"]>).maxMana;
  delete (gOld.players[0].hero as Partial<typeof gOld.players[0]["hero"]>).spells;
  saveGame(gOld);
  const loaded = loadGame();
  check("Spielstand: Alter Save ohne Magie-Felder lädt sauber mit Defaults", !!loaded && loaded.players[0].hero.mana === 0 && loaded.players[0].hero.maxMana === 0 && Array.isArray(loaded.players[0].hero.spells) && store.has(SAVE_KEY));
}


// === PASS 3 CHECKS: GROSSKARTEN (g.w x g.h) & 36x36 ALT-SAVE ===
{
  const g84 = startMapGame(3, "foe");
  check("Großkarte: Standardgröße ist 84x84", g84.w === 84 && g84.h === 84 && g84.terrain.length === 84 * 84, `w=${g84.w}, h=${g84.h}`);
  check("Großkarte: Skalierte Objekte & einmaliger Jungwyrm", g84.mines.length >= 16 && g84.monsters.length >= 15 && g84.monsters.filter((m) => /wyrm/i.test(m.name)).length === 1, `mines=${g84.mines.length}, monsters=${g84.monsters.length}`);

  for (const sz of MAP_SIZES) {
    const gs = newGame(3, "foe", sz);
    gs.mode = "map";
    const h = gs.players[0].hero;
    let okMove = false;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const p = findPath(gs, h.x + dx, h.y + dy);
      if (p && p.length > 0) {
        const m = tryMove(gs, h.x + dx, h.y + dy);
        if (m.mode === "map" && !m.event && m.offer == null) {
          const d2 = takeSeat(endTurn(takeSeat(endTurn(m))));
          okMove = d2.day === 2;
          break;
        }
      }
    }
    check(`Großkarte ${sz}x${sz}: Erzeugung, Zug & Tageswechsel mit Fürst`, gs.w === sz && gs.h === sz && okMove);
  }

  // 36x36 legacy save loads losslessly
  const store = new Map<string, string>();
  (globalThis as unknown as { localStorage: Storage }).localStorage = {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => { store.set(k, v); },
    removeItem: (k: string) => { store.delete(k); },
    clear: () => { store.clear(); },
    key: () => null,
    length: 0,
  };
  const g36 = newGame(3, "foe", 36);
  g36.mode = "map";
  saveGame(g36);
  const loaded36 = loadGame();
  check("Großkarte: Alter 36x36-Spielstand lädt verlustfrei", !!loaded36 && loaded36.w === 36 && loaded36.h === 36 && loaded36.terrain.length === 36 * 36);
}

console.log(`\nSummary: ${passed} passed, ${failed} failed`);
process.exit(failed > 0 ? 1 : 0);
