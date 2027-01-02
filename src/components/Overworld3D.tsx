import { currentInputContext, gameOwnsKey } from "@/game/inputContext";
import { memo, useEffect, useRef } from "react";
import {
  cameraOn,
  fromIso,
  getViewZoom,
  iso,
  mineShift,
  drawSpotMark,
  pickTile,
  renderWorld,
  setGfxQuality,
  setViewZoom,
  stepHeroWalkTracks,
  type GfxQuality,
} from "@/game/draw";
import { applyCameraDrag, applyCameraPan, clampCameraToMap, zoomCameraAt } from "@/game/cameraPan";
// GB-83 A2: gleiche Rand-Begrenzung fuer die Kamerafolge.
const clampFollowCamera = clampCameraToMap;
import { explored, findPath, PATH_DIAGNOSE_MAX_MP, reachable, terrainAt, type Game, type PathNode } from "@/game/engine";
import { HERO_WALK_DT_CAP, followCameraDeadZone, getHeroDisplayPos } from "@/game/heroWalk";
import {
  TILE_INTENT_CURSOR,
  TILE_INTENT_RING,
  classifyTileIntent,
  clickRippleEase,
  clickRippleProgress,
  type TileIntent,
} from "@/game/tileIntent";
import { mapFxActive } from "@/game/mapFx";
import { TouchGesture, tapPulse } from "@/game/touchGesture";
import { DEFAULT_ZONE_ID, type ZoneId } from "@/game/world/zones";

/** GB-70: Nebelfeld unter dem Zeiger (pickTile überspringt unerkundete Felder). */
function fogTileUnder(sx: number, sy: number, cam: { x: number; y: number }, g: Game): { x: number; y: number } | null {
  const c = fromIso(sx, sy, cam);
  if (c.x < 0 || c.y < 0 || c.x >= g.w || c.y >= g.h) return null;
  return explored(g, c.x, c.y) ? null : { x: c.x, y: c.y };
}

function applyIntentCursor(canvas: HTMLCanvasElement, tile: { x: number; y: number } | null, g: Game) {
  const intent: TileIntent = tile ? classifyTileIntent(g, tile.x, tile.y) : "blocked";
  const css = TILE_INTENT_CURSOR[intent];
  if (canvas.style.cursor !== css) canvas.style.cursor = css;
  if (canvas.dataset.intent !== intent) canvas.dataset.intent = intent;
}

function tileCenter(x: number, y: number, cam: { x: number; y: number }, g: Game) {
  const zoom = getViewZoom();
  const t = terrainAt(g, x, y);
  const lift = t === "water" ? 0 : t === "mountain" ? 36 * zoom : 10 * zoom;
  const p = iso(x, y, cam);
  const s = mineShift(g, x, y);
  return { x: p.x + s * 106.4 * zoom, y: p.y - lift + 28 * zoom - (s ? 19.6 * zoom : 0), rx: 56 * zoom, ry: 28 * zoom };
}

