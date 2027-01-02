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
  tavern: "build",
};

const BUILDING_NAME: Record<BuildingId, string> = Object.fromEntries(
  BUILDINGS.map((b) => [b.id, b.name])
) as Record<BuildingId, string>;

// Back-to-front depth-sorted layout for all 11 HD 512x384 RGBA WebP building sprites
const PANORAMA_SLOTS: ReadonlyArray<{ id: BuildingId; x: number; y: number; w: number; h: number }> = [
  { id: "citadel", x: 258, y: 42, w: 284, h: 150 },
  { id: "watch", x: 126, y: 58, w: 124, h: 118 },
  { id: "spire", x: 548, y: 48, w: 128, h: 126 },
  { id: "hall", x: 312, y: 66, w: 176, h: 126 },
  { id: "sawmill", x: 36, y: 108, w: 118, h: 92 },
  { id: "barracks", x: 156, y: 114, w: 126, h: 94 },
  { id: "range", x: 274, y: 122, w: 116, h: 88 },
  { id: "stable", x: 414, y: 122, w: 118, h: 88 },
  { id: "foundry", x: 522, y: 112, w: 124, h: 96 },
  { id: "market", x: 626, y: 118, w: 114, h: 88 },
  { id: "silo", x: 696, y: 122, w: 94, h: 82 },
];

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
  const bloodSky = seasonId === "bloodfrost";
  const animOn = gfxQuality !== "perf";

  const hoverLabel = hovered
    ? `${BUILDING_NAME[hovered]} · ${has(hovered) ? "Errichtet" : "Bauplatz (Klick für Ausbau)"}`
    : `${town.name} · Ausbau ${builtCount}/${BUILDINGS.length}${activeSlots > 0 ? ` · Bezirke ${activeSlots}/${FORTRESS_SLOTS.length}` : ""}`;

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
            <stop offset="0%" stopColor={bloodSky ? "#fca5a5" : "#fde68a"} stopOpacity="0.9" />
            <stop offset="48%" stopColor={bloodSky ? "#dc2626" : "#d97706"} stopOpacity="0.28" />
            <stop offset="100%" stopColor="#0b0914" stopOpacity="0" />
          </radialGradient>
          <pattern id="kmTownPbr" patternUnits="userSpaceOnUse" width="160" height="160">
            <image href="/game/pbr/basalt_stone.webp" width="160" height="160" opacity="0.28" />
          </pattern>
          <linearGradient id="kmTownMist" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1c1424" stopOpacity="0" />
            <stop offset="100%" stopColor="#0a070b" stopOpacity="0.9" />
          </linearGradient>
        </defs>

        <rect width="800" height="232" fill="url(#kmTownSky)" />
        <circle cx="634" cy="46" r="56" fill="url(#kmTownMoon)" />
        <circle cx="634" cy="46" r="15" fill={bloodSky ? "#ef4444" : "#f5d08a"} opacity="0.72" />

        <polygon
          points="0,168 75,112 148,144 235,88 320,136 420,96 510,132 612,90 712,134 800,104 800,232 0,232"
          fill="#15101c"
        />
        <polygon
          points="0,182 110,140 218,164 335,128 455,158 585,124 705,158 800,136 800,232 0,232"
          fill="#1b141f"
        />

        <polygon
          points="0,232 58,174 172,160 634,160 746,176 800,232"
          fill="#201822"
          stroke="rgba(212,162,76,0.24)"
          strokeWidth="1"
        />
        <polygon points="0,232 58,174 172,160 634,160 746,176 800,232" fill="url(#kmTownPbr)" />
        <polygon points="366,178 434,178 470,232 330,232" fill="#292127" opacity="0.78" />

        {PANORAMA_SLOTS.map(({ id, x, y, w, h }) => {
          const built = has(id);
          const isHov = hovered === id;
          const cx = x + w / 2;
          const footY = y + h - 8;
          return (
            <g
              key={id}
              className="cursor-pointer transition-opacity duration-150"
              role="button"
              tabIndex={0}
              aria-label={`${BUILDING_NAME[id]} (${built ? "errichtet" : "noch nicht gebaut"})`}
              onMouseEnter={() => setHovered(id)}
              onMouseLeave={() => setHovered((cur) => (cur === id ? null : cur))}
              onClick={() => onSelectTab(BUILDING_TAB[id])}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onSelectTab(BUILDING_TAB[id]);
                }
              }}
            >
              {built ? (
                <>
                  <ellipse cx={cx} cy={footY} rx={w * 0.4} ry={8} fill="rgba(5,3,8,0.58)" />
                  {isHov && (
                    <ellipse
                      cx={cx}
                      cy={footY - 2}
                      rx={w * 0.44}
                      ry={10}
                      fill="none"
                      stroke={id === "spire" ? "#38bdf8" : "#f5c25b"}
                      strokeWidth="1.6"
                      opacity="0.88"
                    />
                  )}
                  <image
                    href={`/game/buildings/${id}.webp`}
                    x={x}
                    y={y}
                    width={w}
                    height={h}
                    preserveAspectRatio="xMidYMax meet"
                    style={
                      isHov
                        ? { filter: "brightness(1.18) drop-shadow(0 0 8px rgba(245,194,91,0.5))" }
                        : undefined
                    }
                  />
                  {animOn && id === "spire" && (
                    <circle
                      cx={cx}
                      cy={y + h * 0.24}
                      r={14}
                      fill="rgba(168,85,247,0.22)"
                      className="km-town-beacon"
                      pointerEvents="none"
                    />
                  )}
                </>
              ) : (
                <g opacity={isHov ? 0.85 : 0.34}>
                  <ellipse
                    cx={cx}
                    cy={footY}
                    rx={w * 0.3}
                    ry={7}
                    fill="rgba(12,9,16,0.45)"
                    stroke={isHov ? "#f5c25b" : "rgba(212,162,76,0.45)"}
                    strokeWidth="1"
                    strokeDasharray="4 3"
                  />
                  <text
                    x={cx}
                    y={footY + 3}
                    textAnchor="middle"
                    fontSize="10"
                    fill={isHov ? "#fde68a" : "#b8a890"}
                    pointerEvents="none"
                  >
                    +
                  </text>
                </g>
              )}
            </g>
          );
        })}

        <rect x="0" y="196" width="800" height="36" fill="url(#kmTownMist)" pointerEvents="none" />
      </svg>

      <div className="pointer-events-none absolute inset-x-0 top-0 flex items-center justify-between gap-2 bg-gradient-to-b from-black/75 to-transparent px-3 py-1.5 text-[12px]">
        <span className="font-display tracking-wide text-gold drop-shadow">
          🏰 {hoverLabel}
        </span>
        <span className="text-muted">
          Tag {day} · {town.builtToday ? "Bau heute genutzt" : "✦ Bauslot frei"}
        </span>
      </div>

      {slots.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-1.5 border-t border-gold-dim/35 bg-ink/85 px-2.5 py-1.5 text-[12px]">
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
