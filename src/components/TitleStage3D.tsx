import { memo, useEffect, useRef } from "react";
import type { HeroOriginId, PlayableFactionId } from "@/game/content";
import { TitleStage3DEngine } from "@/game/three";

export interface TitleStage3DProps {
  factionId: PlayableFactionId;
  originId: HeroOriginId;
}

/**
 * Lazy-loaded fullscreen WebGL2 / Three.js 3D Title & Hero Diorama Stage.
 * Renders the grounded rigged hero & shadow wolf companion on a basalt pedestal
 * framed cleanly in the right-center ~65% of the viewport.
 */
const TitleStage3D = memo(function TitleStage3D({ factionId, originId }: TitleStage3DProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<TitleStage3DEngine | null>(null);
  const initialRef = useRef({ factionId, originId });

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
      originId: initialRef.current.originId,
      quality: "ultra",
      reducedMotion,
    });
    engineRef.current = engine;

    (window as unknown as Record<string, unknown>).__kronmarkTitle3d = {
      getStats: () => engine.getStats(),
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

  useEffect(() => {
    engineRef.current?.setHeroShowcase(factionId, originId);
  }, [factionId, originId]);

  return (
    <div ref={hostRef} className="pointer-events-none fixed inset-0 h-full w-full overflow-hidden">
      <canvas ref={canvasRef} className="block h-full w-full" />
    </div>
  );
});

export default TitleStage3D;