/** GB-70: farbiger Zielring je Absicht + expandierender Klick-Ripple (deterministisch über den Render-Tick). */
function drawMouseFeedback(
  ctx: CanvasRenderingContext2D,
  g: Game,
  cam: { x: number; y: number },
  hover: { x: number; y: number } | null,
  ripple: { x: number; y: number; intent: TileIntent; startedAt: number } | null,
  now: number,
  viewW: number,
) {
  ctx.save();
  const me = g.players[g.turn].hero;
  // Auf dem Feld des eigenen Helden kein Ring: Er läge beim Ankommen quer über dem Reiter.
  if (hover && hover.x >= 0 && hover.y >= 0 && hover.x < g.w && hover.y < g.h && (hover.x !== me.x || hover.y !== me.y)) {
    const intent = classifyTileIntent(g, hover.x, hover.y);
    const col = TILE_INTENT_RING[intent];
    const c = tileCenter(hover.x, hover.y, cam, g);
    const zoom = getViewZoom();
    // Steht dort etwas, leuchtet das Bild selbst; der Bodenring läge sonst quer darüber.
    if (!drawSpotMark(ctx, g, hover.x, hover.y, col.stroke, viewW)) {
    // Dunkler Unterring für Kontrast auf hellem Gelände
    ctx.lineWidth = 3.4 * zoom;
    ctx.strokeStyle = `rgba(${8},${6},${8},${0.6})`;
    ctx.beginPath();
    ctx.ellipse(c.x, c.y, c.rx * 0.8, c.ry * 0.8, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = col.fill;
    ctx.fill();
    ctx.shadowColor = col.glow;
    ctx.shadowBlur = 14 * zoom;
    ctx.lineWidth = (intent === "blocked" ? 1.8 : 1.9) * zoom;
    ctx.strokeStyle = col.stroke;
    if (intent === "blocked") ctx.setLineDash([7 * zoom, 5 * zoom]);
    ctx.beginPath();
    ctx.ellipse(c.x, c.y, c.rx * 0.8, c.ry * 0.8, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    if (intent === "blocked") {
      // Schrägstrich wie beim Verbotsschild
      ctx.shadowBlur = 0;
      ctx.lineWidth = 2.6 * zoom;
      ctx.beginPath();
      ctx.moveTo(c.x - c.rx * 0.5, c.y + c.ry * 0.5);
      ctx.lineTo(c.x + c.rx * 0.5, c.y - c.ry * 0.5);
      ctx.stroke();
    } else if (intent === "attack") {
      // Vier Zielmarken außen
      ctx.shadowBlur = 0;
      ctx.lineWidth = 2.6 * zoom;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
        ctx.beginPath();
        ctx.moveTo(c.x + dx * c.rx * 0.78, c.y + dy * c.ry * 0.78);
        ctx.lineTo(c.x + dx * c.rx * 1.02, c.y + dy * c.ry * 1.02);
        ctx.stroke();
      }
    }
    }
  }
  if (ripple) {
    const t = clickRippleProgress(ripple.startedAt, now);
    if (t !== null) {
      const e = clickRippleEase(t);
      const col = TILE_INTENT_RING[ripple.intent];
      const c = tileCenter(ripple.x, ripple.y, cam, g);
      const zoom = getViewZoom();
      const k = 0.35 + 0.95 * e;
      ctx.shadowColor = col.glow;
      ctx.shadowBlur = 12 * zoom * (1 - t);
      ctx.lineWidth = (4.5 - 3 * t) * zoom;
      ctx.globalAlpha = 1 - t;
      ctx.strokeStyle = col.stroke;
      ctx.beginPath();
      ctx.ellipse(c.x, c.y, c.rx * k, c.ry * k, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.lineWidth = 1.6 * zoom;
      ctx.globalAlpha = 0.7 * (1 - t);
      ctx.beginPath();
      ctx.ellipse(c.x, c.y, c.rx * k * 0.7, c.ry * k * 0.7, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  ctx.restore();
}

export interface Overworld3DProps {
  state: Game;
  zoneId?: ZoneId;
  quality: GfxQuality;
  focusTarget?: { x: number; y: number; seq: number; follow?: boolean; mark?: boolean } | null;
  edgeScroll?: boolean;
  onTileClick: (gx: number, gy: number) => void;
  onTileHover?: (tile: { x: number; y: number } | null) => void;
  onQualityAutoDrop?: (next: GfxQuality) => void;
}

/** Ganzer Weg zum Feld, auch über mehrere Tage: Das Band zeigt heute golden, den Rest stahlblau. */
const routeTo = (g: Game, x: number, y: number) => findPath(g, x, y, PATH_DIAGNOSE_MAX_MP) ?? [];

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
  // GB-70: Maus-Feedback — Zielfeld unter dem Zeiger (auch Nebel, den pickTile auslässt) + Klick-Ripple
  const feedbackTileRef = useRef<{ x: number; y: number } | null>(null);
  const pointerInsideRef = useRef(false);
  // Am Handy gibt es kein Überfahren: Der erste Tipp wählt das Feld und zeigt Weg und Feldinfo, der zweite reitet los.
  const tapRef = useRef<{ x: number; y: number; state: Game } | null>(null);
  const rippleRef = useRef<{ x: number; y: number; intent: TileIntent; startedAt: number } | null>(null);

  // GB-83 A2: Kamerafolge — die Kamera folgt der angezeigten Heldenposition mit Totzone statt aufs Zielfeld zu springen.
  const followHeroRef = useRef(false);
  const followOffXRef = useRef(0);
  const followOffYRef = useRef(0);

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
      pathRef.current = routeTo(state, h.x, h.y);
    } else {
      pathRef.current = [];
    }
  }, [state]);

  useEffect(() => {
    if (focusTarget) {
      if (focusTarget.follow) {
        // Heldenzug: nicht aufs Zielfeld zentrieren, sondern der laufenden Figur folgen.
        followHeroRef.current = true;
        followOffXRef.current = 0;
        followOffYRef.current = 0;
        targetCamRef.current = null;
        return;
      }
      followHeroRef.current = false;
      centerOnTile(focusTarget.x, focusTarget.y, false);
      if (focusTarget.mark) {
        // Zielfeld wie beim Überfahren mit der Maus zeigen: Ring, Weg und Feldinfo, bis sich die Maus bewegt.
        const { x, y } = focusTarget;
        hoverTileRef.current = { x, y };
        feedbackTileRef.current = { x, y };
        tapRef.current = { x, y, state: stateRef.current };
        pathRef.current = routeTo(stateRef.current, x, y);
        hoverRef.current?.({ x, y });
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusTarget]);

  useEffect(() => {
    const host = hostRef.current;
    const canvas = canvasRef.current;
    if (!host || !canvas) return;
    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) return;

    setGfxQuality(qualityRef.current);
    // Kleiner Bildschirm: weiter weg beginnen, sonst sind nur drei Felder nebeneinander zu sehen.
    const startZoom = window.matchMedia("(max-width: 767px), (max-height: 480px)").matches ? 0.85 : 1.42;
    setViewZoom(startZoom);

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

    const dragMap = (dx: number, dy: number) => {
      targetCamRef.current = null;
      followHeroRef.current = false;
      applyCameraDrag(camRef.current, dx, dy);
      const vw = viewRef.current;
      const g = stateRef.current;
      clampCameraToMap(camRef.current, vw.w, vw.h, g.w, g.h);
    };
    const touch = new TouchGesture();
    const setTouchTile = (tile: { x: number; y: number } | null) => {
      tapRef.current = tile && { ...tile, state: stateRef.current };
      hoverTileRef.current = tile;
      feedbackTileRef.current = tile;
      pathRef.current = tile ? routeTo(stateRef.current, tile.x, tile.y) : [];
      hoverRef.current?.(tile);
    };
    const onTap = (sx: number, sy: number) => {
      const g = stateRef.current;
      const tile = pickTile(sx, sy, camRef.current, g);
      if (!tile) {
        setTouchTile(null);
        return;
      }
      const chosen = tapRef.current;
      const again = chosen !== null && chosen.state === g && chosen.x === tile.x && chosen.y === tile.y;
      const ownTown = g.towns.some((t) => t.owner === g.turn && !t.lordHold && t.x === tile.x && t.y === tile.y);
      // Eigene Stadt öffnet sofort, ein unerreichbares Feld nennt sofort den Grund: Beides kostet keinen Marsch.
      const intent = classifyTileIntent(g, tile.x, tile.y);
      if (!again && !ownTown && intent !== "blocked" && routeTo(g, tile.x, tile.y).length) {
        setTouchTile(tile);
        return;
      }
      if (intent !== "blocked") rippleRef.current = { x: tile.x, y: tile.y, intent, startedAt: -1 };
      setTouchTile(null);
      tapPulse();
      clickRef.current(tile.x, tile.y);
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType === "touch") {
        touch.down(e.pointerId, e.clientX, e.clientY);
        canvas.setPointerCapture(e.pointerId);
        return;
      }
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

      if (e.pointerType === "touch") {
        const m = touch.move(e.pointerId, e.clientX, e.clientY);
        if (!m) return;
        dragMap(m.dx, m.dy);
        if (m.ratio !== 1) zoomTo(getViewZoom() * m.ratio, m.mx - rect.left, m.my - rect.top);
        return;
      }

      if (pointerDown) {
        const dx = e.clientX - lastX;
        const dy = e.clientY - lastY;
        lastX = e.clientX;
        lastY = e.clientY;
        if (!dragged && Math.hypot(e.clientX - startX, e.clientY - startY) > 6) {
          dragged = true;
        }
        if (dragged) {
          dragMap(dx, dy);
          return;
        }
      }

      pointerInsideRef.current = true;
      const tile = pickTile(sx, sy, camRef.current, stateRef.current);
      feedbackTileRef.current = tile ?? fogTileUnder(sx, sy, camRef.current, stateRef.current);
      if (!dragged) applyIntentCursor(canvas, feedbackTileRef.current, stateRef.current);
      else canvas.style.cursor = "grabbing";
      const prev = hoverTileRef.current;
      if ((tile?.x ?? -1) !== (prev?.x ?? -1) || (tile?.y ?? -1) !== (prev?.y ?? -1)) {
        hoverTileRef.current = tile;
        pathRef.current = tile ? routeTo(stateRef.current, tile.x, tile.y) : [];
        hoverRef.current?.(tile);
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (e.pointerType === "touch") {
        const rect = canvas.getBoundingClientRect();
        if (touch.up(e.pointerId, e.type === "pointercancel")) onTap(e.clientX - rect.left, e.clientY - rect.top);
        return;
      }
      if (!pointerDown) return;
      pointerDown = false;
      try {
        canvas.releasePointerCapture(e.pointerId);
      } catch {
        // ignore
      }
      if (dragged) applyIntentCursor(canvas, feedbackTileRef.current, stateRef.current);
      if (!dragged && e.button === 0) {
        const rect = canvas.getBoundingClientRect();
        const tile = pickTile(e.clientX - rect.left, e.clientY - rect.top, camRef.current, stateRef.current);
        if (tile) {
          // GB-70: kurzer Ripple nur auf einem gültigen (nicht blockierten) Zielfeld
          const intent = classifyTileIntent(stateRef.current, tile.x, tile.y);
          if (intent !== "blocked") {
            rippleRef.current = { x: tile.x, y: tile.y, intent, startedAt: -1 };
          }
          clickRef.current(tile.x, tile.y);
        }
      }
    };

    // M4A: Rand-Scrollen — Maus nahe am Fensterrand verschiebt die Kamera (rAF, Delta-Zeit)
    let edgeDX = 0;
    let edgeDY = 0;
    const EDGE = 28;
    const onEdgeMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return; // Der Finger verschiebt die Karte selbst, am Rand liefe sie sonst weiter.
      const w = window.innerWidth;
      const h = window.innerHeight;
      edgeDX = e.clientX <= EDGE ? -1 : e.clientX >= w - EDGE ? 1 : 0;
      edgeDY = e.clientY <= EDGE ? -1 : e.clientY >= h - EDGE ? 1 : 0;
      // Zeiger auf Knopf oder Tafel am Rand bedient die Anzeige: Sonst bricht das Rand-Scrollen den Flug zum Helden sofort ab.
      if ((edgeDX !== 0 || edgeDY !== 0) && e.target instanceof Element && e.target.closest("button, .km-medieval-panel, [data-zone-switcher]")) {
        edgeDX = 0;
        edgeDY = 0;
      }
    };
    const onEdgeLeave = () => {
      edgeDX = 0;
      edgeDY = 0;
    };
    // Fensterwechsel: Das Loslassen der Taste kommt nie an, sonst liefe die Karte weiter.
    const onBlur = () => { onEdgeLeave(); keysRef.current.clear(); };
    window.addEventListener("pointermove", onEdgeMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onEdgeLeave);
    window.addEventListener("blur", onBlur);

    const onPointerLeave = (e: PointerEvent) => {
      if (!pointerDown && e.pointerType !== "touch") {
        hoverTileRef.current = null;
        pathRef.current = [];
        hoverRef.current?.(null);
        pointerInsideRef.current = false;
        feedbackTileRef.current = null;
        canvas.style.cursor = "";
      }
    };

    /** Zoomt auf die Zielstufe; der Kartenpunkt bei (mx, my) bleibt stehen, die Karte bleibt im Bild. */
    const zoomTo = (target: number, mx: number, my: number) => {
      const cur = getViewZoom();
      const next = Math.max(0.65, Math.min(1.55, target));
      if (Math.abs(next - cur) < 0.001) return;
      Object.assign(camRef.current, zoomCameraAt(camRef.current, mx, my, next / cur));
      targetCamRef.current = null;
      setViewZoom(next);
      const g = stateRef.current;
      clampFollowCamera(camRef.current, viewRef.current.w, viewRef.current.h, g.w, g.h);
    };
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const rect = canvas.getBoundingClientRect();
      zoomTo(getViewZoom() * (e.deltaY < 0 ? 1.09 : 0.92), e.clientX - rect.left, e.clientY - rect.top);
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (!gameOwnsKey(e, currentInputContext())) return;
      const k = e.key.toLowerCase();
      if (k === "+" || k === "=" || k === "-" || k === "0") {
        zoomTo(k === "0" ? startZoom : getViewZoom() * (k === "-" ? 0.92 : 1.09), canvas.clientWidth / 2, canvas.clientHeight / 2);
        return;
      }
      // M5: W öffnet die Reichsverwaltung, D die Weltlage — beide schwenken die Kamera nicht mehr.
      // Pfeiltasten schwenken die Kamera, Umschalt+Pfeil marschiert (Kronmark.tsx). Nur der frische Druck zählt, nicht die Wiederholung nach einem Marsch.
      if (k === "a" || k === "s" || (!e.shiftKey && !e.repeat && k.startsWith("arrow"))) {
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

    let panHeld = 0;
    let lastDrawAt = -1e9;
    let lastCamX = Number.NaN;
    let lastCamY = Number.NaN;
    let lastStateSeen: Game | null = null;
    let lastHoverSeen: { x: number; y: number } | null = null;
    let lastFeedbackSeen: { x: number; y: number } | null = null;
    let busyUntil = 0;
    let frames = 0;
    let fps = 60;
    let fpsAt = performance.now();
    let lastFrameAt = performance.now();
    let rafId = 0;

    (window as unknown as Record<string, unknown>).__kronmarkOverworld3d = {
      getStats: () => ({ mode: "2.5d-homm", fps, quality: qualityRef.current, zoom: getViewZoom(), camera: { ...camRef.current }, drawCalls: 1 }),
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
      const rawDt = Math.max(0.004, (now - lastFrameAt) / 1000);
      const dt = Math.min(0.05, rawDt);
      const walkDt = Math.min(HERO_WALK_DT_CAP, rawDt);
      lastFrameAt = now;

      frames++;
      if (now - fpsAt >= 1000) {
        fps = Math.round((frames * 1000) / (now - fpsAt));
        frames = 0;
        fpsAt = now;
      }

      // Keyboard smooth pan
      const keys = keysRef.current;
      // GB-69: Blickrichtung — links/oben schauen erhöht cam.x/cam.y (Welt wandert nach rechts/unten).
      const lookX = (keys.has("arrowright") ? 1 : 0) - (keys.has("arrowleft") || keys.has("a") ? 1 : 0);
      const lookY = (keys.has("arrowdown") || keys.has("s") ? 1 : 0) - (keys.has("arrowup") ? 1 : 0);
      // Antippen rückt fein, Halten wird in einer Sekunde gut doppelt so schnell.
      panHeld = lookX !== 0 || lookY !== 0 ? Math.min(1, panHeld + dt) : 0;
      if (panHeld) {
        const panSpeed = (520 + 680 * panHeld) * dt;
        applyCameraPan(camRef.current, lookX, lookY, panSpeed);
        targetCamRef.current = null;
        followHeroRef.current = false;
        const vw = viewRef.current;
        const g = stateRef.current;
        clampCameraToMap(camRef.current, vw.w, vw.h, g.w, g.h);
      }

      if (edgeRef.current && (edgeDX !== 0 || edgeDY !== 0) && !pointerDown) {
        const sp = 620 * dt;
        // GB-69: edgeDX/edgeDY sind Blickrichtungen (-1 = linker/oberer Rand).
        applyCameraPan(camRef.current, edgeDX, edgeDY, sp);
        targetCamRef.current = null;
        followHeroRef.current = false;
        const vw = viewRef.current;
        const g = stateRef.current;
        clampCameraToMap(camRef.current, vw.w, vw.h, g.w, g.h);
      }

      // GB-92: Heldenlauf mit eigenem 150-ms-Deckel VOR der Kamerafolge fortschreiben (0-Frame-Lag).
      stepHeroWalkTracks(stateRef.current, walkDt);
      let heroWalkActive = getHeroDisplayPos()?.moving ?? false;
      if (followHeroRef.current) {
        const disp = getHeroDisplayPos();
        if (disp) {
          heroWalkActive = disp.moving;
          const { w: fw, h: fh } = viewRef.current;
          const hs = iso(disp.x, disp.y, camRef.current);
          followCameraDeadZone(camRef.current, { x: hs.x, y: hs.y + followOffYRef.current }, fw, fh, dt);
          const vw = viewRef.current;
          const g = stateRef.current;
          clampFollowCamera(camRef.current, vw.w, vw.h, g.w, g.h);
          const lh = g.players[g.turn].hero;
          const arrived = !disp.moving && Math.hypot(disp.x - lh.x, disp.y - lh.y) < 0.01;
          const hs2 = iso(disp.x, disp.y, camRef.current);
          const inside =
            Math.abs(hs2.x - fw / 2) <= fw * 0.14 + 1 && Math.abs(hs2.y - (fh / 2 - 10)) <= fh * 0.14 + 1;
          if (arrived && inside) {
            // Nach dem Lauf Folge beenden, sobald der Held angekommen und in der Totzone ist.
            followHeroRef.current = false;
          }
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
      const feedbackChanged = feedbackTileRef.current !== lastFeedbackSeen;
      // GB-70: ein laufender Klick-Ripple hält die Schleife wach; danach greift die Idle-Drossel wieder.
      const rippleNow = rippleRef.current;
      if (rippleNow !== null && rippleNow.startedAt < 0) rippleNow.startedAt = now;
      const rippleActive = rippleNow !== null && clickRippleProgress(rippleNow.startedAt, now) !== null;
      if (rippleNow !== null && !rippleActive) rippleRef.current = null;
      if (camMoved || stateChanged || hoverChanged || feedbackChanged || rippleActive || targetCamRef.current || heroWalkActive || mapFxActive() || keys.size > 0 || pointerDown || touch.active) busyUntil = now + 900;
      lastCamX = camRef.current.x;
      lastCamY = camRef.current.y;
      lastStateSeen = stateRef.current;
      lastHoverSeen = hoverTileRef.current;
      lastFeedbackSeen = feedbackTileRef.current;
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
        // GB-70: Zustandswechsel (z. B. Held bewegt sich) kann die Absicht unter dem stehenden Zeiger ändern.
        if (stateChanged && pointerInsideRef.current && !pointerDown) {
          applyIntentCursor(canvas, feedbackTileRef.current, stateRef.current);
        }
        drawMouseFeedback(
          ctx,
          stateRef.current,
          camRef.current,
          feedbackTileRef.current,
          rippleRef.current,
          now,
          w,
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
      window.removeEventListener("blur", onBlur);
      delete (window as unknown as Record<string, unknown>).__kronmarkOverworld3d;
    };
  }, []);

  return (
    <div ref={hostRef} className="fixed inset-0 h-full w-full overflow-hidden select-none bg-[#0b080c]">
      <canvas ref={canvasRef} className="block h-full w-full touch-none cursor-grab active:cursor-grabbing" />
    </div>
  );
});

export default Overworld3D;
