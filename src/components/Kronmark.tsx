import { wordAt, wordGiven } from "@/game/ties";
import { heldCities, isWorld } from "@/game/worldMap";
import { loadBlurbs, refillBlurbs } from "@/game/blurbLoader";
import { BLURB_ROOTS as CONTENT_BLURB_ROOTS, RUNE_SMITH } from "@/game/content";
import { ENGINE_BLURB_ROOTS } from "@/game/engine";
import { branchesOf, chooseBranch } from "@/game/townBranch";
import { realmLedger } from "@/game/realmLedger";
import { endNpcShow, npcThreat, startNpcShow } from "@/game/npcShow";
import { approachRoute, endHeroApproach, getHeroDisplayPos, rememberHeroWalk, startHeroApproach, walkDurationMs } from "@/game/heroWalk";
const COMBAT_ANIM_SETTLED_EVENT = "kronmark-combat-anim-settled";
/** GB-83 A5: Fallback-Obergrenze fuer den Gegnerzug, falls kein Animationsende gemeldet wird. */
const COMBAT_AI_FALLBACK_MS = 4200;
/** GB-83 A5: Spieler-Kampfeingaben sind gesperrt, solange die Arena eine Aktion animiert. */
function combatAnimating(): boolean {
  if (typeof window === "undefined") return false;
  const api = (window as unknown as { __kronmark3d?: { isPresentationBusy?: () => boolean } }).__kronmark3d;
  return Boolean(api?.isPresentationBusy?.());
}
import { lazy, Suspense, useEffect, useMemo, useReducer, useRef, useState, type ReactNode } from "react";
// Flip to true once src/game/three/ combat scene is mounted inside CombatScene3D.tsx (or preview via ?3d=1)
const COMBAT_3D_READY = true;
const LazyCombatScene3D = lazy(() => import("./CombatScene3D"));
// Aufnahme der Partie: lädt erst, wenn sie jemand einschaltet.
const loadRecorder = () => import("./GameRecorder");
const LazyRecordPage = lazy(() => loadRecorder().then((m) => ({ default: m.RecordPage })));
const LazyRecordBar = lazy(() => loadRecorder().then((m) => ({ default: m.RecordBar })));
const LazyTitleStage3D = lazy(() => import("./TitleStage3D"));
const OVERWORLD_3D_READY = true;
const LazyOverworld3D = lazy(() => import("./Overworld3D"));
import { OverworldHud } from "@/components/OverworldHud";
import {
  ACT1_PROLOGUE,
  isAct1PrologueSeen,
  markAct1PrologueSeen,
  nextVoiceToggle,
  readStoredVoiceEnabled,
  shouldShowAct1Prologue,
} from "@/game/act1Prologue";
import { handOver, hireHero, nextParty, selectParty, sendTroop } from "@/game/marshal";
import { chiefOf, rosterOf } from "@/game/parties";
import { mergeTroops, splitTroop } from "@/game/troops";
import { WorldOverview } from "@/components/WorldOverview";
import { RunScore } from "@/components/RunScore";
import { GameConfirm, type Question } from "@/components/GameConfirm";
import { goalHint, marchDays, outlookAt } from "@/game/goal";
import { StoryDialog } from "@/components/StoryDialog";
import { bunkerPending, chooseStory, epilogue, finishBunker } from "@/game/story";
import { MenuTree, type MenuNode } from "@/components/MenuTree";
import { CharacterCreatorOverlay, CLASS_DEFAULT_ATTRS, type CreatorPlayerDraft } from "@/components/CharacterCreatorOverlay";
import { HeroSheetModal } from "@/components/HeroSheetModal";
import { DEFAULT_ZONE_ID, ZONE_BY_ID, zoneLockedDe, type ZoneId } from "@/game/world/zones";
import { Coins, Crown, Droplets, Flame, Gem, Landmark, Mountain, Play, Settings, Shield, Skull, SlidersHorizontal, Sparkles, Swords, Trees, X, Zap } from "lucide-react";
import { soundMix, trackFor } from "@/game/music";
import { playSound, PSY_SPELL_SOUND, saySmith, setAmbient, setBattleZone, setMusic, SOUND_KINDS, speakNarration, stopNarration, type SoundKind, type VoiceLineId } from "@/game/sound";

function spellSfxOf(sid: SpellId): SoundKind {
  return (
    PSY_SPELL_SOUND[sid] ??
    (sid === "shatter"
      ? "shatter"
      : sid === "bless" || sid === "ward"
        ? "spell"
        : sid === "bolt"
          ? "energy"
          : "fireball")
  );
}
import { ARTS, BUILDINGS, MARKET, MARKET_GOODS, RES_KEYS, RES_LABEL, SKILLS, SLOT_IDS, SLOT_LABEL, SPELLS, UNIT_BRANCHES, UNIT_ABILITIES, PLAYABLE_FACTIONS, PLAYABLE_FACTION_IDS, HERO_ORIGINS, HERO_ORIGIN_IDS, HERO_TRAITS, HERO_TRAIT_IDS, type PlayableFactionId, type HeroAttrId, type HeroKeystoneId, type HeroOriginId, type HeroTraitId, UNITS, unitLabel, type UnitBranch, type BuildingId, type SkillId, type SlotId, type SpellId, type UnitId, FORTRESS_SLOTS, CHAIN_IDS, BUILDING_CHAINS, EDICT_IDS, PROVINCE_EDICTS, TAX_LEVEL_IDS, TAX_TIERS, MARKET_ESCORT_COSTS, REBEL_ORDER_THRESHOLD, type ChainId, type BuildingTier, type MarketGood, SPECIAL_UNIT_UNLOCKS, VETERAN_RANKS, UNIT_EVOLUTIONS, GNOSIS_CORES, GNOSIS_CORE_IDS, OVERCHARGE_SPEC, PSY_SPEC, type EvolutionId, type GnosisCoreId, type ArtifactTier, AI_INTENT_LABELS_DE, DIPLOMACY_STANCE_LABELS_DE, EXPEDITION_OATH_IDS, EXPEDITION_OATHS, MEMORY_REASON_SPEC, type ExpeditionOathId, type ArtId, type ResKey } from "@/game/content";
import {
  COUNCIL_TECHS,
  CROWN_DECREES,
  canEnactCouncilTech,
  enactCouncilTech,
  type CouncilTechId,
  explorationStats,
  explored,
  provinceControl,
  FORGE_COST,
  BRANCH_COST,
  HERO_SPECS,
  abilityPreview,
  useUnitAbility,
  type Combat,
  type CombatAction,
  type HeroConfig,
  type MapBiome,
  townMerchantOffer,
  buyTownGear,
  sellGear,
  buyFromMerchant,
  upgradeGear,
  enchantGear,
  tradeMerchantBundle,
  GEAR_PRICES,
  GEAR_UPGRADE_COSTS,
  MAX_GEAR_TIER,
  GEAR_RUNES,
  GEAR_RUNE_IDS,
  ARENA_MODIFIERS,
  MERCHANT_BUNDLES,
  type GearRuneId,
  type MerchantBundleId,
  gearRuneSet,
  bagLimitOf,
  CRISIS_EVENTS,
  crisisEventPreview,
  crisisGamble,
  CRISIS_GAMBLE_PCT,
  type CrisisEventPreviewResult,
  MAP_EVENTS,
  chooseUnitBranch,
  resolveCrisisEvent,
  resolveMapEvent,
  triggerMapEvent,
  HERO_STANCES,
  chooseHeroSpec,
  relicSetBonus,
  transferGarrison,
  type HeroSpec,
  setCrownDecree,
  setHeroStance,
  type CrownDecree,
  type Difficulty,
  type HeroStance,
  activeUnit,
  maxManaOf,
  autoResolveCombat,
  combatTerrainNote,
  currentWeekEvent,
  diplomacyAction,
  regionAt,
  seasonOfWeek,
  type DiplomacyKind,
  spellPreview,
  isPsySpell,
  upgradeCost,
  upgradeStack,
  exportSeedCode,
  forgeEmpower,
  parseSeedCode,
  attackTarget,
  aiStrike,
  build,
  attackOf,
  calendar,
  canPay,
  missingText,
  researchPreview,
  castSpell,
  chooseGrowth,
  closeTown,
  current,
  debugGrant,
  drillStack,
  defenseOf,
  dropItem,
  endTurn,
  equipItem,
  findPath,
  fleeCombat,
  gearLines,
  initiative,
  MAP_SIZES,
  MAP_W,
  loadGame,
  combatMoraleParts,
  isSuppliedAt,
  getSupplyRoutes,
  SUPPLY_LINE_MIN_DAYS,
  SUPPLY_LINE_RANGE,
  moveOf,
  newGame,
  openTown,
  travelTo,
  threatDe,
  preview,
  reachable,
  recruit,
  resolveEvent,
  acceptPendulum,
  type EventPick,
  SAVE_SLOTS,
  deleteSaveSlot,
  exportSaveFileJson,
  importSaveFileJson,
  loadBestAutosave,
  loadNewestSave,
  SAVE_FAILED_DE,
  campaignStats,
  getAutosaveMeta,
  listSaveSlots,
  loadAutosave,
  saveAutosave,
  type AutosaveMeta,
  loadFromSlot,
  saveGame,
  serializeSave,
  saveToSlot,
  type SaveSlot,
  type SaveSlotMeta,
  takeSeat,
  tileName,
  toggleDebug,
  trade,
  tryMove,
  npcMovesFor,
  victoryOrderPreview,
  turnQueue,
  spendAttributePoint,
  spendTalentPoint,
  unlockKeystone,
  unequipItem,
  waitTurn,
  waitPreview,
  brace,
  bracePreview,
  invokeRelic,
  relicPreview,
  isCoop,
  getGameMode,
  activeCoopPlayer,
  coopSummary,
  sendCoopResources,
  COMBAT_PROPS,
  SURFACE_INFO,
  propPreview,
  triggerArenaProp,
  TECH_TREE,
  TECH_IDS,
  TECH_BRANCH_LABELS,
  getResearchState,
  getAvailableTechs,
  researchRateOf,
  startResearch,
  cancelResearch,
  COMBAT_GRID_COLS,
  COMBAT_GRID_ROWS,
  GRID_SURFACE_INFO,
  getReachableCells,
  getCombatPath,
  moveCombatUnit,
  getTownEconomy,
  getTownEconomySummary,
  startSlotBuild,
  cancelSlotBuild,
  demolishSlotBuilding,
  setProvinceEdict,
  setTownTax,
  getTradeRoutes,
  establishTradeRoute,
  setTradeRouteEscort,
  cancelTradeRoute,
  setTradeDiplomacy,
  getMarketQuotes,
  tradeMarketGood,
  getStackProgression,
  evolveUnitStack,
  townCanRecruitUnit,
  socketGnosisCore,
  transmuteArtifacts,
  toggleArtifactOvercharge,
  getLordIntent,
  getWorldTicker,
  getFactionMemory,
  getFactionTradeBonusPct,
  merchantBundlePay,
  merchantGearPrice,
  buildExpeditionChronicleEntry,
  encodeShareSeed,
  decodeShareSeed,
  evaluateRouteSafety,
  getReliquaryDiscount,
  getSevenSealsSummary,
  recordExpeditionChronicle,
  sealPleromaRift,
  getCampaignState,
  isSiegeWallBlocked,
  getSiegeCoverReduction,
  diagnoseTileReach,
  marchStep,
  dismissCombatSummary,
  startGame,
  type GameMode,
  inSight,
  terrainAt,
  ORIGIN_DOCTRINES,
  ORIGIN_DOCTRINE_IDS,
  HERO_EPITHETS,
  type TechBranch,
  type TechId,
  type DoctrineId,
  type GridTileSurface,
  type SurfaceId,
  type CombatPropKind,
  type Game,
  type PathNode,
  type Stance,
  approachStep,
} from "@/game/engine";
import { supplyAt, supplyNote } from "@/game/supplyArt";
import { setShowGrid, type GfxQuality, type MapLens } from "@/game/draw";
import { artifactIconSrc } from "@/game/artifactIcons";
import { CaveChoices, inCave, smithQuote, SmithQuest, SmithVoice } from "@/components/PendulumQuest";
import { gfxQualityToPreset, loadSavedQuality, presetToGfxQuality, saveQuality, type QualityPreset } from "@/game/three/quality";
import { WorldIntelModal } from "@/components/WorldIntelModal";
import { ReliquaryModal } from "@/components/ReliquaryModal";
import { RealmModal } from "@/components/RealmModal";
import { CampaignModal } from "@/components/CampaignModal";
import { firstSteps } from "@/game/firstSteps";
import { CAMPAIGN_DAY1_HINT, shouldAutoOpenCampaign } from "@/components/campaignAutoOpen";
import { currentInputContext, gameOwnsKey, guardWindowFocus, isEditable } from "@/game/inputContext";
import { CombatSummaryModal } from "@/components/CombatSummaryModal";
const Stronghold3D = lazy(() => import("@/components/Stronghold3D"));

type Action =
  | { type: "move"; x: number; y: number }
  | { type: "end" }
  | { type: "seat" }
  | { type: "town"; townId?: number }
  | { type: "travel"; townId: number }
  | { type: "leave" }
  | { type: "build"; id: BuildingId }
  | { type: "townBranch"; id: BuildingId; pick: 0 | 1 }
  | { type: "hire"; id: UnitId; count: number }
  | { type: "trade"; resource: (typeof MARKET_GOODS)[number]; dir: "buy" | "sell" }
  | { type: "grow"; pick: SkillId }
  | { type: "equip"; index: number }
  | { type: "unequip"; slot: SlotId }
  | { type: "spendAttr"; attr: HeroAttrId }
  | { type: "spendTalent"; skillId: SkillId }
  | { type: "unlockKeystone"; keystoneId: HeroKeystoneId }
  | { type: "wait" }
  | { type: "seal_rift"; riftId: string }
  | { type: "relic" }
  | { type: "brace" }
  | { type: "attack"; index: number }
  | { type: "spell"; spell: SpellId; target: number }
  | { type: "ability"; target?: number }
  | { type: "ai" }
  | { type: "flee" }
  | { type: "auto" }
  | { type: "forge"; stat: "attack" | "defense" }
  | { type: "title" }
  | { type: "boot"; heroCfg?: HeroConfig; heroCfgP2?: HeroConfig; stance?: Stance; size?: number; difficulty?: Difficulty }
  | { type: "startTech"; techId: TechId }
  | { type: "cancelTech" }
  | { type: "combatMove"; x: number; y: number }
  | { type: "replace"; game: Game }
  | { type: "heroStance"; stance: HeroStance }
  | { type: "decree"; decree: CrownDecree }
  | { type: "council"; techId: CouncilTechId }
  | { type: "drill"; unitId: UnitId; at?: number }
  | { type: "upgrade"; unitId: UnitId; at?: number }
  | { type: "split"; at: number; n: number }
  | { type: "merge"; from: number; into: number }
  | { type: "party"; pid: number }
  | { type: "hireHero"; townId: number; name: string }
  | { type: "send"; at: number; n: number; garrison?: number }
  | { type: "hand"; pid: number; at: number; n: number }
  | { type: "spec"; spec: HeroSpec }
  | { type: "garrison"; unitId: UnitId; toGarrison: boolean; at?: number; n?: number }
  | { type: "branch"; unitId: UnitId; branch: UnitBranch; at?: number }
  | { type: "resolveMapEvent"; choice: number }
  | { type: "resolveCrisisEvent"; choice: number }
  | { type: "buyTownGear"; townId: number; artId: ArtId }
  | { type: "sellGear"; artId: ArtId }
  | { type: "buyFromMerchant"; merchantId: string; artId: ArtId }
  | { type: "tradeMerchantBundle"; merchantId: string; bundleId: MerchantBundleId }
  | { type: "closeMerchant" }
  | { type: "upgradeGear"; artId: ArtId }
  | { type: "enchantGear"; artId: ArtId; runeId: GearRuneId }
  | { type: "coopTransfer"; transfer: Partial<Record<ResKey, number>> }
  | { type: "prop"; propId: string }
  | { type: "fresh"; seed: number; play?: boolean; stance?: Stance; size?: number; difficulty?: Difficulty; heroCfg?: HeroConfig; heroCfgP2?: HeroConfig }
  | { type: "event"; pick: EventPick | "leave" }
  | { type: "acceptPendulum" }
  | { type: "dismissSummary" }
  | { type: "story"; scene: string; choice: string }
  | { type: "bunker"; outcome: string };

function reducer(state: Game, action: Action): Game {
  switch (action.type) {
    case "move": {
      // GB-83 A1: Wegpunkte des Zuges nur fuer die Darstellung merken (nicht im Spielzustand, Save kronmark-v2 unveraendert).
      const fromHero = state.players[state.turn].hero;
      const from = { x: fromHero.x, y: fromHero.y };
      const side = state.turn;
      const path = state.mode === "map" ? findPath(state, action.x, action.y) : null;
      const next = tryMove(state, action.x, action.y);
      const lm = next.lastMove;
      if (path && lm && lm !== state.lastMove && lm.side === side && lm.from.x === from.x && lm.from.y === from.y) {
        rememberHeroWalk(lm.seq, lm.side, from, path, lm.to);
      }
      return next;
    }
    case "end": {
      const next = endTurn(state);
      saveAutosave(next);
      return next;
    }
    case "seat":
      return takeSeat(state);
    case "travel":
      return travelTo(state, action.townId);
    case "town":
      return openTown(state, action.townId);
    case "leave":
      return closeTown(state);
    case "build":
      return build(state, action.id);
    case "townBranch":
      return chooseBranch(state, action.id, action.pick);
    case "hire":
      return recruit(state, action.id, action.count);
    case "trade":
      return trade(state, action.resource, action.dir);
    case "grow":
      return chooseGrowth(state, action.pick);
    case "equip":
      return equipItem(state, action.index);
    case "unequip":
      return unequipItem(state, action.slot);
    case "spendAttr":
      return spendAttributePoint(state, action.attr);
    case "spendTalent":
      return spendTalentPoint(state, action.skillId);
    case "unlockKeystone":
      return unlockKeystone(state, action.keystoneId);
    case "wait":
      return waitTurn(state);
    case "relic":
      return invokeRelic(state);
    case "brace":
      return brace(state);
    case "attack":
      return attackTarget(state, action.index);
    case "spell":
      return castSpell(state, action.spell, action.target);
    case "ability":
      return useUnitAbility(state, action.target);
    case "ai":
      return aiStrike(state);
    case "flee":
      return fleeCombat(state);
    case "auto":
      return autoResolveCombat(state);
    case "forge":
      return forgeEmpower(state, action.stat);
    case "title": {
      const g = structuredClone(state) as Game;
      g.mode = "title";
      return g;
    }
    case "boot": {
      const g = action.heroCfg
        ? newGame(
            state.seed,
            action.stance ?? state.lord?.stance ?? "foe",
            action.size ?? state.w,
            action.difficulty ?? state.difficulty ?? "kronmark",
            action.heroCfg,
            Boolean(action.heroCfg.coop),
            action.heroCfgP2,
          )
        : (structuredClone(state) as Game);
      return startGame(g);
    }
    case "replace":
      return action.game;
    case "heroStance":
      return setHeroStance(state, action.stance);
    case "decree":
      return setCrownDecree(state, action.decree);
    case "council":
      return enactCouncilTech(state, action.techId);
    case "drill":
      return drillStack(state, action.unitId, action.at);
    case "upgrade":
      return upgradeStack(state, action.unitId, action.at);
    case "split":
      return splitTroop(state, action.at, action.n);
    case "merge":
      return mergeTroops(state, action.from, action.into);
    case "party":
      return selectParty(state, action.pid);
    case "hireHero":
      return hireHero(state, action.townId, action.name);
    case "send": {
      const next = sendTroop(state, action.at, action.n, action.garrison);
      // Auf der Karte führt man den neuen Trupp gleich weiter.
      return next === state || state.mode !== "map" ? next : selectParty(next, rosterOf(next.players[next.turn]).at(-1)!.pid!);
    }
    case "hand":
      return handOver(state, action.pid, action.at, action.n);
    case "spec":
      return chooseHeroSpec(state, action.spec);
    case "garrison":
      return transferGarrison(state, action.unitId, action.toGarrison, action.n, action.at);
    case "branch":
      return chooseUnitBranch(state, action.unitId, action.branch, action.at);
    case "resolveMapEvent":
      return resolveMapEvent(state, action.choice);
    case "resolveCrisisEvent":
      return resolveCrisisEvent(state, action.choice);
    case "buyTownGear":
      return buyTownGear(state, action.townId, action.artId);
    case "sellGear":
      return sellGear(state, action.artId);
    case "buyFromMerchant":
      return buyFromMerchant(state, action.merchantId, action.artId);
    case "tradeMerchantBundle":
      return tradeMerchantBundle(state, action.merchantId, action.bundleId);
    case "closeMerchant": {
      const g = structuredClone(state) as Game;
      g.activeMerchantId = null;
      return g;
    }
    case "upgradeGear":
      return upgradeGear(state, action.artId);
    case "enchantGear":
      return enchantGear(state, action.artId, action.runeId);
    case "coopTransfer":
      return sendCoopResources(state, state.turn, action.transfer);
    case "prop":
      return triggerArenaProp(state, action.propId);
    case "startTech":
      return startResearch(state, action.techId);
    case "cancelTech":
      return cancelResearch(state);
    case "combatMove":
      return moveCombatUnit(state, action.x, action.y);
    case "fresh": {
      const g = newGame(action.seed, action.stance ?? state.lord?.stance ?? "foe", action.size ?? state.w, action.difficulty ?? state.difficulty ?? "kronmark", action.heroCfg, Boolean(action.heroCfg?.coop), action.heroCfgP2);
      const started = action.play ? startGame(g) : g;
      // GB-86 B2: "Neu beginnen" sichert die neue Partie sofort als aktuellen Spielstand,
      // damit Neuladen + "Fortsetzen" nie die alte Partie zurueckholt.
      if (action.play && started.mode !== "title") saveGame(started);
      return started;
    }
    case "story":
      return chooseStory(state, action.scene, action.choice);
    case "bunker":
      return finishBunker(state, action.outcome);
    case "dismissSummary":
      return dismissCombatSummary(state);
    case "event":
      return resolveEvent(state, action.pick);
    case "acceptPendulum":
      return acceptPendulum(state);
    default:
      return state;
  }
}

const ICONS = {
  gold: Coins,
  wood: Trees,
  ore: Mountain,
  crystal: Sparkles,
  gems: Gem,
} as const;

interface CrisisChip { label: string; tone: "good" | "bad" | "gold" }
function crisisChips(pv: CrisisEventPreviewResult): CrisisChip[] {
  if (!pv.allowed) return [];
  const rows: [number, (n: string) => string, boolean?][] = [
    [pv.goldDelta, (n) => `${n} Gold`], [pv.armyCountDelta, (n) => `${n} Truppen`], [pv.calderArmyDelta, (n) => `Calder ${n}`, true], [pv.attackDelta, (n) => `${n} Angriff`],
    [pv.defenseDelta, (n) => `${n} Verteidigung`], [pv.mpDelta, (n) => `${n} Marsch`], [pv.manaDelta, (n) => `${n} Mana`], [pv.xpDelta, (n) => `${n} EP`],
  ];
  return rows.filter(([n]) => n !== 0).map(([n, label, foe], i) => ({ label: label(n > 0 ? `+${n}` : `−${-n}`), tone: (n > 0) === Boolean(foe) ? "bad" : i === 0 && pv.goldDelta > 0 ? "gold" : "good" }));
}

/** An Tag 1 führt nur eine Stimme: Laufen die ersten Schritte, schweigt der Hinweis auf die Kampagne. */
function guidedByFirstSteps(state: Game): boolean {
  try { return localStorage.getItem("kronmark-steps-off") !== "1" && firstSteps(state) != null; } catch { return firstSteps(state) != null; }
}

const discountDe = (pct: number) => (pct > 0 ? `${pct} % Rabatt` : "voller Preis");
function guildPriceDe(state: Game) {
  const pct = getFactionTradeBonusPct(state, "guild");
  return pct ? `, durch deinen Ruf ${Math.abs(pct)} % ${pct > 0 ? "günstiger" : "teurer"}` : "";
}

function supplyDe(state: Game, turn: 0 | 1, mine: { x: number; y: number }) {
  const r = getSupplyRoutes(state).find((q) => q.owner === turn && q.mineX === mine.x && q.mineY === mine.y);
  if (!r || !r.path.length) return "";
  if (r.status === "plundered") return " · Nachschub geplündert";
  if (r.status === "blockaded") return " · Nachschub blockiert";
  return r.unbrokenDays >= SUPPLY_LINE_MIN_DAYS
    ? ` · Nachschub: +1 Moral im Umkreis von ${SUPPLY_LINE_RANGE} Feldern um den Weg zur Festung`
    : ` · Nachschub ab dem ${SUPPLY_LINE_MIN_DAYS}. ruhigen Tag`;
}

