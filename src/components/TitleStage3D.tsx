import { memo, useEffect, useRef } from "react";
import type { HeroOriginId, PlayableFactionId } from "@/game/content";
import type { GfxQuality } from "@/game/draw";
import { TitleStage3DEngine } from "@/game/three";
import { mapPlayableToFaction9 } from "@/game/world/factions9";

export interface TitleStage3DProps {
  factionId: PlayableFactionId;
  originId: HeroOriginId;
  quality: GfxQuality;
}

const TitleStage3D = memo(function TitleStage3D({ factionId, originId, quality }: TitleStage3DProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<TitleStage3DEngine | null>(null);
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
    };
  }, []);

  useEffect(() => {
    engineRef.current?.setFaction9Showcase(mapPlayableToFaction9(factionId), originId);
  }, [factionId, originId]);

  return (
    <div ref={hostRef} className="pointer-events-none fixed inset-0 h-full w-full overflow-hidden">
      <canvas ref={canvasRef} className="block h-full w-full" />
    </div>
  );
});

export default TitleStage3D;
