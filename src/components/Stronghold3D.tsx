import { heldCities, isWorld } from "@/game/worldMap";
import { useEffect, useState } from "react";
import { PartyBar } from "@/components/PartyBar";
import { TownBranches } from "@/components/TownBranches";
import { TavernPanel } from "@/components/TavernPanel";
import { sendBlock } from "@/game/marshal";
import { buildingsIn, canSplitUp } from "@/game/parties";
import {
  ARTS,
  BUILDINGS,
  MARKET_GOODS,
  RES_KEYS,
  RES_LABEL,
  SLOT_LABEL,
  UNIT_BRANCHES,
  UNITS,
  unitLabel,
  type ArtId,
  type BuildingId,
  type ResKey,
  type UnitBranch,
  type UnitId,
} from "@/game/content";
import type { GfxQuality } from "@/game/draw";
import {
  BRANCH_COST,
  canPay,
  effectiveBuildingCost,
  missingText,
  FORGE_COST,
  GEAR_RUNE_IDS,
  GEAR_RUNES,
  gearSellValue,
  gearUpgradeCost,
  MAX_GEAR_TIER,
  recruitPreview,
  nearTown,
  travelBlock,
  townMarketRate,
  townMerchantOffer,
  upgradeCost,
  type Game,
  type GearRuneId,
  type Player,
  type Town,
  guardMarchLimit,
} from "@/game/engine";
const SH_ASSET_BASE = (((import.meta as { env?: { BASE_URL?: string } }).env?.BASE_URL) ?? "/").replace(/\/?$/, "/");
function shAsset(rel: string): string {
  return SH_ASSET_BASE + rel.replace(/^\/+/, "");
}

function costDe(cost: Partial<Record<ResKey, number>>): string {
  return RES_KEYS.filter((k) => (cost[k] ?? 0) > 0).map((k) => `${cost[k]} ${RES_LABEL[k]}`).join(", ");
}

function computeStrongholdTier(town: Town): 1 | 2 | 3 {
  const n = town.buildings.length;
  if (n >= 7 || town.buildings.includes("citadel")) return 3;
  if (n >= 4 || town.buildings.includes("hall")) return 2;
  return 1;
}

function computeBuildingVisualTier(town: Town, id: BuildingId): 0 | 1 | 2 | 3 {
  if (!town.buildings.includes(id)) return 0;
  return computeStrongholdTier(town);
}

const CITADEL_HOTSPOTS: ReadonlyArray<{ id: BuildingId; left: string; top: string }> = [
  { id: "citadel", left: "34%", top: "24%" },
  { id: "hall", left: "48%", top: "30%" },
  { id: "watch", left: "18%", top: "34%" },
  { id: "spire", left: "61%", top: "25%" },
  { id: "barracks", left: "22%", top: "54%" },
  { id: "range", left: "36%", top: "56%" },
  { id: "stable", left: "50%", top: "55%" },
  { id: "foundry", left: "63%", top: "52%" },
  { id: "sawmill", left: "11%", top: "64%" },
  { id: "market", left: "42%", top: "72%" },
  { id: "silo", left: "57%", top: "70%" },
  { id: "tavern", left: "26%", top: "74%" },
];

export type StrongholdAction =
  | { type: "leave" }
  | { type: "town"; townId: number }
  | { type: "travel"; townId: number }
  | { type: "build"; id: BuildingId }
  | { type: "townBranch"; id: BuildingId; pick: 0 | 1 }
  | { type: "hire"; id: UnitId; count: number }
  | { type: "trade"; resource: (typeof MARKET_GOODS)[number]; dir: "buy" | "sell" }
  | { type: "forge"; stat: "attack" | "defense" }
  | { type: "drill"; unitId: UnitId; at?: number }
  | { type: "upgrade"; unitId: UnitId; at?: number }
  | { type: "branch"; unitId: UnitId; branch: UnitBranch; at?: number }
  | { type: "garrison"; unitId: UnitId; toGarrison: boolean; at?: number; n?: number }
  | { type: "buyTownGear"; townId: number; artId: ArtId }
  | { type: "upgradeGear"; artId: ArtId }
  | { type: "sellGear"; artId: ArtId }
  | { type: "party"; pid: number }
  | { type: "hireHero"; townId: number; name: string }
  | { type: "send"; at: number; n: number; garrison?: number }
  | { type: "enchantGear"; artId: ArtId; runeId: GearRuneId };

export interface Stronghold3DProps {
  state: Game;
  town: Town;
  player: Player;
  income: Record<ResKey, number>;
  gfxQuality: GfxQuality;
  reducedMotion: boolean;
  unitSpriteSrc: (id: UnitId) => string;
  onOpenArmy: () => void;
  onDispatch: (action: StrongholdAction) => void;
  onSfx: (name: string) => void;
  onQualityAutoDrop: (next: GfxQuality) => void;
}

type DockTab = "build" | "army" | "gear" | "garrison" | "tavern";