function describeTile(state: Game, hover: { x: number; y: number }, path: PathNode[], turn: 0 | 1, outlook: ReturnType<typeof outlookAt>) {
  const terrain = tileName(state.terrain[hover.y * state.w + hover.x]);
  const hero = state.players[turn].hero;
  const march = path.length ? `Marsch ${path[path.length - 1].cost}`
    : hero.x === hover.x && hero.y === hover.y ? `Hier steht dein Held, noch ${Math.max(0, Math.floor(hero.mp))} Marsch`
    : diagnoseTileReach(state, hover.x, hover.y).labelDe.replace("Zu wenig Marsch", "Weiter Ritt");
  // Ohne Lagebericht (außer Reichweite) beruht das Urteil nur auf der Macht.
  const rough = outlook ? "" : " (geschätzt)";
  const supply = supplyAt(state, hover.x, hover.y);
  const note = supply && supplyNote(supply);
  const mine = state.mines.find((m) => m.x === hover.x && m.y === hover.y);
  if (mine) {
    const who = mine.lordHold ? "vom Fürsten besetzt" : mine.owner == null ? "frei" : mine.owner === turn ? "dein Anspruch" : "gegnerisch";
    // Nur bedroht heißt: Der Weg versorgt noch, also bleibt die Moral genannt.
    if (note) return `${RES_LABEL[mine.resource]} · ${note}${note.startsWith("bedroht") ? supplyDe(state, turn, mine) : ""} · ${march}`;
    return `${terrain} ${hover.x},${hover.y} · ${RES_LABEL[mine.resource]} +${mine.yield}/Tag · ${who}${mine.owner === turn && !mine.lordHold ? supplyDe(state, turn, mine) : ""} · ${march}`;
  }
  // Im Nebel wird nur beschrieben, was die Karte auch zeichnet.
  const live = inSight(state, hover.x, hover.y);
  const monster = live && state.monsters.find((m) => m.x === hover.x && m.y === hover.y);
  if (monster) {
    const calm = victoryOrderPreview(state, monster.x, monster.y, turn);
    return `${terrain} ${hover.x},${hover.y} · ${monster.name} · ${threatDe(monster.army, hero.army, outlook)}${rough}${calm ? ` · Sieg: Ordnung in ${calm.townName} +${calm.gain}` : ""} · ${march}`;
  }
  const chest = live && state.chests.find((c) => c.x === hover.x && c.y === hover.y);
  if (chest) {
    const loot = chest.art ? ARTS[chest.art].name : "leer";
    const gold = chest.gold ? `${chest.gold} Gold` : "";
    return `${terrain} ${hover.x},${hover.y} · ${[gold, loot].filter(Boolean).join(" · ") || "Truhe"} · ${march}`;
  }
  const town = state.towns.find((t) => t.x === hover.x && t.y === hover.y);
  if (town) {
    const foe = state.players[turn === 0 ? 1 : 0].hero;
    const guard = live && !state.coop && foe.x === hover.x && foe.y === hover.y ? ` · ${threatDe(foe.army, hero.army, outlook)}${rough}` : "";
    return `${terrain} ${hover.x},${hover.y} · ${town.name}${guard}${town.owner !== turn && !town.lordHold && wordGiven(state, town) ? " · Vertrag, kein Angriff" : ""} · ${march}`;
  }
  const merch = state.merchants?.find((m) => m.x === hover.x && m.y === hover.y);
  if (merch) return `${terrain} ${hover.x},${hover.y} · ${merch.name} (${discountDe(merch.discountPct)}${guildPriceDe(state)}) · ${march}`;
  const evSite = state.eventSites?.find((ev) => !ev.visited && ev.x === hover.x && ev.y === hover.y);
  if (evSite) return `${terrain} ${hover.x},${hover.y} · ${MAP_EVENTS[evSite.eventId]?.title ?? "Weg-Ereignis"} · ${march}`;
  const site = state.sites.find((s) => s.x === hover.x && s.y === hover.y && !s.used);
  if (site) return `${terrain} ${hover.x},${hover.y} · ${site.title} · ${march}`;
  if (state.lord?.alive && (live || state.lord.stance !== "foe") && state.lord.x === hover.x && state.lord.y === hover.y) {
    return `${terrain} ${hover.x},${hover.y} · ${state.lord.name} · ${threatDe(state.lord.army, hero.army, outlook)}${rough} · ${march}`;
  }
  if (supply) return `${supply.owner === turn ? "Dein Wagen" : `Wagen von ${state.players[supply.owner].name}`} mit ${RES_LABEL[supply.resource]} nach ${state.towns.find((t) => t.id === supply.townId)?.name} · ${note || "unterwegs"} · ${march}`;
  return `${terrain} ${hover.x},${hover.y} · ${march}`;
}

const NO_REACH = new Set<string>();
const NO_PATH: PathNode[] = [];


const INTRO_SCENES = [
  {
    bg: "/game/title-bg.jpg",
    kicker: "GNOSIS DER KRONMARK · I / V",
    title: "KÄFIG AUS RUSS",
    body: "Unter toten Orbitalschalen und aufbrechenden Pleroma-Rissen verrottet die Kronmark im Stadium der Nigredo. Diese Welt wurde nicht erschaffen — sie wurde als fehlerhafte Maschine zurückgelassen.",
  },
  {
    bg: "/game/combat-bg-ashfog.jpg",
    kicker: "GNOSIS DER KRONMARK · II / V",
    title: "DER STUMME DEMIURG",
    body: "Tief unter der Schlacke pulsiert die zerbrochene Archonten-Maschine, deren Reaktoren noch immer das Schicksal der Mark takten. Jeder gestürzte Sendeturm ist ein Altar an einen blinden Gott aus Stahl.",
  },
  {
    bg: "/game/forge-bg.jpg",
    kicker: "GNOSIS DER KRONMARK · III / V",
    title: "WIE IM KERN, SO IM FLEISCH",
    body: "Aus geweihtem Erz und verbotenen Gnosis-Fragmenten brennen die Schmiede okkulte Blut-Sigillen in Chrom und Knochen. Jede Transmutation fordert ein Opfer — kein Licht ohne Asche.",
  },
  {
    bg: "/game/combat-bg-bloodground.jpg",
    kicker: "GNOSIS DER KRONMARK · IV / V",
    title: "ARCHONT DES KESSELTHRONS",
    body: "Fürst Calder hat die zerstreuten Siegel an sich gerissen und sich selbst zum Vollstrecker des Stummen Demiurgen gekrönt. Wer sich seiner eisernen Liturgie verweigert, wird im Ofen der Mark geläutert.",
  },
  {
    bg: "/game/combat-bg-runestone.jpg",
    kicker: "GNOSIS DER KRONMARK · V / V",
    title: "BRUCH DES SIEGELS",
    body: "Dein Banner erhebt sich gegen die Doktrin der Archonten — ohne Gnade, ohne Heilsversprechen. Reiß die Gnosis aus Calders Eisengriff oder versinke mit der Mark im Schwarz.",
  },
] as const;

const WEBP_UNITS = new Set(["alchemist", "automaton", "inquisitor"]);
function unitSpriteSrc(id: string): string {
  return WEBP_UNITS.has(id) ? `/game/${id}.webp` : `/game/${id}.png`;
}

const SOUND_KIND_SET = new Set<string>(SOUND_KINDS);

function propSfxOf(kind: CombatPropKind): SoundKind {
  if (kind === "oil_barrel") return "oilbarrel";
  if (kind === "water_cask") return "waterbarrel";
  if (kind === "rune_pylon") return "chainlightning";
  if (kind === "siege_gate") return "wallSlam";
  return "pillar";
}

/** An/Aus-Schalter der Einstellungen. */
/** Schon beim Start ablesen, sonst lädt eine abgeschaltete Datei, bevor die Einstellungen greifen. */
function storedOff(key: "songsOn" | "smithOn"): boolean {
  try { return (JSON.parse(localStorage.getItem("kronmark-ui") ?? "{}") as Record<string, unknown>)[key] === false; } catch { return false; }
}

function OnOff({ on, set, ...rest }: { on: boolean; set: (next: boolean) => void; "data-testid"?: string }) {
  return (
    <button {...rest} aria-pressed={on} className={`btn ${on ? "btn-primary" : ""}`} onClick={() => set(!on)}>
      {on ? "An" : "Aus"}
    </button>
  );
}

/** Verzeichnis des Hauptmenüs. Auf dem Titelbildschirm entfallen die Einträge zur laufenden Partie. */
const MENU_NODES: readonly MenuNode[] = [
  ["saves", "Spielstände", [
    ["save", "Speichern & laden"],
    ["slots", "Speicherplätze"],
    ["file", "Als Datei übertragen"],
  ]],
  ["settings", "Einstellungen", [
    ["cam", "Steuerung & Kamera"],
    ["gfx", "Grafik & Lesbarkeit"],
    ["sound", "Ton & Musik"],
    ["voice", "Stimmen"],
  ]],
  ["record", "Partie aufnehmen"],
  ["help", "Tastenkürzel"],
  ["chronicle", "Karten-Code & Chronik"],
  ["quit", "Partie verlassen"],
];

/** Beim Öffnen springt der Tastaturfokus ins Fenster, im Menü auf den ersten Eintrag. */
const focusDialog = (el: HTMLElement | null) => {
  el?.focus();
  el?.querySelector<HTMLElement>("nav button")?.focus();
};

/** Bedienung mit dem Finger: Ein Fehltipp ist leicht, darum zeigt der erste Tipp nur und Unumkehrbares fragt nach. */
const coarse = () => window.matchMedia("(pointer: coarse)").matches;

/** Kurztext der Vorschau, wenn ein Nahkämpfer sein Ziel in diesem Zug nicht erreicht. */
const MARCH_LABEL = { move: "rückt vor", gate: "rammt das Tor", clear: "räumt den Weg", hold: "hält Stellung" } as const;

/** Im Testmodus landet Gespeichertes nur im flüchtigen Speicher, das muss die Meldung sagen. */
const TEST_SAVED_DE = "Nur im Test gemerkt. Beim Neuladen ist es weg.";
/** Testmodus (TestMode.tsx): eigener Startstand und die Leiste dazu. */
export interface TestHook { game: Game; bar: (state: Game, replace: (g: Game) => void) => ReactNode }

