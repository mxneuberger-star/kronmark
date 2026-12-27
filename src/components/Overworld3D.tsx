import { memo, useEffect, useRef } from "react";
import {
  cameraOn,
  fromIso,
  getViewZoom,
  iso,
  pickTile,
  renderWorld,
  setGfxQuality,
  setViewZoom,
  type GfxQuality,
} from "@/game/draw";
import { findPath, reachable, type Game, type PathNode } from "@/game/engine";
import { DEFAULT_ZONE_ID, type ZoneId } from "@/game/world/zones";

export interface Overworld3DProps {
  state: Game;
  zoneId?: ZoneId;
  quality: GfxQuality;
  focusTarget?: { x: number; y: number; seq: number } | null;
  edgeScroll?: boolean;
  onTileClick: (gx: number, gy: number) => void;
  onTileHover?: (tile: { x: number; y: number } | null) => void;
  onQualityAutoDrop?: (next: GfxQuality) => void;
}

const Overworld3D = memo(function Overworld3D({
  state,
  zoneId = DEFAULT_ZONE_ID,
  quality,
  focusTarget,
  edgeScroll = true,
  onTileClick,
  onTileHover,
}: Overworld3DProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const stateRef = useRef(state);
  stateRef.current = state;
  const qualityRef = useRef<GfxQuality>(quality);
  qualityRef.current = quality;
  const zoneRef = useRef<ZoneId>(zoneId);
  zoneRef.current = zoneId;
  const clickRef = useRef(onTileClick);
  clickRef.current = onTileClick;
  const hoverRef = useRef(onTileHover);
  hoverRef.current = onTileHover;
  const edgeRef = useRef(edgeScroll);
  edgeRef.current = edgeScroll;

  const camRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const targetCamRef = useRef<{ x: number; y: number } | null>(null);
  const viewRef = useRef<{ w: number; h: number }>({ w: 1280, h: 720 });
  const hoverTileRef = useRef<{ x: number; y: number } | null>(null);
  const pathRef = useRef<PathNode[]>([]);
  const reachSetRef = useRef<Set<string>>(new Set());
  const keysRef = useRef<Set<string>>(new Set());

  const centerOnTile = (gx: number, gy: number, instant = false) => {
    const { w, h } = viewRef.current;
    const next = cameraOn(gx, gy, Math.max(320, w), Math.max(240, h));
    if (instant) {
      camRef.current = { ...next };
      targetCamRef.current = null;
    } else {
      targetCamRef.current = { ...next };
    }
  };

  useEffect(() => {
    setGfxQuality(quality);
  }, [quality]);

  useEffect(() => {
    reachSetRef.current = new Set(reachable(state).keys());
    const h = hoverTileRef.current;
    if (h) {
      pathRef.current = findPath(state, h.x, h.y) ?? [];
    } else {
      pathRef.current = [];
    }
  }, [state]);

  useEffect(() => {
    if (focusTarget) {
      centerOnTile(focusTarget.x, focusTarget.y, false);
    }
  }, [focusTarget]);

  useEffect(() => {
    const host = hostRef.current;
    const canvas = canvasRef.current;
    if (!host || !canvas) return;
    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) return;

    setGfxQuality(qualityRef.current);
    setViewZoom(1.42);

    const syncSize = () => {
      const rect = host.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const maxDpr = qualityRef.current === "perf" ? 1 : 1.25;
      const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
      viewRef.current = { w: rect.width, h: rect.height };
      const cw = Math.max(1, Math.round(rect.width * dpr));
      const ch = Math.max(1, Math.round(rect.height * dpr));
      if (canvas.width !== cw || canvas.height !== ch) {
        canvas.width = cw;
        canvas.height = ch;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    syncSize();
    const initHero = stateRef.current.players[stateRef.current.turn].hero;
    centerOnTile(initHero.x, initHero.y, true);

    const ro = new ResizeObserver(() => {
      syncSize();
    });
    ro.observe(host);

    // Pointer pan & click
    let pointerDown = false;
    let dragged = false;
    let startX = 0;
    let startY = 0;
    let lastX = 0;
    let lastY = 0;

    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0 && e.button !== 1) return;
      pointerDown = true;
      dragged = false;
      startX = e.clientX;
      startY = e.clientY;
      lastX = e.clientX;
      lastY = e.clientY;
      canvas.setPointerCapture(e.pointerId);
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const sx = e.clientX - rect.left;
      const sy = e.clientY - rect.top;

      if (pointerDown) {
        const dx = e.clientX - lastX;
        const dy = e.clientY - lastY;
        lastX = e.clientX;
        lastY = e.clientY;
        if (!dragged && Math.hypot(e.clientX - startX, e.clientY - startY) > 6) {
          dragged = true;
        }
        if (dragged) {
          targetCamRef.current = null;
          camRef.current.x -= dx;
          camRef.current.y -= dy;
          return;
        }
      }

      const tile = pickTile(sx, sy, camRef.current, stateRef.current);
      const prev = hoverTileRef.current;
      if ((tile?.x ?? -1) !== (prev?.x ?? -1) || (tile?.y ?? -1) !== (prev?.y ?? -1)) {
        hoverTileRef.current = tile;
        pathRef.current = tile ? (findPath(stateRef.current, tile.x, tile.y) ?? []) : [];
        hoverRef.current?.(tile);
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!pointerDown) return;
      pointerDown = false;
      try {
        canvas.releasePointerCapture(e.pointerId);
      } catch {
        // ignore
      }
      if (!dragged && e.button === 0) {
        const rect = canvas.getBoundingClientRect();
        const tile = pickTile(e.clientX - rect.left, e.clientY - rect.top, camRef.current, stateRef.current);
        if (tile) {
          clickRef.current(tile.x, tile.y);
        }
      }
    };

    // M4A: Rand-Scrollen — Maus nahe am Fensterrand verschiebt die Kamera (rAF, Delta-Zeit)
    let edgeDX = 0;
    let edgeDY = 0;
    const EDGE = 28;
    const onEdgeMove = (e: PointerEvent) => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      edgeDX = e.clientX <= EDGE ? -1 : e.clientX >= w - EDGE ? 1 : 0;
      edgeDY = e.clientY <= EDGE ? -1 : e.clientY >= h - EDGE ? 1 : 0;
    };
    const onEdgeLeave = () => {
      edgeDX = 0;
      edgeDY = 0;
    };
    window.addEventListener("pointermove", onEdgeMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onEdgeLeave);
    window.addEventListener("blur", onEdgeLeave);

    const onPointerLeave = () => {
      if (!pointerDown) {
        hoverTileRef.current = null;
        pathRef.current = [];
        hoverRef.current?.(null);
      }
    };

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const cur = getViewZoom();
      const next = Math.max(0.65, Math.min(1.55, cur * (e.deltaY < 0 ? 1.09 : 0.92)));
      if (Math.abs(next - cur) < 0.001) return;
      const rect = canvas.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;
      const ratio = next / cur;
      camRef.current.x = (camRef.current.x + mx) * ratio - mx;
      camRef.current.y = (camRef.current.y + my) * ratio - my;
      targetCamRef.current = null;
      setViewZoom(next);
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (document.activeElement?.tagName === "INPUT" || document.activeElement?.tagName === "TEXTAREA") return;
      const k = e.key.toLowerCase();
      // M5: W öffnet die Reichsverwaltung, D die Weltlage — beide schwenken die Kamera nicht mehr.
      if (k === "a" || k === "s" || k.startsWith("arrow")) {
        keysRef.current.add(k);
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current.delete(e.key.toLowerCase());
    };

    canvas.addEventListener("pointerdown", onPointerDown);
    canvas.addEventListener("pointermove", onPointerMove);
    canvas.addEventListener("pointerup", onPointerUp);
    canvas.addEventListener("pointercancel", onPointerUp);
    canvas.addEventListener("pointerleave", onPointerLeave);
    canvas.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);

    let lastDrawAt = -1e9;
    let lastCamX = Number.NaN;
    let lastCamY = Number.NaN;
    let lastStateSeen: Game | null = null;
    let lastHoverSeen: { x: number; y: number } | null = null;
    let busyUntil = 0;
    let frames = 0;
    let fps = 60;
    let fpsAt = performance.now();
    let lastFrameAt = performance.now();
    let rafId = 0;

    (window as unknown as Record<string, unknown>).__kronmarkOverworld3d = {
      getStats: () => ({ mode: "2.5d-homm", fps, quality: qualityRef.current, zoom: getViewZoom(), drawCalls: 1 }),
      centerOnHero: () => {
        const h = stateRef.current.players[stateRef.current.turn].hero;
        centerOnTile(h.x, h.y, false);
      },
      centerOnTile: (x: number, y: number) => centerOnTile(x, y, false),
      setZone: (id: ZoneId) => {
        zoneRef.current = id;
      },
      getZone: () => zoneRef.current,
    };

    const loop = (now: number) => {
      rafId = window.requestAnimationFrame(loop);
      if (document.hidden) return;
      const dt = Math.min(0.05, Math.max(0.004, (now - lastFrameAt) / 1000));
      lastFrameAt = now;

      frames++;
      if (now - fpsAt >= 1000) {
        fps = Math.round((frames * 1000) / (now - fpsAt));
        frames = 0;
        fpsAt = now;
      }

      // Keyboard smooth pan
      const keys = keysRef.current;
      const panSpeed = 520 * dt;
      if (keys.has("arrowleft") || keys.has("a")) {
        camRef.current.x -= panSpeed;
        targetCamRef.current = null;
      }
      if (keys.has("arrowright")) {
        camRef.current.x += panSpeed;
        targetCamRef.current = null;
      }
      if (keys.has("arrowup")) {
        camRef.current.y -= panSpeed;
        targetCamRef.current = null;
      }
      if (keys.has("arrowdown") || keys.has("s")) {
        camRef.current.y += panSpeed;
        targetCamRef.current = null;
      }

      if (edgeRef.current && (edgeDX !== 0 || edgeDY !== 0) && !pointerDown) {
        const sp = 620 * dt;
        camRef.current.x += edgeDX * sp;
        camRef.current.y += edgeDY * sp;
        targetCamRef.current = null;
        const vw = viewRef.current;
        const g = stateRef.current;
        const c = fromIso(vw.w / 2, vw.h / 2, camRef.current);
        const tx = Math.max(0, Math.min(g.w - 1, c.x));
        const ty = Math.max(0, Math.min(g.h - 1, c.y));
        if (tx !== c.x || ty !== c.y) {
          const a = iso(c.x, c.y, camRef.current);
          const b = iso(tx, ty, camRef.current);
          camRef.current.x += a.x - b.x;
          camRef.current.y += a.y - b.y;
        }
      }

      // Smooth camera target lerp
      const tgt = targetCamRef.current;
      if (tgt) {
        const alpha = 1 - Math.exp(-8 * dt);
        camRef.current.x += (tgt.x - camRef.current.x) * alpha;
        camRef.current.y += (tgt.y - camRef.current.y) * alpha;
        if (Math.hypot(tgt.x - camRef.current.x, tgt.y - camRef.current.y) < 1.5) {
          camRef.current.x = tgt.x;
          camRef.current.y = tgt.y;
          targetCamRef.current = null;
        }
      }

      const { w, h } = viewRef.current;
      // M4B P0: Idle-Drossel — ohne Kamerabewegung/Zustands-/Hover-Wechsel nur ~24 Ambient-Frames/s statt 60 Vollbilder
      const camMoved = camRef.current.x !== lastCamX || camRef.current.y !== lastCamY;
      const stateChanged = stateRef.current !== lastStateSeen;
      const hoverChanged = hoverTileRef.current !== lastHoverSeen;
      if (camMoved || stateChanged || hoverChanged || targetCamRef.current || keys.size > 0 || pointerDown) busyUntil = now + 900;
      lastCamX = camRef.current.x;
      lastCamY = camRef.current.y;
      lastStateSeen = stateRef.current;
      lastHoverSeen = hoverTileRef.current;
      const idle = now > busyUntil;
      if (idle && now - lastDrawAt < 41) return;
      lastDrawAt = now;
      if (w > 0 && h > 0) {
        renderWorld(
          ctx,
          w,
          h,
          stateRef.current,
          camRef.current,
          hoverTileRef.current,
          reachSetRef.current,
          pathRef.current,
          now,
          { showCanvasMinimap: false }
        );
      }
    };

    rafId = window.requestAnimationFrame(loop);

    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
      canvas.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerup", onPointerUp);
      canvas.removeEventListener("pointercancel", onPointerUp);
      canvas.removeEventListener("pointerleave", onPointerLeave);
      canvas.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("pointermove", onEdgeMove);
      document.documentElement.removeEventListener("pointerleave", onEdgeLeave);
      window.removeEventListener("blur", onEdgeLeave);
      delete (window as unknown as Record<string, unknown>).__kronmarkOverworld3d;
    };
  }, []);

  return (
    <div ref={hostRef} className="fixed inset-0 h-full w-full overflow-hidden select-none bg-[#0b080c]">
      <canvas ref={canvasRef} className="block h-full w-full cursor-grab active:cursor-grabbing" />
    </div>
  );
});

export default Overworld3D;
