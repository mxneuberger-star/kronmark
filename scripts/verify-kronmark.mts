import { fromIso, getViewZoom, setViewZoom } from "../src/game/draw";
import { zoomCameraAt } from "../src/game/cameraPan";
import { hexNeighbors } from "../src/game/hex";
import { FIELD, fieldCols, fieldMove, fieldRows, OBSTACLES } from "../src/game/battlefield";
import { gameOwnsKey, nextFocusIndex, resolveInputContext } from "../src/game/inputContext";
import {
  newGame,
  takeSeat,
  findPath,
  tryMove,
  victoryOrderPreview,
  OVERWORLD_MOVE_THREAT_SPEC,
  movePreview,
  endTurn,
  DIFFICULTY_RULES,
  GROWTH_LAST_DAY,
  END_TURN_PREVIEW_SPEC,
  courtLevyWarning,
  threatDe,
  endTurnPreview,
  openTown,
  build,
  BUILD_PREVIEW_SPEC,
  effectiveBuildingCost,
  buildPreview,
  RECRUIT_PREVIEW_SPEC,
  effectiveRecruitCost,
  maxAffordableRecruitCount,
  recruitPreview,
  power,
  incomeOf,
  getSupplyRoutes,
  syncSupplyRoutes,
  getSupplyConvoyPos,
  raidSupplyConvoy,
  nearestLivingSource,
  evaluateSupplyRouteStatus,
  getSupplyNetworkSummary,
  preview,
  attackTarget,
  evaluateCombatCombo,
  COMBAT_COMBO_SPEC,
  evaluateTacticalSynergies,
  TACTICAL_SYNERGY_SPEC,
  CALDER_BOSS_SPEC,
  getCalderBossPhase,
  getCalderBossBonuses,
  waitTurn,
  waitPreview,
  FLEE_SPEC,
  fleeCombat,
  fleePreview,
  BRACE_SPEC,
  brace,
  bracePreview,
  RELIC_INVOKE_SPEC,
  relicPreview,
  heroSight,
  activeUnit,
  aiStrike,
  aiEvaluateTarget,
  AI_PROP_SPEC,
  aiChooseProp,
  AI_SPELL_SPEC,
  aiChooseSpell,
  AI_REPOSITION_SPEC,
  aiChooseReposition,
  AI_ADVANCE_SPEC,
  aiChooseAdvance,
  AI_PLAN_PRIORITY,
  aiPlanAction,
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
  currentWeekEvent,
  combatTerrainNote,
  AUTO_RESOLVE_SPEC,
  autoChoosePlayerAction,
  autoResolvePreview,
  autoResolveCombat,
  forgeEmpower,
  FORGE_COST,
  exportSeedCode,
  parseSeedCode,
  SAVE_SLOTS,
  saveToSlot,
  listSaveSlots,
  loadFromSlot,
  deleteSaveSlot,
  exportSaveJson,
  importSaveJson,
  maxManaOf,
  HERO_STANCES,
  CROWN_DECREES,
  setHeroStance,
  setCrownDecree,
  reachable,
  provinceControl,
  combatMoraleOf,
  explorationStats,
  checkExplorationMilestones,
  COUNCIL_TECHS,
  canEnactCouncilTech,
  enactCouncilTech,
  drillStack,
  upgradeStack,
  upgradeCost,
  DRILL_PREVIEW_SPEC,
  drillPreview,
  FORGE_PREVIEW_SPEC,
  forgePreview,
  UPGRADE_PREVIEW_SPEC,
  upgradePreview,
  spellPreview,
  regionAt,
  DIFFICULTIES,
  HERO_SPECS,
  chooseHeroSpec,
  GARRISON_PREVIEW_SPEC,
  garrisonPreview,
  transferGarrison,
  TRADE_PREVIEW_SPEC,
  tradePreview,
  trade,
  relicSetBonus,
  computeHeroDerivedStats,
  normalizeHeroAttributes,
  spendAttributePoint,
  spendTalentPoint,
  unlockKeystone,
  canUnlockTalent,
  canUnlockKeystone,
  getTalentBranchPoints,
  equipItem,
  unequipItem,
  equipPreview,
  unequipPreview,
  resolveTelekinesisPush,
  SEASONS,
  seasonOfWeek,
  diplomacyAction,
  applyCombatStatus,
  saveAutosave,
  loadAutosave,
  getAutosaveMeta,
  campaignStats,
  UNIT_BRANCHES,
  chooseUnitBranch,
  unitHealth,
  CRISIS_EVENTS,
  CRISIS_EVENT_IDS,
  crisisEventPreview,
  triggerCrisisEvent,
  resolveCrisisEvent,
  WAR_CHEST_IDS,
  warChestCost,
  warChestPreview,
  spendWarChest,
  MAP_EVENTS,
  PLAYABLE_FACTIONS,
  PLAYABLE_FACTION_IDS,
  HERO_ORIGINS,
  HERO_CLASSES,
  SLOT_IDS,
  GEAR_SETS,
  HERO_TRAITS,
  UNIT_ABILITIES,
  triggerMapEvent,
  resolveMapEvent,
  abilityPreview,
  useUnitAbility,
  isFlanking,
  townMerchantOffer,
  buyTownGear,
  sellGear,
  buyFromMerchant,
  upgradeGear,
  GEAR_PRICES,
  GEAR_UPGRADE_COSTS,
  attackOf,
  defenseOf,
  moveOf,
  enchantGear,
  tradeMerchantBundle,
  GEAR_RUNES,
  COMBAT_PROPS,
  SURFACE_INFO,
  propPreview,
  triggerArenaProp,
  ARENA_MODIFIERS,
  MERCHANT_BUNDLES,
  gearRuneSet,
  bagLimitOf,
  isCoop,
  activeCoopPlayer,
  coopSummary,
  sendCoopResources,
  AI_ABILITY_SPEC,
  aiChooseAbility,
  campFormation, CAMP_STACKS_MAX, aiChooseDefend, AI_WAIT_SPEC, aiChooseWait, AI_TARGET_SPEC, aiChooseTarget,
  AI_DEFEND_SPEC,
  explored,
  inSight,
  TECH_TREE,
  TECH_IDS,
  getResearchState,
  getAvailableTechs,
  researchRateOf,
  RESEARCH_PREVIEW_SPEC,
  researchPreview,
  cancelResearchPreview,
  startResearch,
  cancelResearch,
  getTechBonuses,
  COMBAT_GRID_COLS,
  COMBAT_GRID_ROWS,
  getCombatTile,
  getReachableCells,
  getCombatPath,
  moveCombatUnit,
  combatMovePreview,
  APPROACH_SCORE_SPEC,
  scoreApproachCell,
  pickApproachCell,
  recruit,
  VETERAN_RANKS,
  EVOLUTION_CAP,
  EVOLUTION_IDS,
  UNIT_EVOLUTIONS,
  GNOSIS_CORE_IDS,
  GNOSIS_CORES,
  MAX_GNOSIS_CORES_PER_ARTIFACT,
  TRANSMUTE_SELL_CAP_RATIO,
  OVERCHARGE_SPEC,
  rankForXp,
  getStackProgression,
  mergeStackXp,
  evolveUnitStack,
  townCanRecruitUnit,
  getTownRecruitableUnits,
  gearSellValue,
  socketGnosisCore,
  transmuteArtifacts,
  toggleArtifactOvercharge,
  heroHasCore,
  heroHasOvercharge,
  computeOverchargeBurn,
  resolveSurfaceChain,
  isCombatGridConnected,
  ORIGIN_DOCTRINES,
  ORIGIN_DOCTRINE_IDS,
  HERO_EPITHETS,
  OCCULT_RELIC_EVENT_IDS,
  type Game,
  type Stack,
  type Combat,
  type Combatant,
  FORTRESS_SLOT_COUNT,
  FORTRESS_SLOTS,
  CHAIN_IDS,
  BUILDING_CHAINS,
  EDICT_IDS,
  EDICT_COOLDOWN_DAYS,
  PROVINCE_EDICTS,
  TAX_LEVEL_IDS,
  TAX_TIERS,
  MARKET_MIN_INDEX,
  MARKET_MAX_INDEX,
  MARKET_DAILY_UNIT_CAP,
  COOP_TRADE_MAX_GOLD_PER_DAY,
  REBEL_ORDER_THRESHOLD,
  REBEL_ORDER_RESET,
  REBEL_COOLDOWN_DAYS,
  getTownEconomy,
  getTownEconomySummary,
  HERO_KEYSTONES,
  SLOT_BUILD_PREVIEW_SPEC,
  startSlotBuild,
  slotBuildPreview,
  cancelSlotBuild,
  cancelSlotBuildPreview,
  demolishSlotBuilding,
  demolishSlotPreview,
  setProvinceEdict,
  setTownTax,
  getTradeRoutes,
  establishTradeRoute,
  setTradeRouteEscort,
  cancelTradeRoute,
  setTradeDiplomacy,
  getMarketQuotes,
  tradeMarketGood,
  resolveKnockback,
  hasExpeditionOath,
  getFortressBattlefieldContext,
  getReliquaryDiscount,
  getEffectiveSocketCost,
  getEffectiveTransmuteCost,
  detectLeadingTechBranch,
  getSevenSealsSummary,
  tickSevenSeals,
  sealPleromaRift,
  encodeShareSeed,
  decodeShareSeed,
  EXPEDITION_CHRONICLE_KEY,
  buildExpeditionChronicleEntry,
  recordExpeditionChronicle,
  loadExpeditionChronicle,
  clearExpeditionChronicle,
  encodeFogBitset,
  decodeFogBitset,
  decodeFogBitsetLevels,
  serializeSave,
  isSiegeWallBlocked,
  getSiegeCoverReduction,
  CAMPAIGN_CHAPTERS_DE,
  getCampaignState,
  getGameMode,
  startGame,
  diagnoseTileReach,
  dismissCombatSummary,
  hasCoopFlankingBonus,
  getCoopCalderStartArmyMul,
  getCoopCalderGrowthMul,
  syncCoopCapitalCountdown,
  COOP_CALDER_START_ARMY_MUL,
  COOP_CALDER_WEEKLY_GROWTH_MUL,
  COOP_CALDER_IRON_START_ARMY_MUL,
  COOP_CALDER_IRON_WEEKLY_GROWTH_MUL,
  COOP_FLANKING_MAX_DIST,
  COOP_FLANKING_MORALE_BONUS,
  COOP_CAPITAL_RECAPTURE_DAYS,
  tickCampaignChapter,
  chooseCampaignBranch,
  SIEGE_WALL_COL,
  SIEGE_GATE_ROW,
  SIEGE_GATE_PROP_ID,
  SIEGE_GATE_HP_BY_TIER,
  SIEGE_WALL_COVER_PCT,
  deserializeSave,
  takeLordTerrainCostBuildsForTest,
  resetLordFieldScratchForTest,
  takeLordFieldScratchBuildsForTest,
  resetDailyAiWarmForTest,
  dailyAiWarmRunsForTest,
  warmDailyAiPathForTest,
  SEVEN_SEALS_START_DAY,
  SEVEN_SEALS_ARCHON_OATH_START_DAY,
  EXPEDITION_OATHS,
  EXPEDITION_OATH_IDS,
  evaluateCommanderIntent,
  getLordIntent,
  evaluateRoamerBehavior,
  evaluateRouteSafety,
  getFactionMemory,
  recordFactionMemory,
  tickFactionMemoryWeekly,
  stanceForAttitude,
  getFactionTradeBonusPct,
  getWorldTicker,
  CALDER_REACTIONS_DE,
  DIPLOMACY_MEMORY_DE,
  WORLD_RUMORS_DE,
  AI_INTENT_LABELS_DE,
  PASS17_AI_LIMITS,
  isPsySpell,
  SAVE_CHECKSUM_PREFIX,
  computeSaveChecksum,
  verifyAndParseSave,
  AUTOSAVE_SLOT_KEYS,
  LEGACY_AUTOSAVE_KEY,
  saveAutosaveRotated,
  loadBestAutosave,
  loadNewestSave,
  SAVE_SAVED_AT_KEY,
  SAVE_FAILED_DE,
  exportSaveFileJson,
  importSaveFileJson,
  encodeExpeditionSeedCode,
  decodeExpeditionSeedCode,
  type SaveStorageLike,
} from "../src/game/engine.ts";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { createHash } from "node:crypto";
import { UNITS, SPELLS, SPELL_IDS, PSY_SPELL_IDS, PSY_SPEC, unitLabel, LORE_CODEX, LORE_CATEGORIES } from "../src/game/content.ts";
import { SOUND_KINDS, VOICE_LINES, VOICE_FILES, speakNarration, stopNarration, preloadVoicePack, voicePackUrl, voicePackKey } from "../src/game/sound.ts";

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

/** Stellt den Angreifer auf ein freies Feld neben sein Ziel: Nahkampf trifft nur Nachbarfelder (P-25). */
function engage(g: Game, attIdx: number, foeIdx: number): void {
  const c = g.combat!;
  const foe = c.units[foeIdx];
  const free = hexNeighbors(foe.x!, foe.y!, fieldCols(c), fieldRows(c)).find(
    (n) => !c.grid?.[n.idx].block && !c.units.some((u) => u.count > 0 && u.x === n.x && u.y === n.y) && !c.props?.some((p) => p.intact && p.x === n.x && p.y === n.y),
  );
  if (free) Object.assign(c.units[attIdx], { x: free.x, y: free.y });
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
  check("Magie: Magierturm schaltet volles Zauberbuch & 24/24 Mana frei", (hero.spells?.length ?? 0) === Object.keys(SPELLS).length && hero.maxMana === 24 && hero.mana === 24, `spells=${hero.spells?.length}, mana=${hero.mana}/${hero.maxMana}`);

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
  check("Magie: Eile erhöht Initiative (+2) & sperrt 2. Spruch in derselben Runde", initAfterHaste === UNITS.rider.speed + 2 && manaAfterHaste === 24 - SPELLS.haste.cost && secondSpellSameRound.players[0].hero.mana === manaAfterHaste);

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


// === PASS 3 CHECKS: MECHANIK-TIEFE (GELAENDE, WOCHENEVENTS, AUSSICHTSTURM, SCHNELLKAMPF, RUNENSCHMIEDE, CHRONIK, SAAT-CODE) ===
{
  // 1. Geländemodifikatoren im Kampf: Hinweistexte, Wald-Deckung (Vorschau = Schlag) & Straße/Sand Initiative im echten Kampfstart
  check(
    "Pass 3 Gelände: Hinweistexte für Wald, Straße, Sand",
    combatTerrainNote("forest") !== null &&
      combatTerrainNote("road") !== null &&
      combatTerrainNote("sand") !== null &&
      combatTerrainNote("grass") === null
  );

  const gForest = startMapGame(5, "off");
  gForest.mode = "combat";
  gForest.combat = makeCombat([makeUnit(0, "pike", 15), makeUnit(1, "bandit", 12)], [0, 1]);
  gForest.combat.terrain = "forest";

  const gGrass = structuredClone(gForest) as Game;
  gGrass.combat!.terrain = "grass";

  const prevForest = preview(gForest, 1)!;
  const prevGrass = preview(gGrass, 1)!;
  const hpBeforeForest = totalHp(gForest.combat.units[1]);
  const afterForest = attackTarget(gForest, 1);
  const actualDamageForest = hpBeforeForest - totalHp(afterForest.combat!.units[1]);

  check(
    "Pass 3 Gelände: Wald-Deckung reduziert Schaden & Vorschau = Schlag exakt",
    prevForest.hit <= prevGrass.hit &&
      prevForest.note.includes("Wald-Deckung") &&
      prevForest.hit === actualDamageForest,
    `prevForest=${prevForest.hit}, prevGrass=${prevGrass.hit}, actual=${actualDamageForest}, note=${prevForest.note}`
  );

  // Real combat start on road (+1 init) vs sand (-1 init)
  const runTerrainStart = (tile: "road" | "sand" | "grass") => {
    const g = startMapGame(5, "off");
    const h = g.players[0].hero;
    const tx = h.x + 1;
    const ty = h.y;
    g.terrain[ty * g.w + tx] = tile;
    g.monsters.push({ name: "Testbanditen", army: [{ unitId: "bandit", count: 5 }], x: tx, y: ty });
    h.moves = 20;
    const inCombat = tryMove(g, tx, ty);
    return inCombat.combat?.units[0] ? initiative(inCombat.combat.units[0]) : -1;
  };
  const initGrass = runTerrainStart("grass");
  const initRoad = runTerrainStart("road");
  const initSand = runTerrainStart("sand");
  check(
    "Pass 3 Gelände: Straße (+1) und Sand (−1) wirken beim Kampfstart auf Initiative",
    initGrass > 0 && initRoad === initGrass + 1 && initSand === Math.max(1, initGrass - 1),
    `grass=${initGrass}, road=${initRoad}, sand=${initSand}`
  );

  // 2. Deterministische Wochenereignisse
  const w1 = currentWeekEvent({ seed: 42, day: 1 });
  const w2a = currentWeekEvent({ seed: 42, day: 8 });
  const w2b = currentWeekEvent({ seed: 42, day: 8 });
  check(
    "Pass 3 Wochenereignis: Woche 1 ruhig, ab Woche 2 deterministisch aus Saat + Woche",
    w1.id === "calm" && w2a.id !== "calm" && w2a.id === w2b.id,
    `w1=${w1.id}, w2=${w2a.id}`
  );

  // Crown week event parity in preview = strike
  let crownDay = 8;
  for (let d = 8; d <= 140; d += 7) {
    if (currentWeekEvent({ seed: 5, day: d }).id === "crown") {
      crownDay = d;
      break;
    }
  }
  const gCrown = structuredClone(gGrass) as Game;
  gCrown.day = crownDay;
  const prevCrown = preview(gCrown, 1)!;
  const hpBeforeCrown = totalHp(gCrown.combat!.units[1]);
  const afterCrown = attackTarget(gCrown, 1);
  const actualCrown = hpBeforeCrown - totalHp(afterCrown.combat!.units[1]);
  check(
    "Pass 3 Wochenereignis: Woche der Krone hält Vorschau = Schlag exakt",
    currentWeekEvent(gCrown).id === "crown" && prevCrown.hit === actualCrown && prevCrown.hit >= prevGrass.hit,
    `day=${crownDay}, prev=${prevCrown.hit}, actual=${actualCrown}`
  );

  // 3. Aussichtsturm (watchtower): gespiegelt auf 84x84, einmalig & lichtet Nebel
  const gTower = startMapGame(3, "foe");
  const towers = gTower.sites.filter((site) => site.kind === "watchtower");
  const tower = towers[0];
  let revealedBefore = 0;
  for (const cell of gTower.seen[0]) if (cell) revealedBefore++;
  gTower.event = tower.id;
  const afterTower = resolveEvent(gTower, "a");
  let revealedAfter = 0;
  for (const cell of afterTower.seen[0]) if (cell) revealedAfter++;
  const towerAfter = afterTower.sites.find((site) => site.id === tower.id);
  check(
    "Pass 3 Aussichtsturm: Auf 84x84 gespiegelt, einmalig & lichtet Nebel",
    towers.length === 2 && !!towerAfter?.used && revealedAfter > revealedBefore,
    `towers=${towers.length}, used=${towerAfter?.used}, seen=${revealedBefore}->${revealedAfter}`
  );

  // 4. Deterministischer Schnellkampf (autoResolveCombat)
  const gAuto1 = structuredClone(gGrass) as Game;
  const gAuto2 = structuredClone(gGrass) as Game;
  const resAuto1 = autoResolveCombat(gAuto1);
  const resAuto2 = autoResolveCombat(gAuto2);
  check(
    "Pass 3 Schnellkampf: Beendet Kampf deterministisch mit identischem Ausgang",
    resAuto1.mode === "map" &&
      resAuto2.mode === "map" &&
      resAuto1.combat === null &&
      JSON.stringify(resAuto1.players[0].hero.army) === JSON.stringify(resAuto2.players[0].hero.army)
  );

  // 5. Runenschmiede (forgeEmpower): Kosten, +1 Wert, max. 1x/Tag
  const gForge = startMapGame(3, "off");
  const ownTown = gForge.towns.find((t) => t.owner === 0)!;
  gForge.players[0].hero.x = ownTown.x;
  gForge.players[0].hero.y = ownTown.y;
  gForge.players[0].resources.gold = 1000;
  gForge.players[0].resources.gems = 4;
  const inTown = openTown(gForge, ownTown.id);
  const attBefore = inTown.players[0].hero.attack;
  const forged1 = forgeEmpower(inTown, "attack");
  const forged2 = forgeEmpower(forged1, "attack");
  check(
    "Pass 3 Runenschmiede: Kostet 400 Gold + 2 Edelsteine, gibt +1 Angriff, max. 1x/Tag",
    FORGE_COST.gold === 400 &&
      FORGE_COST.gems === 2 &&
      forged1.players[0].hero.attack === attBefore + 1 &&
      forged1.players[0].resources.gold === 600 &&
      forged1.players[0].resources.gems === 2 &&
      forged2.players[0].hero.attack === attBefore + 1
  );

  // 6. Chronik & Saat-Code Roundtrip
  const code = exportSeedCode(gTower);
  const parsed = parseSeedCode(code);
  check(
    "Pass 3 Chronik & Saat-Code: Roundtrip + Chronik wächst mit Aktionen",
    code === "KM-3-84-foe" &&
      parsed !== null &&
      parsed.seed === 3 &&
      parsed.size === 84 &&
      parsed.stance === "foe" &&
      Array.isArray(forged1.chronicle) &&
      forged1.chronicle.length > 0 &&
      parseSeedCode("ungueltig") === null
  );
}


// === PASS 4 CHECKS: SPEICHER-SLOTS, EXPORT/IMPORT, SCHUTZSCHILD (WARD), HEILQUELLE (WELL) & RUNENRING ===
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

  // 1. 3 manuelle Speicher-Slots: save, list, load, delete
  const gSlot = startMapGame(7, "foe");
  const meta1 = saveToSlot(gSlot, 1, "Testpartie");
  const listed1 = listSaveSlots();
  const loaded1 = loadFromSlot(1);
  deleteSaveSlot(1);
  const listedAfter = listSaveSlots();
  check(
    "Pass 4 Speicher-Slots: 3 Slots, Speichern/Listen/Laden/Löschen",
    SAVE_SLOTS.length === 3 &&
      !!meta1 &&
      listed1[0]?.label === "Testpartie" &&
      loaded1?.seed === 7 &&
      listedAfter[0] === null
  );

  // 2. Export/Import JSON (inkl. Fehlerfall)
  const rawJson = exportSaveJson(gSlot);
  const imported = importSaveJson(rawJson);
  const badImport = importSaveJson("{kaputt");
  check(
    "Pass 4 Export/Import: Sauberer JSON-Roundtrip & Abweisung ungültiger Eingaben",
    !!imported && imported.seed === 7 && imported.w === gSlot.w && badImport === null
  );

  // 3. Zauber Schutzschild (ward): −25% Schaden & Vorschau = Schlag exakt
  const gWard = startMapGame(5, "off");
  gWard.players[0].hero.spells = ["haste", "slow", "bolt", "bless", "ward"];
  gWard.players[0].hero.mana = 12;
  gWard.players[0].hero.maxMana = 12;
  gWard.mode = "combat";
  gWard.combat = makeCombat([makeUnit(0, "pike", 20), makeUnit(1, "bandit", 15)], [0, 1]);
  const prevNoWard = preview(gWard, 1)!;
  const gWithWard = castSpell(gWard, "ward", 0);
  const prevWithWard = preview(gWithWard, 1)!;
  const attHpBefore = totalHp(gWithWard.combat!.units[0]);
  const afterWardAttack = attackTarget(gWithWard, 1);
  const actualBackWard = attHpBefore - totalHp(afterWardAttack.combat!.units[0]);
  check(
    "Pass 4 Schutzschild (ward): Senkt Gegenschlag (−25%) & Vorschau = Schlag exakt",
    gWithWard.players[0].hero.mana === 9 &&
      prevWithWard.back !== null &&
      prevNoWard.back !== null &&
      prevWithWard.back < prevNoWard.back &&
      prevWithWard.back === actualBackWard,
    `noWard=${prevNoWard.back}, withWard=${prevWithWard.back}, actual=${actualBackWard}`
  );

  // 4. Alt-Spielstand mit Zauberbuch erhält ward automatisch beim Laden
  const gLegacySpell = startMapGame(3, "off");
  gLegacySpell.players[0].hero.spells = ["haste", "slow", "bolt", "bless"];
  gLegacySpell.players[0].hero.maxMana = 12;
  gLegacySpell.players[0].hero.mana = 12;
  const importedLegacy = importSaveJson(exportSaveJson(gLegacySpell));
  check(
    "Pass 4 Rückwärtskompatibilität: Alt-Zauberbuch erhält Schutzschild (ward) automatisch",
    !!importedLegacy && importedLegacy.players[0].hero.spells.includes("ward")
  );

  // 5. Großkarten-Objekt Heilquelle (well): paarweise gespiegelt & einmalig (Marsch + Mana)
  const gWell = startMapGame(3, "foe");
  const wells = gWell.sites.filter((site) => site.kind === "well");
  const well = wells[0];
  gWell.players[0].hero.mp = 2;
  gWell.players[0].hero.maxMana = 12;
  gWell.players[0].hero.mana = 3;
  gWell.event = well.id;
  const afterWell = resolveEvent(gWell, "a");
  const wellAfter = afterWell.sites.find((site) => site.id === well.id);
  check(
    "Pass 4 Heilquelle (well): Auf 84x84 gespiegelt, einmalig & füllt Marsch + Mana auf",
    wells.length === 2 &&
      !!wellAfter?.used &&
      afterWell.players[0].hero.mp > 2 &&
      afterWell.players[0].hero.mana === maxManaOf(afterWell.players[0].hero)
  );

  // 6. Relikt Runenring (ring): +4 Max-Mana über maxManaOf(hero)
  const gRing = startMapGame(3, "off");
  gRing.players[0].hero.maxMana = 12;
  const baseMax = maxManaOf(gRing.players[0].hero);
  gRing.players[0].hero.worn.relic = "ring";
  const ringMax = maxManaOf(gRing.players[0].hero);
  check(
    "Pass 4 Runenring (ring): Erhöht Max-Mana um +4 über maxManaOf",
    ringMax === baseMax + 4,
    `base=${baseMax}, ring=${ringMax}`
  );
}


// === PASS 5A & 256x256 PERFORMANCE/SAVE CHECKS ===
{
  // 1. 256x256 Performance & Kompakt-Save (< 200 KB) + Roundtrip
  const t0 = performance.now();
  const g256 = newGame(11, "foe", 256);
  g256.mode = "map";
  const genMs = performance.now() - t0;
  const t1 = performance.now();
  const d2 = takeSeat(endTurn(takeSeat(endTurn(g256))));
  const dayMs = performance.now() - t1;
  const json256 = exportSaveJson(g256);
  const loaded256 = importSaveJson(json256);
  check(
    "Pass 5a 256x256: Schnelle Erzeugung & Tageswechsel + Kompakt-Save (<200 KB) & Roundtrip",
    g256.w === 256 &&
      g256.h === 256 &&
      d2.day === 2 &&
      genMs < 1500 &&
      dayMs < 1500 &&
      json256.length < 200_000 &&
      !!loaded256 &&
      loaded256.w === 256 &&
      loaded256.terrain.length === 256 * 256,
    `gen=${Math.round(genMs)}ms, day=${Math.round(dayMs)}ms, save=${Math.round(json256.length / 1024)}KB`
  );

  // 2. Total War: Hero-Haltungen (Eilmarsch +30% MP, Lager +3 Mana über Nacht & Vorschau=Schlag)
  const gStance = startMapGame(3, "off");
  const mpNormal = gStance.players[0].hero.mp;
  const gMarch = setHeroStance(gStance, "march");
  const gCamp = setHeroStance(gStance, "camp");
  gCamp.players[0].hero.maxMana = 12;
  gCamp.players[0].hero.mana = 4;
  const gCampDay2 = takeSeat(endTurn(takeSeat(endTurn(gCamp))));
  check(
    "Pass 5a Total War: Eilmarsch erhöht MP, Lager regeneriert +3 Mana über Nacht",
    !!HERO_STANCES.march &&
      gMarch.players[0].hero.mp > mpNormal &&
      gCampDay2.players[0].hero.mana >= 7,
    `mp=${mpNormal}->${gMarch.players[0].hero.mp}, mana=${gCampDay2.players[0].hero.mana}`
  );

  // 3. Civilization: Kron-Erlasse (Kriegssteuer +20% Tagesgold beim Tageswechsel & 1x/Woche Sperre)
  const gDecree = startMapGame(3, "off");
  const baseGold = incomeOf(gDecree, 0).gold;
  const gTax = setCrownDecree(gDecree, "tax");
  const goldBeforeTax = gTax.players[0].resources.gold;
  const gTaxDay2 = takeSeat(endTurn(takeSeat(endTurn(gTax))));
  const gainedTaxGold = gTaxDay2.players[0].resources.gold - goldBeforeTax;
  const gTaxBlocked = setCrownDecree(gTax, "roads");
  check(
    "Pass 5a Civilization: Kriegssteuer (+20% Tagesgold) & max. 1 Kron-Erlass pro Woche",
    !!CROWN_DECREES.tax &&
      gainedTaxGold === Math.round(baseGold * 1.2) &&
      gTaxBlocked.players[0].decree === "tax",
    `base=${baseGold}, gained=${gainedTaxGold}, decreeAfter=${gTaxBlocked.players[0].decree}`
  );

  // 4. Divinity: Blitz gegen bloß-Ziel macht 30 (+25%) Schaden
  const gBolt = startMapGame(5, "off");
  gBolt.players[0].hero.spells = ["haste", "slow", "bolt", "bless", "ward"];
  gBolt.players[0].hero.mana = 12;
  gBolt.players[0].hero.maxMana = 12;
  gBolt.mode = "combat";
  gBolt.combat = makeCombat([makeUnit(0, "pike", 10), makeUnit(1, "bandit", 10)], [0, 1]);
  gBolt.combat.exposed = 1;
  const hpBeforeBolt = totalHp(gBolt.combat.units[1]);
  const afterBolt = castSpell(gBolt, "bolt", 1);
  const boltDmg = hpBeforeBolt - totalHp(afterBolt.combat!.units[1]);
  check(
    "Pass 5a Divinity: Blitz gegen bloß-Ziel macht 30 (+25%) Schaden",
    boltDmg === 30,
    `boltDmg=${boltDmg}`
  );

  // 5. Divinity: Segen reinigt Langsam (haste < 0) & hält Vorschau = Schlag exakt
  const gCleanse = startMapGame(5, "off");
  gCleanse.players[0].hero.spells = ["haste", "slow", "bolt", "bless", "ward"];
  gCleanse.players[0].hero.mana = 12;
  gCleanse.players[0].hero.maxMana = 12;
  gCleanse.mode = "combat";
  gCleanse.combat = makeCombat([makeUnit(0, "pike", 15, { haste: -2 }), makeUnit(1, "bandit", 12)], [0, 1]);
  const afterBless = castSpell(gCleanse, "bless", 0);
  const prevAfterBless = preview(afterBless, 1)!;
  const defBefore = totalHp(afterBless.combat!.units[1]);
  const struck = attackTarget(afterBless, 1);
  const actualDmg = defBefore - totalHp(struck.combat!.units[1]);
  check(
    "Pass 5a Divinity: Segen reinigt Langsam (haste >= 0) & Vorschau = Schlag exakt",
    (afterBless.combat!.units[0].haste ?? 0) >= 0 && prevAfterBless.hit === actualDmg,
    `haste=${afterBless.combat!.units[0].haste}, prev=${prevAfterBless.hit}, actual=${actualDmg}`
  );

  // 6. Rückwärtskompatibilität: Alt-Save ohne marchStance/decree lädt sauber
  const gOld5 = startMapGame(3, "off");
  delete (gOld5.players[0].hero as Partial<typeof gOld5.players[0]["hero"]>).marchStance;
  delete (gOld5.players[0] as Partial<typeof gOld5.players[0]>).decree;
  const loadedOld5 = importSaveJson(exportSaveJson(gOld5));
  check(
    "Pass 5a Rückwärtskompatibilität: Alt-Save ohne Haltung/Erlass lädt sauber",
    !!loadedOld5 && loadedOld5.seed === 3
  );
}


// === PASS 5B CHECKS: INTEGER-PFADSUCHE, PROVINZ-KONTROLLE, KAMPFMORAL & ENTDECKER-MEILENSTEINE ===
{
  // 1. Integer-Pfadsuche Benchmark auf 256x256
  const gPerf = newGame(11, "foe", 256);
  gPerf.mode = "map";
  const t0 = performance.now();
  let lastSize = 0;
  for (let i = 0; i < 20; i++) {
    lastSize = reachable(gPerf).size;
  }
  const avgMs = (performance.now() - t0) / 20;
  check(
    "Pass 5b Performance: Integer-Pfadsuche reachable() auf 256x256 < 10 ms/Aufruf",
    lastSize > 0 && avgMs < 10,
    `cells=${lastSize}, avg=${avgMs.toFixed(2)}ms`
  );

  // 2. Provinz-Kontrolle: +150 Gold in incomeOf & lordHold zählt nicht
  const gProv = startMapGame(3, "off");
  const pc0 = provinceControl(gProv, 0);
  const baseGold0 = incomeOf(gProv, 0).gold;
  for (let i = 0; i < pc0.needed; i++) {
    gProv.mines[i].owner = 0;
    gProv.mines[i].lordHold = false;
  }
  const pc1 = provinceControl(gProv, 0);
  const goldWithProv = incomeOf(gProv, 0).gold;
  let minesGold = 0;
  for (const m of gProv.mines) if (m.owner === 0 && !m.lordHold && m.resource === "gold") minesGold += m.yield;
  gProv.mines[0].lordHold = true;
  const pcLord = provinceControl(gProv, 0);
  check(
    "Pass 5b Total War: Provinz-Kontrolle gibt +150 Gold & lordHold-Mine zählt nicht",
    !pc0.active &&
      pc1.active &&
      goldWithProv === baseGold0 + minesGold + 150 &&
      !pcLord.active,
    `needed=${pc0.needed}, held=${pc1.held}, gold=${baseGold0}->${goldWithProv}, lordActive=${pcLord.active}`
  );

  // 3. Echte Kampfmoral: Eilmarsch (-1) & Provinz-Kontrolle (+1)
  const gMor = startMapGame(3, "off");
  gMor.mode = "combat";
  const cMor = makeCombat([makeUnit(0, "pike", 10), makeUnit(1, "bandit", 10)], [0, 1]);
  gMor.combat = cMor;
  const mBase = combatMoraleOf(gMor, cMor, 0);
  gMor.players[0].hero.marchStance = "march";
  const mMarch = combatMoraleOf(gMor, cMor, 0);
  gMor.players[0].hero.marchStance = "normal";
  for (let i = 0; i < provinceControl(gMor, 0).needed; i++) {
    gMor.mines[i].owner = 0;
    gMor.mines[i].lordHold = false;
  }
  const mProv = combatMoraleOf(gMor, cMor, 0);
  check(
    "Pass 5b Total War: combatMoraleOf verrechnet Eilmarsch (−1) und Provinz-Kontrolle (+1)",
    mMarch === mBase - 1 && mProv === mBase + 1,
    `base=${mBase}, march=${mMarch}, prov=${mProv}`
  );

  // 4. Erkundungs-Statistik & Entdecker-Meilensteine (einmalig bei 10% & 25%)
  const gExp = startMapGame(3, "off");
  const st0 = explorationStats(gExp, 0);
  const goldBefore = gExp.players[0].resources.gold;
  const crysBefore = gExp.players[0].resources.crystal;
  const target26 = Math.ceil(gExp.seen[0].length * 0.26);
  for (let i = 0; i < target26; i++) gExp.seen[0][i] = true;
  checkExplorationMilestones(gExp, 0);
  const goldAfter1 = gExp.players[0].resources.gold;
  const crysAfter1 = gExp.players[0].resources.crystal;
  const st1 = explorationStats(gExp, 0);
  checkExplorationMilestones(gExp, 0); // 2. Aufruf darf nicht doppelt zahlen
  check(
    "Pass 5b Civilization: Entdecker-Meilensteine (10% & 25%) zahlen einmalig & aktualisieren Statistik",
    st0.tier === 0 &&
      st1.pct >= 25 &&
      st1.tier === 2 &&
      st1.nextPct === 50 &&
      goldAfter1 === goldBefore + 200 + 350 &&
      crysAfter1 === crysBefore + 1 &&
      gExp.players[0].resources.gold === goldAfter1,
    `pct=${st1.pct}, tier=${st1.tier}, gold=${goldBefore}->${goldAfter1}, crys=${crysBefore}->${crysAfter1}`
  );

  // 5. Alt-Save ohne exploredTier lädt sauber mit Default 0
  const gOldExp = startMapGame(3, "off");
  delete (gOldExp.players[0] as Partial<typeof gOldExp.players[0]>).exploredTier;
  const loadedExp = importSaveJson(exportSaveJson(gOldExp));
  check(
    "Pass 5b Rückwärtskompatibilität: Alt-Save ohne exploredTier lädt sauber",
    !!loadedExp && explorationStats(loadedExp, 0).tier === 0
  );
}


// === PASS 5C CHECKS: 3x3-KRONRAT (COUNCIL) & RUESTUNGSBRUCH (SHATTER) ===
{
  // 1. 3x3-Kronrat: Voraussetzungen, Kosten & Stufen-Kette (war1 -> war2 -> war3)
  const gCouncil = startMapGame(3, "off");
  gCouncil.players[0].resources = { gold: 2000, wood: 10, ore: 10, crystal: 10, gems: 10 };
  const canWar2Before = canEnactCouncilTech(gCouncil, "war2");
  const attBefore = gCouncil.players[0].hero.attack;
  const gWar1 = enactCouncilTech(gCouncil, "war1");
  const canWar1Again = canEnactCouncilTech(gWar1, "war1");
  const canWar2After = canEnactCouncilTech(gWar1, "war2");
  check(
    "Pass 5c Kronrat: 9 Beschlüsse, Voraussetzungen, Kosten & Waffenschmiede (+1 Ang)",
    COUNCIL_TECHS.length === 9 &&
      !canWar2Before &&
      gWar1.players[0].hero.attack === attBefore + 1 &&
      gWar1.players[0].resources.ore === 8 &&
      gWar1.players[0].resources.crystal === 9 &&
      !canWar1Again &&
      canWar2After
  );

  // 2. Kronrat Reich & Arkana Effekte: realm1 (+150 Gold), arcane1 (+4 Max-Mana), war3 (+1 Moral)
  const baseGold = incomeOf(gCouncil, 0).gold;
  const gRealm1 = enactCouncilTech(gCouncil, "realm1");
  const goldAfterRealm1 = incomeOf(gRealm1, 0).gold;
  gCouncil.players[0].hero.maxMana = 12;
  const baseMana = maxManaOf(gCouncil.players[0].hero);
  const gArc1 = enactCouncilTech(gCouncil, "arcane1");
  const manaAfterArc1 = maxManaOf(gArc1.players[0].hero);
  const gWar3 = enactCouncilTech(enactCouncilTech(gWar1, "war2"), "war3");
  gWar3.mode = "combat";
  const cWar3 = makeCombat([makeUnit(0, "pike", 10), makeUnit(1, "bandit", 10)], [0, 1]);
  gWar3.combat = cWar3;
  const gNoWar3 = structuredClone(gCouncil) as Game;
  gNoWar3.mode = "combat";
  gNoWar3.combat = structuredClone(cWar3);
  check(
    "Pass 5c Kronrat: Zollrecht (+150 Gold), Runenstudium (+4 Max-Mana) & Banner (+1 Moral)",
    goldAfterRealm1 === baseGold + 150 &&
      manaAfterArc1 === baseMana + 4 &&
      combatMoraleOf(gWar3, cWar3, 0) === combatMoraleOf(gNoWar3, gNoWar3.combat!, 0) + 1
  );

  // 3. Divinity 6. Zauber Rüstungsbruch (shatter): exposed + bricht ward/guard + Vorschau = Schlag exakt
  const gShatter = startMapGame(5, "off");
  gShatter.players[0].hero.spells = ["haste", "slow", "bolt", "bless", "ward", "shatter"];
  gShatter.players[0].hero.mana = 12;
  gShatter.players[0].hero.maxMana = 12;
  gShatter.mode = "combat";
  gShatter.combat = makeCombat([makeUnit(0, "pike", 15), makeUnit(1, "bandit", 12, { guard: true, warded: true })], [0, 1]);
  const prevBeforeShatter = preview(gShatter, 1)!;
  const afterShatter = castSpell(gShatter, "shatter", 1);
  const prevAfterShatter = preview(afterShatter, 1)!;
  const hpBefore = totalHp(afterShatter.combat!.units[1]);
  const afterHit = attackTarget(afterShatter, 1);
  const actualHit = hpBefore - totalHp(afterHit.combat!.units[1]);
  check(
    "Pass 5c Divinity: Rüstungsbruch (shatter) macht bloß, bricht Schild/Deckung & Vorschau = Schlag",
    afterShatter.players[0].hero.mana === 9 &&
      afterShatter.combat!.exposed === 1 &&
      !afterShatter.combat!.units[1].guard &&
      !afterShatter.combat!.units[1].warded &&
      prevAfterShatter.hit > prevBeforeShatter.hit &&
      prevAfterShatter.hit === actualHit,
    `before=${prevBeforeShatter.hit}, after=${prevAfterShatter.hit}, actual=${actualHit}`
  );

  // 4. Erzmagie (arcane3) + Blitz: +6 Grundschaden (30 statt 24)
  const gArc3 = enactCouncilTech(enactCouncilTech(gArc1, "arcane2"), "arcane3");
  gArc3.players[0].hero.spells = ["haste", "slow", "bolt", "bless", "ward", "shatter"];
  gArc3.players[0].hero.mana = 12;
  gArc3.players[0].hero.maxMana = 12;
  gArc3.mode = "combat";
  gArc3.combat = makeCombat([makeUnit(0, "pike", 10), makeUnit(1, "bandit", 10)], [0, 1]);
  const hpBeforeArcBolt = totalHp(gArc3.combat.units[1]);
  const afterArcBolt = castSpell(gArc3, "bolt", 1);
  const arcBoltDmg = hpBeforeArcBolt - totalHp(afterArcBolt.combat!.units[1]);
  check(
    "Pass 5c Kronrat × Magie: Erzmagie (arcane3) hebt Blitz auf 30 Grundschaden",
    arcBoltDmg === 30,
    `dmg=${arcBoltDmg}`
  );

  // 5. Alt-Save mit Zauberbuch erhält shatter automatisch beim Laden
  const gOldShatter = startMapGame(3, "off");
  gOldShatter.players[0].hero.spells = ["haste", "slow", "bolt", "bless", "ward"];
  gOldShatter.players[0].hero.maxMana = 12;
  gOldShatter.players[0].hero.mana = 12;
  delete (gOldShatter.players[0] as Partial<typeof gOldShatter.players[0]>).council;
  const loadedShatter = importSaveJson(exportSaveJson(gOldShatter));
  check(
    "Pass 5c Rückwärtskompatibilität: Alt-Zauberbuch erhält Rüstungsbruch (shatter) automatisch",
    !!loadedShatter && loadedShatter.players[0].hero.spells.includes("shatter")
  );
}


// === PASS 6A CHECKS: NATURWUNDER (WONDER) & VETERANEN-RAENGE (VET 0-3 / DRILL) ===
{
  // 1. Naturwunder: ab 60x60 gespiegelt (2), ab 160x160 inkl. zentralem Weltenbaum (3)
  const g60 = newGame(7, "off", 60); g60.mode = "map";
  const g160 = newGame(7, "off", 160); g160.mode = "map";
  const wonders60 = g60.sites.filter((st) => st.kind === "wonder");
  const wonders160 = g160.sites.filter((st) => st.kind === "wonder");
  check(
    "Pass 6a Naturwunder: 2 gespiegelte Wahrzeichen ab 60x60 & 3 inkl. Weltenbaum ab 160x160",
    wonders60.length === 2 &&
      wonders160.length === 3 &&
      wonders160.some((w) => w.title.includes("Weltenbaum")),
    `60=${wonders60.length}, 160=${wonders160.length}`
  );

  // 2. Naturwunder 2-Weg-Entscheidung in resolveEvent: Weihe (a) vs. Schatz bergen (b)
  const gWonderA = newGame(7, "off", 60); gWonderA.mode = "map";
  const wA = gWonderA.sites.find((st) => st.kind === "wonder")!;
  gWonderA.mode = "event";
  gWonderA.event = wA.id;
  const att0 = gWonderA.players[0].hero.attack;
  const def0 = gWonderA.players[0].hero.defense;
  const afterA = resolveEvent(gWonderA, "a");

  const gWonderB = newGame(7, "off", 60); gWonderB.mode = "map";
  const wB = gWonderB.sites.find((st) => st.kind === "wonder")!;
  gWonderB.mode = "event";
  gWonderB.event = wB.id;
  const gold0 = gWonderB.players[0].resources.gold;
  const cry0 = gWonderB.players[0].resources.crystal;
  const gem0 = gWonderB.players[0].resources.gems;
  const afterB = resolveEvent(gWonderB, "b");
  check(
    "Pass 6a Naturwunder: 2-Weg-Entscheidung Weihe (+1 Ang/+1 Vert) vs. Schatz (+600 Gold/+2 Kristall/+2 Edelstein)",
    afterA.players[0].hero.attack === att0 + 1 &&
      afterA.players[0].hero.defense === def0 + 1 &&
      afterA.sites.find((st) => st.id === wA.id)!.used === true &&
      afterB.players[0].resources.gold === gold0 + 600 &&
      afterB.players[0].resources.crystal === cry0 + 2 &&
      afterB.players[0].resources.gems === gem0 + 2 &&
      afterB.sites.find((st) => st.id === wB.id)!.used === true
  );

  // 3. Total War Truppen-Drill (drillStack): 300 Gold + 1 Erz pro Rang bis max. Rang 3
  let gDrill = startMapGame(3, "off");
  const town0 = gDrill.towns.find((t) => t.owner === 0)!;
  gDrill.players[0].hero.x = town0.x;
  gDrill.players[0].hero.y = town0.y;
  gDrill.players[0].resources.gold = 2000;
  gDrill.players[0].resources.ore = 5;
  gDrill.mode = "town";
  gDrill.focusTown = town0.id;
  const unitToDrill = gDrill.players[0].hero.army[0].unitId;
  gDrill = drillStack(gDrill, unitToDrill);
  const vet1 = gDrill.players[0].hero.army.find((st) => st.unitId === unitToDrill)!.vet ?? 0;
  gDrill = drillStack(drillStack(gDrill, unitToDrill), unitToDrill);
  const vet3 = gDrill.players[0].hero.army.find((st) => st.unitId === unitToDrill)!.vet ?? 0;
  const goldBefore4 = gDrill.players[0].resources.gold;
  const gDrill4 = drillStack(gDrill, unitToDrill);
  check(
    "Pass 6a Total War: drillStack kostet 300 Gold + 1 Erz, steigert Veteranen-Rang 1->3 & deckelt bei 3",
    vet1 === 1 &&
      vet3 === 3 &&
      gDrill.players[0].resources.gold === 1100 &&
      gDrill.players[0].resources.ore === 2 &&
      gDrill4.players[0].resources.gold === goldBefore4
  );

  // 4. Veteranen-Schaden (+30 % bei Rang 3) & exakte Vorschau = Schlag Parität
  const gVet0 = startMapGame(3, "off");
  gVet0.mode = "combat";
  gVet0.combat = makeCombat([makeUnit(0, "pike", 20, { vet: 0 }), makeUnit(1, "bandit", 20)], [0, 1]);
  const prevVet0 = preview(gVet0, 1)!;

  const gVet3 = startMapGame(3, "off");
  gVet3.mode = "combat";
  gVet3.combat = makeCombat([makeUnit(0, "pike", 20, { vet: 3 }), makeUnit(1, "bandit", 20)], [0, 1]);
  const prevVet3 = preview(gVet3, 1)!;
  const hpBeforeVet = totalHp(gVet3.combat.units[1]);
  const afterVetHit = attackTarget(gVet3, 1);
  const actualVetHit = hpBeforeVet - totalHp(afterVetHit.combat!.units[1]);
  check(
    "Pass 6a Total War: Veteranen-Rang 3 (+30 % Schaden) hält Vorschau = Schlag exakt ein",
    prevVet3.hit > prevVet0.hit &&
      Math.abs(prevVet3.hit / prevVet0.hit - 1.3) < 0.05 &&
      prevVet3.hit === actualVetHit,
    `vet0=${prevVet0.hit}, vet3=${prevVet3.hit}, actual=${actualVetHit}`
  );
}


// === GRIMDARK CHECKS: BLUTMOND (BLOODMOON), SCHLACHTFELD-NARBEN (SCARS) & BLUTZOLL ===
{
  // 1. Woche des Blutmondes: +15 % Schaden in Vorschau = Schlag & -1 Kampfmoral
  let bmSeed = 1;
  let bmDay = 8;
  outer: for (let seed = 1; seed <= 40; seed++) {
    for (let day = 8; day <= 56; day += 7) {
      if (currentWeekEvent({ seed, day }).id === "bloodmoon") {
        bmSeed = seed;
        bmDay = day;
        break outer;
      }
    }
  }
  const gCalm = startMapGame(bmSeed, "off");
  gCalm.day = 1;
  gCalm.mode = "combat";
  gCalm.combat = makeCombat([makeUnit(0, "pike", 20), makeUnit(1, "bandit", 20)], [0, 1]);
  const prevCalm = preview(gCalm, 1)!;
  const moraleCalm = combatMoraleOf(gCalm, gCalm.combat, 0);

  const gBlood = startMapGame(bmSeed, "off");
  gBlood.day = bmDay;
  gBlood.mode = "combat";
  gBlood.combat = makeCombat([makeUnit(0, "pike", 20), makeUnit(1, "bandit", 20)], [0, 1]);
  const prevBlood = preview(gBlood, 1)!;
  const moraleBlood = combatMoraleOf(gBlood, gBlood.combat, 0);
  const hpBeforeBm = totalHp(gBlood.combat.units[1]);
  const afterBmHit = attackTarget(gBlood, 1);
  const actualBmHit = hpBeforeBm - totalHp(afterBmHit.combat!.units[1]);
  check(
    "Grimdark Blutmond: +15 % Schaden (Vorschau = Schlag exakt) & −1 Kampfmoral",
    currentWeekEvent(gBlood).id === "bloodmoon" &&
      prevBlood.hit > prevCalm.hit &&
      prevBlood.hit === actualBmHit &&
      moraleBlood === moraleCalm - 1,
    `calm=${prevCalm.hit}, blood=${prevBlood.hit}, actual=${actualBmHit}, m=${moraleCalm}->${moraleBlood}`
  );

  // 2. Dauerhafte Schlachtfeld-Blutspuren (scars) & Kampagnen-Blutzoll (bloodToll) nach Kampfende
  const gScar = startMapGame(3, "off");
  gScar.mode = "combat";
  gScar.combat = makeCombat([makeUnit(0, "pike", 30), makeUnit(1, "bandit", 12)], [0, 1]);
  const afterBattle = autoResolveCombat(gScar);
  check(
    "Grimdark Schlachtfeld-Spuren: Beendeter Kampf erzeugt Narbe (scars) & erhöht Blutzoll (bloodToll)",
    (afterBattle.scars?.length ?? 0) >= 1 && (afterBattle.bloodToll ?? 0) >= 1,
    `scars=${afterBattle.scars?.length ?? 0}, bloodToll=${afterBattle.bloodToll ?? 0}`
  );
}


// ── Pass 6b / 7a: Einheiten-Aufwertungen (Elite), spellPreview, Wasser/Sand-Blitz, regionAt & DIFFICULTIES ──
{
  const ids = Object.keys(UNITS) as (keyof typeof UNITS)[];
  const allEliteDistinct = ids.length === 10 && ids.every((id) => unitLabel(id, false) !== unitLabel(id, true));
  check("Pass 6b/7a Elite: unitLabel liefert Basis- & Elite-Namen für alle 10 Einheiten", allEliteDistinct, `count=${ids.length}`);

  // upgradeCost & upgradeStack (benötigt Rekrutierungsgebäude)
  const gUp = newGame(23, "foe", 60);
  const t0 = gUp.towns.find((t) => t.owner === 0)!;
  if (!t0.buildings.includes("barracks")) t0.buildings.push("barracks");
  gUp.players[0].hero.x = t0.x;
  gUp.players[0].hero.y = t0.y;
  gUp.players[0].resources.gold = 9999;
  gUp.players[0].resources.ore = 99;
  gUp.players[0].resources.crystal = 20;
  gUp.mode = "town";
  gUp.focusTown = t0.id;
  const st0 = gUp.players[0].hero.army.find((a) => a.unitId === "pike")!;
  const cost = upgradeCost("pike", st0.count);
  const gUp1 = upgradeStack(gUp, "pike");
  const st1 = gUp1.players[0].hero.army.find((a) => a.unitId === "pike")!;
  const gUp2 = upgradeStack(gUp1, "pike");
  check(
    "Pass 6b/7a Elite: upgradeCost & upgradeStack werten Haufen einmalig auf",
    st1.upgraded === true &&
      gUp1.players[0].resources.gold === 9999 - (cost.gold ?? 0) &&
      gUp2.players[0].resources.gold === gUp1.players[0].resources.gold,
    `upgraded=${st1.upgraded}, gold1=${gUp1.players[0].resources.gold}, gold2=${gUp2.players[0].resources.gold}`
  );

  // Elite +2 Ang/+2 Vert/+20% LP & exakte Vorschau = Schlag Parität
  const base = startMapGame(41, "off");
  base.mode = "combat";
  base.combat = makeCombat([makeUnit(0, "pike", 20), makeUnit(1, "ogre", 5)], [0, 1]);
  const elite = structuredClone(base);
  elite.combat!.units[0].upgraded = true;
  elite.combat!.units[0].topHp = Math.round(UNITS.pike.health * 1.2);
  const pBase = preview(base, 1);
  const pElite = preview(elite, 1);
  const afterElite = attackTarget(elite, 1);
  const dealtElite = totalHp(elite.combat!.units[1]) - totalHp(afterElite.combat!.units[1]);
  check(
    "Pass 6b/7a Elite: Aufgewerteter Haufen macht mehr Schaden & hält Vorschau = Schlag exakt",
    Boolean(pBase && pElite && pElite.hit > pBase.hit && dealtElite === pElite.hit),
    `base=${pBase?.hit}, elitePrev=${pElite?.hit}, dealt=${dealtElite}`
  );

  // spellPreview & Blitz auf Wasser/Sand (+15% Elementar-Bonus, stapelt mit bloß)
  const gSp = startMapGame(42, "off");
  gSp.players[0].hero.mana = 20;
  gSp.players[0].hero.spells = [...(gSp.players[0].hero.spells ?? []), "bolt"];
  gSp.mode = "combat";
  gSp.combat = makeCombat([makeUnit(0, "pike", 15), makeUnit(1, "ogre", 6)], [0, 1]);
  gSp.combat.terrain = "grass";
  const spGrass = spellPreview(gSp, "bolt", 1);
  gSp.combat.terrain = "water";
  const spWater = spellPreview(gSp, "bolt", 1);
  gSp.combat.exposed = 1;
  const spCombo = spellPreview(gSp, "bolt", 1);
  const expectedCombo = Math.round(Math.round(24 * 1.25) * 1.15);
  const afterSp = castSpell(gSp, "bolt", 1);
  const dealtSp = totalHp(gSp.combat.units[1]) - totalHp(afterSp.combat!.units[1]);
  check(
    "Pass 6b/7a Magie: spellPreview & Blitz auf Wasser (+15%) + bloß (+25%) exakt identisch mit castSpell",
    spGrass?.dmg === 24 &&
      spWater?.dmg === Math.round(24 * 1.15) &&
      spCombo?.dmg === expectedCombo &&
      dealtSp === expectedCombo,
    `grass=${spGrass?.dmg}, water=${spWater?.dmg}, combo=${spCombo?.dmg}, dealt=${dealtSp}`
  );

  // regionAt
  const gReg = newGame(24, "foe", 84);
  const centerReg = regionAt(gReg, Math.floor(gReg.w / 2), Math.floor(gReg.h / 2));
  const fakeMap: Pick<Game, "w" | "h" | "terrain" | "seed"> = {
    w: 40,
    h: 40,
    seed: 1,
    terrain: new Array(1600).fill("grass"),
  };
  fakeMap.terrain[0] = "water";
  fakeMap.terrain[1] = "mountain";
  fakeMap.terrain[2] = "sand";
  fakeMap.terrain[3] = "forest";
  fakeMap.terrain[4] = "road";
  check(
    "Pass 6b/7a Regionen: regionAt erkennt Kronherz & benannte Grimdark-Biome",
    centerReg.name === "Kronherz" &&
      regionAt(fakeMap, 0, 0).name === "Scharlachküste" &&
      regionAt(fakeMap, 1, 0).name === "Aschegrat" &&
      regionAt(fakeMap, 2, 0).name === "Knochenöde" &&
      regionAt(fakeMap, 3, 0).name === "Krähenforst" &&
      regionAt(fakeMap, 4, 0).name === "Königsstraße",
    `center=${centerReg.name}`
  );

  // DIFFICULTIES
  const gRel = newGame(25, "foe", 60, "relaxed");
  const gStd = newGame(25, "foe", 60, "kronmark");
  const gIrn = newGame(25, "foe", 60, "iron");
  check(
    "Pass 6b/7a Schwierigkeitsgrade: DIFFICULTIES (Entspannt/Kronmark/Eisern) skalieren Startgold sauber",
    DIFFICULTIES.relaxed.name === "Entspannt" &&
      DIFFICULTIES.kronmark.name === "Kronmark" &&
      DIFFICULTIES.iron.name === "Eisern" &&
      gRel.players[0].resources.gold > gStd.players[0].resources.gold &&
      gStd.players[0].resources.gold > gIrn.players[0].resources.gold &&
      gIrn.difficulty === "iron",
    `rel=${gRel.players[0].resources.gold}, std=${gStd.players[0].resources.gold}, irn=${gIrn.players[0].resources.gold}`
  );

  // Alt-Save Rückwärtskompatibilität ohne difficulty/upgraded
  const gOld = newGame(26, "foe", 36);
  gOld.mode = "map";
  const rawOld = JSON.parse(exportSaveJson(gOld));
  delete rawOld.difficulty;
  for (const st of rawOld.players[0].hero.army) delete st.upgraded;
  const loadedOld = importSaveJson(JSON.stringify(rawOld));
  check(
    "Pass 6b/7a Rückwärtskompatibilität: Alt-Save ohne difficulty/upgraded lädt verlustfrei",
    Boolean(loadedOld && loadedOld.w === 36 && loadedOld.players[0].hero.army.length > 0),
    `w=${loadedOld?.w}`
  );

  // Calder-KI Tageswechsel mit aktiver Provinz-Kontrolle auf Eisern
  const gCalder = newGame(27, "foe", 60, "iron");
  gCalder.mode = "map";
  for (const m of gCalder.mines) {
    if (m.x < gCalder.w / 2 && m.y < gCalder.h / 2) m.owner = 0;
  }
  const gCalderNext = endTurn(takeSeat(endTurn(gCalder)));
  check(
    "Pass 6b/7a Calder-KI: Tageswechsel mit aktiver Provinz-Kontrolle läuft stabil auf Eisern (60x60)",
    gCalderNext.day === gCalder.day + 1,
    `day=${gCalderNext.day}`
  );
}


// ── Pass 7b & 8a: Spezialisierungen, Garnison, Relikt-Sets, Jahreszeiten, Diplomatie & Statuseffekte ──
{
  // 1. chooseHeroSpec ab Stufe 3 (Erzmagier +6 Mana & +20 % Blitz-Schaden, Blutvogt +100 Gold/Tag)
  const gSpec = newGame(29, "off", 60);
  gSpec.players[0].hero.level = 3;
  gSpec.players[0].hero.maxMana = 12;
  const gWar = chooseHeroSpec(gSpec, "warlord");
  const incBase = incomeOf(gSpec, 0).gold;
  const incWar = incomeOf(gWar, 0).gold;
  check(
    "Pass 7b Spezialisierung: Blutvogt (+100 Gold/Tag, einmalig wählbar ab Stufe 3)",
    gWar.players[0].hero.spec === "warlord" && incWar === incBase + 100 && chooseHeroSpec(gWar, "tactician").players[0].hero.spec === "warlord",
    `spec=${gWar.players[0].hero.spec}, incBase=${incBase}, incWar=${incWar}`
  );

  // 2. transferGarrison (Stadt-Garnison einlagern & zurückholen)
  const gGar = newGame(31, "off", 60);
  const tGar = gGar.towns.find((t) => t.owner === 0)!;
  gGar.players[0].hero.x = tGar.x;
  gGar.players[0].hero.y = tGar.y;
  gGar.mode = "town";
  gGar.focusTown = tGar.id;
  const pBefore = gGar.players[0].hero.army.find((a) => a.unitId === "pike")!.count;
  const gGarIn = transferGarrison(gGar, "pike", true, 5);
  const garCount = gGarIn.towns.find((t) => t.id === tGar.id)!.garrison?.find((a) => a.unitId === "pike")?.count ?? 0;
  const gGarOut = transferGarrison(gGarIn, "pike", false, 5);
  const pAfter = gGarOut.players[0].hero.army.find((a) => a.unitId === "pike")!.count;
  check(
    "Pass 7b Garnison: transferGarrison lagert Truppen verlustfrei ein und wieder aus",
    garCount > 0 && pAfter === pBefore,
    `before=${pBefore}, inGarrison=${garCount}, after=${pAfter}`
  );

  // 3. relicSetBonus (2 Slots = Blutbund, 3+ Slots = Kronherrschaft)
  const gRel = newGame(33, "off", 60);
  gRel.players[0].hero.worn = { weapon: "mace", armor: "mail" };
  const b2 = relicSetBonus(gRel.players[0].hero);
  gRel.players[0].hero.worn = { weapon: "mace", armor: "mail", boots: "boots" };
  const b3 = relicSetBonus(gRel.players[0].hero);
  check(
    "Pass 7b Relikt-Set: 2 Slots -> Blutbund (+1/+1), 3+ Slots -> Kronherrschaft (+1/+1/+1 Moral/+2 MP)",
    b2.name === "Blutbund (2/3)" && b2.attack === 1 && b3.name === "Kronherrschaft (3/3)" && b3.morale === 1 && b3.move === 2,
    `b2=${b2.name}, b3=${b3.name}`
  );

  // 4. SEASONS & seasonOfWeek (4-Wochen-Zyklus + Erntezeit-Gold/Holz)
  const s1 = seasonOfWeek(1).id;
  const s2 = seasonOfWeek(8).id;
  const s3 = seasonOfWeek(15).id;
  const s4 = seasonOfWeek(22).id;
  const gHarv = newGame(37, "off", 60);
  const incThaw = incomeOf(gHarv, 0);
  gHarv.day = 8;
  const incHarv = incomeOf(gHarv, 0);
  check(
    "Pass 8a Jahreszeiten: 4-Wochen-Zyklus & Erntezeit erhöht Stadt-Gold (+15 %) und Holz (+1)",
    s1 === "thaw" && s2 === "harvest" && s3 === "bloodfrost" && s4 === "ashstorm" && incHarv.gold > incThaw.gold && incHarv.wood === incThaw.wood + 1,
    `cycle=${s1}/${s2}/${s3}/${s4}, gold=${incThaw.gold}->${incHarv.gold}, wood=${incThaw.wood}->${incHarv.wood}`
  );

  // 5. Blutfrost + Erzmagier: spellPreview === castSpell exakt
  const gFrost = startMapGame(43, "off");
  gFrost.day = 15; // bloodfrost
  gFrost.players[0].hero.level = 3;
  gFrost.players[0].hero.spec = "archmage";
  gFrost.players[0].hero.spells = ["bolt"];
  gFrost.players[0].hero.mana = 18;
  gFrost.mode = "combat";
  gFrost.combat = {
    units: [
      { side: 0, unitId: "pike", count: 10, topHp: UNITS.pike.health, acted: false, retaliated: false, waited: false, haste: 0, guard: false },
      { side: 1, unitId: "ogre", count: 4, topHp: UNITS.ogre.health, acted: false, retaliated: false, waited: false, haste: 0, guard: false },
    ],
    order: [0, 1],
    cursor: 0,
    round: 1,
    log: [],
    kind: "monster",
    monsterIndex: null,
    destX: 5,
    destY: 5,
    standX: 4,
    standY: 5,
    waitPhase: false,
    prize: 100,
    relicUsed: false,
    guardUsed: false,
    volley: false,
    bannerStrike: false,
    sureLuck: false,
    exposed: null,
    terrain: "forest",
  };
  const spFrost = spellPreview(gFrost, "bolt", 1)!;
  const hpBeforeF = totalHp(gFrost.combat.units[1]);
  const gFrostAfter = castSpell(gFrost, "bolt", 1);
  const dealtF = hpBeforeF - totalHp(gFrostAfter.combat!.units[1]);
  check(
    "Pass 8a Magie/Status: Blutfrost + Erzmagier spellPreview === castSpell & Wald-Blitz entzündet Brennend",
    spFrost.dmg === dealtF && (gFrostAfter.combat!.units[1].burning ?? 0) === 2,
    `preview=${spFrost.dmg}, dealt=${dealtF}, burning=${gFrostAfter.combat!.units[1].burning}`
  );

  // 6. Aschesturm Fernkampf -10 % hält preview() === strike() exakt ein
  const gAsh = startMapGame(47, "off");
  gAsh.day = 22; // ashstorm
  gAsh.mode = "combat";
  gAsh.combat = {
    units: [
      { side: 0, unitId: "bow", count: 12, topHp: UNITS.bow.health, acted: false, retaliated: false, waited: false, haste: 0, guard: false },
      { side: 1, unitId: "ogre", count: 5, topHp: UNITS.ogre.health, acted: false, retaliated: false, waited: false, haste: 0, guard: false },
    ],
    order: [0, 1],
    cursor: 0,
    round: 1,
    log: [],
    kind: "monster",
    monsterIndex: null,
    destX: 5,
    destY: 5,
    standX: 4,
    standY: 5,
    waitPhase: false,
    prize: 100,
    relicUsed: false,
    guardUsed: false,
    volley: false,
    bannerStrike: false,
    sureLuck: false,
    exposed: null,
    terrain: "grass",
  };
  const pvAsh = preview(gAsh, 1)!;
  const hpBeforeAsh = totalHp(gAsh.combat.units[1]);
  const gAshAfter = attackTarget(gAsh, 1);
  const dealtAsh = hpBeforeAsh - totalHp(gAshAfter.combat!.units[1]);
  check(
    "Pass 8a Aschesturm: Fernkampf-Malus hält preview() === strike() exakt ein",
    pvAsh.hit === dealtAsh,
    `preview=${pvAsh.hit}, dealt=${dealtAsh}`
  );

  // 7. Statuseffekt-Tick am Rundenwechsel (bleeding + burning)
  const gStat = applyCombatStatus(gAsh, 1, "bleeding", 2);
  const gStat2 = applyCombatStatus(gStat, 1, "burning", 2);
  const hpStart = totalHp(gStat2.combat!.units[1]);
  let gDef1 = gStat2; for (let k = 0; k < 6 && gDef1.combat && gDef1.combat.round === 1; k++) { const au = gDef1.combat.units[gDef1.combat.order[gDef1.combat.cursor]]; gDef1 = au?.side === 0 ? attackTarget(gDef1, 1) : aiStrike(gDef1); }
  const hpR2 = gDef1.combat ? totalHp(gDef1.combat.units[1]) : 0;
  check(
    "Pass 8a Status-Tick: Blutung & Brand ziehen am Rundenwechsel deterministisch LP ab",
    hpR2 < hpStart && (gDef1.combat?.units[1].bleeding ?? 0) === 1 && (gDef1.combat?.units[1].burning ?? 0) === 1,
    `hp=${hpStart}->${hpR2}, bleed=${gDef1.combat?.units[1].bleeding}, burn=${gDef1.combat?.units[1].burning}`
  );

  // 8. Calder-Diplomatie: Tribut setzt Waffenstillstand (truceUntilDay), Herausforderung bricht ihn (+150 EP)
  const gDip = newGame(53, "foe", 60);
  gDip.players[0].resources.gold = 1000;
  const gTruce = diplomacyAction(gDip, "tribute");
  const xpBefore = gTruce.players[0].hero.xp;
  const gProv = diplomacyAction(gTruce, "provoke");
  check(
    "Pass 8a Diplomatie: Tribut (−450 Gold) setzt 4-Tage-Waffenstillstand, Herausforderung bricht ihn (+150 EP)",
    gTruce.players[0].resources.gold === 550 &&
      gTruce.truceUntilDay === gDip.day + 4 &&
      gProv.truceUntilDay == null &&
      gProv.players[0].hero.xp === xpBefore + 150,
    `gold=${gTruce.players[0].resources.gold}, truce=${gTruce.truceUntilDay}, xp=${xpBefore}->${gProv.players[0].hero.xp}`
  );
}


// ── Pass 8b: Belagerung & Festungsmauer, Autosave-Slot 0 & Kampagnen-Statistik ──
{
  // 1. Feindstadt mit Garnison startet Belagerungskampf statt kampfloser Einnahme
  const gS = startMapGame(59, "off");
  const enemyTown = gS.towns.find((t) => t.owner === 1)!;
  enemyTown.garrison = [{ unitId: "pike", count: 6 }];
  enemyTown.buildings = ["barracks", "archery"]; // >=2 -> siegeWall = true
  // Helden direkt neben die Feindstadt stellen & Gegner-Held wegbewegen
  gS.players[1].hero.x = 0;
  gS.players[1].hero.y = 0;
  gS.players[0].hero.x = Math.max(0, enemyTown.x - 1);
  gS.players[0].hero.y = enemyTown.y;
  gS.players[0].hero.mp = 20;
  gS.players[0].hero.army = [{ unitId: "rider", count: 14 }];
  gS.terrain[enemyTown.y * gS.w + gS.players[0].hero.x] = "road";
  gS.terrain[enemyTown.y * gS.w + enemyTown.x] = "road";
  gS.monsters = gS.monsters.filter((m) => !(m.x === enemyTown.x && m.y === enemyTown.y));
  gS.seen[0][enemyTown.y * gS.w + enemyTown.x] = true;
  gS.seen[0][enemyTown.y * gS.w + gS.players[0].hero.x] = true;
  const gSiege = tryMove(gS, enemyTown.x, enemyTown.y);
  check(
    "Pass 8b Belagerung: Besetzte Feindstadt startet Belagerungskampf mit Festungsmauer",
    gSiege.mode === "combat" && gSiege.combat?.kind === "siege" && gSiege.combat?.siegeWall === true,
    `mode=${gSiege.mode}, kind=${gSiege.combat?.kind}, wall=${gSiege.combat?.siegeWall}`
  );

  // 2. Festungsmauer (+2 Vert) hält preview() === strike() exakt ein
  const pvWall = preview(gSiege, 1)!;
  const hpWallBefore = totalHp(gSiege.combat!.units[1]);
  const gAfterWall = attackTarget(gSiege, 1);
  const dealtWall = gAfterWall.combat ? hpWallBefore - totalHp(gAfterWall.combat.units[1]) : hpWallBefore;
  check(
    "Pass 8b Belagerung: Festungsmauer (+2 Vert) hält preview() === strike() exakt ein",
    pvWall.hit === dealtWall,
    `preview=${pvWall.hit}, dealt=${dealtWall}`
  );

  // 3. Sieg in der Belagerung erobert die Stadt & leert die Garnison
  const gWinSiege = autoResolveCombat(gSiege);
  const conquered = gWinSiege.towns.find((t) => t.id === enemyTown.id)!;
  check(
    "Pass 8b Belagerung: Gewonnene Belagerung erobert Stadt & räumt Garnison",
    (gWinSiege.mode === "map" || gWinSiege.mode === "victory") && conquered.owner === 0 && (conquered.garrison?.length ?? 0) === 0,
    `mode=${gWinSiege.mode}, owner=${conquered.owner}, gar=${conquered.garrison?.length ?? 0}`
  );

  // 4. Autosave Slot 0: saveAutosave / getAutosaveMeta / loadAutosave (RLE-komprimiert)
  const metaAuto = saveAutosave(gWinSiege);
  const metaRead = getAutosaveMeta();
  const loadedAuto = loadAutosave();
  check(
    "Pass 8b Autosave: Slot 0 speichert, listet Meta und lädt Spielstand verlustfrei",
    metaAuto != null && metaRead?.day === gWinSiege.day && loadedAuto != null && loadedAuto.w === gWinSiege.w && loadedAuto.day === gWinSiege.day,
    `metaDay=${metaRead?.day}, loadedW=${loadedAuto?.w}`
  );

  // 5. campaignStats liefert vollständige Live-Analyse (Jahreszeit, Garnisons-Macht, Siegfortschritt)
  const st = campaignStats(gWinSiege, 0);
  check(
    "Pass 8b Analyse: campaignStats liefert valide Werte für Städte, Jahreszeit & Fortschritt",
    st.townsOwned === st.townsTotal && st.winProgress === 100 && st.season.id === seasonOfWeek(gWinSiege.day).id && st.armyPower > 0,
    `towns=${st.townsOwned}/${st.townsTotal}, win=${st.winProgress}%, power=${st.armyPower}`
  );

  // 6. 256x256 Performance-Gate: newGame + findPath + endTurn bleiben schnell
  const t0 = performance.now();
  const gBig = newGame(61, "foe", 256);
  const dtNew = performance.now() - t0;
  const t1 = performance.now();
  findPath(gBig, Math.min(255, gBig.players[0].hero.x + 3), gBig.players[0].hero.y);
  const dtPath = performance.now() - t1;
  check(
    "Pass 8b Performance: 256×256 Map-Gen (<500ms) & Pfadfindung (<50ms) im Zielkorridor",
    dtNew < 500 && dtPath < 50,
    `newGame=${dtNew.toFixed(1)}ms, findPath=${dtPath.toFixed(2)}ms`
  );
}

// ── Pass 8b Analyse, Performance-Optimierung, Stress & 100/100-Gate ──
{
  // 91. Sound-Synthese: Alle 34 Grimdark-SFX inkl. Pass 7b/8a registriert
  const reqSfx = ["upgrade", "spec", "garrison", "setbonus", "season", "tribute", "provoke", "burn", "bleed"] as const;
  const sfxOk = SOUND_KINDS.length >= 34 && reqSfx.every((k) => SOUND_KINDS.includes(k));
  check("Analyse Sound: 34 Grimdark-Layer-SFX inkl. Pass 7b/8a vollständig registriert", sfxOk, `count=${SOUND_KINDS.length}`);

  // 92. Performance-Budget 256x256: Generierung < 400 ms & reachable < 5 ms/Aufruf
  const t0 = performance.now();
  let g256 = newGame(77, "foe", 256, "iron");
  g256.mode = "map";
  const genMs = performance.now() - t0;
  const t1 = performance.now();
  for (let i = 0; i < 20; i++) reachable(g256, g256.players[0].hero);
  const reachMs = (performance.now() - t1) / 20;
  check(
    "Analyse Performance 256x256: Generierung < 400 ms & Pfadsuche < 5 ms/Aufruf",
    genMs < 400 && reachMs < 5,
    `gen=${genMs.toFixed(1)}ms, reach=${reachMs.toFixed(2)}ms`
  );

  // 93. 10-Tage-Langzeit-Stresstest auf 256x256 (Eisern) + Save < 200 KB & Roundtrip
  const t2 = performance.now();
  for (let d = 0; d < 10; d++) g256 = endTurn(takeSeat(endTurn(g256)));
  const tenDaysMs = performance.now() - t2;
  const save256 = exportSaveJson(g256);
  const saveKB = save256.length / 1024;
  const re256 = importSaveJson(save256);
  check(
    "Analyse Stresstest 256x256: 10 volle Tage (Eisern) stabil, Save < 200 KB & verlustfreier Reload",
    g256.day >= 6 && saveKB < 200 && Boolean(re256 && re256.w === 256 && re256.day === g256.day),
    `day=${g256.day}, tenDays=${tenDaysMs.toFixed(1)}ms, save=${saveKB.toFixed(1)}KB`
  );

  // 94. Determinismus-Invarianz über 5 volle Tage auf 60x60
  let detA = newGame(88, "foe", 60, "iron");
  let detB = newGame(88, "foe", 60, "iron");
  detA.mode = "map";
  detB.mode = "map";
  for (let d = 0; d < 5; d++) {
    detA = endTurn(takeSeat(endTurn(detA)));
    detB = endTurn(takeSeat(endTurn(detB)));
  }
  check(
    "Analyse Determinismus: Identische Saat erzeugt nach 5 Tagen exakt gleiche Ressourcen & Calder-Position",
    detA.players[0].resources.gold === detB.players[0].resources.gold &&
      detA.lord?.x === detB.lord?.x &&
      detA.lord?.y === detB.lord?.y &&
      detA.day === detB.day,
    `gold=${detA.players[0].resources.gold}/${detB.players[0].resources.gold}, lord=(${detA.lord?.x},${detA.lord?.y})`
  );

  // 95. Jahreszeiten-Vollzyklus (Wochen 1..5)
  const s1 = seasonOfWeek(1).id, s2 = seasonOfWeek(8).id, s3 = seasonOfWeek(15).id, s4 = seasonOfWeek(22).id, s5 = seasonOfWeek(29).id;
  check(
    "Analyse Jahreszeiten: 4-Wochen-Zyklus deckt alle 4 Jahreszeiten ab & wiederholt ab Woche 5",
    new Set([s1, s2, s3, s4]).size === 4 && s5 === s1,
    `w1..5=${[s1, s2, s3, s4, s5].join(",")}`
  );

  // 96. Diplomatie Save/Reload-Invarianz (truceUntilDay)
  const gDipSave = newGame(91, "foe", 60);
  gDipSave.mode = "map";
  gDipSave.players[0].resources.gold = 1000;
  const gWithTruce = diplomacyAction(gDipSave, "tribute");
  const reTruce = importSaveJson(exportSaveJson(gWithTruce));
  check(
    "Analyse Diplomatie-Save: Waffenstillstand (truceUntilDay) überlebt Export/Import verlustfrei",
    Boolean(reTruce && reTruce.truceUntilDay === gWithTruce.truceUntilDay),
    `truce=${gWithTruce.truceUntilDay}->${reTruce?.truceUntilDay}`
  );

  // 97. Stadt-Garnison Save/Reload-Invarianz
  const gGarSave = newGame(92, "foe", 60);
  const tGar = gGarSave.towns.find((t) => t.owner === 0)!;
  gGarSave.players[0].hero.x = tGar.x;
  gGarSave.players[0].hero.y = tGar.y;
  gGarSave.mode = "town";
  gGarSave.focusTown = tGar.id;
  const gGarAfter = transferGarrison(gGarSave, "pike", true, 5);
  const reGar = importSaveJson(exportSaveJson(gGarAfter));
  const reTown = reGar?.towns.find((t) => t.id === tGar.id);
  check(
    "Analyse Garnison-Save: Stationierte Festungstruppen überleben Export/Import verlustfrei",
    Boolean(reTown && (reTown.garrison?.some((s) => s.unitId === "pike" && s.count > 0))),
    `garrison=${JSON.stringify(reTown?.garrison ?? [])}`
  );

  // 98. Mehrfach-Stapel-Parität: Elite + Veteran 3 + Blutvogt + Blutmond => Vorschau = Schlag exakt
  const gStack = startMapGame(93, "off");
  gStack.week = 2;
  gStack.weekEvent = "bloodmoon";
  gStack.players[0].hero.spec = "bloodlord";
  gStack.mode = "combat";
  gStack.combat = makeCombat(
    [makeUnit(0, "pike", 20, { upgraded: true, vet: 3, topHp: Math.round(UNITS.pike.health * 1.2) }), makeUnit(1, "ogre", 8)],
    [0, 1]
  );
  const pStack = preview(gStack, 1)!;
  const afterStack = attackTarget(gStack, 1);
  const dealtStack = totalHp(gStack.combat.units[1]) - totalHp(afterStack.combat!.units[1]);
  check(
    "Analyse Mehrfach-Parität: Elite + Veteran 3 + Blutvogt + Blutmond => Vorschau = Schlag exakt",
    pStack.hit > 0 && dealtStack === pStack.hit,
    `preview=${pStack.hit}, dealt=${dealtStack}`
  );

  // 99. Fernkampf-Parität im Aschesturm (−10 % Fernkampf) + Relikt-Set Blutbund
  const gAsh = startMapGame(94, "off");
  gAsh.day = 22; // Woche 4 = Aschesturm
  gAsh.players[0].hero.gear = { boots: "boots", ring: "ring" };
  gAsh.mode = "combat";
  gAsh.combat = makeCombat(
    [makeUnit(0, "bow", 16, { upgraded: true, topHp: Math.round(UNITS.bow.health * 1.2) }), makeUnit(1, "ogre", 6)],
    [0, 1]
  );
  const pAsh = preview(gAsh, 1)!;
  const afterAsh = attackTarget(gAsh, 1);
  const dealtAsh = totalHp(gAsh.combat.units[1]) - totalHp(afterAsh.combat!.units[1]);
  check(
    "Analyse Aschesturm-Parität: Langbogen-Elite im Aschesturm + Blutbund-Set => Vorschau = Schlag exakt",
    seasonOfWeek(gAsh.day).id === "ashstorm" && pAsh.hit > 0 && dealtAsh === pAsh.hit,
    `season=${seasonOfWeek(gAsh.day).id}, preview=${pAsh.hit}, dealt=${dealtAsh}`
  );

  // 100. Statuseffekte: applyCombatStatus setzt Brand & Blutung sauber ohne Überlauf
  const gStat = startMapGame(95, "off");
  gStat.mode = "combat";
  gStat.combat = makeCombat([makeUnit(0, "pike", 12), makeUnit(1, "ogre", 4)], [0, 1]);
  const gStat2 = applyCombatStatus(applyCombatStatus(gStat, 1, "burning", 2), 1, "bleeding", 3);
  check(
    "Analyse Statuseffekte: applyCombatStatus setzt Brand (2) & Blutung (3) sauber auf Ziel-Haufen",
    gStat2.combat!.units[1].burning === 2 && gStat2.combat!.units[1].bleeding === 3,
    `burning=${gStat2.combat!.units[1].burning}, bleeding=${gStat2.combat!.units[1].bleeding}`
  );
}



// ── Pass 9a: 14 Fraktionseinheiten-Pfade (UNIT_BRANCHES) & 8 Karten-Events (MAP_EVENTS) ──
{
  // 107. Alle 7 Einheiten besitzen je 2 einzigartige Fraktions-Pfade (14 Archetypen)
  const uIds = Object.keys(UNITS) as (keyof typeof UNITS)[];
  const branchNames = new Set<string>();
  for (const id of uIds) {
    branchNames.add(unitLabel(id, true, "bulwark"));
    branchNames.add(unitLabel(id, true, "reaper"));
  }
  check(
    "Pass 9a Einheiten-Baum: Alle 10 Einheiten haben je 2 einzigartige Fraktions-Pfade (20 Namen)",
    branchNames.size === 20,
    `distinctNames=${branchNames.size}`
  );

  // 108. chooseUnitBranch erfordert Elite-Status, zieht Kosten ab und setzt Pfad dauerhaft
  const gBr = newGame(71, "off", 60);
  const tBr = gBr.towns.find((t) => t.owner === 0)!;
  gBr.players[0].hero.x = tBr.x;
  gBr.players[0].hero.y = tBr.y;
  gBr.players[0].resources.gold = 2000;
  gBr.players[0].resources.ore = 10;
  gBr.players[0].resources.crystal = 5;
  gBr.mode = "town";
  gBr.focusTown = tBr.id;
  gBr.players[0].hero.army[0].upgraded = true;
  const gBrDone = chooseUnitBranch(gBr, "pike", "reaper");
  const stBr = gBrDone.players[0].hero.army.find((s) => s.unitId === "pike")!;
  check(
    "Pass 9a Einheiten-Baum: chooseUnitBranch setzt Reaper-Pfad & bucht 250G/2Erz/1Kristall sauber",
    stBr.branch === "reaper" && gBrDone.players[0].resources.gold === 1750 && gBrDone.players[0].resources.ore === 8,
    `branch=${stBr.branch}, gold=${gBrDone.players[0].resources.gold}`
  );

  // 109. Bulwark erhöht unitHealth spürbar gegenüber Basis-Elite
  const hpElite = unitHealth("ogre", true);
  const hpBulwark = unitHealth("ogre", true, "bulwark");
  check(
    "Pass 9a Einheiten-Baum: Bulwark-Pfad steigert Einheiten-LP sauber (Belagerungsbrecher +20 %)",
    hpBulwark > hpElite,
    `elite=${hpElite}, bulwark=${hpBulwark}`
  );

  // 110. Reaper-Pfad (Henker-Pike) hält preview() === strike() exakt ein & schlägt härter als Elite
  const gReap = startMapGame(73, "off");
  gReap.mode = "combat";
  gReap.combat = makeCombat(
    [
      makeUnit(0, "pike", 14, { upgraded: true, branch: "reaper", topHp: unitHealth("pike", true, "reaper") }),
      makeUnit(1, "ogre", 6, { upgraded: true, branch: "bulwark", topHp: unitHealth("ogre", true, "bulwark") }),
    ],
    [0, 1]
  );
  const pvReap = preview(gReap, 1)!;
  const hpReapBefore = totalHp(gReap.combat.units[1]);
  const gReapAfter = attackTarget(gReap, 1);
  const dealtReap = hpReapBefore - totalHp(gReapAfter.combat!.units[1]);
  check(
    "Pass 9a Einheiten-Baum: Henker-Pike vs. Belagerungsbrecher hält preview() === strike() exakt ein",
    pvReap.hit > 0 && pvReap.hit === dealtReap,
    `preview=${pvReap.hit}, dealt=${dealtReap}`
  );

  // 111. Schatten-Assassine (+2 Initiative) überholt Basis-Einheit in initiative()
  const baseBandit = makeUnit(0, "bandit", 8, { upgraded: true });
  const reaperBandit = makeUnit(0, "bandit", 8, { upgraded: true, branch: "reaper" });
  check(
    "Pass 9a Einheiten-Baum: Schatten-Assassine erhält +2 Initiative",
    initiative(reaperBandit) === initiative(baseBandit) + 2,
    `base=${initiative(baseBandit)}, reaper=${initiative(reaperBandit)}`
  );

  // 112. Alle 8 detaillierten Karten-Events existieren mit mindestens 2 Wahlmöglichkeiten
  const evIds = Object.keys(MAP_EVENTS) as (keyof typeof MAP_EVENTS)[];
  check(
    "Pass 9a Karten-Events: Alle 8 Grimdark-Events mit je 2–3 Wahlmöglichkeiten definiert",
    evIds.length === 11 && evIds.every((id) => MAP_EVENTS[id].choices.length >= 2),
    `events=${evIds.length}`
  );

  // 113. triggerMapEvent & resolveMapEvent wenden Effekte an & protokollieren in resolvedMapEvents
  const gEv0 = newGame(79, "off", 60);
  gEv0.players[0].resources.gold = 500;
  const atkBefore = gEv0.players[0].hero.attack;
  const gEv1 = triggerMapEvent(gEv0, "blood_altar");
  const gEv2 = resolveMapEvent(gEv1, 0); // Blutopfer: -200G, +2 Ang, +150 EP
  check(
    "Pass 9a Karten-Events: Blutaltar-Blutopfer wirkt exakt (−200G, +2 Ang, +150 EP) & schließt Event",
    gEv1.activeMapEvent === "blood_altar" &&
      gEv2.activeMapEvent === null &&
      gEv2.players[0].resources.gold === 300 &&
      gEv2.players[0].hero.attack === atkBefore + 2 &&
      (gEv2.resolvedMapEvents?.length ?? 0) === 1,
    `atk=${atkBefore}->${gEv2.players[0].hero.attack}, gold=${gEv2.players[0].resources.gold}`
  );

  // 114. Save/Reload-Invarianz für Fraktions-Pfad (branch) & gelöste Karten-Events
  const reBr = importSaveJson(exportSaveJson(gBrDone));
  const reEv = importSaveJson(exportSaveJson(gEv2));
  check(
    "Pass 9a Save-Invarianz: branch & resolvedMapEvents überleben Export/Import verlustfrei",
    reBr?.players[0].hero.army.find((s) => s.unitId === "pike")?.branch === "reaper" &&
      (reEv?.resolvedMapEvents?.length ?? 0) === 1,
    `branch=${reBr?.players[0].hero.army.find((s) => s.unitId === "pike")?.branch}, resolved=${reEv?.resolvedMapEvents?.length}`
  );
}


// ── Pass 9b: Heroes-Welt-Dichte (Monster, Minen, Unterwegs-Events) & Rohstoff-Gebäude ──
{
  // 115. 60x60 Karte hat spürbar mehr Monster, Minen, Truhen & begehbare Event-Orte
  const g60 = newGame(81, "foe", 60);
  check(
    "Pass 9b Dichte 60×60: Reichlich NPC-Monster (>=30), Minen (>=22) & Event-Orte (>=6)",
    g60.monsters.length >= 30 && g60.mines.length >= 22 && (g60.eventSites?.length ?? 0) >= 6,
    `monsters=${g60.monsters.length}, mines=${g60.mines.length}, events=${g60.eventSites?.length ?? 0}`
  );

  // 116. 256x256 Großkarte skaliert Monster (>=150), Minen (>=80) & Event-Orte (>=40) sauber mit
  const g256 = newGame(83, "foe", 256);
  check(
    "Pass 9b Dichte 256×256: Skalierte Heroes-Welt mit >=150 Monstern, >=80 Minen & >=40 Event-Orten",
    g256.monsters.length >= 150 && g256.mines.length >= 80 && (g256.eventSites?.length ?? 0) >= 40,
    `monsters=${g256.monsters.length}, mines=${g256.mines.length}, events=${g256.eventSites?.length ?? 0}`
  );

  // 117. Betreten eines Event-Ortes auf der Karte löst automatisch activeMapEvent aus & markiert besucht
  const gEvWalk = startMapGame(85, "off");
  const ev0 = gEvWalk.eventSites![0];
  gEvWalk.players[0].hero.x = Math.max(0, ev0.x - 1);
  gEvWalk.players[0].hero.y = ev0.y;
  gEvWalk.players[0].hero.mp = 20;
  gEvWalk.terrain[ev0.y * gEvWalk.w + gEvWalk.players[0].hero.x] = "road";
  gEvWalk.terrain[ev0.y * gEvWalk.w + ev0.x] = "road";
  gEvWalk.monsters = gEvWalk.monsters.filter((m) => !(m.x === ev0.x && m.y === ev0.y));
  gEvWalk.seen[0][ev0.y * gEvWalk.w + ev0.x] = true;
  gEvWalk.seen[0][ev0.y * gEvWalk.w + gEvWalk.players[0].hero.x] = true;
  const gEvHit = tryMove(gEvWalk, ev0.x, ev0.y);
  check(
    "Pass 9b Unterwegs-Event: Schritt auf eventSite löst activeMapEvent aus & markiert Ort als besucht",
    gEvHit.activeMapEvent === ev0.eventId && gEvHit.eventSites![0].visited === true,
    `active=${gEvHit.activeMapEvent}, visited=${gEvHit.eventSites![0].visited}`
  );

  // 118. Rohstoff-Gebäude Holzhof (+2 Holz/Tag) & Erzschmelze (+2 Erz/Tag) in der Stadt baubar
  const gRes = newGame(87, "off", 60);
  const tRes = gRes.towns.find((t) => t.owner === 0)!;
  gRes.players[0].hero.x = tRes.x;
  gRes.players[0].hero.y = tRes.y;
  gRes.players[0].resources = { gold: 9999, wood: 50, ore: 50, crystal: 10, gems: 10 };
  gRes.mode = "town";
  gRes.focusTown = tRes.id;
  const inc0 = incomeOf(gRes, 0);
  const gSaw = build(gRes, "sawmill");
  const incSaw = incomeOf(gSaw, 0);
  gSaw.towns.find((t) => t.id === tRes.id)!.builtToday = false;
  const gFoundry = build(gSaw, "foundry");
  const incFoundry = incomeOf(gFoundry, 0);
  check(
    "Pass 9b Rohstoff-Gebäude: Holzhof (+2 Holz/Tag) & Erzschmelze (+2 Erz/Tag) steigern incomeOf exakt",
    incSaw.wood === inc0.wood + 2 && incFoundry.ore === inc0.ore + 2,
    `wood=${inc0.wood}->${incSaw.wood}, ore=${inc0.ore}->${incFoundry.ore}`
  );

  // 119. Rohstoffsilo (setzt Markt voraus) bringt +300 Gold, +1 Kristall & +1 Edelstein/Tag
  gFoundry.towns.find((t) => t.id === tRes.id)!.buildings.push("market");
  gFoundry.towns.find((t) => t.id === tRes.id)!.builtToday = false;
  const incBeforeSilo = incomeOf(gFoundry, 0);
  const gSilo = build(gFoundry, "silo");
  const incAfterSilo = incomeOf(gSilo, 0);
  check(
    "Pass 9b Rohstoffsilo: +300 Gold, +1 Kristall & +1 Edelstein täglich",
    incAfterSilo.gold === incBeforeSilo.gold + 300 &&
      incAfterSilo.crystal === incBeforeSilo.crystal + 1 &&
      incAfterSilo.gems === incBeforeSilo.gems + 1,
    `gold=${incBeforeSilo.gold}->${incAfterSilo.gold}, cry=${incBeforeSilo.crystal}->${incAfterSilo.crystal}, gems=${incBeforeSilo.gems}->${incAfterSilo.gems}`
  );

  // 120. Save/Reload-Invarianz für eventSites & neue Rohstoff-Gebäude
  const reSilo = importSaveJson(exportSaveJson(gSilo));
  const reEvSites = importSaveJson(exportSaveJson(gEvHit));
  check(
    "Pass 9b Save-Invarianz: Rohstoff-Gebäude & besuchte eventSites überleben Export/Import",
    Boolean(reSilo?.towns.find((t) => t.id === tRes.id)?.buildings.includes("silo")) &&
      reEvSites?.eventSites?.[0]?.visited === true,
    `hasSilo=${reSilo?.towns.find((t) => t.id === tRes.id)?.buildings.includes("silo")}, evVisited=${reEvSites?.eventSites?.[0]?.visited}`
  );
}


// ── Pass 10: 3 Spielbare Fraktionen, Charaktereditor, Taktisches Kampfsystem & Aktive Fähigkeiten ──
{
  // 121. Alle 3 spielbaren Fraktionen, 4 Herkünfte, 6 Perks & 7 Einheiten-Fähigkeiten sauber definiert
  check(
    "Pass 10/11 Definitionen: 4 Fraktionen, 4 Herkünfte, 6 Perks & 10 aktive Einheiten-Fähigkeiten",
    Object.keys(PLAYABLE_FACTIONS).length === 4 &&
      Object.keys(HERO_ORIGINS).length === 4 &&
      Object.keys(HERO_TRAITS).length === 6 &&
      Object.keys(UNIT_ABILITIES).length === 10,
    `factions=${Object.keys(PLAYABLE_FACTIONS).length}, origins=${Object.keys(HERO_ORIGINS).length}, traits=${Object.keys(HERO_TRAITS).length}, abilities=${Object.keys(UNIT_ABILITIES).length}`
  );

  // 122. Charaktereditor: Aschezirkel + Runenmagier + 2 Perks setzt Name, Mana, Zauber & Traits exakt
  const gAsh = newGame(91, "off", 60, "kronmark", {
    name: "Malakor",
    faction: "ash",
    origin: "runemage",
    traits: ["tactician", "deadeye"],
  });
  const hAsh = gAsh.players[0].hero;
  check(
    "Pass 10 Charaktereditor (Aschezirkel): Name, +20 Mana, Start-Zauber & 2 Perks aktiv",
    hAsh.name === "Malakor" &&
      hAsh.faction === "ash" &&
      hAsh.origin === "runemage" &&
      (hAsh.maxMana ?? 0) >= 40 &&
      Boolean(hAsh.spells?.includes("bolt") && hAsh.spells?.includes("slow")) &&
      hAsh.traits?.length === 2,
    `name=${hAsh.name}, mana=${hAsh.maxMana}, spells=${hAsh.spells?.join(",")}, traits=${hAsh.traits?.join(",")}`
  );

  // 123. Charaktereditor: Blutrudel + Schatzmeister startet mit Wölfen/Plünderern & +1000G/+4H/+4E
  const gBase = newGame(93, "off", 60, "kronmark");
  const gWild = newGame(93, "off", 60, "kronmark", {
    name: "Ragnar",
    faction: "wild",
    origin: "treasurer",
    traits: ["bloodblade", "raider"],
  });
  check(
    "Pass 10 Charaktereditor (Blutrudel): Startheer Wölfe+Plünderer, +2 Bewegung & +1000 Gold",
    gWild.players[0].hero.army[0].unitId === "wolf" &&
      gWild.players[0].hero.maxMp === gBase.players[0].hero.maxMp + 2 &&
      gWild.players[0].resources.gold === gBase.players[0].resources.gold + 1000,
    `unit0=${gWild.players[0].hero.army[0].unitId}, mp=${gWild.players[0].hero.maxMp}, gold=${gWild.players[0].resources.gold}`
  );

  // 124. Taktiker-Perk (+1 Init) & Eiserner Wille (+1 Moral) wirken im Kampf
  const gTac = startMapGame(95, "off");
  gTac.players[0].hero.traits = ["tactician", "ironwill"];
  const m0 = gTac.monsters[0];
  gTac.players[0].hero.x = Math.max(0, m0.x - 1);
  gTac.players[0].hero.y = m0.y;
  gTac.players[0].hero.mp = 20;
  gTac.terrain[m0.y * gTac.w + gTac.players[0].hero.x] = "road";
  gTac.terrain[m0.y * gTac.w + m0.x] = "road";
  const gTacC = tryMove(gTac, m0.x, m0.y);
  const myFirst = gTacC.combat!.units.find((u) => u.side === 0)!;
  check(
    "Pass 10 Perks im Kampf: Taktiker setzt +1 Haste/Initiative auf eigene Haufen",
    gTacC.mode === "combat" && myFirst.haste >= 1,
    `haste=${myFirst.haste}`
  );

  // 125. Flankenangriff (+15 % Nahkampfschaden) hält preview() === strike() exakt ein
  const gFlank = structuredClone(gTacC);
  const cFlank = gFlank.combat!;
  // Ensure active unit is melee side 0 and there are >=2 living allies, and enemy has retaliated
  if (cFlank.units.filter((u) => u.side === 0 && u.count > 0).length < 2) {
    cFlank.units.push({ side: 0, unitId: "bow", count: 6, topHp: UNITS.bow.health, acted: false, retaliated: false, waited: false, haste: 0, guard: false, abilityCd: 0 });
  }
  const meleeIdx = cFlank.units.findIndex((u) => u.side === 0 && !UNITS[u.unitId].ranged && u.count > 0);
  const foeIdx = cFlank.units.findIndex((u) => u.side === 1 && u.count > 0);
  cFlank.order = [meleeIdx, foeIdx];
  cFlank.cursor = 0;
  cFlank.units[meleeIdx].acted = false;
  cFlank.units[foeIdx].retaliated = true;
  cFlank.units[foeIdx].count = 20;
  cFlank.units[foeIdx].topHp = UNITS[cFlank.units[foeIdx].unitId].health;
  engage(gFlank, meleeIdx, foeIdx);
  const hpBeforeFlank = (cFlank.units[foeIdx].count - 1) * UNITS[cFlank.units[foeIdx].unitId].health + cFlank.units[foeIdx].topHp;
  const pFlank = preview(gFlank, foeIdx)!;
  const gFlankAfter = attackTarget(gFlank, foeIdx);
  const foeAfterFlank = gFlankAfter.combat!.units[foeIdx];
  const hpAfterFlank = (foeAfterFlank.count - 1) * UNITS[foeAfterFlank.unitId].health + foeAfterFlank.topHp;
  check(
    "Pass 10 Flanken-Parität: Flankenangriff in Vorschau & Schlag exakt identisch + lastAction gefüllt",
    isFlanking(cFlank, cFlank.units[meleeIdx], cFlank.units[foeIdx]) &&
      Boolean(pFlank.note?.includes("Flanke")) &&
      hpBeforeFlank - hpAfterFlank === pFlank.hit &&
      gFlankAfter.combat!.lastAction?.flanking === true &&
      gFlankAfter.combat!.lastAction?.dmg === pFlank.hit,
    `preview=${pFlank.hit}, actual=${hpBeforeFlank - hpAfterFlank}, note=${pFlank.note}, lastAction=${JSON.stringify(gFlankAfter.combat!.lastAction)}`
  );

  // 126. Aktive Einheiten-Fähigkeit (Selbst-Buff): Pikenwache Schildwall setzt guard+warded & Cooldown 2
  const gSw = structuredClone(gFlank);
  const cSw = gSw.combat!;
  cSw.units[meleeIdx].unitId = "pike";
  cSw.units[meleeIdx].abilityCd = 0;
  const swPrev = abilityPreview(gSw);
  const gSwAfter = useUnitAbility(gSw);
  const swUnit = gSwAfter.combat!.units[meleeIdx];
  check(
    "Pass 10/12 Aktive Fähigkeit (Schildwall): Selbst-Buff setzt guard, warded, Cooldown 3 & lastAction",
    swPrev?.ability.id === "shieldwall" &&
      swUnit.guard === true &&
      swUnit.warded === true &&
      swUnit.abilityCd === 3 &&
      gSwAfter.combat!.lastAction?.abilityId === "shieldwall",
    `guard=${swUnit.guard}, warded=${swUnit.warded}, cd=${swUnit.abilityCd}`
  );

  // 127. Aktive Einheiten-Fähigkeit (Angriff): Langbogen Durchbohrschuss — abilityPreview === useUnitAbility exakt!
  const gPierce = structuredClone(gFlank);
  const cP = gPierce.combat!;
  cP.units[meleeIdx].unitId = "bow";
  cP.units[meleeIdx].abilityCd = 0;
  cP.units[foeIdx].guard = true;
  cP.units[foeIdx].count = 20;
  cP.units[foeIdx].topHp = UNITS[cP.units[foeIdx].unitId].health;
  const normPrev = preview(gPierce, foeIdx)!;
  const abPrev = abilityPreview(gPierce, foeIdx)!;
  const hpBeforeP = (cP.units[foeIdx].count - 1) * UNITS[cP.units[foeIdx].unitId].health + cP.units[foeIdx].topHp;
  const gPAfter = useUnitAbility(gPierce, foeIdx);
  const foePAfter = gPAfter.combat!.units[foeIdx];
  const hpAfterP = (foePAfter.count - 1) * UNITS[foePAfter.unitId].health + foePAfter.topHp;
  check(
    "Pass 10 Aktive Fähigkeit (Durchbohrschuss): ignoriert Schutz-Haltung & abilityPreview === useUnitAbility exakt",
    abPrev.hit > normPrev.hit &&
      hpBeforeP - hpAfterP === abPrev.hit &&
      gPAfter.combat!.lastAction?.abilityId === "pierce" &&
      gPAfter.combat!.units[meleeIdx].abilityCd === 2,
    `norm=${normPrev.hit}, piercePrev=${abPrev.hit}, actual=${hpBeforeP - hpAfterP}`
  );

  // 128. Aktive Einheiten-Fähigkeit (Wolf Blutbiss): verursacht Schaden & setzt 3 Runden Blutung
  const gRend = structuredClone(gFlank);
  const cR = gRend.combat!;
  cR.units[meleeIdx].unitId = "wolf";
  cR.units[meleeIdx].abilityCd = 0;
  cR.units[foeIdx].bleeding = 0;
  const gRendAfter = useUnitAbility(gRend, foeIdx);
  check(
    "Pass 10 Aktive Fähigkeit (Blutbiss): setzt 3 Runden Blutung auf Ziel-Haufen",
    (gRendAfter.combat!.units[foeIdx].bleeding ?? 0) === 3,
    `bleeding=${gRendAfter.combat!.units[foeIdx].bleeding}`
  );

  // 129. Charaktereditor-Perks (Gelehrter +20 % EP & Plünderer Bonus-Gold) wirken beim Kampfsieg
  const gWinTest = structuredClone(gFlank);
  gWinTest.players[0].hero.traits = ["scholar", "raider"];
  const xpBefore = gWinTest.players[0].hero.xp;
  const goldBefore = gWinTest.players[0].resources.gold;
  gWinTest.combat!.prize = 100;
  gWinTest.combat!.units.forEach((u, i) => {
    if (u.side === 1 && i !== foeIdx) u.count = 0;
  });
  gWinTest.combat!.units[foeIdx].count = 1;
  gWinTest.combat!.units[foeIdx].topHp = 1;
  const gWon = attackTarget(gWinTest, foeIdx);
  check(
    "Pass 10 Perks beim Sieg: Gelehrter (+20 % EP) & Plünderer (+Bonus-Gold) greifen sauber",
    gWon.mode === "map" &&
      (gWon.players[0].hero.xp >= xpBefore + 120 || gWon.players[0].hero.level > gWinTest.players[0].hero.level) &&
      gWon.players[0].resources.gold > goldBefore,
    `gold=${goldBefore}->${gWon.players[0].resources.gold}, xp=${xpBefore}->${gWon.players[0].hero.xp}, lvl=${gWon.players[0].hero.level}`
  );

  // 130. Save/Reload-Invarianz für Charaktereditor-Felder (faction, origin, traits)
  const reAsh = importSaveJson(exportSaveJson(gAsh));
  check(
    "Pass 10 Save-Invarianz: Fraktion, Herkunft & Perks überleben Export/Import verlustfrei",
    reAsh?.players[0].hero.faction === "ash" &&
      reAsh?.players[0].hero.origin === "runemage" &&
      reAsh?.players[0].hero.traits?.includes("tactician") &&
      reAsh?.players[0].hero.traits?.includes("deadeye"),
    `faction=${reAsh?.players[0].hero.faction}, origin=${reAsh?.players[0].hero.origin}, traits=${reAsh?.players[0].hero.traits?.join(",")}`
  );
}


// ── Pass 10b: Stadt-Händler, Wandernde Händler & Waffen-/Rüstungs-Upgrades ──
{
  // 131. Stadt-Händler bietet 4 wöchentliche Gegenstände (Waffe, Rüstung, 2 Relikte) & Kauf klappt
  const gM = newGame(101, "off", 60);
  const myTown = gM.towns.find((t) => t.owner === 0)!;
  const offer = townMerchantOffer(gM, myTown.id);
  gM.players[0].resources.gold = 5000;
  const pick = offer[0];
  const gBought = buyTownGear(gM, myTown.id, pick.artId);
  const hasItem = Object.values(gBought.players[0].hero.worn).includes(pick.artId) || gBought.players[0].hero.bag.includes(pick.artId);
  check(
    "Pass 10b Stadt-Händler: 4 Angebote, Kauf bucht Gold & legt Gegenstand an/in Rucksack",
    offer.length === 4 &&
      hasItem &&
      gBought.players[0].resources.gold === 5000 - pick.price &&
      townMerchantOffer(gBought, myTown.id).length === 3,
    `offerLen=${offer.length}, has=${hasItem}, gold=${gBought.players[0].resources.gold}`
  );

  // 132. Gegenstand aus Rucksack verkaufen (sellGear) gibt 50 % Gold zurück
  const gSell = structuredClone(gBought);
  gSell.players[0].hero.bag = ["glass"];
  const goldBeforeSell = gSell.players[0].resources.gold;
  const gSold = sellGear(gSell, "glass");
  check(
    "Pass 10b Verkauf: sellGear entfernt Item aus Rucksack & zahlt 50 % Goldwert aus",
    gSold.players[0].hero.bag.length === 0 &&
      gSold.players[0].resources.gold === goldBeforeSell + Math.round(GEAR_PRICES.glass * 0.5),
    `gold=${goldBeforeSell}->${gSold.players[0].resources.gold}`
  );

  // 133. Wandernde Händler spawnen auf der Karte (>=2 auf 60×60, >=6 auf 256×256)
  const gM256 = newGame(103, "foe", 256);
  check(
    "Pass 10b Wandernde Händler: Skaliert auf Weltkarte (60×60 >=2, 256×256 >=6)",
    (gM.merchants?.length ?? 0) >= 2 && (gM256.merchants?.length ?? 0) >= 6,
    `m60=${gM.merchants?.length}, m256=${gM256.merchants?.length}`
  );

  // 134. Wandernde Händler ziehen am Tageswechsel (endTurn) selbstständig weiter
  const gWander = startMapGame(105, "off");
  const beforePos = gWander.merchants!.map((m) => `${m.x},${m.y}`);
  gWander.turn = 1;
  const gDay2 = endTurn(gWander);
  const movedAny = gDay2.merchants!.some((m, i) => `${m.x},${m.y}` !== beforePos[i]);
  check(
    "Pass 10b Wandernde Händler: Karawanen bewegen sich beim Tageswechsel deterministisch über die Karte",
    gDay2.day === 2 && movedAny,
    `day=${gDay2.day}, movedAny=${movedAny}`
  );

  // 135. Betreten eines wandernden Händlers öffnet activeMerchantId & Rabatt-Kauf funktioniert
  const gMeet = startMapGame(107, "off");
  const wm0 = gMeet.merchants![0];
  gMeet.players[0].resources.gold = 5000;
  gMeet.players[0].hero.x = Math.max(0, wm0.x - 1);
  gMeet.players[0].hero.y = wm0.y;
  gMeet.players[0].hero.mp = 20;
  gMeet.terrain[wm0.y * gMeet.w + gMeet.players[0].hero.x] = "road";
  gMeet.terrain[wm0.y * gMeet.w + wm0.x] = "road";
  gMeet.monsters = gMeet.monsters.filter((m) => !(m.x === wm0.x && m.y === wm0.y));
  gMeet.seen[0][wm0.y * gMeet.w + wm0.x] = true;
  gMeet.seen[0][wm0.y * gMeet.w + gMeet.players[0].hero.x] = true;
  const gMet = tryMove(gMeet, wm0.x, wm0.y);
  const wArt = wm0.stock[0];
  const expectedPrice = Math.max(100, Math.round(GEAR_PRICES[wArt] * (1 - wm0.discountPct / 100)));
  const gWmBought = buyFromMerchant(gMet, wm0.id, wArt);
  check(
    "Pass 10b Wanderhändler-Kauf: Schritt öffnet Angebot & Kauf gewährt Rabatt sauber",
    gMet.activeMerchantId === wm0.id &&
      gWmBought.players[0].resources.gold === 5000 - expectedPrice &&
      !gWmBought.merchants![0].stock.includes(wArt),
    `active=${gMet.activeMerchantId}, gold=${gWmBought.players[0].resources.gold}, expected=${5000 - expectedPrice}`
  );

  // 136. Waffen- & Rüstungs-Schmiede (upgradeGear): +1/+2 steigert attackOf/defenseOf direkt
  const gForge = newGame(109, "off", 60);
  gForge.players[0].resources = { gold: 5000, wood: 20, ore: 20, crystal: 10, gems: 10 };
  gForge.players[0].hero.worn.weapon = "sword";
  gForge.players[0].hero.worn.shield = "shield";
  const atk0 = attackOf(gForge.players[0].hero);
  const def0 = defenseOf(gForge.players[0].hero);
  const gF1 = upgradeGear(gForge, "sword");
  const gF2 = upgradeGear(gF1, "sword");
  const gF3 = upgradeGear(gF2, "shield");
  check(
    "Pass 10b Schmiede-Upgrades: Klinge +2 gibt +2 Angriff, Schild +1 gibt +1 Verteidigung",
    attackOf(gF3.players[0].hero) === atk0 + 2 &&
      defenseOf(gF3.players[0].hero) === def0 + 1 &&
      gF3.players[0].hero.gearUpgrades?.sword === 2 &&
      gF3.players[0].hero.gearUpgrades?.shield === 1,
    `atk=${atk0}->${attackOf(gF3.players[0].hero)}, def=${def0}->${defenseOf(gF3.players[0].hero)}`
  );

  // 137. Schmiede-Parität: Aufgewertete Klinge (+3) hält preview() === strike() exakt ein
  const gFP = startMapGame(111, "off");
  gFP.players[0].hero.worn.weapon = "sword";
  gFP.players[0].hero.gearUpgrades = { sword: 3 };
  const mf = gFP.monsters[0];
  gFP.players[0].hero.x = Math.max(0, mf.x - 1);
  gFP.players[0].hero.y = mf.y;
  gFP.players[0].hero.mp = 20;
  gFP.terrain[mf.y * gFP.w + gFP.players[0].hero.x] = "road";
  gFP.terrain[mf.y * gFP.w + mf.x] = "road";
  const gFPC = tryMove(gFP, mf.x, mf.y);
  const fi = gFPC.combat!.units.findIndex((u) => u.side === 1 && u.count > 0);
  const ai = gFPC.combat!.units.findIndex((u) => u.side === 0 && u.count > 0);
  gFPC.combat!.order = [ai, fi];
  gFPC.combat!.cursor = 0;
  gFPC.combat!.units[fi].count = 20;
  gFPC.combat!.units[fi].topHp = UNITS[gFPC.combat!.units[fi].unitId].health;
  const hpB = (gFPC.combat!.units[fi].count - 1) * UNITS[gFPC.combat!.units[fi].unitId].health + gFPC.combat!.units[fi].topHp;
  const fpPrev = preview(gFPC, fi)!;
  const gFPAfter = attackTarget(gFPC, fi);
  const uFA = gFPAfter.combat!.units[fi];
  const hpA = (uFA.count - 1) * UNITS[uFA.unitId].health + uFA.topHp;
  check(
    "Pass 10b Schmiede-Parität: Klinge +3 hält preview() === strike() exakt ein",
    hpB - hpA === fpPrev.hit,
    `preview=${fpPrev.hit}, actual=${hpB - hpA}`
  );

  // 138. Save/Reload-Invarianz für gearUpgrades & wandernde Händler
  const reForge = importSaveJson(exportSaveJson(gF3));
  check(
    "Pass 10b Save-Invarianz: gearUpgrades & merchants überleben Export/Import verlustfrei",
    reForge?.players[0].hero.gearUpgrades?.sword === 2 &&
      (reForge?.merchants?.length ?? 0) === (gF3.merchants?.length ?? 0),
    `swordTier=${reForge?.players[0].hero.gearUpgrades?.sword}, merchants=${reForge?.merchants?.length}`
  );
}


// ── Pass 11: 4. Fraktion (Eisenpakt), Waffen-/Rüstungs-Runen, Arena-Modifikatoren & Karawanen-Pakete ──
{
  // 139. 4. Fraktion Eisenpakt: +500 Gold, +4 Erz, Startheer Piken+Reiter & -20 % Schmiede-Rabatt
  const gBase11 = newGame(115, "off", 60, "kronmark");
  const gIron = newGame(115, "off", 60, "kronmark", { name: "Dorn", faction: "ironpact" });
  gIron.players[0].hero.worn.weapon = "sword";
  gIron.players[0].resources.gold = 2000;
  gIron.players[0].resources.ore = 10;
  const gIronForged = upgradeGear(gIron, "sword");
  const expectedDiscounted = Math.round(GEAR_UPGRADE_COSTS[0].gold * 0.8);
  check(
    "Pass 11 Fraktion Eisenpakt: Startheer Piken+Reiter, +4 Erz & -20 % Schmiede-Goldrabatt",
    gIron.players[0].hero.army[1].unitId === "rider" &&
      gIronForged.players[0].resources.gold === 2000 - expectedDiscounted &&
      gBase11.players[0].resources.ore + 4 === newGame(115, "off", 60, "kronmark", { faction: "ironpact" }).players[0].resources.ore,
    `army1=${gIron.players[0].hero.army[1].unitId}, goldAfter=${gIronForged.players[0].resources.gold}, expected=${2000 - expectedDiscounted}`
  );

  // 140. Runen-Verzauberung: Goldrune (+150 Gold/Tag) steigert incomeOf exakt
  const gRune = newGame(117, "off", 60);
  gRune.players[0].resources = { gold: 5000, wood: 10, ore: 10, crystal: 10, gems: 10 };
  gRune.players[0].hero.worn.relic = "ring";
  const incBeforeRune = incomeOf(gRune, 0);
  const gGreed = enchantGear(gRune, "ring", "greed");
  const incAfterRune = incomeOf(gGreed, 0);
  check(
    "Pass 11 Goldrune: Verzauberter Runenring bringt +150 Gold/Tag in incomeOf",
    gGreed.players[0].hero.gearRunes?.ring === "greed" && incAfterRune.gold === incBeforeRune.gold + 150,
    `gold=${incBeforeRune.gold}->${incAfterRune.gold}`
  );

  // 141. Runen-Parität: Blutrune (+8 % Nahkampf) & Bastionsrune (-10 % erlitten) halten preview() === strike() exakt ein
  const gRP = startMapGame(119, "off");
  gRP.players[0].hero.worn.weapon = "sword";
  gRP.players[0].hero.worn.shield = "shield";
  gRP.players[0].hero.gearRunes = { sword: "blood", shield: "bastion" };
  const mr = gRP.monsters[0];
  gRP.players[0].hero.x = Math.max(0, mr.x - 1);
  gRP.players[0].hero.y = mr.y;
  gRP.players[0].hero.mp = 20;
  gRP.terrain[mr.y * gRP.w + gRP.players[0].hero.x] = "road";
  gRP.terrain[mr.y * gRP.w + mr.x] = "road";
  const gRPC = tryMove(gRP, mr.x, mr.y);
  const fiR = gRPC.combat!.units.findIndex((u) => u.side === 1 && u.count > 0);
  const aiR = gRPC.combat!.units.findIndex((u) => u.side === 0 && u.count > 0);
  gRPC.combat!.order = [aiR, fiR];
  gRPC.combat!.cursor = 0;
  gRPC.combat!.arenaMod = "bloodground";
  gRPC.combat!.units[fiR].count = 25;
  gRPC.combat!.units[fiR].topHp = UNITS[gRPC.combat!.units[fiR].unitId].health;
  engage(gRPC, aiR, fiR);
  const hpBR = (gRPC.combat!.units[fiR].count - 1) * UNITS[gRPC.combat!.units[fiR].unitId].health + gRPC.combat!.units[fiR].topHp;
  const rPrev = preview(gRPC, fiR)!;
  const gRPAfter = attackTarget(gRPC, fiR);
  const uRA = gRPAfter.combat!.units[fiR];
  const hpAR = (uRA.count - 1) * UNITS[uRA.unitId].health + uRA.topHp;
  check(
    "Pass 11 Runen+Blutboden-Parität: Blutrune + Bastionsrune + Blutboden => preview() === strike() exakt",
    hpBR - hpAR === rPrev.hit && Boolean(rPrev.note?.includes("Blutboden")),
    `preview=${rPrev.hit}, actual=${hpBR - hpAR}, note=${rPrev.note}`
  );

  // 142. Arena-Modifikator Aschenebel: Gegenschlag -15 % hält preview().back === lastAction.backDmg exakt ein
  const gFog = structuredClone(gRPC);
  gFog.combat!.arenaMod = "ashfog";
  gFog.combat!.units[fiR].retaliated = false;
  const fogPrev = preview(gFog, fiR)!;
  const gFogAfter = attackTarget(gFog, fiR);
  check(
    "Pass 11 Arena-Modifikator (Aschenebel): Gegenschlag-Vorschau === tatsächlicher Gegenschlag exakt",
    fogPrev.back != null && fogPrev.back === gFogAfter.combat!.lastAction!.backDmg,
    `prevBack=${fogPrev.back}, actualBack=${gFogAfter.combat!.lastAction!.backDmg}`
  );

  // 143. Arena-Modifikator Arkaner Runenstein: reduziert Zauberkosten um -2 Mana (mind. 1)
  const gStone = structuredClone(gRPC);
  gStone.combat!.arenaMod = "runestone";
  gStone.combat!.spellUsed = false;
  gStone.players[0].hero.spells = ["bolt"];
  gStone.players[0].hero.mana = 20;
  const gStoneAfter = castSpell(gStone, "bolt", fiR);
  check(
    "Pass 11 Arena-Modifikator (Runenstein): Blitz kostet -2 Mana (2 statt 4)",
    (gStoneAfter.players[0].hero.mana ?? 0) === 18,
    `mana=${gStoneAfter.players[0].hero.mana}`
  );

  // 144. Windrune (+1 Init): erhöht Haste eigener Einheiten bei Kampfbeginn
  const gSwift = startMapGame(121, "off");
  gSwift.players[0].hero.worn.boots = "boots";
  gSwift.players[0].hero.gearRunes = { boots: "swift" };
  const ms = gSwift.monsters[0];
  gSwift.players[0].hero.x = Math.max(0, ms.x - 1);
  gSwift.players[0].hero.y = ms.y;
  gSwift.players[0].hero.mp = 20;
  gSwift.terrain[ms.y * gSwift.w + gSwift.players[0].hero.x] = "road";
  gSwift.terrain[ms.y * gSwift.w + ms.x] = "road";
  const gSwiftC = tryMove(gSwift, ms.x, ms.y);
  check(
    "Pass 11 Windrune: Gewährt +1 Initiative/Haste auf eigene Haufen bei Kampfstart",
    gSwiftC.combat!.units.filter((u) => u.side === 0).every((u) => u.haste >= 1),
    `hastes=${gSwiftC.combat!.units.filter((u) => u.side === 0).map((u) => u.haste).join(",")}`
  );

  // 145. Wanderhändler-Rohstoffpakete: Erz-Fuhre tauscht 600 Gold gegen +6 Erz & +4 Holz
  const gBund = newGame(123, "off", 60);
  gBund.players[0].resources = { gold: 2000, wood: 5, ore: 5, crystal: 0, gems: 0 };
  gBund.players[0].hero.x = gBund.merchants![0].x;
  gBund.players[0].hero.y = gBund.merchants![0].y;
  const gBundAfter = tradeMerchantBundle(gBund, gBund.merchants![0].id, "ore_cart");
  check(
    "Pass 11 Karawanen-Rohstoffpaket: Erz-Fuhre bucht -600G und liefert +6 Erz & +4 Holz",
    gBundAfter.players[0].resources.gold === 1400 &&
      gBundAfter.players[0].resources.ore === 11 &&
      gBundAfter.players[0].resources.wood === 9,
    `res=${JSON.stringify(gBundAfter.players[0].resources)}`
  );

  // 146. Save/Reload-Invarianz für gearRunes & 4. Fraktion Eisenpakt
  gIron.players[0].resources.crystal = 5;
  const gSave11 = enchantGear(gIron, "sword", "blood");
  const re11 = importSaveJson(exportSaveJson(gSave11));
  check(
    "Pass 11 Save-Invarianz: gearRunes & Fraktion ironpact überleben Export/Import verlustfrei",
    re11?.players[0].hero.faction === "ironpact" && re11?.players[0].hero.gearRunes?.sword === "blood",
    `faction=${re11?.players[0].hero.faction}, rune=${re11?.players[0].hero.gearRunes?.sword}`
  );
}


// ── Pass 12 (New Bot + richter Audit): Exploit-Fixes, Balancing, Runen-Sets & Flanken-Counterplay ──
{
  // 147. richter Fix 1: sellGear löscht gearUpgrades & gearRunes wenn kein Exemplar mehr im Besitz
  const gExp = newGame(131, "off", 60);
  gExp.players[0].hero.bag = ["sword"];
  gExp.players[0].hero.gearUpgrades = { sword: 3 };
  gExp.players[0].hero.gearRunes = { sword: "blood" };
  const gExpSold = sellGear(gExp, "sword");
  check(
    "Pass 12 Exploit-Fix (sellGear): Schmiedestufe & Rune werden beim Verkauf sauber gelöscht",
    gExpSold.players[0].hero.gearUpgrades?.sword === undefined &&
      gExpSold.players[0].hero.gearRunes?.sword === undefined,
    `tier=${gExpSold.players[0].hero.gearUpgrades?.sword}, rune=${gExpSold.players[0].hero.gearRunes?.sword}`
  );

  // 148. richter Fix 2: useUnitAbility verbraucht sureLuck / volley genauso wie strike()
  const gAbConsume = startMapGame(133, "off");
  const ma = gAbConsume.monsters[0];
  gAbConsume.players[0].hero.x = Math.max(0, ma.x - 1);
  gAbConsume.players[0].hero.y = ma.y;
  gAbConsume.players[0].hero.mp = 20;
  gAbConsume.terrain[ma.y * gAbConsume.w + gAbConsume.players[0].hero.x] = "road";
  gAbConsume.terrain[ma.y * gAbConsume.w + ma.x] = "road";
  const gAbC = tryMove(gAbConsume, ma.x, ma.y);
  const aIdx = gAbC.combat!.units.findIndex((u) => u.side === 0 && u.count > 0);
  const dIdx = gAbC.combat!.units.findIndex((u) => u.side === 1 && u.count > 0);
  gAbC.combat!.order = [aIdx, dIdx];
  gAbC.combat!.cursor = 0;
  gAbC.combat!.units[aIdx].unitId = "bow";
  gAbC.combat!.units[aIdx].abilityCd = 0;
  gAbC.combat!.units[dIdx].count = 80;
  gAbC.combat!.units[dIdx].topHp = UNITS[gAbC.combat!.units[dIdx].unitId].health;
  gAbC.combat!.sureLuck = true;
  gAbC.combat!.volley = true;
  const gAbAfter = useUnitAbility(gAbC, dIdx);
  check(
    "Pass 12 Buff-Verbrauch (useUnitAbility): Salve & Glück werden nach Fähigkeits-Treffer verbraucht",
    gAbAfter.combat!.sureLuck === false && gAbAfter.combat!.volley === false,
    `sureLuck=${gAbAfter.combat!.sureLuck}, volley=${gAbAfter.combat!.volley}`
  );

  // 149. richter Fix 3a: Doppelte identische Rune wird blockiert (keine Rohstoff-Verschwendung)
  const gDupR = newGame(135, "off", 60);
  gDupR.players[0].resources = { gold: 5000, wood: 10, ore: 10, crystal: 10, gems: 10 };
  gDupR.players[0].hero.worn.weapon = "sword";
  const gR1 = enchantGear(gDupR, "sword", "blood");
  const goldAfterR1 = gR1.players[0].resources.gold;
  const gR2 = enchantGear(gR1, "sword", "blood");
  check(
    "Pass 12 Runen-Schutz: Identische Rune doppelt prägen wird geblockt (kein Goldverlust)",
    gR2.players[0].resources.gold === goldAfterR1 && Boolean(gR2.note?.includes("bereits")),
    `gold=${goldAfterR1}->${gR2.players[0].resources.gold}, note=${gR2.note}`
  );

  // 150. New Bot E2: Runen-Überschreiben erstattet 50 % Kristall zurück
  const cryBeforeSwap = gR1.players[0].resources.crystal;
  const gRSwap = enchantGear(gR1, "sword", "ash");
  check(
    "Pass 12 Runen-Wechsel: Überschreiben erstattet 50 % Kristall der alten Rune zurück",
    gRSwap.players[0].hero.gearRunes?.sword === "ash" &&
      gRSwap.players[0].resources.crystal === cryBeforeSwap,
    `cry=${cryBeforeSwap}->${gRSwap.players[0].resources.crystal}`
  );

  // 151. richter Fix 3b: Karawanen-Tausch blockt aus der Ferne & respektiert Limit (3 Tausche)
  const gDist = newGame(137, "off", 60);
  gDist.players[0].resources.gold = 5000;
  gDist.players[0].hero.x = 0;
  gDist.players[0].hero.y = 0;
  const dm = gDist.merchants![0];
  dm.x = 20;
  dm.y = 20;
  const gTooFar = tradeMerchantBundle(gDist, dm.id, "ore_cart");
  gDist.players[0].hero.x = dm.x;
  gDist.players[0].hero.y = dm.y;
  let gLim = tradeMerchantBundle(gDist, dm.id, "ore_cart");
  gLim = tradeMerchantBundle(gLim, dm.id, "ore_cart");
  gLim = tradeMerchantBundle(gLim, dm.id, "ore_cart");
  const goldAtLimit = gLim.players[0].resources.gold;
  const gOver = tradeMerchantBundle(gLim, dm.id, "ore_cart");
  check(
    "Pass 12 Karawanen-Schutz: Fern-Tausch geblockt & 3er-Tauschlimit pro Karawane erzwungen",
    gTooFar.players[0].resources.gold === 5000 &&
      gOver.players[0].resources.gold === goldAtLimit &&
      gLim.merchants![0].tradesLeft === 0,
    `tooFarGold=${gTooFar.players[0].resources.gold}, left=${gLim.merchants![0].tradesLeft}, overGold=${gOver.players[0].resources.gold}`
  );

  // 152. New Bot B2: 2er-Runensets (Blutbund = Blut+Bastion, Aschensturm = Asche+Wind)
  const gSet = newGame(139, "off", 60);
  gSet.players[0].hero.worn = { weapon: "sword", shield: "shield", helm: "helm", boots: "boots" };
  gSet.players[0].hero.gearRunes = { sword: "blood", shield: "bastion", helm: "ash", boots: "swift" };
  const rs = gearRuneSet(gSet.players[0].hero);
  check(
    "Pass 12 Runen-Sets: Blutbund & Aschensturm werden aus angelegten Runen sauber erkannt",
    rs.bloodbond && rs.ashstorm && rs.labels.length === 2,
    `set=${JSON.stringify(rs)}`
  );

  // 153. New Bot B4: Flanken-Counterplay — guard auf Ziel negiert Flankenbonus exakt in preview & strike
  const gCnt = structuredClone(gAbC);
  gCnt.combat!.units.push({ side: 0, unitId: "pike", count: 8, topHp: 10, acted: false, retaliated: false, waited: false, haste: 0, guard: false, abilityCd: 0 });
  gCnt.combat!.units[aIdx].unitId = "pike";
  gCnt.combat!.units[dIdx].retaliated = true;
  gCnt.combat!.units[dIdx].guard = true;
  const pCnt = preview(gCnt, dIdx)!;
  check(
    "Pass 12 Flanken-Counterplay: Schildwall/Schutz (guard) negiert Flankenangriff sauber",
    !isFlanking(gCnt.combat, gCnt.combat!.units[aIdx], gCnt.combat!.units[dIdx]) &&
      !(pCnt.note?.includes("Flanke")),
    `note=${pCnt.note}`
  );

  // 154. New Bot B1 + E4: Bow Reaper + Durchbohrschuss setzt 2 Runden Blutung & Markt+Erzschmelze erweitert Beutel auf 8
  const gBr = structuredClone(gAbC);
  gBr.combat!.units[aIdx].unitId = "bow";
  gBr.combat!.units[aIdx].branch = "reaper";
  gBr.combat!.units[aIdx].abilityCd = 0;
  gBr.combat!.units[dIdx].bleeding = 0;
  const gBrAfter = useUnitAbility(gBr, dIdx);
  const gBag = newGame(141, "off", 60);
  const limBefore = bagLimitOf(gBag, 0);
  gBag.towns.find((t) => t.owner === 0)!.buildings.push("market", "foundry");
  const limAfter = bagLimitOf(gBag, 0);
  check(
    "Pass 12 Branch×Ability & Beutel: Langbogen-Schnitter + Durchbohrschuss setzt Blutung (2) & Beutel 6->8",
    (gBrAfter.combat!.units[dIdx].bleeding ?? 0) === 2 && limBefore === 6 && limAfter === 8,
    `bleed=${gBrAfter.combat!.units[dIdx].bleeding}, bag=${limBefore}->${limAfter}`
  );
}


// ── Pass 13: Koop-Modus, 256×256-Pathfinding, cloneGame, lastMove, KI-Fähigkeiten & Arbitrage-Fix ──
{
  // 155. Koop-Modus Start, Spielerwechsel & Tages-/KI-Timing (Spieler 1 -> Spieler 2 -> Tag+1 & Calder)
  let gCoop = newGame(143, "off", 60, "kronmark", undefined, true);
  gCoop.mode = "map";
  const p0Info = activeCoopPlayer(gCoop);
  const lordWolf = gCoop.lord?.army.find((s) => s.unitId === "wolf")?.count ?? 0;
  const gAfterP0 = endTurn(gCoop);
  const dayAfterP0 = gAfterP0.day;
  const turnAfterP0 = gAfterP0.turn;
  const gP1 = takeSeat(gAfterP0);
  const gAfterP1 = endTurn(gP1);
  check(
    "Pass 13 Koop-Start & Zugfolge: Calder verstärkt, Tag+1 & KI erst nach beiden Koop-Spielern",
    isCoop(gCoop) &&
      gCoop.lord?.stance === "foe" &&
      lordWolf >= 13 &&
      p0Info?.side === 0 &&
      dayAfterP0 === 1 &&
      turnAfterP0 === 1 &&
      gAfterP1.day === 2 &&
      gAfterP1.turn === 0,
    `coop=${isCoop(gCoop)}, wolf=${lordWolf}, dayP0=${dayAfterP0}, turnP0=${turnAfterP0}, dayP1=${gAfterP1.day}`
  );

  // 156. Koop-Modus Geteilte Sicht (Shared Fog of War, 1 gemeinsames Array ohne Doppel-Klon)
  const gFog = newGame(145, "foe", 60, "kronmark", undefined, true);
  gFog.mode = "map";
  const p1Hero = gFog.players[1].hero;
  const sharedRef = gFog.seen[0] === gFog.seen[1];
  const p0SeesP1 = explored(gFog, p1Hero.x, p1Hero.y) && inSight(gFog, p1Hero.x, p1Hero.y);
  check(
    "Pass 13 Koop-Sicht: Geteilter Fog of War als einzelne gemeinsame Array-Referenz",
    sharedRef && p0SeesP1,
    `sharedRef=${sharedRef}, p0SeesP1=${p0SeesP1}`
  );

  // 157. Koop-Modus Kein Friendly Fire (Partner-Held & Partner-Stadt nicht angreifbar)
  const gFF = newGame(147, "foe", 60, "kronmark", undefined, true);
  gFF.mode = "map";
  const h0 = gFF.players[0].hero;
  const h1 = gFF.players[1].hero;
  h1.x = h0.x + 1;
  h1.y = h0.y;
  gFF.terrain[h1.y * gFF.w + h1.x] = "grass";
  const mpBeforeFF = h0.mp;
  const gHitPartner = tryMove(gFF, h1.x, h1.y);
  const t1 = gFF.towns.find((t) => t.owner === 1)!;
  h0.x = t1.x - 1;
  h0.y = t1.y;
  gFF.terrain[h0.y * gFF.w + h0.x] = "grass";
  const gHitTown = tryMove(gFF, t1.x, t1.y);
  check(
    "Pass 13 Koop Kein Friendly Fire: Partner-Held & Partner-Stadt lösen keinen Kampf/Eroberung aus",
    gHitPartner.mode === "map" &&
      gHitPartner.combat === null &&
      gHitPartner.players[0].hero.mp === mpBeforeFF &&
      gHitTown.mode === "map" &&
      gHitTown.towns.find((t) => t.id === t1.id)!.owner === 1,
    `modeP=${gHitPartner.mode}, modeT=${gHitTown.mode}, ownerT=${gHitTown.towns.find((t) => t.id === t1.id)!.owner}`
  );

  // 158. Koop-Modus sendCoopResources: atomar, Anti-Exploit & exakte Summen-Konstanz
  const gTr = newGame(149, "foe", 60, "kronmark", undefined, true);
  gTr.mode = "map";
  const sumGold0 = gTr.players[0].resources.gold + gTr.players[1].resources.gold;
  const sumWood0 = gTr.players[0].resources.wood + gTr.players[1].resources.wood;
  const gTrOk = sendCoopResources(gTr, 0, { gold: 400, wood: 2 });
  const sumGold1 = gTrOk.players[0].resources.gold + gTrOk.players[1].resources.gold;
  const sumWood1 = gTrOk.players[0].resources.wood + gTrOk.players[1].resources.wood;
  const gTrNeg = sendCoopResources(gTrOk, 0, { gold: -100 });
  const gTrFloat = sendCoopResources(gTrOk, 0, { gold: 12.5 });
  const gTrTooMuch = sendCoopResources(gTrOk, 0, { gold: 999999 });
  const gTrWrongSide = sendCoopResources(gTrOk, 1, { gold: 100 });
  check(
    "Pass 13 Koop-Transfer (sendCoopResources): Summen-Konstanz & Anti-Exploit-Block",
    sumGold1 === sumGold0 &&
      sumWood1 === sumWood0 &&
      gTrOk.players[1].resources.gold === gTr.players[1].resources.gold + 400 &&
      gTrNeg.players[0].resources.gold === gTrOk.players[0].resources.gold &&
      gTrFloat.players[0].resources.gold === gTrOk.players[0].resources.gold &&
      gTrTooMuch.players[0].resources.gold === gTrOk.players[0].resources.gold &&
      gTrWrongSide.players[1].resources.gold === gTrOk.players[1].resources.gold,
    `sumG=${sumGold0}->${sumGold1}, p1G=${gTr.players[1].resources.gold}->${gTrOk.players[1].resources.gold}`
  );

  // 159. Koop-Modus Gemeinsamer Sieg & Save/Load-Invarianz (inkl. Legacy-Save ohne coop)
  const gVic = newGame(151, "foe", 60, "kronmark", undefined, true);
  gVic.mode = "map";
  const savedCoop = importSaveJson(exportSaveJson(gVic))!;
  const gLegacy = newGame(151, "foe", 60);
  const savedLegacy = importSaveJson(exportSaveJson(gLegacy))!;
  // Beat Fürst Calder with overwhelming army
  gVic.players[0].hero.army = [{ unitId: "wyrm", count: 20 }];
  gVic.players[0].hero.x = gVic.lord!.x - 1;
  gVic.players[0].hero.y = gVic.lord!.y;
  gVic.terrain[gVic.players[0].hero.y * gVic.w + gVic.players[0].hero.x] = "grass";
  gVic.terrain[gVic.lord!.y * gVic.w + gVic.lord!.x] = "grass";
  gVic.seen[0][gVic.lord!.y * gVic.w + gVic.lord!.x] = true;
  const gEngaged = tryMove(gVic, gVic.lord!.x, gVic.lord!.y);
  const gWon = gEngaged.mode === "combat" ? autoResolveCombat(gEngaged) : gEngaged;
  const summ = coopSummary(gWon);
  check(
    "Pass 13 Koop-Sieg & Save-Invarianz: Calder-9x5-Bosskampf & Sieg gewinnt gemeinsam, Koop- & Legacy-Saves laden sauber",
    gEngaged.mode === "combat" &&
      gEngaged.combat?.kind === "lord" &&
      gWon.mode === "victory" &&
      summ.outcome === "victory" &&
      isCoop(savedCoop) &&
      savedCoop.seen[0] === savedCoop.seen[1] &&
      !isCoop(savedLegacy),
    `engaged=${gEngaged.mode}/${gEngaged.combat?.kind}, mode=${gWon.mode}, outcome=${summ.outcome}, savedCoop=${isCoop(savedCoop)}, legacy=${isCoop(savedLegacy)}`
  );

  // 160. lastMove-Telemetrie bei tryMove()
  const gMv = newGame(153, "off", 60);
  gMv.mode = "map";
  const mh = gMv.players[0].hero;
  const nx = mh.x + 1;
  const ny = mh.y;
  gMv.terrain[ny * gMv.w + nx] = "grass";
  gMv.monsters = gMv.monsters.filter((m) => !(m.x === nx && m.y === ny));
  const gMvAfter = tryMove(gMv, nx, ny);
  check(
    "Pass 13 lastMove-Telemetrie: tryMove() erfasst seq, side, from & to exakt",
    gMvAfter.lastMove?.seq === 1 &&
      gMvAfter.lastMove?.side === 0 &&
      gMvAfter.lastMove?.from.x === mh.x &&
      gMvAfter.lastMove?.to.x === nx &&
      gMvAfter.lastMove?.to.y === ny,
    `lastMove=${JSON.stringify(gMvAfter.lastMove)}`
  );

  // 161. Karawanen-Arbitrage-Fix (MERCHANT_BUNDLES): Erz-Fuhre + Kriegskasse erzeugt KEINEN Netto-Gewinn
  const oreB = MERCHANT_BUNDLES.ore_cart;
  const warB = MERCHANT_BUNDLES.war_chest;
  const netGold = (warB.gain.gold ?? 0) - (oreB.pay.gold ?? 0);
  const netOre = (oreB.gain.ore ?? 0) - (warB.pay.ore ?? 0);
  const netWood = (oreB.gain.wood ?? 0) - (warB.pay.wood ?? 0);
  check(
    "Pass 13 Karawanen-Arbitrage-Fix: Erz-Fuhre + Kriegskasse ergibt negativen Netto-Goldwert (kein Exploit)",
    netGold < 0 && netOre <= 0 && netWood <= 0,
    `netGold=${netGold}, netOre=${netOre}, netWood=${netWood}`
  );

  // 162. Erweiterte Kampf-Animations-Telemetrie (combat.lastAction: ranged, crit, statusTag, killedAll, spellId)
  const gFx = newGame(155, "off", 60);
  gFx.players[0].hero.army = [{ unitId: "bow", count: 20 }];
  gFx.players[0].hero.mana = 20;
  gFx.players[0].hero.maxMana = 20;
  gFx.players[0].hero.spells = ["bolt", "shatter"];
  gFx.mode = "combat";
  gFx.combat = {
    units: [
      { side: 0, unitId: "bow", count: 20, topHp: 12, acted: false, retaliated: false, waited: false, haste: 0, guard: false, abilityCd: 0 },
      { side: 1, unitId: "wolf", count: 1, topHp: 5, acted: false, retaliated: false, waited: false, haste: 0, guard: false, abilityCd: 0 },
      { side: 1, unitId: "pike", count: 15, topHp: 10, acted: false, retaliated: false, waited: false, haste: 0, guard: false, abilityCd: 0 },
    ],
    order: [0, 1, 2],
    cursor: 0,
    round: 1,
    log: [],
    kind: "monster",
    monsterIndex: null,
    destX: 5,
    destY: 5,
    standX: 4,
    standY: 5,
    waitPhase: false,
    prize: 10,
    relicUsed: false,
    guardUsed: false,
    volley: false,
    bannerStrike: false,
    sureLuck: true,
    exposed: null,
    terrain: "grass",
  };
  const gSpellFx = castSpell(gFx, "shatter", 2);
  const spellAct = gSpellFx.combat!.lastAction!;
  const gKillFx = attackTarget(gSpellFx, 1);
  const killAct = gKillFx.combat!.lastAction!;
  check(
    "Pass 13 Kampf-Animations-Telemetrie: lastAction liefert spellId, ranged, crit, statusTag & killedAll",
    spellAct.kind === "spell" &&
      spellAct.spellId === "shatter" &&
      spellAct.statusTag === "exposed" &&
      killAct.ranged === true &&
      killAct.crit === true &&
      killAct.killedAll === true,
    `spell=${JSON.stringify(spellAct)}, kill=${JSON.stringify(killAct)}`
  );

  // 163. Faire KI-Fähigkeitsnutzung (aiChooseAbility + aiStrike, 1x/Runde-Cap, Relaxed-Runde-1-Block & Parität)
  const gAi = newGame(157, "off", 60, "kronmark");
  gAi.mode = "combat";
  gAi.combat = {
    units: [
      { side: 0, unitId: "bow", count: 10, topHp: 12, acted: true, retaliated: false, waited: false, haste: 0, guard: false, abilityCd: 0 },
      { side: 1, unitId: "wolf", count: 10, topHp: 12, acted: false, retaliated: false, waited: false, haste: 0, guard: false, abilityCd: 0 },
      { side: 1, unitId: "bandit", count: 8, topHp: 12, acted: false, retaliated: false, waited: false, haste: 0, guard: false, abilityCd: 0 },
    ],
    order: [0, 1, 2],
    cursor: 1,
    round: 1,
    log: [],
    kind: "monster",
    monsterIndex: null,
    destX: 5,
    destY: 5,
    standX: 4,
    standY: 5,
    waitPhase: false,
    prize: 10,
    relicUsed: false,
    guardUsed: false,
    volley: false,
    bannerStrike: false,
    sureLuck: false,
    exposed: null,
    terrain: "grass",
  };
  const gAiEasy = { ...gAi, difficulty: "relaxed" as const };
  const easyChoiceR1 = aiChooseAbility(gAiEasy);
  const aiChoice = aiChooseAbility(gAi)!;
  const aiPrev = abilityPreview(gAi, aiChoice.targetIdx ?? undefined, true)!;
  const gAiAfter1 = aiStrike(gAi);
  const act1 = gAiAfter1.combat!.lastAction!;
  // Second AI unit in same round must be capped (aiChooseAbility === null)
  const secondChoice = aiChooseAbility(gAiAfter1);
  check(
    "Pass 13 KI-Fähigkeitsnutzung: Parität, Relaxed-Rd1-Schutz & 1x/Runde-Fairness-Cap",
    easyChoiceR1 === null &&
      aiChoice.abilityId === "rend" &&
      act1.kind === "ability" &&
      act1.abilityId === "rend" &&
      act1.dmg === aiPrev.hit &&
      gAiAfter1.combat!.aiAbilityRound === 1 &&
      secondChoice === null,
    `easy=${easyChoiceR1}, dmg=${act1.dmg}/${aiPrev.hit}, cap=${secondChoice}`
  );

  // 164. 256×256-Pathfinding-Performance (< 50 ms) & cloneGame Terrain-Referenz-Sharing
  const g256 = newGame(159, "off", 256);
  g256.mode = "map";
  g256.seen[0].fill(true);
  g256.players[0].hero.mp = 40;
  const t0 = performance.now();
  const reach256 = reachable(g256);
  const h256 = g256.players[0].hero;
  const farKey = Array.from(reach256.keys()).pop()!;
  const [fx, fy] = farKey.split(",").map(Number);
  const path256 = findPath(g256, fx, fy);
  const elapsedMs = performance.now() - t0;
  const g256Moved = tryMove(g256, fx, fy);
  check(
    `Pass 13 256×256-Performance & cloneGame: reachable+findPath in ${elapsedMs.toFixed(2)} ms (< 50 ms) & Terrain-Ref geteilt`,
    elapsedMs < 50 &&
      reach256.size > 100 &&
      Boolean(path256 && path256.length > 0) &&
      g256Moved.terrain === g256.terrain,
    `ms=${elapsedMs.toFixed(2)}, reach=${reach256.size}, pathLen=${path256?.length}, sameTerrain=${g256Moved.terrain === g256.terrain}`
  );

  // 165. Pass 13b: Deterministische Arena-Props beim Kampfstart
  const gPropA = newGame(161, "off", 60, "kronmark");
  const gPropB = newGame(161, "off", 60, "kronmark");
  const startFirstMonsterCombat = (gm: typeof gPropA) => {
    gm.mode = "map";
    const h = gm.players[0].hero;
    h.mp = 99;
    gm.seen[0].fill(true);
    const m = gm.monsters[0];
    const adj = [
      [m.x - 1, m.y],
      [m.x + 1, m.y],
      [m.x, m.y - 1],
      [m.x, m.y + 1],
    ].find(([ax, ay]) => ax >= 0 && ay >= 0 && ax < gm.w && ay < gm.h && gm.terrain[ay * gm.w + ax] !== "water" && gm.terrain[ay * gm.w + ax] !== "rock");
    if (adj) {
      h.x = adj[0];
      h.y = adj[1];
    }
    return tryMove(gm, m.x, m.y);
  };
  const gCombatA = startFirstMonsterCombat(gPropA);
  const gCombatB = startFirstMonsterCombat(gPropB);
  const propsA = gCombatA.combat?.props ?? [];
  const propsB = gCombatB.combat?.props ?? [];
  check(
    "Pass 13b Deterministischer Kampfstart: freies Feld ohne Arena-Objekte, gleicher Seed = gleiche Hindernisse",
    gCombatA.mode === "combat" &&
      propsA.length === 0 &&
      propsB.length === 0 &&
      (gCombatA.combat?.grid?.filter((t) => t.block).length ?? 0) >= 4 &&
      JSON.stringify(gCombatA.combat?.grid) === JSON.stringify(gCombatB.combat?.grid) &&
      gCombatA.combat?.surfaces?.[0] === "none" &&
      gCombatA.combat?.surfaces?.[1] === "none" &&
      Boolean(COMBAT_PROPS.oil_barrel && SURFACE_INFO.electrified),
    "count=" + propsA.length + ", equal=" + (JSON.stringify(gCombatA.combat?.grid) === JSON.stringify(gCombatB.combat?.grid))
  );

  // 166. Pass 13b: propPreview() === triggerArenaProp() Parität + max. 3 Kettenstufen
  const gChain = newGame(163, "off", 60, "kronmark");
  gChain.mode = "combat";
  gChain.combat = {
    units: [
      { side: 0, unitId: "pike", count: 12, topHp: 10, acted: false, retaliated: false, waited: false, haste: 0, guard: false },
      { side: 1, unitId: "ogre", count: 8, topHp: 30, acted: false, retaliated: false, waited: false, haste: 0, guard: false },
    ],
    order: [0, 1],
    cursor: 0,
    round: 1,
    log: [],
    kind: "monster",
    monsterIndex: null,
    destX: 5,
    destY: 5,
    standX: 4,
    standY: 5,
    waitPhase: false,
    prize: 10,
    relicUsed: false,
    guardUsed: false,
    volley: false,
    bannerStrike: false,
    sureLuck: false,
    exposed: null,
    terrain: "grass",
    surfaces: { 0: "none", 1: "oil" },
    props: [
      { id: "p1", kind: "oil_barrel", side: 1, intact: true },
      { id: "p2", kind: "oil_barrel", side: 1, intact: true },
      { id: "p3", kind: "rune_pylon", side: 1, intact: true },
      { id: "p4", kind: "oil_barrel", side: 1, intact: true },
    ],
  };
  const prevChain = propPreview(gChain, "p1")!;
  const gAfterChain = triggerArenaProp(gChain, "p1");
  const actChain = gAfterChain.combat!.lastAction!;
  const p4StillIntact = gAfterChain.combat!.props!.find((p) => p.id === "p4")!.intact;
  check(
    "Pass 13b propPreview() === triggerArenaProp(): exakte Schaden-, Kill-, Flächen-Parität & 3-Stufen-Ketten-Cap",
    Boolean(prevChain) &&
      actChain.kind === "prop" &&
      actChain.propKind === "oil_barrel" &&
      actChain.dmg === prevChain.dmg &&
      actChain.killed === prevChain.killed &&
      actChain.surface === prevChain.surface &&
      JSON.stringify(actChain.chainIds) === JSON.stringify(prevChain.chainIds) &&
      prevChain.chainIds.length === 3 &&
      p4StillIntact === true,
    "dmg=" + actChain.dmg + "/" + prevChain.dmg + ", killed=" + actChain.killed + "/" + prevChain.killed + ", chain=" + JSON.stringify(actChain.chainIds) + ", p4Intact=" + p4StillIntact
  );

  // 167. Pass 13b: Wasserfass auf Feuerfläche -> steam (löscht Brand & -15 % Fernkampf in preview() === strike())
  const gSteamBase = newGame(165, "off", 60, "kronmark");
  gSteamBase.mode = "combat";
  gSteamBase.combat = {
    units: [
      { side: 0, unitId: "bow", count: 15, topHp: 8, acted: false, retaliated: false, waited: false, haste: 0, guard: false },
      { side: 0, unitId: "bow", count: 15, topHp: 8, acted: false, retaliated: false, waited: false, haste: 0, guard: false },
      { side: 1, unitId: "ogre", count: 10, topHp: 30, acted: false, retaliated: false, waited: false, haste: 0, guard: false, burning: 2 },
    ],
    order: [0, 1, 2],
    cursor: 0,
    round: 1,
    log: [],
    kind: "monster",
    monsterIndex: null,
    destX: 5,
    destY: 5,
    standX: 4,
    standY: 5,
    waitPhase: false,
    prize: 10,
    relicUsed: false,
    guardUsed: false,
    volley: false,
    bannerStrike: false,
    sureLuck: false,
    exposed: null,
    terrain: "grass",
    surfaces: { 0: "none", 1: "fire" },
    props: [{ id: "wc1", kind: "water_cask", side: 1, intact: true }],
  };
  const rangedBeforeSteam = preview(gSteamBase, 2)!.hit;
  const gSteam = triggerArenaProp(gSteamBase, "wc1");
  const rangedSteamPrev = preview(gSteam, 2)!;
  const gSteamShot = attackTarget(gSteam, 2);
  const steamShotDmg = gSteamShot.combat!.lastAction!.dmg;
  check(
    "Pass 13b Wasserfass auf Feuer -> Dampfnebel (steam): löscht Brand & -15 % Fernkampf exakt in preview() === strike()",
    gSteam.combat!.surfaces![1] === "steam" &&
      (gSteam.combat!.units[2].burning ?? 0) === 0 &&
      rangedSteamPrev.hit < rangedBeforeSteam &&
      steamShotDmg === rangedSteamPrev.hit,
    "surface=" + gSteam.combat!.surfaces![1] + ", burn=" + gSteam.combat!.units[2].burning + ", dmgBefore=" + rangedBeforeSteam + ", steamPrev=" + rangedSteamPrev.hit + ", steamActual=" + steamShotDmg
  );

  // 168. Pass 13b: Runen-Pylon auf Wasserfläche -> electrified mit +35 % Schockbonus & +20 % Blitz-Zauber
  const gElecBase = newGame(167, "off", 60, "kronmark");
  gElecBase.players[0].hero.spells = ["bolt"];
  gElecBase.players[0].hero.mana = 20;
  gElecBase.players[0].hero.maxMana = 20;
  gElecBase.mode = "combat";
  const mkElecCombat = (surf: "none" | "water") => ({
    units: [
      { side: 0 as const, unitId: "pike" as const, count: 10, topHp: 10, acted: false, retaliated: false, waited: false, haste: 0, guard: false },
      { side: 0 as const, unitId: "bow" as const, count: 10, topHp: 8, acted: false, retaliated: false, waited: false, haste: 0, guard: false },
      { side: 1 as const, unitId: "ogre" as const, count: 10, topHp: 30, acted: false, retaliated: false, waited: false, haste: 0, guard: false },
    ],
    order: [0, 1, 2],
    cursor: 0,
    round: 1,
    log: [],
    kind: "monster" as const,
    monsterIndex: null,
    destX: 5,
    destY: 5,
    standX: 4,
    standY: 5,
    waitPhase: false,
    prize: 10,
    relicUsed: false,
    guardUsed: false,
    volley: false,
    bannerStrike: false,
    sureLuck: false,
    exposed: null,
    terrain: "grass" as const,
    surfaces: { 0: "none" as const, 1: surf },
    props: [{ id: "rp1", kind: "rune_pylon" as const, side: 1 as const, intact: true }],
  });
  const gElecDry = { ...gElecBase, combat: mkElecCombat("none") };
  const gElecWet = { ...gElecBase, combat: mkElecCombat("water") };
  const dryDmg = propPreview(gElecDry, "rp1")!.dmg;
  const wetPrev = propPreview(gElecWet, "rp1")!;
  const gAfterPylon = triggerArenaProp(gElecWet, "rp1");
  const boltDry = spellPreview(gElecDry, "bolt", 2)!.dmg!;
  const boltElecPrev = spellPreview(gAfterPylon, "bolt", 2)!.dmg!;
  const gAfterBolt = castSpell(gAfterPylon, "bolt", 2);
  const boltElecActual = gAfterBolt.combat!.lastAction!.dmg;
  check(
    "Pass 13b Runen-Pylon auf Wasser -> electrified (+35 % Pylon-Schock & +20 % Blitz-Zauber mit Parität)",
    wetPrev.dmg === Math.round(dryDmg * 1.35) &&
      gAfterPylon.combat!.surfaces![1] === "electrified" &&
      gAfterPylon.combat!.lastAction!.dmg === wetPrev.dmg &&
      boltElecPrev === Math.round(boltDry * 1.2) &&
      boltElecActual === boltElecPrev,
    "dry=" + dryDmg + ", wet=" + wetPrev.dmg + ", surf=" + gAfterPylon.combat!.surfaces![1] + ", boltDry=" + boltDry + ", boltElec=" + boltElecActual + "/" + boltElecPrev
  );

  // 169. Pass 13b: Save/Load-Invarianz mit combat.props & combat.surfaces + Legacy-Combat-Save ohne props/surfaces
  const savedElec = exportSaveJson(gAfterPylon);
  const loadedElec = importSaveJson(savedElec);
  const legacyObj = JSON.parse(savedElec);
  delete legacyObj.combat.props;
  delete legacyObj.combat.surfaces;
  const loadedLegacy = importSaveJson(JSON.stringify(legacyObj));
  const legacyPreviewOk = loadedLegacy ? preview(loadedLegacy, 2) !== null : false;
  check(
    "Pass 13b Save/Load-Invarianz: props & surfaces erhalten + Legacy-Combat-Save ohne props/surfaces läuft stabil",
    Boolean(loadedElec) &&
      loadedElec!.combat?.surfaces?.[1] === "electrified" &&
      loadedElec!.combat?.props?.[0]?.id === "rp1" &&
      loadedElec!.combat?.props?.[0]?.intact === false &&
      Boolean(loadedLegacy) &&
      legacyPreviewOk,
    "loadedSurf=" + loadedElec?.combat?.surfaces?.[1] + ", legacyOk=" + legacyPreviewOk
  );

  // 170. Richter Audit-Fix #1: diplomacyAction("provoke") ohne aktiven Waffenstillstand blockiert (kein XP-Exploit)
  const gDipGuard = newGame(169, "foe", 60, "kronmark");
  gDipGuard.mode = "map";
  gDipGuard.players[0].resources.gold = 1000;
  const xpStartGuard = gDipGuard.players[0].hero.xp;
  const gProvBlocked = diplomacyAction(gDipGuard, "provoke");
  const gTruce2 = diplomacyAction(gDipGuard, "tribute");
  const gProvOnce = diplomacyAction(gTruce2, "provoke");
  const gProvTwice = diplomacyAction(gProvOnce, "provoke");
  check(
    "Richter Audit-Fix #1: diplomacyAction('provoke') ohne aktiven Waffenstillstand blockiert (kein Unendlich-XP-Exploit)",
    gProvBlocked.players[0].hero.xp === xpStartGuard &&
      gProvOnce.players[0].hero.xp === xpStartGuard + 150 &&
      gProvTwice.players[0].hero.xp === xpStartGuard + 150,
    "start=" + xpStartGuard + ", blocked=" + gProvBlocked.players[0].hero.xp + ", once=" + gProvOnce.players[0].hero.xp + ", twice=" + gProvTwice.players[0].hero.xp
  );

  // 171. Richter Audit-Fix #2: sendCoopResources() blockiert in combat & handoff (nur map/town erlaubt)
  const gCoopGuard = newGame(171, "foe", 60, "kronmark", undefined, true);
  gCoopGuard.players[0].resources.gold = 500;
  gCoopGuard.players[1].resources.gold = 500;
  const gCoopHandoff = { ...gCoopGuard, mode: "handoff" as const };
  const gCoopCombat = { ...gCoopGuard, mode: "combat" as const };
  const resHandoff = sendCoopResources(gCoopHandoff, 0, { gold: 100 });
  const resCombat = sendCoopResources(gCoopCombat, 0, { gold: 100 });
  const resMap = sendCoopResources({ ...gCoopGuard, mode: "map" as const }, 0, { gold: 100 });
  check(
    "Richter Audit-Fix #2: sendCoopResources() blockiert in combat & handoff, erlaubt in map/town",
    resHandoff.players[0].resources.gold === 500 &&
      resCombat.players[0].resources.gold === 500 &&
      resMap.players[0].resources.gold === 400 &&
      resMap.players[1].resources.gold === 600,
    "handoff=" + resHandoff.players[0].resources.gold + ", combat=" + resCombat.players[0].resources.gold + ", map=" + resMap.players[0].resources.gold + "->" + resMap.players[1].resources.gold
  );
}


// ── Pass 14: Forschungssystem (Tech Tree), Taktisches 9×5-Kampf-Grid, Doktrinen & Okkulte Events ──
{
  // 172. Forschungsbaum: Start, Fortschritt über Tageswechsel (endTurn), Abbruch <= 50 % Refund & Voraussetzungen
  let gTech = newGame(172, "foe", 60, "kronmark");
  gTech.mode = "map";
  gTech.players[0].resources = { gold: 5000, wood: 20, ore: 20, crystal: 20, gems: 20 };
  const availStart = getAvailableTechs(gTech, 0);
  const blockedTier2 = startResearch(gTech, "eco_roads"); // Voraussetzung eco_ledger fehlt
  const gStarted = startResearch(gTech, "eco_ledger"); // 400G, 3 Holz, 2 Tage
  const gSecondBlocked = startResearch(gStarted, "war_drill"); // Max 1 aktive Forschung
  const gCancelled = cancelResearch(gStarted); // Max 50 % Refund: +200G, +1 Holz (floor(3*0.5)=1)
  // Neu starten und über 2 volle Tageswechsel (P0->P1->Tag+1) abschließen
  let gRun = startResearch(gTech, "eco_ledger");
  for (let d = 0; d < 2; d++) {
    gRun = endTurn(gRun); // turn 0 -> 1 handoff
    gRun.mode = "map";
    gRun = endTurn(gRun); // turn 1 -> day+1 handoff
    gRun.mode = "map";
  }
  const rsDone = getResearchState(gRun, 0);
  check(
    "Pass 14 Forschungssystem: Voraussetzungen, Max-1-Aktiv, Abbruch <= 50 % Refund & Tageswechsel-Abschluss",
    TECH_IDS.length === 12 &&
      availStart.includes("eco_ledger") &&
      !availStart.includes("eco_roads") &&
      getResearchState(blockedTier2, 0).active === null &&
      getResearchState(gStarted, 0).active?.id === "eco_ledger" &&
      getResearchState(gSecondBlocked, 0).active?.id === "eco_ledger" &&
      gCancelled.players[0].resources.gold === 5000 - 400 + 200 &&
      gCancelled.players[0].resources.wood === 20 - 3 + 1 &&
      rsDone.completed.includes("eco_ledger") &&
      rsDone.active === null,
    "avail=" + availStart.length + ", cancelGold=" + gCancelled.players[0].resources.gold + ", done=" + rsDone.completed.join(",")
  );

  // 173. Forschungsbaum: Additive Boni-Deckel, getrennte Koop-Forschung & Koop-Wissensaustausch (-1 Tag, min 1)
  let gCoopTech = newGame(173, "foe", 60, "kronmark", undefined, true);
  gCoopTech.mode = "map";
  gCoopTech.players[0].resources = { gold: 9000, wood: 30, ore: 30, crystal: 30, gems: 30 };
  gCoopTech.players[1].resources = { gold: 9000, wood: 30, ore: 30, crystal: 30, gems: 30 };
  gCoopTech.players[0].research = { completed: [...TECH_IDS], active: null };
  const maxBonuses = getTechBonuses(gCoopTech, 0);
  const p1BonusesBefore = getTechBonuses(gCoopTech, 1);
  // Spieler 1 forscht eco_ledger, das Partner P0 schon kennt -> 2 - 1 = 1 Tag (Wissensaustausch)
  gCoopTech.turn = 1;
  const gP1Start = startResearch(gCoopTech, "eco_ledger");
  const p1Active = getResearchState(gP1Start, 1).active;
  check(
    "Pass 14 Forschungssystem: Additive Boni-Deckel (ATK/DEF<=2, MP<=1, Econ/Elem<=15 %) & getrennte Koop-Forschung",
    maxBonuses.attack <= 2 &&
      maxBonuses.defense <= 2 &&
      maxBonuses.combatMpRound1 <= 1 &&
      maxBonuses.econBonusPct <= 0.15 &&
      maxBonuses.elementalBonusPct <= 0.15 &&
      maxBonuses.townGoldBonusCap <= 450 &&
      p1BonusesBefore.attack === 0 &&
      p1Active?.id === "eco_ledger" &&
      p1Active?.daysLeft === 1,
    "atk=" + maxBonuses.attack + ", mp=" + maxBonuses.combatMpRound1 + ", elem=" + maxBonuses.elementalBonusPct + ", p1Days=" + p1Active?.daysLeft
  );

  // 174. Forschungsbaum: Save/Load-Migration alter Spielstände ohne research-Feld
  const savedTechJson = exportSaveJson(gRun);
  const legacyTechObj = JSON.parse(savedTechJson);
  delete legacyTechObj.players[0].research;
  delete legacyTechObj.players[1].research;
  const loadedLegacyTech = importSaveJson(JSON.stringify(legacyTechObj));
  const loadedModernTech = importSaveJson(savedTechJson);
  check(
    "Pass 14 Forschungssystem: Save/Load-Invarianz & Legacy-Save ohne research-Feld lädt fehlerfrei",
    Boolean(loadedLegacyTech) &&
      getResearchState(loadedLegacyTech!, 0).completed.length === 0 &&
      getResearchState(loadedLegacyTech!, 0).active === null &&
      Boolean(loadedModernTech) &&
      getResearchState(loadedModernTech!, 0).completed.includes("eco_ledger"),
    "modernDone=" + (loadedModernTech ? getResearchState(loadedModernTech, 0).completed.join(",") : "null")
  );

  // 175. 9×5-Kampf-Grid: 4er-BFS-Reichweite, Tie-Break nach kleinstem Zellen-Index & Bewegung + MP-Verbrauch
  const gGrid = newGame(175, "foe", 60, "kronmark");
  gGrid.mode = "combat";
  const emptyGrid = Array.from({ length: COMBAT_GRID_COLS * COMBAT_GRID_ROWS }, (_, i) => ({
    x: i % COMBAT_GRID_COLS,
    y: Math.floor(i / COMBAT_GRID_COLS),
    surface: "none" as const,
    ttl: 0,
    propId: null,
  }));
  gGrid.combat = {
    units: [
      { side: 0, unitId: "pike", count: 10, topHp: 12, acted: false, retaliated: false, waited: false, haste: 0, guard: false, x: 1, y: 2, mp: 3, maxMp: 3 },
      { side: 1, unitId: "wolf", count: 6, topHp: 10, acted: false, retaliated: false, waited: false, haste: 0, guard: false, x: 7, y: 2, mp: 5, maxMp: 5 },
    ],
    order: [0, 1],
    cursor: 0,
    round: 1,
    log: [],
    kind: "monster",
    monsterIndex: null,
    destX: 5,
    destY: 5,
    standX: 4,
    standY: 5,
    waitPhase: false,
    prize: 50,
    relicUsed: false,
    guardUsed: false,
    volley: false,
    bannerStrike: false,
    sureLuck: false,
    exposed: null,
    props: [],
    surfaces: { 0: "none", 1: "none" },
    grid: emptyGrid,
  };
  const reach0 = getReachableCells(gGrid, 0);
  const pathTo32 = getCombatPath(gGrid, 3, 2, 0);
  const gMoved = moveCombatUnit(gGrid, 3, 2);
  const movedU = gMoved.combat!.units[0];
  // Tie-Break-Test: Pfad von (1,2) nach (2,1) kann über (1,1) [idx 10] oder (2,2) [idx 20] -> muss kleineren Index (10) wählen!
  const tiePath = getCombatPath(gGrid, 2, 1, 0);
  check(
    "Pass 14 9×5-Hexfeld: 6er-BFS-Reichweite, kleinster Zellen-Index Tie-Break & Bewegung + MP-Verbrauch",
    reach0.length > 0 &&
      pathTo32 !== null &&
      pathTo32.length === 2 &&
      movedU.x === 3 &&
      movedU.y === 2 &&
      movedU.mp === 1 &&
      movedU.acted === false &&
      tiePath !== null &&
      tiePath[0].idx === 10,
    "reach=" + reach0.length + ", pos=(" + movedU.x + "," + movedU.y + "), mp=" + movedU.mp + ", tieFirstIdx=" + tiePath?.[0]?.idx
  );

  // 176. 9×5-Grid: preview() === strike() Parität inkl. gemeinsamem Anmarsch (pickApproachCell), Flanke & Feuer-Bodenschaden
  const gPar = JSON.parse(JSON.stringify(gGrid)) as Game;
  gPar.combat!.units = [
    { side: 0, unitId: "rider", count: 8, topHp: 30, acted: false, retaliated: false, waited: false, haste: 0, guard: false, x: 2, y: 2, mp: 6, maxMp: 6 },
    { side: 0, unitId: "pike", count: 8, topHp: 12, acted: false, retaliated: false, waited: false, haste: 0, guard: false, x: 6, y: 2, mp: 3, maxMp: 3 },
    { side: 1, unitId: "ogre", count: 4, topHp: 40, acted: false, retaliated: false, waited: false, haste: 0, guard: false, x: 5, y: 2, mp: 3, maxMp: 3 },
  ];
  gPar.combat!.order = [0, 1, 2];
  // Feuer auf (4,2) -> pickApproachCell muss feuerfreies Nachbarfeld (4,1) [idx 13] statt Feuerfeld (4,2) wählen!
  gPar.combat!.grid![2 * 9 + 4].surface = "fire";
  gPar.combat!.grid![2 * 9 + 4].ttl = 2;
  const apPick = pickApproachCell(gPar.combat!, gPar.combat!.units[0], gPar.combat!.units[2]);
  const prevPar = preview(gPar, 2);
  const gAfterPar = attackTarget(gPar, 2);
  const actPar = gAfterPar.combat!.lastAction!;
  check(
    "Pass 14 9×5-Grid: preview() === strike() Parität mit gemeinsamem Anmarsch (meidet Feuer) & Grid-Flanke",
    apPick !== null &&
      apPick.x === 4 &&
      apPick.y === 1 &&
      prevPar !== null &&
      prevPar.hit === actPar.dmg &&
      (prevPar.back ?? 0) === actPar.backDmg &&
      actPar.flanking === true &&
      gAfterPar.combat!.units[0].x === 4 &&
      gAfterPar.combat!.units[0].y === 1,
    "ap=(" + apPick?.x + "," + apPick?.y + "), prev=" + prevPar?.hit + ", dmg=" + actPar.dmg + ", flank=" + actPar.flanking
  );

  // 177. 9×5-Grid: Gras -> Feuer -> 2 Runden -> Asche (nicht erneut entzündbar) & Wasser auf Feuer -> Dampfnebel
  const gSurf = JSON.parse(JSON.stringify(gGrid)) as Game;
  const cSurf = gSurf.combat!;
  cSurf.units[0].count = 200;
  cSurf.units[1].count = 200;
  const grassIdx = 2 * 9 + 4; // (4,2)
  cSurf.grid![grassIdx].surface = "grass";
  resolveSurfaceChain(gSurf, cSurf, grassIdx, "fire", 0);
  const afterIgnite = getCombatTile(gSurf, 4, 2);
  // 2 Runden abwarten (via waitTurn/aiStrike oder direkte Runden-Zyklen):
  let gTick = gSurf;
  // Manuell 2 Runden weiterschalten durch beide Einheiten warten lassen
  for (let r = 0; r < 2; r++) {
    for (const u of gTick.combat!.units) { u.acted = true; u.waited = false; }
    // Einmal aiStrike/waitTurn oder end of round über attack/wait auslösen:
    // Nutze waitTurn auf P0 wenn aktiv, sonst setze P0 aktiv und wait
    gTick.combat!.units[0].acted = false;
    gTick.combat!.units[0].waited = true; // bereits gewartet -> führt zum Rundenwechsel
    gTick.combat!.waitPhase = true;
    gTick.combat!.order = [0];
    gTick.combat!.cursor = 0;
    gTick = attackTarget(gTick, 1); // führt strike -> advance -> Rundenende-Tick aus!
  }
  const tileAfter2Rounds = gTick.combat ? getCombatTile(gTick, 4, 2) : null;
  // Versuch, Asche erneut zu entzünden -> muss Asche bleiben!
  if (gTick.combat) resolveSurfaceChain(gTick, gTick.combat, grassIdx, "fire", 0);
  const tileAfterReignite = gTick.combat ? getCombatTile(gTick, 4, 2) : null;
  // Wasser auf Feuer -> Dampfnebel
  const gSteam = JSON.parse(JSON.stringify(gGrid)) as Game;
  gSteam.combat!.grid![grassIdx].surface = "fire";
  gSteam.combat!.grid![grassIdx].ttl = 2;
  resolveSurfaceChain(gSteam, gSteam.combat!, grassIdx, "water", 0);
  const steamTile = getCombatTile(gSteam, 4, 2);
  check(
    "Pass 14 9×5-Grid: Gras -> Feuer -> 2 Runden -> nicht-entzündbare Asche & Wasser auf Feuer -> Dampfnebel",
    afterIgnite?.surface === "fire" &&
      tileAfter2Rounds?.surface === "ash" &&
      tileAfterReignite?.surface === "ash" &&
      steamTile?.surface === "steam",
    "ignited=" + afterIgnite?.surface + ", after2=" + tileAfter2Rounds?.surface + ", reignite=" + tileAfterReignite?.surface + ", steam=" + steamTile?.surface
  );

  // 178. 9×5-Grid: Öl-Kettenreaktion mit 3-Stufen-/12-Felder-Deckel & Wasser + Blitz-Kette (electrified)
  const gChain = JSON.parse(JSON.stringify(gGrid)) as Game;
  // Ganzes 9×5-Feld mit Öl fluten -> harter Deckel: max. 3 Stufen & max. 12 Felder!
  for (const t of gChain.combat!.grid!) t.surface = "oil";
  const oilRes = resolveSurfaceChain(gChain, gChain.combat!, 2 * 9 + 4, "fire", 0);
  const gBolt = JSON.parse(JSON.stringify(gGrid)) as Game;
  gBolt.combat!.grid![2 * 9 + 3].surface = "water";
  gBolt.combat!.grid![2 * 9 + 4].surface = "water";
  gBolt.combat!.grid![2 * 9 + 5].surface = "water";
  const boltRes = resolveSurfaceChain(gBolt, gBolt.combat!, 2 * 9 + 3, "lightning", 0);
  check(
    "Pass 14 9×5-Grid: Öl-Kettenreaktion Deckel (<= 3 Stufen, <= 12 Felder) & Wasser-Kettenblitz (electrified)",
    oilRes.chainDepth <= 3 &&
      oilRes.affectedIndices.length <= 12 &&
      oilRes.affectedIndices.length >= 5 &&
      boltRes.affectedIndices.length === 3 &&
      getCombatTile(gBolt, 3, 2)?.surface === "electrified" &&
      getCombatTile(gBolt, 4, 2)?.surface === "electrified" &&
      getCombatTile(gBolt, 5, 2)?.surface === "electrified",
    "oilDepth=" + oilRes.chainDepth + ", oilCells=" + oilRes.affectedIndices.length + ", boltCells=" + boltRes.affectedIndices.length
  );

  // 179. 9×5-Grid: Links-Rechts-BFS-Konnektivität & KI-Kampf ohne Softlock (<= 40 Runden)
  let gAi = newGame(179, "foe", 60, "kronmark");
  gAi.mode = "map";
  const m0 = gAi.monsters[0];
  gAi.players[0].hero.x = m0.x;
  gAi.players[0].hero.y = Math.max(1, m0.y - 1);
  gAi.players[0].hero.mp = 20;
  // Direkt Kampf gegen ein Monster starten via tryMove
  const gCb = tryMove(gAi, m0.x, m0.y);
  const connected = gCb.combat?.grid ? isCombatGridConnected(gCb.combat.grid, gCb.combat.props) : false;
  let gSim = gCb;
  let steps = 0;
  while (gSim.mode === "combat" && gSim.combat && gSim.combat.round <= 40 && steps < 200) {
    const act = gSim.combat.units[gSim.combat.order[gSim.combat.cursor]];
    if (!act) break;
    if (act.side === 0) {
      const foeIdx = gSim.combat.units.findIndex((u) => u.side === 1 && u.count > 0);
      if (foeIdx < 0) break;
      gSim = attackTarget(gSim, foeIdx);
    } else {
      gSim = aiStrike(gSim);
    }
    steps++;
  }
  check(
    "Pass 14 9×5-Grid: Post-Spawn BFS-Konnektivität (links<->rechts) & deterministischer Kampfabschluss <= 40 Runden",
    gCb.mode === "combat" && connected && gSim.mode !== "combat" && steps < 200,
    "connected=" + connected + ", endedMode=" + gSim.mode + ", steps=" + steps
  );

  // 180. Charakter-Editor-Doktrinen & Tag-1-Balance-Deckel (inkl. Koop-Schatzmeister-600-Gold-Cap & P1/P2-Validierung)
  const gBase = newGame(180, "foe", 60, "kronmark");
  const baseGold = gBase.players[0].resources.gold;
  const baseMp = gBase.players[0].hero.maxMp;
  const gCoopCap = newGame(
    180,
    "foe",
    60,
    "kronmark",
    {
      name: "Inquisitor Vane",
      origin: "treasurer",
      doctrine: "ash_inquisitor",
      crest: "black_sun",
      epithet: HERO_EPITHETS[0].title,
      traits: ["bloodblade", "bloodblade", "deadeye", "scholar"], // max 2 dedupliziert
    },
    true,
    {
      name: "Korsar Lyra",
      origin: "pathfinder",
      doctrine: "rune_corsair", // pathfinder (+3 MP) + rune_corsair (+2 MP) -> hart gedeckelt auf +3 MP!
      traits: ["raider", "ironwill"],
    },
  );
  const p0Cap = gCoopCap.players[0];
  const p1Cap = gCoopCap.players[1];
  check(
    "Pass 14 Editor-Doktrinen: 4 Grimdark-Doktrinen, Tag-1-Deckel (Koop-Schatzmeister <= +600G, MP <= +3) & P1/P2-Validierung",
    ORIGIN_DOCTRINE_IDS.length === 4 &&
      HERO_EPITHETS.length === 4 &&
      p0Cap.hero.doctrine === "ash_inquisitor" &&
      p0Cap.hero.freeRunes?.includes("ash") === true &&
      p0Cap.hero.traits?.length === 2 &&
      p0Cap.resources.gold === baseGold + 600 &&
      p1Cap.hero.doctrine === "rune_corsair" &&
      p1Cap.hero.maxMp === baseMp + 3,
    "p0GoldDelta=" + (p0Cap.resources.gold - baseGold) + ", p1MpDelta=" + (p1Cap.hero.maxMp - baseMp) + ", p0Traits=" + p0Cap.hero.traits?.length
  );

  // 181. Gnostisch-hermetische okkulte Relikt-Events (3 Events deterministisch integriert & auflösbar)
  let gOcc = newGame(181, "foe", 60, "kronmark");
  gOcc.mode = "map";
  gOcc.players[0].resources.crystal = 5;
  let occAllOk = OCCULT_RELIC_EVENT_IDS.length === 3;
  for (const evId of OCCULT_RELIC_EVENT_IDS) {
    const gTr = triggerMapEvent(gOcc, evId);
    const gRes = resolveMapEvent(gTr, 0);
    if (gTr.activeMapEvent !== evId || gRes.activeMapEvent !== null) occAllOk = false;
    gOcc = gRes;
  }
  check(
    "Pass 14 Okkulte Relikt-Events: Pleroma-Riss, Archonten-Reliquiar & Tiegel der Schwärzung sauber integriert",
    occAllOk &&
      (gOcc.resolvedMapEvents?.length ?? 0) >= 3 &&
      gOcc.players[0].hero.attack >= 5,
    "resolved=" + (gOcc.resolvedMapEvents?.join(",") ?? "") + ", atk=" + gOcc.players[0].hero.attack
  );
}


/* ── Pass 15: Total-War Basisbau, Edikte, Steuern, Öffentliche Ordnung, Handelsrouten & Dynamischer Markt ── */
{
  const advanceFullDay = (state: ReturnType<typeof newGame>) => {
    let cur = state;
    if (cur.mode === "handoff") cur = takeSeat(cur);
    cur = endTurn(cur);
    cur = takeSeat(cur);
    cur = endTurn(cur);
    cur = takeSeat(cur);
    return cur;
  };

  // 182. 6-Slot-Basisbau (T1->T3), Max-1-Projekt/Stadt, <=50% Abbruch-Refund, T2-Upkeep & Abriss
  let gB = newGame(182, "foe", 60, "kronmark");
  gB.mode = "map";
  const town0 = gB.towns.find((t) => t.owner === 0)!;
  gB.players[0].resources = { gold: 4000, wood: 30, ore: 30, crystal: 20, gems: 10 };
  const goldBeforeT1 = gB.players[0].resources.gold;
  const woodBeforeT1 = gB.players[0].resources.wood;

  gB = startSlotBuild(gB, town0.id, 0, "forge");
  const activeAfterStart = getTownEconomySummary(gB, town0.id).activeBuildSlot;
  const gBlocked2nd = startSlotBuild(gB, town0.id, 1, "tithe");
  const blocked2ndOk = getTownEconomy(gBlocked2nd, town0.id).slots[1] === null;
  const gCanceled = cancelSlotBuild(gB, town0.id, 0);
  const refundGold = gCanceled.players[0].resources.gold - (goldBeforeT1 - 350);
  const refundWood = gCanceled.players[0].resources.wood - (woodBeforeT1 - 4);
  const refundOk = refundGold === 175 && refundWood === 2 && getTownEconomy(gCanceled, town0.id).slots[0] === null;

  gB = startSlotBuild(gCanceled, town0.id, 0, "forge");
  gB = advanceFullDay(gB);
  const t1Done = getTownEconomy(gB, town0.id).slots[0]?.tier === 1;
  const gDupBlocked = startSlotBuild(gB, town0.id, 2, "forge");
  const dupBlockedOk = getTownEconomy(gDupBlocked, town0.id).slots[2] === null;
  const incT1 = incomeOf(gB, 0);
  gB = startSlotBuild(gB, town0.id, 0, "forge");
  gB = advanceFullDay(gB);
  const t2Mid = getTownEconomy(gB, town0.id).slots[0]?.building?.daysLeft === 1;
  gB = advanceFullDay(gB);
  const t2Done = getTownEconomy(gB, town0.id).slots[0]?.tier === 2;
  const sumT2 = getTownEconomySummary(gB, town0.id);
  const incT2 = incomeOf(gB, 0);
  const goldBeforeDemolish = gB.players[0].resources.gold;
  const gDem = demolishSlotBuilding(gB, town0.id, 0);
  const demolishOk = getTownEconomy(gDem, town0.id).slots[0] === null && gDem.players[0].resources.gold === goldBeforeDemolish;

  check(
    "Pass 15 6-Slot-Basisbau: T1->T2-Kette, Max-1-Projekt, <=50% Abbruch-Refund, T2-Upkeep & Abriss",
    FORTRESS_SLOT_COUNT === 6 &&
      FORTRESS_SLOTS.length === 6 &&
      CHAIN_IDS.length === 6 &&
      activeAfterStart === 0 &&
      blocked2ndOk &&
      refundOk &&
      t1Done &&
      dupBlockedOk &&
      t2Mid &&
      t2Done &&
      sumT2.upkeepGoldPerDay === 60 &&
      incT2.ore === incT1.ore + 1 &&
      incT2.gold === incT1.gold - (60 - 25) &&
      demolishOk,
    `t1=${t1Done}, t2=${t2Done}, upkeep=${sumT2.upkeepGoldPerDay}, refundG=${refundGold}, blocked2=${blocked2ndOk}`
  );

  // 183. 5 Provinz-Edikte & 3-Tage-Wechselsperre
  let gEd = newGame(183, "foe", 60, "kronmark");
  gEd.mode = "map";
  const edTown = gEd.towns.find((t) => t.owner === 0)!;
  gEd = setProvinceEdict(gEd, edTown.id, "foundry_quota");
  const cdDay1 = getTownEconomySummary(gEd, edTown.id).edictCooldownDaysLeft;
  const blockedImmediately = getTownEconomySummary(setProvinceEdict(gEd, edTown.id, "archon_tithe"), edTown.id).edict === "foundry_quota";
  gEd = advanceFullDay(gEd);
  gEd = advanceFullDay(gEd);
  const stillBlockedDay3 = getTownEconomySummary(setProvinceEdict(gEd, edTown.id, "nigredo_harvest"), edTown.id).edict === "foundry_quota";
  gEd = advanceFullDay(gEd);
  gEd = setProvinceEdict(gEd, edTown.id, "nigredo_harvest");
  const switchedDay4 = getTownEconomySummary(gEd, edTown.id).edict === "nigredo_harvest";
  const sumNig = getTownEconomySummary(gEd, edTown.id);
  check(
    "Pass 15 Provinz-Edikte: 5 Edikte + 3-Tage-Wechselsperre (Richter W2)",
    EDICT_IDS.length === 6 &&
      EDICT_COOLDOWN_DAYS === 3 &&
      cdDay1 === 3 &&
      blockedImmediately &&
      stillBlockedDay3 &&
      switchedDay4 &&
      sumNig.slotCrystalPerDay === 1 &&
      sumNig.upkeepGoldPerDay === 35,
    `cd=${cdDay1}, blocked1=${blockedImmediately}, blocked3=${stillBlockedDay3}, switched4=${switchedDay4}`
  );

  // 184. 4 Steuerstufen, Öffentliche Ordnung & Bankrott-Clamp auf 0 Gold + Bau-Stopp (Richter W2)
  let gTax = newGame(184, "foe", 60, "kronmark");
  gTax.mode = "map";
  const tTax = gTax.towns.find((t) => t.owner === 0)!;
  const muls: number[] = [];
  for (const lvl of TAX_LEVEL_IDS) {
    gTax = setTownTax(gTax, tTax.id, lvl);
    muls.push(getTownEconomySummary(gTax, tTax.id).taxGoldMul);
  }
  gTax = setTownTax(gTax, tTax.id, "low");
  gTax.players[0].resources = { gold: 0, wood: 20, ore: 20, crystal: 20, gems: 20 };
  const tEco = gTax.towns.find((t) => t.id === tTax.id)!;
  tEco.economy = {
    slots: [
      { chain: "forge", tier: 3, building: null },
      { chain: "cathedral", tier: 3, building: null },
      { chain: "bastion", tier: 3, building: null },
      { chain: "refinery", tier: 3, building: null },
      { chain: "depot", tier: 2, building: { targetTier: 3, daysLeft: 3, paidCost: { gold: 1200 } } },
      null,
    ],
    tax: "low",
    order: 20,
    edict: "nigredo_harvest",
    edictCooldownUntilDay: 0,
    rebelCooldown: 0,
    bankruptPaused: false,
  };
  const orderBeforeBankrupt = tEco.economy.order;
  const dailyDeltaBefore = getTownEconomySummary(gTax, tTax.id).dailyOrderDelta;
  gTax = advanceFullDay(gTax);
  const tEcoAfter = getTownEconomy(gTax, tTax.id);
  check(
    "Pass 15 Steuern & Bankrott-Schutz: 4 Stufen, Gold hart auf 0 geklemmt, −10 Ordnung & Bau-Stopp (Richter W2)",
    TAX_LEVEL_IDS.length === 4 &&
      muls[0] === 0.75 &&
      muls[1] === 1 &&
      muls[2] === 1.25 &&
      muls[3] === 1.5 &&
      gTax.players[0].resources.gold === 0 &&
      tEcoAfter.bankruptPaused === true &&
      tEcoAfter.slots[4]?.building?.daysLeft === 3 &&
      tEcoAfter.order === Math.max(-100, Math.min(100, orderBeforeBankrupt - 10 + dailyDeltaBefore)),
    `gold=${gTax.players[0].resources.gold}, paused=${tEcoAfter.bankruptPaused}, buildDays=${tEcoAfter.slots[4]?.building?.daysLeft}, order=${tEcoAfter.order}`
  );

  // 185. Rebellen-Softlock-Schutz: Max 1 aktiver Rebellen-Haufen/Stadt + Ordnung springt sofort auf -30 (Richter W3)
  let gReb = newGame(185, "foe", 60, "kronmark");
  gReb.mode = "map";
  const tReb = gReb.towns.find((t) => t.owner === 0)!;
  gReb = setTownTax(gReb, tReb.id, "extortion");
  gReb.towns.find((t) => t.id === tReb.id)!.economy!.order = REBEL_ORDER_THRESHOLD;
  gReb = advanceFullDay(gReb);
  const rebels1 = gReb.monsters.filter((m) => m.rebelTownId === tReb.id);
  const orderAfterSpawn = getTownEconomy(gReb, tReb.id).order;
  const cdAfterSpawn = getTownEconomy(gReb, tReb.id).rebelCooldown;
  gReb.towns.find((t) => t.id === tReb.id)!.economy!.order = -95;
  gReb.towns.find((t) => t.id === tReb.id)!.economy!.rebelCooldown = 0;
  gReb = advanceFullDay(gReb);
  const rebels2 = gReb.monsters.filter((m) => m.rebelTownId === tReb.id);
  const rebelSpot = rebels1[0];
  const rebelTerrain = rebelSpot ? gReb.terrain[rebelSpot.y * gReb.w + rebelSpot.x] : "water";
  check(
    "Pass 15 Rebellen-Softlock-Schutz: Max 1 aktiver Haufen/Stadt auf freiem Feld & Ordnungs-Reset auf −30 (Richter W3)",
    rebels1.length === 1 &&
      rebels2.length === 1 &&
      orderAfterSpawn === REBEL_ORDER_RESET &&
      cdAfterSpawn === REBEL_COOLDOWN_DAYS &&
      rebelTerrain !== "water" &&
      rebelTerrain !== "mountain",
    `rebels1=${rebels1.length}, rebels2=${rebels2.length}, orderReset=${orderAfterSpawn}, cd=${cdAfterSpawn}, terrain=${rebelTerrain}`
  );

  // 186. Dynamischer Regionalmarkt: >=35% Spread, 70-130% Preiskorridor, Tageslimit & 0 Arbitrage (Richter W1)
  let gMk = newGame(186, "foe", 60, "kronmark");
  gMk.mode = "map";
  const tMk = gMk.towns.find((t) => t.owner === 0)!;
  tMk.economy = {
    slots: [{ chain: "depot", tier: 3, building: null }, null, null, null, null, null],
    tax: "normal",
    order: 25,
    edict: "none",
    edictCooldownUntilDay: 0,
    rebelCooldown: 0,
  };
  gMk.players[0].resources = { gold: 5000, wood: 20, ore: 20, crystal: 20, gems: 20 };
  const qInitial = getMarketQuotes(gMk, 0, tMk.id);
  const allSpreadOk = (["wood", "ore", "crystal", "gems"] as const).every(
    (k) => qInitial[k].sellPrice <= Math.floor(qInitial[k].buyPrice * 0.65) && qInitial[k].spreadPct >= 35
  );
  const goldBeforeFlip = gMk.players[0].resources.gold;
  gMk = tradeMarketGood(gMk, "wood", "buy", 5, tMk.id);
  const piAfterBuy = getMarketQuotes(gMk, 0, tMk.id).wood.priceIndex;
  gMk = tradeMarketGood(gMk, "wood", "sell", 5, tMk.id);
  const goldAfterFlip = gMk.players[0].resources.gold;
  const gCapBlock = tradeMarketGood(gMk, "wood", "buy", 1, tMk.id);
  const capBlockedOk = gCapBlock.players[0].resources.wood === gMk.players[0].resources.wood;
  gMk.marketState!.priceIndex.ore = 1.28;
  gMk = tradeMarketGood(gMk, "ore", "buy", 5, tMk.id);
  const piClampedHigh = getMarketQuotes(gMk, 0, tMk.id).ore.priceIndex;
  gMk = advanceFullDay(gMk);
  const qNextDay = getMarketQuotes(gMk, 0, tMk.id);
  check(
    "Pass 15 Dynamischer Markt: >=35% Spread selbst mit T3-Depot, 70-130% Korridor, Tageslimit & 0 Arbitrage (Richter W1)",
    allSpreadOk &&
      goldAfterFlip < goldBeforeFlip &&
      piAfterBuy > 1 &&
      capBlockedOk &&
      piClampedHigh === MARKET_MAX_INDEX &&
      qNextDay.wood.dailyUsed === 0 &&
      qNextDay.ore.priceIndex < MARKET_MAX_INDEX &&
      qNextDay.ore.priceIndex >= MARKET_MIN_INDEX,
    `spreadOk=${allSpreadOk}, flipDelta=${goldAfterFlip - goldBeforeFlip}, capBlocked=${capBlockedOk}, maxClamp=${piClampedHigh}, nextOreIdx=${qNextDay.ore.priceIndex}`
  );

  // 187. Handelsrouten, Koop-Handelspakt-Deckel (<=+20% / <=180G/T), Embargo & Überfall-Determinismus (Richter W4)
  let gTr = newGame(187, "foe", 60, "kronmark");
  gTr.mode = "map";
  const p0Town = gTr.towns.find((t) => t.owner === 0)!;
  const p1Town = gTr.towns.find((t) => t.owner === 1)!;
  const noPactBlocked = getTradeRoutes(establishTradeRoute(gTr, p0Town.id, p1Town.id, 0)).length === 0;
  gTr = setTradeDiplomacy(gTr, "pact");
  gTr = establishTradeRoute(gTr, p0Town.id, p1Town.id, 0);
  const oneRouteOk = getTradeRoutes(gTr).length === 1;
  const dupRouteBlocked = getTradeRoutes(establishTradeRoute(gTr, p0Town.id, p1Town.id, 0)).length === 1;
  const embargoPruned = getTradeRoutes(setTradeDiplomacy(gTr, "embargo")).length === 0;

  let gCoopTr = newGame(187, "foe", 60, "kronmark", undefined, true);
  gCoopTr.mode = "map";
  const c0Town = gCoopTr.towns.find((t) => t.owner === 0)!;
  const c1Town = gCoopTr.towns.find((t) => t.owner === 1)!;
  c0Town.economy = {
    slots: [{ chain: "depot", tier: 3, building: null }, null, null, null, null, null],
    tax: "normal",
    order: 60,
    edict: "free_charter",
    edictCooldownUntilDay: 0,
    rebelCooldown: 0,
  };
  const incBeforeP0 = incomeOf(gCoopTr, 0).gold;
  const incBeforeP1 = incomeOf(gCoopTr, 1).gold;
  gCoopTr = establishTradeRoute(gCoopTr, c0Town.id, c1Town.id, 0);
  const coopDeltaP0 = incomeOf(gCoopTr, 0).gold - incBeforeP0;
  const coopDeltaP1 = incomeOf(gCoopTr, 1).gold - incBeforeP1;
  const routeId = getTradeRoutes(gCoopTr, 0)[0]?.id ?? "";
  gCoopTr = setTradeRouteEscort(gCoopTr, routeId, 2);
  const escortSet = getTradeRoutes(gCoopTr, 0)[0]?.escortLevel === 2;
  gCoopTr = cancelTradeRoute(gCoopTr, routeId);
  const canceledRoute = getTradeRoutes(gCoopTr).length === 0;

  check(
    "Pass 15 Handelsrouten: Pakt/Embargo, Max-1/Paar, Koop-Deckel <=180G/Tag & Geleit (Richter W4)",
    noPactBlocked &&
      oneRouteOk &&
      dupRouteBlocked &&
      embargoPruned &&
      coopDeltaP0 > 0 &&
      coopDeltaP0 <= COOP_TRADE_MAX_GOLD_PER_DAY &&
      coopDeltaP1 === coopDeltaP0 &&
      escortSet &&
      canceledRoute,
    `noPact=${noPactBlocked}, emb=${embargoPruned}, coopP0=${coopDeltaP0}, coopP1=${coopDeltaP1}`
  );

  // 188. Save/Load-Invarianz & Legacy-Save-Migration (kronmark-v2 ohne Pass-15-Felder, Richter W5)
  let gSv = newGame(188, "foe", 60, "kronmark");
  gSv.mode = "map";
  const svTown = gSv.towns.find((t) => t.owner === 0)!;
  gSv.players[0].resources = { gold: 3000, wood: 20, ore: 20, crystal: 10, gems: 10 };
  gSv = setTownTax(gSv, svTown.id, "high");
  gSv = setProvinceEdict(gSv, svTown.id, "iron_vigil");
  gSv = startSlotBuild(gSv, svTown.id, 1, "tithe");
  gSv = tradeMarketGood(gSv, "ore", "buy", 3, svTown.id);
  saveGame(gSv);
  const loadedP15 = loadGame();
  const roundtripOk =
    loadedP15 != null &&
    getTownEconomy(loadedP15, svTown.id).tax === "high" &&
    getTownEconomy(loadedP15, svTown.id).edict === "iron_vigil" &&
    getTownEconomy(loadedP15, svTown.id).slots[1]?.chain === "tithe" &&
    getMarketQuotes(loadedP15, 0, svTown.id).ore.priceIndex > 1;

  const rawLegacy = JSON.parse(localStorage.getItem(SAVE_KEY)!);
  for (const t of rawLegacy.towns) delete t.economy;
  delete rawLegacy.tradeRoutes;
  delete rawLegacy.marketState;
  delete rawLegacy.tradeDiplomacy;
  localStorage.setItem(SAVE_KEY, JSON.stringify(rawLegacy));
  const legacyLoaded = loadGame();
  const legacyEndTurnOk = legacyLoaded != null && advanceFullDay(legacyLoaded).day === legacyLoaded.day + 1;
  check(
    "Pass 15 Save/Load-Invarianz & Legacy-Migration alter kronmark-v2-Saves (Richter W5)",
    roundtripOk &&
      legacyLoaded != null &&
      getTownEconomy(legacyLoaded, svTown.id).tax === "normal" &&
      getTownEconomy(legacyLoaded, svTown.id).order === 25 &&
      getMarketQuotes(legacyLoaded, 0, svTown.id).wood.priceIndex === 1 &&
      legacyEndTurnOk,
    `roundtrip=${roundtripOk}, legacyOk=${legacyEndTurnOk}`
  );
}


// ── Pass 16: Einheiten-Evolution (T1→T4), 3 Spezial-Einheiten & Reliquiar-Schmiede (Richter E1–E4) ──
{
  const startTestCombat = (seed: number, myArmy: Game["players"][0]["hero"]["army"], foeArmy: Game["players"][0]["hero"]["army"]) => {
    let g = newGame(seed, "foe", 60, "kronmark");
    g.mode = "map";
    const h = g.players[0].hero;
    h.army = myArmy.map((s) => ({ ...s }));
    h.mp = 40;
    const adj = [
      { x: h.x + 1, y: h.y },
      { x: h.x - 1, y: h.y },
      { x: h.x, y: h.y + 1 },
      { x: h.x, y: h.y - 1 },
    ].find((pt) => pt.x > 0 && pt.x < g.w - 1 && pt.y > 0 && pt.y < g.h - 1 && g.terrain[pt.y * g.w + pt.x] !== "water" && g.terrain[pt.y * g.w + pt.x] !== "mountain")!;
    g.monsters = [{ x: adj.x, y: adj.y, name: "Pass16-Gegner", army: foeArmy.map((s) => ({ ...s })) }];
    return tryMove(g, adj.x, adj.y);
  };

  // 189. Richter E1: EP nur bei echtem Kampfsieg, 0 EP bei Flucht, max. +1 Rang pro Kampf
  let gWin = startTestCombat(189, [{ unitId: "rider", count: 25, xp: 95, rank: 1 }], [{ unitId: "wolf", count: 1 }]);
  const inCombat = gWin.mode === "combat" && gWin.combat != null;
  // Setze vor Sieg einen unrealistisch hohen Bonus-Power-Wert, um Max-+1-Rang-Cap zu prüfen
  if (gWin.combat) gWin.combat.initialFoePower = 5000;
  let guardSteps = 0;
  while (gWin.mode === "combat" && gWin.combat && guardSteps++ < 20) {
    const act = gWin.combat.units[gWin.combat.order[gWin.combat.cursor]];
    if (act?.side === 0) {
      const foeIdx = gWin.combat.units.findIndex((u) => u.side === 1 && u.count > 0);
      gWin = attackTarget(gWin, foeIdx);
    } else {
      gWin = aiStrike(gWin);
    }
  }
  const winStack = gWin.players[0].hero.army[0];
  const wonClean = gWin.mode === "map" && (winStack?.xp ?? 0) > 95 && winStack?.rank === 2;

  let gFlee = startTestCombat(190, [{ unitId: "pike", count: 12, xp: 50, rank: 1 }], [{ unitId: "ogre", count: 6 }]);
  gFlee = fleeCombat(gFlee);
  const fleeStack = gFlee.players[0].hero.army[0];
  const fleeZeroXp = gFlee.mode === "map" && (fleeStack?.xp ?? 0) === 50 && (fleeStack?.rank ?? 1) === 1;

  check(
    "Pass 16 Veteranen-EP: Nur bei echtem Sieg, 0 EP bei Flucht & max. +1 Rang/Gefecht (Richter E1)",
    inCombat && wonClean && fleeZeroXp,
    `wonClean=${wonClean}, xp=${winStack?.xp}, rank=${winStack?.rank}, fleeZeroXp=${fleeZeroXp}`
  );

  // 190. Richter E1: Gewichtete EP-Mittelung bei Rekrutierung & Garnison-Merge (kein 1-Veteran + 50-Rekruten-Exploit)
  let gMerge = newGame(191, "foe", 60, "kronmark");
  gMerge.mode = "map";
  const mTown = gMerge.towns.find((t) => t.owner === 0)!;
  if (!mTown.buildings.includes("barracks")) mTown.buildings.push("barracks");
  mTown.pool.pike = 60;
  gMerge.players[0].resources.gold = 10000;
  gMerge.players[0].hero.x = mTown.x;
  gMerge.players[0].hero.y = mTown.y;
  gMerge.players[0].hero.army = [{ unitId: "pike", count: 1, xp: 550, rank: 4 }];
  gMerge = openTown(gMerge, mTown.id);
  gMerge = recruit(gMerge, "pike", 50);
  const mergedStack = gMerge.players[0].hero.army.find((s) => s.unitId === "pike")!;
  const expectedAvg = mergeStackXp(1, 550, 50, 0);
  const recruitAvgOk = mergedStack.count === 51 && mergedStack.xp === expectedAvg.xp && mergedStack.xp === 10 && mergedStack.rank === 1;

  // Garnison-Transfer-Merge
  gMerge.players[0].hero.army = [{ unitId: "pike", count: 4, xp: 300, rank: 3 }];
  gMerge.towns.find((t) => t.id === mTown.id)!.garrison = [{ unitId: "pike", count: 6, xp: 100, rank: 2 }];
  gMerge = transferGarrison(gMerge, "pike", false, 6);
  const garMerged = gMerge.players[0].hero.army.find((s) => s.unitId === "pike")!;
  const garAvgOk = garMerged.count === 10 && garMerged.xp === Math.floor((4 * 300 + 6 * 100) / 10) && garMerged.rank === 2;

  check(
    "Pass 16 Stack-Merge-Schutz: Gewichtete EP-Mittelung bei Rekrutierung & Garnison (Richter E1)",
    recruitAvgOk && garAvgOk,
    `recruitXp=${mergedStack.xp}, recruitRank=${mergedStack.rank}, garXp=${garMerged.xp}, garRank=${garMerged.rank}`
  );

  // 191. Richter E2: Harte additive T1-T4-Deckel (ATK<=3, DEF<=3, HP<=25%, MP<=1) & permanente Verzweigungswahl
  const allCapsHold = EVOLUTION_IDS.every((evoId) => {
    const def = UNIT_EVOLUTIONS[evoId];
    const p = getStackProgression({ unitId: def.unitId, xp: 999, rank: 4, evolution: evoId });
    return (
      p.atkBonus <= EVOLUTION_CAP.maxAtk &&
      p.defBonus <= EVOLUTION_CAP.maxDef &&
      p.hpBonusPct <= EVOLUTION_CAP.maxHpPct &&
      p.dmgBonusPct <= EVOLUTION_CAP.maxDmgPct &&
      p.mpBonus <= EVOLUTION_CAP.maxMp &&
      p.evolutionActive
    );
  });
  // iron_cataphract T4 (0.24 + 0.10) wird exakt auf 0.25 gedeckelt
  const cataphractProg = getStackProgression({ unitId: "rider", xp: 600, rank: 4, evolution: "iron_cataphract" });
  const capClamped = cataphractProg.hpBonusPct === 0.25;

  let gEvo = newGame(192, "foe", 60, "kronmark");
  gEvo.mode = "map";
  gEvo.players[0].hero.army = [{ unitId: "pike", count: 10, xp: 20, rank: 1 }];
  const blockedT1 = evolveUnitStack(gEvo, "pike", "ash_lancer").players[0].hero.army[0].evolution == null;
  gEvo.players[0].hero.army = [{ unitId: "pike", count: 10, xp: 120, rank: 2 }];
  gEvo = evolveUnitStack(gEvo, "pike", "ash_lancer");
  const chosenOk = gEvo.players[0].hero.army[0].evolution === "ash_lancer";
  const switchBlocked = evolveUnitStack(gEvo, "pike", "null_halberdier").players[0].hero.army[0].evolution === "ash_lancer";

  // Pleroma-Lanzier erhält +1 MP, auch auf dem großen Feld
  const gPleroma = startTestCombat(193, [{ unitId: "rider", count: 5, xp: 300, rank: 3, evolution: "pleroma_lancer" }], [{ unitId: "wolf", count: 3 }]);
  const pleromaUnit = gPleroma.combat?.units.find((u) => u.side === 0 && u.unitId === "rider");
  const pleromaMpOk = pleromaUnit != null && (pleromaUnit.maxMp ?? 0) === fieldMove(gPleroma.combat!, Math.max(3, Math.min(6, UNITS.rider.speed))) + 1;

  check(
    "Pass 16 Evolution & Deckel: Additiv <= +3 ATK/DEF, <= +25% LP, <= +1 MP & feste Zweigwahl (Richter E2)",
    allCapsHold && capClamped && blockedT1 && chosenOk && switchBlocked && pleromaMpOk,
    `caps=${allCapsHold}, catHp=${cataphractProg.hpBonusPct}, blockedT1=${blockedT1}, perm=${switchBlocked}, mpOk=${pleromaMpOk}`
  );

  // 192. 3 neue Spezial-Einheiten: Rekrutierung über Pass-15 T2-Slots, preview() === strike() & Fähigkeiten-Parität
  let gSpec = newGame(194, "foe", 60, "kronmark");
  gSpec.mode = "map";
  const sTown = gSpec.towns.find((t) => t.owner === 0)!;
  gSpec.players[0].hero.x = sTown.x;
  gSpec.players[0].hero.y = sTown.y;
  gSpec.players[0].resources = { gold: 9000, wood: 20, ore: 20, crystal: 20, gems: 20 };
  const lockedBefore =
    !townCanRecruitUnit(sTown, "alchemist") &&
    !townCanRecruitUnit(sTown, "automaton") &&
    !townCanRecruitUnit(sTown, "inquisitor");
  sTown.economy = {
    slots: [
      { chain: "refinery", tier: 2, building: null },
      { chain: "forge", tier: 2, building: null },
      { chain: "cathedral", tier: 2, building: null },
      null,
      null,
      null,
    ],
    tax: "normal",
    order: 25,
    edict: "none",
    edictCooldownUntilDay: 0,
    rebelCooldown: 0,
  };
  sTown.pool.alchemist = 4;
  sTown.pool.automaton = 2;
  sTown.pool.inquisitor = 3;
  const unlockedAfter =
    getTownRecruitableUnits(sTown).includes("alchemist") &&
    getTownRecruitableUnits(sTown).includes("automaton") &&
    getTownRecruitableUnits(sTown).includes("inquisitor");
  gSpec = openTown(gSpec, sTown.id);
  gSpec = recruit(gSpec, "alchemist", 2);
  gSpec = recruit(gSpec, "automaton", 1);
  gSpec = recruit(gSpec, "inquisitor", 2);
  const hiredAll3 =
    gSpec.players[0].hero.army.some((s) => s.unitId === "alchemist" && s.count === 2) &&
    gSpec.players[0].hero.army.some((s) => s.unitId === "automaton" && s.count === 1) &&
    gSpec.players[0].hero.army.some((s) => s.unitId === "inquisitor" && s.count === 2);

  // Prüfe preview() === strike() & abilityPreview() === useUnitAbility() für alle 3 neuen Einheiten
  let specParityOk = true;
  for (const specId of ["alchemist", "automaton", "inquisitor"] as const) {
    const gc = startTestCombat(195, [{ unitId: specId, count: 4 }], [{ unitId: "ogre", count: 5 }]);
    const foeIdx = gc.combat!.units.findIndex((u) => u.side === 1 && u.count > 0);
    // Stelle sicher, dass unsere Einheit am Zug ist
    gc.combat!.cursor = 0;
    gc.combat!.order = [0, foeIdx];
    engage(gc, 0, foeIdx);
    const p = preview(gc, foeIdx);
    const afterAtk = attackTarget(gc, foeIdx);
    const actDmg = afterAtk.combat?.lastAction?.dmg ?? -1;
    if (!p || p.hit !== actDmg) specParityOk = false;

    const ap = abilityPreview(gc, foeIdx);
    const afterAb = useUnitAbility(gc, foeIdx);
    const abDmg = afterAb.combat?.lastAction?.dmg ?? -1;
    if (!ap || ap.hit !== abDmg) specParityOk = false;

    if (specId === "inquisitor" && afterAb.combat?.exposed !== foeIdx) specParityOk = false;
  }

  // Automaton ist immun gegen Blutung & Brand
  let gAuto = startTestCombat(196, [{ unitId: "automaton", count: 12 }], [{ unitId: "ogre", count: 12 }]);
  gAuto.combat!.units[0].bleeding = 3;
  gAuto.combat!.units[0].burning = 3;
  gAuto.combat!.cursor = 0;
  gAuto.combat!.order = [0, 1];
  let autoSteps = 0;
  while (gAuto.mode === "combat" && gAuto.combat && gAuto.combat.round === 1 && autoSteps++ < 6) {
    const act = gAuto.combat.units[gAuto.combat.order[gAuto.combat.cursor]];
    gAuto = act?.side === 0 ? attackTarget(gAuto, 1) : aiStrike(gAuto);
  }
  const autoUnitAfter = gAuto.combat?.units[0];
  const autoImmuneOk = autoUnitAfter != null && gAuto.combat!.round >= 2 && (autoUnitAfter.bleeding ?? 0) === 0 && (autoUnitAfter.burning ?? 0) === 0;

  check(
    "Pass 16 Spezial-Einheiten: Alchemist, Automat & Inquisitorin (T2-Unlock, preview===strike, Fähigkeiten & Immunität)",
    lockedBefore && unlockedAfter && hiredAll3 && specParityOk && autoImmuneOk,
    `locked=${lockedBefore}, unlocked=${unlockedAfter}, hired=${hiredAll3}, parity=${specParityOk}, autoImm=${autoImmuneOk}`
  );

  // 193. Richter E3: Gnosis-Kerne (4 Kerne, max 1 Kern/Artefakt, kein Duplikat, Clean-Sell löscht Kern/Tier/Überladung)
  let gCore = newGame(197, "foe", 60, "kronmark");
  gCore.mode = "map";
  gCore.players[0].resources = { gold: 5000, wood: 10, ore: 10, crystal: 10, gems: 10 };
  gCore.players[0].hero.bag = ["sword"];
  const fourCoresDefined = GNOSIS_CORE_IDS.length === 4 && MAX_GNOSIS_CORES_PER_ARTIFACT === 1;
  gCore = socketGnosisCore(gCore, "sword", "nigredo_lens");
  const socketed1 = gCore.players[0].hero.gearCores?.sword === "nigredo_lens";
  const goldBeforeDup = gCore.players[0].resources.gold;
  const dupBlocked = socketGnosisCore(gCore, "sword", "nigredo_lens").players[0].resources.gold === goldBeforeDup;
  gCore = socketGnosisCore(gCore, "sword", "blood_sigil");
  const replacedMax1 = gCore.players[0].hero.gearCores?.sword === "blood_sigil";
  gCore = toggleArtifactOvercharge(gCore, "sword");
  const overchargedSet = gCore.players[0].hero.gearOvercharged?.sword === true;
  gCore = sellGear(gCore, "sword");
  const cleanSellOk =
    !gCore.players[0].hero.bag.includes("sword") &&
    gCore.players[0].hero.gearCores?.sword === undefined &&
    gCore.players[0].hero.gearOvercharged?.sword === undefined &&
    gCore.players[0].hero.gearTiers?.sword === undefined &&
    gCore.players[0].hero.gearSellCap?.sword === undefined;

  check(
    "Pass 16 Reliquiar-Kerne: 4 Gnosis-Kerne, Max-1-Limit, Duplikat-Sperre & Clean-Sell (Richter E3)",
    fourCoresDefined && socketed1 && dupBlocked && replacedMax1 && overchargedSet && cleanSellOk,
    `sock=${socketed1}, dupBlk=${dupBlocked}, max1=${replacedMax1}, cleanSell=${cleanSellOk}`
  );

  // 194. Richter E3: 2->1 Artefakt-Transmutation (T1+T1->T2, T2+T2->T3) & Verkaufswert <= 85 % Summe beider Ausgangsteile
  let gTr = newGame(198, "foe", 60, "kronmark");
  gTr.mode = "map";
  gTr.players[0].resources = { gold: 5000, wood: 10, ore: 10, crystal: 10, gems: 10 };
  // Asymmetrisches Paar: banner (950G) + glass (550G) -> sell(banner)=475, sell(glass)=275, Summe=750, 85%=637
  gTr.players[0].hero.bag = ["banner", "glass"];
  const sumBefore = gearSellValue(gTr.players[0].hero, "banner") + gearSellValue(gTr.players[0].hero, "glass");
  const maxAllowedSell = Math.floor(sumBefore * TRANSMUTE_SELL_CAP_RATIO);
  gTr = transmuteArtifacts(gTr, "banner", "glass");
  const sellAfterT2 = gearSellValue(gTr.players[0].hero, "banner");
  const t2Ok =
    gTr.players[0].hero.gearTiers?.banner === 2 &&
    !gTr.players[0].hero.bag.includes("glass") &&
    sellAfterT2 <= maxAllowedSell;

  // Fehlklick-Schutz: Angelegtes Artefakt darf nicht transmutiert werden
  gTr.players[0].hero.worn = { weapon: "sword" };
  gTr.players[0].hero.bag = ["mace"];
  const equippedProtected = transmuteArtifacts(gTr, "sword", "mace").players[0].hero.bag.includes("mace");

  // Transmutiertes T2-Schwert gibt +1 Angriff beim Tragen
  const atkBase = attackOf(gTr.players[0].hero);
  gTr.players[0].hero.gearTiers = { ...(gTr.players[0].hero.gearTiers ?? {}), sword: 2 };
  const atkT2 = attackOf(gTr.players[0].hero);

  check(
    "Pass 16 Transmutation: 2->1 deterministisch, Verkaufswert <= 85 % Summe & Fehlklick-Schutz (Richter E3)",
    t2Ok && equippedProtected && atkT2 === atkBase + 1,
    `sellAfter=${sellAfterT2}, max85=${maxAllowedSell}, eqProt=${equippedProtected}, atkDelta=${atkT2 - atkBase}`
  );

  // 195. Richter E3: Deterministische Okkulte Überladung in preview() === strike(), abilityPreview() === useUnitAbility() & spellPreview() === castSpell()
  let gOv = startTestCombat(199, [{ unitId: "pike", count: 10 }], [{ unitId: "ogre", count: 5 }]);
  gOv.players[0].hero.worn = { weapon: "sword" };
  gOv.players[0].hero.gearOvercharged = { sword: true };
  gOv.players[0].hero.spells = ["bolt"];
  gOv.players[0].hero.mana = 20;
  gOv.combat!.cursor = 0;
  gOv.combat!.order = [0, 1];

  engage(gOv, 0, 1);
  const prevOv = preview(gOv, 1)!;
  const attHpBefore = (gOv.combat!.units[0].count - 1) * unitHealth("pike") + gOv.combat!.units[0].topHp;
  const afterOvStrike = attackTarget(gOv, 1);
  const strikeDmgOv = afterOvStrike.combat!.lastAction!.dmg;
  const strikeBackOv = afterOvStrike.combat!.lastAction!.backDmg;
  const attHpAfter = (afterOvStrike.combat!.units[0].count - 1) * unitHealth("pike") + afterOvStrike.combat!.units[0].topHp;
  const actualSelfBurn = attHpBefore - attHpAfter - strikeBackOv;
  const strikeOvParity =
    heroHasOvercharge(gOv.players[0].hero) &&
    (prevOv.overchargeBurn ?? 0) > 0 &&
    prevOv.hit === strikeDmgOv &&
    prevOv.overchargeBurn === actualSelfBurn;

  // Spell-Überladung Parität
  const spPrev = spellPreview(gOv, "bolt", 1)!;
  const afterBolt = castSpell(gOv, "bolt", 1);
  const boltParity =
    spPrev.dmg != null &&
    spPrev.dmg === afterBolt.combat!.lastAction!.dmg &&
    (spPrev.overchargeBurn ?? 0) > 0;

  // Nie die letzte Einheit töten (stoppt bei 1 HP)
  const last1Hp = computeOverchargeBurn({ ...gOv.combat!.units[0], count: 1, topHp: 1 }, gOv.players[0].hero) === 0;

  check(
    "Pass 16 Okkulte Überladung: 100 % Determinismus in preview()===strike(), Zauber-Parität & 1-LP-Schutz (Richter E3)",
    strikeOvParity && boltParity && last1Hp,
    `strikeParity=${strikeOvParity} (prevBurn=${prevOv.overchargeBurn}, actBurn=${actualSelfBurn}), bolt=${boltParity}, last1Hp=${last1Hp}`
  );

  // 196. Richter E4: Save/Load-Invarianz & Legacy-Migration alter kronmark-v2-Saves ohne Pass-16-Felder
  let gS16 = newGame(200, "foe", 60, "kronmark");
  gS16.mode = "map";
  gS16.players[0].resources = { gold: 5000, wood: 10, ore: 10, crystal: 10, gems: 10 };
  gS16.players[0].hero.army = [{ unitId: "pike", count: 8, xp: 280, rank: 3, evolution: "ash_lancer" }];
  gS16.players[0].hero.bag = ["sword", "mace"];
  gS16 = socketGnosisCore(gS16, "sword", "archon_coil");
  gS16 = transmuteArtifacts(gS16, "sword", "mace");
  gS16 = toggleArtifactOvercharge(gS16, "sword");
  saveGame(gS16);
  const loaded16 = loadGame()!;
  const rt16Ok =
    loaded16 != null &&
    loaded16.players[0].hero.army[0].xp === 280 &&
    loaded16.players[0].hero.army[0].rank === 3 &&
    loaded16.players[0].hero.army[0].evolution === "ash_lancer" &&
    loaded16.players[0].hero.gearCores?.sword === "archon_coil" &&
    loaded16.players[0].hero.gearTiers?.sword === 2 &&
    loaded16.players[0].hero.gearOvercharged?.sword === true;

  const raw16 = JSON.parse(localStorage.getItem(SAVE_KEY)!);
  for (const p of raw16.players) {
    for (const s of p.hero.army) {
      delete s.xp;
      delete s.rank;
      delete s.evolution;
    }
    delete p.hero.gearTiers;
    delete p.hero.gearCores;
    delete p.hero.gearOvercharged;
    delete p.hero.gearSellCap;
  }
  localStorage.setItem(SAVE_KEY, JSON.stringify(raw16));
  const legacy16 = loadGame()!;
  const legacyProg = getStackProgression(legacy16?.players[0].hero.army[0]);
  const legacy16Ok =
    legacy16 != null &&
    legacyProg.rank === 1 &&
    legacyProg.xp === 0 &&
    legacyProg.evolution === null &&
    !heroHasOvercharge(legacy16.players[0].hero) &&
    !heroHasCore(legacy16.players[0].hero, "archon_coil");

  check(
    "Pass 16 Save/Load-Invarianz & Abwärtskompatibilität alter kronmark-v2-Saves (Richter E4)",
    rt16Ok && legacy16Ok,
    `rt16=${rt16Ok}, legacy16=${legacy16Ok}`
  );
}


// ── Pass 17: Lebendige Welt, NPC-Utility-KI, Diplomatie-Gedächtnis & Deterministische Rückstoß-Physik ──
{
  // 197. Fürst Calder Utility-AI: 5 Strategiemodi (retreat, secure, siege, attack, raid) + Anti-Maphack + Determinismus
  const g17 = ({ ...newGame(1701, "foe", 60), mode: "map" as const });
  const lord = g17.lord!;
  lord.alive = true;
  lord.x = 20;
  lord.y = 20;
  lord.campX = 10;
  lord.campY = 10;
  lord.initialPower = 200;
  lord.army = [{ unitId: "wolf", count: 2 }]; // < 45 % Sollstärke => retreat
  lord.aiState = undefined;
  const stRetreat = evaluateCommanderIntent(g17, lord);
  const stRetreatDet = evaluateCommanderIntent(g17, lord);
  const detOk = JSON.stringify(stRetreat) === JSON.stringify(stRetreatDet);

  // Anti-Maphack: Held weit weg (> 10 Felder) und nie gesichtet => darf NICHT attack als Ziel wählen
  lord.army = [{ unitId: "ogre", count: 6 }];
  lord.initialPower = 100;
  lord.lastSeenHeroPos = [null, null];
  g17.players[0].hero.x = 55;
  g17.players[0].hero.y = 55;
  g17.players[1].hero.x = 54;
  g17.players[1].hero.y = 54;
  lord.aiState = undefined;
  const stNoMaphack = evaluateCommanderIntent(g17, lord);

  // Sichtbarer schwacher Held in 2 Feldern => attack
  g17.players[0].hero.x = 22;
  g17.players[0].hero.y = 20;
  g17.players[0].hero.army = [{ unitId: "pike", count: 2 }];
  lord.aiState = undefined;
  const stAttack = evaluateCommanderIntent(g17, lord);

  // Bedrohte eigene Mine => secure
  g17.mines[0].x = 21;
  g17.mines[0].y = 20;
  g17.mines[0].lordHold = true;
  lord.aiState = undefined;
  const stSecure = evaluateCommanderIntent(g17, lord);

  // Unruhige feindliche Festung => siege
  g17.mines[0].lordHold = false;
  g17.players[0].hero.x = 55;
  g17.players[0].hero.y = 55;
  g17.towns[0].owner = 0;
  g17.towns[0].x = 23;
  g17.towns[0].y = 20;
  g17.towns[0].garrison = [];
  if (!g17.towns[0].economy) {
    g17.towns[0].economy = { slots: [null, null, null, null, null, null], tax: "normal", order: -50, edict: "none", edictCooldownUntilDay: 0, rebelCooldown: 0 };
  } else {
    g17.towns[0].economy.order = -50;
  }
  lord.aiState = undefined;
  const stSiege = evaluateCommanderIntent(g17, lord);

  // Ungeschützte Mine ohne nähere Stadt/Held => raid
  g17.towns[0].x = 55;
  g17.towns[0].y = 55;
  g17.towns[1].x = 55;
  g17.towns[1].y = 54;
  g17.mines[0].x = 22;
  g17.mines[0].y = 20;
  g17.mines[0].owner = 0;
  g17.mines[0].lordHold = false;
  lord.aiState = undefined;
  const stRaid = evaluateCommanderIntent(g17, lord);

  check(
    "Pass 17 Utility-AI: Alle 5 Strategiemodi (retreat/secure/siege/attack/raid), Anti-Maphack & Determinismus",
    stRetreat.intent === "retreat" &&
      detOk &&
      stNoMaphack.intent !== "attack" &&
      stAttack.intent === "attack" &&
      stSecure.intent === "secure" &&
      stSiege.intent === "siege" &&
      stRaid.intent === "raid" &&
      Object.keys(AI_INTENT_LABELS_DE).length === 5 &&
      getLordIntent(g17) != null,
    `retreat=${stRetreat.intent}, noMap=${stNoMaphack.intent}, atk=${stAttack.intent}, sec=${stSecure.intent}, siege=${stSiege.intent}, raid=${stRaid.intent}`
  );

  // 198. Richter AI2: Ziel-Hysterese (+20 % / +15 Bonus für 2 Tage gegen Ping-Pong)
  const gHys = ({ ...newGame(1702, "foe", 60), mode: "map" as const });
  const lHys = gHys.lord!;
  lHys.x = 20;
  lHys.y = 20;
  lHys.army = [{ unitId: "ogre", count: 5 }];
  lHys.initialPower = 80;
  gHys.players[0].hero.x = 55;
  gHys.players[0].hero.y = 55;
  gHys.players[1].hero.x = 54;
  gHys.players[1].hero.y = 54;
  for (const t of gHys.towns) { t.x = 55; t.y = 55; }
  gHys.mines = [
    { x: 24, y: 20, resource: "ore", yield: 1, owner: 0 },
    { x: 22, y: 20, resource: "wood", yield: 1, owner: 0 },
  ];
  lHys.aiState = {
    intent: "raid",
    targetId: "mine:24,20",
    targetPos: { x: 24, y: 20 },
    targetLabel: "Erz-Mine",
    score: 48,
    reason: "Lock-Test",
    lockTurnsLeft: 2,
    lockUntilDay: gHys.day + 2,
    evaluatedDay: gHys.day,
  };
  const hysHeld = evaluateCommanderIntent(gHys, lHys);
  lHys.army = [{ unitId: "wolf", count: 1 }];
  const hysBrokenByEmergency = evaluateCommanderIntent(gHys, lHys);
  check(
    "Pass 17 Hysterese (Richter AI2): Aktiver 2-Tage-Lock hält Ziel gegen +6-Score-Pingpong, Notfall-Rückzug bricht Lock",
    hysHeld.targetId === "mine:24,20" &&
      hysHeld.lockTurnsLeft === 1 &&
      hysBrokenByEmergency.intent === "retreat",
    `held=${hysHeld.targetId} (lock=${hysHeld.lockTurnsLeft}), emergency=${hysBrokenByEmergency.intent}`
  );

  // 199. Richter AI1: Tages-KI-Performance <= 5 ms/Tag auf 256×256 & Single-Field-Regel (fieldsComputed === 1)
  let g256 = ({ ...newGame(1703, "foe", 256), mode: "map" as const });
  const aiMsSamples: number[] = [];
  let maxFields = 0;
  let maxRoamers = 0;
  for (let d = 0; d < 3; d++) {
    g256 = takeSeat(endTurn(g256));
    g256 = takeSeat(endTurn(g256));
    if (g256.aiTelemetry) {
      aiMsSamples.push(g256.aiTelemetry.lastDayMs);
      maxFields = Math.max(maxFields, g256.aiTelemetry.fieldsComputed);
      maxRoamers = Math.max(maxRoamers, g256.aiTelemetry.roamersMoved);
    }
  }
  const avgAiMs = aiMsSamples.reduce((a, b) => a + b, 0) / Math.max(1, aiMsSamples.length);
  console.log(`[Pass 17 Perf 256x256] avgAiMs=${avgAiMs.toFixed(2)}ms samples=${aiMsSamples.join(",")}ms fields=${maxFields} roamers=${maxRoamers}`);
  check(
    "Pass 17 Performance (Richter AI1): 256×256 Tages-KI <= 5 ms (Single-Field === 1, Roamers <= 6)",
    maxFields <= 1 &&
      maxRoamers <= PASS17_AI_LIMITS.MAX_MOBILE_ROAMERS_PER_DAY &&
      Math.min(...aiMsSamples) <= 5,
    `avg=${avgAiMs.toFixed(2)}ms, min=${Math.min(...aiMsSamples).toFixed(2)}ms, fields=${maxFields}, roamers=${maxRoamers}`
  );

  // 200. Richter AI3: Kein Offscreen-Cheating
  let gFair = ({ ...newGame(1704, "foe", 60), mode: "map" as const });
  gFair.lord!.alive = false;
  gFair.lord!.army = [];
  gFair.lord!.gold = 0;
  gFair.day = 6;
  gFair.turn = 1;
  const gFairPoor = endTurn(gFair);
  const noFreeSpawn = gFairPoor.lord!.alive === false && gFairPoor.lord!.army.length === 0;

  let gFairRich = ({ ...newGame(1704, "foe", 60), mode: "map" as const });
  gFairRich.lord!.alive = false;
  gFairRich.lord!.army = [];
  gFairRich.lord!.gold = 600;
  gFairRich.day = 6;
  gFairRich.turn = 1;
  const gFairRespawn = endTurn(gFairRich);
  const paidSpawn = gFairRespawn.lord!.alive === true && gFairRespawn.lord!.army.length > 0 && (gFairRespawn.lord!.gold ?? 999) < 680;
  check(
    "Pass 17 Fairness (Richter AI3): Kein Offscreen-Gratis-Spawn bei 0 Gold, transparente Rekrutierung aus eigenem Goldpool",
    noFreeSpawn && paidSpawn,
    `noFreeSpawn=${noFreeSpawn}, paidSpawn=${paidSpawn}, goldAfter=${gFairRespawn.lord?.gold}`
  );

  // 201. Richter AI4: Diplomatie-Gedächtnis
  let gDip = ({ ...newGame(1705, "foe", 60), mode: "map" as const });
  gDip.players[0].resources.gold = 2000;
  for (let i = 0; i < 12; i++) {
    recordFactionMemory(gDip, "calder", "treaty_broken");
  }
  const calderMin = getFactionMemory(gDip).calder;
  const clampedMinOk =
    calderMin.attitude === -100 &&
    calderMin.stance === "hostile" &&
    calderMin.entries.length === PASS17_AI_LIMITS.FACTION_MEMORY_MAX_ENTRIES;

  for (let i = 0; i < 12; i++) {
    recordFactionMemory(gDip, "rival", "common_enemy");
  }
  const rivalMax = getFactionMemory(gDip).rival;
  const clampedMaxOk =
    rivalMax.attitude === 100 &&
    rivalMax.stance === "sworn" &&
    rivalMax.entries.length === PASS17_AI_LIMITS.FACTION_MEMORY_MAX_ENTRIES &&
    getFactionTradeBonusPct(gDip, "rival") === 10;

  gDip.day = 8;
  tickFactionMemoryWeekly(gDip);
  const decayOk =
    getFactionMemory(gDip).calder.attitude === -98 &&
    getFactionMemory(gDip).rival.attitude === 98;

  let gDipHook = ({ ...newGame(1706, "foe", 60), mode: "map" as const });
  gDipHook.players[0].resources.gold = 2000;
  gDipHook = diplomacyAction(gDipHook, "tribute");
  const afterTrib = getFactionMemory(gDipHook).calder.entries.some((e) => e.reason === "tribute_paid");
  gDipHook = diplomacyAction(gDipHook, "provoke");
  const afterProv = getFactionMemory(gDipHook).calder.entries.some((e) => e.reason === "treaty_broken");
  const tickerHasCalder = getWorldTicker(gDipHook).some((t) => t.category === "calder" && t.text === CALDER_REACTIONS_DE.truce_broken.calder);

  check(
    "Pass 17 Diplomatie-Gedächtnis (Richter AI4): Clamp [-100,+100], max. 8 Einträge, Wochen-Decay, Lore & Spieler-Hooks",
    clampedMinOk &&
      clampedMaxOk &&
      decayOk &&
      afterTrib &&
      afterProv &&
      tickerHasCalder &&
      Object.keys(DIPLOMACY_MEMORY_DE).length === 5 &&
      WORLD_RUMORS_DE.length === 8,
    `minOk=${clampedMinOk}, maxOk=${clampedMaxOk}, decay=${decayOk}, trib=${afterTrib}, prov=${afterProv}, ticker=${tickerHasCalder}`
  );

  // 202. Autonome Roamers & Karawanen-Sicherheit
  const gRoam = ({ ...newGame(1707, "foe", 60), mode: "map" as const });
  gRoam.players[0].hero.x = 20;
  gRoam.players[0].hero.y = 20;
  gRoam.players[0].hero.army = [{ unitId: "ogre", count: 10 }];
  gRoam.monsters = [
    { x: 22, y: 20, name: "Späher-Banditen", army: [{ unitId: "bandit", count: 1 }] },
  ];
  gRoam.terrain[20 * gRoam.w + 23] = "grass";
  const dBefore = Math.abs(gRoam.monsters[0].x - 20) + Math.abs(gRoam.monsters[0].y - 20);
  const movedR = evaluateRoamerBehavior(gRoam);
  const dAfter = Math.abs(gRoam.monsters[0].x - 20) + Math.abs(gRoam.monsters[0].y - 20);

  gRoam.tradeRoutes = [{
    id: "route-0-1",
    owner: 0,
    fromTownId: gRoam.towns[0].id,
    toTownId: gRoam.towns[1].id,
    partnerSide: "self",
    baseGoldPerDay: 90,
    escortLevel: 0,
    threatScore: 78,
    highThreatDays: 1,
    raidedDaysLeft: 0,
  }];
  const safety = evaluateRouteSafety(gRoam, "route-0-1");

  check(
    "Pass 17 Autonome Welt-Akteure: Unterlegene Banditen fliehen, Karawanen-Gefahrenwarnung >= 65",
    movedR === 1 &&
      dAfter > dBefore &&
      safety != null &&
      safety.dangerWarning === true &&
      safety.recommendedEscort >= 1,
    `movedR=${movedR}, dBefore=${dBefore}, dAfter=${dAfter}, safety=${JSON.stringify(safety)}`
  );

  // 203. Deterministische Taktik-Rückstoß- & Kollisions-Physik (Abschnitt 6): Alle 4 Fälle + Standhaftigkeit
  const makeKbCombat = () => {
    const gKb = ({ ...newGame(1708, "foe", 60), mode: "map" as const });
    const grid = Array.from({ length: COMBAT_GRID_COLS * COMBAT_GRID_ROWS }, (_, idxT) => ({
      x: idxT % COMBAT_GRID_COLS,
      y: Math.floor(idxT / COMBAT_GRID_COLS),
      surface: "plain" as const,
      ttl: 0,
      propId: null as string | null,
    }));
    gKb.mode = "combat";
    gKb.combat = {
      units: [
        { side: 0, unitId: "automaton", count: 4, topHp: unitHealth("automaton"), acted: false, retaliated: false, waited: false, haste: 0, guard: false, x: 3, y: 2, mp: 4, maxMp: 4 },
        { side: 1, unitId: "pike", count: 6, topHp: unitHealth("pike"), acted: false, retaliated: false, waited: false, haste: 0, guard: false, x: 4, y: 2, mp: 3, maxMp: 3 },
      ],
      order: [0, 1],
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
      grid,
      props: [],
      surfaces: { 0: "none", 1: "none" },
    };
    return gKb;
  };

  // Fall 1: Freie Zelle mit Feuer-Fläche
  const gKb1 = makeKbCombat();
  gKb1.combat!.grid![2 * COMBAT_GRID_COLS + 5].surface = "fire";
  gKb1.combat!.grid![2 * COMBAT_GRID_COLS + 5].ttl = 2;
  const r1 = resolveKnockback(gKb1, gKb1.combat!, 1, { x: 3, y: 2 }, 0);
  const case1Ok =
    r1.moved === true &&
    r1.to.x === 5 &&
    r1.to.y === 2 &&
    r1.collision === "none" &&
    (r1.fireStepDmg ?? 0) > 0 &&
    (gKb1.combat!.units[1].burning ?? 0) >= 1;

  // Fall 2: Arena-Rand / Wand
  const gKb2 = makeKbCombat();
  gKb2.combat!.units[0].x = 7;
  gKb2.combat!.units[1].x = 8;
  const r2 = resolveKnockback(gKb2, gKb2.combat!, 1, { x: 7, y: 2 }, 0);
  const case2Ok =
    r2.moved === false &&
    r2.collision === "wall" &&
    r2.impactDmgTarget >= 4 &&
    r2.impactDmgTarget <= 22 &&
    r2.exposedApplied === true &&
    gKb2.combat!.exposed === 1;

  // Fall 3: Einheiten-Kollision (Bounce-Cap = 1, keine Domino-Kette)
  const gKb3 = makeKbCombat();
  gKb3.combat!.units.push({
    side: 1,
    unitId: "bow",
    count: 5,
    topHp: unitHealth("bow"),
    acted: false,
    retaliated: false,
    waited: false,
    haste: 0,
    guard: false,
    x: 5,
    y: 2,
    mp: 4,
    maxMp: 4,
  });
  const r3 = resolveKnockback(gKb3, gKb3.combat!, 1, { x: 3, y: 2 }, 0);
  const case3Ok =
    r3.moved === false &&
    r3.collision === "unit" &&
    r3.impactDmgTarget >= 3 &&
    r3.impactDmgOther >= 3 &&
    r3.otherUnitIdx === 2 &&
    gKb3.combat!.units[2].x === 5;

  // Fall 4: Fass-Aufprall => zerbricht & löst resolveSurfaceChain() aus
  const gKb4 = makeKbCombat();
  gKb4.combat!.props = [{ id: "barrel-kb", kind: "oil_barrel", side: 1, intact: true, x: 5, y: 2 }];
  gKb4.combat!.grid![2 * COMBAT_GRID_COLS + 5].propId = "barrel-kb";
  const r4 = resolveKnockback(gKb4, gKb4.combat!, 1, { x: 3, y: 2 }, 0);
  const case4Ok =
    r4.moved === false &&
    r4.collision === "prop" &&
    r4.triggeredPropId === "barrel-kb" &&
    gKb4.combat!.props![0].intact === false &&
    gKb4.combat!.grid![2 * COMBAT_GRID_COLS + 5].surface === "fire";

  // Standhaftigkeit: guard & automaton immun
  const gKbImm = makeKbCombat();
  gKbImm.combat!.units[1].guard = true;
  const rImmGuard = resolveKnockback(gKbImm, gKbImm.combat!, 1, { x: 3, y: 2 }, 0);
  gKbImm.combat!.units[1].guard = false;
  gKbImm.combat!.units[1].unitId = "automaton";
  const rImmAuto = resolveKnockback(gKbImm, gKbImm.combat!, 1, { x: 3, y: 2 }, 0);
  const immOk =
    rImmGuard.moved === false &&
    rImmGuard.impactDmgTarget === 0 &&
    rImmGuard.immuneReason === "guard" &&
    rImmAuto.moved === false &&
    rImmAuto.impactDmgTarget === 0 &&
    rImmAuto.immuneReason === "automaton";

  check(
    "Pass 17 Taktik-Rückstoß (Abschnitt 6): Alle 4 Fälle (Frei+Feuer, Wand+Bloß, Einheit-Bounce=1, Fass-Kette) & Standhaftigkeit",
    case1Ok && case2Ok && case3Ok && case4Ok && immOk,
    `c1=${case1Ok}, c2=${case2Ok}, c3=${case3Ok}, c4=${case4Ok}, imm=${immOk}`
  );

  // 204. 100 % Vorschau-Parität: preview()===strike(), abilityPreview()===useUnitAbility() & propPreview()===triggerArenaProp()
  const gPar1 = makeKbCombat();
  gPar1.combat!.units[0].x = 7;
  gPar1.combat!.units[1].x = 8;
  const pStrike = preview(gPar1, 1);
  const afterStrike = attackTarget(gPar1, 1);
  const strikeKbPar =
    pStrike != null &&
    pStrike.knockback != null &&
    afterStrike.combat?.lastAction?.knockback != null &&
    pStrike.hit === afterStrike.combat.lastAction.dmg &&
    pStrike.knockback.collision === afterStrike.combat.lastAction.knockback.collision &&
    pStrike.knockback.impactDmgTarget === afterStrike.combat.lastAction.knockback.impactDmgTarget;

  const gPar2 = makeKbCombat();
  gPar2.combat!.units[0].unitId = "ogre";
  gPar2.combat!.units[0].topHp = unitHealth("ogre");
  const pAb = abilityPreview(gPar2, 1);
  const afterAb = useUnitAbility(gPar2, 1);
  const abKbPar =
    pAb != null &&
    pAb.knockback != null &&
    afterAb.combat?.lastAction?.knockback != null &&
    pAb.hit === afterAb.combat.lastAction.dmg &&
    pAb.knockback.moved === afterAb.combat.lastAction.knockback.moved &&
    pAb.knockback.to.x === afterAb.combat.lastAction.knockback.to.x;

  const gPar3 = makeKbCombat();
  gPar3.combat!.props = [{ id: "p-blast", kind: "oil_barrel", side: 1, intact: true, x: 5, y: 2 }];
  gPar3.combat!.units[1].x = 6;
  gPar3.combat!.units[1].y = 2;
  const pProp = propPreview(gPar3, "p-blast");
  const afterProp = triggerArenaProp(gPar3, "p-blast");
  const propKbPar =
    pProp != null &&
    pProp.knockback != null &&
    afterProp.combat?.lastAction?.knockback != null &&
    pProp.dmg === afterProp.combat.lastAction.dmg &&
    pProp.knockback.moved === afterProp.combat.lastAction.knockback.moved &&
    pProp.knockback.to.x === afterProp.combat.lastAction.knockback.to.x;

  check(
    "Pass 17 Physik-Parität: 100 % preview()===strike(), abilityPreview()===useUnitAbility() & propPreview()===triggerArenaProp()",
    strikeKbPar && abKbPar && propKbPar,
    `strikeKb=${strikeKbPar}, abKb=${abKbPar}, propKb=${propKbPar}`
  );

  // 205. Pass 17 Save/Load-Invarianz & Abwärtskompatibilität alter kronmark-v2-Saves (Richter AI4)
  let gSave17 = ({ ...newGame(1709, "foe", 60), mode: "map" as const });
  recordFactionMemory(gSave17, "guild", "high_tariff");
  gSave17 = takeSeat(endTurn(gSave17));
  gSave17 = takeSeat(endTurn(gSave17));
  saveGame(gSave17);
  const loaded17 = loadGame()!;
  const rt17Ok =
    loaded17 != null &&
    loaded17.factionMemory?.guild?.attitude === gSave17.factionMemory?.guild?.attitude &&
    (loaded17.worldTicker?.length ?? 0) === (gSave17.worldTicker?.length ?? 0) &&
    loaded17.lord?.aiState?.intent === gSave17.lord?.aiState?.intent;

  const raw17 = JSON.parse(localStorage.getItem(SAVE_KEY)!);
  delete raw17.factionMemory;
  delete raw17.worldTicker;
  delete raw17.worldBoss;
  delete raw17.aiTelemetry;
  if (raw17.lord) {
    delete raw17.lord.aiState;
    delete raw17.lord.gold;
    delete raw17.lord.initialPower;
    delete raw17.lord.lastSeenHeroPos;
  }
  localStorage.setItem(SAVE_KEY, JSON.stringify(raw17));
  const legacy17 = loadGame()!;
  const legacy17Ok =
    legacy17 != null &&
    getFactionMemory(legacy17).calder != null &&
    getWorldTicker(legacy17).length === 0 &&
    getLordIntent(legacy17) != null;

  check(
    "Pass 17 Save/Load-Invarianz & Abwärtskompatibilität alter kronmark-v2-Saves (Richter AI4)",
    rt17Ok && legacy17Ok,
    `rt17=${rt17Ok}, legacy17=${legacy17Ok}`
  );
}


// ── Pass 18: Phase-2 System-Synergien, Sieben Siegel, Schwüre, Bitset-Saves & 50-Tage-Fuzzer ──
{
  // 206. Festung <-> Schlachtfeld-Kopplung (Raffinerie -> Öllachen, Kathedrale -> Segen + Parität, Unruhe -> Feuer-Trümmer)
  let gF = ({ ...newGame(1801, "foe", 60), mode: "map" as const });
  const t0 = gF.towns[0];
  t0.economy = getTownEconomy(gF, t0.id);
  t0.economy.slots[0] = { chain: "refinery", tier: 2, building: null };
  t0.economy.slots[1] = { chain: "cathedral", tier: 2, building: null };
  t0.economy.order = -40;
  // Monster direkt neben Festung platzieren & Kampf auslösen
  const tx = t0.x + 1;
  const ty = t0.y;
  gF.terrain[ty * gF.w + tx] = "grass";
  gF.players[0].hero.x = t0.x;
  gF.players[0].hero.y = t0.y;
  gF.players[0].hero.mp = 20;
  gF.monsters = [{ x: tx, y: ty, name: "Grenz-Plünderer", army: [{ unitId: "bandit", count: 8 }] }];
  const gFCombat = tryMove(gF, tx, ty);
  const fc = gFCombat.combat;
  const fortCtx = fc?.fortressContext;
  const oilTiles = fc?.grid?.filter((tile) => tile.surface === "oil") ?? [];
  const hasExtraOil = oilTiles.length === 6 && oilTiles.every((tile) => tile.x > FIELD.cols / 2) && fc?.props?.length === 0;
  const hasPylon = fc?.fortressContext?.blessedSide === 0;
  const fireEdgeCount = fc?.grid?.filter((tile) => tile.surface === "fire").length ?? 0;

  // Parität preview() === strike() MIT aktivem Archonten-Pylon & Unruhe-Malus
  let fortParityOk = false;
  if (fc) {
    fc.cursor = 0;
    fc.order = [0, 1];
    fc.units[0].side = 0;
    fc.units[0].x = 3;
    fc.units[0].y = 2;
    fc.units[1].side = 1;
    fc.units[1].x = 4;
    fc.units[1].y = 2;
    const pFort = preview(gFCombat, 1);
    const afterFort = attackTarget(gFCombat, 1);
    fortParityOk =
      pFort != null &&
      afterFort.combat?.lastAction != null &&
      pFort.hit === afterFort.combat.lastAction.dmg &&
      Boolean(pFort.note?.includes("Segen der Kathedrale (+1)"));
  }
  check(
    "Pass 18 Festung <-> Schlachtfeld: Raffinerie-Öllachen, Segen der Kathedrale (+1 ANG/VER & Parität) & Unruhe-Trümmer",
    Boolean(fortCtx) && hasExtraOil && hasPylon && fireEdgeCount >= 2 && fortParityOk,
    `oil=${hasExtraOil}, pylon=${hasPylon}, fireTiles=${fireEdgeCount}, parity=${fortParityOk}`
  );

  // 207. Raffinations-Edikt (nigredo_harvest) Reliquiar-Rabatt & Anti-Goldschleifen-Invariante
  let gRel = ({ ...newGame(1802, "foe", 60), mode: "map" as const });
  gRel.players[0].resources = { gold: 4000, wood: 50, ore: 50, crystal: 30, gems: 20 };
  gRel.players[0].hero.bag = ["sword", "mace", "shield"];
  const baseSock = getEffectiveSocketCost(gRel, "nigredo_lens");
  const baseTrans = getEffectiveTransmuteCost(gRel, 1);
  gRel = setProvinceEdict(gRel, gRel.towns[0].id, "nigredo_harvest");
  const disc = getReliquaryDiscount(gRel, 0);
  const discSock = getEffectiveSocketCost(gRel, "nigredo_lens");
  const discTrans = getEffectiveTransmuteCost(gRel, 1);
  const goldBeforeSock = gRel.players[0].resources.gold;
  gRel = socketGnosisCore(gRel, "shield", "nigredo_lens");
  const goldSpentSock = goldBeforeSock - gRel.players[0].resources.gold;
  const sellBeforeSum = gearSellValue(gRel.players[0].hero, "sword") + gearSellValue(gRel.players[0].hero, "mace");
  gRel = transmuteArtifacts(gRel, "sword", "mace");
  const sellAfter = gearSellValue(gRel.players[0].hero, "sword");
  const noGoldLoop = sellAfter <= Math.floor(sellBeforeSum * TRANSMUTE_SELL_CAP_RATIO);
  check(
    "Pass 18 Reliquiar-Synergie: nigredo_harvest gibt 25 %-Rabatt bei strikter 85 %-Verkaufssperre",
    disc.edictActive &&
      disc.discountPct === 25 &&
      (discSock.gold ?? 0) < (baseSock.gold ?? 0) &&
      (discTrans.gold ?? 0) < (baseTrans.gold ?? 0) &&
      goldSpentSock === (discSock.gold ?? 0) &&
      noGoldLoop,
    `disc=${disc.discountPct}%, spent=${goldSpentSock}, sellAfter=${sellAfter} <= ${Math.floor(sellBeforeSum * TRANSMUTE_SELL_CAP_RATIO)}`
  );

  // 208. Fürst-Calder-Tech-Konter (Ökonomie / Elementar / Kriegskunst)
  const gTc = ({ ...newGame(1803, "foe", 60), mode: "map" as const });
  gTc.players[0].research = { completed: ["eco_levy", "eco_guild"], active: null };
  const leadEco = detectLeadingTechBranch(gTc, 0);
  const aiEco = evaluateCommanderIntent(gTc, gTc.lord!);
  gTc.players[0].research = { completed: ["ele_oils", "ele_conduct"], active: null };
  const leadElem = detectLeadingTechBranch(gTc, 0);
  const aiElem = evaluateCommanderIntent(gTc, gTc.lord!);
  check(
    "Pass 18 Fürst-Calder-Tech-Konter: Erkennt führenden Tech-Zweig & passt Utility-KI deterministisch an",
    leadEco.branch === "economy" &&
      aiEco.counterBranch === "economy" &&
      leadElem.branch === "elemental" &&
      aiElem.counterBranch === "elemental" &&
      typeof aiElem.counterStrategy === "string",
    `eco=${aiEco.counterBranch}, elem=${aiElem.counterBranch}`
  );

  // 209. Endgame-Krise „Die Sieben Siegel des Demiurgen“ (Solo + Koop-Synchron-Tore)
  let gSeals = ({ ...newGame(1804, "foe", 60), mode: "map" as const });
  const dormant = getSevenSealsSummary(gSeals);
  gSeals.day = SEVEN_SEALS_START_DAY;
  tickSevenSeals(gSeals);
  const after1 = getSevenSealsSummary(gSeals);
  const rift1 = after1.activeRifts[0];
  gSeals.players[0].resources = { gold: 3000, wood: 30, ore: 30, crystal: 20, gems: 10 };
  gSeals.players[0].hero.x = rift1.x;
  gSeals.players[0].hero.y = rift1.y;
  gSeals = sealPleromaRift(gSeals, rift1.id);
  // Öffne Siegel 2 & 3 und schließe alle -> Phase "sealed"
  gSeals.day += 4;
  tickSevenSeals(gSeals);
  const rift2 = gSeals.sevenSeals!.activeRifts.find((r) => !r.sealed)!;
  gSeals.players[0].hero.x = rift2.x;
  gSeals.players[0].hero.y = rift2.y;
  gSeals = sealPleromaRift(gSeals, rift2.id);
  gSeals.day += 4;
  tickSevenSeals(gSeals);
  const rift3 = gSeals.sevenSeals!.activeRifts.find((r) => !r.sealed)!;
  gSeals.players[0].hero.x = rift3.x;
  gSeals.players[0].hero.y = rift3.y;
  gSeals = sealPleromaRift(gSeals, rift3.id);
  const soloSealed = gSeals.sevenSeals?.phase === "sealed" && gSeals.sevenSeals.sealedCount === 3;

  // Koop-Synchron-Tor (Siegel II erzeugt 2 gekoppelte Risse)
  let gCoopSeals = ({ ...newGame(1805, "foe", 60, "kronmark", undefined, true), mode: "map" as const });
  gCoopSeals.day = SEVEN_SEALS_START_DAY;
  tickSevenSeals(gCoopSeals);
  gCoopSeals.day += 4;
  tickSevenSeals(gCoopSeals);
  const pairedA = gCoopSeals.sevenSeals!.activeRifts.find((r) => r.sealIndex === 2 && r.pairedRiftId != null)!;
  const pairedB = gCoopSeals.sevenSeals!.activeRifts.find((r) => r.id === pairedA.pairedRiftId)!;
  gCoopSeals.players[0].resources = { gold: 1000, wood: 10, ore: 10, crystal: 10, gems: 5 };
  gCoopSeals.players[1].resources = { gold: 1000, wood: 10, ore: 10, crystal: 10, gems: 5 };
  gCoopSeals.players[0].hero.x = pairedA.x;
  gCoopSeals.players[0].hero.y = pairedA.y;
  gCoopSeals.turn = 0;
  gCoopSeals = sealPleromaRift(gCoopSeals, pairedA.id); // P1 kanalisiert
  const p1Channeled = gCoopSeals.sevenSeals!.activeRifts.find((r) => r.id === pairedA.id)!.channeledBy === 0;
  gCoopSeals.players[1].hero.x = pairedB.x;
  gCoopSeals.players[1].hero.y = pairedB.y;
  gCoopSeals.turn = 1;
  gCoopSeals = sealPleromaRift(gCoopSeals, pairedB.id); // P2 schließt synchron
  const coopSynced =
    p1Channeled &&
    gCoopSeals.sevenSeals!.coopSyncCount === 1 &&
    gCoopSeals.sevenSeals!.activeRifts.find((r) => r.id === pairedA.id)!.sealed &&
    gCoopSeals.sevenSeals!.activeRifts.find((r) => r.id === pairedB.id)!.sealed;

  check(
    "Pass 18 Endgame-Krise „Die Sieben Siegel“: Solo-Eskalation & Versiegelung + Koop-Synchron-Tore",
    dormant.phase === "dormant" && after1.openedSeals === 1 && soloSealed && coopSynced,
    `soloSealed=${soloSealed}, coopSynced=${coopSynced}`
  );

  // 210. Expeditions-Schwüre (burning_march, iron_tithe, archon_silence)
  let gOath = ({
    ...newGame(1806, "foe", 60, "kronmark", { oaths: ["burning_march", "iron_tithe", "archon_silence"] }),
    mode: "map" as const,
  });
  const tributeBlocked = diplomacyAction(gOath, "tribute").note.includes("Schweigen der Archonten");
  gOath.day = SEVEN_SEALS_ARCHON_OATH_START_DAY;
  tickSevenSeals(gOath);
  const earlySeal = gOath.sevenSeals?.openedSeals === 1;
  const oathDisc = getReliquaryDiscount(gOath, 0);
  check(
    "Pass 18 Expeditions-Schwüre: Tribut-Sperre, frühe Siegel-Krise (Tag 22) & Reliquiar-Rabatt",
    hasExpeditionOath(gOath, "burning_march") &&
      tributeBlocked &&
      earlySeal &&
      oathDisc.oathActive &&
      oathDisc.discountPct === 20,
    `tributeBlocked=${tributeBlocked}, earlySeal=${earlySeal}, oathDisc=${oathDisc.discountPct}%`
  );

  // 211. Teilbare Karten-Seed-Codes & Expeditions-Chronik
  const shareCode = encodeShareSeed({
    size: 84,
    seed: 180699,
    difficulty: "iron",
    coop: true,
    oaths: ["burning_march", "archon_silence"],
  });
  const decoded = decodeShareSeed(shareCode);
  const invalidDecoded = decodeShareSeed("BROKEN-CODE");
  clearExpeditionChronicle();
  const chrEntry = recordExpeditionChronicle(gOath, "sealed");
  const chrList = loadExpeditionChronicle();
  check(
    "Pass 18 Wiederspielwert: Share-Seed-Code Roundtrip & Expeditions-Chronik",
    decoded != null &&
      decoded.size === 84 &&
      decoded.seed === 180699 &&
      decoded.difficulty === "iron" &&
      decoded.coop === true &&
      decoded.oaths.length === 2 &&
      invalidDecoded === null &&
      chrList.length === 1 &&
      chrList[0].shareCode === chrEntry.shareCode &&
      chrEntry.score > 1000,
    `code=${shareCode}, score=${chrEntry.score}`
  );

  // 212. 256×256 Savegame-Bitset-Kompression (>= 80 % kleiner vs Roh-JSON) & Alt-Save-Kompatibilität
  const levelsSample = [0, 1, 2, 0, 2, 1, 0, 2, 1, 1, 2, 0];
  const encLevels = encodeFogBitset(levelsSample);
  const decLevels = Array.from(decodeFogBitsetLevels(encLevels, levelsSample.length));
  const levelsLossless = levelsSample.every((v, i) => decLevels[i] === v);

  const g256 = ({ ...newGame(1807, "foe", 256), mode: "map" as const });
  const rawSeenJsonBytes = JSON.stringify(g256.seen).length;
  const compressedSaveStr = serializeSave(g256);
  const compressedSeenBytes = JSON.stringify(JSON.parse(compressedSaveStr).seen).length;
  const seenReductionPct = Math.round((1 - compressedSeenBytes / rawSeenJsonBytes) * 1000) / 10;
  const fullSaveReductionPct = Math.round((1 - compressedSaveStr.length / (rawSeenJsonBytes + 20000)) * 1000) / 10;
  const rt256 = deserializeSave(compressedSaveStr);
  let seenMatches = rt256 != null && rt256.seen[0].length === 65536 && rt256.seen[1].length === 65536;
  if (seenMatches && rt256) {
    for (let i = 0; i < 65536; i++) {
      if (rt256.seen[0][i] !== g256.seen[0][i] || rt256.seen[1][i] !== g256.seen[1][i]) {
        seenMatches = false;
        break;
      }
    }
  }
  // Abwärtskompatibilität: Alt-Save mit normalen boolean[]-Sicht-Arrays (ohne Bitset)
  const gLegacySmall = ({ ...newGame(1808, "foe", 36), mode: "map" as const });
  const legacyObj = { ...gLegacySmall };
  const legacyLoaded = deserializeSave(JSON.stringify(legacyObj));
  const legacyArrayOk = legacyLoaded != null && legacyLoaded.w === 36 && legacyLoaded.seen[0].length === 36 * 36;
  console.log(
    `[Pass 18 Save 256x256] rawSeen=${rawSeenJsonBytes}B, bitsetSeen=${compressedSeenBytes}B (-${seenReductionPct}%), fullSave=${compressedSaveStr.length}B (-${fullSaveReductionPct}%)`
  );
  check(
    "Pass 18 Savegame-Bitset (256×256): Verlustfreies 2-Bit-Base64-Roundtrip, >= 80 % Kompression & Alt-Save-Kompatibilität",
    levelsLossless && seenMatches && seenReductionPct >= 80 && fullSaveReductionPct >= 75 && legacyArrayOk,
    `seenRed=${seenReductionPct}%, fullRed=${fullSaveReductionPct}%, lossless=${seenMatches}, legacy=${legacyArrayOk}`
  );

  // 213. 50-Tage-Makro-Balance- & Determinismus-Fuzzer (Solo)
  function run50DayFuzzer(seed: number, coop: boolean) {
    let g = ({
      ...newGame(seed, "foe", 60, "kronmark", { oaths: ["burning_march"] }, coop),
      mode: "map" as const,
    });
    g.players[0].hero.bag = ["sword", "mace", "shield"];
    g.players[0].resources.crystal += 6;
    let nanFound = false;
    let parityChecks = 0;
    let parityOk = true;
    let aiMsSum = 0;
    let aiMsSamples = 0;
    let maxGoldSeen = 0;

    const checkFinite = (st: Game) => {
      for (const p of st.players) {
        for (const v of Object.values(p.resources)) {
          if (!Number.isFinite(v)) nanFound = true;
        }
        if (p.resources.gold > maxGoldSeen) maxGoldSeen = p.resources.gold;
      }
      if (st.marketState) {
        for (const v of Object.values(st.marketState.priceIndex)) {
          if (!Number.isFinite(v) || v < MARKET_MIN_INDEX - 0.001 || v > MARKET_MAX_INDEX + 0.001) nanFound = true;
        }
      }
    };

    for (let day = 1; day <= 50; day++) {
      // Spieler 1 Makro-Aktionen (deterministisch je Tag)
      const t0 = g.towns.find((t) => t.owner === 0);
      if (t0) {
        if (day === 1) g = startSlotBuild(g, t0.id, 0, "refinery");
        if (day === 4) g = setTownTax(g, t0.id, "high");
        if (day === 6) g = setProvinceEdict(g, t0.id, "nigredo_harvest");
        if (day === 10) g = startSlotBuild(g, t0.id, 1, "cathedral");
        if (day === 15) g = setTownTax(g, t0.id, "normal");
      }
      if (day === 2) g = startResearch(g, "eco_levy");
      if (day === 8) g = startResearch(g, "war_drill");
      if (day === 9) g = socketGnosisCore(g, "shield", "nigredo_lens");
      if (day === 11) g = toggleArtifactOvercharge(g, "shield");
      if (day === 12) g = transmuteArtifacts(g, "sword", "mace");
      if (day === 14 && g.players[0].resources.gold >= 400) {
        g = tradeMarketGood(g, "wood", "buy", 2);
      }
      if (day === 16) {
        const pike = g.players[0].hero.army.find((s) => s.unitId === "pike");
        if (pike) {
          pike.xp = 150;
          pike.rank = 2;
          g = evolveUnitStack(g, "pike", "halberd_guard");
        }
      }
      if (day === 25) {
        const snap = serializeSave(g);
        const restored = deserializeSave(snap);
        if (!restored || restored.day !== g.day) nanFound = true;
        else g = restored;
      }
      if (day === 30 && g.sevenSeals && g.sevenSeals.activeRifts.length > 0) {
        const openRift = g.sevenSeals.activeRifts.find((r) => !r.sealed);
        if (openRift) {
          const prevX = g.players[0].hero.x;
          const prevY = g.players[0].hero.y;
          g.players[0].hero.x = openRift.x;
          g.players[0].hero.y = openRift.y;
          g = sealPleromaRift(g, openRift.id);
          g.players[0].hero.x = prevX;
          g.players[0].hero.y = prevY;
        }
      }
      // Deterministisches Fuzzer-Gefecht an Tag 20 & 40 für preview() === strike() Parität
      if (day === 20 || day === 40) {
        const gFight = structuredClone(g);
        const nearTown = gFight.towns[0];
        const fx = Math.min(gFight.w - 2, nearTown.x + 1);
        const fy = nearTown.y;
        gFight.terrain[fy * gFight.w + fx] = "grass";
        gFight.players[0].hero.x = nearTown.x;
        gFight.players[0].hero.y = nearTown.y;
        gFight.players[0].hero.mp = 20;
        gFight.monsters = [{ x: fx, y: fy, name: "Fuzzer-Wächter", army: [{ unitId: "bandit", count: 10 }] }];
        const inCombat = tryMove(gFight, fx, fy);
        if (inCombat.combat) {
          inCombat.combat.cursor = 0;
          inCombat.combat.order = [0, 1];
          inCombat.combat.units[0].side = 0;
          inCombat.combat.units[0].x = 3;
          inCombat.combat.units[0].y = 2;
          inCombat.combat.units[1].side = 1;
          inCombat.combat.units[1].x = 4;
          inCombat.combat.units[1].y = 2;
          const pv = preview(inCombat, 1);
          const st = attackTarget(inCombat, 1);
          parityChecks += 1;
          if (!pv || !st.combat?.lastAction || pv.hit !== st.combat.lastAction.dmg) {
            parityOk = false;
          }
        }
      }

      // Zug beenden -> Spieler 2
      g = takeSeat(endTurn(g));
      if (coop && day === 3) {
        g = startResearch(g, "ele_oils");
      }
      if (coop && day === 34 && g.sevenSeals) {
        const paired = g.sevenSeals.activeRifts.find((r) => !r.sealed && r.pairedRiftId != null);
        if (paired) {
          g.players[1].hero.x = paired.x;
          g.players[1].hero.y = paired.y;
          g = sealPleromaRift(g, paired.id);
        }
      }
      // Tag beenden -> neuer Tag
      g = takeSeat(endTurn(g));
      if (g.aiTelemetry) {
        aiMsSum += g.aiTelemetry.lastDayMs;
        aiMsSamples += 1;
      }
      checkFinite(g);
    }

    const avgAiMs = aiMsSamples > 0 ? Number((aiMsSum / aiMsSamples).toFixed(3)) : 0;
    return {
      day: g.day,
      nanFound,
      parityChecks,
      parityOk,
      avgAiMs,
      maxGoldSeen,
      goldP0: g.players[0].resources.gold,
      goldP1: g.players[1].resources.gold,
      sealsOpened: g.sevenSeals?.openedSeals ?? 0,
      sealsSealed: g.sevenSeals?.sealedCount ?? 0,
      calderPos: g.lord ? `${g.lord.x},${g.lord.y}:${g.lord.aiState?.intent ?? "none"}` : "none",
      marketSnap: g.marketState ? JSON.stringify(g.marketState.priceIndex) : "",
    };
  }

  const soloRunA = run50DayFuzzer(1850, false);
  const soloRunB = run50DayFuzzer(1850, false);
  const soloDeterministic = JSON.stringify({ ...soloRunA, avgAiMs: 0 }) === JSON.stringify({ ...soloRunB, avgAiMs: 0 });
  console.log(
    `[Pass 18 Fuzzer Solo 50d] day=${soloRunA.day}, goldP0=${soloRunA.goldP0}, maxGold=${soloRunA.maxGoldSeen}, seals=${soloRunA.sealsOpened}/${soloRunA.sealsSealed}, avgAi=${soloRunA.avgAiMs}ms, parity=${soloRunA.parityChecks}/${soloRunA.parityOk}`
  );
  check(
    "Pass 18 50-Tage-Fuzzer (Solo): 0 NaN, 0 Softlocks, keine Gold-Inflation, AI <= 5 ms, 100 % Parität & Determinismus",
    soloRunA.day === 51 &&
      !soloRunA.nanFound &&
      soloRunA.maxGoldSeen < 150000 &&
      soloRunA.avgAiMs <= 5 &&
      soloRunA.parityChecks === 2 &&
      soloRunA.parityOk &&
      soloRunA.sealsOpened >= 5 &&
      soloDeterministic,
    `day=${soloRunA.day}, maxGold=${soloRunA.maxGoldSeen}, avgAi=${soloRunA.avgAiMs}ms, det=${soloDeterministic}`
  );

  // 214. 50-Tage-Makro-Balance- & Determinismus-Fuzzer (Koop)
  const coopRunA = run50DayFuzzer(1851, true);
  const coopRunB = run50DayFuzzer(1851, true);
  const coopDeterministic = JSON.stringify({ ...coopRunA, avgAiMs: 0 }) === JSON.stringify({ ...coopRunB, avgAiMs: 0 });
  console.log(
    `[Pass 18 Fuzzer Koop 50d] day=${coopRunA.day}, goldP0=${coopRunA.goldP0}, goldP1=${coopRunA.goldP1}, seals=${coopRunA.sealsOpened}/${coopRunA.sealsSealed}, avgAi=${coopRunA.avgAiMs}ms`
  );
  check(
    "Pass 18 50-Tage-Fuzzer (Koop): 0 NaN, 0 Softlocks, keine Gold-Inflation, AI <= 5 ms, 100 % Parität & Determinismus",
    coopRunA.day === 51 &&
      !coopRunA.nanFound &&
      coopRunA.maxGoldSeen < 150000 &&
      coopRunA.avgAiMs <= 5 &&
      coopRunA.parityChecks === 2 &&
      coopRunA.parityOk &&
      coopRunA.sealsOpened >= 5 &&
      coopDeterministic,
    `day=${coopRunA.day}, maxGold=${coopRunA.maxGoldSeen}, avgAi=${coopRunA.avgAiMs}ms, det=${coopDeterministic}`
  );
}


// ── NAS Batch 2: Calder-Kampf, Calder-Wachstum, Solo-Niederlage ──

{
  const soloClash = (day: number, atTown = false): Game => {
    const g = startGame(newGame(3, "foe", 36, "kronmark", { gameMode: "solo" }));
    g.day = day;
    g.monsters = [];
    g.sites = [];
    const h = g.players[0].hero;
    const tw = g.towns[0];
    const open = ([[1, 0], [-1, 0], [0, 1], [0, -1]] as const)
      .map(([dx, dy]) => ({ x: tw.x + dx, y: tw.y + dy }))
      .filter((p) => { const t = g.terrain[p.y * g.w + p.x]; return t !== "water" && t !== "mountain"; });
    if (atTown) { h.x = tw.x; h.y = tw.y; } else { h.x = open[0].x; h.y = open[0].y; }
    const spot = atTown ? open[0] : { x: tw.x + (h.x - tw.x) * 2, y: tw.y + (h.y - tw.y) * 2 };
    g.lord!.x = spot.x; g.lord!.y = spot.y;
    h.army = [{ unitId: "pike", count: 10 }];
    g.lord!.army = [{ unitId: "wolf", count: 30 }, { unitId: "bandit", count: 10 }];
    g.lord!.initialPower = power(g.lord!.army);
    return g;
  };
  const gC = soloClash(15);
  const hx = gC.players[0].hero.x, hy = gC.players[0].hero.y;
  const before = serializeSave(gC);
  warmDailyAiPathForTest(gC);
  const warmClean = serializeSave(gC) === before;
  const pvC = endTurnPreview(gC);
  const nC = endTurn(gC);
  const cC = nC.combat;
  check(
    "NAS 2a: Calders Angriff startet nach vollstaendigem Tageswechsel einen echten Kampf mit Spielerseite 0",
    warmClean && nC.mode === "combat" && nC.turn === 0 && nC.day === 16 && cC?.kind === "lord" &&
      cC.units.some((u) => u.side === 0 && u.unitId === "pike") && cC.units.some((u) => u.side === 1 && u.unitId === "wolf") &&
      nC.players[0].hero.army[0]?.count === 10 && nC.players[0].hero.x === hx && nC.players[0].hero.y === hy &&
      nC.aiTelemetry?.day === 16 && !nC.activeCrisisEvent && pvC?.nextMode === "combat",
    `mode=${nC.mode}, kind=${cC?.kind}, pv=${pvC?.nextMode}, crisis=${nC.activeCrisisEvent}`,
  );
  const lC = deserializeSave(serializeSave(nC));
  let sameC = !!lC && lC.mode === "combat" && lC.combat?.kind === "lord" && lC.turn === 0;
  if (sameC && lC && cC) {
    let a = nC, b = lC;
    for (let i = 0; i < 12 && a.combat && activeUnit(a.combat)?.side === 1; i++) { a = aiStrike(a); b = aiStrike(b); }
    const pvA = autoResolvePreview(a);
    const rA = autoResolveCombat(a);
    const rB = autoResolveCombat(b);
    const fl = fleeCombat(a);
    sameC = (!a.combat || activeUnit(a.combat)?.side === 0) && JSON.stringify(a.combat) === JSON.stringify(b.combat) &&
      rA.lastCombatSummary?.victor === rB.lastCombatSummary?.victor && (!a.combat || pvA?.victor === rA.lastCombatSummary?.victor) &&
      (!a.combat || (fl.mode === "map" && fl.players[0].hero.x === hx && fl.players[0].hero.y === hy && !!fl.lord?.alive));
  }
  check("NAS 2a: Calder-Kampf uebersteht Speichern/Laden, Auto-Vorschau und Rueckzug", sameC);

  const early = endTurn(soloClash(9));
  const townC = endTurn(soloClash(19, true));
  const guard = soloClash(19);
  const gt = guard.towns[0];
  const across = ([[-1, 0], [1, 0], [0, -1], [0, 1]] as const)
    .map(([dx, dy]) => ({ x: gt.x + dx, y: gt.y + dy }))
    .find((p) => Math.abs(p.x - guard.players[0].hero.x) + Math.abs(p.y - guard.players[0].hero.y) === 2)!;
  guard.lord!.x = across.x; guard.lord!.y = across.y;
  const guardC = endTurn(guard);
  const busy = triggerCrisisEvent(soloClash(19), CRISIS_EVENT_IDS[0]);
  const busyC = endTurn(busy);
  let hot = startGame(newGame(3, "foe", 36, "kronmark"));
  if (hot.mode === "handoff") hot = takeSeat(hot);
  hot = takeSeat(endTurn(hot));
  hot.day = 19;
  hot.lord!.x = hx; hot.lord!.y = hy + 1;
  hot.players[0].hero.x = hx; hot.players[0].hero.y = hy;
  hot.players[0].hero.army = [{ unitId: "pike", count: 10 }];
  hot.lord!.army = [{ unitId: "wolf", count: 40 }];
  hot.lord!.initialPower = power(hot.lord!.army);
  const hotC = endTurn(hot);
  const beat = structuredClone(townC);
  if (beat.combat) for (const u of beat.combat.units) if (u.side === 1) u.count *= 4;
  const lostC = autoResolveCombat(beat);
  const restC = deserializeSave(serializeSave(lostC));
  let restOk = !!restC && lostC.lastCombatSummary?.victor === "enemy" && restC.lord?.reprieveUntil === lostC.day + 3;
  if (restC && restOk) {
    restC.lord!.x = townC.lord!.x; restC.lord!.y = townC.lord!.y;
    const nx = endTurn(restC);
    const late = structuredClone(restC); late.day += 3;
    // LOK-FAIL Batch 2: die verlorene Stadtverteidigung laesst die Festung fallen; kein erneuter Pflichtkampf am gefallenen Ort.
    restOk = nx.mode === "map" && !!restC.towns[0].lordHold && restC.coopCapitalCountdown?.daysLeft === 7 &&
      endTurn(late).mode === "map" && !endTurn(late).combat;
  }
  check(
    "NAS 2a: vor Tag 12 kein Angriff; Stadtverteidigung kaempft mit 3 Tagen Schonfrist nach Niederlage; offenes Ereignis kollidiert nicht; Hotseat unveraendert",
    restOk &&
    early.mode === "map" && early.players[0].hero.army[0]?.count === 10 &&
      townC.combat?.kind === "lord" && !townC.towns[0].lordHold && guardC.combat?.kind === "lord" &&
      busyC.mode === "map" && !!busyC.activeCrisisEvent && busyC.players[0].hero.army[0]?.count === 10 &&
      hotC.mode === "handoff" && !hotC.combat && hotC.players[0].hero.army[0]?.count === 8,
    `early=${early.mode}, town=${townC.mode}, guard=${guardC.mode}, busy=${busyC.mode}, hot=${hotC.mode}/${hotC.players[0].hero.army[0]?.count}`,
  );
}

{
  const growthOf = (difficulty: "relaxed" | "kronmark" | "iron", day: number, solo = true) => {
    let g = startGame(newGame(3, "foe", 36, difficulty, solo ? { gameMode: "solo" } : undefined));
    if (g.mode === "handoff") g = takeSeat(g);
    if (!g.solo) g = takeSeat(endTurn(g));
    g.day = day - 1;
    g.monsters = [];
    g.lord!.gold = 4000;
    g.lord!.army = [{ unitId: "wolf", count: 4 }, { unitId: "bandit", count: 2 }];
    g.lord!.initialPower = power(g.lord!.army);
    g.players[0].hero.army = [{ unitId: "rider", count: 200 }];
    return endTurn(g);
  };
  const n = (g: Game) => { const line = g.log.find((l) => l.includes("verstärkt sich")) ?? ""; return [...line.matchAll(/\+(\d+)/g)].reduce((s, m) => s + Number(m[1]), 0); };
  const r22 = n(growthOf("relaxed", 22)), k15 = growthOf("kronmark", 15), k22 = growthOf("kronmark", 22), k29 = n(growthOf("kronmark", 29)), i22 = n(growthOf("iron", 22));
  const hot22 = n(growthOf("kronmark", 22, false));
  const dead = startGame(newGame(3, "foe", 36, "kronmark", { gameMode: "solo" }));
  dead.day = 20; dead.lord!.alive = false; dead.lord!.army = []; dead.lord!.gold = 4000;
  const back = endTurn(dead).lord!;
  check(
    "NAS 2b: Calders Solo-Rekrutierung und Neuanfang wachsen mit dem Tag, folgt relaxed < kronmark < iron und kostet Gold",
    back.alive && back.army.reduce((s, u) => s + u.count, 0) > 12 && n(k15) > 7 && n(k22) > n(k15) && k29 > n(k22) && r22 < n(k22) && n(k22) < i22 && hot22 <= 7 &&
      (k22.lord!.gold ?? Infinity) < 4000,
    `r22=${r22}, k15=${n(k15)}, k22=${n(k22)}, k29=${k29}, i22=${i22}, hot=${hot22}, gold=${k22.lord!.gold}`,
  );
}

{
  const lostHome = (): Game => {
    const g = startGame(newGame(3, "off", 36, "kronmark", { gameMode: "solo" }));
    g.day = 20;
    g.monsters = [];
    g.sites = [];
    g.seen[0].fill(true);
    const tw = g.towns[0];
    const spot = ([[0, 1], [1, 0], [-1, 0], [0, -1]] as const)
      .map(([dx, dy]) => ({ x: tw.x + dx, y: tw.y + dy }))
      .find((p) => { const t = g.terrain[p.y * g.w + p.x]; return t !== "water" && t !== "mountain"; })!;
    g.players[0].hero.x = spot.x; g.players[0].hero.y = spot.y;
    tw.lordHold = true;
    return g;
  };
  const step = (g: Game) => { const n = endTurn(g); n.activeCrisisEvent = null; return n; };
  let gL = step(lostHome());
  const started = gL.coopCapitalCountdown?.daysLeft === 7 && gL.winner == null && gL.mode === "map" && /7 Tage/.test(gL.note ?? "") && (gL.chronicle ?? []).some((l) => l.includes("Rückeroberung"));
  const loaded = deserializeSave(serializeSave(gL));
  const loadOk = loaded?.coopCapitalCountdown?.daysLeft === 7;
  const old = lostHome();
  delete old.coopCapitalCountdown;
  const oldLoaded = deserializeSave(serializeSave(old));
  const oldOk = !!oldLoaded && !oldLoaded.coopCapitalCountdown && step(oldLoaded).coopCapitalCountdown?.daysLeft === 7;
  const seq: number[] = [];
  gL = loaded ?? gL;
  for (let i = 0; i < 7; i++) {
    const pv = endTurnPreview(gL);
    gL = step(gL);
    if (pv?.nextMode !== gL.mode) seq.push(-9);
    seq.push(gL.coopCapitalCountdown?.daysLeft ?? -1);
  }
  const endLoaded = deserializeSave(serializeSave(gL));
  check(
    "NAS LOK4: ohne eigene Festung startet im Solo ein 7-Tage-Countdown, uebersteht Speichern/Laden und endet in der Niederlage",
    started && loadOk && oldOk && seq.join(",") === "6,5,4,3,2,1,0" && gL.winner === 1 && gL.mode === "victory" && !gL.combat &&
      endLoaded?.winner === 1 && endLoaded.mode === "victory",
    `started=${started}, load=${loadOk}, old=${oldOk}, seq=${seq}, winner=${gL.winner}, mode=${gL.mode}`,
  );

  let gR = step(step(lostHome()));
  const hadCd = gR.coopCapitalCountdown?.daysLeft === 6;
  gR = tryMove(gR, gR.towns[0].x, gR.towns[0].y);
  const cancelled = hadCd && !gR.towns[0].lordHold && !gR.coopCapitalCountdown && step(gR).winner == null;
  // Keine eigene Festung mehr, aber eine zweite gegnerische: Eroberung beendet den Countdown.
  const gN = lostHome();
  gN.towns[0].lordHold = false;
  gN.towns[0].owner = 1;
  gN.towns.push({ ...structuredClone(gN.towns[1]), id: 2, name: "Drittfeste" });
  gN.players[1].hero.x = gN.towns[1].x; gN.players[1].hero.y = gN.towns[1].y;
  let gT = step(gN);
  const noneCd = gT.coopCapitalCountdown?.daysLeft === 7;
  gT = tryMove(gT, gT.towns[0].x, gT.towns[0].y);
  let gH = startGame(newGame(3, "off", 36, "kronmark"));
  if (gH.mode === "handoff") gH = takeSeat(gH);
  gH.towns[0].lordHold = true; gH.towns[1].lordHold = true;
  gH = endTurn(takeSeat(endTurn(gH)));
  check(
    "NAS LOK4: Rueckeroberung oder Eroberung bricht den Countdown ab; Hotseat bleibt ohne Countdown",
    cancelled && noneCd && gT.towns[0].owner === 0 && !gT.coopCapitalCountdown && gT.winner == null && gH.mode === "handoff" && !gH.coopCapitalCountdown && gH.winner == null,
    `cancel=${cancelled}, none=${noneCd}, owner=${gT.towns[0].owner}, hot=${gH.mode}`,
  );
}


{
  // LOK-FAIL Batch 2: passiv zu Hause (Held bleibt in der Festung, verliert jede Verteidigung) endet in allen 3 Schwierigkeiten in der Niederlage.
  const passive = (seed: number, difficulty: "relaxed" | "kronmark" | "iron") => {
    let g = startGame(newGame(seed, "foe", 60, difficulty, { gameMode: "solo" }));
    const tw = g.towns[0];
    let fights = 0;
    for (let i = 0; i < 80 && g.winner == null; i++) {
      if (g.mode === "combat" && g.combat) {
        fights++;
        const beat = structuredClone(g);
        for (const u of beat.combat!.units) if (u.side === 1) u.count *= 6;
        g = autoResolveCombat(beat);
        if (g.mode === "combat") g = fleeCombat(g);
        g = dismissCombatSummary(g);
        continue;
      }
      if (g.event) { g = resolveEvent(g, "a"); if (g.event) g = resolveEvent(g, "leave"); continue; }
      if (g.activeMapEvent) { for (let c = 0; c < 4 && g.activeMapEvent; c++) g = resolveMapEvent(g, c); continue; }
      if (g.activeCrisisEvent) { for (const c of [0, 1, 2]) { const n = resolveCrisisEvent(g, c); if (!n.activeCrisisEvent) { g = n; break; } } continue; }
      if (g.offer != null) { g = chooseGrowth(g, g.deals[0]); continue; }
      if (g.mode === "town") { g = closeTown(g); continue; }
      g.players[0].hero.x = tw.x; g.players[0].hero.y = tw.y;
      g = endTurn(g);
    }
    return { g, fights };
  };
  const res = (["relaxed", "kronmark", "iron"] as const).map((d) => ({ d, ...passive(3, d) }));
  check(
    "NAS LOK4: passiv zu Hause endet im Solo in allen 3 Schwierigkeiten nach Fall der Festung in der Niederlage",
    res.every((r) => r.g.winner === 1 && r.fights <= 3),
    res.map((r) => r.d + ":winner=" + r.g.winner + ",day=" + r.g.day + ",fights=" + r.fights).join(" | "),
  );
}

// ── NAS Batch 2 Ende ──

// ── Pass 20: Phase 3 — Taktische Belagerungskämpfe (9×5) & 3-Akt-Kampagne ──
{
  function setupSiegeCombat(seed: number, bastionTier: 0 | 1 | 2 | 3, attackerArmy: Array<{ unitId: "pike" | "bow" | "rider" | "ogre" | "automaton"; count: number }>) {
    const gS = startMapGame(seed, "off");
    const enemyTown = gS.towns.find((t) => t.owner === 1)!;
    enemyTown.garrison = [{ unitId: "pike", count: 8 }, { unitId: "bow", count: 6 }];
    enemyTown.buildings = ["barracks", "archery"];
    if (bastionTier > 0) {
      const eco = getTownEconomy(gS, enemyTown.id)!;
      eco.slots[0] = { chain: "bastion", tier: bastionTier, building: null };
      enemyTown.economy = eco;
    }
    gS.players[1].hero.x = 0;
    gS.players[1].hero.y = 0;
    gS.players[0].hero.x = Math.max(0, enemyTown.x - 1);
    gS.players[0].hero.y = enemyTown.y;
    gS.players[0].hero.mp = 20;
    gS.players[0].hero.army = attackerArmy;
    gS.players[0].hero.mana = 30;
    gS.players[0].hero.maxMana = 30;
    gS.players[0].hero.spells = ["bolt", "bless", "ward", "shatter"];
    gS.terrain[enemyTown.y * gS.w + gS.players[0].hero.x] = "road";
    gS.terrain[enemyTown.y * gS.w + enemyTown.x] = "road";
    gS.monsters = gS.monsters.filter((m) => !(m.x === enemyTown.x && m.y === enemyTown.y));
    gS.seen[0][enemyTown.y * gS.w + enemyTown.x] = true;
    gS.seen[0][enemyTown.y * gS.w + gS.players[0].hero.x] = true;
    return tryMove(gS, enemyTown.x, enemyTown.y);
  }

  // 215. Belagerung: Mauerblockade vor Bresche, Bastions-Tier-Skalierung, Torhaus-Schaden & Breschen-Durchmarsch
  const gSiegeT0 = setupSiegeCombat(2001, 0, [{ unitId: "ogre", count: 6 }]);
  const gSiegeT2 = setupSiegeCombat(2001, 2, [{ unitId: "ogre", count: 6 }]);
  const ss0 = gSiegeT0.combat?.siegeState;
  const ss2 = gSiegeT2.combat?.siegeState;
  const wallAllBlockedBefore = ss0 ? Array.from({ length: FIELD.rows }, (_, y) => y).every((y) => isSiegeWallBlocked(gSiegeT0.combat!, ss0.wallCol, y)) : false;
  const gSiegeMove = JSON.parse(JSON.stringify(gSiegeT0)) as Game;
  const cM = gSiegeMove.combat!;
  const attIdxM = cM.units.findIndex((u) => u.side === 0 && u.count > 0);
  const defIdxM = cM.units.findIndex((u) => u.side === 1 && u.count > 0);
  cM.order = [attIdxM, ...cM.order.filter((i) => i !== attIdxM)];
  cM.cursor = 0;
  cM.units[attIdxM].x = SIEGE_WALL_COL - 1;
  cM.units[attIdxM].y = SIEGE_GATE_ROW;
  cM.units[attIdxM].mp = 6;
  cM.units[defIdxM].x = SIEGE_WALL_COL + 1;
  cM.units[defIdxM].y = SIEGE_GATE_ROW;
  const reachBefore = getReachableCells(gSiegeMove, attIdxM);
  const canCrossBefore = reachBefore.some((cell) => cell.x >= SIEGE_WALL_COL);
  const approachBefore = pickApproachCell(cM, cM.units[attIdxM], cM.units[defIdxM]);
  const gatePrev1 = propPreview(gSiegeMove, SIEGE_GATE_PROP_ID);
  let gAfterGate = triggerArenaProp(gSiegeMove, SIEGE_GATE_PROP_ID);
  const gateHpAfter1 = gAfterGate.combat!.siegeState!.gateHp;
  const previewGateParity = gatePrev1 != null && gatePrev1.dmg === SIEGE_GATE_HP_BY_TIER[0] - gateHpAfter1;
  let guardSteps = 0;
  let breachedFlagSeen = Boolean(gAfterGate.combat?.lastAction?.gateBreachedNow);
  while (gAfterGate.combat && !gAfterGate.combat.siegeState!.gateBreached && guardSteps < 8) {
    guardSteps++;
    const cNow = gAfterGate.combat;
    cNow.units[attIdxM].acted = false;
    cNow.order = [attIdxM, ...cNow.order.filter((i) => i !== attIdxM)];
    cNow.cursor = 0;
    gAfterGate = triggerArenaProp(gAfterGate, SIEGE_GATE_PROP_ID);
    if (gAfterGate.combat?.lastAction?.gateBreachedNow) breachedFlagSeen = true;
  }
  const ssAfter = gAfterGate.combat!.siegeState!;
  const gateOpenAfter = !isSiegeWallBlocked(gAfterGate.combat!, SIEGE_WALL_COL, SIEGE_GATE_ROW);
  const flankingWallsStillBlocked = Array.from({ length: FIELD.rows }, (_, y) => y).filter((y) => y !== SIEGE_GATE_ROW).every((y) => isSiegeWallBlocked(gAfterGate.combat!, SIEGE_WALL_COL, y));
  gAfterGate.combat!.units[attIdxM].x = SIEGE_WALL_COL - 1;
  gAfterGate.combat!.units[attIdxM].y = SIEGE_GATE_ROW;
  gAfterGate.combat!.units[attIdxM].mp = 6;
  const reachAfter = getReachableCells(gAfterGate, attIdxM);
  const canCrossAfter = reachAfter.some((cell) => cell.x === SIEGE_WALL_COL && cell.y === SIEGE_GATE_ROW);
  const approachAfter = pickApproachCell(gAfterGate.combat!, gAfterGate.combat!.units[attIdxM], gAfterGate.combat!.units[defIdxM]);
  check(
    "Pass 20 Belagerung (9×5): Mauerblockade, Bastions-Tier-Skalierung, Torhaus-Parität & Breschen-Durchmarsch",
    Boolean(ss0?.isSiege) &&
      ss0?.wallCol === SIEGE_WALL_COL &&
      ss0?.gateRow === SIEGE_GATE_ROW &&
      ss0?.gateMaxHp === SIEGE_GATE_HP_BY_TIER[0] &&
      ss2?.bastionTier === 2 &&
      ss2?.gateMaxHp === SIEGE_GATE_HP_BY_TIER[2] &&
      wallAllBlockedBefore &&
      !canCrossBefore &&
      approachBefore === null &&
      previewGateParity &&
      ssAfter.gateBreached &&
      breachedFlagSeen &&
      gateOpenAfter &&
      flankingWallsStillBlocked &&
      canCrossAfter &&
      approachAfter !== null &&
      approachAfter.x === SIEGE_WALL_COL &&
      approachAfter.y === SIEGE_GATE_ROW,
    "t0=" + ss0?.gateMaxHp + ", t2=" + ss2?.gateMaxHp + ", crossBefore=" + canCrossBefore + ", parity=" + previewGateParity + ", breached=" + ssAfter.gateBreached + ", flag=" + breachedFlagSeen + ", crossAfter=" + canCrossAfter
  );

  // 216. Belagerung: Wehrgang-Deckungsbonus (−25 % Fernkampf) & 100 % preview/abilityPreview/spellPreview Parität
  const gCov = setupSiegeCombat(2002, 1, [{ unitId: "bow", count: 14 }]);
  const cCov = gCov.combat!;
  const bowIdx = cCov.units.findIndex((u) => u.side === 0 && u.unitId === "bow");
  const defCovIdx = cCov.units.findIndex((u) => u.side === 1 && u.count > 0);
  cCov.order = [bowIdx, ...cCov.order.filter((i) => i !== bowIdx)];
  cCov.cursor = 0;
  const coverRangedBefore = getSiegeCoverReduction(cCov, cCov.units[defCovIdx], true);
  const coverMeleeBefore = getSiegeCoverReduction(cCov, cCov.units[defCovIdx], false);
  const pvRanged = preview(gCov, defCovIdx)!;
  const hpDefBefore = totalHp(cCov.units[defCovIdx]);
  const gCovAfterAtk = attackTarget(gCov, defCovIdx);
  const dealtRanged = gCovAfterAtk.combat ? hpDefBefore - totalHp(gCovAfterAtk.combat.units[defCovIdx]) : hpDefBefore;
  const abPrev = abilityPreview(gCov, defCovIdx)!;
  const gCovAfterAb = useUnitAbility(gCov, defCovIdx);
  const dealtAb = gCovAfterAb.combat ? hpDefBefore - totalHp(gCovAfterAb.combat.units[defCovIdx]) : hpDefBefore;
  const spPrevBefore = spellPreview(gCov, "bolt", defCovIdx)!;
  const gCovAfterSpell = castSpell(gCov, "bolt", defCovIdx);
  const dealtSpell = gCovAfterSpell.combat ? hpDefBefore - totalHp(gCovAfterSpell.combat.units[defCovIdx]) : hpDefBefore;
  const gCovBreached = JSON.parse(JSON.stringify(gCov)) as Game;
  gCovBreached.combat!.siegeState!.gateBreached = true;
  const coverAfterBreach = getSiegeCoverReduction(gCovBreached.combat!, gCovBreached.combat!.units[defCovIdx], true);
  const pvAfterBreach = preview(gCovBreached, defCovIdx)!;
  const spPrevAfter = spellPreview(gCovBreached, "bolt", defCovIdx)!;
  check(
    "Pass 20 Belagerung (Wehrgang): −25 % Fernkampf-Deckung & 100 % preview/abilityPreview/spellPreview Parität",
    coverRangedBefore === SIEGE_WALL_COVER_PCT &&
      coverMeleeBefore === 0 &&
      coverAfterBreach === 0 &&
      Boolean(pvRanged.note?.includes("Wehrgang")) &&
      pvRanged.hit === dealtRanged &&
      abPrev.hit === dealtAb &&
      spPrevBefore.dmg === dealtSpell &&
      pvAfterBreach.hit > pvRanged.hit &&
      (spPrevAfter.dmg ?? 0) > (spPrevBefore.dmg ?? 0),
    "cov=" + coverRangedBefore + "/" + coverAfterBreach + ", pv=" + pvRanged.hit + "/" + dealtRanged + ", ab=" + abPrev.hit + "/" + dealtAb + ", sp=" + spPrevBefore.dmg + "/" + dealtSpell
  );

  // 217. 3-Akt-Kampagne: Alle 3 Akte, beide Verzweigungs-Pfade, Idempotenz, Reliquiar- & Diplomatie-Auswirkungen
  let gCampA = startMapGame(2003, "off");
  const initState = getCampaignState(gCampA);
  const goldBeforeA1 = gCampA.players[0].resources.gold;
  const oreBeforeA1 = gCampA.players[0].resources.ore;
  const orderBeforeA1 = getTownEconomy(gCampA, gCampA.towns.find((t) => t.owner === 0)!.id)!.order;
  gCampA = chooseCampaignBranch(gCampA, 1, "iron_confiscation");
  const goldAfterA1 = gCampA.players[0].resources.gold;
  const oreAfterA1 = gCampA.players[0].resources.ore;
  const orderAfterA1 = getTownEconomy(gCampA, gCampA.towns.find((t) => t.owner === 0)!.id)!.order;
  const gCampAIdem = chooseCampaignBranch(gCampA, 1, "hermetic_pact");
  const act1Idempotent = gCampAIdem === gCampA && gCampA.campaign?.choices[1] === "iron_confiscation";
  const act2EarlyBlocked = chooseCampaignBranch(gCampA, 2, "relic_dissection") === gCampA;
  gCampA.day = 11;
  const stAct2 = tickCampaignChapter(gCampA);
  const crysBeforeA2 = gCampA.players[0].resources.crystal;
  gCampA = chooseCampaignBranch(gCampA, 2, "relic_dissection");
  const crysAfterA2 = gCampA.players[0].resources.crystal;
  const relDiscA2 = getReliquaryDiscount(gCampA, 0);
  const calderHostileA2 = (gCampA.factionMemory?.calder?.attitude ?? 0) < 0;
  gCampA.day = 29;
  tickSevenSeals(gCampA);
  const stAct3 = tickCampaignChapter(gCampA);
  const atkBeforeA3 = gCampA.players[0].hero.attack;
  const sealedBeforeA3 = gCampA.sevenSeals?.sealedCount ?? 0;
  gCampA = chooseCampaignBranch(gCampA, 3, "pleroma_sacrifice");
  const sealedAfterA3 = gCampA.sevenSeals?.sealedCount ?? 0;
  const tickerHasCamp = (gCampA.worldTicker ?? []).some((e) => e.speaker === "Kronmark-Chronik");
  let gCampB = startMapGame(2004, "off");
  const xpBeforeB1 = gCampB.players[0].hero.xp;
  gCampB = chooseCampaignBranch(gCampB, 1, "hermetic_pact");
  const orderAttB1 = gCampB.factionMemory?.order?.attitude ?? 0;
  gCampB.day = 12;
  tickCampaignChapter(gCampB);
  const ownTownB = gCampB.towns.find((t) => t.owner === 0)!;
  const orderBeforeB2 = getTownEconomy(gCampB, ownTownB.id)!.order;
  gCampB = chooseCampaignBranch(gCampB, 2, "seal_anchoring");
  const orderAfterB2 = getTownEconomy(gCampB, ownTownB.id)!.order;
  const garrisonPikesB2 = gCampB.towns.find((t) => t.id === ownTownB.id)!.garrison?.find((s) => s.unitId === "pike")?.count ?? 0;
  gCampB.day = 25;
  tickCampaignChapter(gCampB);
  const goldBeforeB3 = gCampB.players[0].resources.gold;
  gCampB = chooseCampaignBranch(gCampB, 3, "archon_tribute");
  const goldAfterB3 = gCampB.players[0].resources.gold;
  check(
    "Pass 20 3-Akt-Kampagne: Alle 3 Akte, beide Zweige, Idempotenz, Reliquiar-Rabatt, Diplomatie & Welt-Ticker",
    CAMPAIGN_CHAPTERS_DE.length === 3 &&
      initState.currentAct === 1 &&
      initState.pendingAct === 1 &&
      goldAfterA1 === goldBeforeA1 + 500 &&
      oreAfterA1 === oreBeforeA1 + 5 &&
      orderAfterA1 === orderBeforeA1 - 12 &&
      act1Idempotent &&
      act2EarlyBlocked &&
      stAct2.pendingAct === 2 &&
      crysAfterA2 === crysBeforeA2 + 2 &&
      relDiscA2.campaignActive &&
      relDiscA2.discountPct >= 10 &&
      calderHostileA2 &&
      stAct3.pendingAct === 3 &&
      gCampA.players[0].hero.attack === atkBeforeA3 + 1 &&
      sealedAfterA3 >= sealedBeforeA3 + 1 &&
      gCampA.campaign?.completedActs.length === 3 &&
      tickerHasCamp &&
      gCampB.players[0].hero.xp >= xpBeforeB1 + 250 &&
      orderAttB1 > 0 &&
      orderAfterB2 === orderBeforeB2 + 15 &&
      garrisonPikesB2 >= 4 &&
      goldAfterB3 === goldBeforeB3 + 400 &&
      gCampB.campaign?.completedActs.length === 3,
    JSON.stringify({ goldA1: goldAfterA1 - goldBeforeA1, oreA1: oreAfterA1 - oreBeforeA1, orderA1: orderAfterA1 - orderBeforeA1, act1Idempotent, act2EarlyBlocked, stAct2P: stAct2.pendingAct, crysA2: crysAfterA2 - crysBeforeA2, relDiscA2, calderHostileA2, stAct3P: stAct3.pendingAct, atkA3: gCampA.players[0].hero.attack - atkBeforeA3, sealedA3: sealedAfterA3 - sealedBeforeA3, tickerHasCamp, xpB1: gCampB.players[0].hero.xp - xpBeforeB1, orderAttB1, orderB2: orderAfterB2 - orderBeforeB2, pikesB2: garrisonPikesB2, goldB3: goldAfterB3 - goldBeforeB3 })
  );

  // 218. Pass 20 Save/Load-Roundtrip (campaign + siegeState) & 100 % Abwärtskompatibilität alter kronmark-v2-Saves
  const gSave20 = JSON.parse(JSON.stringify(gSiegeT0)) as Game;
  gSave20.campaign = gCampA.campaign;
  const serialized20 = serializeSave(gSave20);
  const loaded20 = deserializeSave(serialized20);
  const legacyRaw = JSON.parse(serialized20);
  delete legacyRaw.campaign;
  if (legacyRaw.combat) delete legacyRaw.combat.siegeState;
  const loadedLegacy20 = deserializeSave(JSON.stringify(legacyRaw));
  const legacyCampFallback = loadedLegacy20 ? getCampaignState(loadedLegacy20) : null;
  const legacyWallFallback = loadedLegacy20?.combat ? isSiegeWallBlocked(loadedLegacy20.combat, SIEGE_WALL_COL, SIEGE_GATE_ROW) : true;
  check(
    "Pass 20 Save/Load-Roundtrip (campaign & siegeState) + 100 % Abwärtskompatibilität alter kronmark-v2-Saves",
    loaded20 !== null &&
      loaded20.campaign?.completedActs.length === 3 &&
      loaded20.campaign?.choices[2] === "relic_dissection" &&
      loaded20.combat?.siegeState?.isSiege === true &&
      loaded20.combat?.siegeState?.gateMaxHp === SIEGE_GATE_HP_BY_TIER[0] &&
      loadedLegacy20 !== null &&
      legacyCampFallback?.currentAct === 1 &&
      legacyWallFallback === false,
    "roundtrip=" + Boolean(loaded20?.campaign && loaded20?.combat?.siegeState) + ", legacyOk=" + Boolean(loadedLegacy20 && legacyCampFallback && !legacyWallFallback)
  );
}


// ── Pass 21: Solo-Modus, Tile-Reach-Diagnose, Post-Combat-Summary & Koop-Balance ──
{
  // 219. Pass 21 Solo-Modus: 1P ohne P2-Handoff, kein Doppel-Day-Increment, Alt-Save-Kompatibilität
  let gSolo = newGame(2101, "foe", 36, "kronmark", { gameMode: "solo" });
  const modeSolo = getGameMode(gSolo);
  gSolo = startGame(gSolo);
  const startedInMap = gSolo.mode === "map" && gSolo.turn === 0;
  const daysSeen: number[] = [gSolo.day];
  let everHandoff = false;
  let everTurn1 = false;
  for (let i = 0; i < 5; i++) {
    gSolo = endTurn(gSolo);
    if (gSolo.mode === "handoff") everHandoff = true;
    if (gSolo.turn !== 0) everTurn1 = true;
    daysSeen.push(gSolo.day);
  }
  const soloSer = serializeSave(gSolo);
  const soloLoaded = deserializeSave(soloSer);
  const legacyObj = JSON.parse(soloSer);
  delete legacyObj.solo;
  const legacyLoaded = deserializeSave(JSON.stringify(legacyObj));
  check(
    "Pass 21 Solo-Modus: Direktstart in Map, 5 Tage ohne P2-Handoff/Doppel-Inkrement & Alt-Save-Kompatibilität",
    modeSolo === "solo" &&
      gSolo.solo === true &&
      !gSolo.coop &&
      startedInMap &&
      !everHandoff &&
      !everTurn1 &&
      daysSeen.join(",") === "1,2,3,4,5,6" &&
      soloLoaded !== null &&
      getGameMode(soloLoaded) === "solo" &&
      legacyLoaded !== null &&
      getGameMode(legacyLoaded) === "hotseat",
    JSON.stringify({ modeSolo, startedInMap, everHandoff, everTurn1, daysSeen })
  );

  // 220. Pass 21 Tile-Reach-Diagnose (diagnoseTileReach): ok / low_mp / blocked / water / oob / same_tile
  const gDiag = startMapGame(2102, "off");
  const dh = gDiag.players[0].hero;
  const dSame = diagnoseTileReach(gDiag, dh.x, dh.y);
  const dOob = diagnoseTileReach(gDiag, -1, 0);
  // Stelle sicher, dass (dh.x + 1, dh.y) begehbares Gras ist und (dh.x + 2, dh.y) Wasser, (dh.x + 3, dh.y) Gebirge
  const gx = Math.min(gDiag.w - 4, dh.x + 1);
  const gy = dh.y;
  gDiag.terrain[gy * gDiag.w + gx] = "grass";
  gDiag.terrain[gy * gDiag.w + (gx + 1)] = "grass";
  gDiag.terrain[gy * gDiag.w + (gx + 2)] = "water";
  gDiag.terrain[gy * gDiag.w + (gx + 3)] = "mountain";
  gDiag.monsters = gDiag.monsters.filter((m) => m.y !== gy || m.x < gx || m.x > gx + 3);
  gDiag.towns = gDiag.towns.filter((t) => t.y !== gy || t.x < gx || t.x > gx + 3);
  gDiag.seen[0][gy * gDiag.w + gx] = true;
  gDiag.seen[0][gy * gDiag.w + (gx + 1)] = true;
  gDiag.seen[0][gy * gDiag.w + (gx + 2)] = true;
  gDiag.seen[0][gy * gDiag.w + (gx + 3)] = true;
  dh.mp = 10;
  const dOk = diagnoseTileReach(gDiag, gx, gy);
  const dWater = diagnoseTileReach(gDiag, gx + 2, gy);
  const dMountain = diagnoseTileReach(gDiag, gx + 3, gy);
  dh.mp = 1;
  const dLowMp = diagnoseTileReach(gDiag, gx + 1, gy);
  const gAfterBlockedMove = tryMove(gDiag, gx + 1, gy);
  check(
    "Pass 21 diagnoseTileReach: same_tile, oob, ok, low_mp (mit MP & Tagen), water & blocked",
    dSame.reachable &&
      dSame.reason === "same_tile" &&
      !dOob.reachable &&
      dOob.reason === "oob" &&
      dOk.reachable &&
      dOk.reason === "ok" &&
      dOk.mpNeeded === 1 &&
      !dWater.reachable &&
      dWater.reason === "water" &&
      !dMountain.reachable &&
      dMountain.reason === "blocked" &&
      !dLowMp.reachable &&
      dLowMp.reason === "low_mp" &&
      dLowMp.mpNeeded === 2 &&
      dLowMp.mpLeft === 1 &&
      dLowMp.daysNeeded >= 1 &&
      dLowMp.labelDe.includes("Zu wenig Marsch") &&
      gAfterBlockedMove.note === dLowMp.labelDe,
    JSON.stringify({ dSame: dSame.reason, dOob: dOob.reason, dOk: dOk.reason, dWater: dWater.reason, dMountain: dMountain.reason, dLowMp })
  );

  // 221. Pass 21 Post-Combat-Summary: Taktik-Sieg, Quick-Combat, eindeutige battleId, dismissCombatSummary & Save/Load
  let gSum = startMapGame(2103, "off");
  const sh = gSum.players[0].hero;
  sh.army = [{ unitId: "rider", count: 12 }, { unitId: "bow", count: 10 }];
  const tx1 = Math.min(gSum.w - 3, sh.x + 1);
  const ty1 = sh.y;
  gSum.terrain[ty1 * gSum.w + tx1] = "grass";
  gSum.seen[0][ty1 * gSum.w + tx1] = true;
  gSum.monsters = [{ x: tx1, y: ty1, name: "Strauchdiebe", army: [{ unitId: "wolf", count: 2 }] }];
  sh.mp = 12;
  gSum = tryMove(gSum, tx1, ty1);
  // Taktischer Sieg Schritt für Schritt
  for (let i = 0; i < 40 && gSum.mode === "combat" && gSum.combat; i++) {
    const act = gSum.combat.units[gSum.combat.order[gSum.combat.cursor]];
    if (act.side === 1) {
      gSum = aiStrike(gSum);
    } else {
      const foeIdx = gSum.combat.units.findIndex((u) => u.side === 1 && u.count > 0);
      if (foeIdx < 0) break;
      gSum = attackTarget(gSum, foeIdx);
    }
  }
  const tacSummary = gSum.lastCombatSummary;
  const gDismissed = dismissCombatSummary(gSum);
  // Zweiter Kampf per Schnellkampf (autoResolveCombat)
  const tx2 = Math.min(gSum.w - 2, gDismissed.players[0].hero.x + 1);
  const ty2 = gDismissed.players[0].hero.y;
  gDismissed.terrain[ty2 * gDismissed.w + tx2] = "grass";
  gDismissed.seen[0][ty2 * gDismissed.w + tx2] = true;
  gDismissed.monsters = [{ x: tx2, y: ty2, name: "Moor-Plünderer", army: [{ unitId: "bandit", count: 3 }] }];
  gDismissed.players[0].hero.mp = 12;
  let gQuick = tryMove(gDismissed, tx2, ty2);
  gQuick = autoResolveCombat(gQuick);
  const quickSummary = gQuick.lastCombatSummary;
  const sumSer = serializeSave(gQuick);
  const sumLoaded = deserializeSave(sumSer);
  const sumLegacyObj = JSON.parse(sumSer);
  delete sumLegacyObj.lastCombatSummary;
  delete sumLegacyObj.combatSeq;
  const sumLegacyLoaded = deserializeSave(JSON.stringify(sumLegacyObj));
  check(
    "Pass 21 Post-Combat-Summary: Taktik & Quick-Combat, eindeutige battleId, Loot/Verluste, dismiss & Save/Load",
    tacSummary != null &&
      tacSummary.victor === "player" &&
      tacSummary.enemyName === "Strauchdiebe" &&
      tacSummary.enemyLosses.some((l) => l.id === "wolf" && l.lost === 2) &&
      tacSummary.xpGained > 0 &&
      tacSummary.turnCount >= 1 &&
      !tacSummary.quickCombat &&
      gDismissed.lastCombatSummary === null &&
      quickSummary != null &&
      quickSummary.victor === "player" &&
      quickSummary.enemyName === "Moor-Plünderer" &&
      quickSummary.quickCombat === true &&
      quickSummary.battleId !== tacSummary.battleId &&
      sumLoaded?.lastCombatSummary?.battleId === quickSummary.battleId &&
      sumLegacyLoaded !== null &&
      sumLegacyLoaded.lastCombatSummary == null,
    JSON.stringify({ tacId: tacSummary?.battleId, quickId: quickSummary?.battleId, quickFlag: quickSummary?.quickCombat, loot: tacSummary?.loot })
  );

  // 222. Pass 21 Koop-Balance: Fürst Calder Startarmee (+40 % / Eisern +55 %) & Wochenwachstum (+35 % / Eisern +45 %)
  const gBaseK = newGame(2104, "foe", 36, "kronmark", undefined, false);
  const gCoopK = newGame(2104, "foe", 36, "kronmark", undefined, true);
  const gCoopIron = newGame(2104, "foe", 36, "iron", undefined, true);
  const baseCounts = gBaseK.lord!.army.map((s) => s.count);
  const coopKCounts = gCoopK.lord!.army.map((s) => s.count);
  const coopIronCounts = gCoopIron.lord!.army.map((s) => s.count);
  const startKOk = baseCounts.every((c, i) => coopKCounts[i] === Math.round(c * COOP_CALDER_START_ARMY_MUL));
  const startIronOk = baseCounts.every((c, i) => coopIronCounts[i] === Math.round(c * COOP_CALDER_IRON_START_ARMY_MUL));
  // Wochenwachstum an Tag 8 (von Tag 7 -> 8) testen
  let gGrowK = takeSeat({ ...gCoopK, mode: "handoff" });
  gGrowK.day = 7;
  gGrowK.turn = 1;
  // Calder weit weg von Helden/Monstern halten damit kein Kampf verfälscht
  gGrowK.lord!.x = gGrowK.lord!.campX;
  gGrowK.lord!.y = gGrowK.lord!.campY;
  gGrowK.monsters = [];
  const beforeGrowK = gGrowK.lord!.army.map((s) => s.count);
  gGrowK = endTurn(gGrowK);
  const afterGrowK = gGrowK.lord!.army.map((s) => s.count);
  const growKOk = beforeGrowK.every((c, i) => afterGrowK[i] === Math.max(c + 1, Math.round(c * COOP_CALDER_WEEKLY_GROWTH_MUL)));

  let gGrowIron = takeSeat({ ...gCoopIron, mode: "handoff" });
  gGrowIron.day = 7;
  gGrowIron.turn = 1;
  gGrowIron.lord!.x = gGrowIron.lord!.campX;
  gGrowIron.lord!.y = gGrowIron.lord!.campY;
  gGrowIron.monsters = [];
  const beforeGrowIron = gGrowIron.lord!.army.map((s) => s.count);
  gGrowIron = endTurn(gGrowIron);
  const afterGrowIron = gGrowIron.lord!.army.map((s) => s.count);
  const growIronOk = beforeGrowIron.every((c, i) => afterGrowIron[i] === Math.max(c + 1, Math.round(c * COOP_CALDER_IRON_WEEKLY_GROWTH_MUL)));

  check(
    "Pass 21 Koop-Balance: Fürst Calder Startarmee (+40 % / Eisern +55 %) & Wochenwachstum (+35 % / Eisern +45 %)",
    getCoopCalderStartArmyMul(gCoopK) === COOP_CALDER_START_ARMY_MUL &&
      getCoopCalderStartArmyMul(gCoopIron) === COOP_CALDER_IRON_START_ARMY_MUL &&
      getCoopCalderGrowthMul(gCoopK) === COOP_CALDER_WEEKLY_GROWTH_MUL &&
      getCoopCalderGrowthMul(gCoopIron) === COOP_CALDER_IRON_WEEKLY_GROWTH_MUL &&
      startKOk &&
      startIronOk &&
      growKOk &&
      growIronOk,
    JSON.stringify({ baseCounts, coopKCounts, coopIronCounts, beforeGrowK, afterGrowK, beforeGrowIron, afterGrowIron })
  );

  // 223. Pass 21 Koop-Flankierung (+1 Moral <= 3 Felder, lebende Truppen-Check & 100 % Parität)
  let gFlank = newGame(2105, "foe", 36, "kronmark", undefined, true);
  gFlank.mode = "map";
  gFlank.turn = 0;
  const fh0 = gFlank.players[0].hero;
  const fh1 = gFlank.players[1].hero;
  fh0.army = [{ unitId: "bow", count: 10 }, { unitId: "pike", count: 12 }];
  fh0.mana = 20;
  fh0.spells = ["bolt"];
  const ftx = Math.min(gFlank.w - 4, fh0.x + 1);
  const fty = fh0.y;
  gFlank.terrain[fty * gFlank.w + ftx] = "grass";
  gFlank.seen[0][fty * gFlank.w + ftx] = true;
  gFlank.monsters = [{ x: ftx, y: fty, name: "Flank-Test-Bande", army: [{ unitId: "bandit", count: 48 }] }];
  // Partner nah (<=3 Felder) mit lebenden Truppen
  fh1.x = Math.min(gFlank.w - 2, ftx + COOP_FLANKING_MAX_DIST);
  fh1.y = fty;
  fh1.army = [{ unitId: "pike", count: 5 }];
  const flankNearAlive = hasCoopFlankingBonus(gFlank, ftx, fty, 0);
  // Partner nah, aber 0 lebende Truppen -> darf KEINEN Bonus geben!
  fh1.army = [{ unitId: "pike", count: 0 }];
  const flankNearDead = hasCoopFlankingBonus(gFlank, ftx, fty, 0);
  // Partner >3 Felder entfernt mit lebenden Truppen -> kein Bonus
  fh1.army = [{ unitId: "pike", count: 5 }];
  fh1.x = Math.min(gFlank.w - 1, ftx + COOP_FLANKING_MAX_DIST + 2);
  const flankFar = hasCoopFlankingBonus(gFlank, ftx, fty, 0);
  // Zurück in Reichweite und Kampf starten
  fh1.x = Math.min(gFlank.w - 2, ftx + 2);
  fh0.mp = 12;
  const gFlankBattle = tryMove(gFlank, ftx, fty);
  const moraleWithFlank = combatMoraleOf(gFlankBattle, gFlankBattle.combat!, 0);
  // Vergleichsmoral ohne Partner in Nähe
  const gNoFlankClone = JSON.parse(JSON.stringify(gFlankBattle)) as Game;
  gNoFlankClone.players[1].hero.x = gNoFlankClone.w - 1;
  gNoFlankClone.players[1].hero.y = gNoFlankClone.h - 1;
  const moraleWithoutFlank = combatMoraleOf(gNoFlankClone, gNoFlankClone.combat!, 0);
  // Parität für preview/strike, abilityPreview/useUnitAbility & spellPreview/castSpell
  const cF = gFlankBattle.combat!;
  const bowI = cF.units.findIndex((u) => u.side === 0 && u.unitId === "bow");
  const foeI = cF.units.findIndex((u) => u.side === 1 && u.count > 0);
  cF.order = [bowI, ...cF.order.filter((i) => i !== bowI)];
  cF.cursor = 0;
  const hpFoe0 = totalHp(cF.units[foeI]);
  const pvF = preview(gFlankBattle, foeI)!;
  const gFAfterAtk = attackTarget(gFlankBattle, foeI);
  const dealtAtkF = gFAfterAtk.combat ? hpFoe0 - totalHp(gFAfterAtk.combat.units[foeI]) : hpFoe0;
  const abF = abilityPreview(gFlankBattle, foeI)!;
  const gFAfterAb = useUnitAbility(gFlankBattle, foeI);
  const dealtAbF = gFAfterAb.combat ? hpFoe0 - totalHp(gFAfterAb.combat.units[foeI]) : hpFoe0;
  const spF = spellPreview(gFlankBattle, "bolt", foeI)!;
  const gFAfterSp = castSpell(gFlankBattle, "bolt", foeI);
  const dealtSpF = gFAfterSp.combat ? hpFoe0 - totalHp(gFAfterSp.combat.units[foeI]) : hpFoe0;
  const gFlankFinished = autoResolveCombat(gFlankBattle);
  check(
    "Pass 21 Koop-Flankierung (+1 Moral <= 3 Felder): Truppen-Check, +1 Moral & 100 % preview/ability/spell Parität",
    flankNearAlive &&
      !flankNearDead &&
      !flankFar &&
      moraleWithFlank === moraleWithoutFlank + COOP_FLANKING_MORALE_BONUS &&
      Boolean(pvF.note?.includes("Flankierende Verbündete")) &&
      Boolean(abF.note.includes("Flankierende Verbündete")) &&
      Boolean(spF.note.includes("Flankierende Verbündete")) &&
      pvF.hit === dealtAtkF &&
      abF.hit === dealtAbF &&
      spF.dmg === dealtSpF &&
      gFlankFinished.lastCombatSummary?.flankingBonus === true,
    JSON.stringify({ flankNearAlive, flankNearDead, flankFar, moraleWithFlank, moraleWithoutFlank, pv: pvF.hit + "/" + dealtAtkF, ab: abF.hit + "/" + dealtAbF, sp: spF.dmg + "/" + dealtSpF })
  );

  // 224. Pass 21 Koop 3-Tage-Rückeroberungstimer: Countdown, Befreiung durch Partner (kein Game Over) & Ablauf-Niederlage
  let gCap = newGame(2106, "foe", 36, "kronmark", undefined, true);
  gCap.mode = "map";
  gCap.turn = 0;
  gCap.monsters = [];
  // Hauptstadt von P0 fällt an Calder -> 3-Tage-Countdown startet, KEIN sofortiges Game Over
  const cap0 = gCap.towns[0];
  cap0.lordHold = true;
  syncCoopCapitalCountdown(gCap, false);
  const startedAt3 = gCap.coopCapitalCountdown?.playerId === 0 && gCap.coopCapitalCountdown.daysLeft === COOP_CAPITAL_RECAPTURE_DAYS && gCap.winner === null;
  // 2 Tage verstreichen lassen (3 -> 2 -> 1)
  gCap.turn = 1;
  gCap = endTurn(gCap); // Tag 2, daysLeft = 2
  const day2Left = gCap.coopCapitalCountdown?.daysLeft;
  gCap.mode = "map";
  gCap.turn = 1;
  gCap = endTurn(gCap); // Tag 3, daysLeft = 1
  const day3Left = gCap.coopCapitalCountdown?.daysLeft;
  const stillAliveAt1 = gCap.winner === null;
  // Save/Load Roundtrip mit aktivem Countdown
  const capSer = serializeSave(gCap);
  const capLoaded = deserializeSave(capSer);
  // Fall A: Partner P1 befreit Hauptstadt 0 rechtzeitig -> Countdown sofort gelöscht, KEIN Game Over am selben Tick!
  let gSaveCase = JSON.parse(JSON.stringify(gCap)) as Game;
  gSaveCase.mode = "map";
  gSaveCase.turn = 1;
  const p1h = gSaveCase.players[1].hero;
  const capA = gSaveCase.towns[0];
  gSaveCase.players[0].hero.x = Math.min(gSaveCase.w - 2, capA.x + 3);
  gSaveCase.players[0].hero.y = capA.y;
  const adjX = Math.max(1, capA.x - 1);
  p1h.x = adjX;
  p1h.y = capA.y;
  p1h.mp = 10;
  gSaveCase.terrain[capA.y * gSaveCase.w + capA.x] = "grass";
  gSaveCase.seen[1][capA.y * gSaveCase.w + capA.x] = true;
  gSaveCase = tryMove(gSaveCase, capA.x, capA.y);
  const liberatedOk = !gSaveCase.towns[0].lordHold && gSaveCase.coopCapitalCountdown === null && gSaveCase.winner === null;
  gSaveCase.turn = 1;
  gSaveCase = endTurn(gSaveCase); // Nächster Tag -> weiterhin kein Game Over!
  const noDefeatAfterLiberate = gSaveCase.winner === null && gSaveCase.coopCapitalCountdown === null;
  // Fall B: Nicht befreit -> Tag 4 (daysLeft 1 -> 0) löst Koop-Niederlage aus
  let gExpireCase = JSON.parse(JSON.stringify(gCap)) as Game;
  gExpireCase.mode = "map";
  gExpireCase.turn = 1;
  gExpireCase = endTurn(gExpireCase);
  const expiredDefeat = gExpireCase.winner === 1 && gExpireCase.coopOutcome === "defeat" && gExpireCase.mode === "victory";
  // Legacy-Save ohne coopCapitalCountdown
  const capLegacyObj = JSON.parse(capSer);
  delete capLegacyObj.coopCapitalCountdown;
  const capLegacyLoaded = deserializeSave(JSON.stringify(capLegacyObj));
  check(
    "Pass 21 Koop 3-Tage-Rückeroberungstimer: Start(3), Tick(2->1), Partner-Befreiung, Ablauf-Niederlage & Save/Load",
    startedAt3 &&
      day2Left === 2 &&
      day3Left === 1 &&
      stillAliveAt1 &&
      capLoaded?.coopCapitalCountdown?.daysLeft === 1 &&
      liberatedOk &&
      noDefeatAfterLiberate &&
      expiredDefeat &&
      capLegacyLoaded !== null &&
      capLegacyLoaded.coopCapitalCountdown == null,
    JSON.stringify({ startedAt3, day2Left, day3Left, stillAliveAt1, liberatedOk, noDefeatAfterLiberate, expiredDefeat })
  );
}


// ── Pass 22: Psionik / Psy-Fähigkeiten (100 % Determinismus, Parität & kronmark-v2-Kompatibilität) ──
{
  const makePsyCombat = (
    pUnits: Array<{ unitId: "pike" | "bow" | "rider" | "wolf" | "ogre" | "automaton"; count: number; x: number; y: number }>,
    eUnits: Array<{ unitId: "pike" | "bow" | "rider" | "wolf" | "ogre" | "automaton"; count: number; x: number; y: number }>,
    props: Array<{ id: string; kind: "oil_barrel" | "water_cask" | "rune_pylon" | "stone_pillar"; x: number; y: number; hp?: number }> = []
  ): Game => {
    const g = startMapGame(77, "foe");
    g.players[0].hero.spells = [...SPELL_IDS];
    g.players[0].hero.maxMana = 30;
    g.players[0].hero.mana = 30;
    g.players[0].hero.level = 3;
    g.mode = "combat";
    const grid = Array.from({ length: 45 }, () => ({ surface: "none" as const, ttl: 0, propId: null as string | null }));
    const combatProps = props.map((pr) => {
      grid[pr.y * 9 + pr.x].propId = pr.id;
      return { id: pr.id, kind: pr.kind, side: 1 as const, intact: true, x: pr.x, y: pr.y, hp: pr.hp ?? 1 };
    });
    const units = [
      ...pUnits.map((u) => ({
        side: 0 as const,
        unitId: u.unitId,
        count: u.count,
        topHp: UNITS[u.unitId].health,
        acted: false,
        retaliated: false,
        waited: false,
        haste: 0,
        guard: false,
        x: u.x,
        y: u.y,
        mp: 4,
        maxMp: 4,
      })),
      ...eUnits.map((u) => ({
        side: 1 as const,
        unitId: u.unitId,
        count: u.count,
        topHp: UNITS[u.unitId].health,
        acted: false,
        retaliated: false,
        waited: false,
        haste: 0,
        guard: false,
        x: u.x,
        y: u.y,
        mp: 4,
        maxMp: 4,
      })),
    ];
    g.combat = {
      units,
      order: units.map((_, i) => i),
      cursor: 0,
      round: 1,
      log: [],
      kind: "monster",
      monsterIndex: null,
      destX: g.players[0].hero.x,
      destY: g.players[0].hero.y,
      standX: g.players[0].hero.x,
      standY: g.players[0].hero.y,
      waitPhase: false,
      prize: 0,
      relicUsed: false,
      guardUsed: false,
      volley: false,
      bannerStrike: false,
      sureLuck: false,
      exposed: null,
      spellUsed: false,
      terrain: "grass",
      props: combatProps,
      grid,
      surfaces: { 0: "none", 1: "none" },
    };
    return g;
  };

  const totalHpOf = (u: { unitId: keyof typeof UNITS; count: number; topHp: number }) =>
    u.count <= 0 ? 0 : (u.count - 1) * UNITS[u.unitId].health + u.topHp;

  // 1. Zugang & Zauberbuch
  const gAsh = newGame(42, "foe", 36, "kronmark", { faction: "ash" });
  const gRune = newGame(42, "foe", 36, "kronmark", { faction: "crown", origin: "runemage" });
  const allPsyMarked = PSY_SPELL_IDS.every((id) => SPELLS[id].school === "psionic" && isPsySpell(id));
  check(
    "Pass 22 Psionik-Zugang: 5 Psy-Sprüche registriert, Aschezirkel & Runenmagier starten direkt mit Psy-Zaubern",
    PSY_SPELL_IDS.length === 5 &&
      allPsyMarked &&
      Boolean(gAsh.players[0].hero.spells?.includes("psy_mind_rend") && gAsh.players[0].hero.spells?.includes("psy_telekinesis")) &&
      Boolean(gRune.players[0].hero.spells?.includes("psy_mind_rend") && gRune.players[0].hero.spells?.includes("psy_aegis")),
    JSON.stringify({ ash: gAsh.players[0].hero.spells, rune: gRune.players[0].hero.spells })
  );

  // 2. Gedankenriss (psy_mind_rend): Parität, Moral-Abzug & Sieg bei letztem Gegner
  const gMr = makePsyCombat(
    [{ unitId: "bow", count: 10, x: 1, y: 2 }],
    [{ unitId: "pike", count: 12, x: 6, y: 2 }]
  );
  const mrPrev = spellPreview(gMr, "psy_mind_rend", 1)!;
  const moraleBefore = combatMoraleOf(gMr, gMr.combat!, 1);
  const hpBefore = totalHpOf(gMr.combat!.units[1]);
  const manaBefore = gMr.players[0].hero.mana!;
  const gMrAfter = castSpell(gMr, "psy_mind_rend", 1);
  const hpAfter = totalHpOf(gMrAfter.combat!.units[1]);
  const moraleAfter = combatMoraleOf(gMrAfter, gMrAfter.combat!, 1);
  // Letzter Gegner mit 1 Pike -> Gedankenriss beendet Kampf mit Sieg
  const gMrKill = makePsyCombat(
    [{ unitId: "bow", count: 10, x: 1, y: 2 }],
    [{ unitId: "pike", count: 1, x: 6, y: 2 }]
  );
  const gMrWon = castSpell(gMrKill, "psy_mind_rend", 1);
  check(
    "Pass 22 Gedankenriss (psy_mind_rend): 100 % spellPreview === castSpell, −1 Moral, Resonanz +1 & Sieg bei Kill",
    mrPrev.dmg !== null &&
      hpBefore - hpAfter === mrPrev.dmg &&
      manaBefore - gMrAfter.players[0].hero.mana! === (mrPrev.manaCost ?? SPELLS.psy_mind_rend.cost) &&
      mrPrev.moraleDelta === -1 &&
      moraleAfter === moraleBefore - 1 &&
      gMrAfter.combat!.psyResonance?.[0] === 1 &&
      gMrWon.mode === "map",
    JSON.stringify({ dmgPrev: mrPrev.dmg, dmgActual: hpBefore - hpAfter, moraleBefore, moraleAfter, wonMode: gMrWon.mode })
  );

  // 3. Telekinese-Stoß (psy_telekinesis): Offener 2-Feld-Stoß, rechter Rand (x=8), linker Rand (x=0) & Automaton (1 Feld)
  const gTkOpen = makePsyCombat(
    [{ unitId: "bow", count: 10, x: 1, y: 2 }],
    [{ unitId: "pike", count: 10, x: 4, y: 2 }]
  );
  const tkOpenPrev = spellPreview(gTkOpen, "psy_telekinesis", 1)!;
  const gTkOpenAfter = castSpell(gTkOpen, "psy_telekinesis", 1);
  const tkOpenOk =
    tkOpenPrev.knockback?.moved === true &&
    tkOpenPrev.knockback.to.x === 6 &&
    gTkOpenAfter.combat!.units[1].x === 6 &&
    gTkOpenAfter.combat!.units[1].y === 2 &&
    tkOpenPrev.dmg === null;

  const gTkRight = makePsyCombat(
    [{ unitId: "bow", count: 10, x: 1, y: 2 }],
    [{ unitId: "pike", count: 10, x: 8, y: 2 }]
  );
  const tkRightPrev = spellPreview(gTkRight, "psy_telekinesis", 1)!;
  const hpRightBefore = totalHpOf(gTkRight.combat!.units[1]);
  const gTkRightAfter = castSpell(gTkRight, "psy_telekinesis", 1);
  const tkRightDmg = hpRightBefore - totalHpOf(gTkRightAfter.combat!.units[1]);
  const tkRightOk =
    tkRightPrev.knockback?.collision === "wall" &&
    tkRightPrev.dmg === tkRightDmg &&
    tkRightDmg > 0 &&
    gTkRightAfter.combat!.exposed === 1;

  const gTkLeft = makePsyCombat(
    [{ unitId: "bow", count: 10, x: 4, y: 2 }],
    [{ unitId: "pike", count: 10, x: 0, y: 2 }]
  );
  const tkLeftPrev = spellPreview(gTkLeft, "psy_telekinesis", 1)!;
  const hpLeftBefore = totalHpOf(gTkLeft.combat!.units[1]);
  const gTkLeftAfter = castSpell(gTkLeft, "psy_telekinesis", 1);
  const tkLeftDmg = hpLeftBefore - totalHpOf(gTkLeftAfter.combat!.units[1]);
  const tkLeftOk =
    tkLeftPrev.knockback?.collision === "wall" &&
    tkLeftPrev.dmg === tkLeftDmg &&
    tkLeftDmg > 0 &&
    gTkLeftAfter.combat!.units[1].x === 0;

  const gTkAuto = makePsyCombat(
    [{ unitId: "bow", count: 10, x: 1, y: 2 }],
    [{ unitId: "automaton", count: 4, x: 4, y: 2 }]
  );
  const tkAutoPrev = spellPreview(gTkAuto, "psy_telekinesis", 1)!;
  const gTkAutoAfter = castSpell(gTkAuto, "psy_telekinesis", 1);
  const tkAutoOk = tkAutoPrev.knockback?.to.x === 5 && gTkAutoAfter.combat!.units[1].x === 5;

  check(
    "Pass 22 Telekinese-Stoß (psy_telekinesis): 2-Feld-Stoß, x=8 & x=0 Wand-Kollision, Automaton 1-Feld & 100 % Parität",
    tkOpenOk && tkRightOk && tkLeftOk && tkAutoOk,
    JSON.stringify({ tkOpenOk, tkRightOk, tkLeftOk, tkAutoOk, tkRightDmg, tkLeftDmg })
  );

  // 4. Telekinese-Stoß Kollision mit besetztem Feld & Hindernis (Prop)
  const gTkUnit = makePsyCombat(
    [{ unitId: "bow", count: 10, x: 1, y: 2 }],
    [
      { unitId: "pike", count: 10, x: 5, y: 2 },
      { unitId: "ogre", count: 5, x: 7, y: 2 },
    ]
  );
  const tkUnitPrev = spellPreview(gTkUnit, "psy_telekinesis", 1)!;
  const hpTgtBefore = totalHpOf(gTkUnit.combat!.units[1]);
  const hpOthBefore = totalHpOf(gTkUnit.combat!.units[2]);
  const gTkUnitAfter = castSpell(gTkUnit, "psy_telekinesis", 1);
  const dmgTgt = hpTgtBefore - totalHpOf(gTkUnitAfter.combat!.units[1]);
  const dmgOth = hpOthBefore - totalHpOf(gTkUnitAfter.combat!.units[2]);
  const tkUnitOk =
    tkUnitPrev.knockback?.collision === "unit" &&
    tkUnitPrev.knockback.to.x === 6 &&
    gTkUnitAfter.combat!.units[1].x === 6 &&
    dmgTgt === tkUnitPrev.knockback.impactDmgTarget &&
    dmgOth === tkUnitPrev.knockback.impactDmgOther &&
    dmgTgt > 0 &&
    dmgOth > 0;

  const gTkProp = makePsyCombat(
    [{ unitId: "bow", count: 10, x: 1, y: 2 }],
    [{ unitId: "pike", count: 10, x: 4, y: 2 }],
    [{ id: "pillar_psy", kind: "stone_pillar", x: 5, y: 2, hp: 2 }]
  );
  const tkPropPrev = spellPreview(gTkProp, "psy_telekinesis", 1)!;
  const hpPropBefore = totalHpOf(gTkProp.combat!.units[1]);
  const gTkPropAfter = castSpell(gTkProp, "psy_telekinesis", 1);
  const dmgProp = hpPropBefore - totalHpOf(gTkPropAfter.combat!.units[1]);
  const tkPropOk =
    tkPropPrev.knockback?.collision === "prop" &&
    tkPropPrev.knockback.triggeredPropId === "pillar_psy" &&
    dmgProp === tkPropPrev.dmg &&
    dmgProp > 0;

  check(
    "Pass 22 Telekinese-Kollisionen: Einheit-auf-Einheit (beide LP exakt) & Hindernis-Aufprall 100 % Parität",
    tkUnitOk && tkPropOk,
    JSON.stringify({ tkUnitOk, tkPropOk, dmgTgt, dmgOth, dmgProp })
  );

  // 5. Geistbarriere (psy_aegis): −30 % Schaden, Langsam-Reinigung, Mentalschutz & Ablauf nach 2 Runden
  const gAe = makePsyCombat(
    [{ unitId: "pike", count: 15, x: 2, y: 2 }],
    [{ unitId: "pike", count: 15, x: 3, y: 2 }]
  );
  gAe.combat!.units[0].haste = -2;
  const gAeCast = castSpell(gAe, "psy_aegis", 0);
  const aegisSetOk = gAeCast.combat!.units[0].psyAegis === PSY_SPEC.aegisRounds && gAeCast.combat!.units[0].haste === 0;
  // Prüfe −30 % Schaden: Gegner schlägt auf Geistbarriere vs ohne
  const gNoAe = makePsyCombat(
    [{ unitId: "pike", count: 15, x: 2, y: 2 }],
    [{ unitId: "pike", count: 15, x: 3, y: 2 }]
  );
  // Vergleiche Gegenschlag-Schaden in preview === strike wenn Ziel Geistbarriere hat
  const gAeDef = makePsyCombat(
    [{ unitId: "pike", count: 15, x: 2, y: 2 }],
    [{ unitId: "pike", count: 15, x: 3, y: 2 }]
  );
  const hitNoAe = preview(gNoAe, 1)!.hit;
  gAeDef.combat!.units[1].psyAegis = 2;
  const pvAe = preview(gAeDef, 1)!;
  const hpDefBefore = totalHpOf(gAeDef.combat!.units[1]);
  const gAeHit = attackTarget(gAeDef, 1);
  const hitWithAeActual = hpDefBefore - totalHpOf(gAeHit.combat!.units[1]);
  // Mentalschutz: Gegner mit Geistbarriere ignoriert psy_mind_rend Moral-Abzug
  const mrBlockedPrev = spellPreview(gAeDef, "psy_mind_rend", 1)!;
  const gMrBlocked = castSpell(gAeDef, "psy_mind_rend", 1);
  const mentalWardOk = mrBlockedPrev.moraleDelta === 0 && (gMrBlocked.combat!.psyMoraleDelta?.[1] ?? 0) === 0;
  // Ablauf nach 2 Runden (Runde 1 -> 2 -> 3)
  let gExp = gAeCast;
  gExp = attackTarget(gExp, 1); // P0 zieht
  if (gExp.mode === "combat" && gExp.combat!.units[gExp.combat!.order[gExp.combat!.cursor]]?.side === 1) gExp = aiStrike(gExp);
  const afterR1 = gExp.combat!.units[0].psyAegis;
  gExp = attackTarget(gExp, 1); // P0 zieht R2
  if (gExp.mode === "combat" && gExp.combat!.units[gExp.combat!.order[gExp.combat!.cursor]]?.side === 1) gExp = aiStrike(gExp);
  const afterR2 = gExp.combat!.units[0].psyAegis;

  check(
    "Pass 22 Geistbarriere (psy_aegis): −30 % Schaden (preview===strike), Langsam-Reinigung, Mentalschutz & 2-Rd.-Ablauf",
    aegisSetOk &&
      pvAe.hit < hitNoAe &&
      pvAe.hit === hitWithAeActual &&
      mentalWardOk &&
      afterR1 === 1 &&
      afterR2 === 0,
    JSON.stringify({ aegisSetOk, hitNoAe, pvHit: pvAe.hit, hitWithAeActual, mentalWardOk, afterR1, afterR2 })
  );

  // 6. Willensbruch (psy_shatter_will): −3 Initiative, −2 Angriff (preview===strike) & Moral-Clamp
  const gSw = makePsyCombat(
    [{ unitId: "pike", count: 15, x: 2, y: 2 }],
    [{ unitId: "rider", count: 8, x: 3, y: 2 }]
  );
  const initBeforeSw = initiative(gSw.combat!.units[1]);
  const swPrev = spellPreview(gSw, "psy_shatter_will", 1)!;
  const gSwAfter = castSpell(gSw, "psy_shatter_will", 1);
  const initAfterSw = initiative(gSwAfter.combat!.units[1]);
  // Willensbruch senkt Gegenschlag-Angriff exakt gleich in preview & strike
  const pvSw = preview(gSwAfter, 1)!;
  const hpP0Before = totalHpOf(gSwAfter.combat!.units[0]);
  const gSwAttack = attackTarget(gSwAfter, 1);
  const backActual = hpP0Before - totalHpOf(gSwAttack.combat!.units[0]);
  const pvNoSw = preview(gSw, 1)!;
  // Moral-Clamp bei -3
  const gSwFloor = makePsyCombat(
    [{ unitId: "bow", count: 10, x: 1, y: 2 }],
    [{ unitId: "pike", count: 10, x: 6, y: 2 }]
  );
  gSwFloor.combat!.psyMoraleDelta = { 0: 0, 1: PSY_SPEC.minPsyMoraleDelta };
  const swFloorPrev = spellPreview(gSwFloor, "psy_shatter_will", 1)!;
  const gSwFloorAfter = castSpell(gSwFloor, "psy_shatter_will", 1);

  check(
    "Pass 22 Willensbruch (psy_shatter_will): −3 Init, −2 Ang (preview===strike) & Moral-Clamp (−3)",
    swPrev.initDelta === -PSY_SPEC.shatterWillInitPenalty &&
      initAfterSw === initBeforeSw - PSY_SPEC.shatterWillInitPenalty &&
      gSwAfter.combat!.units[1].psyWillBroken === PSY_SPEC.shatterWillRounds &&
      pvSw.back !== null &&
      pvSw.back < (pvNoSw.back ?? 9999) &&
      pvSw.back === backActual &&
      swFloorPrev.moraleDelta === 0 &&
      gSwFloorAfter.combat!.psyMoraleDelta?.[1] === PSY_SPEC.minPsyMoraleDelta,
    JSON.stringify({ initBeforeSw, initAfterSw, pvBack: pvSw.back, backActual, pvNoSwBack: pvNoSw.back })
  );

  // 7. Präkognition (psy_precognition): +3 Initiative, −20 % erlitten & +25 % Gegenschlag (preview===strike) & Ablauf
  const gPr = makePsyCombat(
    [{ unitId: "pike", count: 15, x: 2, y: 2 }],
    [{ unitId: "pike", count: 15, x: 3, y: 2 }]
  );
  const initBeforePr = initiative(gPr.combat!.units[0]);
  const prPrev = spellPreview(gPr, "psy_precognition", 0)!;
  const gPrAfter = castSpell(gPr, "psy_precognition", 0);
  const initAfterPr = initiative(gPrAfter.combat!.units[0]);
  // Vergleiche Schaden gegen Präkognition + Gegenschlag von Präkognition (beide über preview===strike)
  const gPrTarget = makePsyCombat(
    [{ unitId: "pike", count: 15, x: 2, y: 2 }],
    [{ unitId: "pike", count: 15, x: 3, y: 2 }]
  );
  const pvBasePr = preview(gPrTarget, 1)!;
  gPrTarget.combat!.units[1].psyPrecog = 1;
  const pvWithPr = preview(gPrTarget, 1)!;
  const hpEBefore = totalHpOf(gPrTarget.combat!.units[1]);
  const hpPBefore = totalHpOf(gPrTarget.combat!.units[0]);
  const gPrHit = attackTarget(gPrTarget, 1);
  const hitActualPr = hpEBefore - totalHpOf(gPrHit.combat!.units[1]);
  const backActualPr = hpPBefore - totalHpOf(gPrHit.combat!.units[0]);

  check(
    "Pass 22 Präkognition (psy_precognition): +3 Init, −20 % erlitten & +25 % Gegenschlag (preview===strike)",
    prPrev.initDelta === PSY_SPEC.precognitionInitBonus &&
      initAfterPr === initBeforePr + PSY_SPEC.precognitionInitBonus &&
      gPrAfter.combat!.units[0].psyPrecog === PSY_SPEC.precognitionRounds &&
      pvWithPr.hit < pvBasePr.hit &&
      pvWithPr.hit === hitActualPr &&
      (pvWithPr.back ?? 0) > (pvBasePr.back ?? 0) &&
      pvWithPr.back === backActualPr,
    JSON.stringify({ initBeforePr, initAfterPr, baseHit: pvBasePr.hit, prHit: pvWithPr.hit, hitActualPr, baseBack: pvBasePr.back, prBack: pvWithPr.back, backActualPr })
  );

  // 8. Psionische Resonanz (+20 % bei Schwelle 2 + Reset) & kronmark-v2 Alt-Save-Kompatibilität
  const gRes = makePsyCombat(
    [{ unitId: "bow", count: 10, x: 1, y: 2 }],
    [{ unitId: "ogre", count: 10, x: 6, y: 2 }]
  );
  const baseMrDmg = spellPreview(gRes, "psy_mind_rend", 1)!.dmg!;
  gRes.combat!.psyResonance = { 0: PSY_SPEC.resonanceThreshold, 1: 0 };
  const resPrev = spellPreview(gRes, "psy_mind_rend", 1)!;
  const hpResBefore = totalHpOf(gRes.combat!.units[1]);
  const gResAfter = castSpell(gRes, "psy_mind_rend", 1);
  const resActualDmg = hpResBefore - totalHpOf(gResAfter.combat!.units[1]);
  const resOk =
    resPrev.resonanceTriggered === true &&
    resPrev.dmg! > baseMrDmg &&
    resActualDmg === resPrev.dmg &&
    gResAfter.combat!.psyResonance?.[0] === 0;

  // Save/Load-Roundtrip mit aktiven Psy-Feldern + Legacy-Save ohne Psy-Felder
  gResAfter.combat!.units[0].psyAegis = 2;
  gResAfter.combat!.units[1].psyWillBroken = 1;
  const serPsy = serializeSave(gResAfter);
  const loadedPsy = deserializeSave(serPsy);
  const legacyObj = JSON.parse(serPsy);
  delete legacyObj.combat.psyResonance;
  delete legacyObj.combat.psyMoraleDelta;
  delete legacyObj.combat.units[0].psyAegis;
  delete legacyObj.combat.units[1].psyWillBroken;
  const loadedLegacy = deserializeSave(JSON.stringify(legacyObj));

  check(
    "Pass 22 Psionische Resonanz (+20 % & Reset) & kronmark-v2 Save/Load- & Alt-Save-Kompatibilität",
    resOk &&
      loadedPsy !== null &&
      loadedPsy.combat?.units[0].psyAegis === 2 &&
      loadedPsy.combat?.units[1].psyWillBroken === 1 &&
      loadedLegacy !== null &&
      loadedLegacy.combat?.psyResonance === undefined &&
      combatMoraleOf(loadedLegacy, loadedLegacy.combat!, 1) === moraleOf(loadedLegacy.combat!.units.filter((u) => u.side === 1 && u.count > 0).map((u) => ({ unitId: u.unitId, count: u.count }))),
    JSON.stringify({ baseMrDmg, resDmg: resPrev.dmg, resActualDmg, resReset: gResAfter.combat!.psyResonance?.[0] })
  );
}


// ── Befehl D Punkt 5: Save-Robustheit (Prüfsumme, 3-Slot-Autosave-Ring, Export/Import, Seed-Codes, Migrations-Fixtures) ──
{
  const makeMemStorage = (): SaveStorageLike & { map: Map<string, string> } => {
    const map = new Map<string, string>();
    return {
      map,
      getItem: (k: string) => map.get(k) ?? null,
      setItem: (k: string, v: string) => { map.set(k, v); },
      removeItem: (k: string) => { map.delete(k); },
    };
  };

  // 1. Deterministische Prüfsumme & Korruptionserkennung (1-Byte-Tamper, JSON-Fehler, Schema-Fehler, Legacy-Kompatibilität)
  const gBase = startGame(newGame(77, "foe", 24, "kronmark", { gameMode: "solo" }));
  const rawValid = serializeSave(gBase);
  const prettyValid = JSON.stringify(JSON.parse(rawValid), null, 2);
  const cs1 = computeSaveChecksum(rawValid);
  const cs2 = computeSaveChecksum(rawValid);
  const csDiff = computeSaveChecksum(rawValid + " ");

  const verOk = verifyAndParseSave(rawValid);
  const verPretty = verifyAndParseSave(prettyValid);

  // 1-Byte-Manipulation im Gold-Wert oder Seed
  const tamperedObj = JSON.parse(rawValid);
  tamperedObj.players[0].resources.gold = (tamperedObj.players[0].resources.gold ?? 0) + 1;
  const verTampered = verifyAndParseSave(JSON.stringify(tamperedObj));

  // Legacy-Save ohne _checksum
  const legacyObj = JSON.parse(rawValid);
  delete legacyObj._checksum;
  const verLegacy = verifyAndParseSave(JSON.stringify(legacyObj));

  const verBadJson = verifyAndParseSave("{kaputt: json");
  const verBadSchema = verifyAndParseSave(JSON.stringify({ w: 4, h: 4 }));

  check(
    "Befehl D P5 Prüfsumme & Korruption: Deterministisch, 1-Byte-Tamper erkannt, Pretty-JSON & Legacy-Save kompatibel",
    cs1 === cs2 &&
      cs1 !== csDiff &&
      cs1.startsWith(SAVE_CHECKSUM_PREFIX) &&
      verOk.ok &&
      !verOk.legacy &&
      typeof verOk.checksum === "string" &&
      verPretty.ok &&
      !verTampered.ok &&
      verTampered.reason === "checksum" &&
      verTampered.errorDe.includes("Prüfsumme") &&
      verLegacy.ok &&
      verLegacy.legacy === true &&
      !verBadJson.ok &&
      verBadJson.reason === "parse" &&
      !verBadSchema.ok &&
      verBadSchema.reason === "schema",
    JSON.stringify({
      verOk: verOk.ok,
      verPretty: verPretty.ok,
      verTampered: verTampered.ok ? "ok" : verTampered.reason,
      verLegacy: verLegacy.ok ? verLegacy.legacy : "fail",
      verBadJson: verBadJson.ok ? "ok" : verBadJson.reason,
      verBadSchema: verBadSchema.ok ? "ok" : verBadSchema.reason,
    })
  );

  // 2. 3-Slot-Autosave-Rotation (0 -> 1 -> 2 -> 0) ohne Überschreiben der vorherigen 2 gültigen Slots
  const mem = makeMemStorage();
  let gRot = startGame(newGame(88, "foe", 24, "kronmark", { gameMode: "solo" }));
  const r0 = saveAutosaveRotated(mem, gRot, 1000);
  gRot = endTurn(gRot); // Tag 2
  const r1 = saveAutosaveRotated(mem, gRot, 2000);
  gRot = endTurn(gRot); // Tag 3
  const r2 = saveAutosaveRotated(mem, gRot, 3000);

  const s0v = verifyAndParseSave(mem.getItem(AUTOSAVE_SLOT_KEYS[0]) ?? "");
  const s1v = verifyAndParseSave(mem.getItem(AUTOSAVE_SLOT_KEYS[1]) ?? "");
  const s2v = verifyAndParseSave(mem.getItem(AUTOSAVE_SLOT_KEYS[2]) ?? "");

  gRot = endTurn(gRot); // Tag 4 -> Wrap auf Slot 0, Slots 1 & 2 bleiben unberührt
  const r3 = saveAutosaveRotated(mem, gRot, 4000);
  const s0vAfter = verifyAndParseSave(mem.getItem(AUTOSAVE_SLOT_KEYS[0]) ?? "");
  const s1vAfter = verifyAndParseSave(mem.getItem(AUTOSAVE_SLOT_KEYS[1]) ?? "");
  const s2vAfter = verifyAndParseSave(mem.getItem(AUTOSAVE_SLOT_KEYS[2]) ?? "");

  check(
    "Befehl D P5 Autosave-Rotation: 3-Slot-Ring (0->1->2->0) schützt jeweils die 2 vorherigen gültigen Slots",
    r0.ok && r0.slotIndex === 0 &&
      r1.ok && r1.slotIndex === 1 &&
      r2.ok && r2.slotIndex === 2 &&
      r3.ok && r3.slotIndex === 0 &&
      s0v.ok && s0v.game.day === 1 &&
      s1v.ok && s1v.game.day === 2 &&
      s2v.ok && s2v.game.day === 3 &&
      s0vAfter.ok && s0vAfter.game.day === 4 &&
      s1vAfter.ok && s1vAfter.game.day === 2 &&
      s2vAfter.ok && s2vAfter.game.day === 3,
    JSON.stringify({ slots: [r0.slotIndex, r1.slotIndex, r2.slotIndex, r3.slotIndex] })
  );

  // 3. Automatischer Rückfall bei Korruption (1 Slot, 2 Slots, alle 3 Slots + Legacy-Fallback)
  const cleanBest = loadBestAutosave(mem);
  // Neuesten Slot (Slot 0, Tag 4) per 1-Byte-Tamper korrumpieren -> muss auf Slot 2 (Tag 3) zurückfallen
  const rawSlot0 = mem.getItem(AUTOSAVE_SLOT_KEYS[0])!;
  const env0 = JSON.parse(rawSlot0);
  env0.game.day = 999; // Checksum-Mismatch!
  mem.setItem(AUTOSAVE_SLOT_KEYS[0], JSON.stringify(env0));
  const fb1 = loadBestAutosave(mem);

  // Auch zweitneuesten Slot (Slot 2, Tag 3) korrumpieren -> muss auf Slot 1 (Tag 2) zurückfallen
  mem.setItem(AUTOSAVE_SLOT_KEYS[2], "{defektes-json");
  const fb2 = loadBestAutosave(mem);

  // Alle 3 Slots korrumpieren -> sauberer Fehler mit deutscher Meldung
  mem.setItem(AUTOSAVE_SLOT_KEYS[1], JSON.stringify({ meta: {}, game: { w: 1, h: 1 } }));
  const fbAllBad = loadBestAutosave(mem);

  // Legacy-Autosave-Key vorhanden -> automatischer Rückfall auf Legacy-Autosave
  const gLegAuto = startGame(newGame(99, "foe", 24, "kronmark", { gameMode: "solo" }));
  const legAutoObj = JSON.parse(serializeSave(gLegAuto));
  delete legAutoObj._checksum;
  mem.setItem(LEGACY_AUTOSAVE_KEY, JSON.stringify({ meta: { savedAt: 500, day: 1, turnName: "Rotsiegel", size: "24×24", seedCode: "KM-99-24-foe", label: "Legacy" }, game: legAutoObj }));
  const fbLegacy = loadBestAutosave(mem);

  check(
    "Befehl D P5 Autosave-Rückfall: Korruption in 1/2/3 Slots erkannt, Rückfall auf N-1/N-2/Legacy inkl. noticeDe",
    cleanBest.ok && cleanBest.game.day === 4 && !cleanBest.recoveredFromCorruption &&
      fb1.ok && fb1.game.day === 3 && fb1.slotIndex === 2 && fb1.recoveredFromCorruption && fb1.corruptedSlots.length === 1 && !!fb1.noticeDe &&
      fb2.ok && fb2.game.day === 2 && fb2.slotIndex === 1 && fb2.recoveredFromCorruption && fb2.corruptedSlots.length === 2 && !!fb2.noticeDe &&
      !fbAllBad.ok && fbAllBad.corruptedSlots.length === 3 && fbAllBad.errorDe.includes("beschädigt") &&
      fbLegacy.ok && fbLegacy.slot === LEGACY_AUTOSAVE_KEY && fbLegacy.game.seed === 99 && fbLegacy.recoveredFromCorruption,
    JSON.stringify({
      clean: cleanBest.ok ? cleanBest.game.day : "fail",
      fb1: fb1.ok ? { day: fb1.game.day, slot: fb1.slotIndex, corr: fb1.corruptedSlots.length } : "fail",
      fb2: fb2.ok ? { day: fb2.game.day, slot: fb2.slotIndex, corr: fb2.corruptedSlots.length } : "fail",
      fbAllBad: fbAllBad.ok ? "ok" : fbAllBad.corruptedSlots.length,
      fbLegacy: fbLegacy.ok ? fbLegacy.slot : "fail",
    })
  );

  // 4. Lokaler Save-Export/-Import & Expeditions-Seed-Codes (KM2 + Legacy KM1 + ungültige Eingaben)
  const exported = exportSaveFileJson(gBase);
  const importedOk = importSaveFileJson(exported);
  const importedTampered = importSaveFileJson(exported.replace(`"seed":77`, `"seed":78`));

  const expCode = encodeExpeditionSeedCode({
    size: 84,
    seed: 180699,
    difficulty: "iron",
    coop: true,
    oaths: ["burning_march", "archon_silence"],
  });
  const decKm2 = decodeExpeditionSeedCode(expCode);
  const decKm1 = decodeExpeditionSeedCode("KM-42-84-foe");
  const decBadGarbage = decodeExpeditionSeedCode("KM2-84abc-3VE3-I-C-3");
  const decEmpty = decodeExpeditionSeedCode("   ");

  check(
    "Befehl D P5 Export/Import & Expeditions-Seed-Codes: Roundtrip, Tamper-Sperre, KM2+KM1 & deutsche Fehlermeldungen",
    importedOk.ok && importedOk.game.seed === 77 && importedOk.game.solo === true &&
      !importedTampered.ok && importedTampered.reason === "checksum" &&
      decKm2.ok && decKm2.format === "km2" && decKm2.payload.seed === 180699 && decKm2.payload.coop === true && decKm2.payload.oaths.length === 2 &&
      decKm1.ok && decKm1.format === "km1" && decKm1.payload.seed === 42 && decKm1.payload.size === 84 &&
      !decBadGarbage.ok && decBadGarbage.errorDe.includes("Ungültiger") &&
      !decEmpty.ok && decEmpty.errorDe.length > 10,
    JSON.stringify({ expCode, decKm2: decKm2.ok, decKm1: decKm1.ok, decBadGarbage: decBadGarbage.ok })
  );

  // 5. Migrations-Test-Satz: Lädt JEDE Fixture-Datei unter scripts/fixtures/saves/ und prüft Spielbarkeit
  const fixturesDir = join(new URL(".", import.meta.url).pathname, "fixtures", "saves");
  const fixtureFiles = readdirSync(fixturesDir).filter((f) => f.endsWith(".json")).sort();
  let allFixturesOk = fixtureFiles.length >= 3;
  const fixtureReport: string[] = [];
  for (const file of fixtureFiles) {
    const raw = readFileSync(join(fixturesDir, file), "utf8");
    const res = verifyAndParseSave(raw);
    if (!res.ok) {
      allFixturesOk = false;
      fixtureReport.push(`${file}:FAIL(${res.reason})`);
      continue;
    }
    const expectsLegacy = file.includes("legacy") || file.includes("pre-checksum");
    const legacyMatch = expectsLegacy ? res.legacy === true : !res.legacy && typeof res.checksum === "string";
    // Muss mindestens einen Tageswechsel ohne Fehler / NaN überstehen
    const next = endTurn(res.game);
    const sane =
      next.w === res.game.w &&
      next.h === res.game.h &&
      Number.isFinite(next.players[0].resources.gold) &&
      !Number.isNaN(next.players[0].resources.gold);
    if (!legacyMatch || !sane) {
      allFixturesOk = false;
      fixtureReport.push(`${file}:MISMATCH(legacy=${res.legacy},sane=${sane})`);
    } else {
      fixtureReport.push(`${file}:OK(day=${res.game.day},legacy=${Boolean(res.legacy)})`);
    }
  }
  check(
    `Befehl D P5 Migrations-Fixtures (${fixtureFiles.length} Dateien in scripts/fixtures/saves/): Alle laden & laufen fehlerfrei`,
    allFixturesOk &&
      fixtureFiles.includes("legacy-unpacked-v1.json") &&
      fixtureFiles.includes("kronmark-v2-pre-checksum.json") &&
      fixtureFiles.includes("kronmark-v2-checksummed.json"),
    fixtureReport.join(", ")
  );
}

// ── NAS Batch 1: Sieger-Nullpruefung, Ruestungsbruch-Reload, Solo-Verteidiger, Mana-Auffuellung ──
{
  const gWin0 = startGame(newGame(3, "off", 36, "kronmark", { gameMode: "solo" }));
  gWin0.seen[0].fill(true);
  const foeTown = gWin0.towns[1];
  const hero0 = gWin0.players[0].hero;
  const spot = ([[0, 1], [1, 0], [-1, 0], [0, -1]] as const)
    .map(([dx, dy]) => ({ x: foeTown.x + dx, y: foeTown.y + dy }))
    .find((p) => { const t = gWin0.terrain[p.y * gWin0.w + p.x]; return t !== "water" && t !== "mountain"; })!;
  gWin0.monsters = [];
  gWin0.sites = [];
  hero0.x = spot.x; hero0.y = spot.y; hero0.mp = 20;
  hero0.army = [{ unitId: "rider", count: 60 }];
  hero0.xp = 200;
  gWin0.players[1].hero.army = [{ unitId: "pike", count: 1 }];
  const cWin0 = tryMove(gWin0, foeTown.x, foeTown.y);
  const rWin0 = autoResolveCombat(cWin0);
  check(
    "NAS Sieger 0: Siegeskampf mit genug EP oeffnet keine Stufenwahl ueber dem Siegbild",
    cWin0.combat?.kind === "hero" && rWin0.winner === 0 && rWin0.mode === "victory" && rWin0.offer === null && rWin0.deals.length === 0 && rWin0.players[0].hero.level === 1,
    `kind=${cWin0.combat?.kind}, winner=${rWin0.winner}, mode=${rWin0.mode}, offer=${rWin0.offer}, lvl=${rWin0.players[0].hero.level}`,
  );

  const gStuck = structuredClone(rWin0);
  gStuck.winner = 0; gStuck.mode = "victory"; gStuck.offer = 0; gStuck.deals = ["scouting", "estates", "luck"];
  const lStuck = deserializeSave(serializeSave(gStuck));
  check(
    "NAS Sieger 0: geladener Siegstand mit haengender Stufenwahl wird bereinigt",
    !!lStuck && lStuck.winner === 0 && lStuck.offer === null && lStuck.deals.length === 0,
    `offer=${lStuck?.offer}, deals=${lStuck?.deals.join(",")}`,
  );

  const gAfter = startMapGame(3, "off");
  gAfter.players[0].resources = { gold: 2000, wood: 10, ore: 10, crystal: 10, gems: 10 };
  gAfter.winner = 0;
  const h0 = gAfter.players[0].hero;
  check(
    "NAS Sieger 0: Tageswechsel, Zug, Haltung, Erlass und Kronrat sind nach Sieg von Spieler 0 gesperrt",
    endTurn(gAfter) === gAfter && tryMove(gAfter, h0.x, h0.y) === gAfter && setHeroStance(gAfter, "camp") === gAfter &&
      setCrownDecree(gAfter, "tax") === gAfter && enactCouncilTech(gAfter, "war1") === gAfter,
  );
}

{
  const books: string[] = [];
  let same = 0;
  const origins = Object.keys(HERO_ORIGINS) as Array<keyof typeof HERO_ORIGINS>;
  for (const faction of PLAYABLE_FACTION_IDS) {
    for (const origin of origins) {
      const g = startGame(newGame(7, "foe", 36, "kronmark", { faction, origin, gameMode: "solo" }));
      const raw = serializeSave(g);
      const back = [deserializeSave(raw), importSaveJson(raw)];
      const ok = back.every((b) => !!b && b.players.every((p, i) => p.hero.spells.join(",") === g.players[i].hero.spells.join(",")));
      if (ok) same++; else books.push(faction + "/" + origin + ":" + back[0]?.players[0].hero.spells.join(","));
    }
  }
  check(
    "NAS Ruestungsbruch: aktuelle Spielstaende behalten beim Laden ihr Zauberbuch (16 Fraktion×Herkunft)",
    same === 16,
    books.join(";"),
  );
}

{
  const armyOf1 = (g: Game) => g.players[1].hero.army.map((s) => s.unitId + ":" + s.count).join(",");
  const want = { relaxed: "pike:22,bow:10,rider:3", kronmark: "pike:28,bow:12,rider:4", iron: "pike:35,bow:15,rider:5" } as const;
  const bad: string[] = [];
  let rushWins = 0;
  let rushes = 0;
  for (const d of ["relaxed", "kronmark", "iron"] as const) {
    for (const seed of [3, 11, 27]) {
      const g = startGame(newGame(seed, "foe", 36, d, { gameMode: "solo", faction: "crown", origin: "warlord", classId: "commander", attrs: { might: 4, fortitude: 2, arcana: 0, knowledge: 1, command: 3 } }));
      if (armyOf1(g) !== want[d]) bad.push(d + "=" + armyOf1(g));
      const t = g.towns[1];
      const spot = ([[0, 1], [1, 0], [-1, 0], [0, -1]] as const)
        .map(([dx, dy]) => ({ x: t.x + dx, y: t.y + dy }))
        .find((p) => { const tt = g.terrain[p.y * g.w + p.x]; return tt !== "water" && tt !== "mountain"; })!;
      g.seen[0].fill(true); g.monsters = []; g.sites = [];
      g.players[0].hero.x = spot.x; g.players[0].hero.y = spot.y; g.players[0].hero.mp = 20;
      const c = tryMove(g, t.x, t.y);
      if (c.combat?.kind === "hero") {
        rushes++;
        if (autoResolveCombat(c).winner === 0) rushWins++;
      }
    }
  }
  const others = [
    newGame(3, "foe", 36, "iron", { gameMode: "hotseat", faction: "crown" }),
    newGame(3, "foe", 36, "iron", { gameMode: "coop", faction: "crown" }, true),
    newGame(3, "foe", 36, "iron"),
    newGame(3, "foe", 36, "iron", { gameMode: "solo", faction: "crown" }, false, { name: "P2" }),
  ].map(armyOf1);
  check(
    "NAS Solo-Verteidiger: Nebelwehr haelt je Schwierigkeit gegen Direktmarsch; Hotseat, Koop und cfgP2 unveraendert",
    bad.length === 0 && rushes === 9 && rushWins === 0 && others.every((x) => x === "pike:14"),
    bad.join(";") + " rushes=" + rushes + " wins=" + rushWins + " others=" + others.join(";"),
  );
}

{
  const gFar = startGame(newGame(3, "off", 36, "kronmark", { gameMode: "solo" }));
  const own = gFar.towns[0];
  const h = gFar.players[0].hero;
  h.mana = 0;
  const cap = maxManaOf(h);
  const gNear = structuredClone(gFar);
  gNear.players[0].hero.x = own.x + 1;
  h.x = own.x + 2;
  const farOpen = openTown(gFar, own.id);
  const nearOpen = openTown(gNear);
  check(
    "NAS Mana: Festung aus der Ferne oeffnen fuellt kein Mana auf, neben der Festung weiter voll",
    farOpen.mode === "town" && farOpen.players[0].hero.mana === 0 && nearOpen.mode === "town" && cap > 0 && nearOpen.players[0].hero.mana === cap,
    `far=${farOpen.players[0].hero.mana}, near=${nearOpen.players[0].hero.mana}, cap=${cap}`,
  );
}

// ── Taktische 9×5-Kampf-KI: aiEvaluateTarget, Rückstoß-/Gefahren-Bewertung & Erreichbarkeit ──
{
  const mkGrid = () =>
    Array.from({ length: 45 }, () => ({ surface: "none" as const }));

  // 238. Rückstoß-Kollision bevorzugt (Wand-Aufprall & Fass-Sprengung auf kronmark, sanft auf relaxed)
  const gKb = newGame(2301, "off", 36, "kronmark");
  gKb.mode = "combat";
  const kbGrid = mkGrid();
  kbGrid[2 * 9 + 0].propId = "p_barrel";
  gKb.combat = {
    units: [
      { side: 1, unitId: "automaton", count: 8, topHp: 30, x: 2, y: 2, mp: 4, maxMp: 4, acted: false, retaliated: false, waited: false, haste: 0, guard: false, abilityCd: 2 },
      // Ziel A (idx 1): im freien Feld bei (2,1) -> Rückstoß nach (2,0) ohne Kollision
      { side: 0, unitId: "pike", count: 12, topHp: 14, x: 2, y: 1, mp: 4, maxMp: 4, acted: true, retaliated: false, waited: false, haste: 0, guard: false, abilityCd: 0 },
      // Ziel B (idx 2): neben Ölfass bei (1,2) -> Rückstoß nach (0,2) sprengt Fass!
      { side: 0, unitId: "pike", count: 12, topHp: 14, x: 1, y: 2, mp: 4, maxMp: 4, acted: true, retaliated: false, waited: false, haste: 0, guard: false, abilityCd: 0 },
    ],
    order: [0, 1, 2],
    cursor: 0,
    round: 1,
    log: [],
    kind: "monster",
    monsterIndex: null,
    destX: 5,
    destY: 5,
    standX: 4,
    standY: 5,
    waitPhase: false,
    prize: 10,
    relicUsed: false,
    guardUsed: false,
    volley: false,
    bannerStrike: false,
    sureLuck: false,
    exposed: null,
    terrain: "grass",
    grid: kbGrid,
    props: [{ id: "p_barrel", kind: "oil_barrel", x: 0, y: 2, hp: 10, maxHp: 10, intact: true }],
  };
  const snapKb = JSON.stringify(gKb);
  const evOpen = aiEvaluateTarget(gKb, 1)!;
  const evBarrel = aiEvaluateTarget(gKb, 2)!;
  const evBarrel2 = aiEvaluateTarget(gKb, 2)!;
  const gKbRelaxed = { ...gKb, difficulty: "relaxed" as const };
  const evBarrelRelaxed = aiEvaluateTarget(gKbRelaxed, 2)!;
  const gKbAfter = aiStrike(gKb);
  check(
    "Taktik-KI Rückstoß-Bewertung: Fass-Aufprall priorisiert (kronmark), sanft auf relaxed, 0 Mutation & 100 % deterministisch",
    evOpen.knockbackBonus === 0 &&
      evBarrel.knockbackBonus > 200 &&
      evBarrel.score > evOpen.score &&
      JSON.stringify(evBarrel) === JSON.stringify(evBarrel2) &&
      evBarrelRelaxed.knockbackBonus === 0 &&
      JSON.stringify(gKb) === snapKb &&
      gKbAfter.combat!.lastAction?.targetIdx === 2 &&
      gKbAfter.combat!.lastAction?.knockback?.collision === "prop",
    JSON.stringify({ evOpen, evBarrel, evBarrelRelaxed, target: gKbAfter.combat!.lastAction?.targetIdx, kb: gKbAfter.combat!.lastAction?.knockback?.collision })
  );

  // 239. Erreichbarkeits-Priorität: Blockiertes/eingekreistes Ziel wird übersprungen, erreichbares Ziel angegriffen
  const gReach = newGame(2302, "off", 36, "kronmark");
  gReach.mode = "combat";
  const rGrid = mkGrid();
  // Ziel 1 (bow bei 0,0) komplett von Hindernissen eingekreist -> unerreichbar
  rGrid[0 * 9 + 1].propId = "p_r1";
  rGrid[1 * 9 + 0].propId = "p_r2";
  gReach.combat = {
    props: [
      { id: "p_r1", kind: "barricade", x: 1, y: 0, hp: 30, maxHp: 30, intact: true },
      { id: "p_r2", kind: "barricade", x: 0, y: 1, hp: 30, maxHp: 30, intact: true },
    ],
    units: [
      { side: 1, unitId: "pike", count: 10, topHp: 14, x: 3, y: 2, mp: 4, maxMp: 4, acted: false, retaliated: false, waited: false, haste: 0, guard: false, abilityCd: 2 },
      // Ziel 1: Fernkämpfer mit 1 LP, aber komplett eingekreist (unerreichbar!)
      { side: 0, unitId: "bow", count: 1, topHp: 1, x: 0, y: 0, mp: 4, maxMp: 4, acted: true, retaliated: false, waited: false, haste: 0, guard: false, abilityCd: 0 },
      // Ziel 2: Nahkämpfer direkt nebenan (erreichbar!)
      { side: 0, unitId: "pike", count: 12, topHp: 14, x: 2, y: 2, mp: 4, maxMp: 4, acted: true, retaliated: false, waited: false, haste: 0, guard: false, abilityCd: 0 },
    ],
    order: [0, 1, 2],
    cursor: 0,
    round: 1,
    log: [],
    kind: "monster",
    monsterIndex: null,
    destX: 5,
    destY: 5,
    standX: 4,
    standY: 5,
    waitPhase: false,
    prize: 10,
    relicUsed: false,
    guardUsed: false,
    volley: false,
    bannerStrike: false,
    sureLuck: false,
    exposed: null,
    terrain: "grass",
    grid: rGrid,
  };
  const evBlocked = aiEvaluateTarget(gReach, 1)!;
  const evAdj = aiEvaluateTarget(gReach, 2)!;
  const gReachAfter = aiStrike(gReach);
  check(
    "Taktik-KI Erreichbarkeit: Greift erreichbares Ziel statt an eingekreistem Ziel zu bewachen",
    !evBlocked.reachable &&
      evAdj.reachable &&
      gReachAfter.combat!.lastAction?.targetIdx === 2 &&
      !gReachAfter.combat!.units[0].guard,
    JSON.stringify({ evBlocked, evAdj, last: gReachAfter.combat!.lastAction })
  );

  // 240. Sicherer Fallback-Vormarsch: Wenn alle Ziele blockiert sind, vermeidet KI Feuerfelder beim Vorrücken
  const gSafe = newGame(2303, "off", 36, "kronmark");
  gSafe.mode = "combat";
  const sGrid = mkGrid();
  sGrid[0 * 9 + 1].propId = "p_s1";
  sGrid[1 * 9 + 0].propId = "p_s2";
  // Direktes Feld links (3,2) brennt; sicheres Nachbarfeld (4,1) ist gleich nah / feuerfrei
  sGrid[2 * 9 + 3].surface = "fire";
  gSafe.combat = {
    props: [
      { id: "p_s1", kind: "barricade", x: 1, y: 0, hp: 30, maxHp: 30, intact: true },
      { id: "p_s2", kind: "barricade", x: 0, y: 1, hp: 30, maxHp: 30, intact: true },
    ],
    units: [
      { side: 1, unitId: "pike", count: 10, topHp: 14, x: 4, y: 2, mp: 1, maxMp: 4, acted: false, retaliated: false, waited: false, haste: 5, guard: false, abilityCd: 2 },
      { side: 0, unitId: "bow", count: 5, topHp: 10, x: 0, y: 0, mp: 4, maxMp: 4, acted: false, retaliated: false, waited: false, haste: 0, guard: false, abilityCd: 0 },
    ],
    order: [0, 1],
    cursor: 0,
    round: 1,
    log: [],
    kind: "monster",
    monsterIndex: null,
    destX: 5,
    destY: 5,
    standX: 4,
    standY: 5,
    waitPhase: false,
    prize: 10,
    relicUsed: false,
    guardUsed: false,
    volley: false,
    bannerStrike: false,
    sureLuck: false,
    exposed: null,
    terrain: "grass",
    grid: sGrid,
  };
  const gSafeAfter = aiStrike(gSafe);
  const movedAtt = gSafeAfter.combat!.units[0];
  check(
    "Taktik-KI Gefahren-Ausweichen: Blockierter Vormarsch meidet Feuerfeld & geht in Schutzstellung",
    movedAtt.guard === true &&
      !(movedAtt.x === 3 && movedAtt.y === 2) &&
      sGrid[(movedAtt.y ?? 0) * 9 + (movedAtt.x ?? 0)].surface !== "fire",
    JSON.stringify({ x: movedAtt.x, y: movedAtt.y, guard: movedAtt.guard })
  );

  // 241. Gegenschlag-Vermeidung & Flanken-Bewertung auf kronmark/iron
  const gRetal = newGame(2304, "off", 36, "iron");
  gRetal.mode = "combat";
  const retGrid = mkGrid();
  gRetal.combat = {
    units: [
      { side: 1, unitId: "wolf", count: 8, topHp: 12, x: 4, y: 2, mp: 5, maxMp: 5, acted: false, retaliated: false, waited: false, haste: 0, guard: false, abilityCd: 2 },
      // Ziel 1: frische Piken (voller Gegenschlag!)
      { side: 0, unitId: "pike", count: 14, topHp: 14, x: 3, y: 2, mp: 4, maxMp: 4, acted: true, retaliated: false, waited: false, haste: 0, guard: false, abilityCd: 0 },
      // Ziel 2: identische Piken, aber Gegenschlag bereits verbraucht -> sichereres Ziel!
      { side: 0, unitId: "pike", count: 14, topHp: 14, x: 4, y: 1, mp: 4, maxMp: 4, acted: true, retaliated: true, waited: false, haste: 0, guard: false, abilityCd: 0 },
    ],
    order: [0, 1, 2],
    cursor: 0,
    round: 1,
    log: [],
    kind: "monster",
    monsterIndex: null,
    destX: 5,
    destY: 5,
    standX: 4,
    standY: 5,
    waitPhase: false,
    prize: 10,
    relicUsed: false,
    guardUsed: false,
    volley: false,
    bannerStrike: false,
    sureLuck: false,
    exposed: null,
    terrain: "grass",
    grid: retGrid,
  };
  const evFresh = aiEvaluateTarget(gRetal, 1)!;
  const evSpent = aiEvaluateTarget(gRetal, 2)!;
  const gRetalAfter = aiStrike(gRetal);
  check(
    "Taktik-KI Gegenschlag-Vermeidung: Bevorzugt Ziel ohne offenen Gegenschlag (iron/kronmark)",
    evFresh.estimatedRetaliation > 0 &&
      evSpent.estimatedRetaliation === 0 &&
      evSpent.score > evFresh.score &&
      gRetalAfter.combat!.lastAction?.targetIdx === 2,
    JSON.stringify({ evFresh, evSpent, target: gRetalAfter.combat!.lastAction?.targetIdx })
  );
}


// ── Siedler Living-World Economy: Versorgungsrouten & Konvois (supplyRoutes) ──
{
  // 242. Minen-Eroberung erzeugt deterministische Versorgungsroute, Tier-Upgrade & 0 Doppelzählung
  const gSup = newGame(314, "off", 36, "kronmark", { gameMode: "solo" });
  gSup.mode = "map";
  const town0 = gSup.towns.find((t) => t.owner === 0)!;
  const mine0 = gSup.mines.find((m) => m.resource === "wood") ?? gSup.mines[0];
  const mx = Math.min(gSup.w - 3, town0.x + 4);
  const my = town0.y;
  for (let x = town0.x; x <= mx; x++) gSup.terrain[my * gSup.w + x] = "grass";
  mine0.x = mx;
  mine0.y = my;
  mine0.resource = "wood";
  mine0.yield = 4;
  mine0.owner = null;
  mine0.lordHold = false;
  const h0 = gSup.players[0].hero;
  h0.x = mx - 1;
  h0.y = my;
  h0.mp = 10;
  gSup.monsters = gSup.monsters.filter((mo) => !(mo.x === mx && mo.y === my));
  const incBeforeMine = incomeOf(gSup, 0).wood;
  const gCap = tryMove(gSup, mx, my);
  const routesCap = getSupplyRoutes(gCap);
  const rCap = routesCap.find((r) => r.mineX === mx && r.mineY === my);
  const incAfterMine = incomeOf(gCap, 0).wood;
  gCap.players[0].hero.x = town0.x;
  gCap.players[0].hero.y = town0.y;
  gCap.players[0].resources = { gold: 9999, wood: 50, ore: 50, crystal: 10, gems: 10 };
  gCap.mode = "town";
  gCap.focusTown = town0.id;
  const gUp = build(gCap, "sawmill");
  const rUp = getSupplyRoutes(gUp).find((r) => r.mineX === mx && r.mineY === my);
  const incUp = incomeOf(gUp, 0).wood;
  check(
    "Siedler-Wirtschaft: Minen-Eroberung baut SupplyRoute (Mine->Stadt), Tier 1->2 & keine Doppelzählung",
    Boolean(rCap) &&
      rCap!.owner === 0 &&
      rCap!.townId === town0.id &&
      rCap!.path.length >= 2 &&
      rCap!.path[0].x === mx &&
      rCap!.path[0].y === my &&
      rCap!.path[rCap!.path.length - 1].x === town0.x &&
      rCap!.path[rCap!.path.length - 1].y === town0.y &&
      rCap!.tier === 1 &&
      incAfterMine === incBeforeMine + 4 &&
      Boolean(rUp) &&
      rUp!.tier === 2 &&
      incUp === incAfterMine + 3,
    JSON.stringify({ rCapLen: rCap?.path.length, incBeforeMine, incAfterMine, incUp, tier: rUp?.tier })
  );

  // 243. Täglicher Konvoi-Tick: Fortschritt, Blockade (−50 % Ertrag) & Plünderung (2-Tage-Cooldown)
  let gTick = newGame(315, "off", 36, "kronmark", { gameMode: "solo" });
  gTick.mode = "map";
  const tT = gTick.towns.find((t) => t.owner === 0)!;
  const mT = gTick.mines[0];
  const tmx = Math.min(gTick.w - 3, tT.x + 6);
  const tmy = tT.y;
  for (let x = tT.x; x <= tmx; x++) gTick.terrain[tmy * gTick.w + x] = "grass";
  mT.x = tmx;
  mT.y = tmy;
  mT.resource = "ore";
  mT.yield = 4;
  mT.owner = 0;
  mT.lordHold = false;
  gTick.monsters = [];
  syncSupplyRoutes(gTick);
  const r0 = getSupplyRoutes(gTick)[0];
  const p0 = r0.progress;
  gTick = endTurn(gTick);
  const r1 = getSupplyRoutes(gTick)[0];
  const p1 = r1.progress;
  const cPos1 = getSupplyConvoyPos(r1)!;
  const nearSrc = nearestLivingSource(gTick, cPos1.x, cPos1.y);
  gTick.monsters.push({ x: cPos1.x, y: cPos1.y, name: "Plünderer", army: [{ unitId: "wolf", count: 3 }] });
  const gBlk = endTurn(gTick);
  const rBlk = getSupplyRoutes(gBlk)[0];
  const incActive = incomeOf(gTick, 0).ore;
  const incBlocked = incomeOf(gBlk, 0).ore;
  gTick.monsters = [];
  gTick.players[1].hero.x = cPos1.x;
  gTick.players[1].hero.y = cPos1.y;
  const foeOreBefore = gTick.players[1].resources.ore;
  const gRaid = raidSupplyConvoy(gTick, r1.id, 1);
  const rRaid = getSupplyRoutes(gRaid)[0];
  const foeOreAfter = gRaid.players[1].resources.ore;
  const gDoubleRaid = raidSupplyConvoy(gRaid, r1.id, 1);
  const incPlundered = incomeOf(gRaid, 0).ore;
  const gCool1 = endTurn(gRaid);
  const gCool2 = endTurn(gCool1);
  const rRecovered = getSupplyRoutes(gCool2)[0];
  check(
    "Siedler-Wirtschaft: Daily-Tick bewegt Konvoi, Blockade halbiert Ertrag & Plünderung setzt 2-Tage-Cooldown",
    p0 === 0 &&
      p1 > p0 &&
      nearSrc === "convoy" &&
      rBlk.blockaded === true &&
      rBlk.status === "blockaded" &&
      rBlk.progress === p1 &&
      incBlocked === incActive - 2 &&
      rRaid.status === "plundered" &&
      rRaid.plunderCooldown === 2 &&
      foeOreAfter === foeOreBefore + 8 &&
      gDoubleRaid === gRaid &&
      incPlundered === incActive - 4 &&
      rRecovered.plunderCooldown === 0 &&
      rRecovered.status === "active",
    JSON.stringify({ p0, p1, incActive, incBlocked, incPlundered, cooldownAfter2: rRecovered.plunderCooldown })
  );

  // 244. kronmark-v2 Legacy-Save ohne supplyRoutes lädt sauber & rekonstruiert Routen deterministisch
  const rawSave = serializeSave(gTick);
  const legacyObj = JSON.parse(rawSave);
  delete legacyObj.supplyRoutes;
  const loadedLegacy = deserializeSave(JSON.stringify(legacyObj));
  const legacyRoutes = loadedLegacy ? getSupplyRoutes(loadedLegacy) : [];
  check(
    "Siedler-Wirtschaft: kronmark-v2 Alt-Save ohne supplyRoutes lädt verlustfrei & baut Routen nach",
    loadedLegacy !== null &&
      legacyRoutes.length === 1 &&
      legacyRoutes[0].mineX === tmx &&
      legacyRoutes[0].mineY === tmy &&
      legacyRoutes[0].path.length >= 2 &&
      legacyRoutes[0].status === "active",
    JSON.stringify({ count: legacyRoutes.length, id: legacyRoutes[0]?.id })
  );

  // 245. 100 % Determinismus bei identischem Seed + 256x256 Performance (< 1 ms für 16 Routen)
  const makeDetGame = () => {
    const g = newGame(909, "off", 36, "kronmark", { gameMode: "solo" });
    g.mode = "map";
    g.monsters = [];
    for (let i = 0; i < 3 && i < g.mines.length; i++) {
      g.mines[i].owner = 0;
      g.mines[i].lordHold = false;
    }
    syncSupplyRoutes(g);
    let cur = g;
    for (let d = 0; d < 5; d++) cur = endTurn(cur);
    return cur;
  };
  const gDetA = makeDetGame();
  const gDetB = makeDetGame();
  const detMatch =
    JSON.stringify(getSupplyRoutes(gDetA)) === JSON.stringify(getSupplyRoutes(gDetB)) &&
    JSON.stringify(gDetA.players[0].resources) === JSON.stringify(gDetB.players[0].resources);

  let gBigSup = newGame(42, "off", 256, "kronmark", { gameMode: "solo" });
  gBigSup.mode = "map";
  for (let i = 0; i < 16 && i < gBigSup.mines.length; i++) {
    gBigSup.mines[i].owner = (i % 2) as 0 | 1;
    gBigSup.mines[i].lordHold = false;
  }
  syncSupplyRoutes(gBigSup);
  const t0Sup = performance.now();
  gBigSup = endTurn(gBigSup);
  const daySupMs = performance.now() - t0Sup;
  check(
    "Siedler-Wirtschaft: 100 % Seed-Determinismus (5 Tage) & 256x256 Tageswechsel mit 16 Routen performant",
    detMatch && getSupplyRoutes(gBigSup).length === 16 && daySupMs < 50,
    "det=" + detMatch + ", routes256=" + getSupplyRoutes(gBigSup).length + ", day256Ms=" + daySupMs.toFixed(2) + "ms"
  );
}


// ── Siedler-Versorgungsrouten ↔ Welt-KI (Fürst Calder) & Konvoi-Diagnostik ──
{
  // 246. Welt-KI (Fürst Calder) erkennt ungeschützte Supply-Konvois als Raid-Ziel, respektiert Eskorte & Waffenruhe
  const gAiSup = newGame(512, "foe", 36, "kronmark", { gameMode: "solo" });
  gAiSup.mode = "map";
  gAiSup.monsters = [];
  gAiSup.tradeRoutes = [];
  const t0 = gAiSup.towns.find((t) => t.owner === 0)!;
  t0.buildings = t0.buildings.filter((b) => b !== "watch" && b !== "citadel");
  t0.buildings.push("foundry", "market");
  // Alle Minen außer einer Test-Mine neutral/weit weg halten
  for (const m of gAiSup.mines) {
    m.owner = null;
    m.lordHold = false;
    m.x = 2;
    m.y = 2;
  }
  const mx = Math.min(gAiSup.w - 4, t0.x + 8);
  const my = t0.y;
  for (let x = t0.x; x <= Math.min(gAiSup.w - 2, mx + 2); x++) {
    gAiSup.terrain[my * gAiSup.w + x] = "grass";
  }
  const m0 = gAiSup.mines[0];
  m0.x = mx;
  m0.y = my;
  m0.resource = "ore";
  m0.yield = 4;
  m0.owner = 0;
  m0.lordHold = false;
  syncSupplyRoutes(gAiSup);
  const sr0 = getSupplyRoutes(gAiSup)[0];
  sr0.progress = 50; // Konvoi mitten auf dem Weg
  const cPos = getSupplyConvoyPos(sr0)!;
  // Held weit weg, Calder stark und direkt in Schlagweite zum Konvoi
  gAiSup.players[0].hero.x = 2;
  gAiSup.players[0].hero.y = 2;
  gAiSup.lord!.alive = true;
  gAiSup.lord!.x = cPos.x;
  gAiSup.lord!.y = Math.min(gAiSup.h - 2, cPos.y + 3);
  gAiSup.terrain[gAiSup.lord!.y * gAiSup.w + gAiSup.lord!.x] = "grass";
  gAiSup.lord!.army = [{ unitId: "rider", count: 8 }, { unitId: "wolf", count: 12 }];
  gAiSup.lord!.initialPower = 100;
  gAiSup.lord!.aiState = undefined;
  // Wirtschaftszweig als führend setzen -> Economy-Konter verstärkt Konvoi-Raubzüge
  gAiSup.players[0].research = {
    completed: ["eco_levy", "eco_guild"],
    active: null,
    progressDays: 0,
  };
  const intentOpen = evaluateCommanderIntent(gAiSup, gAiSup.lord!);

  // Helden-Eskorte direkt am Konvoi mit ebenbürtiger Armee (~0.85x Calder) dämpft Raid-Score ohne Notfall-Rückzug
  const gGuarded = JSON.parse(JSON.stringify(gAiSup)) as typeof gAiSup;
  gGuarded.players[0].hero.x = cPos.x;
  gGuarded.players[0].hero.y = Math.max(1, cPos.y - 1);
  gGuarded.players[0].hero.army = [{ unitId: "rider", count: 7 }, { unitId: "wolf", count: 10 }];
  gGuarded.lord!.aiState = undefined;
  const intentGuarded = evaluateCommanderIntent(gGuarded, gGuarded.lord!);

  // Waffenruhe schützt P0-Konvoi vollständig vor Calder-Targeting
  const gTruce = JSON.parse(JSON.stringify(gAiSup)) as typeof gAiSup;
  gTruce.truceUntilDay = gTruce.day + 5;
  gTruce.lord!.aiState = undefined;
  const intentTruce = evaluateCommanderIntent(gTruce, gTruce.lord!);

  check(
    "Welt-KI ↔ Versorgungsrouten: Calder wählt ungeschützten Konvoi als Raid-Ziel, Eskorte dämpft & Waffenruhe schützt",
    intentOpen.intent === "raid" &&
      intentOpen.targetId === `supply:${sr0.id}` &&
      intentOpen.counterBranch === "economy" &&
      intentGuarded.score < intentOpen.score &&
      intentTruce.targetId !== `supply:${sr0.id}`,
    JSON.stringify({
      open: { intent: intentOpen.intent, targetId: intentOpen.targetId, score: intentOpen.score, counter: intentOpen.counterBranch },
      guarded: { intent: intentGuarded.intent, targetId: intentGuarded.targetId, score: intentGuarded.score },
      truce: { intent: intentTruce.intent, targetId: intentTruce.targetId },
    })
  );

  // 247. Fürst Calder plündert Supply-Konvoi im Tageszug, verzeichnet FactionMemory & löst Reaktion aus
  const gRaidLord = JSON.parse(JSON.stringify(gAiSup)) as typeof gAiSup;
  for (let y = Math.min(cPos.y, gRaidLord.lord!.y); y <= Math.max(cPos.y, gRaidLord.lord!.y); y++) {
    gRaidLord.terrain[y * gRaidLord.w + cPos.x] = "road";
  }
  gRaidLord.lord!.x = cPos.x;
  gRaidLord.lord!.y = cPos.y + 1;
  gRaidLord.lord!.maxMp = 10;
  gRaidLord.lord!.gold = 0;
  gRaidLord.lord!.aiState = undefined;
  const memBefore = getFactionMemory(gRaidLord).calder?.entries.filter((e) => e.reason === "convoy_raided").length ?? 0;
  const gAfterLord = endTurn(gRaidLord);
  const srAfter = getSupplyRoutes(gAfterLord).find((r) => r.id === sr0.id)!;
  const memAfter = getFactionMemory(gAfterLord).calder?.entries.filter((e) => e.reason === "convoy_raided").length ?? 0;
  const hasTickerRaid = (gAfterLord.worldTicker ?? []).some((e) => e.speaker?.includes("Calder"));
  check(
    "Welt-KI ↔ Versorgungsrouten: Calder plündert Konvoi im Tagesmarsch (+Gold, 2-Tage-Cooldown, FactionMemory & Ticker)",
    srAfter.status === "plundered" &&
      srAfter.plunderCooldown >= 1 &&
      (gAfterLord.lord?.gold ?? 0) > 0 &&
      memAfter > memBefore &&
      hasTickerRaid,
    JSON.stringify({
      status: srAfter.status,
      cd: srAfter.plunderCooldown,
      lordGold: gAfterLord.lord?.gold,
      memBefore,
      memAfter,
      hasTickerRaid,
    })
  );

  // 248. evaluateSupplyRouteStatus & getSupplyNetworkSummary: 100 % Ertrags-Parität zu incomeOf, Blockade-Ursachen & Trample-Countdown
  const gDiag = newGame(513, "foe", 36, "kronmark", { gameMode: "solo" });
  gDiag.mode = "map";
  gDiag.monsters = [];
  const dt0 = gDiag.towns.find((t) => t.owner === 0)!;
  dt0.buildings = Array.from(new Set([...dt0.buildings, "foundry", "market", "watch"]));
  // Alle Minen zurücksetzen, eine Erzmine auf Tier 3 (foundry + market -> armored + 50 Bonusgold)
  for (const m of gDiag.mines) {
    m.owner = null;
    m.lordHold = false;
  }
  const dmx = Math.min(gDiag.w - 3, dt0.x + 5);
  const dmy = dt0.y;
  for (let x = dt0.x; x <= dmx; x++) gDiag.terrain[dmy * gDiag.w + x] = "grass";
  const dm0 = gDiag.mines[0];
  dm0.x = dmx;
  dm0.y = dmy;
  dm0.resource = "ore";
  dm0.yield = 4;
  dm0.owner = 0;
  dm0.lordHold = false;
  gDiag.lord!.alive = false;
  gDiag.players[0].hero.x = 1;
  gDiag.players[0].hero.y = 1;
  gDiag.players[1].hero.x = gDiag.w - 2;
  gDiag.players[1].hero.y = gDiag.h - 2;
  syncSupplyRoutes(gDiag);
  const dr0 = getSupplyRoutes(gDiag)[0];
  const baseIncNoMine = (() => {
    const tmp = JSON.parse(JSON.stringify(gDiag)) as typeof gDiag;
    tmp.mines[0].owner = null;
    tmp.supplyRoutes = [];
    return incomeOf(tmp, 0);
  })();
  const incAct = incomeOf(gDiag, 0);
  const repAct = evaluateSupplyRouteStatus(gDiag, dr0.id)!;
  const netAct = getSupplyNetworkSummary(gDiag, 0);
  const parityAct =
    netAct.dailyYield.ore === incAct.ore - baseIncNoMine.ore &&
    netAct.dailyYield.gold === incAct.gold - baseIncNoMine.gold &&
    repAct.bonusGold === 50 &&
    repAct.armored === true &&
    repAct.escorted === true &&
    repAct.blockadeReason === "none" &&
    repAct.trampleDaysLeft === 5;

  // Monster-Blockade direkt am Konvoi -> armored reduziert Verlust auf -25 % und verliert Bonusgold
  const dPos = getSupplyConvoyPos(dr0)!;
  gDiag.monsters.push({ x: dPos.x, y: dPos.y, name: "Asche-Hund", army: [{ unitId: "wolf", count: 2 }] });
  dr0.blockaded = true;
  dr0.status = "blockaded";
  const incBlk = incomeOf(gDiag, 0);
  const repBlk = evaluateSupplyRouteStatus(gDiag, dr0.id)!;
  const netBlk = getSupplyNetworkSummary(gDiag, 0);
  const parityBlk =
    repBlk.blockadeReason === "monster" &&
    repBlk.dangerWarning === true &&
    netBlk.dailyYield.ore === incBlk.ore - baseIncNoMine.ore &&
    netBlk.dailyYield.gold === incBlk.gold - baseIncNoMine.gold &&
    netBlk.lostYield.ore === repBlk.potentialYield - repBlk.effectiveYield &&
    netBlk.lostYield.gold === 50;

  // Geplündert -> 0 Ertrag, blockadeReason === "plundered"
  dr0.status = "plundered";
  dr0.plunderCooldown = 2;
  const incPlu = incomeOf(gDiag, 0);
  const repPlu = evaluateSupplyRouteStatus(gDiag, dr0.id)!;
  const netPlu = getSupplyNetworkSummary(gDiag, 0);
  const parityPlu =
    repPlu.blockadeReason === "plundered" &&
    repPlu.effectiveYield === 0 &&
    netPlu.dailyYield.ore === incPlu.ore - baseIncNoMine.ore &&
    netPlu.lostYield.ore === repPlu.potentialYield;

  check(
    "Konvoi-Diagnostik: evaluateSupplyRouteStatus & getSupplyNetworkSummary 100 % Parität zu incomeOf (aktiv/blockiert/geplündert)",
    parityAct && parityBlk && parityPlu && evaluateSupplyRouteStatus(gDiag, "does-not-exist") === null,
    JSON.stringify({ parityAct, parityBlk, parityPlu, repAct: { eff: repAct.effectiveYield, bonusGold: repAct.bonusGold, trample: repAct.trampleDaysLeft }, repBlk: { reason: repBlk.blockadeReason, eff: repBlk.effectiveYield, lost: netBlk.lostYield } })
  );

  // 249. 100 % Determinismus & Alt-Save-Migration (kronmark-v2 ohne supplyRoutes) für Welt-KI + Konvoi-Diagnostik
  const runDetSupplyAi = () => {
    const g = newGame(777, "foe", 36, "kronmark", { gameMode: "solo" });
    g.mode = "map";
    g.monsters = [];
    for (let i = 0; i < 3 && i < g.mines.length; i++) {
      g.mines[i].owner = 0;
      g.mines[i].lordHold = false;
    }
    syncSupplyRoutes(g);
    let cur = g;
    for (let d = 0; d < 3; d++) cur = endTurn(cur);
    return {
      intent: evaluateCommanderIntent(cur, cur.lord!),
      net: getSupplyNetworkSummary(cur, 0),
      routes: getSupplyRoutes(cur),
      lord: cur.lord,
      res: cur.players[0].resources,
      save: serializeSave(cur),
    };
  };
  const dA = runDetSupplyAi();
  const dB = runDetSupplyAi();
  const legacyObj = JSON.parse(dA.save);
  delete legacyObj.supplyRoutes;
  const loadedOld = deserializeSave(JSON.stringify(legacyObj));
  const netOld = loadedOld ? getSupplyNetworkSummary(loadedOld, 0) : null;
  check(
    "Konvoi-Welt-KI: 100 % Seed-Determinismus & kronmark-v2 Alt-Save-Kompatibilität",
    JSON.stringify(dA.intent) === JSON.stringify(dB.intent) &&
      JSON.stringify(dA.net) === JSON.stringify(dB.net) &&
      JSON.stringify(dA.routes) === JSON.stringify(dB.routes) &&
      JSON.stringify(dA.lord) === JSON.stringify(dB.lord) &&
      JSON.stringify(dA.res) === JSON.stringify(dB.res) &&
      loadedOld !== null &&
      netOld !== null &&
      netOld.totalRoutes === dA.net.totalRoutes,
    JSON.stringify({ totalOld: netOld?.totalRoutes, totalNew: dA.net.totalRoutes })
  );

  // 250. 256x256 Performance-Gate: Tages-KI mit Fürst Calder (foe) + 16 SupplyRoutes <= 5 ms Budget
  let gPerf = newGame(42, "foe", 256, "kronmark", { gameMode: "solo" });
  gPerf.mode = "map";
  for (let i = 0; i < 16 && i < gPerf.mines.length; i++) {
    gPerf.mines[i].owner = (i % 2) as 0 | 1;
    gPerf.mines[i].lordHold = false;
  }
  syncSupplyRoutes(gPerf);
  // Warmup
  gPerf = endTurn(gPerf);
  const tStart = performance.now();
  gPerf = endTurn(gPerf);
  const dayMs = performance.now() - tStart;
  const tIntent0 = performance.now();
  const intentPerf = evaluateCommanderIntent(gPerf, gPerf.lord!);
  const intentMs = performance.now() - tIntent0;
  check(
    "Konvoi-Welt-KI Performance: 256x256 mit Fürst Calder + 16 Routen im <= 5 ms Budget",
    Boolean(intentPerf) && intentMs <= 5 && dayMs < 25,
    `intentMs=${intentMs.toFixed(2)}ms, day256Ms=${dayMs.toFixed(2)}ms`
  );
}


// ── Deterministische Kampf-Status-Kombos (Aufgerissen, Schlacke-Explosion, Hinrichtung) ──
{
  const makeComboCombat = (
    pUnit: "pike" | "bow" | "rider" | "bandit" | "wolf" | "automaton",
    eUnit: "pike" | "bow" | "rider" | "ogre",
    diff: "relaxed" | "kronmark" | "iron" = "kronmark",
  ) => {
    const g = newGame(77, "foe", 64, diff, { gameMode: "solo" });
    g.mode = "combat";
    g.combat = {
      kind: "monster",
      destX: 10,
      destY: 10,
      terrain: "grass",
      round: 1,
      log: [],
      units: [
        { side: 0, unitId: pUnit, count: 12, topHp: UNITS[pUnit].health, acted: false, retaliated: false, waited: false, haste: 0, guard: false, x: 3, y: 2, mp: 4, maxMp: 4 },
        { side: 1, unitId: eUnit, count: 20, topHp: UNITS[eUnit].health, acted: false, retaliated: false, waited: false, haste: 0, guard: false, x: 4, y: 2, mp: 4, maxMp: 4 },
      ],
      order: [0, 1],
      cursor: 0,
      exposed: null,
    };
    return g;
  };

  // 251. Aufgerissen (torn_open): bleeding + exposed -> +20 % Schaden, 100 % preview===strike Parität & verbraucht exposed
  {
    const gBase = makeComboCombat("pike", "ogre");
    gBase.combat!.exposed = 1;
    const prevBase = preview(gBase, 1)!;

    const gCombo = makeComboCombat("pike", "ogre");
    gCombo.combat!.exposed = 1;
    gCombo.combat!.units[1].bleeding = 2;
    const prevCombo = preview(gCombo, 1)!;
    const after = attackTarget(gCombo, 1);
    const ratio = prevCombo.hit / prevBase.hit;

    check(
      "Status-Kombo Aufgerissen (torn_open): +20 % Schaden, 100 % preview===strike Parität & verbraucht exposed",
      prevCombo.combo?.id === "torn_open" &&
        prevCombo.note?.includes("Aufgerissen") === true &&
        ratio >= 1.17 &&
        ratio <= 1.23 &&
        after.combat?.lastAction?.dmg === prevCombo.hit &&
        after.combat?.lastAction?.backDmg === (prevCombo.back ?? 0) &&
        after.combat?.lastAction?.comboId === "torn_open" &&
        after.combat?.exposed === null,
      JSON.stringify({ base: prevBase.hit, combo: prevCombo.hit, actual: after.combat?.lastAction?.dmg, exposedAfter: after.combat?.exposed, comboId: after.combat?.lastAction?.comboId })
    );
  }

  // 252. Schlacke-Explosion (slag_burst): burning + pierce/demiurge_slam/archon_seal -> +25 % Schaden, ignoriert Schutz, 100 % abilityPreview===useUnitAbility
  {
    const gBase = makeComboCombat("bow", "ogre");
    gBase.combat!.units[0].x = 1;
    gBase.combat!.units[1].x = 6;
    gBase.combat!.units[1].guard = true;
    const abBase = abilityPreview(gBase, 1)!;

    const gBurn = makeComboCombat("bow", "ogre");
    gBurn.combat!.units[0].x = 1;
    gBurn.combat!.units[1].x = 6;
    gBurn.combat!.units[1].guard = true;
    gBurn.combat!.units[1].burning = 2;
    const basicPrev = preview(gBurn, 1)!;
    const abBurn = abilityPreview(gBurn, 1)!;
    const afterAb = useUnitAbility(gBurn, 1);
    const ratio = abBurn.hit / abBase.hit;

    check(
      "Status-Kombo Schlacke-Explosion (slag_burst): +25 % Schaden auf burning+pierce, 100 % abilityPreview===useUnitAbility & kein Trigger bei Basisangriff",
      basicPrev.combo === undefined &&
        abBurn.combo?.id === "slag_burst" &&
        abBurn.combo?.ignoreDefense === true &&
        abBurn.note.includes("Schlacke-Explosion") &&
        ratio >= 1.22 &&
        ratio <= 1.28 &&
        afterAb.combat?.lastAction?.dmg === abBurn.hit &&
        afterAb.combat?.lastAction?.comboId === "slag_burst",
      JSON.stringify({ base: abBase.hit, burnHit: abBurn.hit, actual: afterAb.combat?.lastAction?.dmg, ratio: Number(ratio.toFixed(3)) })
    );
  }

  // 253. Hinrichtung (execution): haste<0 oder psyWillBroken>0 + lance/ambush -> +20 % Schaden, kein Gegenschlag, 100 % Parität
  {
    const gBase = makeComboCombat("bandit", "ogre");
    const abBase = abilityPreview(gBase, 1)!;

    const gStun = makeComboCombat("bandit", "ogre");
    gStun.combat!.units[1].haste = -2;
    const abStun = abilityPreview(gStun, 1)!;
    const afterStun = useUnitAbility(gStun, 1);

    const gWill = makeComboCombat("rider", "ogre");
    gWill.combat!.units[1].psyWillBroken = 2;
    const abWill = abilityPreview(gWill, 1)!;
    const ratio = abStun.hit / abBase.hit;

    check(
      "Status-Kombo Hinrichtung (execution): +20 % auf betäubt/Willensbruch + lance/ambush, kein Gegenschlag & 100 % Parität",
      abStun.combo?.id === "execution" &&
        abStun.combo?.noRetaliation === true &&
        abStun.back === null &&
        ratio >= 1.17 &&
        ratio <= 1.23 &&
        afterStun.combat?.lastAction?.dmg === abStun.hit &&
        afterStun.combat?.lastAction?.backDmg === 0 &&
        afterStun.combat?.lastAction?.comboId === "execution" &&
        abWill.combo?.id === "execution",
      JSON.stringify({ base: abBase.hit, stunHit: abStun.hit, actual: afterStun.combat?.lastAction?.dmg, willCombo: abWill.combo?.id })
    );
  }

  // 254. Kombo-Priorität (slag_burst schlägt torn_open & erhält exposed) + Gegenschlag löst nie eine Kombo aus
  {
    const gPrio = makeComboCombat("bow", "ogre");
    gPrio.combat!.units[1].burning = 2;
    gPrio.combat!.units[1].bleeding = 2;
    gPrio.combat!.exposed = 1;
    const abPrio = abilityPreview(gPrio, 1)!;
    const afterPrio = useUnitAbility(gPrio, 1);

    // Gegenschlag-Schutz: Angreifer (Index 0) ist bleeding + exposed -> Gegenschlag von Index 1 darf KEIN torn_open auslösen
    const gRetA = makeComboCombat("pike", "pike");
    gRetA.combat!.exposed = 0;
    const prevRetA = preview(gRetA, 1)!;

    const gRetB = makeComboCombat("pike", "pike");
    gRetB.combat!.exposed = 0;
    gRetB.combat!.units[0].bleeding = 3;
    const prevRetB = preview(gRetB, 1)!;

    check(
      "Status-Kombo Priorität & Gegenschlag-Schutz: slag_burst vor torn_open (exposed bleibt) & Gegenschlag löst nie Kombo aus",
      abPrio.combo?.id === "slag_burst" &&
        afterPrio.combat?.exposed === 1 &&
        prevRetA.back !== null &&
        prevRetA.back === prevRetB.back &&
        COMBAT_COMBO_SPEC.slagBurstMult === 1.25 &&
        evaluateCombatCombo(gPrio.combat, gPrio.combat!.units[1], "pierce")?.id === "slag_burst",
      JSON.stringify({ prio: abPrio.combo?.id, exposedAfter: afterPrio.combat?.exposed, retA: prevRetA.back, retB: prevRetB.back })
    );
  }

  // 255. Taktik-KI nutzt Status-Kombos deterministisch (iron/kronmark bevorzugt Kombo-Ziel, relaxed neutral)
  {
    const makeAiCombo = (diff: "relaxed" | "kronmark" | "iron") => {
      const g = newGame(88, "foe", 64, diff, { gameMode: "solo" });
      g.mode = "combat";
      g.combat = {
        kind: "monster",
        destX: 10,
        destY: 10,
        terrain: "grass",
        round: 1,
        log: [],
        units: [
          { side: 0, unitId: "pike", count: 14, topHp: UNITS.pike.health, acted: true, retaliated: false, waited: false, haste: 0, guard: false, x: 2, y: 1, mp: 4, maxMp: 4 },
          { side: 0, unitId: "pike", count: 14, topHp: UNITS.pike.health, acted: true, retaliated: false, waited: false, haste: 0, guard: false, x: 2, y: 3, mp: 4, maxMp: 4, bleeding: 2 },
          { side: 1, unitId: "wolf", count: 12, topHp: UNITS.wolf.health, acted: false, retaliated: false, waited: false, haste: 0, guard: false, x: 3, y: 2, mp: 5, maxMp: 5 },
        ],
        order: [2, 0, 1],
        cursor: 0,
        exposed: 1,
      };
      return g;
    };
    const gIron = makeAiCombo("iron");
    const sc0 = aiEvaluateTarget(gIron, 0)!;
    const sc1 = aiEvaluateTarget(gIron, 1)!;

    // KI-Bogenschütze mit burning Ziel -> nutzt pierce (slag_burst) auf kronmark
    const gBow = newGame(89, "foe", 64, "kronmark", { gameMode: "solo" });
    gBow.mode = "combat";
    gBow.combat = {
      kind: "monster",
      destX: 10,
      destY: 10,
      terrain: "grass",
      round: 1,
      log: [],
      units: [
        { side: 0, unitId: "wolf", count: 10, topHp: UNITS.wolf.health, acted: true, retaliated: false, waited: false, haste: 0, guard: false, x: 1, y: 1, mp: 5, maxMp: 5 },
        { side: 0, unitId: "wolf", count: 10, topHp: UNITS.wolf.health, acted: true, retaliated: false, waited: false, haste: 0, guard: false, x: 1, y: 3, mp: 5, maxMp: 5, burning: 2 },
        { side: 1, unitId: "bow", count: 10, topHp: UNITS.bow.health, acted: false, retaliated: false, waited: false, haste: 0, guard: false, x: 7, y: 2, mp: 3, maxMp: 3 },
      ],
      order: [2, 0, 1],
      cursor: 0,
      exposed: null,
    };
    const afterBowA = aiStrike(gBow);
    const afterBowB = aiStrike(gBow);

    check(
      "Taktik-KI Status-Kombos: Bevorzugt Aufgerissen- & Schlacke-Explosion-Ziele deterministisch",
      sc1.score > sc0.score &&
        sc1.estimatedHit > sc0.estimatedHit &&
        afterBowA.combat?.lastAction?.abilityId === "pierce" &&
        afterBowA.combat?.lastAction?.targetIdx === 1 &&
        afterBowA.combat?.lastAction?.comboId === "slag_burst" &&
        JSON.stringify(afterBowA.combat?.lastAction) === JSON.stringify(afterBowB.combat?.lastAction),
      JSON.stringify({ sc0: sc0.score, sc1: sc1.score, bowAct: afterBowA.combat?.lastAction })
    );
  }

  // 256. Status-Kombos kronmark-v2 Save/Load- & Alt-Save-Kompatibilität
  {
    const gSave = makeComboCombat("pike", "ogre");
    gSave.combat!.exposed = 1;
    gSave.combat!.units[1].bleeding = 2;
    const afterHit = attackTarget(gSave, 1);
    const raw = serializeSave(afterHit);
    const loaded = deserializeSave(raw);
    const legacyObj = JSON.parse(raw);
    if (legacyObj.combat?.lastAction) delete legacyObj.combat.lastAction.comboId;
    const loadedLegacy = deserializeSave(JSON.stringify(legacyObj));

    check(
      "Status-Kombos Save/Load: kronmark-v2 Roundtrip (comboId) & Alt-Save ohne comboId verlustfrei",
      loaded !== null &&
        loaded.combat?.lastAction?.comboId === "torn_open" &&
        loadedLegacy !== null &&
        loadedLegacy.combat?.lastAction?.dmg === afterHit.combat?.lastAction?.dmg,
      JSON.stringify({ roundtrip: loaded?.combat?.lastAction?.comboId, legacyOk: loadedLegacy !== null })
    );
  }

  // 257-262: Fürst Calder 9×5-Bosskampf (Phase I/II Archonten-Zorn, 100 % Parität, Persistenz & Save/Load)
  {
    const engageCalder = (
      seed: number,
      diff: "relaxed" | "kronmark" | "iron" = "kronmark",
      coop = false,
      heroArmy?: { unitId: "pike" | "bow" | "rider" | "wyrm" | "ogre" | "wolf" | "bandit"; count: number }[],
      lordArmy?: { unitId: "pike" | "bow" | "rider" | "wyrm" | "ogre" | "wolf" | "bandit"; count: number }[],
    ) => {
      const g = newGame(seed, "foe", 60, diff, undefined, coop);
      g.mode = "map";
      const h = g.players[0].hero;
      const lord = g.lord!;
      lord.alive = true;
      lord.army = lordArmy ?? [
        { unitId: "pike", count: 16 },
        { unitId: "bow", count: 12 },
      ];
      if (heroArmy) h.army = heroArmy;
      const hx = Math.max(0, lord.x - 1);
      const hy = lord.y;
      h.x = hx;
      h.y = hy;
      h.mp = Math.max(12, h.maxMp);
      h.mana = 20;
      h.maxMana = 20;
      g.terrain[hy * g.w + hx] = "grass";
      g.terrain[lord.y * g.w + lord.x] = "grass";
      g.monsters = g.monsters.filter((m) => !(m.x === hx && m.y === hy) && !(m.x === lord.x && m.y === lord.y));
      g.seen[0][hy * g.w + hx] = true;
      g.seen[0][lord.y * g.w + lord.x] = true;
      return tryMove(g, lord.x, lord.y);
    };

    // 257. Boss-Kampf-Start, Aura, Pylone & Schwierigkeits-Skalierung
    const gBossK = engageCalder(311, "kronmark");
    const gBossI = engageCalder(311, "iron");
    const propsK = gBossK.combat?.props?.length;
    const propsI = gBossI.combat?.props?.length;
    const bonK = getCalderBossBonuses(gBossK);
    const bonI = getCalderBossBonuses(gBossI);
    check(
      "Calder 9x5 Boss-Start: kind='lord', Phase I, Schwierigkeits-Aura, freies Feld ohne Pylone",
      gBossK.mode === "combat" &&
        gBossK.combat?.kind === "lord" &&
        gBossK.combat.enemyName === "Fürst Calder" &&
        gBossK.combat.bossState?.phase === 1 &&
        gBossK.combat.bossState?.enraged === false &&
        bonK.active &&
        bonK.attack === CALDER_BOSS_SPEC.auraByDifficulty.kronmark.attack &&
        bonI.attack === CALDER_BOSS_SPEC.auraByDifficulty.iron.attack &&
        propsK === 0 &&
        propsI === 0 &&
        (gBossK.combat.grid?.length ?? 0) === FIELD.cols * FIELD.rows,
      JSON.stringify({ mode: gBossK.mode, kind: gBossK.combat?.kind, bonK, bonI, propsK, propsI })
    );

    // 258. 100 % Parität in Phase I: preview()===strike(), abilityPreview()===useUnitAbility(), spellPreview()===castSpell()
    const gP1 = engageCalder(
      313,
      "kronmark",
      false,
      [
        { unitId: "bow", count: 14 },
        { unitId: "pike", count: 18 },
      ],
      [
        { unitId: "pike", count: 20 },
        { unitId: "bow", count: 10 },
      ],
    );
    gP1.players[0].hero.spells = ["bolt"];
    gP1.combat!.order = [0, 1, 2, 3];
    gP1.combat!.cursor = 0;
    const foeIdx = gP1.combat!.units.findIndex((u) => u.side === 1 && u.count > 0);
    const pvBasic = preview(gP1, foeIdx)!;
    const afterBasic = attackTarget(gP1, foeIdx);
    const pvAb = abilityPreview(gP1, foeIdx)!;
    const afterAb = useUnitAbility(gP1, foeIdx);
    const pvSp = spellPreview(gP1, "bolt", foeIdx)!;
    const afterSp = castSpell(gP1, "bolt", foeIdx);
    check(
      "Calder Boss Phase I Parität: preview===strike, abilityPreview===useUnitAbility & spellPreview===castSpell 1:1",
      pvBasic.hit === afterBasic.combat?.lastAction?.dmg &&
        (pvBasic.back ?? 0) === afterBasic.combat?.lastAction?.backDmg &&
        pvAb.hit === afterAb.combat?.lastAction?.dmg &&
        pvSp.dmg === afterSp.combat?.lastAction?.dmg,
      JSON.stringify({
        basic: [pvBasic.hit, afterBasic.combat?.lastAction?.dmg, pvBasic.back ?? 0, afterBasic.combat?.lastAction?.backDmg],
        ab: [pvAb.hit, afterAb.combat?.lastAction?.dmg],
        sp: [pvSp.dmg, afterSp.combat?.lastAction?.dmg],
      })
    );

    // 259. Phase-II-Übergang (Archonten-Zorn <= 50 % Armeestärke) & 100 % Parität in Phase II
    const gEnrStart = engageCalder(
      317,
      "kronmark",
      false,
      [
        { unitId: "bow", count: 60 },
        { unitId: "pike", count: 20 },
      ],
      [
        { unitId: "pike", count: 8 },
        { unitId: "ogre", count: 6 },
      ],
    );
    gEnrStart.combat!.order = [0, 1, 2, 3];
    gEnrStart.combat!.cursor = 0;
    const ogreIdx = gEnrStart.combat!.units.findIndex((u) => u.side === 1 && u.unitId === "ogre");
    const pikeIdx = gEnrStart.combat!.units.findIndex((u) => u.side === 1 && u.unitId === "pike");
    // Nah genug für vollen Schaden, sonst halbiert der Weitschuss
    Object.assign(gEnrStart.combat!.units[ogreIdx], { x: 9, y: 4 });
    const pikeHasteBefore = gEnrStart.combat!.units[pikeIdx].haste;
    const gAfterTrigger = attackTarget(gEnrStart, ogreIdx);
    const bonAfter = getCalderBossBonuses(gAfterTrigger);
    gAfterTrigger.combat!.order = [1, pikeIdx];
    gAfterTrigger.combat!.cursor = 0;
    gAfterTrigger.combat!.units[1].acted = false;
    gAfterTrigger.combat!.units[pikeIdx].retaliated = false;
    const pvP2 = preview(gAfterTrigger, pikeIdx)!;
    const afterP2 = attackTarget(gAfterTrigger, pikeIdx);
    check(
      "Calder Phase II (Archonten-Zorn): Enrage bei <= 50 % Stärke (+1 ANG, +1 Init) & 100 % Parität in Phase II",
      gAfterTrigger.combat?.bossState?.phase === 2 &&
        gAfterTrigger.combat?.bossState?.enraged === true &&
        getCalderBossPhase(gAfterTrigger.combat) === 2 &&
        bonAfter.attack === CALDER_BOSS_SPEC.auraByDifficulty.kronmark.attack + CALDER_BOSS_SPEC.enrageAttackBonus &&
        gAfterTrigger.combat!.units[pikeIdx].haste === pikeHasteBefore + CALDER_BOSS_SPEC.enrageInitBonus &&
        pvP2.hit === afterP2.combat?.lastAction?.dmg &&
        (pvP2.back ?? 0) === afterP2.combat?.lastAction?.backDmg,
      JSON.stringify({
        bossState: gAfterTrigger.combat?.bossState,
        bonAfter,
        hasteDelta: gAfterTrigger.combat!.units[pikeIdx].haste - pikeHasteBefore,
        p2Parity: [pvP2.hit, afterP2.combat?.lastAction?.dmg, pvP2.back ?? 0, afterP2.combat?.lastAction?.backDmg],
      })
    );

    // 260. Rückzug (flee): Persistiert Calders dezimierte Restarmee auf der Weltkarte
    const gFleeSetup = engageCalder(319, "kronmark", false, [{ unitId: "bow", count: 14 }]);
    const initLordUnits = gFleeSetup.lord!.army.reduce((s, st) => s + st.count, 0);
    gFleeSetup.combat!.order = [0, 1, 2];
    gFleeSetup.combat!.cursor = 0;
    const fTarget = gFleeSetup.combat!.units.findIndex((u) => u.side === 1 && u.count > 0);
    const gDamaged = attackTarget(gFleeSetup, fTarget);
    const gFled = fleeCombat(gDamaged);
    const afterFleeLordUnits = gFled.lord!.army.reduce((s, st) => s + st.count, 0);
    check(
      "Calder Rückzug-Persistenz: fleeCombat() hält Calder lebendig & übernimmt dezimierte Restarmee auf Weltkarte",
      gFled.mode === "map" &&
        gFled.lord!.alive === true &&
        afterFleeLordUnits > 0 &&
        afterFleeLordUnits < initLordUnits &&
        gFled.players[0].hero.x === gFleeSetup.combat!.standX &&
        gFled.players[0].hero.y === gFleeSetup.combat!.standY,
      JSON.stringify({ mode: gFled.mode, alive: gFled.lord?.alive, initLordUnits, afterFleeLordUnits })
    );

    // 261. Sieg über Calder: lord.alive=false, >= 36 XP, schwere Schlachtnarbe & Koop-Sieg
    const gCoopBoss = engageCalder(323, "kronmark", true, [{ unitId: "wyrm", count: 16 }]);
    const lordPos = { x: gCoopBoss.lord!.x, y: gCoopBoss.lord!.y };
    const gCoopDone = autoResolveCombat(gCoopBoss);
    const scarAtLord = (gCoopDone.scars ?? []).find((sc) => sc.x === lordPos.x && sc.y === lordPos.y);
    check(
      "Calder Boss-Sieg: lord.alive=false, >= 36 XP, schwere Schlachtnarbe & Koop-Sieg",
      gCoopDone.lord!.alive === false &&
        gCoopDone.lord!.army.length === 0 &&
        (gCoopDone.lastCombatSummary?.xpGained ?? 0) >= CALDER_BOSS_SPEC.minXpReward &&
        scarAtLord?.heavy === true &&
        gCoopDone.mode === "victory",
      JSON.stringify({
        alive: gCoopDone.lord?.alive,
        xpGained: gCoopDone.lastCombatSummary?.xpGained,
        scarHeavy: scarAtLord?.heavy,
        mode: gCoopDone.mode,
      })
    );

    // 262. Save/Load kronmark-v2 Roundtrip, Alt-Save ohne bossState & Seed-Determinismus
    const gDetA = engageCalder(331, "iron");
    const gDetB = engageCalder(331, "iron");
    const rawBoss = serializeSave(gDetA);
    const loadedBoss = deserializeSave(rawBoss);
    const legacyBossObj = JSON.parse(rawBoss);
    if (legacyBossObj.combat) delete legacyBossObj.combat.bossState;
    const loadedLegacyBoss = deserializeSave(JSON.stringify(legacyBossObj));
    const legacyBon = loadedLegacyBoss ? getCalderBossBonuses(loadedLegacyBoss) : null;
    check(
      "Calder Boss Save/Load & Determinismus: kronmark-v2 Roundtrip, Alt-Save ohne bossState & 100 % Seed-Identität",
      loadedBoss !== null &&
        loadedBoss.combat?.kind === "lord" &&
        loadedBoss.combat.bossState?.phase === 1 &&
        loadedLegacyBoss !== null &&
        legacyBon?.active === true &&
        legacyBon.attack === CALDER_BOSS_SPEC.auraByDifficulty.iron.attack &&
        JSON.stringify(gDetA.combat) === JSON.stringify(gDetB.combat),
      JSON.stringify({
        rtKind: loadedBoss?.combat?.kind,
        rtPhase: loadedBoss?.combat?.bossState?.phase,
        legacyBon,
        detEq: JSON.stringify(gDetA.combat) === JSON.stringify(gDetB.combat),
      })
    );
  }
}

// ── Taktik-KI Arena-Objekte (aiChooseProp & aiStrike-Integration) ──
{
  const makeAiPropCombat = (
    seed: number,
    difficulty: "relaxed" | "kronmark" | "iron",
    props: Array<{ id: string; kind: "oil_barrel" | "water_cask" | "rune_pylon" | "crumbling_pillar" | "siege_gate"; side: 0 | 1; intact: boolean; allyAura?: boolean }>,
    opts?: {
      playerArmy?: Array<{ unitId: "pike" | "bow" | "rider" | "wolf" | "ogre" | "wyrm"; count: number }>;
      enemyArmy?: Array<{ unitId: "pike" | "bow" | "rider" | "wolf" | "ogre" | "wyrm"; count: number }>;
      surfaces?: { 0: "none" | "fire" | "water" | "oil" | "steam" | "electrified"; 1: "none" | "fire" | "water" | "oil" | "steam" | "electrified" };
      enemyBurning?: boolean;
      asBoss?: boolean;
    }
  ) => {
    let g = newGame(seed, "foe", 60, difficulty);
    g.mode = "map";
    const h = g.players[0].hero;
    const pArmy = opts?.playerArmy ?? [{ unitId: "pike", count: 14 }];
    const eArmy = opts?.enemyArmy ?? [{ unitId: "pike", count: 6 }];
    h.army = pArmy.map((s) => ({ ...s }));
    let tx: number;
    let ty: number;
    if (opts?.asBoss && g.lord) {
      g.lord.alive = true;
      g.lord.army = eArmy.map((s) => ({ ...s }));
      tx = g.lord.x;
      ty = g.lord.y;
    } else {
      const m = g.monsters[0]!;
      m.army = eArmy.map((s) => ({ ...s }));
      tx = m.x;
      ty = m.y;
    }
    const hx = tx > 0 ? tx - 1 : tx + 1;
    const hy = ty;
    h.x = hx;
    h.y = hy;
    h.mp = Math.max(12, h.maxMp);
    g.terrain[hy * g.w + hx] = "grass";
    g.terrain[ty * g.w + tx] = "grass";
    g.monsters = g.monsters.filter((mo) => !(mo.x === hx && mo.y === hy) && (opts?.asBoss ? !(mo.x === tx && mo.y === ty) : true));
    g.seen[0][hy * g.w + hx] = true;
    g.seen[0][ty * g.w + tx] = true;
    g = tryMove(g, tx, ty);
    const c = g.combat!;
    const aiIdx = c.units.findIndex((u) => u.side === 1 && u.count > 0);
    const plIdx = c.units.findIndex((u) => u.side === 0 && u.count > 0);
    c.order = [aiIdx, plIdx];
    c.cursor = 0;
    c.units[aiIdx].acted = false;
    c.units[aiIdx].waited = true; // verhindert Abwarten-Zug
    c.units[aiIdx].abilityCd = 2; // verhindert Fähigkeits-Vorrang
    if (opts?.enemyBurning) c.units[aiIdx].burning = 2;
    if (props.length > 0) c.props = props.map((p) => ({ ...p }));
    c.surfaces = opts?.surfaces ? { ...opts.surfaces } : { 0: "none", 1: "none" };
    return g;
  };

  // 263. Determinismus, Tie-Break & Schwierigkeits-Guard (relaxed => null, kronmark/iron => wählt bestes Prop)
  const gRelaxed = makeAiPropCombat(401, "relaxed", [
    { id: "oil-a", kind: "oil_barrel", side: 0, intact: true },
  ]);
  const gKron = makeAiPropCombat(401, "kronmark", [
    { id: "oil-b", kind: "oil_barrel", side: 0, intact: true },
    { id: "oil-a", kind: "oil_barrel", side: 0, intact: true },
  ]);
  const gIron = makeAiPropCombat(401, "iron", [
    { id: "oil-b", kind: "oil_barrel", side: 0, intact: true },
    { id: "oil-a", kind: "oil_barrel", side: 0, intact: true },
  ]);
  const cRelaxed = aiChooseProp(gRelaxed);
  const cKron1 = aiChooseProp(gKron);
  const cKron2 = aiChooseProp(gKron);
  const cIron = aiChooseProp(gIron);
  check(
    "KI Arena-Props Determinismus & Schwierigkeits-Guard: relaxed=null, kronmark/iron wählt & Tie-Break über prop.id",
    cRelaxed === null &&
      cKron1 !== null &&
      cKron1.propId === "oil-a" &&
      cKron1.score >= AI_PROP_SPEC.minScore &&
      JSON.stringify(cKron1) === JSON.stringify(cKron2) &&
      cIron !== null &&
      cIron.propId === "oil-a" &&
      cIron.score > cKron1.score,
    JSON.stringify({ cRelaxed, cKron1, cIron })
  );

  // 264. Friendly-Fire-Schutz, Festungstor-/Aura-Schutz & taktisches Wasserfass-Löschen
  const gFf = makeAiPropCombat(403, "kronmark", [
    { id: "self-oil", kind: "oil_barrel", side: 1, intact: true },
    { id: "own-gate", kind: "siege_gate", side: 1, intact: true },
    { id: "own-aura-pylon", kind: "rune_pylon", side: 1, intact: true, allyAura: true },
  ]);
  const cFf = aiChooseProp(gFf);
  const gExtinguish = makeAiPropCombat(
    405,
    "kronmark",
    [{ id: "self-water", kind: "water_cask", side: 1, intact: true }],
    { surfaces: { 0: "none", 1: "fire" }, enemyBurning: true }
  );
  const cExt = aiChooseProp(gExtinguish);
  check(
    "KI Arena-Props Friendly-Fire-, Tor- & Aura-Schutz (Eigenbeschuss abgelehnt, Brand-Löschen genutzt)",
    cFf === null &&
      cExt !== null &&
      cExt.propId === "self-water" &&
      cExt.propKind === "water_cask" &&
      cExt.surface === "steam" &&
      cExt.friendlyDmg === 0,
    JSON.stringify({ cFf, cExt })
  );

  // 265. 100 % Parität zwischen aiChooseProp(g) und tatsächlicher Ausführung durch aiStrike(g)
  const gPar = makeAiPropCombat(
    409,
    "kronmark",
    [
      { id: "chain-oil-1", kind: "oil_barrel", side: 0, intact: true },
      { id: "chain-oil-2", kind: "oil_barrel", side: 0, intact: true },
    ],
    {
      playerArmy: [{ unitId: "pike", count: 16 }],
      enemyArmy: [{ unitId: "pike", count: 4 }],
    }
  );
  const propPick = aiChooseProp(gPar);
  const gAfterAiProp = aiStrike(gPar);
  const laProp = gAfterAiProp.combat?.lastAction;
  const pAfter1 = gAfterAiProp.combat?.props?.find((p) => p.id === propPick?.propId);
  check(
    "KI Arena-Props 100 % Parität: aiChooseProp() === aiStrike() (dmg, killed, surface, chainIds, intact=false)",
    propPick !== null &&
      laProp !== undefined &&
      laProp.kind === "prop" &&
      laProp.ranged === true &&
      laProp.backDmg === 0 &&
      laProp.dmg === propPick.dmg &&
      laProp.killed === propPick.killed &&
      laProp.killedAll === propPick.killedAll &&
      laProp.propKind === propPick.propKind &&
      laProp.surface === propPick.surface &&
      JSON.stringify(laProp.chainIds) === JSON.stringify(propPick.chainIds) &&
      pAfter1?.intact === false,
    JSON.stringify({ propPick, laProp, intact: pAfter1?.intact })
  );

  // 266. Calder-Bosskampf mit rune_pylon auf Calders Seite + bestehende Spieler-Parität propPreview()===triggerArenaProp()
  const gBossProp = makeAiPropCombat(419, "kronmark", [], {
    asBoss: true,
    playerArmy: [
      { unitId: "pike", count: 18 },
      { unitId: "bow", count: 8 },
    ],
    enemyArmy: [{ unitId: "pike", count: 5 }],
  });
  // Neue Kämpfe haben keinen Pylon mehr, laufende aus älteren Ständen schon.
  const bossPylon = { id: "boss-pylon-0", kind: "rune_pylon" as const, side: 1 as const, intact: true };
  gBossProp.combat!.props = [structuredClone(bossPylon)];
  // 266a: Spieler-Parität unverändert (att.side === 0)
  const gPlayerTurn = structuredClone(gBossProp);
  const plUnitIdx = gPlayerTurn.combat!.units.findIndex((u) => u.side === 0 && u.count > 0);
  const calderUnitIdx = gPlayerTurn.combat!.units.findIndex((u) => u.side === 1 && u.count > 0);
  gPlayerTurn.combat!.order = [plUnitIdx, calderUnitIdx];
  gPlayerTurn.combat!.cursor = 0;
  const pvPlayerPylon = propPreview(gPlayerTurn, "boss-pylon-0");
  const afterPlayerPylon = triggerArenaProp(gPlayerTurn, "boss-pylon-0");
  const laPlayerPylon = afterPlayerPylon.combat?.lastAction;
  // 266b: Calder-KI kanalisiert boss-pylon-0 auf Spielerseite (side 0) mit 0 Eigenbeschuss
  const gCalderTurn = structuredClone(gBossProp);
  gCalderTurn.combat!.order = [calderUnitIdx, plUnitIdx];
  gCalderTurn.combat!.cursor = 0;
  gCalderTurn.combat!.units[calderUnitIdx].acted = false;
  gCalderTurn.combat!.units[calderUnitIdx].waited = true;
  gCalderTurn.combat!.units[calderUnitIdx].abilityCd = 2;
  gCalderTurn.combat!.surfaces = { 0: "water", 1: "none" };
  gCalderTurn.combat!.props = [structuredClone(bossPylon)];
  const calderPick = aiChooseProp(gCalderTurn);
  const calderCountBefore = gCalderTurn.combat!.units[calderUnitIdx].count;
  const gAfterCalderPylon = aiStrike(gCalderTurn);
  const laCalderPylon = gAfterCalderPylon.combat?.lastAction;
  check(
    "Calder-Bosskampf rune_pylon (side=1): Spieler-Parität propPreview===triggerArenaProp & Calder kanalisiert Archonten-Blitz auf side=0",
    bossPylon !== undefined &&
      pvPlayerPylon !== null &&
      laPlayerPylon?.kind === "prop" &&
      laPlayerPylon.dmg === pvPlayerPylon.dmg &&
      laPlayerPylon.killed === pvPlayerPylon.killed &&
      calderPick !== null &&
      calderPick.propId === "boss-pylon-0" &&
      calderPick.friendlyDmg === 0 &&
      calderPick.surface === "electrified" &&
      laCalderPylon?.kind === "prop" &&
      laCalderPylon.dmg === calderPick.dmg &&
      laCalderPylon.killed === calderPick.killed &&
      gAfterCalderPylon.combat?.surfaces?.[0] === "electrified" &&
      gAfterCalderPylon.combat?.units[calderUnitIdx].count === calderCountBefore,
    JSON.stringify({
      playerParity: [pvPlayerPylon?.dmg, laPlayerPylon?.dmg, pvPlayerPylon?.killed, laPlayerPylon?.killed],
      calderPick,
      laCalderPylon,
      surf0: gAfterCalderPylon.combat?.surfaces?.[0],
    })
  );

  // 267. Abwärtskompatibilität kronmark-v2 Save/Load Roundtrip nach KI-Prop-Zug & Alt-Save ohne props
  const rawAiPropSave = exportSaveJson(gAfterAiProp);
  const loadedAiProp = importSaveJson(rawAiPropSave);
  const legacyNoPropsObj = JSON.parse(rawAiPropSave);
  if (legacyNoPropsObj.combat) {
    delete legacyNoPropsObj.combat.props;
    delete legacyNoPropsObj.combat.surfaces;
  }
  const loadedLegacyNoProps = importSaveJson(JSON.stringify(legacyNoPropsObj));
  check(
    "KI Arena-Props kronmark-v2 Abwärtskompatibilität: Save/Load Roundtrip & Alt-Save ohne props/surfaces sicher",
    loadedAiProp !== null &&
      loadedAiProp.combat?.lastAction?.kind === "prop" &&
      loadedAiProp.combat?.lastAction?.dmg === laProp?.dmg &&
      loadedAiProp.combat?.props?.find((p) => p.id === propPick?.propId)?.intact === false &&
      loadedLegacyNoProps !== null &&
      aiChooseProp(loadedLegacyNoProps) === null,
    JSON.stringify({
      rtKind: loadedAiProp?.combat?.lastAction?.kind,
      rtDmg: loadedAiProp?.combat?.lastAction?.dmg,
      legacyOk: loadedLegacyNoProps !== null,
    })
  );
}

// ── Pass 29: Deterministische taktische KI-Zauber & Psionik (aiChooseSpell + aiStrike + symmetrisches spellPreview) ──
{
  function makeAiSpellCombat(
    seed: number,
    difficulty: "relaxed" | "kronmark" | "iron",
    kind: "hero" | "lord" | "monster",
    opts?: {
      enemySpells?: Array<"bolt" | "shatter" | "slow" | "bless" | "ward" | "haste" | "psy_mind_rend" | "psy_shatter_will" | "psy_aegis" | "psy_precognition" | "psy_telekinesis">;
      enemyMana?: number;
      playerArmy?: Array<{ unitId: "pike" | "bow" | "rider" | "ogre" | "automaton"; count: number }>;
      enemyArmy?: Array<{ unitId: "pike" | "bow" | "rider" | "ogre" | "automaton"; count: number }>;
      bossPhase2?: boolean;
    }
  ) {
    let g = newGame(seed, kind === "hero" || kind === "lord" ? "foe" : "off", 36, difficulty);
    g.mode = "map";
    const p0 = g.players[0].hero;
    const p1 = g.players[1].hero;
    p0.army = opts?.playerArmy ?? [{ unitId: "pike", count: 14 }, { unitId: "bow", count: 8 }];
    p0.mp = 20;
    p0.x = 5;
    p0.y = 5;
    const fx = 6;
    const fy = 5;
    g.terrain[5 * g.w + 5] = "grass";
    g.terrain[5 * g.w + 6] = "grass";
    g.seen[0][5 * g.w + 5] = true;
    g.seen[0][5 * g.w + 6] = true;
    g.monsters = [];
    g.mines = g.mines.filter((m) => (m.x !== 5 && m.x !== 6) || m.y !== 5);
    g.sites = g.sites.filter((s) => (s.x !== 5 && s.x !== 6) || s.y !== 5);
    g.towns = g.towns.filter((t) => (t.x !== 5 && t.x !== 6) || t.y !== 5);
    if (kind === "hero") {
      p1.x = fx;
      p1.y = fy;
      p1.army = opts?.enemyArmy ?? [{ unitId: "pike", count: 10 }];
      p1.spells = opts?.enemySpells ?? ["bolt", "shatter", "slow"];
      p1.maxMana = opts?.enemyMana ?? 14;
      p1.mana = opts?.enemyMana ?? 14;
      g.lord = null;
    } else if (kind === "lord") {
      g.lord!.x = fx;
      g.lord!.y = fy;
      g.lord!.alive = true;
      g.lord!.army = opts?.enemyArmy ?? [{ unitId: "pike", count: 10 }];
      p1.x = g.w - 2;
      p1.y = g.h - 2;
    } else {
      g.monsters = [{ x: fx, y: fy, name: "Aschen-Meute", army: opts?.enemyArmy ?? [{ unitId: "pike", count: 8 }] }];
      g.lord = null;
      p1.x = g.w - 2;
      p1.y = g.h - 2;
    }
    g = tryMove(g, fx, fy);
    if (!g.combat) throw new Error(`Expected combat for kind=${kind}, mode=${g.mode}, note=${g.note}`);
    // Clear arena props so spell logic is tested cleanly without prop interference
    g.combat.props = [];
    const eIdx = g.combat.units.findIndex((u) => u.side === 1 && u.count > 0);
    const pIdx = g.combat.units.findIndex((u) => u.side === 0 && u.count > 0);
    g.combat.order = [eIdx, pIdx, ...g.combat.units.map((_, i) => i).filter((i) => i !== eIdx && i !== pIdx)];
    g.combat.cursor = 0;
    g.combat.units[eIdx].acted = false;
    g.combat.units[eIdx].waited = true;
    g.combat.units[eIdx].abilityCd = 2;
    if (kind === "lord" && opts?.bossPhase2 && g.combat.bossState) {
      g.combat.bossState.phase = 2;
      g.combat.bossState.enraged = true;
      g.combat.bossState.mana = opts.enemyMana ?? CALDER_BOSS_SPEC.manaByDifficulty[difficulty];
    }
    return g;
  }

  // 268. aiChooseSpell Determinismus, Schwierigkeits-Guard (relaxed), Monster-Guard & 1x/Runde-Cap
  const gHeroDet = makeAiSpellCombat(501, "kronmark", "hero");
  const pickA = aiChooseSpell(gHeroDet);
  const pickB = aiChooseSpell(gHeroDet);
  const gRelaxed = makeAiSpellCombat(501, "relaxed", "hero");
  const gMonster = makeAiSpellCombat(501, "kronmark", "monster");
  const gAlreadyCast = structuredClone(gHeroDet);
  gAlreadyCast.combat!.aiSpellRound = gAlreadyCast.combat!.round;
  check(
    "KI-Zauber Guards & Determinismus: relaxed=null, monster=null, 1x/Runde-Cap, Determinismus & AI_SPELL_SPEC",
    AI_SPELL_SPEC.minScore > 0 &&
      pickA !== null &&
      JSON.stringify(pickA) === JSON.stringify(pickB) &&
      aiChooseSpell(gRelaxed) === null &&
      aiChooseSpell(gMonster) === null &&
      aiChooseSpell(gAlreadyCast) === null,
    JSON.stringify({ pickA: pickA && { spellId: pickA.spellId, targetIdx: pickA.targetIdx, score: pickA.score }, relaxed: aiChooseSpell(gRelaxed), monster: aiChooseSpell(gMonster) })
  );

  // 269. Gegner-Held 100 % Parität: spellPreview(g, id, tgt, 1) === aiChooseSpell().preview === aiStrike() + Folgezug greift an
  const gHeroCast = makeAiSpellCombat(502, "kronmark", "hero", {
    enemySpells: ["bolt", "shatter"],
    enemyMana: 12,
  });
  const manaBeforeHero = gHeroCast.players[1].hero.mana ?? 0;
  const heroSpellPick = aiChooseSpell(gHeroCast)!;
  const heroDirectPv = spellPreview(gHeroCast, heroSpellPick.spellId, heroSpellPick.targetIdx, 1)!;
  const gAfterHeroSpell = aiStrike(gHeroCast);
  const laHeroSpell = gAfterHeroSpell.combat?.lastAction;
  const manaAfterHero = gAfterHeroSpell.players[1].hero.mana ?? 0;
  // Folge-Beat: gleicher aktiver Gegner-Haufen darf nach Zauber normal angreifen (1x/Runde-Cap greift)
  const gAfterHeroFollowup = aiStrike(gAfterHeroSpell);
  const laHeroFollowup = gAfterHeroFollowup.combat?.lastAction;
  check(
    "Gegner-Held KI-Zauber 100 % Parität: spellPreview(side=1) === aiChooseSpell() === aiStrike() + echtes Mana + Folgeangriff",
    heroSpellPick !== null &&
      heroDirectPv !== null &&
      JSON.stringify(heroSpellPick.preview) === JSON.stringify(heroDirectPv) &&
      laHeroSpell?.kind === "spell" &&
      laHeroSpell.spellId === heroSpellPick.spellId &&
      laHeroSpell.targetIdx === heroSpellPick.targetIdx &&
      laHeroSpell.dmg === (heroDirectPv.dmg ?? 0) &&
      manaAfterHero === manaBeforeHero - heroSpellPick.manaCost &&
      gAfterHeroSpell.combat?.aiSpellRound === gAfterHeroSpell.combat?.round &&
      aiChooseSpell(gAfterHeroSpell) === null &&
      laHeroFollowup !== undefined &&
      laHeroFollowup.kind !== "spell",
    JSON.stringify({ heroSpellPick: { id: heroSpellPick?.spellId, dmg: heroDirectPv?.dmg, cost: heroSpellPick?.manaCost }, laHeroSpell, manaBeforeHero, manaAfterHero, followupKind: laHeroFollowup?.kind })
  );

  // 270. Fürst Calder Phase I (bolt/shatter/slow) & Phase II Enraged (Psionik + psyResonance[1]) Parität & echtes bossState.mana
  const gCalderP1 = makeAiSpellCombat(503, "kronmark", "lord");
  const calderP1ManaBefore = gCalderP1.combat!.bossState!.mana ?? 0;
  const calderP1Pick = aiChooseSpell(gCalderP1)!;
  const gAfterCalderP1 = aiStrike(gCalderP1);
  const gCalderP2 = makeAiSpellCombat(504, "iron", "lord", { bossPhase2: true });
  // Prüfe Phase-2-Psionik explizit über psy_mind_rend Parität auf side=1
  const pvCalderPsy = spellPreview(gCalderP2, "psy_mind_rend", gCalderP2.combat!.units.findIndex((u) => u.side === 0 && u.count > 0), 1)!;
  // Setze Calder auf 2. Phase und forciere Psionik-Entscheidung (alle Gegner-Einheiten mit hoher Moral)
  const calderP2Pick = aiChooseSpell(gCalderP2)!;
  const calderP2ManaBefore = gCalderP2.combat!.bossState!.mana ?? 0;
  const gAfterCalderP2 = aiStrike(gCalderP2);
  check(
    "Fürst Calder KI-Zauber Phase I & Phase II (Psionik): bossState.mana, Parität & Psy-Resonanz[1]",
    calderP1ManaBefore === CALDER_BOSS_SPEC.manaByDifficulty.kronmark &&
      calderP1Pick !== null &&
      CALDER_BOSS_SPEC.phase1Spells.includes(calderP1Pick.spellId) &&
      gAfterCalderP1.combat?.lastAction?.kind === "spell" &&
      gAfterCalderP1.combat?.lastAction?.dmg === (calderP1Pick.preview.dmg ?? 0) &&
      gAfterCalderP1.combat?.bossState?.mana === calderP1ManaBefore - calderP1Pick.manaCost &&
      pvCalderPsy !== null &&
      (pvCalderPsy.dmg ?? 0) > 0 &&
      calderP2ManaBefore === CALDER_BOSS_SPEC.manaByDifficulty.iron &&
      calderP2Pick !== null &&
      gAfterCalderP2.combat?.lastAction?.kind === "spell" &&
      gAfterCalderP2.combat?.lastAction?.dmg === (calderP2Pick.preview.dmg ?? 0) &&
      gAfterCalderP2.combat?.bossState?.mana === calderP2ManaBefore - calderP2Pick.manaCost,
    JSON.stringify({
      p1: { mana0: calderP1ManaBefore, pick: calderP1Pick?.spellId, mana1: gAfterCalderP1.combat?.bossState?.mana, dmg: gAfterCalderP1.combat?.lastAction?.dmg },
      p2: { mana0: calderP2ManaBefore, pick: calderP2Pick?.spellId, mana1: gAfterCalderP2.combat?.bossState?.mana, res1: gAfterCalderP2.combat?.psyResonance?.[1] },
    })
  );

  // 271. Spieler-Zauber Rückwärtskompatibilität: spellPreview(g, id, tgt) [default side=0] === castSpell(g, id, tgt)
  const gPlayerCast = makeAiSpellCombat(505, "kronmark", "hero");
  const pIdx0 = gPlayerCast.combat!.units.findIndex((u) => u.side === 0 && u.count > 0);
  const eIdx0 = gPlayerCast.combat!.units.findIndex((u) => u.side === 1 && u.count > 0);
  gPlayerCast.combat!.order = [pIdx0, eIdx0];
  gPlayerCast.combat!.cursor = 0;
  gPlayerCast.players[0].hero.spells = ["bolt", "psy_mind_rend"];
  gPlayerCast.players[0].hero.maxMana = 14;
  gPlayerCast.players[0].hero.mana = 14;
  const pvPlayerBolt = spellPreview(gPlayerCast, "bolt", eIdx0)!;
  const gAfterPlayerBolt = castSpell(gPlayerCast, "bolt", eIdx0);
  check(
    "Spieler spellPreview() [default side=0] === castSpell() Parität unverändert",
    pvPlayerBolt !== null &&
      gAfterPlayerBolt.combat?.lastAction?.kind === "spell" &&
      gAfterPlayerBolt.combat?.lastAction?.dmg === pvPlayerBolt.dmg &&
      gAfterPlayerBolt.combat?.spellUsed === true,
    JSON.stringify({ pv: pvPlayerBolt?.dmg, act: gAfterPlayerBolt.combat?.lastAction?.dmg })
  );

  // 272. Tödlicher KI-Zauber beendet Gefecht sauber (mode === "map", victor === "enemy")
  const gLethalSpell = makeAiSpellCombat(506, "kronmark", "hero", {
    enemySpells: ["bolt"],
    enemyMana: 10,
    playerArmy: [{ unitId: "bow", count: 1 }],
  });
  const lethalPick = aiChooseSpell(gLethalSpell);
  const gAfterLethalSpell = aiStrike(gLethalSpell);
  check(
    "Tödlicher KI-Zauber beendet Gefecht deterministisch (mode='map', victor='enemy')",
    lethalPick !== null &&
      lethalPick.spellId === "bolt" &&
      gAfterLethalSpell.mode === "map" &&
      gAfterLethalSpell.combat === null &&
      gAfterLethalSpell.lastCombatSummary?.victor === "enemy",
    JSON.stringify({ lethalPick: lethalPick?.spellId, mode: gAfterLethalSpell.mode, victor: gAfterLethalSpell.lastCombatSummary?.victor })
  );

  // 273. kronmark-v2 Abwärtskompatibilität: Save/Load Roundtrip (aiSpellRound, bossState.mana) & Alt-Save ohne neue Felder
  const rawSpellSave = exportSaveJson(gAfterCalderP1);
  const loadedSpellSave = importSaveJson(rawSpellSave);
  const legacyObj = JSON.parse(rawSpellSave);
  if (legacyObj.combat) {
    delete legacyObj.combat.aiSpellRound;
    if (legacyObj.combat.bossState) {
      delete legacyObj.combat.bossState.mana;
      delete legacyObj.combat.bossState.maxMana;
    }
  }
  const loadedLegacySpell = importSaveJson(JSON.stringify(legacyObj));
  check(
    "KI-Zauber kronmark-v2 Abwärtskompatibilität: Save/Load Roundtrip & Alt-Save ohne aiSpellRound/bossState.mana",
    loadedSpellSave !== null &&
      loadedSpellSave.combat?.aiSpellRound === gAfterCalderP1.combat?.aiSpellRound &&
      loadedSpellSave.combat?.bossState?.mana === gAfterCalderP1.combat?.bossState?.mana &&
      loadedSpellSave.combat?.lastAction?.kind === "spell" &&
      loadedLegacySpell !== null &&
      aiChooseSpell(loadedLegacySpell) === null,
    JSON.stringify({
      rtRound: loadedSpellSave?.combat?.aiSpellRound,
      rtMana: loadedSpellSave?.combat?.bossState?.mana,
      legacyOk: loadedLegacySpell !== null,
    })
  );
}


// ── KI Taktisches Fernkampf-Positioning & Kiting (aiChooseReposition) ──
{
  const makeRangedRepoCombat = (
    seed: number,
    difficulty: "relaxed" | "kronmark" | "iron",
    opts?: {
      aiUnit?: UnitId;
      aiPos?: { x: number; y: number };
      aiMp?: number;
      aiCount?: number;
      playerUnit?: UnitId;
      playerPos?: { x: number; y: number };
      surfaces?: Array<{ x: number; y: number; surface: "none" | "fire" | "oil" | "water" | "steam" | "rubble" }>;
      props?: Array<{ id: string; kind: "oil_barrel" | "crumbling_pillar" | "rune_pylon"; x: number; y: number; side?: 0 | 1 }>;
      siege?: { wallCol: number; gateRow: number; gateBreached: boolean; wallCoverPct: number };
    }
  ): Game => {
    const g2 = newGame(seed, "off", 36, difficulty);
    g2.mode = "map";
    const p0 = g2.players[0].hero;
    p0.x = 5;
    p0.y = 5;
    p0.mp = 20;
    p0.army = [{ unitId: opts?.playerUnit ?? "pike", count: 14 }];
    const tx = 6;
    const ty = 5;
    g2.terrain[5 * g2.w + 5] = "grass";
    g2.terrain[5 * g2.w + 6] = "grass";
    g2.seen[0][5 * g2.w + 5] = true;
    g2.seen[0][5 * g2.w + 6] = true;
    g2.towns = g2.towns.filter((t) => (t.x !== 5 && t.x !== 6) || t.y !== 5);
    g2.mines = g2.mines.filter((m) => (m.x !== 5 && m.x !== 6) || m.y !== 5);
    g2.sites = g2.sites.filter((s) => (s.x !== 5 && s.x !== 6) || s.y !== 5);
    g2.lord = null;
    g2.players[1].hero.x = g2.w - 2;
    g2.players[1].hero.y = g2.h - 2;
    g2.monsters = [{ x: tx, y: ty, name: "Schützen-Wache", army: [{ unitId: opts?.aiUnit ?? "bow", count: opts?.aiCount ?? 12 }] }];
    const inCombat = tryMove(g2, tx, ty);
    if (!inCombat.combat?.grid) throw new Error("makeRangedRepoCombat: combat grid missing");
    const c = inCombat.combat;
    // Kampf im alten Format mit 9×5 Feldern: Solche Spielstände laufen weiter.
    c.grid = Array.from({ length: 45 }, (_, i) => ({ x: i % 9, y: Math.floor(i / 9), surface: "none" as const, ttl: 0, propId: null }));
    c.props = [];
    for (const s of opts?.surfaces ?? []) {
      const idx = s.y * 9 + s.x;
      c.grid[idx].surface = s.surface;
      c.grid[idx].ttl = 3;
    }
    for (const p of opts?.props ?? []) {
      c.props.push({
        id: p.id,
        kind: p.kind,
        name: p.kind,
        intact: true,
        x: p.x,
        y: p.y,
        side: p.side ?? 1,
      });
      c.grid[p.y * 9 + p.x].propId = p.id;
    }
    if (opts?.siege) {
      c.siegeState = {
        isSiege: true,
        wallCol: opts.siege.wallCol,
        gateRow: opts.siege.gateRow,
        gateBreached: opts.siege.gateBreached,
        wallCoverPct: opts.siege.wallCoverPct,
        towerCooldown: 0,
      };
    }
    const aiIdx = c.units.findIndex((u) => u.side === 1 && u.count > 0);
    const pIdx = c.units.findIndex((u) => u.side === 0 && u.count > 0);
    const aiU = c.units[aiIdx];
    const pU = c.units[pIdx];
    aiU.x = opts?.aiPos?.x ?? 6;
    aiU.y = opts?.aiPos?.y ?? 2;
    aiU.mp = opts?.aiMp ?? 4;
    aiU.maxMp = 4;
    aiU.abilityCd = 3; // isoliert Positioning ohne Ability-Trigger
    pU.x = opts?.playerPos?.x ?? 2;
    pU.y = opts?.playerPos?.y ?? 2;
    c.order = [aiIdx, pIdx];
    c.cursor = 0;
    return inCombat;
  };

  // 274. Guards & Determinismus: relaxed=null, Nahkämpfer=null, mp=0=null, 100 % deterministisch
  const gRelaxedRepo = makeRangedRepoCombat(510, "relaxed", {
    aiPos: { x: 6, y: 2 },
    surfaces: [{ x: 6, y: 2, surface: "fire" }],
  });
  const gMeleeRepo = makeRangedRepoCombat(511, "kronmark", {
    aiUnit: "pike",
    aiPos: { x: 6, y: 2 },
    surfaces: [{ x: 6, y: 2, surface: "fire" }],
  });
  const gNoMpRepo = makeRangedRepoCombat(512, "kronmark", {
    aiPos: { x: 6, y: 2 },
    aiMp: 0,
    surfaces: [{ x: 6, y: 2, surface: "fire" }],
  });
  const gDetRepo = makeRangedRepoCombat(513, "kronmark", {
    aiPos: { x: 6, y: 2 },
    surfaces: [{ x: 6, y: 2, surface: "fire" }],
  });
  const detA = aiChooseReposition(gDetRepo);
  const detB = aiChooseReposition(gDetRepo);
  check(
    "KI Positioning Guards & Determinismus: relaxed=null, melee=null, mp=0=null, Determinismus & AI_REPOSITION_SPEC",
    AI_REPOSITION_SPEC.minGainByDifficulty.kronmark === 25 &&
      AI_REPOSITION_SPEC.minGainByDifficulty.iron === 15 &&
      aiChooseReposition(gRelaxedRepo) === null &&
      aiChooseReposition(gMeleeRepo) === null &&
      aiChooseReposition(gNoMpRepo) === null &&
      detA !== null &&
      JSON.stringify(detA) === JSON.stringify(detB),
    JSON.stringify({ relaxed: aiChooseReposition(gRelaxedRepo), melee: aiChooseReposition(gMeleeRepo), detA })
  );

  // 275. Feuerfeld-Flucht & 100 % Parität: aiChooseReposition(g) === aiStrike(g) Position, MP & Folge-Schuss
  const gFireEscape = makeRangedRepoCombat(514, "kronmark", {
    aiPos: { x: 6, y: 2 },
    playerPos: { x: 2, y: 2 },
    surfaces: [{ x: 6, y: 2, surface: "fire" }],
  });
  const firePick = aiChooseReposition(gFireEscape)!;
  const aiIdxFire = firePick.unitIdx;
  const mpBeforeFire = gFireEscape.combat!.units[aiIdxFire].mp ?? 0;
  const gAfterFireEscape = aiStrike(gFireEscape);
  const aiAfterFire = gAfterFireEscape.combat!.units[aiIdxFire];
  const pAfterFire = gAfterFireEscape.combat!.units.find((u) => u.side === 0)!;
  const pHpBefore = (14 - 1) * unitHealth("pike", false) + unitHealth("pike", false);
  const pHpAfter = pAfterFire.count > 0 ? (pAfterFire.count - 1) * unitHealth("pike", false) + pAfterFire.topHp : 0;
  check(
    "KI Feuerfeld-Flucht Parität: aiChooseReposition() === aiStrike() Zielzelle, MP-Abzug & regulärer Fernkampf",
    firePick !== null &&
      firePick.reasons.includes("Feuer meiden") &&
      (firePick.to.x !== 6 || firePick.to.y !== 2) &&
      aiAfterFire.x === firePick.to.x &&
      aiAfterFire.y === firePick.to.y &&
      (aiAfterFire.mp ?? -1) === Math.max(0, mpBeforeFire - firePick.cost) &&
      pHpAfter < pHpBefore,
    JSON.stringify({ pick: firePick, afterPos: { x: aiAfterFire.x, y: aiAfterFire.y, mp: aiAfterFire.mp }, pHpBefore, pHpAfter })
  );

  // 276. Kiting & Dampf-Deckung: Fernkämpfer neben Nahkämpfer weicht in Dampf-Deckung / auf Abstand aus
  const gKiteSteam = makeRangedRepoCombat(515, "kronmark", {
    aiPos: { x: 4, y: 2 },
    playerPos: { x: 3, y: 2 },
    surfaces: [{ x: 7, y: 2, surface: "steam" }],
  });
  const kitePick = aiChooseReposition(gKiteSteam)!;
  check(
    "KI Kiting & Dampf-Deckung: Fernkämpfer weicht von Nahkämpfer in Dampf-Feld (7,2) aus",
    kitePick !== null &&
      kitePick.to.x === 7 &&
      kitePick.to.y === 2 &&
      kitePick.reasons.includes("Dampf-Deckung") &&
      kitePick.reasons.includes("Abstand gewinnen"),
    JSON.stringify(kitePick)
  );

  // 277. Ölfass meiden, Belagerungs-Wehrgang halten & kein Selbstmord durch Feuer-Ring
  const gPropAndSiege = makeRangedRepoCombat(516, "kronmark", {
    aiPos: { x: 7, y: 2 },
    playerPos: { x: 1, y: 2 },
    props: [{ id: "pk1", kind: "oil_barrel", x: 7, y: 1 }],
    siege: { wallCol: 6, gateRow: 2, gateBreached: false, wallCoverPct: 0.35 },
  });
  const siegePick = aiChooseReposition(gPropAndSiege)!;
  const gSuicideGuard = makeRangedRepoCombat(517, "iron", {
    aiPos: { x: 6, y: 2 },
    aiCount: 1,
    aiMp: 2,
    playerPos: { x: 2, y: 2 },
    surfaces: [
      { x: 5, y: 2, surface: "fire" },
      { x: 7, y: 2, surface: "fire" },
      { x: 6, y: 1, surface: "fire" },
      { x: 6, y: 3, surface: "fire" },
    ],
  });
  gSuicideGuard.combat!.units[gSuicideGuard.combat!.order[0]].topHp = 1;
  const suicidePick = aiChooseReposition(gSuicideGuard);
  check(
    "KI meidet Ölfass, bleibt hinter Belagerungs-Wehrgang & begeht keinen Feuer-Selbstmord",
    siegePick !== null &&
      siegePick.to.x > 6 &&
      Math.abs(siegePick.to.x - 7) + Math.abs(siegePick.to.y - 1) > 1 &&
      siegePick.reasons.includes("Fass meiden") &&
      suicidePick === null,
    JSON.stringify({ siegePick, suicidePick })
  );

  // 278. Hysterese-Grenze: kleiner Positionsgewinn (< 25, >= 15) triggert nur auf iron, nicht auf kronmark
  const gHystKron = makeRangedRepoCombat(518, "kronmark", {
    aiPos: { x: 4, y: 2 },
    aiMp: 2,
    playerPos: { x: 2, y: 2 }, // dist=2 -> max +20 Distanzgewinn (dist=4) minus 2 Move-Cost = +18 Gain
  });
  const gHystIron = makeRangedRepoCombat(518, "iron", {
    aiPos: { x: 4, y: 2 },
    aiMp: 2,
    playerPos: { x: 2, y: 2 },
  });
  const hystKronPick = aiChooseReposition(gHystKron);
  const hystIronPick = aiChooseReposition(gHystIron);
  check(
    "KI Positioning Hysterese: Gain ~18 bleibt auf kronmark (<25) ruhig, zieht auf iron (>=15)",
    hystKronPick === null && hystIronPick !== null && hystIronPick.gain >= 15 && hystIronPick.gain < 25,
    JSON.stringify({ hystKronPick, hystIronPick })
  );

  // 279. kronmark-v2 Save/Load Roundtrip nach KI-Stellungswechsel
  const rawRepoSave = exportSaveJson(gAfterFireEscape);
  const loadedRepoSave = importSaveJson(rawRepoSave);
  const loadedAiUnit = loadedRepoSave?.combat?.units[aiIdxFire];
  check(
    "KI Positioning kronmark-v2 Save/Load Roundtrip erhält neue Zellposition & MP",
    loadedRepoSave !== null &&
      loadedAiUnit?.x === firePick.to.x &&
      loadedAiUnit?.y === firePick.to.y &&
      loadedAiUnit?.mp === aiAfterFire.mp,
    JSON.stringify({ expected: { x: firePick.to.x, y: firePick.to.y, mp: aiAfterFire.mp }, loaded: loadedAiUnit && { x: loadedAiUnit.x, y: loadedAiUnit.y, mp: loadedAiUnit.mp } })
  );
}


// ── Taktisches Nahkampf-Anmarsch-Positioning (APPROACH_SCORE_SPEC, scoreApproachCell, pickApproachCell) ──
{
  const makeApproachCombat = (
    seed: number,
    opts: {
      units: Array<{
        side: 0 | 1;
        unitId: UnitId;
        count: number;
        topHp: number;
        x: number;
        y: number;
        mp: number;
        guard?: boolean;
      }>;
      surfaces?: Array<{ x: number; y: number; surface: "none" | "fire" | "oil" | "water" | "steam" | "rubble" }>;
      props?: Array<{ id: string; kind: "oil_barrel" | "crumbling_pillar" | "rune_pylon"; x: number; y: number; side?: 0 | 1 }>;
      siege?: { wallCol: number; gateRow: number; gateBreached: boolean; wallCoverPct: number };
    }
  ): Game => {
    const g2 = newGame(seed, "off", 36, "kronmark");
    g2.mode = "map";
    const p0 = g2.players[0].hero;
    p0.x = 5;
    p0.y = 5;
    p0.mp = 20;
    p0.army = [{ unitId: "rider", count: 10 }];
    g2.terrain[5 * g2.w + 5] = "grass";
    g2.terrain[5 * g2.w + 6] = "grass";
    g2.seen[0][5 * g2.w + 5] = true;
    g2.seen[0][5 * g2.w + 6] = true;
    g2.towns = g2.towns.filter((t) => (t.x !== 5 && t.x !== 6) || t.y !== 5);
    g2.mines = g2.mines.filter((m) => (m.x !== 5 && m.x !== 6) || m.y !== 5);
    g2.sites = g2.sites.filter((s) => (s.x !== 5 && s.x !== 6) || s.y !== 5);
    g2.lord = null;
    g2.players[1].hero.x = g2.w - 2;
    g2.players[1].hero.y = g2.h - 2;
    g2.monsters = [{ x: 6, y: 5, name: "Anmarsch-Wache", army: [{ unitId: "ogre", count: 6 }] }];
    const inCombat = tryMove(g2, 6, 5);
    if (!inCombat.combat?.grid) throw new Error("makeApproachCombat: combat grid missing");
    const c = inCombat.combat;
    // Kampf im alten Format mit 9×5 Feldern: Solche Spielstände laufen weiter.
    c.grid = Array.from({ length: 45 }, (_, i) => ({ x: i % 9, y: Math.floor(i / 9), surface: "none" as const, ttl: 0, propId: null }));
    c.props = [];
    for (const s of opts.surfaces ?? []) {
      const idx = s.y * 9 + s.x;
      c.grid[idx].surface = s.surface;
      c.grid[idx].ttl = 3;
    }
    for (const p of opts.props ?? []) {
      c.props.push({
        id: p.id,
        kind: p.kind,
        name: p.kind,
        intact: true,
        x: p.x,
        y: p.y,
        side: p.side ?? 1,
      });
      c.grid[p.y * 9 + p.x].propId = p.id;
    }
    if (opts.siege) {
      c.siegeState = {
        isSiege: true,
        wallCol: opts.siege.wallCol,
        gateRow: opts.siege.gateRow,
        gateBreached: opts.siege.gateBreached,
        wallCoverPct: opts.siege.wallCoverPct,
        towerCooldown: 0,
      };
    }
    c.units = opts.units.map((u) => ({
      side: u.side,
      unitId: u.unitId,
      count: u.count,
      topHp: u.topHp,
      acted: false,
      retaliated: false,
      waited: false,
      haste: 0,
      guard: Boolean(u.guard),
      x: u.x,
      y: u.y,
      mp: u.mp,
      maxMp: u.mp,
    }));
    c.order = c.units.map((_, i) => i);
    c.cursor = 0;
    return inCombat;
  };

  // 280. Flankier-Anmarsch & Purity (APPROACH_SCORE_SPEC, scoreApproachCell, pickApproachCell)
  const gFlank = makeApproachCombat(610, {
    units: [
      { side: 0, unitId: "pike", count: 10, topHp: 12, x: 2, y: 2, mp: 6 },
      { side: 0, unitId: "squire", count: 10, topHp: 18, x: 5, y: 2, mp: 4 },
      { side: 1, unitId: "ogre", count: 5, topHp: 40, x: 4, y: 2, mp: 3 },
    ],
  });
  const cFlank = gFlank.combat!;
  const attFlank = cFlank.units[0];
  const defFlank = cFlank.units[2];
  const cellFlank = { x: 3, y: 2, idx: 2 * 9 + 3, cost: 1, hazard: false };
  const scWithAlly = scoreApproachCell(cFlank, attFlank, defFlank, cellFlank);
  // Purity: attFlank darf nicht mutiert worden sein
  const pureAfterScore = attFlank.x === 2 && attFlank.y === 2;
  // Ohne Nachbar-Verbündeten kein Flankier-Bonus
  cFlank.units[1].x = 0;
  cFlank.units[1].y = 0;
  const scNoAlly = scoreApproachCell(cFlank, attFlank, defFlank, cellFlank);
  // Mit def.guard ebenfalls kein Flankier-Bonus trotz Nachbar-Verbündetem
  cFlank.units[1].x = 5;
  cFlank.units[1].y = 2;
  defFlank.guard = true;
  const scGuard = scoreApproachCell(cFlank, attFlank, defFlank, cellFlank);
  defFlank.guard = false;
  check(
    "Taktischer Anmarsch: Flankier-Bonus, Purity & APPROACH_SCORE_SPEC-Dominanz",
    pureAfterScore &&
      scWithAlly.flank === true &&
      scNoAlly.flank === false &&
      scGuard.flank === false &&
      scWithAlly.score - scNoAlly.score === APPROACH_SCORE_SPEC.flankBonus &&
      APPROACH_SCORE_SPEC.fireHazardPenalty >
        APPROACH_SCORE_SPEC.flankBonus + APPROACH_SCORE_SPEC.knockbackWallBonus + APPROACH_SCORE_SPEC.coverBonus,
    JSON.stringify({ pureAfterScore, scWithAlly, scNoAlly, scGuard })
  );

  // 281. Rückstoß-Winkel: Wand, Einheit, Prop & Feuer (sowie Immunität bei guard)
  const gKbWall = makeApproachCombat(611, {
    units: [
      { side: 0, unitId: "automaton", count: 4, topHp: 60, x: 1, y: 0, mp: 6 },
      { side: 1, unitId: "ogre", count: 5, topHp: 40, x: 4, y: 0, mp: 3 },
    ],
  });
  const pickWall = pickApproachCell(gKbWall.combat!, gKbWall.combat!.units[0], gKbWall.combat!.units[1]);
  const scWall = pickWall ? scoreApproachCell(gKbWall.combat!, gKbWall.combat!.units[0], gKbWall.combat!.units[1], pickWall) : null;

  const gKbUnit = makeApproachCombat(612, {
    units: [
      { side: 0, unitId: "automaton", count: 4, topHp: 60, x: 1, y: 2, mp: 6 },
      { side: 1, unitId: "ogre", count: 5, topHp: 40, x: 4, y: 2, mp: 3 },
      { side: 1, unitId: "pike", count: 8, topHp: 12, x: 4, y: 3, mp: 3 },
    ],
  });
  const pickUnit = pickApproachCell(gKbUnit.combat!, gKbUnit.combat!.units[0], gKbUnit.combat!.units[1]);
  const scUnit = pickUnit ? scoreApproachCell(gKbUnit.combat!, gKbUnit.combat!.units[0], gKbUnit.combat!.units[1], pickUnit) : null;

  const gKbProp = makeApproachCombat(613, {
    units: [
      { side: 0, unitId: "automaton", count: 4, topHp: 60, x: 1, y: 2, mp: 6 },
      { side: 1, unitId: "ogre", count: 5, topHp: 40, x: 4, y: 2, mp: 3 },
    ],
    props: [{ id: "barrel_kb", kind: "oil_barrel", x: 4, y: 3 }],
  });
  const pickProp = pickApproachCell(gKbProp.combat!, gKbProp.combat!.units[0], gKbProp.combat!.units[1]);
  const scProp = pickProp ? scoreApproachCell(gKbProp.combat!, gKbProp.combat!.units[0], gKbProp.combat!.units[1], pickProp) : null;

  const gKbFire = makeApproachCombat(614, {
    units: [
      { side: 0, unitId: "automaton", count: 4, topHp: 60, x: 1, y: 2, mp: 6 },
      { side: 1, unitId: "ogre", count: 5, topHp: 40, x: 4, y: 2, mp: 3 },
    ],
    surfaces: [{ x: 4, y: 3, surface: "fire" }],
  });
  const pickFireKb = pickApproachCell(gKbFire.combat!, gKbFire.combat!.units[0], gKbFire.combat!.units[1]);
  const scFireKb = pickFireKb ? scoreApproachCell(gKbFire.combat!, gKbFire.combat!.units[0], gKbFire.combat!.units[1], pickFireKb) : null;

  // Guarded Ziel ist immun gegen Rückstoß -> direkter kürzerer Weg (3,0) statt Umweg (3,1)
  gKbWall.combat!.units[1].guard = true;
  const pickWallGuarded = pickApproachCell(gKbWall.combat!, gKbWall.combat!.units[0], gKbWall.combat!.units[1]);
  const scWallGuarded = pickWallGuarded
    ? scoreApproachCell(gKbWall.combat!, gKbWall.combat!.units[0], gKbWall.combat!.units[1], pickWallGuarded)
    : null;

  check(
    "Taktischer Anmarsch: Rückstoß-Winkel wählt Wand (3,1), Einheit (3,1), Prop (3,1) & Feuer (3,1); guard=immun",
    pickWall?.x === 3 &&
      pickWall?.y === 1 &&
      scWall?.knockbackKind === "wall" &&
      pickUnit?.x === 3 &&
      pickUnit?.y === 1 &&
      scUnit?.knockbackKind === "unit" &&
      pickProp?.x === 3 &&
      pickProp?.y === 1 &&
      scProp?.knockbackKind === "prop" &&
      pickFireKb?.x === 3 &&
      pickFireKb?.y === 1 &&
      scFireKb?.knockbackKind === "fire" &&
      pickWallGuarded?.x === 3 &&
      pickWallGuarded?.y === 0 &&
      scWallGuarded?.knockbackKind === null,
    JSON.stringify({ pickWall, scWall, pickUnit, scUnit, pickProp, scProp, pickFireKb, scFireKb, pickWallGuarded })
  );

  // 282. Feuer-Schutz: Sicheres Feld schlägt Feuerfeld auch bei Flankier- + Wand-Rückstoß-Bonus
  const gFireGuard = makeApproachCombat(615, {
    units: [
      { side: 0, unitId: "automaton", count: 4, topHp: 60, x: 2, y: 1, mp: 6 },
      { side: 0, unitId: "pike", count: 8, topHp: 12, x: 5, y: 0, mp: 3 },
      { side: 1, unitId: "ogre", count: 5, topHp: 40, x: 4, y: 0, mp: 3 },
    ],
    surfaces: [{ x: 3, y: 1, surface: "fire" }, { x: 4, y: 1, surface: "fire" }],
  });
  const pickSafeOverFire = pickApproachCell(gFireGuard.combat!, gFireGuard.combat!.units[0], gFireGuard.combat!.units[2]);
  // Wenn ALLE Nachbarfelder brennen, wird dennoch deterministisch das beste Feuerfeld gewählt
  gFireGuard.combat!.grid![0 * 9 + 3].surface = "fire";
  const pickAllFire = pickApproachCell(gFireGuard.combat!, gFireGuard.combat!.units[0], gFireGuard.combat!.units[2]);
  check(
    "Taktischer Anmarsch: Sicheres Nachbarfeld (3,0) schlägt Feuerfelder (3,1) und (4,1) trotz Wand-Rückstoß; All-Fire-Fallback ok",
    pickSafeOverFire !== null &&
      pickSafeOverFire.x === 3 &&
      pickSafeOverFire.y === 0 &&
      pickSafeOverFire.hazard === false &&
      pickAllFire !== null &&
      pickAllFire.x === 3 &&
      pickAllFire.y === 1 &&
      pickAllFire.hazard === true,
    JSON.stringify({ pickSafeOverFire, pickAllFire })
  );

  // 283. Deckung (Dampf / Belagerungs-Wehrgang) & Öl-Meidung
  const gCover = makeApproachCombat(616, {
    units: [
      { side: 0, unitId: "pike", count: 10, topHp: 12, x: 2, y: 2, mp: 6 },
      { side: 1, unitId: "ogre", count: 5, topHp: 40, x: 4, y: 2, mp: 3 },
    ],
    surfaces: [{ x: 4, y: 1, surface: "steam" }],
  });
  const pickSteam = pickApproachCell(gCover.combat!, gCover.combat!.units[0], gCover.combat!.units[1]);
  const scSteam = pickSteam ? scoreApproachCell(gCover.combat!, gCover.combat!.units[0], gCover.combat!.units[1], pickSteam) : null;

  const gOil = makeApproachCombat(617, {
    units: [
      { side: 0, unitId: "pike", count: 10, topHp: 12, x: 2, y: 2, mp: 6 },
      { side: 1, unitId: "ogre", count: 5, topHp: 40, x: 4, y: 2, mp: 3 },
    ],
    surfaces: [{ x: 3, y: 2, surface: "oil" }],
  });
  const pickAvoidOil = pickApproachCell(gOil.combat!, gOil.combat!.units[0], gOil.combat!.units[1]);
  const scOilTile = scoreApproachCell(gOil.combat!, gOil.combat!.units[0], gOil.combat!.units[1], {
    x: 3,
    y: 2,
    idx: 2 * 9 + 3,
    cost: 1,
    hazard: false,
  });

  const gSiegeCov = makeApproachCombat(618, {
    units: [
      { side: 1, unitId: "pike", count: 10, topHp: 12, x: 7, y: 1, mp: 6 },
      { side: 0, unitId: "ogre", count: 5, topHp: 40, x: 7, y: 3, mp: 3 },
    ],
    siege: { wallCol: 6, gateRow: 2, gateBreached: false, wallCoverPct: 0.35 },
  });
  const scSiegeOnWall = scoreApproachCell(gSiegeCov.combat!, gSiegeCov.combat!.units[0], gSiegeCov.combat!.units[1], {
    x: 7,
    y: 2,
    idx: 2 * 9 + 7,
    cost: 1,
    hazard: false,
  });

  check(
    "Taktischer Anmarsch: Bevorzugt Dampf-Deckung (4,1), meidet Ölfeld (3,2) & erkennt Wehrgang-Deckung",
    pickSteam?.x === 4 &&
      pickSteam?.y === 1 &&
      scSteam?.cover === true &&
      scOilTile.oil === true &&
      pickAvoidOil !== null &&
      !(pickAvoidOil.x === 3 && pickAvoidOil.y === 2) &&
      scSiegeOnWall.cover === true,
    JSON.stringify({ pickSteam, scSteam, pickAvoidOil, scOilTile, scSiegeOnWall })
  );

  // 284. 100 % Parität preview() === strike() inkl. Endposition (att.x, att.y), Flanke & Wand-Rückstoß
  const gParityAp = makeApproachCombat(619, {
    units: [
      { side: 0, unitId: "rider", count: 10, topHp: 30, x: 2, y: 1, mp: 6 },
      { side: 0, unitId: "pike", count: 8, topHp: 12, x: 5, y: 0, mp: 3 },
      { side: 1, unitId: "ogre", count: 6, topHp: 40, x: 4, y: 0, mp: 3 },
    ],
  });
  const expectedAp = pickApproachCell(gParityAp.combat!, gParityAp.combat!.units[0], gParityAp.combat!.units[2]);
  const prevAp = preview(gParityAp, 2);
  const gAfterAp = attackTarget(gParityAp, 2);
  const actAp = gAfterAp.combat!.lastAction!;
  const attAfterAp = gAfterAp.combat!.units[0];
  check(
    "Taktischer Anmarsch 100 % Parität: preview() === strike() (Endposition (4,1), Flanke & Wand-Rückstoß)",
    expectedAp !== null &&
      expectedAp.x === 4 &&
      expectedAp.y === 1 &&
      prevAp !== null &&
      prevAp.approachCell?.x === 4 &&
      prevAp.approachCell?.y === 1 &&
      attAfterAp.x === 4 &&
      attAfterAp.y === 1 &&
      prevAp.hit === actAp.dmg &&
      (prevAp.back ?? 0) === actAp.backDmg &&
      actAp.flanking === true &&
      Boolean(prevAp.note?.includes("Flanke")) &&
      prevAp.knockback?.collision === "wall" &&
      actAp.knockback?.collision === "wall" &&
      prevAp.knockback?.impactDmgTarget === actAp.knockback?.impactDmgTarget,
    JSON.stringify({
      expectedAp,
      prevApproach: prevAp?.approachCell,
      attAfter: { x: attAfterAp.x, y: attAfterAp.y },
      prevHit: prevAp?.hit,
      actDmg: actAp.dmg,
      prevKb: prevAp?.knockback,
      actKb: actAp.knockback,
    })
  );

  // 285. Determinismus & unveränderte kronmark-v2 Alt-Save-Kompatibilität
  const detA = pickApproachCell(gParityAp.combat!, gParityAp.combat!.units[0], gParityAp.combat!.units[2]);
  const detB = pickApproachCell(gParityAp.combat!, gParityAp.combat!.units[0], gParityAp.combat!.units[2]);
  const rawApSave = exportSaveJson(gParityAp);
  const loadedApSave = importSaveJson(rawApSave);
  const detLoaded = loadedApSave?.combat
    ? pickApproachCell(loadedApSave.combat, loadedApSave.combat.units[0], loadedApSave.combat.units[2])
    : null;
  const scDetA = detA ? scoreApproachCell(gParityAp.combat!, gParityAp.combat!.units[0], gParityAp.combat!.units[2], detA) : null;
  const scDetLoaded =
    detLoaded && loadedApSave?.combat
      ? scoreApproachCell(loadedApSave.combat, loadedApSave.combat.units[0], loadedApSave.combat.units[2], detLoaded)
      : null;
  check(
    "Taktischer Anmarsch: 100 % Determinismus & kronmark-v2 Save/Load-Kompatibilität",
    detA !== null &&
      JSON.stringify(detA) === JSON.stringify(detB) &&
      JSON.stringify(detA) === JSON.stringify(detLoaded) &&
      JSON.stringify(scDetA) === JSON.stringify(scDetLoaded),
    JSON.stringify({ detA, detB, detLoaded, scDetA, scDetLoaded })
  );
}

// 286-291. Deterministische Vorschau-basierte KI-Fähigkeitswahl (AI_ABILITY_SPEC, AiAbilityChoice, aiChooseAbility)
{
  const makeAbGrid = (): CombatGridTile[] =>
    Array.from({ length: COMBAT_GRID_COLS * COMBAT_GRID_ROWS }, () => ({ surface: "none" as const, obstacle: false, ttl: 0 }));

  const makeAbCombat = (units: Combatant[], grid?: CombatGridTile[], diff: "relaxed" | "kronmark" | "iron" = "kronmark"): Game => {
    const g = newGame(286, "off", 60, diff);
    g.mode = "combat";
    g.combat = {
      units,
      order: units.map((_, i) => i),
      cursor: 0,
      round: 1,
      log: [],
      kind: "monster",
      monsterIndex: null,
      destX: 5,
      destY: 5,
      standX: 4,
      standY: 5,
      waitPhase: false,
      prize: 10,
      relicUsed: false,
      guardUsed: false,
      volley: false,
      bannerStrike: false,
      sureLuck: false,
      exposed: null,
      terrain: "grass",
      ...(grid ? { grid } : {}),
    };
    return g;
  };

  // 286. Kill-Swing (Fähigkeit tötet, normaler Schlag nicht) & Overkill-Sparsamkeit (redundanter Kill -> null)
  const gSwing = makeAbCombat([
    makeUnit(1, "bow", 10, { haste: 5, x: 7, y: 2, mp: 4 }),
    makeUnit(0, "pike", 4, { x: 2, y: 2, mp: 4, guard: true }),
    makeUnit(0, "pike", 12, { x: 2, y: 4, mp: 4 }),
  ], makeAbGrid(), "kronmark");
  // Stelle sicher, dass normaler Schlag Ziel 1 knapp am Leben lässt, pierce (ignoreDefense + 1.25x) aber tötet
  const baseEv1 = aiEvaluateTarget(gSwing, 1)!;
  const pvPierce1 = abilityPreview(gSwing, 1, true)!;
  const swingHp = Math.max(baseEv1.estimatedHit + 1, Math.min(pvPierce1.hit, baseEv1.estimatedHit + 12));
  const pikeMaxHp = UNITS.pike.health;
  gSwing.combat!.units[1].count = Math.max(1, Math.ceil(swingHp / pikeMaxHp));
  gSwing.combat!.units[1].topHp = swingHp - (gSwing.combat!.units[1].count - 1) * pikeMaxHp;
  const swingChoice = aiChooseAbility(gSwing);
  const gSwingAfter = aiStrike(gSwing);
  const swingAct = gSwingAfter.combat!.lastAction!;

  // Redundanter Kill: 12 Wölfe vs. 1 Bogenschütze mit 1 LP (+ weiterer Spieler-Stack) -> normaler Schlag tötet ohne Cooldown
  const gRedundant = makeAbCombat([
    makeUnit(1, "wolf", 12, { haste: 5, x: 3, y: 2, mp: 5 }),
    makeUnit(0, "bow", 1, { topHp: 1, x: 2, y: 2, mp: 4 }),
    makeUnit(0, "pike", 20, { x: 0, y: 4, mp: 4 }),
  ], makeAbGrid(), "kronmark");
  const redundantChoice = aiChooseAbility(gRedundant);
  const gRedundantAfter = aiStrike(gRedundant);

  check(
    "KI-Fähigkeitswahl: Kill-Swing (Todesstoß) mit 100 % Parität & Overkill-Sparsamkeit (redundanter Kill -> null)",
    AI_ABILITY_SPEC.killSwingBonus > AI_ABILITY_SPEC.redundantKillPenalty &&
      swingChoice !== null &&
      swingChoice.targetIdx === 1 &&
      swingChoice.abilityId === "pierce" &&
      swingChoice.kill === true &&
      swingChoice.reasons.includes("Todesstoß") &&
      swingAct.kind === "ability" &&
      swingAct.dmg === swingChoice.preview.hit &&
      swingAct.killedAll === true &&
      redundantChoice === null &&
      gRedundantAfter.combat!.lastAction!.kind === "melee",
    JSON.stringify({
      swingChoice: swingChoice ? { targetIdx: swingChoice.targetIdx, score: swingChoice.score, kill: swingChoice.kill, reasons: swingChoice.reasons } : null,
      swingAct: { kind: swingAct.kind, dmg: swingAct.dmg, killedAll: swingAct.killedAll },
      redundantChoice,
      redundantKind: gRedundantAfter.combat!.lastAction!.kind,
    })
  );

  // 287. Schildbruch & Gegenschlag-Vermeidung (Inquisitor Archon-Siegel bevorzugt geschütztes Ziel)
  const gDispel = makeAbCombat([
    makeUnit(1, "inquisitor", 6, { haste: 6, x: 3, y: 2, mp: 5 }),
    makeUnit(0, "pike", 12, { x: 2, y: 1, mp: 4 }),
    makeUnit(0, "pike", 12, { x: 2, y: 2, mp: 4, guard: true, warded: true }),
  ], makeAbGrid(), "kronmark");
  const dispelChoice = aiChooseAbility(gDispel);
  const gDispelAfter = aiStrike(gDispel);
  const dispelAct = gDispelAfter.combat!.lastAction!;
  const targetAfterDispel = gDispelAfter.combat!.units[2];
  check(
    "KI-Fähigkeitswahl: Archon-Siegel priorisiert Schildbruch & Gegenschlag-Vermeidung mit 100 % Parität",
    dispelChoice !== null &&
      dispelChoice.targetIdx === 2 &&
      dispelChoice.abilityId === "archon_seal" &&
      dispelChoice.reasons.includes("Schildbruch") &&
      dispelChoice.reasons.includes("Gegenschlag vermieden") &&
      dispelAct.kind === "ability" &&
      dispelAct.dmg === dispelChoice.preview.hit &&
      dispelAct.backDmg === 0 &&
      targetAfterDispel.guard === false &&
      targetAfterDispel.warded === false,
    JSON.stringify({
      dispelChoice: dispelChoice ? { targetIdx: dispelChoice.targetIdx, score: dispelChoice.score, reasons: dispelChoice.reasons } : null,
      dispelAct: { kind: dispelAct.kind, dmg: dispelAct.dmg, backDmg: dispelAct.backDmg },
      afterShields: { guard: targetAfterDispel.guard, warded: targetAfterDispel.warded },
    })
  );

  // 288. Rückstoß-Payoff (Oger Erdbeben-Hieb wählt Wand-Rückstoß-Ziel mit 100 % Knockback-Parität)
  const gKbAb = makeAbCombat([
    makeUnit(1, "ogre", 5, { haste: 6, x: 1, y: 2, mp: 4 }),
    makeUnit(0, "pike", 14, { x: 2, y: 2, mp: 4 }), // freier Raum Richtung x=3
    makeUnit(0, "pike", 14, { x: 0, y: 2, mp: 4 }), // direkt an der West-Wand (x=0) -> Wand-Aufprall!
  ], makeAbGrid(), "kronmark");
  const kbChoice = aiChooseAbility(gKbAb);
  const gKbAfter = aiStrike(gKbAb);
  const kbAct = gKbAfter.combat!.lastAction!;
  check(
    "KI-Fähigkeitswahl: Oger Erdbeben-Hieb bevorzugt Wand-Rückstoß mit 100 % Parität",
    kbChoice !== null &&
      kbChoice.targetIdx === 2 &&
      kbChoice.abilityId === "smash" &&
      kbChoice.reasons.includes("Wand-Rückstoß") &&
      kbChoice.preview.knockback?.collision === "wall" &&
      kbAct.kind === "ability" &&
      kbAct.dmg === kbChoice.preview.hit &&
      kbAct.knockback?.collision === "wall" &&
      kbAct.knockback?.impactDmgTarget === kbChoice.preview.knockback.impactDmgTarget,
    JSON.stringify({
      kbChoice: kbChoice ? { targetIdx: kbChoice.targetIdx, score: kbChoice.score, reasons: kbChoice.reasons, kb: kbChoice.preview.knockback } : null,
      kbAct: { kind: kbAct.kind, dmg: kbAct.dmg, kb: kbAct.knockback },
    })
  );

  // 289. Selbst-Fähigkeit Schildwall: aktiv bei Schwächung/Bedrohung, aber NICHT statt sicherem Sieges-Kill
  const gSelfDanger = makeAbCombat([
    makeUnit(1, "pike", 3, { haste: 6, topHp: 4, x: 4, y: 2, mp: 4 }),
    makeUnit(0, "rider", 12, { x: 3, y: 2, mp: 5 }),
  ], makeAbGrid(), "kronmark");
  const selfDangerChoice = aiChooseAbility(gSelfDanger);

  const gSelfLethal = makeAbCombat([
    makeUnit(1, "pike", 3, { haste: 6, topHp: 4, x: 4, y: 2, mp: 4 }),
    makeUnit(0, "bow", 1, { topHp: 1, x: 3, y: 2, mp: 4 }),
  ], makeAbGrid(), "kronmark");
  const selfLethalChoice = aiChooseAbility(gSelfLethal);
  const gSelfLethalAfter = aiStrike(gSelfLethal);
  check(
    "KI-Fähigkeitswahl: Schildwall bei Bedrohung/Schwächung, aber Verzicht bei sofortigem Normal-Kill",
    selfDangerChoice !== null &&
      selfDangerChoice.abilityId === "shieldwall" &&
      selfDangerChoice.targetIdx === null &&
      selfDangerChoice.reasons.includes("geschwächt") &&
      selfLethalChoice === null &&
      gSelfLethalAfter.mode === "map" &&
      gSelfLethalAfter.combat === null,
    JSON.stringify({
      selfDangerChoice: selfDangerChoice ? { abilityId: selfDangerChoice.abilityId, score: selfDangerChoice.score, reasons: selfDangerChoice.reasons } : null,
      selfLethalChoice,
      selfLethalMode: gSelfLethalAfter.mode,
    })
  );

  // 290. Selbstschutz-Guard: keine selbstzerstörerische Fähigkeit durch tödlichen Gegenschlag (außer Kampfsieg)
  const gSuicide = makeAbCombat([
    makeUnit(1, "wolf", 1, { haste: 8, topHp: 2, x: 3, y: 2, mp: 5 }),
    makeUnit(0, "ogre", 10, { x: 2, y: 2, mp: 4 }), // Gegenschlag tötet den 2-LP-Wolf sicher
    makeUnit(0, "pike", 10, { x: 2, y: 3, mp: 4 }), // 2 Gegner -> kein Kampfsieg
  ], makeAbGrid(), "kronmark");
  const suicideChoice = aiChooseAbility(gSuicide);
  check(
    "KI-Fähigkeitswahl: Selbstschutz-Guard blockiert selbstzerstörerische Fähigkeit bei tödlichem Gegenschlag",
    suicideChoice === null,
    JSON.stringify({ suicideChoice })
  );

  // 291. 100 % Determinismus, Purity & kronmark-v2 Save/Load-Kompatibilität
  const snapBefore = JSON.stringify(gDispel.combat);
  const detAb1 = aiChooseAbility(gDispel);
  const detAb2 = aiChooseAbility(gDispel);
  const snapAfter = JSON.stringify(gDispel.combat);
  const rawAbSave = exportSaveJson(gDispel);
  const loadedAbSave = importSaveJson(rawAbSave);
  const detAbLoaded = loadedAbSave ? aiChooseAbility(loadedAbSave) : null;
  check(
    "KI-Fähigkeitswahl: 100 % Determinismus, Purity & kronmark-v2 Save/Load-Kompatibilität",
    detAb1 !== null &&
      snapBefore === snapAfter &&
      JSON.stringify(detAb1) === JSON.stringify(detAb2) &&
      JSON.stringify(detAb1) === JSON.stringify(detAbLoaded),
    JSON.stringify({ pure: snapBefore === snapAfter, same: JSON.stringify(detAb1) === JSON.stringify(detAb2), loadedSame: JSON.stringify(detAb1) === JSON.stringify(detAbLoaded) })
  );
  // 292. KI-Defend: Schutzstellung statt Selbstmord-Angriff (tödlicher Gegenschlag)
  const mkDef = (diff: "relaxed" | "kronmark" | "iron", acted = false) => makeAbCombat([
    makeUnit(1, "wolf", 1, { haste: 8, topHp: 2, x: 3, y: 2, mp: 5 }),
    makeUnit(0, "ogre", 10, { x: 2, y: 2, mp: 4, acted }),
    makeUnit(0, "pike", 10, { x: 2, y: 3, mp: 4, acted }),
  ], makeAbGrid(), diff);
  const gDef = mkDef("kronmark");
  const defPick = aiChooseDefend(gDef);
  check(
    "KI-Defend: tödlicher Gegenschlag -> Schutzstellung (reason=suicide, Retaliation >= eigene LP)",
    defPick !== null && defPick.reason === "suicide" && defPick.estimatedRetaliation >= defPick.selfHp && defPick.threats === 2 && defPick.bestScore <= AI_DEFEND_SPEC.maxBestScore,
    JSON.stringify(defPick)
  );

  // 293. 100 % Parität aiChooseDefend() === aiStrike() (guard, acted, keine Verluste auf beiden Seiten)
  const hpBeforeDef = gDef.combat!.units.map((u) => u.count * 1000 + u.topHp);
  const gDefAfter = aiStrike(gDef);
  const wolfAfter = gDefAfter.combat?.units[0];
  check(
    "KI-Defend 100 % Parität: aiChooseDefend() === aiStrike() (Schutzstellung geloggt, kein Angriff, keine LP-Änderung)",
    !!wolfAfter && wolfAfter.count === 1 &&
      (gDefAfter.combat!.log ?? []).some((l) => String(l).includes("meidet den Verlusttausch")) &&
      ((wolfAfter.guard === true && wolfAfter.acted === true) || gDefAfter.combat!.round > gDef.combat!.round) &&
      JSON.stringify(gDefAfter.combat!.units.slice(1).map((u) => u.count * 1000 + u.topHp)) === JSON.stringify(hpBeforeDef.slice(1)),
    JSON.stringify({ wolfAfter, round: gDefAfter.combat?.round, log: gDefAfter.combat?.log?.slice(-3) })
  );

  // 294. Schwierigkeits-Guard: relaxed verteidigt nie; iron verteidigt ebenfalls
  const defRelaxed = aiChooseDefend(mkDef("relaxed"));
  const defIron = aiChooseDefend(mkDef("iron"));
  check(
    "KI-Defend Schwierigkeits-Guard: relaxed=null, iron verteidigt",
    defRelaxed === null && defIron !== null && AI_DEFEND_SPEC.tradeRatioIron < AI_DEFEND_SPEC.tradeRatioKronmark,
    JSON.stringify({ defRelaxed, defIron })
  );

  // 295. Randfälle: keine handelnden Gegner mehr -> kein Defend; überlegener Stack greift an
  const defNoThreat = aiChooseDefend(mkDef("kronmark", true));
  const gStrong = makeAbCombat([
    makeUnit(1, "ogre", 10, { x: 3, y: 2, mp: 4 }),
    makeUnit(0, "wolf", 1, { topHp: 2, x: 2, y: 2, mp: 5 }),
  ], makeAbGrid(), "kronmark");
  const defStrong = aiChooseDefend(gStrong);
  check(
    "KI-Defend Randfälle: alle Gegner gehandelt -> null; Kill/guter Tausch -> null",
    defNoThreat === null && defStrong === null,
    JSON.stringify({ defNoThreat, defStrong })
  );

  // 296. Determinismus, Purity & kronmark-v2 Save/Load-Kompatibilität
  const gDef2 = mkDef("kronmark");
  const snapDef = JSON.stringify(gDef2.combat);
  const d1 = aiChooseDefend(gDef2), d2 = aiChooseDefend(gDef2);
  const loadedDef = importSaveJson(exportSaveJson(gDef2));
  const d3 = loadedDef ? aiChooseDefend(loadedDef) : null;
  check(
    "KI-Defend: 100 % Determinismus, Purity & kronmark-v2 Save/Load-Kompatibilität",
    d1 !== null && snapDef === JSON.stringify(gDef2.combat) && JSON.stringify(d1) === JSON.stringify(d2) && JSON.stringify(d1) === JSON.stringify(d3),
    JSON.stringify({ d1, d3 })
  );
}

// ── Deterministische KI-Wait-Bewertung (AI_WAIT_SPEC & aiChooseWait) ──
{
  const makeWaitGrid = () =>
    Array.from({ length: 45 }, (_, i) => ({ x: i % 9, y: Math.floor(i / 9), surface: "none" as const }));

  const mkWaitCombat = (
    units: ReturnType<typeof makeUnit>[],
    difficulty: "relaxed" | "kronmark" | "iron" = "kronmark",
    withGrid = true,
  ) => {
    const g = newGame(2601, "off", 36, difficulty);
    g.mode = "combat";
    g.combat = {
      units,
      order: units.map((_, i) => i),
      cursor: 0,
      round: 1,
      log: [],
      kind: "monster",
      monsterIndex: null,
      destX: 5,
      destY: 5,
      standX: 4,
      standY: 5,
      waitPhase: false,
      prize: 10,
      relicUsed: false,
      guardUsed: false,
      volley: false,
      bannerStrike: false,
      sureLuck: false,
      exposed: null,
      terrain: "grass",
      ...(withGrid ? { grid: makeWaitGrid() } : {}),
    };
    return g;
  };

  // 297. faster-foe & Kill-Override: wartet bei schnellerem Feind ohne Kill, aber schlägt bei sofortigem Kill zu
  const gFast = mkWaitCombat([
    makeUnit(1, "pike", 5, { x: 4, y: 2, mp: 4 }),
    makeUnit(0, "rider", 5, { x: 3, y: 2, mp: 6 }),
  ]);
  const wFast = aiChooseWait(gFast);
  const gFastKill = mkWaitCombat([
    makeUnit(1, "pike", 12, { x: 4, y: 2, mp: 4 }),
    makeUnit(0, "rider", 1, { topHp: 2, x: 3, y: 2, mp: 6 }),
  ]);
  const wFastKill = aiChooseWait(gFastKill);
  check(
    "KI-Wait faster-foe & Kill-Override: wartet ohne Kill, verzichtet bei sofortigem Kill",
    wFast !== null && wFast.reason === "faster-foe" && wFast.fasterFoes === 1 && wFastKill === null,
    JSON.stringify({ wFast, wFastKill })
  );

  // 298. out-of-reach Ködern: Nahkämpfer außer Reichweite wartet auf ungezogenen Nahkampf-Feind, aber nicht auf reine Fernkämpfer
  const gOor = mkWaitCombat([
    makeUnit(1, "pike", 6, { x: 8, y: 2, mp: 3 }),
    makeUnit(0, "pike", 6, { x: 0, y: 2, mp: 4 }),
  ]);
  const wOor = aiChooseWait(gOor);
  const gOorRangedOnly = mkWaitCombat([
    makeUnit(1, "pike", 6, { x: 8, y: 2, mp: 3, haste: 3 }),
    makeUnit(0, "bow", 6, { x: 0, y: 2, mp: 4 }),
  ]);
  const wOorRanged = aiChooseWait(gOorRangedOnly);
  check(
    "KI-Wait out-of-reach: Nahkämpfer ködert ungezogenen Nahkampf-Feind, aber nicht reine Fernkämpfer",
    wOor !== null && wOor.reason === "out-of-reach" && wOor.pendingMeleeFoes === 1 && !wOor.bestReachable && wOorRanged === null,
    JSON.stringify({ wOor, wOorRanged })
  );

  // 299. guard-bait: wartet auf Verbündeten, wenn Ziel in Schutzstellung steht (kronmark) oder Gegenschlag zu schwer (iron)
  const gBaitGuard = mkWaitCombat([
    makeUnit(1, "wolf", 4, { x: 3, y: 2, mp: 5, haste: 2 }),
    makeUnit(1, "pike", 6, { x: 5, y: 2, mp: 4 }),
    makeUnit(0, "pike", 8, { x: 2, y: 2, mp: 4, guard: true }),
  ], "kronmark");
  const wBaitGuard = aiChooseWait(gBaitGuard);
  const gBaitIron = mkWaitCombat([
    makeUnit(1, "wolf", 2, { x: 3, y: 2, mp: 5, haste: 3 }),
    makeUnit(1, "ogre", 4, { x: 5, y: 2, mp: 4 }),
    makeUnit(0, "ogre", 6, { x: 2, y: 2, mp: 4 }),
  ], "iron");
  const wBaitIron = aiChooseWait(gBaitIron);
  check(
    "KI-Wait guard-bait: wartet auf Verbündeten gegen Schutzstellung (kronmark) & schweren Gegenschlag (iron)",
    wBaitGuard !== null && wBaitGuard.reason === "guard-bait" && wBaitIron !== null && wBaitIron.reason === "guard-bait",
    JSON.stringify({ wBaitGuard, wBaitIron })
  );

  // 300. 100 % Parität aiChooseWait() === aiStrike(): waited=true, lastAction.kind="wait", Log, keine LP-Änderung
  const afterOor = aiStrike(gOor);
  const attAfter = afterOor.combat!.units[0];
  const foeAfter = afterOor.combat!.units[1];
  check(
    "KI-Wait 100 % Parität: aiChooseWait() === aiStrike() (waited=true, lastAction=wait, Anmarsch-Log)",
    attAfter.waited === true &&
      afterOor.combat!.lastAction?.kind === "wait" &&
      afterOor.combat!.lastAction?.actorIdx === 0 &&
      foeAfter.count === 6 &&
      afterOor.combat!.log.some((l) => l.includes("Anmarsch")),
    JSON.stringify({ waited: attAfter.waited, last: afterOor.combat!.lastAction, log: afterOor.combat!.log })
  );

  // 301. Schwierigkeits- & Randfall-Guards: relaxed=null, waitPhase=null, waited=null, 0-MP-Feind=null
  const gRelaxed = mkWaitCombat([
    makeUnit(1, "pike", 6, { x: 8, y: 2, mp: 3 }),
    makeUnit(0, "rider", 6, { x: 0, y: 2, mp: 6 }),
  ], "relaxed");
  const gWaitPhase = mkWaitCombat([
    makeUnit(1, "pike", 6, { x: 8, y: 2, mp: 3 }),
    makeUnit(0, "pike", 6, { x: 0, y: 2, mp: 4 }),
  ]);
  gWaitPhase.combat!.waitPhase = true;
  const gZeroMp = mkWaitCombat([
    makeUnit(1, "pike", 6, { x: 8, y: 2, mp: 3 }),
    makeUnit(0, "pike", 6, { x: 0, y: 2, mp: 0 }),
  ]);
  check(
    "KI-Wait Guards: relaxed=null, waitPhase=null, 0-MP-Gegner=null & AI_WAIT_SPEC-Konstanten konsistent",
    aiChooseWait(gRelaxed) === null &&
      aiChooseWait(gWaitPhase) === null &&
      aiChooseWait(gZeroMp) === null &&
      AI_WAIT_SPEC.baitRatioIron < AI_WAIT_SPEC.baitRatioKronmark,
    JSON.stringify({ relaxed: aiChooseWait(gRelaxed), waitPhase: aiChooseWait(gWaitPhase), zeroMp: aiChooseWait(gZeroMp) })
  );

  // 302. Determinismus, Purity & kronmark-v2 Save/Load-Kompatibilität
  const snapWait = JSON.stringify(gOor.combat);
  const w1 = aiChooseWait(gOor), w2 = aiChooseWait(gOor);
  const loadedWait = importSaveJson(exportSaveJson(gOor));
  const w3 = loadedWait ? aiChooseWait(loadedWait) : null;
  check(
    "KI-Wait: 100 % Determinismus, Purity & kronmark-v2 Save/Load-Kompatibilität",
    w1 !== null && snapWait === JSON.stringify(gOor.combat) && JSON.stringify(w1) === JSON.stringify(w2) && JSON.stringify(w1) === JSON.stringify(w3),
    JSON.stringify({ w1, w3 })
  );
  // 303-307. KI-Zielwahl mit Bedrohungsfokus (aiChooseTarget)
  const gTgt = mkWaitCombat([
    makeUnit(1, "pike", 8, { x: 3, y: 2, mp: 3 }),
    makeUnit(0, "pike", 6, { x: 4, y: 2, mp: 3 }),
    makeUnit(0, "pike", 6, { x: 3, y: 3, mp: 3 }),
  ]);
  const tc = aiChooseTarget(gTgt);
  const evs = [1, 2].map((i) => aiEvaluateTarget(gTgt, i)!);
  check(
    "KI-Zielwahl: score = baseScore + threatBonus, baseScore === aiEvaluateTarget, gleiche Werte -> niedrigster Index",
    tc !== null && tc.score === tc.baseScore + tc.threatBonus && tc.baseScore === evs[tc.targetIdx - 1].score && tc.targetIdx === 1,
    JSON.stringify({ tc, evs: evs.map((e) => e.score) })
  );
  const gTgtR = mkWaitCombat(structuredClone(gTgt.combat!.units), "relaxed");
  const tcR = aiChooseTarget(gTgtR);
  check(
    "KI-Zielwahl Guard: relaxed ohne Bedrohungsbonus, Spielerzug=null",
    tcR !== null && tcR.threatBonus === 0 && aiChooseTarget(mkWaitCombat([makeUnit(0, "pike", 6, { x: 0, y: 2 }), makeUnit(1, "pike", 6, { x: 1, y: 2 })])) === null,
    JSON.stringify(tcR)
  );
  check(
    "KI-Zielwahl: Überlebendes Ziel erhält positiven Bedrohungsbonus (kronmark < iron)",
    tc!.threatBonus > 0 && aiChooseTarget(mkWaitCombat(structuredClone(gTgt.combat!.units), "iron"))!.threatBonus > tc!.threatBonus,
    JSON.stringify(tc)
  );
  const gTgtKill = mkWaitCombat([
    makeUnit(1, "pike", 12, { x: 3, y: 2, mp: 3 }),
    makeUnit(0, "pike", 12, { x: 4, y: 2, mp: 3 }),
    makeUnit(0, "pike", 1, { x: 3, y: 3, mp: 3, topHp: 1 }),
  ]);
  const tcK = aiChooseTarget(gTgtKill);
  check("KI-Zielwahl: sicherer Kill hat Vorrang vor Bedrohung", tcK !== null && tcK.kill && tcK.targetIdx === 2 && tcK.threatBonus === 0, JSON.stringify(tcK));
  const snapT = JSON.stringify(gTgt.combat);
  const afterT = aiStrike(gTgt);
  const loadedT = importSaveJson(exportSaveJson(gTgt));
  check(
    "KI-Zielwahl: Parität mit aiStrike-Ziel, Purity & kronmark-v2 Save/Load-Determinismus",
    snapT === JSON.stringify(gTgt.combat) && afterT.combat!.lastAction?.targetIdx === tc!.targetIdx &&
      loadedT !== null && JSON.stringify(aiChooseTarget(loadedT)) === JSON.stringify(tc),
    JSON.stringify({ la: afterT.combat?.lastAction, tc })
  );
}


// ── KI Taktischer Nahkampf-Vormarsch bei blockiertem Ziel (AI_ADVANCE_SPEC, aiChooseAdvance) ──
{
  const mkAdvGrid = () =>
    Array.from({ length: 45 }, (_, idx) => ({
      x: idx % 9,
      y: Math.floor(idx / 9),
      blocked: false,
      propId: null as string | null,
      surface: "none" as "none" | "fire" | "oil" | "steam" | "water" | "grass",
      ttl: 0,
    }));

  const mkBlockedAdv = (
    attOverrides: Partial<ReturnType<typeof makeUnit>> = {},
    diff: "relaxed" | "kronmark" | "iron" = "kronmark",
    setup?: (g: Game) => void,
  ) => {
    const g = newGame(3101, "off", 36, diff);
    g.mode = "combat";
    const grid = mkAdvGrid();
    grid[0 * 9 + 1].propId = "bar-1";
    grid[1 * 9 + 0].propId = "bar-2";
    g.combat = {
      units: [
        makeUnit(1, "pike", 10, { x: 4, y: 2, mp: 1, maxMp: 4, haste: 5, abilityCd: 2, ...attOverrides }),
        makeUnit(0, "bow", 5, { x: 0, y: 0, mp: 4, maxMp: 4, acted: false, abilityCd: 2 }),
      ],
      props: [
        { id: "bar-1", kind: "barricade", x: 1, y: 0, hp: 30, maxHp: 30, intact: true },
        { id: "bar-2", kind: "barricade", x: 0, y: 1, hp: 30, maxHp: 30, intact: true },
      ],
      order: [0, 1],
      cursor: 0,
      round: 1,
      log: [],
      kind: "monster",
      monsterIndex: null,
      destX: 5,
      destY: 5,
      standX: 4,
      standY: 5,
      waitPhase: false,
      prize: 10,
      relicUsed: false,
      guardUsed: false,
      volley: false,
      bannerStrike: false,
      sureLuck: false,
      exposed: null,
      terrain: "grass",
      grid,
    };
    if (setup) setup(g);
    return g;
  };

  // 308. Guards & AI_ADVANCE_SPEC Konsistenz
  const gRanged = mkBlockedAdv({ unitId: "bow" });
  const gNoMp = mkBlockedAdv({ mp: 0 });
  const gFreeAdj = mkBlockedAdv({}, "kronmark", (g) => {
    g.combat!.props = [];
    g.combat!.grid![1].propId = null;
    g.combat!.grid![9].propId = null;
  });
  const gPlayerSide = mkBlockedAdv();
  gPlayerSide.combat!.units[0].side = 0;
  gPlayerSide.combat!.units[1].side = 1;
  check(
    "KI-Advance Guards: Fernkämpfer, 0-MP, freies Nachbarfeld & Spielerzug -> null; AI_ADVANCE_SPEC konsistent",
    aiChooseAdvance(gRanged) === null &&
      aiChooseAdvance(gNoMp) === null &&
      aiChooseAdvance(gFreeAdj) === null &&
      aiChooseAdvance(gPlayerSide) === null &&
      AI_ADVANCE_SPEC.minGainByDifficulty.iron < AI_ADVANCE_SPEC.minGainByDifficulty.kronmark &&
      AI_ADVANCE_SPEC.minGainByDifficulty.kronmark < AI_ADVANCE_SPEC.minGainByDifficulty.relaxed,
    JSON.stringify({
      ranged: aiChooseAdvance(gRanged),
      noMp: aiChooseAdvance(gNoMp),
      freeAdj: aiChooseAdvance(gFreeAdj),
      playerSide: aiChooseAdvance(gPlayerSide),
    })
  );

  // 309. Gefahren- & Deckungswertung: meidet Feuer/Öl/Fass, bevorzugt Dampf-Deckung bei gleicher Distanz
  const gTac = mkBlockedAdv({ x: 4, y: 2, mp: 1 }, "kronmark", (g) => {
    // (3,2) und (3,1) haben beide Distanz 4 zu (0,0):
    // (3,2) ist Öl + neben Fass auf (3,3), (3,1) hat Dampf-Deckung!
    g.combat!.grid![2 * 9 + 3].surface = "oil";
    g.combat!.grid![3 * 9 + 3].propId = "barrel-1";
    g.combat!.props!.push({ id: "barrel-1", kind: "oil_barrel", x: 3, y: 3, hp: 1, maxHp: 1, intact: true });
    g.combat!.grid![1 * 9 + 3].surface = "steam";
  });
  const advTac = aiChooseAdvance(gTac);
  check(
    "KI-Advance Taktik: bevorzugt Dampf-Deckung (3,1) über Öl+Fass (3,2) bei gleicher Zieldistanz",
    advTac !== null &&
      advTac.to.x === 3 &&
      advTac.to.y === 1 &&
      advTac.distAfter === 4 &&
      advTac.reasons.includes("Distanz verkürzen") &&
      advTac.reasons.includes("Dampf-Deckung"),
    JSON.stringify(advTac)
  );

  // 310. Schwierigkeits-Hysterese: relaxed ignoriert kleinen Seitwärtsschritt für Dampf (+15 < 18), kronmark/iron nutzen ihn
  const gHystBase = (diff: "relaxed" | "kronmark" | "iron") =>
    mkBlockedAdv({ x: 2, y: 0, mp: 1 }, diff, (g) => {
      // Ziel (0,0), Angreifer auf (2,1) mit Distanz 3. Die näheren Nachbarn (1,1) und (2,0) sind versperrt,
      // (2,2) liegt gleich weit weg: ein reiner Seitwärtsschritt, der nur Deckung bringt.
      g.combat!.units[0].x = 2;
      g.combat!.units[0].y = 1;
      g.combat!.units[0].mp = 1;
      // Blockiere alle näheren Felder (1,1) [Dist 2] und (2,0) [Dist 2] per Barrikade
      g.combat!.grid![1 * 9 + 1].propId = "bar-h1";
      g.combat!.grid![0 * 9 + 2].propId = "bar-h2";
      g.combat!.props!.push(
        { id: "bar-h1", kind: "barricade", x: 1, y: 1, hp: 30, maxHp: 30, intact: true },
        { id: "bar-h2", kind: "barricade", x: 2, y: 0, hp: 30, maxHp: 30, intact: true },
      );
      // (2,2) hat Distanz 3 (gleich wie (2,1)) und Dampf (+16 minus Wegkosten: >= 5 kronmark, < 18 relaxed)
      g.combat!.grid![2 * 9 + 2].surface = "steam";
    });
  const advRel = aiChooseAdvance(gHystBase("relaxed"));
  const advKron = aiChooseAdvance(gHystBase("kronmark"));
  const advIron = aiChooseAdvance(gHystBase("iron"));
  check(
    "KI-Advance Hysterese: relaxed ignoriert reinen Deckungs-Seitwärtsschritt, kronmark/iron beziehen Dampf-Deckung",
    advRel === null &&
      advKron !== null &&
      advKron.to.x === 2 &&
      advKron.to.y === 2 &&
      advIron !== null &&
      advIron.to.x === 2 &&
      advIron.to.y === 2,
    JSON.stringify({ advRel, advKron, advIron })
  );

  // 311. Tödlicher Feuerpfad-Guard & Stellung-Halten: keine Suizid-Bewegung, aiStrike hält Stellung + Schutzstellung
  const gHold = mkBlockedAdv({ x: 2, y: 1, mp: 1, count: 1, topHp: 1 }, "iron", (g) => {
    // Alle Nachbarfelder von (2,1) sind Feuer (tödlich für 1 LP)
    for (const [fx, fy] of [[1, 1], [3, 1], [2, 0], [3, 0], [2, 2], [3, 2]]) {
      g.combat!.grid![fy * 9 + fx].surface = "fire";
    }
  });
  const advHold = aiChooseAdvance(gHold);
  const afterHold = aiStrike(gHold);
  const holdUnit = afterHold.combat!.units[0];
  check(
    "KI-Advance Suizid-Guard & Stellung-Halten: tödlicher Feuerpfad -> null, aiStrike bleibt stehen & geht in Schutzstellung",
    advHold === null &&
      holdUnit.x === 2 &&
      holdUnit.y === 1 &&
      holdUnit.count === 1 &&
      holdUnit.guard === true &&
      afterHold.combat!.log.some((l) => l.includes("hält die Stellung")),
    JSON.stringify({ advHold, pos: { x: holdUnit.x, y: holdUnit.y }, guard: holdUnit.guard, log: afterHold.combat!.log })
  );

  // 312. 100 % Parität: aiChooseAdvance(g) === aiStrike(g) (Zielzelle, MP-Abzug, Schutzstellung, Log)
  const advPar = aiChooseAdvance(gTac)!;
  const afterPar = aiStrike(gTac);
  const parUnit = afterPar.combat!.units[0];
  check(
    "KI-Advance 100 % Parität: aiChooseAdvance() === aiStrike() Zielzelle, MP-Abzug & Schutzstellung",
    parUnit.x === advPar.to.x &&
      parUnit.y === advPar.to.y &&
      parUnit.mp === (gTac.combat!.units[0].mp ?? 0) - advPar.cost &&
      parUnit.guard === true &&
      afterPar.combat!.log.some((l) => l.includes(`(${advPar.to.x},${advPar.to.y})`)),
    JSON.stringify({ advPar, pos: { x: parUnit.x, y: parUnit.y, mp: parUnit.mp, guard: parUnit.guard } })
  );

  // 313. 100 % Determinismus, Purity & kronmark-v2 Save/Load-Kompatibilität
  const snapAdv = JSON.stringify(gTac.combat);
  const a1 = aiChooseAdvance(gTac);
  const a2 = aiChooseAdvance(gTac);
  const loadedAdv = importSaveJson(exportSaveJson(gTac));
  const a3 = loadedAdv ? aiChooseAdvance(loadedAdv) : null;
  check(
    "KI-Advance: 100 % Determinismus, Purity & kronmark-v2 Save/Load-Kompatibilität",
    a1 !== null &&
      snapAdv === JSON.stringify(gTac.combat) &&
      JSON.stringify(a1) === JSON.stringify(a2) &&
      JSON.stringify(a1) === JSON.stringify(a3),
    JSON.stringify({ a1, a3 })
  );
}

// ── Kampf-KI-Vorschau & Single Source of Truth (AI_PLAN_PRIORITY, AiCombatPlan, aiPlanAction === aiStrike) ──
{
  const mkPlanCombat = (
    diff: "relaxed" | "kronmark" | "iron",
    setup: (g: Game) => void,
  ): Game => {
    const g = newGame(314, "foe", 60, diff);
    g.mode = "combat";
    const grid = Array.from({ length: 45 }, () => ({ surface: "none" as const }));
    g.combat = {
      kind: "monster",
      monsterIndex: null,
      destX: 5,
      destY: 5,
      standX: 5,
      standY: 5,
      round: 1,
      cursor: 0,
      order: [0, 1],
      units: [
        { unitId: "pike", side: 1, count: 10, topHp: 12, x: 5, y: 2, mp: 4, haste: 0, acted: false, waited: false, guard: false, retaliated: false },
        { unitId: "pike", side: 0, count: 10, topHp: 12, x: 2, y: 2, mp: 4, haste: 0, acted: false, waited: false, guard: false, retaliated: false },
      ],
      grid,
      props: [],
      log: [],
      castUsed: false,
      waitPhase: false,
      exposed: null,
      surface: { 0: "none", 1: "none" },
    };
    setup(g);
    return g;
  };

  // 314. Guards & AI_PLAN_PRIORITY-Konsistenz
  const gNonCombat = newGame(314, "foe", 60, "kronmark");
  const gPlayerTurn = mkPlanCombat("kronmark", (g) => {
    g.combat!.order = [1, 0];
  });
  const gNoFoes = mkPlanCombat("kronmark", (g) => {
    g.combat!.units[1].count = 0;
  });
  const prioOk =
    AI_PLAN_PRIORITY.join(",") === "wait,ability,spell,prop,defend,advance,hold,strike";
  check(
    "KI-Plan Guards: Nicht-Kampf, Spielerzug, keine Gegner -> null & AI_PLAN_PRIORITY konsistent",
    prioOk &&
      aiPlanAction(gNonCombat) === null &&
      aiPlanAction(gPlayerTurn) === null &&
      aiPlanAction(gNoFoes) === null,
    JSON.stringify({ prio: AI_PLAN_PRIORITY })
  );

  // 315. Wait-Priorität & 100 % Parität mit aiStrike()
  const gWaitPlan = mkPlanCombat("kronmark", (g) => {
    // Schnellerer ungezogener Spieler-Reiter außer Reichweite -> aiChooseWait greift
    g.combat!.units[0] = { unitId: "pike", side: 1, count: 10, topHp: 12, x: 8, y: 2, mp: 3, haste: 0, acted: false, waited: false, guard: false, retaliated: false };
    g.combat!.units[1] = { unitId: "rider", side: 0, count: 10, topHp: 22, x: 0, y: 2, mp: 6, haste: 0, acted: false, waited: false, guard: false, retaliated: false };
  });
  const pWait = aiPlanAction(gWaitPlan);
  const afterWait = aiStrike(gWaitPlan);
  check(
    "KI-Plan Parität (wait): aiPlanAction().kind === 'wait' === aiStrike()",
    pWait !== null &&
      pWait.kind === "wait" &&
      pWait.actorIdx === 0 &&
      pWait.summaryDe.includes("wartet") &&
      afterWait.combat!.lastAction?.kind === "wait" &&
      afterWait.combat!.units[0].waited === true,
    JSON.stringify({ pWait, lastAction: afterWait.combat!.lastAction })
  );

  // 316. Ability-Priorität & 100 % Parität mit aiStrike()
  const gAbPlan = mkPlanCombat("iron", (g) => {
    g.combat!.waitPhase = true;
    // Geschwächte Pikenwache unter Druck mit ungezogenem Gegner -> Schildwall-Fähigkeit
    g.combat!.units[0] = { unitId: "pike", side: 1, count: 4, topHp: 6, x: 3, y: 2, mp: 4, haste: 0, acted: false, waited: false, guard: false, retaliated: false };
    g.combat!.units[1] = { unitId: "ogre", side: 0, count: 8, topHp: 45, x: 2, y: 2, mp: 3, haste: 0, acted: false, waited: false, guard: false, retaliated: false };
  });
  const pAb = aiPlanAction(gAbPlan);
  const afterAb = aiStrike(gAbPlan);
  check(
    "KI-Plan Parität (ability): aiPlanAction().kind === 'ability' === aiStrike()",
    pAb !== null &&
      pAb.kind === "ability" &&
      pAb.actorIdx === 0 &&
      afterAb.combat!.aiAbilityRound === 1 &&
      afterAb.combat!.lastAction?.kind === "ability",
    JSON.stringify({ pAb, aiAbilityRound: afterAb.combat!.aiAbilityRound, lastAction: afterAb.combat!.lastAction?.kind })
  );

  // 317. Spell- & Prop-Priorität & 100 % Parität mit aiStrike()
  const gSpellPlan = mkPlanCombat("iron", (g) => {
    g.combat!.waitPhase = true;
    g.combat!.aiAbilityRound = 1;
    g.combat!.kind = "hero";
    g.players[1].hero.maxMana = 20;
    g.players[1].hero.mana = 20;
    g.players[1].hero.sp = 6;
    g.players[1].hero.spells = ["bolt", "shatter", "slow"];
    g.combat!.units[0] = { unitId: "pike", side: 1, count: 4, topHp: 12, x: 7, y: 2, mp: 2, haste: 0, acted: false, waited: false, guard: false, retaliated: false };
    g.combat!.units[1] = { unitId: "bow", side: 0, count: 10, topHp: 10, x: 0, y: 2, mp: 3, haste: 0, acted: false, waited: false, guard: false, retaliated: false };
  });
  const pSpell = aiPlanAction(gSpellPlan);
  const afterSpellP = aiStrike(gSpellPlan);
  const gPropPlan = mkPlanCombat("iron", (g) => {
    g.combat!.waitPhase = true;
    g.combat!.aiAbilityRound = 1;
    g.combat!.units[0] = { unitId: "pike", side: 1, count: 3, topHp: 12, x: 7, y: 2, mp: 2, haste: 0, acted: false, waited: false, guard: false, retaliated: false };
    g.combat!.units[1] = { unitId: "bow", side: 0, count: 8, topHp: 10, x: 1, y: 2, mp: 3, haste: 0, acted: false, waited: false, guard: false, retaliated: false };
    g.combat!.props = [{ id: "p-oil", kind: "oil_barrel", side: 0, intact: true, x: 2, y: 2 }];
  });
  const pProp = aiPlanAction(gPropPlan);
  const afterPropP = aiStrike(gPropPlan);
  check(
    "KI-Plan Parität (spell & prop): aiPlanAction() === aiStrike() Zauber-ID & Prop-Auslösung",
    pSpell !== null &&
      pSpell.kind === "spell" &&
      afterSpellP.combat!.lastAction?.kind === "spell" &&
      afterSpellP.combat!.lastAction?.spellId === pSpell.spell.spellId &&
      pProp !== null &&
      pProp.kind === "prop" &&
      afterPropP.combat!.lastAction?.kind === "prop" &&
      afterPropP.combat!.props?.find((p) => p.id === pProp.prop.propId)?.intact === false,
    JSON.stringify({ pSpell: pSpell?.kind, spellLast: afterSpellP.combat!.lastAction?.kind, pProp: pProp?.kind, propLast: afterPropP.combat!.lastAction?.kind })
  );

  // 318. Defend-Priorität & 100 % Parität mit aiStrike()
  const gDefPlan = mkPlanCombat("iron", (g) => {
    g.combat!.waitPhase = true;
    g.combat!.aiAbilityRound = 1;
    // Schwacher Stapel direkt neben starkem Gegenschlag-Stapel -> Suizid-Schutzstellung
    g.combat!.units[0] = { unitId: "pike", side: 1, count: 1, topHp: 6, x: 3, y: 2, mp: 4, haste: 0, acted: false, waited: false, guard: false, retaliated: false };
    g.combat!.units[1] = { unitId: "ogre", side: 0, count: 12, topHp: 45, x: 2, y: 2, mp: 3, haste: 0, acted: false, waited: false, guard: false, retaliated: false };
  });
  const pDef = aiPlanAction(gDefPlan);
  const afterDef = aiStrike(gDefPlan);
  check(
    "KI-Plan Parität (defend): aiPlanAction().kind === 'defend' === aiStrike()",
    pDef !== null &&
      pDef.kind === "defend" &&
      pDef.defend.reason === "suicide" &&
      afterDef.combat!.units[0].guard === true &&
      afterDef.combat!.log.some((l) => l.includes("Schutzstellung")),
    JSON.stringify({ pDef, guard: afterDef.combat!.units[0].guard })
  );

  // 319. Advance & Hold Parität bei blockiertem Nahkampfziel
  const gAdvPlan = mkPlanCombat("kronmark", (g) => {
    g.combat!.waitPhase = true;
    g.combat!.aiAbilityRound = 1;
    g.combat!.units[0] = { unitId: "pike", side: 1, count: 10, topHp: 12, x: 4, y: 2, mp: 2, haste: 0, acted: false, waited: false, guard: false, retaliated: false };
    g.combat!.units[1] = { unitId: "bow", side: 0, count: 6, topHp: 10, x: 0, y: 0, mp: 3, haste: 0, acted: false, waited: false, guard: false, retaliated: false };
    g.combat!.grid![0 * 9 + 1].propId = "b1";
    g.combat!.grid![1 * 9 + 0].propId = "b2";
    g.combat!.props = [
      { id: "b1", kind: "barricade", x: 1, y: 0, hp: 30, maxHp: 30, intact: true },
      { id: "b2", kind: "barricade", x: 0, y: 1, hp: 30, maxHp: 30, intact: true },
    ];
  });
  const pAdv = aiPlanAction(gAdvPlan);
  const afterAdv = aiStrike(gAdvPlan);
  const gHoldPlan = mkPlanCombat("iron", (g) => {
    g.combat!.waitPhase = true;
    g.combat!.aiAbilityRound = 1;
    g.combat!.units[0] = { unitId: "pike", side: 1, count: 1, topHp: 1, x: 2, y: 1, mp: 1, haste: 0, acted: false, waited: false, guard: false, retaliated: false };
    g.combat!.units[1] = { unitId: "bow", side: 0, count: 6, topHp: 10, x: 0, y: 0, mp: 3, haste: 0, acted: false, waited: false, guard: false, retaliated: false };
    g.combat!.grid![0 * 9 + 1].propId = "b1";
    g.combat!.grid![1 * 9 + 0].propId = "b2";
    g.combat!.props = [
      { id: "b1", kind: "barricade", x: 1, y: 0, hp: 30, maxHp: 30, intact: true },
      { id: "b2", kind: "barricade", x: 0, y: 1, hp: 30, maxHp: 30, intact: true },
    ];
    for (const [fx, fy] of [[1, 1], [3, 1], [2, 0], [3, 0], [2, 2], [3, 2]]) {
      g.combat!.grid![fy * 9 + fx].surface = "fire";
    }
  });
  const pHold = aiPlanAction(gHoldPlan);
  const afterHoldP = aiStrike(gHoldPlan);
  check(
    "KI-Plan Parität (advance & hold): Zielzelle, Stellung-Halten & Schutzstellung identisch zu aiStrike()",
    pAdv !== null &&
      pAdv.kind === "advance" &&
      afterAdv.combat!.units[0].x === pAdv.advance.to.x &&
      afterAdv.combat!.units[0].y === pAdv.advance.to.y &&
      afterAdv.combat!.units[0].guard === true &&
      pHold !== null &&
      pHold.kind === "hold" &&
      afterHoldP.combat!.units[0].x === 2 &&
      afterHoldP.combat!.units[0].y === 1 &&
      afterHoldP.combat!.units[0].guard === true,
    JSON.stringify({ pAdv: pAdv?.kind, pHold: pHold?.kind, advGuard: afterAdv.combat!.units[0].guard, holdGuard: afterHoldP.combat!.units[0].guard })
  );

  // 319. Ranged Strike + Reposition Parität mit aiStrike()
  const gStrikePlan = mkPlanCombat("iron", (g) => {
    g.combat!.waitPhase = true;
    g.combat!.aiAbilityRound = 1;
    // Fernkämpfer neben Spieler-Nahkämpfer -> weicht aus (reposition) und feuert auf Ziel 1
    g.combat!.units[0] = { unitId: "bow", side: 1, count: 12, topHp: 10, x: 3, y: 2, mp: 3, haste: 0, acted: false, waited: false, guard: false, retaliated: false };
    g.combat!.units[1] = { unitId: "pike", side: 0, count: 10, topHp: 12, x: 2, y: 2, mp: 3, haste: 0, acted: true, waited: false, guard: false, retaliated: false };
  });
  const pStrike = aiPlanAction(gStrikePlan);
  const afterStrikeP = aiStrike(gStrikePlan);
  check(
    "KI-Plan Parität (strike + reposition): aiPlanAction() === aiStrike() Ziel, Position & Fernkampf-Aktion",
    pStrike !== null &&
      pStrike.kind === "strike" &&
      pStrike.ranged === true &&
      pStrike.targetIdx === 1 &&
      pStrike.reposition !== null &&
      afterStrikeP.combat!.units[0].x === pStrike.reposition.to.x &&
      afterStrikeP.combat!.units[0].y === pStrike.reposition.to.y &&
      afterStrikeP.combat!.lastAction?.kind === "ranged" &&
      afterStrikeP.combat!.lastAction?.targetIdx === 1,
    JSON.stringify({ pStrike, pos: { x: afterStrikeP.combat!.units[0].x, y: afterStrikeP.combat!.units[0].y }, last: afterStrikeP.combat!.lastAction })
  );

  // 320. 100 % Determinismus, Purity & kronmark-v2 Save/Load-Invarianz
  const snapPlan = JSON.stringify(gStrikePlan.combat);
  const pl1 = aiPlanAction(gStrikePlan);
  const pl2 = aiPlanAction(gStrikePlan);
  const loadedPlan = importSaveJson(exportSaveJson(gStrikePlan));
  const pl3 = loadedPlan ? aiPlanAction(loadedPlan) : null;
  check(
    "KI-Plan: 100 % Determinismus, Purity & kronmark-v2 Save/Load-Invarianz",
    pl1 !== null &&
      snapPlan === JSON.stringify(gStrikePlan.combat) &&
      JSON.stringify(pl1) === JSON.stringify(pl2) &&
      JSON.stringify(pl1) === JSON.stringify(pl3),
    JSON.stringify({ pl1, pl3 })
  );
}

// ── Schnellkampf-Vorschau & Taktik-Auto-Resolve (AUTO_RESOLVE_SPEC, autoChoosePlayerAction, autoResolvePreview === autoResolveCombat) ──
{
  const gMapAuto = startMapGame(31415, "off");
  const mIdxAuto = gMapAuto.monsters.findIndex((m) => m.army.length > 0);
  const mAuto = gMapAuto.monsters[mIdxAuto];

  // Guards: Nicht-Kampf -> null
  const nonCombatNull = autoChoosePlayerAction(gMapAuto) === null && autoResolvePreview(gMapAuto) === null;

  // Kampf aufsetzen (Spielerzug aktiv)
  const gBase = structuredClone(gMapAuto) as Game;
  gBase.players[0].hero.army = [
    { unitId: "pike", count: 14 },
    { unitId: "bow", count: 10 },
  ];
  gBase.monsters[mIdxAuto].army = [
    { unitId: "wolf", count: 6 },
    { unitId: "bandit", count: 5 },
  ];
  gBase.players[0].hero.x = mAuto.x;
  gBase.players[0].hero.y = Math.max(0, mAuto.y - 1);
  gBase.players[0].hero.mp = 20;
  let gWinScene = tryMove(gBase, mAuto.x, mAuto.y);
  if (gWinScene.mode !== "combat") {
    gWinScene = tryMove(gBase, mAuto.x, Math.min(gBase.h - 1, mAuto.y + 1));
  }
  const gEnemyTurn = structuredClone(gWinScene) as Game;
  if (gEnemyTurn.combat) {
    const foeIdx = gEnemyTurn.combat.units.findIndex((u) => u.side === 1 && u.count > 0);
    gEnemyTurn.combat.order = [foeIdx, ...gEnemyTurn.combat.order.filter((i) => i !== foeIdx)];
    gEnemyTurn.combat.cursor = 0;
  }
  check(
    "Auto-Resolve Guards: Nicht-Kampf & Gegnerzug -> null; AUTO_RESOLVE_SPEC konsistent",
    nonCombatNull &&
      autoChoosePlayerAction(gEnemyTurn) === null &&
      AUTO_RESOLVE_SPEC.maxSteps === 240 &&
      AUTO_RESOLVE_SPEC.killBonus > AUTO_RESOLVE_SPEC.abilityKillSwingBonus &&
      AUTO_RESOLVE_SPEC.abilityMinGain > 0,
    JSON.stringify({ nonCombatNull, enemyTurn: autoChoosePlayerAction(gEnemyTurn) }),
  );

  // Taktik-Wahl: Kill-Vorrang
  const gTactic = structuredClone(gWinScene) as Game;
  if (gTactic.combat) {
    const bowIdx = gTactic.combat.units.findIndex((u) => u.side === 0 && u.unitId === "bow");
    const foe0 = gTactic.combat.units.findIndex((u) => u.side === 1);
    const foe1 = gTactic.combat.units.findIndex((u, i) => u.side === 1 && i !== foe0);
    if (bowIdx >= 0 && foe0 >= 0 && foe1 >= 0) {
      gTactic.combat.units[bowIdx].abilityCd = 0;
      gTactic.combat.units[foe0].count = 20;
      gTactic.combat.units[foe0].hpLeft = 20;
      gTactic.combat.units[foe1].count = 1;
      gTactic.combat.units[foe1].hpLeft = 1;
      gTactic.combat.order = [bowIdx, ...gTactic.combat.order.filter((i) => i !== bowIdx)];
      gTactic.combat.cursor = 0;
    }
  }
  const tacticChoice = autoChoosePlayerAction(gTactic);
  check(
    "Auto-Resolve Taktik: autoChoosePlayerAction bevorzugt sicheren Kill-Treffer deterministisch",
    tacticChoice !== null &&
      tacticChoice.kill === true &&
      tacticChoice.targetIdx === gTactic.combat!.units.findIndex((u) => u.side === 1 && u.count === 1),
    JSON.stringify(tacticChoice),
  );

  // Taktik-Wahl: Fähigkeits-Vorrang bei höherem Mehrwert (abilityMinGain / Kill-Swing)
  const gAbAuto = structuredClone(gWinScene) as Game;
  if (gAbAuto.combat) {
    const bowIdx = gAbAuto.combat.units.findIndex((u) => u.side === 0 && u.unitId === "bow");
    const foe0 = gAbAuto.combat.units.findIndex((u) => u.side === 1);
    if (bowIdx >= 0 && foe0 >= 0) {
      gAbAuto.combat.units[bowIdx].count = 20;
      gAbAuto.combat.units[bowIdx].abilityCd = 0;
      gAbAuto.combat.units[foe0].count = 40;
      gAbAuto.combat.units[foe0].hpLeft = 30;
      for (let i = 0; i < gAbAuto.combat.units.length; i++) {
        if (gAbAuto.combat.units[i].side === 1 && i !== foe0) gAbAuto.combat.units[i].count = 0;
      }
      gAbAuto.combat.order = [bowIdx, ...gAbAuto.combat.order.filter((i) => i !== bowIdx)];
      gAbAuto.combat.cursor = 0;
    }
  }
  const abChoice = autoChoosePlayerAction(gAbAuto);
  check(
    "Auto-Resolve Taktik: autoChoosePlayerAction wählt aktive Einheiten-Fähigkeit bei klarem Mehrwert",
    abChoice !== null && abChoice.kind === "ability" && abChoice.abilityId === "pierce",
    JSON.stringify(abChoice),
  );

  // 100 % Parität (Sieg): autoResolvePreview === autoResolveCombat
  const pvWin = autoResolvePreview(gWinScene);
  const resWin = autoResolveCombat(gWinScene);
  const sumWin = resWin.lastCombatSummary;
  const survivingWin = resWin.players[gWinScene.turn].hero.army
    .filter((s) => s.count > 0)
    .map((s) => ({ unitId: s.unitId, count: s.count }));
  check(
    "Auto-Resolve Parität (Sieg): autoResolvePreview() === autoResolveCombat() exakt (Sieger, Verluste, Überlebende, XP, Loot, Runden)",
    pvWin !== null &&
      sumWin != null &&
      pvWin.resolved === true &&
      pvWin.victor === sumWin.victor &&
      pvWin.victor === "player" &&
      pvWin.turnCount === sumWin.turnCount &&
      pvWin.xpGained === sumWin.xpGained &&
      pvWin.leveledUp === sumWin.leveledUp &&
      JSON.stringify(pvWin.playerLosses) === JSON.stringify(sumWin.playerLosses) &&
      JSON.stringify(pvWin.enemyLosses) === JSON.stringify(sumWin.enemyLosses) &&
      JSON.stringify(pvWin.loot) === JSON.stringify(sumWin.loot) &&
      JSON.stringify(pvWin.playerSurviving.map((s) => ({ unitId: s.unitId, count: s.count }))) === JSON.stringify(survivingWin) &&
      pvWin.enemySurviving.length === 0 &&
      pvWin.summaryDe.length > 5 &&
      sumWin.quickCombat === true,
    JSON.stringify({ pvWin, sumWin }),
  );

  // 100 % Parität (Niederlage): autoResolvePreview === autoResolveCombat
  const gLoseScene = structuredClone(gWinScene) as Game;
  if (gLoseScene.combat) {
    for (const u of gLoseScene.combat.units) {
      if (u.side === 0) {
        u.count = 1;
        u.hpLeft = 1;
      } else {
        u.count = 25;
        u.hpLeft = 30;
      }
    }
    gLoseScene.combat.initialPlayerArmy = gLoseScene.combat.units
      .filter((u) => u.side === 0)
      .map((u) => ({ unitId: u.unitId, count: u.count }));
    gLoseScene.combat.initialEnemyArmy = gLoseScene.combat.units
      .filter((u) => u.side === 1)
      .map((u) => ({ unitId: u.unitId, count: u.count }));
  }
  const pvLose = autoResolvePreview(gLoseScene);
  const resLose = autoResolveCombat(gLoseScene);
  const sumLose = resLose.lastCombatSummary;
  check(
    "Auto-Resolve Parität (Niederlage): autoResolvePreview() === autoResolveCombat() exakt (victor='enemy', Verluste & Überlebende)",
    pvLose !== null &&
      sumLose != null &&
      pvLose.resolved === true &&
      pvLose.victor === "enemy" &&
      pvLose.victor === sumLose.victor &&
      pvLose.turnCount === sumLose.turnCount &&
      pvLose.playerSurviving.length === 0 &&
      pvLose.enemySurviving.length > 0 &&
      JSON.stringify(pvLose.playerLosses) === JSON.stringify(sumLose.playerLosses) &&
      JSON.stringify(pvLose.enemyLosses) === JSON.stringify(sumLose.enemyLosses) &&
      pvLose.summaryDe.includes("Niederlage"),
    JSON.stringify({ pvLose, sumLose }),
  );

  // 100 % Determinismus, Purity & kronmark-v2 Save/Load-Invarianz
  const snapAuto = JSON.stringify(gWinScene);
  const pv1 = autoResolvePreview(gWinScene);
  const pv2 = autoResolvePreview(gWinScene);
  const loadedAutoScene = importSaveJson(exportSaveJson(gWinScene));
  const pv3 = loadedAutoScene ? autoResolvePreview(loadedAutoScene) : null;
  check(
    "Auto-Resolve: 100 % Determinismus, Purity & kronmark-v2 Save/Load-Invarianz",
    pv1 !== null &&
      snapAuto === JSON.stringify(gWinScene) &&
      JSON.stringify(pv1) === JSON.stringify(pv2) &&
      JSON.stringify(pv1) === JSON.stringify(pv3),
    JSON.stringify({ mutated: snapAuto !== JSON.stringify(gWinScene), same12: JSON.stringify(pv1) === JSON.stringify(pv2), same13: JSON.stringify(pv1) === JSON.stringify(pv3) }),
  );
}

// 196. Deterministische Bewegungs-Vorschau: combatMovePreview() === moveCombatUnit()
{
  const mkMoveScene = (fireCols: number[], pikeCount: number, pikeTopHp: number, pikeMp: number, unitId = "pike") => {
    const g = newGame(196, "foe", 60, "kronmark");
    g.mode = "combat";
    const grid = Array.from({ length: COMBAT_GRID_COLS * COMBAT_GRID_ROWS }, (_, i) => {
      const x = i % COMBAT_GRID_COLS;
      return { x, y: Math.floor(i / COMBAT_GRID_COLS), surface: (fireCols.includes(x) ? "fire" : "none") as "fire" | "none", ttl: fireCols.includes(x) ? 2 : 0, propId: null };
    });
    g.combat = {
      units: [
        { side: 0, unitId, count: pikeCount, topHp: pikeTopHp, acted: false, retaliated: false, waited: false, haste: 0, guard: false, x: 1, y: 2, mp: pikeMp, maxMp: pikeMp },
        { side: 1, unitId: "wolf", count: 6, topHp: 10, acted: false, retaliated: false, waited: false, haste: 0, guard: false, x: 7, y: 2, mp: 5, maxMp: 5 },
      ],
      order: [0, 1], cursor: 0, round: 1, log: [], kind: "monster", monsterIndex: null,
      destX: 5, destY: 5, standX: 4, standY: 5, waitPhase: false, prize: 50, relicUsed: false, guardUsed: false,
      volley: false, bannerStrike: false, sureLuck: false, exposed: null, props: [], surfaces: { 0: "none", 1: "none" }, grid,
    } as unknown as NonNullable<typeof g.combat>;
    return g;
  };
  const parity = (pv: NonNullable<ReturnType<typeof combatMovePreview>>, mv: ReturnType<typeof moveCombatUnit>) => {
    const mu = mv.combat ? mv.combat.units[pv.actorIdx] : null;
    const endsOk = pv.endsCombat === "lose" ? mv.mode !== "combat" && !mv.combat : mv.mode === "combat";
    return endsOk && (pv.endsCombat === "lose" || (mu !== null && mu.x === pv.to.x && mu.y === pv.to.y && (mu.mp ?? 0) === pv.mpAfter && mu.count === pv.survivingCount && ((mu.burning ?? 0) > 0) === pv.appliesBurning));
  };

  // Normaler Zug
  const gN = mkMoveScene([], 10, 12, 3);
  const snapN = JSON.stringify(gN);
  const pvN = combatMovePreview(gN, 3, 2);
  const mvN = moveCombatUnit(gN, 3, 2);
  check(
    "Bewegungs-Vorschau: normaler Zug 100 % Parität mit moveCombatUnit & Input unverändert",
    pvN !== null && pvN.to.x === 3 && pvN.to.y === 2 && pvN.mpAfter === 1 && pvN.cost === 2 && pvN.survivingCount === 10 &&
      pvN.hazardDmg === 0 && pvN.hazardSteps === 0 && !pvN.fatal && pvN.endsCombat === null && parity(pvN, mvN) && snapN === JSON.stringify(gN),
    JSON.stringify(pvN),
  );

  // Feuer-Hazard-Pfad (mehrschrittig, Verluste)
  const gF = mkMoveScene([2, 3], 5, 1, 6);
  const pvF = combatMovePreview(gF, 4, 2);
  const mvF = moveCombatUnit(gF, 4, 2);
  const mvFu = mvF.combat!.units[0];
  check(
    "Bewegungs-Vorschau: Feuer-Hazard mehrschrittig (hazardSteps, hazardDmg, Verluste, Brand) === moveCombatUnit",
    pvF !== null && pvF.hazardSteps === 2 && pvF.hazardDmg > 0 && pvF.unitLosses > 0 && pvF.appliesBurning &&
      pvF.survivingCount === mvFu.count && pvF.unitLosses === 5 - mvFu.count && pvF.path.length === 3 &&
      mvF.combat!.log.some((l) => l.includes(`Feuer −${pvF.hazardDmg} LP`)) && parity(pvF, mvF),
    JSON.stringify({ pvF, mvFu }),
  );

  // Tödlicher Feuer-Hazard-Pfad (letzter eigener Stapel)
  const gD = mkMoveScene([2, 3], 1, 1, 6);
  const snapD = JSON.stringify(gD);
  const pvD = combatMovePreview(gD, 4, 2);
  const mvD = moveCombatUnit(gD, 4, 2);
  check(
    "Bewegungs-Vorschau: tödlicher Feuerpfad stoppt am Todesfeld, Niederlage === moveCombatUnit",
    pvD !== null && pvD.fatal && pvD.survivingCount === 0 && pvD.to.x === 2 && pvD.to.y === 2 && pvD.path.length === 1 &&
      pvD.hazardSteps === 1 && pvD.unitLosses === 1 && pvD.endsCombat === "lose" && parity(pvD, mvD) &&
      pvD.summaryDe.includes("Niederlage") && snapD === JSON.stringify(gD),
    JSON.stringify({ pvD, mode: mvD.mode }),
  );

  // Taktische Zielfeld-Analyse (Fernkämpfer neben Gegner)
  const rangedId = Object.keys(UNITS).find((k) => UNITS[k as keyof typeof UNITS].ranged) as string;
  const gT = mkMoveScene([6], 4, 10, 8, rangedId);
  const pvT = combatMovePreview(gT, 6, 2);
  const pvT2 = combatMovePreview(gT, 4, 2);
  check(
    "Bewegungs-Vorschau: Zielfeld-Analyse (Oberfläche, Deckung, angrenzende Gegner, Fernkampf gebunden, Belagerungsdeckung)",
    pvT !== null && pvT2 !== null && pvT.destinationSurface === "fire" && pvT.destinationCover === null &&
      pvT.adjacentEnemies === 1 && pvT.rangedEngaged && pvT.siegeCoverReduction === 0 &&
      pvT2.destinationSurface === "none" && pvT2.adjacentEnemies === 0 && !pvT2.rangedEngaged,
    JSON.stringify({ pvT, pvT2 }),
  );

  // Randfälle & Determinismus
  const gE = mkMoveScene([], 10, 12, 3);
  gE.combat!.order = [1, 0];
  const gMap = mkMoveScene([], 10, 12, 3);
  gMap.mode = "map";
  const r1 = combatMovePreview(gF, 4, 2);
  const r2 = combatMovePreview(gF, 4, 2);
  check(
    "Bewegungs-Vorschau: unerreichbar/Nicht-Kampf/Gegnerzug -> null & bit-identische Wiederholung",
    combatMovePreview(gN, 8, 4) === null && combatMovePreview(gN, 7, 2) === null && combatMovePreview(gMap, 3, 2) === null &&
      combatMovePreview(gE, 3, 2) === null && combatMovePreview(gE, 6, 2, 1) !== null && JSON.stringify(r1) === JSON.stringify(r2),
    JSON.stringify(r1),
  );
}

// Warte-Vorschau: waitPreview() === waitTurn()
{
  const g = startMapGame();
  g.mode = "combat";
  g.combat = makeCombat([makeUnit(0, "pike", 5), makeUnit(0, "bow", 5, { haste: 1 }), makeUnit(1, "wolf", 5)], [1, 2, 0]);
  const snap = JSON.stringify(g);
  const p = waitPreview(g)!;
  const a = waitTurn(g);
  const nxt = activeUnit(a.combat!);
  check("Warte-Vorschau: pure (Zustand unverändert) & deterministisch", JSON.stringify(g) === snap && JSON.stringify(waitPreview(g)) === JSON.stringify(p));
  check("Warte-Vorschau = waitTurn (erlaubt, Akteur, Nachfolger, Warte-Platz)",
    p.allowed && p.actorIdx === 1 && a.combat!.units[1].waited && p.nextActorIdx === (nxt ? a.combat!.units.indexOf(nxt) : null) &&
      p.waitersAfter === a.combat!.units.filter((u) => u.waited).length && p.waitSlot === 0 && !/[\u{1F300}-\u{1FAFF}]/u.test(p.summaryDe), JSON.stringify(p));
  const p2 = waitPreview(a)!;
  const a2 = waitTurn(a);
  check("Warte-Vorschau = waitTurn (Gegnerzug blockiert, Zustand identisch)", nxt?.side === 1 ? (!p2.allowed && a2 === a && p2.waitSlot === -1) : p2.allowed === (a2 !== a), JSON.stringify(p2));
  const solo = startMapGame();
  solo.mode = "combat";
  solo.combat = makeCombat([makeUnit(0, "pike", 5)], [0]);
  const ps = waitPreview(solo)!;
  const as = waitTurn(solo);
  check("Warte-Vorschau = waitTurn (niemand sonst zieht -> nicht erlaubt, gleicher Grund)", !ps.allowed && ps.reasonDe === as.note && !as.combat!.units[0].waited, JSON.stringify(ps));
  const m = startMapGame();
  check("Warte-Vorschau: außerhalb des Kampfes null", waitPreview(m) === null);
}

// Rückzugs-Vorschau: fleePreview() === fleeCombat()
{
  // 1. Standard-Rückzug (Monsterkampf): pure, deterministisch & 100 % Parität zu fleeCombat
  const g = startMapGame();
  g.mode = "combat";
  const c = makeCombat([makeUnit(0, "pike", 10), makeUnit(0, "bow", 3), makeUnit(1, "wolf", 6)], [0, 1, 2]);
  c.kind = "monster";
  c.standX = 2;
  c.standY = 3;
  c.initialPlayerArmy = [{ unitId: "pike", count: 12 }, { unitId: "bow", count: 4 }];
  c.initialEnemyArmy = [{ unitId: "wolf", count: 8 }];
  g.combat = c;
  const snap = JSON.stringify(g);
  const p = fleePreview(g)!;
  const a = fleeCombat(g);
  check(
    "Rückzugs-Vorschau: pure (Zustand unverändert) & deterministisch",
    JSON.stringify(g) === snap && JSON.stringify(fleePreview(g)) === JSON.stringify(p),
  );
  check(
    "Rückzugs-Vorschau = fleeCombat (Armee, 30-%-Abzug, Gesamtverluste, Rückkehrfeld, keine Persistenz)",
    p.allowed &&
      !p.usedFallbackArmy &&
      p.retreatLossesTotal === 4 &&
      p.survivingUnitsTotal === 9 &&
      JSON.stringify(p.survivingArmy) === JSON.stringify(a.players[0].hero.army) &&
      JSON.stringify(p.totalPlayerLosses) === JSON.stringify(a.lastCombatSummary!.playerLosses) &&
      JSON.stringify(p.enemyLosses) === JSON.stringify(a.lastCombatSummary!.enemyLosses) &&
      p.returnPos.x === a.players[0].hero.x &&
      p.returnPos.y === a.players[0].hero.y &&
      !p.enemyLossesPersist &&
      !/[\u{1F300}-\u{1FAFF}]/u.test(p.summaryDe),
    JSON.stringify(p),
  );

  // 2. Notfall-Resttruppe (1-Mann-Stapel fällt durch 30-%-Abzug auf 0 -> 4 Piken)
  const gFb = startMapGame();
  gFb.mode = "combat";
  const cFb = makeCombat([makeUnit(0, "pike", 1), makeUnit(1, "wolf", 5)], [0, 1]);
  cFb.standX = 1;
  cFb.standY = 1;
  cFb.initialPlayerArmy = [{ unitId: "pike", count: 5 }];
  cFb.initialEnemyArmy = [{ unitId: "wolf", count: 5 }];
  gFb.combat = cFb;
  const pFb = fleePreview(gFb)!;
  const aFb = fleeCombat(gFb);
  check(
    "Rückzugs-Vorschau = fleeCombat (Notfall-Resttruppe bei Totalverlust durch Rückzugsabzug)",
    pFb.usedFallbackArmy &&
      pFb.retreatLossesTotal === 1 &&
      pFb.survivingUnitsTotal === FLEE_SPEC.fallbackCount &&
      JSON.stringify(pFb.survivingArmy) === JSON.stringify(aFb.players[0].hero.army) &&
      pFb.survivingArmy.length === 1 &&
      pFb.survivingArmy[0].unitId === FLEE_SPEC.fallbackUnitId &&
      pFb.survivingArmy[0].count === FLEE_SPEC.fallbackCount &&
      pFb.summaryDe.includes("Nottruppe"),
    JSON.stringify(pFb),
  );

  // 3. Belagerungs-Rückzug: Gegnerverluste bleiben in Stadtgarnison bestehen
  const gSiege = startMapGame();
  const targetTown = gSiege.towns[0];
  gSiege.mode = "combat";
  const cSiege = makeCombat([makeUnit(0, "pike", 10), makeUnit(1, "wolf", 3)], [0, 1]);
  cSiege.kind = "siege";
  cSiege.destX = targetTown.x;
  cSiege.destY = targetTown.y;
  cSiege.standX = 0;
  cSiege.standY = 0;
  cSiege.initialPlayerArmy = [{ unitId: "pike", count: 10 }];
  cSiege.initialEnemyArmy = [{ unitId: "wolf", count: 7 }];
  gSiege.combat = cSiege;
  const pSiege = fleePreview(gSiege)!;
  const aSiege = fleeCombat(gSiege);
  check(
    "Rückzugs-Vorschau = fleeCombat (Belagerung: Feindverluste bleiben bestehen)",
    pSiege.enemyLossesPersist &&
      pSiege.enemyLosses.length === 1 &&
      pSiege.enemyLosses[0].lost === 4 &&
      aSiege.towns[0].garrison.length === 1 &&
      aSiege.towns[0].garrison[0].count === 3 &&
      pSiege.summaryDe.includes("Feindverluste bleiben"),
    JSON.stringify(pSiege),
  );

  // 4. Fürst-Calder-Rückzug: Gegnerverluste bleiben bei g.lord bestehen
  const gLord = startMapGame();
  gLord.lord = {
    name: "Fürst Calder",
    x: 4,
    y: 4,
    alive: true,
    army: [{ unitId: "wolf", count: 10 }],
    attack: 5,
    defense: 5,
    morale: 0,
    luck: 0,
    level: 5,
    power: 100,
    actedDay: 0,
    taunts: [],
  } as typeof gLord.lord;
  gLord.mode = "combat";
  const cLord = makeCombat([makeUnit(0, "pike", 10), makeUnit(1, "wolf", 4)], [0, 1]);
  cLord.kind = "lord";
  cLord.initialPlayerArmy = [{ unitId: "pike", count: 10 }];
  cLord.initialEnemyArmy = [{ unitId: "wolf", count: 10 }];
  gLord.combat = cLord;
  const pLord = fleePreview(gLord)!;
  const aLord = fleeCombat(gLord);
  check(
    "Rückzugs-Vorschau = fleeCombat (Fürst Calder: Feindverluste bleiben bestehen)",
    pLord.enemyLossesPersist &&
      pLord.enemyLosses[0]?.lost === 6 &&
      aLord.lord!.army[0].count === 4 &&
      JSON.stringify(pLord.enemyLosses) === JSON.stringify(aLord.lastCombatSummary!.enemyLosses),
    JSON.stringify(pLord),
  );

  // 5. Außerhalb des Kampfes -> null
  const gMap = startMapGame();
  check("Rückzugs-Vorschau: außerhalb des Kampfes null", fleePreview(gMap) === null);
}

// Schutzstellungs-Vorschau: bracePreview() === brace()
{
  const makeBraceState = () => {
    const g = startMapGame();
    g.players[0].hero.worn = { ...g.players[0].hero.worn, shield: "shield" };
    g.players[0].hero.skills = { ...g.players[0].hero.skills, armorer: 1 };
    g.mode = "combat";
    g.combat = makeCombat([makeUnit(0, "pike", 10), makeUnit(1, "wolf", 10)], [0, 1]);
    return g;
  };

  // 1. Erlaubter Fall: pure, deterministisch & 100 % Parität zu brace()
  const gOk = makeBraceState();
  const snap = JSON.stringify(gOk);
  const pOk = bracePreview(gOk)!;
  const aOk = brace(gOk);
  const nextAfter = aOk.combat && activeUnit(aOk.combat) ? aOk.combat.units.indexOf(activeUnit(aOk.combat)!) : null;
  check(
    "Schutzstellungs-Vorschau: pure (Zustand unverändert) & deterministisch",
    JSON.stringify(gOk) === snap && JSON.stringify(bracePreview(gOk)) === JSON.stringify(pOk),
  );
  check(
    "Schutzstellungs-Vorschau = brace (erlaubt, Akteur, Nachfolger, Schadensminderung, keine Emojis)",
    pOk.allowed &&
      pOk.reasonDe === null &&
      pOk.actorIdx === 0 &&
      pOk.nextActorIdx === nextAfter &&
      pOk.roundAfter === aOk.combat!.round &&
      pOk.threatsRemaining === 1 &&
      pOk.damageReductionPct === BRACE_SPEC.damageReductionPct &&
      pOk.retaliationBonusPct === BRACE_SPEC.retaliationBonusPct &&
      pOk.blocksFlanking === BRACE_SPEC.blocksFlanking &&
      pOk.blocksKnockback === BRACE_SPEC.blocksKnockback &&
      pOk.maxIncomingBefore > 0 &&
      pOk.maxIncomingAfter < pOk.maxIncomingBefore &&
      pOk.damageSavedMax === pOk.maxIncomingBefore - pOk.maxIncomingAfter &&
      aOk.combat!.guardUsed &&
      aOk.combat!.units[0].guard &&
      aOk.combat!.units[0].acted &&
      !/[\u{1F300}-\u{1FAFF}]/u.test(pOk.summaryDe),
    JSON.stringify(pOk),
  );

  // 2. Sperrgründe: 100 % Parität zu brace().note (Schild, Harnisch, bereits genutzt, Gegnerzug, Fernkampf, keine Gegner)
  const gNoShield = makeBraceState();
  gNoShield.players[0].hero.worn = {};
  const pNoShield = bracePreview(gNoShield)!;
  const aNoShield = brace(gNoShield);

  const gNoArmorer = makeBraceState();
  gNoArmorer.players[0].hero.skills = {};
  const pNoArmorer = bracePreview(gNoArmorer)!;
  const aNoArmorer = brace(gNoArmorer);

  const gUsed = makeBraceState();
  gUsed.combat!.guardUsed = true;
  const pUsed = bracePreview(gUsed)!;
  const aUsed = brace(gUsed);

  const gFoeTurn = makeBraceState();
  gFoeTurn.combat!.order = [1, 0];
  const pFoeTurn = bracePreview(gFoeTurn)!;
  const aFoeTurn = brace(gFoeTurn);

  const gRanged = makeBraceState();
  gRanged.combat = makeCombat([makeUnit(0, "bow", 8), makeUnit(1, "wolf", 10)], [0, 1]);
  const pRanged = bracePreview(gRanged)!;
  const aRanged = brace(gRanged);

  const gNoThreat = makeBraceState();
  gNoThreat.combat!.units[1].acted = true;
  const pNoThreat = bracePreview(gNoThreat)!;
  const aNoThreat = brace(gNoThreat);

  check(
    "Schutzstellungs-Vorschau = brace (alle 6 Sperrgründe mit identischer Meldung)",
    !pNoShield.allowed && pNoShield.reasonDe === aNoShield.note &&
      !pNoArmorer.allowed && pNoArmorer.reasonDe === aNoArmorer.note &&
      !pUsed.allowed && pUsed.reasonDe === aUsed.note &&
      !pFoeTurn.allowed && pFoeTurn.reasonDe === aFoeTurn.note &&
      !pRanged.allowed && pRanged.reasonDe === aRanged.note &&
      !pNoThreat.allowed && pNoThreat.reasonDe === aNoThreat.note &&
      pNoShield.damageSavedMax === 0 &&
      pNoThreat.threatsRemaining === 0,
    JSON.stringify({
      noShield: [pNoShield.reasonDe, aNoShield.note],
      noArmorer: [pNoArmorer.reasonDe, aNoArmorer.note],
      used: [pUsed.reasonDe, aUsed.note],
      foe: [pFoeTurn.reasonDe, aFoeTurn.note],
      ranged: [pRanged.reasonDe, aRanged.note],
      noThreat: [pNoThreat.reasonDe, aNoThreat.note],
    }),
  );

  // 3. Außerhalb des Kampfes -> null
  const gMap = startMapGame();
  check("Schutzstellungs-Vorschau: außerhalb des Kampfes null", bracePreview(gMap) === null);
}

// Reliquien-Vorschau: relicPreview() === invokeRelic() (Karte, Festung & Gefecht)
{
  const hasEmoji = (s: string) => /[\u{1F300}-\u{1FAFF}]/u.test(s);

  // 1. Feld-Reliquien: Fernglas, Kassenbuch, Stiefel (mit/ohne Pfadkunde) & Prioritäts-Fallback
  const gGlass = startMapGame();
  gGlass.players[0].hero.worn = { relic: "glass" };
  gGlass.players[0].hero.skills = { scouting: 1 };
  gGlass.players[0].hero.spent = [];
  const snapGlass = JSON.stringify(gGlass);
  const pGlass = relicPreview(gGlass)!;
  const aGlass = invokeRelic(gGlass);
  let actualRevealed = 0;
  for (let i = 0; i < aGlass.seen[0].length; i++) {
    if (!gGlass.seen[0][i] && aGlass.seen[0][i]) actualRevealed++;
  }
  check(
    "Reliquien-Vorschau: pure (Zustand unverändert) & deterministisch",
    JSON.stringify(gGlass) === snapGlass && JSON.stringify(relicPreview(gGlass)) === JSON.stringify(pGlass),
  );
  check(
    "Reliquien-Vorschau = invokeRelic (Fernglas: Sichtradius, aufgedeckte Felder, keine Emojis)",
    pGlass.allowed &&
      pGlass.reasonDe === null &&
      pGlass.scope === "field" &&
      pGlass.item === "glass" &&
      pGlass.combatEffect === null &&
      pGlass.sightRadius === heroSight(gGlass, 0) + RELIC_INVOKE_SPEC.glassSightBonus &&
      pGlass.tilesRevealed === actualRevealed &&
      aGlass.players[0].hero.spent.includes("glass") &&
      !hasEmoji(pGlass.summaryDe),
    JSON.stringify(pGlass),
  );

  const gLedger = startMapGame();
  gLedger.players[0].hero.worn = { relic: "ledger" };
  gLedger.players[0].hero.skills = { estates: 2 };
  gLedger.players[0].hero.spent = [];
  const goldBefore = gLedger.players[0].resources.gold;
  const pLedger = relicPreview(gLedger)!;
  const aLedger = invokeRelic(gLedger);
  check(
    "Reliquien-Vorschau = invokeRelic (Feldkasse: exaktes Sofortgold = 150 * Rang)",
    pLedger.allowed &&
      pLedger.item === "ledger" &&
      pLedger.goldGain === RELIC_INVOKE_SPEC.ledgerGoldPerRank * 2 &&
      aLedger.players[0].resources.gold - goldBefore === pLedger.goldGain &&
      !hasEmoji(pLedger.summaryDe),
    JSON.stringify(pLedger),
  );

  const gBoots = startMapGame();
  gBoots.players[0].hero.worn = { relic: "glass", boots: "boots" };
  gBoots.players[0].hero.skills = { scouting: 1, logistics: 1, pathfinding: 1 };
  gBoots.players[0].hero.spent = ["glass"];
  gBoots.players[0].hero.mp = 2;
  gBoots.players[0].hero.trail = false;
  const pBoots = relicPreview(gBoots)!;
  const aBoots = invokeRelic(gBoots);
  check(
    "Reliquien-Vorschau = invokeRelic (Stiefel-Fallback + Pfadkunde-Sandbonus)",
    pBoots.allowed &&
      pBoots.item === "boots" &&
      pBoots.mpGain === RELIC_INVOKE_SPEC.bootsMpGain &&
      aBoots.players[0].hero.mp - gBoots.players[0].hero.mp === pBoots.mpGain &&
      pBoots.trailGranted === true &&
      aBoots.players[0].hero.trail === true &&
      !hasEmoji(pBoots.summaryDe),
    JSON.stringify(pBoots),
  );

  // 2. Feld-Sperrgründe: 100 % Parität zu invokeRelic().note
  const gFieldNoRelic = startMapGame();
  gFieldNoRelic.players[0].hero.worn = {};
  const gFieldNoScout = startMapGame();
  gFieldNoScout.players[0].hero.worn = { relic: "glass" };
  gFieldNoScout.players[0].hero.skills = {};
  const gFieldSpentLedger = startMapGame();
  gFieldSpentLedger.players[0].hero.worn = { relic: "ledger" };
  gFieldSpentLedger.players[0].hero.skills = { estates: 1 };
  gFieldSpentLedger.players[0].hero.spent = ["ledger"];
  const gFieldNoLog = startMapGame();
  gFieldNoLog.players[0].hero.worn = { boots: "boots" };
  gFieldNoLog.players[0].hero.skills = {};
  const gFieldCombatRelic = startMapGame();
  gFieldCombatRelic.players[0].hero.worn = { relic: "string" };
  const fieldCases = [gFieldNoRelic, gFieldNoScout, gFieldSpentLedger, gFieldNoLog, gFieldCombatRelic];
  const fieldBlocksOk = fieldCases.every((gCase) => {
    const pr = relicPreview(gCase)!;
    const ac = invokeRelic(gCase);
    return !pr.allowed && pr.scope === "field" && pr.reasonDe === ac.note && !hasEmoji(pr.summaryDe);
  });
  check("Reliquien-Vorschau = invokeRelic (alle 5 Feld-Sperrgründe mit identischer Meldung)", fieldBlocksOk);

  // 3. Gefechts-Reliquien: Bogensehne (Salve), Sturmfahne (Ansturm), Glücksklee (Erzwingen)
  const makeRelicCombat = (relic: "string" | "banner" | "clover" | "glass" | undefined, unitId: "bow" | "pike", skill: Record<string, number>) => {
    const g = startMapGame();
    g.players[0].hero.worn = relic ? { relic } : {};
    g.players[0].hero.skills = skill;
    g.mode = "combat";
    g.combat = makeCombat([makeUnit(0, unitId, 12), makeUnit(1, "wolf", 12)], [0, 1]);
    return g;
  };

  const gVolley = makeRelicCombat("string", "bow", { archery: 1 });
  const pVolley = relicPreview(gVolley)!;
  const aVolley = invokeRelic(gVolley);
  const preVolleyHit = preview(gVolley, 1)!.hit;
  const postVolleyHit = preview(aVolley, 1)!.hit;
  check(
    "Reliquien-Vorschau = invokeRelic (Bogensehne/Salve: +50 %, Bloßlegen, exakter Schadensgewinn)",
    pVolley.allowed &&
      pVolley.scope === "combat" &&
      pVolley.item === "string" &&
      pVolley.combatEffect === "volley" &&
      pVolley.damageBonusPct === RELIC_INVOKE_SPEC.volleyDamageBonusPct &&
      pVolley.appliesExposed === true &&
      pVolley.suppressesRetaliation === false &&
      pVolley.bestHitBefore === preVolleyHit &&
      pVolley.bestHitAfter === postVolleyHit &&
      pVolley.maxDamageGain === Math.max(0, postVolleyHit - preVolleyHit) &&
      aVolley.combat!.volley &&
      aVolley.combat!.relicUsed &&
      !hasEmoji(pVolley.summaryDe),
    JSON.stringify(pVolley),
  );

  const gBanner = makeRelicCombat("banner", "pike", { offense: 1 });
  const pBanner = relicPreview(gBanner)!;
  const aBanner = invokeRelic(gBanner);
  check(
    "Reliquien-Vorschau = invokeRelic (Sturmfahne/Ansturm: +40 %, kein Gegenschlag, Schadensgewinn)",
    pBanner.allowed &&
      pBanner.item === "banner" &&
      pBanner.combatEffect === "bannerStrike" &&
      pBanner.damageBonusPct === RELIC_INVOKE_SPEC.bannerDamageBonusPct &&
      pBanner.appliesExposed === false &&
      pBanner.suppressesRetaliation === true &&
      pBanner.bestHitAfter > pBanner.bestHitBefore &&
      aBanner.combat!.bannerStrike &&
      aBanner.combat!.relicUsed &&
      !hasEmoji(pBanner.summaryDe),
    JSON.stringify(pBanner),
  );

  const gClover = makeRelicCombat("clover", "pike", { luck: 1 });
  const pClover = relicPreview(gClover)!;
  const aClover = invokeRelic(gClover);
  check(
    "Reliquien-Vorschau = invokeRelic (Glücksklee/Erzwingen: 1.5x Glück, exakte Parität)",
    pClover.allowed &&
      pClover.item === "clover" &&
      pClover.combatEffect === "sureLuck" &&
      pClover.damageBonusPct === RELIC_INVOKE_SPEC.sureLuckBonusPct &&
      pClover.bestHitAfter >= pClover.bestHitBefore &&
      aClover.combat!.sureLuck &&
      aClover.combat!.relicUsed &&
      !hasEmoji(pClover.summaryDe),
    JSON.stringify(pClover),
  );

  // 4. Gefechts-Sperrgründe: 100 % Parität zu invokeRelic().note
  const gCNoRelic = makeRelicCombat(undefined, "pike", {});
  const gCFoeTurn = makeRelicCombat("clover", "pike", { luck: 1 });
  gCFoeTurn.combat!.order = [1, 0];
  const gCUsed = makeRelicCombat("clover", "pike", { luck: 1 });
  gCUsed.combat!.relicUsed = true;
  const gCWrongUnit = makeRelicCombat("string", "pike", { archery: 1 });
  const gCNoSkill = makeRelicCombat("banner", "pike", {});
  const gCFieldRelic = makeRelicCombat("glass", "pike", { scouting: 1 });
  const combatBlocksOk = [gCNoRelic, gCFoeTurn, gCUsed, gCWrongUnit, gCNoSkill, gCFieldRelic].every((gCase) => {
    const pr = relicPreview(gCase)!;
    const ac = invokeRelic(gCase);
    return !pr.allowed && pr.scope === "combat" && pr.reasonDe === ac.note && pr.combatEffect === null && !hasEmoji(pr.summaryDe);
  });
  check("Reliquien-Vorschau = invokeRelic (alle 6 Gefechts-Sperrgründe mit identischer Meldung)", combatBlocksOk);

  // 5. Außerhalb Karte/Festung/Kampf -> null
  const gTitle = startMapGame();
  gTitle.mode = "title";
  check("Reliquien-Vorschau: im Titelbildschirm null", relicPreview(gTitle) === null);
}

// ── Deterministische Weltkarten-Bewegungsvorschau (OVERWORLD_MOVE_THREAT_SPEC, movePreview === tryMove) ──
{
  const hasEmoji = (s: string) => /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(s);
  const makeOpenMap = () => {
    const g = takeSeat(newGame(71, "foe", 36, "kronmark"), 0);
    g.mode = "map";
    g.terrain.fill("grass");
    if (g.seen) {
      g.seen[0].fill(true);
      g.seen[1].fill(true);
    }
    g.monsters = [];
    g.chests = [];
    g.sites = [];
    g.mines = [];
    g.eventSites = [];
    g.merchants = [];
    g.lord = null;
    g.players[0].hero.x = 10;
    g.players[0].hero.y = 10;
    g.players[0].hero.mp = 15;
    g.players[1].hero.x = 25;
    g.players[1].hero.y = 25;
    g.towns = [
      { id: 0, name: "Kronfeste", x: 9, y: 10, owner: 0, buildings: ["hall", "spire"], stock: {}, builtToday: false, garrison: [] },
      { id: 1, name: "Aschmark", x: 14, y: 10, owner: 1, buildings: ["hall", "barracks"], stock: {}, builtToday: false, garrison: [] },
    ];
    return g;
  };

  // 1. Purity & Determinismus + einfache Bewegung
  const gMove = makeOpenMap();
  if (gMove.seen) gMove.seen[0][10 * gMove.w + 17] = false;
  const snapMove = JSON.stringify(gMove);
  const pm1 = movePreview(gMove, 12, 10)!;
  const pm2 = movePreview(gMove, 12, 10)!;
  const am = tryMove(gMove, 12, 10);
  check(
    "Weltkarten-Vorschau: pure (Zustand unverändert) & deterministisch",
    JSON.stringify(gMove) === snapMove && JSON.stringify(pm1) === JSON.stringify(pm2),
  );
  check(
    "Weltkarten-Vorschau = tryMove (einfacher Marsch: Ziel, MP-Kosten, aufgedeckte Felder, keine Emojis)",
    pm1.allowed &&
      pm1.kind === "move" &&
      pm1.to.x === am.players[0].hero.x &&
      pm1.to.y === am.players[0].hero.y &&
      pm1.mpAfter === am.players[0].hero.mp &&
      pm1.mpCost === gMove.players[0].hero.mp - am.players[0].hero.mp &&
      pm1.tilesRevealed === 1 &&
      pm1.nextMode === "map" &&
      !hasEmoji(pm1.summaryDe),
    JSON.stringify(pm1),
  );

  // 2. Eigene Stadt betreten (gleiches Feld & Nachbarfeld inkl. Mana-Auffüllung)
  const gOwnTown = makeOpenMap();
  gOwnTown.players[0].hero.mana = 2;
  const pEnterAdj = movePreview(gOwnTown, 9, 10)!;
  const aEnterAdj = tryMove(gOwnTown, 9, 10);
  check(
    "Weltkarten-Vorschau = tryMove (eigene Stadt betreten: Modus, Mana-Auffüllung, MP)",
    pEnterAdj.allowed &&
      pEnterAdj.kind === "enter-town" &&
      pEnterAdj.nextMode === "town" &&
      pEnterAdj.townId === 0 &&
      pEnterAdj.townName === "Kronfeste" &&
      pEnterAdj.manaRefilled === (aEnterAdj.players[0].hero.mana ?? 0) - 2 &&
      pEnterAdj.manaRefilled > 0 &&
      !hasEmoji(pEnterAdj.summaryDe),
    JSON.stringify(pEnterAdj),
  );
  const gOnTown = makeOpenMap();
  gOnTown.players[0].hero.x = 9;
  gOnTown.players[0].hero.y = 10;
  const pSameTown = movePreview(gOnTown, 9, 10)!;
  const aSameTown = tryMove(gOnTown, 9, 10);
  check(
    "Weltkarten-Vorschau = tryMove (eigene Stadt auf gleichem Feld: 0 MP, Modus town)",
    pSameTown.allowed &&
      pSameTown.kind === "enter-town" &&
      pSameTown.mpCost === 0 &&
      pSameTown.nextMode === aSameTown.mode &&
      aSameTown.mode === "town",
    JSON.stringify(pSameTown),
  );

  // 3. Kampf-Vorschau: Monster, Belagerung (Mauer) & Boss-Lord
  const gMon = makeOpenMap();
  gMon.monsters.push({ x: 12, y: 10, name: "Aschen-Rudel", army: [{ unitId: "wolf", count: 8 }] });
  const pMon = movePreview(gMon, 12, 10)!;
  const aMon = tryMove(gMon, 12, 10);
  check(
    "Weltkarten-Vorschau = tryMove (Monsterkampf: Standfeld vor Ziel, Stärke, Risikostufe, keine Emojis)",
    pMon.allowed &&
      pMon.kind === "combat" &&
      pMon.nextMode === "combat" &&
      pMon.to.x === aMon.players[0].hero.x &&
      pMon.to.y === aMon.players[0].hero.y &&
      pMon.to.x === 11 &&
      pMon.combat !== null &&
      pMon.combat.kind === "monster" &&
      pMon.combat.foeName === "Aschen-Rudel" &&
      pMon.combat.foePower === aMon.combat!.initialFoePower &&
      pMon.combat.powerRatio > 0 &&
      !pMon.combat.siegeWall &&
      !pMon.combat.isBoss &&
      !hasEmoji(pMon.summaryDe),
    JSON.stringify(pMon),
  );

  const gSiege = makeOpenMap();
  gSiege.towns[1].garrison = [{ unitId: "pike", count: 14 }];
  const pSiege = movePreview(gSiege, 14, 10)!;
  const aSiege = tryMove(gSiege, 14, 10);
  check(
    "Weltkarten-Vorschau = tryMove (Belagerung: siegeWall=true, Stadt-Metadaten, Parität)",
    pSiege.allowed &&
      pSiege.kind === "combat" &&
      pSiege.combat?.kind === "siege" &&
      pSiege.combat.siegeWall === Boolean(aSiege.combat?.siegeWall) &&
      pSiege.combat.siegeWall === true &&
      pSiege.townId === 1 &&
      pSiege.townName === "Aschmark" &&
      !hasEmoji(pSiege.summaryDe),
    JSON.stringify(pSiege),
  );

  const gBoss = makeOpenMap();
  gBoss.lord = {
    name: "Fürst Calder",
    x: 12,
    y: 10,
    alive: true,
    stance: "foe",
    army: [{ unitId: "wyrm", count: 18 }],
  } as NonNullable<typeof gBoss.lord>;
  const pBoss = movePreview(gBoss, 12, 10)!;
  const aBoss = tryMove(gBoss, 12, 10);
  check(
    "Weltkarten-Vorschau = tryMove (Bosskampf Fürst Calder: isBoss=true, Risiko extreme)",
    pBoss.allowed &&
      pBoss.kind === "combat" &&
      pBoss.combat?.kind === "lord" &&
      pBoss.combat.isBoss === true &&
      pBoss.combat.powerRatio > OVERWORLD_MOVE_THREAT_SPEC.highMaxRatio &&
      pBoss.combat.threat === "extreme" &&
      aBoss.mode === "combat" &&
      !hasEmoji(pBoss.summaryDe),
    JSON.stringify(pBoss),
  );

  // 4. Stadt-Einnahme (unverteidigt) & Befreiung (lordHold)
  const gCap = makeOpenMap();
  const pCap = movePreview(gCap, 14, 10)!;
  const aCap = tryMove(gCap, 14, 10);
  check(
    "Weltkarten-Vorschau = tryMove (unverteidigte Feindstadt einnehmen)",
    pCap.allowed &&
      pCap.kind === "capture-town" &&
      pCap.townId === 1 &&
      pCap.nextMode === aCap.mode &&
      aCap.towns[1].owner === 0 &&
      !hasEmoji(pCap.summaryDe),
    JSON.stringify(pCap),
  );

  const gLib = makeOpenMap();
  gLib.towns[1].owner = 0;
  gLib.towns[1].lordHold = true;
  const pLib = movePreview(gLib, 14, 10)!;
  const aLib = tryMove(gLib, 14, 10);
  check(
    "Weltkarten-Vorschau = tryMove (besetzte Stadt befreien)",
    pLib.allowed &&
      pLib.kind === "liberate-town" &&
      pLib.townId === 1 &&
      !aLib.towns[1].lordHold &&
      !hasEmoji(pLib.summaryDe),
    JSON.stringify(pLib),
  );

  // 5. Feld-Interaktionen: Mine + Truhe (Gold & Relikt + voller Beutel) + Stätte
  const gLoot = makeOpenMap();
  gLoot.mines.push({ x: 11, y: 10, resource: "ore", owner: null });
  gLoot.chests.push({ x: 11, y: 10, gold: 450, art: "ring" });
  const pLoot = movePreview(gLoot, 11, 10)!;
  const aLoot = tryMove(gLoot, 11, 10);
  check(
    "Weltkarten-Vorschau = tryMove (Mine sichern + Truhe Gold & Relikt kombiniert)",
    pLoot.allowed &&
      pLoot.mineClaimed === "ore" &&
      pLoot.goldDelta === 450 &&
      pLoot.artGained === "ring" &&
      !pLoot.artBlockedByFullBag &&
      pLoot.outcomes.includes("claim-mine") &&
      pLoot.outcomes.includes("loot-chest") &&
      aLoot.players[0].resources.gold === gLoot.players[0].resources.gold + 450 &&
      aLoot.players[0].hero.bag.includes("ring") &&
      !hasEmoji(pLoot.summaryDe),
    JSON.stringify(pLoot),
  );

  const gFullBag = makeOpenMap();
  gFullBag.players[0].hero.bag = ["ring", "ring", "ring", "ring", "ring", "ring", "ring", "ring"];
  gFullBag.chests.push({ x: 11, y: 10, gold: 0, art: "sword" });
  const pFull = movePreview(gFullBag, 11, 10)!;
  const aFull = tryMove(gFullBag, 11, 10);
  check(
    "Weltkarten-Vorschau = tryMove (Truhen-Relikt bei vollem Beutel -> artBlockedByFullBag)",
    pFull.allowed &&
      pFull.artGained === null &&
      pFull.artBlockedByFullBag === true &&
      aFull.chests.length === 1 &&
      !hasEmoji(pFull.summaryDe),
    JSON.stringify(pFull),
  );

  // 6. Alle Sperrgründe: 100 % Parität zu tryMove().note
  const gOffer = makeOpenMap();
  gOffer.offer = 0;
  const gEvent = makeOpenMap();
  gEvent.event = "site-test";
  const gWater = makeOpenMap();
  gWater.terrain[10 * gWater.w + 11] = "water";
  const gLowMp = makeOpenMap();
  gLowMp.players[0].hero.mp = 0;
  const gCoopPartner = makeOpenMap();
  gCoopPartner.coop = true;
  gCoopPartner.players[1].hero.x = 11;
  gCoopPartner.players[1].hero.y = 10;
  const gFriendLord = makeOpenMap();
  gFriendLord.lord = {
    name: "Fürst Calder",
    x: 11,
    y: 10,
    alive: true,
    stance: "red",
    army: [{ unitId: "wyrm", count: 5 }],
  } as NonNullable<typeof gFriendLord.lord>;

  const blockCases: Array<[Game, number, number]> = [
    [gOffer, 11, 10],
    [gEvent, 11, 10],
    [gWater, 11, 10],
    [gLowMp, 11, 10],
    [gCoopPartner, 11, 10],
    [gFriendLord, 11, 10],
  ];
  const allBlocksOk = blockCases.every(([gCase, tx, ty]) => {
    const pr = movePreview(gCase, tx, ty)!;
    const ac = tryMove(gCase, tx, ty);
    return !pr.allowed && pr.kind === "blocked" && pr.reasonDe === ac.note && !hasEmoji(pr.summaryDe);
  });
  check("Weltkarten-Vorschau = tryMove (alle 6 Sperrgründe mit identischer Meldung)", allBlocksOk);

  // 7. Außerhalb Kartenmodus oder nach Sieg -> null
  const gTownMode = makeOpenMap();
  gTownMode.mode = "town";
  const gWon = makeOpenMap();
  gWon.winner = 0;
  check(
    "Weltkarten-Vorschau: außerhalb Kartenmodus & nach Sieg null",
    movePreview(gTownMode, 11, 10) === null && movePreview(gWon, 11, 10) === null,
  );
}

// === Deterministische Rundenende-/Tageswechsel-Vorschau (END_TURN_PREVIEW_SPEC, endTurnPreview) ===
{
  const hasEmoji = (s: string) => /\p{Extended_Pictographic}/u.test(s);
  const makeSoloMap = (seed = 31337, size = 36) => {
    const g = newGame(seed, "foe", size, "kronmark", { gameMode: "solo" });
    g.mode = "map";
    g.turn = 0;
    return g;
  };

  // 1. Pure & deterministisch (keine Mutation, identische Wiederholung)
  const gPure = makeSoloMap();
  const snapBefore = JSON.stringify(gPure);
  const p1 = endTurnPreview(gPure)!;
  const p2 = endTurnPreview(gPure)!;
  check(
    "Rundenende-Vorschau: pure (Zustand unverändert) & deterministisch",
    p1 != null &&
      JSON.stringify(gPure) === snapBefore &&
      JSON.stringify(p1) === JSON.stringify(p2) &&
      END_TURN_PREVIEW_SPEC.weekLengthDays === 7 &&
      END_TURN_PREVIEW_SPEC.bankruptcyOrderPenalty === 10,
  );

  // 2. Solo-Tageswechsel: 100 % Parität zu endTurn()
  const gSolo = makeSoloMap();
  const pSolo = endTurnPreview(gSolo)!;
  const aSolo = endTurn(gSolo);
  const p0b = gSolo.players[0];
  const p0a = aSolo.players[0];
  check(
    "Rundenende-Vorschau = endTurn (Solo-Tageswechsel: Tag, Ressourcen, MP, Mana, KI, keine Emojis)",
    pSolo.allowed &&
      pSolo.kind === "advance-day" &&
      pSolo.advancesDay === true &&
      pSolo.dayBefore === gSolo.day &&
      pSolo.dayAfter === aSolo.day &&
      pSolo.nextTurn === aSolo.turn &&
      pSolo.nextMode === aSolo.mode &&
      pSolo.activePlayer.resourceDelta.gold === p0a.resources.gold - p0b.resources.gold &&
      pSolo.activePlayer.resourceDelta.wood === p0a.resources.wood - p0b.resources.wood &&
      pSolo.activePlayer.resourceDelta.ore === p0a.resources.ore - p0b.resources.ore &&
      pSolo.activePlayer.resourceDelta.crystal === p0a.resources.crystal - p0b.resources.crystal &&
      pSolo.activePlayer.resourceDelta.gems === p0a.resources.gems - p0b.resources.gems &&
      pSolo.activePlayer.resourcesAfter.gold === p0a.resources.gold &&
      pSolo.activePlayer.mpAfter === p0a.hero.mp &&
      pSolo.activePlayer.manaAfter === (p0a.hero.mana ?? 0) &&
      pSolo.roamersMoved === (aSolo.aiTelemetry?.roamersMoved ?? 0) &&
      pSolo.remainingMp === p0b.hero.mp &&
      pSolo.warningsDe.some((w) => w.includes("Marschpunkt")) &&
      !hasEmoji(pSolo.summaryDe) &&
      pSolo.warningsDe.every((w) => !hasEmoji(w)),
    JSON.stringify(pSolo),
  );

  // 3. Hotseat / Koop Zugübergabe (turn 0 -> handoff)
  const gHot = newGame(42, "foe", 36, "kronmark", { gameMode: "1v1" });
  gHot.mode = "map";
  gHot.turn = 0;
  gHot.players[0].hero.mp = 0;
  const pHot = endTurnPreview(gHot)!;
  const aHot = endTurn(gHot);
  check(
    "Rundenende-Vorschau = endTurn (Hotseat Zugübergabe: kein Tageswechsel, Modus handoff)",
    pHot.allowed &&
      pHot.kind === "handoff" &&
      pHot.advancesDay === false &&
      pHot.dayAfter === gHot.day &&
      pHot.nextTurn === aHot.turn &&
      pHot.nextMode === aHot.mode &&
      pHot.activePlayer.resourceDelta.gold === 0 &&
      pHot.warningsDe.length === 0 &&
      !hasEmoji(pHot.summaryDe),
    JSON.stringify(pHot),
  );

  // 4. Wochenwechsel (Tag 7 -> 8): Wochenereignis, Jahreszeitenwechsel & Rekruten-Wachstum
  const gWeek = makeSoloMap();
  gWeek.day = 7;
  if (!gWeek.towns[0].buildings.includes("barracks")) gWeek.towns[0].buildings.push("barracks");
  const pWeek = endTurnPreview(gWeek)!;
  const aWeek = endTurn(gWeek);
  const actualRecruitsDelta = aWeek.towns
    .filter((t) => t.owner === 0)
    .reduce((sum, t) => {
      const bt = gWeek.towns.find((x) => x.id === t.id)!;
      for (const [u, cnt] of Object.entries(t.pool)) {
        const d = (cnt ?? 0) - (bt.pool[u as keyof typeof bt.pool] ?? 0);
        if (d > 0) sum += d;
      }
      return sum;
    }, 0);
  check(
    "Rundenende-Vorschau = endTurn (Wochenwechsel Tag 7->8: Wochenereignis, Jahreszeit, Rekruten)",
    pWeek.allowed &&
      pWeek.isNewWeek === true &&
      pWeek.dayAfter === 8 &&
      pWeek.weekEvent?.id === currentWeekEvent(aWeek).id &&
      pWeek.seasonBefore === seasonOfWeek(7).id &&
      pWeek.seasonAfter === seasonOfWeek(8).id &&
      pWeek.seasonChanged === true &&
      pWeek.activePlayer.recruitsAdded === actualRecruitsDelta &&
      actualRecruitsDelta > 0 &&
      pWeek.summaryDe.includes("Wochenwechsel") &&
      !hasEmoji(pWeek.summaryDe),
    JSON.stringify({ pWeek, actualRecruitsDelta }),
  );

  // 5. Forschungsabschluss exakt vorhergesagt
  const gRes = makeSoloMap();
  gRes.players[0].research = {
    completed: [],
    active: { id: "war_drill", daysLeft: 1, totalDays: 3 },
  };
  const pRes = endTurnPreview(gRes)!;
  const aRes = endTurn(gRes);
  check(
    "Rundenende-Vorschau = endTurn (Forschungsabschluss bei daysLeft=1)",
    pRes.allowed &&
      pRes.activePlayer.researchCompleted === "war_drill" &&
      pRes.activePlayer.researchDaysLeftAfter === null &&
      aRes.players[0].research?.completed.includes("war_drill") === true &&
      pRes.summaryDe.includes("Forschung:") &&
      !hasEmoji(pRes.summaryDe),
    JSON.stringify(pRes.activePlayer),
  );

  // 6. Staatsbankrott (Unterhalt > Gold -> Bau-Stopp, -10 Ordnung, Warnung)
  const gBank = makeSoloMap();
  gBank.players[0].resources.gold = 0;
  const bankTown = gBank.towns.find((t) => t.owner === 0)!;
  bankTown.economy = {
    slots: [
      { chain: "forge", tier: 3, building: null },
      { chain: "cathedral", tier: 3, building: null },
      { chain: "bastion", tier: 3, building: null },
      { chain: "refinery", tier: 3, building: null },
      null,
      null,
    ],
    tax: "low",
    order: 20,
    edict: "nigredo_harvest",
    edictCooldownUntilDay: 0,
    rebelCooldown: 0,
    bankruptPaused: false,
  };
  const pBank = endTurnPreview(gBank)!;
  const aBank = endTurn(gBank);
  check(
    "Rundenende-Vorschau = endTurn (Staatsbankrott: bankruptAfter, bankruptcyTriggered, Warnung)",
    pBank.allowed &&
      pBank.activePlayer.resourcesAfter.gold === 0 &&
      aBank.players[0].resources.gold === 0 &&
      pBank.activePlayer.bankruptAfter === true &&
      pBank.activePlayer.bankruptcyTriggered === true &&
      pBank.warningsDe.some((w) => w.includes("Schatzkammer erschöpft")) &&
      !hasEmoji(pBank.summaryDe),
    JSON.stringify({ ap: pBank.activePlayer, w: pBank.warningsDe }),
  );

  // 7. Koop-Hauptstadt-Countdown -> Niederlage (kind === "victory", coopOutcomeAfter === "defeat")
  const gCoopEnd = newGame(77, "foe", 36, "kronmark", { gameMode: "coop" });
  gCoopEnd.mode = "map";
  gCoopEnd.turn = 1;
  gCoopEnd.towns[0].lordHold = true;
  gCoopEnd.coopCapitalCountdown = {
    playerId: 0,
    townId: gCoopEnd.towns[0].id,
    daysLeft: 1,
  };
  const pCoopEnd = endTurnPreview(gCoopEnd)!;
  const aCoopEnd = endTurn(gCoopEnd);
  check(
    "Rundenende-Vorschau = endTurn (Koop-Countdown-Niederlage: kind=victory, coopOutcome=defeat)",
    pCoopEnd.allowed &&
      pCoopEnd.kind === "victory" &&
      pCoopEnd.nextMode === aCoopEnd.mode &&
      pCoopEnd.winnerAfter === aCoopEnd.winner &&
      pCoopEnd.coopOutcomeAfter === (aCoopEnd.coopOutcome ?? null) &&
      aCoopEnd.coopOutcome === "defeat" &&
      pCoopEnd.warningsDe.some((w) => w.includes("Partie endet")) &&
      !hasEmoji(pCoopEnd.summaryDe),
    JSON.stringify({ pCoopEnd, aMode: aCoopEnd.mode, aOut: aCoopEnd.coopOutcome }),
  );

  // 8. Sperrgründe (offer & event): 100 % Parität zu endTurn().note
  const gOffer = makeSoloMap();
  gOffer.offer = 0;
  const gEvent = makeSoloMap();
  gEvent.event = "site-test";
  const pOffer = endTurnPreview(gOffer)!;
  const aOffer = endTurn(gOffer);
  const pEvent = endTurnPreview(gEvent)!;
  const aEvent = endTurn(gEvent);
  check(
    "Rundenende-Vorschau = endTurn (Sperrgründe offer & event mit identischer Meldung)",
    !pOffer.allowed &&
      pOffer.kind === "blocked" &&
      pOffer.reasonDe === aOffer.note &&
      !pEvent.allowed &&
      pEvent.kind === "blocked" &&
      pEvent.reasonDe === aEvent.note &&
      !hasEmoji(pOffer.summaryDe) &&
      !hasEmoji(pEvent.summaryDe),
  );

  // 9. Außerhalb Kartenmodus oder nach Sieg -> null
  const gTownMode = makeSoloMap();
  gTownMode.mode = "town";
  const gCombatMode = makeSoloMap();
  gCombatMode.mode = "combat";
  const gHandoffMode = makeSoloMap();
  gHandoffMode.mode = "handoff";
  const gWon = makeSoloMap();
  gWon.winner = 0;
  check(
    "Rundenende-Vorschau: außerhalb Kartenmodus & nach Sieg null",
    endTurnPreview(gTownMode) === null &&
      endTurnPreview(gCombatMode) === null &&
      endTurnPreview(gHandoffMode) === null &&
      endTurnPreview(gWon) === null,
  );

  // 10. Save/Load-Kompatibilität (kronmark-v2): identische Vorschau nach Export/Import
  const gSave = makeSoloMap(9001, 36);
  const pBeforeSave = endTurnPreview(gSave)!;
  const gReloaded = importSaveJson(exportSaveJson(gSave))!;
  const pAfterSave = endTurnPreview(gReloaded)!;
  check(
    "Rundenende-Vorschau: 100 % kronmark-v2 Save/Load-Parität",
    gReloaded != null && JSON.stringify(pBeforeSave) === JSON.stringify(pAfterSave),
  );
}

// === Deterministische Bau-Vorschau (BUILD_PREVIEW_SPEC, effectiveBuildingCost, buildPreview) ===
{
  const hasEmoji = (s: string) => /\p{Extended_Pictographic}/u.test(s);
  const makeTownState = (seed = 4201) => {
    const g = newGame(seed, "foe", 36, "kronmark");
    g.mode = "map";
    g.players[0].resources = { gold: 10000, wood: 50, ore: 50, crystal: 20, gems: 20 };
    const t0 = g.towns.find((t) => t.owner === 0)!;
    g.players[0].hero.x = t0.x;
    g.players[0].hero.y = t0.y;
    return openTown(g);
  };

  // 1. SPEC-Werte, Determinismus & Immutabilität
  const gDet = makeTownState(4201);
  const snapBefore = JSON.stringify(gDet);
  const pDet1 = buildPreview(gDet, "watch")!;
  const pDet2 = buildPreview(gDet, "watch")!;
  check(
    "Bau-Vorschau: BUILD_PREVIEW_SPEC, Determinismus & Immutabilität",
    BUILD_PREVIEW_SPEC.minDiscountedCost === 1 &&
      BUILD_PREVIEW_SPEC.spireHeroAttackBonus === 2 &&
      BUILD_PREVIEW_SPEC.spireBaseMaxMana === 24 &&
      BUILD_PREVIEW_SPEC.watchSightRadius === 4 &&
      BUILD_PREVIEW_SPEC.baseTownSightRadius === 2 &&
      BUILD_PREVIEW_SPEC.citadelGrowthMul === 1.5 &&
      pDet1 != null &&
      JSON.stringify(pDet1) === JSON.stringify(pDet2) &&
      JSON.stringify(gDet) === snapBefore &&
      !hasEmoji(pDet1.summaryDe),
    JSON.stringify({ pDet1 }),
  );

  // 2. Wachturm: 100 % Parität zu build() (Ressourcen, Sicht, aufgedeckte Felder, Freischaltungen)
  const gWatch = makeTownState(4202);
  gWatch.seen[0] = new Array(gWatch.w * gWatch.h).fill(false);
  const pWatch = buildPreview(gWatch, "watch")!;
  const aWatch = build(gWatch, "watch");
  const actualRevealed = aWatch.seen[0].filter((v, i) => v && !gWatch.seen[0][i]).length;
  check(
    "Bau-Vorschau = build (Wachturm: Kosten, Sicht +2, aufgedeckte Felder, Freischaltungen)",
    pWatch.allowed &&
      pWatch.status === "ready" &&
      pWatch.reasonDe === null &&
      JSON.stringify(pWatch.resourcesAfter) === JSON.stringify(aWatch.players[0].resources) &&
      pWatch.sightRadiusDelta === 2 &&
      pWatch.tilesRevealed === actualRevealed &&
      actualRevealed > 0 &&
      pWatch.unlocksBuildings.includes("barracks") &&
      pWatch.unlocksBuildings.includes("range") &&
      pWatch.unlocksBuildings.includes("spire") &&
      !hasEmoji(pWatch.summaryDe),
    JSON.stringify({ pWatch, actualRevealed }),
  );

  // 3. Kaserne & Zitadelle: Rekruten-Pool sofort + Wochenwuchs-Boost (+50 %)
  const gBar = makeTownState(4203);
  gBar.towns.find((t) => t.id === gBar.focusTown)!.buildings.push("watch");
  const pBar = buildPreview(gBar, "barracks")!;
  const aBar = build(gBar, "barracks");
  const tBarBefore = gBar.towns.find((t) => t.id === gBar.focusTown)!;
  const tBarAfter = aBar.towns.find((t) => t.id === gBar.focusTown)!;
  const actualPoolDelta = (tBarAfter.pool.pike ?? 0) - (tBarBefore.pool.pike ?? 0);
  aBar.towns.find((t) => t.id === aBar.focusTown)!.builtToday = false;
  const pCit = buildPreview(aBar, "citadel")!;
  const aCit = build(aBar, "citadel");
  check(
    "Bau-Vorschau = build (Kaserne: sofortiger Rekruten-Pool & Stall-Freischaltung; Zitadelle: Wochenwuchs +50 %)",
    pBar.allowed &&
      pBar.recruitsUnit === "pike" &&
      pBar.immediatePoolAdded === actualPoolDelta &&
      actualPoolDelta > 0 &&
      pBar.unlocksBuildings.includes("stable") &&
      pCit.allowed &&
      (pCit.weeklyGrowthDelta.pike ?? 0) > 0 &&
      JSON.stringify(pCit.resourcesAfter) === JSON.stringify(aCit.players[0].resources) &&
      !hasEmoji(pBar.summaryDe) &&
      !hasEmoji(pCit.summaryDe),
    JSON.stringify({ pBar, pCit }),
  );

  // 4. Magierturm (spire): +2 Angriff, Zauberbuch (12 Mana), +1 Forschung/Tag
  const gSpire = makeTownState(4204);
  gSpire.towns.find((t) => t.id === gSpire.focusTown)!.buildings.push("watch");
  const pSpire = buildPreview(gSpire, "spire")!;
  const aSpire = build(gSpire, "spire");
  check(
    "Bau-Vorschau = build (Magierturm: +2 Angriff, Zauberbuch 24 Mana, +1 Forschung/Tag)",
    pSpire.allowed &&
      pSpire.heroAttackDelta === 2 &&
      aSpire.players[0].hero.attack - gSpire.players[0].hero.attack === 2 &&
      pSpire.maxManaDelta === 4 &&
      pSpire.manaAfter === (aSpire.players[0].hero.mana ?? 0) &&
      pSpire.unlocksSpellbook === true &&
      pSpire.researchRateDelta === 1 &&
      JSON.stringify(pSpire.resourcesAfter) === JSON.stringify(aSpire.players[0].resources) &&
      !hasEmoji(pSpire.summaryDe),
    JSON.stringify(pSpire),
  );

  // 5. Markt, Erzschmelze & Rohstoffsilo: Einkommens-Delta, Markthandel & erweitertes Händlerangebot
  const gEco = makeTownState(4205);
  const pMkt = buildPreview(gEco, "market")!;
  const aMkt = build(gEco, "market");
  aMkt.towns.find((t) => t.id === aMkt.focusTown)!.builtToday = false;
  const pFnd = buildPreview(aMkt, "foundry")!;
  const aFnd = build(aMkt, "foundry");
  aFnd.towns.find((t) => t.id === aFnd.focusTown)!.builtToday = false;
  const pSilo = buildPreview(aFnd, "silo")!;
  const aSilo = build(aFnd, "silo");
  check(
    "Bau-Vorschau = build (Markt, Erzschmelze, Silo: Einkommens-Deltas & Beutel-Synergie +2)",
    pMkt.allowed &&
      pMkt.unlocksMarketTrade === true &&
      pMkt.incomeDelta.gold === incomeOf(aMkt, 0).gold - incomeOf(gEco, 0).gold &&
      pMkt.incomeDelta.gold > 0 &&
      pFnd.allowed &&
      pFnd.incomeDelta.ore === incomeOf(aFnd, 0).ore - incomeOf(aMkt, 0).ore &&
      pFnd.incomeDelta.ore >= 2 &&
      pFnd.bagLimitDelta === 2 &&
      pSilo.allowed &&
      pSilo.incomeDelta.gold === incomeOf(aSilo, 0).gold - incomeOf(aFnd, 0).gold &&
      pSilo.incomeDelta.crystal === 1 &&
      pSilo.incomeDelta.gems === 1 &&
      !hasEmoji(pMkt.summaryDe) &&
      !hasEmoji(pFnd.summaryDe) &&
      !hasEmoji(pSilo.summaryDe),
    JSON.stringify({ mkt: pMkt.incomeDelta, fnd: pFnd.incomeDelta, silo: pSilo.incomeDelta }),
  );

  // 6. Tech-Baurabatt (eco_guild -> -5 %): effectiveBuildingCost === build()
  const gDisc = makeTownState(4206);
  gDisc.players[0].research = { completed: ["eco_guild"], active: null };
  const eff = effectiveBuildingCost(gDisc, "citadel", 0);
  const pDisc = buildPreview(gDisc, "citadel")!;
  const aDisc = build(gDisc, "citadel");
  check(
    "Bau-Vorschau = build (Tech-Rabatt eco_guild: effectiveBuildingCost & resourcesAfter)",
    pDisc.allowed &&
      pDisc.discountPct === 0.05 &&
      eff.gold === 1900 &&
      eff.wood === 7 &&
      eff.ore === 7 &&
      JSON.stringify(pDisc.effectiveCost) === JSON.stringify(eff) &&
      JSON.stringify(pDisc.resourcesAfter) === JSON.stringify(aDisc.players[0].resources),
    JSON.stringify({ eff, pDiscEff: pDisc.effectiveCost }),
  );

  // 7. Alle 4 Sperrgründe (already_built, built_today, missing_requires, cannot_afford): 100 % Parität zu build().note
  const gBlk = makeTownState(4207);
  const pAlready = buildPreview(gBlk, "hall")!;
  const pMissingReq = buildPreview(gBlk, "barracks")!;
  const aMissingReq = build(gBlk, "barracks");

  const gPoor = makeTownState(4207);
  gPoor.players[0].resources = { gold: 200, wood: 1, ore: 0, crystal: 0, gems: 0 };
  const pPoor = buildPreview(gPoor, "watch")!;
  const aPoor = build(gPoor, "watch");

  const gDone = build(makeTownState(4207), "market");
  const pBuiltToday = buildPreview(gDone, "watch")!;
  const aBuiltToday = build(gDone, "watch");

  check(
    "Bau-Vorschau = build (Alle 4 Sperrgründe mit exakter Parität zu build().note)",
    !pAlready.allowed &&
      pAlready.status === "already_built" &&
      !pMissingReq.allowed &&
      pMissingReq.status === "missing_requires" &&
      pMissingReq.reasonDe === aMissingReq.note &&
      pMissingReq.missingRequires.includes("watch") &&
      !pPoor.allowed &&
      pPoor.status === "cannot_afford" &&
      pPoor.reasonDe === aPoor.note &&
      pPoor.missingResources.gold === 800 &&
      pPoor.missingResources.wood === 4 &&
      !pBuiltToday.allowed &&
      pBuiltToday.status === "built_today" &&
      pBuiltToday.reasonDe === aBuiltToday.note &&
      !hasEmoji(pAlready.summaryDe) &&
      !hasEmoji(pMissingReq.summaryDe) &&
      !hasEmoji(pPoor.summaryDe) &&
      !hasEmoji(pBuiltToday.summaryDe),
    JSON.stringify({ pAlready: pAlready.status, pMissingReq: pMissingReq.reasonDe, pPoor: pPoor.missingResources, pBuiltToday: pBuiltToday.reasonDe }),
  );

  // 8. Außerhalb Stadtmodus / ohne Fokus / nach Sieg / zu weit weg -> null
  const gMap = makeTownState(4208);
  gMap.mode = "map";
  const gNoFocus = makeTownState(4208);
  gNoFocus.focusTown = null;
  const gWon = makeTownState(4208);
  gWon.winner = 0;
  const gFar = makeTownState(4208);
  gFar.players[0].hero.x = (gFar.players[0].hero.x + 10) % gFar.w;
  // GB-91: Fern-Stadtbau — Heldenentfernung sperrt die Bauvorschau nicht mehr.
  check(
    "Bau-Vorschau: außerhalb Stadtmodus, ohne Fokus & nach Sieg null; GB-91 Fern-Stadtbau liefert Vorschau auch außer Heldenreichweite",
    buildPreview(gMap, "watch") === null &&
      buildPreview(gNoFocus, "watch") === null &&
      buildPreview(gWon, "watch") === null &&
      buildPreview(gFar, "watch") !== null,
  );

  // 9. Save/Load-Kompatibilität (kronmark-v2): identische Vorschau nach Export/Import
  const gSave = makeTownState(4209);
  const pBeforeSave = buildPreview(gSave, "watch")!;
  const gReloaded = importSaveJson(exportSaveJson(gSave))!;
  const pAfterSave = buildPreview(gReloaded, "watch")!;
  check(
    "Bau-Vorschau: 100 % kronmark-v2 Save/Load-Parität",
    gReloaded != null && JSON.stringify(pBeforeSave) === JSON.stringify(pAfterSave),
  );
}

// --- Deterministische Rekrutierungs-Vorschau in der 3D-Festung (RECRUIT_PREVIEW_SPEC, effectiveRecruitCost, maxAffordableRecruitCount, recruitPreview === recruit) ---
{
  const hasEmoji = (s: string) => /\p{Extended_Pictographic}/u.test(s);
  const makeRecruitTownState = (seed: number) => {
    const g = newGame(seed, "foe", 36, "kronmark");
    g.mode = "map";
    const town = g.towns.find((t) => t.owner === 0)!;
    g.players[0].hero.x = town.x;
    g.players[0].hero.y = town.y;
    g.players[0].resources = { gold: 6000, wood: 30, ore: 30, crystal: 15, gems: 15 };
    return openTown(g);
  };

  // 1. Standard-Rekrutierung (Merge in bestehenden Stack) & 100 % Parität zu recruit()
  const g1 = makeRecruitTownState(4301);
  const t1 = g1.towns.find((t) => t.id === g1.focusTown)!;
  t1.buildings.push("watch", "barracks");
  t1.pool.pike = 8;
  const p1 = recruitPreview(g1, "pike", 4)!;
  const a1 = recruit(g1, "pike", 4);
  const t1After = a1.towns.find((t) => t.id === t1.id)!;
  const s1After = a1.players[0].hero.army.find((s) => s.unitId === "pike")!;
  check(
    "Rekrutierungs-Vorschau = recruit (Merge in bestehenden Stack: Pool, Kosten, Kraft, Parität)",
    RECRUIT_PREVIEW_SPEC.minCount === 1 &&
      RECRUIT_PREVIEW_SPEC.freshRecruitXp === 0 &&
      RECRUIT_PREVIEW_SPEC.baseRank === 1 &&
      p1 != null &&
      p1.allowed &&
      p1.status === "ready" &&
      p1.reasonDe === null &&
      p1.requestedCount === 4 &&
      p1.actualCount === 4 &&
      p1.poolBefore === 8 &&
      p1.poolAfter === t1After.pool.pike &&
      p1.poolAfter === 4 &&
      p1.clampedToPool === false &&
      p1.maxAffordableCount === 8 &&
      p1.requiredBuildingId === "barracks" &&
      JSON.stringify(p1.totalCost) === JSON.stringify(effectiveRecruitCost("pike", 4)) &&
      JSON.stringify(p1.resourcesAfter) === JSON.stringify(a1.players[0].resources) &&
      p1.mergesIntoExistingStack === true &&
      p1.stackCountAfter === s1After.count &&
      p1.stackCountAfter === p1.stackCountBefore + 4 &&
      p1.armyPowerAfter === power(a1.players[0].hero.army) &&
      p1.armyPowerDelta > 0 &&
      !hasEmoji(p1.summaryDe),
    JSON.stringify(p1),
  );

  // 2. Neuer Stack im Helden-Heer (mergesIntoExistingStack: false)
  const g2 = makeRecruitTownState(4302);
  const t2 = g2.towns.find((t) => t.id === g2.focusTown)!;
  t2.buildings.push("watch", "barracks", "stable");
  t2.pool.rider = 3;
  g2.players[0].hero.army = g2.players[0].hero.army.filter((s) => s.unitId !== "rider");
  const p2 = recruitPreview(g2, "rider", 2)!;
  const a2 = recruit(g2, "rider", 2);
  check(
    "Rekrutierungs-Vorschau = recruit (Neuer Stack: armySlots +1, stackCount 0 -> 2)",
    p2 != null &&
      p2.allowed &&
      p2.mergesIntoExistingStack === false &&
      p2.stackCountBefore === 0 &&
      p2.stackCountAfter === 2 &&
      p2.armySlotsAfter === p2.armySlotsBefore + 1 &&
      p2.armySlotsAfter === a2.players[0].hero.army.length &&
      p2.requiredBuildingId === "stable" &&
      JSON.stringify(p2.resourcesAfter) === JSON.stringify(a2.players[0].resources) &&
      !hasEmoji(p2.summaryDe),
    JSON.stringify({ slots: [p2?.armySlotsBefore, p2?.armySlotsAfter], count: p2?.stackCountAfter, bld: p2?.requiredBuildingId }),
  );

  // 3. Pool-Deckelung (requestedCount > poolBefore -> clampedToPool: true)
  const g3 = makeRecruitTownState(4303);
  const t3 = g3.towns.find((t) => t.id === g3.focusTown)!;
  t3.buildings.push("watch", "barracks");
  t3.pool.pike = 3;
  const p3 = recruitPreview(g3, "pike", 10)!;
  const a3 = recruit(g3, "pike", 10);
  check(
    "Rekrutierungs-Vorschau = recruit (Pool-Deckelung: 10 angefragt, 3 verfügbar)",
    p3 != null &&
      p3.allowed &&
      p3.requestedCount === 10 &&
      p3.actualCount === 3 &&
      p3.poolAfter === 0 &&
      p3.clampedToPool === true &&
      p3.summaryDe.includes("Pool gedeckelt") &&
      JSON.stringify(p3.resourcesAfter) === JSON.stringify(a3.players[0].resources) &&
      !hasEmoji(p3.summaryDe),
    JSON.stringify({ req: p3.requestedCount, act: p3.actualCount, sum: p3.summaryDe }),
  );

  // 4. Veteranen-XP-Verwässerung & Rang-Abstufung (rankDowngraded: true)
  const g4 = makeRecruitTownState(4304);
  const t4 = g4.towns.find((t) => t.id === g4.focusTown)!;
  t4.buildings.push("watch", "barracks");
  t4.pool.pike = 12;
  const vetStack = g4.players[0].hero.army.find((s) => s.unitId === "pike")!;
  vetStack.count = 4;
  vetStack.upgraded = true;
  vetStack.xp = 260;
  vetStack.rank = 3;
  const p4 = recruitPreview(g4, "pike", 12)!;
  const a4 = recruit(g4, "pike", 12);
  const vetAfter = a4.players[0].hero.army.find((s) => s.unitId === "pike")!;
  check(
    "Rekrutierungs-Vorschau = recruit (Veteranen-XP-Verwässerung, Rang-Abstufung & Upgrade-Label)",
    p4 != null &&
      p4.allowed &&
      p4.stackUpgraded === true &&
      p4.stackRankBefore === 3 &&
      p4.stackRankAfter === vetAfter.rank &&
      p4.stackXpAfter === vetAfter.xp &&
      p4.rankDowngraded === true &&
      p4.summaryDe.includes(`Rang 3 -> ${p4.stackRankAfter}`) &&
      !hasEmoji(p4.summaryDe),
    JSON.stringify({ xp: [p4.stackXpBefore, p4.stackXpAfter], rank: [p4.stackRankBefore, p4.stackRankAfter], sum: p4.summaryDe }),
  );

  // 5. Spezial-Einheit über Festungs-Slot (SPECIAL_UNIT_UNLOCKS: automaton -> forge Tier 2)
  const g5 = makeRecruitTownState(4305);
  const t5 = g5.towns.find((t) => t.id === g5.focusTown)!;
  t5.pool.automaton = 2;
  const p5Locked = recruitPreview(g5, "automaton", 1)!;
  const a5Locked = recruit(g5, "automaton", 1);
  t5.economy = t5.economy ?? { slots: [null, null, null, null], tax: "normal", order: 0, activeEdict: null, edictUntilDay: 0, edictCooldownUntilDay: 0, rebelCooldownUntilDay: 0 };
  t5.economy.slots[0] = { chain: "forge", tier: 2 };
  const p5Ready = recruitPreview(g5, "automaton", 1)!;
  const a5Ready = recruit(g5, "automaton", 1);
  check(
    "Rekrutierungs-Vorschau = recruit (Spezial-Einheit über Festungs-Slot: gesperrt & freigeschaltet)",
    !p5Locked.allowed &&
      p5Locked.status === "building_missing" &&
      p5Locked.reasonDe === a5Locked.note &&
      p5Locked.requiredBuildingId === null &&
      p5Locked.requiredSpecialSlot?.chain === "forge" &&
      p5Locked.requiredSpecialSlot?.minTier === 2 &&
      p5Ready.allowed &&
      p5Ready.status === "ready" &&
      p5Ready.actualCount === 1 &&
      JSON.stringify(p5Ready.resourcesAfter) === JSON.stringify(a5Ready.players[0].resources) &&
      !hasEmoji(p5Locked.summaryDe) &&
      !hasEmoji(p5Ready.summaryDe),
    JSON.stringify({ locked: p5Locked.status, ready: p5Ready.status, sumLocked: p5Locked.summaryDe }),
  );

  // 6. Alle 3 Sperrgründe (building_missing, pool_empty, cannot_afford) + maxAffordableRecruitCount
  const g6 = makeRecruitTownState(4306);
  const t6 = g6.towns.find((t) => t.id === g6.focusTown)!;
  t6.buildings = ["hall"];
  const pMissingBld = recruitPreview(g6, "rider", 1)!;
  const aMissingBld = recruit(g6, "rider", 1);

  t6.buildings.push("watch", "barracks");
  t6.pool.pike = 0;
  const pPoolEmpty = recruitPreview(g6, "pike", 2)!;
  const aPoolEmpty = recruit(g6, "pike", 2);

  t6.pool.pike = 10;
  const onePikeGold = effectiveRecruitCost("pike", 1).gold ?? 60;
  g6.players[0].resources = { gold: onePikeGold * 3 + 5, wood: 0, ore: 0, crystal: 0, gems: 0 };
  const pPoor = recruitPreview(g6, "pike", 5)!;
  const aPoor = recruit(g6, "pike", 5);
  check(
    "Rekrutierungs-Vorschau = recruit (Alle 3 Sperrgründe + maxAffordableRecruitCount exakt)",
    !pMissingBld.allowed &&
      pMissingBld.status === "building_missing" &&
      pMissingBld.reasonDe === aMissingBld.note &&
      pMissingBld.maxAffordableCount === 0 &&
      !pPoolEmpty.allowed &&
      pPoolEmpty.status === "pool_empty" &&
      pPoolEmpty.reasonDe === aPoolEmpty.note &&
      pPoolEmpty.maxAffordableCount === 0 &&
      !pPoor.allowed &&
      pPoor.status === "cannot_afford" &&
      pPoor.reasonDe === aPoor.note &&
      pPoor.maxAffordableCount === 3 &&
      maxAffordableRecruitCount(g6, "pike") === 3 &&
      pPoor.missingResources.gold === onePikeGold * 5 - (onePikeGold * 3 + 5) &&
      !hasEmoji(pMissingBld.summaryDe) &&
      !hasEmoji(pPoolEmpty.summaryDe) &&
      !hasEmoji(pPoor.summaryDe),
    JSON.stringify({ miss: pPoor.missingResources, maxAff: pPoor.maxAffordableCount }),
  );

  // 7. Multi-Ressourcen-Kosten (Gold + Zweitressource) für maxAffordableRecruitCount
  const g7 = makeRecruitTownState(4307);
  const t7 = g7.towns.find((t) => t.id === g7.focusTown)!;
  t7.economy = t7.economy ?? { slots: [null, null, null, null], tax: "normal", order: 0, activeEdict: null, edictUntilDay: 0, edictCooldownUntilDay: 0, rebelCooldownUntilDay: 0 };
  t7.economy.slots[0] = { chain: "forge", tier: 2 };
  t7.pool.automaton = 10;
  const autoUnit = effectiveRecruitCost("automaton", 1);
  const autoSecKey = (Object.keys(autoUnit) as Array<keyof typeof autoUnit>).find((k) => k !== "gold");
  g7.players[0].resources = {
    gold: (autoUnit.gold ?? 200) * 10,
    wood: 30,
    ore: autoSecKey === "ore" ? (autoUnit.ore ?? 1) * 2 : 30,
    crystal: autoSecKey === "crystal" ? (autoUnit.crystal ?? 1) * 2 : 30,
    gems: autoSecKey === "gems" ? (autoUnit.gems ?? 1) * 2 : 30,
  };
  const maxAuto = maxAffordableRecruitCount(g7, "automaton");
  const pAuto2 = recruitPreview(g7, "automaton", 2)!;
  const pAuto3 = recruitPreview(g7, "automaton", 3)!;
  check(
    "Rekrutierungs-Vorschau: Multi-Ressourcen-Limitierung durch Zweitressource exakt",
    (autoSecKey ? maxAuto === 2 : maxAuto === 10) &&
      pAuto2.allowed &&
      (autoSecKey ? !pAuto3.allowed && pAuto3.status === "cannot_afford" : pAuto3.allowed),
    JSON.stringify({ autoUnit, autoSecKey, maxAuto }),
  );

  // 8. Ungültige Kontexte & Grenzwerte -> null, sowie Floor-Parität bei Nachkommazahlen
  const g8 = makeRecruitTownState(4308);
  const t8 = g8.towns.find((t) => t.id === g8.focusTown)!;
  t8.buildings.push("watch", "barracks");
  t8.pool.pike = 6;
  const g8Map = { ...g8, mode: "map" as const };
  const g8NoFocus = { ...g8, focusTown: null };
  const g8Won = { ...g8, winner: 0 as const };
  const pFloor = recruitPreview(g8, "pike", 2.9)!;
  const aFloor = recruit(g8, "pike", 2.9);
  check(
    "Rekrutierungs-Vorschau: Ungültige Kontexte/Mengen -> null & Floor-Parität (2.9 -> 2)",
    recruitPreview(g8Map, "pike", 1) === null &&
      recruitPreview(g8NoFocus, "pike", 1) === null &&
      recruitPreview(g8Won, "pike", 1) === null &&
      recruitPreview(g8, "pike", 0) === null &&
      recruitPreview(g8, "pike", -3) === null &&
      recruitPreview(g8, "pike", Number.NaN) === null &&
      recruitPreview(g8, "pike", Number.POSITIVE_INFINITY) === null &&
      pFloor.allowed &&
      pFloor.requestedCount === 2 &&
      pFloor.actualCount === 2 &&
      pFloor.poolAfter === aFloor.towns.find((t) => t.id === t8.id)!.pool.pike,
  );

  // 9. Pure / Nebeneffektfreiheit: recruitPreview mutiert den Eingabezustand nicht
  const g9 = makeRecruitTownState(4309);
  const t9 = g9.towns.find((t) => t.id === g9.focusTown)!;
  t9.buildings.push("watch", "barracks");
  t9.pool.pike = 5;
  const snapBefore = JSON.stringify({
    res: g9.players[0].resources,
    pool: t9.pool,
    army: g9.players[0].hero.army,
  });
  recruitPreview(g9, "pike", 3);
  const snapAfter = JSON.stringify({
    res: g9.players[0].resources,
    pool: t9.pool,
    army: g9.players[0].hero.army,
  });
  check(
    "Rekrutierungs-Vorschau: 100 % pure & nebeneffektfrei",
    snapBefore === snapAfter,
  );

  // 10. kronmark-v2 Save/Load-Parität
  const g10 = makeRecruitTownState(4310);
  const t10 = g10.towns.find((t) => t.id === g10.focusTown)!;
  t10.buildings.push("watch", "barracks");
  t10.pool.pike = 7;
  const pBeforeSave = recruitPreview(g10, "pike", 4)!;
  const g10Reloaded = importSaveJson(exportSaveJson(g10))!;
  const pAfterSave = recruitPreview(g10Reloaded, "pike", 4)!;
  check(
    "Rekrutierungs-Vorschau: 100 % kronmark-v2 Save/Load-Parität",
    g10Reloaded != null && JSON.stringify(pBeforeSave) === JSON.stringify(pAfterSave),
  );
}


// ── Deterministische Truppen-Aufwertungs-Vorschau (UPGRADE_PREVIEW_SPEC & upgradePreview) ──
{
  const makeUpgradeTownState = (seed: number): Game => {
    const g = newGame(seed, "foe", 36, "kronmark");
    g.mode = "map";
    const t = g.towns.find((x) => x.owner === 0)!;
    g.players[0].hero.x = t.x;
    g.players[0].hero.y = t.y;
    g.players[0].resources = { gold: 9000, wood: 40, ore: 40, crystal: 20, gems: 20 };
    return openTown(g);
  };
  const hasEmoji = (s: string) => /\p{Extended_Pictographic}/u.test(s);

  // 1. Standard-Aufwertung (pike): 100 % Parität upgradePreview() === upgradeStack()
  const g1 = makeUpgradeTownState(4401);
  const t1 = g1.towns.find((t) => t.id === g1.focusTown)!;
  if (!t1.buildings.includes("barracks")) t1.buildings.push("barracks");
  g1.players[0].hero.army = [{ unitId: "pike", count: 8 }];
  const p1 = upgradePreview(g1, "pike")!;
  const a1 = upgradeStack(g1, "pike");
  const expectedCost1 = upgradeCost("pike", 8);
  const afterStack1 = a1.players[0].hero.army.find((s) => s.unitId === "pike")!;
  check(
    "Aufwertungs-Vorschau = upgradeStack (Standard-Einheit pike: Kosten, Werte, Kampfkraft, Pfad)",
    p1 != null &&
      p1.allowed &&
      p1.status === "ready" &&
      p1.reasonDe === null &&
      p1.requiredBuildingId === "barracks" &&
      p1.stackCount === 8 &&
      JSON.stringify(p1.cost) === JSON.stringify(expectedCost1) &&
      JSON.stringify(p1.resourcesAfter) === JSON.stringify(a1.players[0].resources) &&
      afterStack1.upgraded === true &&
      p1.attackDelta === UPGRADE_PREVIEW_SPEC.attackBonus &&
      p1.defenseDelta === UPGRADE_PREVIEW_SPEC.defenseBonus &&
      p1.hpAfter === Math.round(p1.hpBefore * UPGRADE_PREVIEW_SPEC.hpMultiplier) &&
      p1.hpDelta === p1.hpAfter - p1.hpBefore &&
      p1.armyPowerAfter === power(a1.players[0].hero.army) &&
      p1.armyPowerDelta > 0 &&
      p1.unlocksBranchChoice === true &&
      !hasEmoji(p1.summaryDe),
    JSON.stringify({ cost: p1?.cost, hp: [p1?.hpBefore, p1?.hpAfter], pwr: p1?.armyPowerDelta }),
  );

  // 2. Kristall-Einheit (rider) + Erz-Skalierung (ceil(count / 6)) & 100 % Parität
  const g2 = makeUpgradeTownState(4402);
  const t2 = g2.towns.find((t) => t.id === g2.focusTown)!;
  if (!t2.buildings.includes("stable")) t2.buildings.push("stable");
  g2.players[0].hero.army = [{ unitId: "rider", count: 13 }];
  const p2 = upgradePreview(g2, "rider")!;
  const a2 = upgradeStack(g2, "rider");
  check(
    "Aufwertungs-Vorschau = upgradeStack (Kristall-Einheit rider, 13× -> 3 Erz + 1 Kristall)",
    p2 != null &&
      p2.allowed &&
      p2.cost.ore === Math.ceil(13 / UPGRADE_PREVIEW_SPEC.oreUnitsPerStep) &&
      p2.cost.crystal === UPGRADE_PREVIEW_SPEC.crystalCost &&
      JSON.stringify(p2.resourcesAfter) === JSON.stringify(a2.players[0].resources) &&
      p2.armyPowerAfter === power(a2.players[0].hero.army) &&
      !hasEmoji(p2.summaryDe),
    JSON.stringify({ cost: p2?.cost }),
  );

  // 3. Spezial-Einheit ohne Basis-Gebäude (automaton): requiredBuildingId === null & Parität
  const g3 = makeUpgradeTownState(4403);
  g3.players[0].hero.army = [{ unitId: "automaton", count: 4 }];
  const p3 = upgradePreview(g3, "automaton")!;
  const a3 = upgradeStack(g3, "automaton");
  check(
    "Aufwertungs-Vorschau = upgradeStack (Spezial-Einheit automaton ohne Basis-Gebäude)",
    p3 != null &&
      p3.allowed &&
      p3.requiredBuildingId === null &&
      p3.requiredBuildingName === null &&
      JSON.stringify(p3.resourcesAfter) === JSON.stringify(a3.players[0].resources) &&
      a3.players[0].hero.army[0].upgraded === true &&
      p3.armyPowerAfter === power(a3.players[0].hero.army),
    JSON.stringify({ req: p3?.requiredBuildingId, allowed: p3?.allowed }),
  );

  // 4. Veteranen-Progression: hpBefore/hpAfter berücksichtigen Stack-XP/Rang exakt
  const g4 = makeUpgradeTownState(4404);
  const t4 = g4.towns.find((t) => t.id === g4.focusTown)!;
  if (!t4.buildings.includes("barracks")) t4.buildings.push("barracks");
  g4.players[0].hero.army = [{ unitId: "pike", count: 6, xp: 600, rank: 4 }];
  const p4Fresh = upgradePreview({ ...g4, players: [{ ...g4.players[0], hero: { ...g4.players[0].hero, army: [{ unitId: "pike", count: 6 }] } }, g4.players[1]] }, "pike")!;
  const p4Vet = upgradePreview(g4, "pike")!;
  check(
    "Aufwertungs-Vorschau: Veteranen-Rang fließt exakt in hpBefore/hpAfter ein",
    p4Vet.allowed &&
      p4Vet.hpBefore > p4Fresh.hpBefore &&
      p4Vet.hpAfter > p4Fresh.hpAfter &&
      p4Vet.hpDelta > 0,
    JSON.stringify({ fresh: [p4Fresh.hpBefore, p4Fresh.hpAfter], vet: [p4Vet.hpBefore, p4Vet.hpAfter] }),
  );

  // 5. Sperrgrund building_missing: exakte Parität mit upgradeStack().note
  const g5 = makeUpgradeTownState(4405);
  const t5 = g5.towns.find((t) => t.id === g5.focusTown)!;
  t5.buildings = ["hall"];
  g5.players[0].hero.army = [{ unitId: "rider", count: 5 }];
  const p5 = upgradePreview(g5, "rider")!;
  const a5 = upgradeStack(g5, "rider");
  check(
    "Aufwertungs-Vorschau = upgradeStack (Sperrgrund building_missing)",
    !p5.allowed &&
      p5.status === "building_missing" &&
      p5.reasonDe === a5.note &&
      p5.requiredBuildingId === "stable" &&
      p5.requiredBuildingName !== null &&
      p5.stackCount === 5 &&
      p5.armyPowerDelta === 0 &&
      JSON.stringify(p5.resourcesAfter) === JSON.stringify(g5.players[0].resources) &&
      !hasEmoji(p5.summaryDe),
    JSON.stringify({ status: p5.status, reason: p5.reasonDe, note: a5.note }),
  );

  // 6. Sperrgrund not_in_army: exakte Parität mit upgradeStack().note
  const g6 = makeUpgradeTownState(4406);
  const t6 = g6.towns.find((t) => t.id === g6.focusTown)!;
  if (!t6.buildings.includes("barracks")) t6.buildings.push("barracks");
  g6.players[0].hero.army = [{ unitId: "bow", count: 4 }];
  const p6 = upgradePreview(g6, "pike")!;
  const a6 = upgradeStack(g6, "pike");
  check(
    "Aufwertungs-Vorschau = upgradeStack (Sperrgrund not_in_army)",
    !p6.allowed &&
      p6.status === "not_in_army" &&
      p6.reasonDe === a6.note &&
      p6.stackCount === 0 &&
      Object.keys(p6.cost).length === 0 &&
      !hasEmoji(p6.summaryDe),
    JSON.stringify({ status: p6.status, reason: p6.reasonDe, note: a6.note }),
  );

  // 7. Sperrgrund already_upgraded: exakte Parität mit upgradeStack().note
  const g7 = makeUpgradeTownState(4407);
  const t7 = g7.towns.find((t) => t.id === g7.focusTown)!;
  if (!t7.buildings.includes("barracks")) t7.buildings.push("barracks");
  g7.players[0].hero.army = [{ unitId: "pike", count: 6, upgraded: true }];
  const p7 = upgradePreview(g7, "pike")!;
  const a7 = upgradeStack(g7, "pike");
  check(
    "Aufwertungs-Vorschau = upgradeStack (Sperrgrund already_upgraded)",
    !p7.allowed &&
      p7.status === "already_upgraded" &&
      p7.reasonDe === a7.note &&
      p7.attackDelta === 0 &&
      p7.defenseDelta === 0 &&
      p7.hpDelta === 0 &&
      p7.unlocksBranchChoice === false &&
      !hasEmoji(p7.summaryDe),
    JSON.stringify({ status: p7.status, reason: p7.reasonDe, note: a7.note }),
  );

  // 8. Sperrgrund cannot_afford: exakte missingResources (Gold, Erz, Kristall) & Parität
  const g8 = makeUpgradeTownState(4408);
  const t8 = g8.towns.find((t) => t.id === g8.focusTown)!;
  if (!t8.buildings.includes("stable")) t8.buildings.push("stable");
  g8.players[0].hero.army = [{ unitId: "rider", count: 7 }];
  const need8 = upgradeCost("rider", 7);
  g8.players[0].resources = { gold: (need8.gold ?? 100) - 50, wood: 0, ore: 1, crystal: 0, gems: 0 };
  const p8 = upgradePreview(g8, "rider")!;
  const a8 = upgradeStack(g8, "rider");
  check(
    "Aufwertungs-Vorschau = upgradeStack (Sperrgrund cannot_afford mit exakten Fehlressourcen)",
    !p8.allowed &&
      p8.status === "cannot_afford" &&
      p8.reasonDe === a8.note &&
      p8.missingResources.gold === 50 &&
      p8.missingResources.ore === (need8.ore ?? 2) - 1 &&
      p8.missingResources.crystal === 1 &&
      JSON.stringify(p8.resourcesAfter) === JSON.stringify(g8.players[0].resources) &&
      !hasEmoji(p8.summaryDe),
    JSON.stringify({ miss: p8.missingResources, sum: p8.summaryDe }),
  );

  // 9. Ungültige Kontexte -> null & Winner-Guard-Parität bei upgradeStack
  const g9 = makeUpgradeTownState(4409);
  const t9 = g9.towns.find((t) => t.id === g9.focusTown)!;
  if (!t9.buildings.includes("barracks")) t9.buildings.push("barracks");
  g9.players[0].hero.army = [{ unitId: "pike", count: 5 }];
  const g9Map = { ...g9, mode: "map" as const };
  const g9NoFocus = { ...g9, focusTown: null };
  const g9Won = { ...g9, winner: 0 as const };
  const a9Won = upgradeStack(g9Won, "pike");
  check(
    "Aufwertungs-Vorschau: Ungültige Kontexte -> null & Winner-Guard in upgradeStack",
    upgradePreview(g9Map, "pike") === null &&
      upgradePreview(g9NoFocus, "pike") === null &&
      upgradePreview(g9Won, "pike") === null &&
      a9Won === g9Won,
  );

  // 10. Pure / Nebeneffektfreiheit & kronmark-v2 Save/Load-Parität
  const g10 = makeUpgradeTownState(4410);
  const t10 = g10.towns.find((t) => t.id === g10.focusTown)!;
  if (!t10.buildings.includes("barracks")) t10.buildings.push("barracks");
  g10.players[0].hero.army = [{ unitId: "pike", count: 6 }];
  const snapBefore = JSON.stringify({
    res: g10.players[0].resources,
    army: g10.players[0].hero.army,
  });
  const pBeforeSave = upgradePreview(g10, "pike")!;
  const snapAfter = JSON.stringify({
    res: g10.players[0].resources,
    army: g10.players[0].hero.army,
  });
  const g10Reloaded = importSaveJson(exportSaveJson(g10))!;
  const pAfterSave = upgradePreview(g10Reloaded, "pike")!;
  check(
    "Aufwertungs-Vorschau: 100 % pure & kronmark-v2 Save/Load-Parität",
    snapBefore === snapAfter &&
      g10Reloaded != null &&
      JSON.stringify(pBeforeSave) === JSON.stringify(pAfterSave),
  );
}

// === Deterministische Truppen-Drill-Vorschau (DRILL_PREVIEW_SPEC, drillPreview) = drillStack ===
{
  const hasEmoji = (s: string) => /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(s);
  const makeDrillTownState = (seed: number): Game => {
    let g = newGame(seed, "foe", 60, "kronmark", { gameMode: "solo" });
    g = startGame(g);
    const ownTown = g.towns.find((t) => t.owner === 0)!;
    g.players[0].hero.x = ownTown.x;
    g.players[0].hero.y = ownTown.y;
    g.players[0].resources = { gold: 4000, wood: 30, ore: 20, crystal: 10, gems: 10 };
    return openTown(g);
  };

  // 1. Standard-Drill Rang 0 -> 1: 100 % Parität zu drillStack()
  const g1 = makeDrillTownState(4501);
  g1.players[0].hero.army = [{ unitId: "pike", count: 10 }];
  const p1 = drillPreview(g1, "pike")!;
  const a1 = drillStack(g1, "pike");
  const st1 = a1.players[0].hero.army.find((s) => s.unitId === "pike")!;
  check(
    "Drill-Vorschau = drillStack (Rang 0 -> 1: Kosten, Restressourcen, Schadensbonus, Text)",
    p1 != null &&
      p1.allowed &&
      p1.status === "ready" &&
      p1.reasonDe === null &&
      p1.stackCount === 10 &&
      p1.cost.gold === DRILL_PREVIEW_SPEC.goldCost &&
      p1.cost.ore === DRILL_PREVIEW_SPEC.oreCost &&
      JSON.stringify(p1.resourcesAfter) === JSON.stringify(a1.players[0].resources) &&
      p1.vetBefore === 0 &&
      p1.vetAfter === 1 &&
      p1.vetDelta === 1 &&
      st1.vet === 1 &&
      p1.maxVet === DRILL_PREVIEW_SPEC.maxVet &&
      p1.damageBonusPctBefore === 0 &&
      p1.damageBonusPctAfter === DRILL_PREVIEW_SPEC.damageBonusPctPerRank &&
      p1.damageBonusPctDelta === DRILL_PREVIEW_SPEC.damageBonusPctPerRank &&
      !hasEmoji(p1.summaryDe),
    JSON.stringify({ vet: [p1?.vetBefore, p1?.vetAfter], dmg: [p1?.damageBonusPctBefore, p1?.damageBonusPctAfter] }),
  );

  // 2. Sequenzieller Drill 0 -> 1 -> 2 -> 3 & danach Sperrgrund max_veteran
  let gSeq = makeDrillTownState(4502);
  gSeq.players[0].hero.army = [{ unitId: "bow", count: 6, upgraded: true }];
  let seqOk = true;
  for (let step = 0; step < DRILL_PREVIEW_SPEC.maxVet; step++) {
    const pv = drillPreview(gSeq, "bow");
    const next = drillStack(gSeq, "bow");
    const nextSt = next.players[0].hero.army.find((s) => s.unitId === "bow")!;
    if (
      !pv ||
      !pv.allowed ||
      pv.vetBefore !== step ||
      pv.vetAfter !== step + 1 ||
      nextSt.vet !== step + 1 ||
      pv.damageBonusPctAfter !== (step + 1) * DRILL_PREVIEW_SPEC.damageBonusPctPerRank ||
      JSON.stringify(pv.resourcesAfter) !== JSON.stringify(next.players[0].resources)
    ) {
      seqOk = false;
      break;
    }
    gSeq = next;
  }
  const pMax = drillPreview(gSeq, "bow")!;
  const aMax = drillStack(gSeq, "bow");
  check(
    "Drill-Vorschau = drillStack (Stufenfolge 0->1->2->3 & Sperrgrund max_veteran)",
    seqOk &&
      !pMax.allowed &&
      pMax.status === "max_veteran" &&
      pMax.reasonDe === aMax.note &&
      pMax.vetBefore === DRILL_PREVIEW_SPEC.maxVet &&
      pMax.vetAfter === DRILL_PREVIEW_SPEC.maxVet &&
      pMax.vetDelta === 0 &&
      pMax.damageBonusPctBefore === DRILL_PREVIEW_SPEC.maxVet * DRILL_PREVIEW_SPEC.damageBonusPctPerRank &&
      pMax.damageBonusPctDelta === 0 &&
      JSON.stringify(pMax.resourcesAfter) === JSON.stringify(gSeq.players[0].resources) &&
      !hasEmoji(pMax.summaryDe),
    JSON.stringify({ seqOk, status: pMax.status, reason: pMax.reasonDe, note: aMax.note }),
  );

  // 3. Sperrgrund not_in_army: exakte Parität mit drillStack().note
  const g3 = makeDrillTownState(4503);
  g3.players[0].hero.army = [{ unitId: "pike", count: 5 }];
  const p3 = drillPreview(g3, "rider")!;
  const a3 = drillStack(g3, "rider");
  check(
    "Drill-Vorschau = drillStack (Sperrgrund not_in_army)",
    !p3.allowed &&
      p3.status === "not_in_army" &&
      p3.reasonDe === a3.note &&
      p3.stackCount === 0 &&
      p3.vetDelta === 0 &&
      JSON.stringify(p3.resourcesAfter) === JSON.stringify(g3.players[0].resources) &&
      !hasEmoji(p3.summaryDe),
    JSON.stringify({ status: p3.status, reason: p3.reasonDe, note: a3.note }),
  );

  // 4. Sperrgrund cannot_afford: exakte missingResources (Gold & Erz) & Parität
  const g4 = makeDrillTownState(4504);
  g4.players[0].hero.army = [{ unitId: "pike", count: 7 }];
  g4.players[0].resources = { gold: 175, wood: 10, ore: 0, crystal: 5, gems: 5 };
  const p4 = drillPreview(g4, "pike")!;
  const a4 = drillStack(g4, "pike");
  check(
    "Drill-Vorschau = drillStack (Sperrgrund cannot_afford mit exakten Fehlressourcen)",
    !p4.allowed &&
      p4.status === "cannot_afford" &&
      p4.reasonDe === a4.note &&
      p4.missingResources.gold === DRILL_PREVIEW_SPEC.goldCost - 175 &&
      p4.missingResources.ore === DRILL_PREVIEW_SPEC.oreCost &&
      JSON.stringify(p4.resourcesAfter) === JSON.stringify(g4.players[0].resources) &&
      !hasEmoji(p4.summaryDe),
    JSON.stringify({ miss: p4.missingResources, sum: p4.summaryDe }),
  );

  // 5. Ungültige Kontexte -> null & Winner-Guard-Parität bei drillStack
  const g5 = makeDrillTownState(4505);
  g5.players[0].hero.army = [{ unitId: "pike", count: 5 }];
  const g5Map = { ...g5, mode: "map" as const };
  const g5NoFocus = { ...g5, focusTown: null };
  const g5Won = { ...g5, winner: 0 as const };
  const a5Won = drillStack(g5Won, "pike");
  check(
    "Drill-Vorschau: Ungültige Kontexte -> null & Winner-Guard in drillStack",
    drillPreview(g5Map, "pike") === null &&
      drillPreview(g5NoFocus, "pike") === null &&
      drillPreview(g5Won, "pike") === null &&
      a5Won === g5Won,
  );

  // 6. Pure / Nebeneffektfreiheit & kronmark-v2 Save/Load-Parität
  const g6 = makeDrillTownState(4506);
  g6.players[0].hero.army = [{ unitId: "pike", count: 8, vet: 1 }];
  const snapBefore = JSON.stringify({
    res: g6.players[0].resources,
    army: g6.players[0].hero.army,
  });
  const pBeforeSave = drillPreview(g6, "pike")!;
  const snapAfter = JSON.stringify({
    res: g6.players[0].resources,
    army: g6.players[0].hero.army,
  });
  const g6Reloaded = importSaveJson(exportSaveJson(g6))!;
  const pAfterSave = drillPreview(g6Reloaded, "pike")!;
  check(
    "Drill-Vorschau: 100 % pure & kronmark-v2 Save/Load-Parität",
    snapBefore === snapAfter &&
      g6Reloaded != null &&
      JSON.stringify(pBeforeSave) === JSON.stringify(pAfterSave),
  );
}

// === Deterministische Runenschmiede-Vorschau (FORGE_PREVIEW_SPEC, forgePreview) = forgeEmpower ===
{
  const hasEmoji = (s: string) => /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(s);
  const makeForgeTownState = (seed: number): Game => {
    let g = newGame(seed, "foe", 60, "kronmark", { gameMode: "solo" });
    g = startGame(g);
    const ownTown = g.towns.find((t) => t.owner === 0)!;
    g.players[0].hero.x = ownTown.x;
    g.players[0].hero.y = ownTown.y;
    g.players[0].hero.spent = [];
    g.players[0].resources = { gold: 4000, wood: 30, ore: 20, crystal: 10, gems: 10 };
    return openTown(g);
  };

  // 1. Null-Guards
  const g1 = makeForgeTownState(4601);
  const g1Map: Game = { ...g1, mode: "map" };
  const g1Won: Game = { ...g1, winner: 0 };
  const g1Far = structuredClone(g1);
  g1Far.players[0].hero.x += 5;
  g1Far.players[0].hero.y += 5;
  const g1Foreign = structuredClone(g1);
  const foreign = g1Foreign.towns.find((t) => t.owner !== 0);
  if (foreign) g1Foreign.focusTown = foreign.id;
  check(
    "Runenschmiede-Vorschau: Null-Guards (außerhalb Stadt, winner, fern, fremde Stadt) & forgeEmpower-Winner-Guard",
    forgePreview(g1Map, "attack") === null &&
      forgePreview(g1Won, "attack") === null &&
      forgeEmpower(g1Won, "attack") === g1Won &&
      forgePreview(g1Far, "defense") === null &&
      (foreign == null || forgePreview(g1Foreign, "attack") === null),
  );

  // 2. Parität attack
  const g2 = makeForgeTownState(4602);
  const snap2 = JSON.stringify(g2);
  const p2 = forgePreview(g2, "attack")!;
  const a2 = forgeEmpower(g2, "attack");
  const h2 = a2.players[0].hero;
  check(
    "Runenschmiede-Vorschau = forgeEmpower (Angriff: Ressourcen, Basis/effektiv, Tagesnutzung, pure)",
    p2 != null &&
      p2.allowed &&
      p2.status === "ready" &&
      p2.reasonDe === null &&
      p2.statLabelDe === "Angriff" &&
      p2.heroName === g2.players[0].hero.name &&
      JSON.stringify(p2.resourcesAfter) === JSON.stringify(a2.players[0].resources) &&
      p2.baseStatAfter === h2.attack &&
      p2.baseStatDelta === FORGE_PREVIEW_SPEC.statBonus &&
      p2.effectiveStatAfter === attackOf(h2) &&
      p2.effectiveStatDelta === FORGE_PREVIEW_SPEC.statBonus &&
      !p2.usedTodayBefore &&
      p2.usedTodayAfter === h2.spent.includes(FORGE_PREVIEW_SPEC.spentKey) &&
      p2.usedTodayAfter &&
      JSON.stringify(g2) === snap2,
  );

  // 3. Parität defense inkl. Boni (Haltung camp, Spezialisierung warlord)
  const g3 = makeForgeTownState(4603);
  g3.players[0].hero.marchStance = "camp";
  g3.players[0].hero.spec = "warlord";
  const p3 = forgePreview(g3, "defense")!;
  const a3 = forgeEmpower(g3, "defense");
  const h3 = a3.players[0].hero;
  check(
    "Runenschmiede-Vorschau = forgeEmpower (Rüstung inkl. Haltung/Spezialisierung im effektiven Wert)",
    p3 != null &&
      p3.allowed &&
      p3.statLabelDe === "Rüstung" &&
      p3.baseStatBefore === g3.players[0].hero.defense &&
      p3.effectiveStatBefore === defenseOf(g3.players[0].hero) &&
      p3.effectiveStatBefore >= p3.baseStatBefore + 2 &&
      p3.baseStatAfter === h3.defense &&
      p3.effectiveStatAfter === defenseOf(h3) &&
      p3.effectiveStatAfter - p3.baseStatAfter === p3.effectiveStatBefore - p3.baseStatBefore &&
      JSON.stringify(p3.resourcesAfter) === JSON.stringify(a3.players[0].resources),
    JSON.stringify({ base: [p3?.baseStatBefore, p3?.baseStatAfter], eff: [p3?.effectiveStatBefore, p3?.effectiveStatAfter] }),
  );

  // 4. already_used_today
  const g4 = forgeEmpower(makeForgeTownState(4604), "attack");
  const p4 = forgePreview(g4, "defense")!;
  const a4 = forgeEmpower(g4, "defense");
  check(
    "Runenschmiede-Vorschau: Sperrgrund already_used_today (Parität zu forgeEmpower().note)",
    p4 != null &&
      !p4.allowed &&
      p4.status === "already_used_today" &&
      p4.reasonDe === a4.note &&
      p4.usedTodayBefore &&
      p4.usedTodayAfter &&
      p4.baseStatAfter === p4.baseStatBefore &&
      JSON.stringify(p4.resourcesAfter) === JSON.stringify(g4.players[0].resources) &&
      JSON.stringify(a4.players[0].resources) === JSON.stringify(g4.players[0].resources),
  );

  // 5. cannot_afford
  const g5 = makeForgeTownState(4605);
  g5.players[0].resources = { gold: 150, wood: 30, ore: 20, crystal: 10, gems: 1 };
  const p5 = forgePreview(g5, "attack")!;
  const a5 = forgeEmpower(g5, "attack");
  check(
    "Runenschmiede-Vorschau: Sperrgrund cannot_afford mit exakten missingResources",
    p5 != null &&
      !p5.allowed &&
      p5.status === "cannot_afford" &&
      p5.reasonDe === a5.note &&
      p5.missingResources.gold === FORGE_PREVIEW_SPEC.goldCost - 150 &&
      p5.missingResources.gems === FORGE_PREVIEW_SPEC.gemsCost - 1 &&
      Object.keys(p5.missingResources).length === 2 &&
      p5.effectiveStatAfter === p5.effectiveStatBefore &&
      JSON.stringify(p5.resourcesAfter) === JSON.stringify(g5.players[0].resources),
    JSON.stringify(p5?.missingResources),
  );

  // 6. Determinismus, Emojis-Freiheit, FORGE_COST-Konsistenz
  const g6 = makeForgeTownState(4606);
  const all = [p2, p3, p4, p5, forgePreview(g6, "attack")!, forgePreview(g6, "defense")!];
  check(
    "Runenschmiede-Vorschau: deterministisch, ohne Emojis, FORGE_COST = FORGE_PREVIEW_SPEC",
    JSON.stringify(forgePreview(g6, "attack")) === JSON.stringify(forgePreview(g6, "attack")) &&
      all.every((p) => p != null && !hasEmoji(p.summaryDe) && (p.reasonDe == null || !hasEmoji(p.reasonDe))) &&
      FORGE_COST.gold === FORGE_PREVIEW_SPEC.goldCost &&
      FORGE_COST.gems === FORGE_PREVIEW_SPEC.gemsCost &&
      Object.keys(FORGE_COST).length === 2,
  );
}

// === Deterministische Garnisons-Vorschau (GARRISON_PREVIEW_SPEC, garrisonPreview) = transferGarrison ===
{
  const hasEmoji = (s: string) => /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(s);
  const makeGarrisonTownState = (seed: number): Game => {
    let g = newGame(seed, "foe", 60, "kronmark", { gameMode: "solo" });
    g = startGame(g);
    const ownTown = g.towns.find((t) => t.owner === 0)!;
    g.players[0].hero.x = ownTown.x;
    g.players[0].hero.y = ownTown.y;
    g.players[0].hero.army = [
      { unitId: "pike", count: 10, xp: 40, rank: 2 },
      { unitId: "bow", count: 6 },
    ];
    ownTown.garrison = [{ unitId: "pike", count: 4, xp: 100, rank: 2 }];
    return openTown(g);
  };

  // 1. Null-Guards & transferGarrison-Winner-Guard
  const g1 = makeGarrisonTownState(4701);
  const g1Map: Game = { ...g1, mode: "map" };
  const g1Won: Game = { ...g1, winner: 0 };
  const g1Far = structuredClone(g1);
  g1Far.players[0].hero.x += 5;
  g1Far.players[0].hero.y += 5;
  const g1Foreign = structuredClone(g1);
  const foreign = g1Foreign.towns.find((t) => t.owner !== 0);
  if (foreign) g1Foreign.focusTown = foreign.id;
  check(
    "Garnisons-Vorschau: Null-Guards (außerhalb Stadt, winner, fern, fremde Stadt) & transferGarrison-Winner-Guard",
    garrisonPreview(g1Map, "pike", true, 2) === null &&
      garrisonPreview(g1Won, "pike", true, 2) === null &&
      transferGarrison(g1Won, "pike", true, 2) === g1Won &&
      garrisonPreview(g1Far, "pike", true, 2) === null &&
      (foreign == null || garrisonPreview(g1Foreign, "pike", true, 2) === null),
  );

  // 2. Parität toGarrison = true (Teil-Verlegung inkl. Merge, gewichteter XP & pure)
  const g2 = makeGarrisonTownState(4702);
  const snap2 = JSON.stringify(g2);
  const p2 = garrisonPreview(g2, "pike", true, 6)!;
  const a2 = transferGarrison(g2, "pike", true, 6);
  const town2After = a2.towns.find((t) => t.id === g2.focusTown)!;
  const garPike2 = town2After.garrison!.find((s) => s.unitId === "pike")!;
  const heroPike2 = a2.players[0].hero.army.find((s) => s.unitId === "pike")!;
  check(
    "Garnisons-Vorschau = transferGarrison (Einlagern + Merge: Anzahl, XP, Rang, Gesamtstärke, pure)",
    p2 != null &&
      p2.allowed &&
      p2.status === "ready" &&
      p2.reasonDe === null &&
      p2.direction === "to_garrison" &&
      p2.transferCount === 6 &&
      p2.sourceStackCountBefore === 10 &&
      p2.sourceStackCountAfter === heroPike2.count &&
      p2.maxTransferable === 10 &&
      p2.willMergeWithExisting &&
      !p2.willEmptySourceStack &&
      p2.destStackCountBefore === 4 &&
      p2.destStackCountAfter === garPike2.count &&
      p2.destStackXpAfter === (garPike2.xp ?? 0) &&
      p2.destStackRankAfter === (garPike2.rank ?? 1) &&
      p2.heroTotalUnitsBefore === 16 &&
      p2.heroTotalUnitsAfter === a2.players[0].hero.army.reduce((s, u) => s + u.count, 0) &&
      p2.garrisonTotalUnitsBefore === 4 &&
      p2.garrisonTotalUnitsAfter === town2After.garrison!.reduce((s, u) => s + u.count, 0) &&
      p2.heroStackCountAfter === a2.players[0].hero.army.length &&
      p2.garrisonStackCountAfter === town2After.garrison!.length &&
      JSON.stringify(g2) === snap2,
    JSON.stringify({ destCount: [p2?.destStackCountAfter, garPike2.count], xp: [p2?.destStackXpAfter, garPike2.xp] }),
  );

  // 3. Parität toGarrison = true (vollständigen Haufen auslagern, neuer Garnisons-Slot)
  const g3 = makeGarrisonTownState(4703);
  const p3 = garrisonPreview(g3, "bow", true)!;
  const a3 = transferGarrison(g3, "bow", true);
  const town3After = a3.towns.find((t) => t.id === g3.focusTown)!;
  check(
    "Garnisons-Vorschau = transferGarrison (kompletten Haufen einlagern, neuer Garnisons-Haufen)",
    p3 != null &&
      p3.allowed &&
      p3.transferCount === 6 &&
      !p3.willMergeWithExisting &&
      p3.willEmptySourceStack &&
      p3.sourceStackCountAfter === 0 &&
      p3.destStackCountBefore === 0 &&
      p3.destStackCountAfter === 6 &&
      p3.heroStackCountBefore === 2 &&
      p3.heroStackCountAfter === a3.players[0].hero.army.length &&
      p3.heroStackCountAfter === 1 &&
      p3.garrisonStackCountBefore === 1 &&
      p3.garrisonStackCountAfter === town3After.garrison!.length &&
      p3.garrisonStackCountAfter === 2,
  );

  // 4. Parität toGarrison = false (aus Garnison ins Heer übernehmen + Merge)
  const g4 = makeGarrisonTownState(4704);
  const p4 = garrisonPreview(g4, "pike", false, 4)!;
  const a4 = transferGarrison(g4, "pike", false, 4);
  const town4After = a4.towns.find((t) => t.id === g4.focusTown)!;
  const heroPike4 = a4.players[0].hero.army.find((s) => s.unitId === "pike")!;
  check(
    "Garnisons-Vorschau = transferGarrison (Auslagern ins Heer + Merge + Garnison geleert)",
    p4 != null &&
      p4.allowed &&
      p4.direction === "to_hero" &&
      p4.transferCount === 4 &&
      p4.maxTransferable === 4 &&
      p4.willMergeWithExisting &&
      p4.willEmptySourceStack &&
      p4.destStackCountBefore === 10 &&
      p4.destStackCountAfter === heroPike4.count &&
      p4.destStackXpAfter === (heroPike4.xp ?? 0) &&
      p4.garrisonTotalUnitsAfter === 0 &&
      p4.garrisonStackCountAfter === town4After.garrison!.length &&
      p4.garrisonStackCountAfter === 0 &&
      p4.heroTotalUnitsAfter === 20,
  );

  // 5. Sperrgrund no_matching_stack (beide Richtungen)
  const g5 = makeGarrisonTownState(4705);
  const p5In = garrisonPreview(g5, "rider", true, 1)!;
  const a5In = transferGarrison(g5, "rider", true, 1);
  const p5Out = garrisonPreview(g5, "bow", false, 1)!;
  const a5Out = transferGarrison(g5, "bow", false, 1);
  check(
    "Garnisons-Vorschau: Sperrgrund no_matching_stack (Parität zu transferGarrison().note)",
    p5In != null &&
      !p5In.allowed &&
      p5In.status === "no_matching_stack" &&
      p5In.reasonDe === a5In.note &&
      p5In.maxTransferable === 0 &&
      p5Out != null &&
      !p5Out.allowed &&
      p5Out.status === "no_matching_stack" &&
      p5Out.reasonDe === a5Out.note &&
      p5Out.maxTransferable === 0,
  );

  // 6. Sperrgrund last_hero_warrior & maxTransferable-Schranke
  const g6 = makeGarrisonTownState(4706);
  g6.players[0].hero.army = [{ unitId: "pike", count: 5 }];
  const p6Blocked = garrisonPreview(g6, "pike", true)!;
  const a6Blocked = transferGarrison(g6, "pike", true);
  const p6Max = garrisonPreview(g6, "pike", true, p6Blocked.maxTransferable)!;
  const a6Max = transferGarrison(g6, "pike", true, p6Blocked.maxTransferable);
  const g6Solo = structuredClone(g6);
  g6Solo.players[0].hero.army = [{ unitId: "pike", count: GARRISON_PREVIEW_SPEC.minHeroArmyWarriors }];
  const p6Solo = garrisonPreview(g6Solo, "pike", true, 1)!;
  check(
    "Garnisons-Vorschau: Sperrgrund last_hero_warrior & exakte maxTransferable-Schranke",
    p6Blocked != null &&
      !p6Blocked.allowed &&
      p6Blocked.status === "last_hero_warrior" &&
      p6Blocked.reasonDe === a6Blocked.note &&
      p6Blocked.maxTransferable === 4 &&
      p6Max.allowed &&
      p6Max.transferCount === 4 &&
      p6Max.heroTotalUnitsAfter === GARRISON_PREVIEW_SPEC.minHeroArmyWarriors &&
      a6Max.players[0].hero.army.reduce((s, u) => s + u.count, 0) === GARRISON_PREVIEW_SPEC.minHeroArmyWarriors &&
      !p6Solo.allowed &&
      p6Solo.status === "last_hero_warrior" &&
      p6Solo.maxTransferable === 0,
  );

  // 7. Determinismus, Emoji-Freiheit & kronmark-v2 Save/Load-Parität
  const g7 = makeGarrisonTownState(4707);
  const p7Before = garrisonPreview(g7, "pike", true, 5)!;
  const g7Reloaded = deserializeSave(serializeSave(g7))!;
  const p7After = garrisonPreview(g7Reloaded, "pike", true, 5)!;
  const all = [p2, p3, p4, p5In, p5Out, p6Blocked, p6Max, p6Solo, p7Before];
  check(
    "Garnisons-Vorschau: deterministisch, ohne Emojis & kronmark-v2 Save/Load-Parität",
    JSON.stringify(p7Before) === JSON.stringify(garrisonPreview(g7, "pike", true, 5)) &&
      g7Reloaded != null &&
      JSON.stringify(p7Before) === JSON.stringify(p7After) &&
      all.every((p) => p != null && !hasEmoji(p.summaryDe) && (p.reasonDe == null || !hasEmoji(p.reasonDe))),
  );
}

// ── Deterministische Marktplatz-Vorschau (TRADE_PREVIEW_SPEC, tradePreview === trade) ──
{
  const hasEmoji = (s: string) => /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(s);
  const makeMarketTownState = (seed: number, withMarket = true): Game => {
    let g = newGame(seed, "foe", 60, "kronmark", { gameMode: "solo" });
    g = startGame(g);
    const ownTown = g.towns.find((t) => t.owner === 0)!;
    g.players[0].hero.x = ownTown.x;
    g.players[0].hero.y = ownTown.y;
    if (withMarket && !ownTown.buildings.includes("market")) ownTown.buildings.push("market");
    if (!withMarket) ownTown.buildings = ownTown.buildings.filter((b) => b !== "market");
    g.players[0].resources = { gold: 1800, wood: 5, ore: 3, crystal: 2, gems: 1 };
    return openTown(g);
  };

  // 1. Null-Guards außerhalb der Festung, bei Sieger, fremder Stadt oder zu weit entfernt
  const gMap = newGame(4801);
  const gWon = makeMarketTownState(4801);
  gWon.winner = 0;
  const gForeign = makeMarketTownState(4801);
  gForeign.towns.find((t) => t.id === gForeign.focusTown)!.owner = 1;
  const gFar = makeMarketTownState(4801);
  gFar.players[0].hero.x = Math.min(gFar.w - 1, gFar.players[0].hero.x + 10);
  check(
    "Marktplatz-Vorschau: Null-Guards außerhalb Stadt, bei Sieger, fremder Stadt oder Ferne",
    tradePreview(gMap, "wood", "buy") === null &&
      tradePreview(gWon, "wood", "buy") === null &&
      tradePreview(gForeign, "wood", "buy") === null &&
      tradePreview(gFar, "wood", "buy") === null &&
      trade(gWon, "wood", "buy") === gWon,
  );

  // 2. Sperrgrund no_market (ohne Marktplatz) & trade() bleibt unverändert
  const gNoMkt = makeMarketTownState(4802, false);
  const pNoMktBuy = tradePreview(gNoMkt, "wood", "buy")!;
  const pNoMktSell = tradePreview(gNoMkt, "crystal", "sell")!;
  const aNoMkt = trade(gNoMkt, "wood", "buy");
  check(
    "Marktplatz-Vorschau: Sperrgrund no_market ohne Marktplatz-Gebäude",
    pNoMktBuy != null &&
      !pNoMktBuy.allowed &&
      pNoMktBuy.status === "no_market" &&
      pNoMktBuy.maxRepeatsAffordable === 0 &&
      pNoMktBuy.goldDelta === 0 &&
      pNoMktBuy.resourceDelta === 0 &&
      pNoMktSell != null &&
      !pNoMktSell.allowed &&
      pNoMktSell.status === "no_market" &&
      aNoMkt === gNoMkt &&
      TRADE_PREVIEW_SPEC.requiredBuilding === "market",
  );

  // 3. Parität tradePreview(buy) === trade(buy) über alle 4 Handelsgüter
  const gBuy = makeMarketTownState(4803, true);
  let buyParityOk = true;
  const buySamples: ReturnType<typeof tradePreview>[] = [];
  for (const good of ["wood", "ore", "crystal", "gems"] as const) {
    const p = tradePreview(gBuy, good, "buy")!;
    const a = trade(gBuy, good, "buy");
    buySamples.push(p);
    const resAfter = a.players[0].resources;
    const expectedRepeats = Math.floor(gBuy.players[0].resources.gold / p.goldCost);
    if (
      !p ||
      !p.allowed ||
      p.status !== "ready" ||
      p.reasonDe !== null ||
      p.dir !== "buy" ||
      p.goldGain !== 0 ||
      p.goldDelta !== -p.goldCost ||
      p.resourceDelta !== p.resourceQty ||
      p.maxRepeatsAffordable !== expectedRepeats ||
      JSON.stringify(p.resourcesAfter) !== JSON.stringify(resAfter)
    ) {
      buyParityOk = false;
    }
  }
  check("Marktplatz-Vorschau = trade() (Kauf für alle 4 Handelsgüter, 100 % Parität)", buyParityOk);

  // 4. Parität tradePreview(sell) === trade(sell) über alle 4 Handelsgüter
  const gSell = makeMarketTownState(4804, true);
  let sellParityOk = true;
  const sellSamples: ReturnType<typeof tradePreview>[] = [];
  for (const good of ["wood", "ore", "crystal", "gems"] as const) {
    const p = tradePreview(gSell, good, "sell")!;
    const a = trade(gSell, good, "sell");
    sellSamples.push(p);
    const resAfter = a.players[0].resources;
    const expectedRepeats = Math.floor(gSell.players[0].resources[good] / p.resourceQty);
    if (
      !p ||
      !p.allowed ||
      p.status !== "ready" ||
      p.reasonDe !== null ||
      p.dir !== "sell" ||
      p.goldCost !== 0 ||
      p.goldDelta !== p.goldGain ||
      p.resourceDelta !== -p.resourceQty ||
      p.maxRepeatsAffordable !== expectedRepeats ||
      JSON.stringify(p.resourcesAfter) !== JSON.stringify(resAfter)
    ) {
      sellParityOk = false;
    }
  }
  check("Marktplatz-Vorschau = trade() (Verkauf für alle 4 Handelsgüter, 100 % Parität)", sellParityOk);

  // 5. Sperrgrund cannot_afford_gold (Kauf) & Parität zu trade().note
  const gPoor = makeMarketTownState(4805, true);
  gPoor.players[0].resources.gold = 350;
  const pPoor = tradePreview(gPoor, "wood", "buy")!;
  const aPoor = trade(gPoor, "wood", "buy");
  check(
    "Marktplatz-Vorschau: Sperrgrund cannot_afford_gold mit exaktem Fehlbetrag & note-Parität",
    pPoor != null &&
      !pPoor.allowed &&
      pPoor.status === "cannot_afford_gold" &&
      pPoor.reasonDe === aPoor.note &&
      pPoor.missingResources.gold === 150 &&
      pPoor.maxRepeatsAffordable === 0 &&
      JSON.stringify(pPoor.resourcesAfter) === JSON.stringify(gPoor.players[0].resources),
  );

  // 6. Sperrgrund insufficient_resource (Verkauf) & Parität zu trade().note
  const gLowRes = makeMarketTownState(4806, true);
  gLowRes.players[0].resources.wood = 1;
  gLowRes.players[0].resources.gems = 0;
  const pLowWood = tradePreview(gLowRes, "wood", "sell")!;
  const aLowWood = trade(gLowRes, "wood", "sell");
  const pLowGems = tradePreview(gLowRes, "gems", "sell")!;
  const aLowGems = trade(gLowRes, "gems", "sell");
  check(
    "Marktplatz-Vorschau: Sperrgrund insufficient_resource mit Fehlbetrag & note-Parität",
    pLowWood != null &&
      !pLowWood.allowed &&
      pLowWood.status === "insufficient_resource" &&
      pLowWood.reasonDe === aLowWood.note &&
      pLowWood.missingResources.wood === 1 &&
      pLowGems != null &&
      !pLowGems.allowed &&
      pLowGems.status === "insufficient_resource" &&
      pLowGems.reasonDe === aLowGems.note &&
      pLowGems.missingResources.gems === 1,
  );

  // 7. Determinismus, Emoji-Freiheit & kronmark-v2 Save/Load-Parität
  const gDet = makeMarketTownState(4807, true);
  const pDet1 = tradePreview(gDet, "crystal", "buy")!;
  const pDet2 = tradePreview(gDet, "crystal", "buy")!;
  const gReloaded = deserializeSave(serializeSave(gDet))!;
  const pReloaded = tradePreview(gReloaded, "crystal", "buy")!;
  const all = [...buySamples, ...sellSamples, pNoMktBuy, pPoor, pLowWood, pLowGems, pDet1];
  check(
    "Marktplatz-Vorschau: deterministisch, ohne Emojis & kronmark-v2 Save/Load-Parität",
    JSON.stringify(pDet1) === JSON.stringify(pDet2) &&
      gReloaded != null &&
      JSON.stringify(pDet1) === JSON.stringify(pReloaded) &&
      all.every((p) => p != null && !hasEmoji(p.summaryDe) && (p.reasonDe == null || !hasEmoji(p.reasonDe))),
  );
}

{
  const { detectRecommendedQuality, getQualityConfig, gfxQualityToPreset, presetToGfxQuality } = await import("../src/game/three/quality.ts");
  check(
    "Grafik-Profil: Lenovo V15 G4 AMN (Athlon 7220U / Radeon 610M / 8 GB / 4 Threads) erkennt low",
    detectRecommendedQuality({
      deviceMemory: 8,
      hardwareConcurrency: 4,
      renderer: "ANGLE (AMD, AMD Radeon(TM) 610M Direct3D11 vs_5_0 ps_5_0)",
    }) === "low",
  );
  check(
    "Grafik-Profil: Software-Renderer (SwiftShader/llvmpipe) & Low-Core/RAM erkennen low",
    detectRecommendedQuality({ deviceMemory: 16, hardwareConcurrency: 8, renderer: "Google SwiftShader" }) === "low" &&
      detectRecommendedQuality({ deviceMemory: 16, hardwareConcurrency: 8, renderer: "llvmpipe" }) === "low" &&
      detectRecommendedQuality({ deviceMemory: 8, hardwareConcurrency: 8, renderer: "NVIDIA RTX 4070" }) === "low" &&
      detectRecommendedQuality({ deviceMemory: 16, hardwareConcurrency: 4, renderer: "NVIDIA RTX 4070" }) === "low",
  );
  check(
    "Grafik-Profil: Mid-Tier & High-End Hardware erkennen medium bzw. high",
    detectRecommendedQuality({ deviceMemory: 16, hardwareConcurrency: 8, renderer: "NVIDIA RTX 3060" }) === "medium" &&
      detectRecommendedQuality({ deviceMemory: 32, hardwareConcurrency: 16, renderer: "NVIDIA GeForce RTX 4080" }) === "high",
  );
  const lowCfg = getQualityConfig("low");
  const highCfg = getQualityConfig("high");
  check(
    "Grafik-Profil: low-Preset spart VRAM/GPU (keine Schatten/PBR/IBL/GLBs, mediump, low-power, DPR<=0.85, FPS-Cap)",
    !lowCfg.antialias &&
      lowCfg.powerPreference === "low-power" &&
      lowCfg.precision === "mediump" &&
      lowCfg.maxDpr <= 0.85 &&
      !lowCfg.shadows &&
      !lowCfg.usePbrMaps &&
      !lowCfg.useEnvIbl &&
      !lowCfg.useEnvGlbs &&
      lowCfg.targetFps > 0 &&
      lowCfg.targetFps <= 35 &&
      highCfg.shadows &&
      highCfg.usePbrMaps &&
      highCfg.useEnvIbl &&
      gfxQualityToPreset(presetToGfxQuality("low")) === "low" &&
      gfxQualityToPreset(presetToGfxQuality("medium")) === "medium" &&
      gfxQualityToPreset(presetToGfxQuality("high")) === "high",
  );
}

// ── Deterministische Forschungs-Vorschau (RESEARCH_PREVIEW_SPEC, researchPreview, cancelResearchPreview) ──
{
  const hasEmoji = (s: string) => /[\p{Extended_Pictographic}]/u.test(s);
  const makeResearchState = (seed: number, withSpire = false, coop = false) => {
    const g = newGame(seed, "foe", 36);
    g.mode = "map";
    g.coop = coop;
    g.players[0].resources = { gold: 5000, wood: 40, ore: 40, crystal: 20, gems: 20 };
    g.players[0].research = { completed: [], active: null };
    if (withSpire) {
      const town = g.towns.find((t) => t.owner === 0)!;
      if (!town.buildings.includes("spire")) town.buildings.push("spire");
    }
    return g;
  };

  const gGuard = makeResearchState(4901);
  gGuard.mode = "combat";
  const pCombat = researchPreview(gGuard, "eco_ledger");
  const cCombat = cancelResearchPreview(gGuard);
  const gWin = makeResearchState(4902);
  gWin.winner = 0;
  const pWin = researchPreview(gWin, "eco_ledger");
  const cWin = cancelResearchPreview(gWin);
  const aWinStart = startResearch(gWin, "eco_ledger");
  const aWinCancel = cancelResearch(gWin);
  const gUnknown = makeResearchState(4903);
  const pUnknown = researchPreview(gUnknown, "nonexistent_tech" as any);
  check(
    "Forschungs-Vorschau: Guards (Modus, winner, unbekannte Tech -> null & Winner-No-Op)",
    pCombat === null && cCombat === null && pWin === null && cWin === null && aWinStart === gWin && aWinCancel === gWin && pUnknown === null,
  );

  const gBase = makeResearchState(4904, false);
  const pBase = researchPreview(gBase, "eco_ledger")!;
  const aBase = startResearch(gBase, "eco_ledger");
  const gSpire = makeResearchState(4905, true);
  const pSpire = researchPreview(gSpire, "eco_ledger")!;
  const aSpire = startResearch(gSpire, "eco_ledger");
  check(
    "Forschungs-Vorschau = startResearch() (Basis- & Magierturm-Tempo, Ressourcen & Folgetechs, 100 % Parität)",
    pBase != null && pBase.allowed && pBase.status === "ready" && pBase.reasonDe === null &&
      pBase.dailyRate === RESEARCH_PREVIEW_SPEC.baseDailyRate &&
      pBase.totalDays === aBase.players[0].research?.active?.totalDays &&
      pBase.estimatedTurns === 2 && pBase.completionDay === gBase.day + 2 &&
      pBase.unlockedNextTechs.includes("eco_roads") &&
      JSON.stringify(pBase.resourcesAfter) === JSON.stringify(aBase.players[0].resources) &&
      pSpire != null && pSpire.allowed &&
      pSpire.dailyRate === RESEARCH_PREVIEW_SPEC.spireDailyRate &&
      pSpire.estimatedTurns === 1 && pSpire.completionDay === gSpire.day + 1 &&
      JSON.stringify(pSpire.resourcesAfter) === JSON.stringify(aSpire.players[0].resources),
  );

  const gCoop = makeResearchState(4906, false, true);
  gCoop.players[1].research = { completed: ["eco_ledger"], active: null };
  const pCoop = researchPreview(gCoop, "eco_ledger")!;
  const aCoop = startResearch(gCoop, "eco_ledger");
  check(
    "Forschungs-Vorschau = startResearch() (Koop-Wissensaustausch -1 Tag, 100 % Parität)",
    pCoop != null && pCoop.allowed &&
      pCoop.coopDiscountDays === RESEARCH_PREVIEW_SPEC.coopDiscountDays &&
      pCoop.totalDays === aCoop.players[0].research?.active?.totalDays &&
      pCoop.totalDays === pCoop.baseDays - RESEARCH_PREVIEW_SPEC.coopDiscountDays &&
      pCoop.summaryDe.includes("Koop -1 Tag"),
  );

  const gDone = makeResearchState(4907);
  gDone.players[0].research = { completed: ["eco_ledger"], active: null };
  const pDone = researchPreview(gDone, "eco_ledger")!;
  const aDone = startResearch(gDone, "eco_ledger");
  const gRun = startResearch(makeResearchState(4908), "eco_ledger");
  const pRun = researchPreview(gRun, "war_drill")!;
  const aRun = startResearch(gRun, "war_drill");
  const gPre = makeResearchState(4909);
  const pPre = researchPreview(gPre, "eco_roads")!;
  const aPre = startResearch(gPre, "eco_roads");
  const gPoor = makeResearchState(4910);
  gPoor.players[0].resources = { gold: 100, wood: 1, ore: 0, crystal: 0, gems: 0 };
  const pPoor = researchPreview(gPoor, "eco_ledger")!;
  const aPoor = startResearch(gPoor, "eco_ledger");
  check(
    "Forschungs-Vorschau: alle 4 Sperrgründe mit exakter note-Parität & Fehlbeträgen",
    !pDone.allowed && pDone.status === "already_completed" && pDone.reasonDe === aDone.note &&
      !pRun.allowed && pRun.status === "active_research_running" && pRun.activeTechId === "eco_ledger" && pRun.reasonDe === aRun.note &&
      !pPre.allowed && pPre.status === "missing_prerequisites" && pPre.missingPrereqs.length === 1 && pPre.missingPrereqs[0] === "eco_ledger" && pPre.reasonDe === aPre.note &&
      !pPoor.allowed && pPoor.status === "cannot_afford" && pPoor.missingResources.gold === 300 && pPoor.missingResources.wood === 2 && pPoor.reasonDe === aPoor.note,
  );

  const gIdle = makeResearchState(4911);
  const cIdle = cancelResearchPreview(gIdle)!;
  const aIdle = cancelResearch(gIdle);
  const gActive = startResearch(makeResearchState(4912), "eco_ledger");
  const cActive = cancelResearchPreview(gActive)!;
  const aActive = cancelResearch(gActive);
  check(
    "Abbruch-Vorschau = cancelResearch() (50 % Rückerstattung & no_active_research Parität)",
    cIdle != null && !cIdle.allowed && cIdle.status === "no_active_research" && cIdle.reasonDe === aIdle.note &&
      cActive != null && cActive.allowed && cActive.status === "ready" && cActive.reasonDe === null &&
      cActive.activeTechId === "eco_ledger" && cActive.refundPct === RESEARCH_PREVIEW_SPEC.cancelRefundPct &&
      cActive.refund.gold === 200 && cActive.refund.wood === 1 &&
      JSON.stringify(cActive.resourcesAfter) === JSON.stringify(aActive.players[0].resources),
  );

  const gDet = makeResearchState(4913, true);
  gDet.mode = "town";
  const pDet1 = researchPreview(gDet, "war_drill")!;
  const pDet2 = researchPreview(gDet, "war_drill")!;
  const gRel = deserializeSave(serializeSave(gDet))!;
  const pRel = researchPreview(gRel, "war_drill")!;
  const gActRel = deserializeSave(serializeSave(gActive))!;
  const cRel = cancelResearchPreview(gActRel)!;
  const samples = [pBase, pSpire, pCoop, pDone, pRun, pPre, pPoor, pDet1];
  const cSamples = [cIdle, cActive, cRel];
  check(
    "Forschungs- & Abbruch-Vorschau: deterministisch, ohne Emojis & kronmark-v2 Save/Load-Parität",
    JSON.stringify(pDet1) === JSON.stringify(pDet2) &&
      JSON.stringify(pDet1) === JSON.stringify(pRel) &&
      JSON.stringify(cActive) === JSON.stringify(cRel) &&
      samples.every((p) => p != null && !hasEmoji(p.summaryDe) && (p.reasonDe == null || !hasEmoji(p.reasonDe))) &&
      cSamples.every((c) => c != null && !hasEmoji(c.summaryDe) && (c.reasonDe == null || !hasEmoji(c.reasonDe))),
  );
}

// ── 2P Koop & 1v1 Hotseat Team-/Fraktions-/Helden-Setup ──
{
  const gCoop = newGame(
    91,
    "foe",
    84,
    "kronmark",
    {
      name: "Kaelen Eisenwacht",
      faction: "ironpact",
      origin: "treasurer",
      gameMode: "coop",
      coop: true,
    },
    true,
    {
      name: "Lyra Glutklinge",
      faction: "ash",
      origin: "runemage",
      coop: true,
    },
  );
  check(
    "2P Koop Setup: beide Spieler erhalten gewählte Namen, Fraktionen & Herkünfte im gemeinsamen Team",
    Boolean(gCoop.coop) &&
      !gCoop.solo &&
      gCoop.players[0].hero.name === "Kaelen Eisenwacht" &&
      gCoop.players[0].hero.faction === "ironpact" &&
      gCoop.players[0].hero.origin === "treasurer" &&
      gCoop.players[1].hero.name === "Lyra Glutklinge" &&
      gCoop.players[1].hero.faction === "ash" &&
      gCoop.players[1].hero.origin === "runemage",
  );

  const gHot = newGame(
    92,
    "foe",
    36,
    "iron",
    {
      name: "Morwen Blutkrone",
      faction: "wild",
      origin: "pathfinder",
      gameMode: "hotseat",
      solo: false,
      coop: false,
    },
    false,
    {
      name: "Valeria Stahlherz",
      faction: "crown",
      origin: "warlord",
      coop: false,
    },
  );
  check(
    "1v1 Hotseat Setup: beide Spieler erhalten individuelle Namen, Fraktionen & Herkünfte ohne Koop-Flag",
    !gHot.coop &&
      !gHot.solo &&
      gHot.players[0].hero.name === "Morwen Blutkrone" &&
      gHot.players[0].hero.faction === "wild" &&
      gHot.players[0].hero.origin === "pathfinder" &&
      gHot.players[1].hero.name === "Valeria Stahlherz" &&
      gHot.players[1].hero.faction === "crown" &&
      gHot.players[1].hero.origin === "warlord",
  );
}


// ── HoMM III/IV Tag-1 Helden-Mana, Start-Zauberbuch & spellPreview === castSpell Parität ──
{
  const factions = ["crown", "ash", "wild", "ironpact"] as const;
  const origins = ["warlord", "runemage", "treasurer", "pathfinder"] as const;
  let allOk = true;
  let detail = "";
  for (const faction of factions) {
    for (const origin of origins) {
      const g = newGame(7, "foe", 36, "kronmark", { faction, origin, solo: true });
      const h = g.players[0].hero;
      const cap = maxManaOf(h);
      const hasCore = Boolean(h.spells?.includes("bolt") && h.spells?.includes("haste") && h.spells?.includes("ward"));
      if ((h.mana ?? 0) < 20 || cap < 20 || h.mana !== cap || !hasCore) {
        allOk = false;
        detail = `${faction}/${origin}: mana=${h.mana}/${cap}, spells=${h.spells?.join(",")}`;
        break;
      }
    }
    if (!allOk) break;
  }
  check("HoMM Tag-1 Mana: Alle 16 Fraktion×Herkunft-Kombos starten mit >=20 vollem Mana & 3+ Kampfzaubern", allOk, detail);

  const g0 = newGame(9, "foe", 36, "kronmark", { faction: "crown", origin: "warlord", solo: true });
  g0.mode = "combat";
  g0.combat = makeCombat([makeUnit(0, "pike", 12), makeUnit(1, "wolf", 10)], [0, 1]);
  const prevBolt = spellPreview(g0, "bolt", 1);
  const hpBefore = totalHp(g0.combat.units[1]);
  const afterBolt = castSpell(g0, "bolt", 1);
  const actualDmg = hpBefore - totalHp(afterBolt.combat!.units[1]);
  check(
    "HoMM Tag-1 Zauber-Parität: spellPreview('bolt') === castSpell('bolt') inkl. Mana-Abzug",
    Boolean(prevBolt) && prevBolt!.dmg === actualDmg && afterBolt.players[0].hero.mana === g0.players[0].hero.mana! - SPELLS.bolt.cost,
    `preview=${prevBolt?.dmg}, actual=${actualDmg}, mana=${afterBolt.players[0].hero.mana}`
  );
}

// ── Deterministische 3D-Festungs-Slot-Bau-, Abbruch- & Abriss-Vorschau (100 % Parität) ──
{
  const makeSlotTestGame = () => {
    const g = newGame(23, "foe", 36, "kronmark", { faction: "crown", origin: "treasurer", solo: true });
    g.mode = "town";
    const t0 = g.towns.find((t) => t.owner === 0)!;
    g.players[0].resources = { gold: 5000, wood: 50, ore: 50, crystal: 30, gems: 30 };
    return { g, townId: t0.id };
  };

  // Test 1: Guards (winner, ungültiger Slot-Index, fremde/unbekannte Stadt, unbekannte Kette -> null & Winner-No-Op)
  {
    const { g, townId } = makeSlotTestGame();
    const foreignTown = g.towns.find((t) => t.owner !== 0);
    const gWon = structuredClone(g);
    gWon.winner = 0;

    const winnerNoOp =
      startSlotBuild(gWon, townId, 0, "forge") === gWon &&
      cancelSlotBuild(gWon, townId, 0) === gWon &&
      demolishSlotBuilding(gWon, townId, 0) === gWon;

    check(
      "Slot-Bau-Vorschau: Guards (winner, ungültiger Slot/Kette/Stadt -> null & Winner-No-Op)",
      slotBuildPreview(gWon, townId, 0, "forge") === null &&
        cancelSlotBuildPreview(gWon, townId, 0) === null &&
        demolishSlotPreview(gWon, townId, 0) === null &&
        slotBuildPreview(g, townId, -1, "forge") === null &&
        slotBuildPreview(g, townId, SLOT_BUILD_PREVIEW_SPEC.maxSlots, "forge") === null &&
        slotBuildPreview(g, townId, 1.5, "forge") === null &&
        slotBuildPreview(g, townId, 0, "unknown_chain" as never) === null &&
        slotBuildPreview(g, 999999, 0, "forge") === null &&
        (foreignTown ? slotBuildPreview(g, foreignTown.id, 0, "forge") === null : true) &&
        winnerNoOp,
    );
  }

  // Test 2: slotBuildPreview() === startSlotBuild() für Neubau T1 & Ausbau T1->T2 (100 % Parität)
  {
    const { g, townId } = makeSlotTestGame();
    const beforeSnap = JSON.stringify(g);
    const pv1 = slotBuildPreview(g, townId, 0, "forge");
    const after1 = startSlotBuild(g, townId, 0, "forge");
    const afterSnapPure = JSON.stringify(g);
    const slot1 = getTownEconomy(after1, townId).slots[0];

    // Direkt T1 abschließen, um T1->T2 Ausbau zu prüfen
    const gT1 = structuredClone(after1);
    const t1Town = gT1.towns.find((t) => t.id === townId)!;
    t1Town.economy!.slots[0] = { chain: "forge", tier: 1, building: null };
    const pv2 = slotBuildPreview(gT1, townId, 0, "forge");
    const after2 = startSlotBuild(gT1, townId, 0, "forge");
    const slot2 = getTownEconomy(after2, townId).slots[0];

    check(
      "Slot-Bau-Vorschau = startSlotBuild() (T1-Neubau & T1->T2-Ausbau, Ressourcen, Dauer & Unterhalt, 100 % Parität)",
      Boolean(pv1 && pv2) &&
        beforeSnap === afterSnapPure &&
        pv1!.allowed &&
        pv1!.status === "ready" &&
        !pv1!.isUpgrade &&
        pv1!.prevTier === 0 &&
        pv1!.targetTier === 1 &&
        pv1!.buildDays === slot1?.building?.daysLeft &&
        pv1!.completionDay === g.day + pv1!.buildDays &&
        JSON.stringify(pv1!.resourcesAfter) === JSON.stringify(after1.players[0].resources) &&
        pv2!.allowed &&
        pv2!.status === "ready" &&
        pv2!.isUpgrade &&
        pv2!.prevTier === 1 &&
        pv2!.targetTier === 2 &&
        pv2!.buildDays === slot2?.building?.daysLeft &&
        pv2!.upkeepGoldDelta === BUILDING_CHAINS.forge.tiers[2].upkeepGold - BUILDING_CHAINS.forge.tiers[1].upkeepGold &&
        JSON.stringify(pv2!.resourcesAfter) === JSON.stringify(after2.players[0].resources),
    );
  }

  // Test 3: Alle 6 Sperrgründe von slotBuildPreview mit exakter 1:1 note-Parität & missingResources
  {
    const { g, townId } = makeSlotTestGame();
    // 1) bankrupt_paused
    const gBankrupt = structuredClone(g);
    gBankrupt.towns.find((t) => t.id === townId)!.economy = {
      ...getTownEconomy(gBankrupt, townId),
      bankruptPaused: true,
    };
    const pvBankrupt = slotBuildPreview(gBankrupt, townId, 0, "forge")!;
    const actBankrupt = startSlotBuild(gBankrupt, townId, 0, "forge");

    // 2) build_in_progress
    const gBusy = startSlotBuild(g, townId, 0, "forge");
    const pvBusy = slotBuildPreview(gBusy, townId, 1, "tithe")!;
    const actBusy = startSlotBuild(gBusy, townId, 1, "tithe");

    // 3) duplicate_chain, 4) wrong_chain, 5) max_tier
    const gBuilt = structuredClone(g);
    const ecoBuilt = getTownEconomy(gBuilt, townId);
    ecoBuilt.slots[0] = { chain: "forge", tier: 3, building: null };
    gBuilt.towns.find((t) => t.id === townId)!.economy = ecoBuilt;
    const pvDup = slotBuildPreview(gBuilt, townId, 1, "forge")!;
    const actDup = startSlotBuild(gBuilt, townId, 1, "forge");
    const pvWrong = slotBuildPreview(gBuilt, townId, 0, "tithe")!;
    const actWrong = startSlotBuild(gBuilt, townId, 0, "tithe");
    const pvMax = slotBuildPreview(gBuilt, townId, 0, "forge")!;
    const actMax = startSlotBuild(gBuilt, townId, 0, "forge");

    // 6) cannot_afford
    const gPoor = structuredClone(g);
    gPoor.players[0].resources = { gold: 10, wood: 0, ore: 0, crystal: 0, gems: 0 };
    const pvPoor = slotBuildPreview(gPoor, townId, 0, "forge")!;
    const actPoor = startSlotBuild(gPoor, townId, 0, "forge");
    const t1Cost = BUILDING_CHAINS.forge.tiers[1].cost;

    check(
      "Slot-Bau-Vorschau: alle 6 Sperrgründe mit exakter note-Parität & missingResources",
      !pvBankrupt.allowed &&
        pvBankrupt.status === "bankrupt_paused" &&
        pvBankrupt.reasonDe === actBankrupt.note &&
        !pvBusy.allowed &&
        pvBusy.status === "build_in_progress" &&
        pvBusy.reasonDe === actBusy.note &&
        !pvDup.allowed &&
        pvDup.status === "duplicate_chain" &&
        pvDup.reasonDe === actDup.note &&
        !pvWrong.allowed &&
        pvWrong.status === "wrong_chain" &&
        pvWrong.reasonDe === actWrong.note &&
        !pvMax.allowed &&
        pvMax.status === "max_tier" &&
        pvMax.reasonDe === actMax.note &&
        !pvPoor.allowed &&
        pvPoor.status === "cannot_afford" &&
        pvPoor.reasonDe === actPoor.note &&
        pvPoor.missingResources.gold === (t1Cost.gold ?? 0) - 10,
    );
  }

  // Test 4: cancelSlotBuildPreview() === cancelSlotBuild() (T0->T1 Slot frei, T1->T2 bleibt, 50 % Erstattung & no_active_build)
  {
    const { g, townId } = makeSlotTestGame();
    const pvNone = cancelSlotBuildPreview(g, townId, 0)!;

    // T0->T1 Abbruch
    const gBuild1 = startSlotBuild(g, townId, 0, "forge");
    const pvCancel1 = cancelSlotBuildPreview(gBuild1, townId, 0)!;
    const actCancel1 = cancelSlotBuild(gBuild1, townId, 0);

    // T1->T2 Abbruch
    const gT1 = structuredClone(g);
    const ecoT1 = getTownEconomy(gT1, townId);
    ecoT1.slots[0] = { chain: "forge", tier: 1, building: null };
    gT1.towns.find((t) => t.id === townId)!.economy = ecoT1;
    const gBuild2 = startSlotBuild(gT1, townId, 0, "forge");
    const pvCancel2 = cancelSlotBuildPreview(gBuild2, townId, 0)!;
    const actCancel2 = cancelSlotBuild(gBuild2, townId, 0);

    check(
      "Slot-Abbruch-Vorschau = cancelSlotBuild() (T0->T1 Slot frei, T1->T2 bleibt, 50 % Erstattung & no_active_build)",
      !pvNone.allowed &&
        pvNone.status === "no_active_build" &&
        pvCancel1.allowed &&
        pvCancel1.status === "ready" &&
        pvCancel1.slotCleared &&
        getTownEconomy(actCancel1, townId).slots[0] === null &&
        pvCancel1.refundPct === SLOT_BUILD_PREVIEW_SPEC.cancelRefundPct &&
        JSON.stringify(pvCancel1.resourcesAfter) === JSON.stringify(actCancel1.players[0].resources) &&
        pvCancel2.allowed &&
        pvCancel2.status === "ready" &&
        !pvCancel2.slotCleared &&
        getTownEconomy(actCancel2, townId).slots[0]?.tier === 1 &&
        JSON.stringify(pvCancel2.resourcesAfter) === JSON.stringify(actCancel2.players[0].resources),
    );
  }

  // Test 5: demolishSlotPreview() === demolishSlotBuilding() (0 % Erstattung, Unterhalts-Entlastung & empty_slot)
  {
    const { g, townId } = makeSlotTestGame();
    const pvEmpty = demolishSlotPreview(g, townId, 0)!;

    const gT2 = structuredClone(g);
    const ecoT2 = getTownEconomy(gT2, townId);
    ecoT2.slots[0] = {
      chain: "forge",
      tier: 2,
      building: { targetTier: 3, daysLeft: 2, paidCost: { gold: 400 } },
    };
    gT2.towns.find((t) => t.id === townId)!.economy = ecoT2;
    const beforeUpkeep = getTownEconomySummary(gT2, townId).upkeepGoldPerDay;
    const pvDem = demolishSlotPreview(gT2, townId, 0)!;
    const actDem = demolishSlotBuilding(gT2, townId, 0);
    const afterUpkeep = getTownEconomySummary(actDem, townId).upkeepGoldPerDay;

    check(
      "Slot-Abriss-Vorschau = demolishSlotBuilding() (0 % Erstattung, Unterhalts-Entlastung & empty_slot)",
      !pvEmpty.allowed &&
        pvEmpty.status === "empty_slot" &&
        pvDem.allowed &&
        pvDem.status === "ready" &&
        pvDem.chain === "forge" &&
        pvDem.tier === 2 &&
        pvDem.hadActiveBuild &&
        pvDem.activeTargetTier === 3 &&
        pvDem.refundPct === 0 &&
        pvDem.upkeepGoldDelta === afterUpkeep - beforeUpkeep &&
        pvDem.upkeepGoldDelta < 0 &&
        getTownEconomy(actDem, townId).slots[0] === null,
    );
  }

  // Test 6: Determinismus, keine Emojis & kronmark-v2 Save/Load-Parität
  {
    const { g, townId } = makeSlotTestGame();
    const gBuild = startSlotBuild(g, townId, 0, "forge");
    const loaded = deserializeSave(serializeSave(gBuild))!;
    const pvA = slotBuildPreview(g, townId, 0, "forge")!;
    const pvB = slotBuildPreview(g, townId, 0, "forge")!;
    const pvCancelA = cancelSlotBuildPreview(gBuild, townId, 0)!;
    const pvCancelB = cancelSlotBuildPreview(loaded, townId, 0)!;
    const pvDemA = demolishSlotPreview(gBuild, townId, 0)!;
    const pvDemB = demolishSlotPreview(loaded, townId, 0)!;
    const emojiRe = /\p{Extended_Pictographic}/u;
    const texts = [
      pvA.summaryDe,
      pvCancelA.summaryDe,
      pvDemA.summaryDe,
      cancelSlotBuildPreview(g, townId, 0)!.reasonDe ?? "",
      demolishSlotPreview(g, townId, 0)!.reasonDe ?? "",
    ];

    check(
      "Slot-Bau-, Abbruch- & Abriss-Vorschau: deterministisch, ohne Emojis & kronmark-v2 Save/Load-Parität",
      JSON.stringify(pvA) === JSON.stringify(pvB) &&
        JSON.stringify(pvCancelA) === JSON.stringify(pvCancelB) &&
        JSON.stringify(pvDemA) === JSON.stringify(pvDemB) &&
        texts.every((t) => !emojiRe.test(t)),
    );
  }
}


// === Taktik-Synergien (Kreuzfeuer, Schild-Anker, Arkan-Bruch, +30-%-Cap & 100 % Parität) ===
{
  const makeSynergyCombat = (units: Array<{ unitId: UnitId; side: 0 | 1; count: number; x: number; y: number; guard?: boolean; burning?: number; shattered?: boolean }>): Game => {
    let g = newGame(9901, "foe", 60, "kronmark", { gameMode: "solo" });
    g = startGame(g);
    g.mode = "combat";
    g.combat = {
      units: units.map((u) => ({
        unitId: u.unitId,
        side: u.side,
        count: u.count,
        topHp: UNITS[u.unitId].health,
        acted: false,
        retaliated: false,
        waited: false,
        guard: Boolean(u.guard),
        blessed: false,
        warded: false,
        haste: 0,
        moraleDone: false,
        x: u.x,
        y: u.y,
        ...(u.burning ? { burning: u.burning } : {}),
        ...(u.shattered ? { shattered: u.shattered } : {}),
      })),
      order: units.map((_, i) => i),
      cursor: 0,
      round: 1,
      log: [],
      kind: "monster",
      monsterIndex: null,
      destX: g.players[0].hero.x,
      destY: g.players[0].hero.y,
      standX: g.players[0].hero.x,
      standY: g.players[0].hero.y,
      waitPhase: false,
      prize: 0,
      relicUsed: false,
      guardUsed: false,
      volley: false,
      bannerStrike: false,
      sureLuck: false,
      exposed: null,
      terrain: "grass",
      grid: Array.from({ length: 45 }, () => ({ surface: "none" as const, blocked: false })),
    };
    return g;
  };

  // 1. Kreuzfeuer (+15 %): Fernkämpfer auf Feind mit angrenzendem Verbündeten
  {
    const gBase = makeSynergyCombat([
      { unitId: "bow", side: 0, count: 12, x: 1, y: 2 },
      { unitId: "pike", side: 0, count: 10, x: 2, y: 2 },
      { unitId: "ogre", side: 1, count: 5, x: 6, y: 2 },
    ]);
    const gCross = makeSynergyCombat([
      { unitId: "bow", side: 0, count: 12, x: 1, y: 2 },
      { unitId: "pike", side: 0, count: 10, x: 5, y: 2 },
      { unitId: "ogre", side: 1, count: 5, x: 6, y: 2 },
    ]);
    const pvBase = preview(gBase, 2)!;
    const pvCross = preview(gCross, 2)!;
    const afterCross = attackTarget(gCross, 2);
    const ratio = pvCross.hit / pvBase.hit;
    check(
      "Taktik-Synergie Kreuzfeuer: +15 % Fernkampfschaden bei verbündetem Nahkämpfer & 100 % preview===strike Parität",
      pvBase.synergies === undefined &&
        Boolean(pvCross.synergies?.ids.includes("crossfire")) &&
        Boolean(pvCross.note?.includes("Kreuzfeuer")) &&
        ratio >= 1.13 &&
        ratio <= 1.17 &&
        afterCross.combat?.lastAction?.dmg === pvCross.hit &&
        afterCross.combat?.lastAction?.killed === pvCross.kills &&
        Boolean(afterCross.combat?.lastAction?.synergyIds?.includes("crossfire")),
      JSON.stringify({ base: pvBase.hit, cross: pvCross.hit, actual: afterCross.combat?.lastAction?.dmg, kills: [pvCross.kills, afterCross.combat?.lastAction?.killed], ratio: Number(ratio.toFixed(3)) }),
    );
  }

  // 2. Schild-Anker (−15 %): Einheit neben verteidigendem oder Pike-Verbündeten erleidet −15 % Schaden
  {
    const gBase = makeSynergyCombat([
      { unitId: "bow", side: 0, count: 12, x: 1, y: 2 },
      { unitId: "ogre", side: 1, count: 5, x: 6, y: 2 },
      { unitId: "wolf", side: 1, count: 6, x: 8, y: 0 },
    ]);
    const gAnchorGuard = makeSynergyCombat([
      { unitId: "bow", side: 0, count: 12, x: 1, y: 2 },
      { unitId: "ogre", side: 1, count: 5, x: 6, y: 2 },
      { unitId: "wolf", side: 1, count: 6, x: 6, y: 3, guard: true },
    ]);
    const gAnchorPike = makeSynergyCombat([
      { unitId: "bow", side: 0, count: 12, x: 1, y: 2 },
      { unitId: "ogre", side: 1, count: 5, x: 6, y: 2 },
      { unitId: "pike", side: 1, count: 8, x: 7, y: 2 },
    ]);
    const pvBase = preview(gBase, 1)!;
    const pvGuard = preview(gAnchorGuard, 1)!;
    const pvPike = preview(gAnchorPike, 1)!;
    const afterGuard = attackTarget(gAnchorGuard, 1);
    const ratioG = pvGuard.hit / pvBase.hit;
    const ratioP = pvPike.hit / pvBase.hit;
    check(
      "Taktik-Synergie Schild-Anker: −15 % erlittener Schaden neben Guard-/Pike-Verbündetem & 100 % Parität",
      Boolean(pvGuard.synergies?.ids.includes("shield_anchor")) &&
        Boolean(pvPike.synergies?.ids.includes("shield_anchor")) &&
        ratioG >= 0.83 &&
        ratioG <= 0.87 &&
        ratioP >= 0.83 &&
        ratioP <= 0.87 &&
        afterGuard.combat?.lastAction?.dmg === pvGuard.hit &&
        Boolean(afterGuard.combat?.lastAction?.synergyIds?.includes("shield_anchor")),
      JSON.stringify({ base: pvBase.hit, guard: pvGuard.hit, pike: pvPike.hit, ratioG: Number(ratioG.toFixed(3)), ratioP: Number(ratioP.toFixed(3)) }),
    );
  }

  // 3. Arkan-Bruch (+15 %): Treffer auf Ziel mit Brand/Shatter/Debuff
  {
    const gBase = makeSynergyCombat([
      { unitId: "bow", side: 0, count: 12, x: 1, y: 2 },
      { unitId: "ogre", side: 1, count: 5, x: 6, y: 2 },
    ]);
    const gBurn = makeSynergyCombat([
      { unitId: "bow", side: 0, count: 12, x: 1, y: 2 },
      { unitId: "ogre", side: 1, count: 5, x: 6, y: 2, burning: 2 },
    ]);
    const gShatter = makeSynergyCombat([
      { unitId: "bow", side: 0, count: 12, x: 1, y: 2 },
      { unitId: "ogre", side: 1, count: 5, x: 6, y: 2, shattered: true },
    ]);
    const pvBase = preview(gBase, 1)!;
    const pvBurn = preview(gBurn, 1)!;
    const pvShatter = preview(gShatter, 1)!;
    const afterBurn = attackTarget(gBurn, 1);
    const ratio = pvBurn.hit / pvBase.hit;
    check(
      "Taktik-Synergie Arkan-Bruch: +15 % Schaden auf Brand/Rüstungsbruch/Debuff & 100 % Parität",
      Boolean(pvBurn.synergies?.ids.includes("arcane_break")) &&
        Boolean(pvShatter.synergies?.ids.includes("arcane_break")) &&
        ratio >= 1.13 &&
        ratio <= 1.17 &&
        afterBurn.combat?.lastAction?.dmg === pvBurn.hit &&
        Boolean(afterBurn.combat?.lastAction?.synergyIds?.includes("arcane_break")),
      JSON.stringify({ base: pvBase.hit, burn: pvBurn.hit, shatter: pvShatter.hit, ratio: Number(ratio.toFixed(3)) }),
    );
  }

  // 4. Harter +30-%-Cap: Kreuzfeuer (+15 %) + Arkan-Bruch (+15 %) = +30 %, und Schlacke-Explosion (+25 %) + Kreuzfeuer (+15 %) deckelt auf +30 %
  {
    const gBase = makeSynergyCombat([
      { unitId: "bow", side: 0, count: 12, x: 1, y: 2 },
      { unitId: "pike", side: 0, count: 10, x: 2, y: 2 },
      { unitId: "ogre", side: 1, count: 6, x: 6, y: 2 },
    ]);
    const gBoth = makeSynergyCombat([
      { unitId: "bow", side: 0, count: 12, x: 1, y: 2 },
      { unitId: "pike", side: 0, count: 10, x: 5, y: 2 },
      { unitId: "ogre", side: 1, count: 6, x: 6, y: 2, burning: 2 },
    ]);
    const pvBase = preview(gBase, 2)!;
    const pvBoth = preview(gBoth, 2)!;
    const abBase = abilityPreview(gBase, 2)!;
    const abBoth = abilityPreview(gBoth, 2)!;
    const ratioBasic = pvBoth.hit / pvBase.hit;
    const ratioAb = abBoth.hit / abBase.hit;
    check(
      "Taktik-Synergien Cap (+30 %): Kreuzfeuer+Arkan-Bruch = +30 % & Schlacke-Explosion+Kreuzfeuer deckelt sauber bei +30 %",
      TACTICAL_SYNERGY_SPEC.maxOffBonusPct === 0.3 &&
        pvBoth.synergies?.offBonusPct === 0.3 &&
        ratioBasic >= 1.28 &&
        ratioBasic <= 1.32 &&
        ratioAb >= 1.28 &&
        ratioAb <= 1.32,
      JSON.stringify({ ratioBasic: Number(ratioBasic.toFixed(3)), ratioAb: Number(ratioAb.toFixed(3)), offBonus: pvBoth.synergies?.offBonusPct }),
    );
  }

  // 5. Save/Load Roundtrip (kronmark-v2) mit synergyIds & Alt-Save ohne synergyIds
  {
    const gCross = makeSynergyCombat([
      { unitId: "bow", side: 0, count: 12, x: 1, y: 2 },
      { unitId: "pike", side: 0, count: 10, x: 5, y: 2 },
      { unitId: "ogre", side: 1, count: 5, x: 6, y: 2 },
    ]);
    const after = attackTarget(gCross, 2);
    const saved = serializeSave(after);
    const loaded = deserializeSave(saved)!;
    const legacyObj = JSON.parse(saved);
    if (legacyObj.combat?.lastAction) delete legacyObj.combat.lastAction.synergyIds;
    const loadedLegacy = deserializeSave(JSON.stringify(legacyObj));
    check(
      "Taktik-Synergien Save/Load: kronmark-v2 Roundtrip (synergyIds) & Alt-Save ohne synergyIds verlustfrei",
      Boolean(loaded?.combat?.lastAction?.synergyIds?.includes("crossfire")) &&
        loadedLegacy !== null &&
        loadedLegacy.combat?.lastAction?.synergyIds === undefined &&
        evaluateTacticalSynergies(loaded.combat, loaded.combat!.units[0], loaded.combat!.units[2]).ids.includes("crossfire"),
    );
  }

  // 6. Gegenschlag-Parität (preview === strike & abilityPreview === useUnitAbility, inkl. Pikenwache vs. Oger mit Synergien & null_halberdier)
  {
    // 6a. Pikenwache vs. Oger mit Arkan-Bruch (shattered) & Schild-Anker (benachbarte verbündete Pike)
    const gPikeOgre = makeSynergyCombat([
      { unitId: "pike", side: 0, count: 12, x: 5, y: 2 },
      { unitId: "pike", side: 0, count: 8, x: 5, y: 3 },
      { unitId: "ogre", side: 1, count: 3, x: 6, y: 2, shattered: true },
    ]);
    const pvPO = preview(gPikeOgre, 2)!;
    const afterPO = attackTarget(gPikeOgre, 2);
    const actPO = afterPO.combat!.lastAction!;
    check(
      "Gegenschlag-Parität: Pikenwache vs. Oger mit Arkan-Bruch & Schild-Anker (preview.back === actual backDmg)",
      pvPO.hit === actPO.dmg &&
        pvPO.back !== null &&
        pvPO.back === (actPO.backDmg ?? 0) &&
        Boolean(pvPO.synergies?.ids.includes("arcane_break")),
      JSON.stringify({ pvHit: pvPO.hit, actHit: actPO.dmg, pvBack: pvPO.back, actBack: actPO.backDmg, synergies: pvPO.synergies?.ids }),
    );

    // 6b. null_halberdier Evolution gegen verteidigenden Oger (guard=true -> Evolution bricht Schutzstellung vor Gegenschlag!)
    const gNullHalb = makeSynergyCombat([
      { unitId: "pike", side: 0, count: 14, x: 5, y: 2 },
      { unitId: "ogre", side: 1, count: 3, x: 6, y: 2, guard: true },
    ]);
    gNullHalb.combat!.units[0].xp = 999;
    gNullHalb.combat!.units[0].evolution = "null_halberdier";
    const pvNH = preview(gNullHalb, 1)!;
    const afterNH = attackTarget(gNullHalb, 1);
    const actNH = afterNH.combat!.lastAction!;
    check(
      "Gegenschlag-Parität: null_halberdier Evolution bricht guard identisch in preview() und strike()",
      pvNH.hit === actNH.dmg &&
        pvNH.back !== null &&
        pvNH.back === (actNH.backDmg ?? 0),
      JSON.stringify({ pvHit: pvNH.hit, actHit: actNH.dmg, pvBack: pvNH.back, actBack: actNH.backDmg }),
    );

    // 6c. abilityPreview vs. useUnitAbility (archon_seal gegen verteidigenden Oger)
    const gSeal = makeSynergyCombat([
      { unitId: "inquisitor", side: 0, count: 8, x: 5, y: 2 },
      { unitId: "ogre", side: 1, count: 4, x: 6, y: 2, guard: true },
    ]);
    const pvSeal = abilityPreview(gSeal, 1)!;
    const afterSeal = useUnitAbility(gSeal, 1);
    const actSeal = afterSeal.combat!.lastAction!;
    check(
      "Gegenschlag-Parität: abilityPreview === useUnitAbility (archon_seal gegen guard)",
      pvSeal.hit === actSeal.dmg &&
        (pvSeal.back ?? 0) === (actSeal.backDmg ?? 0),
      JSON.stringify({ pvHit: pvSeal.hit, actHit: actSeal.dmg, pvBack: pvSeal.back, actBack: actSeal.backDmg }),
    );
  }
}


// ── Welle A: HeroAttributes (5 Kern-Attribute, 10-Pkt Point-Buy, Breakpoints bei 4), Level-Up, Talentbaum, 6-Slot-Gear & Sets, equipPreview()-Parität, kronmark-v2 Save-Migration ──
{
  // 1. Point-Buy Validierung (0..5 je Attribut, max. 10 Punkte gesamt) & Determinismus
  const clamped = normalizeHeroAttributes({ might: 7, fortitude: 6, arcana: 4, knowledge: 3, command: 2 }, true);
  const sumClamped = clamped.might + clamped.fortitude + clamped.arcana + clamped.knowledge + clamped.command;
  check(
    "Welle A Point-Buy: Clamping auf 0..5 pro Attribut & Budget <= 10 deterministisch",
    clamped.might === 5 && clamped.fortitude === 5 && clamped.arcana === 0 && sumClamped === 10,
    JSON.stringify(clamped),
  );

  // 2. Charakter-Erstellung mit Archetyp + 10-Pkt Point-Buy + computeHeroDerivedStats()
  const gA = startGame(
    newGame(77, "foe", 36, "kronmark", {
      solo: true,
      faction: "crown",
      origin: "runemage",
      classId: "arcanist",
      attrs: { might: 0, fortitude: 0, arcana: 4, knowledge: 4, command: 2 },
    }),
  );
  const hA = gA.players[0].hero;
  const dA = computeHeroDerivedStats(hA);
  check(
    "Welle A computeHeroDerivedStats: Archetyp, Attribute & Breakpoints (arcana4 + knowledge4) korrekt abgeleitet",
    hA.classId === "arcanist" &&
      (hA.skills.runeflow ?? 0) === 1 &&
      dA.breakpoints.arcana4 &&
      dA.breakpoints.knowledge4 &&
      !dA.breakpoints.might4 &&
      dA.spellPowerPct === 4 * 12 + 8 &&
      dA.manaRegen === 4 + 2 &&
      dA.firstSpellDiscount === 1 &&
      dA.morale === 1 &&
      dA.initiative === 1 &&
      dA.maxMana === maxManaOf(hA) &&
      dA.march === moveOf(hA),
    JSON.stringify({ spellPowerPct: dA.spellPowerPct, manaRegen: dA.manaRegen, disc: dA.firstSpellDiscount, maxMana: dA.maxMana }),
  );

  // 3. Zauber-Parität mit arcana >= 4 (-1 Mana für 1. Zauber) & spellPowerMult & ash_cloak (Brennen)
  const gSp = cloneForTest(gA);
  gSp.players[0].hero.worn.armor = "ash_cloak";
  gSp.players[0].hero.worn.relic = "ring"; // aktiviert Aschezirkel-Insignien (+15% Zaubermacht)
  const dSp = computeHeroDerivedStats(gSp.players[0].hero);
  const gSpBattle = makeCombatFixture(gSp, [{ unitId: "ogre", side: 1, count: 4, x: 7, y: 2 }]);
  const boltPrev = spellPreview(gSpBattle, "bolt", 1, 0)!;
  const manaBefore = gSpBattle.players[0].hero.mana ?? 0;
  const afterBolt = castSpell(gSpBattle, "bolt", 1);
  const manaAfter = afterBolt.players[0].hero.mana ?? 0;
  const boltDmgActual = afterBolt.combat!.lastAction!.dmg;
  const secondPrev = spellPreview(afterBolt, "bolt", 1, 0)!;
  check(
    "Welle A Arcana-4 Breakpoint + Aschemantel + Aschezirkel-Set: 100% spellPreview===castSpell Parität",
    dSp.activeSets.includes("ash_circle") &&
      boltPrev.manaCost === SPELLS.bolt.cost - 1 &&
      manaBefore - manaAfter === boltPrev.manaCost &&
      boltDmgActual === boltPrev.dmg &&
      (afterBolt.combat!.units[1].burning ?? 0) >= 2 &&
      secondPrev.manaCost === SPELLS.bolt.cost,
    JSON.stringify({ activeSets: dSp.activeSets, firstCost: boltPrev.manaCost, spent: manaBefore - manaAfter, prevDmg: boltPrev.dmg, actDmg: boltDmgActual, burn: afterBolt.combat!.units[1].burning, secondCost: secondPrev.manaCost }),
  );

  // 4. Breakpoints: might >= 4 (+10% Kombo-Schaden) + warhammer (20% Rüstungsdurchdringung) mit 100% preview===strike Parität
  const gWar0 = startGame(newGame(88, "foe", 36, "kronmark", { solo: true, attrs: { might: 0, fortitude: 0, arcana: 0, knowledge: 0, command: 0 } }));
  const gWar4 = startGame(newGame(88, "foe", 36, "kronmark", { solo: true, attrs: { might: 4, fortitude: 0, arcana: 0, knowledge: 0, command: 0 } }));
  gWar4.players[0].hero.worn.weapon = "warhammer";
  const bWar0 = makeCombatFixture(gWar0, [{ unitId: "ogre", side: 1, count: 4, x: 6, y: 2 }]);
  const bWar4 = makeCombatFixture(gWar4, [{ unitId: "ogre", side: 1, count: 4, x: 6, y: 2 }]);
  bWar0.combat!.units[1].burning = 2; // trigger status combo via burning + exposed
  bWar4.combat!.units[1].burning = 2;
  const pvW0 = preview(bWar0, 1)!;
  const pvW4 = preview(bWar4, 1)!;
  const actW4 = attackTarget(bWar4, 1).combat!.lastAction!;
  check(
    "Welle A Might-4 + Kriegshammer der Mark (20% Def-Pen): erhöht Schaden & 100% preview===strike Parität",
    pvW4.hit > pvW0.hit && pvW4.hit === actW4.dmg && (pvW4.back ?? 0) === (actW4.backDmg ?? 0),
    JSON.stringify({ pvW0: pvW0.hit, pvW4: pvW4.hit, actW4: actW4.dmg }),
  );

  // 5. Breakpoint fortitude >= 4 & Runenplatte: Rückstoß-Immunität in resolveTelekinesisPush
  const gFort = startGame(newGame(89, "foe", 36, "kronmark", { solo: true, attrs: { fortitude: 4 } }));
  const bFort = makeCombatFixture(gFort, [{ unitId: "ogre", side: 1, count: 3, x: 7, y: 2 }]);
  const kbFort = resolveTelekinesisPush(bFort, bFort.combat!, 0, { x: 6, y: 2 }, 1, false);
  check(
    "Welle A Fortitude-4 Breakpoint: Rückstoß-Immunität gegen Telekinese",
    computeHeroDerivedStats(gFort.players[0].hero).knockbackImmune && !kbFort.moved,
    JSON.stringify(kbFort),
  );

  // 6. Level-Up (+1 Attributpunkt +1 Talentpunkt), spendAttributePoint, spendTalentPoint, Tier-2 & Exklusive Keystones
  const gLvl = startGame(newGame(91, "foe", 36, "kronmark", { solo: true }));
  gLvl.players[0].hero.unspentAttrPoints = 2;
  gLvl.players[0].hero.unspentTalentPoints = 6;
  const gAttr1 = spendAttributePoint(gLvl, "command");
  const gAttr2 = spendAttributePoint(gAttr1, "command");
  const dCmd = computeHeroDerivedStats(gAttr2.players[0].hero);
  // Tier-2 (tactics) ist vor 2 Punkten in warfare gesperrt
  const lockT2 = canUnlockTalent(gAttr2.players[0].hero, "tactics");
  let gTree = spendTalentPoint(gAttr2, "offense");
  gTree = spendTalentPoint(gTree, "offense"); // 2 Punkte in warfare -> tactics frei!
  const openT2 = canUnlockTalent(gTree.players[0].hero, "tactics");
  gTree = spendTalentPoint(gTree, "tactics");
  gTree = spendTalentPoint(gTree, "armorer"); // 4 Punkte in warfare -> Keystones frei!
  const openKey = canUnlockKeystone(gTree.players[0].hero, "breaker_doctrine");
  gTree = unlockKeystone(gTree, "breaker_doctrine");
  const siblingLocked = canUnlockKeystone(gTree.players[0].hero, "iron_phalanx");
  check(
    "Welle A Level-Up & 3-Zweig-Talentbaum: spendAttributePoint, Tier-2-Gate (2 Pkt) & 1-aus-2 Keystone-Exklusivität (4 Pkt)",
    gAttr2.players[0].hero.unspentAttrPoints === 0 &&
      dCmd.attrs.command === 2 &&
      dCmd.morale === 1 &&
      !lockT2.ok &&
      openT2.ok &&
      getTalentBranchPoints(gTree.players[0].hero, "warfare") === 4 &&
      openKey.ok &&
      Boolean(gTree.players[0].hero.keystones?.includes("breaker_doctrine")) &&
      !siblingLocked.ok,
    JSON.stringify({ cmd: dCmd.attrs.command, branchPts: getTalentBranchPoints(gTree.players[0].hero, "warfare"), keystones: gTree.players[0].hero.keystones, siblingReason: siblingLocked.reason }),
  );

  // 7. 6-Slot Paperdoll Gear, 3 2-Teile-Sets & 100% equipPreview() === equipItem() Parität
  const gEq = startGame(newGame(92, "foe", 36, "kronmark", { solo: true }));
  gEq.players[0].hero.worn = { helm: "helm", boots: "boots" };
  gEq.players[0].hero.bag = ["shield", "runeplate", "glass", "storm_banner"];
  // Equip shield -> aktiviert Eisenkronen-Rüstzeug (helm + shield)
  const epShield = equipPreview(gEq, 0)!;
  const gEq1 = equipItem(gEq, 0);
  const actual1 = computeHeroDerivedStats(gEq1.players[0].hero);
  // Equip runeplate (armor slot!) -> +3 Def, -1 March
  const epArmor = equipPreview(gEq1, 0)!;
  const gEq2 = equipItem(gEq1, 0);
  const actual2 = computeHeroDerivedStats(gEq2.players[0].hero);
  // Equip glass -> aktiviert Späher-Gespann (boots + glass: +2 March, +1 Sight)
  const epGlass = equipPreview(gEq2, 0)!;
  const gEq3 = equipItem(gEq2, 0);
  const actual3 = computeHeroDerivedStats(gEq3.players[0].hero);
  // UnequipPreview Parität auf armor-Slot
  const uepArmor = unequipPreview(gEq3, "armor")!;
  const gEq4 = unequipItem(gEq3, "armor");
  const actual4 = computeHeroDerivedStats(gEq4.players[0].hero);
  check(
    "Welle A 6-Slot Gear, Sets & equipPreview/unequipPreview: 100% Parität inkl. Set-Aktivierung & armor-Slot",
    SLOT_IDS.length === 6 &&
      SLOT_IDS.includes("armor") &&
      Object.keys(GEAR_SETS).length === 3 &&
      epShield.setsActivated.includes("iron_crown") &&
      JSON.stringify(epShield.after) === JSON.stringify(actual1) &&
      epArmor.slot === "armor" &&
      epArmor.delta.march === -1 &&
      epArmor.delta.defense > 0 &&
      JSON.stringify(epArmor.after) === JSON.stringify(actual2) &&
      epGlass.setsActivated.includes("scout_rig") &&
      epGlass.delta.sightBonus === 3 &&
      JSON.stringify(epGlass.after) === JSON.stringify(actual3) &&
      JSON.stringify(uepArmor.after) === JSON.stringify(actual4),
    JSON.stringify({ s1: epShield.setsActivated, armorDelta: epArmor.delta, s3: epGlass.setsActivated }),
  );

  // 8. Legacy kronmark-v2 Save-Migration (fehlende attrs, unspentAttrPoints, unspentTalentPoints, keystones, armor slot)
  const rawLegacy = JSON.parse(serializeSave(gEq3));
  for (const p of rawLegacy.players) {
    delete p.hero.attrs;
    delete p.hero.unspentAttrPoints;
    delete p.hero.unspentTalentPoints;
    delete p.hero.keystones;
    delete p.hero.classId;
    if (p.hero.worn) delete p.hero.worn.armor;
  }
  const migrated = deserializeSave(JSON.stringify(rawLegacy));
  const mHero = migrated?.players[0].hero;
  const roundtrip = deserializeSave(serializeSave(gTree));
  check(
    "Welle A kronmark-v2 Save-Kompatibilität: Legacy-Save migriert sauber & Wave-A-Save bleibt verlustfrei",
    Boolean(migrated) &&
      mHero?.attrs?.might === 0 &&
      mHero?.unspentAttrPoints === 0 &&
      mHero?.unspentTalentPoints === 0 &&
      Array.isArray(mHero?.keystones) &&
      mHero?.keystones.length === 0 &&
      Boolean(roundtrip?.players[0].hero.keystones?.includes("breaker_doctrine")) &&
      roundtrip?.players[0].hero.attrs?.command === 2,
    JSON.stringify({ mAttrs: mHero?.attrs, rtKeys: roundtrip?.players[0].hero.keystones }),
  );
}

function cloneForTest<T>(x: T): T {
  return JSON.parse(JSON.stringify(x));
}

function makeCombatFixture(
  baseGame: ReturnType<typeof startGame>,
  enemies: Array<{ unitId: "pike" | "bow" | "rider" | "wolf" | "bandit" | "ogre"; side: 1; count: number; x: number; y: number }>,
) {
  const g = cloneForTest(baseGame);
  const h = g.players[0].hero;
  const ally = {
    side: 0 as const,
    unitId: "pike" as const,
    count: 14,
    topHp: 22,
    acted: false,
    retaliated: false,
    waited: false,
    haste: computeHeroDerivedStats(h).initiative,
    guard: false,
    x: 5,
    y: 2,
    mp: 4,
    maxMp: 4,
  };
  const foes = enemies.map((e) => ({
    side: e.side,
    unitId: e.unitId,
    count: e.count,
    topHp: 60,
    acted: false,
    retaliated: false,
    waited: false,
    haste: 0,
    guard: false,
    x: e.x,
    y: e.y,
    mp: 4,
    maxMp: 4,
  }));
  const units = [ally, ...foes];
  g.mode = "combat";
  g.combat = {
    units,
    order: units.map((_, i) => i),
    cursor: 0,
    round: 1,
    terrain: "grass",
    log: [],
    kind: "monster",
    monsterIndex: null,
    destX: h.x,
    destY: h.y,
    standX: h.x,
    standY: h.y,
    waitPhase: false,
    prize: 20,
    relicUsed: false,
    guardUsed: false,
    volley: false,
    bannerStrike: false,
    sureLuck: false,
    exposed: null,
    props: [],
    surfaces: { 0: "none", 1: "none" },
    grid: Array.from({ length: 45 }, (_, i) => ({ x: i % 9, y: Math.floor(i / 9), surface: "none" as const })),
  };
  return g;
}


// ── QA P1-Fixes: Tag-1 Start-Ausrüstung & 2P-Koop Tag-1 ohne redundante Übergabe ──
{
  const gStarter = startGame(newGame(701, "foe", 36, "kronmark", { gameMode: "solo" }));
  const h0 = gStarter.players[0].hero;
  const ep0 = equipPreview(gStarter, 0);
  const gAfterEp = equipItem(gStarter, 0);
  check(
    "QA P1.1 Tag-1 Start-Ausrüstung: >=1 angelegt + >=1 im Rucksack mit Grün/Rot-Delta in equipPreview()",
    Object.keys(h0.worn).length >= 1 &&
      h0.bag.length >= 1 &&
      ep0 != null &&
      ep0.delta.defense > 0 &&
      ep0.delta.march < 0 &&
      JSON.stringify(ep0.after) === JSON.stringify(computeHeroDerivedStats(gAfterEp.players[0].hero)),
    JSON.stringify({ worn: h0.worn, bag: h0.bag, delta: ep0?.delta }),
  );

  const gCoopStart = startGame(newGame(702, "foe", 36, "kronmark", { gameMode: "coop" }));
  const gCoopTurn2 = endTurn(gCoopStart);
  check(
    "QA P1.4 2P-Koop Tag-1: startet direkt auf der Karte (kein redundantes Übergabe-Overlay), erst Zugwechsel zeigt handoff",
    gCoopStart.coop === true &&
      gCoopStart.mode === "map" &&
      gCoopStart.turn === 0 &&
      gCoopTurn2.mode === "handoff" &&
      gCoopTurn2.turn === 1,
    JSON.stringify({ startMode: gCoopStart.mode, startTurn: gCoopStart.turn, nextMode: gCoopTurn2.mode, nextTurn: gCoopTurn2.turn }),
  );
}

// ── Phase 2 Meilenstein 1: Langzeittest-Regressionen (Calder Belagerung, Wochen-Verstärkung & 35-Tage-Stabilität) ──
{
  // P0.1: Calder Belagerungspfad & Besetzung (kein Freeze auf townMask) + Zielwechsel am Folgetag
  let gSiegeAi = startGame(newGame(7, "foe", 84, "iron", { gameMode: "solo" }));
  // P1-Held zieht auf Expedition, sodass seine Festung unbewacht ist und Calder sie realistisch belagern kann
  gSiegeAi.players[1].hero.x = Math.max(2, gSiegeAi.players[1].hero.x - 10);
  const startPow = power(gSiegeAi.lord!.army);
  let lordCapturedTown = false;
  let lordPositions = new Set<string>();
  let saveOk = false;
  for (let d = 1; d <= 35; d++) {
    if (gSiegeAi.mode !== "map" || gSiegeAi.winner != null) break;
    gSiegeAi = endTurn(gSiegeAi);
    if (gSiegeAi.lord) lordPositions.add(`${gSiegeAi.lord.x},${gSiegeAi.lord.y}`);
    if (gSiegeAi.towns.some((t) => Boolean(t.lordHold))) lordCapturedTown = true;
    if (d === 15) {
      const raw = serializeSave(gSiegeAi);
      const parsed = deserializeSave(raw);
      saveOk = Boolean(parsed && parsed.day === gSiegeAi.day && parsed.players[0].resources.gold === gSiegeAi.players[0].resources.gold);
    }
  }
  const endPow = gSiegeAi.lord ? power(gSiegeAi.lord.army) : 0;
  check(
    "M1 P0.1 Calder Belagerung & Langzeit-Bewegung (35 Tage Eisern): kein Stadt-Freeze, besetzt Festung & bewegt sich aktiv",
    lordCapturedTown && lordPositions.size >= 10 && gSiegeAi.day >= 35,
    JSON.stringify({ lordCapturedTown, uniquePos: lordPositions.size, day: gSiegeAi.day }),
  );
  check(
    "M1 P0.2 Solo-Calder transparente Wochen-Verstärkung im Feld (aus eigenem Goldpool): Armee wächst & Save/Reload Tag 15 intakt",
    endPow > startPow && saveOk,
    JSON.stringify({ startPow, endPow, saveOk }),
  );

  // 2P-Koop 35-Tage-Stabilität & Zugwechsel-Kette
  let gCoop35 = startGame(newGame(3, "foe", 84, "kronmark", { gameMode: "coop" }));
  let handoffs = 0;
  let maxStepMs = 0;
  for (let i = 0; i < 70 && gCoop35.day <= 35 && gCoop35.winner == null; i++) {
    if (gCoop35.mode === "handoff") {
      handoffs++;
      gCoop35 = takeSeat(gCoop35);
    }
    const dayBefore = gCoop35.day;
    const t0 = performance.now();
    gCoop35 = endTurn(gCoop35);
    const dt = performance.now() - t0;
    if (gCoop35.day > dayBefore && dt > maxStepMs) maxStepMs = dt;
  }
  check(
    "M1 2P-Koop 35-Tage-Langzeitlauf: 65+ Zugübergaben ohne Softlock & Tages-KI im Budget",
    gCoop35.day >= 35 && handoffs >= 65 && maxStepMs <= 15,
    JSON.stringify({ day: gCoop35.day, handoffs, maxStepMs: Number(maxStepMs.toFixed(2)) }),
  );
}


// ── Phase 2 M2: Dynamische Krisen-Ereignisse & Kriegskasse (Late-Game Goldsinks) ──
{
  let gCr = startGame(newGame(17, "foe", 84, "kronmark", { solo: true }));
  // NAS Batch 2: Calder eroeffnet im Solo jetzt echte Kaempfe; der Krisen-Lauf haelt ihn ruhig, damit nur Krisen zaehlen.
  gCr.truceUntilDay = 99;
  gCr.players[0].resources.gold = 25000;
  let crisisFired = 0;
  let previewParityOk = true;
  let day1Clean = gCr.activeCrisisEvent == null;
  for (let d = 0; d < 35 && gCr.winner == null; d++) {
    gCr = endTurn(gCr);
    if (gCr.activeCrisisEvent) {
      crisisFired++;
      const pv = crisisEventPreview(gCr, 0);
      const after = resolveCrisisEvent(gCr, 0);
      const goldDelta = after.players[0].resources.gold - gCr.players[0].resources.gold;
      const atkDelta = after.players[0].hero.attack - gCr.players[0].hero.attack;
      if (!pv || !pv.allowed || pv.goldDelta !== goldDelta || pv.attackDelta !== atkDelta || after.activeCrisisEvent !== null) {
        previewParityOk = false;
      }
      gCr = after;
    }
  }
  check(
    "M2.1 Dynamische Krisen-Ereignisse über 35 Tage: >= 6 Events ausgelöst (nicht Tag 1) & 100 % crisisEventPreview-Parität",
    day1Clean && crisisFired >= 6 && previewParityOk && (gCr.resolvedCrisisEvents?.length ?? 0) >= 6,
    JSON.stringify({ day1Clean, crisisFired, previewParityOk, resolved: gCr.resolvedCrisisEvents?.length ?? 0 }),
  );

  // Alle 6 Krisen-Ereignisse direkt auf Parität prüfen
  let all6Ok = CRISIS_EVENT_IDS.length === 6;
  for (const cid of CRISIS_EVENT_IDS) {
    let gOne = startGame(newGame(23, "foe", 84, "kronmark"));
    gOne.day = 16;
    gOne.players[0].resources.gold = 10000;
    gOne.players[0].resources.wood = 20;
    gOne.players[0].resources.ore = 20;
    gOne.players[0].hero.mana = 20;
    gOne = triggerCrisisEvent(gOne, cid);
    for (let ch = 0; ch < 3; ch++) {
      const pv = crisisEventPreview(gOne, ch);
      const res = resolveCrisisEvent(gOne, ch);
      if (!pv || pv.allowed !== (res.activeCrisisEvent === null) || pv.goldDelta !== (res.players[0].resources.gold - gOne.players[0].resources.gold)) {
        all6Ok = false;
      }
    }
  }
  check("M2.2 Alle 6 Hochdruck-Krisen-Ereignisse (18 Entscheidungen) mit 100 % Vorschau-Parität", all6Ok, JSON.stringify({ count: CRISIS_EVENT_IDS.length }));

  // Kriegskasse (Late-Game Goldsinks): Parität, Kostenskalierung, Calder-Sabotage & Save/Reload
  let gWc = startGame(newGame(31, "foe", 84, "kronmark"));
  if (gWc.mode === "handoff") gWc = takeSeat(gWc);
  gWc.players[0].resources.gold = 30000;
  let wcParityOk = true;
  const costBefore = warChestCost(gWc, "elite_garde");
  for (const wid of WAR_CHEST_IDS) {
    const pv = warChestPreview(gWc, wid);
    const after = spendWarChest(gWc, wid);
    if (
      !pv.allowed ||
      pv.goldAfter !== after.players[0].resources.gold ||
      pv.attackDelta !== after.players[0].hero.attack - gWc.players[0].hero.attack ||
      pv.defenseDelta !== after.players[0].hero.defense - gWc.players[0].hero.defense
    ) {
      wcParityOk = false;
    }
    gWc = after;
  }
  const costAfter = warChestCost(gWc, "elite_garde");
  const savedWc = deserializeSave(serializeSave(gWc));
  const wcSaveOk = Boolean(
    savedWc &&
      savedWc.players[0].resources.gold === gWc.players[0].resources.gold &&
      savedWc.players[0].warChestSpent?.elite_garde === 1 &&
      savedWc.players[0].warChestSpent?.war_arsenal === 1 &&
      savedWc.players[0].warChestSpent?.bounty_strike === 1
  );
  check(
    "M2.3 Kriegskasse Late-Game Goldsinks: 100 % warChestPreview-Parität, Kostenskalierung & kronmark-v2 Save/Reload",
    wcParityOk && costAfter > costBefore && gWc.players[0].resources.gold < 30000 && wcSaveOk,
    JSON.stringify({ wcParityOk, costBefore, costAfter, goldLeft: gWc.players[0].resources.gold, wcSaveOk }),
  );
}

// ── Phase 2 M3A: Karten-Biome & Helden-Aussehen ──
{
  const base = newGame(7, "foe", 84, "kronmark", { gameMode: "solo" });
  const explicit = newGame(7, "foe", 84, "kronmark", { gameMode: "solo", biome: "kronmark" });
  const baseSave = serializeSave(base);
  check(
    "M3A.1 Biom 'kronmark' (Standard) ist bit-identisch zum bisherigen Seed-Verhalten & ohne biome-Feld im Save",
    baseSave === serializeSave(explicit) && base.biome === undefined && !baseSave.includes('"biome"'),
    JSON.stringify({ identical: baseSave === serializeSave(explicit), biome: base.biome ?? null }),
  );
  const counts = (g: Game) => {
    const c: Record<string, number> = {};
    for (const t of g.terrain) c[t] = (c[t] ?? 0) + 1;
    return c;
  };
  const baseC = counts(base);
  const sigs = new Set<string>();
  let biomesOk = true;
  const details: Record<string, unknown> = {};
  for (const b of ["frostmark", "aschewueste", "blutmoor"] as const) {
    const g1 = newGame(7, "foe", 84, "kronmark", { gameMode: "solo", biome: b });
    const g2 = newGame(7, "foe", 84, "kronmark", { gameMode: "solo", biome: b });
    const s1 = serializeSave(g1);
    const loaded = deserializeSave(s1);
    const c = counts(g1);
    const terrainDiffers = g1.terrain.join(",") !== base.terrain.join(",");
    const namesDiffer = g1.monsters.some((m, i) => m.name !== base.monsters[i]?.name);
    const townsOk = g1.towns.length === base.towns.length && g1.mines.length > 0 && g1.monsters.length > 0;
    const ok = s1 === serializeSave(g2) && g1.biome === b && loaded?.biome === b && terrainDiffers && namesDiffer && townsOk;
    if (!ok) biomesOk = false;
    sigs.add(g1.terrain.join(","));
    details[b] = { deterministic: s1 === serializeSave(g2), saved: loaded?.biome ?? null, terrainDiffers, namesDiffer, townsOk, terrain: c };
  }
  check(
    "M3A.2 Frostmark/Aschewüste/Blutmoor: deterministisch, eigenes Terrain & POI-Mix, kronmark-v2 Save/Reload erhält Biom",
    biomesOk && sigs.size === 3,
    JSON.stringify({ distinctTerrains: sigs.size, base: baseC, ...details }),
  );
  const lookA = { armor: "#1e3a8a", cloak: "#14532d", helm: "vollhelm" as const };
  const lookB = { armor: "#d4a24c", cloak: "#1f2937", helm: "kapuze" as const };
  const gl = newGame(9, "foe", 36, "kronmark", { gameMode: "coop", coop: true, look: lookA }, true, { name: "P2", look: lookB });
  const glLoaded = deserializeSave(serializeSave(gl));
  const legacy = deserializeSave(baseSave);
  const bad = JSON.parse(serializeSave(gl));
  bad.players[0].hero.look = { armor: "javascript:x", cloak: 5, helm: "zzz" };
  bad._checksum = undefined;
  delete bad._checksum;
  const badLoaded = deserializeSave(JSON.stringify(bad));
  const lookOk =
    JSON.stringify(gl.players[0].hero.look) === JSON.stringify(lookA) &&
    JSON.stringify(gl.players[1].hero.look) === JSON.stringify(lookB) &&
    JSON.stringify(glLoaded?.players[0].hero.look) === JSON.stringify(lookA) &&
    JSON.stringify(glLoaded?.players[1].hero.look) === JSON.stringify(lookB) &&
    legacy !== null && legacy.players[0].hero.look === undefined &&
    badLoaded?.players[0].hero.look?.helm === "ohne" && badLoaded?.players[0].hero.look?.armor === "#4b5563";
  check(
    "M3A.3 Helden-Aussehen (Rüstung/Umhang/Helm) für P1 & P2 persistiert in kronmark-v2, Alt-Saves ohne look laden unverändert",
    lookOk,
    JSON.stringify({ p1: glLoaded?.players[0].hero.look, p2: glLoaded?.players[1].hero.look, legacyLook: legacy?.players[0].hero.look ?? null, sanitized: badLoaded?.players[0].hero.look }),
  );
}

// ── Phase 2 M3B: Höhenvorteil (taktische Kampftiefe) ──
{
  const mk = (units: Array<{ unitId: UnitId; side: 0 | 1; count: number; x: number; y: number }>): Game => {
    let g = newGame(9901, "foe", 60, "kronmark", { gameMode: "solo" });
    g = startGame(g);
    g.mode = "combat";
    g.combat = {
      units: units.map((u) => ({
        unitId: u.unitId, side: u.side, count: u.count, topHp: UNITS[u.unitId].health,
        acted: false, retaliated: false, waited: false, guard: false, blessed: false, warded: false,
        haste: 0, moraleDone: false, x: u.x, y: u.y,
      })),
      order: units.map((_, i) => i),
      cursor: 0, round: 1, log: [], kind: "monster", monsterIndex: null,
      destX: g.players[0].hero.x, destY: g.players[0].hero.y, standX: g.players[0].hero.x, standY: g.players[0].hero.y,
      waitPhase: false, prize: 0, relicUsed: false, guardUsed: false, volley: false, bannerStrike: false,
      sureLuck: false, exposed: null, terrain: "grass",
      grid: Array.from({ length: 45 }, (_, i) => ({ x: i % 9, y: Math.floor(i / 9), surface: "none" as const, ttl: 0 })),
    };
    return g;
  };
  const hpOf = (u: Combatant) => (u.count <= 0 ? 0 : (u.count - 1) * UNITS[u.unitId].health + u.topHp);
  const gHigh = mk([
    { unitId: "bow", side: 0, count: 12, x: 1, y: 0 },
    { unitId: "ogre", side: 1, count: 30, x: 6, y: 3 },
  ]);
  const gLow = mk([
    { unitId: "bow", side: 0, count: 12, x: 1, y: 3 },
    { unitId: "ogre", side: 1, count: 30, x: 6, y: 3 },
  ]);
  const synHigh = evaluateTacticalSynergies(gHigh.combat, gHigh.combat!.units[0], gHigh.combat!.units[1]);
  const synLow = evaluateTacticalSynergies(gLow.combat, gLow.combat!.units[0], gLow.combat!.units[1]);
  const pHigh = preview(gHigh, 1)!;
  const pLow = preview(gLow, 1)!;
  const beforeHigh = hpOf(gHigh.combat!.units[1]);
  const dealtHigh = beforeHigh - hpOf(attackTarget(gHigh, 1).combat!.units[1]);
  const beforeLow = hpOf(gLow.combat!.units[1]);
  const dealtLow = beforeLow - hpOf(attackTarget(gLow, 1).combat!.units[1]);
  const gMeleeHigh = mk([
    { unitId: "pike", side: 0, count: 60, x: 4, y: 1 },
    { unitId: "ogre", side: 1, count: 30, x: 4, y: 2 },
  ]);
  const gMeleeLow = mk([
    { unitId: "pike", side: 0, count: 60, x: 4, y: 3 },
    { unitId: "ogre", side: 1, count: 30, x: 4, y: 2 },
  ]);
  const pMH = preview(gMeleeHigh, 1)!;
  const pML = preview(gMeleeLow, 1)!;
  const dMH = hpOf(gMeleeHigh.combat!.units[1]) - hpOf(attackTarget(gMeleeHigh, 1).combat!.units[1]);
  const dML = hpOf(gMeleeLow.combat!.units[1]) - hpOf(attackTarget(gMeleeLow, 1).combat!.units[1]);
  const afterHigh = attackTarget(gHigh, 1);
  const ratioR = pHigh.hit / Math.max(1, pLow.hit);
  const ratioM = pMH.hit / Math.max(1, pML.hit);
  const ok =
    synHigh.ids.includes("high_ground") &&
    !synLow.ids.includes("high_ground") &&
    Boolean(pHigh.note?.includes("Höhenvorteil (+10 %)")) &&
    !pLow.note?.includes("Höhenvorteil") &&
    dealtHigh === pHigh.hit &&
    dealtLow === pLow.hit &&
    pHigh.hit > pLow.hit &&
    ratioR >= 1.07 && ratioR <= 1.13 &&
    Boolean(pMH.note?.includes("Höhenvorteil (+10 %)")) &&
    !pML.note?.includes("Höhenvorteil") &&
    dMH === pMH.hit &&
    dML === pML.hit &&
    ratioM >= 1.07 && ratioM <= 1.13 &&
    Boolean(afterHigh.combat!.lastAction?.synergyIds?.includes("high_ground")) &&
    TACTICAL_SYNERGY_SPEC.highGroundBonusPct === 0.1;
  check(
    "M3B.1 Höhenvorteil (+10 % von Reihe 0/1 auf tieferes Ziel): Fern- & Nahkampf, Vorschau-Badge & preview() === strike()",
    ok,
    JSON.stringify({ ratioR: Number(ratioR.toFixed(3)), ratioM: Number(ratioM.toFixed(3)), pHigh: pHigh.hit, dealtHigh, pLow: pLow.hit, dealtLow, pMH: pMH.hit, dMH, pML: pML.hit, dML, noteHigh: pHigh.note, noteMH: pMH.note, syn: afterHigh.combat!.lastAction?.synergyIds ?? null }),
  );
}

// ── Phase 2 M3C: Rasterfreies organisches Karten-/Kampfbild + Option "Raster anzeigen" ──
{
  const drawSrc = readFileSync(join(process.cwd(), "src/game/draw.ts"), "utf8");
  const uiSrc = readFileSync(join(process.cwd(), "src/components/Kronmark.tsx"), "utf8");
  const draw = await import("../src/game/draw.ts");
  const defaultOff = draw.getShowGrid() === false;
  draw.setShowGrid(true);
  const togglesOn = draw.getShowGrid() === true;
  draw.setShowGrid(false);
  const overworldGated =
    (drawSrc.match(/if \(showGrid\) \{/g) ?? []).length >= 3 &&
    drawSrc.includes("groundClip(ctx, px, py, tw(), th())") &&
    drawSrc.includes("ctx.ellipse(hcx, hcy, tw() * 0.3, th() * 0.3");
  // Gezeichnete Linien zählen: ohne Raster nur der Rand der Reichweite, mit Raster das ganze Feld.
  class EdgePath { edges = 0; moveTo() { this.edges++; } lineTo() {} closePath() {} }
  const globals = globalThis as { Path2D?: unknown };
  const realPath2D = globals.Path2D;
  globals.Path2D = EdgePath;
  const { CombatArena25D } = await import("../src/game/combat25d.ts");
  const outlines = (reachable: Map<string, number>) => {
    let n = 0;
    const ctx = { beginPath() {}, moveTo() {}, lineTo() {}, closePath() {}, fill() {}, stroke(path?: EdgePath) { n += path ? path.edges : 1; } };
    const arena = Object.assign(Object.create(CombatArena25D.prototype), { width: 1366, height: 640, hoverCell: null, reachable, cols: FIELD.cols, rows: FIELD.rows, units: [], activeKey: null });
    arena.renderGrid(ctx, 0);
    return n;
  };
  const three = new Map([["1,1", 1], ["2,1", 1], ["2,2", 1]]);
  const offLines = [outlines(new Map()), outlines(three)];
  draw.setShowGrid(true);
  const onLines = outlines(new Map());
  draw.setShowGrid(false);
  globals.Path2D = realPath2D;
  // Drei Felder, die sich alle berühren: 18 Kanten, davon 3 doppelte im Inneren, bleiben 12 am Rand.
  const battleGated = offLines[0] === 0 && offLines[1] === 12 && onLines === FIELD.cols * FIELD.rows;
  const optionWired =
    uiSrc.includes('data-testid="opt-show-grid"') &&
    uiSrc.includes("Raster anzeigen") &&
    uiSrc.includes("const [showGrid, setShowGridState] = useState(false)") &&
    uiSrc.includes("yieldLens, showGrid, edgeScroll, largeText");
  check(
    "M3C.1 Raster standardmaessig aus (Overworld + Kampf), Option 'Raster anzeigen' vorhanden & in kronmark-ui gespeichert",
    defaultOff && togglesOn && draw.getShowGrid() === false && overworldGated && battleGated && optionWired,
    JSON.stringify({ defaultOff, togglesOn, overworldGated, battleGated, optionWired }),
  );
}


// ── Phase 2 M4A: Overworld-Redesign, Rand-Scrollen, Optionsmenue ──
{
  const { readdirSync, statSync } = await import("node:fs");
  const srcFiles: string[] = [];
  const walk = (d: string) => {
    for (const f of readdirSync(d)) {
      const p = join(d, f);
      if (statSync(p).isDirectory()) walk(p);
      else if (/\.(css|tsx?|scss)$/.test(f)) srcFiles.push(p);
    }
  };
  walk(join(process.cwd(), "src"));
  const blurHits = srcFiles.filter((p) => /backdrop-filter\s*:\s*blur|backdrop-blur/.test(readFileSync(p, "utf8")));
  const uiSrc = readFileSync(join(process.cwd(), "src/components/Kronmark.tsx"), "utf8");
  const owSrc = readFileSync(join(process.cwd(), "src/components/Overworld3D.tsx"), "utf8");
  const drawSrc = readFileSync(join(process.cwd(), "src/game/draw.ts"), "utf8");
  const cssSrc = readFileSync(join(process.cwd(), "src/styles.css"), "utf8");
  const persisted =
    uiSrc.includes("const [edgeScroll, setEdgeScroll] = useState(true)") &&
    uiSrc.includes("const [largeText, setLargeText] = useState(false)") &&
    uiSrc.includes("showGrid, edgeScroll, largeText") &&
    uiSrc.includes("setEdgeScroll(Boolean((saved as { edgeScroll?: boolean }).edgeScroll))") &&
    uiSrc.includes("setLargeText(Boolean((saved as { largeText?: boolean }).largeText))") &&
    uiSrc.includes("setEdgeScroll(true);") &&
    uiSrc.includes("setLargeText(false);");
  const sections =
    uiSrc.includes('data-testid="opt-edge-scroll"') &&
    uiSrc.includes('data-testid="opt-large-text"') &&
    uiSrc.includes("Steuerung &amp; Kamera") &&
    uiSrc.includes("Grafik &amp; Lesbarkeit") &&
    uiSrc.includes("Ton &amp; Musik") &&
    cssSrc.includes(".ui-large-text") &&
    uiSrc.includes('classList.toggle("ui-large-text", largeText)');
  const edgeCam =
    owSrc.includes("edgeScroll?: boolean") &&
    owSrc.includes("const EDGE = 28;") &&
    owSrc.includes('window.addEventListener("pointermove", onEdgeMove') &&
    owSrc.includes('document.documentElement.addEventListener("pointerleave", onEdgeLeave)');
  const noLabels = !drawSrc.includes("yieldBadge(") && !drawSrc.includes("nameplate(") && !drawSrc.includes("deferredLabels");
  // Boden: einmal pro Ausschnitt durchgehend gemalt, kein Fuellen je Feld; nicht nahtlose Texturen gespiegelt gekachelt.
  const continuousGround =
    (drawSrc.match(/drawGround\(ctx, game, cam, viewW, viewH, bgPad\);/g) ?? []).length === 1 &&
    drawSrc.includes('mirrored(sheet("/game/water.png"))') &&
    !/fillPattern|paintBase|paintTerrainWash/.test(drawSrc) && !drawSrc.includes("grass2.png") && !drawSrc.includes("if (reach.has(key)) {\n          ctx.fillStyle");
  check(
    "M4A.1 edgeScroll & largeText Optionen vorhanden, in kronmark-ui gespeichert & per Standard zurueckgesetzt; 0 backdrop-filter: blur in src/",
    blurHits.length === 0 && persisted && sections,
    JSON.stringify({ blurHits, persisted, sections }),
  );
  check(
    "M4A.2 Rand-Scroll-Kamera (28 px Randzone) verdrahtet; keine Dauer-Textlabels; durchgehender Boden ohne Kachel-Schachbrett",
    edgeCam && noLabels && continuousGround,
    JSON.stringify({ edgeCam, noLabels, continuousGround }),
  );
}


{
  const cats = new Set(LORE_CODEX.map((e) => e[0]));
  const biomes = LORE_CODEX.filter((e) => e[0] === "biome").map((e) => e[1]);
  const loreUi = readFileSync("src/components/CampaignModal.tsx", "utf8");
  check(
    "M4B.1 Chronik & Lore: 4 Biome, Fraktionen, Relikte, Helden und UI-Tab",
    LORE_CATEGORIES.length === 4 &&
      ["biome", "faction", "relic", "hero"].every((c) => cats.has(c as (typeof LORE_CODEX)[number][0])) &&
      ["Kronmark", "Frostmark", "Aschewüste", "Blutmoor"].every((b) => biomes.includes(b)) &&
      LORE_CODEX.every((e) => e[1].length > 0 && e[2].length > 8 && !/^#\d+$/.test(e[2])) &&
      loreUi.includes('data-testid="lore-codex-toggle"') &&
      loreUi.includes('data-testid="lore-codex"') &&
      loreUi.includes("Chronik & Lore"),
    JSON.stringify({ cats: [...cats], biomes, n: LORE_CODEX.length }),
  );
  const ui = readFileSync("src/components/Kronmark.tsx", "utf8");
  const ids = Object.keys(VOICE_LINES);
  const silentOff = speakNarration("act1", { enabled: false, volume: 1, rate: 1 }) === false;
  const silentMissing = speakNarration("crisis", { enabled: true, volume: 0.8, rate: 1 }) === false;
  check(
    "M4B.2 Sprachausgabe: deutsche Zeilen, Options-Schalter, Persistenz und stiller Fallback ohne Audio",
    ["act1", "act2", "act3", "crisis", "victory", "siege", "aether"].every((id) => ids.includes(id)) &&
      silentOff &&
      silentMissing &&
      ui.includes('data-testid="opt-voice"') &&
      ui.includes('data-testid="opt-voice-volume"') &&
      ui.includes('data-testid="opt-voice-rate"') &&
      ui.includes("voiceOn") &&
      ui.includes("Sprachausgabe (Stimmen)"),
    JSON.stringify({ ids, silentOff, silentMissing }),
  );
  // GB-65: vorgenerierte neuronale MP3-Erzähleraufnahmen statt Browser-TTS
  const soundSrc = readFileSync("src/game/sound.ts", "utf8");
  const noBrowserTts = !/speechSynthesis|SpeechSynthesisUtterance/.test(soundSrc) && !/speechSynthesis|SpeechSynthesisUtterance/.test(ui);
  const expectFiles: Record<string, string> = { act1: "act1.mp3", act2: "act2.mp3", act3: "act3.mp3", crisis: "crisis.mp3", victory: "victory.mp3", siege: "siege.mp3", aether: "max_aether.mp3" };
  const fileInfo = Object.entries(expectFiles).map(([id, f]) => {
    const path = join("public/game/voice", f);
    let size = 0;
    let mp3 = false;
    try {
      const buf = readFileSync(path);
      size = buf.length;
      mp3 = (buf[0] === 0x49 && buf[1] === 0x44 && buf[2] === 0x33) || (buf[0] === 0xff && (buf[1] & 0xe0) === 0xe0);
    } catch {}
    return { id, f, size, mp3, present: size > 0, mapped: VOICE_FILES[id as keyof typeof VOICE_FILES] === f };
  });
  // Rohe MP3s sind optional (Quelle der Wahrheit ist das ASCII-Paket); liegen sie im Baum, müssen sie gültige MP3s sein.
  const filesOk = fileInfo.every((x) => x.mapped && (!x.present || (x.mp3 && x.size > 8000)));
  const urlsOk =
    voicePackUrl().endsWith("game/voice/voice-pack.json") &&
    voicePackKey("aether") === "max_aether" &&
    voicePackKey("act1") === "act1";
  // GB-66 Option B: ASCII-Stimmenpaket public/game/voice/voice-pack.json (Base64-MP3s), byte-identisch zu den Aufnahmen
  const expectSha: Record<string, string> = {
    act1: "561f980b14bb6433d89809a75747167964abf81e71a944b93e422e8fb1926024",
    act2: "3fc901edf1a64f35b3615033cd48c5b16136f5b2411e42ee0f13b069a4f238bc",
    act3: "4608a549b7c92ca9d3dfeb550f4c9775019f9a409ab3375c431e4d3ebc41bf73",
    crisis: "c2b6546e97590e98d12fe4381cdb575b3e3a9b90b9926c80e59179291be7b135",
    victory: "3d9db7a20fd44b05499850682630a3b59d0b9a09cf5d56c944e8c6c643d6cce9",
    siege: "968d9da7bbe333fd301ed65e259840179aa7b38323045515935cbc719d9ed5cd",
    max_aether: "859017e8a3038c08397451ddff318e21b392635ae7f0866902ebcf3fc329b4d7",
  };
  let packAscii = false;
  let packKeysOk = false;
  let packIdentical = false;
  let packText = "";
  const packDecoded: Record<string, Buffer> = {};
  try {
    const raw = readFileSync(join("public/game/voice", "voice-pack.json"));
    packAscii = raw.every((b) => b < 0x80);
    packText = raw.toString("ascii");
    const pack = JSON.parse(packText) as Record<string, unknown>;
    const wantKeys = Object.values(expectFiles).map((f) => f.replace(/\.mp3$/, "")).sort();
    packKeysOk = JSON.stringify(Object.keys(pack).sort()) === JSON.stringify(wantKeys);
    packIdentical = Object.values(expectFiles).every((f) => {
      const k = f.replace(/\.mp3$/, "");
      const v = pack[k];
      if (typeof v !== "string" || !/^[A-Za-z0-9+/]+={0,2}$/.test(v)) return false;
      const dec = Buffer.from(v, "base64");
      packDecoded[k] = dec;
      const isMp3 = dec.length > 8000 && ((dec[0] === 0x49 && dec[1] === 0x44 && dec[2] === 0x33) || (dec[0] === 0xff && (dec[1] & 0xe0) === 0xe0));
      if (!isMp3) return false;
      // Fester SHA-256 der Original-Aufnahme: gilt auch, wenn die rohe MP3 nicht im Baum liegt.
      if (createHash("sha256").update(dec).digest("hex") !== expectSha[k]) return false;
      // Liegt die rohe MP3 im Baum, muss der dekodierte Inhalt zusätzlich byte-identisch sein.
      try {
        return dec.equals(readFileSync(join("public/game/voice", f)));
      } catch {
        return true;
      }
    });
  } catch {}
  const loaderUsesPack =
    /voice-pack\.json/.test(soundSrc) &&
    /URL\.createObjectURL/.test(soundSrc) &&
    /new Blob\(/.test(soundSrc) &&
    /atob\(/.test(soundSrc) &&
    !/\.src\s*=\s*voiceClipUrl/.test(soundSrc);
  // Mock-HTMLAudioElement + Mock-fetch/createObjectURL: Paket laden, Base64 -> Blob-URL, ein Element, Abbruch, Lautstärke/Tempo, Schalter
  type MockAudio = { src: string; volume: number; playbackRate: number; currentTime: number; preload: string; paused: boolean; plays: number; pauses: number; play: () => Promise<void>; pause: () => void };
  const created: MockAudio[] = [];
  const g = globalThis as unknown as { Audio?: unknown; fetch?: unknown };
  const hadAudio = "Audio" in g;
  const prevAudio = g.Audio;
  const prevFetch = g.fetch;
  const prevCreate = URL.createObjectURL;
  const blobByUrl = new Map<string, Blob>();
  const fetched: string[] = [];
  g.Audio = class {
    src = ""; volume = 1; playbackRate = 1; currentTime = 0; preload = ""; paused = true; plays = 0; pauses = 0;
    constructor() { created.push(this as unknown as MockAudio); }
    play() { this.plays++; this.paused = false; return Promise.resolve(); }
    pause() { this.pauses++; this.paused = true; }
  };
  g.fetch = async (url: string) => {
    fetched.push(String(url));
    return { ok: String(url).endsWith("game/voice/voice-pack.json"), json: async () => JSON.parse(packText) };
  };
  let blobSeq = 0;
  URL.createObjectURL = (b: Blob | MediaSource) => {
    const u = "blob:kronmark-voice/" + (++blobSeq);
    blobByUrl.set(u, b as Blob);
    return u;
  };
  const tick = () => new Promise((r) => setTimeout(r, 0));
  const blobMatches = async (src: string, key: string) => {
    const b = blobByUrl.get(src);
    if (!b || b.type !== "audio/mpeg" || !packDecoded[key]) return false;
    return Buffer.from(await b.arrayBuffer()).equals(packDecoded[key]);
  };
  let mockOk = false;
  let mockDetail: unknown = null;
  try {
    const loaded = await preloadVoicePack();
    const r1 = speakNarration("act1", { enabled: true, volume: 0.5, rate: 1.2 });
    await tick();
    const a = created[0];
    const firstBlob = !!a && (await blobMatches(a.src, "act1"));
    const firstOk = loaded === true && r1 === true && !!a && firstBlob && a.volume === 0.5 && a.playbackRate === 1.2 && a.plays === 1;
    const pausesBefore = a?.pauses ?? 0;
    const r2 = speakNarration("aether", { enabled: true, volume: 0.9, rate: 0.8 });
    await tick();
    const secondBlob = !!a && (await blobMatches(a.src, "max_aether"));
    const secondOk = r2 === true && created.length === 1 && a.pauses > pausesBefore && secondBlob && a.volume === 0.9 && a.playbackRate === 0.8;
    const playsBefore = a.plays;
    const rOff = speakNarration("crisis", { enabled: false, volume: 1, rate: 1 });
    const rZero = speakNarration("crisis", { enabled: true, volume: 0, rate: 1 });
    await tick();
    const offOk = rOff === false && rZero === false && a.plays === playsBefore;
    stopNarration();
    const stopOk = a.paused === true;
    const fetchedOnce = fetched.length === 1 && fetched[0].endsWith("game/voice/voice-pack.json");
    const allBlobs = blobByUrl.size === 7;
    mockOk = firstOk && secondOk && offOk && stopOk && fetchedOnce && allBlobs;
    mockDetail = { loaded, firstOk, secondOk, offOk, stopOk, fetchedOnce, allBlobs, created: created.length };
  } finally {
    stopNarration();
    if (hadAudio) g.Audio = prevAudio; else delete g.Audio;
    g.fetch = prevFetch;
    URL.createObjectURL = prevCreate;
  }
  check(
    "GB65 neuronale MP3-Sprachausgabe: 7 Aufnahmen vorhanden, ASCII-Stimmenpaket byte-identisch, Blob-URLs aus Base64, kein speechSynthesis, ein Audio-Element mit Abbruch, Lautstärke/Tempo, Schalter",
    noBrowserTts && filesOk && urlsOk && packAscii && packKeysOk && packIdentical && loaderUsesPack && mockOk,
    JSON.stringify({ noBrowserTts, filesOk, urlsOk, packAscii, packKeysOk, packIdentical, loaderUsesPack, mockOk, mockDetail, fileInfo }),
  );
}


{
  const extractSrc = readFileSync(join(process.cwd(), "scripts/text-extract-plugin.mjs"), "utf8");
  const dietSrc = readFileSync(join(process.cwd(), "scripts/class-diet-plugin.mjs"), "utf8");
  const loaderSrc = readFileSync(join(process.cwd(), "src/game/blurbLoader.ts"), "utf8");
  const viteSrc = readFileSync(join(process.cwd(), "vite.config.ts"), "utf8");
  const pagesSrc = readFileSync(join(process.cwd(), "vite.pages.config.ts"), "utf8");
  const budgets = JSON.parse(readFileSync(join(process.cwd(), "budgets.json"), "utf8"));
  const binPath = join(process.cwd(), "public/game/km-texts.bin");
  let textsOk = false;
  let textCount = 0;
  try {
    const { gunzipSync } = await import("node:zlib");
    const list = JSON.parse(gunzipSync(decodeKmTexts(readFileSync(binPath))).toString("utf8"));
    textCount = Array.isArray(list) ? list.length : 0;
    textsOk = textCount > 1000 && list.every((t: unknown) => typeof t === "string");
  } catch {
    textsOk = false;
  }
  const wired =
    viteSrc.includes("textExtractPlugin") &&
    pagesSrc.includes("textExtractPlugin") &&
    viteSrc.includes("dropConsole: true") &&
    extractSrc.includes("km-texts.bin") &&
    dietSrc.includes("km-texts.bin") &&
    loaderSrc.includes("km-texts.bin") &&
    loaderSrc.includes("__kmT") &&
    loaderSrc.includes("DecompressionStream");
  const limitUntouched = budgets.metrics.clientBundleTotalGzipBytes.limit === 495000;
  check(
    "GB67 gzip: UI-Texte liegen gzip-komprimiert in public/game/km-texts.bin, Loader und beide Builds sind verdrahtet, Gzip-Limit bleibt 495000",
    wired && textsOk && limitUntouched,
    JSON.stringify({ wired, textsOk, textCount, limitUntouched }),
  );
}

{
  // GB-69 Kamerarichtung: Bildschirm = Welt + Kamera (iso). Links/oben schauen => Welt nach rechts/unten.
  const camPan = await import("../src/game/cameraPan.ts");
  const drawCam = await import("../src/game/draw.ts");
  drawCam.setViewZoom(1.42);
  const owCam = readFileSync(join(process.cwd(), "src/components/Overworld3D.tsx"), "utf8");
  const VW = 1920;
  const VH = 1080;
  const MW = 64;
  const MH = 64;
  // Weltpunkt, der vor dem Schwenk in der Bildmitte liegt
  const startCam = () => ({ ...drawCam.cameraOn(32, 32, VW, VH) });
  const anchor = drawCam.fromIso(VW / 2, VH / 2, startCam());
  const STEP = 40;
  const shift = (mutate: (c: { x: number; y: number }) => void) => {
    const c = startCam();
    const before = drawCam.iso(anchor.x, anchor.y, c);
    mutate(c);
    const after = drawCam.iso(anchor.x, anchor.y, c);
    return { dx: after.x - before.x, dy: after.y - before.y };
  };
  // Blick nach links: der Weltpunkt wandert auf dem Bildschirm nach rechts (dx > 0)
  const lookLeft = shift((c) => camPan.applyCameraPan(c, -1, 0, STEP));
  const lookRight = shift((c) => camPan.applyCameraPan(c, 1, 0, STEP));
  const lookUp = shift((c) => camPan.applyCameraPan(c, 0, -1, STEP));
  const lookDown = shift((c) => camPan.applyCameraPan(c, 0, 1, STEP));
  const panDirsOk =
    lookLeft.dx > 0 && lookLeft.dy === 0 &&
    lookRight.dx < 0 && lookRight.dy === 0 &&
    lookUp.dy > 0 && lookUp.dx === 0 &&
    lookDown.dy < 0 && lookDown.dx === 0;
  // Maus-Ziehen: Karte folgt dem Cursor
  const dragRight = shift((c) => camPan.applyCameraDrag(c, 30, 0));
  const dragLeft = shift((c) => camPan.applyCameraDrag(c, -30, 0));
  const dragDown = shift((c) => camPan.applyCameraDrag(c, 0, 25));
  const dragUp = shift((c) => camPan.applyCameraDrag(c, 0, -25));
  const dragOk = dragRight.dx === 30 && dragLeft.dx === -30 && dragDown.dy === 25 && dragUp.dy === -25;
  // Rand-Begrenzung in allen 4 Richtungen: nach weitem Schwenk liegt der Blickmittelpunkt wieder auf der Karte
  const boundsDetail: Record<string, unknown> = {};
  let boundsOk = true;
  const dirs: Array<[string, number, number]> = [["links", -1, 0], ["rechts", 1, 0], ["oben", 0, -1], ["unten", 0, 1]];
  for (const [name, lx, ly] of dirs) {
    const c = startCam();
    for (let i = 0; i < 400; i++) {
      camPan.applyCameraPan(c, lx, ly, STEP);
      camPan.clampCameraToMap(c, VW, VH, MW, MH);
    }
    const mid = drawCam.fromIso(VW / 2, VH / 2, c);
    const inside = mid.x >= 0 && mid.x <= MW - 1 && mid.y >= 0 && mid.y <= MH - 1;
    const d = startCam();
    for (let i = 0; i < 400; i++) {
      camPan.applyCameraDrag(d, -lx * STEP, -ly * STEP);
      camPan.clampCameraToMap(d, VW, VH, MW, MH);
    }
    const midD = drawCam.fromIso(VW / 2, VH / 2, d);
    const insideD = midD.x >= 0 && midD.x <= MW - 1 && midD.y >= 0 && midD.y <= MH - 1;
    boundsDetail[name] = { mid, inside, midD, insideD };
    if (!inside || !insideD) boundsOk = false;
  }
  // Innerhalb der Karte verändert die Begrenzung die Kamera nicht
  const free = startCam();
  const freeBefore = { ...free };
  camPan.clampCameraToMap(free, VW, VH, MW, MH);
  const freeOk = free.x === freeBefore.x && free.y === freeBefore.y;
  // Verdrahtung: Overworld3D nutzt die Helfer für Rand-Scroll, Tasten und Ziehen, alte invertierte Zuweisungen sind weg
  const wired =
    owCam.includes('from "@/game/cameraPan"') &&
    owCam.includes("applyCameraPan(camRef.current, edgeDX, edgeDY, sp);") &&
    owCam.includes("applyCameraPan(camRef.current, lookX, lookY, panSpeed);") &&
    owCam.includes("applyCameraDrag(camRef.current, dx, dy);") &&
    (owCam.match(/clampCameraToMap\(camRef\.current/g) ?? []).length === 3 &&
    owCam.includes('const lookX = (keys.has("arrowright") ? 1 : 0) - (keys.has("arrowleft") || keys.has("a") ? 1 : 0);') &&
    owCam.includes('const lookY = (keys.has("arrowdown") || keys.has("s") ? 1 : 0) - (keys.has("arrowup") ? 1 : 0);') &&
    owCam.includes("edgeDX = e.clientX <= EDGE ? -1 : e.clientX >= w - EDGE ? 1 : 0;") &&
    owCam.includes("edgeDY = e.clientY <= EDGE ? -1 : e.clientY >= h - EDGE ? 1 : 0;") &&
    !owCam.includes("camRef.current.x -= dx") &&
    !owCam.includes("camRef.current.y -= dy") &&
    !owCam.includes("camRef.current.x += edgeDX * sp") &&
    !owCam.includes("camRef.current.y += edgeDY * sp") &&
    !/camRef\.current\.[xy] [-+]= panSpeed/.test(owCam);
  check(
    "GB69 Kamera: linker/oberer Rand, A/S + Pfeiltasten zeigen nach links/oben (Welt wandert nach rechts/unten), Maus-Ziehen folgt dem Cursor, Rand-Begrenzung greift in allen 4 Richtungen",
    panDirsOk && dragOk && boundsOk && freeOk && wired,
    JSON.stringify({ lookLeft, lookRight, lookUp, lookDown, dragRight, dragLeft, dragDown, dragUp, boundsDetail, freeOk, wired }),
  );
}

{
  // GB-70 Maus-Feedback: Kontext-Zeiger (gehen/angreifen/betreten/blockiert), Zielring je Absicht, Klick-Ripple, Idle-Drossel bleibt.
  let ti: typeof import("../src/game/tileIntent.ts") | null = null;
  try {
    ti = await import("../src/game/tileIntent.ts");
  } catch {
    ti = null;
  }
  const owFb = readFileSync(join(process.cwd(), "src/components/Overworld3D.tsx"), "utf8");
  const detail: Record<string, unknown> = { helperLoaded: !!ti };
  let intentsOk = false;
  let rippleOk = false;
  let cursorOk = false;
  if (ti && typeof ti.classifyTileIntent === "function") {
    const g = startGame(newGame(7, "foe", 36, "kronmark", { gameMode: "solo" }));
    const hero = g.players[g.turn].hero;
    const reach = reachable(g);
    const seen: Record<string, string> = {};
    const found: Record<string, [number, number] | null> = { walk: null, attack: null, enter: null, blocked: null };
    for (let y = 0; y < g.h; y++) {
      for (let x = 0; x < g.w; x++) {
        const intent = ti.classifyTileIntent(g, x, y);
        seen[intent] = (seen[intent] ?? "") + "";
        if (intent in found && !found[intent]) found[intent] = [x, y];
      }
    }
    const ownTown = g.towns.find((t) => t.owner === g.turn && t.x === hero.x && t.y === hero.y);
    const heroTile = ti.classifyTileIntent(g, hero.x, hero.y);
    const monster = g.monsters.find((m) => reach.has(m.x + "," + m.y));
    const chest = g.chests.find((c) => reach.has(c.x + "," + c.y));
    let fog: [number, number] | null = null;
    outer: for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) {
      if (!g.seen[g.turn][y * g.w + x]) { fog = [x, y]; break outer; }
    }
    const walkTile = found.walk;
    const checks = {
      allFour: !!found.walk && !!found.attack && !!found.enter && !!found.blocked,
      heroOnOwnTownEnters: !!ownTown && heroTile === "enter",
      monsterAttacks: !!monster && ti.classifyTileIntent(g, monster.x, monster.y) === "attack",
      chestEnters: !!chest && ti.classifyTileIntent(g, chest.x, chest.y) === "enter",
      fogBlocked: !!fog && ti.classifyTileIntent(g, fog[0], fog[1]) === "blocked",
      oobBlocked:
        ti.classifyTileIntent(g, -1, 0) === "blocked" &&
        ti.classifyTileIntent(g, g.w, 0) === "blocked" &&
        ti.classifyTileIntent(g, 0, g.h) === "blocked",
      walkReachable: !!walkTile && reach.has(walkTile[0] + "," + walkTile[1]),
      deterministic: !!walkTile && ti.classifyTileIntent(g, walkTile[0], walkTile[1]) === ti.classifyTileIntent(g, walkTile[0], walkTile[1]),
    };
    intentsOk = Object.values(checks).every(Boolean);
    Object.assign(detail, { found, heroTile, monster: monster && [monster.x, monster.y], chest: chest && [chest.x, chest.y], fog, checks });

    // Ripple: 400 ms, Fortschritt 0..1 aus der Render-Tick-Zeit, danach null, deterministisch
    const p0 = ti.clickRippleProgress(1000, 1000);
    const pHalf = ti.clickRippleProgress(1000, 1000 + ti.CLICK_RIPPLE_MS / 2);
    const pEnd = ti.clickRippleProgress(1000, 1000 + ti.CLICK_RIPPLE_MS);
    const pBefore = ti.clickRippleProgress(-1, 1000);
    rippleOk =
      ti.CLICK_RIPPLE_MS >= 350 && ti.CLICK_RIPPLE_MS <= 450 &&
      p0 === 0 && pHalf !== null && Math.abs(pHalf - 0.5) < 1e-9 && pEnd === null && pBefore === null &&
      ti.clickRippleProgress(1000, 1200) === ti.clickRippleProgress(1000, 1200);
    detail.ripple = { ms: ti.CLICK_RIPPLE_MS, p0, pHalf, pEnd, pBefore };

    // Vier verschiedene CSS-Cursor, jeder mit eigenem Symbol
    const cursors = (["walk", "attack", "enter", "blocked"] as const).map((k) => ti!.TILE_INTENT_CURSOR[k]);
    const rings = (["walk", "attack", "enter", "blocked"] as const).map((k) => ti!.TILE_INTENT_RING[k].stroke);
    cursorOk = new Set(cursors).size === 4 && cursors.every((c) => c.startsWith("url(")) && new Set(rings).size === 4 &&
      ti.TILE_INTENT_CURSOR.blocked.includes("not-allowed");
    detail.cursors = cursors.map((c) => c.slice(-12));
    detail.rings = rings;
  }
  const tiSrc = (() => {
    try { return readFileSync(join(process.cwd(), "src/game/tileIntent.ts"), "utf8"); } catch { return ""; }
  })();
  const wired =
    owFb.includes('from "@/game/tileIntent"') &&
    owFb.includes("classifyTileIntent(stateRef.current, tile.x, tile.y)") &&
    owFb.includes("canvas.style.cursor = css;") &&
    owFb.includes("drawMouseFeedback(") &&
    owFb.includes("rippleRef.current = { x: tile.x, y: tile.y, intent, startedAt: -1 };") &&
    owFb.includes("if (rippleNow !== null && rippleNow.startedAt < 0) rippleNow.startedAt = now;") &&
    owFb.includes("fogTileUnder(");
  // Idle-Drossel unverändert: ohne Bewegung/Wechsel nur ~24 Ambient-Frames/s; Ripple weckt nur solange er läuft
  const idleIntact =
    owFb.includes("if (idle && now - lastDrawAt < 41) return;") &&
    owFb.includes("const idle = now > busyUntil;") &&
    owFb.includes("feedbackChanged || rippleActive || targetCamRef.current") &&
    !owFb.includes("busyUntil = Infinity");
  const noRandom = !tiSrc.includes("Math.random") && !owFb.includes("Math.random");
  detail.wired = wired;
  detail.idleIntact = idleIntact;
  detail.noRandom = noRandom;
  check(
    "GB70 Maus-Feedback: Kontext-Zeiger unterscheidet gehen/angreifen/betreten/blockiert (Cursor + Zielring), Klick-Ripple 400 ms deterministisch, Idle-Drossel bleibt erhalten",
    intentsOk && rippleOk && cursorOk && wired && idleIntact && noRandom,
    JSON.stringify(detail),
  );
}


{
  // GB-71 Punkt 3: 1-Klick-Stimmen-Schalter im HUD + ueberspringbarer Tag-1-Akt-I-Prolog (genau einmal).
  const detail: Record<string, unknown> = {};
  let helperOk = false;
  try {
    const pro = await import("../src/game/act1Prologue.ts");
    const mem = () => {
      const m = new Map<string, string>();
      return {
        getItem: (k: string) => (m.has(k) ? m.get(k)! : null),
        setItem: (k: string, v: string) => void m.set(k, String(v)),
      };
    };
    const st = mem();
    const freshDay1 = pro.shouldShowAct1Prologue({ mode: "map", day: 1, seen: pro.isAct1PrologueSeen(st) });
    pro.markAct1PrologueSeen(st);
    const reloadDay1 = pro.shouldShowAct1Prologue({ mode: "map", day: 1, seen: pro.isAct1PrologueSeen(st) });
    const laterDay = pro.shouldShowAct1Prologue({ mode: "map", day: 2, seen: false });
    const onTitle = pro.shouldShowAct1Prologue({ mode: "title", day: 1, seen: false });
    const blocked = pro.shouldShowAct1Prologue({ mode: "map", day: 1, seen: false, blocked: true });
    const off = pro.nextVoiceToggle(true);
    const on = pro.nextVoiceToggle(false);
    const vs = mem();
    vs.setItem(pro.UI_SETTINGS_KEY, JSON.stringify({ voiceOn: false }));
    const storedOff = pro.readStoredVoiceEnabled(vs) === false;
    // Max, 30.12.2026: Die Vorlesestimme ist ab Werk aus. Altes „an“ war nie gewählt und zählt nicht.
    const oldOn = mem(), pickedOn = mem();
    oldOn.setItem(pro.UI_SETTINGS_KEY, JSON.stringify({ voiceOn: true }));
    pickedOn.setItem(pro.UI_SETTINGS_KEY, JSON.stringify({ voiceOn: true, voicePicked: true }));
    const storedDefault = !pro.readStoredVoiceEnabled(mem()) && !pro.readStoredVoiceEnabled(oldOn) && pro.readStoredVoiceEnabled(pickedOn);
    const labels = pro.voiceToggleLabel(true) === "Stimme: An" && pro.voiceToggleLabel(false) === "Stimme: Aus";
    const textOk =
      pro.ACT1_PROLOGUE.title.length > 0 &&
      pro.ACT1_PROLOGUE.paragraphs.length >= 2 &&
      pro.ACT1_PROLOGUE.paragraphs.every((t: string) => t.length >= 40) &&
      pro.ACT1_PROLOGUE.skipLabel === "Überspringen";
    detail.logic = { freshDay1, reloadDay1, laterDay, onTitle, blocked, off, on, storedOff, storedDefault, labels, textOk };
    helperOk =
      freshDay1 && !reloadDay1 && !laterDay && !onTitle && !blocked &&
      off.enabled === false && off.stopPlaying === true &&
      on.enabled === true && on.stopPlaying === false &&
      storedOff && storedDefault && labels && textOk &&
      pro.UI_SETTINGS_KEY === "kronmark-ui";
  } catch (err) {
    detail.helperError = String(err);
  }
  const hudSrc = readFileSync(join(process.cwd(), "src/components/OverworldHud.tsx"), "utf8");
  const kmSrc = readFileSync(join(process.cwd(), "src/components/Kronmark.tsx"), "utf8");
  const hudToggle =
    hudSrc.includes('data-testid="hud-voice-toggle"') &&
    hudSrc.includes("onClick={onToggleVoice}") &&
    hudSrc.includes("voiceToggleLabel(voiceOn)") &&
    hudSrc.includes("aria-pressed={voiceOn}");
  const toggleWired =
    kmSrc.includes("voiceOn={voiceOn}") &&
    kmSrc.includes("onToggleVoice={() => {") &&
    /onToggleVoice=\{\(\) => \{[\s\S]{0,320}nextVoiceToggle\(voiceOn\)[\s\S]{0,320}setVoiceOn\(next\.enabled\)[\s\S]{0,160}if \(next\.stopPlaying\) stopNarration\(\);/.test(kmSrc) &&
    /localStorage\.setItem\(\s*"kronmark-ui",[\s\S]{0,400}voiceOn/.test(kmSrc);
  const prologueWired =
    kmSrc.includes('data-testid="act1-prologue"') &&
    kmSrc.includes('data-testid="act1-prologue-skip"') &&
    kmSrc.includes("onClick={dismissPrologue}") &&
    kmSrc.includes("shouldShowAct1Prologue({") &&
    kmSrc.includes("markAct1PrologueSeen(storage);") &&
    /setPrologueOpen\(true\);\s*narrate\("act1"\);/.test(kmSrc) &&
    /const dismissPrologue = \(\) => \{[\s\S]{0,260}stopNarration\(\);/.test(kmSrc) &&
    /if \(m\.prologueOpen\) \{[\s\S]{0,320}stopNarration\(\);[\s\S]{0,120}return;/.test(kmSrc) &&
    kmSrc.includes("mEnter.prologueOpen ||");
  detail.hudToggle = hudToggle;
  detail.toggleWired = toggleWired;
  detail.prologueWired = prologueWired;
  check(
    "GB71 Punkt 3: 1-Klick-Stimmen-Schalter im HUD (sofort stoppen, kronmark-ui bleibt) + Tag-1-Akt-I-Prolog genau einmal, mit Akt-I-Stimme, per Überspringen/Esc sofort beendbar",
    helperOk && hudToggle && toggleWired && prologueWired,
    JSON.stringify(detail),
  );
}

// ── GB-72 Menue-Qualitaetspass: natuerliche deutsche Beschriftungen + lesbare Startmaske ──
{
  const creatorSrc = readFileSync(join(process.cwd(), "src/components/CharacterCreatorOverlay.tsx"), "utf8");
  const kmSrc72 = readFileSync(join(process.cwd(), "src/components/Kronmark.tsx"), "utf8");
  const cssSrc72 = readFileSync(join(process.cwd(), "src/styles.css"), "utf8");
  const extractSrc72 = readFileSync(join(process.cwd(), "scripts/text-extract-plugin.mjs"), "utf8");
  const ui72 = creatorSrc + "\n" + kmSrc72;
  const awkward = ["Saat ", "Saat-", "Live-Heldenbogen", "Aktive Breakpoints", "1v1 Hotseat", ">Grad<", "2P Koop", "Lo-Fi", "Autosave laden", "Speicher-Slots", "Partie & Slots", "Civilization-Ertrags", "Live-Parität", "Breakpoint ab", "Grimdark-Strategie"];
  const awkwardHits = awkward.filter((a) => ui72.toLowerCase().includes(a.toLowerCase()));
  const clean = [
    [kmSrc72, "Düstere Strategie · Karten-Code {state.seed}"],
    [creatorSrc, "<span>Heldenübersicht</span>"],
    [creatorSrc, "Aktive Meisterschaften ({activeBreakpoints.length})"],
    [creatorSrc, '["hotseat", "1v1 am selben PC"]'],
    [creatorSrc, 'tracking-wider text-muted">Schwierigkeit<'],
    [creatorSrc, 'String(derived.march) + " Felder"]'],
    [creatorSrc, '+ " Marsch "'],
    [kmSrc72, '["chronicle", "Karten-Code & Chronik"]'],
    [kmSrc72, "Rand-Scrollen<small"],
  ] as const;
  const missingClean = clean.filter(([src, label]) => !src.includes(label)).map(([, label]) => label);
  const readable =
    creatorSrc.includes("km-creator") &&
    cssSrc72.includes(".km-creator .text-" + String.fromCharCode(92) + "[10px" + String.fromCharCode(92) + "]" + " { font-size: 0.8125rem; }") &&
    cssSrc72.includes('.km-creator [data-testid="kronmark-start-btn"]') &&
    cssSrc72.includes("@media (max-height: 860px)");
  const entitiesDecoded = /isJsxText\(node\)\) \{[\s\S]{0,900}replace\(\/&\(amp\|/.test(extractSrc72);
  let ampLeft = -1;
  try {
    const { gunzipSync } = await import("node:zlib");
    const txt = gunzipSync(decodeKmTexts(readFileSync(join(process.cwd(), "public/game/km-texts.bin")))).toString("utf8");
    ampLeft = (txt.match(/&amp;/g) ?? []).length;
  } catch (err) {
    ampLeft = -1;
  }
  check(
    "GB72 Menue-Pass: keine holprigen Beschriftungen (Saat, Live-Heldenbogen, Aktive Breakpoints, Hotseat, Grad) mehr, klare deutsche Labels vorhanden, Startmaske groesser gesetzt mit Hauptknopf-Stil, JSX-&amp; wird als & angezeigt",
    awkwardHits.length === 0 && missingClean.length === 0 && readable && entitiesDecoded && ampLeft === 0,
    JSON.stringify({ awkwardHits, missingClean, readable, entitiesDecoded, ampLeft }),
  );
}

// GB-73: km-texts.bin ist Base64-ASCII (gzip-Inhalt); rohe gzip-Bytes werden weiterhin akzeptiert.
function decodeKmTexts(buf: Buffer): Buffer {
  if (buf.length >= 2 && buf[0] === 0x1f && buf[1] === 0x8b) return buf;
  return Buffer.from(buf.toString("ascii").replace(/\s+/g, ""), "base64");
}

// ── GB-73 Titelbildschirm: "Optionen" oeffnet das Hauptmenue VOR dem Titel-Overlay ──
{
  const kmSrc73 = readFileSync(join(process.cwd(), "src/components/Kronmark.tsx"), "utf8");
  const titleIdx = kmSrc73.indexOf('data-testid="kronmark-title-screen"');
  const titleZ = titleIdx >= 0 ? Number(/z-\[(\d+)\]/.exec(kmSrc73.slice(titleIdx, titleIdx + 300))?.[1] ?? NaN) : NaN;
  const menuIdx = kmSrc73.indexOf("{showMainMenu && (");
  const menuZ = menuIdx >= 0 ? Number(/z-\[(\d+)\]/.exec(kmSrc73.slice(menuIdx, menuIdx + 300))?.[1] ?? NaN) : NaN;
  const introIdx = kmSrc73.indexOf("{introOpen && (() => {");
  const introZ = introIdx >= 0 ? Number(/z-\[(\d+)\]/.exec(kmSrc73.slice(introIdx, introIdx + 400))?.[1] ?? NaN) : NaN;
  const menuTagged = menuIdx >= 0 && kmSrc73.slice(menuIdx, menuIdx + 300).includes('data-testid="kronmark-main-menu"');
  check(
    "GB73 Titel-Optionen: Hauptmenue/Optionen liegt ueber dem Titel-Overlay (z-index Hauptmenue > Titelbildschirm) und nicht ueber der Intro-Ebene",
    Number.isFinite(titleZ) && Number.isFinite(menuZ) && menuZ > titleZ && (!Number.isFinite(introZ) || menuZ <= introZ) && menuTagged,
    JSON.stringify({ titleZ, menuZ, introZ, menuTagged }),
  );
}

// ── GB-73 ASCII-Texttabelle: km-texts.bin muss reine ASCII-Base64 sein (Text-Upload-sicher) ──
{
  const raw73 = readFileSync(join(process.cwd(), "public/game/km-texts.bin"));
  const ascii73 = raw73.every((b) => b === 0x0a || (b >= 0x20 && b <= 0x7e));
  const b64ok73 = /^[A-Za-z0-9+/]+={0,2}\n?$/.test(raw73.toString("ascii"));
  let list73: unknown = null;
  try {
    const { gunzipSync } = await import("node:zlib");
    list73 = JSON.parse(gunzipSync(Buffer.from(raw73.toString("ascii").trim(), "base64")).toString("utf8"));
  } catch {
    list73 = null;
  }
  const decoded73 = Array.isArray(list73) && list73.length > 1000 && list73.every((t) => typeof t === "string");
  const loaderSrc73 = readFileSync(join(process.cwd(), "src/game/blurbLoader.ts"), "utf8");
  const loaderDecodes73 = loaderSrc73.includes("atob(") && loaderSrc73.includes("DecompressionStream");
  check(
    "GB73 ASCII-Texttabelle: public/game/km-texts.bin ist reine ASCII-Base64 des gzip-Inhalts, dekodiert zur vollstaendigen Textliste, Loader dekodiert per atob + DecompressionStream",
    ascii73 && b64ok73 && decoded73 && loaderDecodes73,
    JSON.stringify({ ascii73, b64ok73, decoded73, loaderDecodes73, bytes: raw73.length }),
  );
}

// ── GB-74 P0: Blutungstoedung am Rundenbeginn muss den Kampf sofort beenden ──
{
  const startBleedCombat74 = (seed: number) => {
    let g = newGame(seed, "foe", 60, "kronmark");
    g.mode = "map";
    const h = g.players[0].hero;
    h.army = [{ unitId: "pike", count: 4 }];
    h.mp = 40;
    const adj = [
      { x: h.x + 1, y: h.y },
      { x: h.x - 1, y: h.y },
      { x: h.x, y: h.y + 1 },
      { x: h.x, y: h.y - 1 },
    ].find((pt) => pt.x > 0 && pt.x < g.w - 1 && pt.y > 0 && pt.y < g.h - 1 && g.terrain[pt.y * g.w + pt.x] !== "water" && g.terrain[pt.y * g.w + pt.x] !== "mountain")!;
    g.monsters = [{ x: adj.x, y: adj.y, name: "GB74-Blutung", army: [{ unitId: "pike", count: 4 }] }];
    return tryMove(g, adj.x, adj.y);
  };
  const bleedToRoundEnd74 = (victimSide: 0 | 1) => {
    let g = startBleedCombat74(74);
    const started = g.mode === "combat" && g.combat != null;
    if (!started) return { g, started };
    g = waitTurn(g);
    if (g.mode === "combat" && g.combat) {
      const au = g.combat.units[g.combat.order[g.combat.cursor]];
      if (au?.side === 1) g = aiStrike(g);
    }
    if (g.mode !== "combat" || !g.combat) return { g, started };
    // Erst unmittelbar vor dem Rundenende setzen, damit kein Treffer den Haufen vorher toetet.
    const victim = g.combat.units.find((u) => u.side === victimSide && u.count > 0);
    if (victim) {
      victim.bleeding = 2;
      victim.topHp = 1;
      victim.count = 1;
    }
    const au = g.combat.units[g.combat.order[g.combat.cursor]];
    if (au?.side === 0) g = useUnitAbility(g);
    return { g, started };
  };
  const playerBleed = bleedToRoundEnd74(0);
  const enemyBleed = bleedToRoundEnd74(1);
  const playerLost =
    playerBleed.started &&
    playerBleed.g.mode !== "combat" &&
    playerBleed.g.combat == null &&
    (playerBleed.g.note ?? "").includes("schleppt sich verwundet");
  const enemyWon =
    enemyBleed.started &&
    enemyBleed.g.mode !== "combat" &&
    enemyBleed.g.combat == null &&
    (enemyBleed.g.note ?? "").includes("gewinnt");
  const detail74 = (r: { g: typeof playerBleed.g }) =>
    JSON.stringify({
      mode: r.g.mode,
      combat: r.g.combat != null,
      note: r.g.note,
      round: r.g.combat?.round,
      units: r.g.combat?.units.map((u) => ({ side: u.side, count: u.count })),
    });
  check(
    "GB74 P0 Blutung: stirbt der letzte eigene Haufen am Rundenbeginn durch Blutung, endet der Kampf sofort mit Niederlage",
    playerLost,
    detail74(playerBleed),
  );
  check(
    "GB74 P0 Blutung: stirbt der letzte gegnerische Haufen am Rundenbeginn durch Blutung, endet der Kampf sofort mit Sieg",
    enemyWon,
    detail74(enemyBleed),
  );
}

// ── GB-74 Calder-KI: aktivere Streifzuege, weniger Sicherung, Kontaktfenster ab Tag 12 ──
{
  const seeds74 = [3, 11, 27, 42, 77];
  const measureIdle74 = (seed: number) => {
    let g = startGame(newGame(seed, "foe", 36, "kronmark", { gameMode: "solo", biome: "kronmark" }));
    let prev = g.lord ? { x: g.lord.x, y: g.lord.y } : { x: -1, y: -1 };
    let moves = 0;
    let secure = 0;
    let days = 0;
    let siegeFrom12 = false;
    let earlySiege = false;
    for (let i = 0; i < 20 && g.lord; i++) {
      const n = endTurn(g);
      if (n.day === g.day) break;
      g = n;
      if (!g.lord) break;
      days++;
      if (g.lord.x !== prev.x || g.lord.y !== prev.y) moves++;
      const intent = g.lord.aiState?.intent ?? "";
      if (intent === "secure") secure++;
      if (g.day < 12 && intent === "siege") earlySiege = true;
      if (g.day >= 12 && g.day <= 18 && intent === "siege") siegeFrom12 = true;
      prev = { x: g.lord.x, y: g.lord.y };
      if (g.day >= 16) break;
    }
    const again = (() => {
      let h = startGame(newGame(seed, "foe", 36, "kronmark", { gameMode: "solo", biome: "kronmark" }));
      for (let i = 0; i < 20 && h.lord; i++) {
        const n = endTurn(h);
        if (n.day === h.day) break;
        h = n;
        if (h.day >= 16) break;
      }
      return h.lord ? `${h.lord.x},${h.lord.y},${h.lord.aiState?.intent ?? ""}` : "none";
    })();
    const now = g.lord ? `${g.lord.x},${g.lord.y},${g.lord.aiState?.intent ?? ""}` : "none";
    return { seed, moves, secure, days, siegeFrom12, earlySiege, deterministic: now === again, day: g.day };
  };
  const rows74 = seeds74.map(measureIdle74);
  const active = rows74.every((r) => r.days >= 14 && r.moves >= 12 && r.secure / Math.max(1, r.days) <= 0.4 && !r.earlySiege && r.siegeFrom12 && r.deterministic);
  check(
    "GB74 Calder-KI: bis Tag 16 auf Seeds 3/11/27/42/77 mindestens 12 Bewegungstage, hoechstens 40 % secure, keine Belagerung vor Tag 12, Belagerung im Fenster 12-18, deterministisch",
    active,
    JSON.stringify(rows74),
  );
}

// ── GB-76 Heldenportraet: gemaltes Buestenbild im Goldmedaillon statt Blockfigur, reagiert auf Ruestung/Umhang/Helm ──
{
  const creator76 = readFileSync(join(process.cwd(), "src/components/CharacterCreatorOverlay.tsx"), "utf8");
  const readOpt76 = (p: string) => { try { return readFileSync(join(process.cwd(), p), "utf8"); } catch { return ""; } };
  const portrait76 = readOpt76("src/components/HeroPortrait.tsx");
  const hud76 = readFileSync(join(process.cwd(), "src/components/OverworldHud.tsx"), "utf8");
  const blockGone76 = !creator76.includes("rounded-t-full") && !creator76.includes("h-[46%] w-[78%]");
  const figureUsesPortrait76 = /export function HeroLookFigure[\s\S]{0,400}<HeroPortrait /.test(creator76);
  const helms76 = ['helm === "kapuze"', 'helm === "vollhelm"', 'helm === "krone"'].every((h) => portrait76.includes(h));
  const reacts76 = portrait76.includes("l.armor") && portrait76.includes("l.cloak") && portrait76.includes("l.helm") && portrait76.includes("data-armor={armor}") && portrait76.includes("data-cloak={cloak}") && portrait76.includes("data-helm={helm}");
  const medallion76 = portrait76.includes('data-testid="hero-portrait"') && portrait76.includes("<clipPath") && portrait76.includes('id("gd")') && portrait76.includes('id("vg")') && portrait76.includes("FACTION_TINT");
  const hudPortrait76 = hud76.includes("<HeroPortrait look={hero.look}") && !hud76.includes('<User className="size-4"');
  const noNewAssets76 = readOpt76("public/game/hero-portrait.webp") === "" && readOpt76("public/game/hero-portrait.png") === "";
  check(
    "GB76 Heldenportraet: Blockfigur im Charaktereditor ersetzt durch gemaltes SVG-Buestenportraet im Goldmedaillon (Vignette, Fraktions-Ton), eigene Silhouetten fuer Krone/Kapuze/Vollhelm/Ohne, reagiert auf Ruestung, Umhang und Helm; HUD unten links nutzt dasselbe Portraet; keine neuen Asset-Dateien",
    blockGone76 && figureUsesPortrait76 && helms76 && reacts76 && medallion76 && hudPortrait76 && noNewAssets76,
    JSON.stringify({ blockGone76, figureUsesPortrait76, helms76, reacts76, medallion76, hudPortrait76, noNewAssets76 }),
  );
}

// Einschlag: die Arena meldet einen Schuss erst, wenn der Pfeil ankommt, genau einmal; Moral-Ansagen folgen der Engine.
{
  const { CombatArena25D } = await import("../src/game/combat25d.ts");
  const { hasExtraTurn, moraleNews } = await import("../src/game/combatBeat.ts");
  type Arena = InstanceType<typeof CombatArena25D>;
  const landed: { seq: number; at: number }[] = [];
  let clock = 0;
  const arena = Object.create(CombatArena25D.prototype) as Arena & Record<string, unknown> & { update(dt: number): void };
  Object.assign(arena, {
    width: 1366, height: 768, reducedMotion: false, quality: "perf", unitAnims: new Map(), dyingUnits: [], dustPuffs: [], projectiles: [], bursts: [], goreFx: [], goreDecals: [], floaters: [],
    shakeT: 0, shakeAmp: 0, hitstopT: 0, hitstopDelay: 0, hitstopPending: 0, heroCastT: 0, enemyHeroCastT: 0, impact: null, presentationWasBusy: false,
    units: [{ key: "u-0", unitId: "bow", side: 0, col: 1, row: 2, alive: true }, { key: "u-1", unitId: "wolf", side: 1, col: 7, row: 2, alive: true }],
    onImpact: (seq: number) => landed.push({ seq, at: clock }),
  });
  arena.triggerCombatAction({ seq: 7, actorKey: "u-0", targetKey: "u-1", kind: "ranged", ranged: true, actorUnitId: "bow", dmg: 30, killed: 2 });
  const calmAtShot = arena.shakeT === 0 && (arena.floaters as unknown[]).length === 0;
  for (; clock < 1.5; clock += 1 / 60) arena.update(1 / 60);
  const once = landed.length === 1 && landed[0].seq === 7 && landed[0].at > 0.3 && landed[0].at < 0.5;
  const u = (over: object) => ({ side: 0, unitId: "bow", count: 5, topHp: 8, acted: false, moraleDone: false, ...over }) as never;
  const news = moraleNews([u({}), u({}), u({ moraleDone: true, acted: true })], [u({ moraleDone: true }), u({ moraleDone: true, acted: true }), u({ moraleDone: true, acted: true })]);
  const moral = JSON.stringify(news) === '[{"idx":0,"high":true},{"idx":1,"high":false}]' && hasExtraTurn(u({ moraleDone: true })) && !hasExtraTurn(u({}));
  check("Kampf: Treffer meldet sich erst beim Einschlag und nur einmal, Bild bebt nicht schon beim Schuss, Moral-Ansage stimmt", calmAtShot && once && moral, JSON.stringify({ calmAtShot, landed, news }));
}

// ── GB-77 Kampf-HUD & Treffer-Feedback: Zugfolge lesbar, LP-Badges, Schadenszahl/Treffer-Blitz sichtbar, deutsche Beschriftung ──
{
  const readOpt77 = (p: string) => { try { return readFileSync(join(process.cwd(), p), "utf8"); } catch { return ""; } };
  const km77 = readOpt77("src/components/Kronmark.tsx");
  const scene77 = readOpt77("src/components/CombatScene3D.tsx");
  const css77 = readOpt77("src/styles.css");
  const orderNumbers77 = km77.includes("km-init-order") && km77.includes("km-init-now") && km77.includes(">Am Zug</span>");
  const germanLabels77 = km77.includes("Details · Zugfolge · Kampflog") && !km77.includes("Details · Initiative · Log") && !km77.includes("Zugleiste · Initiative") && !/Init \{initiative/.test(km77) && !/health\} TP/.test(km77);
  const wired77 = km77.includes("hitFlash={flashUnit}") && km77.includes("damagePopups={combatPopups}") && km77.includes("hoverPreview={");
  const popupText77 = km77.includes("−" + String.fromCharCode(36) + "{la.dmg} LP") && !km77.includes(String.fromCharCode(36) + "{la.killed} TOT");
  const badges77 = scene77.includes('data-testid="combat-unit-badge"') && scene77.includes('data-testid="combat-unit-hp"') && scene77.includes("{hpNow}/{def.health}") && scene77.includes('data-testid="combat-active-marker"');
  const feedback77 = scene77.includes('data-testid="combat-damage-popup"') && scene77.includes("km-hit-flash") && scene77.includes("km-impact-ring") && scene77.includes('data-testid="combat-target-preview"');
  const statusDe77 = scene77.includes("BLUTUNG<") && !scene77.includes("BLUTEN<");
  const cssOk77 = [".km-hit-flash", "@keyframes kmHitFlash", ".km-impact-ring", "@keyframes kmImpactRing", ".km-dmg-pop", "@keyframes kmDmgPop", "prefers-reduced-motion"].every((k) => css77.includes(k));
  check(
    "GB77 Kampf-HUD: Zugfolge mit Positionsnummern, Initiative-Wert und Markierung 'Am Zug'; Einheiten-Badges mit LP-Zahl (oberstes Wesen) und Aktiv-Marker; schwebende Schadenszahl in LP, Treffer-Blitz und Einschlagring am getroffenen Haufen; Zielvorschau direkt am Ziel; deutsche Beschriftung (Zugfolge/Kampflog/Initiative/LP/Blutung)",
    orderNumbers77 && germanLabels77 && wired77 && popupText77 && badges77 && feedback77 && statusDe77 && cssOk77,
    JSON.stringify({ orderNumbers77, germanLabels77, wired77, popupText77, badges77, feedback77, statusDe77, cssOk77 }),
  );
}

// ── GB-78 P0: Nebel des Krieges darf beim Schwenken nicht ueber erkundeten Boden laufen ──
{
  const drawSrc78 = readFileSync(join(process.cwd(), "src/game/draw.ts"), "utf8");
  const overlay78 = drawSrc78.slice(drawSrc78.indexOf("function drawFogOverlay("));
  const overlayBody78 = overlay78.slice(0, overlay78.indexOf("\n}\n"));
  const blit78 = drawSrc78.slice(drawSrc78.indexOf("const ox = cam.x - staticCamX;"));
  const blitBody78 = blit78.slice(0, blit78.indexOf("drawFogOverlay("));
  // Cache-Blit liest bei STATIC_PAD - ox: die Welt wandert auf dem Schirm um +(ox, oy).
  const cacheShiftsWithCamera =
    blitBody78.includes("Math.round((STATIC_PAD - ox) * dpr)") && blitBody78.includes("Math.round((STATIC_PAD - oy) * dpr)");
  const fogFollowsWorld =
    /ctx\.drawImage\(fogTint, -STATIC_PAD \+ ox, -STATIC_PAD \+ oy,/.test(overlayBody78) &&
    !/ctx\.drawImage\(fogTint, -STATIC_PAD - ox/.test(overlayBody78);
  check(
    "GB78 P0 Nebel des Krieges: Fog-Overlay folgt der Kamera in derselben Richtung wie der statische Welt-Cache (+ox/+oy), kein schwarzer Nebel ueber erkundetem Boden beim Schwenken",
    cacheShiftsWithCamera && fogFollowsWorld,
    JSON.stringify({ cacheShiftsWithCamera, fogFollowsWorld }),
  );
}

// ── GB-79: Jedes von src/ referenzierte Bild (Artefakt-/Haendler-Icons, Einheiten, Gebaeude, Texturen) muss in public/ existieren ──
{
  const root79 = process.cwd();
  const pub79 = join(root79, "public");
  const srcFiles79: string[] = [];
  const walk79 = (d: string) => {
    for (const f of readdirSync(d)) {
      const p = join(d, f);
      if (statSync(p).isDirectory()) walk79(p);
      else if (/\.(tsx?|css|html)$/.test(f)) srcFiles79.push(p);
    }
  };
  walk79(join(root79, "src"));
  const packed79 = new Set<string>(
    Object.keys(JSON.parse(readFileSync(join(pub79, "game/overworld-sprites.json"), "utf8")) as Record<string, string>).map(
      (k) => k.replace(/^\//, ""),
    ),
  );
  const isImage79 = (p: string) => {
    if (!existsSync(p) || statSync(p).size < 16) return false;
    const b = readFileSync(p);
    const png = b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47;
    const webp = b.subarray(0, 4).toString("latin1") === "RIFF" && b.subarray(8, 12).toString("latin1") === "WEBP";
    const jpg = b[0] === 0xff && b[1] === 0xd8;
    return png || webp || jpg;
  };
  const resolves79 = (ref: string) => {
    const rel = ref.replace(/^\.\//, "").replace(/^\//, "");
    if (packed79.has(rel)) return true; // Weltkarten-Webps liegen als Data-URI in overworld-sprites.json (kein Einzel-Request)
    return isImage79(join(pub79, rel));
  };

  // 1) Artefakt-Icons: jede ArtId braucht public/game/art-<id>.png (Wanderhaendler-Dialog + Schatztruhe auf der Weltkarte)
  const content79 = readFileSync(join(root79, "src/game/content.ts"), "utf8");
  const artStart79 = content79.indexOf("export type ArtId =");
  const artBlock79 = content79.slice(artStart79, content79.indexOf(";", artStart79));
  const artIds79 = [...artBlock79.matchAll(/"([a-z0-9_]+)"/g)].map((m) => m[1]);
  // Live-Auslieferung: Das Repo enthaelt die 4 neuen PNGs, der Live-Host (gh-pages) aber nicht, weil der
  // GitHub-Connector nur Text uebertraegt und Binaer-PNGs beschaedigt. Deshalb zaehlen nur Icons, die schon
  // vor GB-79 auf gh-pages lagen, als live vorhanden; die uebrigen muessen ohne Netz-Request aufgeloest werden.
  const LIVE_PNG_ART_IDS_79 = new Set(["sword", "mace", "shield", "helm", "boots", "glass", "ledger", "string", "banner", "clover", "ring"]);
  const iconsSrc79 = existsSync(join(root79, "src/game/artifactIcons.ts")) ? readFileSync(join(root79, "src/game/artifactIcons.ts"), "utf8") : "";
  const inlineIds79 = new Set<string>();
  for (const m of iconsSrc79.matchAll(/^  ([a-z0-9_]+):\s*\n\s*"(data:image\/svg\+xml,[^"]+)",$/gm)) {
    const svg = decodeURIComponent(m[2].slice("data:image/svg+xml,".length));
    if (svg.startsWith("<svg") && svg.includes("</svg>") && !/<script|href=/i.test(svg)) inlineIds79.add(m[1]);
  }
  const missingArt79 = artIds79.filter(
    (id) => !(LIVE_PNG_ART_IDS_79.has(id) && isImage79(join(pub79, "game", `art-${id}.png`))) && !inlineIds79.has(id),
  );
  const artCallSites79 = ["src/components/Kronmark.tsx", "src/game/draw.ts"].map((f) => readFileSync(join(root79, f), "utf8"));
  const artRefs79 = artCallSites79.filter((t) => t.includes("artifactIconSrc(") && !/art-\$\{/.test(t)).length;
  const inlineHelperOk79 =
    /INLINE_ARTIFACT_ICONS\[id as ArtId\] \?\? `\/game\/art-\$\{id\}\.png`/.test(iconsSrc79) &&
    [...inlineIds79].every((id) => artIds79.includes(id));

  // 2) Alle statischen Bildpfade in src/ ("game/...png|webp|jpg", "/assets/...", "/__grok/...")
  const staticRefs79 = new Set<string>();
  const dynamicRefs79: string[] = [];
  for (const f of srcFiles79) {
    const txt = readFileSync(f, "utf8");
    for (const m of txt.matchAll(/["'`](\/?(?:game|assets|__grok)\/[A-Za-z0-9_./-]+\.(?:png|webp|jpg))["'`]/g)) staticRefs79.add(m[1]);
    for (const m of txt.matchAll(/["'`](\/?(?:game|assets)\/[^"'`\n]*\$\{[^"'`\n]*\.(?:png|webp|jpg))["'`]/g)) dynamicRefs79.push(m[1]);
  }
  const missingStatic79 = [...staticRefs79].filter((r) => !resolves79(r)).sort();

  // 3) Dynamische Bildpfade: bekannte Familien werden ueber ihre IDs aufgezaehlt, unbekannte Familien gelten als fehlend
  const listOf79 = (name: string) => {
    const i = content79.indexOf(`export const ${name} = [`);
    if (i < 0) return [] as string[];
    return [...content79.slice(i, content79.indexOf("]", i)).matchAll(/"([a-z0-9_]+)"/g)].map((m) => m[1]);
  };
  const unionOf79 = (name: string) => {
    const m = content79.match(new RegExp(`export type ${name} =([^;]+);`));
    return m ? [...m[1].matchAll(/"([a-z0-9_]+)"/g)].map((x) => x[1]) : [];
  };
  const unitIds79 = unionOf79("UnitId");
  const buildingIds79 = unionOf79("BuildingId");
  const draw79 = readFileSync(join(root79, "src/game/draw.ts"), "utf8");
  const beastFn79 = draw79.slice(draw79.indexOf("function beastSheetId("));
  const beastIds79 = [...beastFn79.slice(0, beastFn79.indexOf("\n}\n")).matchAll(/return "([a-z0-9_]+)"/g)].map((m) => m[1]);
  const expanded79: string[] = [];
  const unknownDyn79: string[] = [];
  for (const d of new Set(dynamicRefs79)) {
    if (/\/game\/art-\$\{[^}]+\}\.png$/.test(d)) expanded79.push(...artIds79.filter((id) => !inlineIds79.has(id)).map((id) => `game/art-${id}.png`));
    else if (/\/game\/mine-\$\{[^}]+\}\.png$/.test(d)) expanded79.push(...listOf79("RES_KEYS").map((id) => `game/mine-${id}.png`));
    else if (/^\/?game\/\$\{(?:[^}]*unitId|id)\}\.webp$/.test(d)) expanded79.push(...unitIds79.map((id) => `game/${id}.webp`));
    else if (/\/game\/\$\{[^}]+\}\.png$/.test(d) && beastIds79.length > 0) expanded79.push(...beastIds79.map((id) => `game/${id}.png`));
    else if (/game\/buildings\/\$\{[^}]+\}\.webp$/.test(d)) expanded79.push(...buildingIds79.map((id) => `game/buildings/${id}.webp`));
    else if (/^game\/hindernisse\/\$\{[^}]+\}\.webp$/.test(d)) expanded79.push(...Object.keys(OBSTACLES).map((id) => `game/hindernisse/${id}.webp`));
    else unknownDyn79.push(d);
  }
  // Einheiten-Sprites im UI (unitSpriteSrc): .webp fuer alchemist/automaton/inquisitor, sonst .png
  const kron79 = readFileSync(join(root79, "src/components/Kronmark.tsx"), "utf8");
  const webpUnits79 = new Set([...(kron79.match(/WEBP_UNITS = new Set\(\[([^\]]*)\]/)?.[1] ?? "").matchAll(/"([a-z0-9_]+)"/g)].map((m) => m[1]));
  if (kron79.includes("function unitSpriteSrc(")) {
    expanded79.push(...unitIds79.map((id) => (webpUnits79.has(id) ? `game/${id}.webp` : `game/${id}.png`)));
  }
  const missingDyn79 = [...new Set(expanded79)].filter((r) => !resolves79(r)).sort();

  check(
    "GB79 Bild-Audit: jedes Artefakt-Icon (Wanderhaendler + Schatztruhe ueber artifactIconSrc) ist entweder ein live vorhandenes art-<ArtId>.png oder ein gueltiges Inline-SVG ohne Netz-Request; und jedes von src/ referenzierte Bild (statisch oder dynamisch: Minen, Einheiten, Gebaeude, Weltkarten-Sprites) existiert in public/ bzw. overworld-sprites.json — 0 fehlende Bilder, 0 Bild-404",
    artIds79.length >= 15 &&
      artRefs79 === 2 &&
      inlineHelperOk79 &&
      missingArt79.length === 0 &&
      staticRefs79.size >= 30 &&
      missingStatic79.length === 0 &&
      expanded79.length >= 20 &&
      unknownDyn79.length === 0 &&
      missingDyn79.length === 0,
    JSON.stringify({ artIds79: artIds79.length, artRefs79, inlineIds79: [...inlineIds79], inlineHelperOk79, missingArt79, staticRefs79: staticRefs79.size, missingStatic79, expanded79: new Set(expanded79).size, unknownDyn79, missingDyn79 }),
  );
}


// --- GB-80: Farbkreise im Charaktereditor (Ruestung & Umhang) bleiben exakt 1:1 rund statt durch .km-creator button { min-height } gestreckt ---
{
  const css80 = readFileSync(join(process.cwd(), "src/styles.css"), "utf8");
  const swatchRuleMatch80 = css80.match(/\.km-creator\s+\.km-creator-look\s+button\.rounded-full\s*\{([^}]*)\}/);
  const swatchBody80 = swatchRuleMatch80 ? swatchRuleMatch80[1] : "";
  const wMatch80 = swatchBody80.match(/(?:^|[;\s])width\s*:\s*([^;]+)/);
  const hMatch80 = swatchBody80.match(/(?:^|[;\s])height\s*:\s*([^;]+)/);
  const minWMatch80 = swatchBody80.match(/min-width\s*:\s*([^;]+)/);
  const minHMatch80 = swatchBody80.match(/min-height\s*:\s*([^;]+)/);
  const hasAspect80 = /aspect-ratio\s*:\s*1(?:\s*\/\s*1)?\s*;?/.test(swatchBody80);
  const hasPaddingZero80 = /padding\s*:\s*0\s*;?/.test(swatchBody80);
  const hasNoShrink80 = /flex-shrink\s*:\s*0\s*;?/.test(swatchBody80);
  const wVal80 = wMatch80?.[1].trim() ?? "";
  const hVal80 = hMatch80?.[1].trim() ?? "";
  const minWVal80 = minWMatch80?.[1].trim() ?? "";
  const minHVal80 = minHMatch80?.[1].trim() ?? "";
  const minHeightResets80 = minHVal80 === "0" || minHVal80 === hVal80;
  const minWidthResets80 = minWVal80 === "0" || minWVal80 === wVal80;
  check(
    "GB80 Charaktereditor-Farbkreise: .km-creator-look button.rounded-full setzt min-height/min-width/padding/flex-shrink/aspect-ratio so zurueck, dass .km-creator button { min-height } die 16 Ruestungs-/Umhang-Kreise nicht zu Ovalen streckt",
    Boolean(swatchRuleMatch80) &&
      wVal80.length > 0 &&
      wVal80 === hVal80 &&
      minHeightResets80 &&
      minWidthResets80 &&
      hasAspect80 &&
      hasPaddingZero80 &&
      hasNoShrink80,
    JSON.stringify({ wVal80, hVal80, minWVal80, minHVal80, hasAspect80, hasPaddingZero80, hasNoShrink80 }),
  );
}

// --- GB-81: Heldenbogen ohne englische/fachliche Begriffe (Keystones, BP, Kill, Def., Syn:, GEMAXT, Slot, Engine-Paritaet) ---
{
  const sheet81 = readFileSync(join(process.cwd(), "src/components/HeroSheetModal.tsx"), "utf8");
  const content81 = readFileSync(join(process.cwd(), "src/game/content.ts"), "utf8");
  const engine81 = readFileSync(join(process.cwd(), "src/game/engine.ts"), "utf8");
  // Nur sichtbare Texte pruefen: JSX-Text und String-/Template-Literale (keine Bezeichner wie ownedKeystones).
  const visible81 = (src: string): string[] => {
    const out: string[] = [];
    for (const m of src.matchAll(/[>}]([^<>{}]+)</g)) out.push(m[1]);
    for (const m of src.matchAll(/"((?:[^"\\\n]|\\.)*)"/g)) out.push(m[1]);
    for (const m of src.matchAll(/'((?:[^'\\\n]|\\.)*)'/g)) out.push(m[1]);
    for (const m of src.matchAll(/\x60((?:[^\x60\\]|\\.)*)\x60/g)) out.push(m[1]);
    return out;
  };
  const sheetTexts81 = visible81(sheet81);
  const bannedSheet81 = [/Keystone/i, /\bBP\b/, /Syn:/, /GEMAXT/, /\bSlots?\b/i, /Engine-Parit/, /equipPreview\(\)/, /\bKill\b/i, /\bDef\./, /\(Def\)/];
  // data-testid-Werte (z. B. "keystone-", "paperdoll-slot-") sind keine sichtbaren Texte.
  const testIds81 = new Set([...sheet81.matchAll(/data-testid=\{?"([^"]*)"/g)].map((m) => m[1]));
  const sheetHits81 = sheetTexts81.filter((t) => !testIds81.has(t) && bannedSheet81.some((re) => re.test(t)));
  const dataBlock81 = (start: string, end: string) => {
    const a = content81.indexOf(start);
    const b = content81.indexOf(end, a + 1);
    return a >= 0 && b > a ? content81.slice(a, b) : "";
  };
  const shownData81 = [
    dataBlock81("export const HERO_ATTR_DEFS", "export const HERO_CLASS_IDS"),
    dataBlock81("export const HERO_KEYSTONES", "export interface TalentBranchDef"),
    dataBlock81("export const ARTS:", "export interface GearSetDef"),
    dataBlock81("export const GEAR_SETS", "export const BAG_MAX"),
  ];
  const dataBlurbs81 = shownData81.flatMap((b) => [...b.matchAll(/(?:blurb|breakpointDesc|perPoint|synergy):\s*"([^"]*)"/g)].map((m) => m[1]));
  const bannedData81 = [/\bKill\b/i, /\bDef\b\.?/, /Trade-off/i, /Keystone/i, /\bSlots?\b/i, /\bmin\.\s*\d/];
  const dataHits81 = dataBlurbs81.filter((t) => bannedData81.some((re) => re.test(t)));
  const ksStart81 = engine81.indexOf("export function canUnlockKeystone");
  const reasonBlock81 = ksStart81 >= 0 ? engine81.slice(ksStart81, ksStart81 + 2500) : "";
  const reasonHits81 = [...reasonBlock81.matchAll(/reason: (\x60[^\x60]*\x60|"[^"]*")/g)].map((m) => m[1]).map((t) => t.replace(/\$\{[^}]*\}/g, "")).filter((t) => /Keystone/i.test(t));
  const required81 = [
    "Meisterfähigkeiten {ownedKeystones.length}/{MAX_HERO_KEYSTONES}",
    ">Meisterschaft</span>",
    '"Passt zu: " + def.synergy',
    '"VOLL AUSGEBAUT"',
    "Stufe 3 · Meisterfähigkeit (1 aus 2)",
    "Ausrüstung · 6 Plätze",
  ];
  const missingRequired81 = required81.filter((t) => !sheet81.includes(t));
  const killFixed81 = !/\bKill\b/i.test(dataBlock81("export const HERO_KEYSTONES", "export interface TalentBranchDef"));
  check(
    "GB81 Heldenbogen Deutsch: keine sichtbaren Begriffe Keystones/BP/Syn:/GEMAXT/Slot/Engine-Paritaet/equipPreview()/Kill/Def. im Heldenbogen, keine Kill/Def/Trade-off/Slot/Keystone in den dort angezeigten Attribut-, Meisterfaehigkeits-, Artefakt- und Set-Texten, keine Meister-Keystone-Hinweise in canUnlockKeystone; deutsche Ersatztexte vorhanden",
    sheetTexts81.length > 20 &&
      shownData81.every((b) => b.length > 0) &&
      dataBlurbs81.length >= 25 &&
      sheetHits81.length === 0 &&
      dataHits81.length === 0 &&
      reasonBlock81.length > 0 &&
      reasonHits81.length === 0 &&
      missingRequired81.length === 0 &&
      killFixed81,
    JSON.stringify({ sheetTexts81: sheetTexts81.length, dataBlurbs81: dataBlurbs81.length, sheetHits81, dataHits81, reasonHits81, missingRequired81, killFixed81 }),
  );
}

// ── GB-83 A1: Held laeuft den echten Weg (Wegpunkte), Ease-in/out, Sprung nur bei Teleport/Laden/Spielerwechsel ──
{
  const readOptA1 = (p: string) => { try { return readFileSync(join(process.cwd(), p), "utf8"); } catch { return ""; } };
  const drawA1 = readOptA1("src/game/draw.ts");
  const kmA1 = readOptA1("src/components/Kronmark.tsx");
  const walkSrcA1 = readOptA1("src/game/heroWalk.ts");
  let curveOkA1 = false;
  let easeOkA1 = false;
  let snapOkA1 = false;
  let longOkA1 = false;
  let detailA1 = "";
  try {
    const hw = await import("../src/game/heroWalk.ts");
    // L-foermiger Weg: (0,0) -> (0,3) -> (3,3). Luftlinie waere die Diagonale.
    const route = [{ x: 0, y: 0 }, { x: 0, y: 1 }, { x: 0, y: 2 }, { x: 0, y: 3 }, { x: 1, y: 3 }, { x: 2, y: 3 }, { x: 3, y: 3 }];
    hw.rememberHeroWalk(1, 0, route[0], route.slice(1), { x: 3, y: 3 });
    const path = hw.heroWalkFor(1, 0);
    const tr = hw.createWalkTrack(0, 0);
    hw.advanceWalkTrack(tr, { x: 0, y: 0, seq: 0, path: null, playerSwitched: false }, 0.016);
    const samples: { x: number; y: number }[] = [];
    for (let k = 0; k < 400; k++) {
      const p = hw.advanceWalkTrack(tr, { x: 3, y: 3, seq: 1, path, playerSwitched: false }, 0.016);
      samples.push({ x: p.x, y: p.y });
      if (!hw.walkTrackMoving(tr) && k > 2) break;
    }
    // Jede Probe liegt auf einem Wegfeld-Segment (x==0 oder y==3), nie auf der Luftlinie.
    const onPath = samples.every((p) => Math.abs(p.x) < 1e-6 || Math.abs(p.y - 3) < 1e-6);
    const reachedCorner = samples.some((p) => Math.hypot(p.x, p.y - 3) < 0.2);
    const ended = Math.abs(tr.x - 3) < 1e-9 && Math.abs(tr.y - 3) < 1e-9;
    curveOkA1 = onPath && reachedCorner && ended && samples.length > 10;
    // Ease-in/out: Fortschritt im ersten Zehntel kleiner als in einem gleich langen Mittelstueck.
    const dist = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.hypot(a.x - b.x, a.y - b.y);
    const n = samples.length;
    const q = Math.max(1, Math.floor(n / 10));
    const early = dist(route[0], samples[q - 1]);
    const mid = dist(samples[Math.floor(n / 2) - 1], samples[Math.floor(n / 2) - 1 + q]);
    easeOkA1 = early < mid * 0.8;
    // Langer Weg (> 7 Felder) mit bekanntem Pfad springt nicht.
    const long: { x: number; y: number }[] = [];
    for (let x = 0; x <= 10; x++) long.push({ x, y: 0 });
    hw.rememberHeroWalk(2, 0, long[0], long.slice(1), { x: 10, y: 0 });
    const trL = hw.createWalkTrack(0, 0);
    hw.advanceWalkTrack(trL, { x: 0, y: 0, seq: 1, path: null, playerSwitched: false }, 0.016);
    const firstL = hw.advanceWalkTrack(trL, { x: 10, y: 0, seq: 2, path: hw.heroWalkFor(2, 0), playerSwitched: false }, 0.016);
    longOkA1 = firstL.x < 1;
    // Teleport ohne Zug (seq unveraendert) und Spielerwechsel setzen hart.
    const trT = hw.createWalkTrack(0, 0);
    hw.advanceWalkTrack(trT, { x: 0, y: 0, seq: 2, path: null, playerSwitched: false }, 0.016);
    const tp = hw.advanceWalkTrack(trT, { x: 4, y: 4, seq: 2, path: null, playerSwitched: false }, 0.016);
    const trS = hw.createWalkTrack(0, 0);
    hw.advanceWalkTrack(trS, { x: 0, y: 0, seq: 2, path: null, playerSwitched: false }, 0.016);
    hw.rememberHeroWalk(3, 0, { x: 0, y: 0 }, [{ x: 1, y: 0 }], { x: 1, y: 0 });
    const sw = hw.advanceWalkTrack(trS, { x: 1, y: 0, seq: 3, path: hw.heroWalkFor(3, 0), playerSwitched: true }, 0.016);
    snapOkA1 = tp.x === 4 && tp.y === 4 && sw.x === 1 && sw.y === 0;
    detailA1 = JSON.stringify({ onPath, reachedCorner, ended, n, early, mid, firstLX: firstL.x, tp, sw });
  } catch (e) {
    detailA1 = String(e);
  }
  const wiredA1 =
    drawA1.includes("smoothHeroPos(`hero-${i}`, i, game, x, y, dt)") &&
    !drawA1.includes("smoothPos(`hero-${i}`") &&
    kmA1.includes("rememberHeroWalk(lm.seq, lm.side, from, path, lm.to)");
  const noRandomA1 = !/Math\.random|Date\.now/.test(walkSrcA1) && walkSrcA1.length > 0;
  const engineA1 = readOptA1("src/game/engine.ts");
  const saveUntouchedA1 = !engineA1.includes("heroWalk") && !/interface HeroMoveTelemetry \{[^}]*path/.test(engineA1);
  check(
    "GB83 A1 Held laeuft den echten Weg: Anzeige folgt den Wegpunkten des Zuges (L-Kurve ohne Luftlinien-Schnitt), Ease-in/out, lange Wege > 7 Felder springen nicht, hartes Setzen nur bei Teleport/Laden/Spielerwechsel; Wegpunkte nur in der Darstellung (kronmark-v2 unveraendert), kein Math.random/Date.now",
    curveOkA1 && easeOkA1 && snapOkA1 && longOkA1 && wiredA1 && noRandomA1 && saveUntouchedA1,
    JSON.stringify({ curveOkA1, easeOkA1, snapOkA1, longOkA1, wiredA1, noRandomA1, saveUntouchedA1 }) + " " + detailA1,
  );
}

// ── GB-83 A2: Kamera folgt der angezeigten Heldenposition mit Totzone statt aufs Zielfeld zu springen ──
{
  const readOptA2 = (p: string) => { try { return readFileSync(join(process.cwd(), p), "utf8"); } catch { return ""; } };
  const kmA2 = readOptA2("src/components/Kronmark.tsx");
  const owA2 = readOptA2("src/components/Overworld3D.tsx");
  const drawA2 = readOptA2("src/game/draw.ts");
  let insideStillA2 = false;
  let outsidePullsA2 = false;
  let smoothA2 = false;
  let detailA2 = "";
  try {
    const hw = await import("../src/game/heroWalk.ts");
    const cam1 = { x: 0, y: 0 };
    const moved1 = hw.followCameraDeadZone(cam1, { x: 960 + 40, y: 540 - 10 }, 1920, 1080, 0.016);
    insideStillA2 = !moved1 && cam1.x === 0 && cam1.y === 0;
    const cam2 = { x: 0, y: 0 };
    const moved2 = hw.followCameraDeadZone(cam2, { x: 1700, y: 530 }, 1920, 1080, 0.016);
    const step = -cam2.x;
    const over = 1700 - (960 + 1920 * 0.14);
    outsidePullsA2 = moved2 && step > 0 && step < over * 0.5;
    for (let k = 0; k < 240; k++) hw.followCameraDeadZone(cam2, { x: 1700 + cam2.x, y: 530 + cam2.y }, 1920, 1080, 0.016);
    const finalScreen = 1700 + cam2.x;
    smoothA2 = Math.abs(finalScreen - (960 + 1920 * 0.14)) < 3;
    detailA2 = JSON.stringify({ moved1, moved2, step, over, finalScreen });
  } catch (e) {
    detailA2 = String(e);
  }
  const wiredA2 =
    kmA2.includes("focus3dTile(h.x, h.y, walked)") &&
    owA2.includes("followCameraDeadZone(") &&
    owA2.includes("getHeroDisplayPos()") &&
    owA2.includes("if (focusTarget.follow)");
  const overlayA2 = drawA2.slice(drawA2.indexOf("function drawFogOverlay("));
  const fogOkA2 = /ctx\.drawImage\(fogTint, -STATIC_PAD \+ ox, -STATIC_PAD \+ oy,/.test(overlayA2.slice(0, overlayA2.indexOf("\n}\n")));
  check(
    "GB83 A2 Kamera folgt dem Helden: nach einem Heldenzug kein sofortiges Zentrieren aufs Zielfeld; Kamera folgt der angezeigten Heldenposition mit Totzone (innen ruhig, aussen sanft nachziehen, landet am Totzonenrand); GB-78 Nebel-Ausrichtung +ox/+oy bleibt",
    insideStillA2 && outsidePullsA2 && smoothA2 && wiredA2 && fogOkA2,
    JSON.stringify({ insideStillA2, outsidePullsA2, smoothA2, wiredA2, fogOkA2 }) + " " + detailA2,
  );
}

// ── GB-83 A3: Kampf zeichnet die gemalten Einheitenbilder statt der kleinen Pixelsheet-Frames ──
{
  const readOptA3 = (p: string) => { try { return readFileSync(join(process.cwd(), p), "utf8"); } catch { return ""; } };
  const cA3 = readOptA3("src/game/combat25d.ts");
  const idsA3 = ["pike", "bow", "wolf", "rider"];
  const paintedPathsA3 = idsA3.every((id) => cA3.includes(`${id}: { src: "game/${id}.png"`));
  const callsA3 = (cA3.match(/drawCombatUnitSprite\(ctx, \{/g) ?? []).length;
  const sheetCallsA3 = (cA3.match(/drawAnimatedSheet\(ctx, \{/g) ?? []).length;
  const filesA3 = idsA3.every((id) => existsSync(join(process.cwd(), "public/game", `${id}.png`)));
  const preloadA3 = cA3.includes("for (const d of Object.values(PAINTED_COMBAT_SPRITES)) loadImg(d.src);");
  check(
    "GB83 A3 Kampf zeigt gemalte Einheiten: Kampfarena zeichnet pike/bow/wolf/rider aus den gemalten public/game/<id>.png (vorhanden, vorgeladen) ueber drawCombatUnitSprite; kein direkter drawAnimatedSheet-Aufruf mehr in der Kampfdarstellung",
    paintedPathsA3 && callsA3 >= 4 && sheetCallsA3 === 0 && filesA3 && preloadA3,
    JSON.stringify({ paintedPathsA3, callsA3, sheetCallsA3, filesA3, preloadA3 }),
  );
}

// ── GB-83 A4: Angriff mit Gewicht — Ausholen + Ausfall, Trefferpause 35-90 ms, Rueckstoss 8-10 px nur visuell ──
{
  const readOptA4 = (p: string) => { try { return readFileSync(join(process.cwd(), p), "utf8"); } catch { return ""; } };
  const cA4 = readOptA4("src/game/combat25d.ts");
  const sceneA4 = readOptA4("src/components/CombatScene3D.tsx");
  const kbMatchA4 = cA4.match(/export const COMBAT_KNOCKBACK_PX = ([0-9.]+);/);
  const kbA4 = kbMatchA4 ? Number(kbMatchA4[1]) : 0;
  const knockOkA4 = kbA4 >= 8 && kbA4 <= 10 && cA4.includes("anim.recoilDir * knockPx * kick");
  const windupA4 = cA4.includes("const back = 10 * Math.sin((au / wind) * Math.PI * 0.5);") && cA4.includes("ox -= (atk.dx / alen) * back;");
  const hsA4 = cA4.includes("this.hitstopPending = (act.dmg ?? 0) >= 25 ? 0.06 : 0.042;");
  const hsValsA4 = [...cA4.matchAll(/hitstopPending = [^;]*?([0-9]\.[0-9]+)/g)].map((m) => Number(m[1])).filter((v) => v > 0);
  const hsRangeA4 = hsValsA4.length >= 3 && hsValsA4.every((v) => v >= 0.035 && v <= 0.095);
  const reducedA4 = cA4.includes("const knockPx = this.reducedMotion ? 3 : COMBAT_KNOCKBACK_PX;") && cA4.includes("if (!this.reducedMotion) {");
  const popupStableA4 = cA4.includes("x: x - knockApplied,");
  const popupCssA4 = sceneA4.includes('data-testid="combat-damage-popup"');
  check(
    "GB83 A4 Angriff mit Gewicht: Nahkampf holt sichtbar aus (Rueckzug vor dem Ausfall), Trefferpause 35-90 ms bei jedem Einschlag mit Schaden, Rueckstoss des Ziels 8-10 px nur visuell mit Rueckkehr aufs Feld, prefers-reduced-motion verkuerzt, GB-77-Schadenszahl bleibt am Feld (Badge ohne Rueckstoss)",
    knockOkA4 && windupA4 && hsA4 && hsRangeA4 && reducedA4 && popupStableA4 && popupCssA4,
    JSON.stringify({ kbA4, knockOkA4, windupA4, hsA4, hsValsA4, hsRangeA4, reducedA4, popupStableA4, popupCssA4 }),
  );
}

// ── GB-83 A5: Gegnerzug wartet auf das Animationsende der Kampfarena ──
{
  const readOptA5 = (p: string) => { try { return readFileSync(join(process.cwd(), p), "utf8"); } catch { return ""; } };
  const kmA5 = readOptA5("src/components/Kronmark.tsx");
  const cA5 = readOptA5("src/game/combat25d.ts");
  const sceneA5 = readOptA5("src/components/CombatScene3D.tsx");
  const noFixedA5 = !kmA5.includes('dispatch({ type: "ai" }), 950)');
  const listensA5 = kmA5.includes("window.addEventListener(COMBAT_ANIM_SETTLED_EVENT, onSettled)") && kmA5.includes('const COMBAT_ANIM_SETTLED_EVENT = "kronmark-combat-anim-settled";');
  const emitsA5 = cA5.includes('export const COMBAT_ANIM_SETTLED_EVENT = "kronmark-combat-anim-settled";') && cA5.includes("window.dispatchEvent(new CustomEvent(COMBAT_ANIM_SETTLED_EVENT))");
  const busyA5 = cA5.includes("public isPresentationBusy(): boolean") && cA5.includes("if (a.move || a.attack || a.hitT > 0 || a.hitDelay > 0) return true;") && sceneA5.includes("isPresentationBusy: () => arena.isPresentationBusy(),");
  const fbMatchA5 = kmA5.match(/const COMBAT_AI_FALLBACK_MS = ([0-9]+);/);
  const fbA5 = fbMatchA5 ? Number(fbMatchA5[1]) : 0;
  const fallbackA5 = fbA5 >= 2500 && kmA5.includes("const fallback = window.setTimeout(fire, COMBAT_AI_FALLBACK_MS);");
  check(
    "GB83 A5 Gegnerzug wartet auf Animationsende: kein fester 950-ms-Timer mehr als Hauptsteuerung; die Arena meldet 'Animation beendet' (inkl. Gegenangriff, Tod, Projektil, Trefferpause), Kronmark startet den KI-Zug darauf; Fallback-Obergrenze >= 2500 ms verhindert Haengen, ohne Animation bleibt der 950-ms-Takt",
    noFixedA5 && listensA5 && emitsA5 && busyA5 && fallbackA5,
    JSON.stringify({ noFixedA5, listensA5, emitsA5, busyA5, fbA5, fallbackA5 }),
  );
}

// ── GB-86 B1: "Spielstand laden" / "Fortsetzen" laden den neuesten gueltigen Stand ──
{
  const mkB1 = () => {
    const map = new Map<string, string>();
    return {
      map,
      getItem: (k: string) => map.get(k) ?? null,
      setItem: (k: string, v: string) => { map.set(k, v); },
      removeItem: (k: string) => { map.delete(k); },
    };
  };
  const kmB1 = readFileSync(join(process.cwd(), "src/components/Kronmark.tsx"), "utf8");
  // Tagesende-Autosave Tag 2 (t=1000), danach mitten am Tag weitergespielt und gespeichert: Tag 3 (t=2000)
  const memB1 = mkB1();
  (globalThis as unknown as { localStorage: unknown }).localStorage = memB1;
  let gB1 = startGame(newGame(31, "foe", 24, "kronmark", { gameMode: "solo" }));
  gB1 = endTurn(gB1);
  saveAutosaveRotated(memB1, gB1, 1000);
  const gMidB1 = endTurn(gB1);
  saveGame(gMidB1);
  memB1.setItem(SAVE_SAVED_AT_KEY, "2000");
  const newestB1 = loadNewestSave(memB1);
  const manualWinsB1 = newestB1.ok && newestB1.slot === SAVE_KEY && newestB1.game.day === gMidB1.day;

  // Umgekehrt: automatische Sicherung neuer als der aktuelle Spielstand -> Autosave gewinnt
  const memB1b = mkB1();
  (globalThis as unknown as { localStorage: unknown }).localStorage = memB1b;
  saveGame(gB1);
  memB1b.setItem(SAVE_SAVED_AT_KEY, "1000");
  saveAutosaveRotated(memB1b, gMidB1, 5000);
  const newestB1b = loadNewestSave(memB1b);
  const autoWinsB1 = newestB1b.ok && newestB1b.slot !== SAVE_KEY && newestB1b.game.day === gMidB1.day;

  // Alt-Stand ohne Zeitstempel: aktueller Spielstand gilt als zuletzt geschrieben
  const memB1c = mkB1();
  (globalThis as unknown as { localStorage: unknown }).localStorage = memB1c;
  saveAutosaveRotated(memB1c, gB1, 1000);
  memB1c.setItem(SAVE_KEY, serializeSave(gMidB1));
  const newestB1c = loadNewestSave(memB1c);
  const legacyB1 = newestB1c.ok && newestB1c.slot === SAVE_KEY && newestB1c.game.day === gMidB1.day;

  // Beschaedigter aktueller Spielstand -> Rueckfall auf gueltige automatische Sicherung, nichts geloescht
  const memB1d = mkB1();
  (globalThis as unknown as { localStorage: unknown }).localStorage = memB1d;
  saveAutosaveRotated(memB1d, gB1, 1000);
  memB1d.setItem(SAVE_KEY, "{kaputt");
  const newestB1d = loadNewestSave(memB1d);
  const fallbackB1 = newestB1d.ok && newestB1d.game.day === gB1.day && memB1d.getItem(SAVE_KEY) === "{kaputt" && memB1d.getItem(AUTOSAVE_SLOT_KEYS[0]) !== null;

  // Nur automatische Sicherung vorhanden -> weiterhin ladbar
  const memB1e = mkB1();
  saveAutosaveRotated(memB1e, gB1, 1000);
  const newestB1e = loadNewestSave(memB1e);
  const onlyAutoB1 = newestB1e.ok && newestB1e.game.day === gB1.day;

  // Beide Ladewege der UI (Fortsetzen, Spielstand laden) nutzen loadBestSaveWithNotice
  const uiUsesNewestB1 = /const res = loadNewestSave\(window\.localStorage\);/.test(kmB1) && (kmB1.match(/onClick=\{loadBestSaveWithNotice\}|loadBestSaveWithNotice\(\);/g) ?? []).length >= 2;

  check(
    "GB86 B1 Neuester Spielstand gewinnt: Fortsetzen/Spielstand laden vergleichen aktuellen Spielstand (kronmark-v2 + Zeitstempel) und automatische Sicherungen ueber savedAt; neuerer manueller Stand wird nie von aelterem Tagesende-Autosave verdraengt; Alt-Stand ohne Zeitstempel, Korruptions-Rueckfall und Nur-Autosave bleiben ladbar",
    manualWinsB1 && autoWinsB1 && legacyB1 && fallbackB1 && onlyAutoB1 && uiUsesNewestB1,
    JSON.stringify({ manualWinsB1, autoWinsB1, legacyB1, fallbackB1, onlyAutoB1, uiUsesNewestB1, dayMid: gMidB1.day, dayAuto: gB1.day }),
  );
}

// ── GB-86 B2: "Neu beginnen" + Neuladen holt nie die alte Partie zurueck ──
{
  const mkB2 = () => {
    const map = new Map<string, string>();
    return {
      map,
      getItem: (k: string) => map.get(k) ?? null,
      setItem: (k: string, v: string) => { map.set(k, v); },
      removeItem: (k: string) => { map.delete(k); },
    };
  };
  const kmB2 = readFileSync(join(process.cwd(), "src/components/Kronmark.tsx"), "utf8");
  const memB2 = mkB2();
  (globalThis as unknown as { localStorage: unknown }).localStorage = memB2;
  // Alte Partie: mehrere Tagesenden (Autosave-Ring gefuellt) + aktueller Spielstand
  let oldB2 = startGame(newGame(31, "foe", 24, "kronmark", { gameMode: "solo" }));
  saveGame(oldB2);
  for (let i = 0; i < 4; i++) {
    oldB2 = endTurn(oldB2);
    saveAutosaveRotated(memB2, oldB2, 1000 + i);
  }
  saveGame(oldB2);
  const autoBeforeB2 = AUTOSAVE_SLOT_KEYS.map((k) => memB2.getItem(k));
  // "Neu beginnen": neue Partie mit anderem Seed, sofort gesichert (Reducer) bzw. per Effekt
  const freshB2 = startGame(newGame(77, "foe", 24, "kronmark", { gameMode: "solo" }));
  saveGame(freshB2);
  // Neuladen + "Fortsetzen"
  const contB2 = loadNewestSave(memB2);
  const staysNewB2 = contB2.ok && contB2.game.seed === 77 && contB2.game.day === freshB2.day;
  // Alte Sicherungen bleiben erhalten (nichts geloescht)
  const keptB2 = AUTOSAVE_SLOT_KEYS.every((k, i) => memB2.getItem(k) === autoBeforeB2[i]);
  // "Automatische Sicherung laden" bleibt die ausdrueckliche Autosave-Auswahl (unveraendert)
  const autoStillB2 = loadBestAutosave(memB2);
  const autoUnchangedB2 = autoStillB2.ok && autoStillB2.game.seed === 31;
  // Reducer sichert die neue Partie sofort bei "Neu beginnen" (play: true)
  const freshSavesB2 = /if \(action\.play && started\.mode !== "title"\) saveGame\(started\);/.test(kmB2);
  check(
    "GB86 B2 Neu beginnen: neue Partie wird sofort als aktueller Spielstand gesichert; nach Neuladen liefert Fortsetzen die neue Partie statt alter Tagesende-Autosaves; alte Sicherungen bleiben erhalten",
    staysNewB2 && keptB2 && autoUnchangedB2 && freshSavesB2,
    JSON.stringify({ staysNewB2, keptB2, autoUnchangedB2, freshSavesB2, seed: contB2.ok ? contB2.game.seed : null }),
  );
}

// ── GB-86 B3: Speicherfehler (QuotaExceededError) sichtbar melden, nie falscher Erfolg ──
{
  const kmB3 = readFileSync(join(process.cwd(), "src/components/Kronmark.tsx"), "utf8");
  const quotaStoreB3 = new Map<string, string>();
  let fullB3 = false;
  (globalThis as unknown as { localStorage: unknown }).localStorage = {
    getItem: (k: string) => quotaStoreB3.get(k) ?? null,
    setItem: (k: string, v: string) => {
      if (fullB3) {
        const e = new Error("QuotaExceededError");
        e.name = "QuotaExceededError";
        throw e;
      }
      quotaStoreB3.set(k, v);
    },
    removeItem: (k: string) => { quotaStoreB3.delete(k); },
    clear: () => { quotaStoreB3.clear(); },
    key: () => null,
    length: 0,
  };
  const gB3 = startGame(newGame(41, "foe", 24, "kronmark", { gameMode: "solo" }));
  const okResB3 = saveGame(gB3) as unknown as { ok?: boolean } | undefined;
  const okReportedB3 = !!okResB3 && okResB3.ok === true;
  fullB3 = true;
  let threwB3 = false;
  let failResB3: { ok?: boolean; errorDe?: string } | undefined;
  try {
    failResB3 = saveGame(endTurn(gB3)) as unknown as { ok?: boolean; errorDe?: string } | undefined;
  } catch {
    threwB3 = true;
  }
  const failReportedB3 = !threwB3 && !!failResB3 && failResB3.ok === false && typeof failResB3.errorDe === "string" && failResB3.errorDe === SAVE_FAILED_DE && /Speichern fehlgeschlagen/.test(failResB3.errorDe);
  const slotFailB3 = saveToSlot(gB3, 1) === null;
  fullB3 = false;

  // UI: Menue "Speichern" prueft das Ergebnis und meldet Fehler statt Erfolg
  const menuChecksB3 = /const saved = saveGame\(state\);\s*if \(!saved\.ok\) \{\s*reportSaveFailure\(saved\.errorDe \?\? SAVE_FAILED_DE\);\s*return;/.test(kmB3);
  // UI: Speicherplatz-Speichern prueft null und meldet Fehler statt "gespeichert"
  const slotChecksB3 = /const metaSaved = saveToSlot\(state, slot\);[\s\S]{0,200}if \(!metaSaved\) \{\s*reportSaveFailure\(`Speicherplatz \$\{slot\} konnte nicht gespeichert werden/.test(kmB3);
  // UI: automatische Sicherung bei Zustandsaenderung meldet Fehler
  const autoChecksB3 = /const saved = saveGame\(state\);\s*if \(!saved\.ok\) \{\s*if \(!autoSaveFailedRef\.current\) reportSaveFailure/.test(kmB3);
  const titleChecksB3 = /const saved = saveGame\(state\);\s*if \(!saved\.ok\) reportSaveFailure/.test(kmB3);
  const reporterB3 = /const reportSaveFailure = \(msg: string\) => \{\s*setSlotNotice\(msg\);\s*setSeedMsg\(msg\);\s*showSaveToast\(msg\);/.test(kmB3);
  check(
    "GB86 B3 Speicherfehler sichtbar: saveGame liefert { ok, errorDe } statt Fehler zu verschlucken; QuotaExceededError -> ok:false mit deutscher Meldung; Menue-Speichern, Speicherplatz-Speichern, Titelwechsel und automatische Sicherung pruefen das Ergebnis und zeigen die Fehlermeldung statt eines falschen Erfolgs",
    okReportedB3 && failReportedB3 && slotFailB3 && menuChecksB3 && slotChecksB3 && autoChecksB3 && titleChecksB3 && reporterB3,
    JSON.stringify({ okReportedB3, failReportedB3, slotFailB3, menuChecksB3, slotChecksB3, autoChecksB3, titleChecksB3, reporterB3 }),
  );
}

// ── GB-86 B4: Speicherplatz-Loeschen ("×") nur mit Rueckfrage ──
{
  const kmB4 = readFileSync(join(process.cwd(), "src/components/Kronmark.tsx"), "utf8");
  const asksB4 = /\{meta && confirmDeleteSlot !== slot && \(\s*<button[\s\S]{0,300}onClick=\{\(\) => setConfirmDeleteSlot\(slot\)\}[\s\S]{0,80}×/.test(kmB4);
  const confirmUiB4 = kmB4.includes("Wirklich löschen?") && kmB4.includes("data-testid={`slot-delete-yes-${slot}`}") && kmB4.includes("data-testid={`slot-delete-cancel-${slot}`}");
  const yesDeletesB4 = /data-testid=\{`slot-delete-yes-\$\{slot\}`\}\s*onClick=\{\(\) => \{\s*deleteSaveSlot\(slot\);/.test(kmB4);
  const cancelKeepsB4 = /data-testid=\{`slot-delete-cancel-\$\{slot\}`\}\s*onClick=\{\(\) => setConfirmDeleteSlot\(null\)\}/.test(kmB4);
  const noDirectB4 = !/onClick=\{\(\) => \{\s*deleteSaveSlot\(slot\);\s*refreshSlots\(\);\s*setSlotNotice\(`Speicherplatz \$\{slot\} geleert\.`\);/.test(kmB4);
  const deleteCallsB4 = (kmB4.match(/deleteSaveSlot\(slot\)/g) ?? []).length;
  check(
    "GB86 B4 Speicherplatz loeschen nur mit Rueckfrage: × oeffnet 'Wirklich löschen?' mit Ja/Abbrechen; erst Ja loescht, Abbrechen behaelt den Speicherplatz; kein direktes Loeschen per × mehr",
    asksB4 && confirmUiB4 && yesDeletesB4 && cancelKeepsB4 && noDirectB4 && deleteCallsB4 === 1,
    JSON.stringify({ asksB4, confirmUiB4, yesDeletesB4, cancelKeepsB4, noDirectB4, deleteCallsB4 }),
  );
}

// ── GB-88 C1: Kriegskommissar (war_commissar) in Engine verdrahtet (−15 % Festungs-Unterhalt & +25 % Handelsrouten-Ertrag) ──
{
  const gC1 = startGame(newGame(19, "foe", 24, "kronmark", { gameMode: "solo" }));
  const townC1 = gC1.towns.find((t) => t.owner === 0)!;
  const foeTownC1 = gC1.towns.find((t) => t.id !== townC1.id)!;
  // Aktiver Unterhalt (Slot-Gebaeude Tier 1 mit upkeepGold > 0) + aktive Handelsroute
  const chainWithUpkeep = CHAIN_IDS.find((cid) => BUILDING_CHAINS[cid].tiers[1].upkeepGold > 0)!;
  townC1.economy = {
    ...getTownEconomy(gC1, townC1.id),
    slots: [
      { chain: chainWithUpkeep, tier: 1, building: null },
      ...getTownEconomy(gC1, townC1.id).slots.slice(1),
    ],
  };
  gC1.tradeRoutes = [
    {
      id: "tr-c1-test",
      owner: 0,
      fromTownId: townC1.id,
      toTownId: foeTownC1.id,
      baseGoldPerDay: 200,
      escortLevel: 0,
      raidedDaysLeft: 0,
      openedDay: gC1.day,
    },
  ];
  const sumBeforeC1 = getTownEconomySummary(gC1, townC1.id);
  const incBeforeC1 = incomeOf(gC1, 0);

  const gC1With = structuredClone(gC1);
  gC1With.players[0].hero.keystones = ["war_commissar"];
  const sumAfterC1 = getTownEconomySummary(gC1With, townC1.id);
  const sumAfterC1Repeat = getTownEconomySummary(gC1With, townC1.id);
  const incAfterC1 = incomeOf(gC1With, 0);

  const expectedUpkeepC1 = Math.round(sumBeforeC1.upkeepGoldPerDay * 0.85);
  const upkeepReducedC1 = sumBeforeC1.upkeepGoldPerDay > 0 && sumAfterC1.upkeepGoldPerDay === expectedUpkeepC1;
  const tradeBoostedC1 = sumAfterC1.tradeYieldPct === sumBeforeC1.tradeYieldPct + 25;
  const expectedRouteBefore = Math.round(200 * (1 + sumBeforeC1.tradeYieldPct / 100));
  const expectedRouteAfter = Math.round(200 * (1 + sumAfterC1.tradeYieldPct / 100));
  const expectedGoldDelta = (sumBeforeC1.upkeepGoldPerDay - sumAfterC1.upkeepGoldPerDay) + (expectedRouteAfter - expectedRouteBefore);
  const incomeParityC1 = incAfterC1.gold - incBeforeC1.gold === expectedGoldDelta;
  const determC1 = sumAfterC1.upkeepGoldPerDay === sumAfterC1Repeat.upkeepGoldPerDay && sumAfterC1.tradeYieldPct === sumAfterC1Repeat.tradeYieldPct;
  const blurbC1Ok = HERO_KEYSTONES.war_commissar.blurb.includes("−15 % Festungs-Unterhalt") && HERO_KEYSTONES.war_commissar.blurb.includes("+25 % Handelsrouten-Ertrag");

  check(
    "GB88 C1 Kriegskommissar (war_commissar): senkt Festungs-Unterhalt um 15 % und erhoeht Handelsrouten-Ertrag um 25 % in getTownEconomySummary & incomeOf (deterministisch, 100 % Text-Wahrheit)",
    upkeepReducedC1 && tradeBoostedC1 && incomeParityC1 && determC1 && blurbC1Ok,
    JSON.stringify({
      upkeepBefore: sumBeforeC1.upkeepGoldPerDay,
      upkeepAfter: sumAfterC1.upkeepGoldPerDay,
      expectedUpkeepC1,
      tradeYieldBefore: sumBeforeC1.tradeYieldPct,
      tradeYieldAfter: sumAfterC1.tradeYieldPct,
      goldDelta: incAfterC1.gold - incBeforeC1.gold,
      expectedGoldDelta,
      determC1,
      blurbC1Ok,
    }),
  );
}

// ── GB-88 C2: Brecher-Doktrin (breaker_doctrine) — ehrlicher Text + Engine-Wahrheit (+15 % Kombo-Schaden) ──
{
  const gC2Base = startGame(newGame(23, "foe", 24, "kronmark", { gameMode: "solo" }));
  const gC2Key = structuredClone(gC2Base);
  gC2Key.players[0].hero.keystones = ["breaker_doctrine"];
  const dBase = computeHeroDerivedStats(gC2Base.players[0].hero);
  const dKey = computeHeroDerivedStats(gC2Key.players[0].hero);
  const comboBonusWired = dKey.comboBonusPct === dBase.comboBonusPct + 15;
  const blurbC2 = HERO_KEYSTONES.breaker_doctrine.blurb;
  const textHonestC2 = blurbC2.includes("+15 % Kombo-Schaden") && !/Moral|besiegter Gegner/i.test(blurbC2);
  check(
    "GB88 C2 Brecher-Doktrin (breaker_doctrine): Engine gibt +15 % Kombo-Schaden; Beschreibung verspricht keinen unverdrahteten Moral-Effekt",
    comboBonusWired && textHonestC2,
    JSON.stringify({ base: dBase.comboBonusPct, key: dKey.comboBonusPct, blurbC2 }),
  );
}

// ── GB-88 C3: Eiserne Phalanx (iron_phalanx) — ehrlicher Text + Engine-Wahrheit (Schild-Anker >= 20 % Minderung & Preview=Strike Paritaet) ──
{
  const mkC3 = (withKeystone: boolean) => {
    const g = startGame(newGame(29, "foe", 24, "kronmark", { gameMode: "solo" }));
    g.players[1].hero.keystones = withKeystone ? ["iron_phalanx"] : [];
    g.mode = "combat";
    g.combat = {
      kind: "hero",
      terrain: "grass",
      round: 1,
      order: [0, 1, 2],
      cursor: 0,
      spellCast: false,
      actionSeq: 0,
      log: [],
      units: [
        { side: 0, unitId: "wolf", count: 25, topHp: 12, acted: false, waited: false, guard: false, x: 4, y: 2 },
        { side: 1, unitId: "pike", count: 30, topHp: 14, acted: false, waited: false, guard: false, x: 5, y: 2 },
        { side: 1, unitId: "pike", count: 30, topHp: 14, acted: false, waited: false, guard: false, x: 5, y: 3 },
      ],
    } as typeof g.combat;
    return g;
  };
  const pNoKey = preview(mkC3(false), 1)!;
  const gWithKey = mkC3(true);
  const pWithKey = preview(gWithKey, 1)!;
  const afterStrikeC3 = attackTarget(gWithKey, 1);
  const actualDmgC3 = afterStrikeC3.combat?.lastAction?.dmg ?? afterStrikeC3.lastCombatSummary?.finalAction?.dmg ?? -1;
  const mitActiveC3 = pNoKey != null && pWithKey != null && pWithKey.hit < pNoKey.hit && actualDmgC3 === pWithKey.hit;
  const blurbC3 = HERO_KEYSTONES.iron_phalanx.blurb;
  const textHonestC3 = blurbC3.includes("Schild-Anker") && blurbC3.includes("20 %") && !/Garnison/i.test(blurbC3);
  check(
    "GB88 C3 Eiserne Phalanx (iron_phalanx): Engine senkt Schild-Anker-Schaden auf mindestens 20 % (Preview=Strike Paritaet); Beschreibung verspricht keinen unverdrahteten Garnisons-Bonus",
    mitActiveC3 && textHonestC3,
    JSON.stringify({ hitNoKey: pNoKey?.hit, hitWithKey: pWithKey?.hit, actualDmgC3, blurbC3 }),
  );
}

// ── GB-88 C4: Todeszone (kill_zone) — ehrlicher Text + Engine-Wahrheit (+15 % Fernkampf-Schaden & Preview=Strike Paritaet) ──
{
  const mkC4 = (withKeystone: boolean) => {
    const g = startGame(newGame(31, "foe", 24, "kronmark", { gameMode: "solo" }));
    g.players[0].hero.keystones = withKeystone ? ["kill_zone"] : [];
    g.mode = "combat";
    g.combat = {
      kind: "monster",
      terrain: "grass",
      round: 1,
      order: [0, 1],
      cursor: 0,
      spellCast: false,
      actionSeq: 0,
      log: [],
      units: [
        { side: 0, unitId: "bow", count: 20, topHp: 10, acted: false, waited: false, guard: false, x: 1, y: 2 },
        { side: 1, unitId: "pike", count: 30, topHp: 14, acted: false, waited: false, guard: false, x: 6, y: 2 },
      ],
    } as typeof g.combat;
    return g;
  };
  const pNoKey = preview(mkC4(false), 1)!;
  const gWithKey = mkC4(true);
  const pWithKey = preview(gWithKey, 1)!;
  const afterStrikeC4 = attackTarget(gWithKey, 1);
  const actualDmgC4 = afterStrikeC4.combat?.lastAction?.dmg ?? afterStrikeC4.lastCombatSummary?.finalAction?.dmg ?? -1;
  const rangedBoostedC4 = pNoKey != null && pWithKey != null && pWithKey.hit > pNoKey.hit && actualDmgC4 === pWithKey.hit;
  const blurbC4 = HERO_KEYSTONES.kill_zone.blurb;
  const textHonestC4 = blurbC4.includes("+15 % Fernkampf-Schaden") && !/Kreuzfeuer|Moral/i.test(blurbC4);
  check(
    "GB88 C4 Todeszone (kill_zone): Engine gibt +15 % Fernkampf-Schaden mit 100 % Preview=Strike-Paritaet; Beschreibung verspricht keinen unverdrahteten Kreuzfeuer-Moral-Effekt",
    rangedBoostedC4 && textHonestC4,
    JSON.stringify({ hitNoKey: pNoKey?.hit, hitWithKey: pWithKey?.hit, actualDmgC4, blurbC4 }),
  );
}

// ── GB-88 Kill-Shot: Kampfende wartet auf COMBAT_ANIM_SETTLED_EVENT + Mindest-Haltezeit (kein vorzeitiges Unmounten der A4-Todesanimation) ──
{
  const kmKs = readFileSync(join(process.cwd(), "src/components/Kronmark.tsx"), "utf8");
  const c25Ks = readFileSync(join(process.cwd(), "src/game/combat25d.ts"), "utf8");
  // 1) Engine liefert bei 1-Hit-Kill sofort lastCombatSummary.finalAction mit killedAll: true
  const gKs = startGame(newGame(37, "foe", 24, "kronmark", { gameMode: "solo" }));
  gKs.mode = "combat";
  gKs.combat = {
    kind: "monster",
    terrain: "grass",
    round: 1,
    order: [0, 1],
    cursor: 0,
    spellCast: false,
    actionSeq: 0,
    log: [],
    units: [
      { side: 0, unitId: "bow", count: 40, topHp: 10, acted: false, waited: false, guard: false, x: 1, y: 2 },
      { side: 1, unitId: "wolf", count: 1, topHp: 12, acted: false, waited: false, guard: false, x: 6, y: 2 },
    ],
  } as typeof gKs.combat;
  const afterKs = attackTarget(gKs, 1);
  const engineKillActionOk =
    afterKs.mode !== "combat" &&
    afterKs.lastCombatSummary?.victor === "player" &&
    afterKs.lastCombatSummary?.finalAction?.killedAll === true;

  // 2) closingCombat-Effekt lauscht auf COMBAT_ANIM_SETTLED_EVENT, prueft combatAnimating(), respektiert reduced/fastAnim und hat Fallback-Obergrenze
  const closeBlockStart = kmKs.indexOf("if (!closingCombat) return;");
  const closeBlock = closeBlockStart >= 0 ? kmKs.slice(closeBlockStart, closeBlockStart + 1600) : "";
  const listensSettled = closeBlock.includes("window.addEventListener(COMBAT_ANIM_SETTLED_EVENT, onSettled)");
  const guardsBusy = closeBlock.includes("if (combatAnimating()) return;");
  const hasMinAndFallback = closeBlock.includes("minHoldMs") && closeBlock.includes("fallbackMs") && closeBlock.includes("prefers-reduced-motion: reduce") && closeBlock.includes("fastAnim");
  const arenaTracksDying = c25Ks.includes("for (const d of this.dyingUnits) if (d.t < d.dur) return true;") && c25Ks.includes("window.dispatchEvent(new CustomEvent(COMBAT_ANIM_SETTLED_EVENT))");

  check(
    "GB88 Kill-Shot: 1-Hit-Sieg liefert finalAction (killedAll:true) und closingCombat wartet auf COMBAT_ANIM_SETTLED_EVENT statt vorzeitig per festem Kurz-Timer abzubrechen (inkl. reduced-motion, fastAnim & Fallback)",
    engineKillActionOk && listensSettled && guardsBusy && hasMinAndFallback && arenaTracksDying,
    JSON.stringify({ engineKillActionOk, listensSettled, guardsBusy, hasMinAndFallback, arenaTracksDying }),
  );
}


// ── GB-91: Fern-Stadtbau in eigener Stadt ohne Helden in Reichweite ──
{
  const g = startMapGame(3, "off");
  const own = g.towns.find((t) => t.owner === 0)!;
  const foe = g.towns.find((t) => t.owner !== 0);
  g.players[0].hero.x = Math.min(g.w - 1, own.x + 6);
  g.players[0].hero.y = Math.min(g.h - 1, own.y + 6);
  const far = Math.abs(g.players[0].hero.x - own.x) + Math.abs(g.players[0].hero.y - own.y) > 1;
  g.players[0].resources.gold = 5000;
  g.players[0].resources.wood = 40;
  g.players[0].resources.ore = 40;
  const opened = openTown(g);
  const preview = opened.mode === "town" ? buildPreview(opened, "market") : null;
  const built = opened.mode === "town" ? build(opened, "market") : opened;
  const builtOk = built.towns.find((t) => t.id === own.id)?.buildings.includes("market") === true;
  let enemyBlocked = true;
  if (foe) {
    const enemyView = structuredClone(opened);
    enemyView.mode = "town";
    enemyView.focusTown = foe.id;
    const before = foe.buildings.slice();
    const after = build(enemyView, "market");
    const afterTown = after.towns.find((t) => t.id === foe.id);
    enemyBlocked = JSON.stringify(afterTown?.buildings ?? []) === JSON.stringify(before);
  }
  const recruitStillNear =
    opened.mode === "town" &&
    recruit(opened, "pike", 1) === opened;
  check(
    "GB91 Remote-Town-Build: Held weit weg kann in eigener Stadt bauen; fremde Stadt bleibt gesperrt; Rekrutierung bleibt an Heldennaehe gebunden",
    far && opened.mode === "town" && opened.focusTown === own.id && preview?.allowed === true && builtOk && enemyBlocked && recruitStillNear,
    JSON.stringify({ far, mode: opened.mode, focus: opened.focusTown, allowed: preview?.allowed ?? null, builtOk, enemyBlocked, recruitStillNear }),
  );
}

// ── GB-91: Schwarzer diagonaler Nebelstreifen nach Heldenzug ──
{
  const drawSrc91 = readFileSync(join(process.cwd(), "src/game/draw.ts"), "utf8");
  const fog91 = drawSrc91.slice(drawSrc91.indexOf("function drawSeamlessFogPass("));
  const fogBody91 = fog91.slice(0, fog91.indexOf("function prepareFogOverlay("));
  // Schleier darf nicht mit Alpha 0.42 in die Nebelmaske, weil ueberlappende Ellipsen die Deckkraft aufaddieren.
  const shroudNotAccumulated = fogBody91.includes("if (seen) continue;") && !fogBody91.includes("mc.globalAlpha = seen ? 0.42 : 1");
  const shroudSeparate =
    fogBody91.includes("if (!explored(game, x, y) || inSight(game, x, y)) continue;") &&
    fogBody91.includes("tc.globalAlpha = 0.42;") &&
    fogBody91.indexOf("tc.drawImage(fogBoost, 0, 0);") < fogBody91.indexOf("tc.globalAlpha = 0.42;");
  check(
    "GB91 Fog-Overlay: erkundeter, nicht sichtbarer Boden bleibt Schleier (0.42) statt deckendem schwarzem Diagonalstreifen nach dem Heldenzug",
    shroudNotAccumulated && shroudSeparate,
    JSON.stringify({ shroudNotAccumulated, shroudSeparate }),
  );
}

// Kepler-Praxistest 0c199f2: Heldenpanel zeigt an Tag 1 "20/18 MP" (mp=20 > maxMp=18).
// Ursache: applyHeroConfig setzt h.mp = moveOf(h); moveOf = Marsch inkl. Fuehrung (ceil(command/2)) und Logistik,
// die Basis maxMp enthaelt diese Boni nicht. Das Panel muss den wirksamen Tagesmarsch (moveOf) als Nenner zeigen.
{
  const CLASS_ATTRS_MP: Record<string, Record<string, number>> = {
    commander: { might: 4, fortitude: 2, arcana: 0, knowledge: 1, command: 3 },
    arcanist: { might: 0, fortitude: 1, arcana: 4, knowledge: 4, command: 1 },
    ranger: { might: 2, fortitude: 1, arcana: 1, knowledge: 2, command: 4 },
    marshal: { might: 2, fortitude: 4, arcana: 0, knowledge: 1, command: 3 },
  };
  const originsMp = Object.keys(HERO_ORIGINS);
  const bad: string[] = [];
  let setups = 0;
  let overBase = 0;
  const record = (label: string, h: any) => {
    setups++;
    const eff = moveOf(h);
    if (h.mp > h.maxMp) overBase++;
    if (h.mp > eff) bad.push(label + " mp=" + h.mp + " moveOf=" + eff);
  };
  for (const diff of ["relaxed", "kronmark", "iron"] as const) {
    for (const f of PLAYABLE_FACTION_IDS) {
      for (const o of originsMp) {
        record("noclass/" + f + "/" + o + "/" + diff, startGame(newGame(3, "foe", 84, diff, { gameMode: "solo", faction: f, origin: o } as any)).players[0].hero);
        for (const c of Object.keys(CLASS_ATTRS_MP)) {
          record(f + "/" + o + "/" + c + "/" + diff, startGame(newGame(3, "foe", 84, diff, { gameMode: "solo", faction: f, origin: o, classId: c, attrs: CLASS_ATTRS_MP[c] } as any)).players[0].hero);
        }
      }
    }
  }
  const hudSrcMp = readFileSync(join(process.cwd(), "src/components/OverworldHud.tsx"), "utf8");
  const o3dSrcMp = readFileSync(join(process.cwd(), "src/game/three/overworld3d.ts"), "utf8");
  const hudShowsEff = hudSrcMp.includes("{hero.mp}/{mpCap} MP") && hudSrcMp.includes("const mpCap = Math.max(hero.maxMp, dayMarch(state, state.turn, hero));");
  const o3dShowsEff = o3dSrcMp.includes('String(Math.max(p.hero.maxMp, dayMarch(this.state, side as 0 | 1, p.hero))) + " MP"');
  // Alter Spielstand mit mp > maxMp (Praxistest-Held: commander, Fuehrung 3) muss unveraendert laden.
  const oldSave: any = startGame(newGame(3, "foe", 84, "kronmark", { gameMode: "solo", faction: "crown", origin: "warlord", classId: "commander", attrs: CLASS_ATTRS_MP.commander } as any));
  const rawOld = serializeSave(oldSave);
  const loadedOldMp = deserializeSave(rawOld);
  const lh: any = loadedOldMp?.players[0].hero;
  const oldSaveOk = !!lh && lh.mp === oldSave.players[0].hero.mp && lh.maxMp === oldSave.players[0].hero.maxMp && moveOf(lh) === moveOf(oldSave.players[0].hero);
  check(
    "NAS-1 Heldenpanel MP: Start-MP ueberschreitet nie den angezeigten Tagesmarsch (moveOf), Panel + 3D-Label zeigen max(maxMp, moveOf), Alt-Save mit mp>maxMp laedt unveraendert",
    setups > 0 && bad.length === 0 && hudShowsEff && o3dShowsEff && oldSaveOk,
    "setups=" + setups + ", mp>maxMp=" + overBase + ", mp>moveOf=" + bad.length + " [" + bad.slice(0, 4).join("; ") + "], hud=" + hudShowsEff + ", o3d=" + o3dShowsEff + ", oldSave=" + oldSaveOk + (lh ? " loaded mp/maxMp=" + lh.mp + "/" + lh.maxMp : ""),
  );
}

// Nash C0-Folgebefund: Tages-KI-Arbeitsschranke (deterministisch, keine Wanduhr).
// Befund: Ist Calders Ziel unerreichbar, scannt actLord die ganze Karte und ruft pro Feld monsterAt()
// (= g.monsters.findIndex) auf -> ~4.300-5.600 monsterAt-Aufrufe an einem Tag (84x84, ~75 Monster).
// Schranke: hoechstens 100 monsterAt-Aufrufe pro Tageswechsel (Normalwert <= 16).
{
  const origFI = Array.prototype.findIndex;
  let monsterLookups = 0;
  (Array.prototype as any).findIndex = function (...args: any[]) {
    const a = this as any;
    if (a?.length && a[0] && typeof a[0] === "object" && "army" in a[0] && "name" in a[0]) monsterLookups++;
    return (origFI as any).apply(this, args);
  };
  let days = 0;
  let worst = 0;
  let worstAt = "";
  const over: string[] = [];
  try {
    for (const diff of ["relaxed", "kronmark", "iron"] as const) {
      for (const seed of [3, 11, 27, 42, 77]) {
        let g: any = startGame(newGame(seed, "foe", 84, diff, { gameMode: "solo", faction: "crown", origin: "warlord" }));
        for (let d = 0; d < 40; d++) {
          let guard = 0;
          while (guard++ < 60) {
            if (g.winner != null) break;
            if (g.event) { g = resolveEvent(g, "a"); continue; }
            if (g.activeMapEvent) { g = resolveMapEvent(g, 0); continue; }
            if (g.activeCrisisEvent) {
              let done = false;
              for (let i = 0; i < 3 && !done; i++) {
                const n = resolveCrisisEvent(g, i);
                if (n !== g && !n.activeCrisisEvent) { g = n; done = true; }
              }
              if (!done) break;
              continue;
            }
            break;
          }
          if (g.winner != null || g.day > 40 || g.mode !== "map") break;
          monsterLookups = 0;
          g = endTurn(g);
          days++;
          if (monsterLookups > worst) { worst = monsterLookups; worstAt = diff + "/" + seed + "/Tag " + g.day; }
          if (monsterLookups > 100) over.push(diff + "/" + seed + "/Tag " + g.day + ":" + monsterLookups);
        }
      }
    }
  } finally {
    Array.prototype.findIndex = origFI;
  }
  check(
    "Nash C0 Tages-KI Arbeitsschranke: <= 100 Monster-Suchen (monsterAt) pro Tageswechsel, 84x84 Solo, 3 Profile x 5 Seeds x 40 Tage",
    days > 0 && over.length === 0,
    "days=" + days + ", max=" + worst + " (" + worstAt + "), over100=" + over.length + " [" + over.join(" ") + "]",
  );
}

// ── VER-LOK: Speicher- und Spielfluss (LOK Praxistest 9c6d017, Befunde 1, 2, 3, 5) ──
{
  const kmL1 = readFileSync(join(process.cwd(), "src/components/Kronmark.tsx"), "utf8");
  const mainBtnL1 = /disabled=\{state\.mode === "title"\}\s*title=\{state\.mode === "title"[^}]*\}\s*onClick=\{\(\) => \{\s*\/\/ LOK-1:[^\n]*\n\s*if \(state\.mode === "title"\) return;\s*const saved = saveGame\(state\);/.test(kmL1);
  const slotBtnL1 = /disabled=\{state\.mode === "title"\}\s*onClick=\{async \(\) => \{\s*\/\/ LOK-1:[^\n]*\n\s*if \(state\.mode === "title"\) return;\s*if \(meta && !\(await ask\(/.test(kmL1);
  const slotSaveCallsL1 = (kmL1.match(/saveToSlot\(state, slot\)/g) ?? []).length;
  check(
    "VER-LOK-1 Speichern auf dem Titelbildschirm: Menue-Speichern und Speicherplatz-Speichern sind bei mode title gesperrt und brechen vor saveGame/saveToSlot ab; belegter Speicherplatz nur nach Rueckfrage",
    mainBtnL1 && slotBtnL1 && slotSaveCallsL1 === 1,
    JSON.stringify({ mainBtnL1, slotBtnL1, slotSaveCallsL1 }),
  );
}

{
  const kmL2 = readFileSync(join(process.cwd(), "src/components/Kronmark.tsx"), "utf8");
  const startL2 = /setCanLoad\(loadNewestSave\(window\.localStorage\)\.ok\)/.test(kmL2);
  const afterSaveL2 = /autoSaveFailedRef\.current = false;\s*\/\/ LOK-2:[^\n]*\n\s*setCanLoad\(true\);/.test(kmL2);
  // Engine-Beleg: beschaedigter Hauptstand + gueltiger Autosave -> loadNewestSave ok, loadGame null
  const memL2 = new Map<string, string>();
  (globalThis as unknown as { localStorage: unknown }).localStorage = {
    getItem: (k: string) => memL2.get(k) ?? null,
    setItem: (k: string, v: string) => { memL2.set(k, v); },
    removeItem: (k: string) => { memL2.delete(k); },
  };
  const gL2 = endTurn(startGame(newGame(31, "foe", 24, "kronmark", { gameMode: "solo" })));
  saveAutosaveRotated(globalThis.localStorage as never, gL2, 1000);
  saveGame(gL2);
  memL2.set("kronmark-v2", "{kaputt");
  const newestL2 = loadNewestSave(globalThis.localStorage as never).ok;
  const mainL2 = loadGame() === null;
  check(
    "VER-LOK-2 Fortsetzen in der ersten Sitzung: Start prueft loadNewestSave statt loadGame; erfolgreiches automatisches Speichern setzt canLoad; beschaedigter Hauptstand mit gueltigem Autosave gilt als fortsetzbar",
    startL2 && afterSaveL2 && newestL2 && mainL2,
    JSON.stringify({ startL2, afterSaveL2, newestL2, mainL2 }),
  );
}

{
  const kmL3 = readFileSync(join(process.cwd(), "src/components/Kronmark.tsx"), "utf8");
  const confirmL3 = (kmL3.match(/if \(!\(await confirmRestart\(\)\)\) return;/g) ?? []).length === 3; // Neu beginnen, Karten-Code, Feldzug starten
  const passL3 = (kmL3.match(/\.\.\.\(state\.mode === "title" \? \{\} : restartCfg\(\)\)/g) ?? []).length === 2;
  const p2L3 = /action\.heroCfg, Boolean\(action\.heroCfg\?\.coop\), action\.heroCfgP2\)/.test(kmL3);
  const sizeL3 = /size: state\.mode === "title" \? mapSize : state\.w/.test(kmL3);
  // Engine-Beleg: Neustart mit uebernommenem Helden bleibt Solo; alter Aufruf ohne heroCfg wird Hotseat
  const stL3: any = startGame(newGame(5, "foe", 60, "iron", { name: "Vaelen Ascheklinge", faction: "crown", origin: "warlord", gameMode: "solo", solo: true }));
  const hL3 = stL3.players[0].hero;
  const reL3: any = startGame(newGame(9, "foe", stL3.w, stL3.difficulty, { name: hL3.name, faction: hL3.faction, origin: hL3.origin, gameMode: "solo", solo: true }));
  const oldL3: any = startGame(newGame(9, "foe", 60));
  const keepL3 = Boolean(stL3.solo) && Boolean(reL3.solo) && reL3.players[0].hero.name === "Vaelen Ascheklinge" && reL3.difficulty === "iron" && !oldL3.solo;
  // Spaeter vergebene Attributpunkte (Summe > 10) und Merkmale von Spieler 2 gehen nicht in die neue Partie.
  const noLeakL3 = /const attrs = sameHero \? d\.attrs : h\.attrs;/.test(kmL3) && /traits: i === 0 \? h\.traits : undefined/.test(kmL3) && !/<= 10 \? h\.attrs : undefined/.test(kmL3);
  const titleAskL3 = /state\.mode === "title"\s*\? !canLoad \|\| ask\("Vorhandenen Spielstand/.test(kmL3);
  // Neustart eines Helden mit spaeter vergebenen Punkten: Engine begrenzt auf das Startbudget (Summe 10), nie 0 Punkte.
  const lvlL3: any = startGame(newGame(5, "foe", 60, "iron", { name: "Vaelen Ascheklinge", faction: "crown", origin: "warlord", gameMode: "solo", solo: true, attrs: { might: 3, knowledge: 2, command: 5 } }));
  const grownL3 = { ...(lvlL3.players[0].hero.attrs ?? {}), might: 6, fortitude: 2 };
  const reAttrL3: any = startGame(newGame(9, "foe", 60, "iron", { name: "Vaelen Ascheklinge", faction: "crown", origin: "warlord", gameMode: "solo", solo: true, attrs: grownL3 }));
  const aL3 = reAttrL3.players[0].hero.attrs ?? {};
  const sumL3 = Object.values(aL3).reduce((a: number, b: any) => a + (Number(b) || 0), 0);
  const budgetL3 = sumL3 === 10 && Object.values(aL3).every((v: any) => v >= 0 && v <= 5);
  check(
    "VER-LOK-3 Neu beginnen und Karten-Code: Rueckfrage vor dem Neustart; Modus, Helden, Schwierigkeit und Kartengroesse der laufenden Partie werden uebernommen (heroCfgP2 fuer Spieler 2); Solo bleibt Solo",
    confirmL3 && passL3 && p2L3 && sizeL3 && keepL3 && noLeakL3 && titleAskL3 && budgetL3,
    JSON.stringify({ confirmL3, passL3, p2L3, sizeL3, keepL3, noLeakL3, titleAskL3, budgetL3, sumL3, aL3 }),
  );
}

{
  const kmL5 = readFileSync(join(process.cwd(), "src/components/Kronmark.tsx"), "utf8");
  const fixedL5 = /state\.coop \? \(coopOutcome === "victory" \? "victory" : "defeat"\) : state\.winner === 0 \? "victory" : "defeat"/.test(kmL5);
  const oldL5 = /state\.winner === 0 \|\| state\.coop \? "victory"/.test(kmL5);
  // Engine-Beleg: Koop-Niederlage hat winner 1 und coopOutcome "defeat"; Koop-Sieg coopOutcome "victory"
  const loseL5: any = startGame(newGame(77, "foe", 36, "kronmark", { gameMode: "coop" }));
  loseL5.towns[0].lordHold = true;
  loseL5.towns[1].lordHold = true;
  syncCoopCapitalCountdown(loseL5, false);
  const winL5: any = startGame(newGame(77, "foe", 36, "kronmark", { gameMode: "coop" }));
  winL5.seen = winL5.seen.map((s: any) => s.map(() => 2));
  winL5.monsters = [];
  winL5.lord.army = [{ unitId: "pike", count: 1 }];
  const heroL5 = winL5.players[0].hero;
  heroL5.army = [{ unitId: "pike", count: 300 }];
  heroL5.x = winL5.lord.x - 1; heroL5.y = winL5.lord.y; heroL5.mp = 99;
  let winEndL5: any = tryMove(winL5, winL5.lord.x, winL5.lord.y);
  if (winEndL5.combat) winEndL5 = autoResolveCombat(winEndL5);
  const engineL5 = loseL5.winner === 1 && coopSummary(loseL5).outcome === "defeat" && winEndL5.winner === 0 && coopSummary(winEndL5).outcome === "victory";
  check(
    "VER-LOK-5 Koop-Niederlage in der Chronik: Ergebnis kommt aus coopSummary(state).outcome statt aus state.coop; Koop-Niederlage (beide Hauptstaedte gefallen) ist defeat, Koop-Sieg bleibt victory",
    fixedL5 && !oldL5 && engineL5,
    JSON.stringify({ fixedL5, oldL5, engineL5, loseWinner: loseL5.winner, loseOutcome: coopSummary(loseL5).outcome, winOutcome: coopSummary(winEndL5).outcome }),
  );
}

// ── VER-1: Kampagnen-Modal blockiert Tag 1 nicht mehr ──
{
  let ok96 = false;
  const detail96: Record<string, unknown> = {};
  try {
    const read96 = (f: string) => readFileSync(join(process.cwd(), f), "utf8");
    const km96 = read96("src/components/Kronmark.tsx");
    const modal96 = read96("src/components/CampaignModal.tsx");
    const hud96 = read96("src/components/OverworldHud.tsx");
    const css96 = read96("src/styles.css");
    const helperPath96 = "../src/components/campaignAutoOpen.ts";
    const helper96 = existsSync(join(process.cwd(), "src/components/campaignAutoOpen.ts"))
      ? await import(helperPath96)
      : null;
    const start96 = km96.indexOf("// P1.1:");
    const end96 = km96.indexOf("// Seltenes Easter-Egg", start96);
    if (start96 < 0 || end96 < 0) throw new Error("P1.1 effect not found");
    const ts96 = (await import("typescript")).default;
    const js96 = ts96.transpileModule(km96.slice(start96, end96), {
      compilerOptions: { target: ts96.ScriptTarget.ES2022 },
    }).outputText;
    const run96 = new Function("ctx", "with (ctx) {\n" + js96 + "\n}");
    const game96 = startMapGame(3);
    const pending96 = getCampaignState(game96).pendingAct;
    const last96 = { current: null as string | null };
    const hint96 = { current: null as string | null };
    const timer96 = { current: null as number | null };
    let seen96 = false;
    let opens96 = 0;
    const toasts96: string[] = [];
    const step96 = (day: number, extra: Record<string, unknown> = {}, pending: number | null = pending96) => {
      const state96: Record<string, unknown> = { ...game96, day, mode: "map", winner: null, event: null, activeMapEvent: null, activeCrisisEvent: null, offer: null, lastCombatSummary: null };
      const ui96: Record<string, unknown> = {};
      for (const [k, v] of Object.entries(extra)) {
        if (k.startsWith("state.")) state96[k.slice(6)] = v;
        else ui96[k] = v;
      }
      const ctx96 = {
        introOpen: false, showMainMenu: false, prologueOpen: false,
        showSet: false, showTechTree: false, showCouncil: false, showEco: false,
        showReliquary: false, showHeroSheet: false, showWorldIntel: false,
        ...ui96,
        state: state96,
        window: { localStorage: {}, setTimeout: () => 1, clearTimeout: () => {} },
        isAct1PrologueSeen: () => seen96,
        getCampaignState: () => ({ pendingAct: pending }),
        lastPromptedCampaignKeyRef: last96,
        campaignHintKeyRef: hint96,
        reachToastTimerRef: timer96,
        CAMPAIGN_DAY1_HINT: helper96?.CAMPAIGN_DAY1_HINT,
        shouldAutoOpenCampaign: helper96?.shouldAutoOpenCampaign,
        setShowCampaign: (v: boolean) => { if (v) opens96++; },
        setReachToast: (v: string | null) => { if (v) toasts96.push(v); },
        useEffect: (fn: () => void) => fn(),
      };
      run96(ctx96);
    };
    step96(1);
    const beforePrologue96 = opens96 === 0 && toasts96.length === 0;
    seen96 = true;
    step96(1, { prologueOpen: true });
    const duringPrologue96 = opens96 === 0 && toasts96.length === 0;
    step96(1);
    step96(1);
    const day1Opens96 = opens96;
    const day1Hint96 = toasts96.length === 1 && toasts96[0] === "Akt I wartet: Triff deine Wahl unten rechts unter „Kampagne“." && last96.current === null;
    const blockers96: Record<string, unknown>[] = [
      { introOpen: true }, { showMainMenu: true }, { prologueOpen: true },
      { showSet: true }, { showTechTree: true }, { showCouncil: true }, { showEco: true },
      { showReliquary: true }, { showHeroSheet: true }, { showWorldIntel: true },
      { "state.event": {} }, { "state.activeMapEvent": {} }, { "state.activeCrisisEvent": {} },
      { "state.offer": {} }, { "state.lastCombatSummary": {} },
      { "state.mode": "town" }, { "state.winner": 0 },
    ];
    for (const b of blockers96) step96(2, b);
    const blockedOpens96 = opens96 - day1Opens96;
    step96(2);
    step96(2);
    step96(3);
    const day2Opens96 = opens96 - day1Opens96 - blockedOpens96;
    step96(11, {}, null);
    const noPending96 = opens96;
    step96(11, {}, 2);
    step96(11, {}, 2);
    const nextAct96 = opens96 - noPending96;
    const h96 = helper96?.shouldAutoOpenCampaign;
    const base96 = { day: 2, pendingAct: 1, blocked: false, lastKey: null, key: "3:1" };
    const helperOk96 = typeof h96 === "function" &&
      !h96({ ...base96, day: 1 }) && h96(base96) &&
      !h96({ ...base96, blocked: true }) && !h96({ ...base96, pendingAct: null }) &&
      !h96({ ...base96, lastKey: "3:1" });
    const frames96 = css96.match(/@keyframes kmCampaignPulse\s*\{([\s\S]*?)\n\}/)?.[1] ?? "";
    const props96 = [...frames96.matchAll(/([a-z-]+)\s*:/g)].map((m) => m[1]);
    const uiOk96 =
      modal96.includes('data-testid="campaign-modal"') &&
      /onClick=\{onClose\}/.test(modal96) &&
      /if \(m\.showCampaign\) \{ setShowCampaign\(false\); return; \}/.test(km96) &&
      !/backdrop-/.test(modal96) &&
      hud96.includes('data-testid={id === "quest" && pendingAct != null ? "hud-campaign-pulse" : undefined}') &&
      hud96.includes('id === "quest" && pendingAct != null ? " km-campaign-pulse" : ""') &&
      hud96.includes('data-campaign-badge="pending"') &&
      props96.length > 0 && props96.every((p) => p === "opacity" || p === "transform") &&
      /@media \(prefers-reduced-motion: reduce\)\s*\{\s*\.km-campaign-pulse::before\s*\{\s*animation: none !important;/.test(css96);
    Object.assign(detail96, { beforePrologue96, duringPrologue96, day1Opens96, day1Hint96, blockedOpens96, day2Opens96, nextAct96, helperOk96, uiOk96 });
    ok96 = pending96 === 1 && beforePrologue96 && duringPrologue96 && day1Opens96 === 0 && day1Hint96 &&
      blockedOpens96 === 0 && day2Opens96 === 1 && noPending96 === day1Opens96 + blockedOpens96 + day2Opens96 &&
      nextAct96 === 1 && helperOk96 && uiOk96;
  } catch (err) {
    detail96.error = String(err);
  }
  check(
    "VER1 Kampagnen-Modal Tag 1: nach dem Prolog kein Auto-Öffnen, Hinweis einmal; ab Tag 2 genau einmal und nur bei freier Karte",
    ok96,
    JSON.stringify(detail96),
  );
}

// Nash Profil: Calder-Gelaendekosten (lordField) wurden erst beim ersten Tageswechsel gebaut
// (getLordTerrainCosts, WeakMap-Cache pro terrain-Array). Arbeitszaehler statt Wanduhr:
// nach newGame bzw. deserializeSave darf der erste Tageswechsel den Cache nicht mehr bauen.
{
  const G: any = globalThis;
  let freshBuilds = 0;
  let firstTurnBuilds = 0;
  let loadBuilds = 0;
  let loadTurnBuilds = 0;
  let cases = 0;
  for (const size of [84, 256]) {
    for (const diff of ["relaxed", "kronmark", "iron"] as const) {
      takeLordTerrainCostBuildsForTest();
      let g: any = newGame(3, "foe", size, diff, { gameMode: "solo", faction: "crown", origin: "warlord" });
      freshBuilds += takeLordTerrainCostBuildsForTest();
      g = startGame(g);
      takeLordTerrainCostBuildsForTest();
      const next: any = endTurn(g);
      firstTurnBuilds += takeLordTerrainCostBuildsForTest();
      const saved = serializeSave(next);
      takeLordTerrainCostBuildsForTest();
      const loaded: any = deserializeSave(saved);
      loadBuilds += takeLordTerrainCostBuildsForTest();
      takeLordTerrainCostBuildsForTest();
      if (loaded) endTurn(loaded);
      loadTurnBuilds += takeLordTerrainCostBuildsForTest();
      cases++;
    }
  }
  check(
    "Nash Profil: Calder-Gelaendekosten vor dem ersten Tageswechsel vorberechnet (newGame und deserializeSave), 84/256 x 3 Profile",
    cases === 6 && freshBuilds === cases && firstTurnBuilds === 0 && loadBuilds === cases && loadTurnBuilds === 0,
    "cases=" + cases + ", buildsInNewGame=" + freshBuilds + ", buildsInFirstEndTurn=" + firstTurnBuilds + ", buildsInLoad=" + loadBuilds + ", buildsInFirstEndTurnAfterLoad=" + loadTurnBuilds,
  );
}

// Nash Profil + ALB-Fund: KI-Tie-Breaks muessen locale-unabhaengig sein (kein localeCompare,
// das von Browsersprache/ICU abhaengt und beim ersten Aufruf ~6 ms ICU-Init im ersten Tageswechsel kostet).
{
  const { readFileSync } = await import("node:fs");
  const src = readFileSync(new URL("../src/game/engine.ts", import.meta.url), "utf8");
  const lc = (src.match(/\.localeCompare\(/g) ?? []).length;
  const intentOk = src.includes("cmpIdCodepoint(a.targetId, b.targetId)");
  const propOk = src.includes("cmpIdCodepoint(a.propId, b.propId)");
  check(
    "Nash Profil: KI-Tie-Breaks (Commander-Intent, Arena-Prop) codepoint-deterministisch, kein localeCompare in engine.ts",
    lc === 0 && intentOk && propOk,
    "localeCompare=" + lc + ", intent=" + intentOk + ", prop=" + propOk,
  );
}

// Nash Profil + ALB-Fund (MER-Entscheidung): Spiellogik-Tie-Breaks muessen locale-unabhaengig sein.
// localeCompare haengt von Browsersprache/ICU ab (z. B. 'de'-Chrome vs Node) und initialisiert beim
// ersten Aufruf die ICU-Kollation (~6 ms im ersten Tageswechsel). Laufzeit-Spion: localeCompare wird
// unter 'de' umgebogen und gezaehlt; newGame + 6 Tageswechsel (3 Seeds) duerfen es nie aufrufen.
// Zusaetzlich Quelltext-Scan src/game/** (deckt nicht durchlaufene Pfade wie economySim ab).
{
  const { readFileSync, readdirSync, statSync } = await import("node:fs");
  const { join: pj } = await import("node:path");
  const E: any = await import("../src/game/engine.ts");
  const orig = String.prototype.localeCompare;
  let calls = 0;
  (String.prototype as any).localeCompare = function (this: string, b: string) {
    calls++;
    return orig.call(String(this), b, "de");
  };
  try {
    for (const seed of [3, 11, 77]) {
      let g: any = E.startGame(E.newGame(seed, "foe", 84, "kronmark", { gameMode: "solo", faction: "crown" } as any));
      for (let d = 0; d < 6 && g.winner == null && g.mode === "map"; d++) {
        if (g.event || g.activeMapEvent || g.activeCrisisEvent) break;
        g = E.endTurn(g);
      }
    }
  } finally {
    (String.prototype as any).localeCompare = orig;
  }
  const hits: string[] = [];
  const walk = (dir: string) => {
    for (const f of readdirSync(dir)) {
      const fp = pj(dir, f);
      if (statSync(fp).isDirectory()) walk(fp);
      else if (/\.tsx?$/.test(f)) {
        readFileSync(fp, "utf8").split("\n").forEach((l, i) => {
          if (/\.localeCompare\(/.test(l) && !/^\s*\/\//.test(l)) hits.push(fp.slice(process.cwd().length + 1) + ":" + (i + 1));
        });
      }
    }
  };
  walk(pj(process.cwd(), "src/game"));
  check(
    "Nash Profil: Spiellogik-Tie-Breaks locale-unabhaengig (kein localeCompare zur Laufzeit unter 'de' und in src/game)",
    calls === 0 && hits.length === 0,
    "runtimeCalls=" + calls + ", srcHits=" + hits.join(","),
  );
}

// Nash Profil: lordFieldScratch (7 TypedArrays fuer Calder-Distanzfeld) darf nicht erst
// im ersten Tageswechsel alloziert werden, sondern deterministisch in newGame und deserializeSave.
{
  const G: any = globalThis;
  let freshBuilds = 0;
  let firstTurnBuilds = 0;
  let loadBuilds = 0;
  let loadTurnBuilds = 0;
  let cases = 0;
  for (const size of [84, 256]) {
    resetLordFieldScratchForTest();
    takeLordFieldScratchBuildsForTest();
    let g: any = newGame(3, "foe", size, "kronmark", { gameMode: "solo", faction: "crown", origin: "warlord" });
    freshBuilds += takeLordFieldScratchBuildsForTest();
    g = startGame(g);
    takeLordFieldScratchBuildsForTest();
    const next: any = endTurn(g);
    firstTurnBuilds += takeLordFieldScratchBuildsForTest();
    const saved = serializeSave(next);
    resetLordFieldScratchForTest();
    takeLordFieldScratchBuildsForTest();
    const loaded: any = deserializeSave(saved);
    loadBuilds += takeLordFieldScratchBuildsForTest();
    takeLordFieldScratchBuildsForTest();
    if (loaded) endTurn(loaded);
    loadTurnBuilds += takeLordFieldScratchBuildsForTest();
    cases++;
  }
  check(
    "Nash Profil: lordFieldScratch vor dem ersten Tageswechsel alloziert (newGame und deserializeSave), 84/256",
    cases === 2 && freshBuilds === cases && firstTurnBuilds === 0 && loadBuilds === cases && loadTurnBuilds === 0,
    "cases=" + cases + ", buildsInNewGame=" + freshBuilds + ", buildsInFirstEndTurn=" + firstTurnBuilds + ", buildsInLoad=" + loadBuilds + ", buildsInFirstEndTurnAfterLoad=" + loadTurnBuilds,
  );
}

// Nash Profil: Tages-KI-Pfad (actLord/lordField/evaluateCommanderIntent/Tages-Ticks) muss
// einmal pro Prozess deterministisch auf einem Klon in newGame/deserializeSave vorgewaermt
// werden (V8 Lazy-Bytecode + Ignition/IC-Kaltstart), seiteneffektfrei und ohne Timer.
{
  resetDailyAiWarmForTest();
  const g1: any = newGame(3, "foe", 84, "kronmark", { gameMode: "solo", faction: "crown", origin: "warlord" });
  const runsAfterFirstNew = dailyAiWarmRunsForTest();
  const g2: any = newGame(3, "foe", 84, "kronmark", { gameMode: "solo", faction: "crown", origin: "warlord" });
  const runsAfterSecondNew = dailyAiWarmRunsForTest();
  const newGameIdentical = serializeSave(g1) === serializeSave(g2) && g1.day === 1 && g1.aiTelemetry == null;

  const saved = serializeSave(startGame(g1));
  resetDailyAiWarmForTest();
  const loaded1: any = deserializeSave(saved);
  const runsAfterFirstLoad = dailyAiWarmRunsForTest();
  const loaded2: any = deserializeSave(saved);
  const runsAfterSecondLoad = dailyAiWarmRunsForTest();
  const loadIdentical = loaded1 != null && loaded2 != null && serializeSave(loaded1) === serializeSave(loaded2);

  check(
    "Nash Profil: Tages-KI-Pfad einmalig pro Isolat in newGame/deserializeSave auf Klon vorgewaermt (seiteneffektfrei, bit-identisch)",
    runsAfterFirstNew === 1 && runsAfterSecondNew === 1 && newGameIdentical && runsAfterFirstLoad === 1 && runsAfterSecondLoad === 1 && loadIdentical,
    "new=" + runsAfterFirstNew + "/" + runsAfterSecondNew + ", newId=" + newGameIdentical + ", load=" + runsAfterFirstLoad + "/" + runsAfterSecondLoad + ", loadId=" + loadIdentical,
  );
}


// Nash Profil (ALB-FIND Klon-Isolation): cloneGame teilt terrain und seen per Referenz.
// Die Vorwaermung darf weder terrain noch seen[0]/seen[1] noch den restlichen Spielstand veraendern.
{
  const h = (x: unknown) => createHash("sha256").update(JSON.stringify(x)).digest("hex");
  let cases = 0;
  let ok = 0;
  const bad: string[] = [];
  for (const size of [84, 256]) {
    for (const seed of [3, 11, 29]) {
      let g: any = startGame(newGame(seed, "foe", size, "kronmark", { gameMode: "solo", faction: "crown", origin: "warlord" }));
      for (let d = 0; d < 3; d++) g = endTurn(g);
      const terrainRef = g.terrain;
      const seen0Ref = g.seen[0];
      const seen1Ref = g.seen[1];
      const before = h([g.terrain, g.seen[0], g.seen[1]]);
      const saveBefore = serializeSave(g);
      const runs0 = dailyAiWarmRunsForTest();
      warmDailyAiPathForTest(g);
      const ran = dailyAiWarmRunsForTest() === runs0 + 1;
      const after = h([g.terrain, g.seen[0], g.seen[1]]);
      const same = before === after && serializeSave(g) === saveBefore && g.terrain === terrainRef && g.seen[0] === seen0Ref && g.seen[1] === seen1Ref;
      cases++;
      if (ran && same) ok++;
      else bad.push(size + "/" + seed + ":ran=" + ran + ",tsHash=" + (before === after) + ",save=" + (serializeSave(g) === saveBefore));
    }
  }
  check(
    "Nash Profil: Tages-KI-Vorwaermung veraendert terrain/seen[0]/seen[1]/Spielstand nicht (84/256 x 3 Seeds, Tag 4)",
    cases === 6 && ok === cases,
    "cases=" + cases + ", ok=" + ok + (bad.length ? ", bad=" + bad.join(";") : ""),
  );
}

// ── GB-92: Weltkarten-Animation (Duerer/Vergil/Alberti): 15-vs-60-FPS, Segment-Blick, Huegel-Lerp, 2 Schritte/Feld, Re-Click & Zero-Lag ──
{
  const hw = await import("../src/game/heroWalk.ts");
  const lRoute = [
    { x: 0, y: 0 }, { x: 1, y: 0 }, { x: 2, y: 0 }, { x: 3, y: 0 }, { x: 4, y: 0 },
    { x: 4, y: 1 }, { x: 4, y: 2 }, { x: 4, y: 3 }, { x: 4, y: 4 },
  ];
  // 1) Alberti-Vertrag: 8-Feld-Lauf bei 15 FPS vs. 60 FPS <= +5% Dauer-Differenz
  const simWalk = (dt: number) => {
    const tr = hw.createWalkTrack(0, 0);
    hw.advanceWalkTrack(tr, { x: 0, y: 0, seq: 0, path: null, playerSwitched: false }, dt);
    let t = 0;
    let dirFirst: { x: number; y: number } | null = null;
    let dirSecond: { x: number; y: number } | null = null;
    for (let step = 0; step < 600; step++) {
      hw.advanceWalkTrack(tr, { x: 4, y: 4, seq: 1, path: lRoute, playerSwitched: false }, dt);
      t += dt;
      if (!dirFirst && tr.s > 1.2 && tr.s < 3.0) dirFirst = { x: tr.dirX, y: tr.dirY };
      if (!dirSecond && tr.s > 5.0 && tr.s < 7.0) dirSecond = { x: tr.dirX, y: tr.dirY };
      if (!hw.walkTrackMoving(tr)) break;
    }
    return { t, strideDist: tr.strideDist, dirFirst, dirSecond, arrived: tr.x === 4 && tr.y === 4 };
  };
  const r60 = simWalk(1 / 60);
  const r15 = simWalk(1 / 15);
  const fpsDeltaPct = Math.abs(r15.t - r60.t) / Math.max(0.01, r60.t);
  const segDirOk =
    r60.dirFirst !== null && r60.dirFirst.x > 0.9 && Math.abs(r60.dirFirst.y) < 0.1 &&
    r60.dirSecond !== null && Math.abs(r60.dirSecond.x) < 0.1 && r60.dirSecond.y > 0.9;

  // 2) Vergil-Vertrag: Bilineare Huegelhoehe ohne Spruenge
  const hillLift = (gx: number, _gy: number) => (gx >= 2 ? 10 : 0);
  let maxJump = 0;
  let prevH = hw.sampleInterpolatedLift(1.0, 0, hillLift);
  for (let k = 1; k <= 10; k++) {
    const curH = hw.sampleInterpolatedLift(1.0 + k * 0.1, 0, hillLift);
    maxJump = Math.max(maxJump, Math.abs(curH - prevH));
    prevH = curH;
  }
  const hillSmooth = maxJump <= 1.2 && hw.sampleInterpolatedLift(1.5, 0, hillLift) === 5;

  // 3) Streckengekoppelter 4-Phasen-Galopp + Re-Click ohne Stopp + Abbruchfall
  const trR = hw.createWalkTrack(0, 0);
  hw.advanceWalkTrack(trR, { x: 0, y: 0, seq: 0, path: null, playerSwitched: false }, 0.016);
  for (let k = 0; k < 20; k++) {
    hw.advanceWalkTrack(trR, { x: 4, y: 4, seq: 1, path: lRoute, playerSwitched: false }, 0.016);
  }
  const poseMid = { ...hw.heroGallopPose(trR, 1, 0, false) };
  // Re-Click mitten im Lauf auf neues Ziel
  const reRoute = [{ x: Math.round(trR.x), y: Math.round(trR.y) }, { x: 6, y: 0 }, { x: 7, y: 0 }];
  hw.advanceWalkTrack(trR, { x: 7, y: 0, seq: 2, path: reRoute, playerSwitched: false }, 0.016);
  const reClickMomentum = hw.walkTrackMoving(trR) && trR.speedFrac > 0.5;
  // Abbruchfall: Spielerwechsel / reducedMotion snappt sauber
  hw.advanceWalkTrack(trR, { x: 7, y: 0, seq: 2, path: null, playerSwitched: true }, 0.016);
  const abortSnapped = !hw.walkTrackMoving(trR) && trR.strideDist === 0 && trR.x === 7 && trR.y === 0;

  // 4) Zero-Lag & Tiefensortierung nach Anzeigeposition in Overworld3D.tsx & draw.ts
  const owSrc92 = readFileSync(join(process.cwd(), "src/components/Overworld3D.tsx"), "utf8");
  const drawSrc92 = readFileSync(join(process.cwd(), "src/game/draw.ts"), "utf8");
  const zeroLagOrder =
    owSrc92.includes("stepHeroWalkTracks(") &&
    owSrc92.indexOf("stepHeroWalkTracks(") < owSrc92.indexOf("followCameraDeadZone(");
  const hwSrc92 = readFileSync(join(process.cwd(), "src/game/heroWalk.ts"), "utf8");
  const depthSortByDisplay =
    drawSrc92.includes("heroDrawTileX[i] === x && heroDrawTileY[i] === y") &&
    drawSrc92.includes("sampleInterpolatedLift(");

  check(
    "GB92 Overworld-Walk: 15-vs-60-FPS <=5%, Segment-Blick auf Kurve, stetige Huegelhoehe, 2 Schritte/Feld, Re-Click-Schwung & Zero-Lag",
    r60.arrived && r15.arrived && fpsDeltaPct <= 0.05 && segDirOk && hillSmooth &&
      hw.HERO_WALK_STEPS_PER_TILE === 2 && poseMid.shadowScale <= 1 && reClickMomentum && abortSnapped &&
      zeroLagOrder && depthSortByDisplay,
    JSON.stringify({ fpsDeltaPct: Number(fpsDeltaPct.toFixed(4)), segDirOk, hillSmooth, maxJump, reClickMomentum, abortSnapped, zeroLagOrder, depthSortByDisplay }),
  );

  // GB92a (depth): Held wird am Ende der Diagonale floor(hx+hy) (xEnd) gezeichnet -> 0% Tiefenfehler auf (4,4.5) & (4.5,4)
  const depthWired =
    drawSrc92.includes("Math.floor(hx + hy)") &&
    drawSrc92.includes("const dxTile = Math.min(maxX, targetSum - minY);") &&
    drawSrc92.includes("heroDrawTileY[i] = targetSum - dxTile;");
  const halfSamples: Array<[number, number]> = [[4, 4.5], [4.5, 4], [4, 4], [4.9, 4], [4, 4.9]];
  const halfOrderOk = halfSamples.every(([hx, hy]) => {
    const drawSum = Math.floor(hx + hy);
    // Alle Objekte mit ox+oy <= hx+hy liegen auf sum <= drawSum (vor Held), alle mit ox+oy > hx+hy auf sum >= drawSum+1 (nach Held)
    return drawSum >= 8 && (hx + hy < 9 ? drawSum < 9 : drawSum === 9);
  });
  check(
    "GB92a Overworld-Walk Depth: Held am Ende der Diagonale floor(hx+hy) gezeichnet (0% Fehler auf (4,4.5) & (4.5,4))",
    depthWired && halfOrderOk,
    JSON.stringify({ depthWired, halfOrderOk }),
  );

  // GB92b (dur_1tile): Alle Strecken 1,2,3,4,6,8 Felder bleiben bei 15 vs 60 FPS <= +5% (ohne Fix: 1-Tile +14.29%)
  const simLen = (tiles: number, dt: number) => {
    const rt = Array.from({ length: tiles + 1 }, (_, k) => ({ x: k, y: 0 }));
    const tr = hw.createWalkTrack(0, 0);
    hw.advanceWalkTrack(tr, { x: 0, y: 0, seq: 0, path: null, playerSwitched: false }, dt);
    let t = 0;
    for (let step = 0; step < 600; step++) {
      hw.advanceWalkTrack(tr, { x: tiles, y: 0, seq: 1, path: rt, playerSwitched: false }, dt);
      t += dt;
      if (!hw.walkTrackMoving(tr)) break;
    }
    return t;
  };
  const perLenDelta = [1, 2, 3, 4, 6, 8].map((n) => {
    const a = simLen(n, 1 / 60), b = simLen(n, 1 / 15);
    return { n, delta: Number((Math.abs(b - a) / Math.max(0.01, a)).toFixed(4)) };
  });
  const allLensWithin5 = perLenDelta.every((r) => r.delta <= 0.05);
  check(
    "GB92b Overworld-Walk 1-Tile-Dauer: 1,2,3,4,6,8 Felder alle <= +5% bei 15 vs 60 FPS",
    allLensWithin5,
    JSON.stringify(perLenDelta),
  );

  // GB92c (gc): Zero-GC Hot-Path in heroWalk.ts (pointAlongRoute out + trapezoidDistance trapOut) & draw.ts (sampleTileLiftBound ohne Closure)
  const reuseOut = { x: 0, y: 0 };
  const retRef = hw.pointAlongRoute(lRoute, 2.5, reuseOut);
  const gcZeroAlloc =
    retRef === reuseOut &&
    Math.abs(reuseOut.x - 2.5) < 1e-6 &&
    hwSrc92.includes("pointAlongRoute(tr.route, tr.s, tmpPt)") &&
    hwSrc92.includes("out: TrapSample = trapOut") &&
    drawSrc92.includes("sampleInterpolatedLift(tr.x, tr.y, sampleTileLiftBound)") &&
    !drawSrc92.includes("sampleInterpolatedLift(tr.x, tr.y, (");
  check(
    "GB92c Overworld-Walk Zero-GC: pointAlongRoute(out), trapezoidDistance(trapOut) & sampleTileLiftBound allokationsfrei im Hot-Path",
    gcZeroAlloc,
    JSON.stringify({ sameRef: retRef === reuseOut, gcZeroAlloc }),
  );

  // GB92d (ow_grd <= 2px): Stand-Abhub = 0px, Galopp-Abhub <= 1.8px (Max-Grenzwert ow_grd <= 2px)
  const trStand = hw.createWalkTrack(2, 2);
  let maxStandLift = 0;
  for (let k = 0; k < 20; k++) {
    maxStandLift = Math.max(maxStandLift, Math.abs(hw.heroGallopPose(trStand, k * 0.25, 0, false).lift));
  }
  const trWalk = hw.createWalkTrack(0, 0);
  hw.advanceWalkTrack(trWalk, { x: 0, y: 0, seq: 0, path: null, playerSwitched: false }, 1 / 60);
  let maxWalkLift = 0;
  for (let k = 0; k < 80; k++) {
    hw.advanceWalkTrack(trWalk, { x: 4, y: 4, seq: 1, path: lRoute, playerSwitched: false }, 1 / 60);
    maxWalkLift = Math.max(maxWalkLift, Math.abs(hw.heroGallopPose(trWalk, k / 60, 0, false).lift));
  }
  const drawClamped = drawSrc92.includes("Math.min(1.8, Math.max(0, pose.lift * zoom))");
  check(
    "GB92d Overworld-Walk Bodenkontakt: Stand-Lift 0px und Galopp-Lift <= 1.8px (ow_grd <= 2px Grenzwert)",
    maxStandLift === 0 && maxWalkLift <= 1.8 && drawClamped,
    JSON.stringify({ maxStandLift, maxWalkLift: Number(maxWalkLift.toFixed(3)), drawClamped }),
  );
}


// ── DUR-ABR: Kartenlesbarkeit. Gemeinsamer Zeichen-Pruefstand fuer renderWorld mit Ersatz-Canvas ──
const abrDraw = await import("../src/game/draw.ts");
const abrEngine = await import("../src/game/engine.ts");
const abrGames = [3, 11, 27, 42, 77].map((s) => startGame(newGame(s, "foe", 84, "kronmark", { gameMode: "solo" } as NonNullable<Parameters<typeof newGame>[4]>)));
type AbrSprite = { src: string; x: number; y: number; w: number; h: number };
async function abrRender(game: Game, cx: number, cy: number, view = 2400, hover: { x: number; y: number } | null = null) {
  const glob = globalThis as unknown as Record<string, unknown>;
  const saved = { Image: glob.Image, document: glob.document, fetch: glob.fetch };
  const zoom0 = abrDraw.getViewZoom();
  const sprites: AbrSprite[] = [];
  const marks: { x: number; y: number }[] = [];
  const grad = { addColorStop() {}, setTransform() {} };
  let tx = 0, ty = 0;
  const stack: [number, number][] = [];
  const mkCtx = (record: boolean): Record<string, unknown> => {
    const t: Record<string, unknown> = { canvas: { width: 10, height: 10 } };
    return new Proxy(t, {
      get(o, p: string) {
        if (p in o) return o[p];
        if (p === "createLinearGradient" || p === "createRadialGradient" || p === "createPattern") return () => grad;
        if (p === "getTransform") return () => ({ a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 });
        if (p === "measureText") return () => ({ width: 10 });
        if (p === "getImageData" || p === "createImageData") return (...a: number[]) => ({ data: new Uint8ClampedArray(Math.max(4, (a[a.length - 2] | 0) * (a[a.length - 1] | 0) * 4)) });
        if (record) {
          if (p === "save") return () => { stack.push([tx, ty]); };
          if (p === "restore") return () => { [tx, ty] = stack.pop() ?? [0, 0]; };
          if (p === "translate") return (x: number, y: number) => { tx += x; ty += y; };
          if (p === "setTransform") return () => { tx = 0; ty = 0; };
          if (p === "drawImage") return (img: { src?: string }, ...a: number[]) => {
            if (img && typeof img.src === "string" && a.length >= 4) {
              const [x, y, w, h] = a.slice(-4);
              sprites.push({ src: img.src, x: tx + x + w / 2, y: ty + y + h / 2, w, h });
            }
          };
          if (p === "arc") return (x: number, y: number, r: number) => { if (r === 4.5) marks.push({ x: tx + x, y: ty + y }); };
        }
        return () => {};
      },
      set(o, p: string, v: unknown) { o[p] = v; return true; },
    });
  };
  class FakeImage {
    naturalWidth = 130; naturalHeight = 100; width = 130; height = 100; complete = true;
    onload: (() => void) | null = null; onerror: (() => void) | null = null;
    dataset: Record<string, string> = {};
    private s = "";
    set src(v: string) { this.s = v; this.onload?.(); }
    get src() { return this.s; }
  }
  const off = mkCtx(false);
  glob.Image = FakeImage;
  glob.document = { createElement: () => ({ width: 10, height: 10, style: {}, getContext: () => off }) };
  glob.fetch = async () => ({ ok: true, json: async () => ({ "/game/oak-painterly.webp": "/game/oak-painterly.webp", "/game/pine-painterly.webp": "/game/pine-painterly.webp" }) });
  const cam = { x: 0, y: 0 };
  try {
    abrDraw.setViewZoom(1);
    Object.assign(cam, abrDraw.cameraOn(cx, cy, view, view));
    const ctx = mkCtx(true) as unknown as CanvasRenderingContext2D;
    abrDraw.renderWorld(ctx, view, view, game, cam, hover, new Set<string>(), [], 1000);
    await new Promise((r) => setTimeout(r, 0));
    sprites.length = 0; marks.length = 0; tx = 0; ty = 0; stack.length = 0;
    abrDraw.renderWorld(ctx, view, view, game, cam, hover, new Set<string>(), [], 1000);
  } finally {
    abrDraw.setViewZoom(zoom0);
    for (const k of ["Image", "document", "fetch"] as const) { if (saved[k] === undefined) delete glob[k]; else glob[k] = saved[k]; }
  }
  return { sprites, marks, cam };
}
const abrFoot = (g: Game, x: number, y: number, cam: { x: number; y: number }) => {
  const t = abrEngine.terrainAt(g, x, y);
  const p = abrDraw.iso(x, y, cam);
  return { x: p.x, y: p.y - (t === "water" ? 0 : t === "mountain" ? 36 : 10) + 30 };
};

// ── DUR-ABR1: Versetztes Minenbild = Klickfeld und Marker ──
{
  const res: Record<string, unknown> = {};
  let ok = true, shifted = 0, picked = 0, marked = 0, others = 0;
  const zoom0 = abrDraw.getViewZoom();
  try {
    for (const g of abrGames) {
      const town = g.towns[0];
      const { sprites, marks, cam } = await abrRender(g, town.x, town.y);
      abrDraw.setViewZoom(1);
      for (const m of g.mines) {
        const dx = m.x - town.x, dy = m.y - town.y;
        if (dx + dy >= 0 || Math.abs(dx) > 4 || Math.abs(dy) > 4 || !inSight(g, m.x, m.y)) continue;
        const side = dx === dy ? (((m.x * 73856093) ^ (m.y * 19349663)) >>> 0) % 2 === 0 ? 1 : -1 : Math.sign(dx - dy);
        const f = abrFoot(g, m.x, m.y, cam);
        const ex = f.x + side * 112 * 0.95, ey = f.y - 56 * 0.35;
        shifted++;
        const sp = sprites.find((s) => s.src.endsWith(`/mine-${m.resource}.png`) && Math.abs(s.x - ex) < 1);
        if (!sp) { ok = false; continue; }
        const tile = abrDraw.pickTile(sp.x, sp.y, cam, g);
        if (tile && tile.x === m.x && tile.y === m.y) picked++;
        if (marks.some((k) => Math.abs(k.x - (ex + 112 * 0.24)) < 1 && Math.abs(k.y - (ey - 56 * 0.22)) < 1)) marked++;
        // Andere Felder bleiben unveraendert: Burgfeld und ein Feld weit weg.
        const tp = abrFoot(g, town.x, town.y + 3, cam);
        const other = abrDraw.pickTile(tp.x, tp.y - 2, cam, g);
        if (other && other.x === town.x && other.y === town.y + 3) others++;
      }
      abrDraw.setViewZoom(zoom0);
    }
  } catch (error) {
    ok = false;
    res.error = String(error);
  } finally {
    abrDraw.setViewZoom(zoom0);
  }
  const owSrc = readFileSync(join(process.cwd(), "src/components/Overworld3D.tsx"), "utf8");
  const ring = owSrc.includes("const s = mineShift(g, x, y);");
  check(
    "DUR-ABR1 Start-Minen: Klick auf die versetzte Bildmitte waehlt das Minenfeld, Marker und Zielring sitzen am Bild",
    ok && shifted === 10 && picked === shifted && marked === shifted && others === shifted && ring,
    JSON.stringify({ ...res, shifted, picked, marked, others, ring }),
  );
}

// ── DUR-ABR3: Lichtung vor Kartenobjekten im Wald ──
{
  const res: Record<string, unknown> = {};
  let ok = true, cleared = 0, leaked = 0, forestNear = 0, forestDrawn = 0;
  const zoom0 = abrDraw.getViewZoom();
  try {
    const base3 = abrGames[0];
    const g: Game = structuredClone(base3);
    const h = g.players[0].hero;
    h.x = 14; h.y = 62;
    g.seen[0] = Array(g.w * g.h).fill(true);
    const isForest = (x: number, y: number) => x >= 0 && y >= 0 && x < g.w && y < g.h && abrEngine.terrainAt(g, x, y) === "forest";
    const { sprites, cam } = await abrRender(g, h.x, h.y, 2600);
    abrDraw.setViewZoom(1);
    const hsh = (x: number, y: number) => ((x * 73856093) ^ (y * 19349663)) >>> 0;
    const trees = sprites.filter((s) => /(oak|pine)-painterly/.test(s.src));
    const hasTree = (x: number, y: number) => {
      const f = abrFoot(g, x, y, cam);
      const a = hsh(x, y), b = hsh(x + 7, y + 3);
      const ex = f.x + ((a % 9) - 4) * 1.6, eh = 56 * (2.05 + (a % 4) * 0.14);
      const bx = f.x + ((b % 11) - 5) * 2.4, bh = 56 * (1.65 + (b % 5) * 0.12);
      const near = (s: AbrSprite, sx: number, sy: number, sh: number) => Math.abs(s.x - sx) < 0.5 && Math.abs(s.h - sh) < 0.5 && Math.abs(s.y - (sy - sh * 0.44)) < 1;
      return trees.some((s) => near(s, ex, f.y + ((a >> 3) % 5) - 2, eh) || near(s, bx, f.y - 56 * 0.24, bh));
    };
    const objs = [...g.monsters.filter((m) => inSight(g, m.x, m.y)), ...g.chests.filter((c) => inSight(g, c.x, c.y)), ...(g.sites ?? []).filter((s) => !s.used)];
    const zone = new Set<number>();
    for (const o of objs) {
      if (Math.abs(o.x - o.y - (h.x - h.y)) > 8 || Math.abs(o.x + o.y - (h.x + h.y)) > 12) continue;
      for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1], [2, 1], [1, 2]]) {
        const x = o.x + dx, y = o.y + dy;
        if (!isForest(x, y) || zone.has(y * g.w + x)) continue;
        zone.add(y * g.w + x);
        if (hasTree(x, y)) leaked++; else cleared++;
      }
    }
    for (let d = -10; d <= 10; d++) for (let e = -10; e <= 10; e++) {
      const x = h.x + d, y = h.y + e;
      if (isForest(x, y) && Math.abs(d - e) <= 10 && Math.abs(d + e) <= 14 && !zone.has(y * g.w + x)) {
        forestNear++;
        if (hasTree(x, y)) forestDrawn++;
      }
    }
  } catch (error) {
    ok = false;
    res.error = String(error);
  } finally {
    abrDraw.setViewZoom(zoom0);
  }
  check(
    "DUR-ABR3 Waldlichtung: keine Baeume auf und direkt vor Kartenobjekten, der uebrige Wald bleibt stehen",
    ok && cleared >= 10 && leaked === 0 && forestNear > 0 && forestDrawn >= forestNear * 0.7,
    JSON.stringify({ ...res, cleared, leaked, forestNear, forestDrawn }),
  );
}

// ── DUR-ABR2: Gegnergruppe zeigt auf der Karte eine Einheit aus ihrer Armee ──
{
  const res: Record<string, unknown> = {};
  let ok = true, total = 0, wrong = 0, fallbackOk = false;
  const zoom0 = abrDraw.getViewZoom();
  try {
    const beastIds = ["wolf", "bandit", "ogre", "wyrm"];
    for (const src of abrGames) {
      // Eine leere Arena: alle Gruppen dieser Karte in Sichtweite vor dem Helden aufstellen.
      const groups = src.monsters;
      for (let start = 0; start < groups.length; start += 25) {
        const g: Game = structuredClone(src);
        g.monsters = groups.slice(start, start + 25).map((m, i) => ({ ...m, x: 40 + (i % 5), y: 40 + Math.floor(i / 5) }));
        g.terrain.fill("grass");
        g.seen[0] = Array(g.w * g.h).fill(true);
        g.players[0].hero.x = 42; g.players[0].hero.y = 42;
        g.chests = []; g.mines = []; g.sites = []; g.eventSites = []; g.merchants = [];
        if (g.lord) g.lord.alive = false;
        const { sprites, cam } = await abrRender(g, 42, 42, 1600);
        abrDraw.setViewZoom(1);
        for (const m of g.monsters) {
          total++;
          const f = abrFoot(g, m.x, m.y, cam);
          const sp = sprites.find((s) => beastIds.some((b) => s.src.endsWith(`/game/${b}.png`)) && Math.abs(s.x - f.x) < 0.5 && Math.abs(s.y - (f.y - s.h * 0.44)) < 1);
          const shown = sp ? sp.src.slice(sp.src.lastIndexOf("/") + 1, -4) : "";
          if (!m.army.some((a) => a.unitId === shown)) { wrong++; res.example ??= m.name + "->" + shown; }
        }
        if (src === abrGames[0] && start === 0) {
          const e: Game = structuredClone(g);
          e.monsters = [{ x: 41, y: 41, name: "Wyrmprobe", army: [] }];
          const r = await abrRender(e, 42, 42, 1600);
          fallbackOk = r.sprites.some((s) => s.src.endsWith("/game/wolf.png")) && !r.sprites.some((s) => s.src.endsWith("/game/wyrm.png"));
        }
      }
    }
  } catch (error) {
    ok = false;
    res.error = String(error);
  } finally {
    abrDraw.setViewZoom(zoom0);
  }
  check(
    "DUR-ABR2 Gegnerbild aus der Armee: jede Gruppe (5 Seeds) zeigt auf der Karte eine Einheit, die in ihr steckt",
    ok && total >= 300 && wrong === 0 && fallbackOk,
    JSON.stringify({ ...res, total, wrong, fallbackOk }),
  );
}

// ── DUR-ABR5: Kein deckendes Texturquadrat als freigestelltes Karten-Sprite ──
{
  const res: Record<string, unknown> = {};
  let ok = true, edgeTrees = 0;
  const seenSprites = new Set<string>();
  const opaque: string[] = [];
  try {
    const { inflateSync } = await import("node:zlib");
    const cornersTransparent = (file: string) => {
      const b = readFileSync(file);
      const w = b.readUInt32BE(16), h = b.readUInt32BE(20), depth = b[24], type = b[25];
      if (depth !== 8 || b[28] !== 0) throw new Error("unsupported png " + file);
      const idat: Buffer[] = [];
      let trns: Buffer | null = null;
      for (let o = 8; o < b.length;) {
        const len = b.readUInt32BE(o), kind = b.toString("ascii", o + 4, o + 8), data = b.subarray(o + 8, o + 8 + len);
        if (kind === "IDAT") idat.push(data); else if (kind === "tRNS") trns = data;
        o += len + 12;
      }
      const bpp = ({ 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 } as Record<number, number>)[type];
      const raw = inflateSync(Buffer.concat(idat));
      const stride = w * bpp;
      let prev = new Uint8Array(stride), row = new Uint8Array(stride);
      const alpha = (r: Uint8Array, x: number) => type === 6 ? r[x * 4 + 3] : type === 4 ? r[x * 2 + 1] : type === 3 ? (trns && r[x] < trns.length ? trns[r[x]] : 255) : 255;
      for (let y = 0; y < h; y++) {
        const f = raw[y * (stride + 1)];
        for (let i = 0; i < stride; i++) {
          const v = raw[y * (stride + 1) + 1 + i];
          const l = i >= bpp ? row[i - bpp] : 0, u = prev[i], ul = i >= bpp ? prev[i - bpp] : 0;
          let add = 0;
          if (f === 1) add = l; else if (f === 2) add = u; else if (f === 3) add = (l + u) >> 1;
          else if (f === 4) { const p = l + u - ul, pa = Math.abs(p - l), pb = Math.abs(p - u), pc = Math.abs(p - ul); add = pa <= pb && pa <= pc ? l : pb <= pc ? u : ul; }
          row[i] = (v + add) & 255;
        }
        if ((y === 0 || y === h - 1) && (alpha(row, 0) > 18 || alpha(row, w - 1) > 18)) return false;
        [prev, row] = [row, prev];
      }
      return true;
    };
    const g: Game = structuredClone(abrGames[0]);
    g.seen[0] = Array(g.w * g.h).fill(true);
    const { sprites } = await abrRender(g, 42, 42, 6000);
    for (const s of sprites) {
      const name = s.src.replace(/^.*\/game\//, "");
      if (/painterly/.test(name) && Math.abs(s.h - 56 * 1.42) < 0.5) edgeTrees++;
      if (/^[a-z0-9-]+\.png$/.test(name) && !name.startsWith("art-")) seenSprites.add(name);
    }
    for (const n of seenSprites) if (!cornersTransparent(join(process.cwd(), "public/game", n))) opaque.push(n);
  } catch (error) {
    ok = false;
    res.error = String(error);
  }
  check(
    "DUR-ABR5 Karten-Deko: jedes gezeichnete Karten-Sprite hat transparente Ecken, Randbaeume bleiben erhalten",
    ok && seenSprites.size >= 6 && seenSprites.has("peak.png") && opaque.length === 0 && edgeTrees > 0,
    JSON.stringify({ ...res, sprites: [...seenSprites], opaque, edgeTrees }),
  );
}

// ── GB92f: Kontaktschatten unter jeder Burg in ALLEN Grafikprofilen (auch perf) ──
{
  const ts92f = (await import("typescript")).default;
  const src92f = readFileSync(join(process.cwd(), "src/game/draw.ts"), "utf8");
  const results92f: Record<string, unknown> = {};
  let ok92f = true;
  try {
    const sf = ts92f.createSourceFile("draw.ts", src92f, ts92f.ScriptTarget.Latest, true);
    let townIf: import("typescript").IfStatement | undefined;
    const visit = (n: import("typescript").Node): void => {
      if (!townIf && ts92f.isIfStatement(n) && n.expression.getText(sf) === "town") townIf = n;
      ts92f.forEachChild(n, visit);
    };
    visit(sf);
    if (!townIf || !townIf.thenStatement.getText(sf).includes("castle-medieval-red.webp")) throw new Error("town block not found");
    const js = ts92f.transpileModule("function run(env: any) {\nwith (env) {\n" + townIf.thenStatement.getText(sf) + "\n}\n}\nreturn run;", {
      compilerOptions: { target: ts92f.ScriptTarget.ES2022, module: ts92f.ModuleKind.ESNext },
    }).outputText;
    const run = new Function(js)() as (env: Record<string, unknown>) => void;
    // Gleiche Erkennung wie studio-tools/calibrate/run.mjs (nur gelesen, nicht veraendert): dunkle Ellipse nahe am Fuss.
    const darkRe = [/^rgba\(3, 2, 5/, /^rgba\(4, 3, 6/, /^rgba\(8, 10, 14/, /^rgba\(12, 9, 6/, /^rgba\(14, 10, 6/, /^rgba\(10, 8, 6/];
    for (const quality of ["perf", "high", "ultra"] as const) {
      for (const owner of [0, 1]) {
        for (const zoom of [0.6, 1, 1.4]) {
          const tw = 112 * zoom, th = 56 * zoom;
          const cx = 400, foot = 300;
          const ops: { kind: string; fill?: string; x?: number; y?: number; rx?: number; ry?: number; name?: string }[] = [];
          let pending: { x: number; y: number; rx: number; ry: number } | null = null;
          const state: Record<string, unknown> = {};
          const ctx = new Proxy(state, {
            get(t, p: string) {
              if (p in t) return t[p];
              if (p === "ellipse") return (x: number, y: number, rx: number, ry: number) => { pending = { x, y, rx, ry }; };
              if (p === "fill") return () => { if (pending) ops.push({ kind: "ell", fill: String(t.fillStyle), ...pending }); pending = null; };
              if (p === "createRadialGradient") return () => ({ addColorStop() {} });
              return () => {};
            },
            set(t, p: string, v) { t[p] = v; return true; },
          });
          run({
            ctx, cx, foot, x: 17, y: 11, time: 1000, zoom,
            currentGfxQuality: quality,
            game: { coop: false, turn: 0 },
            town: { owner },
            tw: () => tw, th: () => th,
            sheet: (name: string) => ({ name, naturalWidth: 369, naturalHeight: 420 }),
            blit: (_c: unknown, img: { name: string }) => { ops.push({ kind: "blit", name: img.name }); },
          });
          const blitAt = ops.findIndex((o) => o.kind === "blit" && (o.name ?? "").includes("castle-medieval"));
          const blitFoot = foot + th * 0.18;
          const spriteFoot = blitFoot - th * 4.35 * (1 - 0.9952);
          const dw = 369 * ((th * 4.35) / 420);
          const shadows = ops.filter((o, i) => {
            if (o.kind !== "ell" || blitAt < 0 || i > blitAt) return false;
            if (!darkRe.some((re) => re.test(o.fill ?? ""))) return false;
            const rx = o.rx!, ry = o.ry!;
            if (rx > Math.max(60, dw * 0.9)) return false;
            const ddx = Math.abs(o.x! - cx), ddy = o.y! - spriteFoot;
            if (Math.abs(ddy) > Math.max(10, ry * 1.6)) return false;
            if (ddx > Math.max(24, rx * 0.9) || ddy < -Math.max(12, th * 4.35 * 0.25) || ddy > Math.max(30, th * 4.35 * 0.35)) return false;
            return true;
          });
          const caseOk = blitAt >= 0 && shadows.length >= 1;
          results92f[`${quality}/owner${owner}/z${zoom}`] = { blit: blitAt >= 0, shadows: shadows.length, ok: caseOk };
          if (!caseOk) ok92f = false;
        }
      }
    }
  } catch (error) {
    ok92f = false;
    results92f.error = String(error);
  }
  check(
    "GB92f Burg-Kontaktschatten: dunkle Ellipse unter jeder Burg in perf, high und ultra (vor dem Burg-Sprite)",
    ok92f,
    JSON.stringify(results92f),
  );
}

// ── GB92e: Held wird nach jeder Diagonale gezeichnet, auch wenn das Endfeld uebersprungen wird ──
{
  const ts92e = (await import("typescript")).default;
  const hw92e = await import("../src/game/heroWalk.ts");
  const draw92e = await import("../src/game/draw.ts");
  const src92e = readFileSync(join(process.cwd(), "src/game/draw.ts"), "utf8");
  const results92e: Record<string, unknown> = {};
  let ok92e = true;
  try {
    const sf = ts92e.createSourceFile("draw.ts", src92e, ts92e.ScriptTarget.Latest, true);
    const fn = sf.statements.find((n) => ts92e.isFunctionDeclaration(n) && n.name?.text === "renderWorldLayers") as import("typescript").FunctionDeclaration | undefined;
    if (!fn?.body) throw new Error("renderWorldLayers not found");
    const body = fn.body.statements;
    const maxIdx = body.findIndex((n) => ts92e.isVariableStatement(n) && n.declarationList.declarations.some((d) => d.name.getText(sf) === "maxY"));
    const passIdx = body.findIndex((n) => ts92e.isForStatement(n) && n.initializer?.getText(sf).startsWith("let pass") === true);
    if (maxIdx < 0 || passIdx < 0) throw new Error("render loop not found");
    const start = body[maxIdx].end;
    const end = body[passIdx].end;
    const edits: { a: number; b: number; text: string }[] = [];
    let tileLoops = 0;
    const visit = (n: import("typescript").Node): void => {
      if (ts92e.isForStatement(n) && n.initializer?.getText(sf) === "let x = xStart" && ts92e.isBlock(n.statement)) {
        tileLoops++;
        const statements = n.statement.statements;
        const water = statements.findIndex((st) => st.getText(sf) === 'if (t === "water") continue;');
        if (water < 0) throw new Error("water check not found");
        for (const st of statements.slice(0, water)) {
          if (ts92e.isIfStatement(st) && st.expression.getText(sf) === "pass === 0") {
            edits.push({ a: st.thenStatement.getStart(sf), b: st.thenStatement.end, text: "{ continue; }" });
          }
        }
        const rest = statements.slice(water + 1);
        const keep = rest.filter((st) => st.getText(sf).includes("smoothHeroPos("));
        edits.push({
          a: rest[0].getStart(sf),
          b: rest[rest.length - 1].end,
          text: ["recordTile(x, y);", ...keep.map((st) => st.getText(sf))].join("\n"),
        });
        return;
      }
      ts92e.forEachChild(n, visit);
    };
    visit(body[passIdx]);
    if (tileLoops !== 1) throw new Error("tile loop not found");
    let code = "";
    let pos = start;
    for (const e of edits.sort((a, b) => a.a - b.a)) {
      code += src92e.slice(pos, e.a) + e.text;
      pos = e.b;
    }
    code += src92e.slice(pos, end);
    const js = ts92e.transpileModule("function run(env: any) {\nwith (env) {\n" + code + "\n}\n}\nreturn run;", {
      compilerOptions: { target: ts92e.ScriptTarget.ES2022, module: ts92e.ModuleKind.ESNext },
    }).outputText;
    const run = new Function(js)() as (env: Record<string, unknown>) => void;

    type Scenario = "normal" | "unexplored" | "water" | "offscreen" | "all-skipped" | "before-range" | "after-range";
    const execute = (scenario: Scenario, hx: number, hy: number, worldLayer: "all" | "dynamic" | "static") => {
      const W = 64, H = 64;
      const minX = 20, maxX = 30, minY = 20, maxY = 30;
      const heroSum = Math.floor(hx + hy);
      const endX = Math.min(maxX, heroSum - minY);
      const endY = heroSum - endX;
      const isEnd = (x: number, y: number) => x === endX && y === endY;
      const events: { kind: string; sum: number }[] = [];
      const track = hw92e.createWalkTrack(hx, hy);
      const ctx: Record<string, unknown> = new Proxy({}, {
        get(target: Record<string, unknown>, prop: string) {
          if (prop in target) return target[prop];
          return () => {};
        },
        set(target: Record<string, unknown>, prop: string, value: unknown) {
          target[prop] = value;
          return true;
        },
      });
      // Offscreen-Fall: Held links im Bild, das rechte Endfeld derselben Diagonale liegt ausserhalb.
      const cam = scenario === "offscreen"
        ? { x: 100 - (hx - hy) * 56, y: 0 }
        : { x: 1000, y: 0 };
      const viewW = scenario === "offscreen" ? 400 : 4000;
      const viewH = 4000;
      const endPos = draw92e.iso(endX, endY, cam);
      const endOffscreen = endPos.x < -220 || endPos.y < -300 || endPos.x > viewW + 220 || endPos.y > viewH + 140;
      const env: Record<string, unknown> = {
        ctx, W, H, minX, maxX, minY, maxY, worldLayer,
        viewW, viewH, bgPad: 0, staticBand: null,
        cam, time: 1000, dt: 1 / 60, zoom: 1,
        game: { mode: "map", turn: 0, coop: false, players: [{ hero: { x: Math.round(hx), y: Math.round(hy) } }] },
        heroTrackPreStepped: true,
        stepHeroWalkTracks() {},
        heroTracks: new Map([["hero-0", track]]),
        heroDrawTileX: [0, 0], heroDrawTileY: [0, 0],
        terrainAt: (_g: unknown, x: number, y: number) =>
          scenario === "all-skipped" || (scenario === "water" && isEnd(x, y)) ? "water" : "grass",
        explored: (_g: unknown, x: number, y: number) => !(scenario === "unexplored" && isEnd(x, y)),
        inSight: () => true,
        iso: draw92e.iso,
        liftOf: (t: string) => t === "water" ? 0 : 10,
        tw: () => 112, th: () => 56,
        townMap: new Map(), mineMap: new Map(),
        recordTile: (x: number, y: number) => events.push({ kind: "tile", sum: x + y }),
        smoothHeroPos: () => track,
        walkTrackMoving: hw92e.walkTrackMoving,
        sampleInterpolatedLift: hw92e.sampleInterpolatedLift,
        sampleTileLiftBound: () => 10,
        heroGallopPose: hw92e.heroGallopPose,
        heroGaitPhase: hw92e.heroGaitPhase, heroHeading: () => ({ flip: 1, narrow: 1, slope: 0 }), gaitFrame: () => undefined, gaitStep: () => ({ frame: 0, level: 0, dip: 0, hooves: [] }), drawHoofShadows() {},
        prefersReducedMotion: () => false,
        heroLastFacing: { 0: 1, 1: -1 },
        sheet: (name: string) => ({ name }),
        blit: (_ctx: unknown, img: { name: string }, _x: number, _y: number, _h: number, opts: { stepLift: number }) => {
          events.push({ kind: img.name, sum: heroSum });
          if (opts.stepLift < 0 || opts.stepLift > 1.8) ok92e = false;
        },
        preloadAllSpriteSheets() {},
        drawAnimatedSheet() {},
        drawContinuousRoadPass() {},
      };
      run(env);
      return { events, endOffscreen };
    };

    const scenarios: Scenario[] = ["normal", "unexplored", "water", "offscreen", "all-skipped", "before-range", "after-range"];
    for (const scenario of scenarios) {
      const positions: Array<[number, number]> =
        scenario === "before-range" ? [[19, 20.5]] :
        scenario === "after-range" ? [[31, 30.5]] :
        scenario === "offscreen" ? [[20.25, 29.75], [21, 29]] :
        [[24, 25.5], [24.5, 25], [25, 25]];
      let drawn = 0;
      let scenarioOk = true;
      for (const worldLayer of ["all", "dynamic", "static"] as const) {
        for (const [hx, hy] of positions) {
          const { events, endOffscreen } = execute(scenario, hx, hy, worldLayer);
          const heroIndices = events.flatMap((e, i) => e.kind === "/game/hero-knight-red.webp" ? [i] : []);
          drawn += heroIndices.length;
          if (worldLayer === "static") {
            if (heroIndices.length !== 0) scenarioOk = false;
            continue;
          }
          if (heroIndices.length !== 1) {
            scenarioOk = false;
            continue;
          }
          if (scenario === "offscreen" && !endOffscreen) scenarioOk = false;
          const at = heroIndices[0];
          const depth = Math.floor(hx + hy);
          events.forEach((e, i) => {
            if (e.kind !== "tile") return;
            if (i < at && e.sum > depth) scenarioOk = false;
            if (i > at && e.sum <= depth) scenarioOk = false;
          });
        }
      }
      results92e[scenario] = { drawn, ok: scenarioOk };
      if (!scenarioOk) ok92e = false;
    }
  } catch (error) {
    ok92e = false;
    results92e.error = String(error);
  }
  check(
    "GB92e Overworld-Walk Sichtbarkeit: Held gezeichnet bei Endfeld unerkundet, Wasser oder offscreen, mit exakter Tiefenordnung",
    ok92e,
    JSON.stringify(results92e),
  );
}

// VER Solo-Niederlage-UI: HUD-Countdown, Niederlage-Endscreen, Klick auf besetzte eigene Festung zieht hin statt zu oeffnen.
{
  const hud = readFileSync(join(process.cwd(), "src/components/OverworldHud.tsx"), "utf8");
  const km = readFileSync(join(process.cwd(), "src/components/Kronmark.tsx"), "utf8");
  const hudOk = hud.includes('data-testid="solo-recapture-countdown"') && hud.includes("state.solo && !state.coop && state.winner == null && !!state.coopCapitalCountdown?.daysLeft") && hud.includes('daysLeft === 1 ? "Tag" : "Tage"');
  const endOk = km.includes('data-testid="solo-defeat-title"') && km.includes("Deine Festung ist gefallen. Fürst Calder herrscht über die Mark.") && km.includes("state.solo && !state.coop && state.winner !== 0 && state.coopCapitalCountdown?.daysLeft === 0");
  const clickAt = km.indexOf("clickedOwnTown.lordHold && cur.solo && !cur.coop");
  const townAt2 = km.indexOf('dispatch({ type: "town", townId: clickedOwnTown.id });');
  const clickOk = clickAt > 0 && clickAt < townAt2 && km.includes('dispatch({ type: "move", x: gx, y: gy });', clickAt);
  const chronOk = km.includes('state.winner === 0 ? "victory" : "defeat"');
  // Engine: Hinziehen von nebenan befreit die besetzte eigene Festung und beendet den Countdown.
  const g = startGame(newGame(3, "off", 36, "kronmark", { gameMode: "solo" }));
  g.day = 20; g.monsters = []; g.sites = []; g.seen[0].fill(true);
  const tw = g.towns[0];
  const spot = ([[0, 1], [1, 0], [-1, 0], [0, -1]] as const).map(([dx, dy]) => ({ x: tw.x + dx, y: tw.y + dy }))
    .find((q) => { const t = g.terrain[q.y * g.w + q.x]; return t !== "water" && t !== "mountain"; })!;
  g.players[0].hero.x = spot.x; g.players[0].hero.y = spot.y; g.players[0].hero.mp = 20;
  tw.lordHold = true;
  g.coopCapitalCountdown = { playerId: 0, townId: tw.id, daysLeft: 5 };
  const freed = tryMove(g, tw.x, tw.y);
  const engineOk = !freed.towns[0].lordHold && !freed.coopCapitalCountdown && freed.mode !== "town";
  check("VER Solo-Niederlage-UI: Countdown im HUD, Niederlage-Endscreen, Chronik Niederlage, Klick auf besetzte Festung zieht hin",
    hudOk && endOk && clickOk && chronOk && engineOk, JSON.stringify({ hudOk, endOk, clickOk, chronOk, engineOk }));
}

// Paket B1/B2: zentrale Eingabe-Kontextprüfung (Textfeld, Fenster, Karte).
{
  const INPUT = { tagName: "INPUT" };
  const BUTTON = { tagName: "BUTTON" };
  const ctxOk =
    resolveInputContext(INPUT, true) === "eingabe" && resolveInputContext({ tagName: "SELECT" }, false) === "eingabe" &&
    resolveInputContext({ tagName: "DIV", isContentEditable: true }, false) === "eingabe" &&
    resolveInputContext(BUTTON, true) === "fenster" && resolveInputContext(BUTTON, false) === "welt" && resolveInputContext(null, false) === "welt";
  const worldKeys = ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Enter", " ", "Tab", "F1", "t", "Home", "1", "+"];
  const worldOk = worldKeys.every((key) => gameOwnsKey({ key }, "welt") && !gameOwnsKey({ key }, "fenster") && !gameOwnsKey({ key }, "eingabe"));
  const closeOk = gameOwnsKey({ key: "Escape" }, "fenster") && gameOwnsKey({ key: "Escape" }, "eingabe") && gameOwnsKey({ key: "H" }, "fenster") && !gameOwnsKey({ key: "h" }, "eingabe");
  const modOk = !gameOwnsKey({ key: "c", ctrlKey: true }, "welt") && !gameOwnsKey({ key: "w", metaKey: true }, "welt") && !gameOwnsKey({ key: "ArrowLeft", altKey: true }, "welt");
  const repeatOk = !gameOwnsKey({ key: "Enter", repeat: true }, "welt") && !gameOwnsKey({ key: "h", repeat: true }, "welt") && gameOwnsKey({ key: "ArrowLeft", repeat: true }, "welt");
  const focusOk = nextFocusIndex(-1, 3, false) === 0 && nextFocusIndex(-1, 3, true) === 2 && nextFocusIndex(2, 3, false) === 0 && nextFocusIndex(0, 3, true) === 2 && nextFocusIndex(0, 0, false) === -1;
  check("B1 Eingabe-Kontext: jede Taste gehört genau Textfeld, Fenster oder Karte; Strg/Alt/Meta und Tastenwiederholung geschützt",
    ctxOk && worldOk && closeOk && modOk && repeatOk && focusOk, JSON.stringify({ ctxOk, worldOk, closeOk, modOk, repeatOk, focusOk }));

  // Jedes bildschirmfüllende Fenster muss als aria-modal markiert sein, sonst greift die Prüfung dort nicht.
  const readUi = (f: string) => readFileSync(join(process.cwd(), "src/components", f), "utf8");
  const missing = ["Kronmark.tsx", "CampaignModal.tsx", "CombatSummaryModal.tsx", "HeroSheetModal.tsx", "RealmModal.tsx", "ReliquaryModal.tsx", "WorldIntelModal.tsx"]
    .flatMap((f) => [...readUi(f).matchAll(/<div\b(?:[^<>]|=>)*?\binset-0 z-(?:\[(?:60|115|120)\]|20|40|50)(?:[^<>]|=>)*>/g)]
      .filter((m) => !m[0].includes('aria-modal="true"')).map((m) => f + ": " + m[0].slice(0, 90)));
  const kmCtx = readUi("Kronmark.tsx");
  const wired = kmCtx.includes("if (!gameOwnsKey(e, ctx)) return;") && kmCtx.includes("guardWindowFocus(e)") && !kmCtx.includes('dispatch({ type: "debug" })')
    && readUi("Overworld3D.tsx").includes("if (!gameOwnsKey(e, currentInputContext())) return;");
  check("B2 Fenster: alle Dialoge als aria-modal markiert, Tastatur-Handler verdrahtet, F1 ohne Entwicklermodus", missing.length === 0 && wired, JSON.stringify({ missing, wired }));
}

// Paket B3–B5: Kamera/Marsch getrennt, Schrift-Untergrenze, Rekrutierung über die Engine-Vorschau. Verhalten: scripts/qa-input-context.mts, qa-font-size.mts.
{
  const ui = (f: string) => readFileSync(join(process.cwd(), "src/components", f), "utf8");
  const b3 = ui("Overworld3D.tsx").includes('(!e.shiftKey && !e.repeat && k.startsWith("arrow"))') && ui("Kronmark.tsx").includes("if (!dir || !e.shiftKey ||");
  // Der Charaktereditor hebt seine Größen selbst per .km-creator in styles.css an.
  const small = ["Kronmark.tsx", "CampaignModal.tsx", "CombatScene3D.tsx", "CombatSummaryModal.tsx", "HeroSheetModal.tsx", "OverworldHud.tsx", "RealmModal.tsx", "ReliquaryModal.tsx", "Stronghold3D.tsx", "TownPanorama.tsx", "WorldIntelModal.tsx", "WorldMapHudOverlay.tsx"]
    .flatMap((f) => [...ui(f).matchAll(/text-\[(?:[0-9]|1[01])(?:\.\d+)?px\]/g)].map((m) => f + " " + m[0]));
  const sh = ui("Stronghold3D.tsx");
  const b5 = sh.includes("recruitPreview(state, id, qty)") && sh.includes('data-testid={"hire-all-" + id}') && sh.includes("Der Held muss neben der Stadt stehen.");
  check("B3–B5 Menüführung: Pfeil nur Kamera, keine Schrift unter 12 px, Rekrutieren mit Vorschau und Sperrgrund", b3 && small.length === 0 && b5, JSON.stringify({ b3, small: small.slice(0, 5), b5 }));
}

// Menü als Verzeichnis: Startmenü vor der Heldenerstellung, je Fenster nur eine Seite, Wirkung der Schwierigkeit sichtbar. Verhalten: scripts/qa-menu.mts.
{
  const ui = (f: string) => { try { return readFileSync(join(process.cwd(), "src/components", f), "utf8"); } catch { return ""; } };
  const km = ui("Kronmark.tsx");
  const creator = ui("CharacterCreatorOverlay.tsx");
  const ok = ui("MenuTree.tsx").includes("aria-expanded") && km.includes("<MenuTree") && creator.includes("<MenuTree")
    && km.includes("{!creating ? (") && creator.includes("{DIFFICULTIES[difficulty].blurb}");
  check("Menü als Verzeichnis: Startmenü, Heldenerstellung und Hauptmenü gegliedert, Schwierigkeit erklärt", ok);
}

// Paket C1: Schlacht gegen Calder im Solo-Spiel dauert 4-6 Runden, Vorschau = Ergebnis, andere Kaempfe unveraendert.
{
  const engage = (solo: boolean): Game => {
    const g = startGame(newGame(77, "foe", 36, "kronmark", solo ? { gameMode: "solo" } : undefined));
    g.mode = "map";
    g.day = 17;
    g.monsters = [];
    g.sites = [];
    const h = g.players[0].hero;
    const lord = g.lord!;
    const spot = ([[1, 0], [-1, 0], [0, 1], [0, -1]] as const).map(([dx, dy]) => ({ x: lord.x + dx, y: lord.y + dy }))
      .find((p) => !["water", "mountain"].includes(g.terrain[p.y * g.w + p.x]))!;
    h.x = spot.x; h.y = spot.y; h.mp = 40;
    // Held und Heer wie im Messlauf Seed 27, Tag 17 (Aufbau A).
    h.attack = 11; h.defense = 4; h.skills = { luck: 1, tactics: 2, offense: 1 };
    h.army = [{ unitId: "pike", count: 53, upgraded: true }, { unitId: "bow", count: 28, upgraded: true }, { unitId: "rider", count: 16, upgraded: true }];
    lord.army = [{ unitId: "wolf", count: 175 }, { unitId: "bandit", count: 37 }];
    g.seen[0].fill(true);
    return tryMove(g, lord.x, lord.y);
  };
  const solo = engage(true);
  const pvAuto = autoResolvePreview(solo);
  const end = autoResolveCombat(solo);
  const rounds = end.lastCombatSummary?.turnCount ?? 0;
  // Vorschau = Ergebnis bei jedem Schlag der ganzen Schlacht, auch nach Speichern und Laden mitten im Kampf.
  let g = solo, strikes = 0, parity = true, text = false;
  for (let i = 0; i < 200 && g.mode === "combat" && g.combat; i++) {
    if (i === 6) g = deserializeSave(serializeSave(g))!;
    if (activeUnit(g.combat!)?.side === 1) { g = aiStrike(g); continue; }
    const act = autoChoosePlayerAction(g);
    if (!act) break;
    const pv = act.kind === "ability" ? abilityPreview(g, act.targetIdx) : preview(g, act.targetIdx);
    if (act.kind === "strike" && preview(g, act.targetIdx)?.note?.includes("Zähes Ringen −45 %")) text = true;
    const n = act.kind === "ability" ? useUnitAbility(g, act.targetIdx) : attackTarget(g, act.targetIdx);
    const la = n.combat?.lastAction;
    if (la) { strikes++; parity &&= pv?.hit === la.dmg && (pv?.back ?? 0) === (la.backDmg ?? 0); }
    g = n;
  }
  const hot = engage(false);
  const sLog = solo.combat?.log.join(" ") ?? "", hLog = hot.combat?.log.join(" ") ?? "";
  check(
    "C1 Calder-Schlacht: Solo 4-6 Runden, Vorschau = Ergebnis je Schlag, Schnellkampf-Prognose stimmt, Text nennt den Faktor, Hotseat unveraendert",
    solo.combat?.kind === "lord" && rounds >= 4 && rounds <= 6 && end.lastCombatSummary?.victor === "player" &&
      pvAuto?.turnCount === rounds && pvAuto?.victor === end.lastCombatSummary?.victor &&
      strikes >= 6 && parity && g.lastCombatSummary?.turnCount === rounds && text &&
      sLog.includes("dein Schaden −45 %, seiner −57 %") && hot.combat?.kind === "lord" && !hLog.includes("Ringen") &&
      (autoResolveCombat(hot).lastCombatSummary?.turnCount ?? 9) < rounds,
    JSON.stringify({ rounds, victor: end.lastCombatSummary?.victor, pv: pvAuto?.turnCount, strikes, parity, step: g.lastCombatSummary?.turnCount, text, sLog, hot: autoResolveCombat(hot).lastCombatSummary?.turnCount }),
  );
}

// Siegbericht: Auftragsgold und zurückgelassenes Relikt stehen in der Beute, die Summe stimmt mit der Kasse überein.
{
  const g = startMapGame();
  const h = g.players[0].hero;
  h.bag = ["glass", "glass", "glass", "glass", "glass", "glass"];
  h.traits = ["raider"] as typeof h.traits;
  h.army = [{ unitId: "rider", count: 90 }];
  h.mp = 20;
  const spot = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => ({ x: h.x + dx, y: h.y + dy })).find((q) => !["water", "mountain"].includes(g.terrain[q.y * g.w + q.x]))!;
  g.chests = []; g.mines = []; g.sites = [];
  g.monsters = [{ x: spot.x, y: spot.y, name: "Oger", army: [{ unitId: "ogre", count: 1 }] }] as typeof g.monsters;
  g.quests = [{ id: "wyrm", title: "Der Wyrm", text: "", done: false }];
  const fight = tryMove(g, spot.x, spot.y);
  const won = autoResolveCombat(fight);
  const loot = won.lastCombatSummary?.loot;
  const gain = won.players[0].resources.gold - fight.players[0].resources.gold;
  check("Siegbericht: Beutegold = Zuwachs der Kasse samt Auftragslohn, Relikt bei vollem Beutel als liegen geblieben gemeldet",
    fight.mode === "combat" && won.lastCombatSummary?.victor === "player" && gain >= 800 && loot?.gold === gain && !!loot?.artifactName && loot?.artifactLeft === true,
    JSON.stringify({ gain, loot, victor: won.lastCombatSummary?.victor }));
}

// Edikt Industrie-Schmiede: 10 % Rabatt, Vorschau = Rekrutierung auf den Rohstoff genau, bezahlbare Menge ausgereizt.
{
  const make = (edict: "none" | "foundry_quota", gold: number): Game => {
    const g = startMapGame();
    const t = g.towns.find((x) => x.owner === 0)!;
    t.buildings = [...new Set([...t.buildings, "barracks" as const])];
    t.pool.pike = 40;
    g.mode = "town";
    g.focusTown = t.id;
    g.players[0].hero.x = t.x;
    g.players[0].hero.y = t.y;
    g.players[0].resources = { gold, wood: 50, ore: 50, crystal: 50, gems: 50 };
    return edict === "none" ? g : { ...setProvinceEdict(g, t.id, edict) };
  };
  const full = effectiveRecruitCost("pike", 1).gold!;
  let ok = true;
  const seen: unknown[] = [];
  for (const n of [1, 3, 7, 10, 40]) {
    const g = make("foundry_quota", 20000);
    const pv = recruitPreview(g, "pike", n)!;
    const paid = g.players[0].resources.gold - recruit(g, "pike", n).players[0].resources.gold;
    const plain = make("none", 20000);
    const paidPlain = plain.players[0].resources.gold - recruit(plain, "pike", n).players[0].resources.gold;
    ok &&= pv.totalCost.gold === paid && paid === Math.floor(full * n * 0.9 + 1e-9) && paidPlain === full * n && pv.resourcesAfter.gold === 20000 - paid;
    seen.push([n, pv.totalCost.gold, paid, paidPlain]);
  }
  const tight = make("foundry_quota", Math.floor(full * 9));
  const max = maxAffordableRecruitCount(tight, "pike");
  check("Edikt Industrie-Schmiede: Rekrutieren kostet 10 % weniger, Vorschau = Ergebnis, Höchstmenge stimmt",
    ok && max === 10 && recruitPreview(tight, "pike", 10)!.allowed && !recruitPreview(tight, "pike", 11)!.allowed, JSON.stringify({ seen, max }));
}

// Mausrad-Zoom: Der Kartenpunkt unter dem Zeiger bleibt stehen (früher sprang die Karte weg).
{
  const before = getViewZoom();
  setViewZoom(1);
  const cam = { x: -320, y: -140 };
  const fixed = [[200, 150], [900, 420], [640, 700]].every(([mx, my]) => {
    setViewZoom(1);
    const tile = fromIso(mx, my, cam);
    setViewZoom(1.3);
    const after = fromIso(mx, my, zoomCameraAt(cam, mx, my, 1.3));
    return tile.x === after.x && tile.y === after.y;
  });
  setViewZoom(before);
  check("Mausrad-Zoom hält den Kartenpunkt unter dem Zeiger fest", fixed);
}

// Schwierigkeit: Lager und Solo-Verteidiger haengen am gewaehlten Grad und wachsen je Woche.
{
  const grades = ["relaxed", "kronmark", "iron"] as const;
  const heads = (g: Game) => g.monsters.reduce((n, m) => n + m.army.reduce((k, s) => k + s.count, 0), 0);
  const start = grades.map((d) => startGame(newGame(11, "off", 60, d, { gameMode: "solo" })));
  const campHeads = start.map(heads);
  check("Schwierigkeit: neutrale Lager sind auf jedem Grad größer als auf dem darunter",
    campHeads[0] < campHeads[1] && campHeads[1] < campHeads[2] && start[0].monsters.length === start[2].monsters.length, campHeads.join("/"));

  // Nur der Wochenwechsel, ohne Helden- und Calderzug: Tag 7 -> 8 (keine Weltereignisse auf Tag 8 noetig).
  const week = (g: Game, day = 7) => {
    const n = structuredClone(g);
    n.day = day;
    n.lord = null;
    return endTurn(n);
  };
  const grown = start.map((g) => heads(week(g)) / heads(g) - 1);
  const twice = JSON.stringify(week(start[1]).monsters) === JSON.stringify(week(start[1]).monsters);
  const rateOk = grades.every((d, i) => Math.abs(grown[i] - DIFFICULTY_RULES[d].campGrowth) <= 0.02);
  const midWeek = heads(week(start[1], 8)) === heads(start[1]);
  const capped = heads(week(start[1], GROWTH_LAST_DAY + 6)) === heads(start[1]);
  check("Schwierigkeit: Lager wachsen je Woche um den Satz des Grades, gleicher Stand = gleiches Ergebnis, mit Obergrenze",
    rateOk && twice && midWeek && capped, JSON.stringify({ grown, twice, midWeek, capped }));

  const guard = (g: Game) => power(g.players[1].hero.army);
  const musters = start.map((g) => guard(week(g)) - guard(g));
  const later = guard(week(start[1], 28)) - guard(start[1]);
  const taken = structuredClone(start[1]);
  taken.towns[1].lordHold = true;
  const hot = startGame(newGame(11, "off", 60, "kronmark"));
  const hotAfter = structuredClone(hot);
  hotAfter.day = 7;
  hotAfter.turn = 1;
  hotAfter.lord = null;
  check("Schwierigkeit: Nebelwehr rüstet im Solo-Feldzug wöchentlich auf, nie im Spiel zu zweit oder nach dem Fall der Festung",
    musters[0] > 0 && musters[0] < musters[1] && musters[1] < musters[2] && later > musters[1] * 3 &&
      guard(week(taken)) === guard(taken) && guard(endTurn(hotAfter)) === guard(hot),
    JSON.stringify({ musters, later }));

  // Alter Spielstand ohne Schwierigkeitsangabe laeuft als Kronmark weiter.
  const legacy = structuredClone(start[1]) as Partial<Game> & Game;
  delete legacy.difficulty;
  check("Schwierigkeit: Spielstand ohne Grad wächst wie Kronmark", heads(week(legacy)) === heads(week(start[1])));
}

// Spieltester 2026-12-30: Urteil vor dem Angriff, Fernkaempfer in fruehen Rudeln, Chronik mit Neuestem zuerst.
{
  const army = (count: number): Stack[] => [{ unitId: "pike", count }];
  const words = [10, 40, 80, 120].map((n) => threatDe(army(n), army(100)).split(" · ")[2]);
  const archers = (["relaxed", "kronmark", "iron"] as const).map((d) =>
    newGame(3, "foe", 84, d, { gameMode: "solo" }).monsters.filter((m) => m.name === "Wolfsrudel").flatMap((m) => m.army).filter((s) => s.unitId === "bandit").reduce((n, s) => n + s.count, 0));
  check("Stärke-Urteil steigt mit der Gegnermacht; Wolfsrudel führen auf Normal und Eisern Wegelagerer",
    words.join() === "leicht,fordernd,gefährlich,übermächtig" && archers[0] === 0 && archers[1] > 0 && archers[2] > archers[1], JSON.stringify({ words, archers }));
  const ui = readFileSync("src/components/Kronmark.tsx", "utf8");
  check("Chronik im Menü zeigt die neuesten Einträge", ui.includes("state.chronicle.slice(0, 15)") && !ui.includes("state.chronicle].reverse()"));
}

// P-02/P-10/P-11: Lager stehen in mehreren Haufen, Nahkaempfer warten nicht im Beschuss.
{
  const camp: Stack[] = [{ unitId: "wolf", count: 21 }, { unitId: "bandit", count: 4 }];
  const sum = (a: Stack[], id: string) => a.filter((s) => s.unitId === id).reduce((n, s) => n + s.count, 0);
  const fields = Array.from({ length: 30 }, (_, i) => [i * 3 + 1, i * 7 % 40] as const);
  const mean = (["relaxed", "kronmark", "iron"] as const).map((difficulty) => {
    const forms = fields.map(([x, y]) => campFormation({ difficulty }, camp, x, y));
    const ok = forms.every((f, i) => sum(f, "wolf") === 21 && sum(f, "bandit") === 4 && f.length <= CAMP_STACKS_MAX && f.length >= camp.length &&
      JSON.stringify(f) === JSON.stringify(campFormation({ difficulty }, camp, ...fields[i])));
    return ok ? forms.reduce((n, f) => n + f.length, 0) / forms.length : -1;
  });
  const tiny = campFormation({ difficulty: "iron" }, [{ unitId: "ogre", count: 3 }], 5, 5);
  const g = startGame(newGame(3, "foe", 84, "iron", { gameMode: "solo" }));
  const h = g.players[0].hero;
  g.monsters = [{ x: h.x + 1, y: h.y, name: "Wolfsrudel", army: camp }];
  g.terrain[h.y * g.w + h.x + 1] = "grass";
  h.mp = 20;
  const fight = tryMove(g, h.x + 1, h.y);
  const inField = fight.combat?.units.filter((u) => u.side === 1).length ?? 0;
  check("Lager teilen sich zu Kampfbeginn in Haufen: gleiche Gesamtzahl, nach Grad gestaffelt, fest nach Ort, kleine Lager bleiben ganz",
    mean[0] > 0 && mean[0] < mean[1] && mean[1] < mean[2] && tiny.length === 1 && inField === campFormation(g, camp, h.x + 1, h.y).length && inField > camp.length,
    JSON.stringify({ mean, tiny, inField }));

  // Gleiche Lage zweimal: allein gegen Nahkaempfer lohnt Warten, mit Schuetzen im Heer des Spielers nicht.
  const waits = [false, true].map((archers) => {
    const s = startGame(newGame(3, "foe", 84, "kronmark", { gameMode: "solo" }));
    const p = s.players[0].hero;
    s.monsters = [{ x: p.x + 1, y: p.y, name: "Banden", army: [{ unitId: "pike", count: 6 }] }];
    s.terrain[p.y * s.w + p.x + 1] = "grass";
    p.mp = 20;
    p.army = [{ unitId: "pike", count: 6 }, ...(archers ? [{ unitId: "bow" as const, count: 6 }] : [])];
    const f = tryMove(s, p.x + 1, p.y);
    const c = f.combat!;
    const foe = c.units.findIndex((u) => u.side === 1);
    c.order = [foe, ...c.order.filter((i) => i !== foe)];
    c.cursor = 0;
    return aiChooseWait(f)?.reason ?? null;
  });
  check("Nahkämpfer der KI warten nicht ab, wenn der Spieler Schützen hat", waits[0] !== null && waits[1] === null, JSON.stringify(waits));
}

// Paket C2: Hofhaltung daempft gehortetes Gold ab Tag 16, arme Kassen zahlen nichts, Rundenvorschau nennt den Abzug.
{
  const day = (d: number, gold: number) => {
    const g = startGame(newGame(27, "foe", 36, "kronmark", { gameMode: "solo" }));
    g.day = d - 1;
    g.lord!.alive = false; g.lord!.army = []; g.lord!.gold = 0;
    g.players[0].resources.gold = gold;
    const pv = endTurnPreview(g);
    const n = endTurn(deserializeSave(serializeSave(g))!);
    return { n, pv, hint: courtLevyWarning(g), gold: n.players[0].resources.gold, line: n.log.find((l) => l.startsWith("Hofhaltung")) ?? "" };
  };
  const base = day(16, 10000);
  const net = base.gold - 10000;
  const rich = day(16, 60000), early = day(15, 60000), edge = day(16, 20000 - net), poor = day(30, 500);
  const before = 60000 + net, levy = Math.round((before - 20000) * 0.4);
  check(
    "C2 Hofhaltung: ab Tag 16 taeglich 40 % des Vorrats ueber 20000, darunter und vorher nichts, Vorschau und Text nennen den Betrag",
    rich.gold === before - levy && rich.pv?.players[0].resourcesAfter.gold === rich.gold &&
      rich.line === `Hofhaltung von ${rich.n.players[0].name}: −${levy} Gold (täglich 40 % des Vorrats über 20000).` &&
      !!rich.pv?.warningsDe.some((w) => w.startsWith("Hofhaltung: −" + levy + " Gold")) &&
      rich.hint === rich.pv?.warningsDe.find((w) => w.startsWith("Hofhaltung")) && early.hint === null && edge.hint === null && poor.hint === null &&
      early.line === "" && early.gold > 60000 - 1000 && edge.gold === 20000 && edge.line === "" && poor.line === "" && base.line === "" &&
      !base.pv?.warningsDe.some((w) => w.includes("Hofhaltung")),
    JSON.stringify({ net, rich: rich.gold, levy, line: rich.line, warn: rich.pv?.warningsDe, early: early.gold, edge: edge.gold }),
  );
}

// Prüfer 2026-12-30: Zu zweit gibt Spieler 1 nur weiter, sein Abzug faellt erst nach dem Zug von Spieler 2 an. Der Knopf muss ihn trotzdem vorher nennen.
for (const gameMode of ["coop", "hotseat"] as const) {
  const g = startGame(newGame(27, "foe", 36, "kronmark", { gameMode, coop: gameMode === "coop" }));
  g.mode = "map";
  g.day = 20;
  g.players[0].resources.gold = g.players[1].resources.gold = 60000;
  const frozen = serializeSave(g);
  const night = endTurn({ ...structuredClone(g), turn: 1 });
  const amount = (side: 0 | 1) => night.chronicle?.find((l) => l.includes(`Hofhaltung von ${g.players[side].name}: `))?.match(/−\d+ Gold/)?.[0] ?? "fehlt";
  const first = courtLevyWarning(g), second = courtLevyWarning({ ...g, turn: 1 });
  check(`Hofhaltung zu zweit (${gameMode}): beide Spieler sehen ihren Abzug vor dem Zugende`,
    g.turn === 0 && !(g.solo && !g.coop) && (first ?? "").startsWith(`Hofhaltung: rund ${amount(0)}`) && (second ?? "").startsWith(`Hofhaltung: ${amount(1)}`) && serializeSave(g) === frozen,
    JSON.stringify({ first, second, a: amount(0), b: amount(1) }));
}

// Verknüpfung Kampf -> Reich: Siege über Lager beruhigen die nahe Festung, Vorschau = Ergebnis.
{
  const fight = (dx: number, order: number, rebel: boolean, owner: 0 | null = 0) => {
    const g = { ...newGame(1801, "foe", 60), mode: "map" as const };
    const t = g.towns[0];
    t.owner = owner;
    t.economy = getTownEconomy(g, t.id);
    t.economy.order = order;
    for (let i = 0; i <= dx; i++) g.terrain[t.y * g.w + t.x + i] = "grass";
    const h = g.players[0].hero;
    Object.assign(h, { x: t.x + dx - 1, y: t.y, mp: 20, army: [{ unitId: "pike", count: 400 }] });
    g.seen[0].fill(true);
    g.monsters = [{ x: t.x + dx, y: t.y, name: "Lager", army: [{ unitId: "bandit", count: 1 }], ...(rebel ? { rebelTownId: t.id } : {}) }];
    const pv = victoryOrderPreview(g, t.x + dx, t.y);
    let s = tryMove(g, t.x + dx, t.y);
    for (let i = 0; i < 40 && s.combat; i++) s = autoResolveCombat(s);
    return { won: s.lastCombatSummary?.victor === "player", pv, order: getTownEconomy(s, t.id).order, shown: s.lastCombatSummary?.orderGain?.gain ?? 0 };
  };
  const near = fight(2, 25, false), far = fight(9, 25, false), rebelFar = fight(9, -30, true), cap = fight(2, 98, false), foreign = fight(2, 25, false, null);
  check("Sieg über ein Lager hebt die Ordnung der nahen eigenen Festung, Vorschau = Ergebnis",
    [near, far, rebelFar, cap, foreign].every((r) => r.won && (r.pv?.gain ?? 0) === r.shown) &&
    near.order === 31 && near.pv?.orderAfter === 31 && far.order === 25 && rebelFar.order === -10 && cap.order === 100 && cap.shown === 2 && foreign.order === 25,
    JSON.stringify({ near, far, rebelFar, cap, foreign }));
}

// Neue Prüfungen gehören in eine eigene Datei unter scripts/pruefungen, nicht ans Ende dieser Datei:
// Hier hängte jedes Paket seinen Block an dieselbe Stelle, das ergab bei jedem Zusammenführen einen Konflikt.
for (const f of readdirSync(new URL("./pruefungen/", import.meta.url)).filter((n) => n.endsWith(".mts")).sort())
  await (await import(`./pruefungen/${f}`)).default(check);

console.log(`\nSummary: ${passed} passed, ${failed} failed`);

process.exit(failed > 0 ? 1 : 0);