function IconHammer() {
  return (
    <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.1-3.1a1 1 0 0 0 0-1.4l-1.6-1.6a1 1 0 0 0-1.4 0Z" />
      <path d="m14 7-9.5 9.5a2.1 2.1 0 0 0 3 3L17 10" />
    </svg>
  );
}
function IconSword() {
  return (
    <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14.5 17.5 3 6V3h3l11.5 11.5" />
      <path d="m13 19 6-6" />
      <path d="m16 16 4 4" />
      <path d="m19 21 2-2" />
    </svg>
  );
}
function IconAnvil() {
  return (
    <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M7 10H3a4 4 0 0 0 4 4h10l3-4H7Z" />
      <path d="M9 14v4" />
      <path d="M15 14v4" />
      <path d="M6 18h12" />
    </svg>
  );
}
function IconShield() {
  return (
    <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z" />
    </svg>
  );
}
function IconMug() {
  return (
    <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 8h11v11a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2ZM16 11h2a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2h-2M4 8c0-3 3-4 4-3 1-3 6-2 6 1 2-1 3 0 3 2M9 12v5M12 12v5" />
    </svg>
  );
}
function IconBack() {
  return (
    <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="m15 18-6-6 6-6" />
    </svg>
  );
}

export default function Stronghold3D({
  state,
  town,
  player,
  income,
  gfxQuality,
  reducedMotion,
  unitSpriteSrc,
  onOpenArmy,
  onDispatch,
  onSfx,
  onQualityAutoDrop: _onQualityAutoDrop,
}: Stronghold3DProps) {
  const [tab, setTab] = useState<DockTab>("build");
  const [selectedId, setSelectedId] = useState<BuildingId>("hall");
  const [hoveredId, setHoveredId] = useState<BuildingId | null>(null);
  const [hire, setHire] = useState<Record<string, number>>({ pike: 1, bow: 1, rider: 1 });
  const [dockOpen, setDockOpen] = useState(true);
  const mine = heldCities(state, state.turn);
  const houses = buildingsIn(state);
  const away = isWorld(state) && !nearTown(state, town);
  const noTravel = away ? travelBlock(state, town.id) : null;
  const nextTown = mine.length > 1 ? mine[(mine.findIndex((t) => t.id === town.id) + 1) % mine.length] : null;

  useEffect(() => {
    (window as unknown as { __kmStrongholdStats?: () => Record<string, unknown> }).__kmStrongholdStats = () => ({
      mode: "2.5d-homm-citadel",
      fps: 60,
      drawCalls: 1,
      quality: gfxQuality,
      buildings: town.buildings.length,
    });
    return () => {
      delete (window as unknown as { __kmStrongholdStats?: () => Record<string, unknown> }).__kmStrongholdStats;
    };
  }, [gfxQuality, town.buildings.length]);

  const liveTier = computeStrongholdTier(town);
  const activeInspectId = hoveredId ?? selectedId;
  const activeBuilding = BUILDINGS.find((b) => b.id === activeInspectId) ?? BUILDINGS[0];
  const activeVisualTier = computeBuildingVisualTier(town, activeBuilding.id);
  const activeOwned = town.buildings.includes(activeBuilding.id);
  const activeReady = activeBuilding.requires.every((r) => town.buildings.includes(r));
  const activeCanBuild =
    !activeOwned &&
    activeReady &&
    !town.builtToday &&
    canPay(player.resources, effectiveBuildingCost(state, activeBuilding.id));

  const marchLimit = (town.garrison ?? []).length ? guardMarchLimit(state, town, player.hero) : null;
  const garrisonCount = (town.garrison ?? []).reduce((a, s) => a + s.count, 0);

  return (
    <div
      className="fixed inset-0 z-30 overflow-hidden bg-[#090e18] select-none"
      data-testid="stronghold-3d-root"
    >
      <img
        src={shAsset("game/town-bg.jpg")}
        alt={town.name}
        className="pointer-events-none absolute inset-0 size-full object-cover object-center"
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#08060a]/80 via-transparent to-[#08060a]/55" />

      {/* Interactive 2.5D HoMM Citadel Building Hotspots */}
      <div className="absolute inset-0 z-10 pr-0 lg:pr-[390px]">
        {CITADEL_HOTSPOTS.map((spot) => {
          const b = houses.find((x) => x.id === spot.id);
          if (!b) return null;
          const owned = town.buildings.includes(b.id);
          const isSel = selectedId === b.id;
          const prereqOk = !b.requires || b.requires.every((req) => town.buildings.includes(req));
          const cost = effectiveBuildingCost(state, b.id);
          const buildableNow = !owned && !town.builtToday && prereqOk && canPay(player.resources, cost);
          return (
            <button
              key={b.id}
              type="button"
              style={{ left: spot.left, top: spot.top }}
              onMouseEnter={() => setHoveredId(b.id)}
              onMouseLeave={() => setHoveredId(null)}
              onClick={() => {
                setSelectedId(b.id);
                setTab(b.id === "tavern" && owned ? "tavern" : "build");
                setDockOpen(true);
              }}
              className={`group absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-1 transition-transform duration-150 hover:scale-105 ${
                isSel ? "scale-105" : ""
              }`}
            >
              <div
                className={`relative ${owned ? "" : "overflow-hidden"} rounded-[2px] border p-0.5 shadow-[0_8px_24px_rgba(0,0,0,0.9)] ${
                  owned
                    ? isSel
                      ? "border-amber-300 bg-[#1a130b]/95 ring-1 ring-amber-400/70"
                      : "border-amber-500/80 bg-[#140f12]/90 group-hover:border-amber-300"
                    : buildableNow
                      ? "border-amber-400/65 bg-[#151116]/92 opacity-95 group-hover:opacity-100 group-hover:border-amber-300"
                      : "border-amber-200/30 bg-[#120e14]/88 opacity-90 group-hover:opacity-100 group-hover:border-amber-300/80"
                }`}
              >
                <img
                  src={shAsset(`game/buildings/${b.id}.webp`)}
                  alt={b.name}
                  className={`h-14 w-20 object-cover ${owned ? "" : "grayscale brightness-90 contrast-110"}`}
                />
                {owned && (
                  <span className={`km-sh-live pointer-events-none absolute inset-0 ${reducedMotion ? "km-sh-still" : ""}`} aria-hidden="true" data-built="1">
                    <span className="km-sh-glow" />
                    <span className={`km-sh-banner ${town.owner === 1 ? "km-sh-banner-blue" : ""}`} />
                    <span className="km-sh-smoke" />
                    <span className="km-sh-smoke km-sh-smoke-b" />
                  </span>
                )}
              </div>
              <span
                className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-[2px] border px-2.5 py-0.5 text-[12px] font-semibold tracking-wide shadow-[0_3px_12px_rgba(0,0,0,0.92)] ${
                  owned
                    ? "border-amber-400/80 bg-[#1a120b]/95 text-amber-100"
                    : buildableNow
                      ? "border-amber-400/60 bg-[#171216]/95 text-[#f7e9cb]"
                      : "border-amber-200/35 bg-[#141016]/95 text-[#e6dac3]"
                }`}
              >
                {buildableNow && <span className="inline-block size-1.5 rounded-full bg-amber-400" />}
                {b.name}
              </span>
            </button>
          );
        })}
      </div>

      <div
        className="pointer-events-none fixed inset-0"
        style={{
          background:
            "radial-gradient(ellipse at 44% 52%, rgba(0,0,0,0) 56%, rgba(4,7,13,0.48) 100%)",
        }}
      />

      {/* 1. THIN TOP BAR (~44px) — Zero Emojis */}
      <header className="fixed inset-x-0 top-0 z-40 flex h-11 items-center justify-between km-medieval-bar px-3.5">
        <div className="flex items-center gap-3">
          <button
            className="km-medieval-btn flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-amber-100 transition"
            onClick={() => {
              onDispatch({ type: "leave" });
            }}
          >
            <IconBack />
            <span>Zur Weltkarte</span>
          </button>
          <div className="flex items-baseline gap-2">
            <h1 className="font-display text-sm tracking-wide text-amber-50">{town.name}</h1>
            {nextTown && (
              <button
                type="button"
                data-testid="next-town"
                className="km-medieval-btn px-2 py-0.5 text-xs text-amber-100"
                onClick={() => onDispatch({ type: "town", townId: nextTown.id })}
              >
                Weiter nach {nextTown.name}
              </button>
            )}
            {away && (
              <button
                type="button"
                data-testid="travel-here"
                className="km-medieval-btn px-2 py-0.5 text-xs text-amber-100 disabled:opacity-50"
                disabled={noTravel != null}
                title="Held und Heer sind sofort hier. Kostet den restlichen Marsch des Tages."
                onClick={() => onDispatch({ type: "travel", townId: town.id })}
              >
                {noTravel ?? "Heer hierher holen"}
              </button>
            )}
            <span className="border border-amber-400/35 bg-amber-500/10 px-1.5 py-0.5 text-[12px] font-semibold uppercase tracking-widest text-amber-300">
              Stufe {liveTier}/3
            </span>
            <span className="text-[12px] text-stone-400">
              Tag {state.day} · {town.crewUntil ? `Bauleute frei ab Tag ${town.crewUntil}` : town.builtToday ? "Heute gebaut" : "Bauleute frei"}
            </span>
          </div>
        </div>

        <div className="hidden items-center gap-2 lg:flex">
          {RES_KEYS.map((k) => (
            <div
              key={k}
              className="flex items-baseline gap-1.5 border border-amber-900/60 bg-black/30 px-2 py-0.5 text-xs"
            >
              <span className="text-[12px] uppercase tracking-wider text-stone-400">
                {RES_LABEL[k]}
              </span>
              <strong className="font-mono text-amber-50">{player.resources[k]}</strong>
              {income[k] > 0 && (
                <span className="font-mono text-[12px] text-amber-400">+{income[k]}</span>
              )}
            </div>
          ))}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            className="km-medieval-btn px-2 py-1 text-[12px] text-stone-200"
            onClick={() => setDockOpen((v) => !v)}
          >
            {dockOpen ? "Menü ausblenden" : "Menü öffnen"}
          </button>
        </div>
      </header>

      {/* 2. BOTTOM-LEFT PLOT INSPECTOR PILL */}
      <div className="fixed bottom-4 left-4 z-40 km-medieval-panel w-80 p-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="text-[12px] uppercase tracking-[0.18em] text-amber-300/80">
              {hoveredId ? "Bauplatz" : "Ausgewählt"} ·{" "}
              {activeVisualTier === 0 ? "Unbebaut" : "Stufe " + activeVisualTier + "/3"}
            </p>
            <h2 className="font-display text-base text-amber-50">{activeBuilding.name}</h2>
          </div>
          <div className="flex gap-1">
            {([1, 2, 3] as const).map((lvl) => (
              <span
                key={lvl}
                className={
                  "h-1.5 w-4 " + (activeVisualTier >= lvl ? "bg-amber-400" : "bg-slate-700")
                }
              />
            ))}
          </div>
        </div>
        <p className="mt-1 text-xs leading-relaxed text-stone-300">{activeBuilding.blurb}</p>
        <div className="mt-2 flex items-center justify-between gap-2 text-[12px]">
          <span className="text-amber-300/90">
            {RES_KEYS.filter((k) => effectiveBuildingCost(state, activeBuilding.id)[k])
              .map((k) => effectiveBuildingCost(state, activeBuilding.id)[k] + " " + RES_LABEL[k])
              .join(" · ") || "Grundbau"}
          </span>
          {activeCanBuild && (
            <button
              className="km-medieval-btn km-red px-2.5 py-0.5 font-semibold text-amber-100"
              onClick={() => {
                onSfx("build");
                onDispatch({ type: "build", id: activeBuilding.id });
              }}
            >
              Errichten
            </button>
          )}
        </div>
      </div>

      {/* 3. COMPACT RIGHT-SIDE FLOATING COMMAND DOCK (332px) */}
      {dockOpen && (
        <aside className="fixed top-14 right-4 bottom-4 z-40 flex km-medieval-panel w-[332px] flex-col p-1.5">
          <PartyBar state={state} unitSpriteSrc={unitSpriteSrc} onSelect={(pid) => onDispatch({ type: "party", pid })} className="mb-1.5" />
          <nav className="flex border-b border-amber-900/60 bg-black/30">
            {(
              [
                { id: "build", label: "Bauen", Icon: IconHammer },
                { id: "army", label: "Truppen", Icon: IconSword },
                { id: "gear", label: "Schmiede", Icon: IconAnvil },
                { id: "garrison", label: "Wache (" + garrisonCount + ")", Icon: IconShield },
                ...(canSplitUp(state) ? [{ id: "tavern" as const, label: "Helden", Icon: IconMug }] : []),
              ] as const
            ).map(({ id, label, Icon }) => {
              const active = tab === id;
              return (
                <button
                  key={id}
                  className={
                    "flex flex-1 flex-col items-center gap-0.5 border-b-2 py-2 text-[12px] font-medium tracking-wide transition " +
                    (active
                      ? "border-amber-400 bg-amber-500/12 text-amber-200"
                      : "border-transparent text-stone-400 hover:text-stone-200")
                  }
                  onClick={() => {
                    setTab(id);
                  }}
                >
                  <Icon />
                  <span>{label}</span>
                </button>
              );
            })}
          </nav>

          <div className="km-scroll flex-1 overflow-y-auto p-3">
            {tab === "build" && (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-[12px] text-stone-400">
                  <span>Gebäude ({town.buildings.length}/{houses.length})</span>
                  <span>Gebäude auswählen</span>
                </div>
                {houses.map((b) => {
                  const owned = town.buildings.includes(b.id);
                  const ready = b.requires.every((r) => town.buildings.includes(r));
                  const cost = effectiveBuildingCost(state, b.id);
                  const affordable = canPay(player.resources, cost);
                  const canBuild = !owned && ready && !town.builtToday && affordable;
                  const vTier = computeBuildingVisualTier(town, b.id);
                  const isSel = selectedId === b.id;

                  return (
                    <div
                      key={b.id}
                      onClick={() => {
                        setSelectedId(b.id);
                      }}
                      className={
                        "cursor-pointer border p-2 transition " +
                        (isSel
                          ? "border-amber-300/80 bg-amber-500/15"
                          : owned
                            ? "border-amber-400/35 bg-amber-500/8 hover:border-amber-400/55"
                            : "border-amber-900/60 bg-black/30 hover:border-amber-600/70")
                      }
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-display text-xs text-amber-50">{b.name}</span>
                        <span
                          className={
                            "px-1.5 py-0.5 text-[12px] font-semibold " +
                            (owned
                              ? "bg-amber-500/20 text-amber-300"
                              : "bg-black/40 text-stone-400")
                          }
                        >
                          {owned ? "St. " + vTier : "St. 0"}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[12px] leading-snug text-stone-400">{b.blurb}</p>
                      <div className="mt-1.5 flex items-center justify-between gap-2">
                        <span className="text-[12px] text-amber-300/85">
                          {RES_KEYS.filter((k) => cost[k])
                            .map((k) => cost[k] + " " + RES_LABEL[k])
                            .join(" · ") || "Grundbau"}
                          {!owned && ` · ${b.days ?? 1} ${(b.days ?? 1) === 1 ? "Tag" : "Tage"}`}
                        </span>
                        {b.id !== "hall" && (
                          <button
                            className={
                              "km-medieval-btn km-why px-2 py-0.5 text-[12px] font-semibold transition " +
                              (canBuild
                                ? "km-red text-amber-100"
                                : "text-stone-400")
                            }
                            disabled={!canBuild}
                            onClick={(e) => {
                              e.stopPropagation();
                              onSfx("build");
                              onDispatch({ type: "build", id: b.id });
                            }}
                          >
                            {owned
                              ? "Errichtet"
                              : !ready
                                ? `Erst ${b.requires.filter((r) => !town.buildings.includes(r)).map((r) => BUILDINGS.find((h) => h.id === r)?.name).join(", ")}`
                                : town.builtToday
                                  ? town.crewUntil ? `Ab Tag ${town.crewUntil}` : "Morgen"
                                  : affordable
                                    ? "Bauen"
                                    : missingText(player.resources, cost)}
                          </button>
                        )}
                      </div>
                      <TownBranches state={state} town={town} id={b.id} onPick={(pick) => { onSfx("build"); onDispatch({ type: "townBranch", id: b.id, pick }); }} />
                    </div>
                  );
                })}

                {town.buildings.includes("market") && (
                  <div className="border-t border-amber-900/60 pt-2.5">
                    <p className="text-[12px] font-semibold uppercase tracking-wider text-amber-300">
                      Marktplatz
                    </p>
                    <p className="mt-1 text-[12px] text-stone-300">
                      Kauf zum Festpreis ohne Tageslimit. Verkauf zum Kurs des Regionalmarkts, zusammen 10 Einheiten je Ware und Tag.
                    </p>
                    <div className="mt-1.5 space-y-1.5">
                      {MARKET_GOODS.map((key) => {
                        const rate = townMarketRate(state, town.id, key);
                        return (
                          <div
                            key={key}
                            className="flex flex-wrap items-center justify-between gap-x-2 border border-amber-900/60 bg-black/30 px-2 py-1 text-[12px]"
                          >
                            <span className="text-stone-200">
                              {RES_LABEL[key]}
                              <span className="block text-stone-400">Regional: {rate.regionalBuy} Gold je Stück</span>
                            </span>
                            <div className="ml-auto flex gap-1">
                              <button
                                className="km-medieval-btn px-1.5 py-0.5 text-[12px] text-amber-100 disabled:opacity-40"
                                disabled={player.resources.gold < rate.buyGold}
                                onClick={() => {
                                  onSfx("gold");
                                  onDispatch({ type: "trade", resource: key, dir: "buy" });
                                }}
                              >
                                +{rate.buyQty} ({rate.buyGold} Gold)
                              </button>
                              <button
                                className="km-medieval-btn px-1.5 py-0.5 text-[12px] text-stone-200 disabled:opacity-40"
                                disabled={player.resources[key] < rate.sellQty || rate.sellsLeft < 1}
                                onClick={() => {
                                  onSfx("gold");
                                  onDispatch({ type: "trade", resource: key, dir: "sell" });
                                }}
                              >
                                -{rate.sellQty} (+{rate.sellGold} Gold)
                              </button>
                            </div>
                            {rate.limitDe && <span className="basis-full text-amber-200">{rate.limitDe}</span>}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div className="border-t border-amber-900/60 pt-2.5">
                  <p className="text-[12px] font-semibold uppercase tracking-wider text-amber-300">
                    Runenschmiede ({FORGE_COST.gold ?? 400}G · {FORGE_COST.gems ?? 2} Ed.)
                  </p>
                  <div className="mt-1.5 grid grid-cols-2 gap-1.5">
                    <button
                      className="km-medieval-btn py-1 text-[12px] text-amber-100 disabled:opacity-40"
                      disabled={!canPay(player.resources, FORGE_COST) || player.hero.spent.includes("forge")}
                      onClick={() => {
                        onSfx("forge");
                        onDispatch({ type: "forge", stat: "attack" });
                      }}
                    >
                      +1 Angriff
                    </button>
                    <button
                      className="km-medieval-btn py-1 text-[12px] text-amber-100 disabled:opacity-40"
                      disabled={!canPay(player.resources, FORGE_COST) || player.hero.spent.includes("forge")}
                      onClick={() => {
                        onSfx("forge");
                        onDispatch({ type: "forge", stat: "defense" });
                      }}
                    >
                      +1 Rüstung
                    </button>
                  </div>
                </div>
              </div>
            )}

            {tab === "army" && (
              <div className="space-y-3">
                <p className="text-[12px] font-semibold uppercase tracking-wider text-amber-300">
                  Aushebung
                </p>
                {(["pike", "bow", "rider"] as const).map((id) => {
                  const heroPos = state.players[town.owner ?? state.turn].hero;
                  const heroDist = Math.abs(heroPos.x - town.x) + Math.abs(heroPos.y - town.y);
                  const u = UNITS[id];
                  const pool = town.pool[id] ?? 0;
                  const house = BUILDINGS.find((b) => b.recruits === id);
                  const open = !!house && town.buildings.includes(house.id);
                  const qty = Math.min(Math.max(1, pool), hire[id] ?? 1);
                  // B5: Preis, Grenze und Sperrgrund kommen aus der Engine-Vorschau (Vorschau = Ergebnis).
                  const pv = recruitPreview(state, id, qty);
                  const allCount = Math.min(pool, pv?.maxAffordableCount ?? 0);
                  const pvAll = allCount > 0 ? recruitPreview(state, id, allCount) : null;
                  const blockedDe = !open
                    ? `Braucht: ${house?.name ?? "Gebäude"}`
                    : !pv
                      ? `Der Held muss neben der Stadt stehen. Noch ${Math.max(1, heroDist - 1)} ${heroDist - 1 > 1 ? "Felder" : "Feld"} entfernt.`
                      : pv.allowed ? null : pv.reasonDe;
                  return (
                    <div
                      key={id}
                      className="border border-amber-900/60 bg-black/30 p-2"
                    >
                      <div className="flex items-center gap-2">
                        <img src={unitSpriteSrc(id)} alt="" className="h-10 w-8 object-contain" />
                        <div className="flex-1">
                          <div className="flex items-center justify-between">
                            <span className="font-display text-xs text-amber-50">{u.name}</span>
                            <span className="text-[12px] text-amber-300">{pool} bereit</span>
                          </div>
                          <p className="text-[12px] text-stone-400">
                            {u.attack}/{u.defense} A/R · {u.min}–{u.max} Sch · {u.health} LP
                          </p>
                        </div>
                      </div>
                      <div className="mt-2 flex items-center justify-between gap-1.5">
                        <div className="flex items-center gap-1">
                          <button
                            className="km-medieval-btn px-1.5 py-0.5 text-xs text-stone-200"
                            onClick={() => setHire((h) => ({ ...h, [id]: Math.max(1, (h[id] ?? 1) - 1) }))}
                          >
                            −
                          </button>
                          <span className="w-6 text-center font-mono text-xs text-amber-100">{qty}</span>
                          <button
                            className="km-medieval-btn px-1.5 py-0.5 text-xs text-stone-200"
                            onClick={() =>
                              setHire((h) => ({ ...h, [id]: Math.min(Math.max(1, pool), (h[id] ?? 1) + 1) }))
                            }
                          >
                            +
                          </button>
                        </div>
                        <div className="flex flex-wrap items-center justify-end gap-1.5">
                          <button
                            data-testid={"hire-" + id}
                            className="km-medieval-btn km-red px-2.5 py-1 text-[12px] font-semibold text-amber-100 disabled:opacity-40"
                            disabled={!!blockedDe}
                            onClick={() => onDispatch({ type: "hire", id, count: qty })}
                          >
                            Heuern · {costDe(pv?.totalCost ?? u.cost)}
                          </button>
                          {allCount > 1 && pvAll?.allowed && open && (
                            <button
                              data-testid={"hire-all-" + id}
                              className="km-medieval-btn km-red px-2.5 py-1 text-[12px] font-semibold text-amber-50"
                              onClick={() => onDispatch({ type: "hire", id, count: allCount })}
                            >
                              {allCount === pool ? "Alle" : "Bezahlbar"} {allCount} · {costDe(pvAll.totalCost)}
                            </button>
                          )}
                        </div>
                      </div>
                      {blockedDe && <p className="mt-1.5 text-[12px] text-amber-200/90">{blockedDe}</p>}
                    </div>
                  );
                })}

                {player.hero.army.length > 0 && (
                  <div className="space-y-2 border-t border-amber-900/60 pt-2.5">
                    <p className="text-[12px] font-semibold uppercase tracking-wider text-amber-300">
                      Drill &amp; Elite-Aufwertung
                    </p>
                    <button type="button" data-testid="town-army-btn" className="km-medieval-btn px-2.5 py-1 text-[12px] font-semibold text-amber-100" onClick={onOpenArmy}>
                      Truppen teilen und zusammenlegen
                    </button>
                    <div className="flex flex-wrap gap-1.5">
                      {player.hero.army.map((st, at) => {
                        const v = st.vet ?? 0;
                        return (
                          <button
                            key={"dr-" + at}
                            className="km-medieval-btn px-2 py-1 text-[12px] text-stone-200 disabled:opacity-40"
                            disabled={v >= 3 || !canPay(player.resources, { gold: 300, ore: 1 })}
                            onClick={() => {
                              onSfx("forge");
                              onDispatch({ type: "drill", unitId: st.unitId, at });
                            }}
                          >
                            {st.count} {unitLabel(st.unitId, st.upgraded)} {v < 3 ? "Rang " + (v + 1) : "Max"}
                          </button>
                        );
                      })}
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {player.hero.army.map((st, at) => {
                        const cost = upgradeCost(st.unitId, st.count);
                        return (
                          <button
                            key={"up-" + at}
                            className="km-medieval-btn px-2 py-1 text-[12px] text-amber-200 disabled:opacity-40"
                            disabled={Boolean(st.upgraded) || !canPay(player.resources, cost)}
                            onClick={() => {
                              onSfx("upgrade");
                              onDispatch({ type: "upgrade", unitId: st.unitId, at });
                            }}
                          >
                            {st.upgraded
                              ? st.count + " " + unitLabel(st.unitId, true) + " (Elite)"
                              : st.count + " " + UNITS[st.unitId].name + " zur Elite (" + (cost.gold ?? 0) + " Gold)"}
                          </button>
                        );
                      })}
                    </div>
                    {player.hero.army
                      .map((st, at) => {
                        if (!st.upgraded || st.branch) return null;
                        const branches = UNIT_BRANCHES[st.unitId];
                        const canPayBr = canPay(player.resources, BRANCH_COST);
                        return (
                          <div key={"br-" + at} className="border border-amber-400/25 p-1.5">
                            <p className="text-[12px] text-amber-300">
                              Überbaum: {st.count} {UNITS[st.unitId].upgradedName}
                            </p>
                            <div className="mt-1 grid grid-cols-2 gap-1">
                              {(["bulwark", "reaper"] as const).map((br) => (
                                <button
                                  key={br}
                                  className="km-medieval-btn px-1.5 py-1 text-[12px] text-stone-200 disabled:opacity-40"
                                  disabled={!canPayBr}
                                  onClick={() => {
                                    onSfx("upgrade");
                                    onDispatch({ type: "branch", unitId: st.unitId, branch: br, at });
                                  }}
                                >
                                  {branches[br].name}
                                </button>
                              ))}
                            </div>
                          </div>
                        );
                      })}
                  </div>
                )}
              </div>
            )}

            {tab === "gear" && (
              <div className="space-y-3">
                <div>
                  <p className="text-[12px] font-semibold uppercase tracking-wider text-amber-300">
                    Wochen-Händler
                  </p>
                  <div className="mt-1.5 space-y-1.5">
                    {townMerchantOffer(state, town.id).length === 0 ? (
                      <p className="text-xs text-stone-400">Diese Woche ausverkauft.</p>
                    ) : (
                      townMerchantOffer(state, town.id).map((offer) => {
                        const art = ARTS[offer.artId];
                        return (
                          <div
                            key={offer.artId}
                            className="flex items-center justify-between gap-2 border border-amber-900/60 bg-black/30 p-2"
                          >
                            <div className="min-w-0">
                              <p className="font-display text-xs text-amber-50">{art.name}</p>
                              <p className="text-[12px] leading-snug text-stone-400">
                                {SLOT_LABEL[art.slot]} · {art.blurb}
                              </p>
                            </div>
                            <button
                              className="km-medieval-btn km-red shrink-0 px-2 py-0.5 text-[12px] font-semibold text-amber-100 disabled:opacity-40"
                              disabled={player.resources.gold < offer.price}
                              onClick={() => {
                                onSfx("merchant");
                                onDispatch({ type: "buyTownGear", townId: town.id, artId: offer.artId });
                              }}
                            >
                              {offer.price}G
                            </button>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>

                <div className="border-t border-amber-900/60 pt-2.5">
                  <p className="text-[12px] font-semibold uppercase tracking-wider text-amber-300">
                    Schmiede (+1 bis +{MAX_GEAR_TIER}) &amp; Runen
                  </p>
                  <div className="mt-1.5 space-y-2">
                    {(() => {
                      const owned = Array.from(
                        new Set([
                          ...(Object.values(player.hero.worn).filter(Boolean) as ArtId[]),
                          ...player.hero.bag,
                        ]),
                      );
                      if (owned.length === 0) {
                        return <p className="text-xs text-stone-400">Keine Ausrüstung im Besitz.</p>;
                      }
                      return owned.map((artId) => {
                        const art = ARTS[artId];
                        const tier = player.hero.gearUpgrades?.[artId] ?? 0;
                        const runeId = player.hero.gearRunes?.[artId];
                        const nextCost = gearUpgradeCost(state, artId);
                        const canUp =
                          nextCost != null &&
                          player.resources.gold >= nextCost.gold &&
                          player.resources.ore >= nextCost.ore &&
                          player.resources.crystal >= nextCost.crystal;
                        const missing = nextCost
                          ? [
                              [nextCost.gold - player.resources.gold, "Gold"] as const,
                              [nextCost.ore - player.resources.ore, "Erz"] as const,
                              [nextCost.crystal - player.resources.crystal, "Kristall"] as const,
                            ]
                              .filter(([n]) => n > 0)
                              .map(([n, name]) => `${n} ${name}`)
                              .join(", ")
                          : "";
                        const inBag = player.hero.bag.includes(artId);
                        const sellVal = gearSellValue(player.hero, artId);
                        return (
                          <div key={artId} className="border border-amber-900/60 bg-black/30 p-2">
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-display text-xs text-amber-50">
                                {art.name} {tier > 0 ? "+" + tier : ""}
                              </span>
                              <div className="flex gap-1">
                                {nextCost && (
                                  <button
                                    className="km-medieval-btn km-red px-1.5 py-0.5 text-[12px] text-amber-100 disabled:opacity-40"
                                    disabled={!canUp}
                                    onClick={() => {
                                      onSfx("forge");
                                      onDispatch({ type: "upgradeGear", artId });
                                    }}
                                  >
                                    +{tier + 1} ({[
                                      `${nextCost.gold} Gold`,
                                      nextCost.ore && `${nextCost.ore} Erz`,
                                      nextCost.crystal && `${nextCost.crystal} Kristall`,
                                    ]
                                      .filter(Boolean)
                                      .join(", ")})
                                  </button>
                                )}
                                {inBag && (
                                  <button
                                    className="km-medieval-btn px-1.5 py-0.5 text-[12px] text-stone-300"
                                    data-testid={`sell-${artId}`}
                                    onClick={() => {
                                      onSfx("gold");
                                      onDispatch({ type: "sellGear", artId });
                                    }}
                                  >
                                    +{sellVal}G
                                  </button>
                                )}
                              </div>
                            </div>
                            {missing && (
                              <p className="mt-1 text-[12px] text-amber-200/80" data-testid={`forge-missing-${artId}`}>
                                Zum Ausbau fehlen: {missing}
                              </p>
                            )}
                            <div className="mt-1.5 flex flex-wrap gap-1">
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
                                    className={
                                      "km-medieval-btn px-1.5 py-0.5 text-[12px] " +
                                      (activeR
                                        ? "km-pressed text-amber-100"
                                        : "text-stone-300 disabled:opacity-40")
                                    }
                                    disabled={!canR}
                                    onClick={() => {
                                      onSfx("forge");
                                      onDispatch({ type: "enchantGear", artId, runeId: rid });
                                    }}
                                  >
                                    {r.name}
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

            {tab === "tavern" && <TavernPanel state={state} town={town} unitSpriteSrc={unitSpriteSrc} onHire={(name) => { onSfx("gold"); onDispatch({ type: "hireHero", townId: town.id, name }); }} />}

            {tab === "garrison" && (
              <div className="space-y-3">
                <p className="text-xs text-stone-300">
                  Stationiere Truppen zur Verteidigung (+2 Rüstung bei Belagerung) oder hole sie ins Heer.
                </p>
                <div className="border border-amber-900/60 bg-black/30 p-2">
                  <p className="text-[12px] uppercase tracking-wider text-amber-300">
                    Heer -&gt; Garnison
                  </p>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {player.hero.army.map((st, at) => {
                      // Beim Helden bleibt immer ein Krieger.
                      const n = !player.hero.troop && player.hero.army.length <= 1 ? st.count - 1 : st.count;
                      return (
                      <button
                        key={"to-" + at}
                        className="km-medieval-btn px-2 py-1 text-[12px] text-stone-200 disabled:opacity-40"
                        disabled={n < 1}
                        title={n < st.count ? "Ein Krieger muss beim Helden bleiben." : undefined}
                        onClick={() => {
                          onSfx("garrison");
                          onDispatch({ type: "garrison", unitId: st.unitId, toGarrison: true, at, n });
                        }}
                      >
                        {n} {unitLabel(st.unitId, st.upgraded)} -&gt;
                      </button>
                      );
                    })}
                  </div>
                </div>
                <div className="border border-amber-900/60 bg-black/30 p-2">
                  <p className="text-[12px] uppercase tracking-wider text-amber-300">
                    Garnison -&gt; Heer
                  </p>
                  {marchLimit != null && (
                    <p data-testid="garrison-tired" className="mt-1 text-[12px] text-amber-200">Die Wache ist heute schon marschiert. Holst du Krieger heraus, kommt dein Heer heute höchstens noch {marchLimit} MP weit.</p>
                  )}
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {(town.garrison ?? []).length === 0 ? (
                      <span className="text-xs text-stone-400">Keine Truppen stationiert.</span>
                    ) : (
                      (town.garrison ?? []).map((st, at) => (
                        <button
                          key={"from-" + at}
                          className="km-medieval-btn km-red px-2 py-1 text-[12px] text-amber-100"
                          onClick={() => {
                            onSfx("garrison");
                            onDispatch({ type: "garrison", unitId: st.unitId, toGarrison: false, at });
                          }}
                        >
                          &lt;- {st.count} {unitLabel(st.unitId, st.upgraded)}
                        </button>
                      ))
                    )}
                  </div>
                </div>
                {canSplitUp(state) && garrisonCount > 0 && (
                  <div className="border border-amber-900/60 bg-black/30 p-2">
                    <p className="text-[12px] uppercase tracking-wider text-amber-300">Als Rotte losschicken</p>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {town.garrison!.map((st, at) => {
                        const stop = sendBlock(state, at, st.count, town.id);
                        return (
                          <button key={"send-" + at} type="button" data-testid={`garrison-send-${at}`} disabled={stop != null} title={stop ?? undefined} className="km-medieval-btn px-2 py-1 text-[12px] text-amber-100 disabled:opacity-40" onClick={() => { onSfx("garrison"); onDispatch({ type: "send", at, n: st.count, garrison: town.id }); }}>
                            {st.count} {unitLabel(st.unitId, st.upgraded)}
                          </button>
                        );
                      })}
                    </div>
                    <p className="mt-1 text-[12px] text-stone-400">Sie ziehen ohne Held und marschieren ab morgen.</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </aside>
      )}
    </div>
  );
}
