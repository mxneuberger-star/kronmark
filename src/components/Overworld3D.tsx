import { memo, useEffect, useRef } from "react";
import type { GfxQuality } from "@/game/draw";
import { findPath, type Game } from "@/game/engine";
import { Overworld3DEngine } from "@/game/three/overworld3d";
import { DEFAULT_ZONE_ID, type ZoneId } from "@/game/world/zones";

export interface Overworld3DProps {
  state: Game;
  zoneId?: ZoneId;
  quality: GfxQuality;
  focusTarget?: { x: number; y: number; seq: number } | null;
  onTileClick: (gx: number, gy: number) => void;
  onTileHover?: (tile: { x: number; y: number } | null) => void;
  onQualityAutoDrop?: (next: GfxQuality) => void;
}

const Overworld3D = memo(function Overworld3D({
  state,
  zoneId = DEFAULT_ZONE_ID,
  quality,
  focusTarget,
  onTileClick,
  onTileHover,
  onQualityAutoDrop,
}: Overworld3DProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<Overworld3DEngine | null>(null);
  const clickRef = useRef(onTileClick);
  const hoverRef = useRef(onTileHover);
  const dropRef = useRef(onQualityAutoDrop);
  const stateRef = useRef(state);
  stateRef.current = state;
  const initialStateRef = useRef(state);
  const initialQualityRef = useRef(quality);
  const initialZoneRef = useRef(zoneId);

  clickRef.current = onTileClick;
  hoverRef.current = onTileHover;
  dropRef.current = onQualityAutoDrop;

  useEffect(() => {
    const host = hostRef.current;
    const canvas = canvasRef.current;
    if (!host || !canvas) return;

    const reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    const engine = new Overworld3DEngine({
      canvas,
      initialState: initialStateRef.current,
      initialZoneId: initialZoneRef.current,
      quality: initialQualityRef.current,
      reducedMotion,
      onTileClick: (gx, gy) => clickRef.current(gx, gy),
      getPath: (gx, gy) => findPath(stateRef.current, gx, gy),
      onTileHover: (t) => hoverRef.current?.(t),
      onQualityAutoDrop: (q) => dropRef.current?.(q),
    });
    engineRef.current = engine;

    (window as unknown as Record<string, unknown>).__kronmarkOverworld3d = {
      getStats: () => engine.getStats(),
      centerOnHero: () => engine.centerOnHero(),
      centerOnTile: (x: number, y: number) => engine.centerOnTile(x, y),
      setZone: (id: ZoneId) => engine.setZone(id),
      getZone: () => engine.getZone(),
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
      delete (window as unknown as Record<string, unknown>).__kronmarkOverworld3d;
    };
  }, []);

  useEffect(() => {
    engineRef.current?.syncState(state);
  }, [state]);

  useEffect(() => {
    engineRef.current?.setQuality(quality);
  }, [quality]);

  useEffect(() => {
    engineRef.current?.setZone(zoneId);
  }, [zoneId]);

  useEffect(() => {
    if (focusTarget) {
      engineRef.current?.centerOnTile(focusTarget.x, focusTarget.y);
    }
  }, [focusTarget]);

  return (
    <div ref={hostRef} className="fixed inset-0 h-full w-full overflow-hidden select-none">
      <canvas ref={canvasRef} className="block h-full w-full cursor-grab active:cursor-grabbing" />
    </div>
  );
});

export default Overworld3D;