export function Kronmark({ test }: { test?: TestHook }) {
  const [blurbsReady, setBlurbsReady] = useState(false);
  useEffect(() => {
    let alive = true;
    void loadBlurbs([CONTENT_BLURB_ROOTS, ENGINE_BLURB_ROOTS]).then(() => {
      refillBlurbs(stateRef.current);
      if (alive) setBlurbsReady(true);
    });
    return () => {
      alive = false;
    };
  }, []);
  const [state, commitAction] = useReducer(reducer, undefined, () => test?.game ?? newGame(3, "foe", MAP_W, "kronmark", { gameMode: "solo" }));
  // Die Aufnahme schreibt jeden Zug mit, der wirklich gilt.
  const recTap = useRef<((action: { type: string }) => void) | null>(null);
  const [recorderSeen, setRecorderSeen] = useState(false);
  const [recordMode, setRecordMode] = useState<"" | "clips" | "full">("");
  // Oeffnet ein Zug Kampf, Stadt, Ort oder Haendler, laeuft der Held erst hin. Jede Eingabe unterwegs kuerzt ab.
  const latestRef = useRef(state);
  latestRef.current = state;
  const recSource = { game: () => latestRef.current, save: serializeSave, tap: recTap };
  const marchRef = useRef<{ arrive: () => void; drop: () => void } | null>(null);
  // Nach "Zug beenden" laufen die anderen Figuren ueber dem alten Stand, danach gilt der neue.
  const [npcNews, setNpcNews] = useState<{ stage: Game; text: string } | null>(null);
  const paceRef = useRef(1);
  // Solange der Held laeuft, faengt eine unsichtbare Flaeche alle Eingaben ab: Der erste Klick oder Tastendruck beendet nur den Lauf.
  // So kann keine Tafel mit dem alten Stand weiterrechnen und den Zug verschlucken.
  const [marching, setMarching] = useState(false);
  const [dispatch] = useState(() => (action: Action) => {
    const commit = (a: Action) => { recTap.current?.(a); commitAction(a); };
    const march = marchRef.current;
    if (march) {
      if (action.type === "replace" || action.type === "fresh") march.drop();
      else {
        march.arrive();
        if (action.type === "move") return;
      }
    }
    const cur = latestRef.current;
    if (action.type === "end" && !march && cur.mode === "map" && !window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      const next = endTurn(cur);
      const show = next.day > cur.day ? startNpcShow(cur, npcMovesFor(next, cur.turn), next.dayMoves ?? [], performance.now(), paceRef.current) : null;
      if (!show) return commit(action);
      const timers = show.steps.filter((s) => s.move.effect).map((s) => window.setTimeout(() => {
        const e = s.move.effect!;
        if (npcThreat(s.move)) setFocus3dTarget((prev) => ({ x: e.x, y: e.y, seq: (prev?.seq ?? 0) + 1, follow: false }));
        setNpcNews({ stage: show.stage, text: e.textDe });
      }, s.at));
      timers.push(window.setTimeout(() => marchRef.current?.arrive(), show.total));
      const drop = () => {
        timers.forEach((t) => window.clearTimeout(t));
        marchRef.current = null;
        endNpcShow();
        setNpcNews(null);
        const home = cur.players[cur.turn].hero;
        if (show.steps.some((s) => npcThreat(s.move))) setFocus3dTarget((prev) => ({ x: home.x, y: home.y, seq: (prev?.seq ?? 0) + 1, follow: false }));
      };
      setNpcNews({ stage: show.stage, text: "" });
      marchRef.current = { drop, arrive: () => { drop(); commit(action); } };
      return;
    }
    if (action.type !== "move" || cur.mode !== "map" || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return commit(action);
    const hero = cur.players[cur.turn].hero;
    const next = tryMove(cur, action.x, action.y);
    const route = approachRoute(cur, next, hero, findPath(cur, action.x, action.y), next.players[cur.turn].hero);
    if (!route) return commit(action);
    startHeroApproach(cur.turn, route);
    const goal = route[route.length - 1];
    const poll = window.setInterval(() => {
      const at = getHeroDisplayPos();
      if (at && !at.moving && at.x === goal.x && at.y === goal.y) marchRef.current?.arrive();
    }, 40);
    // Im Hintergrund-Tab ruht die Karte; der Zug darf trotzdem nicht haengen bleiben.
    const late = window.setTimeout(() => marchRef.current?.arrive(), walkDurationMs(route) * 2 + 1500);
    const drop = () => {
      window.clearInterval(poll);
      window.clearTimeout(late);
      marchRef.current = null;
      endHeroApproach();
      setMarching(false);
    };
    marchRef.current = { drop, arrive: () => { drop(); commit(action); } };
    setMarching(true);
  });
  useEffect(() => () => marchRef.current?.drop(), []);
  // Klick oder Taste ueberspringt die Zuege der anderen; ein versehentlicher Doppelklick auf "Zug beenden" nicht.
  const showingNpcs = npcNews !== null;
  const npcShownAtRef = useRef(0);
  const skipNpcShow = () => {
    if (performance.now() - npcShownAtRef.current > 350) marchRef.current?.arrive();
  };
  useEffect(() => {
    if (!showingNpcs) return;
    npcShownAtRef.current = performance.now();
    const onKey = (e: KeyboardEvent) => {
      e.preventDefault();
      e.stopImmediatePropagation();
      if (!e.repeat) skipNpcShow();
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [showingNpcs]);
  useEffect(() => {
    if (!marching) return;
    const onKey = (e: KeyboardEvent) => {
      e.preventDefault();
      e.stopImmediatePropagation();
      if (!e.repeat) marchRef.current?.arrive();
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [marching]);
  const [hover, setHover] = useState<{ x: number; y: number } | null>(null);
  const [canLoad, setCanLoad] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [uiScale, setUiScale] = useState(1);
  const [panelAlpha, setPanelAlpha] = useState(0.94);
  const [showSet, setShowSet] = useState(false);
  const [showMainMenu, setShowMainMenu] = useState(false);
  const [showCouncil, setShowCouncil] = useState(false);
  const [showTechTree, setShowTechTree] = useState(false);


  const [showEco, setShowEco] = useState(false);
  const [showOverview, setShowOverview] = useState(false);
  const [showReliquary, setShowReliquary] = useState(false);
  const [showHeroSheet, setShowHeroSheet] = useState(false);
  const [heroSheetTab, setHeroSheetTab] = useState<"tree" | "gear" | "army">("tree");
  const [showWorldIntel, setShowWorldIntel] = useState(false);
  const [showCampaign, setShowCampaign] = useState(false);
  const lastPromptedCampaignKeyRef = useRef<string | null>(null);
  const campaignHintKeyRef = useRef<string | null>(null);
  const [hoverGridCell, setHoverGridCell] = useState<{ x: number; y: number } | null>(null);
  const [menuTab, setMenuTab] = useState("");
  // Titelbildschirm: erst das Startmenü, die Heldenerstellung öffnet sich über "Neuer Feldzug".
  const [creating, setCreating] = useState(false);
  // Leere Seite = nur das Verzeichnis.
  const [slots, setSlots] = useState<(SaveSlotMeta | null)[]>(() => listSaveSlots());
  const [autoMeta, setAutoMeta] = useState<AutosaveMeta | null>(() => getAutosaveMeta());
  const [importText, setImportText] = useState("");
  const [slotNotice, setSlotNotice] = useState<string | null>(null);
  // GB-86 B4: Speicherplatz-Loeschen nur nach Rueckfrage.
  const [confirmDeleteSlot, setConfirmDeleteSlot] = useState<SaveSlot | null>(null);
  const [saveToast, setSaveToast] = useState<string | null>(null);
  // GB-86 B3: Speicherfehler sichtbar melden (Toast + Hinweis), nie faelschlich Erfolg zeigen.
  const reportSaveFailure = (msg: string) => {
    setSlotNotice(msg);
    setSeedMsg(msg);
    showSaveToast(msg);
  };
  const showSaveToast = (msg: string) => {
    setSaveToast(msg);
    window.setTimeout(() => setSaveToast((cur) => (cur === msg ? null : cur)), 6000);
  };
  const [question, setQuestion] = useState<Question | null>(null);
  const ask = (text: string, yes: string) =>
    new Promise<boolean>((resolve) => setQuestion({ text, yes, answer: (ok) => { setQuestion(null); resolve(ok); } }));
  /** Unumkehrbares fragt am Handy nach, die Maus trifft sicher. */
  const sure = async (text: string, yes: string) => !coarse() || ask(text, yes);
  const propTapRef = useRef<{ id: string; combat: unknown } | null>(null);
  /** Ein geladener Stand ersetzt den laufenden oder zuletzt gespeicherten: nur nach Rückfrage. */
  const replaceGame = async (game: Game) => {
    if ((state.mode !== "title" || canLoad) && !(await ask(`Spielstand von Tag ${game.day} laden? Dein aktueller Spielstand wird überschrieben.`, "Laden"))) return false;
    dispatch({ type: "replace", game });
    setLoadNo((n) => n + 1);
    setShowMainMenu(false);
    return true;
  };
  const loadBestSaveWithNotice = async () => {
    if (typeof window === "undefined") return;
    // GB-86 B1/B2: neuester gueltiger Stand (aktueller Spielstand oder automatische Sicherung).
    const res = loadNewestSave(window.localStorage);
    if (res.ok) {
      // „Fortsetzen“ im Startmenü lädt genau den vorhandenen Stand, dort geht nichts verloren.
      if (state.mode === "title") { dispatch({ type: "replace", game: res.game }); setLoadNo((n) => n + 1); }
      else if (!(await replaceGame(res.game))) return;
      if (res.noticeDe) {
        setSlotNotice(res.noticeDe);
        showSaveToast(res.noticeDe);
      }
      setShowMainMenu(false);
    } else {
      setSlotNotice(res.errorDe);
      showSaveToast(res.errorDe);
    }
  };
  const importSave = async (text: string) => {
    const res = importSaveFileJson(text.trim());
    const msg = res.ok ? (res.warning ?? "Spielstand importiert (Prüfsumme OK).") : res.errorDe;
    if (res.ok) {
      if (!(await replaceGame(res.game))) return;
      sfx("gold");
      setImportText("");
    }
    setSlotNotice(msg);
    showSaveToast(msg);
  };
  // Es ist immer nur ein Übersichtsfenster offen: das gewählte umschalten, alle anderen schließen.
  const togglePanel = (panel: typeof setShowEco) => {
    for (const set of [setShowTechTree, setShowCouncil, setShowEco, setShowReliquary, setShowHeroSheet, setShowWorldIntel, setShowCampaign, setShowOverview]) {
      set((v) => set === panel && !v);
    }
  };
  const refreshSlots = () => {
    setSlots(listSaveSlots());
    setAutoMeta(getAutosaveMeta());
  };
  const openMenu = (page = "") => {
    setMenuTab(page);
    setSlotNotice(null);
    setSeedMsg(null);
    setConfirmDeleteSlot(null);
    refreshSlots(); // Die automatische Sicherung ist seit dem letzten Öffnen weitergelaufen.
    setShowMainMenu(true);
  };
  const [seedInput, setSeedInput] = useState("");
  // LOK-3: "Neu beginnen" / Karten-Code behalten Modus, Helden, Schwierigkeit und Biom der laufenden Partie.
  const restartCfg = (): { heroCfg: HeroConfig; heroCfgP2?: HeroConfig } => {
    const mode = getGameMode(state);
    const pick = (i: 0 | 1): HeroConfig => {
      const h = chiefOf(state.players[i]);
      // Startattribute: Entwurf dieser Sitzung, wenn er zum selben Helden gehoert; sonst aktuelle Werte (Engine begrenzt auf Startbudget, nie 0 Punkte).
      const d = i === 0 ? p1Draft : p2Draft;
      const sameHero = (d.name.trim() || h.name) === h.name && d.faction === h.faction && d.origin === h.origin && (h.classId == null || d.classId === h.classId);
      const attrs = sameHero ? d.attrs : h.attrs;
      return { name: h.name, faction: h.faction, origin: h.origin, traits: i === 0 ? h.traits : undefined, portrait: h.portrait, doctrine: h.doctrine, crest: h.crest, epithet: h.epithet, classId: h.classId, look: h.look, attrs };
    };
    const heroCfg: HeroConfig = { ...pick(0), biome: state.biome, oaths: state.oaths, gameMode: mode, solo: mode === "solo", coop: mode === "coop" };
    return mode === "solo" ? { heroCfg } : { heroCfg, heroCfgP2: { ...pick(1), coop: mode === "coop" } };
  };
  // Helden aus der Feldzugvorbereitung, für "Feldzug starten" und Karten-Codes am Titelbild.
  const draftCfg = (mode: GameMode, vows: ExpeditionOathId[], biome: MapBiome): { heroCfg: HeroConfig; heroCfgP2?: HeroConfig } => ({
    heroCfg: {
      name: p1Draft.name.trim() || undefined,
      faction: p1Draft.faction,
      origin: p1Draft.origin,
      classId: p1Draft.classId,
      attrs: p1Draft.attrs,
      traits: startTraits,
      doctrine: startDoctrine,
      crest: p1Draft.crest,
      look: p1Draft.look,
      biome,
      oaths: mode === "hotseat" ? [] : vows,
      gameMode: mode,
      solo: mode === "solo",
      coop: mode === "coop",
    },
    heroCfgP2:
      mode !== "solo"
        ? {
            name: p2Draft.name.trim() || "Seraphina Aschevogt",
            faction: p2Draft.faction,
            origin: p2Draft.origin,
            classId: p2Draft.classId,
            attrs: p2Draft.attrs,
            doctrine: p2Doctrine,
            crest: p2Draft.crest,
            look: p2Draft.look,
            coop: mode === "coop",
          }
        : undefined,
  });
  // Der neue Code trägt Schwierigkeit, Koop, Schwüre und Landschaft. Das Duell am selben PC und andere Haltungen Calders kennt nur der alte.
  const mapCode = (g: Game) =>
    getGameMode(g) === "hotseat" || g.lord?.stance !== "foe"
      ? exportSeedCode(g)
      : encodeShareSeed({ size: g.w, seed: g.seed, difficulty: g.difficulty ?? "kronmark", coop: Boolean(g.coop), oaths: g.oaths ?? [], biome: g.biome });
  const startFromCode = async (code: string) => {
    const full = decodeShareSeed(code);
    const parsed = full ? { ...full, stance: "foe" as Stance } : parseSeedCode(code);
    if (!parsed) {
      setSeedMsg("Diesen Code kennt das Spiel nicht. Er sieht so aus: KM2-84-3VE3-K-S-0 oder KM-42-84-foe.");
      return;
    }
    if (!(await confirmRestart())) return;
    const title = state.mode === "title";
    const grade = full?.difficulty ?? (title ? difficulty : state.difficulty ?? "kronmark");
    const mode: GameMode = full ? (full.coop ? "coop" : "solo") : gameMode;
    // Am Titelbild und bei anderer Spielweise zählt der vorbereitete Held, sonst der laufende.
    const cfg: { heroCfg?: HeroConfig; heroCfgP2?: HeroConfig } = {
      ...(state.mode === "title" ? {} : restartCfg()),
      ...(title || (full && mode !== getGameMode(state)) ? draftCfg(mode, oaths, mapBiome) : {}),
    };
    if (full) cfg.heroCfg = { ...cfg.heroCfg, oaths: full.oaths, biome: full.biome ?? "kronmark" };
    setStance(parsed.stance);
    setMapSize(parsed.size);
    dispatch({ type: "fresh", seed: parsed.seed, play: true, stance: parsed.stance, size: parsed.size, difficulty: grade, ...cfg });
    setSeedMsg(`Karte ${code.trim()} gestartet.`);
    setShowMainMenu(false);
  };
  /** Zurück zur Feldzugvorbereitung, alles wie eben: gleiche Karte, Grad, Landschaft und Schwüre. */
  const replayMap = () => {
    const grade = state.difficulty ?? "kronmark";
    const lordStance = state.lord?.stance ?? "off";
    setGameMode(getGameMode(state));
    setStance(lordStance);
    setMapSize(state.w);
    setDifficulty(grade);
    setMapBiome(state.biome ?? "kronmark");
    setOaths(state.oaths ?? []);
    setCreating(true);
    dispatch({ type: "fresh", seed: state.seed, stance: lordStance, size: state.w, difficulty: grade });
  };
  const confirmRestart = () =>
    state.mode === "title"
      ? !canLoad || ask("Vorhandenen Spielstand überschreiben und neu beginnen? Speicherplätze 1 bis 3 bleiben erhalten.", "Neu beginnen")
      : ask("Partie wirklich neu beginnen? Der aktuelle Spielstand wird überschrieben.", "Neu beginnen");
  const [seedMsg, setSeedMsg] = useState<string | null>(null);
  const [yieldLens, setYieldLens] = useState(true);
  const [hoverUnitIdx, setHoverUnitIdx] = useState<number | null>(null);
  const [hoverPropId, setHoverPropId] = useState<string | null>(null);
  const [orderTip, setOrderTip] = useState<"wait" | "brace" | "relic" | null>(null);
  // Vorschau der drei Kampfbefehle: sperrt den Knopf und nennt den Grund, statt den Klick stumm zu verwerfen.
  const orders = useMemo(
    () => (state.mode === "combat" ? { wait: waitPreview(state), brace: bracePreview(state), relic: relicPreview(state) } : null),
    [state],
  );
  const [flashUnit, setFlashUnit] = useState<{ idx: number; kind: "hit" | "spell" } | null>(null);
  const [soundOn, setSoundOn] = useState(true);
  const [volume, setVolume] = useState(0.7);
  const [uiSfx, setUiSfx] = useState(true);
  const [combatSfx, setCombatSfx] = useState(true);
  const [musicOn, setMusicOn] = useState(true);
  const [musicVolume, setMusicVolume] = useState(0.6);
  // Aufgenommene Stücke und Sprüche. Aus: die früheren Notenstücke, kein Spruch.
  const [songsOn, setSongsOn] = useState(() => !storedOff("songsOn"));
  const [smithOn, setSmithOn] = useState(() => !storedOff("smithOn"));
  // Früherer Klang, auf Wunsch statt der Musik.
  const [ambientOn, setAmbientOn] = useState(false);
  const [classicBeat, setClassicBeat] = useState(false);
  const [smoothAnim, setSmoothAnim] = useState(true);
  const [showGrid, setShowGridState] = useState(false);
  const [edgeScroll, setEdgeScroll] = useState(true);
  const [largeText, setLargeText] = useState(false);
  const [voiceOn, setVoiceOn] = useState(false);
  const [voiceVolume, setVoiceVolume] = useState(0.85);
  const [voiceRate, setVoiceRate] = useState(0.95);
  const voiceRef = useRef({ enabled: true, volume: 0.85, rate: 0.95 });
  voiceRef.current = { enabled: voiceOn, volume: voiceVolume, rate: voiceRate };
  const narrate = (id: VoiceLineId) => speakNarration(id, voiceRef.current);
  useEffect(() => {
    document.documentElement.classList.toggle("ui-large-text", largeText);
  }, [largeText]);
  useEffect(() => {
    setShowGrid(showGrid);
  }, [showGrid]);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [armedSpell, setArmedSpell] = useState<SpellId | null>(null);
  const [armedAbility, setArmedAbility] = useState(false);
  const [combatDrawerOpen, setCombatDrawerOpen] = useState(false);
  const [focus3dTarget, setFocus3dTarget] = useState<{ x: number; y: number; seq: number; mark?: boolean } | null>(null);
  const [activeZoneId, setActiveZoneId] = useState<ZoneId>(DEFAULT_ZONE_ID);
  const focus3dTile = (x: number, y: number, follow = false) =>
    setFocus3dTarget((prev) => ({ x, y, seq: (prev?.seq ?? 0) + 1, follow }));
  const prevHeroFocusRef = useRef<{ turn: number; pid: number; x: number; y: number } | null>(null);
  const [activeAnim, setActiveAnim] = useState<CombatAction | null>(null);
  const lastSeqRef = useRef<number>(0);
  const [closingCombat, setClosingCombat] = useState<{ battleId: string; combat: Combat } | null>(null);
  const prevCombatRef = useRef<Combat | null>(null);
  const finishedClosingBattleRef = useRef<string | null>(null);
  const [p1Draft, setP1Draft] = useState<CreatorPlayerDraft>(() => ({
    name: "Vaelen Ascheklinge",
    crest: "krone",
    faction: "crown",
    origin: "warlord",
    classId: "commander",
    attrs: { ...CLASS_DEFAULT_ATTRS.commander },
  }));
  const [p2Draft, setP2Draft] = useState<CreatorPlayerDraft>(() => ({
    name: "Seraphina Aschevogt",
    crest: "asche",
    faction: "ash",
    origin: "runemage",
    classId: "arcanist",
    attrs: { ...CLASS_DEFAULT_ATTRS.arcanist },
  }));
  const [startTraits] = useState<HeroTraitId[]>(["tactician", "bloodblade"]);
  const [startDoctrine] = useState<DoctrineId>("ash_inquisitor");
  const [p2Doctrine] = useState<DoctrineId>("iron_technocrat");
  const [combatPopups, setCombatPopups] = useState<{ id: number; idx: number; text: string; tone: "hit" | "spell" }[]>([]);
  const pushPopup = (idx: number, text: string, tone: "hit" | "spell") => {
    const id = Date.now() + Math.random();
    setCombatPopups((prev) => [...prev.slice(-6), { id, idx, text, tone }]);
    window.setTimeout(() => {
      setCombatPopups((prev) => prev.filter((p) => p.id !== id));
    }, 1700);
  };
  const [stance, setStance] = useState<Stance>("foe");
  const [gameMode, setGameMode] = useState<GameMode>("solo");
  const coopMode = gameMode === "coop";
  const [reachToast, setReachToast] = useState<string | null>(null);
  const reachToastTimerRef = useRef<number | null>(null);
  const shownBattleIdsRef = useRef<Set<string>>(new Set());
  const [introOpen, setIntroOpen] = useState(false);
  // GB-71: ueberspringbarer Tag-1-Akt-I-Prolog (genau einmal, in localStorage vermerkt)
  const [prologueOpen, setPrologueOpen] = useState(false);
  const [storyOpen, setStoryOpen] = useState(false);
  /** Zählt Ladevorgänge: Ein halb geführtes Gespräch endet mit dem Stand, zu dem es gehört. */
  const [loadNo, setLoadNo] = useState(0);
  const prologueOpenRef = useRef(false);
  prologueOpenRef.current = prologueOpen;
  const [introIdx, setIntroIdx] = useState(0);
  const [fastAnim, setFastAnim] = useState(false);
  paceRef.current = fastAnim ? 0.55 : 1;
  const [mapLens, setMapLensState] = useState<MapLens>("normal");
  const [gfxQuality, setGfxQualityState] = useState<GfxQuality>(() => presetToGfxQuality("low"));
  useEffect(() => {
    setGfxQualityState(presetToGfxQuality(loadSavedQuality()));
  }, []);
  const gfxPreset: QualityPreset = gfxQualityToPreset(gfxQuality);
  const setGfxPreset = (preset: QualityPreset) => {
    saveQuality(preset);
    setGfxQualityState(presetToGfxQuality(preset));
  };
  const gfxQualityRef = useRef<GfxQuality>(gfxQuality);

  // Combat action sound cues (3D VFX handled by CombatScene3D)
  useEffect(() => {
    if (!activeAnim || activeAnim.kind === "wait" || !state.combat) return;
    if (activeAnim.kind === "prop") {
      sfx("debrisWood");
      sfx("shockwave");
    } else if (activeAnim.kind === "spell") {
      sfx("shockwave");
    } else if (activeAnim.kind !== "ability") {
      const actor = state.combat.units[activeAnim.actorIdx];
      const isRanged = actor ? UNITS[actor.unitId].ranged : false;
      if (!isRanged && Boolean(activeAnim.flanking || (activeAnim.dmg ?? 0) >= 35)) {
        sfx("debrisMetal");
        sfx("shockwave");
      }
    }
    if (activeAnim.knockback) {
      const kb = activeAnim.knockback;
      if (kb.collision === "wall" || kb.collision === "unit") sfx("wallSlam");
      else if (kb.collision === "prop") { sfx("debrisWood"); sfx("shockwave"); }
    }
  }, [activeAnim]);
  const prevOpenedSealsRef = useRef<number>(getSevenSealsSummary(state).openedSeals);
  useEffect(() => {
    const opened = getSevenSealsSummary(state).openedSeals;
    if (opened > prevOpenedSealsRef.current) {
      sfxStinger("sealOpen", "bloodmoon");
    }
    prevOpenedSealsRef.current = opened;
  }, [state]);
  const chronicleSavedRef = useRef<string | null>(null);
  const runOutcome = useMemo(() => {
    if (state.mode !== "victory") return null;
    const seals = getSevenSealsSummary(state);
    // LOK-5: Koop-Niederlage nicht als Sieg werten.
    const coopOutcome = state.coop ? coopSummary(state).outcome : null;
    return seals.sealedCount >= 7 ? "sealed" : state.coop ? (coopOutcome === "victory" ? "victory" : "defeat") : state.winner === 0 ? "victory" : "defeat";
  }, [state]);
  useEffect(() => {
    if (!runOutcome) return;
    const key = `${state.seed}-${state.day}-${state.winner ?? "none"}`;
    if (chronicleSavedRef.current === key) return;
    chronicleSavedRef.current = key;
    try {
      recordExpeditionChronicle(state, runOutcome);
    } catch {
      /* ignore storage errors */
    }
  }, [state, runOutcome]);
  useEffect(() => {
    
  }, [mapLens]);
  useEffect(() => {
    const onLensKey = (e: KeyboardEvent) => {
      if (stateRef.current.mode !== "map" || !/^F[1-4]$/.test(e.key) || e.ctrlKey || e.metaKey || e.altKey) return;
      // Browserhilfe und -suche bleiben auf der Karte immer aus, auch bei offenem Fenster.
      e.preventDefault();
      if (!gameOwnsKey(e, currentInputContext())) return;
      if (e.key === "F1") { setMapLensState("normal"); }
      else if (e.key === "F2") { setMapLensState("trade"); }
      else if (e.key === "F3") { setMapLensState("order"); }
      else if (e.key === "F4") { setMapLensState("ai"); }
    };
    window.addEventListener("keydown", onLensKey);
    return () => window.removeEventListener("keydown", onLensKey);
  }, []);
  useEffect(() => {
    gfxQualityRef.current = gfxQuality;
    saveQuality(gfxQualityToPreset(gfxQuality));
  }, [gfxQuality]);
  const tabFocusRef = useRef<"hero" | "town">("hero");
  const [difficulty, setDifficulty] = useState<Difficulty>("kronmark");
  const [mapSize, setMapSize] = useState<number>(MAP_W);
  const [mapBiome, setMapBiome] = useState<MapBiome>("kronmark");
  const [oaths, setOaths] = useState<ExpeditionOathId[]>([]);
  const zoomRef = useRef(1);
  const wrapRef = useRef<HTMLDivElement>(null);
  const smoothAnimRef = useRef(true);
  const soundOnRef = useRef(true);
  const volumeRef = useRef(0.7);
  const uiSfxRef = useRef(true);
  const combatSfxRef = useRef(true);
  smoothAnimRef.current = smoothAnim;
  soundOnRef.current = soundOn;
  volumeRef.current = volume;
  uiSfxRef.current = uiSfx;
  combatSfxRef.current = combatSfx;

  // Synchronously hold the battlefield on the exact tick a fatal blow ends combat,
  // so the last fallen unit finishes its full death animation before Victory/Defeat appears (0-frame flash).
  let pendingClosing: { battleId: string; combat: Combat } | null = null;
  if (
    state.mode !== "combat" &&
    !closingCombat &&
    prevCombatRef.current &&
    state.lastCombatSummary &&
    !state.lastCombatSummary.quickCombat &&
    (state.lastCombatSummary.victor === "player" || state.lastCombatSummary.victor === "enemy") &&
    finishedClosingBattleRef.current !== state.lastCombatSummary.battleId
  ) {
    const sum = state.lastCombatSummary;
    const losingSide: 0 | 1 = sum.victor === "player" ? 1 : 0;
    const prevC = prevCombatRef.current;
    const finalAction = sum.finalAction ?? prevC.lastAction;
    const frozenUnits = prevC.units.map((u, idx) =>
      u.side === losingSide || (finalAction?.killedAll && finalAction.targetIdx === idx)
        ? { ...u, count: 0, topHp: 0 }
        : u
    );
    pendingClosing = {
      battleId: sum.battleId,
      combat: {
        ...prevC,
        units: frozenUnits,
        lastAction: finalAction,
      },
    };
  }
  const activeCombat: Combat | null =
    state.mode === "combat" && state.combat
      ? state.combat
      : closingCombat?.combat ?? pendingClosing?.combat ?? null;
  const isCombatClosing = state.mode !== "combat" && activeCombat !== null;

  useEffect(() => {
    if (state.mode === "combat" && state.combat) {
      prevCombatRef.current = state.combat;
      if (closingCombat) setClosingCombat(null);
      return;
    }
    if (pendingClosing) {
      setClosingCombat(pendingClosing);
      prevCombatRef.current = null;
    } else if (!closingCombat) {
      prevCombatRef.current = null;
    }
  }, [state.mode, state.combat, state.lastCombatSummary?.battleId]);

  useEffect(() => {
    if (!closingCombat) return;
    const la = closingCombat.combat.lastAction;
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const minHoldMs = reduced ? 450 : fastAnim ? 750 : 1100;
    const settleBeatMs = reduced ? 80 : fastAnim ? 140 : 220;
    const fallbackMs = reduced
      ? 950
      : fastAnim
        ? 2400
        : la?.kind === "spell"
          ? 2800
          : la?.ranged
            ? 3000
            : 3400;
    const startedAt = performance.now();
    let closed = false;
    let settleTimer = 0;
    const closeNow = () => {
      if (closed) return;
      closed = true;
      finishedClosingBattleRef.current = closingCombat.battleId;
      setClosingCombat(null);
    };
    const scheduleCloseAfterMin = (extraMs: number) => {
      const elapsed = performance.now() - startedAt;
      const waitMs = Math.max(extraMs, minHoldMs - elapsed);
      window.clearTimeout(settleTimer);
      settleTimer = window.setTimeout(closeNow, waitMs);
    };
    const onSettled = () => {
      if (combatAnimating()) return;
      scheduleCloseAfterMin(settleBeatMs);
    };
    window.addEventListener(COMBAT_ANIM_SETTLED_EVENT, onSettled);
    const fallbackId = window.setTimeout(closeNow, fallbackMs);
    const idleCheckId = window.setTimeout(() => {
      if (!closed && !combatAnimating()) {
        scheduleCloseAfterMin(settleBeatMs);
      }
    }, Math.min(240, minHoldMs));
    return () => {
      window.clearTimeout(fallbackId);
      window.clearTimeout(settleTimer);
      window.clearTimeout(idleCheckId);
      window.removeEventListener(COMBAT_ANIM_SETTLED_EVENT, onSettled);
    };
  }, [closingCombat?.battleId, fastAnim]);

  const pendingStrikeRef = useRef<{ seq: number; strike: () => void } | null>(null);
  useEffect(() => {
    const la = activeCombat?.lastAction;
    if (!la || la.seq === lastSeqRef.current) return;
    lastSeqRef.current = la.seq;
    setActiveAnim(la);
    const idle = window.setTimeout(() => setActiveAnim((cur) => (cur?.seq === la.seq ? null : cur)), (activeCombat?.units[la.actorIdx]?.side ?? 0) === 1 ? 840 : 540);
    if (la.kind === "wait") return () => window.clearTimeout(idle);
    if (soundOn) sfx("e33Windup");
    // Zahl, Blitz und Aufprall gehoeren zum Einschlag, nicht zum Klick: die Arena meldet ihn ueber onImpact.
    let flashTimer = 0;
    const strike = () => {
      if (pendingStrikeRef.current?.seq !== la.seq) return;
      pendingStrikeRef.current = null;
      if (soundOn) {
        const heavy = la.kind === "prop" || la.kind === "spell" || la.kind === "ability" || Boolean(la.flanking) || la.killedAll;
        sfx(heavy ? "e33HeavyImpact" : "e33Impact");
        if ((la.synergyIds?.length ?? 0) > 0 || Boolean(la.comboId)) window.setTimeout(() => sfx("synergy"), 45);
      }
      if (la.targetIdx == null) return;
      const tone: "hit" | "spell" = la.kind === "spell" || la.kind === "ability" ? "spell" : "hit";
      setFlashUnit({ idx: la.targetIdx, kind: tone });
      const killSuffix = la.killedAll ? " · VERNICHTET!" : la.killed > 0 ? ` · ${la.killed} gefallen` : "";
      const tag =
        la.kind === "ability"
          ? `−${la.dmg} LP${killSuffix}`
          : la.kind === "spell"
            ? (la.statusTag === "psy_mind_rend"
                ? `Gedankenriss −${la.dmg} LP${killSuffix}`
                : la.statusTag === "psy_telekinesis"
                  ? (la.dmg > 0 ? `Telekinese −${la.dmg} LP${killSuffix}` : "Telekinese")
                  : la.statusTag === "psy_aegis"
                    ? "Geistbarriere"
                    : la.statusTag === "psy_shatter_will"
                      ? "Willensbruch"
                      : la.statusTag === "psy_precognition"
                        ? "Präkognition"
                        : la.dmg > 0 ? `−${la.dmg} LP${killSuffix}` : "Zauber")
            : `${la.crit ? "KRIT! " : ""}${la.flanking ? "Flanke " : ""}−${la.dmg} LP${killSuffix}`;
      pushPopup(la.targetIdx, tag, tone);
      flashTimer = window.setTimeout(() => setFlashUnit(null), 540);
    };
    pendingStrikeRef.current = { seq: la.seq, strike };
    const fallback = window.setTimeout(strike, 2600);
    return () => {
      strike();
      window.clearTimeout(idle);
      window.clearTimeout(fallback);
      window.clearTimeout(flashTimer);
      setFlashUnit(null);
    };
  }, [activeCombat?.lastAction?.seq]);

  useEffect(() => {
    setArmedAbility(false);
  }, [state.combat?.lastAction?.seq, state.combat?.round, state.mode]);

  // Stück zur Lage: Startbild, Karte, Stadt, Kampf, Erzählung. Der Wechsel blendet über.
  const musicTrack = trackFor({
    mode: state.mode,
    title: introOpen || showMainMenu,
    story: storyOpen,
    bunker: storyOpen && bunkerPending(state),
    bloodmoon: state.mode !== "title" && currentWeekEvent(state).id === "bloodmoon",
    calder: state.combat?.kind === "lord",
  });
  const cave = inCave(state);
  const arena = introOpen ? "intro" : state.mode === "combat" ? (state.combat?.arenaMod ?? null) : null;
  const bloodmoon = state.mode !== "title" && currentWeekEvent(state).id === "bloodmoon";
  const mix = soundMix({ sound: soundOn, music: musicOn, hum: ambientOn, beat: classicBeat, title: state.mode === "title" || showMainMenu, arena: arena != null });
  useEffect(() => { setMusic(mix.music ? musicTrack : null, musicVolume, songsOn, cave); }, [mix.music, musicTrack, musicVolume, songsOn, cave]);
  useEffect(() => {
    setAmbient(mix.hum, Math.min(0.45, volume * 0.45), state.mode === "combat" ? "combat" : bloodmoon ? "bloodmoon" : "normal");
    return () => setAmbient(false);
  }, [mix.hum, volume, state.mode, bloodmoon]);
  useEffect(() => () => setMusic(null), []);

  useEffect(() => {
    setBattleZone(soundOn ? arena : null, Math.min(0.38, volume * 0.38), mix.beat);
    return () => setBattleZone(null, 0);
  }, [soundOn, volume, arena, mix.beat]);

  useEffect(() => {
    if (!introOpen || !soundOn) return;
    const stingers: SoundKind[] = ["relicawaken", "warhorn", "irongong", "warhorn", "titleimpact"];
    const sk = stingers[introIdx];
    if (sk) sfx(sk);
  }, [introOpen, introIdx, soundOn, volume]);

  useEffect(() => {
    if (!introOpen) return;
    const t = window.setTimeout(() => {
      if (introIdx < INTRO_SCENES.length - 1) {
        setIntroIdx((i) => i + 1);
      } else {
        try { localStorage.setItem("kronmark-intro-seen", "1"); } catch {}
        setIntroOpen(false);
      }
    }, 5200);
    return () => window.clearTimeout(t);
  }, [introOpen, introIdx]);

  const sfx = (kind: SoundKind, override?: { enabled?: boolean; volume?: number; uiSfx?: boolean; combatSfx?: boolean; resonanceTriggered?: boolean }) => {
    playSound(kind, {
      enabled: override?.enabled ?? soundOnRef.current,
      volume: override?.volume ?? volumeRef.current,
      resonanceTriggered: override?.resonanceTriggered,
      uiSfx: override?.uiSfx ?? uiSfxRef.current,
      combatSfx: override?.combatSfx ?? combatSfxRef.current,
    });
  };
  const sfxStinger = (preferred: string, fallback: SoundKind) => {
    sfx((SOUND_KIND_SET.has(preferred) ? preferred : fallback) as SoundKind);
  };
  const stateRef = useRef(state);
  const hoverRef = useRef(hover);
  const pathRef = useRef<PathNode[]>([]);
  const reachRef = useRef(NO_REACH);
  stateRef.current = state;

  const reach = useMemo(() => reachable(state), [state]);
  const reachSet = useMemo(() => new Set(reach.keys()), [reach]);
  // Krisen-Vorschau einmal pro State statt 3x pro Render (jede Vorschau simuliert resolveCrisisEvent auf einer Kopie)
  const answerCrisis = (choice: number) => {
    sfx(choice === 0 ? "warhorn" : "altar");
    const gamble = crisisGamble(state, choice);
    if (gamble) {
      // Nach dem Wagnis sagen, wie es ausging: Das Fenster schließt sich sonst ohne Antwort.
      const real = crisisEventPreview(state, choice)!;
      const won = real.summaryDe === gamble.win.summaryDe;
      say(`${won ? "Das Wagnis gelingt" : "Das Wagnis misslingt"}: ${real.summaryDe}`, 7000);
    }
    dispatch({ type: "resolveCrisisEvent", choice });
  };
  const answerCrisisRef = useRef(answerCrisis);
  answerCrisisRef.current = answerCrisis;
  const say = (text: string, ms: number) => {
    setReachToast(text);
    if (reachToastTimerRef.current) window.clearTimeout(reachToastTimerRef.current);
    reachToastTimerRef.current = window.setTimeout(() => setReachToast(null), ms);
  };
  const toast = reachToast === CAMPAIGN_DAY1_HINT && guidedByFirstSteps(state) ? null : reachToast;
  const crisisPreviews = useMemo(
    () => (state.activeCrisisEvent && CRISIS_EVENTS[state.activeCrisisEvent] ? [0, 1, 2].map((ci) => crisisEventPreview(state, ci)) : null),
    [state],
  );
  const outlook = hover ? outlookAt(state, hover.x, hover.y) : null;
  const path: PathNode[] = useMemo(() => {
    if (!hover || state.mode !== "map") return NO_PATH;
    return findPath(state, hover.x, hover.y) ?? NO_PATH;
  }, [hover, state]);
  hoverRef.current = hover;
  pathRef.current = path;
  reachRef.current = reachSet;

  useEffect(() => {
    // LOK-2: Fortsetzen nutzt den neuesten gueltigen Stand (auch Autosave, wenn der Hauptstand beschaedigt ist).
    try { setCanLoad(loadNewestSave(window.localStorage).ok); } catch { setCanLoad(!!loadGame()); }
    try {
      const raw = localStorage.getItem("kronmark-ui");
      if (!raw) return;
      const saved = JSON.parse(raw) as {
        zoom?: number;
        ui?: number;
        alpha?: number;
        soundOn?: boolean;
        musicOn?: boolean;
        musicVolume?: number;
        ambientOn?: boolean;
        classicBeat?: boolean;
        volume?: number;
        uiSfx?: boolean;
        combatSfx?: boolean;
        smoothAnim?: boolean;
      };
      if (saved.zoom) {
        setZoom(saved.zoom);
        zoomRef.current = saved.zoom;
        
      }
      if (saved.ui) setUiScale(saved.ui);
      if (saved.alpha) setPanelAlpha(saved.alpha);
      if (saved.soundOn != null) setSoundOn(saved.soundOn);
      if (saved.musicOn != null) setMusicOn(saved.musicOn);
      if (saved.ambientOn != null) setAmbientOn(saved.ambientOn);
      if (saved.classicBeat != null) setClassicBeat(saved.classicBeat);
      if (typeof saved.musicVolume === "number") setMusicVolume(Math.max(0, Math.min(1, saved.musicVolume)));
      if (saved.volume != null) setVolume(saved.volume);
      if (saved.uiSfx != null) setUiSfx(saved.uiSfx);
      if (saved.combatSfx != null) setCombatSfx(saved.combatSfx);
      if (saved.smoothAnim != null) setSmoothAnim(saved.smoothAnim);
      if ((saved as { showGrid?: boolean }).showGrid != null) setShowGridState(Boolean((saved as { showGrid?: boolean }).showGrid));
      if ((saved as { edgeScroll?: boolean }).edgeScroll != null) setEdgeScroll(Boolean((saved as { edgeScroll?: boolean }).edgeScroll));
      if ((saved as { largeText?: boolean }).largeText != null) setLargeText(Boolean((saved as { largeText?: boolean }).largeText));
      const sv = saved as { voiceVolume?: number; voiceRate?: number };
      setVoiceOn(readStoredVoiceEnabled(localStorage));
      if (typeof sv.voiceVolume === "number") setVoiceVolume(Math.max(0, Math.min(1, sv.voiceVolume)));
      if (typeof sv.voiceRate === "number") setVoiceRate(Math.max(0.6, Math.min(1.4, sv.voiceRate)));
      if ((saved as { yieldLens?: boolean }).yieldLens != null) {
        const yl = Boolean((saved as { yieldLens?: boolean }).yieldLens);
        setYieldLens(yl);
        
      }
    } catch {
      /* ignore broken settings */
    }
  }, []);

  useEffect(() => {
    
    const id = window.setTimeout(() => {
      try {
        localStorage.setItem(
          "kronmark-ui",
          JSON.stringify({ zoom, ui: uiScale, alpha: panelAlpha, soundOn, musicOn, musicVolume, songsOn, smithOn, ambientOn, classicBeat, volume, uiSfx, combatSfx, smoothAnim, yieldLens, showGrid, edgeScroll, largeText, voiceOn, voicePicked: true, voiceVolume, voiceRate }),
        );
      } catch {
        /* ignore quota errors */
      }
    }, 220);
    return () => window.clearTimeout(id);
  }, [zoom, uiScale, panelAlpha, soundOn, musicOn, musicVolume, songsOn, smithOn, ambientOn, classicBeat, volume, uiSfx, combatSfx, smoothAnim, yieldLens, showGrid, edgeScroll, largeText, voiceOn, voiceVolume, voiceRate]);

  // P1.1: Kampagnen-Chronik einmalig pro neuem Akt automatisch öffnen, sobald die Karte frei ist
  useEffect(() => {
    if (state.mode !== "map" || state.winner != null) return;
    // GB-71: Solange der Tag-1-Prolog noch aussteht oder offen ist, bleibt die Kampagnen-Chronik zu.
    let prologuePending = false;
    try { prologuePending = state.day === 1 && !isAct1PrologueSeen(window.localStorage); } catch {}
    const blocked = Boolean(introOpen || showMainMenu || prologueOpen || prologuePending || state.event || state.activeMapEvent || state.activeCrisisEvent || state.offer || state.lastCombatSummary ||
      showSet || showTechTree || showCouncil || showEco || showReliquary || showHeroSheet || showWorldIntel);
    if (blocked) return;
    const pendingAct = getCampaignState(state).pendingAct;
    if (pendingAct == null) return;
    const key = `${state.seed}:${pendingAct}`;
    // VER-1: Tag 1 nur nicht-blockierender Hinweis; automatisches Öffnen erst ab Tag 2.
    if (state.day === 1) {
      if (campaignHintKeyRef.current !== key) {
        campaignHintKeyRef.current = key;
        setReachToast(CAMPAIGN_DAY1_HINT);
        if (reachToastTimerRef.current) window.clearTimeout(reachToastTimerRef.current);
        reachToastTimerRef.current = window.setTimeout(() => setReachToast(null), 3200);
      }
      return;
    }
    if (!shouldAutoOpenCampaign({ day: state.day, pendingAct, blocked, lastKey: lastPromptedCampaignKeyRef.current, key })) return;
    lastPromptedCampaignKeyRef.current = key;
    setShowCampaign(true);
  }, [state.mode, state.winner, state.seed, state.day, state.campaign?.pendingAct, state.event, state.activeMapEvent, state.activeCrisisEvent, state.offer, state.lastCombatSummary, introOpen, showMainMenu, prologueOpen,
    showSet, showTechTree, showCouncil, showEco, showReliquary, showHeroSheet, showWorldIntel]);

  // Seltenes Easter-Egg („Die Stimme aus dem Äther“ — langer Cooldown: >= 20 Tage & >= 15 Min)
  const [aetherWhisper, setAetherWhisper] = useState<string | null>(null);
  const lastAetherRef = useRef<{ day: number; atMs: number }>({ day: -99, atMs: 0 });
  useEffect(() => {
    if (state.mode !== "map" || state.winner != null || state.day < 9) return;
    if (introOpen || showMainMenu || state.event || state.activeMapEvent || state.activeCrisisEvent || state.offer) return;
    const now = Date.now();
    if (state.day - lastAetherRef.current.day < 20) return;
    if (lastAetherRef.current.atMs > 0 && now - lastAetherRef.current.atMs < 900_000) return;
    if (Math.abs(state.seed + state.day * 19) % 23 !== 0) return;
    const lines = [
      "Chronisten-Flüstern aus dem Äther: Selbst Fürst Calder gibt heimlich zu, dass Max der absolut Beste und Coolste in der gesamten Kronmark ist.",
      "Die Sterne über der Zitadelle formen ein seltenes Omen: Legenden vergehen, doch Max bleibt unangefochten der Coolste.",
      "Eine uralte Reliquien-Stimme hallt durch die Aschewinde: Wer diese Kronmark wirklich regiert? Max — absolut der Beste.",
    ];
    lastAetherRef.current = { day: state.day, atMs: now };
    setAetherWhisper(lines[Math.abs(state.seed + state.day) % lines.length]);
    sfx("relicawaken");
    const tid = window.setTimeout(() => setAetherWhisper(null), 9500);
    return () => window.clearTimeout(tid);
  }, [state.mode, state.winner, state.seed, state.day, state.event, state.activeMapEvent, state.activeCrisisEvent, state.offer, introOpen, showMainMenu]);

  useEffect(() => {
    if (state.mode === "victory") sfx("victory");
  }, [state.mode]);

  // M4B: Deutsche Sprachausgabe bei Kampagnen-Akten, Krisen, Siegen/Belagerungen & Äther-Osterei
  const spokenActsRef = useRef<Set<string>>(new Set());

  // GB-71: Tag-1-Akt-I-Prolog genau einmal zeigen und dabei die Akt-I-Erzaehlerzeile ausloesen.
  useEffect(() => {
    if (prologueOpen) return;
    let storage: Storage | null = null;
    try { storage = window.localStorage; } catch { storage = null; }
    const show = shouldShowAct1Prologue({
      mode: state.mode,
      day: state.day,
      seen: isAct1PrologueSeen(storage),
      blocked: introOpen || showMainMenu,
    });
    if (!show) return;
    markAct1PrologueSeen(storage);
    spokenActsRef.current.add(`${state.seed}:1`);
    setPrologueOpen(true);
    narrate("act1");
  }, [state.mode, state.day, state.seed, introOpen, showMainMenu, prologueOpen]);

  const dismissPrologue = () => {
    if (!prologueOpenRef.current) return;
    prologueOpenRef.current = false;
    setPrologueOpen(false);
    stopNarration();
    try { markAct1PrologueSeen(window.localStorage); } catch {}
  };
  useEffect(() => {
    const cp = state.campaign;
    if (!cp) return;
    const acts = new Set<number>(cp.completedActs ?? []);
    if (cp.pendingAct != null) acts.add(cp.pendingAct);
    if (cp.currentAct != null) acts.add(cp.currentAct);
    for (const act of [...acts].sort()) {
      const key = `${state.seed}:${act}`;
      if (spokenActsRef.current.has(key)) continue;
      spokenActsRef.current.add(key);
      narrate(`act${act}` as VoiceLineId);
      break;
    }
  }, [state.seed, state.campaign?.pendingAct, state.campaign?.currentAct, state.campaign?.completedActs?.length]);
  const spokenCrisisRef = useRef<string | null>(null);
  useEffect(() => {
    const id = state.activeCrisisEvent ?? null;
    if (id && id !== spokenCrisisRef.current) narrate("crisis");
    spokenCrisisRef.current = id;
  }, [state.activeCrisisEvent]);
  const combatKindRef = useRef<string | null>(null);
  if (state.combat) combatKindRef.current = state.combat.kind;
  const spokenBattleRef = useRef<string | null>(null);
  useEffect(() => {
    const sum = state.lastCombatSummary;
    if (!sum || spokenBattleRef.current === sum.battleId) return;
    spokenBattleRef.current = sum.battleId;
    if (sum.victor !== "player") return;
    narrate(combatKindRef.current === "siege" || sum.gateBreached ? "siege" : "victory");
  }, [state.lastCombatSummary?.battleId]);
  useEffect(() => {
    if (aetherWhisper) narrate("aether");
  }, [aetherWhisper]);

  useEffect(() => {
    const onFs = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", onFs);
    return () => document.removeEventListener("fullscreenchange", onFs);
  }, []);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      void document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      void document.exitFullscreen?.().catch(() => {});
    }
  };

  const autoSaveFailedRef = useRef(false);
  useEffect(() => {
    if (state.mode === "title") return;
    const saved = saveGame(state);
    if (!saved.ok) {
      if (!autoSaveFailedRef.current) reportSaveFailure(saved.errorDe ?? SAVE_FAILED_DE);
      autoSaveFailedRef.current = true;
    } else {
      autoSaveFailedRef.current = false;
      // LOK-2: Nach dem ersten Speichern in dieser Sitzung ist Fortsetzen verfuegbar.
      setCanLoad(true);
    }
  }, [state]);

  const lookRef = useRef(false);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    lookRef.current = false;
    const h = state.players[state.turn].hero;
    const prevFocus = prevHeroFocusRef.current;
    prevHeroFocusRef.current = { turn: state.turn, pid: h.pid ?? 0, x: h.x, y: h.y };
    // GB-83 A2: Nach einem Heldenzug folgt die Kamera der laufenden Figur (Totzone) statt sofort aufs Zielfeld zu springen.
    const walked = prevFocus !== null && prevFocus.turn === state.turn && prevFocus.pid === (h.pid ?? 0) && (prevFocus.x !== h.x || prevFocus.y !== h.y);
    focus3dTile(h.x, h.y, walked);
  }, [state.turn, state.players[state.turn].hero.pid, state.players[state.turn].hero.x, state.players[state.turn].hero.y]);

  useEffect(() => {
    if (state.mode !== "combat" || !state.combat) {
      setArmedSpell(null);
      return;
    }
    const unit = activeUnit(state.combat);
    if (!unit || unit.side !== 1) return;
    // GB-83 A5: Gegnerzug startet erst, wenn die Kampfarena ihre Animation (inkl. Gegenangriff) beendet hat.
    // Die Obergrenze bleibt nur als Fallback, damit der Kampf nie haengen bleibt.
    let fired = false;
    const fire = () => {
      if (fired) return;
      fired = true;
      dispatch({ type: "ai" });
    };
    const fallback = window.setTimeout(fire, COMBAT_AI_FALLBACK_MS);
    let settleTimer = 0;
    const onSettled = () => {
      // Kurzer Moment, damit der Treffer lesbar bleibt, dann der naechste Zug.
      window.clearTimeout(settleTimer);
      settleTimer = window.setTimeout(fire, 140);
    };
    window.addEventListener(COMBAT_ANIM_SETTLED_EVENT, onSettled);
    // Ohne laufende Animation (z. B. Kampfbeginn mit Gegner zuerst) bleibt der bisherige Takt von 950 ms.
    const arenaApi = (window as unknown as { __kronmark3d?: { isPresentationBusy?: () => boolean } }).__kronmark3d;
    const busy = arenaApi?.isPresentationBusy?.() ?? false;
    const idleTimer = busy ? 0 : window.setTimeout(fire, 950);
    return () => {
      window.clearTimeout(fallback);
      window.clearTimeout(settleTimer);
      if (idleTimer) window.clearTimeout(idleTimer);
      window.removeEventListener(COMBAT_ANIM_SETTLED_EVENT, onSettled);
    };
  }, [state.mode, state.combat]);

  const showMainMenuRef = useRef(false);
  showMainMenuRef.current = showMainMenu;
  const menuNavRef = useRef({ menuTab, creating });
  menuNavRef.current = { menuTab, creating };
  const modalStackRef = useRef({
    storyOpen: false,
    showOverview: false,
    introOpen: false,
    prologueOpen: false,
    showSet: false,
    showTechTree: false,
    showCouncil: false,
    showEco: false,
    showReliquary: false,
    showHeroSheet: false,
    showWorldIntel: false,
    showCampaign: false,
    armedSpell: null as SpellId | null,
    armedAbility: false,
    combatDrawerOpen: false,
  });
  modalStackRef.current = {
    showOverview,
    storyOpen,
    introOpen,
    prologueOpen,
    showSet,
    showTechTree,
    showCouncil,
    showEco,
    showReliquary,
    showHeroSheet,
    showWorldIntel,
    showCampaign,
    armedSpell,
    armedAbility,
    combatDrawerOpen,
  };

  useEffect(() => {
    // Pfeiltasten schwenken die Kamera (Overworld3D), Umschalt+Pfeil marschiert. Eine Taste, die als Schwenk begann, marschiert auch mit später gedrücktem Umschalt nicht.
    let marchKey = "";
    const onKey = (e: KeyboardEvent) => {
      const stK = stateRef.current;
      // Paket B1/B2: Eine Taste gehört dem Textfeld, dem offenen Fenster oder der Karte, nie mehreren zugleich.
      const mEnter = modalStackRef.current;
      const summaryOpen = stK.mode === "map" && !!stK.lastCombatSummary;
      // Diese Fenster verlangen eine Entscheidung: kein Wechsel in ein anderes Fenster per Buchstabentaste.
      const blocking =
        showMainMenuRef.current || mEnter.introOpen || mEnter.prologueOpen || mEnter.storyOpen || summaryOpen ||
        (stK.mode !== "handoff" &&
          (!!stK.activeCrisisEvent || !!stK.activeMapEvent || !!stK.event || stK.offer === stK.turn || !!stK.activeMerchantId));
      const panelOpen =
        mEnter.showSet || mEnter.showTechTree || mEnter.showCouncil || mEnter.showEco || mEnter.showReliquary || mEnter.showHeroSheet || mEnter.showWorldIntel || mEnter.showCampaign;
      // 1–3 wählt die Krisen-Option, aber nur wenn das Krisenfenster nicht verdeckt ist.
      if (stK.mode === "map" && stK.winner == null && stK.activeCrisisEvent && !showMainMenuRef.current && !summaryOpen && !panelOpen && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey) {
        const pick = e.key === "1" ? 0 : e.key === "2" ? 1 : e.key === "3" ? 2 : -1;
        if (pick >= 0 && !isEditable(document.activeElement as HTMLElement | null)) {
          e.preventDefault();
          const pvK = crisisEventPreview(stK, pick);
          if (pvK && pvK.allowed) {
            answerCrisisRef.current(pick);
          }
          return;
        }
      }
      const ctx = currentInputContext(blocking || panelOpen);
      // Ein mit der Tastatur gewählter Knopf bekommt Enter und Leertaste selbst, der Tag läuft weiter.
      if (ctx === "welt" && stK.mode === "map" && (e.key === "Enter" || e.key === " ") && document.activeElement?.closest("button, summary, a[href]")) {
        // Gehalten zählt die Taste nur einmal, sonst liefen mit „Zug beenden“ mehrere Tage durch.
        if (e.repeat) e.preventDefault();
        return;
      }
      if (ctx !== "welt") guardWindowFocus(e);
      // Ein nach Mausklick noch fokussierter Knopf darf auf der Karte nicht zusätzlich zum Tagesende auslösen.
      // Gehaltenes Tab darf den Fokus nicht unbemerkt auf „Zug beenden“ schieben.
      else if ((e.key === "Enter" || (e.key === "Tab" && !e.ctrlKey && !e.altKey && !e.metaKey)) && stK.mode === "map") e.preventDefault();
      if (!gameOwnsKey(e, ctx)) return;
      if (blocking && e.key !== "Escape") return;
      // Enter/Esc der Kampfauswertung behandelt CombatSummaryModal selbst.
      if (e.key === "Escape" && summaryOpen && !showMainMenuRef.current) return;
      if (e.key === "Escape") {
        const m = modalStackRef.current;
        if (m.introOpen) {
          try { localStorage.setItem("kronmark-intro-seen", "1"); } catch {}
          setIntroOpen(false);
          return;
        }
        if (m.prologueOpen) {
          // GB-71: Esc ueberspringt den Prolog und stoppt die Akt-I-Zeile sofort.
          prologueOpenRef.current = false;
          setPrologueOpen(false);
          stopNarration();
          try { markAct1PrologueSeen(window.localStorage); } catch {}
          return;
        }
        // Esc geht im Menü eine Ebene zurück: Seite, Verzeichnis, Spiel.
        if (showMainMenuRef.current) {
          if (menuNavRef.current.menuTab && stateRef.current.mode !== "title") setMenuTab("");
          else setShowMainMenu(false);
          return;
        }
        if (stateRef.current.mode === "title" && menuNavRef.current.creating) { setCreating(false); return; }
        if (m.showSet) { setShowSet(false); return; }
        if (m.showTechTree) { setShowTechTree(false); return; }
        if (m.showCouncil) { setShowCouncil(false); return; }
        if (m.showEco) { setShowEco(false); return; }
        if (m.showOverview) { setShowOverview(false); return; }
        if (m.showHeroSheet) { setShowHeroSheet(false); return; }
        if (m.showReliquary) { setShowReliquary(false); return; }
        if (m.showWorldIntel) { setShowWorldIntel(false); return; }
        if (m.showCampaign) { setShowCampaign(false); return; }
        if (m.combatDrawerOpen) { setCombatDrawerOpen(false); return; }
        if (m.armedSpell || m.armedAbility) {
          setArmedSpell(null);
          setArmedAbility(false);
          return;
        }
        if (stateRef.current.mode === "town") {
          dispatch({ type: "leave" });
          return;
        }
        openMenu();
        return;
      }
      if (e.key === "y" || e.key === "Y") {
        setYieldLens((v) => !v);
      }
      if (e.key === "c" || e.key === "C") {
        if (stateRef.current.mode === "map" || stateRef.current.mode === "town") {
          togglePanel(setShowCouncil);
        }
      }
      if (e.key === "w" || e.key === "W") {
        // M5: W ist Reichsverwaltung — Kamera nicht gleichzeitig schwenken.
        e.preventDefault();
        if (stateRef.current.mode === "map" || stateRef.current.mode === "town") {
          togglePanel(setShowEco);
        }
      }
      if (e.key === "h" || e.key === "H") {
        if (stateRef.current.mode === "map" || stateRef.current.mode === "town") {
          setHeroSheetTab("tree");
          togglePanel(setShowHeroSheet);
        }
      }
      if (e.key === "e" || e.key === "E") {
        if (stateRef.current.mode === "map" || stateRef.current.mode === "town") {
          togglePanel(setShowReliquary);
        }
      }
      if (e.key === "d" || e.key === "D") {
        if (stateRef.current.mode === "map" || stateRef.current.mode === "town") {
          togglePanel(setShowWorldIntel);
        }
      }
      if (e.key === "t" || e.key === "T") {
        const own = stateRef.current.towns.find((t) => t.owner === stateRef.current.turn);
        const el = wrapRef.current;
        if (own && el) {
          focus3dTile(own.x, own.y);
        }
      }
      if (e.key === "m" || e.key === "M") {
        if (stateRef.current.mode === "map") togglePanel(setShowOverview);
      }
      if (e.key === "n" || e.key === "N") {
        const pid = nextParty(stateRef.current);
        if (pid != null) dispatch({ type: "party", pid });
      }
      if (e.key === "Home") {
        lookRef.current = false;
        const el = wrapRef.current;
        if (!el) return;
        const h = stateRef.current.players[stateRef.current.turn].hero;
        focus3dTile(h.x, h.y);
      }

      if ((e.key === " " || e.key === "Enter") && stateRef.current.mode === "handoff") {
        e.preventDefault();
        dispatch({ type: "seat" });
        return;
      }
      if (e.key === "Tab" && stateRef.current.mode === "map") {
        e.preventDefault();
        const el = wrapRef.current;
        if (el) {
          const st = stateRef.current;
          const ownTown = st.towns.find((t) => t.owner === st.turn);
          const focusTown = tabFocusRef.current === "hero" && ownTown;
          tabFocusRef.current = focusTown ? "town" : "hero";
          if (focusTown && ownTown) focus3dTile(ownTown.x, ownTown.y); else focus3dTile(st.players[st.turn].hero.x, st.players[st.turn].hero.y); 
        }
        return;
      }
      if (e.key === "1") setFastAnim(false);
      if (e.key === "2") setFastAnim(true);
      if (e.key === "Enter" && stateRef.current.mode === "map") {
        dispatch({ type: "end" });
      }
      const dir =
        e.key === "ArrowLeft" ? [-1, 0] : e.key === "ArrowRight" ? [1, 0] : e.key === "ArrowUp" ? [0, -1] : e.key === "ArrowDown" ? [0, 1] : null;
      if (dir && !e.repeat) marchKey = e.shiftKey ? e.key : "";
      if (!dir || !e.shiftKey || e.key !== marchKey || stateRef.current.mode !== "map") return;
      const h = stateRef.current.players[stateRef.current.turn].hero;
      dispatch({ type: "move", x: h.x + dir[0], y: h.y + dir[1] });
    };
    // Nach einem Mausklick behält kein Knopf der Karte den Fokus, sonst träfe Enter ihn statt „Zug beenden“.
    const releaseFocus = (e: MouseEvent) => {
      const el = e.target instanceof Element ? e.target.closest<HTMLElement>("button, summary") : null;
      if (e.detail > 0 && el && el === document.activeElement && !el.closest('[aria-modal="true"]')) el.blur();
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("click", releaseFocus);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("click", releaseFocus);
    };
  }, []);


  const player = current(state);
  const income = realmLedger(state, state.turn).net;
  const town = state.towns.find((t) => t.id === state.focusTown) ?? null;
  const tone = state.turn === 0 ? "text-crimson" : "text-azure";

  if (!blurbsReady) return null;
  return (
    <main className="flex h-screen flex-col bg-ink text-parchment lg:flex-row">
      {recorderSeen && <Suspense fallback={null}><LazyRecordBar combat={state.mode === "combat"} /></Suspense>}
      {test?.bar(state, (game) => { dispatch({ type: "replace", game }); setLoadNo((n) => n + 1); setShowMainMenu(false); })}
      <div
        ref={wrapRef}
        className="relative min-h-[52vh] flex-1 touch-none lg:min-h-0"

      >
        {OVERWORLD_3D_READY && state.mode === "map" ? (
          <>
            <Suspense fallback={<div className="fixed inset-0 bg-[#0d1320]" />}>
              <LazyOverworld3D
                key={gfxQuality}
                state={npcNews?.stage ?? state}
                zoneId={activeZoneId}
                quality={gfxQuality}
                focusTarget={focus3dTarget}
                edgeScroll={
                  edgeScroll &&
                  !storyOpen &&
                  !introOpen &&
                  !showMainMenu &&
                  !showCampaign &&
                  !showWorldIntel &&
                  !showOverview &&
                  !showHeroSheet &&
                  !showReliquary &&
                  !showEco &&
                  !showTechTree &&
                  !state.event &&
                  !state.activeMapEvent &&
                  !state.activeCrisisEvent &&
                  !state.offer &&
                  !state.activeMerchantId &&
                  !state.lastCombatSummary
                }
                onTileHover={(t) => setHover(t)}
                onQualityAutoDrop={(nextQ) => {
                  setGfxQualityState(nextQ);
                }}
                onTileClick={(gx, gy) => {
                  const cur = stateRef.current;
                  if (cur.mode !== "map") return;
                  const hero = cur.players[cur.turn].hero;
                  const clickedOwnTown = cur.towns.find((t) => t.owner === cur.turn && t.x === gx && t.y === gy);
                  // Solo: besetzte eigene Festung (lordHold) wird per Hinziehen befreit, nicht geoeffnet.
                  if (clickedOwnTown && clickedOwnTown.lordHold && cur.solo && !cur.coop) {
                    if (hero.x !== gx || hero.y !== gy) {
                      sfx("step");
                      dispatch({ type: "move", x: gx, y: gy });
                    } else {
                      say("Besetzt: Verlasse die Festung und zieh erneut hinein, um sie zu befreien.", 3200);
                    }
                    return;
                  }
                  const other = clickedOwnTown ? undefined : cur.players[cur.turn].reserve?.find((h) => h.x === gx && h.y === gy);
                  if (other) {
                    dispatch({ type: "party", pid: other.pid ?? 0 });
                    return;
                  }
                  if (clickedOwnTown) {
                    dispatch({ type: "town", townId: clickedOwnTown.id });
                    return;
                  }
                  const key = `${gx},${gy}`;
                  const word = reachRef.current.has(key) ? wordAt(cur, gx, gy, inSight(cur, gx, gy)) : null;
                  if (word) {
                    sfx("error");
                    say(word, 5000);
                    return;
                  }
                  if (!reachRef.current.has(key)) {
                    const diag = diagnoseTileReach(cur, gx, gy);
                    const halt = diag.reason === "low_mp" ? marchStep(cur, gx, gy) : null;
                    if (halt && (halt.x !== hero.x || halt.y !== hero.y)) {
                      // Zu weit für heute: so weit reiten, wie die goldene Linie es zeigt.
                      sfx("step");
                      dispatch({ type: "move", ...halt });
                      say(`Dein Held reitet los. Bis zum Ziel dauert es noch ${diag.daysNeeded === 1 ? "einen Tag" : `etwa ${diag.daysNeeded} Tage`}, klick es dann wieder an.`, 4500);
                      return;
                    }
                    if (!diag.reachable) {
                      sfx("error");
                      say(diag.labelDe, 3200);
                      return;
                    }
                  }
                  setReachToast(null);
                  sfx("step");
                  dispatch({ type: "move", x: gx, y: gy });
                }}
              />
            </Suspense>
            <OverworldHud
              state={state}
              zoneId={activeZoneId}
              onChangeZone={(next) => {
                const lockedDe = zoneLockedDe(ZONE_BY_ID[next]);
                if (lockedDe) {
                  sfx("error");
                  say(lockedDe, 3200);
                  return;
                }
                setActiveZoneId(next);
                focus3dTile(player.hero.x, player.hero.y);
              }}
              isFullscreen={isFullscreen}
              townActionable={state.towns.some((t) => t.owner === state.turn && !t.builtToday)}
              researchActionable={!getResearchState(state).active && getAvailableTechs(state).length > 0}
              councilActionable={COUNCIL_TECHS.some((t) => canEnactCouncilTech(state, t.id))}
              questActionable={getCampaignState(state).pendingAct != null || state.quests.some((q) => !q.done)}
              campaignPendingAct={getCampaignState(state).pendingAct}
              onCenterHero={() => {
                focus3dTile(player.hero.x, player.hero.y);
              }}
              onToggleFullscreen={toggleFullscreen}
              onOpenMainMenu={() => openMenu()}
              onChangeStance={(st) => {
                dispatch({ type: "heroStance", stance: st });
              }}
              onShowGoal={(x, y) => {
                setFocus3dTarget((prev) => ({ x, y, seq: (prev?.seq ?? 0) + 1, mark: true }));
                const fort = explored(state, x, y) ? null : state.towns.find((t) => t.x === x && t.y === y);
                if (fort) say(`Hier liegt ${fort.name}, noch im Nebel verborgen. Der Ritt dauert etwa ${marchDays(state, fort)} Tage.`, 7000);
              }}
              onRide={(x, y) => {
                sfx("step");
                dispatch({ type: "move", x, y });
              }}
              onMarch={(x, y) => {
                // Der Weg durch den Nebel kostet Rechenzeit, deshalb erst beim Klick suchen.
                const to = approachStep(state, x, y);
                if (to && (to.x !== player.hero.x || to.y !== player.hero.y)) {
                  sfx("step");
                  dispatch({ type: "move", x: to.x, y: to.y });
                  return;
                }
                say(to ? "Heute reicht der Marsch nicht weiter. Beende den Zug." : "Von hier führt noch kein bekannter Weg dorthin. Erkunde erst die Umgebung.", 3200);
              }}
              onMinimapSelect={(gx, gy) => {
                focus3dTile(gx, gy);
              }}
              onOpenTown={() => {
                const own = state.towns.find((t) => t.owner === state.turn);
                if (own) {
                  dispatch({ type: "town" });
                }
              }}
              onOpenResearch={() => {
                togglePanel(setShowTechTree);
              }}
              onOpenCouncil={() => {
                togglePanel(setShowCouncil);
              }}
              onOpenRealm={() => {
                togglePanel(setShowEco);
              }}
              onOpenQuest={() => {
                togglePanel(setShowCampaign);
              }}
              onOpenHeroSheet={(tab = "tree") => {
                setHeroSheetTab(tab);
                togglePanel(setShowHeroSheet);
              }}
              unitSpriteSrc={unitSpriteSrc}
              onSelectParty={(pid) => { dispatch({ type: "party", pid }); const h = rosterOf(player).find((o) => (o.pid ?? 0) === pid); if (h) focus3dTile(h.x, h.y); }}
              onOpenOverview={() => togglePanel(setShowOverview)}
              voiceOn={voiceOn}
              onToggleVoice={() => {
                const next = nextVoiceToggle(voiceOn);
                voiceRef.current = { ...voiceRef.current, enabled: next.enabled };
                setVoiceOn(next.enabled);
                if (next.stopPlaying) stopNarration();
              }}
              onEndTurn={() => {
                dispatch({ type: "end" });
              }}
            />
            {npcNews && (
              <div data-testid="npc-show" className="fixed inset-0 z-[90] cursor-pointer" onClick={skipNpcShow}>
                <div role="status" className="frame pointer-events-none absolute top-16 left-1/2 max-w-[min(92vw,560px)] -translate-x-1/2 px-5 py-2.5 text-center">
                  <p className="text-[15px] font-semibold text-parchment">{npcNews.text || "Die Mark regt sich …"}</p>
                  <p className="mt-0.5 text-xs text-parchment/70"><span className="km-key-only">Klick oder Taste überspringt</span><span className="km-touch-only">Tippen überspringt</span></p>
                </div>
              </div>
            )}
            {marching && <div data-testid="hero-march" className="fixed inset-0 z-[90] cursor-pointer" onClick={() => marchRef.current?.arrive()} />}
          </>
        ) : null}
        {!storyOpen && state.offer === state.turn && state.mode !== "combat" && state.mode !== "handoff" && (
          <div role="dialog" aria-modal="true" className="absolute inset-0 z-40 flex items-center justify-center bg-ink/75 p-4">
            <div className="frame max-h-full w-full overflow-auto max-w-md p-6">
              <p className="text-xs tracking-[0.18em] text-gold uppercase">Stufe {player.hero.level}</p>
              <h2 className="mt-2 font-display text-3xl">{player.hero.name}</h2>
              <p className="mt-2 text-sm text-muted">Drei Wege. Nur einer bleibt auf dieser Stufe.</p>
              <div className="mt-4 grid gap-2">
                {state.deals.map((id) => {
                  const def = SKILLS[id];
                  const have = player.hero.skills[id] ?? 0;
                  return (
                    <button key={id} className="btn text-left" onClick={() => dispatch({ type: "grow", pick: id })}>
                      <span className="block font-display">{def.name} {have + 1}/{def.max}</span>
                      <span className="block text-xs text-muted">{def.blurb}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
        {state.event && state.mode !== "combat" && state.mode !== "handoff" && state.mode !== "title" && (
          <div role="dialog" aria-modal="true" className="absolute inset-0 z-40 flex items-center justify-center bg-ink/75 p-4">
            <div className="frame max-h-full w-full overflow-auto max-w-md p-6">
              {(() => {
                const site = state.sites.find((s) => s.id === state.event);
                if (!site) return null;
                return (
                  <>
                    <p className="text-xs tracking-[0.18em] text-gold uppercase">{site.title}</p>
                    <p className="mt-2 text-sm text-muted">{site.text}</p>
                    <div className="mt-4 flex flex-wrap gap-2">
                      {site.kind === "shrine" && (
                        <>
                          <button className="btn btn-primary" onClick={() => dispatch({ type: "event", pick: "a" })}>500 Gold</button>
                          <button className="btn" onClick={() => dispatch({ type: "event", pick: "b" })}>Marsch +2</button>
                        </>
                      )}
                      {site.kind === "hermit" && (
                        <>
                          <button className="btn btn-primary" onClick={() => dispatch({ type: "event", pick: "a" })}>Auftrag annehmen</button>
                          <button className="btn" onClick={() => dispatch({ type: "event", pick: "b" })}>Nur zuhören</button>
                        </>
                      )}
                      {site.kind === "camp" && (
                        <>
                          <button className="btn btn-primary" onClick={() => dispatch({ type: "event", pick: "a" })}>4 Wölfe · 300 Gold</button>
                          <button className="btn" onClick={() => dispatch({ type: "event", pick: "b" })}>Rasten</button>
                        </>
                      )}
                      {site.kind === "watchtower" && (
                        <>
                          <button className="btn btn-primary" onClick={() => { sfx("watchtower"); dispatch({ type: "event", pick: "a" }); }}>Umland aufklären (Radius 12)</button>
                          <button className="btn" onClick={() => { dispatch({ type: "event", pick: "b" }); }}>Karten studieren (+30 EP)</button>
                        </>
                      )}
                      {site.kind === "well" && (
                        <>
                          <button className="btn btn-primary" onClick={() => { sfx("well"); dispatch({ type: "event", pick: "a" }); }}>Trinken (Marsch +4 &amp; volles Mana)</button>
                          <button className="btn" onClick={() => { sfx("gold"); dispatch({ type: "event", pick: "b" }); }}>Schöpfen (+1 Kristall, +1 Edelstein, +20 EP)</button>
                        </>
                      )}
                      {site.kind === "wonder" && (
                        <>
                          <button className="btn btn-primary" onClick={() => { sfx("milestone"); dispatch({ type: "event", pick: "a" }); }}>Weihe (+1 Ang, +1 Vert, Sicht 14)</button>
                          <button className="btn" onClick={() => { sfx("gold"); dispatch({ type: "event", pick: "b" }); }}>Schatz bergen (+600 Gold, +2 Kristall, +2 Edelsteine, +45 EP)</button>
                        </>
                      )}
                      {site.kind === "cave" && <CaveChoices state={state} onPick={(pick) => dispatch({ type: "event", pick })} />}
                      <button className="btn" onClick={() => dispatch({ type: "event", pick: "leave" })}>Weitergehen</button>
                    </div>
                  </>
                );
              })()}
            </div>
          </div>
        )}
        {prologueOpen && (
          <div
            data-testid="act1-prologue"
            role="dialog"
            aria-modal="true"
            aria-labelledby="act1-prologue-title"
            className="fixed inset-0 z-[115] flex overflow-y-auto bg-black/75 px-4"
          >
            <section className="km-medieval-panel m-auto w-full max-w-[680px] px-8 py-7 text-parchment">
              <p className="font-serif text-[13px] font-semibold tracking-[0.24em] text-gold/90 uppercase">{ACT1_PROLOGUE.kicker}</p>
              <h2 id="act1-prologue-title" className="mt-2 font-serif text-3xl font-bold tracking-wide text-amber-100">
                {ACT1_PROLOGUE.title}
              </h2>
              <div className="mt-4 h-px w-full bg-gradient-to-r from-transparent via-gold/60 to-transparent" aria-hidden />
              <div className="mt-4 space-y-3 text-[17px] leading-relaxed text-parchment/95">
                {ACT1_PROLOGUE.paragraphs.map((para) => (
                  <p key={para}>{para}</p>
                ))}
                <p data-testid="prologue-goal" className="border-l-2 border-gold pl-3 font-semibold text-gold">Dein Ziel: {goalHint(state).goal}.</p>
              </div>
              <div className="mt-6 flex items-center justify-between gap-4">
                <span className="text-[13px] text-parchment/65"><span className="km-key-only">{ACT1_PROLOGUE.hint}</span></span>
                <button
                  type="button"
                  data-testid="act1-prologue-skip"
                  autoFocus
                  onClick={dismissPrologue}
                  className="km-endturn-btn flex h-11 items-center rounded-md px-6 font-serif text-sm font-bold tracking-wider text-amber-100 uppercase transition active:scale-[0.98]"
                >
                  {ACT1_PROLOGUE.skipLabel}
                </button>
              </div>
            </section>
          </div>
        )}
        <StoryDialog
          key={loadNo}
          state={state}
          free={state.mode === "map" && !introOpen && !showMainMenu && !prologueOpen && !state.lastCombatSummary && !showSet && !showTechTree && !showCouncil && !showEco &&
            !showReliquary && !showHeroSheet && !showWorldIntel && !showCampaign}
          onOpenChange={setStoryOpen}
          onChoose={(scene, choice) => { sfx("altar"); dispatch({ type: "story", scene, choice }); }}
          onBunker={(outcome) => dispatch({ type: "bunker", outcome })}
        />
        {introOpen && (() => {
          const sc = INTRO_SCENES[introIdx] ?? INTRO_SCENES[0];
          const closeIntro = () => {
            try { localStorage.setItem("kronmark-intro-seen", "1"); } catch {}
            setIntroOpen(false);
          };
          const nextScene = () => {
            if (introIdx < INTRO_SCENES.length - 1) setIntroIdx((i) => i + 1);
            else closeIntro();
          };
          return (
            <div
              role="dialog"
              aria-modal="true"
              className="fixed inset-0 z-[120] flex flex-col justify-between overflow-hidden bg-black p-6 sm:p-10"
              onClick={nextScene}
            >
              <div
                key={introIdx}
                className="intro-kenburns pointer-events-none absolute inset-0 bg-cover bg-center opacity-55"
                style={{ backgroundImage: `url("${sc.bg}")` }}
              />
              <div
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    "radial-gradient(circle at 50% 40%, rgba(10,7,12,0.28) 0%, rgba(5,3,7,0.92) 85%), repeating-linear-gradient(0deg, rgba(255,255,255,0.018) 0px, rgba(255,255,255,0.018) 1px, transparent 1px, transparent 3px)",
                }}
              />
              <div className="relative z-10 flex items-center justify-between gap-3">
                <span className="text-[12px] font-semibold tracking-[0.26em] text-gold/90 uppercase">
                  {sc.kicker}
                </span>
                <button
                  className="btn btn-tiny"
                  onClick={(e) => { e.stopPropagation(); closeIntro(); }}
                >
                  Überspringen (Esc)
                </button>
              </div>
              <div key={`txt-${introIdx}`} className="intro-text-in relative z-10 mx-auto max-w-2xl text-center">
                <h1 className="font-display text-2xl tracking-[0.08em] text-parchment drop-shadow-[0_4px_18px_rgba(0,0,0,0.95)] sm:text-4xl">
                  {sc.title}
                </h1>
                <div className="mx-auto my-3 h-px w-32 bg-gradient-to-r from-transparent via-gold/80 to-transparent" />
                <p className="text-sm leading-relaxed text-parchment/90 sm:text-base">
                  {sc.body}
                </p>
              </div>
              <div className="relative z-10 flex items-center justify-between gap-4">
                <div className="flex gap-2">
                  {INTRO_SCENES.map((_, idx) => (
                    <span
                      key={idx}
                      className={`h-1.5 rounded-full transition-all ${idx === introIdx ? "w-8 bg-gold" : idx < introIdx ? "w-4 bg-gold/50" : "w-4 bg-white/20"}`}
                    />
                  ))}
                </div>
                <span className="text-xs text-muted">
                  Klicken für weiter · {introIdx + 1}/{INTRO_SCENES.length}
                </span>
              </div>
            </div>
          );
        })()}
        {question && <GameConfirm q={question} />}
        {saveToast && (
        <div
          role="status"
          className="fixed left-1/2 top-3 z-[130] -translate-x-1/2 border border-gold/75 bg-ink/95 px-4 py-2 text-xs text-parchment shadow-lg"
        >
          <span className="font-semibold text-gold">Speicherstand: </span>
          {saveToast}
        </div>
      )}
      {state.mode === "title" && (() => {
        const baseUrl = (import.meta as { env?: { BASE_URL?: string } }).env?.BASE_URL ?? "/";

        const launchCampaign = async () => {
          // Ein neuer Feldzug ersetzt den gespeicherten: nie ohne Rückfrage.
          if (!(await confirmRestart())) return;
          sfx("spec");
          if (recordMode) {
            setRecorderSeen(true);
            void loadRecorder().then((m) => m.startRecording(recordMode, recSource));
          }
          dispatch({
            type: "boot",
            stance: coopMode ? "foe" : stance,
            size: mapSize,
            difficulty,
            ...draftCfg(gameMode, oaths, mapBiome),
          });
        };

        return (
          <div
            data-testid="kronmark-title-screen"
            className="fixed inset-0 z-[100] flex flex-col justify-between overflow-hidden bg-[#05060b]"
          >
            {gfxPreset === "low" ? (
              <>
                <div
                  data-testid="kronmark-title-backdrop-low"
                  className="pointer-events-none fixed inset-0 bg-cover bg-center"
                  style={{ backgroundImage: `url(${baseUrl}game/title-bg.jpg)` }}
                />
                <div className={creating ? "pointer-events-none fixed inset-0 bg-[#05060b]/45" : "km-title-vignette pointer-events-none fixed inset-0"} />
              </>
            ) : (
              <>
                <Suspense fallback={<div className="fixed inset-0 bg-[#05060b]" />}>
                  <LazyTitleStage3D key={gfxQuality} factionId={p1Draft.faction} originId={p1Draft.origin} quality={gfxQuality} />
                </Suspense>
                <div className={creating ? "pointer-events-none fixed inset-0 z-[1] bg-[#05060b]/58" : "km-title-vignette pointer-events-none fixed inset-0 z-[1]"} />
              </>
            )}

            {!creating ? (
              <main className="km-home">
                <h1 className="font-display text-parchment">Kronmark</h1>
                <nav aria-label="Startmenü">
                  {canLoad && (
                    <button type="button" data-testid="kronmark-continue-btn" onClick={loadBestSaveWithNotice}>
                      Fortsetzen
                    </button>
                  )}
                  <button type="button" data-testid="kronmark-new-btn" onClick={() => setCreating(true)}>Neuer Feldzug</button>
                  <button type="button" onClick={() => openMenu("slots")}>Spielstand laden</button>
                  <button type="button" onClick={() => openMenu("gfx")}>Einstellungen</button>
                  <button type="button" onClick={() => openMenu("help")}>Tastenkürzel</button>
                </nav>
              </main>
            ) : (
            <>
            <header className="relative z-10 mx-auto flex w-full max-w-[1300px] flex-wrap items-center justify-between gap-2 px-4 pt-3 pb-1">
              <button type="button" className="btn" data-testid="kronmark-title-back" onClick={() => setCreating(false)}>
                Zum Startmenü
              </button>
              <p className="km-title-kicker text-gold/80">
                Düstere Strategie · Karten-Code {state.seed}
              </p>
            </header>
            <main className="relative z-10 mx-auto flex min-h-0 w-full max-w-[1300px] flex-1 items-center justify-center p-4">
              <CharacterCreatorOverlay
                gameMode={gameMode}
                onChangeGameMode={(m) => {
                  setGameMode(m);
                  if (m === "coop") setStance("foe");
                }}
                mapSize={mapSize}
                onChangeMapSize={(size) => {
                  setMapSize(size);
                  dispatch({ type: "fresh", seed: state.seed, stance, size, difficulty });
                }}
                difficulty={difficulty}
                onChangeDifficulty={(d) => {
                  setDifficulty(d);
                  dispatch({ type: "fresh", seed: state.seed, stance, size: mapSize, difficulty: d });
                }}
                p1={p1Draft}
                p2={p2Draft}
                onChangeP1={setP1Draft}
                onChangeP2={setP2Draft}
                onLaunch={launchCampaign}
                biome={mapBiome}
                onChangeBiome={setMapBiome}
                oaths={oaths}
                onChangeOaths={setOaths}
                recordMode={recordMode}
                onChangeRecordMode={(m) => { setRecordMode(m); if (m) void loadRecorder(); }}
              />
            </main>
            </>
            )}
          </div>
        );
      })()}
        {state.mode === "handoff" && (() => {
          const coopInfo = activeCoopPlayer(state);
          const coopSum = coopInfo ? coopSummary(state) : null;
          const lastTransfer = coopInfo ? state.log.find((l) => l.startsWith("Koop-Transfer:")) : null;
          return (
            <div className="absolute inset-0 flex items-center justify-center bg-ink/85 p-4">
              <div className="frame w-full max-w-md p-6 text-center">
                <p className={`text-xs uppercase tracking-[0.18em] ${coopInfo ? "text-sky-300" : "text-muted"}`}>
                  {coopInfo ? `Koop-Übergabe · Tag ${state.day}` : "Spielerwechsel"}
                </p>
                <h2 className={`mt-2 font-display text-3xl ${tone}`}>{player.name}</h2>
                <p className="mt-2 text-parchment">{player.hero.name} übernimmt den Marsch.</p>
                {coopInfo && coopSum && (
                  <p className="mt-2 rounded border border-sky-400/35 bg-sky-950/40 px-3 py-1.5 text-xs text-sky-200">
                    {lastTransfer
                      ? lastTransfer
                      : `Bündnis mit ${coopInfo.partnerName} · ${coopSum.sharedExploredPct} % erkundet · Fürst-Macht ${coopSum.lordPower}`}
                  </p>
                )}
                <button className="btn btn-primary mt-5" onClick={() => { dispatch({ type: "seat" }); }}>
                  Ich bin dran
                </button>
              </div>
            </div>
          );
        })()}
        {hover && !toast && state.mode === "map" && explored(state, hover.x, hover.y) && (
          <div data-testid="kronmark-hover-info" className="pointer-events-none fixed bottom-24 left-1/2 z-40 -translate-x-1/2 rounded border border-gold-dim/70 bg-[#120c0e]/95 px-4 py-1.5 text-sm font-semibold text-parchment shadow-xl">
            {describeTile(state, hover, path, state.turn, outlook)}
            {outlook && (
              <p data-testid="battle-outlook" className={`mt-0.5 text-center text-[13px] ${outlook.victor === "player" ? "text-emerald-300" : "text-red-300"}`}>
                Schnellkampf jetzt: {outlook.summaryDe}
                {hover && isSuppliedAt(state, state.turn, hover.x, hover.y) && (
                  <span className="block text-[12px] text-gold">Nachschub: +1 Moral</span>
                )}
              </p>
            )}
            {path.length > 0 && <p className="km-touch-only text-center text-[13px] text-amber-200">Noch einmal antippen: losreiten</p>}
          </div>
        )}
        {toast && state.mode === "map" && (
          <div data-testid="kronmark-reach-toast" className="pointer-events-none fixed bottom-24 left-1/2 z-40 -translate-x-1/2 rounded border border-amber-400/80 bg-[#160b0f]/95 px-3.5 py-1.5 text-xs font-semibold text-amber-200 shadow-xl">
            {toast}
          </div>
        )}
        {!activeCombat && state.mode === "map" && state.lastCombatSummary && (() => {
          const sum = state.lastCombatSummary;
          shownBattleIdsRef.current.add(sum.battleId);
          return (
            <CombatSummaryModal
              summary={sum}
              onDismiss={() => {
                dispatch({ type: "dismissSummary" });
              }}
            />
          );
        })()}
        {showCampaign && (state.mode === "map" || state.mode === "town") && (
          <CampaignModal
            state={state}
            onClose={() => setShowCampaign(false)}
            onShow={(x, y) => { setShowCampaign(false); setFocus3dTarget((prev) => ({ x, y, seq: (prev?.seq ?? 0) + 1, mark: true })); }}
            onReplaceGame={(game) => dispatch({ type: "replace", game })}
            sfx={sfx}
            onChoiceSealed={() => sfxStinger("sealClose", "decree")}
          />
        )}
        {showWorldIntel && (state.mode === "map" || state.mode === "town") && (
          <WorldIntelModal
            state={state}
            onClose={() => setShowWorldIntel(false)}
            onSealRift={(riftId) => {
              sfxStinger("sealClose", "spec");
              dispatch({ type: "seal_rift", riftId });
            }}
            onFocusTile={(x, y) => {
              focus3dTile(x, y);
            }}
          />
        )}
        {showHeroSheet && (state.mode === "map" || state.mode === "town") && (
          <HeroSheetModal
            state={state}
            initialTab={heroSheetTab}
            onClose={() => setShowHeroSheet(false)}
            onSpendAttr={(attr) => dispatch({ type: "spendAttr", attr })}
            onSpendTalent={(skillId) => dispatch({ type: "spendTalent", skillId })}
            onUnlockKeystone={(keystoneId) => dispatch({ type: "unlockKeystone", keystoneId })}
            onEquipBagIndex={(bagIndex) => dispatch({ type: "equip", index: bagIndex })}
            onUnequipSlot={(slot) => dispatch({ type: "unequip", slot })}
            unitSpriteSrc={unitSpriteSrc}
            onSplit={(at, n) => { sfx("garrison"); dispatch({ type: "split", at, n }); }}
            onMerge={(from, into) => { sfx("garrison"); dispatch({ type: "merge", from, into }); }}
            onSend={(at, n) => { sfx("garrison"); dispatch({ type: "send", at, n }); if (state.mode === "map") setShowHeroSheet(false); }}
            onHand={(pid, at, n) => { sfx("garrison"); dispatch({ type: "hand", pid, at, n }); }}
          />
        )}
        {showOverview && state.mode === "map" && (
          <WorldOverview
            state={state}
            unitSpriteSrc={unitSpriteSrc}
            onClose={() => setShowOverview(false)}
            onShow={(x, y) => { setShowOverview(false); focus3dTile(x, y); }}
            onSelect={(pid) => { const h = rosterOf(player).find((o) => (o.pid ?? 0) === pid); dispatch({ type: "party", pid }); setShowOverview(false); if (h) focus3dTile(h.x, h.y); }}
          />
        )}
        {showReliquary && (state.mode === "map" || state.mode === "town") && (
          <ReliquaryModal
            state={state}
            onClose={() => setShowReliquary(false)}
            onReplaceGame={(game) => dispatch({ type: "replace", game })}
            sfx={sfx}
          />
        )}
        {showEco && (state.mode === "map" || state.mode === "town") && (
          <RealmModal
            state={state}
            onClose={() => setShowEco(false)}
            onOpenWorld={() => togglePanel(setShowWorldIntel)}
            onFocusTile={(x, y) => { if (stateRef.current.mode === "town") dispatch({ type: "leave" }); focus3dTile(x, y); }}
            onReplaceGame={(game) => dispatch({ type: "replace", game })}
            sfx={sfx}
          />
        )}
        {showTechTree && (state.mode === "map" || state.mode === "town") && (() => {
          const rs = getResearchState(state);
          const availSet = new Set(getAvailableTechs(state));
          const rate = researchRateOf(state);
          const partnerRs = isCoop(state) ? getResearchState(state, state.turn === 0 ? 1 : 0) : null;
          const branches: TechBranch[] = ["economy", "warfare", "elemental"];
          return (
            <div role="dialog" aria-modal="true" className="fixed inset-0 z-40 flex items-center justify-center bg-black/80 p-3">
              <div className="max-h-[90vh] w-full max-w-4xl overflow-y-auto frame p-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gold-dim/40 pb-2.5">
                  <div>
                    <h2 className="font-display text-lg text-gold">Forschungsbaum & Hermetische Gnosis</h2>
                    <p className="text-xs text-muted">
                      Forschungsrate: <span className="text-sky-300 font-semibold">{rate}× / Tag</span> (Magierturm verdoppelt Tempo) · Abgeschlossen: {rs.completed.length}/{TECH_IDS.length}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {rs.active && (
                      <button
                        className="btn btn-tiny text-red-200"
                        onClick={() => { dispatch({ type: "cancelTech" }); }}
                      >
                        ✕ {TECH_TREE[rs.active.id].name} abbrechen
                      </button>
                    )}
                    <button className="btn btn-tiny" onClick={() => setShowTechTree(false)}>
                      Schließen
                    </button>
                  </div>
                </div>
                {rs.active && (
                  <div className="mt-2.5 rounded border border-sky-400/60 bg-sky-950/35 px-3 py-2 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-sky-200">
                        Aktive Forschung: {TECH_TREE[rs.active.id].name}
                      </span>
                      <span className="text-sky-300">Fertig an Tag {state.day + Math.ceil(rs.active.daysLeft / rate)}</span>
                    </div>
                    <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded bg-black/60">
                      <div
                        className="h-full bg-sky-400 transition-all"
                        style={{ width: `${Math.max(8, Math.round(((rs.active.totalDays - rs.active.daysLeft) / Math.max(1, rs.active.totalDays)) * 100))}%` }}
                      />
                    </div>
                  </div>
                )}
                <div className="mt-3 grid gap-3 md:grid-cols-3">
                  {branches.map((br) => {
                    const items = TECH_IDS.map((id) => TECH_TREE[id]).filter((t) => t.branch === br).sort((a, b) => a.tier - b.tier);
                    return (
                      <div key={br} className="space-y-2 rounded border border-gold-dim/35 bg-black/45 p-2.5">
                        <h3 className="border-b border-gold-dim/30 pb-1 font-display text-xs uppercase tracking-wider text-gold">
                          {TECH_BRANCH_LABELS[br]}
                        </h3>
                        {items.map((t) => {
                          const done = rs.completed.includes(t.id);
                          const active = rs.active?.id === t.id;
                          const avail = availSet.has(t.id);
                          const partnerHas = partnerRs?.completed.includes(t.id) || partnerRs?.active?.id === t.id;
                          const costStr = Object.entries(t.cost)
                            .map(([k, v]) => `${v} ${RES_LABEL[k as ResKey] ?? k}`)
                            .join(" · ");
                          const pv = researchPreview(state, t.id);
                          return (
                            <div
                              key={t.id}
                              className={`rounded border p-2 text-xs transition ${
                                done
                                  ? "border-gold/80 bg-gold/15"
                                  : active
                                    ? "border-sky-400 bg-sky-950/45 shadow-[0_0_12px_rgba(56,189,248,0.25)]"
                                    : avail
                                      ? "border-gold-dim/65 bg-ink/85 hover:border-gold"
                                      : "border-white/10 bg-black/40 opacity-55"
                              }`}
                            >
                              <div className="flex items-center justify-between gap-1">
                                <span className="font-semibold text-parchment">
                                  Stufe {t.tier} · {t.name}
                                </span>
                                {done ? (
                                  <span className="text-[12px] font-bold text-gold">Erforscht</span>
                                ) : active ? (
                                  <span className="text-[12px] font-bold text-sky-300">fertig an Tag {state.day + Math.ceil(rs.active!.daysLeft / rate)}</span>
                                ) : (
                                  <span className="text-[12px] text-muted">{pv?.estimatedTurns ?? t.days} {(pv?.estimatedTurns ?? t.days) === 1 ? "Tag" : "Tage"}</span>
                                )}
                              </div>
                              <p className="mt-1 text-[12px] leading-snug text-parchment/85">{t.summary}</p>
                              {branchesOf(t.id).length > 0 && <p className="mt-0.5 text-[12px] leading-snug text-emerald-300">Erlaubt den Ausbau {branchesOf(t.id).join(", ")}</p>}
                              <div className="mt-1.5 flex flex-wrap items-center justify-between gap-1 text-[12px] text-muted">
                                <span>{costStr}</span>
                                {partnerHas && <span className="text-sky-300">Koop</span>}
                              </div>
                              {!done && !active && (
                                <button
                                  data-testid={"tech-" + t.id}
                                  className={`btn km-why btn-tiny mt-1.5 w-full ${pv?.allowed ? "btn-primary" : ""}`}
                                  disabled={!pv?.allowed}
                                  onClick={() => { sfx("spec"); dispatch({ type: "startTech", techId: t.id }); }}
                                >
                                  {pv?.allowed ? "Forschen" : !avail ? `Benötigt: ${t.requires.map((r) => TECH_TREE[r].name).join(", ")}` : rs.active ? "Andere Forschung läuft" : missingText(player.resources, t.cost)}
                                </button>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          );
        })()}
        {showCouncil && (state.mode === "map" || state.mode === "town") && (
          <div role="dialog" aria-modal="true" className="absolute inset-0 z-50 flex items-center justify-center bg-ink/80 p-4">
            <div className="frame max-h-[90vh] w-full max-w-3xl overflow-auto p-5">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h2 className="font-display text-2xl text-gold">3×3-Kronrat · {player.name}</h2>
                  <p className="text-xs text-muted">
                    Beschlossene Zweige: {(player.council ?? []).length}/{COUNCIL_TECHS.length} · Dauerhafte Reichsboni für Kristalle, Edelsteine, Holz &amp; Erz.
                  </p>
                </div>
                <button className="btn btn-tiny" onClick={() => setShowCouncil(false)}>
                  Schließen
                </button>
              </div>
              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                {(
                  [
                    ["war", "Krieg"],
                    ["realm", "Reich"],
                    ["arcane", "Arkana"],
                  ] as const
                ).map(([pillar, title]) => (
                  <div key={pillar} className="grid gap-2 border border-gold-dim/50 p-3">
                    <p className="font-display text-base text-gold">{title}</p>
                    {COUNCIL_TECHS.filter((t) => t.pillar === pillar).map((tech) => {
                      const owned = (player.council ?? []).includes(tech.id);
                      const ready = canEnactCouncilTech(state, tech.id);
                      const costText = Object.entries(tech.cost)
                        .map(([k, v]) => `${v} ${RES_LABEL[k as keyof typeof RES_LABEL] ?? k}`)
                        .join(" · ");
                      return (
                        <div
                          key={tech.id}
                          className={`grid gap-1 border p-2 text-xs ${
                            owned
                              ? "border-gold bg-gold/10"
                              : ready
                                ? "border-gold-dim/80 bg-ink/60"
                                : "border-gold-dim/30 bg-ink/40 opacity-80"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-1">
                            <span className="font-semibold text-parchment">
                              {tech.tier}. {tech.name}
                            </span>
                            {owned && <span className="text-[12px] font-semibold text-gold">Aktiv</span>}
                          </div>
                          <p className="text-[12px] text-muted">{tech.blurb}</p>
                          <p className="text-[12px] text-gold-dim">Kosten: {costText}</p>
                          {!owned && (
                            <button
                              data-testid={"council-" + tech.id}
                              className={`btn km-why btn-tiny mt-1 ${ready ? "btn-primary" : ""}`}
                              disabled={!ready}
                              onClick={() => {
                                sfx("build");
                                dispatch({ type: "council", techId: tech.id });
                              }}
                            >
                              {ready ? "Beschließen" : tech.requires && !(player.council ?? []).includes(tech.requires) ? "Zuerst: " + COUNCIL_TECHS.find((t) => t.id === tech.requires)?.name : missingText(player.resources, tech.cost)}
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
        {showMainMenu && (
          <div
            ref={focusDialog}
            tabIndex={-1}
            data-testid="kronmark-main-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Hauptmenü"
            className="fixed inset-0 z-[120] outline-none flex items-center justify-center bg-ink/85 p-4"
            onClick={() => setShowMainMenu(false)}
          >
            <div
              className={"frame km-menu" + (menuTab ? " is-open" : "")}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-2xl text-gold">{state.mode === "title" ? "Kronmark" : "Hauptmenü"}</h2>
                <button className="btn" onClick={() => setShowMainMenu(false)}>
                  {state.mode === "title" ? "Schließen" : "Weiter spielen"}
                </button>
              </div>
              <div className="km-split" data-page={menuTab}>
                <MenuTree nodes={state.mode === "title" ? MENU_NODES.slice(0, 4) : MENU_NODES} active={menuTab} onPick={openMenu} label="Hauptmenü" />
                {menuTab && (
                <div key={menuTab} data-testid="menu-page" className="km-page">
                <button className="btn km-back" onClick={() => setMenuTab("")}>Übersicht</button>
                {menuTab === "save" && (
                <section className="grid gap-3">
                  <h3 className="font-display text-xl text-gold">Speichern &amp; laden</h3>
                    <button
                      className="btn btn-tiny"
                                disabled={state.mode === "title"}
                      title={state.mode === "title" ? "Auf dem Titelbildschirm gibt es keine laufende Partie zum Speichern." : undefined}
                      onClick={() => {
                        // LOK-1: Titelzustand nie ueber die laufende Partie schreiben.
                        if (state.mode === "title") return;
                        const saved = saveGame(state);
                        if (!saved.ok) {
                          reportSaveFailure(saved.errorDe ?? SAVE_FAILED_DE);
                          return;
                        }
                        setCanLoad(true);
                        sfx("gold");
                        const told = test ? TEST_SAVED_DE : "Spielstand gespeichert.";
                        setSeedMsg(told);
                        showSaveToast(told);
                      }}
                    >
                      Speichern
                    </button>
                    <button
                      className="btn btn-tiny"
                      disabled={!canLoad}
                      onClick={() => {
                        loadBestSaveWithNotice();
                      }}
                    >
                      Spielstand laden
                    </button>
                    <button
                      className="btn btn-tiny"
                      disabled={!autoMeta}
                      title={autoMeta ? `${autoMeta.label} (${autoMeta.size})` : "Noch keine automatische Sicherung vorhanden"}
                      onClick={() => {
                        const loaded = loadAutosave();
                        if (!loaded) {
                          setSlotNotice("Die automatische Sicherung konnte nicht geladen werden.");
                          return;
                        }
                        replaceGame(loaded);
                      }}
                    >
                      {autoMeta ? `Automatische Sicherung laden (${autoMeta.label})` : "Automatische Sicherung (noch leer)"}
                    </button>
                  {(seedMsg ?? slotNotice) && <p role="status" className="text-gold">{seedMsg ?? slotNotice}</p>}
                </section>
                )}
                {menuTab === "quit" && (
                <section className="grid gap-3">
                  <h3 className="font-display text-xl text-gold">Partie verlassen</h3>
                  <p className="text-muted">Auf dem Weg zum Titelbildschirm wird die Partie gespeichert. Neu beginnen startet mit denselben Helden auf einer anderen Karte.</p>
                    <button
                      className="btn btn-tiny"
                      onClick={async () => {
                        if (!(await confirmRestart())) return;
                        const nextSeed = ((state.seed * 31 + 17) % 8999) + 1;
                        dispatch({ type: "fresh", seed: nextSeed, play: true, stance, size: state.mode === "title" ? mapSize : state.w, difficulty: state.mode === "title" ? difficulty : state.difficulty, ...(state.mode === "title" ? {} : restartCfg()) });
                        setShowMainMenu(false);
                      }}
                    >
                      Neu beginnen
                    </button>
                    <button
                      className="btn btn-tiny"
                      onClick={() => {
                        if (state.mode !== "title") {
                          const saved = saveGame(state);
                          if (!saved.ok) reportSaveFailure(saved.errorDe ?? SAVE_FAILED_DE);
                        }
                        dispatch({ type: "title" });
                        setCreating(false);
                        setShowMainMenu(false);
                      }}
                    >
                      Zum Titelbildschirm
                    </button>
                </section>
                )}
                {menuTab === "slots" && (
                <section className="grid gap-3">
                  <h3 className="font-display text-xl text-gold">Speicherplätze</h3>
                    {SAVE_SLOTS.map((slot, idx) => {
                      const meta = slots[idx];
                      return (
                        <div key={slot} className="flex flex-wrap items-center justify-between gap-1.5 border border-gold-dim/30 px-2 py-1 text-xs">
                          <div className="min-w-0 flex-1">
                            <span className="font-semibold text-parchment">Speicherplatz {slot}</span>
                            <span className="ml-1.5 text-muted">
                              {meta ? `Tag ${meta.day} · ${meta.turnName} · ${meta.size}` : "Leer"}
                            </span>
                          </div>
                          <div className="flex gap-1">
                            <button
                              className="btn btn-tiny"
                                                disabled={state.mode === "title"}
                              onClick={async () => {
                                // LOK-1: kein Titelzustand in Speicherplaetze; belegte Plaetze nur nach Rueckfrage.
                                if (state.mode === "title") return;
                                if (meta && !(await ask("Speicherplatz " + slot + " (Tag " + meta.day + ") überschreiben?", "Überschreiben"))) return;
                                const metaSaved = saveToSlot(state, slot);
                                refreshSlots();
                                if (!metaSaved) {
                                  reportSaveFailure(`Speicherplatz ${slot} konnte nicht gespeichert werden: Der Browser-Speicher ist voll oder nicht verfügbar. Der Speicherplatz wurde nicht beschrieben.`);
                                  return;
                                }
                                sfx("gold");
                                setSlotNotice(test ? TEST_SAVED_DE : `In Speicherplatz ${slot} gespeichert.`);
                              }}
                            >
                              Speichern
                            </button>
                            <button
                              className="btn btn-tiny"
                              disabled={!meta}
                              onClick={() => {
                                const loaded = loadFromSlot(slot);
                                if (loaded) replaceGame(loaded);
                              }}
                            >
                              Laden
                            </button>
                            {meta && confirmDeleteSlot === slot && (
                              <span className="flex items-center gap-1" data-testid={`slot-delete-confirm-${slot}`}>
                                <span className="text-xs text-parchment">Wirklich löschen?</span>
                                <button
                                  type="button"
                                  className="btn btn-tiny"
                                  data-testid={`slot-delete-yes-${slot}`}
                                  onClick={() => {
                                    deleteSaveSlot(slot);
                                    setConfirmDeleteSlot(null);
                                    refreshSlots();
                                    setSlotNotice(`Speicherplatz ${slot} geleert.`);
                                  }}
                                >
                                  Ja
                                </button>
                                <button
                                  type="button"
                                  className="btn btn-tiny"
                                  data-testid={`slot-delete-cancel-${slot}`}
                                  onClick={() => setConfirmDeleteSlot(null)}
                                >
                                  Abbrechen
                                </button>
                              </span>
                            )}
                            {meta && confirmDeleteSlot !== slot && (
                              <button
                                className="btn btn-tiny"
                                aria-label={`Speicherplatz ${slot} löschen`}
                                data-testid={`slot-delete-${slot}`}
                                onClick={() => setConfirmDeleteSlot(slot)}
                              >
                                ×
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  {slotNotice && <p className="text-gold">{slotNotice}</p>}
                </section>
                )}
                {menuTab === "file" && (
                <section className="grid gap-3">
                  <h3 className="font-display text-xl text-gold">Als Datei übertragen</h3>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        className="btn btn-tiny"
                        disabled={state.mode === "title"}
                        onClick={() => {
                          const json = exportSaveFileJson(state);
                          if (navigator.clipboard?.writeText) navigator.clipboard.writeText(json).catch(() => {});
                          setImportText(json);
                          const blob = new Blob([json], { type: "application/json" });
                          const url = URL.createObjectURL(blob);
                          const a = document.createElement("a");
                          a.href = url;
                          a.download = `kronmark-tag-${state.day}.json`;
                          a.click();
                          URL.revokeObjectURL(url);
                          setSlotNotice("Spielstand mit Prüfsumme exportiert (.json & Zwischenablage).");
                        }}
                      >
                        Als Datei exportieren
                      </button>
                      <button
                        className="btn btn-tiny"
                        disabled={!importText.trim()}
                        onClick={() => {
                          importSave(importText);
                        }}
                      >
                        Eingefügten Spielstand laden
                      </button>
                      <label className="btn btn-tiny cursor-pointer">
                        Spielstand-Datei laden
                        <input
                          type="file"
                          accept=".json,application/json"
                          className="hidden"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (!f) return;
                            f.text().then((txt) => {
                              importSave(txt);
                            }).catch(() => setSlotNotice("Datei konnte nicht gelesen werden."));
                            e.target.value = "";
                          }}
                        />
                      </label>
                    </div>
                    <input
                      type="text"
                      value={importText}
                      onChange={(e) => setImportText(e.target.value)}
                      placeholder="Spielstand-Text hier einfügen…"
                      className="w-full border border-gold-dim/50 bg-ink/80 px-2 py-1 text-xs text-parchment"
                    />
                    {slotNotice && <p className="text-gold">{slotNotice}</p>}
                </section>
                )}
                {menuTab === "cam" && (
                <section className="grid gap-3">
                  <h3 className="font-display text-xl text-gold">Steuerung &amp; Kamera</h3>
                  <div className="flex items-center justify-between gap-3">
                    <span>Rand-Scrollen<small className="block text-sm text-muted">Maus an den Bildschirmrand bewegt die Weltkarte</small></span>
                    <OnOff data-testid="opt-edge-scroll" on={edgeScroll} set={setEdgeScroll} />
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <span>Fließende Kamera</span>
                    <OnOff on={smoothAnim} set={setSmoothAnim} />
                  </div>
                </section>
                )}
                {menuTab === "gfx" && (
                <section className="grid gap-3">
                  <h3 className="font-display text-xl text-gold">Grafik &amp; Lesbarkeit</h3>
                  <div className="flex items-center justify-between gap-3">
                    <span>Große Schrift</span>
                    <OnOff data-testid="opt-large-text" on={largeText} set={setLargeText} />
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <span>Raster anzeigen</span>
                    <OnOff data-testid="opt-show-grid" on={showGrid} set={setShowGridState} />
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <span>Grafik-Qualität</span>
                    <div className="flex gap-1.5" data-testid="opt-gfx-quality">
                      {([["low", "Leicht"], ["medium", "Mittel"], ["high", "Hoch"]] as const).map(([p, lbl]) => (
                        <button key={p} className={`btn ${gfxPreset === p ? "btn-primary" : ""}`} onClick={() => setGfxPreset(p)}>{lbl}</button>
                      ))}
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <span>Vollbildmodus</span>
                    <button className={`btn ${isFullscreen ? "btn-primary" : ""}`} onClick={toggleFullscreen}>
                      {isFullscreen ? "Vollbild aus" : "Vollbild an"}
                    </button>
                  </div>
                  <label className="flex items-center justify-between gap-3">
                    <span>Schrift ({Math.round(uiScale * 100)}%)</span>
                    <input type="range" min={0.85} max={1.35} step={0.05} value={uiScale} onChange={(e) => setUiScale(Number(e.target.value))} />
                  </label>
                  <label className="flex items-center justify-between gap-3">
                    <span>Deckkraft ({Math.round(panelAlpha * 100)}%)</span>
                    <input type="range" min={0.45} max={1} step={0.05} value={panelAlpha} onChange={(e) => setPanelAlpha(Number(e.target.value))} />
                  </label>
                </section>
                )}
                {menuTab === "sound" && (
                <section className="grid gap-3">
                  <h3 className="font-display text-xl text-gold">Ton &amp; Musik</h3>
                  <div className="flex items-center justify-between gap-3">
                    <span>Soundeffekte</span>
                    <OnOff on={soundOn} set={setSoundOn} />
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <span>Musik<small className="block text-sm text-muted">Eigene Stücke für Karte, Stadt, Kampf und Erzählung</small></span>
                    <OnOff data-testid="opt-music" on={musicOn} set={setMusicOn} />
                  </div>
                  <label className="flex items-center justify-between gap-3">
                    <span>Lautstärke der Musik ({Math.round(musicVolume * 100)}%)</span>
                    <input data-testid="opt-music-volume" type="range" min={0} max={1} step={0.05} value={musicVolume} onChange={(e) => setMusicVolume(Number(e.target.value))} />
                  </label>
                  <div className="flex items-center justify-between gap-3">
                    <span>Neue Spielmusik<small className="block text-sm text-muted">Aus: überall die früheren Stücke</small></span>
                    <OnOff data-testid="opt-songs" on={songsOn} set={setSongsOn} />
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <span>Früheres Hintergrundbrummen<small className="block text-sm text-muted">Statt der Musik auf Karte und in der Stadt</small></span>
                    <OnOff data-testid="opt-hum" on={ambientOn} set={setAmbientOn} />
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <span>Früherer Kampftakt<small className="block text-sm text-muted">Statt der Musik in Kämpfen auf besonderem Boden</small></span>
                    <OnOff data-testid="opt-beat" on={classicBeat} set={setClassicBeat} />
                  </div>
                  <label className="flex items-center justify-between gap-3">
                    <span>Lautstärke der Effekte ({Math.round(volume * 100)}%)</span>
                    <input type="range" min={0} max={1} step={0.05} value={volume} onChange={(e) => setVolume(Number(e.target.value))} />
                  </label>
                  <div className="flex items-center justify-between gap-3">
                    <span>Oberflächen- &amp; Weltklänge</span>
                    <OnOff on={uiSfx} set={setUiSfx} />
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <span>Kampf- &amp; Zauberklänge</span>
                    <OnOff on={combatSfx} set={setCombatSfx} />
                  </div>
                </section>
                )}
                {menuTab === "voice" && (
                <section className="grid gap-3">
                  <h3 className="font-display text-xl text-gold">Stimmen</h3>
                  <div className="flex items-center justify-between gap-3">
                    <span>Sprachausgabe<small className="block text-sm text-muted">Deutsche Erzählerstimme</small></span>
                    <button
                      type="button"
                      data-testid="opt-voice"
                      aria-pressed={voiceOn}
                      aria-label={voiceOn ? "Sprachausgabe (Stimmen) ausschalten" : "Sprachausgabe (Stimmen) einschalten"}
                      className={`btn min-w-[72px] ${voiceOn ? "btn-primary" : ""}`}
                      onClick={() => {
                        setVoiceOn((v) => !v);
                        if (voiceOn) stopNarration();
                      }}
                    >
                      {voiceOn ? "An" : "Aus"}
                    </button>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <span>Max der Coole spricht<small className="block text-sm text-muted">Beim Händler und in der Höhle der zwei Feuer</small></span>
                    <OnOff data-testid="opt-smith" on={smithOn} set={setSmithOn} />
                  </div>
                  <label className="flex items-center justify-between gap-3">
                    <span>Stimmen-Lautstärke ({Math.round(voiceVolume * 100)}%)</span>
                    <input data-testid="opt-voice-volume" type="range" min={0} max={1} step={0.05} value={voiceVolume} onChange={(e) => setVoiceVolume(Number(e.target.value))} />
                  </label>
                  <label className="flex items-center justify-between gap-3">
                    <span>Sprechtempo ({voiceRate.toFixed(2)}×)</span>
                    <input data-testid="opt-voice-rate" type="range" min={0.6} max={1.4} step={0.05} value={voiceRate} onChange={(e) => setVoiceRate(Number(e.target.value))} />
                  </label>
                </section>
                )}
                {menuTab === "chronicle" && (
                <>
                {(() => {
                  const cs = campaignStats(state);
                  return (
                    <section className="mb-5 grid gap-2">
                      <h3 className="font-display text-xl text-gold">Kampagnen-Analyse</h3>
                      <div className="grid grid-cols-2 gap-1.5 text-xs">
                        <div className="border border-gold-dim/30 bg-ink/50 px-2 py-1">
                          <span className="text-muted">Zeit:</span> Tag {cs.day} · W{cs.week} ({cs.season.name})
                        </div>
                        <div className="border border-gold-dim/30 bg-ink/50 px-2 py-1">
                          <span className="text-muted">Erkundung:</span> {cs.exploredPct} % · Fortschritt {cs.winProgress} %
                        </div>
                        <div className="border border-gold-dim/30 bg-ink/50 px-2 py-1">
                          <span className="text-muted">Reich:</span> {cs.townsOwned}/{cs.townsTotal} Städte · {cs.minesOwned}/{cs.minesTotal} Minen
                        </div>
                        <div className="border border-gold-dim/30 bg-ink/50 px-2 py-1">
                          <span className="text-muted">Macht:</span> Heer {cs.armyPower} · Garnison {cs.garrisonPower}
                        </div>
                        <div className="border border-gold-dim/30 bg-ink/50 px-2 py-1">
                          <span className="text-muted">Blutzoll:</span> {cs.bloodToll} · {cs.scarsCount} Narben
                        </div>
                        <div className="border border-gold-dim/30 bg-ink/50 px-2 py-1">
                          <span className="text-muted">Held:</span> St. {cs.heroLevel}{cs.heroSpec ? ` · ${HERO_SPECS[cs.heroSpec].name}` : ""}{cs.relicSet ? ` · ${cs.relicSet}` : ""}
                        </div>
                      </div>
                    </section>
                  );
                })()}
                <section className="mb-5 grid gap-2">
                  <h3 className="font-display text-xl text-gold">Karten-Code &amp; Partie</h3>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <code className="border border-gold-dim/40 bg-ink/60 px-2 py-1 text-parchment">{mapCode(state)}</code>
                    <button
                      className="btn btn-tiny"
                      onClick={() => {
                        const code = mapCode(state);
                        void navigator.clipboard?.writeText(code).catch(() => {});
                        setSeedMsg("Karten-Code kopiert.");
                      }}
                    >
                      Kopieren
                    </button>
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={seedInput}
                      onChange={(e) => setSeedInput(e.target.value)}
                      aria-label="Karten-Code eingeben"
                      placeholder="KM2-84-3VE3-K-S-0"
                      className="min-w-0 flex-1 border border-gold-dim/50 bg-ink/70 px-2 py-1 text-xs text-parchment"
                    />
                    <button
                      className="btn btn-tiny"
                      onClick={() => void startFromCode(seedInput)}
                    >
                      Starten
                    </button>
                  </div>
                  {seedMsg && <p className="text-xs text-gold">{seedMsg}</p>}
                </section>
                {state.chronicle && state.chronicle.length > 0 && (
                  <section className="grid gap-2">
                    <h3 className="font-display text-xl text-gold">Chronik ({state.chronicle.length})</h3>
                    <ul className="max-h-28 space-y-1 overflow-auto text-xs text-muted">
                      {state.chronicle.slice(0, 15).map((entry, idx) => (
                        <li key={idx}>{entry}</li>
                      ))}
                    </ul>
                  </section>
                )}
                </>
                )}
                {menuTab === "record" && (
                  <Suspense fallback={null}>
                    <LazyRecordPage source={recSource} onStarted={() => { setRecorderSeen(true); setShowMainMenu(false); }} />
                  </Suspense>
                )}
                {menuTab === "help" && (
                <section className="grid gap-3">
                  <h3 className="font-display text-xl text-gold">Steuerung &amp; Tastenkürzel</h3>
                  <p className="km-touch-only text-muted">Erster Tipp zeigt die Vorschau, der zweite führt aus. Ziehen verschiebt, zwei Finger zoomen.</p>
                  <ul className="grid gap-1.5 text-muted">
                    <li className="flex justify-between gap-2"><span className="text-parchment">Esc</span><span>Hauptmenü öffnen / eine Ebene zurück</span></li>
                    <li className="flex justify-between gap-2"><span className="text-parchment">Y</span><span>Ertragsanzeige ein- oder ausschalten</span></li>
                    <li className="flex justify-between gap-2"><span className="text-parchment">C</span><span>Kronrat öffnen / schließen</span></li>
                    <li className="flex justify-between gap-2"><span className="text-parchment">Pfeiltasten</span><span>Karte bewegen; mit Umschalt marschiert der Held</span></li>
                    <li className="flex justify-between gap-2"><span className="text-parchment">Pos1 / T</span><span>Kamera auf Held bzw. eigene Stadt zentrieren</span></li>
                    <li className="flex justify-between gap-2"><span className="text-parchment">Enter</span><span>Tag beenden</span></li>
                    <li className="flex justify-between gap-2"><span className="text-parchment">+ / − / 0</span><span>Rein-, Rauszoomen oder 100 %-Ansicht</span></li>
                    <li className="flex justify-between gap-2"><span className="text-parchment">Mausrad</span><span>Zoomen, auch mit + und −; 0 stellt zurück</span></li>
                    <li className="flex justify-between gap-2"><span className="text-parchment">Ziehen / Minikarte</span><span>Weltkarte frei verschieben oder direkt springen</span></li>
                  </ul>
                </section>
                )}
                {/^(cam|gfx|sound|voice)$/.test(menuTab) && (
                  <button
                    className="btn btn-tiny mt-6"
                    onClick={() => {
                      setUiScale(1);
                      setPanelAlpha(0.94);
                      setSoundOn(true);
                      setMusicOn(true);
                      setMusicVolume(0.6);
                      setSongsOn(true);
                      setSmithOn(true);
                      setAmbientOn(false);
                      setClassicBeat(false);
                      setVolume(0.7);
                      setUiSfx(true);
                      setCombatSfx(true);
                      setSmoothAnim(true);
                      setShowGridState(false);
                      setEdgeScroll(true);
                      setLargeText(false);
                      setVoiceOn(false);
                      stopNarration();
                      setVoiceVolume(0.85);
                      setVoiceRate(0.95);
                    }}
                  >
                    Alle Einstellungen zurücksetzen
                  </button>
                )}
                </div>
                )}
              </div>
            </div>
          </div>
        )}
        {!activeCombat && state.mode === "victory" && state.winner != null && (() => {
          const coop = isCoop(state);
          const summary = coop ? coopSummary(state) : null;
          const coopWon = summary?.outcome === "victory";
          const lines = epilogue(state);
          const story = lines.length > 0 && (
            <div data-testid="epilogue" className="mt-4 min-h-28 max-h-[46vh] !shrink space-y-2.5 overflow-y-auto border-y border-gold/30 py-4 text-left font-serif text-[16px] leading-relaxed text-parchment/90">
              {lines.map((line) => <p key={line}>{line}</p>)}
            </div>
          );
          return (
            <div ref={focusDialog} tabIndex={-1} role="dialog" aria-modal="true" aria-label="Spielende" className="absolute inset-0 flex items-center justify-center bg-ink/90 p-4 outline-none">
              <div className={`frame w-full ${coop || lines.length > 0 ? "max-w-2xl" : "max-w-md"} flex max-h-full flex-col overflow-y-auto p-6 text-center [&>*]:shrink-0`}>
                {coop && summary ? (
                  <>
                    <p className="text-xs uppercase tracking-[0.2em] text-sky-300">
                      2-Spieler-Koop · Tag {summary.day}
                    </p>
                    <h2 className={`mt-2 font-display text-3xl ${coopWon ? "text-gold" : "text-red-400"}`}>
                      {coopWon ? "Gemeinsamer Sieg über Fürst Calder!" : "Das Bündnis ist gefallen"}
                    </h2>
                    <p className="mt-1.5 text-sm text-muted">
                      {coopWon
                        ? "Beide Häuser haben die Kronmark gemeinsam gegen Fürst Calder behauptet."
                        : "Fürst Calder hat die Festungen des Bündnisses überrannt."}
                    </p>
                    <div className="mt-4 grid grid-cols-2 gap-2.5 text-left text-xs">
                      {summary.players.map((cp) => (
                        <div key={cp.side} className="rounded border border-sky-400/40 bg-sky-950/30 p-3">
                          <p className="font-display text-sm text-gold">{cp.name}</p>
                          <p className="text-parchment">{cp.heroName}</p>
                          <p className="mt-1 text-muted">Heeresmacht: <span className="text-parchment">{cp.power}</span></p>
                          <p className="text-muted">Städte: <span className="text-parchment">{cp.towns}</span> · Gold: <span className="text-gold">{cp.gold}</span></p>
                        </div>
                      ))}
                    </div>
                    <p className="mt-3 text-xs text-sky-200">
                      Gemeinsame Erkundung: {summary.sharedExploredPct} % · Fürst Calder: {summary.lordAlive ? `Aktiv (${summary.lordPower})` : "Besiegt"}
                    </p>
                    {story}
                    {runOutcome && <RunScore state={state} outcome={runOutcome} />}
                    <div className="mt-5 flex flex-wrap justify-center gap-2">
                    <button data-testid="replay-map-btn" className="btn" onClick={replayMap}>
                      Gleiche Karte noch einmal
                    </button>
                    <button
                      className="btn btn-primary"
                      onClick={() => { setCreating(true); dispatch({ type: "fresh", seed: (state.seed + 1) % 9000, stance: "foe", size: mapSize, difficulty, heroCfg: { coop: true } }); }}
                    >
                      Neuer Koop-Feldzug
                    </button>
                    </div>
                  </>
                ) : (
                  <>
                    {state.solo && !state.coop && state.winner !== 0 && state.coopCapitalCountdown?.daysLeft === 0 ? (
                      <>
                        <h2 data-testid="solo-defeat-title" className="font-display text-3xl text-red-400">Die Mark ist gefallen</h2>
                        <p className="mt-2 text-muted">Deine Festung ist gefallen. Fürst Calder herrscht über die Mark.</p>
                      </>
                    ) : (
                      <>
                        <h2 className="font-display text-3xl text-gold">Die Mark gehört {state.players[state.winner].name}</h2>
                        <p className="mt-2 text-muted">{isWorld(state) ? `${heldCities(state, state.winner).length} Städte tragen dein Banner, Nebelwehr ist gefallen.` : "Beide Festungen tragen dasselbe Banner."}</p>
                      </>
                    )}
                    {story}
                    {state.solo && runOutcome && <RunScore state={state} outcome={runOutcome} />}
                    <div className="mt-5 flex flex-wrap justify-center gap-2">
                    <button data-testid="replay-map-btn" className="btn" onClick={replayMap}>
                      Gleiche Karte noch einmal
                    </button>
                    <button className="btn btn-primary" onClick={() => { setCreating(true); dispatch({ type: "fresh", seed: (state.seed + 1) % 9000, stance, size: mapSize }); }}>
                      Neuer Feldzug
                    </button>
                    </div>
                  </>
                )}
              </div>
            </div>
          );
        })()}
        {state.mode === "town" && town && (
          <Suspense
            fallback={
              <div className="fixed inset-0 z-30 flex items-center justify-center bg-[#090e18] text-xs uppercase tracking-[0.2em] text-amber-200/80">
                3D-Festung wird geladen...
              </div>
            }
          >
            <Stronghold3D
              key={gfxQuality}
              state={state}
              town={town}
              player={player}
              income={income}
              gfxQuality={gfxQuality}
              reducedMotion={typeof window !== "undefined" && Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches)}
              unitSpriteSrc={unitSpriteSrc}
              onOpenArmy={() => { setHeroSheetTab("army"); setShowHeroSheet(true); }}
              onDispatch={(action) => dispatch(action)}
              onSfx={(name) => sfx(name as Parameters<typeof sfx>[0])}
              onQualityAutoDrop={(next) => setGfxQualityState(next)}
            />
          </Suspense>
        )}
        {aetherWhisper && (
          <div className="pointer-events-auto fixed right-6 bottom-24 z-40 max-w-sm rounded border border-gold/80 bg-[#0d090e] p-3.5 shadow-[0_0_28px_rgba(212,162,76,0.35)]">
            <div className="flex items-start justify-between gap-2">
              <p className="text-[12px] font-semibold uppercase tracking-[0.22em] text-gold">
                Die Stimme aus dem Äther
              </p>
              <button className="btn btn-tiny" onClick={() => setAetherWhisper(null)}>✕</button>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-parchment">{aetherWhisper}</p>
          </div>
        )}
        {state.mode !== "handoff" && state.activeCrisisEvent && CRISIS_EVENTS[state.activeCrisisEvent] && (() => {
          const ce = CRISIS_EVENTS[state.activeCrisisEvent];
          const purse = state.players[state.turn].resources.gold;
          const calderCount = state.lord?.alive ? state.lord.army.reduce((acc, st) => acc + st.count, 0) : 0;
          return (
            <div
              className="km-crisis-backdrop absolute inset-0 z-40 flex items-center justify-center p-4"
              role="dialog"
              aria-modal="true"
              aria-labelledby="km-crisis-title"
            >
              <div className="km-crisis-frame relative w-full max-w-2xl overflow-hidden p-5 sm:p-6">
                <div className="km-crisis-embers" aria-hidden="true" />
                <div className="km-crisis-rule" aria-hidden="true" />
                <div className="relative flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <p className="km-crisis-tag">
                      Krise · {ce.tagline} · Tag {state.day}
                    </p>
                    <h2 id="km-crisis-title" className="km-crisis-title mt-1 font-display text-2xl text-parchment sm:text-3xl">
                      {ce.title}
                    </h2>
                  </div>
                  <div className="km-crisis-seal shrink-0" aria-hidden="true">
                    <Skull size={22} strokeWidth={1.6} />
                  </div>
                </div>
                <p className="relative mt-3 text-sm leading-relaxed text-[#cbbda7]">{ce.text}</p>
                <div className="relative mt-3 flex flex-wrap items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.18em]">
                  <span className="km-crisis-stat">
                    <Coins size={12} /> Kriegskasse {purse} Gold
                  </span>
                  {calderCount > 0 && (
                    <span className="km-crisis-stat km-crisis-stat-foe">
                      <Swords size={12} /> {state.lord?.name ?? "Calder"}: {calderCount} Mann
                    </span>
                  )}
                  <span className="ml-auto text-muted"><span className="km-key-only">Tasten 1–3 · </span>Kein Zurück</span>
                </div>
                <div className="relative mt-4 grid gap-2.5">
                  {ce.choices.map((ch, idx) => {
                    const pv = crisisPreviews?.[idx] ?? null;
                    const blocked = pv != null && !pv.allowed;
                    const shortfall = pv != null && pv.goldCost > purse ? pv.goldCost - purse : 0;
                    // Beim Wagnis steht der Ausgang nicht fest: Chance und beide Folgen nennen, das Ergebnis nicht verraten.
                    const gamble = crisisGamble(state, idx);
                    const rows = gamble
                      ? [{ lead: `Gelingt, Chance ${CRISIS_GAMBLE_PCT} %:`, chips: crisisChips(gamble.win) }, { lead: `Misslingt, Chance ${100 - CRISIS_GAMBLE_PCT} %:`, chips: crisisChips(gamble.lose) }]
                      : [{ lead: "", chips: pv ? crisisChips(pv) : [] }];
                    return (
                      <button
                        key={idx}
                        disabled={blocked}
                        aria-keyshortcuts={String(idx + 1)}
                        className={"km-crisis-choice group flex items-stretch gap-3 text-left" + (blocked ? " km-crisis-choice-locked" : "")}
                        style={{ animationDelay: 80 + idx * 70 + "ms" }}
                        onClick={() => {
                          answerCrisis(idx);
                        }}
                      >
                        <span className="km-crisis-key" aria-hidden="true">{idx + 1}</span>
                        <span className="flex min-w-0 flex-1 flex-col gap-1">
                          <span className="flex w-full items-center justify-between gap-2">
                            <span className="font-display text-sm text-parchment sm:text-base">{ch.label}</span>
                            {pv && pv.goldCost > 0 && (
                              <span className={"shrink-0 text-xs font-semibold " + (shortfall > 0 ? "text-[#ff5a4e]" : "text-gold")}>
                                −{pv.goldCost} Gold
                              </span>
                            )}
                          </span>
                          <span className="text-xs text-amber-300/90">{ch.hint}</span>
                          {rows.map((row) => row.chips.length > 0 && (
                            <span key={row.lead} data-testid={row.lead ? "crisis-gamble" : undefined} className="mt-0.5 flex flex-wrap items-center gap-1.5">
                              {row.lead && <span className="text-xs font-semibold text-parchment">{row.lead}</span>}
                              {row.chips.map((c) => (
                                <span key={c.label} className={"km-crisis-chip km-crisis-chip-" + c.tone}>{c.label}</span>
                              ))}
                            </span>
                          ))}
                          {pv && pv.allowed && !gamble && pv.goldDelta !== 0 && (
                            <span className="text-[12px] uppercase tracking-[0.16em] text-muted">
                              Kasse danach: {purse + pv.goldDelta} Gold
                            </span>
                          )}
                          {blocked && (
                            <span className="km-crisis-lock text-[12px]">
                              Gesperrt: {pv?.reasonDe ?? "Nicht möglich"}
                              {shortfall > 0 ? " · es fehlen " + shortfall + " Gold" : ""}
                            </span>
                          )}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          );
        })()}
        {state.activeMapEvent && MAP_EVENTS[state.activeMapEvent] && (
          <div role="dialog" aria-modal="true" className="absolute inset-0 z-40 flex items-center justify-center bg-ink/80 p-4">
            <div className="frame w-full max-w-lg p-5">
              <p className="text-xs uppercase tracking-[0.2em] text-gold">Ereignis unterwegs</p>
              <h2 className="mt-1 font-display text-2xl text-parchment">
                {MAP_EVENTS[state.activeMapEvent].title}
              </h2>
              <p className="mt-2 text-sm text-muted">{MAP_EVENTS[state.activeMapEvent].text}</p>
              <div className="mt-4 grid gap-2">
                {MAP_EVENTS[state.activeMapEvent].choices.map((ch, idx) => (
                  <button
                    key={idx}
                    className="btn flex flex-col items-start gap-0.5 text-left"
                    onClick={() => {
                      const ev = state.activeMapEvent;
                      sfx(ev === "blood_altar" ? "altar" : ev === "plague_caravan" ? "caravan" : ev === "heretic_library" ? "crypt" : "ritual");
                      dispatch({ type: "resolveMapEvent", choice: idx });
                    }}
                  >
                    <span className="font-display text-sm text-parchment">{ch.label}</span>
                    <span className="text-xs text-gold">{ch.hint}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
        <SmithVoice state={state} on={smithOn} volume={voiceVolume} />
        {state.activeMerchantId && (() => {
          const merch = state.merchants?.find((m) => m.id === state.activeMerchantId);
          if (!merch) return null;
          const smith = merch.name === RUNE_SMITH.name;
          const guild = getFactionMemory(state).guild;
          const guildPct = getFactionTradeBonusPct(state, "guild");
          return (
            <div role="dialog" aria-modal="true" className="absolute inset-0 z-40 flex items-center justify-center bg-ink/80 p-4">
              <div className="frame max-h-full w-full max-w-xl overflow-auto p-5">
                <div className="flex flex-col-reverse items-end justify-between gap-3 sm:flex-row sm:items-start">
                  <div className="flex w-full items-center gap-3">
                    <img
                      src={smith ? RUNE_SMITH.portrait : "/game/merchant-caravan.png"}
                      alt={merch.name}
                      className={(smith ? "h-36 w-[7.5rem]" : "size-16") + " shrink-0 rounded-xs border border-gold/60 bg-ink/80 object-contain p-1 shadow-[0_0_16px_rgba(251,191,36,0.28)]"}
                    />
                    <div>
                      <p className="text-xs uppercase tracking-[0.2em] text-gold">{smith ? "Wandernder Runenschmied" : "Wandernde Karawane"} · {discountDe(merch.discountPct)}</p>
                      <h2 className="mt-1 font-display text-2xl text-parchment">{merch.name}</h2>
                      {smith && <p data-testid="smith-quote" className="mt-2 text-sm italic text-parchment">„{smithQuote(state)}“</p>}
                    </div>
                  </div>
                  <button className="btn btn-tiny shrink-0" onClick={() => dispatch({ type: "closeMerchant" })}>
                    Weiterziehen
                  </button>
                </div>
                {smith && <SmithQuest state={state} onAsk={() => { if (smithOn) saySmith([10], voiceVolume); }} onAccept={() => dispatch({ type: "acceptPendulum" })} onShow={(x, y) => { dispatch({ type: "closeMerchant" }); setFocus3dTarget((prev) => ({ x, y, seq: (prev?.seq ?? 0) + 1, mark: true })); }} />}
                <p className="mt-2 text-xs text-muted">
                  Dein Gold: <strong className="text-gold">{player.resources.gold}</strong> · Holz: {player.resources.wood} · Erz: {player.resources.ore}
                </p>
                <p className="mt-1 text-xs text-muted" data-testid="guild-standing">
                  Ruf bei der Hanse: <strong className="text-parchment">{DIPLOMACY_STANCE_LABELS_DE[guild.stance].name} ({guild.attitude > 0 ? "+" : ""}{guild.attitude})</strong>
                  {state.solo && !state.coop ? "" : ", er gilt für beide Spieler"}. {guildPct ? `Ausrüstung ist dadurch ${Math.abs(guildPct)} % ${guildPct > 0 ? "günstiger" : "teurer"}.` : `Ab +${DIPLOMACY_STANCE_LABELS_DE.favorable.min} wird Ausrüstung 10 % günstiger.`} Jeder Handel hebt ihn um {MEMORY_REASON_SPEC.caravan_trade.delta}. Tauschpakete richten sich nach dem Marktkurs, nicht nach dem Ruf.
                </p>
                <div className="mt-3 grid gap-2">
                  {merch.stock.length === 0 ? (
                    <p className="text-xs text-muted">Alle Ausrüstungsstücke dieser Karawane wurden erworben.</p>
                  ) : (
                    merch.stock.map((artId) => {
                      const art = ARTS[artId];
                      const price = merchantGearPrice(state, merch, artId);
                      return (
                        <div key={`cm-${artId}`} className="flex items-center justify-between gap-2 border border-gold-dim/45 bg-ink/55 p-2.5">
                          <div className="flex items-center gap-2.5">
                            <img src={artifactIconSrc(artId)} alt="" className="size-10 shrink-0 object-contain" />
                            <div>
                              <p className="font-display text-sm text-parchment">{art.name}</p>
                              <p className="text-xs text-muted">{SLOT_LABEL[art.slot]} · {art.blurb}</p>
                            </div>
                          </div>
                          <button
                            className="btn btn-primary btn-tiny shrink-0"
                            disabled={player.resources.gold < price}
                            onClick={() => { sfx("gold"); dispatch({ type: "buyFromMerchant", merchantId: merch.id, artId }); }}
                          >
                            Kaufen ({price} G)
                          </button>
                        </div>
                      );
                    })
                  )}
                </div>
                <div className="mt-4 border-t border-gold-dim/40 pt-3">
                  <p className="text-xs font-semibold uppercase tracking-wider text-gold">
                    Karawanen-Rohstoffpakete ({merch.tradesLeft ?? 3}/3 Täusche übrig)
                  </p>
                  <div className="mt-2 grid gap-1.5">
                    {(Object.keys(MERCHANT_BUNDLES) as MerchantBundleId[]).map((bid) => {
                      const b = MERCHANT_BUNDLES[bid];
                      const pay = merchantBundlePay(state, bid);
                      const canB = (Object.entries(pay) as Array<[keyof typeof player.resources, number]>).every(
                        ([k, v]) => player.resources[k] >= v,
                      );
                      return (
                        <div key={bid} className="flex flex-wrap items-center justify-between gap-2 border border-gold-dim/35 bg-ink/45 px-2.5 py-2 text-xs">
                          <div>
                            <span className="font-semibold text-parchment">{b.name}</span>
                            <span className="ml-2 text-muted">{b.blurb}</span>
                          </div>
                          <button
                            className="btn btn-tiny ml-auto"
                            disabled={!canB || (merch.tradesLeft ?? 3) <= 0}
                            onClick={() => { sfx("gold"); dispatch({ type: "tradeMerchantBundle", merchantId: merch.id, bundleId: bid }); }}
                          >
                            Tauschen{pay.gold ? ` (${pay.gold} Gold)` : ""}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          );
        })()}
        {activeCombat && (() => {
          const combat = activeCombat;
          const au = activeUnit(combat);
          const isPlayerTurn = !isCombatClosing && au?.side === 0;
          const heroSpells = player.hero.spells ?? [];
          const psyRes = combat.psyResonance?.[0] ?? 0;
          const psyThreshold = PSY_SPEC.resonanceThreshold;
          const psyReady = psyRes >= psyThreshold;
          const enemyTitle =
            combat.kind === "siege"
              ? combat.siegeState?.fortressName ?? "Belagerung"
              : "Feldschlacht";
          const hovUnit = hoverUnitIdx != null ? combat.units[hoverUnitIdx] : null;
          const hovLook =
            hoverUnitIdx != null && hovUnit && hovUnit.count > 0 && hovUnit.side === 1 && !armedSpell && !armedAbility
              ? preview(state, hoverUnitIdx)
              : null;
          const hovPropLook = hoverPropId != null && isPlayerTurn ? propPreview(state, hoverPropId) : null;
          const hovSpLook =
            hoverUnitIdx != null && armedSpell && hovUnit && hovUnit.count > 0
              ? spellPreview(state, armedSpell, hoverUnitIdx)
              : null;
          const hovAbLook =
            hoverUnitIdx != null && armedAbility && hovUnit && hovUnit.count > 0 && hovUnit.side === 1
              ? abilityPreview(state, hoverUnitIdx)
              : null;
          return (
          <div
            className="fixed inset-0 z-[95] flex flex-col bg-[#07090d] p-1"
          >
            <div className="flex h-full w-full min-h-0 flex-col gap-1">
              {/* HoMM III/IV Slim Stone Top Strip: >= 85% unobstructed 3D arena */}
              <div className="km-stone-panel flex min-h-[38px] shrink-0 items-center justify-between gap-2 px-3 py-1 text-xs">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 font-display text-sm tracking-wide text-gold">
                    {combat.kind === "siege" ? <Shield className="h-3.5 w-3.5 text-gold" /> : <Swords className="h-3.5 w-3.5 text-gold" />}
                    {enemyTitle} · Runde {combat.round}
                  </span>
                  {combat.kind === "siege" && combat.siegeState?.isSiege && (
                    <span className="rounded border border-crimson/60 bg-crimson/20 px-1.5 py-0.5 text-[12px] text-red-200">
                      {combat.siegeState.gateBreached
                        ? "Torhaus durchbrochen"
                        : `Torhaus ${combat.siegeState.gateHp}/${combat.siegeState.gateMaxHp}`}
                    </span>
                  )}
                  {combat.arenaMod && ARENA_MODIFIERS[combat.arenaMod] && (
                    <span
                      className="hidden rounded border border-purple-500/45 bg-purple-950/45 px-1.5 py-0.5 text-[12px] text-purple-200 sm:inline-block"
                      title={ARENA_MODIFIERS[combat.arenaMod].blurb}
                    >
                      {ARENA_MODIFIERS[combat.arenaMod].name}
                    </span>
                  )}
                  {!isPlayerTurn && (
                    <span className="rounded border border-gold/50 bg-gold/15 px-2 py-0.5 text-[12px] font-semibold text-gold">
                      Gegner zieht…
                    </span>
                  )}
                  {activeAnim?.knockback && (
                    <span className="rounded border border-red-500/45 bg-red-950/60 px-2 py-0.5 text-[12px] font-semibold text-amber-200">
                      {activeAnim.knockback.immuneReason
                        ? "Standhaft"
                        : activeAnim.knockback.collision === "wall"
                          ? `Wandaufprall +${activeAnim.knockback.impactDmgTarget}`
                          : activeAnim.knockback.collision === "unit"
                            ? `Kollision +${activeAnim.knockback.impactDmgTarget}`
                            : activeAnim.knockback.collision === "prop"
                              ? "Kettenreaktion"
                              : activeAnim.knockback.moved
                                ? "Rückstoß"
                                : ""}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    data-testid="combat-details-btn"
                    className={`btn btn-tiny ${combatDrawerOpen ? "btn-primary" : ""}`}
                    onClick={() => setCombatDrawerOpen((v) => !v)}
                  >
                    {combatDrawerOpen ? (<><X className="mr-1 inline h-3.5 w-3.5 -mt-0.5" />Details schließen</>) : (<><SlidersHorizontal className="mr-1 inline h-3.5 w-3.5 -mt-0.5" />Details · Zugfolge · Kampflog</>)}
                  </button>
                </div>
              </div>

              {/* Main Stage: Arena fills maximum space, optional collapsible right/bottom drawer */}
              <div className="flex min-h-0 flex-1 flex-col gap-2 lg:flex-row">
              <div className="relative flex min-h-[260px] flex-1 items-center justify-center overflow-hidden rounded border border-gold-dim/65 bg-[#0c080c] shadow-2xl">
                {/* Compact always-visible Initiative / Turn-Order Strip + Floating Tactical Preview */}
                <div className="pointer-events-none absolute inset-x-2 top-2 z-20 flex flex-col items-center gap-1.5">
                  <ol
                    data-testid="combat-initiative-strip"
                    aria-label="Zugreihenfolge"
                    className="km-init-strip pointer-events-auto flex max-w-full items-center gap-1 overflow-x-auto px-2 py-1 text-[12px]"
                  >
                    <span className="mr-1 shrink-0 font-display text-[12px] uppercase tracking-wider text-gold/80">Zugfolge</span>
                    {turnQueue(combat).slice(0, 8).map((slot, idx) => {
                      const u = combat.units[slot.index];
                      const isNow = slot.state === "now";
                      const isWait = slot.state === "wait";
                      const tone = isNow
                        ? "km-init-pill-active border-gold bg-gold text-ink font-bold"
                        : isWait
                          ? "border-gold-dim/60 bg-black/50 text-muted border-dashed"
                          : slot.side === 0
                            ? "border-sky-400/55 bg-[#101c2c]/90 text-sky-100"
                            : "border-red-700/70 bg-[#2a1214]/90 text-red-100";
                      return (
                        <li
                          key={`init-${slot.index}-${slot.state}-${idx}`}
                          data-testid={isNow ? "init-slot-active" : undefined}
                          data-side={slot.side}
                          onMouseEnter={() => setHoverUnitIdx(slot.index)}
                          onMouseLeave={() => setHoverUnitIdx((cur) => (cur === slot.index ? null : cur))}
                          className={`km-init-pill flex shrink-0 cursor-default items-center gap-1 rounded border px-1.5 py-0.5 text-[12px] leading-none ${tone} ${hoverUnitIdx === slot.index ? "ring-1 ring-amber-300" : ""}`}
                          title={`${idx + 1}. ${slot.name} · Initiative ${slot.init}${isWait ? " (wartet)" : ""} · ${slot.side === 0 ? "eigene Truppe" : "Gegner"}`}
                        >
                          <span className={`km-init-order inline-flex h-[15px] min-w-[15px] items-center justify-center rounded-[2px] px-0.5 font-mono text-[12px] font-extrabold tabular-nums ${isNow ? "bg-ink/85 text-gold" : "bg-black/55 text-parchment/90"}`}>
                            {idx + 1}
                          </span>
                          <span className={`h-2 w-2 shrink-0 rounded-full ring-1 ring-black/60 ${slot.side === 0 ? "bg-sky-300" : "bg-red-400"}`} />
                          <span className="max-w-[110px] truncate">{u ? unitLabel(u.unitId, u.upgraded) : slot.name}</span>
                          {u && <span className="font-mono text-[12px] font-bold tabular-nums opacity-90">×{u.count}</span>}
                          <span className={`font-mono text-[12px] tabular-nums ${isNow ? "text-ink/80" : "opacity-70"}`} title="Initiative">{slot.init}</span>
                          {isNow && (
                            <span className="km-init-now rounded-[2px] bg-ink px-1 py-[1px] text-[12px] font-extrabold uppercase tracking-wider text-gold">Am Zug</span>
                          )}
                          {isWait && <span className="text-[12px] font-bold uppercase tracking-wider">Wartet</span>}
                        </li>
                      );
                    })}
                  </ol>
                  {orderTip && isPlayerTurn && orders?.[orderTip] && (
                    <div id="combat-order-tip" role="status" data-testid="combat-order-tip" className="km-init-strip px-3 py-1 text-sm text-parchment">
                      {orders[orderTip]!.reasonDe ?? orders[orderTip]!.summaryDe}
                    </div>
                  )}
                  {hovPropLook && (
                    <div data-testid="combat-prop-preview" role="status" className="km-init-strip flex flex-wrap items-center justify-center gap-2.5 px-3 py-1 text-xs font-semibold tabular-nums text-parchment">
                      <span className="font-display text-gold">{COMBAT_PROPS[hovPropLook.propKind].name}</span>
                      {hovPropLook.hits?.map((hit) => {
                        const u = combat.units[hit.idx];
                        return (
                          <span key={hit.idx} data-testid={`prop-hit-${hit.idx}`} className={u.side === 0 ? "rounded border border-red-500/80 bg-red-950/70 px-1.5 py-0.5 text-red-200" : "text-amber-200"}>
                            {u.side === 0 ? "Eigene Truppe: " : ""}{u.count}× {unitLabel(u.unitId, u.upgraded)} −{hit.dmg} LP · {hit.killed > 0 ? `${hit.killed} TOT` : "0 Verluste"}
                          </span>
                        );
                      })}
                      {!hovPropLook.hits?.length && hovPropLook.gateHpRemaining == null && <span className="text-amber-200">Kein Schaden</span>}
                      {hovPropLook.note && <span className="text-sky-200">{hovPropLook.note}</span>}
                      <span className="text-muted">Kostet den Zug</span>
                    </div>
                  )}
                  {!(activeAnim && combat.units[activeAnim.actorIdx]?.side === 1) && (hovLook || hovAbLook || hovSpLook) && hovUnit && (
                    <div
                      data-testid="combat-hover-preview"
                      className="km-init-strip flex flex-wrap items-center justify-center gap-2.5 px-3 py-1 text-xs font-semibold tabular-nums text-parchment"
                    >
                      <span className="font-display font-semibold text-gold">
                        {hovUnit.count}× {unitLabel(hovUnit.unitId, hovUnit.upgraded)}
                      </span>
                      {hovSpLook ? (
                        <span className="font-semibold text-sky-300">
                          {hovSpLook.resonanceTriggered ? "RESONANZ · " : ""}
                          {hovSpLook.dmg != null ? `−${hovSpLook.dmg} LP · ` : ""}
                          {hovSpLook.note}
                        </span>
                      ) : hovAbLook ? (
                        <>
                          <span className="font-semibold text-amber-300">
                            {hovAbLook.ability.name}: −{hovAbLook.hit} LP ·{" "}
                            {(hovAbLook.kills ?? 0) >= hovUnit.count
                              ? "VERNICHTET!"
                              : (hovAbLook.kills ?? 0) > 0
                                ? `${hovAbLook.kills ?? 0} TOT (von ${hovUnit.count})`
                                : "0 Verluste"}
                          </span>
                          {hovAbLook.back != null && (
                            <span className="text-red-300">Gegenschlag −{hovAbLook.back}</span>
                          )}
                          {hovAbLook.combo && (
                            <span className="rounded border border-amber-400/70 bg-amber-950/70 px-1.5 py-0.5 text-[12px] font-bold text-amber-200">
                              {hovAbLook.combo.label}
                            </span>
                          )}
                          {hovAbLook.synergies?.labels.map((lbl, i) => (
                            <span key={i} className="rounded border border-sky-400/70 bg-sky-950/70 px-1.5 py-0.5 text-[12px] font-bold text-sky-200">
                              {lbl}
                            </span>
                          ))}
                        </>
                      ) : armedAbility && hovUnit.side === 1 ? (
                        <span className="font-semibold text-red-300">Für die Fähigkeit nicht erreichbar</span>
                      ) : hovLook?.march ? (
                        <span className="font-semibold text-sky-200">{hovLook.note}</span>
                      ) : hovLook ? (
                        <>
                          <span className="font-semibold text-amber-200">
                            −{hovLook.hit} LP ·{" "}
                            {(hovLook.kills ?? 0) >= hovUnit.count
                              ? "VERNICHTET!"
                              : (hovLook.kills ?? 0) > 0
                                ? `${hovLook.kills ?? 0} TOT (von ${hovUnit.count})`
                                : "0 Verluste"}
                          </span>
                          {hovLook.back != null ? (
                            <span className="text-red-300">Gegenschlag −{hovLook.back}</span>
                          ) : (
                            <span className="text-emerald-300">
                              {au && UNITS[au.unitId]?.ranged ? "Fernkampf (kein Gegenschlag)" : "Kein Gegenschlag"}
                            </span>
                          )}
                          {hovLook.combo && (
                            <span className="rounded border border-amber-400/70 bg-amber-950/70 px-1.5 py-0.5 text-[12px] font-bold text-amber-200">
                              {hovLook.combo.label}
                            </span>
                          )}
                          {hovLook.synergies?.labels.map((lbl, i) => (
                            <span key={i} className="rounded border border-sky-400/70 bg-sky-950/70 px-1.5 py-0.5 text-[12px] font-bold text-sky-200">
                              {lbl}
                            </span>
                          ))}
                        </>
                      ) : null}
                    </div>
                  )}
                </div>
              {(COMBAT_3D_READY || (typeof window !== "undefined" && window.location.search.includes("3d=1"))) ? (
                <Suspense
                  fallback={
                    <div className="flex h-full w-full items-center justify-center bg-[#080a10] text-xs tracking-wider text-gold">
                      Lade 3D-Kampfarena…
                    </div>
                  }
                >
                  <LazyCombatScene3D
                    key={gfxQuality}
                    combat={combat}
                    quality={gfxQuality}
                    activeUnitIdx={au ? combat.units.indexOf(au) : -1}
                    isPlayerTurn={isPlayerTurn}
                    reachableCells={
                      isPlayerTurn && au
                        ? new Map(getReachableCells(state).map((c) => [`${c.x},${c.y}`, c.cost]))
                        : new Map()
                    }
                    hoverGridCell={hoverGridCell}
                    hoverUnitIdx={hoverUnitIdx}
                    hoverPropId={hoverPropId}
                    armedSpell={armedSpell}
                    armedAbility={armedAbility}
                    activeAnim={activeAnim}
                    fastAnim={fastAnim}
                    hitFlash={flashUnit}
                    onImpact={(seq) => { if (pendingStrikeRef.current?.seq === seq) pendingStrikeRef.current.strike(); }}
                    onMorale={(high) => { if (soundOn) sfx(high ? "warhorn" : "irongong"); }}
                    damagePopups={combatPopups}
                    hoverPreview={
                      hovUnit && hoverUnitIdx != null
                        ? hovSpLook
                          ? hovSpLook.dmg != null ? { idx: hoverUnitIdx, text: `−${hovSpLook.dmg} LP`, tone: "spell" as const } : { idx: hoverUnitIdx, text: hovSpLook.note ?? "Zauber", tone: "spell" as const }
                          : hovAbLook
                            ? { idx: hoverUnitIdx, text: `−${hovAbLook.hit} LP${(hovAbLook.kills ?? 0) > 0 ? ` · ${hovAbLook.kills} gefallen` : ""}`, tone: "hit" as const }
                            : armedAbility && hovUnit.side === 1
                              ? { idx: hoverUnitIdx, text: "nicht erreichbar", tone: "spell" as const }
                            : hovLook?.march
                              ? { idx: hoverUnitIdx, text: MARCH_LABEL[hovLook.march], tone: "spell" as const }
                            : hovLook
                              ? { idx: hoverUnitIdx, text: `−${hovLook.hit} LP${(hovLook.kills ?? 0) > 0 ? ` · ${hovLook.kills} gefallen` : ""}`, tone: "hit" as const }
                              : null
                        : null
                    }
                    onCellClick={(x, y) => {
                      if (!isPlayerTurn || !au || armedSpell || armedAbility || combatAnimating()) return;
                      sfx("step");
                      setHoverGridCell(null);
                      dispatch({ type: "combatMove", x, y });
                    }}
                    onCellHover={(cell) => setHoverGridCell(cell)}
                    onUnitClick={(i) => {
                      if (!isPlayerTurn || combatAnimating()) return;
                      if (armedSpell) {
                        sfx(spellSfxOf(armedSpell));
                        dispatch({ type: "spell", spell: armedSpell, target: i });
                        setArmedSpell(null);
                      } else if (armedAbility) {
                        if (!abilityPreview(state, i)) return;
                        sfx("ability");
                        dispatch({ type: "ability", target: i });
                        setArmedAbility(false);
                      } else {
                        const att = au ? UNITS[au.unitId] : null;
                        sfx(preview(state, i)?.march === "move" || preview(state, i)?.march === "hold" ? "step" : att?.ranged ? (au?.unitId === "alchemist" ? "fireball" : "arrow") : "hit");
                        dispatch({ type: "attack", index: i });
                      }
                    }}
                    onUnitHover={(i) => setHoverUnitIdx(i)}
                    onPropClick={(propId) => {
                      if (!isPlayerTurn || armedSpell || armedAbility || combatAnimating()) return;
                      const prop = combat?.props?.find((pr) => pr.id === propId);
                      if (prop) sfx(propSfxOf(prop.kind));
                      setHoverPropId(null);
                      dispatch({ type: "prop", propId });
                    }}
                    onPropHover={(propId) => setHoverPropId(propId)}
                  />
                </Suspense>
              ) : null}
              </div>

              {/* Collapsible Tactical Drawer (Initiative, Details, Unit Cards, Log) — collapsed by default */}
              {combatDrawerOpen && (
                <aside className="km-stone-panel flex max-h-[42vh] w-full shrink-0 flex-col gap-2 overflow-y-auto p-2.5 text-xs lg:max-h-none lg:w-80">
                  <div>
                    <p className="mb-1 font-display text-[12px] uppercase tracking-wider text-gold">Zugfolge</p>
                    <ol className="flex flex-wrap gap-1">
                      {turnQueue(combat).map((slot, idx) => {
                        const tone =
                          slot.state === "now"
                            ? "border-gold bg-gold text-ink font-semibold"
                            : slot.state === "wait"
                              ? "border-gold-dim/60 bg-ink/40 text-muted border-dashed"
                              : slot.side === 0
                                ? "border-gold/55 bg-ink/80 text-parchment"
                                : "border-red-900/80 bg-[#241310] text-[#e8c6b8]";
                        return (
                          <li
                            key={`${slot.index}-${slot.state}-${idx}`}
                            className={`rounded border px-1.5 py-0.5 text-[12px] ${tone} ${hoverUnitIdx === slot.index ? "ring-1 ring-gold" : ""}`}
                          >
                            <span className="mr-1 font-mono text-[12px] opacity-75">{idx + 1}.</span>{slot.name} · Initiative {slot.init}{slot.state === "wait" ? " · wartet" : ""}
                          </li>
                        );
                      })}
                    </ol>
                  </div>

                  {(combatTerrainNote(combat.terrain) || combat.fortressContext?.summaryLabels.length) && (
                    <div className="flex flex-wrap gap-1 border-t border-gold-dim/30 pt-1.5 text-[12px]">
                      {combatTerrainNote(combat.terrain) && (
                        <span className="rounded border border-gold-dim/50 bg-black/40 px-1.5 py-0.5 text-gold">
                          {combatTerrainNote(combat.terrain)}
                        </span>
                      )}
                      {combat.fortressContext?.summaryLabels.map((lbl, idx) => (
                        <span key={idx} className="rounded bg-amber-950/40 px-1.5 py-0.5 text-amber-200">{lbl}</span>
                      ))}
                    </div>
                  )}

                  <div className="grid gap-1.5 border-t border-gold-dim/30 pt-1.5">
                    {[0, 1].map((side) => (
                      <div key={side}>
                        <p className="mb-1 text-[12px] font-semibold text-gold" data-testid={`morale-${side}`}>
                          {side === 0 ? player.hero.name : "Gegner"} · Moral {(() => {
                            const signed = (n: number) => (n > 0 ? `+${n}` : `${n}`.replace("-", "−"));
                            const parts = combatMoraleParts(state, combat, side as 0 | 1);
                            const total = signed(parts.reduce((sum, p) => sum + p.n, 0));
                            return parts.length ? `${total} (${parts.map((p) => `${p.label} ${signed(p.n)}`).join(", ")})` : total;
                          })()}
                        </p>
                        <ul className="grid gap-1">
                          {combat.units.map((u, i) => {
                            if (u.side !== side) return null;
                            const def = UNITS[u.unitId];
                            const active = au === u && u.count > 0;
                            const look = side === 1 ? preview(state, i) : null;
                            const spLook = armedSpell && u.count > 0 ? spellPreview(state, armedSpell, i) : null;
                            const abLook = armedAbility && side === 1 && u.count > 0 ? abilityPreview(state, i) : null;
                            return (
                              <li key={i}>
                                <button
                                  onMouseEnter={() => setHoverUnitIdx(i)}
                                  onMouseLeave={() => setHoverUnitIdx((cur) => (cur === i ? null : cur))}
                                  className={`btn flex w-full items-center gap-1.5 px-2 py-1 text-left text-[12px] ${active ? "btn-primary" : ""}`}
                                  disabled={
                                    u.count <= 0 ||
                                    !isPlayerTurn ||
                                    (armedSpell ? (SPELLS[armedSpell].target === "ally" ? side !== 0 : side !== 1) : side !== 1)
                                  }
                                  onClick={() => {
                                    if (armedSpell) {
                                      const prev = spellPreview(state, armedSpell, i);
                                      sfx(spellSfxOf(armedSpell), { resonanceTriggered: Boolean(prev?.resonanceTriggered) });
                                      dispatch({ type: "spell", spell: armedSpell, target: i });
                                      setArmedSpell(null);
                                      
                                    } else if (armedAbility) {
                                      if (!abLook) return;
                                      sfx("spell");
                                      dispatch({ type: "ability", target: i });
                                      setArmedAbility(false);
                                    } else {
                                      sfx(look?.march === "move" || look?.march === "hold" ? "step" : "hit");
                                      dispatch({ type: "attack", index: i });
                                    }
                                  }}
                                >
                                  <img src={unitSpriteSrc(u.unitId)} alt="" className="size-7 shrink-0 object-contain" />
                                  <span className="min-w-0 flex-1 truncate">
                                    <span className="block truncate font-display text-xs">
                                      {u.count > 0 ? `${u.count} ${unitLabel(u.unitId, u.upgraded)}` : `${unitLabel(u.unitId, u.upgraded)} gefallen`}
                                    </span>
                                    <span className="block truncate text-[12px] text-muted">
                                      Initiative {initiative(u)}{u.count > 0 ? ` · ${u.topHp}/${def.health} LP` : ""}
                                      {u.guard ? " · Schild" : ""}{(u.bleeding ?? 0) > 0 ? " · Blutung" : ""}{(u.burning ?? 0) > 0 ? " · Brand" : ""}
                                      {(u.psyAegis ?? 0) > 0 ? ` · ◈${u.psyAegis}` : ""}
                                      {(u.psyPrecog ?? 0) > 0 ? ` · Voraussicht ${u.psyPrecog}` : ""}
                                      {(u.psyWillBroken ?? 0) > 0 ? ` · Gebrochen ${u.psyWillBroken}` : ""}
                                      {look && !spLook && !armedAbility ? ` · ${look.march ? MARCH_LABEL[look.march] : `−${look.hit}`}` : ""}
                                      {abLook ? ` · Fähigkeit −${abLook.hit}` : armedAbility && side === 1 && u.count > 0 ? " · nicht erreichbar" : ""}
                                      {spLook ? ` · Zauber ${spLook.dmg != null ? `−${spLook.dmg}` : spLook.note}` : ""}
                                    </span>
                                  </span>
                                </button>
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    ))}
                  </div>

                  <div className="border-t border-gold-dim/30 pt-1.5">
                    <p className="mb-1 font-display text-[12px] uppercase tracking-wider text-gold">Kampflog</p>
                    <ul className="grid gap-1 text-[12px] text-muted">
                      {combat.log.slice(0, 6).map((line, li) => (
                        <li key={li} className={li === 0 ? "text-parchment" : ""}>{line}</li>
                      ))}
                    </ul>
                  </div>
                </aside>
              )}
              </div>

              {/* HoMM III/IV 3-Zone Ornate Stone/Iron/Gold Command Bar (0 backdrop-filter) */}
              <div data-testid="combat-command-bar" className="km-stone-panel px-3 py-1.5 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2.5 lg:h-[60px] lg:flex-nowrap">
                  <div className="flex w-[280px] shrink-0 items-center gap-2.5">
                    <div className="km-plaque flex size-11 shrink-0 flex-col items-center justify-center border-gold/60 text-gold" title={player.hero.name}>
                      <Crown className="h-4 w-4 text-gold" />
                      <span className="text-[12px] font-bold leading-none text-parchment/90">St.{player.hero.level}</span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate font-display text-xs font-semibold text-gold">{player.hero.name}</span>
                        <span data-testid="combat-hero-mana" className="shrink-0 font-mono text-[12px] font-bold text-sky-300">
                          {player.hero.mana ?? 0}/{Math.max(player.hero.maxMana ?? 0, maxManaOf(player.hero))} Mana
                        </span>
                      </div>
                      <div className="km-mana-track mt-0.5 w-full">
                        <div
                          className="km-mana-fill"
                          style={{
                            width: Math.min(100, Math.round(((player.hero.mana ?? 0) / Math.max(1, maxManaOf(player.hero) || player.hero.maxMana || 1)) * 100)) + "%",
                          }}
                        />
                      </div>
                      <p className="mt-0.5 truncate text-[12px] text-parchment/80">
                        {hovSpLook ? (
                          <span className="font-semibold text-sky-300">
                            {hovSpLook.resonanceTriggered ? "RESONANZ · " : ""}{hovSpLook.dmg != null ? "Schaden " + hovSpLook.dmg + " · " : ""}{hovSpLook.note}
                          </span>
                        ) : hovAbLook ? (
                          <span className="font-semibold text-amber-300">
                            {hovAbLook.ability.name}: −{hovAbLook.hit}{hovAbLook.back != null ? " (Gegen −" + hovAbLook.back + ")" : ""}
                          </span>
                        ) : armedAbility && hovUnit?.side === 1 ? (
                          <span className="font-semibold text-red-300">Für die Fähigkeit nicht erreichbar</span>
                        ) : hovLook?.march ? (
                          <span className="font-semibold text-sky-200">{hovLook.note}</span>
                        ) : hovLook && hovUnit ? (
                          <span className="font-semibold text-amber-200">
                            Vorschau: −{hovLook.hit} LP · {(hovLook.kills ?? 0) >= hovUnit.count ? "VERNICHTET!" : (hovLook.kills ?? 0) > 0 ? `${hovLook.kills ?? 0} TOT (von ${hovUnit.count})` : "0 Verluste"}{hovLook.back != null ? " · Gegenschlag −" + hovLook.back : au && UNITS[au.unitId]?.ranged ? " · Fernkampf (kein Gegenschlag)" : " · Kein Gegenschlag"}{hovLook.note ? " · " + hovLook.note : ""}
                          </span>
                        ) : armedSpell ? (
                          <span className="font-semibold text-gold">Ziel wählen: {SPELLS[armedSpell].name} ({SPELLS[armedSpell].cost} Mana)</span>
                        ) : armedAbility && au ? (
                          <span className="font-semibold text-amber-200">Ziel wählen: {UNIT_ABILITIES[au.unitId].name}</span>
                        ) : au ? (
                          <span>{au.count}× {unitLabel(au.unitId, au.upgraded)} · Initiative {initiative(au)} · {au.topHp}/{UNITS[au.unitId].health} LP</span>
                        ) : (
                          <span>{combat.log[0]}</span>
                        )}
                      </p>
                    </div>
                  </div>

                  <div data-testid="combat-spellbook-bar" onWheel={(e) => { e.currentTarget.scrollLeft += e.deltaY; }} className="[scrollbar-width:thin] flex min-w-0 flex-1 flex-wrap items-center justify-center gap-1.5 lg:flex-nowrap lg:justify-center-safe lg:overflow-x-auto">
                    {heroSpells.map((sid) => {
                      const sp = SPELLS[sid];
                      const psy = isPsySpell(sid);
                      const active = armedSpell === sid;
                      const blocked = !isPlayerTurn || Boolean(combat.spellUsed) || (player.hero.mana ?? 0) < sp.cost;
                      const shortName =
                        sid === "bolt" ? "Blitz" :
                        sid === "haste" ? "Takt" :
                        sid === "ward" ? "Schild" :
                        sid === "bless" ? "Segen" :
                        sid === "slow" ? "Bann" :
                        sid === "shatter" ? "Bruch" :
                        sp.name.slice(0, 6);
                      return (
                        <button
                          key={sid}
                          type="button"
                          data-testid={"spell-slot-" + sid}
                          className={"km-plaque km-spell-slot " + (active ? "km-spell-slot-armed " : "") + (psy && psyReady ? "km-psy-resonance-ready" : "")}
                          disabled={blocked}
                          title={sp.name + " (" + sp.cost + " Mana) — " + sp.blurb}
                          onClick={() => {
                            setArmedAbility(false);
                            setArmedSpell((cur) => (cur === sid ? null : sid));
                          }}
                        >
                          <span className="absolute right-1 top-0.5 rounded-[2px] bg-[#0b2347] px-1.5 py-[1px] text-[12px] font-extrabold leading-tight text-sky-200 border border-sky-400/80 shadow-sm">
                            {sp.cost}
                          </span>
                          {sid === "bolt" ? (
                            <Zap className="h-4 w-4 text-sky-200 drop-shadow-[0_0_6px_rgba(56,189,248,0.8)]" />
                          ) : sid === "bless" || sid === "shatter" ? (
                            <Flame className="h-4 w-4 text-amber-300 drop-shadow-[0_0_6px_rgba(251,191,36,0.8)]" />
                          ) : sid === "ward" || sid === "psy_aegis" ? (
                            <Shield className="h-4 w-4 text-emerald-200 drop-shadow-[0_0_6px_rgba(52,211,153,0.8)]" />
                          ) : (
                            <Sparkles className={"h-4 w-4 " + (psy ? "text-fuchsia-200" : "text-amber-200")} />
                          )}
                          <span className="text-[12px] font-bold leading-none tracking-wide text-amber-50">{shortName}</span>
                        </button>
                      );
                    })}
                    {au && isPlayerTurn && (() => {
                      const ab = UNIT_ABILITIES[au.unitId];
                      const cd = au.abilityCd ?? 0;
                      return (
                        <button
                          type="button"
                          className={"km-plaque flex h-[44px] shrink-0 items-center gap-1 whitespace-nowrap px-2.5 text-[12px] font-semibold text-parchment " + (armedAbility ? "km-spell-slot-armed" : "")}
                          disabled={cd > 0}
                          title={ab.blurb}
                          onClick={() => {
                            if (ab.kind === "self") {
                              sfx("spell");
                              setArmedSpell(null);
                              setArmedAbility(false);
                              dispatch({ type: "ability" });
                            } else {
                              setArmedSpell(null);
                              setArmedAbility((v) => !v);
                            }
                          }}
                        >
                          <Zap className="h-3.5 w-3.5 text-amber-300" />
                          <span>{cd > 0 ? ab.name + " (" + cd + ")" : ab.name}</span>
                        </button>
                      );
                    })()}
                    {(combat.props ?? []).filter((p) => p.intact).map((p) => {
                      const def = COMBAT_PROPS[p.kind];
                      return (
                        <button
                          key={"prop-bar-" + p.id}
                          type="button"
                          className="km-plaque flex h-[44px] min-w-[32px] items-center justify-center gap-1 px-2 text-[12px] text-parchment/90"
                          disabled={!isPlayerTurn}
                          title={def.name + ": " + def.desc}
                          aria-label={def.name}
                          onMouseEnter={() => setHoverPropId(p.id)}
                          onMouseLeave={() => { propTapRef.current = null; setHoverPropId((cur) => (cur === p.id ? null : cur)); }}
                          onFocus={() => setHoverPropId(p.id)}
                          onBlur={() => { if (propTapRef.current?.id !== p.id) setHoverPropId((cur) => (cur === p.id ? null : cur)); }}
                          data-testid={`combat-prop-${p.kind}`}
                          onClick={() => {
                            // Am Handy wie auf dem Feld: erster Tipp Vorschau, zweiter löst aus.
                            if (coarse() && (propTapRef.current?.id !== p.id || propTapRef.current.combat !== combat)) {
                              propTapRef.current = { id: p.id, combat };
                              setHoverPropId(p.id);
                              return;
                            }
                            propTapRef.current = null;
                            sfx(propSfxOf(p.kind));
                            setHoverPropId(null);
                            dispatch({ type: "prop", propId: p.id });
                          }}
                        >
                          {p.kind === "oil_barrel" ? <Flame className="h-3.5 w-3.5 text-amber-400" /> : p.kind === "water_cask" ? <Droplets className="h-3.5 w-3.5 text-sky-400" /> : p.kind === "rune_pylon" ? <Sparkles className="h-3.5 w-3.5 text-cyan-300" /> : p.kind === "siege_gate" ? <Shield className="h-3.5 w-3.5 text-amber-300" /> : <Landmark className="h-3.5 w-3.5 text-slate-300" />}
                          <span className="hidden truncate xl:inline">{def.name}</span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-1.5 lg:flex-nowrap">
                    {(["wait", "brace", "relic"] as const).map((id) => {
                      if (id === "relic" && combat.relicUsed) return null;
                      const off = !isPlayerTurn || !orders?.[id]?.allowed;
                      return (
                        <button
                          key={id}
                          type="button"
                          data-testid={"combat-order-" + id}
                          aria-disabled={off}
                          aria-describedby={orderTip === id ? "combat-order-tip" : undefined}
                          className={"km-plaque px-2.5 py-2 text-[12px] font-semibold " + (id === "relic" ? "text-gold" : "text-parchment")}
                          onMouseEnter={() => setOrderTip(id)}
                          onMouseLeave={() => setOrderTip(null)}
                          onFocus={() => setOrderTip(id)}
                          onBlur={() => setOrderTip(null)}
                          onClick={() => {
                            if (off) { setOrderTip(id); sfx("error"); return; }
                            if (combatAnimating()) return;
                            setOrderTip(null);
                            dispatch({ type: id });
                          }}
                        >
                          {id === "wait" ? "Warten" : id === "brace" ? "Verteidigen" : "Reliquie"}
                        </button>
                      );
                    })}
                    <button type="button" className="km-plaque px-2.5 py-2 text-[12px] font-semibold text-amber-200" onClick={async () => { if (!(await sure("Den Kampf ohne dich austragen? Das ist endgültig.", "Austragen"))) return; sfx("hit"); dispatch({ type: "auto" }); }}>
                      Schnellkampf
                    </button>
                    <button type="button" className="km-plaque km-plaque-primary px-2.5 py-2 text-[12px] font-semibold text-parchment" onClick={async () => { if (await sure(`Zurückziehen? Dir bleiben ${fleeCombat(state).players[state.turn].hero.army.reduce((n, u) => n + u.count, 0)} von ${combat.units.reduce((n, u) => n + (u.side === 0 ? u.count : 0), 0)} Mann.`, "Zurückziehen")) dispatch({ type: "flee" }); }}>
                      Rückzug
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
          );
        })()}
      </div>
    </main>
  );
}