import { lazy, Suspense, useEffect, useMemo, useReducer, useRef, useState, type PointerEvent } from "react";
// Flip to true once src/game/three/ combat scene is mounted inside CombatScene3D.tsx (or preview via ?3d=1)
const COMBAT_3D_READY = true;
const LazyCombatScene3D = lazy(() => import("./CombatScene3D"));
import { Coins, Droplets, Flame, Gem, Landmark, Mountain, Shield, SlidersHorizontal, Sparkles, Trees, X, Zap } from "lucide-react";
import { playSound, PSY_SPELL_SOUND, setAmbient, setBattleZone, SOUND_KINDS, type SoundKind } from "@/game/sound";
import { ArenaPhysics25D } from "@/game/physics25d";
import { ARTS, BUILDINGS, MARKET, MARKET_GOODS, RES_KEYS, RES_LABEL, SKILLS, SLOT_IDS, SLOT_LABEL, SPELLS, UNIT_BRANCHES, UNIT_ABILITIES, PLAYABLE_FACTIONS, PLAYABLE_FACTION_IDS, HERO_ORIGINS, HERO_ORIGIN_IDS, HERO_TRAITS, HERO_TRAIT_IDS, type PlayableFactionId, type HeroOriginId, type HeroTraitId, UNITS, unitLabel, type UnitBranch, type BuildingId, type SkillId, type SlotId, type SpellId, type UnitId, FORTRESS_SLOTS, CHAIN_IDS, BUILDING_CHAINS, EDICT_IDS, PROVINCE_EDICTS, TAX_LEVEL_IDS, TAX_TIERS, MARKET_ESCORT_COSTS, REBEL_ORDER_THRESHOLD, type ChainId, type BuildingTier, type MarketGood, SPECIAL_UNIT_UNLOCKS, VETERAN_RANKS, UNIT_EVOLUTIONS, GNOSIS_CORES, GNOSIS_CORE_IDS, OVERCHARGE_SPEC, PSY_SPEC, type EvolutionId, type GnosisCoreId, type ArtifactTier, AI_INTENT_LABELS_DE, DIPLOMACY_STANCE_LABELS_DE, EXPEDITION_OATH_IDS, EXPEDITION_OATHS, MEMORY_REASON_SPEC, type ExpeditionOathId, type ArtId, type ResKey } from "@/game/content";
import {
  COUNCIL_TECHS,
  CROWN_DECREES,
  canEnactCouncilTech,
  enactCouncilTech,
  type CouncilTechId,
  explorationStats,
  provinceControl,
  FORGE_COST,
  BRANCH_COST,
  HERO_SPECS,
  abilityPreview,
  useUnitAbility,
  type CombatAction,
  type HeroConfig,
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
  MAP_EVENTS,
  chooseUnitBranch,
  resolveMapEvent,
  triggerMapEvent,
  HERO_STANCES,
  chooseHeroSpec,
  relicSetBonus,
  transferGarrison,
  type HeroSpec,
  setCrownDecree,
  setHeroStance,
  DIFFICULTIES,
  type CrownDecree,
  type Difficulty,
  type HeroStance,
  activeUnit,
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
  adjacentOwnTown,
  attackTarget,
  aiStrike,
  build,
  attackOf,
  calendar,
  canPay,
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
  incomeOf,
  initiative,
  MAP_SIZES,
  MAP_W,
  loadGame,
  moraleOf,
  moveOf,
  newGame,
  openTown,
  power,
  preview,
  reachable,
  recruit,
  resolveEvent,
  SAVE_SLOTS,
  deleteSaveSlot,
  exportSaveFileJson,
  importSaveFileJson,
  loadBestAutosave,
  campaignStats,
  getAutosaveMeta,
  listSaveSlots,
  loadAutosave,
  saveAutosave,
  type AutosaveMeta,
  loadFromSlot,
  saveGame,
  saveToSlot,
  type SaveSlot,
  type SaveSlotMeta,
  takeSeat,
  tileName,
  toggleDebug,
  trade,
  tryMove,
  turnQueue,
  unequipItem,
  waitTurn,
  brace,
  invokeRelic,
  isCoop,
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
  buildExpeditionChronicleEntry,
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
} from "@/game/engine";
import { cameraOn, minimapAt, pickTile, renderWorld, setGfxQuality, setMapLens, setShowYields, setViewZoom, type GfxQuality, type MapLens } from "@/game/draw";
import { WorldMapHudOverlay, type PriorityAlert } from "@/components/WorldMapHudOverlay";
import { WorldIntelModal } from "@/components/WorldIntelModal";
import { ReliquaryModal } from "@/components/ReliquaryModal";
import { RealmModal } from "@/components/RealmModal";
import { CampaignModal } from "@/components/CampaignModal";
import { CombatSummaryModal } from "@/components/CombatSummaryModal";
import { TownPanorama } from "@/components/TownPanorama";

type Action =
  | { type: "move"; x: number; y: number }
  | { type: "end" }
  | { type: "seat" }
  | { type: "town" }
  | { type: "leave" }
  | { type: "build"; id: BuildingId }
  | { type: "hire"; id: UnitId; count: number }
  | { type: "trade"; resource: (typeof MARKET_GOODS)[number]; dir: "buy" | "sell" }
  | { type: "grow"; pick: SkillId }
  | { type: "equip"; index: number }
  | { type: "unequip"; slot: SlotId }
  | { type: "drop"; bag: number | null; slot: SlotId | null }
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
  | { type: "debug" }
  | { type: "grant" }
  | { type: "boot"; heroCfg?: HeroConfig; heroCfgP2?: HeroConfig; stance?: Stance; size?: number; difficulty?: Difficulty }
  | { type: "startTech"; techId: TechId }
  | { type: "cancelTech" }
  | { type: "combatMove"; x: number; y: number }
  | { type: "load" }
  | { type: "replace"; game: Game }
  | { type: "heroStance"; stance: HeroStance }
  | { type: "decree"; decree: CrownDecree }
  | { type: "council"; techId: CouncilTechId }
  | { type: "drill"; unitId: UnitId }
  | { type: "upgrade"; unitId: UnitId }
  | { type: "spec"; spec: HeroSpec }
  | { type: "garrison"; unitId: UnitId; toGarrison: boolean }
  | { type: "diplomacy"; kind: DiplomacyKind }
  | { type: "branch"; unitId: UnitId; branch: UnitBranch }
  | { type: "mapEvent" }
  | { type: "resolveMapEvent"; choice: number }
  | { type: "buyTownGear"; townId: number; artId: ArtId }
  | { type: "sellGear"; artId: ArtId }
  | { type: "buyFromMerchant"; merchantId: string; artId: ArtId }
  | { type: "tradeMerchantBundle"; merchantId: string; bundleId: MerchantBundleId }
  | { type: "closeMerchant" }
  | { type: "upgradeGear"; artId: ArtId }
  | { type: "enchantGear"; artId: ArtId; runeId: GearRuneId }
  | { type: "coopTransfer"; transfer: Partial<Record<ResKey, number>> }
  | { type: "prop"; propId: string }
  | { type: "fresh"; seed: number; play?: boolean; stance?: Stance; size?: number; difficulty?: Difficulty; heroCfg?: HeroConfig }
  | { type: "event"; pick: "a" | "b" | "leave" }
  | { type: "dismissSummary" }
  | { type: "replace"; game: Game };

function reducer(state: Game, action: Action): Game {
  switch (action.type) {
    case "move":
      return tryMove(state, action.x, action.y);
    case "end": {
      const next = endTurn(state);
      saveAutosave(next);
      return next;
    }
    case "seat":
      return takeSeat(state);
    case "town":
      return openTown(state);
    case "leave":
      return closeTown(state);
    case "build":
      return build(state, action.id);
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
    case "drop":
      return dropItem(state, action.bag, action.slot);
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
    case "debug":
      return toggleDebug(state);
    case "grant":
      return debugGrant(state);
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
    case "load":
      return loadGame() ?? state;
    case "replace":
      return action.game;
    case "heroStance":
      return setHeroStance(state, action.stance);
    case "decree":
      return setCrownDecree(state, action.decree);
    case "council":
      return enactCouncilTech(state, action.techId);
    case "drill":
      return drillStack(state, action.unitId);
    case "upgrade":
      return upgradeStack(state, action.unitId);
    case "spec":
      return chooseHeroSpec(state, action.spec);
    case "garrison":
      return transferGarrison(state, action.unitId, action.toGarrison);
    case "diplomacy":
      return diplomacyAction(state, action.kind);
    case "branch":
      return chooseUnitBranch(state, action.unitId, action.branch);
    case "mapEvent":
      return triggerMapEvent(state);
    case "resolveMapEvent":
      return resolveMapEvent(state, action.choice);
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
      const g = newGame(action.seed, action.stance ?? state.lord?.stance ?? "foe", action.size ?? state.w, action.difficulty ?? state.difficulty ?? "kronmark", action.heroCfg);
      return action.play ? startGame(g) : g;
    }
    case "dismissSummary":
      return dismissCombatSummary(state);
    case "event":
      return resolveEvent(state, action.pick);
    case "replace":
      return action.game;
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

function describeTile(state: Game, hover: { x: number; y: number }, path: PathNode[], turn: 0 | 1) {
  const terrain = tileName(state.terrain[hover.y * state.w + hover.x]);
  const march = path.length ? `Marsch ${path[path.length - 1].cost}` : "nicht erreichbar";
  const mine = state.mines.find((m) => m.x === hover.x && m.y === hover.y);
  if (mine) {
    const who = mine.lordHold ? "vom Fürsten besetzt" : mine.owner == null ? "frei" : mine.owner === turn ? "dein Anspruch" : "gegnerisch";
    return `${terrain} ${hover.x},${hover.y} · ${RES_LABEL[mine.resource]} +${mine.yield}/Tag · ${who} · ${march}`;
  }
  const monster = state.monsters.find((m) => m.x === hover.x && m.y === hover.y);
  if (monster) {
    return `${terrain} ${hover.x},${hover.y} · ${monster.name} · Macht ${power(monster.army)} gegen ${power(state.players[turn].hero.army)} · ${march}`;
  }
  const chest = state.chests.find((c) => c.x === hover.x && c.y === hover.y);
  if (chest) {
    const loot = chest.art ? ARTS[chest.art].name : "leer";
    const gold = chest.gold ? `${chest.gold} Gold` : "";
    return `${terrain} ${hover.x},${hover.y} · ${[gold, loot].filter(Boolean).join(" · ") || "Truhe"} · ${march}`;
  }
  const site = state.sites.find((s) => s.x === hover.x && s.y === hover.y && !s.used);
  if (site) return `${terrain} ${hover.x},${hover.y} · ${site.title} · ${march}`;
  if (state.lord?.alive && state.lord.x === hover.x && state.lord.y === hover.y) {
    return `${terrain} ${hover.x},${hover.y} · ${state.lord.name} · Macht ${power(state.lord.army)} · ${march}`;
  }
  return `${terrain} ${hover.x},${hover.y} · ${march}`;
}

const NO_REACH = new Set<string>();
const NO_PATH: PathNode[] = [];

function playBlip(ctxRef: { current: AudioContext | null }, freq: number, enabled = true, volume = 0.7) {
  if (!enabled || volume <= 0) return;
  try {
    const ctx = ctxRef.current ?? new AudioContext();
    ctxRef.current = ctx;
    if (ctx.state === "suspended") void ctx.resume();
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = "triangle";
    o.frequency.value = freq;
    g.gain.value = Math.max(0.002, 0.05 * volume);
    o.connect(g);
    g.connect(ctx.destination);
    o.start();
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.07);
    o.stop(ctx.currentTime + 0.08);
  } catch {
    /* audio optional */
  }
}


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

const ARENA_W = 640;
const ARENA_H = 360;
const ARENA_Y_TOP = 112;
const ARENA_Y_BOT = 344;

function arenaPt(col: number, row: number): { x: number; y: number } {
  const t = Math.pow(Math.max(0, Math.min(1, row / COMBAT_GRID_ROWS)), 1.18);
  const y = ARENA_Y_TOP + t * (ARENA_Y_BOT - ARENA_Y_TOP);
  const halfW = 224 + t * (308 - 224);
  const x = ARENA_W / 2 - halfW + (col / COMBAT_GRID_COLS) * (halfW * 2);
  return { x: Number(x.toFixed(1)), y: Number(y.toFixed(1)) };
}

function arenaQuadPts(col: number, row: number): string {
  const tl = arenaPt(col, row);
  const tr = arenaPt(col + 1, row);
  const br = arenaPt(col + 1, row + 1);
  const bl = arenaPt(col, row + 1);
  return `${tl.x},${tl.y} ${tr.x},${tr.y} ${br.x},${br.y} ${bl.x},${bl.y}`;
}

const ARENA_ROW_SCALE = [0.84, 0.90, 0.96, 1.03, 1.10] as const;
const ARENA_ROW_ATMO = [
  "brightness(0.90) contrast(0.94) saturate(0.88)",
  "brightness(0.94) contrast(0.97) saturate(0.94)",
  "brightness(0.98) contrast(1.00)",
  "brightness(1.01) contrast(1.02)",
  "brightness(1.04) contrast(1.05)",
] as const;

const ARENA_PROP_ART: Record<CombatPropKind, { src: string; w: number; h: number }> = {
  oil_barrel: { src: "/game/props/oil_barrel.webp", w: 34, h: 42 },
  water_cask: { src: "/game/props/water_cask.webp", w: 36, h: 42 },
  rune_pylon: { src: "/game/props/rune_pylon.webp", w: 34, h: 56 },
  crumbling_pillar: { src: "/game/props/pillar.webp", w: 38, h: 58 },
  siege_gate: { src: "/game/props/cover_barricade.webp", w: 46, h: 44 },
};

function arenaCellFoot(col: number, row: number): { x: number; y: number; scale: number } {
  const p = arenaPt(col + 0.5, row + 0.72);
  const idx = Math.max(0, Math.min(ARENA_ROW_SCALE.length - 1, Math.round(row)));
  return { x: p.x, y: p.y, scale: ARENA_ROW_SCALE[idx] };
}

function arenaBiomeTheme(c: NonNullable<Game["combat"]>) {
  if (c.arenaMod === "runestone") {
    return { bg: "/game/arena-ruins.webp", fallbackBg: "/game/combat-bg-runestone.jpg", rim: "rgba(167, 139, 250, 0.32)", shadowSkew: 30, shadowLen: 0.46, bounceColor: "#2b2626" };
  }
  if (c.kind === "siege" || c.siegeState || c.terrain === "road" || c.arenaMod === "ruins") {
    return { bg: "/game/arena-ruins.webp", fallbackBg: "/game/combat-bg-ruins.jpg", rim: "rgba(251, 191, 36, 0.28)", shadowSkew: 30, shadowLen: 0.46, bounceColor: "#2b2626" };
  }
  if (c.terrain === "mountain" || c.arenaMod === "highground") {
    return { bg: "/game/arena-mountain.webp", fallbackBg: "/game/combat-bg-highground.jpg", rim: "rgba(186, 230, 253, 0.30)", shadowSkew: 34, shadowLen: 0.52, bounceColor: "#2d3642" };
  }
  if (c.terrain === "forest") {
    return { bg: "/game/arena-forest.webp", fallbackBg: "/game/combat-bg-highground.jpg", rim: "rgba(134, 239, 172, 0.26)", shadowSkew: 20, shadowLen: 0.36, bounceColor: "#18291f" };
  }
  if (c.terrain === "sand" || c.arenaMod === "ashfog" || c.arenaMod === "bloodground") {
    return {
      bg: "/game/arena-sand.webp",
      fallbackBg: c.arenaMod === "bloodground" ? "/game/combat-bg-bloodground.jpg" : "/game/combat-bg-ashfog.jpg",
      rim: c.arenaMod === "bloodground" ? "rgba(248, 113, 113, 0.30)" : "rgba(253, 224, 71, 0.26)",
      shadowSkew: 40,
      shadowLen: 0.58,
      bounceColor: "#4a3721",
    };
  }
  return { bg: "/game/arena-grass.webp", fallbackBg: "/game/combat-bg.jpg", rim: "rgba(217, 249, 157, 0.26)", shadowSkew: 28, shadowLen: 0.42, bounceColor: "#263823" };
}

const SURFACE_STYLE: Record<SurfaceId, { fill: string; stroke: string; badge: string }> = {
  none: { fill: "transparent", stroke: "transparent", badge: "" },
  fire: { fill: "rgba(220, 38, 38, 0.24)", stroke: "rgba(249, 115, 22, 0.72)", badge: "border-orange-500/70 bg-orange-950/75 text-orange-200" },
  water: { fill: "rgba(2, 132, 199, 0.24)", stroke: "rgba(56, 189, 248, 0.72)", badge: "border-sky-400/70 bg-sky-950/75 text-sky-200" },
  oil: { fill: "rgba(41, 37, 36, 0.45)", stroke: "rgba(180, 120, 24, 0.68)", badge: "border-amber-600/70 bg-stone-950/85 text-amber-200" },
  steam: { fill: "rgba(203, 213, 225, 0.20)", stroke: "rgba(226, 232, 240, 0.55)", badge: "border-slate-300/60 bg-slate-900/75 text-slate-200" },
  electrified: { fill: "rgba(124, 58, 237, 0.26)", stroke: "rgba(56, 189, 248, 0.85)", badge: "border-violet-400/80 bg-violet-950/80 text-sky-200" },
};

const GRID_TILE_STYLE: Record<GridTileSurface, { fill: string; stroke: string }> = {
  none: { fill: "rgba(18, 12, 16, 0.14)", stroke: "rgba(236, 226, 204, 0.13)" },
  grass: { fill: "rgba(132, 108, 46, 0.20)", stroke: "rgba(180, 148, 72, 0.34)" },
  fire: { fill: "rgba(220, 38, 38, 0.34)", stroke: "rgba(249, 115, 22, 0.85)" },
  ash: { fill: "rgba(24, 20, 22, 0.42)", stroke: "rgba(120, 113, 108, 0.32)" },
  oil: { fill: "rgba(28, 22, 24, 0.56)", stroke: "rgba(180, 120, 24, 0.65)" },
  water: { fill: "rgba(2, 132, 199, 0.32)", stroke: "rgba(56, 189, 248, 0.72)" },
  steam: { fill: "rgba(203, 213, 225, 0.24)", stroke: "rgba(226, 232, 240, 0.55)" },
  electrified: { fill: "rgba(124, 58, 237, 0.36)", stroke: "rgba(56, 189, 248, 0.92)" },
  rubble: { fill: "rgba(87, 83, 78, 0.42)", stroke: "rgba(168, 162, 158, 0.55)" },
};

const SOUND_KIND_SET = new Set<string>(SOUND_KINDS);

function propSfxOf(kind: CombatPropKind): SoundKind {
  if (kind === "oil_barrel") return "oilbarrel";
  if (kind === "water_cask") return "waterbarrel";
  if (kind === "rune_pylon") return "chainlightning";
  if (kind === "siege_gate") return "wallSlam";
  return "pillar";
}

