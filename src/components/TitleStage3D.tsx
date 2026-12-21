import { memo, useEffect, useRef, useState } from "react";
import type { HeroOriginId, PlayableFactionId } from "@/game/content";
import type { GfxQuality } from "@/game/draw";
import { TitleStage3DEngine } from "@/game/three";
import {
  FACTION9_IDS,
  FACTIONS_9,
  hexToCss,
  mapPlayableToFaction9,
  type Faction9Id,
} from "@/game/world/factions9";

export interface TitleStage3DProps {
  factionId: PlayableFactionId;
  originId: HeroOriginId;
  quality: GfxQuality;
}

const VFX_LABELS: Record<string, string> = {
  blood: "Arteriell",
  ichor: "Bio-Ichor",
  sparks: "Funken / Öl",
  psionic: "Psionik-Riss",
};

/**
 * Lazy-loaded fullscreen WebGL2 / Three.js 3D Title & Hero Diorama Stage
 * with a sleek zero-emoji 9-Faction Showcase selector anchored bottom-right.
 */
const TitleStage3D = memo(function TitleStage3D({ factionId, originId, quality }: TitleStage3DProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<TitleStage3DEngine | null>(null);
  const [selectedFaction9, setSelectedFaction9] = useState<Faction9Id>(() =>
    mapPlayableToFaction9(factionId)
  );
  const initialRef = useRef({ factionId, originId, faction9Id: mapPlayableToFaction9(factionId) });

  useEffect(() => {
    const host = hostRef.current;
    const canvas = canvasRef.current;
    if (!host || !canvas) return;

    const reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    const engine = new TitleStage3DEngine({
      canvas,
      factionId: initialRef.current.factionId,
      faction9Id: initialRef.current.faction9Id,
      originId: initialRef.current.originId,
      quality,
      reducedMotion,
    });
    engineRef.current = engine;

    (window as unknown as Record<string, unknown>).__kronmarkTitle3d = {
      getStats: () => engine.getStats(),
      setFaction9: (id: Faction9Id) => {
        if (id in FACTIONS_9) {
          setSelectedFaction9(id);
          engine.setFaction9Showcase(id, initialRef.current.originId);
        }
      },
    };

    const syncSize = () => {
      const rect = host.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        engine.resize(rect.width, rect.height);
      }
    };
    syncSize();

    const ro = new ResizeObserver(syncSize);
    ro.observe(host);

    return () => {
      ro.disconnect();
      engine.dispose();
      engineRef.current = null;
      delete (window as unknown as Record<string, unknown>).__kronmarkTitle3d;
    };
  }, []);

  // Keep synced when the left-panel playable faction or origin changes
  useEffect(() => {
    const mapped = mapPlayableToFaction9(factionId);
    setSelectedFaction9(mapped);
    engineRef.current?.setFaction9Showcase(mapped, originId);
  }, [factionId, originId]);

  const activeF9 = FACTIONS_9[selectedFaction9];
  const accentCss = hexToCss(activeF9.accentHex);

  const handleSelectFaction9 = (id: Faction9Id) => {
    setSelectedFaction9(id);
    engineRef.current?.setFaction9Showcase(id, originId);
  };

  return (
    <>
      <div ref={hostRef} className="pointer-events-none fixed inset-0 h-full w-full overflow-hidden">
        <canvas ref={canvasRef} className="block h-full w-full" />
      </div>

      {/* Zero-Emoji 9-Faction Live 3D Showcase Dock (bottom-right, unobstructed viewport) */}
      <aside
        data-testid="kronmark-faction9-dock"
        aria-label="9-Fraktionen-Wähler"
        className="pointer-events-auto fixed right-7 bottom-6 z-20 w-[560px] max-w-[calc(100vw-490px)] rounded-sm border border-white/12 bg-[#070910]/90 px-4 py-3 backdrop-blur-md shadow-[0_14px_40px_rgba(0,0,0,0.72)]"
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <span
              className="h-2 w-2 shrink-0 rounded-full"
              style={{ backgroundColor: accentCss, boxShadow: `0 0 10px ${accentCss}` }}
            />
            <span className="truncate font-display text-sm font-semibold uppercase tracking-[0.14em] text-parchment">
              {activeF9.name}
            </span>
            <span className="shrink-0 rounded-sm border border-white/12 bg-white/5 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-[0.16em] text-parchment/70">
              {activeF9.tier === "core" ? "Kern 6" : "Erweitert 3"}
            </span>
          </div>
          <div className="flex shrink-0 items-center gap-2 text-[10px] uppercase tracking-[0.14em] text-muted">
            <span>VFX: {VFX_LABELS[activeF9.vfxType]}</span>
            <span className="text-white/20">|</span>
            <span>9 / 9 Fraktionen</span>
          </div>
        </div>

        <p
          data-testid="kronmark-faction9-tagline"
          className="mt-1.5 text-[11px] leading-snug text-parchment/85"
        >
          {activeF9.tagline}
        </p>

        <div className="mt-1 flex items-center justify-between gap-2 text-[10px] text-muted/90">
          <span className="truncate">Waffen-Fokus: {activeF9.rpgHooks.weaponBias}</span>
          <span className="shrink-0 text-gold/80">{activeF9.rpgHooks.originTrait}</span>
        </div>

        <div className="mt-2.5 grid grid-cols-3 gap-1.5">
          {FACTION9_IDS.map((id) => {
            const f = FACTIONS_9[id];
            const active = selectedFaction9 === id;
            const barCol = hexToCss(f.accentHex);
            return (
              <button
                key={id}
                type="button"
                data-testid={`faction9-btn-${id}`}
                onClick={() => handleSelectFaction9(id)}
                className={
                  "relative flex items-center justify-between overflow-hidden rounded-sm border px-2.5 py-1.5 text-left text-[10px] font-semibold uppercase tracking-[0.08em] transition " +
                  (active
                    ? "border-white/40 bg-white/12 text-parchment shadow-[0_0_16px_rgba(255,255,255,0.08)]"
                    : "border-white/10 bg-black/45 text-parchment/70 hover:border-white/25 hover:bg-black/65 hover:text-parchment")
                }
                style={active ? { borderColor: barCol, backgroundColor: `${barCol}24` } : undefined}
              >
                <span
                  className="absolute top-0 left-0 h-full w-[3px]"
                  style={{ backgroundColor: active ? barCol : `${barCol}66` }}
                />
                <span className="truncate pl-1">{f.shortName}</span>
                {f.tier === "expanded" && (
                  <span className="ml-1 shrink-0 text-[8px] tracking-widest text-parchment/45">
                    II
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </aside>
    </>
  );
});

export default TitleStage3D;
