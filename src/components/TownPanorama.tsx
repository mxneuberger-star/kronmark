import { memo, useState } from "react";
import { BUILDINGS, FORTRESS_SLOTS, type BuildingId } from "@/game/content";
import type { Town } from "@/game/engine";

export type TownTabId = "build" | "army" | "gear" | "garrison";

interface TownPanoramaProps {
  town: Town;
  day: number;
  seasonId: string;
  gfxQuality: "ultra" | "high" | "perf";
  onSelectTab: (tab: TownTabId) => void;
}

const BUILDING_TAB: Record<BuildingId, TownTabId> = {
  hall: "build",
  watch: "build",
  citadel: "garrison",
  spire: "build",
  foundry: "gear",
  sawmill: "build",
  barracks: "army",
  range: "army",
  stable: "army",
  market: "gear",
  silo: "build",
};

const BUILDING_NAME: Record<BuildingId, string> = Object.fromEntries(
  BUILDINGS.map((b) => [b.id, b.name])
) as Record<BuildingId, string>;

export const TownPanorama = memo(function TownPanorama({
  town,
  day,
  seasonId,
  gfxQuality,
  onSelectTab,
}: TownPanoramaProps) {
  const [hovered, setHovered] = useState<BuildingId | null>(null);
  const has = (id: BuildingId) => town.buildings.includes(id);

  const builtCount = town.buildings.length;
  const slots = town.economy?.slots ?? [];
  const activeSlots = slots.filter((s) => s && (s.tier > 0 || s.building)).length;
  const isCrimson = town.owner === 0;
  const bannerFill = isCrimson ? "#b91c1c" : "#1d4ed8";
  const bannerStroke = isCrimson ? "#f59e0b" : "#38bdf8";
  const bloodSky = seasonId === "bloodfrost";
  const animOn = gfxQuality !== "perf";

  const hoverLabel = hovered
    ? `${BUILDING_NAME[hovered]} · ${has(hovered) ? "Errichtet" : "Bauplatz (Klick für Ausbau)"}`
    : `${town.name} · Ausbau ${builtCount}/${BUILDINGS.length}${activeSlots > 0 ? ` · Bezirke ${activeSlots}/${FORTRESS_SLOTS.length}` : ""}`;

  const interactiveProps = (id: BuildingId) => ({
    className: "cursor-pointer transition-opacity duration-150 hover:opacity-100",
    role: "button" as const,
    tabIndex: 0,
    "aria-label": `${BUILDING_NAME[id]} (${has(id) ? "errichtet" : "noch nicht gebaut"})`,
    onMouseEnter: () => setHovered(id),
    onMouseLeave: () => setHovered((cur) => (cur === id ? null : cur)),
    onClick: () => onSelectTab(BUILDING_TAB[id]),
    onKeyDown: (e: React.KeyboardEvent) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        onSelectTab(BUILDING_TAB[id]);
      }
    },
  });

  return (
    <div
      className="relative mt-3 overflow-hidden border border-gold-dim/60 bg-[#0b070c]"
      aria-label={`Festungs-Panorama von ${town.name}`}
    >
      <svg
        viewBox="0 0 800 232"
        className="block h-44 w-full select-none sm:h-52"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <linearGradient id="kmTownSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={bloodSky ? "#1f0810" : "#0b0914"} />
            <stop offset="55%" stopColor={bloodSky ? "#351019" : "#1a1324"} />
            <stop offset="100%" stopColor="#140d10" />
          </linearGradient>
          <radialGradient id="kmTownMoon" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={bloodSky ? "#fca5a5" : "#fde68a"} stopOpacity="0.92" />
            <stop offset="45%" stopColor={bloodSky ? "#dc2626" : "#d97706"} stopOpacity="0.32" />
            <stop offset="100%" stopColor="#0b0914" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="kmTownPsyGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#e879f9" stopOpacity="0.72" />
            <stop offset="48%" stopColor="#38bdf8" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#1a1324" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="kmTownForgeGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fb923c" stopOpacity="0.85" />
            <stop offset="55%" stopColor="#ea580c" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#140d10" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="kmTownStone" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#3d3540" />
            <stop offset="100%" stopColor="#1e1920" />
          </linearGradient>
          <linearGradient id="kmTownCitadel" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#4f4654" />
            <stop offset="100%" stopColor="#221c25" />
          </linearGradient>
          <linearGradient id="kmTownMist" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1c1424" stopOpacity="0" />
            <stop offset="100%" stopColor="#0a070b" stopOpacity="0.88" />
          </linearGradient>
        </defs>

        {/* Sky & atmospheric moon */}
        <rect width="800" height="232" fill="url(#kmTownSky)" />
        <circle cx="628" cy="48" r="56" fill="url(#kmTownMoon)" />
        <circle cx="628" cy="48" r="16" fill={bloodSky ? "#ef4444" : "#f5d08a"} opacity="0.72" />

        {/* Distant jagged peaks */}
        <polygon
          points="0,168 75,112 148,144 235,88 320,136 420,96 510,132 612,90 712,134 800,104 800,232 0,232"
          fill="#15101c"
        />
        <polygon
          points="0,182 110,140 218,164 335,128 455,158 585,124 705,158 800,136 800,232 0,232"
          fill="#1b141f"
        />

        {/* Basalt fortress cliff & courtyard plateau */}
        <polygon
          points="0,232 58,176 172,162 634,162 746,178 800,232"
          fill="#241c24"
          stroke="rgba(212,162,76,0.22)"
          strokeWidth="1"
        />
        <polygon points="118,176 682,176 742,232 58,232" fill="#171217" />
        {/* Approach road */}
        <polygon points="366,178 434,178 470,232 330,232" fill="#292127" opacity="0.9" />

        {/* 1. CITADEL WALLS (behind hall when built) */}
        <g {...interactiveProps("citadel")} opacity={has("citadel") ? 1 : 0.24}>
          {has("citadel") ? (
            <>
              <rect x="214" y="106" width="372" height="66" fill="url(#kmTownCitadel)" stroke="#7c6e82" strokeWidth="1" />
              {/* Battlements */}
              {Array.from({ length: 14 }, (_, i) => (
                <rect key={i} x={218 + i * 26} y="98" width="14" height="10" fill="#4f4654" />
              ))}
              {/* Twin inner citadel spires */}
              <polygon points="274,106 286,62 298,106" fill="#3a3240" stroke="#94a3b8" strokeWidth="0.7" />
              <polygon points="502,106 514,62 526,106" fill="#3a3240" stroke="#94a3b8" strokeWidth="0.7" />
              <circle cx="286" cy="78" r="2.6" fill="#fbbf24" className={animOn ? "km-town-lamp" : undefined} />
              <circle cx="514" cy="78" r="2.6" fill="#fbbf24" className={animOn ? "km-town-lamp" : undefined} />
            </>
          ) : (
            <rect
              x="224"
              y="138"
              width="352"
              height="32"
              fill="none"
              stroke="rgba(148,163,184,0.35)"
              strokeDasharray="6 4"
            />
          )}
        </g>

        {/* 2. HALL / RATHAUS (always built, centerpiece) */}
        <g {...interactiveProps("hall")}>
          <rect x="332" y="88" width="136" height="88" fill="url(#kmTownStone)" stroke="#a88b5a" strokeWidth="1.2" />
          <polygon points="324,88 400,48 476,88" fill="#2d232b" stroke="#d4a24c" strokeWidth="1.1" />
          {/* Central gothic windows */}
          <rect x="356" y="106" width="10" height="22" rx="4" fill="#fbbf24" className={animOn ? "km-town-lamp" : undefined} />
          <rect x="395" y="98" width="10" height="28" rx="4" fill="#fde68a" className={animOn ? "km-town-lamp" : undefined} />
          <rect x="434" y="106" width="10" height="22" rx="4" fill="#fbbf24" className={animOn ? "km-town-lamp" : undefined} />
          {/* Main fortress gate */}
          <path d="M 380 176 L 380 144 Q 400 130 420 144 L 420 176 Z" fill="#120c10" stroke="#d4a24c" strokeWidth="1.2" />
          {/* Faction banners */}
          <polygon points="344,96 352,96 352,126 348,120 344,126" fill={bannerFill} stroke={bannerStroke} strokeWidth="0.7" />
          <polygon points="448,96 456,96 456,126 452,120 448,126" fill={bannerFill} stroke={bannerStroke} strokeWidth="0.7" />
          {/* Crown sigil */}
          <polygon points="400,58 407,70 400,76 393,70" fill="#fbbf24" opacity="0.9" />
        </g>

        {/* 3. WATCHTOWER (left sentinel with beacon) */}
        <g {...interactiveProps("watch")} opacity={has("watch") ? 1 : 0.25}>
          {has("watch") ? (
            <>
              <rect x="176" y="64" width="38" height="110" fill="url(#kmTownStone)" stroke="#8c7a62" strokeWidth="1" />
              <rect x="170" y="56" width="50" height="10" fill="#473e4d" />
              <polygon points="174,56 195,36 216,56" fill="#2c222a" stroke="#d4a24c" strokeWidth="0.9" />
              {/* Beacon fire */}
              <circle cx="195" cy="48" r="18" fill="url(#kmTownForgeGlow)" className={animOn ? "km-town-beacon" : undefined} />
              <circle cx="195" cy="48" r="4.5" fill="#fef08a" />
              <rect x="191" y="88" width="8" height="14" rx="2" fill="#f59e0b" />
              <rect x="191" y="118" width="8" height="14" rx="2" fill="#f59e0b" opacity="0.8" />
            </>
          ) : (
            <rect x="180" y="142" width="30" height="32" fill="none" stroke="rgba(148,163,184,0.35)" strokeDasharray="4 3" />
          )}
        </g>

        {/* 4. MAGE SPIRE / PSY-SCHREIN (right occult obelisk + psionic aura) */}
        <g {...interactiveProps("spire")} opacity={has("spire") ? 1 : 0.25}>
          {has("spire") ? (
            <>
              <circle cx="606" cy="52" r="48" fill="url(#kmTownPsyGlow)" className={animOn ? "km-town-psy-aura" : undefined} />
              <polygon points="586,174 596,68 616,68 626,174" fill="#231830" stroke="#c084fc" strokeWidth="1.1" />
              <polygon points="592,68 606,42 620,68" fill="#3b1d54" stroke="#38bdf8" strokeWidth="1" />
              {/* Floating psionic crystal & sigil ring */}
              <polygon points="606,22 613,34 606,46 599,34" fill="#e879f9" stroke="#e0f2fe" strokeWidth="0.9" className={animOn ? "km-town-float" : undefined} />
              <ellipse cx="606" cy="34" rx="18" ry="6" fill="none" stroke="#38bdf8" strokeWidth="1.2" strokeDasharray="5 3" opacity="0.85" />
              {/* Glowing rune slits */}
              <line x1="606" y1="78" x2="606" y2="152" stroke="#e879f9" strokeWidth="2" strokeDasharray="6 6" opacity="0.85" />
            </>
          ) : (
            <polygon points="592,174 606,138 620,174" fill="none" stroke="rgba(192,132,252,0.4)" strokeDasharray="4 3" />
          )}
        </g>

        {/* 5. FOUNDRY / SCHMIEDE (left industrial smoke & furnace glow) */}
        <g {...interactiveProps("foundry")} opacity={has("foundry") ? 1 : 0.25}>
          {has("foundry") ? (
            <>
              {/* Chimney + animated steam/smoke */}
              <rect x="116" y="88" width="14" height="58" fill="#2d262b" stroke="#64748b" strokeWidth="0.8" />
              <g className={animOn ? "km-town-steam" : undefined}>
                <circle cx="123" cy="76" r="8" fill="#94a3b8" opacity="0.28" />
                <circle cx="131" cy="60" r="11" fill="#cbd5e1" opacity="0.2" />
                <circle cx="125" cy="42" r="13" fill="#94a3b8" opacity="0.13" />
              </g>
              <rect x="96" y="136" width="70" height="44" fill="#2a2124" stroke="#9a5b32" strokeWidth="1" />
              <polygon points="92,136 131,116 170,136" fill="#3a2824" />
              {/* Glowing furnace arch */}
              <circle cx="131" cy="166" r="22" fill="url(#kmTownForgeGlow)" />
              <path d="M 119 180 L 119 162 Q 131 152 143 162 L 143 180 Z" fill="#fb923c" className={animOn ? "km-town-lamp" : undefined} />
            </>
          ) : (
            <rect x="102" y="152" width="58" height="26" fill="none" stroke="rgba(251,146,60,0.35)" strokeDasharray="4 3" />
          )}
        </g>

        {/* 6. SAWMILL (far left) */}
        <g {...interactiveProps("sawmill")} opacity={has("sawmill") ? 1 : 0.22}>
          {has("sawmill") ? (
            <>
              <rect x="34" y="154" width="52" height="32" fill="#33231a" stroke="#855a36" strokeWidth="1" />
              <polygon points="28,154 60,136 92,154" fill="#4a3122" />
              <line x1="44" y1="142" x2="26" y2="118" stroke="#a16207" strokeWidth="2.2" />
              <circle cx="60" cy="168" r="3" fill="#fbbf24" />
            </>
          ) : (
            <rect x="38" y="164" width="42" height="20" fill="none" stroke="rgba(148,163,184,0.3)" strokeDasharray="4 3" />
          )}
        </g>

        {/* 7. BARRACKS / KASERNE (inner left courtyard) */}
        <g {...interactiveProps("barracks")} opacity={has("barracks") ? 1 : 0.24}>
          {has("barracks") ? (
            <>
              <rect x="232" y="132" width="84" height="48" fill="url(#kmTownStone)" stroke="#94a3b8" strokeWidth="1" />
              <polygon points="228,132 274,114 320,132" fill="#332732" />
              <rect x="264" y="154" width="20" height="26" fill="#140e12" stroke="#d4a24c" strokeWidth="0.9" />
              <rect x="242" y="144" width="10" height="10" fill="#f59e0b" />
              <rect x="296" y="144" width="10" height="10" fill="#f59e0b" />
              <polygon points="274,104 282,110 274,116" fill={bannerFill} />
              <line x1="274" y1="102" x2="274" y2="118" stroke="#e2e8f0" strokeWidth="1.2" />
            </>
          ) : (
            <rect x="238" y="156" width="70" height="22" fill="none" stroke="rgba(148,163,184,0.35)" strokeDasharray="4 3" />
          )}
        </g>

        {/* 8. ARCHERY RANGE / SCHIESSSTAND (mid-left terrace) */}
        <g {...interactiveProps("range")} opacity={has("range") ? 1 : 0.24}>
          {has("range") ? (
            <>
              <rect x="184" y="182" width="76" height="24" fill="#2c221d" stroke="#a88b5a" strokeWidth="0.9" />
              <circle cx="242" cy="194" r="6" fill="#f8fafc" stroke="#dc2626" strokeWidth="2" />
              <circle cx="242" cy="194" r="2" fill="#dc2626" />
              <circle cx="198" cy="192" r="2.6" fill="#fbbf24" />
            </>
          ) : (
            <rect x="188" y="188" width="66" height="16" fill="none" stroke="rgba(148,163,184,0.3)" strokeDasharray="4 3" />
          )}
        </g>

        {/* 9. STABLE / STALL (inner right courtyard) */}
        <g {...interactiveProps("stable")} opacity={has("stable") ? 1 : 0.24}>
          {has("stable") ? (
            <>
              <rect x="484" y="136" width="84" height="44" fill="#35251d" stroke="#a88b5a" strokeWidth="1" />
              <path d="M 480 136 Q 526 112 572 136 Z" fill="#462e23" stroke="#d4a24c" strokeWidth="0.9" />
              <path d="M 514 180 L 514 156 Q 526 148 538 156 L 538 180 Z" fill="#160f0d" />
              <circle cx="498" cy="154" r="3" fill="#fbbf24" />
              <circle cx="554" cy="154" r="3" fill="#fbbf24" />
            </>
          ) : (
            <rect x="490" y="156" width="72" height="22" fill="none" stroke="rgba(148,163,184,0.35)" strokeDasharray="4 3" />
          )}
        </g>

        {/* 10. MARKET / MARKT (right foreground stalls) */}
        <g {...interactiveProps("market")} opacity={has("market") ? 1 : 0.24}>
          {has("market") ? (
            <>
              <rect x="522" y="186" width="82" height="22" fill="#2c1f26" stroke="#d4a24c" strokeWidth="0.9" />
              <polygon points="518,186 544,174 570,186" fill={bannerFill} opacity="0.9" />
              <polygon points="562,186 586,174 610,186" fill="#92400e" opacity="0.9" />
              <circle cx="544" cy="194" r="2.8" fill="#fde047" className={animOn ? "km-town-lamp" : undefined} />
              <circle cx="586" cy="194" r="2.8" fill="#fde047" className={animOn ? "km-town-lamp" : undefined} />
            </>
          ) : (
            <rect x="526" y="190" width="74" height="16" fill="none" stroke="rgba(212,162,76,0.3)" strokeDasharray="4 3" />
          )}
        </g>

        {/* 11. CRYSTAL SILO (far right dome) */}
        <g {...interactiveProps("silo")} opacity={has("silo") ? 1 : 0.24}>
          {has("silo") ? (
            <>
              <rect x="668" y="148" width="54" height="36" fill="#1e293b" stroke="#38bdf8" strokeWidth="1" />
              <path d="M 668 148 Q 695 122 722 148 Z" fill="#0f3a4f" stroke="#22d3ee" strokeWidth="1.1" />
              <polygon points="695,128 701,140 695,152 689,140" fill="#67e8f9" className={animOn ? "km-town-lamp" : undefined} />
            </>
          ) : (
            <rect x="674" y="160" width="42" height="22" fill="none" stroke="rgba(56,189,248,0.35)" strokeDasharray="4 3" />
          )}
        </g>

        {/* Ground mist vignette */}
        <rect x="0" y="194" width="800" height="38" fill="url(#kmTownMist)" pointerEvents="none" />
      </svg>

      {/* Top HUD bar inside panorama */}
      <div className="pointer-events-none absolute inset-x-0 top-0 flex items-center justify-between gap-2 bg-gradient-to-b from-black/75 to-transparent px-3 py-1.5 text-[11px]">
        <span className="font-display tracking-wide text-gold drop-shadow">
          🏰 {hoverLabel}
        </span>
        <span className="text-muted">
          Tag {day} · {town.builtToday ? "Bau heute genutzt" : "✦ Bauslot frei"}
        </span>
      </div>

      {/* Bottom XCOM-style Fortress Districts strip (if economy slots exist) */}
      {slots.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-1.5 border-t border-gold-dim/35 bg-ink/85 px-2.5 py-1.5 text-[10px]">
          <span className="font-semibold uppercase tracking-wider text-muted">Festungs-Bezirke</span>
          <div className="flex flex-wrap gap-1">
            {FORTRESS_SLOTS.map((meta) => {
              const s = slots[meta.index];
              const isBuilding = Boolean(s?.building);
              const tier = s?.tier ?? 0;
              return (
                <button
                  key={meta.index}
                  type="button"
                  onClick={() => onSelectTab("build")}
                  title={`${meta.name}: ${s ? `${s.chain} Stufe ${tier}${isBuilding ? " (im Bau)" : ""}` : meta.hint}`}
                  className={`rounded border px-1.5 py-0.5 transition-colors ${
                    isBuilding
                      ? "border-amber-400/70 bg-amber-950/60 text-amber-200"
                      : tier > 0
                        ? "border-gold/60 bg-gold/15 text-parchment"
                        : "border-gold-dim/25 bg-ink/60 text-muted hover:border-gold-dim/60"
                  }`}
                >
                  {meta.name.split("-")[0]} {isBuilding ? "⚒" : tier > 0 ? `T${tier}` : "·"}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
});