export function Kronmark() {
  const [state, dispatch] = useReducer(reducer, undefined, () => newGame(3, "foe", MAP_W, "kronmark", { gameMode: "solo" }));
  const [hover, setHover] = useState<{ x: number; y: number } | null>(null);
  const [canLoad, setCanLoad] = useState(false);
  const [hire, setHire] = useState<Record<string, number>>({ pike: 1, bow: 1, rider: 1 });
  const [menu, setMenu] = useState(true);
  const [zoom, setZoom] = useState(1);
  const [uiScale, setUiScale] = useState(1);
  const [panelAlpha, setPanelAlpha] = useState(0.94);
  const [showSet, setShowSet] = useState(false);
  const [showMainMenu, setShowMainMenu] = useState(false);
  const [showCouncil, setShowCouncil] = useState(false);
  const [showTechTree, setShowTechTree] = useState(false);


  const [showEco, setShowEco] = useState(false);
  const [showReliquary, setShowReliquary] = useState(false);
  const [showWorldIntel, setShowWorldIntel] = useState(false);
  const [showCampaign, setShowCampaign] = useState(false);
  const [relTab, setRelTab] = useState<"evo" | "forge">("evo");
  const [transTarget, setTransTarget] = useState<ArtId | "">("");
  const [transSac, setTransSac] = useState<ArtId | "">("");
  const [ecoTab, setEcoTab] = useState<"fortress" | "market">("fortress");
  const [ecoTownId, setEcoTownId] = useState<number | null>(null);
  const [ecoPickSlot, setEcoPickSlot] = useState<number | null>(null);
  const [routeTargetTownId, setRouteTargetTownId] = useState<number | null>(null);
  const [hoverGridCell, setHoverGridCell] = useState<{ x: number; y: number } | null>(null);
  const [menuTab, setMenuTab] = useState<"game" | "audio" | "chronicle" | "help">("game");
  const [slots, setSlots] = useState<(SaveSlotMeta | null)[]>(() => listSaveSlots());
  const [autoMeta, setAutoMeta] = useState<AutosaveMeta | null>(() => getAutosaveMeta());
  const [importText, setImportText] = useState("");
  const [slotNotice, setSlotNotice] = useState<string | null>(null);
  const [saveToast, setSaveToast] = useState<string | null>(null);
  const showSaveToast = (msg: string) => {
    setSaveToast(msg);
    window.setTimeout(() => setSaveToast((cur) => (cur === msg ? null : cur)), 6000);
  };
  const loadBestSaveWithNotice = () => {
    if (typeof window === "undefined") return;
    const res = loadBestAutosave(window.localStorage);
    if (res.ok) {
      dispatch({ type: "replace", game: res.game });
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
  const refreshSlots = () => {
    setSlots(listSaveSlots());
    setAutoMeta(getAutosaveMeta());
  };
  const [seedInput, setSeedInput] = useState("");
  const [seedMsg, setSeedMsg] = useState<string | null>(null);
  const [yieldLens, setYieldLens] = useState(true);
  const [hoverUnitIdx, setHoverUnitIdx] = useState<number | null>(null);
  const [hoverPropId, setHoverPropId] = useState<string | null>(null);
  const [flashUnit, setFlashUnit] = useState<{ idx: number; kind: "hit" | "spell" } | null>(null);
  const [soundOn, setSoundOn] = useState(true);
  const [volume, setVolume] = useState(0.7);
  const [uiSfx, setUiSfx] = useState(true);
  const [combatSfx, setCombatSfx] = useState(true);
  const [ambientOn, setAmbientOn] = useState(false);
  const [smoothAnim, setSmoothAnim] = useState(true);
  const [sidebarWidth, setSidebarWidth] = useState(320);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [armedSpell, setArmedSpell] = useState<SpellId | null>(null);
  const [armedAbility, setArmedAbility] = useState(false);
  const [combatDrawerOpen, setCombatDrawerOpen] = useState(false);
  const [combatSpellTrayOpen, setCombatSpellTrayOpen] = useState(false);
  const [activeAnim, setActiveAnim] = useState<CombatAction | null>(null);
  const [walkingUnits, setWalkingUnits] = useState<Record<number, number>>({});
  const unitPosRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const physCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const physEngineRef = useRef<ArenaPhysics25D | null>(null);
  const lastSeqRef = useRef<number>(0);
  const [townTab, setTownTab] = useState<"build" | "army" | "gear" | "garrison">("build");
  const [heroNameInput, setHeroNameInput] = useState("Vaelen Ascheklinge");
  const [heroSigil, setHeroSigil] = useState("👑");
  const [startFaction, setStartFaction] = useState<PlayableFactionId>("crown");
  const [startOrigin, setStartOrigin] = useState<HeroOriginId>("warlord");
  const [startTraits, setStartTraits] = useState<HeroTraitId[]>(["tactician", "bloodblade"]);
  const [startDoctrine, setStartDoctrine] = useState<DoctrineId>("ash_inquisitor");
  const [startEpithet, setStartEpithet] = useState<string>(HERO_EPITHETS[0].id);
  const [p2NameInput, setP2NameInput] = useState("Seraphina Aschevogt");
  const [p2Doctrine, setP2Doctrine] = useState<DoctrineId>("iron_technocrat");
  const [editorPlayerTab, setEditorPlayerTab] = useState<0 | 1>(0);
  const [editorSectionTab, setEditorSectionTab] = useState<"origin" | "doctrine" | "world">("origin");
  const [combatPopups, setCombatPopups] = useState<{ id: number; idx: number; text: string; tone: "hit" | "spell" }[]>([]);
  const pushPopup = (idx: number, text: string, tone: "hit" | "spell") => {
    const id = Date.now() + Math.random();
    setCombatPopups((prev) => [...prev.slice(-6), { id, idx, text, tone }]);
    window.setTimeout(() => {
      setCombatPopups((prev) => prev.filter((p) => p.id !== id));
    }, 1050);
  };
  const [stance, setStance] = useState<Stance>("foe");
  const [gameMode, setGameMode] = useState<GameMode>("solo");
  const coopMode = gameMode === "coop";
  const [reachToast, setReachToast] = useState<string | null>(null);
  const reachToastTimerRef = useRef<number | null>(null);
  const shownBattleIdsRef = useRef<Set<string>>(new Set());
  const [startOaths, setStartOaths] = useState<ExpeditionOathId[]>([]);
  const [shareSeedInput, setShareSeedInput] = useState("");
  const [seedApplyMsg, setSeedApplyMsg] = useState<string | null>(null);
  const [coopFlash, setCoopFlash] = useState(false);
  const [introOpen, setIntroOpen] = useState(false);
  const [introIdx, setIntroIdx] = useState(0);
  const [fastAnim, setFastAnim] = useState(false);
  const [mapLens, setMapLensState] = useState<MapLens>("normal");
  const [perfAutoAdjusted, setPerfAutoAdjusted] = useState<string | null>(null);
  const [finisherActive, setFinisherActive] = useState(false);
  const [gfxQuality, setGfxQualityState] = useState<GfxQuality>(() => {
    try {
      const saved = localStorage.getItem("kronmark-gfx");
      if (saved === "ultra" || saved === "high" || saved === "perf") return saved;
    } catch {
      /* ignore */
    }
    return "ultra";
  });
  const gfxQualityRef = useRef<GfxQuality>(gfxQuality);

  // 2.5D Zero-GC Physics RAF loop (only active during combat; 0 React re-renders/frame)
  useEffect(() => {
    if (state.mode !== "combat") {
      physEngineRef.current?.clear();
      return;
    }
    if (!physEngineRef.current) physEngineRef.current = new ArenaPhysics25D(ARENA_W, ARENA_H);
    const engine = physEngineRef.current;
    const reduced = typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    engine.setConfig(gfxQuality, Boolean(reduced));

    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      const canvas = physCanvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext("2d");
        if (ctx) engine.stepAndRender(ctx, dt);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [state.mode, gfxQuality]);

  // Trigger ballistic arcs, rigid-body debris bursts & radial shockwaves on every combat action
  useEffect(() => {
    if (!activeAnim || activeAnim.kind === "wait" || !state.combat) return;
    if (!physEngineRef.current) physEngineRef.current = new ArenaPhysics25D(ARENA_W, ARENA_H);
    const engine = physEngineRef.current;
    const c = state.combat;
    const posOf = (idx?: number | null) => {
      if (idx == null || !c.units[idx]) return { x: 320, y: 228 };
      const u = c.units[idx];
      if (typeof u.x === "number" && typeof u.y === "number") {
        const fp = arenaCellFoot(u.x, u.y);
        return { x: fp.x, y: fp.y - 16 };
      }
      return { x: u.side === 0 ? 150 : 490, y: 228 };
    };
    const aPos = posOf(activeAnim.actorIdx);
    const tPos = posOf(activeAnim.targetIdx);
    const dirX = tPos.x >= aPos.x ? 1 : -1;
    const actor = c.units[activeAnim.actorIdx];
    const isRanged = actor ? UNITS[actor.unitId].ranged : false;

    if (activeAnim.kind === "prop") {
      engine.spawnDebrisBurst(tPos.x, tPos.y, 24, "wood", dirX, 1.15);
      engine.spawnDebrisBurst(tPos.x, tPos.y, 14, "ember", dirX, 1.0);
      engine.spawnShockwave(tPos.x, tPos.y, "#f97316", 128, 300);
      sfx("debrisWood");
      sfx("shockwave");
    } else if (activeAnim.kind === "spell") {
      const psyTag = activeAnim.statusTag;
      const isPsy = Boolean((activeAnim.spellId && activeAnim.spellId in SPELLS && isPsySpell(activeAnim.spellId as SpellId)) || psyTag?.startsWith("psy_"));
      if (psyTag === "psy_telekinesis") {
        engine.spawnBallisticArc(aPos.x, aPos.y, tPos.x, tPos.y, "bolt", "#e879f9");
        engine.spawnShockwave(tPos.x, tPos.y, "#38bdf8", 136, 300);
        engine.spawnShockwave(tPos.x, tPos.y, "#d946ef", 96, 240);
        engine.spawnDebrisBurst(tPos.x, tPos.y, 14, "spark", dirX, 1.15);
      } else if (psyTag === "psy_mind_rend") {
        engine.spawnBallisticArc(aPos.x, aPos.y, tPos.x, tPos.y, "bolt", "#d946ef");
        engine.spawnShockwave(tPos.x, tPos.y, "#c026d3", 128, 280);
        engine.spawnDebrisBurst(tPos.x, tPos.y, 12, "spark", dirX, 1.0);
      } else if (psyTag === "psy_shatter_will") {
        engine.spawnBallisticArc(aPos.x, aPos.y, tPos.x, tPos.y, "bolt", "#f43f5e");
        engine.spawnShockwave(tPos.x, tPos.y, "#e879f9", 112, 260);
      } else if (psyTag === "psy_aegis" || psyTag === "psy_precognition") {
        engine.spawnShockwave(tPos.x, tPos.y, psyTag === "psy_aegis" ? "#22d3ee" : "#e879f9", 124, 300);
        engine.spawnShockwave(tPos.x, tPos.y, "#a855f7", 84, 220);
      } else if (isPsy) {
        engine.spawnBallisticArc(aPos.x, aPos.y, tPos.x, tPos.y, "bolt", "#e879f9");
        engine.spawnShockwave(tPos.x, tPos.y, "#38bdf8", 122, 270);
      } else {
        engine.spawnBallisticArc(aPos.x, aPos.y, tPos.x, tPos.y, "bolt", "#38bdf8");
        engine.spawnShockwave(tPos.x, tPos.y, "#a855f7", 118, 260);
      }
      sfx("shockwave");
    } else if (activeAnim.kind === "ability") {
      engine.spawnBallisticArc(aPos.x, aPos.y, tPos.x, tPos.y, "flask", "#f97316");
      engine.spawnDebrisBurst(tPos.x, tPos.y, 18, "spark", dirX, 1.1);
      engine.spawnShockwave(tPos.x, tPos.y, "#f97316", 110, 250);
    } else if (isRanged) {
      engine.spawnBallisticArc(aPos.x, aPos.y, tPos.x, tPos.y, "arrow", "#f6c96a");
    } else {
      const heavy = Boolean(activeAnim.flanking || (activeAnim.dmg ?? 0) >= 35);
      engine.spawnDebrisBurst(tPos.x, tPos.y, heavy ? 20 : 12, "metal", dirX, heavy ? 1.15 : 0.85);
      engine.spawnDebrisBurst(tPos.x, tPos.y, heavy ? 12 : 6, "slag", dirX, 0.9);
      if (heavy) {
        engine.spawnShockwave(tPos.x, tPos.y, "#f6c96a", 95, 220);
        sfx("debrisMetal");
        sfx("shockwave");
      }
    }
    if (activeAnim.knockback) {
      const kb = activeAnim.knockback;
      const kfp = arenaCellFoot(kb.to.x, kb.to.y);
      const kx = kfp.x;
      const ky = kfp.y - 12;
      if (kb.collision === "wall" || kb.collision === "unit") {
        engine.spawnDebrisBurst(kx, ky, 22, "metal", dirX, 1.25);
        engine.spawnDebrisBurst(kx, ky, 12, "slag", -dirX, 1.0);
        engine.spawnShockwave(kx, ky, "#ef4444", 122, 310);
        sfx("wallSlam");
      } else if (kb.collision === "prop") {
        engine.spawnDebrisBurst(kx, ky, 22, "wood", dirX, 1.2);
        engine.spawnShockwave(kx, ky, "#f97316", 118, 280);
        sfx("debrisWood");
        sfx("shockwave");
      } else if (kb.moved) {
        engine.spawnDebrisBurst(kx, ky, 10, activeAnim.statusTag === "psy_telekinesis" ? "spark" : "slag", dirX, 0.95);
        if (activeAnim.statusTag === "psy_telekinesis") {
          engine.spawnShockwave(kx, ky, "#38bdf8", 92, 240);
        }
      }
    }
    if (activeAnim.gateBreachedNow && c.siegeState) {
      const gfp = arenaCellFoot(c.siegeState.wallCol, c.siegeState.gateRow);
      const gx = gfp.x;
      const gy = gfp.y - 12;
      engine.spawnDebrisBurst(gx, gy, 28, "metal", 1, 1.35);
      engine.spawnDebrisBurst(gx, gy, 24, "wood", -1, 1.25);
      engine.spawnDebrisBurst(gx, gy, 18, "slag", 0, 1.15);
      engine.spawnShockwave(gx, gy, "#f59e0b", 150, 360);
      engine.spawnShockwave(gx, gy, "#ef4444", 110, 280);
      engine.triggerFinisherSlowmo(240);
      sfxStinger("gateBreach", "wallSlam");
    }
    const targetAfter = activeAnim.targetIdx != null ? stateRef.current.combat?.units[activeAnim.targetIdx] : null;
    const isFinisher =
      Boolean(targetAfter && targetAfter.count <= 0) ||
      Boolean(activeAnim.knockback && (activeAnim.knockback.collision === "wall" || activeAnim.knockback.collision === "prop") && activeAnim.knockback.impactDmgTarget > 0);
    const isPsyAnim = Boolean(activeAnim.statusTag?.startsWith("psy_"));
    const hitstopMs = isFinisher ? 80 : activeAnim.flanking || activeAnim.kind === "spell" || activeAnim.kind === "ability" ? 60 : 45;
    const flashCol = isPsyAnim ? "#38bdf8" : activeAnim.flanking || isFinisher ? "#9f181c" : "#fff4e0";
    engine.triggerHitstop(hitstopMs);
    engine.triggerImpactFlash(flashCol, isFinisher ? 75 : 50);
    if (isFinisher) {
      engine.triggerFinisherSlowmo(260);
      sfxStinger("finisherHit", "e33HeavyImpact");
      setFinisherActive(true);
      window.setTimeout(() => setFinisherActive(false), 540);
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
  useEffect(() => {
    if (state.mode !== "victory") return;
    const key = `${state.seed}-${state.day}-${state.winner ?? "none"}`;
    if (chronicleSavedRef.current === key) return;
    chronicleSavedRef.current = key;
    const seals = getSevenSealsSummary(state);
    const outcome = seals.sealedCount >= 7 ? "sealed" : state.winner === 0 || state.coop ? "victory" : "defeat";
    try {
      recordExpeditionChronicle(state, outcome);
    } catch {
      /* ignore storage errors */
    }
  }, [state]);
  useEffect(() => {
    setMapLens(mapLens);
  }, [mapLens]);
  useEffect(() => {
    const onLensKey = (e: KeyboardEvent) => {
      if (stateRef.current.mode !== "map") return;
      if (e.key === "F1") { e.preventDefault(); setMapLensState("normal"); sfx("click"); }
      else if (e.key === "F2") { e.preventDefault(); setMapLensState("trade"); sfx("click"); }
      else if (e.key === "F3") { e.preventDefault(); setMapLensState("order"); sfx("click"); }
      else if (e.key === "F4") { e.preventDefault(); setMapLensState("ai"); sfx("click"); }
    };
    window.addEventListener("keydown", onLensKey);
    return () => window.removeEventListener("keydown", onLensKey);
  }, []);
  useEffect(() => {
    gfxQualityRef.current = gfxQuality;
    setGfxQuality(gfxQuality);
    try {
      localStorage.setItem("kronmark-gfx", gfxQuality);
    } catch {
      /* ignore */
    }
  }, [gfxQuality]);
  const [lastAutosaveAt, setLastAutosaveAt] = useState<string | null>(null);
  const tabFocusRef = useRef<"hero" | "town">("hero");
  const [difficulty, setDifficulty] = useState<Difficulty>("kronmark");
  const [mapSize, setMapSize] = useState<number>(MAP_W);
  const zoomRef = useRef(1);
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const camRef = useRef({ x: 280, y: 40 });
  const camTargetRef = useRef<{ x: number; y: number } | null>(null);
  const smoothAnimRef = useRef(true);
  const soundOnRef = useRef(true);
  const volumeRef = useRef(0.7);
  const uiSfxRef = useRef(true);
  const combatSfxRef = useRef(true);
  const resizingRef = useRef(false);
  smoothAnimRef.current = smoothAnim;
  soundOnRef.current = soundOn;
  volumeRef.current = volume;
  uiSfxRef.current = uiSfx;
  combatSfxRef.current = combatSfx;
  useEffect(() => {
    const c = state.combat;
    if (!c) {
      unitPosRef.current.clear();
      setWalkingUnits({});
      return;
    }
    const moved: number[] = [];
    const prevMap = unitPosRef.current;
    const nextMap = new Map<number, { x: number; y: number }>();
    c.units.forEach((u, i) => {
      if (u.count <= 0 || u.x == null || u.y == null) return;
      nextMap.set(i, { x: u.x, y: u.y });
      const prev = prevMap.get(i);
      if (prev && (prev.x !== u.x || prev.y !== u.y)) {
        moved.push(i);
        const dir = u.x >= prev.x ? 1 : -1;
        const fp = arenaCellFoot(u.x, u.y);
        const fx = fp.x;
        const fy = fp.y;
        physEngineRef.current?.spawnDebrisBurst(fx, fy, 4, "wood", dir, 0.35);
      }
    });
    unitPosRef.current = nextMap;
    if (moved.length > 0) {
      const stamp = Date.now();
      setWalkingUnits((cur) => {
        const out = { ...cur };
        for (const idx of moved) out[idx] = stamp;
        return out;
      });
      const tid = window.setTimeout(() => {
        setWalkingUnits((cur) => {
          const out = { ...cur };
          for (const idx of moved) if (out[idx] === stamp) delete out[idx];
          return out;
        });
      }, 390);
      return () => window.clearTimeout(tid);
    }
  }, [state.combat]);

  useEffect(() => {
    const la = state.combat?.lastAction;
    if (!la || la.seq === lastSeqRef.current) return;
    lastSeqRef.current = la.seq;
    setActiveAnim(la);
    if (la.kind !== "wait" && soundOn) {
      sfx("e33Windup");
      const heavy = la.kind === "prop" || la.kind === "spell" || la.kind === "ability" || Boolean(la.flanking) || la.killedAll;
      const delayMs = fastAnim ? 75 : 120;
      window.setTimeout(() => sfx(heavy ? "e33HeavyImpact" : "e33Impact"), delayMs);
    }
    if (la.targetIdx != null) {
      const tone: "hit" | "spell" = la.kind === "spell" || la.kind === "ability" ? "spell" : "hit";
      setFlashUnit({ idx: la.targetIdx, kind: tone });
      const tag =
        la.kind === "ability"
          ? `⚡ -${la.dmg}${la.killed > 0 ? ` (☠${la.killed})` : ""}`
          : la.kind === "spell"
            ? (la.statusTag === "psy_mind_rend"
                ? `✦ Gedankenriss -${la.dmg}`
                : la.statusTag === "psy_telekinesis"
                  ? (la.dmg > 0 ? `✦ Telekinese -${la.dmg}` : "✦ Telekinese")
                  : la.statusTag === "psy_aegis"
                    ? "◈ Geistbarriere"
                    : la.statusTag === "psy_shatter_will"
                      ? "💔 Willensbruch"
                      : la.statusTag === "psy_precognition"
                        ? "👁 Präkognition"
                        : la.dmg > 0 ? `⚡ -${la.dmg}` : "✦ Zauber")
            : `${la.flanking ? "⚔ Flanke -" : "⚔ -"}${la.dmg}${la.killed > 0 ? ` (☠${la.killed})` : ""}`;
      pushPopup(la.targetIdx, tag, tone);
    }
    const tid = window.setTimeout(() => {
      setActiveAnim((cur) => (cur?.seq === la.seq ? null : cur));
      setFlashUnit(null);
    }, 440);
    return () => window.clearTimeout(tid);
  }, [state.combat?.lastAction?.seq]);

  useEffect(() => {
    setArmedAbility(false);
  }, [state.combat?.lastAction?.seq, state.combat?.round, state.mode]);

  useEffect(() => {
    const active = soundOn && ambientOn && state.mode !== "title";
    const mode =
      state.mode === "combat"
        ? "combat"
        : currentWeekEvent(state).id === "bloodmoon"
          ? "bloodmoon"
          : "normal";
    setAmbient(active, Math.min(0.45, volume * 0.45), mode);
    return () => setAmbient(false, 0, "normal");
  }, [soundOn, ambientOn, volume, state.mode, state.day, state.seed]);

  useEffect(() => {
    const zone = !soundOn
      ? null
      : introOpen
        ? "intro"
        : state.mode === "combat"
          ? (state.combat?.arenaMod ?? null)
          : null;
    setBattleZone(zone, Math.min(0.38, volume * 0.38));
    return () => setBattleZone(null, 0);
  }, [soundOn, volume, introOpen, state.mode, state.combat?.arenaMod]);

  useEffect(() => {
    if (!introOpen || !soundOn) return;
    const stingers: SoundKind[] = ["relicawaken", "warhorn", "irongong", "warhorn", "titleimpact"];
    const sk = stingers[introIdx];
    if (sk) sfx(sk);
  }, [introOpen, introIdx, soundOn, volume]);

  useEffect(() => {
    try {
      if (!localStorage.getItem("kronmark-intro-seen")) {
        setIntroOpen(true);
        setIntroIdx(0);
      }
      const meta = getAutosaveMeta();
      if (meta?.savedAt) {
        const d = new Date(meta.savedAt);
        setLastAutosaveAt(`${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`);
      }
    } catch {
      /* ignore */
    }
  }, []);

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

  useEffect(() => {
    if (state.mode === "map" && state.day >= 1) {
      const now = new Date();
      setLastAutosaveAt(`${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`);
    }
  }, [state.day, state.turn, state.mode]);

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
  const audioRef = useRef<AudioContext | null>(null);
  stateRef.current = state;

  const reach = useMemo(() => reachable(state), [state]);
  const reachSet = useMemo(() => new Set(reach.keys()), [reach]);
  const path: PathNode[] = useMemo(() => {
    if (!hover || state.mode !== "map") return NO_PATH;
    return findPath(state, hover.x, hover.y) ?? NO_PATH;
  }, [hover, state]);
  hoverRef.current = hover;
  pathRef.current = path;
  reachRef.current = reachSet;

  useEffect(() => {
    setCanLoad(!!loadGame());
    try {
      const raw = localStorage.getItem("kronmark-ui");
      if (!raw) return;
      const saved = JSON.parse(raw) as {
        menu?: boolean;
        zoom?: number;
        ui?: number;
        alpha?: number;
        soundOn?: boolean;
        volume?: number;
        uiSfx?: boolean;
        combatSfx?: boolean;
        smoothAnim?: boolean;
        sidebarWidth?: number;
      };
      if (saved.menu != null) setMenu(saved.menu);
      if (saved.zoom) {
        setZoom(saved.zoom);
        zoomRef.current = saved.zoom;
        setViewZoom(saved.zoom);
      }
      if (saved.ui) setUiScale(saved.ui);
      if (saved.alpha) setPanelAlpha(saved.alpha);
      if (saved.soundOn != null) setSoundOn(saved.soundOn);
      if (saved.volume != null) setVolume(saved.volume);
      if (saved.uiSfx != null) setUiSfx(saved.uiSfx);
      if (saved.combatSfx != null) setCombatSfx(saved.combatSfx);
      if (saved.smoothAnim != null) setSmoothAnim(saved.smoothAnim);
      if ((saved as { yieldLens?: boolean }).yieldLens != null) {
        const yl = Boolean((saved as { yieldLens?: boolean }).yieldLens);
        setYieldLens(yl);
        setShowYields(yl);
      }
      if (saved.sidebarWidth) setSidebarWidth(Math.max(220, Math.min(460, saved.sidebarWidth)));
    } catch {
      /* ignore broken settings */
    }
  }, []);

  useEffect(() => {
    setShowYields(yieldLens);
    const id = window.setTimeout(() => {
      try {
        localStorage.setItem(
          "kronmark-ui",
          JSON.stringify({ menu, zoom, ui: uiScale, alpha: panelAlpha, soundOn, volume, uiSfx, combatSfx, smoothAnim, yieldLens, sidebarWidth }),
        );
      } catch {
        /* ignore quota errors */
      }
    }, 220);
    return () => window.clearTimeout(id);
  }, [menu, zoom, uiScale, panelAlpha, soundOn, volume, uiSfx, combatSfx, smoothAnim, yieldLens, sidebarWidth]);

  useEffect(() => {
    if (state.mode === "victory") sfx("victory");
  }, [state.mode]);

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

  useEffect(() => {
    if (state.mode !== "title") saveGame(state);
  }, [state]);

  const lookRef = useRef(false);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    lookRef.current = false;
    const r = el.getBoundingClientRect();
    const h = state.players[state.turn].hero;
    const nextCam = cameraOn(h.x, h.y, r.width, r.height);
    if (smoothAnimRef.current) camTargetRef.current = nextCam;
    else {
      camTargetRef.current = null;
      camRef.current = nextCam;
    }
  }, [state.turn, state.players[state.turn].hero.x, state.players[state.turn].hero.y]);

  useEffect(() => {
    if (state.mode !== "combat" || !state.combat) {
      setArmedSpell(null);
      return;
    }
    const unit = activeUnit(state.combat);
    if (!unit || unit.side !== 1) return;
    const timer = window.setTimeout(() => dispatch({ type: "ai" }), 520);
    return () => window.clearTimeout(timer);
  }, [state.mode, state.combat]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setShowMainMenu((v) => !v);
      }
      if ((e.key === "y" || e.key === "Y") && document.activeElement?.tagName !== "INPUT") {
        setYieldLens((v) => !v);
      }
      if ((e.key === "m" || e.key === "M") && document.activeElement?.tagName !== "INPUT") {
        setMenu((v) => !v);
      }
      if ((e.key === "c" || e.key === "C") && document.activeElement?.tagName !== "INPUT") {
        if (stateRef.current.mode === "map" || stateRef.current.mode === "town") setShowCouncil((v) => !v);
      }
      if ((e.key === "w" || e.key === "W") && document.activeElement?.tagName !== "INPUT") {
        if (stateRef.current.mode === "map" || stateRef.current.mode === "town") {
          setShowEco((v) => !v);
          setShowTechTree(false);
          setShowReliquary(false);
        }
      }
      if ((e.key === "e" || e.key === "E") && document.activeElement?.tagName !== "INPUT") {
        if (stateRef.current.mode === "map" || stateRef.current.mode === "town") {
          setShowReliquary((v) => !v);
          setShowTechTree(false);
          setShowEco(false);
          setShowWorldIntel(false);
        }
      }
      if ((e.key === "d" || e.key === "D") && document.activeElement?.tagName !== "INPUT") {
        if (stateRef.current.mode === "map" || stateRef.current.mode === "town") {
          setShowWorldIntel((v) => !v);
          setShowTechTree(false);
          setShowEco(false);
          setShowReliquary(false);
        }
      }
      if ((e.key === "t" || e.key === "T") && document.activeElement?.tagName !== "INPUT") {
        const own = stateRef.current.towns.find((t) => t.owner === stateRef.current.turn);
        const el = wrapRef.current;
        if (own && el) {
          const r = el.getBoundingClientRect();
          const nextCam = cameraOn(own.x, own.y, r.width, r.height);
          if (smoothAnimRef.current) camTargetRef.current = nextCam;
          else {
            camTargetRef.current = null;
            camRef.current = nextCam;
          }
        }
      }
      if ((e.key === "+" || e.key === "=") && document.activeElement?.tagName !== "INPUT") {
        const next = Math.min(1.75, Math.round((zoomRef.current + 0.1) * 100) / 100);
        zoomRef.current = next;
        setZoom(next);
        setViewZoom(next);
      }
      if (e.key === "-" && document.activeElement?.tagName !== "INPUT") {
        const next = Math.max(0.35, Math.round((zoomRef.current - 0.1) * 100) / 100);
        zoomRef.current = next;
        setZoom(next);
        setViewZoom(next);
      }
      if (e.key === "0" && document.activeElement?.tagName !== "INPUT") {
        zoomRef.current = 1;
        setZoom(1);
        setViewZoom(1);
      }
      if (e.key === "F1") {
        e.preventDefault();
        dispatch({ type: "debug" });
      }
      if (e.key === "Home") {
        lookRef.current = false;
        const el = wrapRef.current;
        if (!el) return;
        const r = el.getBoundingClientRect();
        const h = stateRef.current.players[stateRef.current.turn].hero;
        const nextCam = cameraOn(h.x, h.y, r.width, r.height);
        if (smoothAnimRef.current) camTargetRef.current = nextCam;
        else {
          camTargetRef.current = null;
          camRef.current = nextCam;
        }
      }
      if (e.key === "Escape") {
        setIntroOpen((was) => {
          if (was) {
            try { localStorage.setItem("kronmark-intro-seen", "1"); } catch {}
          }
          return false;
        });
      }
      if (document.activeElement?.tagName !== "INPUT" && document.activeElement?.tagName !== "TEXTAREA") {
        if ((e.key === " " || e.key === "Enter") && stateRef.current.mode === "handoff") {
          e.preventDefault();
          dispatch({ type: "seat" });
          return;
        }
        if (e.key === "Tab" && stateRef.current.mode === "map") {
          e.preventDefault();
          const el = wrapRef.current;
          if (el) {
            const r = el.getBoundingClientRect();
            const st = stateRef.current;
            const ownTown = st.towns.find((t) => t.owner === st.turn);
            const focusTown = tabFocusRef.current === "hero" && ownTown;
            tabFocusRef.current = focusTown ? "town" : "hero";
            const pt = focusTown && ownTown
              ? cameraOn(ownTown.x, ownTown.y, r.width, r.height)
              : cameraOn(st.players[st.turn].hero.x, st.players[st.turn].hero.y, r.width, r.height);
            if (smoothAnimRef.current) camTargetRef.current = pt;
            else {
              camTargetRef.current = null;
              camRef.current = pt;
            }
          }
          return;
        }
        if (e.key === "1") setFastAnim(false);
        if (e.key === "2") setFastAnim(true);
      }
      if (e.key === "Enter" && stateRef.current.mode === "map") dispatch({ type: "end" });
      const dir =
        e.key === "ArrowLeft" ? [-1, 0] : e.key === "ArrowRight" ? [1, 0] : e.key === "ArrowUp" ? [0, -1] : e.key === "ArrowDown" ? [0, 1] : null;
      if (!dir || stateRef.current.mode !== "map") return;
      const h = stateRef.current.players[stateRef.current.turn].hero;
      dispatch({ type: "move", x: h.x + dir[0], y: h.y + dir[1] });
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;
    let frame = 0;
    let lastT = 0;
    let slowFrames = 0;
    const loop = (t: number) => {
      if (lastT > 0 && stateRef.current.mode === "map") {
        const dt = t - lastT;
        if (dt > 28 && dt < 250) {
          slowFrames++;
          if (slowFrames >= 10 && gfxQualityRef.current === "ultra") {
            slowFrames = 0;
            setGfxQualityState("high");
          }
        } else {
          slowFrames = Math.max(0, slowFrames - 1);
        }
      }
      lastT = t;
      const rect = wrap.getBoundingClientRect();
      const dpr = gfxQualityRef.current === "perf" ? 1 : Math.min(2, window.devicePixelRatio || 1);
      const w = Math.max(1, rect.width);
      const h = Math.max(1, rect.height);
      if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
        canvas.width = Math.floor(w * dpr);
        canvas.height = Math.floor(h * dpr);
      }
      if (camTargetRef.current) {
        const tgt = camTargetRef.current;
        const dx = tgt.x - camRef.current.x;
        const dy = tgt.y - camRef.current.y;
        if (Math.abs(dx) < 0.8 && Math.abs(dy) < 0.8) {
          camRef.current = tgt;
          camTargetRef.current = null;
        } else {
          camRef.current = { x: camRef.current.x + dx * 0.16, y: camRef.current.y + dy * 0.16 };
        }
      }
      const g = stateRef.current;
      if (g.mode === "combat" || g.mode === "town") {
        frame = requestAnimationFrame(loop);
        return;
      }
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        setViewZoom(zoomRef.current);
        const showReach = g.mode === "map";
        renderWorld(
          ctx,
          w,
          h,
          g,
          camRef.current,
          hoverRef.current,
          showReach ? reachRef.current : NO_REACH,
          showReach ? pathRef.current : NO_PATH,
          t,
        );
      }
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, []);

  const drag = useRef<{ x: number; y: number; cx: number; cy: number; moved: boolean } | null>(null);

  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    drag.current = { x: e.clientX, y: e.clientY, cx: camRef.current.x, cy: camRef.current.y, moved: false };
  };
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (d) {
      if (Math.hypot(e.clientX - d.x, e.clientY - d.y) > 6) d.moved = true;
      if (d.moved) {
        lookRef.current = true;
        camTargetRef.current = null;
        camRef.current = { x: d.cx + (e.clientX - d.x), y: d.cy + (e.clientY - d.y) };
        return;
      }
    }
    if (stateRef.current.mode !== "map") return;
    const rect = wrapRef.current?.getBoundingClientRect();
    if (rect) {
      setViewZoom(zoomRef.current);
      const local = pickTile(e.clientX - rect.left, e.clientY - rect.top, camRef.current, stateRef.current);
      const prev = hoverRef.current;
      if (local?.x !== prev?.x || local?.y !== prev?.y) setHover(local);
    }
  };
  const onUp = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    drag.current = null;
    if (!d || d.moved || state.mode !== "map") return;
    const rect = wrapRef.current?.getBoundingClientRect();
    if (!rect) return;
    setViewZoom(zoomRef.current);
    const local = pickTile(e.clientX - rect.left, e.clientY - rect.top, camRef.current, stateRef.current);
    const glance = minimapAt(e.clientX - rect.left, e.clientY - rect.top, rect.width, rect.height);
    if (glance) {
      lookRef.current = true;
      const nextMini = cameraOn(glance.x, glance.y, rect.width, rect.height);
      if (smoothAnimRef.current) camTargetRef.current = nextMini;
      else {
        camTargetRef.current = null;
        camRef.current = nextMini;
      }
      return;
    }
    if (!local) return;
    const key = `${local.x},${local.y}`;
    if (!reachRef.current.has(key)) {
      const diag = diagnoseTileReach(stateRef.current, local.x, local.y);
      if (!diag.reachable) {
        sfx("error");
        setReachToast(diag.labelDe);
        if (reachToastTimerRef.current) window.clearTimeout(reachToastTimerRef.current);
        reachToastTimerRef.current = window.setTimeout(() => setReachToast(null), 3200);
        return;
      }
    }
    setReachToast(null);
    sfx("step");
    dispatch({ type: "move", x: local.x, y: local.y });
  };

  const player = current(state);
  const income = incomeOf(state, state.turn);
  const cal = calendar(state.day);
  const town = state.towns.find((t) => t.id === state.focusTown) ?? null;
  const tone = state.turn === 0 ? "text-crimson" : "text-azure";

  return (
    <main className="flex h-screen flex-col bg-ink text-parchment lg:flex-row">
      <div
        ref={wrapRef}
        className="relative min-h-[52vh] flex-1 touch-none lg:min-h-0"
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerLeave={() => {
          drag.current = null;
          setHover(null);
        }}
        onWheel={(e) => {
          e.preventDefault();
          const next = Math.max(0.35, Math.min(1.75, zoomRef.current + (e.deltaY > 0 ? -0.08 : 0.08)));
          zoomRef.current = next;
          setZoom(next);
          setViewZoom(next);
        }}
      >
        <canvas ref={canvasRef} className="h-full w-full" />
        {state.mode !== "title" && !state.combat && (
        <button
          className="fixed top-3 right-3 z-[70] flex items-center gap-2 rounded border-2 border-gold bg-crimson/95 px-3.5 py-2 text-sm font-bold tracking-wide text-parchment shadow-[0_6px_22px_rgba(0,0,0,0.85)] transition hover:bg-crimson active:scale-95"
          title="Hauptmenü öffnen: Optionen, Speichern, Laden & Neubeginn (Esc)"
          onClick={() => setShowMainMenu((v) => !v)}
        >
          <span>☰</span>
          <span>Hauptmenü</span>
        </button>
        )}
        {state.mode !== "title" && !state.combat && (
        <div className="absolute top-24 right-3 z-40 flex flex-col gap-2">
          <button
            className={`btn btn-tiny ${player.hero.mp > 0 && state.mode === "map" ? "border-sky-400/75 text-sky-200" : ""}`}
            title="Kamera auf eigenen Helden zentrieren (Pos1 / Tab)"
            onClick={() => {
              const w = wrapRef.current?.clientWidth ?? 900;
              const h = wrapRef.current?.clientHeight ?? 600;
              const pt = cameraOn(player.hero.x, player.hero.y, w, h);
              if (smoothAnimRef.current) camTargetRef.current = pt;
              else camRef.current = pt;
              sfx("click");
            }}
          >
            Held · {player.hero.mp} MP
          </button>
          <button
            className={`btn btn-tiny ${state.towns.some((t) => t.owner === state.turn && !t.builtToday) ? "btn-primary" : ""}`}
            title="Kamera auf eigene Stadt zentrieren"
            onClick={() => {
              const own = state.towns.find((t) => t.owner === state.turn);
              if (!own) return;
              const w = wrapRef.current?.clientWidth ?? 900;
              const h = wrapRef.current?.clientHeight ?? 600;
              const pt = cameraOn(own.x, own.y, w, h);
              if (smoothAnimRef.current) camTargetRef.current = pt;
              else camRef.current = pt;
              sfx("click");
            }}
          >
            Stadt{state.towns.some((t) => t.owner === state.turn && !t.builtToday) ? " · Bau!" : ""}
          </button>
          <button
            className={`btn btn-tiny ${COUNCIL_TECHS.some((t) => canEnactCouncilTech(state, t.id)) ? "btn-primary" : ""}`}
            title="3×3-Kronrat öffnen (Taste C)"
            disabled={state.mode !== "map" && state.mode !== "town"}
            onClick={() => {
              sfx("click");
              setShowCouncil((v) => !v);
            }}
          >
            Kronrat{COUNCIL_TECHS.some((t) => canEnactCouncilTech(state, t.id)) ? " · Neu!" : ""}
          </button>
          {(() => {
            const rs = getResearchState(state);
            const avail = getAvailableTechs(state).length;
            return (
              <button
                className={`btn btn-tiny ${!rs.active && avail > 0 ? "btn-primary" : ""}`}
                title="3×4-Forschungsbaum & Gnosis öffnen (Taste T)"
                disabled={state.mode !== "map" && state.mode !== "town"}
                onClick={() => {
                  sfx("click");
                  setShowTechTree((v) => !v);
                }}
              >
                ⚗️ {rs.active ? `${TECH_TREE[rs.active.id].name} (${rs.active.daysLeft}T)` : avail > 0 ? "Forschung · Frei!" : "Forschung"}
              </button>
            );
          })()}
          <button
            className={`btn btn-tiny ${showEco ? "btn-primary" : ""}`}
            title="Festungsbau, Steuern, Edikte & Kontor-Handel öffnen (Taste W)"
            disabled={state.mode !== "map" && state.mode !== "town"}
            onClick={() => {
              sfx("click");
              setShowEco((v) => !v);
              setShowTechTree(false);
            }}
          >
            🏛️ Reich
          </button>
          <button
            className={`btn btn-tiny ${showReliquary ? "btn-primary" : ""}`}
            title="Einheiten-Evolution (T1–T4) & Reliquiar-Schmiede öffnen (Taste E)"
            disabled={state.mode !== "map" && state.mode !== "town"}
            onClick={() => {
              sfx("click");
              setShowReliquary((v) => !v);
              setShowTechTree(false);
              setShowEco(false);
            }}
          >
            🔮 Reliquiar
          </button>
          <button
            className={`btn btn-tiny ${showWorldIntel ? "btn-primary" : ""}`}
            title="Welt-KI, Fürst-Calder-Absichten, Diplomatie-Gedächtnis & Gerüchte (Taste D)"
            disabled={state.mode !== "map" && state.mode !== "town"}
            onClick={() => {
              sfx("click");
              setShowWorldIntel((v) => !v);
              setShowTechTree(false);
              setShowEco(false);
              setShowReliquary(false);
            }}
          >
            🕊️ Welt
          </button>
          <button
            className={`btn btn-tiny ${showCampaign ? "btn-primary" : ""}`}
            title="3-Akt-Kampagne & verzweigte Entscheidungen"
            disabled={state.mode !== "map" && state.mode !== "town"}
            onClick={() => {
              sfx("click");
              setShowCampaign((v) => !v);
              setShowWorldIntel(false);
              setShowTechTree(false);
              setShowEco(false);
              setShowReliquary(false);
            }}
          >
            📜 Kampagne{getCampaignState(state).pendingAct != null ? " !" : ""}
          </button>
          <button className="btn btn-tiny" onClick={toggleFullscreen}>
            {isFullscreen ? "Fenster" : "Vollbild"}
          </button>
          <button className={`btn btn-tiny ${yieldLens ? "btn-primary" : ""}`} title="Ertrags-Linse umschalten (Taste Y)" onClick={() => setYieldLens((v) => !v)}>
            {yieldLens ? "Erträge an" : "Erträge aus"}
          </button>
          <button
            className={`btn btn-tiny ${fastAnim ? "btn-primary" : ""}`}
            title="Kampf- & Animations-Tempo umschalten (Tasten 1 / 2)"
            onClick={() => { sfx("click"); setFastAnim((v) => !v); }}
          >
            {fastAnim ? "⚡ Tempo 2×" : "Tempo 1×"}
          </button>
          <button
            className={`btn btn-tiny ${gfxQuality === "ultra" ? "btn-primary" : ""}`}
            title="3D-Grafikstufe umschalten (Ultra / Hoch / Leistung · automatischer 60-FPS-Schutz)"
            onClick={() => {
              sfx("click");
              setGfxQualityState((q) => (q === "ultra" ? "high" : q === "high" ? "perf" : "ultra"));
            }}
          >
            {gfxQuality === "ultra" ? "✨ 3D Ultra" : gfxQuality === "high" ? "✨ 3D Hoch" : "⚡ Leistung"}
          </button>
          <button className="btn btn-tiny" onClick={() => setMenu((v) => !v)}>
            {menu ? "Leiste zu" : "Leiste auf"}
          </button>
          {lastAutosaveAt && (
            <span
              className="rounded border border-gold-dim/40 bg-ink/85 px-2 py-0.5 text-center text-[10px] text-muted"
              title="Letzte automatische Sicherung"
            >
              💾 {lastAutosaveAt}
            </span>
          )}
          <button
            className="btn btn-tiny"
            onClick={() => {
              const next = Math.min(1.75, Math.round((zoomRef.current + 0.1) * 100) / 100);
              zoomRef.current = next;
              setZoom(next);
              setViewZoom(next);
            }}
          >
            Näher
          </button>
          <button
            className="btn btn-tiny"
            onClick={() => {
              const next = Math.max(0.35, Math.round((zoomRef.current - 0.1) * 100) / 100);
              zoomRef.current = next;
              setZoom(next);
              setViewZoom(next);
            }}
          >
            Weiter
          </button>
          <button
            className="btn btn-tiny"
            title="Zoom auf 100 % zurücksetzen"
            onClick={() => {
              zoomRef.current = 1;
              setZoom(1);
              setViewZoom(1);
            }}
          >
            {Math.round(zoom * 100)}%
          </button>
        </div>
        )}
        {state.mode !== "title" && state.mode !== "victory" && (
          <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex items-end gap-3 bg-gradient-to-b from-ink via-ink/80 to-transparent px-3 pt-2 pb-8" style={{ opacity: panelAlpha }}>
            <img
              src={state.turn === 0 ? "/game/hero-red.png" : "/game/hero-blue.png"}
              alt=""
              className="h-16 w-16 object-contain drop-shadow"
            />
            <div className="pb-1">
              <p className={`font-display text-lg leading-none ${tone}`}>{player.hero.name}</p>
              <p className="mt-1 text-xs text-gold">
                Stufe {player.hero.level} · Macht {power(player.hero.army)} · Marsch {player.hero.mp}
              </p>
              <div className="xp mt-1" title={`${player.hero.xp} von ${40 * player.hero.level} Erfahrung`}>
                <span style={{ width: `${Math.min(100, (player.hero.xp / (40 * player.hero.level)) * 100)}%` }} />
              </div>
            </div>
            <ul className="mb-1 ml-auto flex max-w-[60%] flex-wrap justify-end gap-1.5">
              {(() => {
                const we = currentWeekEvent(state);
                const isBm = we.id === "bloodmoon";
                const reg = regionAt(state, player.hero.x, player.hero.y);
                const sea = seasonOfWeek(state.day);
                const seaIcon = sea.id === "thaw" ? "🌱" : sea.id === "harvest" ? "🌾" : sea.id === "bloodfrost" ? "❄" : "🌋";
                return (
                  <>
                    <li className="hud-chip border-gold-dim/70 text-xs text-parchment" title={`${reg.name}: ${reg.trait}`}>
                      <span>⚔ {reg.name}</span>
                    </li>
                    <li className="hud-chip border-gold-dim/70 text-xs text-parchment" title={`${sea.name}: ${sea.effect}`}>
                      <span>{seaIcon} {sea.name}</span>
                    </li>
                    <li
                      className={`hud-chip text-xs ${isBm ? "border-crimson bg-crimson/30 font-semibold text-red-200" : "text-gold"}`}
                      title={we.blurb}
                    >
                      <span>{isBm ? `🩸 ${we.title}` : we.title}</span>
                    </li>
                    {(state.bloodToll ?? 0) > 0 && (
                      <li
                        className="hud-chip border-crimson/70 text-xs text-red-300"
                        title="Gefallene Krieger in dieser Kampagne"
                      >
                        <span>🩸 Blutzoll {state.bloodToll}</span>
                      </li>
                    )}
                  </>
                );
              })()}
              {RES_KEYS.map((key) => {
                const Icon = ICONS[key];
                return (
                  <li key={key} className="hud-chip">
                    <Icon className="size-3.5 text-gold" aria-hidden />
                    <span>{player.resources[key]}</span>
                    {income[key] > 0 && <span className="text-gold">+{income[key]}</span>}
                  </li>
                );
              })}
              {state.chronicle && state.chronicle.length > 0 && (
                <li className="hud-chip border-crimson/60 bg-ink/85 text-xs text-parchment">
                  <button
                    type="button"
                    className="max-w-[260px] truncate text-left hover:text-gold"
                    title="Neuestes Welt-Ereignis – klicken für Chronik & Kampagnen-Analyse"
                    onClick={() => {
                      sfx("click");
                      setMenuTab("chronicle");
                      setShowMainMenu(true);
                    }}
                  >
                    📜 {state.chronicle[state.chronicle.length - 1]}
                  </button>
                </li>
              )}
            </ul>
          </div>
        )}
        {state.offer === state.turn && state.mode !== "combat" && state.mode !== "handoff" && (
          <div className="absolute inset-0 z-20 flex items-center justify-center bg-ink/75 p-4">
            <div className="frame w-full max-w-md p-6">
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
          <div className="absolute inset-0 z-20 flex items-center justify-center bg-ink/75 p-4">
            <div className="frame w-full max-w-md p-6">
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
                          <button className="btn" onClick={() => { sfx("click"); dispatch({ type: "event", pick: "b" }); }}>Karten studieren (+30 XP)</button>
                        </>
                      )}
                      {site.kind === "well" && (
                        <>
                          <button className="btn btn-primary" onClick={() => { sfx("well"); dispatch({ type: "event", pick: "a" }); }}>Trinken (Marsch +4 &amp; volles Mana)</button>
                          <button className="btn" onClick={() => { sfx("gold"); dispatch({ type: "event", pick: "b" }); }}>Schöpfen (+1 Kristall, +1 Edelstein, +20 XP)</button>
                        </>
                      )}
                      {site.kind === "wonder" && (
                        <>
                          <button className="btn btn-primary" onClick={() => { sfx("milestone"); dispatch({ type: "event", pick: "a" }); }}>Weihe (+1 Ang, +1 Vert, Sicht 14)</button>
                          <button className="btn" onClick={() => { sfx("gold"); dispatch({ type: "event", pick: "b" }); }}>Schatz bergen (+600 Gold, +2 Kr, +2 Ed, +45 XP)</button>
                        </>
                      )}
                      <button className="btn" onClick={() => dispatch({ type: "event", pick: "leave" })}>Weitergehen</button>
                    </div>
                  </>
                );
              })()}
            </div>
          </div>
        )}
        {introOpen && (() => {
          const sc = INTRO_SCENES[introIdx] ?? INTRO_SCENES[0];
          const closeIntro = () => {
            try { localStorage.setItem("kronmark-intro-seen", "1"); } catch {}
            sfx("transition");
            setIntroOpen(false);
          };
          const nextScene = () => {
            sfx("transition");
            if (introIdx < INTRO_SCENES.length - 1) setIntroIdx((i) => i + 1);
            else closeIntro();
          };
          return (
            <div
              className="fixed inset-0 z-[95] flex flex-col justify-between overflow-hidden bg-black p-6 sm:p-10"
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
                <span className="text-[11px] font-semibold tracking-[0.26em] text-gold/90 uppercase">
                  {sc.kicker}
                </span>
                <button
                  className="btn btn-tiny border-gold/60 bg-black/75 text-parchment"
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
        {saveToast && (
        <div
          role="status"
          className="fixed left-1/2 top-3 z-[90] -translate-x-1/2 border border-gold/75 bg-ink/95 px-4 py-2 text-xs text-parchment shadow-lg backdrop-blur"
        >
          <span className="font-semibold text-gold">Speicherstand: </span>
          {saveToast}
        </div>
      )}
      {state.mode === "title" && (() => {
        const activeFaction = PLAYABLE_FACTIONS[startFaction];
        const activeOrigin = HERO_ORIGINS[startOrigin];
        const activeDoc = ORIGIN_DOCTRINES[startDoctrine];
        const activeEpithet = HERO_EPITHETS.find((e) => e.id === startEpithet)?.title ?? "";
        return (
          <div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-[#06070c] bg-cover bg-center p-2.5 sm:p-5"
            style={{
              backgroundImage:
                'radial-gradient(ellipse at 50% 25%, rgba(28, 12, 18, 0.52) 0%, rgba(7, 8, 13, 0.90) 68%, rgba(4, 5, 9, 0.98) 100%), url("/game/title-bg.jpg")',
            }}
          >
            <div className="flex max-h-[calc(100vh-1.5rem)] w-full max-w-[1160px] flex-col overflow-hidden rounded-xl border border-gold-dim/40 bg-[#0b0d14]/92 shadow-[0_32px_96px_rgba(0,0,0,0.92)] backdrop-blur-md">
              {/* Top Header */}
              <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-gold-dim/25 bg-black/40 px-5 py-3">
                <div className="flex items-baseline gap-3.5">
                  <h1 className="font-display text-2xl tracking-wide text-parchment sm:text-3xl">Kronmark</h1>
                  <span className="hidden text-[11px] font-medium uppercase tracking-[0.22em] text-gold/85 sm:inline">
                    Grimdark-Strategie · Charaktereditor
                  </span>
                </div>
                <div className="flex items-center gap-2 text-[11px] text-muted">
                  <span className="rounded-full border border-gold-dim/30 bg-white/[0.03] px-2.5 py-0.5 text-parchment/85">
                    Saat {state.seed} · {mapSize}×{mapSize}
                  </span>
                  <span className="rounded-full border border-gold-dim/30 bg-white/[0.03] px-2.5 py-0.5 text-gold/90">
                    {DIFFICULTIES[difficulty].name} · {coopMode ? "2P Koop" : gameMode === "solo" ? "1P Solo" : "1v1 Hotseat"}
                  </span>
                </div>
              </div>

              {/* Main 2-Column Workspace */}
              <div className="km-scroll grid min-h-0 flex-1 gap-4 overflow-y-auto p-4 lg:grid-cols-[380px_1fr] lg:overflow-hidden">
                {/* Left Column: Hero Preview Card + Name/Crest + 2x2 Factions */}
                <div className="flex min-h-0 flex-col gap-3">
                  {/* Hero Preview Banner Card */}
                  <div className="relative overflow-hidden rounded-lg border border-gold-dim/35 bg-[#10131d]">
                    <div className="relative h-28 w-full overflow-hidden">
                      <img
                        src={`/game/faction-${startFaction}.jpg`}
                        alt={activeFaction.name}
                        className="h-full w-full object-cover object-center opacity-85"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0d1018] via-[#0d1018]/45 to-transparent" />
                      <div className="absolute top-2 left-2.5 rounded border border-gold/35 bg-black/65 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-gold backdrop-blur-sm">
                        {activeFaction.name}
                      </div>
                      <div className="absolute right-2.5 bottom-2 left-2.5">
                        <p className="truncate font-display text-lg leading-tight text-parchment">
                          {heroSigil} {heroNameInput.trim() || "Kommandant der Mark"}
                        </p>
                        <p className="truncate text-[11px] text-gold/85">
                          {activeEpithet ? `${activeEpithet} · ` : ""}{activeOrigin.name} · {activeDoc.name}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Name & Randomize + 2x2 Crest Grid */}
                  <div className="rounded-lg border border-gold-dim/25 bg-black/35 p-3">
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-muted">
                      Heldenname &amp; Wappen
                      <div className="mt-1.5 flex gap-1.5">
                        <input
                          type="text"
                          value={heroNameInput}
                          maxLength={28}
                          onChange={(e) => setHeroNameInput(e.target.value)}
                          className="w-full rounded-md border border-gold-dim/45 bg-[#080a10] px-2.5 py-1.5 text-sm text-parchment outline-none transition focus:border-gold"
                          placeholder="Name deines Helden"
                        />
                        <button
                          type="button"
                          className="rounded-md border border-gold-dim/45 bg-white/[0.04] px-2.5 py-1.5 text-sm text-parchment transition hover:border-gold hover:bg-gold/15"
                          title="Zufälligen Grimdark-Namen würfeln"
                          onClick={() => {
                            const names = [
                              "Vaelen Ascheklinge",
                              "Morvath der Eiserne",
                              "Seraphina Blutdorn",
                              "Kaelen Rabenwacht",
                              "Draven Eisenherz",
                              "Isolde Nachtklinge",
                              "Balthazar Kronenbrecher",
                              "Lyra Glutsturm",
                            ];
                            setHeroNameInput(names[Math.floor(Math.random() * names.length)]);
                          }}
                        >
                          🎲
                        </button>
                      </div>
                    </label>
                    <div className="mt-2 grid grid-cols-2 gap-1.5">
                      {(
                        [
                          ["👑", "Blutkrone"],
                          ["🐺", "Eisenwolf"],
                          ["🔥", "Asche-Phönix"],
                          ["🦅", "Schattenrabe"],
                        ] as const
                      ).map(([sig, label]) => (
                        <button
                          key={sig}
                          type="button"
                          className={`flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-medium transition ${
                            heroSigil === sig
                              ? "border-gold/80 bg-crimson/45 text-parchment shadow-[0_0_12px_rgba(212,162,76,0.18)]"
                              : "border-gold-dim/25 bg-white/[0.02] text-muted hover:border-gold-dim/55 hover:text-parchment"
                          }`}
                          onClick={() => { sfx("edselect"); setHeroSigil(sig); }}
                        >
                          <span>{sig}</span>
                          <span className="truncate">{label}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* 2x2 Playable Factions Grid (zero clipping) */}
                  <div className="flex-1 rounded-lg border border-gold-dim/25 bg-black/35 p-3">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                      Fraktion ({PLAYABLE_FACTION_IDS.length} Völker)
                    </p>
                    <div className="mt-2 grid grid-cols-2 gap-2">
                      {PLAYABLE_FACTION_IDS.map((fid) => {
                        const f = PLAYABLE_FACTIONS[fid];
                        const active = startFaction === fid;
                        return (
                          <button
                            key={fid}
                            type="button"
                            onClick={() => { sfx("edselect"); setStartFaction(fid); }}
                            className={`flex flex-col items-start rounded-md border p-2 text-left transition ${
                              active
                                ? "border-gold bg-gold/12 text-parchment shadow-[0_0_14px_rgba(212,162,76,0.16)]"
                                : "border-gold-dim/25 bg-white/[0.02] text-muted hover:border-gold-dim/55 hover:text-parchment"
                            }`}
                          >
                            <span className="text-xs font-semibold text-parchment">
                              {fid === "crown" ? "🏰 " : fid === "ash" ? "🔮 " : fid === "ironpact" ? "⚒ " : "🐺 "}
                              {f.name}
                            </span>
                            <span className="mt-0.5 line-clamp-2 text-[10px] leading-snug opacity-80">{f.title}</span>
                          </button>
                        );
                      })}
                    </div>
                    <p className="mt-2 text-[11px] leading-snug text-parchment/75">{activeFaction.blurb}</p>
                  </div>
                </div>

                {/* Right Column: 3 Clean Tabs (zero scrollbar on 1920x1080 & 1366x768) */}
                <div className="flex min-h-0 flex-col rounded-lg border border-gold-dim/25 bg-black/35">
                  {/* Tab Switcher */}
                  <div className="grid shrink-0 grid-cols-3 border-b border-gold-dim/25 bg-black/35 p-1.5 gap-1.5">
                    {(
                      [
                        ["origin", "1. Herkunft & Perks"],
                        ["doctrine", "2. Doktrin & Schwüre"],
                        ["world", "3. Karte & Modus"],
                      ] as const
                    ).map(([id, label]) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => { sfx("edselect"); setEditorSectionTab(id); }}
                        className={`rounded-md px-3 py-2 text-xs font-semibold tracking-wide transition ${
                          editorSectionTab === id
                            ? "border border-gold/70 bg-gold/15 text-gold shadow-[0_0_12px_rgba(212,162,76,0.12)]"
                            : "border border-transparent text-muted hover:bg-white/[0.04] hover:text-parchment"
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>

                  {/* Tab Content */}
                  <div className="km-scroll flex min-h-0 flex-1 flex-col justify-between gap-3 overflow-y-auto p-4">
                    {editorSectionTab === "origin" && (
                      <>
                        <div>
                          <p className="text-[11px] font-semibold uppercase tracking-wider text-gold/90">Herkunft wählen</p>
                          <div className="mt-2 grid grid-cols-2 gap-2.5">
                            {HERO_ORIGIN_IDS.map((oid) => {
                              const o = HERO_ORIGINS[oid];
                              const active = startOrigin === oid;
                              return (
                                <button
                                  key={oid}
                                  type="button"
                                  onClick={() => { sfx("edselect"); setStartOrigin(oid); }}
                                  className={`flex flex-col items-start rounded-lg border p-3 text-left transition ${
                                    active
                                      ? "border-gold bg-crimson/35 text-parchment shadow-[0_0_16px_rgba(212,162,76,0.14)]"
                                      : "border-gold-dim/25 bg-white/[0.02] text-muted hover:border-gold-dim/55 hover:text-parchment"
                                  }`}
                                >
                                  <span className="text-sm font-semibold text-parchment">{o.name}</span>
                                  <span className="mt-1 text-xs leading-relaxed opacity-85">{o.blurb}</span>
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        <div className="border-t border-gold-dim/20 pt-3">
                          <div className="flex items-center justify-between">
                            <p className="text-[11px] font-semibold uppercase tracking-wider text-gold/90">
                              Start-Perks ({startTraits.length}/2 gewählt)
                            </p>
                            <span className="text-[11px] text-muted">Klick tauscht ältesten Perk</span>
                          </div>
                          <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
                            {HERO_TRAIT_IDS.map((tid) => {
                              const tr = HERO_TRAITS[tid];
                              const picked = startTraits.includes(tid);
                              return (
                                <button
                                  key={tid}
                                  type="button"
                                  title={tr.blurb}
                                  onClick={() => {
                                    sfx("edselect");
                                    setStartTraits((prev) =>
                                      prev.includes(tid)
                                        ? prev.filter((x) => x !== tid)
                                        : prev.length >= 2
                                          ? [prev[1], tid]
                                          : [...prev, tid],
                                    );
                                  }}
                                  className={`flex flex-col items-start rounded-md border px-2.5 py-2 text-left transition ${
                                    picked
                                      ? "border-gold bg-gold/15 text-parchment"
                                      : "border-gold-dim/25 bg-white/[0.02] text-muted hover:border-gold-dim/55 hover:text-parchment"
                                  }`}
                                >
                                  <span className="text-xs font-semibold">{picked ? "✦ " : ""}{tr.name}</span>
                                  <span className="mt-0.5 line-clamp-2 text-[10px] leading-snug opacity-80">{tr.blurb}</span>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      </>
                    )}

                    {editorSectionTab === "doctrine" && (
                      <>
                        <div className="space-y-2.5">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <span className="text-[11px] font-semibold uppercase tracking-wider text-gold/90">
                                Grimdark-Doktrin
                              </span>
                              {coopMode && (
                                <div className="flex gap-1">
                                  <button
                                    type="button"
                                    className={`rounded border px-2 py-0.5 text-[11px] ${editorPlayerTab === 0 ? "border-gold bg-gold/15 text-gold" : "border-gold-dim/30 text-muted"}`}
                                    onClick={() => { sfx("edselect"); setEditorPlayerTab(0); }}
                                  >
                                    P1 Kommando
                                  </button>
                                  <button
                                    type="button"
                                    className={`rounded border px-2 py-0.5 text-[11px] ${editorPlayerTab === 1 ? "border-sky-400 bg-sky-950/50 text-sky-200" : "border-gold-dim/30 text-muted"}`}
                                    onClick={() => { sfx("edselect"); setEditorPlayerTab(1); }}
                                  >
                                    P2 Verbündeter
                                  </button>
                                </div>
                              )}
                            </div>
                            {(!coopMode || editorPlayerTab === 0) && (
                              <select
                                className="rounded-md border border-gold-dim/45 bg-[#080a10] px-2.5 py-1 text-xs text-parchment outline-none focus:border-gold"
                                value={startEpithet}
                                onChange={(e) => { sfx("edselect"); setStartEpithet(e.target.value); }}
                              >
                                {HERO_EPITHETS.map((ep) => (
                                  <option key={ep.id} value={ep.id}>
                                    Beiname: {ep.title}
                                  </option>
                                ))}
                              </select>
                            )}
                          </div>

                          {coopMode && editorPlayerTab === 1 ? (
                            <div className="space-y-2.5">
                              <div className="flex items-center gap-2">
                                <span className="text-[11px] uppercase tracking-wider text-sky-300">P2 Name</span>
                                <input
                                  className="flex-1 rounded-md border border-sky-400/50 bg-[#080a10] px-2.5 py-1 text-xs text-parchment outline-none"
                                  value={p2NameInput}
                                  onChange={(e) => setP2NameInput(e.target.value)}
                                />
                              </div>
                              <div className="grid grid-cols-2 gap-2">
                                {ORIGIN_DOCTRINE_IDS.map((did) => {
                                  const d = ORIGIN_DOCTRINES[did];
                                  const active = p2Doctrine === did;
                                  return (
                                    <button
                                      key={`p2-doc-${did}`}
                                      type="button"
                                      className={`rounded-lg border p-2.5 text-left transition ${active ? "border-sky-400 bg-sky-950/45 text-parchment" : "border-gold-dim/25 bg-white/[0.02] text-muted hover:border-sky-400/50"}`}
                                      onClick={() => { sfx("edselect"); setP2Doctrine(did); }}
                                    >
                                      <div className="text-xs font-semibold text-sky-300">{d.name}</div>
                                      <div className="mt-0.5 text-[11px] leading-snug text-parchment/80">{d.effectText}</div>
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          ) : (
                            <div className="grid grid-cols-2 gap-2">
                              {ORIGIN_DOCTRINE_IDS.map((did) => {
                                const d = ORIGIN_DOCTRINES[did];
                                const active = startDoctrine === did;
                                return (
                                  <button
                                    key={`doc-${did}`}
                                    type="button"
                                    className={`rounded-lg border p-2.5 text-left transition ${active ? "border-gold bg-gold/15 text-parchment" : "border-gold-dim/25 bg-white/[0.02] text-muted hover:border-gold-dim/55"}`}
                                    onClick={() => { sfx("edselect"); setStartDoctrine(did); }}
                                  >
                                    <div className="text-xs font-semibold text-gold">{d.name}</div>
                                    <div className="mt-0.5 text-[11px] leading-snug text-parchment/80">{d.effectText}</div>
                                  </button>
                                );
                              })}
                            </div>
                          )}
                        </div>

                        <div className="border-t border-gold-dim/20 pt-3">
                          <p className="text-[11px] font-semibold uppercase tracking-wider text-gold/90">
                            🕯️ Expeditions-Schwüre (optional · {startOaths.length} aktiv)
                          </p>
                          <div className="mt-2 grid grid-cols-2 gap-2">
                            {EXPEDITION_OATH_IDS.map((oid) => {
                              const od = EXPEDITION_OATHS[oid];
                              const active = startOaths.includes(oid);
                              return (
                                <button
                                  key={oid}
                                  type="button"
                                  onClick={() => {
                                    sfx("click");
                                    setStartOaths((prev) => (prev.includes(oid) ? prev.filter((x) => x !== oid) : [...prev, oid]));
                                  }}
                                  className={`rounded-md border px-2.5 py-2 text-left transition ${
                                    active ? "border-amber-400 bg-amber-950/45 text-amber-100" : "border-gold-dim/25 bg-white/[0.02] text-parchment/80 hover:border-gold-dim/55"
                                  }`}
                                >
                                  <div className="text-xs font-semibold">{od.icon} {od.name}</div>
                                  <div className="mt-0.5 text-[10px] leading-snug opacity-80">{od.blurb}</div>
                                  <div className="mt-0.5 text-[10px] font-medium text-amber-300">{od.rewardLabel}</div>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      </>
                    )}

                    {editorSectionTab === "world" && (
                      <div className="flex flex-col gap-3.5">
                        {/* Row 1: Map Size */}
                        <div>
                          <p className="text-[11px] font-semibold uppercase tracking-wider text-gold/90">Kartengröße</p>
                          <div className="mt-1.5 grid grid-cols-3 gap-1.5 sm:grid-cols-6">
                            {MAP_SIZES.map((sz) => (
                              <button
                                key={sz}
                                type="button"
                                className={`rounded-md border py-2 text-xs font-semibold transition ${
                                  mapSize === sz
                                    ? "border-gold bg-crimson/45 text-parchment"
                                    : "border-gold-dim/25 bg-white/[0.02] text-muted hover:border-gold-dim/55 hover:text-parchment"
                                }`}
                                onClick={() => {
                                  setMapSize(sz);
                                  dispatch({ type: "fresh", seed: state.seed, stance, size: sz, difficulty });
                                }}
                              >
                                {sz}×{sz}
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Row 2: Difficulty */}
                        <div>
                          <p className="text-[11px] font-semibold uppercase tracking-wider text-gold/90">Schwierigkeit</p>
                          <div className="mt-1.5 grid grid-cols-3 gap-2">
                            {(["relaxed", "kronmark", "iron"] as const).map((diff) => (
                              <button
                                key={diff}
                                type="button"
                                className={`rounded-md border px-3 py-2 text-left transition ${
                                  difficulty === diff
                                    ? "border-gold bg-gold/15 text-parchment"
                                    : "border-gold-dim/25 bg-white/[0.02] text-muted hover:border-gold-dim/55 hover:text-parchment"
                                }`}
                                onClick={() => {
                                  setDifficulty(diff);
                                  dispatch({ type: "fresh", seed: state.seed, stance, size: mapSize, difficulty: diff });
                                }}
                              >
                                <div className="text-xs font-semibold">{DIFFICULTIES[diff].name}</div>
                                <div className="mt-0.5 line-clamp-1 text-[10px] opacity-80">{DIFFICULTIES[diff].blurb}</div>
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Row 3: Game Mode */}
                        <div>
                          <p className="text-[11px] font-semibold uppercase tracking-wider text-gold/90">Spielmodus</p>
                          <div className="mt-1.5 grid grid-cols-3 gap-2">
                            <button
                              type="button"
                              className={`rounded-md border px-3 py-2 text-xs font-semibold transition ${
                                gameMode === "solo"
                                  ? "border-gold bg-crimson/45 text-parchment"
                                  : "border-gold-dim/25 bg-white/[0.02] text-muted hover:border-gold-dim/55 hover:text-parchment"
                              }`}
                              onClick={() => {
                                setGameMode("solo");
                                dispatch({ type: "fresh", seed: state.seed, stance, size: mapSize, difficulty, heroCfg: { gameMode: "solo", solo: true, coop: false } });
                              }}
                            >
                              🗡 1P Solo
                            </button>
                            <button
                              type="button"
                              className={`rounded-md border px-3 py-2 text-xs font-semibold transition ${
                                gameMode === "hotseat"
                                  ? "border-gold bg-crimson/45 text-parchment"
                                  : "border-gold-dim/25 bg-white/[0.02] text-muted hover:border-gold-dim/55 hover:text-parchment"
                              }`}
                              onClick={() => {
                                setGameMode("hotseat");
                                dispatch({ type: "fresh", seed: state.seed, stance, size: mapSize, difficulty, heroCfg: { gameMode: "hotseat", solo: false, coop: false } });
                              }}
                            >
                              ⚔ 1v1 Hotseat
                            </button>
                            <button
                              type="button"
                              className={`rounded-md border px-3 py-2 text-xs font-semibold transition ${
                                coopMode
                                  ? "border-sky-400 bg-sky-950/60 text-sky-200"
                                  : "border-gold-dim/25 bg-white/[0.02] text-muted hover:border-sky-400/50 hover:text-parchment"
                              }`}
                              onClick={() => {
                                setGameMode("coop");
                                setStance("foe");
                                dispatch({ type: "fresh", seed: state.seed, stance: "foe", size: mapSize, difficulty, heroCfg: { gameMode: "coop", solo: false, coop: true } });
                              }}
                            >
                              🤝 2-Spieler-Koop
                            </button>
                          </div>
                        </div>

                        {/* Row 4: Fürst Calder */}
                        <div>
                          <p className="text-[11px] font-semibold uppercase tracking-wider text-gold/90">Fürst Calder</p>
                          {coopMode ? (
                            <p className="mt-1.5 rounded-md border border-sky-400/30 bg-sky-950/30 px-3 py-2 text-xs text-sky-200">
                              Im 2-Spieler-Koop kämpft ihr gemeinsam im Bündnis gegen Fürst Calder.
                            </p>
                          ) : (
                            <div className="mt-1.5 grid grid-cols-4 gap-1.5">
                              {(
                                [
                                  ["foe", "Fürst Feind"],
                                  ["off", "Ohne Fürst"],
                                  ["red", "Fürst Rot"],
                                  ["blue", "Fürst Blau"],
                                ] as const
                              ).map(([id, label]) => (
                                <button
                                  key={id}
                                  type="button"
                                  className={`rounded-md border py-2 text-xs font-semibold transition ${
                                    stance === id
                                      ? "border-gold bg-gold/15 text-parchment"
                                      : "border-gold-dim/25 bg-white/[0.02] text-muted hover:border-gold-dim/55 hover:text-parchment"
                                  }`}
                                  onClick={() => {
                                    setStance(id);
                                    dispatch({ type: "fresh", seed: state.seed, stance: id, size: mapSize, difficulty });
                                  }}
                                >
                                  {label}
                                </button>
                              ))}
                            </div>
                          )}
                        </div>

                        {/* Row 5: Shareable Seed Code */}
                        <div className="border-t border-gold-dim/20 pt-3">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-[11px] font-semibold uppercase tracking-wider text-muted">Karten-Seed laden (optional)</span>
                            <div className="flex items-center gap-1.5">
                              <input
                                type="text"
                                value={shareSeedInput}
                                onChange={(e) => setShareSeedInput(e.target.value)}
                                placeholder="Seed-Code (KM-…)"
                                className="w-44 rounded-md border border-gold-dim/40 bg-[#080a10] px-2.5 py-1 text-xs text-parchment outline-none focus:border-gold"
                              />
                              <button
                                type="button"
                                className="rounded-md border border-gold-dim/40 bg-white/[0.04] px-3 py-1 text-xs text-parchment transition hover:border-gold"
                                onClick={() => {
                                  const dec = decodeShareSeed(shareSeedInput.trim());
                                  if (!dec) {
                                    setSeedApplyMsg("Ungültiger Code");
                                    return;
                                  }
                                  setMapSize(dec.size);
                                  setDifficulty(dec.difficulty);
                                  setGameMode(dec.coop ? "coop" : "solo");
                                  setStartOaths(dec.oaths);
                                  setSeedApplyMsg(`Seed #${dec.seed} geladen`);
                                  sfx("click");
                                }}
                              >
                                Laden
                              </button>
                            </div>
                          </div>
                          {seedApplyMsg && <p className="mt-1 text-[11px] text-emerald-300">{seedApplyMsg}</p>}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Fixed Bottom Action Bar */}
              <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-gold-dim/25 bg-black/55 px-5 py-3">
                <div className="flex flex-wrap items-center gap-2">
                  {canLoad && (
                    <button
                      type="button"
                      className="rounded-md border border-gold/55 bg-gold/12 px-4 py-2 text-xs font-semibold text-gold transition hover:bg-gold/20"
                      onClick={loadBestSaveWithNotice}
                    >
                      Weiterspielen
                    </button>
                  )}
                  <button
                    type="button"
                    className="rounded-md border border-gold-dim/35 bg-white/[0.03] px-3 py-2 text-xs text-parchment/85 transition hover:border-gold/60 hover:text-parchment"
                    onClick={() => {
                      sfx("calderDrum");
                      setIntroIdx(0);
                      setIntroOpen(true);
                    }}
                  >
                    ▶ Intro
                  </button>
                  <button
                    type="button"
                    className="rounded-md border border-gold-dim/35 bg-white/[0.03] px-3 py-2 text-xs text-parchment/85 transition hover:border-gold/60 hover:text-parchment"
                    onClick={() => setShowMainMenu(true)}
                  >
                    ☰ Hauptmenü
                  </button>
                </div>
                <button
                  type="button"
                  className="rounded-md border border-gold bg-gradient-to-r from-[#8c1d24] to-[#b2242c] px-6 py-2.5 text-sm font-bold tracking-wide text-parchment shadow-[0_0_24px_rgba(178,36,44,0.45)] transition hover:brightness-110 active:scale-[0.98]"
                  onClick={() => {
                    sfx("spec");
                    const cleanName = heroNameInput.trim() ? `${heroSigil} ${heroNameInput.trim()}` : undefined;
                    dispatch({
                      type: "boot",
                      stance,
                      size: mapSize,
                      difficulty,
                      heroCfg: {
                        name: cleanName,
                        faction: startFaction,
                        origin: startOrigin,
                        traits: startTraits,
                        doctrine: startDoctrine,
                        crest: heroSigil,
                        epithet: HERO_EPITHETS.find((e) => e.id === startEpithet)?.title,
                        gameMode,
                        solo: gameMode === "solo",
                        coop: coopMode,
                        oaths: startOaths,
                      },
                      heroCfgP2: coopMode
                        ? {
                            name: p2NameInput.trim() || "Seraphina Aschevogt",
                            doctrine: p2Doctrine,
                            crest: "⚜",
                            coop: true,
                          }
                        : undefined,
                    });
                  }}
                >
                  ⚔ Feldzug starten
                </button>
              </div>
            </div>
          </div>
        );
      })()}
        {state.mode === "handoff" && (() => {
          const coopInfo = activeCoopPlayer(state);
          const coopSum = coopInfo ? coopSummary(state) : null;
          const lastTransfer = coopInfo ? state.log.find((l) => l.startsWith("Koop-Transfer:")) : null;
          return (
            <div className="absolute inset-0 flex items-center justify-center bg-ink/85 p-4">
              <div className={`frame w-full max-w-md p-6 text-center ${coopInfo ? "border-sky-400/70" : ""}`}>
                <p className={`text-xs uppercase tracking-[0.18em] ${coopInfo ? "text-sky-300" : "text-muted"}`}>
                  {coopInfo ? `🤝 Koop-Übergabe · Tag ${state.day}` : "Heißer Stuhl"}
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
                <button className="btn btn-primary mt-5" onClick={() => { sfx("transition"); dispatch({ type: "seat" }); }}>
                  Ich bin dran
                </button>
              </div>
            </div>
          );
        })()}
        {state.mode === "map" && (() => {
          const alerts: PriorityAlert[] = [];
          const curPlayer = state.players[state.turn];
          const activeHero = curPlayer?.hero;
          if (activeHero && activeHero.mp > 0) {
            alerts.push({
              id: "idle-hero",
              icon: "⚔",
              label: `${activeHero.name}: ${activeHero.mp} BP`,
              tone: "cyan",
              onClick: () => {
                sfx("click");
                const cv = canvasRef.current;
                if (cv) camRef.current = cameraOn(activeHero.x, activeHero.y, cv.clientWidth, cv.clientHeight);
              },
            });
          }
          const hasTech = Boolean(curPlayer?.research?.active);
          if (!hasTech) {
            alerts.push({
              id: "no-tech",
              icon: "⚗",
              label: "Forschung frei",
              tone: "gold",
              onClick: () => { sfx("click"); setShowTechTree(true); },
            });
          }
          const canEvolve = Boolean(
            activeHero?.army.some((st) => st && (st.xp ?? 0) >= 60 && (st.rank ?? 1) < 4 && !st.evolution)
          );
          if (canEvolve) {
            alerts.push({
              id: "evolve-ready",
              icon: "🔮",
              label: "Evolution bereit",
              tone: "gold",
              onClick: () => { sfx("click"); setShowReliquary(true); },
            });
          }
          if (state.coopCapitalCountdown) {
            const cc = state.coopCapitalCountdown;
            const townObj = state.towns.find((t) => t.id === cc.townId);
            alerts.push({
              id: "coop-capital-timer",
              icon: "🔥",
              label: `Hauptstadt retten: ${cc.daysLeft} T`,
              tone: "crimson",
              onClick: () => {
                sfx("click");
                const cv = canvasRef.current;
                if (cv && townObj) camRef.current = cameraOn(townObj.x, townObj.y, cv.clientWidth, cv.clientHeight);
              },
            });
          }
          const campaignSt = getCampaignState(state);
          if (campaignSt.pendingAct != null) {
            const roman = campaignSt.pendingAct === 1 ? "I" : campaignSt.pendingAct === 2 ? "II" : "III";
            alerts.push({
              id: "campaign-act",
              icon: "📜",
              label: `Akt ${roman} entscheiden`,
              tone: "gold",
              onClick: () => { sfx("click"); setShowCampaign(true); },
            });
          }
          const openRift = getSevenSealsSummary(state).activeRifts.find((r) => !r.sealed);
          if (openRift) {
            alerts.push({
              id: "open-rift",
              icon: "🌀",
              label: `Siegel #${openRift.sealIndex} offen`,
              tone: "crimson",
              onClick: () => {
                sfx("click");
                const cv = canvasRef.current;
                if (cv) camRef.current = cameraOn(openRift.x, openRift.y, cv.clientWidth, cv.clientHeight);
                setShowWorldIntel(true);
              },
            });
          }
          const riskyRoute = (state.tradeRoutes ?? []).find((r) => evaluateRouteSafety(state, r.id)?.dangerWarning);
          if (riskyRoute) {
            alerts.push({
              id: "risky-route",
              icon: "⚠",
              label: "Karawane gefährdet",
              tone: "crimson",
              onClick: () => { sfx("click"); setMapLensState("trade"); setShowWorldIntel(true); },
            });
          }
          return (
            <WorldMapHudOverlay
              lens={mapLens}
              onChangeLens={(l) => { sfx("click"); setMapLensState(l); }}
              alerts={alerts}
              perfAutoAdjusted={perfAutoAdjusted}
            />
          );
        })()}
        {state.mode === "map" && (() => {
          const ticker = getWorldTicker(state);
          const latest = ticker[0];
          const lord = state.lord;
          const lordVisible = Boolean(lord?.alive && (inSight(state, lord.x, lord.y) || lord.stance !== "foe"));
          const lordIntent = lordVisible ? getLordIntent(state) : null;
          if (!latest && !lordIntent) return null;
          return (
            <button
              type="button"
              onClick={() => { sfx("click"); setShowWorldIntel(true); }}
              className="fixed bottom-2 left-1/2 z-20 flex max-w-[92vw] -translate-x-1/2 items-center gap-2 rounded border border-gold/40 bg-[#0d090e]/90 px-3 py-1 text-left text-[11px] text-parchment shadow-lg backdrop-blur-sm hover:border-gold"
              title="Welt-KI, Diplomatie-Gedächtnis & Gerüchte öffnen [D]"
            >
              {lordIntent && (
                <span className="shrink-0 rounded bg-amber-950/80 px-1.5 py-0.5 font-semibold text-gold">
                  👁 {state.lord?.name ?? "Calder"}: {AI_INTENT_LABELS_DE[lordIntent.intent].badge} {AI_INTENT_LABELS_DE[lordIntent.intent].name}
                </span>
              )}
              {latest && (
                <span className="truncate opacity-90">
                  📜 Tag {latest.day}{latest.speaker ? ` · ${latest.speaker}` : ""}: {latest.text}
                </span>
              )}
            </button>
          );
        })()}
        {reachToast && state.mode === "map" && (
          <div className="pointer-events-none fixed bottom-12 left-1/2 z-40 -translate-x-1/2 rounded border border-amber-400/80 bg-[#160b0f]/95 px-3.5 py-1.5 text-xs font-semibold text-amber-200 shadow-xl backdrop-blur-sm">
            ⚠ {reachToast}
          </div>
        )}
        {state.mode === "map" && state.lastCombatSummary && (() => {
          const sum = state.lastCombatSummary;
          shownBattleIdsRef.current.add(sum.battleId);
          return (
            <CombatSummaryModal
              summary={sum}
              onDismiss={() => {
                sfx("click");
                dispatch({ type: "dismissSummary" });
              }}
            />
          );
        })()}
        {showCampaign && (state.mode === "map" || state.mode === "town") && (
          <CampaignModal
            state={state}
            onClose={() => setShowCampaign(false)}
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
              sfx("click");
              const cv = canvasRef.current;
              if (cv) camRef.current = cameraOn(x, y, cv.clientWidth, cv.clientHeight);
            }}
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
            <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/80 p-3 backdrop-blur-sm">
              <div className="max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded border border-gold/70 bg-[#0d090e] p-4 shadow-[0_0_40px_rgba(0,0,0,0.95)]">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gold-dim/40 pb-2.5">
                  <div>
                    <h2 className="font-display text-lg text-gold">⚗️ Forschungsbaum & Hermetische Gnosis (3×4)</h2>
                    <p className="text-xs text-muted">
                      Forschungsrate: <span className="text-sky-300 font-semibold">{rate}× / Tag</span> (Magierturm verdoppelt Tempo) · Abgeschlossen: {rs.completed.length}/{TECH_IDS.length}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {rs.active && (
                      <button
                        className="btn btn-tiny border-red-500/60 text-red-200"
                        onClick={() => { sfx("click"); dispatch({ type: "cancelTech" }); }}
                      >
                        ✕ {TECH_TREE[rs.active.id].name} abbrechen
                      </button>
                    )}
                    <button className="btn btn-tiny" onClick={() => setShowTechTree(false)}>
                      Schließen [T]
                    </button>
                  </div>
                </div>
                {rs.active && (
                  <div className="mt-2.5 rounded border border-sky-400/60 bg-sky-950/35 px-3 py-2 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-sky-200">
                        Aktive Forschung: {TECH_TREE[rs.active.id].name}
                      </span>
                      <span className="text-sky-300">Noch {rs.active.daysLeft} / {rs.active.totalDays} Tage</span>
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
                                  T{t.tier} · {t.name}
                                </span>
                                {done ? (
                                  <span className="text-[10px] font-bold text-gold">✓ Erforscht</span>
                                ) : active ? (
                                  <span className="text-[10px] font-bold text-sky-300">{rs.active!.daysLeft}T</span>
                                ) : (
                                  <span className="text-[10px] text-muted">{t.days}T</span>
                                )}
                              </div>
                              <p className="mt-1 text-[11px] leading-snug text-parchment/85">{t.summary}</p>
                              <div className="mt-1.5 flex flex-wrap items-center justify-between gap-1 text-[10px] text-muted">
                                <span>{costStr}</span>
                                {partnerHas && <span className="text-sky-300">🤝 Koop</span>}
                              </div>
                              {!done && !active && (
                                <button
                                  className={`btn btn-tiny mt-1.5 w-full ${avail ? "btn-primary" : ""}`}
                                  disabled={!avail}
                                  onClick={() => { sfx("spec"); dispatch({ type: "startTech", techId: t.id }); }}
                                >
                                  {avail ? "Forschen" : t.requires.length ? `Benötigt: ${t.requires.map((r) => TECH_TREE[r].name).join(", ")}` : "Ressourcen fehlen"}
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
          <div className="absolute inset-0 z-50 flex items-center justify-center bg-ink/80 p-4">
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
                            {owned && <span className="text-[10px] font-semibold text-gold">Aktiv</span>}
                          </div>
                          <p className="text-[11px] text-muted">{tech.blurb}</p>
                          <p className="text-[10px] text-gold-dim">Kosten: {costText}</p>
                          {!owned && (
                            <button
                              className={`btn btn-tiny mt-1 ${ready ? "btn-primary" : ""}`}
                              disabled={!ready}
                              onClick={() => {
                                sfx("build");
                                dispatch({ type: "council", techId: tech.id });
                              }}
                            >
                              Beschließen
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
            className="fixed inset-0 z-[65] flex items-center justify-center bg-ink/85 p-4 backdrop-blur-[2px]"
            onClick={() => setShowMainMenu(false)}
          >
            <div
              className="frame max-h-[90vh] w-full max-w-md overflow-auto p-5"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-2xl text-gold">Hauptmenü</h2>
                <button className="btn btn-tiny" onClick={() => setShowMainMenu(false)}>
                  Schließen
                </button>
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5 border-b border-gold-dim/40 pb-2">
                {(
                  [
                    ["game", "Partie & Slots"],
                    ["audio", "Ton & UI"],
                    ["chronicle", "Saat & Chronik"],
                    ["help", "Steuerung"],
                  ] as const
                ).map(([tab, label]) => (
                  <button
                    key={tab}
                    className={`btn btn-tiny ${menuTab === tab ? "btn-primary" : ""}`}
                    onClick={() => {
                      sfx("click");
                      setMenuTab(tab);
                    }}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <div className="mt-3 grid gap-3 text-sm">
                {menuTab === "game" && (
                <section className="grid gap-2 border border-gold-dim/50 p-3">
                  <p className="font-display text-base text-gold">Partie &amp; Spielstand</p>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      className="btn btn-tiny"
                                onClick={() => {
                        saveGame(state);
                        setCanLoad(true);
                        sfx("gold");
                        setSeedMsg("Spielstand gespeichert.");
                      }}
                    >
                      Speichern
                    </button>
                    <button
                      className="btn btn-tiny"
                      disabled={!canLoad}
                      onClick={() => {
                        sfx("click");
                        loadBestSaveWithNotice();
                      }}
                    >
                      Spielstand laden
                    </button>
                    <button
                      className="btn btn-tiny col-span-2"
                      disabled={!autoMeta}
                      title={autoMeta ? `${autoMeta.label} (${autoMeta.size})` : "Noch kein Autosave vorhanden"}
                      onClick={() => {
                        const loaded = loadAutosave();
                        if (!loaded) {
                          setSlotNotice("Autosave-Slot 0 konnte nicht geladen werden.");
                          return;
                        }
                        sfx("click");
                        dispatch({ type: "replace", game: loaded });
                        setShowMainMenu(false);
                      }}
                    >
                      {autoMeta ? `⟳ Autosave laden (${autoMeta.label})` : "⟳ Autosave (noch leer)"}
                    </button>
                    <button
                      className="btn btn-tiny"
                      onClick={() => {
                        sfx("click");
                        const nextSeed = ((state.seed * 31 + 17) % 8999) + 1;
                        dispatch({ type: "fresh", seed: nextSeed, play: true, stance, size: mapSize });
                        setShowMainMenu(false);
                      }}
                    >
                      Neu beginnen
                    </button>
                    <button
                      className="btn btn-tiny"
                      onClick={() => {
                        if (state.mode !== "title") saveGame(state);
                        sfx("click");
                        dispatch({ type: "title" });
                        setShowMainMenu(false);
                      }}
                    >
                      Zum Titelbildschirm
                    </button>
                  </div>
                  <div className="mt-2 grid gap-1.5 border-t border-gold-dim/40 pt-2">
                    <p className="text-xs uppercase tracking-wider text-muted">Speicher-Slots (1–3)</p>
                    {SAVE_SLOTS.map((slot, idx) => {
                      const meta = slots[idx];
                      return (
                        <div key={slot} className="flex flex-wrap items-center justify-between gap-1.5 border border-gold-dim/30 px-2 py-1 text-xs">
                          <div className="min-w-0 flex-1">
                            <span className="font-semibold text-parchment">Slot {slot}</span>
                            <span className="ml-1.5 text-muted">
                              {meta ? `Tag ${meta.day} · ${meta.turnName} · ${meta.size}` : "Leer"}
                            </span>
                          </div>
                          <div className="flex gap-1">
                            <button
                              className="btn btn-tiny"
                                                onClick={() => {
                                saveToSlot(state, slot);
                                refreshSlots();
                                sfx("gold");
                                setSlotNotice(`In Slot ${slot} gespeichert.`);
                              }}
                            >
                              Speichern
                            </button>
                            <button
                              className="btn btn-tiny"
                              disabled={!meta}
                              onClick={() => {
                                const loaded = loadFromSlot(slot);
                                if (loaded) {
                                  sfx("click");
                                  dispatch({ type: "replace", game: loaded });
                                  setShowMainMenu(false);
                                }
                              }}
                            >
                              Laden
                            </button>
                            {meta && (
                              <button
                                className="btn btn-tiny"
                                onClick={() => {
                                  deleteSaveSlot(slot);
                                  refreshSlots();
                                  sfx("click");
                                  setSlotNotice(`Slot ${slot} geleert.`);
                                }}
                              >
                                ×
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                    <div className="mt-1 flex flex-wrap items-center gap-1.5">
                      <button
                        className="btn btn-tiny"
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
                          sfx("click");
                          setSlotNotice("Spielstand mit Prüfsumme exportiert (.json & Zwischenablage).");
                        }}
                      >
                        Datei / JSON exportieren
                      </button>
                      <button
                        className="btn btn-tiny"
                        disabled={!importText.trim()}
                        onClick={() => {
                          const res = importSaveFileJson(importText.trim());
                          if (res.ok) {
                            sfx("gold");
                            dispatch({ type: "replace", game: res.game });
                            setImportText("");
                            const msg = res.warning ?? "Spielstand importiert (Prüfsumme OK).";
                            setSlotNotice(msg);
                            showSaveToast(msg);
                            setShowMainMenu(false);
                          } else {
                            setSlotNotice(res.errorDe);
                            showSaveToast(res.errorDe);
                          }
                        }}
                      >
                        JSON importieren
                      </button>
                      <label className="btn btn-tiny cursor-pointer">
                        .json laden
                        <input
                          type="file"
                          accept=".json,application/json"
                          className="hidden"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (!f) return;
                            f.text().then((txt) => {
                              const res = importSaveFileJson(txt.trim());
                              if (res.ok) {
                                sfx("gold");
                                dispatch({ type: "replace", game: res.game });
                                const msg = res.warning ?? "Spielstand-Datei importiert (Prüfsumme OK).";
                                setSlotNotice(msg);
                                showSaveToast(msg);
                                setShowMainMenu(false);
                              } else {
                                setSlotNotice(res.errorDe);
                                showSaveToast(res.errorDe);
                              }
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
                      placeholder="Spielstand-JSON hier einfügen…"
                      className="w-full border border-gold-dim/50 bg-ink/80 px-2 py-1 text-xs text-parchment"
                    />
                    {slotNotice && <p className="text-xs text-gold">{slotNotice}</p>}
                  </div>
                </section>
                )}
                {menuTab === "audio" && (
                <>
                <section className="grid gap-2 border border-gold-dim/50 p-3">
                  <p className="font-display text-base text-gold">Ton &amp; Klang</p>
                  <div className="flex items-center justify-between gap-2">
                    <span>Soundeffekte</span>
                    <button
                      className={`btn btn-tiny ${soundOn ? "btn-primary" : ""}`}
                      onClick={() => {
                        const next = !soundOn;
                        setSoundOn(next);
                        if (next) sfx("click", { enabled: true });
                      }}
                    >
                      {soundOn ? "An" : "Aus"}
                    </button>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span>Dark-Ambient (Welt / Blutmond / Kampf)</span>
                    <button
                      className={`btn btn-tiny ${ambientOn ? "btn-primary" : ""}`}
                      onClick={() => setAmbientOn((v) => !v)}
                    >
                      {ambientOn ? "An" : "Aus"}
                    </button>
                  </div>
                  <label className="flex items-center justify-between gap-3">
                    <span>Lautstärke ({Math.round(volume * 100)}%)</span>
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.05}
                      value={volume}
                      onChange={(e) => setVolume(Number(e.target.value))}
                      onPointerUp={() => sfx("click")}
                    />
                  </label>
                  <div className="flex items-center justify-between gap-2">
                    <span>Oberflächen- &amp; Weltklänge</span>
                    <button
                      className={`btn btn-tiny ${uiSfx ? "btn-primary" : ""}`}
                      onClick={() => {
                        const next = !uiSfx;
                        setUiSfx(next);
                        if (next) sfx("gold", { uiSfx: true });
                      }}
                    >
                      {uiSfx ? "An" : "Aus"}
                    </button>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span>Kampf- &amp; Zauberklänge</span>
                    <button
                      className={`btn btn-tiny ${combatSfx ? "btn-primary" : ""}`}
                      onClick={() => {
                        const next = !combatSfx;
                        setCombatSfx(next);
                        if (next) sfx("spell", { combatSfx: true });
                      }}
                    >
                      {combatSfx ? "An" : "Aus"}
                    </button>
                  </div>
                </section>
                <section className="grid gap-2 border border-gold-dim/50 p-3">
                  <p className="font-display text-base text-gold">Benutzeroberfläche</p>
                  <div className="flex items-center justify-between gap-2">
                    <span>Vollbildmodus</span>
                    <button className={`btn btn-tiny ${isFullscreen ? "btn-primary" : ""}`} onClick={toggleFullscreen}>
                      {isFullscreen ? "Vollbild aus" : "Vollbild an"}
                    </button>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span>Fließende Kamera</span>
                    <button className={`btn btn-tiny ${smoothAnim ? "btn-primary" : ""}`} onClick={() => setSmoothAnim((v) => !v)}>
                      {smoothAnim ? "An" : "Aus"}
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
                  <label className="flex items-center justify-between gap-3">
                    <span>Seitenleiste ({sidebarWidth} px)</span>
                    <input type="range" min={220} max={460} step={10} value={sidebarWidth} onChange={(e) => setSidebarWidth(Number(e.target.value))} />
                  </label>
                </section>
                </>
                )}
                {menuTab === "chronicle" && (
                <>
                {(() => {
                  const cs = campaignStats(state);
                  return (
                    <section className="grid gap-2 border border-gold-dim/50 p-3">
                      <p className="font-display text-base text-gold">Kampagnen-Analyse</p>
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
                          <span className="text-muted">Blutzoll:</span> 🩸 {cs.bloodToll} · {cs.scarsCount} Narben
                        </div>
                        <div className="border border-gold-dim/30 bg-ink/50 px-2 py-1">
                          <span className="text-muted">Held:</span> St. {cs.heroLevel}{cs.heroSpec ? ` · ${HERO_SPECS[cs.heroSpec].name}` : ""}{cs.relicSet ? ` · ${cs.relicSet}` : ""}
                        </div>
                      </div>
                    </section>
                  );
                })()}
                <section className="grid gap-2 border border-gold-dim/50 p-3">
                  <p className="font-display text-base text-gold">Saat-Code &amp; Partie</p>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <code className="border border-gold-dim/40 bg-ink/60 px-2 py-1 text-parchment">{exportSeedCode(state)}</code>
                    <button
                      className="btn btn-tiny"
                      onClick={() => {
                        const code = exportSeedCode(state);
                        void navigator.clipboard?.writeText(code).catch(() => {});
                        setSeedMsg("Saat-Code kopiert.");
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
                      placeholder="KM-42-84-foe"
                      className="min-w-0 flex-1 border border-gold-dim/50 bg-ink/70 px-2 py-1 text-xs text-parchment"
                    />
                    <button
                      className="btn btn-tiny"
                      onClick={() => {
                        const parsed = parseSeedCode(seedInput);
                        if (!parsed) {
                          setSeedMsg("Ungültiger Code (Format: KM-Saat-Größe-Haltung).");
                          return;
                        }
                        setStance(parsed.stance);
                        setMapSize(parsed.size);
                        dispatch({ type: "fresh", seed: parsed.seed, play: true, stance: parsed.stance, size: parsed.size });
                        setSeedMsg(`Partie ${exportSeedCode({ seed: parsed.seed, w: parsed.size, lord: parsed.stance === "off" ? null : { stance: parsed.stance } as Game["lord"] })} gestartet.`);
                        setShowMainMenu(false);
                      }}
                    >
                      Starten
                    </button>
                  </div>
                  {seedMsg && <p className="text-xs text-gold">{seedMsg}</p>}
                </section>
                {state.chronicle && state.chronicle.length > 0 && (
                  <section className="grid gap-1.5 border border-gold-dim/50 p-3">
                    <p className="font-display text-base text-gold">Chronik ({state.chronicle.length})</p>
                    <ul className="max-h-28 space-y-1 overflow-auto text-xs text-muted">
                      {[...state.chronicle].reverse().slice(0, 15).map((entry, idx) => (
                        <li key={idx}>{entry}</li>
                      ))}
                    </ul>
                  </section>
                )}
                </>
                )}
                {menuTab === "help" && (
                <section className="grid gap-2 border border-gold-dim/50 p-3 text-xs">
                  <p className="font-display text-base text-gold">Steuerung &amp; Tastenkürzel</p>
                  <ul className="grid gap-1.5 text-muted">
                    <li className="flex justify-between gap-2"><span className="text-parchment">Esc</span><span>Hauptmenü öffnen / schließen</span></li>
                    <li className="flex justify-between gap-2"><span className="text-parchment">Y</span><span>Civilization-Ertrags-Linse umschalten</span></li>
                    <li className="flex justify-between gap-2"><span className="text-parchment">C</span><span>3×3-Kronrat öffnen / schließen</span></li>
                    <li className="flex justify-between gap-2"><span className="text-parchment">Pos1 / T</span><span>Kamera auf Held bzw. eigene Stadt zentrieren</span></li>
                    <li className="flex justify-between gap-2"><span className="text-parchment">M / Enter</span><span>Seitenleiste umschalten / Tag beenden</span></li>
                    <li className="flex justify-between gap-2"><span className="text-parchment">+ / − / 0</span><span>Rein-, Rauszoomen oder 100 %-Ansicht</span></li>
                    <li className="flex justify-between gap-2"><span className="text-parchment">Mausrad</span><span>Zoomen (35 % – 175 % für 256×256-Karten)</span></li>
                    <li className="flex justify-between gap-2"><span className="text-parchment">Ziehen / Minimap</span><span>Weltkarte frei verschieben oder direkt springen</span></li>
                    <li className="flex justify-between gap-2"><span className="text-parchment">Seitenleiste ziehen</span><span>Breite der Seitenleiste stufenlos anpassen</span></li>
                  </ul>
                </section>
                )}
                <div className="flex flex-wrap justify-between gap-2">
                  <button
                    className="btn btn-tiny"
                    onClick={() => {
                      setUiScale(1);
                      setPanelAlpha(0.94);
                      setSidebarWidth(320);
                      setSoundOn(true);
                      setVolume(0.7);
                      setUiSfx(true);
                      setCombatSfx(true);
                      setSmoothAnim(true);
                    }}
                  >
                    Standard wiederherstellen
                  </button>
                  <button className="btn btn-primary btn-tiny" onClick={() => setShowMainMenu(false)}>
                    Weiter spielen
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
        {state.mode === "victory" && state.winner != null && (() => {
          const coop = isCoop(state);
          const summary = coop ? coopSummary(state) : null;
          const coopWon = summary?.outcome === "victory";
          return (
            <div className="absolute inset-0 flex items-center justify-center bg-ink/90 p-4">
              <div className={`frame w-full ${coop ? "max-w-lg border-sky-400/70" : "max-w-md"} p-6 text-center`}>
                {coop && summary ? (
                  <>
                    <p className="text-xs uppercase tracking-[0.2em] text-sky-300">
                      🤝 2-Spieler-Koop · Tag {summary.day}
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
                    <button
                      className="btn btn-primary mt-5"
                      onClick={() => dispatch({ type: "fresh", seed: (state.seed + 1) % 9000, stance: "foe", size: mapSize, difficulty, heroCfg: { coop: true } })}
                    >
                      🤝 Neuer Koop-Feldzug
                    </button>
                  </>
                ) : (
                  <>
                    <h2 className="font-display text-3xl text-gold">Die Mark gehört {state.players[state.winner].name}</h2>
                    <p className="mt-2 text-muted">Beide Festungen tragen dasselbe Banner.</p>
                    <button className="btn btn-primary mt-5" onClick={() => dispatch({ type: "fresh", seed: (state.seed + 1) % 9000, stance, size: mapSize })}>
                      Neuer Feldzug
                    </button>
                  </>
                )}
              </div>
            </div>
          );
        })()}
        {state.mode === "town" && town && (
          <div
            className="absolute inset-0 flex items-end justify-center bg-ink/80 bg-cover bg-center p-3 sm:items-center"
            style={{
              backgroundImage:
                'linear-gradient(180deg, rgba(9,6,8,0.68) 0%, rgba(16,9,12,0.88) 100%), url("/game/town-bg.jpg")',
            }}
          >
            <div className="frame max-h-full w-full max-w-3xl overflow-auto p-4">
              <div
                className="relative overflow-hidden border border-gold-dim/60 bg-cover bg-center p-4"
                style={{
                  backgroundImage:
                    'linear-gradient(90deg, rgba(12,7,10,0.92) 0%, rgba(22,10,14,0.72) 55%, rgba(12,7,10,0.92) 100%), url("/game/town-bg.jpg")',
                }}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <img
                      src={town.owner === 0 ? "/game/castle-red.png" : "/game/castle-blue.png"}
                      alt=""
                      className="h-20 w-20 object-contain drop-shadow-[0_4px_12px_rgba(0,0,0,0.85)]"
                    />
                    <div>
                      <p className="text-[11px] uppercase tracking-[0.2em] text-gold">Festungs-Übersicht · Tag {state.day}</p>
                      <h2 className="font-display text-2xl text-parchment">{town.name}</h2>
                      <p className="text-xs text-muted">
                        {town.builtToday ? "Heute wurde bereits gebaut." : "✦ Ein Bauvorhaben ist heute noch frei."}
                      </p>
                      <div className="mt-1.5 flex flex-wrap gap-1.5 text-[11px]">
                        {RES_KEYS.map((k) => (
                          <span key={k} className="border border-gold-dim/40 bg-ink/75 px-1.5 py-0.5 text-parchment">
                            {RES_LABEL[k]}: <strong>{player.resources[k]}</strong>
                            {income[k] > 0 && <span className="text-gold"> (+{income[k]})</span>}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                  <button className="btn" onClick={() => dispatch({ type: "leave" })}>
                    Zur Karte
                  </button>
                </div>
                <div className="mt-3 flex flex-wrap gap-1.5 border-t border-gold-dim/30 pt-2.5">
                  {BUILDINGS.map((b) => {
                    const built = town.buildings.includes(b.id);
                    const icon =
                      b.id === "hall" ? "🏛" :
                      b.id === "sawmill" ? "🪵" :
                      b.id === "foundry" ? "⛏" :
                      b.id === "silo" ? "💎" :
                      b.id === "market" ? "⚖" :
                      b.id === "citadel" ? "🏰" :
                      b.id === "spire" ? "🔮" :
                      b.id === "barracks" ? "⚔" :
                      b.id === "range" ? "🏹" :
                      b.id === "stable" ? "🐎" : "🗼";
                    return (
                      <span
                        key={`sky-${b.id}`}
                        title={b.blurb}
                        className={`border px-2 py-0.5 text-[11px] ${
                          built
                            ? "border-gold/70 bg-gold/15 text-parchment shadow-[0_0_8px_rgba(212,162,76,0.2)]"
                            : "border-gold-dim/25 bg-ink/50 text-muted opacity-55"
                        }`}
                      >
                        {icon} {b.name}
                      </span>
                    );
                  })}
                </div>
              </div>

              <TownPanorama
                town={town}
                day={state.day}
                seasonId={seasonOfWeek(state.day).id}
                gfxQuality={gfxQuality}
                onSelectTab={(tab) => {
                  sfx("click");
                  setTownTab(tab);
                }}
              />

              <div className="mt-3 flex flex-wrap gap-2 border-b border-gold-dim/40 pb-2">
                <button className={`btn btn-tiny ${townTab === "build" ? "btn-primary" : ""}`} onClick={() => setTownTab("build")}>
                  🏛 Ausbau, Rohstoffe &amp; Markt
                </button>
                <button className={`btn btn-tiny ${townTab === "army" ? "btn-primary" : ""}`} onClick={() => setTownTab("army")}>
                  ⚔ Aushebung, Elite &amp; Überbäume
                </button>
                <button className={`btn btn-tiny ${townTab === "gear" ? "btn-primary" : ""}`} onClick={() => setTownTab("gear")}>
                  🛒 Händler, Schmiede &amp; Runen
                </button>
                <button className={`btn btn-tiny ${townTab === "garrison" ? "btn-primary" : ""}`} onClick={() => setTownTab("garrison")}>
                  🛡 Stadt-Garnison ({(town.garrison ?? []).reduce((a, s) => a + s.count, 0)})
                </button>
              </div>

              {townTab === "build" && (
                <div className="mt-3 grid gap-4">
                  <ul className="grid gap-2 sm:grid-cols-2">
                    {BUILDINGS.filter((b) => b.id !== "hall").map((b) => {
                      const owned = town.buildings.includes(b.id);
                      const ready = b.requires.every((r) => town.buildings.includes(r));
                      return (
                        <li
                          key={b.id}
                          className={`flex flex-col justify-between gap-2 border px-3 py-2.5 ${
                            owned ? "border-gold/55 bg-gold/10" : "border-gold-dim/40 bg-ink/50"
                          }`}
                        >
                          <div>
                            <div className="flex items-center justify-between gap-2">
                              <p className="font-display text-parchment">{b.name}</p>
                              {owned && <span className="text-[11px] text-gold">✦ Errichtet</span>}
                            </div>
                            <p className="mt-0.5 text-xs text-muted">{b.blurb}</p>
                            <p className="mt-1 text-xs text-gold">
                              {RES_KEYS.filter((k) => b.cost[k]).map((k) => `${b.cost[k]} ${RES_LABEL[k]}`).join(" · ") || "steht"}
                            </p>
                          </div>
                          <button
                            className={`btn btn-tiny self-end ${!owned && ready && !town.builtToday && canPay(player.resources, b.cost) ? "btn-primary" : ""}`}
                            disabled={owned || !ready || town.builtToday || !canPay(player.resources, b.cost)}
                            onClick={() => { sfx("build"); dispatch({ type: "build", id: b.id }); }}
                          >
                            {owned ? "Steht" : !ready ? "Voraussetzung fehlt" : canPay(player.resources, b.cost) ? "Bauen" : "Zu teuer"}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                  {town.buildings.includes("market") && (
                    <div className="border-t border-gold-dim/40 pt-3">
                      <h3 className="font-display text-lg">⚖ Marktplatz</h3>
                      <ul className="mt-2 grid gap-2">
                        {MARKET_GOODS.map((key) => {
                          const rate = MARKET[key];
                          return (
                            <li key={key} className="flex flex-wrap items-center justify-between gap-2 border border-gold-dim/40 bg-ink/45 px-3 py-2">
                              <span className="font-display">{RES_LABEL[key]}</span>
                              <span className="flex gap-2">
                                <button
                                  className="btn btn-tiny"
                                  disabled={player.resources.gold < rate.buyGold}
                                  onClick={() => { sfx("gold"); dispatch({ type: "trade", resource: key, dir: "buy" }); }}
                                >
                                  Kaufen {rate.buyQty} · {rate.buyGold} Gold
                                </button>
                                <button
                                  className="btn btn-tiny"
                                  disabled={player.resources[key] < rate.sellQty}
                                  onClick={() => { sfx("gold"); dispatch({ type: "trade", resource: key, dir: "sell" }); }}
                                >
                                  Verkaufen {rate.sellQty} · +{rate.sellGold}
                                </button>
                              </span>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  )}
                  <div className="border-t border-gold-dim/40 pt-3">
                    <h3 className="font-display text-lg">🔥 Runenschmiede</h3>
                    <p className="text-xs text-muted">
                      Dauerhaft +1 Angriff oder +1 Rüstung für {player.hero.name} (1×/Tag · {FORGE_COST.gold ?? 400} Gold, {FORGE_COST.gems ?? 2} Edelsteine).
                    </p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      <button
                        className="btn btn-tiny"
                        disabled={!canPay(player.resources, FORGE_COST) || player.hero.spent.includes("forge")}
                        onClick={() => { sfx("forge"); dispatch({ type: "forge", stat: "attack" }); }}
                      >
                        +1 Angriff schmieden
                      </button>
                      <button
                        className="btn btn-tiny"
                        disabled={!canPay(player.resources, FORGE_COST) || player.hero.spent.includes("forge")}
                        onClick={() => { sfx("forge"); dispatch({ type: "forge", stat: "defense" }); }}
                      >
                        +1 Rüstung schmieden
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {townTab === "army" && (
                <div className="mt-3 grid gap-4">
                  <div>
                    <h3 className="font-display text-lg">Aushebung</h3>
                    <ul className="mt-2 grid gap-2">
                      {(["pike", "bow", "rider"] as const).map((id) => {
                        const u = UNITS[id];
                        const pool = town.pool[id] ?? 0;
                        const house = BUILDINGS.find((b) => b.recruits === id);
                        const open = !!house && town.buildings.includes(house.id);
                        return (
                          <li key={id} className="flex flex-wrap items-center justify-between gap-2 border border-gold-dim/40 bg-ink/45 px-3 py-2">
                            <div className="flex items-center gap-2.5">
                              <img src={unitSpriteSrc(id)} alt="" className="h-14 w-10 object-contain" />
                              <div>
                                <p className="font-display">
                                  {u.name} <span className="text-muted">· {pool} bereit</span>
                                </p>
                                <p className="text-xs text-muted">
                                  {u.attack}/{u.defense} Ang/Rüst · {u.min}–{u.max} Schaden · {u.health} LP
                                  {u.ranged ? " · Fernkampf" : ""}
                                  {RES_KEYS.filter((k) => u.cost[k]).map((k) => ` · ${(u.cost[k] ?? 0) * (hire[id] ?? 1)} ${RES_LABEL[k]}`).join("")}
                                </p>
                              </div>
                            </div>
                            <div className="flex items-center gap-1.5">
                              <button className="btn btn-tiny" onClick={() => setHire((h) => ({ ...h, [id]: Math.max(1, (h[id] ?? 1) - 1) }))}>−</button>
                              <span className="w-6 text-center text-sm">{hire[id] ?? 1}</span>
                              <button className="btn btn-tiny" onClick={() => setHire((h) => ({ ...h, [id]: Math.min(Math.max(1, pool), (h[id] ?? 1) + 1) }))}>+</button>
                              {pool > 1 && (
                                <button className="btn btn-tiny" onClick={() => setHire((h) => ({ ...h, [id]: pool }))}>Max</button>
                              )}
                              <button className="btn btn-primary btn-tiny" disabled={!open || pool <= 0} onClick={() => dispatch({ type: "hire", id, count: hire[id] ?? 1 })}>
                                Heuern
                              </button>
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                  {player.hero.army.length > 0 && (
                    <div className="border-t border-gold-dim/40 pt-3">
                      <h3 className="font-display text-lg">Truppen-Drill (Veteranen ★) &amp; Elite-Aufwertung (✦)</h3>
                      <p className="text-xs text-muted">
                        Drill bis ★3 (+30 % Schaden · 300 Gold, 1 Erz) · Elite (+2 Ang, +2 Rüst, +20 % LP).
                      </p>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {player.hero.army.map((st) => {
                          const v = st.vet ?? 0;
                          return (
                            <button
                              key={st.unitId}
                              className="btn btn-tiny"
                              disabled={v >= 3 || !canPay(player.resources, { gold: 300, ore: 1 })}
                              onClick={() => { sfx("forge"); dispatch({ type: "drill", unitId: st.unitId }); }}
                            >
                              {unitLabel(st.unitId, st.upgraded)} {v > 0 ? "★".repeat(v) : ""} {v < 3 ? `→ ★${v + 1}` : "(Max)"}
                            </button>
                          );
                        })}
                      </div>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {player.hero.army.map((st) => {
                          const cost = upgradeCost(st.unitId, st.count);
                          const costStr = [
                            cost.gold ? `${cost.gold} G` : "",
                            cost.ore ? `${cost.ore} Erz` : "",
                            cost.crystal ? `${cost.crystal} Kr` : "",
                          ].filter(Boolean).join(" · ");
                          return (
                            <button
                              key={`up-${st.unitId}`}
                              className="btn btn-tiny"
                              disabled={Boolean(st.upgraded) || !canPay(player.resources, cost)}
                              onClick={() => { sfx("upgrade"); dispatch({ type: "upgrade", unitId: st.unitId }); }}
                            >
                              {st.upgraded
                                ? `✦ ${unitLabel(st.unitId, true)} (Elite)`
                                : `${UNITS[st.unitId].name} → ✦ ${UNITS[st.unitId].upgradedName} (${costStr})`}
                            </button>
                          );
                        })}
                      </div>
                      {player.hero.army.some((st) => st.upgraded) && (
                        <div className="mt-3 border-t border-gold-dim/30 pt-2">
                          <p className="text-xs font-semibold text-gold">
                            ⚔ Fraktions-Überbaum (Stufe III · 250 Gold, 2 Erz, 1 Krist.)
                          </p>
                          <div className="mt-1.5 grid gap-1.5">
                            {player.hero.army
                              .filter((st) => st.upgraded)
                              .map((st) => {
                                const branches = UNIT_BRANCHES[st.unitId];
                                if (st.branch) {
                                  const chosen = branches[st.branch];
                                  return (
                                    <div key={`br-done-${st.unitId}`} className="text-xs text-gold">
                                      ✦ {chosen.name} ({chosen.blurb})
                                    </div>
                                  );
                                }
                                const canPayBr =
                                  player.resources.gold >= (BRANCH_COST.gold ?? 0) &&
                                  player.resources.ore >= (BRANCH_COST.ore ?? 0) &&
                                  player.resources.crystal >= (BRANCH_COST.crystal ?? 0);
                                return (
                                  <div key={`br-pick-${st.unitId}`} className="flex flex-wrap items-center gap-1.5">
                                    <span className="text-xs text-muted">{UNITS[st.unitId].upgradedName}:</span>
                                    {(["bulwark", "reaper"] as const).map((br) => (
                                      <button
                                        key={br}
                                        className="btn btn-tiny"
                                        disabled={!canPayBr}
                                        title={branches[br].blurb}
                                        onClick={() => {
                                          sfx("branch");
                                          dispatch({ type: "branch", unitId: st.unitId, branch: br });
                                        }}
                                      >
                                        ⚔ {branches[br].name}
                                      </button>
                                    ))}
                                  </div>
                                );
                              })}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                  <div className="border-t border-gold-dim/40 pt-3">
                    <h3 className="font-display text-lg">⚔ Fraktions-Truppenbaum &amp; Konter</h3>
                    <p className="text-xs text-muted">
                      Konter: Pike &gt; Reiter · Reiter &gt; Fernkampf &amp; Wildnis · Basis → ✦ Elite → Stufe-III-Überbaum.
                    </p>
                    <div className="mt-2 grid gap-1.5 sm:grid-cols-2">
                      {(Object.values(UNITS) as (typeof UNITS)[UnitId][]).map((u) => (
                        <div
                          key={`tree-${u.id}`}
                          className="flex items-center justify-between gap-2 border border-gold-dim/35 bg-ink/55 px-2 py-1.5 text-xs"
                        >
                          <div>
                            <span className="font-semibold text-parchment">{u.name}</span>
                            <span className="mx-1 text-gold">→</span>
                            <span className="text-gold">✦ {u.upgradedName}</span>
                            <div className="text-[11px] text-muted">
                              {u.faction === "crown" ? "Krone" : "Wildnis"} · {u.ranged ? "Fernkampf" : "Nahkampf"} · Wuchs {u.growth}/W
                            </div>
                          </div>
                          <div className="text-right text-[11px] text-muted">
                            <div>A{u.attack}/V{u.defense} · {u.min}–{u.max}</div>
                            <div>LP {u.health} · Ini {u.speed}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {townTab === "gear" && (
                <div className="mt-3 grid gap-4">
                  <div
                    className="relative overflow-hidden border border-gold-dim/60 bg-cover bg-center p-4"
                    style={{
                      backgroundImage:
                        "linear-gradient(90deg, rgba(10,7,9,0.92), rgba(14,9,11,0.55) 55%, rgba(10,7,9,0.88)), url(/game/forge-bg.jpg)",
                    }}
                  >
                    <p className="text-[11px] uppercase tracking-[0.22em] text-gold">Dunkle Runenschmiede &amp; Gilden-Basar</p>
                    <h3 className="mt-0.5 font-display text-xl text-parchment">Waffen, Rüstungen, Schmiede (+1–+{MAX_GEAR_TIER}) &amp; 5 Runen</h3>
                    <p className="mt-1 max-w-xl text-xs text-parchment/80">
                      Schmiede Stahl mit Erz und Kristall, präge Runen der Blut-, Asche- oder Bastionsmacht ein und handle mit wöchentlichen Relikten.
                    </p>
                  </div>
                  <div>
                    <h3 className="font-display text-lg">🛒 Stadt-Ausrüstungshändler (Wochen-Angebot)</h3>
                    <p className="text-xs text-muted">
                      Wöchentlich wechselnde Waffen, Rüstungen und Relikte direkt für deinen Helden.
                    </p>
                    <div className="mt-2 grid gap-2 sm:grid-cols-2">
                      {townMerchantOffer(state, town.id).length === 0 ? (
                        <p className="text-xs text-muted">Diese Woche ausverkauft — nächste Woche folgt neue Ware.</p>
                      ) : (
                        townMerchantOffer(state, town.id).map((offer) => {
                          const art = ARTS[offer.artId];
                          return (
                            <div key={`shop-${offer.artId}`} className="flex items-center justify-between gap-2 border border-gold-dim/40 bg-ink/55 p-2.5">
                              <div className="flex items-center gap-2">
                                <img src={`/game/art-${offer.artId}.png`} alt="" className="size-10 shrink-0 object-contain" />
                                <div>
                                  <p className="font-display text-sm text-parchment">{art.name}</p>
                                  <p className="text-[11px] text-muted">{SLOT_LABEL[art.slot]} · {art.blurb}</p>
                                </div>
                              </div>
                              <button
                                className="btn btn-primary btn-tiny shrink-0"
                                disabled={player.resources.gold < offer.price}
                                onClick={() => { sfx("merchant"); dispatch({ type: "buyTownGear", townId: town.id, artId: offer.artId }); }}
                              >
                                {offer.price} G
                              </button>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>
                  <div className="border-t border-gold-dim/40 pt-3">
                    <h3 className="font-display text-lg">🔨 Waffen-/Rüstungs-Schmiede (+1 bis +{MAX_GEAR_TIER}) &amp; 5 Runen</h3>
                    <p className="text-xs text-muted">
                      Werte deine Ausrüstung selbst auf (+1 Ang/Vert/Marsch pro Stufe) und präge eine der 5 Runen ein (Runen-Wechsel erstattet 50 % Kristall &amp; Edelsteine).
                    </p>
                    <div className="mt-2 grid gap-2">
                      {(() => {
                        const owned = Array.from(
                          new Set([
                            ...(Object.values(player.hero.worn).filter(Boolean) as ArtId[]),
                            ...player.hero.bag,
                          ]),
                        );
                        if (owned.length === 0) {
                          return <p className="text-xs text-muted">Noch keine Ausrüstung im Besitz. Kaufe oben oder finde Truhen auf der Karte.</p>;
                        }
                        return owned.map((artId) => {
                          const art = ARTS[artId];
                          const tier = player.hero.gearUpgrades?.[artId] ?? 0;
                          const runeId = player.hero.gearRunes?.[artId];
                          const nextCost = tier < MAX_GEAR_TIER ? GEAR_UPGRADE_COSTS[tier] : null;
                          const goldCost = nextCost
                            ? (player.hero.faction === "ironpact" ? Math.round(nextCost.gold * 0.8) : nextCost.gold)
                            : 0;
                          const canUp =
                            nextCost != null &&
                            player.resources.gold >= goldCost &&
                            player.resources.ore >= nextCost.ore &&
                            player.resources.crystal >= nextCost.crystal;
                          const inBag = player.hero.bag.includes(artId);
                          const sellVal = Math.round(GEAR_PRICES[artId] * 0.5) + tier * 200;
                          const statLabel =
                            art.slot === "weapon"
                              ? "Ang"
                              : art.slot === "boots"
                                ? "Marsch"
                                : "Vert";
                          return (
                            <div key={`smith-${artId}`} className="border border-gold-dim/40 bg-ink/50 p-2.5">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <div className="flex items-center gap-2">
                                  <img src={`/game/art-${artId}.png`} alt="" className="size-10 shrink-0 object-contain" />
                                  <div>
                                    <p className="font-display text-sm text-parchment">
                                      {art.name} {tier > 0 ? <span className="text-gold">+{tier}</span> : null}
                                      {runeId ? <span className="ml-1.5 text-xs text-purple-300">✦ {GEAR_RUNES[runeId].name}</span> : null}
                                    </p>
                                    <p className="text-[11px] text-muted">
                                      {SLOT_LABEL[art.slot]} · {art.blurb}
                                      {tier < MAX_GEAR_TIER ? (
                                        <span className="ml-1.5 text-emerald-300">
                                          (Schmiede-Vorschau: {statLabel} +{tier} → +{tier + 1})
                                        </span>
                                      ) : null}
                                    </p>
                                  </div>
                                </div>
                                <div className="flex flex-wrap gap-1.5">
                                  {nextCost ? (
                                    <button
                                      className={`btn btn-tiny ${canUp ? "btn-primary" : ""}`}
                                      disabled={!canUp}
                                      onClick={() => { sfx("forge"); dispatch({ type: "upgradeGear", artId }); }}
                                    >
                                      🔨 +{tier + 1} ({goldCost}G, {nextCost.ore}E{nextCost.crystal > 0 ? `, ${nextCost.crystal}K` : ""})
                                    </button>
                                  ) : (
                                    <span className="border border-gold/60 bg-gold/15 px-2 py-0.5 text-xs text-gold">★ Max +{MAX_GEAR_TIER}</span>
                                  )}
                                  {inBag && (
                                    <button
                                      className="btn btn-tiny"
                                      onClick={() => { sfx("gold"); dispatch({ type: "sellGear", artId }); }}
                                    >
                                      Verkaufen (+{sellVal} G)
                                    </button>
                                  )}
                                </div>
                              </div>
                              <div className="mt-2 flex flex-wrap items-center gap-1 border-t border-gold-dim/25 pt-1.5">
                                <span className="text-[10px] uppercase tracking-wider text-muted">Rune:</span>
                                {GEAR_RUNE_IDS.map((rid) => {
                                  const r = GEAR_RUNES[rid];
                                  const activeR = runeId === rid;
                                  const canR =
                                    !activeR &&
                                    player.resources.gold >= r.cost.gold &&
                                    player.resources.crystal >= r.cost.crystal &&
                                    player.resources.gems >= r.cost.gems;
                                  return (
                                    <button
                                      key={rid}
                                      className={`btn btn-tiny ${activeR ? "btn-primary" : ""}`}
                                      disabled={!canR}
                                      title={`${r.blurb} (${r.cost.gold}G${r.cost.crystal ? `, ${r.cost.crystal}K` : ""}${r.cost.gems ? `, ${r.cost.gems}Ed` : ""})`}
                                      onClick={() => { sfx("rune"); dispatch({ type: "enchantGear", artId, runeId: rid }); }}
                                    >
                                      {activeR ? "✦ " : ""}{r.name}
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          );
                        });
                      })()}
                    </div>
                  </div>
                </div>
              )}

              {townTab === "garrison" && (
                <div className="mt-3">
                  <h3 className="font-display text-lg">🛡 Stadt-Garnison</h3>
                  <p className="text-xs text-muted">
                    Stationiere Haufen zum Schutz deiner Festung (+2 Verteidigung hinter Festungsmauern bei Belagerung) oder hole sie zurück ins Heer.
                  </p>
                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    <div className="border border-gold-dim/35 bg-ink/45 p-3">
                      <p className="text-[11px] uppercase tracking-wider text-gold">Im Heer → Garnison</p>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {player.hero.army.map((st) => (
                          <button
                            key={`to-gar-${st.unitId}`}
                            className="btn btn-tiny"
                            disabled={player.hero.army.length <= 1 && st.count <= 1}
                            onClick={() => { sfx("garrison"); dispatch({ type: "garrison", unitId: st.unitId, toGarrison: true }); }}
                          >
                            {st.count} {unitLabel(st.unitId, st.upgraded)} →
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="border border-gold-dim/35 bg-ink/45 p-3">
                      <p className="text-[11px] uppercase tracking-wider text-gold">Garnison → Ins Heer</p>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {(town.garrison ?? []).length === 0 ? (
                          <span className="text-xs text-muted">Keine Truppen stationiert.</span>
                        ) : (
                          (town.garrison ?? []).map((st) => (
                            <button
                              key={`from-gar-${st.unitId}`}
                              className="btn btn-tiny"
                              onClick={() => { sfx("garrison"); dispatch({ type: "garrison", unitId: st.unitId, toGarrison: false }); }}
                            >
                              ← {st.count} {unitLabel(st.unitId, st.upgraded)}
                            </button>
                          ))
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
        {state.activeMapEvent && MAP_EVENTS[state.activeMapEvent] && (
          <div className="absolute inset-0 z-40 flex items-center justify-center bg-ink/80 p-4 backdrop-blur-xs">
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
        {state.activeMerchantId && (() => {
          const merch = state.merchants?.find((m) => m.id === state.activeMerchantId);
          if (!merch) return null;
          return (
            <div className="absolute inset-0 z-40 flex items-center justify-center bg-ink/80 p-4 backdrop-blur-xs">
              <div className="frame max-h-full w-full max-w-xl overflow-auto p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <img
                      src="/game/merchant-caravan.png"
                      alt={merch.name}
                      className="size-16 shrink-0 rounded-xs border border-gold/60 bg-ink/80 object-contain p-1 shadow-[0_0_16px_rgba(251,191,36,0.28)]"
                    />
                    <div>
                      <p className="text-xs uppercase tracking-[0.2em] text-gold">Wandernde Karawane · -{merch.discountPct}% Rabatt</p>
                      <h2 className="mt-1 font-display text-2xl text-parchment">⚖ {merch.name}</h2>
                    </div>
                  </div>
                  <button className="btn btn-tiny" onClick={() => dispatch({ type: "closeMerchant" })}>
                    Weiterziehen
                  </button>
                </div>
                <p className="mt-2 text-xs text-muted">
                  Dein Gold: <strong className="text-gold">{player.resources.gold}</strong> · Holz: {player.resources.wood} · Erz: {player.resources.ore}
                </p>
                <div className="mt-3 grid gap-2">
                  {merch.stock.length === 0 ? (
                    <p className="text-xs text-muted">Alle Ausrüstungsstücke dieser Karawane wurden erworben.</p>
                  ) : (
                    merch.stock.map((artId) => {
                      const art = ARTS[artId];
                      const price = Math.max(100, Math.round(GEAR_PRICES[artId] * (1 - merch.discountPct / 100)));
                      return (
                        <div key={`cm-${artId}`} className="flex items-center justify-between gap-2 border border-gold-dim/45 bg-ink/55 p-2.5">
                          <div className="flex items-center gap-2.5">
                            <img src={`/game/art-${artId}.png`} alt="" className="size-10 shrink-0 object-contain" />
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
                    📦 Karawanen-Rohstoffpakete ({merch.tradesLeft ?? 3}/3 Täusche übrig)
                  </p>
                  <div className="mt-2 grid gap-1.5">
                    {(Object.keys(MERCHANT_BUNDLES) as MerchantBundleId[]).map((bid) => {
                      const b = MERCHANT_BUNDLES[bid];
                      const canB = (Object.entries(b.pay) as Array<[keyof typeof player.resources, number]>).every(
                        ([k, v]) => player.resources[k] >= v,
                      );
                      return (
                        <div key={bid} className="flex flex-wrap items-center justify-between gap-2 border border-gold-dim/35 bg-ink/45 px-2.5 py-2 text-xs">
                          <div>
                            <span className="font-semibold text-parchment">{b.name}</span>
                            <span className="ml-2 text-muted">{b.blurb}</span>
                          </div>
                          <button
                            className="btn btn-tiny"
                            disabled={!canB || (merch.tradesLeft ?? 3) <= 0}
                            onClick={() => { sfx("gold"); dispatch({ type: "tradeMerchantBundle", merchantId: merch.id, bundleId: bid }); }}
                          >
                            Tauschen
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
        {state.mode === "combat" && state.combat && (() => {
          const au = activeUnit(state.combat!);
          const isPlayerTurn = au?.side === 0;
          const heroSpells = player.hero.spells ?? [];
          const psyRes = state.combat!.psyResonance?.[0] ?? 0;
          const psyThreshold = PSY_SPEC.resonanceThreshold;
          const psyReady = psyRes >= psyThreshold;
          const biome = arenaBiomeTheme(state.combat!);
          const enemyTitle =
            state.combat!.kind === "siege"
              ? state.combat!.siegeState?.fortressName ?? "Belagerung"
              : "Feldschlacht";
          const hovUnit = hoverUnitIdx != null ? state.combat!.units[hoverUnitIdx] : null;
          const hovLook =
            hoverUnitIdx != null && hovUnit && hovUnit.count > 0 && hovUnit.side === 1 && !armedSpell && !armedAbility
              ? preview(state, hoverUnitIdx)
              : null;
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
              {/* Ultra-slim Top Strip: Battlefield stays the star */}
              <div className="flex flex-wrap items-center justify-between gap-2 rounded border border-gold-dim/45 bg-ink/85 px-3 py-1.5 text-xs backdrop-blur">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-display text-sm tracking-wide text-gold">
                    {state.combat.kind === "siege" ? "🏰" : "⚔"} {enemyTitle} · Runde {state.combat.round}
                  </span>
                  {state.combat.kind === "siege" && state.combat.siegeState?.isSiege && (
                    <span className="rounded border border-crimson/60 bg-crimson/20 px-1.5 py-0.5 text-[11px] text-red-200">
                      {state.combat.siegeState.gateBreached
                        ? "Torhaus durchbrochen"
                        : `Torhaus ${state.combat.siegeState.gateHp}/${state.combat.siegeState.gateMaxHp}`}
                    </span>
                  )}
                  {state.combat.arenaMod && ARENA_MODIFIERS[state.combat.arenaMod] && (
                    <span
                      className="hidden rounded border border-purple-500/45 bg-purple-950/45 px-1.5 py-0.5 text-[11px] text-purple-200 sm:inline-block"
                      title={ARENA_MODIFIERS[state.combat.arenaMod].blurb}
                    >
                      {ARENA_MODIFIERS[state.combat.arenaMod].name}
                    </span>
                  )}
                  {!isPlayerTurn && (
                    <span className="rounded border border-gold/50 bg-gold/15 px-2 py-0.5 text-[11px] font-semibold text-gold">
                      Gegner zieht…
                    </span>
                  )}
                  {activeAnim?.knockback && (
                    <span className="rounded border border-red-500/45 bg-red-950/60 px-2 py-0.5 text-[11px] font-semibold text-amber-200">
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
                    className={`btn btn-tiny ${combatDrawerOpen ? "btn-primary" : ""}`}
                    onClick={() => setCombatDrawerOpen((v) => !v)}
                  >
                    {combatDrawerOpen ? (<><X className="mr-1 inline h-3.5 w-3.5 -mt-0.5" />Details schließen</>) : (<><SlidersHorizontal className="mr-1 inline h-3.5 w-3.5 -mt-0.5" />Details · Initiative · Log</>)}
                  </button>
                </div>
              </div>

              {/* Main Stage: Arena fills maximum space, optional collapsible right/bottom drawer */}
              <div className="flex min-h-0 flex-1 flex-col gap-2 lg:flex-row">
              <div className="relative flex min-h-[260px] flex-1 items-center justify-center overflow-hidden rounded border border-gold-dim/65 bg-[#0c080c] shadow-2xl">
              {(COMBAT_3D_READY || (typeof window !== "undefined" && window.location.search.includes("3d=1"))) ? (
                <Suspense
                  fallback={
                    <div className="flex h-full w-full items-center justify-center bg-[#080a10] text-xs tracking-wider text-gold">
                      Lade 3D-Kampfarena…
                    </div>
                  }
                >
                  <LazyCombatScene3D
                    combat={state.combat}
                    activeUnitIdx={au ? state.combat.units.indexOf(au) : -1}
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
                    onCellClick={(x, y) => {
                      if (!isPlayerTurn || !au || armedSpell || armedAbility) return;
                      sfx("step");
                      setHoverGridCell(null);
                      dispatch({ type: "combatMove", x, y });
                    }}
                    onCellHover={(cell) => setHoverGridCell(cell)}
                    onUnitClick={(i) => {
                      if (!isPlayerTurn) return;
                      if (armedSpell) {
                        sfx(PSY_SPELL_SOUND[armedSpell] ?? "spell");
                        dispatch({ type: "spell", spell: armedSpell, target: i });
                        setArmedSpell(null);
                      } else if (armedAbility) {
                        sfx("ability");
                        dispatch({ type: "ability", target: i });
                        setArmedAbility(false);
                      } else {
                        sfx("hit");
                        dispatch({ type: "attack", index: i });
                      }
                    }}
                    onUnitHover={(i) => setHoverUnitIdx(i)}
                    onPropClick={(propId) => {
                      if (!isPlayerTurn || armedSpell || armedAbility) return;
                      const prop = state.combat?.props?.find((pr) => pr.id === propId);
                      if (prop) sfx(propSfxOf(prop.kind));
                      setHoverPropId(null);
                      dispatch({ type: "prop", propId });
                    }}
                    onPropHover={(propId) => setHoverPropId(propId)}
                  />
                </Suspense>
              ) : (
              <svg
                viewBox="0 0 640 360"
                preserveAspectRatio="xMidYMid slice"
                style={{ ["--km-spd" as string]: fastAnim ? "0.58" : "1" }}
                className={`block h-full w-full ${
                  activeAnim && activeAnim.kind !== "wait"
                    ? activeAnim.kind === "prop" || activeAnim.kind === "spell" || activeAnim.kind === "ability" || activeAnim.flanking
                      ? "km-e33-cam-heavy"
                      : state.combat.units[activeAnim.actorIdx]?.side === 0
                        ? "km-e33-cam-right"
                        : "km-e33-cam-left"
                    : ""
                }`}
              >
                <defs>
                  <radialGradient id="arenaVignette" cx="50%" cy="56%" r="78%">
                    <stop offset="0%" stopColor="rgba(0, 0, 0, 0)" />
                    <stop offset="78%" stopColor="rgba(6, 12, 22, 0.06)" />
                    <stop offset="100%" stopColor="rgba(3, 8, 16, 0.36)" />
                  </radialGradient>
                  <linearGradient id="arenaKeyBeam" x1="0" y1="0" x2="0.85" y2="1">
                    <stop offset="0%" stopColor="rgba(251, 191, 36, 0.15)" />
                    <stop offset="55%" stopColor="rgba(56, 189, 248, 0.09)" />
                    <stop offset="100%" stopColor="rgba(0, 0, 0, 0)" />
                  </linearGradient>
                  <radialGradient id="arenaHaloAmber" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="rgba(255, 196, 108, 0.65)" />
                    <stop offset="55%" stopColor="rgba(249, 115, 22, 0.22)" />
                    <stop offset="100%" stopColor="rgba(0, 0, 0, 0)" />
                  </radialGradient>
                  <radialGradient id="arenaHaloCyan" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="rgba(164, 244, 255, 0.65)" />
                    <stop offset="55%" stopColor="rgba(56, 189, 248, 0.22)" />
                    <stop offset="100%" stopColor="rgba(0, 0, 0, 0)" />
                  </radialGradient>
                  <radialGradient id="arenaHaloPsy" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="rgba(232, 176, 255, 0.68)" />
                    <stop offset="55%" stopColor="rgba(168, 85, 247, 0.24)" />
                    <stop offset="100%" stopColor="rgba(0, 0, 0, 0)" />
                  </radialGradient>
                </defs>
                <g className={activeAnim && activeAnim.kind !== "wait" ? "combat-bg-parallax" : ""}>
                  <image
                    href={biome.fallbackBg}
                    x="-4"
                    y="-4"
                    width="648"
                    height="368"
                    preserveAspectRatio="xMidYMid slice"
                  />
                  <image
                    href={biome.bg}
                    x="-4"
                    y="-4"
                    width="648"
                    height="368"
                    preserveAspectRatio="xMidYMid slice"
                  />
                  {gfxQuality !== "perf" && (
                    <polygon points="0,0 248,0 486,360 142,360" fill="url(#arenaKeyBeam)" opacity="0.38" pointerEvents="none" />
                  )}
                </g>
                <rect x="0" y="0" width="640" height="360" fill="url(#arenaVignette)" pointerEvents="none" />
                {state.combat.arenaMod === "ashfog" && (
                  <g pointerEvents="none">
                    <ellipse cx="220" cy="185" rx="210" ry="34" fill="rgba(180,175,185,0.18)" className="arena-fog-band" />
                    <ellipse cx="440" cy="150" rx="190" ry="28" fill="rgba(160,155,170,0.14)" className="arena-fog-band" />
                  </g>
                )}
                {(state.combat.arenaMod === "bloodground" || state.combat.arenaMod === "runestone" || state.combat.arenaMod === "ruins") && (
                  <g pointerEvents="none">
                    {[64, 142, 228, 316, 408, 492, 574].map((ex, ei) => (
                      <circle
                        key={ex}
                        cx={ex}
                        cy={170 + (ei % 3) * 18}
                        r={state.combat!.arenaMod === "runestone" ? 2.4 : 2}
                        fill={
                          state.combat!.arenaMod === "bloodground"
                            ? (ei % 2 === 0 ? "#f97316" : "#ef4444")
                            : state.combat!.arenaMod === "runestone"
                              ? "#38bdf8"
                              : "#d6c7b2"
                        }
                        className="arena-ember"
                        style={{ animationDelay: `${ei * 0.45}s` }}
                      />
                    ))}
                  </g>
                )}
                {state.combat.arenaMod === "highground" && (
                  <g pointerEvents="none" opacity="0.14" stroke="#e2e8f0" strokeWidth="1.2">
                    <line x1="40" y1="36" x2="185" y2="18" />
                    <line x1="250" y1="54" x2="430" y2="32" />
                    <line x1="420" y1="24" x2="610" y2="8" />
                  </g>
                )}
                {state.combat.surfaces && ([0, 1] as const).map((side) => {
                  const sid = state.combat!.surfaces![side];
                  if (!sid || sid === "none") return null;
                  const st = SURFACE_STYLE[sid];
                  return (
                    <g key={`surf-${side}`} className="combat-surface-pulse" pointerEvents="none">
                      <polygon
                        points={(() => {
                          const c0 = side === 0 ? 0 : 4.5;
                          const c1 = side === 0 ? 4.5 : 9;
                          const tl = arenaPt(c0, 0);
                          const tr = arenaPt(c1, 0);
                          const br = arenaPt(c1, 5);
                          const bl = arenaPt(c0, 5);
                          return `${tl.x},${tl.y} ${tr.x},${tr.y} ${br.x},${br.y} ${bl.x},${bl.y}`;
                        })()}
                        fill={st.fill}
                        stroke={st.stroke}
                        strokeWidth={1.1}
                        strokeDasharray={sid === "electrified" ? "6 4" : sid === "steam" ? "10 6" : undefined}
                      />
                    </g>
                  );
                })}
                <defs>
                  <radialGradient id="kmStageCone" cx="50%" cy="22%" r="72%">
                    <stop offset="0%" stopColor="rgba(212, 162, 76, 0.08)" />
                    <stop offset="55%" stopColor="rgba(0, 0, 0, 0)" />
                    <stop offset="100%" stopColor="rgba(6, 10, 16, 0.22)" />
                  </radialGradient>
                  <radialGradient id="kmCastShadow" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="rgba(0, 0, 0, 0.72)" />
                    <stop offset="55%" stopColor="rgba(0, 0, 0, 0.40)" />
                    <stop offset="100%" stopColor="rgba(0, 0, 0, 0)" />
                  </radialGradient>
                  <radialGradient id="kmPtFire" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="rgba(249, 115, 22, 0.46)" />
                    <stop offset="55%" stopColor="rgba(220, 38, 38, 0.18)" />
                    <stop offset="100%" stopColor="rgba(249, 115, 22, 0)" />
                  </radialGradient>
                  <radialGradient id="kmPtBolt" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="rgba(56, 189, 248, 0.48)" />
                    <stop offset="55%" stopColor="rgba(124, 58, 237, 0.18)" />
                    <stop offset="100%" stopColor="rgba(56, 189, 248, 0)" />
                  </radialGradient>
                  <radialGradient id="kmPtPleroma" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="rgba(192, 132, 252, 0.40)" />
                    <stop offset="55%" stopColor="rgba(109, 40, 217, 0.14)" />
                    <stop offset="100%" stopColor="rgba(192, 132, 252, 0)" />
                  </radialGradient>
                  <linearGradient id="kmMistGrad" x1="0%" y1="100%" x2="0%" y2="0%">
                    <stop offset="0%" stopColor="rgba(203, 213, 225, 0.16)" />
                    <stop offset="55%" stopColor="rgba(148, 163, 184, 0.06)" />
                    <stop offset="100%" stopColor="rgba(148, 163, 184, 0)" />
                  </linearGradient>
                </defs>
                <line x1="320" y1={ARENA_Y_TOP} x2="320" y2={ARENA_Y_BOT} stroke="rgba(255,255,255,0.08)" strokeDasharray="4 6" pointerEvents="none" />

                {state.combat.arenaMod && ARENA_MODIFIERS[state.combat.arenaMod] && (
                  <g className="arena-intro-banner" pointerEvents="none">
                    <rect x="170" y="76" width="300" height="48" rx="6" fill="rgba(9, 6, 12, 0.90)" stroke="rgba(212, 162, 76, 0.78)" strokeWidth="1.4" />
                    <rect x="173" y="79" width="294" height="42" rx="4" fill="none" stroke="rgba(56, 189, 248, 0.28)" strokeWidth="0.8" />
                    <text x="320" y="96" textAnchor="middle" fontSize="13" fontWeight="800" fill="#f5d996" letterSpacing="0.8">
                      🏟 {ARENA_MODIFIERS[state.combat.arenaMod].name.toUpperCase()}
                    </text>
                    <text x="320" y="113" textAnchor="middle" fontSize="9.5" fill="#cbd5e1">
                      {ARENA_MODIFIERS[state.combat.arenaMod].blurb}
                    </text>
                  </g>
                )}
                {(() => {
                  const hasGrid = Boolean(state.combat!.grid && state.combat!.grid.length === COMBAT_GRID_COLS * COMBAT_GRID_ROWS);
                  const coords = new Map<number, { cx: number; cy: number; scale: number; row: number }>();
                  state.combat!.units.forEach((u, i) => {
                    if (u.count <= 0) return;
                    if (hasGrid && u.x != null && u.y != null) {
                      const fp = arenaCellFoot(u.x, u.y);
                      coords.set(i, { cx: fp.x, cy: fp.y - 20, scale: fp.scale, row: u.y });
                    } else {
                      const slot = state.combat!.units.slice(0, i).filter((o) => o.side === u.side && o.count > 0).length;
                      const col = u.side === 0 ? 1 + (slot % 2) : 7 - (slot % 2);
                      const row = Math.min(4, Math.floor(slot / 2) + 1);
                      const fp = arenaCellFoot(col, row);
                      coords.set(i, { cx: fp.x, cy: fp.y - 20, scale: fp.scale, row });
                    }
                  });
                  const curAct = activeUnit(state.combat!);
                  const reachCells = hasGrid && curAct?.side === 0 ? getReachableCells(state) : [];
                  const reachMap = new Map<string, (typeof reachCells)[number]>();
                  for (const rc of reachCells) reachMap.set(`${rc.x},${rc.y}`, rc);
                  const hoverPath =
                    hasGrid && hoverGridCell && reachMap.has(`${hoverGridCell.x},${hoverGridCell.y}`)
                      ? getCombatPath(state, hoverGridCell.x, hoverGridCell.y)
                      : null;
                  return (
                    <>
                      {hasGrid && (
                        <g>
                          {state.combat!.grid!.map((tile) => {
                            const key = `${tile.x},${tile.y}`;
                            const rc = reachMap.get(key);
                            const st = GRID_TILE_STYLE[tile.surface];
                            const hazard = tile.surface === "fire" || tile.surface === "oil" || tile.surface === "electrified";
                            const sg = state.combat!.siegeState?.isSiege ? state.combat!.siegeState : null;
                            const isWallBlocked = Boolean(sg && isSiegeWallBlocked(state.combat!, tile.x, tile.y));
                            const isGateTile = Boolean(sg && tile.x === sg.wallCol && tile.y === sg.gateRow);
                            const isCoverZone = Boolean(sg && tile.x > sg.wallCol);
                            const quadPts = arenaQuadPts(tile.x, tile.y);
                            const center = arenaPt(tile.x + 0.5, tile.y + 0.55);
                            const isHoverCell = hoverGridCell?.x === tile.x && hoverGridCell?.y === tile.y;
                            return (
                              <g
                                key={`gt-${key}`}
                                className={rc ? "cursor-pointer" : ""}
                                onMouseEnter={() => { if (rc) setHoverGridCell({ x: tile.x, y: tile.y }); }}
                                onMouseLeave={() => setHoverGridCell((cur) => (cur?.x === tile.x && cur?.y === tile.y ? null : cur))}
                                onClick={() => {
                                  if (!rc) return;
                                  sfx("step");
                                  setHoverGridCell(null);
                                  dispatch({ type: "combatMove", x: tile.x, y: tile.y });
                                }}
                              >
                                <polygon
                                  points={quadPts}
                                  fill={
                                    isWallBlocked && !isGateTile
                                      ? "rgba(28, 25, 23, 0.88)"
                                      : isGateTile && sg && !sg.gateBreached
                                        ? "rgba(69, 26, 3, 0.84)"
                                        : isGateTile && sg && sg.gateBreached
                                          ? "rgba(124, 45, 18, 0.28)"
                                          : isHoverCell
                                            ? "rgba(251, 191, 36, 0.16)"
                                            : rc
                                              ? (hazard ? "rgba(249, 115, 22, 0.14)" : "rgba(56, 189, 248, 0.11)")
                                              : tile.surface === "none"
                                                ? "transparent"
                                                : st.fill
                                  }
                                  stroke={
                                    isHoverCell
                                      ? "#fbbf24"
                                      : isWallBlocked && !isGateTile
                                        ? "rgba(168, 162, 158, 0.72)"
                                        : isGateTile && sg
                                          ? (sg.gateBreached ? "#f97316" : "#f59e0b")
                                          : rc
                                            ? hazard
                                              ? "rgba(249, 115, 22, 0.52)"
                                              : "rgba(125, 211, 252, 0.34)"
                                            : tile.surface === "none"
                                              ? "rgba(255, 255, 255, 0.10)"
                                              : st.stroke
                                  }
                                  strokeWidth={isWallBlocked || isGateTile ? 1.5 : isHoverCell ? 1.5 : rc ? 0.95 : 0.65}
                                />
                                {isWallBlocked && !isGateTile && (
                                  <text x={center.x} y={center.y + 3} textAnchor="middle" fontSize="7.5" fontWeight="700" fill="rgba(214, 211, 209, 0.82)" pointerEvents="none">
                                    MAUER
                                  </text>
                                )}
                                {isGateTile && sg && (
                                  <g pointerEvents="none">
                                    {sg.gateBreached ? (
                                      <text x={center.x} y={center.y + 3} textAnchor="middle" fontSize="7.5" fontWeight="800" fill="#fb923c">
                                        🔥 BRESCHE
                                      </text>
                                    ) : (
                                      <>
                                        <rect x={center.x - 22} y={center.y - 10} width={44} height={4} rx={2} fill="rgba(0,0,0,0.75)" />
                                        <rect
                                          x={center.x - 22}
                                          y={center.y - 10}
                                          width={Math.max(0, Math.round(44 * (sg.gateHp / Math.max(1, sg.gateMaxHp))))}
                                          height={4}
                                          rx={2}
                                          fill={sg.gateHp / Math.max(1, sg.gateMaxHp) > 0.4 ? "#f59e0b" : "#ef4444"}
                                        />
                                        <text x={center.x} y={center.y + 5} textAnchor="middle" fontSize="7" fontWeight="800" fill="#fde68a">
                                          TOR {sg.gateHp}/{sg.gateMaxHp}
                                        </text>
                                      </>
                                    )}
                                  </g>
                                )}
                                {gfxQuality !== "perf" && (tile.surface === "fire" || tile.surface === "electrified" || tile.surface === "oil") && (
                                  <ellipse
                                    cx={center.x}
                                    cy={center.y}
                                    rx={gfxQuality === "ultra" ? 44 : 32}
                                    ry={gfxQuality === "ultra" ? 18 : 13}
                                    fill={tile.surface === "fire" ? "url(#kmPtFire)" : tile.surface === "electrified" ? "url(#kmPtBolt)" : "url(#kmPtPleroma)"}
                                    className="km-point-light"
                                    style={{ mixBlendMode: "screen" }}
                                    pointerEvents="none"
                                  />
                                )}
                                {tile.surface !== "none" && (
                                  <text x={center.x} y={center.y + 3} textAnchor="middle" fontSize="9" opacity="0.88" pointerEvents="none">
                                    {GRID_SURFACE_INFO[tile.surface].icon}
                                  </text>
                                )}
                              </g>
                            );
                          })}
                          {hoverPath && hoverPath.length > 0 && curAct && curAct.x != null && curAct.y != null && (
                            <g pointerEvents="none">
                              <polyline
                                fill="none"
                                stroke="#38bdf8"
                                strokeWidth="2.2"
                                strokeDasharray="5 3"
                                points={[
                                  (() => { const p = arenaCellFoot(curAct.x, curAct.y); return `${p.x},${p.y}`; })(),
                                  ...hoverPath.map((c) => { const p = arenaCellFoot(c.x, c.y); return `${p.x},${p.y}`; }),
                                ].join(" ")}
                              />
                              {(() => {
                                const last = hoverPath[hoverPath.length - 1];
                                const lastPt = arenaCellFoot(last.x, last.y);
                                const mpNow = curAct.mp ?? 0;
                                const mpLeft = Math.max(0, mpNow - last.cost);
                                return (
                                  <g transform={`translate(${lastPt.x}, ${lastPt.y - 4})`}>
                                    <rect x="-24" y="-10" width="48" height="16" rx="3" fill="rgba(9,6,12,0.92)" stroke="#38bdf8" strokeWidth="1" />
                                    <text x="0" y="1" textAnchor="middle" fontSize="9" fontWeight="700" fill="#e0f2fe">
                                      MP {mpNow}→{mpLeft}
                                    </text>
                                  </g>
                                );
                              })()}
                            </g>
                          )}
                        </g>
                      )}
                      {state.combat!.units.map((u, i) => {
                        if (u.count <= 0) {
                          const deadSlot = state.combat!.units.slice(0, i).filter((o) => o.side === u.side).length;
                          const dcx = u.side === 0 ? 130 + deadSlot * 34 : 510 - deadSlot * 34;
                          const dcy = 54 + deadSlot * 20;
                          return (
                            <g key={`dead-${i}`} pointerEvents="none" opacity="0.65">
                              <ellipse cx={dcx} cy={dcy + 19} rx="22" ry="9" fill="rgba(127, 18, 22, 0.72)" />
                              <ellipse cx={dcx + 10} cy={dcy + 23} rx="9" ry="4" fill="rgba(88, 10, 14, 0.8)" />
                              <text x={dcx} y={dcy + 22} textAnchor="middle" fontSize="11" fill="#fca5a5" opacity="0.7">☠</text>
                            </g>
                          );
                        }
                        const { cx, cy, scale: depthScale, row: posRow } = coords.get(i)!;
                        const tw = 80;
                        const th = 38;
                        const def = UNITS[u.unitId];
                        const active = curAct === u;
                        const isAttacker = activeAnim?.actorIdx === i && activeAnim.kind !== "wait";
                        const isTarget = activeAnim?.targetIdx === i;
                        const canTarget =
                          curAct?.side === 0 &&
                          (armedSpell
                            ? (SPELLS[armedSpell].target === "ally" ? u.side === 0 : u.side === 1)
                            : u.side === 1);
                        const pts = `${cx},${cy} ${cx + tw / 2},${cy + th / 2} ${cx},${cy + th} ${cx - tw / 2},${cy + th / 2}`;
                        const hpRatio = Math.max(0.05, Math.min(1, u.topHp / Math.max(1, def.health)));
                        const hoverFlank =
                          canTarget &&
                          hoverUnitIdx === i &&
                          !armedSpell &&
                          !armedAbility &&
                          Boolean(preview(state, i)?.note?.includes("Flanke"));
                        const actorUnit = activeAnim ? state.combat!.units[activeAnim.actorIdx] : null;
                        const actorCoord = activeAnim ? coords.get(activeAnim.actorIdx) : null;
                        const curActIdx = curAct ? state.combat!.units.indexOf(curAct) : -1;
                        const curActCoord = curActIdx >= 0 ? coords.get(curActIdx) : null;
                        const isWalking = Boolean(walkingUnits[i]);
                        const isSpellOrPsy = activeAnim?.kind === "spell" || activeAnim?.kind === "ability";
                        const groupAnim = isAttacker
                          ? isSpellOrPsy
                            ? (u.side === 0 ? "combat-cast-right" : "combat-cast-left")
                            : def.ranged
                              ? (u.side === 0 ? "combat-shoot-right" : "combat-shoot-left")
                              : (u.side === 0 ? "combat-lunge-right" : "combat-lunge-left")
                          : isTarget
                            ? activeAnim?.killedAll
                              ? "combat-death-fall"
                              : (u.side === 0 ? "combat-hit-left" : "combat-hit-right")
                            : isWalking
                              ? "km-stride-walk"
                              : "combat-idle";
                        const depthAtmo = ARENA_ROW_ATMO[Math.max(0, Math.min(4, Math.round(posRow)))];
                        return (
                          <g
                            key={i}
                            className={canTarget ? "cursor-pointer" : ""}
                            onMouseEnter={() => setHoverUnitIdx(i)}
                            onMouseLeave={() => setHoverUnitIdx((cur) => (cur === i ? null : cur))}
                            onClick={() => {
                              if (!canTarget) return;
                              setActiveAnim(null);
                              if (armedSpell) {
                                const prev = spellPreview(state, armedSpell, i);
                                sfx(PSY_SPELL_SOUND[armedSpell] ?? "spell", { resonanceTriggered: Boolean(prev?.resonanceTriggered) });
                                dispatch({ type: "spell", spell: armedSpell, target: i });
                                setArmedSpell(null);
                              } else if (armedAbility) {
                                sfx("spell");
                                dispatch({ type: "ability", target: i });
                                setArmedAbility(false);
                              } else {
                                sfx("hit");
                                dispatch({ type: "attack", index: i });
                              }
                            }}
                          >
                            <g
                              className="km-unit-pos"
                              style={{ transform: `translate(${cx}px, ${cy + 20}px)` }}
                            >
                            {(active || flashUnit?.idx === i || (canTarget && hoverUnitIdx === i)) && (
                              <>
                                <ellipse
                                  cx={0}
                                  cy={0}
                                  rx={26}
                                  ry={8.5}
                                  fill={
                                    flashUnit?.idx === i
                                      ? (flashUnit.kind === "spell" ? "rgba(192,132,252,0.22)" : "rgba(248,113,113,0.22)")
                                      : canTarget && hoverUnitIdx === i
                                        ? "rgba(239,68,68,0.18)"
                                        : "rgba(245,194,91,0.14)"
                                  }
                                  stroke={
                                    flashUnit?.idx === i
                                      ? (flashUnit.kind === "spell" ? "#c084fc" : "#f87171")
                                      : canTarget && hoverUnitIdx === i
                                        ? (armedAbility ? "#c084fc" : "#ef4444")
                                        : u.side === 0
                                          ? "#38bdf8"
                                          : "#f87171"
                                  }
                                  strokeWidth={2}
                                  strokeDasharray={active ? "6 4" : undefined}
                                  className={active ? "combat-turn-ring" : undefined}
                                  pointerEvents="none"
                                />
                              </>
                            )}
                            {/* Soft radial biome-aligned ground shadow (multiply for crisp visibility on bright grass) */}
                            {gfxQuality !== "perf" && (
                              <g transform={`skewX(${biome.shadowSkew})`} style={{ mixBlendMode: "multiply" }} pointerEvents="none">
                                <ellipse cx={8 + biome.shadowLen * 13} cy={2.5} rx={25 + biome.shadowLen * 18} ry={8.0} fill="url(#kmCastShadow)" opacity="0.86" />
                              </g>
                            )}
                            <ellipse cx={0} cy={1} rx={26 * depthScale} ry={7.8 * depthScale} fill="url(#kmCastShadow)" style={{ mixBlendMode: "multiply" }} pointerEvents="none" />
                            <ellipse cx={0} cy={0.5} rx={16 * depthScale} ry={4.4 * depthScale} fill={biome.bounceColor} opacity="0.22" pointerEvents="none" />
                            <g transform={`scale(${depthScale}) translate(${-cx},${-(cy + 20)})`} style={depthAtmo ? { filter: depthAtmo } : undefined}>
                            <g
                              className={groupAnim}
                              style={
                                !isAttacker && !isTarget && !isWalking
                                  ? { animationDelay: `${((i * 0.37) % 2.4).toFixed(2)}s`, transformOrigin: `${cx}px ${cy + 20}px` }
                                  : { transformOrigin: `${cx}px ${cy + 20}px` }
                              }
                            >
                              {(() => {
                              const underTile =
                                hasGrid && u.x != null && u.y != null
                                  ? state.combat!.grid![u.y * COMBAT_GRID_COLS + u.x]?.surface ?? "none"
                                  : state.combat!.surfaces?.[u.side] ?? "none";
                              const rimColor =
                                underTile === "fire"
                                  ? "rgba(249, 115, 22, 0.88)"
                                  : underTile === "electrified" || underTile === "water"
                                    ? "rgba(56, 189, 248, 0.88)"
                                    : underTile === "oil"
                                      ? "rgba(192, 132, 252, 0.74)"
                                      : u.side === 0
                                        ? "rgba(212, 162, 76, 0.58)"
                                        : "rgba(220, 38, 38, 0.62)";
                              const reflective = underTile === "water" || underTile === "oil" || underTile === "electrified";
                              return (
                                <>
                                  {/* Grounded biome bounce rim directly under feet */}
                                  {gfxQuality !== "perf" && reflective && (
                                    <ellipse cx={cx} cy={cy + 22} rx="15" ry="4.5" fill={rimColor} opacity="0.34" pointerEvents="none" />
                                  )}
                                  {(u.psyAegis ?? 0) > 0 && (
                                    <ellipse
                                      cx={cx}
                                      cy={cy - 14}
                                      rx="27"
                                      ry="34"
                                      fill="rgba(34, 211, 238, 0.11)"
                                      stroke="#22d3ee"
                                      strokeWidth="1.7"
                                      strokeDasharray="6 3"
                                      className="km-psy-aegis-ring"
                                      pointerEvents="none"
                                    />
                                  )}
                                  {(u.psyPrecog ?? 0) > 0 && (
                                    <ellipse
                                      cx={cx}
                                      cy={cy + th * 0.44}
                                      rx={tw * 0.46}
                                      ry={th * 0.36}
                                      fill="none"
                                      stroke="#e879f9"
                                      strokeWidth="1.6"
                                      strokeDasharray="4 3"
                                      pointerEvents="none"
                                    />
                                  )}
                                  <image
                                    href={unitSpriteSrc(u.unitId)}
                                    x={cx - 28}
                                    y={cy - 44}
                                    width="56"
                                    height="78"
                                    style={
                                      gfxQuality === "perf"
                                        ? undefined
                                        : { filter: `drop-shadow(0 0 ${gfxQuality === "ultra" ? 5 : 3}px ${rimColor}) drop-shadow(0 5px 5px rgba(0,0,0,0.78))` }
                                    }
                                  />
                                  {(u.psyWillBroken ?? 0) > 0 && (
                                    <path
                                      d={`M ${cx - 10} ${cy - 54} L ${cx - 2} ${cy - 44} L ${cx - 7} ${cy - 38} L ${cx + 4} ${cy - 26}`}
                                      fill="none"
                                      stroke="#f43f5e"
                                      strokeWidth="2.1"
                                      strokeLinecap="round"
                                      opacity="0.9"
                                      pointerEvents="none"
                                    />
                                  )}
                                  {((u.psyAegis ?? 0) > 0 || (u.psyPrecog ?? 0) > 0 || (u.psyWillBroken ?? 0) > 0) && (
                                    <g pointerEvents="none">
                                      <rect
                                        x={cx - 26}
                                        y={cy - 68}
                                        width="52"
                                        height="13"
                                        rx="3"
                                        fill="rgba(18, 8, 28, 0.9)"
                                        stroke={(u.psyWillBroken ?? 0) > 0 ? "#f43f5e" : (u.psyAegis ?? 0) > 0 ? "#22d3ee" : "#e879f9"}
                                        strokeWidth="0.9"
                                      />
                                      <text x={cx} y={cy - 58.5} textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#f5d0fe">
                                        {[(u.psyAegis ?? 0) > 0 ? `◈${u.psyAegis}` : "", (u.psyPrecog ?? 0) > 0 ? `👁${u.psyPrecog}` : "", (u.psyWillBroken ?? 0) > 0 ? `💔${u.psyWillBroken}` : ""].filter(Boolean).join(" ")}
                                      </text>
                                    </g>
                                  )}
                                </>
                              );
                            })()}
                            </g>
                            </g>
                            </g>
                            {hoverFlank && (
                              <g pointerEvents="none">
                                <ellipse cx={cx} cy={cy + th / 2} rx={tw * 0.56} ry={th * 0.48} fill="none" stroke="#38bdf8" strokeWidth="2" strokeDasharray="5 3" className="combat-turn-ring" />
                                <ellipse cx={cx} cy={cy + th / 2} rx={tw * 0.46} ry={th * 0.39} fill="none" stroke="#e879f9" strokeWidth="1.6" />
                                <rect x={cx - 32} y={cy - 76} width="64" height="15" rx="3" fill="rgba(14, 10, 24, 0.9)" stroke="#38bdf8" strokeWidth="1" />
                                <text x={cx} y={cy - 65.5} textAnchor="middle" fontSize="9" fontWeight="800" fill="#67e8f9">⚔ FLANKE</text>
                              </g>
                            )}
                            {canTarget && hoverUnitIdx === i && (armedAbility || armedSpell) && curActCoord && (
                              <line
                                x1={curActCoord.cx}
                                y1={curActCoord.cy - 18}
                                x2={cx}
                                y2={cy - 12}
                                stroke={armedSpell ? "#c084fc" : "#38bdf8"}
                                strokeWidth="2.2"
                                strokeDasharray="6 4"
                                opacity="0.85"
                                pointerEvents="none"
                              />
                            )}
                            {canTarget && hoverUnitIdx === i && !armedSpell && (() => {
                              const prev = armedAbility ? abilityPreview(state, i) : preview(state, i);
                              if (!prev) return null;
                              const kb = prev.knockback;
                              const kbDest = kb && hasGrid ? (() => { const p = arenaCellFoot(kb.to.x, kb.to.y); return { cx: p.x, cy: p.y - 20 }; })() : null;
                              const hasStep3 = Boolean(
                                (kb && (kb.fireStepDmg || kb.exposedApplied)) ||
                                ("overchargeBurn" in prev && (prev as { overchargeBurn?: number }).overchargeBurn)
                              );
                              return (
                                <g pointerEvents="none">
                                  {/* ① Primary Impact Preview Badge */}
                                  <rect x={cx - 42} y={cy - 58} width="84" height="16" rx="3" fill="rgba(10, 12, 18, 0.92)" stroke="#f59e0b" strokeWidth="1.1" />
                                  <text x={cx} y={cy - 47} textAnchor="middle" fontSize="9" fontWeight="800" fill="#fde68a">
                                    ① {prev.hit} DMG
                                  </text>
                                  {/* ② Deterministic Knockback Vector & Ghost Silhouette */}
                                  {kb && kbDest && (
                                    <>
                                      {kb.moved && (
                                        <>
                                          <line
                                            x1={cx}
                                            y1={cy + th / 2}
                                            x2={kbDest.cx}
                                            y2={kbDest.cy + th / 2}
                                            stroke={kb.collision === "wall" || kb.collision === "unit" ? "#ef4444" : kb.collision === "prop" ? "#f97316" : "#38bdf8"}
                                            strokeWidth="2.4"
                                            strokeDasharray="5 3"
                                          />
                                          <ellipse
                                            cx={kbDest.cx}
                                            cy={kbDest.cy + th / 2}
                                            rx={tw * 0.36}
                                            ry={th * 0.34}
                                            fill="rgba(56, 189, 248, 0.18)"
                                            stroke={kb.collision === "wall" || kb.collision === "unit" ? "#ef4444" : kb.collision === "prop" ? "#f97316" : "#38bdf8"}
                                            strokeWidth="1.6"
                                            strokeDasharray="4 2"
                                            className="km-knockback-ghost"
                                          />
                                        </>
                                      )}
                                      <rect
                                        x={kbDest.cx - 48}
                                        y={kbDest.cy - 22}
                                        width="96"
                                        height="16"
                                        rx="3"
                                        fill="rgba(15, 10, 14, 0.93)"
                                        stroke={kb.collision === "wall" || kb.collision === "unit" ? "#ef4444" : kb.collision === "prop" ? "#f97316" : kb.immuneReason ? "#94a3b8" : "#38bdf8"}
                                        strokeWidth="1.1"
                                      />
                                      <text x={kbDest.cx} y={kbDest.cy - 11} textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#f8fafc">
                                        {kb.immuneReason
                                          ? "② 🛡 Standhaft"
                                          : kb.collision === "wall"
                                          ? `② 💥 Wand +${kb.impactDmgTarget}`
                                          : kb.collision === "unit"
                                          ? `② ⚔ Kollision +${kb.impactDmgTarget}`
                                          : kb.collision === "prop"
                                          ? `② 🔥 Fass-Kette`
                                          : "② 💨 Rückstoß"}
                                      </text>
                                    </>
                                  )}
                                  {/* ③ Elemental Follow-up / Overcharge Self-Cost */}
                                  {hasStep3 && (
                                    <>
                                      <rect x={cx - 48} y={cy - 76} width="96" height="15" rx="3" fill="rgba(40, 8, 12, 0.92)" stroke="#ef4444" strokeWidth="1" />
                                      <text x={cx} y={cy - 65.5} textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#fca5a5">
                                        ③ {kb?.fireStepDmg ? `🔥 Brand +${kb.fireStepDmg}` : kb?.exposedApplied ? "⚠ Bloßgestellt" : "🩸 Überladung"}
                                      </text>
                                    </>
                                  )}
                                </g>
                              );
                            })()}
                            {canTarget && hoverUnitIdx === i && armedSpell && (() => {
                              const spPrev = spellPreview(state, armedSpell, i);
                              if (!spPrev) return null;
                              const psy = isPsySpell(armedSpell);
                              const kb = spPrev.knockback;
                              const kbDest = kb && hasGrid ? (() => { const p = arenaCellFoot(kb.to.x, kb.to.y); return { cx: p.x, cy: p.y - 20 }; })() : null;
                              const badgeLabel =
                                spPrev.dmg != null && spPrev.dmg > 0
                                  ? `${psy ? "✦" : "⚡"} -${spPrev.dmg} DMG${spPrev.resonanceTriggered ? " · RES" : ""}`
                                  : `${psy ? "✦ " : ""}${SPELLS[armedSpell].name}${spPrev.resonanceTriggered ? " · RES" : ""}`;
                              return (
                                <g pointerEvents="none">
                                  <rect
                                    x={cx - 52}
                                    y={cy - 58}
                                    width="104"
                                    height="16"
                                    rx="3"
                                    fill={psy ? "rgba(32, 10, 44, 0.94)" : "rgba(10, 14, 26, 0.94)"}
                                    stroke={spPrev.resonanceTriggered ? "#e879f9" : psy ? "#c084fc" : "#38bdf8"}
                                    strokeWidth="1.2"
                                  />
                                  <text x={cx} y={cy - 47} textAnchor="middle" fontSize="8.8" fontWeight="800" fill={psy ? "#f5d0fe" : "#bae6fd"}>
                                    {badgeLabel}
                                  </text>
                                  {kb && kbDest && (
                                    <>
                                      {kb.moved && (
                                        <>
                                          <line
                                            x1={cx}
                                            y1={cy + th / 2}
                                            x2={kbDest.cx}
                                            y2={kbDest.cy + th / 2}
                                            stroke={kb.collision === "wall" || kb.collision === "unit" ? "#f43f5e" : kb.collision === "prop" ? "#f97316" : "#e879f9"}
                                            strokeWidth="2.6"
                                            strokeDasharray="5 3"
                                          />
                                          <ellipse
                                            cx={kbDest.cx}
                                            cy={kbDest.cy + th / 2}
                                            rx={tw * 0.36}
                                            ry={th * 0.34}
                                            fill="rgba(232, 121, 249, 0.22)"
                                            stroke={kb.collision === "wall" || kb.collision === "unit" ? "#f43f5e" : kb.collision === "prop" ? "#f97316" : "#e879f9"}
                                            strokeWidth="1.8"
                                            strokeDasharray="4 2"
                                            className="km-knockback-ghost"
                                          />
                                        </>
                                      )}
                                      <rect
                                        x={kbDest.cx - 50}
                                        y={kbDest.cy - 22}
                                        width="100"
                                        height="16"
                                        rx="3"
                                        fill="rgba(22, 8, 32, 0.94)"
                                        stroke={kb.collision === "wall" || kb.collision === "unit" ? "#f43f5e" : kb.collision === "prop" ? "#f97316" : kb.immuneReason ? "#94a3b8" : "#e879f9"}
                                        strokeWidth="1.1"
                                      />
                                      <text x={kbDest.cx} y={kbDest.cy - 11} textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#fae8ff">
                                        {kb.immuneReason
                                          ? "🛡 Standhaft"
                                          : kb.collision === "wall"
                                            ? `💥 Wand +${kb.impactDmgTarget}`
                                            : kb.collision === "unit"
                                              ? `⚔ Kollision +${kb.impactDmgTarget}`
                                              : kb.collision === "prop"
                                                ? "🔥 Fass-Kette"
                                                : `✦ Stoß (${Math.max(1, Math.abs(kb.to.x - kb.from.x) + Math.abs(kb.to.y - kb.from.y))} F.)`}
                                      </text>
                                    </>
                                  )}
                                  {((spPrev.overchargeBurn ?? 0) > 0 || (kb?.fireStepDmg ?? 0) > 0) && (
                                    <>
                                      <rect x={cx - 48} y={cy - 76} width="96" height="15" rx="3" fill="rgba(40, 8, 12, 0.92)" stroke="#ef4444" strokeWidth="1" />
                                      <text x={cx} y={cy - 65.5} textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#fca5a5">
                                        {kb?.fireStepDmg ? `🔥 Brand +${kb.fireStepDmg}` : `🩸 Überladung -${spPrev.overchargeBurn}`}
                                      </text>
                                    </>
                                  )}
                                </g>
                              );
                            })()}
                            {isAttacker && activeAnim?.kind === "ability" && actorUnit?.unitId === "pike" && (
                              <g className="combat-shield-fx" pointerEvents="none">
                                <polygon
                                  points={`${cx},${cy - 54} ${cx + 26},${cy - 36} ${cx + 22},${cy + 4} ${cx},${cy + 18} ${cx - 22},${cy + 4} ${cx - 26},${cy - 36}`}
                                  fill="rgba(56, 189, 248, 0.22)"
                                  stroke="#38bdf8"
                                  strokeWidth="2.5"
                                />
                              </g>
                            )}
                            {isTarget && activeAnim && actorUnit && (
                              <g pointerEvents="none">
                                {actorUnit.unitId === "bow" && actorCoord && (
                                  <>
                                    <line x1={actorCoord.cx} y1={actorCoord.cy - 22} x2={cx} y2={cy - 16} stroke="#38bdf8" strokeWidth="2.6" className="combat-beam" />
                                    <line x1={actorCoord.cx} y1={actorCoord.cy - 14} x2={cx} y2={cy - 6} stroke="#fbbf24" strokeWidth="2" className="combat-beam" />
                                  </>
                                )}
                                {actorUnit.unitId === "wyrm" && actorCoord && (
                                  <polygon
                                    points={`${actorCoord.cx},${actorCoord.cy - 20} ${cx - 12},${cy - 38} ${cx + 14},${cy + 8}`}
                                    fill="rgba(249, 115, 22, 0.42)"
                                    stroke="#fbbf24"
                                    strokeWidth="1.8"
                                    className="combat-beam"
                                  />
                                )}
                                {actorUnit.unitId === "wolf" && (
                                  <>
                                    <path d={`M ${cx - 24} ${cy - 42} Q ${cx} ${cy - 20} ${cx + 24} ${cy + 2}`} fill="none" stroke="#f43f5e" strokeWidth="3.2" className="combat-slash-fx" />
                                    <path d={`M ${cx - 18} ${cy - 48} Q ${cx + 6} ${cy - 24} ${cx + 28} ${cy - 4}`} fill="none" stroke="#fda4af" strokeWidth="2.2" className="combat-slash-fx" />
                                  </>
                                )}
                                {actorUnit.unitId === "bandit" && (
                                  <>
                                    <path d={`M ${cx - 22} ${cy - 38} L ${cx + 22} ${cy + 2}`} fill="none" stroke="#c084fc" strokeWidth="3" className="combat-slash-fx" />
                                    <path d={`M ${cx + 22} ${cy - 38} L ${cx - 22} ${cy + 2}`} fill="none" stroke="#34d399" strokeWidth="2.5" className="combat-slash-fx" />
                                  </>
                                )}
                                {actorUnit.unitId === "ogre" && (
                                  <>
                                    <circle cx={cx} cy={cy + th * 0.45} r="16" fill="none" stroke="#f97316" strokeWidth="3.5" className="combat-shockwave" />
                                    <circle cx={cx} cy={cy + th * 0.45} r="10" fill="none" stroke="#fbbf24" strokeWidth="2.2" className="combat-shockwave" />
                                  </>
                                )}
                                {(actorUnit.unitId === "pike" || actorUnit.unitId === "rider") && actorCoord && (
                                  <line x1={actorCoord.cx} y1={actorCoord.cy - 18} x2={cx} y2={cy - 14} stroke={activeAnim.flanking ? "#e879f9" : "#fbbf24"} strokeWidth="3.2" className="combat-beam" />
                                )}
                                {activeAnim.flanking && (
                                  <path d={`M ${cx - 28} ${cy - 46} L ${cx + 28} ${cy + 6}`} fill="none" stroke="#38bdf8" strokeWidth="3.4" className="combat-slash-fx" />
                                )}
                                {activeAnim.kind === "spell" && activeAnim.statusTag === "psy_telekinesis" && (
                                  <>
                                    <circle cx={cx} cy={cy - 10} r="22" fill="none" stroke="#e879f9" strokeWidth="3" className="combat-shockwave" />
                                    <circle cx={cx} cy={cy - 10} r="13" fill="none" stroke="#38bdf8" strokeWidth="2.4" className="combat-shockwave" />
                                  </>
                                )}
                                {activeAnim.kind === "spell" && (activeAnim.statusTag === "psy_mind_rend" || activeAnim.statusTag === "psy_shatter_will") && (
                                  <>
                                    <path d={`M ${cx - 18} ${cy - 54} L ${cx + 4} ${cy - 30} L ${cx - 6} ${cy - 22} L ${cx + 16} ${cy + 4}`} fill="none" stroke={activeAnim.statusTag === "psy_mind_rend" ? "#e879f9" : "#f43f5e"} strokeWidth="3.2" className="combat-slash-fx" />
                                    <circle cx={cx} cy={cy - 20} r="16" fill="none" stroke="#c026d3" strokeWidth="2" className="combat-shockwave" />
                                  </>
                                )}
                                {activeAnim.kind === "spell" && (activeAnim.statusTag === "psy_aegis" || activeAnim.statusTag === "psy_precognition") && (
                                  <polygon
                                    points={`${cx},${cy - 54} ${cx + 26},${cy - 36} ${cx + 22},${cy + 4} ${cx},${cy + 18} ${cx - 22},${cy + 4} ${cx - 26},${cy - 36}`}
                                    fill={activeAnim.statusTag === "psy_aegis" ? "rgba(34, 211, 238, 0.22)" : "rgba(232, 121, 249, 0.22)"}
                                    stroke={activeAnim.statusTag === "psy_aegis" ? "#22d3ee" : "#e879f9"}
                                    strokeWidth="2.4"
                                    className="combat-shield-fx"
                                  />
                                )}
                              </g>
                            )}
                            {isTarget && activeAnim && (
                              <g className="combat-svg-float" pointerEvents="none">
                                <text
                                  x={cx}
                                  y={cy - 62}
                                  textAnchor="middle"
                                  fontSize="13"
                                  fontWeight="800"
                                  fill={activeAnim.kind === "spell" || activeAnim.kind === "ability" ? "#38bdf8" : activeAnim.flanking ? "#fbbf24" : "#fca5a5"}
                                  stroke="#080406"
                                  strokeWidth="3"
                                  paintOrder="stroke"
                                >
                                  {activeAnim.kind === "ability"
                                    ? `⚡ -${activeAnim.dmg}${activeAnim.killed > 0 ? ` (☠${activeAnim.killed})` : ""}`
                                    : activeAnim.kind === "spell"
                                      ? (activeAnim.statusTag === "psy_mind_rend"
                                          ? `✦ -${activeAnim.dmg}`
                                          : activeAnim.statusTag === "psy_telekinesis"
                                            ? (activeAnim.dmg > 0 ? `✦ Telekinese -${activeAnim.dmg}` : "✦ Telekinese")
                                            : activeAnim.statusTag === "psy_aegis"
                                              ? "◈ Geistbarriere"
                                              : activeAnim.statusTag === "psy_shatter_will"
                                                ? "💔 Willensbruch"
                                                : activeAnim.statusTag === "psy_precognition"
                                                  ? "👁 Präkognition"
                                                  : activeAnim.dmg > 0 ? `⚡ -${activeAnim.dmg}` : "✦ Zauber")
                                      : `${activeAnim.flanking ? "⚔ FLANKE -" : "⚔ -"}${activeAnim.dmg}${activeAnim.killed > 0 ? ` (☠${activeAnim.killed})` : ""}`}
                                </text>
                              </g>
                            )}
                            <rect x={cx - 26} y={cy + th + 1} width="52" height="5" rx="2" fill="rgba(10,6,8,0.88)" stroke="rgba(212,162,76,0.45)" strokeWidth="0.7" />
                            <rect x={cx - 25} y={cy + th + 2} width={50 * hpRatio} height="3" rx="1" className="combat-hp-bar" fill={u.side === 0 ? "#22c55e" : "#ef4444"} />
                            <rect x={cx - 20} y={cy + th + 8} width="40" height="13" rx="2" fill={u.side === 0 ? "rgba(38,24,14,0.92)" : "rgba(48,14,16,0.92)"} stroke={u.side === 0 ? "#d4a24c" : "#dc2626"} strokeWidth="0.8" />
                            <text x={cx} y={cy + th + 17.5} textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#f3e6c4">
                              {u.count}{u.upgraded ? "✦" : ""}{u.waited ? "⏳" : ""}{(u.bleeding ?? 0) > 0 ? "🩸" : ""}{(u.burning ?? 0) > 0 ? "🔥" : ""}
                            </text>
                            {flashUnit?.idx === i && (
                              <g>
                                <circle
                                  cx={cx}
                                  cy={cy + th * 0.35}
                                  r="14"
                                  fill="none"
                                  stroke={flashUnit.kind === "spell" ? "#c084fc" : "#ef4444"}
                                  className="combat-shockwave"
                                />
                                {flashUnit.kind === "hit" && (
                                  <>
                                    <circle cx={cx} cy={cy + th * 0.45} r="12" fill="rgba(159, 24, 28, 0.78)" />
                                    <circle cx={cx - 12} cy={cy + th * 0.35} r="4.5" fill="#dc2626" />
                                    <circle cx={cx + 14} cy={cy + th * 0.55} r="3.5" fill="#991b1b" />
                                  </>
                                )}
                                <text
                                  x={cx}
                                  y={cy - 8}
                                  textAnchor="middle"
                                  fontSize="11"
                                  fontWeight="700"
                                  fill={flashUnit.kind === "spell" ? "#e9d5ff" : "#fecaca"}
                                >
                                  {activeAnim?.kind === "ability" ? "⚡ Fähigkeit" : flashUnit.kind === "spell" ? "✦ Zauber" : activeAnim?.flanking ? "⚔ Flanke!" : "🩸 Treffer"}
                                </text>
                              </g>
                            )}
                          </g>
                        );
                      })}
                      {activeAnim && activeAnim.targetIdx != null && coords.get(activeAnim.actorIdx) && coords.get(activeAnim.targetIdx) && (
                        (() => {
                          const a = coords.get(activeAnim.actorIdx)!;
                          const t = coords.get(activeAnim.targetIdx)!;
                          return (
                            <line
                              x1={a.cx}
                              y1={a.cy - 14}
                              x2={t.cx}
                              y2={t.cy - 8}
                              stroke={
                                activeAnim.kind === "ability"
                                  ? "#c084fc"
                                  : activeAnim.kind === "spell"
                                    ? "#67e8f9"
                                    : activeAnim.kind === "ranged"
                                      ? "#fbbf24"
                                      : "#f87171"
                              }
                              strokeLinecap="round"
                              className="combat-beam"
                            />
                          );
                        })()
                      )}
                      {(() => {
                        const props = state.combat!.props ?? [];
                        if (props.length === 0) return null;
                        const propPos = new Map<string, { x: number; y: number; scale: number; row: number }>();
                        let leftN = 0;
                        let rightN = 0;
                        for (const p of props) {
                          if (hasGrid && p.x != null && p.y != null) {
                            const fp = arenaCellFoot(p.x, p.y);
                            propPos.set(p.id, { x: fp.x, y: fp.y, scale: fp.scale, row: p.y });
                          } else {
                            const idxS = p.side === 0 ? leftN++ : rightN++;
                            const r = Math.min(4, idxS + 1);
                            const fp = arenaCellFoot(p.side === 0 ? 3 : 5, r);
                            propPos.set(p.id, { x: fp.x, y: fp.y, scale: fp.scale, row: r });
                          }
                        }
                        const pv = hoverPropId ? propPreview(state, hoverPropId) : null;
                        const canAct = curAct?.side === 0;
                        return (
                          <g>
                            {pv && (() => {
                              const origin = propPos.get(pv.propId);
                              const tgt = pv.targetIdx != null ? coords.get(pv.targetIdx) : null;
                              const accent =
                                pv.propKind === "oil_barrel"
                                  ? "#f97316"
                                  : pv.propKind === "water_cask"
                                    ? "#38bdf8"
                                    : pv.propKind === "rune_pylon"
                                      ? "#a855f7"
                                      : "#d6d3d1";
                              return (
                                <g pointerEvents="none">
                                  {origin && (
                                    <circle
                                      cx={origin.x}
                                      cy={origin.y}
                                      r="26"
                                      fill="none"
                                      stroke={accent}
                                      strokeWidth="1.8"
                                      strokeDasharray="4 3"
                                      opacity="0.88"
                                    />
                                  )}
                                  {origin && tgt && (
                                    <line
                                      x1={origin.x}
                                      y1={origin.y}
                                      x2={tgt.cx}
                                      y2={tgt.cy - 10}
                                      stroke={accent}
                                      strokeWidth="2"
                                      strokeDasharray="5 4"
                                    />
                                  )}
                                  {origin && pv.chainIds.map((cid, ci) => {
                                    const cp = propPos.get(cid);
                                    if (!cp) return null;
                                    return (
                                      <g key={`chain-pv-${cid}`}>
                                        <line
                                          x1={origin.x}
                                          y1={origin.y}
                                          x2={cp.x}
                                          y2={cp.y}
                                          stroke="#38bdf8"
                                          strokeWidth="2"
                                          strokeDasharray="3 3"
                                        />
                                        <circle cx={cp.x} cy={cp.y} r="19" fill="none" stroke="#38bdf8" strokeWidth="1.5" />
                                        <text x={cp.x + 14} y={cp.y - 12} fontSize="9" fontWeight="800" fill="#7dd3fc">
                                          {ci + 2}
                                        </text>
                                      </g>
                                    );
                                  })}
                                  <rect x="165" y="7" width="310" height="22" rx="4" fill="rgba(9, 6, 12, 0.92)" stroke={accent} strokeWidth="1.2" />
                                  <text x="320" y="21.5" textAnchor="middle" fontSize="10" fontWeight="700" fill="#f8fafc">
                                    {COMBAT_PROPS[pv.propKind].icon} {pv.dmg > 0 ? `−${pv.dmg} TP` : "Effekt"}
                                    {pv.killed > 0 ? ` (☠${pv.killed})` : ""}
                                    {pv.gateBreachedNow ? " · 🔥 TORBRUCH!" : pv.gateHpRemaining != null ? ` · Tor ${pv.gateHpRemaining} TP` : ""}
                                    {pv.chainIds.length > 0 ? ` · ⛓ Kette ×${pv.chainIds.length + 1}` : ""}
                                    {pv.surface !== "none" ? ` → ${SURFACE_INFO[pv.surface].name}` : ""}
                                  </text>
                                </g>
                              );
                            })()}
                            {props.map((p) => {
                              const pos = propPos.get(p.id)!;
                              const art = ARENA_PROP_ART[p.kind];
                              const active = p.intact && canAct;
                              const isHovered = hoverPropId === p.id;
                              const pAtmo = ARENA_ROW_ATMO[Math.max(0, Math.min(4, Math.round(pos.row)))];
                              return (
                                <g
                                  key={p.id}
                                  transform={`translate(${pos.x}, ${pos.y})`}
                                  className={active ? "cursor-pointer" : ""}
                                  opacity={p.intact ? 1 : 0.42}
                                  onMouseEnter={() => { if (p.intact) setHoverPropId(p.id); }}
                                  onMouseLeave={() => setHoverPropId((cur) => (cur === p.id ? null : cur))}
                                  onClick={() => {
                                    if (!active) return;
                                    sfx(propSfxOf(p.kind));
                                    setHoverPropId(null);
                                    dispatch({ type: "prop", propId: p.id });
                                  }}
                                >
                                  {p.intact ? (
                                    <>
                                      {gfxQuality !== "perf" && (
                                        <g transform={`skewX(${biome.shadowSkew})`} style={{ mixBlendMode: "multiply" }} pointerEvents="none">
                                          <ellipse cx={6 + biome.shadowLen * 11} cy={2} rx={(19 + biome.shadowLen * 14) * pos.scale} ry={6.4 * pos.scale} fill="url(#kmCastShadow)" opacity="0.84" />
                                        </g>
                                      )}
                                      <ellipse cx="0" cy="1" rx={21 * pos.scale} ry={6.4 * pos.scale} fill="url(#kmCastShadow)" style={{ mixBlendMode: "multiply" }} pointerEvents="none" />
                                      {isHovered && (
                                        <ellipse cx="0" cy="0" rx={19 * pos.scale} ry={5.8 * pos.scale} fill="rgba(251, 191, 36, 0.16)" stroke="#fbbf24" strokeWidth="1.4" pointerEvents="none" />
                                      )}
                                      <g transform={`scale(${pos.scale})`} style={{ filter: pAtmo }}>
                                        <image
                                          href={art.src}
                                          x={-art.w / 2}
                                          y={-art.h + 5}
                                          width={art.w}
                                          height={art.h}
                                          preserveAspectRatio="xMidYMax meet"
                                        />
                                      </g>
                                    </>
                                  ) : (
                                    <>
                                      <ellipse cx="0" cy="1" rx={15 * pos.scale} ry={4.6 * pos.scale} fill="rgba(18, 14, 14, 0.72)" stroke="rgba(120, 113, 108, 0.38)" strokeWidth="0.9" />
                                      <ellipse cx="-4" cy="0" rx={4.5 * pos.scale} ry={2 * pos.scale} fill="rgba(87, 83, 78, 0.75)" />
                                      <ellipse cx="5" cy="1.5" rx={3.5 * pos.scale} ry={1.6 * pos.scale} fill="rgba(68, 64, 60, 0.75)" />
                                    </>
                                  )}
                                </g>
                              );
                            })}
                            {activeAnim && activeAnim.kind !== "wait" && activeAnim.targetIdx != null && coords.get(activeAnim.targetIdx) && (() => {
                              const tc = coords.get(activeAnim.targetIdx)!;
                              const ac = coords.get(activeAnim.actorIdx);
                              const slashColor =
                                activeAnim.kind === "spell" || activeAnim.kind === "ability"
                                  ? "#38bdf8"
                                  : activeAnim.flanking
                                    ? "#f59e0b"
                                    : activeAnim.kind === "prop"
                                      ? "#f97316"
                                      : "#f8fafc";
                              const glowColor =
                                activeAnim.kind === "spell" || activeAnim.kind === "ability"
                                  ? "#a855f7"
                                  : "#dc2626";
                              return (
                                <g pointerEvents="none">
                                  {/* 2 Motion-Afterimages on Attacker */}
                                  {ac && (
                                    <>
                                      <ellipse cx={ac.cx - (ac.cx < tc.cx ? 10 : -10)} cy={ac.cy - 14} rx="14" ry="20" fill={slashColor} opacity="0.26" className="km-e33-afterimage-1" />
                                      <ellipse cx={ac.cx - (ac.cx < tc.cx ? 21 : -21)} cy={ac.cy - 14} rx="12.5" ry="18.5" fill={glowColor} opacity="0.17" className="km-e33-afterimage-2" />
                                      <ellipse cx={ac.cx - (ac.cx < tc.cx ? 32 : -32)} cy={ac.cy - 14} rx="11" ry="16.5" fill="#38bdf8" opacity="0.11" className="km-e33-afterimage-3" />
                                    </>
                                  )}
                                  {/* Impact Flash Frame (65ms crimson-white hitstop pulse) */}
                                  <rect x="0" y="0" width="640" height="232" fill={activeAnim.flanking || activeAnim.kind === "prop" ? "rgba(220,38,38,0.22)" : "rgba(248,250,252,0.14)"} className="km-e33-impact-flash" />
                                  {/* Expanding Impact Shockwave */}
                                  <circle cx={tc.cx} cy={tc.cy - 12} r="36" fill="none" stroke={slashColor} strokeWidth="2.8" className="km-e33-shockwave" />
                                  {/* Diagonal Steel / Plasma / Sigil Slash-Arc */}
                                  <path
                                    d={`M ${tc.cx - 34} ${tc.cy - 38} Q ${tc.cx + 4} ${tc.cy - 14} ${tc.cx + 34} ${tc.cy + 14}`}
                                    fill="none"
                                    stroke={glowColor}
                                    strokeWidth="7"
                                    strokeLinecap="round"
                                    opacity="0.72"
                                    className="km-e33-slash"
                                  />
                                  <path
                                    d={`M ${tc.cx - 34} ${tc.cy - 38} Q ${tc.cx + 4} ${tc.cy - 14} ${tc.cx + 34} ${tc.cy + 14}`}
                                    fill="none"
                                    stroke={slashColor}
                                    strokeWidth="2.8"
                                    strokeLinecap="round"
                                    className="km-e33-slash"
                                  />
                                </g>
                              );
                            })()}
                            {activeAnim && activeAnim.targetIdx != null && coords.get(activeAnim.targetIdx) && (() => {
                              const tc = coords.get(activeAnim.targetIdx)!;
                              const actorU = state.combat!.units[activeAnim.actorIdx];
                              const fxFile =
                                activeAnim.kind === "prop"
                                  ? activeAnim.propKind === "oil_barrel"
                                    ? "fire_bomb_explosion.webp"
                                    : activeAnim.propKind === "water_cask"
                                      ? "water_splash_burst.webp"
                                      : activeAnim.propKind === "rune_pylon"
                                        ? "lightning_chain_arc.webp"
                                        : "dust_pillar_debris.webp"
                                  : activeAnim.kind === "spell"
                                    ? activeAnim.statusTag === "psy_aegis" || activeAnim.statusTag === "psy_precognition"
                                      ? "rune_magic_circle.webp"
                                      : activeAnim.statusTag === "psy_mind_rend" || activeAnim.statusTag === "psy_shatter_will"
                                        ? "rune_dark_bolt.webp"
                                        : activeAnim.statusTag === "psy_telekinesis"
                                          ? "dust_shockwave_impact.webp"
                                          : activeAnim.spellId === "bolt"
                                            ? "lightning_bolt_strike.webp"
                                            : "rune_arcane_vortex.webp"
                                    : activeAnim.kind === "ability"
                                      ? actorU?.unitId === "wyrm"
                                        ? "fire_blast_cloud.webp"
                                        : actorU?.unitId === "bow"
                                          ? "lightning_spark_impact.webp"
                                          : actorU?.unitId === "bandit"
                                            ? "blood_slash_arc.webp"
                                            : "steam_volumetric_burst.webp"
                                      : activeAnim.flanking || activeAnim.killedAll
                                        ? "blood_crit_impact.webp"
                                        : activeAnim.ranged
                                          ? "blood_hit_splatter.webp"
                                          : "blood_slash_arc.webp";
                              return (
                                <foreignObject x={tc.cx - 48} y={tc.cy - 54} width={96} height={96} pointerEvents="none">
                                  <div
                                    className="km-fx-sprite"
                                    style={{ backgroundImage: `url(${import.meta.env.BASE_URL}game/fx/${fxFile})` }}
                                  />
                                </foreignObject>
                              );
                            })()}
                            {activeAnim?.kind === "prop" && activeAnim.propKind && (
                              <g pointerEvents="none">
                                <circle
                                  cx={activeAnim.targetIdx != null && coords.get(activeAnim.targetIdx) ? coords.get(activeAnim.targetIdx)!.cx : 384}
                                  cy={activeAnim.targetIdx != null && coords.get(activeAnim.targetIdx) ? coords.get(activeAnim.targetIdx)!.cy - 10 : 112}
                                  r="38"
                                  fill="none"
                                  stroke={
                                    activeAnim.propKind === "oil_barrel"
                                      ? "#f97316"
                                      : activeAnim.propKind === "water_cask"
                                        ? "#38bdf8"
                                        : activeAnim.propKind === "rune_pylon"
                                          ? "#c084fc"
                                          : "#e7e5e4"
                                  }
                                  strokeWidth="4"
                                  className="combat-prop-blast"
                                />
                                {(activeAnim.chainIds ?? []).map((cid, ci) => {
                                  const cp = propPos.get(cid);
                                  if (!cp) return null;
                                  return (
                                    <circle
                                      key={`blast-chain-${cid}`}
                                      cx={cp.x}
                                      cy={cp.y}
                                      r="28"
                                      fill="none"
                                      stroke="#38bdf8"
                                      strokeWidth="3"
                                      className="combat-prop-blast"
                                      style={{ animationDelay: `${(ci + 1) * 90}ms` }}
                                    />
                                  );
                                })}
                              </g>
                            )}
                          </g>
                        );
                      })()}
                    </>
                  );
                })()}
                {(() => {
                  const bossActive = Boolean(state.worldBoss?.alive);
                  const isSiege = state.combat?.kind === "siege";
                  const isBloodmoon = currentWeekEvent(state).id === "bloodmoon";
                  const terrain = state.combat ? terrainAt(state, state.combat.destX, state.combat.destY) : "grass";
                  const atmo = isSiege
                    ? { label: "🔥 Belagerungs-Glut", tint: "rgba(239, 68, 68, 0.14)", rim: "#f97316" }
                    : bossActive
                    ? { label: "🌀 Pleroma-Anomalie", tint: "rgba(168, 85, 247, 0.15)", rim: "#c084fc" }
                    : isBloodmoon
                    ? { label: "🌑 Blutmond-Omen", tint: "rgba(185, 28, 28, 0.14)", rim: "#ef4444" }
                    : terrain === "sand"
                    ? { label: "🏜 Asche-Ödnis", tint: "rgba(217, 119, 6, 0.12)", rim: "#f59e0b" }
                    : terrain === "forest"
                    ? { label: "🌲 Düsterforst", tint: "rgba(16, 185, 129, 0.1)", rim: "#34d399" }
                    : { label: "⚔ Kronmark-Front", tint: "rgba(56, 189, 248, 0.08)", rim: "#38bdf8" };
                  return (
                    <g pointerEvents="none">
                      {gfxQuality !== "perf" && (
                        <>
                          <rect x="0" y="0" width="640" height="232" fill={atmo.tint} />
                          <rect x="-40" y="176" width="720" height="58" fill="url(#kmMistGrad)" className="km-ground-mist" />
                        </>
                      )}

                    </g>
                  );
                })()}
              </svg>
              )}
              {!COMBAT_3D_READY && (
              <canvas
                ref={physCanvasRef}
                width={640}
                height={360}
                className="pointer-events-none absolute inset-0 h-full w-full"
              />
              )}
              </div>

              {/* Collapsible Tactical Drawer (Initiative, Details, Unit Cards, Log) — collapsed by default */}
              {combatDrawerOpen && (
                <aside className="flex max-h-[42vh] w-full shrink-0 flex-col gap-2 overflow-y-auto rounded border border-gold-dim/55 bg-ink/92 p-2.5 text-xs backdrop-blur lg:max-h-none lg:w-80">
                  <div>
                    <p className="mb-1 font-display text-[11px] uppercase tracking-wider text-gold">Zugleiste · Initiative</p>
                    <ol className="flex flex-wrap gap-1">
                      {turnQueue(state.combat).map((slot, idx) => {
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
                            className={`rounded border px-1.5 py-0.5 text-[11px] ${tone} ${hoverUnitIdx === slot.index ? "ring-1 ring-gold" : ""}`}
                          >
                            {slot.name} ({slot.init})
                          </li>
                        );
                      })}
                    </ol>
                  </div>

                  {(combatTerrainNote(state.combat.terrain) || state.combat.fortressContext?.summaryLabels.length) && (
                    <div className="flex flex-wrap gap-1 border-t border-gold-dim/30 pt-1.5 text-[11px]">
                      {combatTerrainNote(state.combat.terrain) && (
                        <span className="rounded border border-gold-dim/50 bg-black/40 px-1.5 py-0.5 text-gold">
                          {combatTerrainNote(state.combat.terrain)}
                        </span>
                      )}
                      {state.combat.fortressContext?.summaryLabels.map((lbl, idx) => (
                        <span key={idx} className="rounded bg-amber-950/40 px-1.5 py-0.5 text-amber-200">{lbl}</span>
                      ))}
                    </div>
                  )}

                  <div className="grid gap-1.5 border-t border-gold-dim/30 pt-1.5">
                    {[0, 1].map((side) => (
                      <div key={side}>
                        <p className="mb-1 text-[11px] font-semibold text-gold">
                          {side === 0 ? player.hero.name : "Gegner"} · Moral {(() => {
                            const m = moraleOf(state.combat!.units.filter((x) => x.side === side && x.count > 0).map((x) => ({ unitId: x.unitId, count: x.count })));
                            return m > 0 ? `+${m}` : m;
                          })()}
                        </p>
                        <ul className="grid gap-1">
                          {state.combat!.units.map((u, i) => {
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
                                  className={`btn flex w-full items-center gap-1.5 px-2 py-1 text-left text-[11px] ${active ? "btn-primary" : ""}`}
                                  disabled={
                                    u.count <= 0 ||
                                    !isPlayerTurn ||
                                    (armedSpell ? (SPELLS[armedSpell].target === "ally" ? side !== 0 : side !== 1) : side !== 1)
                                  }
                                  onClick={() => {
                                    if (armedSpell) {
                                      const prev = spellPreview(state, armedSpell, i);
                                      sfx(PSY_SPELL_SOUND[armedSpell] ?? "spell", { resonanceTriggered: Boolean(prev?.resonanceTriggered) });
                                      dispatch({ type: "spell", spell: armedSpell, target: i });
                                      setArmedSpell(null);
                                      setCombatSpellTrayOpen(false);
                                    } else if (armedAbility) {
                                      sfx("spell");
                                      dispatch({ type: "ability", target: i });
                                      setArmedAbility(false);
                                    } else {
                                      sfx("hit");
                                      dispatch({ type: "attack", index: i });
                                    }
                                  }}
                                >
                                  <img src={unitSpriteSrc(u.unitId)} alt="" className="size-7 shrink-0 object-contain" />
                                  <span className="min-w-0 flex-1 truncate">
                                    <span className="block truncate font-display text-xs">
                                      {u.count > 0 ? `${u.count} ${unitLabel(u.unitId, u.upgraded)}` : `${unitLabel(u.unitId, u.upgraded)} gefallen`}
                                    </span>
                                    <span className="block truncate text-[10px] text-muted">
                                      Init {initiative(u)}{u.count > 0 ? ` · ${u.topHp}/${def.health} TP` : ""}
                                      {(u.psyAegis ?? 0) > 0 ? ` · ◈${u.psyAegis}` : ""}
                                      {(u.psyPrecog ?? 0) > 0 ? ` · 👁${u.psyPrecog}` : ""}
                                      {(u.psyWillBroken ?? 0) > 0 ? ` · 💔${u.psyWillBroken}` : ""}
                                      {look && !spLook && !abLook ? ` · −${look.hit}` : ""}
                                      {abLook ? ` · ⚡−${abLook.hit}` : ""}
                                      {spLook ? ` · ✦${spLook.dmg != null ? `−${spLook.dmg}` : spLook.note}` : ""}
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
                    <p className="mb-1 font-display text-[11px] uppercase tracking-wider text-gold">Kampflog</p>
                    <ul className="grid gap-1 text-[11px] text-muted">
                      {state.combat.log.slice(0, 6).map((line, li) => (
                        <li key={li} className={li === 0 ? "text-parchment" : ""}>{line}</li>
                      ))}
                    </ul>
                  </div>
                </aside>
              )}
              </div>

              {/* BG3 / XCOM / HoMM Slim Bottom Action Bar */}
              <div className="relative rounded border border-gold-dim/55 bg-ink/90 px-3 py-2 text-xs shadow-xl backdrop-blur">
                {/* Expandable Spell / Psionics Tray above the Action Bar */}
                {combatSpellTrayOpen && heroSpells.length > 0 && (
                  <div className="mb-2 rounded border border-fuchsia-500/40 bg-[#120b18]/95 p-2">
                    <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-muted">
                      <span className="font-display text-gold">
                        Zauber &amp; Psionik · Mana {player.hero.mana ?? 0}/{player.hero.maxMana ?? 0}
                      </span>
                      <span className={psyReady ? "font-semibold text-fuchsia-300" : "text-fuchsia-200/80"}>
                        ✦ Psy-Resonanz {psyRes}/{psyThreshold}{psyReady ? " · BEREIT" : ""}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {heroSpells.map((sid) => {
                        const sp = SPELLS[sid];
                        const psy = isPsySpell(sid);
                        const active = armedSpell === sid;
                        const blocked = !isPlayerTurn || Boolean(state.combat!.spellUsed) || (player.hero.mana ?? 0) < sp.cost;
                        return (
                          <button
                            key={sid}
                            className={`btn btn-tiny ${psy ? "km-psy-btn" : ""} ${active ? "btn-primary" : ""}`}
                            disabled={blocked}
                            title={`${psy ? "[Psionik] " : ""}${sp.blurb}`}
                            onClick={() => {
                              setArmedAbility(false);
                              setArmedSpell((cur) => (cur === sid ? null : sid));
                            }}
                          >
                            {psy ? "✦ " : ""}{sp.name} ({sp.cost})
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2">
                  {/* Left: Active Unit Portrait + Live Hover Damage Preview */}
                  <div className="flex min-w-0 items-center gap-2.5">
                    {au && (
                      <>
                        <img
                          src={unitSpriteSrc(au.unitId)}
                          alt=""
                          className="size-10 shrink-0 rounded border border-gold/45 bg-black/50 object-contain p-0.5"
                        />
                        <div className="min-w-0">
                          <p className="truncate font-display text-sm text-gold">
                            {au.count}× {unitLabel(au.unitId, au.upgraded)}
                          </p>
                          <p className="truncate text-[11px] text-muted">
                            {hovSpLook ? (
                              <span className="font-semibold text-fuchsia-300">
                                ✦ {hovSpLook.resonanceTriggered ? "RESONANZ · " : ""}{hovSpLook.dmg != null ? `Schaden ${hovSpLook.dmg} · ` : ""}{hovSpLook.note}
                              </span>
                            ) : hovAbLook ? (
                              <span className="font-semibold text-purple-300">
                                ⚡ {hovAbLook.ability.name}: −{hovAbLook.hit}{hovAbLook.back != null ? ` (Gegen −${hovAbLook.back})` : ""}
                              </span>
                            ) : hovLook ? (
                              <span className="font-semibold text-amber-200">
                                ⚔ Vorschau: −{hovLook.hit}{hovLook.back != null ? ` · Gegen −${hovLook.back}` : ""}{hovLook.note ? ` · ${hovLook.note}` : ""}
                              </span>
                            ) : armedSpell ? (
                              <span className="text-fuchsia-200">Ziel auf Schlachtfeld wählen: {SPELLS[armedSpell].name}</span>
                            ) : armedAbility ? (
                              <span className="text-purple-200">Ziel auf Schlachtfeld wählen: {UNIT_ABILITIES[au.unitId].name}</span>
                            ) : (
                              <span>Init {initiative(au)} · {au.topHp}/{UNITS[au.unitId].health} TP · {state.combat.log[0]}</span>
                            )}
                          </p>
                        </div>
                      </>
                    )}
                  </div>

                  {/* Right: Core Action Hotbar */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    {au && isPlayerTurn && (() => {
                      const ab = UNIT_ABILITIES[au.unitId];
                      const cd = au.abilityCd ?? 0;
                      return (
                        <button
                          className={`btn btn-tiny ${armedAbility ? "btn-primary" : ""} ${cd === 0 && !armedAbility ? "ability-ready-pulse" : ""}`}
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
                              setCombatSpellTrayOpen(false);
                              setArmedAbility((v) => !v);
                            }
                          }}
                        >
                          <Zap className="mr-1 inline h-3.5 w-3.5 -mt-0.5 text-amber-300" />{cd > 0 ? `${ab.name} (${cd})` : ab.name}
                        </button>
                      );
                    })()}
                    {heroSpells.length > 0 && (
                      <button
                        className={`btn btn-tiny ${combatSpellTrayOpen || armedSpell ? "btn-primary" : ""} ${psyReady ? "km-psy-resonance-ready" : ""}`}
                        disabled={!isPlayerTurn}
                        onClick={() => setCombatSpellTrayOpen((v) => !v)}
                      >
                        <Sparkles className="mr-1 inline h-3.5 w-3.5 -mt-0.5 text-purple-300" />Zauber ({player.hero.mana ?? 0})
                      </button>
                    )}
                    {(state.combat.props ?? []).filter((p) => p.intact).map((p) => {
                      const def = COMBAT_PROPS[p.kind];
                      return (
                        <button
                          key={`prop-bar-${p.id}`}
                          className="btn btn-tiny border-gold/45"
                          disabled={!isPlayerTurn}
                          title={def.desc}
                          onMouseEnter={() => setHoverPropId(p.id)}
                          onMouseLeave={() => setHoverPropId((cur) => (cur === p.id ? null : cur))}
                          onClick={() => {
                            sfx(propSfxOf(p.kind));
                            setHoverPropId(null);
                            dispatch({ type: "prop", propId: p.id });
                          }}
                        >
                          {p.kind === "oil_barrel" ? <Flame className="mr-1 inline h-3.5 w-3.5 -mt-0.5 text-amber-400" /> : p.kind === "water_cask" ? <Droplets className="mr-1 inline h-3.5 w-3.5 -mt-0.5 text-sky-400" /> : p.kind === "rune_pylon" ? <Sparkles className="mr-1 inline h-3.5 w-3.5 -mt-0.5 text-cyan-300" /> : p.kind === "siege_gate" ? <Shield className="mr-1 inline h-3.5 w-3.5 -mt-0.5 text-amber-300" /> : <Landmark className="mr-1 inline h-3.5 w-3.5 -mt-0.5 text-slate-300" />}{def.name}
                        </button>
                      );
                    })}
                    <button className="btn btn-tiny" disabled={!isPlayerTurn || Boolean(au?.waited)} onClick={() => { sfx("wait"); dispatch({ type: "wait" }); }}>
                      Warten
                    </button>
                    <button className="btn btn-tiny" disabled={!isPlayerTurn || state.combat.guardUsed} onClick={() => dispatch({ type: "brace" })}>
                      Halten
                    </button>
                    <button className="btn btn-tiny" disabled={!isPlayerTurn || state.combat.relicUsed} onClick={() => dispatch({ type: "relic" })}>
                      Reliquie
                    </button>
                    <button className="btn btn-tiny" onClick={() => { sfx("hit"); dispatch({ type: "auto" }); }}>
                      Schnellkampf
                    </button>
                    <button className="btn btn-tiny border-red-900/50 text-red-200/80 hover:border-red-500/70" onClick={() => dispatch({ type: "flee" })}>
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
      {menu && (
        <div
          role="separator"
          aria-orientation="vertical"
          title="Ziehen, um die Seitenleiste breiter oder schmaler zu machen"
          className="hidden w-2 shrink-0 cursor-col-resize items-center justify-center bg-ink/80 transition-colors hover:bg-gold-dim/40 lg:flex"
          onPointerDown={(e) => {
            e.preventDefault();
            resizingRef.current = true;
            const startX = e.clientX;
            const startW = sidebarWidth;
            const onMove = (ev: globalThis.PointerEvent) => {
              if (!resizingRef.current) return;
              const next = Math.max(220, Math.min(460, startW + (startX - ev.clientX)));
              setSidebarWidth(next);
            };
            const onUp = () => {
              resizingRef.current = false;
              window.removeEventListener("pointermove", onMove);
              window.removeEventListener("pointerup", onUp);
            };
            window.addEventListener("pointermove", onMove);
            window.addEventListener("pointerup", onUp);
          }}
        >
          <span className="h-12 w-0.5 rounded bg-gold-dim/70" />
        </div>
      )}
      <aside
        className={`frame flex max-h-[48vh] min-h-0 w-full flex-col overflow-hidden transition-[opacity] duration-200 lg:h-screen lg:max-h-none lg:shrink-0 ${menu && !state.combat && state.mode !== "title" ? "" : "hidden"}`}
        style={{ opacity: panelAlpha, zoom: uiScale, flexBasis: menu && !state.combat && state.mode !== "title" ? `${sidebarWidth}px` : undefined }}
      >
        <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-4">
        {state.coopCapitalCountdown && (
          <div className="rounded border border-crimson/80 bg-crimson/25 px-2.5 py-2 text-xs font-semibold text-red-100">
            🔥 Hauptstadt verloren! Rückeroberung in {state.coopCapitalCountdown.daysLeft} {state.coopCapitalCountdown.daysLeft === 1 ? "Tag" : "Tagen"} nötig.
          </div>
        )}
        <div className="flex gap-2">
          <button className="btn btn-tiny" onClick={() => setShowSet((v) => !v)}>
            Anzeige
          </button>
          <button className="btn btn-tiny" onClick={() => setMenu(false)}>
            Einklappen
          </button>
        </div>
        {showSet && (
          <div className="grid gap-2 border border-gold-dim/50 p-2 text-sm">
            <label className="flex items-center justify-between gap-2">
              Schrift
              <input type="range" min={0.85} max={1.35} step={0.05} value={uiScale} onChange={(e) => setUiScale(Number(e.target.value))} />
            </label>
            <label className="flex items-center justify-between gap-2">
              Deckkraft
              <input type="range" min={0.45} max={1} step={0.05} value={panelAlpha} onChange={(e) => setPanelAlpha(Number(e.target.value))} />
            </label>
            <p className="text-xs text-muted">Karte {Math.round(zoom * 100)}%. Mausrad oder Näher und Weiter.</p>
          </div>
        )}
        {isCoop(state) && (() => {
          const info = activeCoopPlayer(state);
          const sum = coopSummary(state);
          if (!info) return null;
          const sendStep = (transfer: Partial<Record<ResKey, number>>) => {
            sfx("coopTransfer");
            setCoopFlash(true);
            window.setTimeout(() => setCoopFlash(false), 240);
            dispatch({ type: "coopTransfer", transfer });
          };
          return (
            <div className={`grid gap-1.5 rounded border border-sky-400/50 bg-sky-950/35 p-2.5 text-xs ${coopFlash ? "coop-transfer-flash" : ""}`}>
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-sky-200">🤝 Koop · {info.partnerName}</span>
                <span className="text-[11px] text-sky-300/90">Sicht {sum.sharedExploredPct}% · Fürst {sum.lordPower}</span>
              </div>
              <div className="flex flex-wrap gap-1">
                <button className="btn btn-tiny" disabled={player.resources.gold < 200} onClick={() => sendStep({ gold: 200 })}>+200 Gold</button>
                <button className="btn btn-tiny" disabled={player.resources.wood < 2} onClick={() => sendStep({ wood: 2 })}>+2 Holz</button>
                <button className="btn btn-tiny" disabled={player.resources.ore < 2} onClick={() => sendStep({ ore: 2 })}>+2 Erz</button>
                <button className="btn btn-tiny" disabled={player.resources.crystal < 1} onClick={() => sendStep({ crystal: 1 })}>+1 Kr.</button>
                <button className="btn btn-tiny" disabled={player.resources.gems < 1} onClick={() => sendStep({ gems: 1 })}>+1 Ed.</button>
              </div>
            </div>
          );
        })()}
        <div>
          <p className="text-xs tracking-[0.18em] text-gold uppercase">
            Monat {cal.month} · Woche {cal.week} · Tag {cal.day}
          </p>
          <h2 className={`font-display text-2xl ${tone}`}>{player.name}</h2>
          <p className="text-sm text-muted">
            {player.hero.name} · Stufe {player.hero.level} · Angriff {attackOf(player.hero)} · Rüstung {defenseOf(player.hero)} · Marsch {player.hero.mp}/{moveOf(player.hero)}
          </p>
          {(() => {
            const setB = relicSetBonus(player.hero);
            return (
              <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-xs">
                {player.hero.spec ? (
                  <span
                    className="rounded border border-gold/60 bg-gold/10 px-2 py-0.5 text-gold"
                    title={HERO_SPECS[player.hero.spec].blurb}
                  >
                    ⚔ {HERO_SPECS[player.hero.spec].name}
                  </span>
                ) : player.hero.level >= 3 ? (
                  <div className="flex flex-wrap gap-1">
                    {(["tactician", "archmage", "warlord"] as const).map((sp) => (
                      <button
                        key={sp}
                        className="btn btn-tiny btn-primary"
                        title={HERO_SPECS[sp].blurb}
                        onClick={() => {
                          sfx("spec");
                          dispatch({ type: "spec", spec: sp });
                        }}
                      >
                        ⚔ {HERO_SPECS[sp].name}
                      </button>
                    ))}
                  </div>
                ) : (
                  <span className="text-muted">Spezialisierung ab Stufe 3</span>
                )}
                {setB.tier > 0 && (
                  <span
                    className="rounded border border-crimson/80 bg-crimson/20 px-2 py-0.5 text-red-200"
                    title={`+${setB.attack} Ang · +${setB.defense} Vert${setB.morale ? ` · +${setB.morale} Moral` : ""}${setB.move ? ` · +${setB.move} Marsch` : ""}`}
                  >
                    ✦ {setB.name}
                  </span>
                )}
              </div>
            );
          })()}
          {state.lord && (
            <div className="mt-1.5 space-y-1 text-xs">
              <p className="text-muted">
                {state.lord.name} · {state.lord.stance === "foe" ? "Feind" : state.lord.stance === "red" ? "mit Rot" : "mit Blau"}
                {state.lord.alive ? "" : " · im Lager"}
                {state.truceUntilDay != null && state.day <= state.truceUntilDay && (
                  <span className="ml-1.5 rounded border border-gold/50 bg-gold/10 px-1.5 py-0.5 text-gold">
                    🕊 Waffenstillstand bis Tag {state.truceUntilDay}
                  </span>
                )}
              </p>
              {state.lord.alive && state.turn === 0 && state.mode === "map" && (
                <div className="flex flex-wrap gap-1">
                  <button
                    className="btn btn-tiny"
                    disabled={player.resources.gold < 450}
                    title="450 Gold zahlen für 4 Tage Waffenstillstand mit Fürst Calder"
                    onClick={() => {
                      sfx("tribute");
                      dispatch({ type: "diplomacy", kind: "tribute" });
                    }}
                  >
                    💰 Tribut (450G)
                  </button>
                  <button
                    className="btn btn-tiny"
                    title="Waffenstillstand brechen & Fürst Calder herausfordern (+150 EP)"
                    onClick={() => {
                      sfx("provoke");
                      dispatch({ type: "diplomacy", kind: "provoke" });
                    }}
                  >
                    ⚔ Herausfordern (+150 EP)
                  </button>
                </div>
              )}
            </div>
          )}
          {state.quests.length > 0 && (
            <ul className="mt-1 text-xs">
              {state.quests.map((q) => (
                <li key={q.id} className={q.done ? "text-gold" : "text-muted"}>
                  {q.done ? "Erfüllt" : "Auftrag"}: {q.text}
                </li>
              ))}
            </ul>
          )}
        </div>
        <ul className="grid grid-cols-2 gap-2 text-sm">
          {RES_KEYS.map((key) => {
            const Icon = ICONS[key];
            return (
              <li key={key} className="flex items-center gap-2 border border-gold-dim/40 px-2 py-1.5">
                <Icon className="size-4 text-gold" aria-hidden />
                <span>{player.resources[key]}</span>
                {income[key] > 0 && <span className="text-gold">+{income[key]}</span>}
                <span className="text-muted">{RES_LABEL[key]}</span>
              </li>
            );
          })}
        </ul>
        <div className="flex flex-wrap items-center justify-between gap-2 border border-gold-dim/40 bg-ink/40 px-2.5 py-1.5 text-xs">
          <span className="text-muted">
            ⛏ Minen: <strong className="text-gold">{state.mines.filter((m) => m.owner === state.turn && !m.lordHold).length}</strong>/{state.mines.length}
            {" · "}👹 Monster: <strong className="text-parchment">{state.monsters.length}</strong>
            {" · "}✦ Events: <strong className="text-gold">{(state.eventSites ?? []).filter((e) => !e.visited).length}</strong>/{(state.eventSites ?? []).length}
            {" · "}⚖ Händler: <strong className="text-gold">{(state.merchants ?? []).length}</strong>
          </span>
          {state.mode === "map" && !state.activeMapEvent && (
            <button
              className="btn btn-tiny"
              title="Zufälliges Weg-Ereignis in dieser Region erkunden"
              onClick={() => {
                sfx("ritual");
                dispatch({ type: "mapEvent" });
              }}
            >
              🗺 Weg-Ereignis
            </button>
          )}
        </div>
        <div className="grid gap-2 border border-gold-dim/40 p-2 text-xs">
          <div>
            <p className="text-[11px] uppercase tracking-wider text-gold">Marsch-Haltung</p>
            <div className="mt-1 grid grid-cols-3 gap-1">
              {(["normal", "march", "camp"] as const).map((st) => {
                const active = (player.hero.marchStance ?? "normal") === st;
                return (
                  <button
                    key={st}
                    className={`btn btn-tiny ${active ? "btn-primary" : ""}`}
                    title={HERO_STANCES[st].blurb}
                    disabled={state.mode !== "map"}
                    onClick={() => {
                      sfx("stance");
                      dispatch({ type: "heroStance", stance: st });
                    }}
                  >
                    {HERO_STANCES[st].name}
                  </button>
                );
              })}
            </div>
            <p className="mt-1 text-[11px] text-muted">
              {HERO_STANCES[player.hero.marchStance ?? "normal"].blurb}
            </p>
          </div>
          <div className="border-t border-gold-dim/30 pt-2">
            {(() => {
              const curWeek = Math.floor((state.day - 1) / 7) + 1;
              const locked = player.decreeWeek === curWeek && !!player.decree && player.decree !== "none";
              const curDecree = player.decree ?? "none";
              return (
                <>
                  <div className="flex items-center justify-between gap-1">
                    <p className="text-[11px] uppercase tracking-wider text-gold">Kron-Erlass (Woche {curWeek})</p>
                    <span className="text-[10px] text-muted">{CROWN_DECREES[curDecree].name}</span>
                  </div>
                  <div className="mt-1 grid grid-cols-3 gap-1">
                    {(["roads", "tax", "muster"] as const).map((dec) => {
                      const active = curDecree === dec;
                      return (
                        <button
                          key={dec}
                          className={`btn btn-tiny ${active ? "btn-primary" : ""}`}
                          title={CROWN_DECREES[dec].blurb}
                          disabled={locked || (state.mode !== "map" && state.mode !== "town")}
                          onClick={() => {
                            sfx("decree");
                            dispatch({ type: "decree", decree: dec });
                          }}
                        >
                          {CROWN_DECREES[dec].name}
                        </button>
                      );
                    })}
                  </div>
                  <p className="mt-1 text-[11px] text-muted">
                    {CROWN_DECREES[curDecree].blurb}
                  </p>
                </>
              );
            })()}
          </div>
          {(() => {
            const prov = provinceControl(state, state.turn);
            const exp = explorationStats(state, state.turn);
            return (
              <div className="grid gap-1.5 border-t border-gold-dim/30 pt-2">
                <div className="flex items-center justify-between gap-1">
                  <span className="text-[11px] uppercase tracking-wider text-gold">Provinz-Kontrolle</span>
                  <span className={prov.active ? "font-semibold text-gold" : "text-muted"}>
                    {prov.held}/{prov.needed} Minen {prov.active ? "· Aktiv (+150 Gold, +1 Moral)" : ""}
                  </span>
                </div>
                <div className="grid gap-1">
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-[11px] uppercase tracking-wider text-gold">Erkundung</span>
                    <span className="text-muted">
                      {exp.pct}%{exp.nextPct ? ` · Nächstes Ziel ${exp.nextPct}%` : " · Vollständig"}
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden bg-ink/80">
                    <div
                      className="h-full bg-gold transition-all duration-300"
                      style={{ width: `${Math.min(100, exp.pct)}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })()}
        </div>
        <div>
          <p className="text-sm text-gold">Ausrüstung</p>
          <ul className="mt-1 grid grid-cols-5 gap-1">
            {SLOT_IDS.map((slot) => {
              const art = player.hero.worn[slot];
              return (
                <li key={slot} className="border border-gold-dim/50 p-1 text-center">
                  <p className="text-[10px] tracking-wide text-muted uppercase">{SLOT_LABEL[slot]}</p>
                  {art ? (
                    <>
                      <img src={`/game/art-${art}.png`} alt="" className="mx-auto size-8 object-contain" />
                      <p className="truncate text-[11px]" title={ARTS[art].blurb}>{ARTS[art].name}</p>
                      <button className="btn btn-tiny mt-1 w-full" onClick={() => dispatch({ type: "unequip", slot })}>Ab</button>
                      <button className="btn btn-tiny mt-1 w-full" disabled={state.mode !== "map"} onClick={() => dispatch({ type: "drop", bag: null, slot })}>Weg</button>
                    </>
                  ) : (
                    <p className="py-3 text-[11px] text-muted">leer</p>
                  )}
                </li>
              );
            })}
          </ul>
          <ul className="mt-2 grid gap-1">
            <li className="text-[11px] text-muted">
              Beutel-Plätze: <strong className="text-parchment">{player.hero.bag.length}/{bagLimitOf(state, state.turn)}</strong>
              {bagLimitOf(state, state.turn) < 8 ? " (Markt + Erzschmelze → 8)" : " (Erweitert!)"}
            </li>
            {player.hero.bag.length === 0 && <li className="text-xs text-muted">Beutel leer. Truhen und Lager können etwas hergeben.</li>}
            {player.hero.bag.map((art, i) => (
              <li key={`${art}-${i}`} className="flex items-center gap-2 text-sm">
                <img src={`/game/art-${art}.png`} alt="" className="size-7 object-contain" />
                <span className="min-w-0 flex-1 truncate" title={ARTS[art].blurb}>{ARTS[art].name}</span>
                <button className="btn btn-tiny" onClick={() => dispatch({ type: "equip", index: i })}>An</button>
                <button className="btn btn-tiny" disabled={state.mode !== "map"} onClick={() => dispatch({ type: "drop", bag: i, slot: null })}>Weg</button>
              </li>
            ))}
          </ul>
          <p className="mt-1 text-xs text-muted">
            {Object.entries(player.hero.skills)
              .filter(([, n]) => (n ?? 0) > 0)
              .map(([id, n]) => `${SKILLS[id as SkillId].name} ${n}`)
              .join(" · ") || "Noch keine Fertigkeit."}
          </p>
          <ul className="mt-1 grid gap-1">
            {gearLines(player.hero).map((line) => (
              <li key={line.name} className={`text-xs ${line.live ? "text-gold" : "text-muted"}`}>
                {line.name}: {line.line}
              </li>
            ))}
          </ul>
          {state.mode !== "combat" && gearLines(player.hero).some((line) => line.live && ["Späher", "Feldkasse", "Eilmarsch"].includes(line.name)) && (
            <button className="btn mt-2" onClick={() => dispatch({ type: "relic" })}>
              Reliquie nutzen
            </button>
          )}
        </div>
        <div>
          <p className="text-sm text-gold">Heer</p>
          <ul className="mt-1 text-sm">
            {player.hero.army.map((s) => (
              <li key={s.unitId} className="flex items-center gap-2">
                <img
                  src={unitSpriteSrc(s.unitId)}
                  alt=""
                  className="size-8 object-contain"
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                />
                <span>
                  {s.count} {UNITS[s.unitId].name}
                </span>
              </li>
            ))}
          </ul>
        </div>
        <p className="min-h-10 text-sm text-muted">
          {hover && state.mode === "map"
            ? describeTile(state, hover, path, state.turn)
            : state.note || "Klick marschiert. Eigene Stadt öffnet den Bau."}
        </p>
        <ul className="text-xs text-muted">
          {state.log.slice(0, 4).map((line, i) => (
            <li key={i}>{line}</li>
          ))}
        </ul>
        {state.debug && (
          <div className="grid gap-2 border border-gold-dim p-2">
            <p className="text-sm text-gold">Werkbank</p>
            <button className="btn" onClick={() => dispatch({ type: "grant" })}>
              Vorrat und Marsch
            </button>
            <button className="btn" onClick={() => dispatch({ type: "fresh", seed: (state.seed + 7) % 9000, play: true, stance, size: mapSize })}>
              Andere Karte
            </button>
          </div>
        )}
        </div>
        <div className="shrink-0 border-t border-gold-dim/40 bg-ink/95 px-4 py-3 flex flex-wrap items-center gap-2">
          <button className="btn flex-1" disabled={!adjacentOwnTown(state)} onClick={() => dispatch({ type: "town" })}>
            🏰 Stadt
          </button>
          <button className="btn btn-primary flex-1" disabled={state.mode !== "map"} onClick={() => { sfx("day"); dispatch({ type: "end" }); }}>
            Zug beenden
          </button>
        </div>
      </aside>
    </main>
  );
}