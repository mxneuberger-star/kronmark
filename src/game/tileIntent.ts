import {
  merchantOpen,
  explored,
  findPath,
  inMap,
  inSight,
  marchStep,
  reachable,
  terrainAt,
  type Game,
} from "./engine";

/**
 * GB-70: Maus-Feedback in der Overworld.
 * Kontext-Absicht unter dem Mauszeiger: gehen, angreifen, betreten, blockiert.
 */
export type TileIntent = "walk" | "attack" | "enter" | "goal" | "blocked";

export const TILE_INTENTS: readonly TileIntent[] = ["walk", "attack", "enter", "goal", "blocked"];

/** Dauer des Klick-Ripples in ms (Vorgabe ~350–450 ms). */
export const CLICK_RIPPLE_MS = 400;

/** Ringfarben je Absicht (antik-gold/smaragd, karmesin, bernstein, gedämpftes rotgrau). */
export const TILE_INTENT_RING: Record<TileIntent, { stroke: string; glow: string; fill: string }> = {
  walk: { stroke: "#f1d27a", glow: `rgba(${241},${210},${122},${0.55})`, fill: `rgba(${96},${214},${140},${0.16})` },
  attack: { stroke: "#ff4d4d", glow: `rgba(${220},${30},${40},${0.65})`, fill: `rgba(${190},${20},${30},${0.20})` },
  enter: { stroke: "#ffc266", glow: `rgba(${255},${176},${64},${0.60})`, fill: `rgba(${90},${214},${230},${0.16})` },
  goal: { stroke: "#ff8a5c", glow: `rgba(${255},${110},${60},${0.9})`, fill: `rgba(${210},${60},${30},${0.34})` },
  blocked: { stroke: "#b08a8a", glow: `rgba(${120},${90},${90},${0.45})`, fill: `rgba(${90},${70},${70},${0.18})` },
};

function svgCursor(body: string, hx: number, hy: number, fallback: string): string {
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='32' height='32' viewBox='0 0 32 32'>${body}</svg>`;
  return `url("data:image/svg+xml,${svg.replace(/#/g, "%23").replace(/"/g, "'")}") ${hx} ${hy}, ${fallback}`;
}

const OUTLINE = "stroke='%230b0806' stroke-width='1.6' stroke-linejoin='round' stroke-linecap='round'";

/** CSS-cursor je Absicht: eigener, klar unterscheidbarer Zeiger + Standard-Fallback. */
export const TILE_INTENT_CURSOR: Record<TileIntent, string> = {
  // Goldener Pfeil (gehen)
  walk: svgCursor(
    `<path d='M4 2 L4 24 L10 18.5 L14 27.5 L18 25.7 L14 17 L22 16.5 Z' fill='%23f1d27a' ${OUTLINE}/>`,
    4,
    2,
    "pointer",
  ),
  // Karmesinrotes Schwert (angreifen)
  attack: svgCursor(
    `<path d='M27 3 L29 5 L15 21 L11 17 Z' fill='%23e8e8ee' ${OUTLINE}/>` +
      `<path d='M8 15 L17 24' stroke='%23ff4d4d' stroke-width='3.4' stroke-linecap='round'/>` +
      `<path d='M12.5 19.5 L6 26' stroke='%23ff4d4d' stroke-width='3.4' stroke-linecap='round'/>` +
      `<circle cx='4.8' cy='27.2' r='2.2' fill='%23ff4d4d' ${OUTLINE}/>`,
    28,
    4,
    "crosshair",
  ),
  // Bernsteinfarbenes Tor mit Pfeil hinein (betreten)
  enter: svgCursor(
    `<path d='M8 28 L8 12 Q16 3 24 12 L24 28 Z' fill='%23ffc266' ${OUTLINE}/>` +
      `<path d='M12 28 L12 14 Q16 9 20 14 L20 28 Z' fill='%23241a10'/>` +
      `<path d='M16 13 L16 22 M12.5 18.5 L16 22.5 L19.5 18.5' stroke='%235ad6e6' stroke-width='2.2' fill='none' stroke-linecap='round' stroke-linejoin='round'/>`,
    16,
    16,
    "alias",
  ),
  // Rote Fahne (gegnerische Festung, heute noch zu weit)
  goal: svgCursor(
    `<path d='M9 29 L9 4' stroke='%23f1d27a' stroke-width='3' stroke-linecap='round'/>` +
      `<path d='M10 5 L27 9 L10 17 Z' fill='%23ff5a3c' ${OUTLINE}/>`,
    9,
    28,
    "help",
  ),
  // Gedämpftes Verbotsschild (blockiert)
  blocked: svgCursor(
    `<circle cx='16' cy='16' r='11' fill='%233a3030' stroke='%23b08a8a' stroke-width='3.2'/>` +
      `<path d='M8.5 23.5 L23.5 8.5' stroke='%23c25a5a' stroke-width='3.2' stroke-linecap='round'/>`,
    16,
    16,
    "not-allowed",
  ),
};

// reachable() ist eine Karten-Flutfuellung; pro Spielzustand einmal berechnen (Hover + Zeichnen fragen oft).
let reachCacheState: Game | null = null;
let reachCacheSet: Set<string> = new Set();
function reachSetFor(state: Game): Set<string> {
  if (state !== reachCacheState) {
    reachCacheState = state;
    reachCacheSet = new Set(reachable(state).keys());
  }
  return reachCacheSet;
}

function lordIsFriend(g: Game): boolean {
  const lord = g.lord;
  if (!lord) return false;
  return !g.coop && ((lord.stance === "red" && g.turn === 0) || (lord.stance === "blue" && g.turn === 1));
}

/**
 * Reine Klassifikation eines Overworld-Feldes für den Mauszeiger.
 * Spiegelt die Klick-Logik der Overworld (Kronmark.tsx onTileClick + tryMove):
 * - blockiert: außerhalb der Karte, Nebel, Wasser/Gebirge, kein Weg, heute kein Marsch mehr, Verbündete
 * - angreifen: Monster, feindlicher Held, feindlicher Blutvogt, bewachte feindliche Stadt
 * - betreten: eigene Stadt, befreite/unbewachte Stadt, Mine, Truhe, Ort, Ereignis, Händler, Riss
 * - Ziel: die gegnerische Festung, solange sie heute nicht zu erreichen ist, auch im Nebel (die Übersichtskarte zeigt sie ohnehin)
 * - gehen: jedes andere Feld, auf das der Held per Klick zureitet, auch wenn er erst an einem späteren Tag ankommt
 */
export function classifyTileIntent(state: Game, tileX: number, tileY: number): TileIntent {
  // Der Zeiger fragt in jedem Bild nach demselben Feld; der Ritt auf ferne Felder ist auf großen Karten teuer (P-77).
  if (lastIntent && lastIntent.state === state && lastIntent.x === tileX && lastIntent.y === tileY) return lastIntent.intent;
  const intent = intentAt(state, tileX, tileY);
  lastIntent = { state, x: tileX, y: tileY, intent };
  return intent;
}
let lastIntent: { state: Game; x: number; y: number; intent: TileIntent } | null = null;

function intentAt(state: Game, tileX: number, tileY: number): TileIntent {
  if (!Number.isFinite(tileX) || !Number.isFinite(tileY)) return "blocked";
  const x = Math.round(tileX);
  const y = Math.round(tileY);
  if (!inMap(x, y, state.w, state.h)) return "blocked";
  if (state.mode !== "map") return "blocked";
  const town = state.towns.find((t) => t.x === x && t.y === y) ?? null;
  const far: TileIntent = town && town.owner !== state.turn && !state.coop ? "goal" : "blocked";
  if (!explored(state, x, y)) return far;

  const hero = state.players[state.turn].hero;

  // Eigene Stadt auf dem Heldenfeld oder direkt daneben: Klick öffnet die Stadt.
  if (town && town.owner === state.turn && !town.lordHold && Math.abs(hero.x - x) + Math.abs(hero.y - y) <= 1) {
    return "enter";
  }
  if (hero.x === x && hero.y === y) return "walk";

  const terrain = terrainAt(state, x, y);
  if (terrain === "water" || terrain === "mountain") return "blocked";

  // Außer Reichweite reitet der Held per Klick so weit, wie es heute geht (wie onTileClick in Kronmark.tsx).
  if (!reachSetFor(state).has(`${x},${y}`)) {
    const halt = far === "goal" ? null : marchStep(state, x, y);
    return halt && (halt.x !== hero.x || halt.y !== hero.y) ? "walk" : far;
  }
  const path = findPath(state, x, y);
  if (!path || path.length === 0) return "blocked";
  const dest = path[path.length - 1];
  // Der Pfad kann vor einem Ziel enden; dann gilt das tatsächlich erreichte Feld.
  if (dest.x !== x || dest.y !== y) return "walk";

  // Nur zeigen, was die Karte auch zeichnet: Gegner und Truhen ausser Sicht verrät der Zeiger nicht.
  const live = inSight(state, x, y);
  if (live && state.monsters.some((m) => m.x === x && m.y === y)) return "attack";

  const foe = state.players[state.turn === 0 ? 1 : 0].hero;
  if (live && foe.x === x && foe.y === y) return state.coop ? "blocked" : "attack";

  const lord = state.lord;
  if (lord?.alive && (live || lord.stance !== "foe") && lord.x === x && lord.y === y) return lordIsFriend(state) ? "blocked" : "attack";

  if (town) {
    if (town.lordHold) return "enter";
    if (town.owner !== state.turn) {
      if (state.coop) return "blocked";
      const defenders = (town.garrison ?? []).filter((st) => st.count > 0);
      return defenders.length > 0 ? "attack" : "enter";
    }
    return "enter";
  }

  if (state.mines.some((m) => m.x === x && m.y === y)) return "enter";
  if (live && state.chests.some((c) => c.x === x && c.y === y)) return "enter";
  if (state.sites?.some((s) => s.x === x && s.y === y)) return "enter";
  if (state.eventSites?.some((e) => !e.visited && e.x === x && e.y === y)) return "enter";
  if (state.merchants?.some((m) => merchantOpen(m) && m.x === x && m.y === y)) return "enter";
  if (state.sevenSeals?.activeRifts.some((r) => r.x === x && r.y === y)) return "enter";

  return "walk";
}

/**
 * Fortschritt des Klick-Ripples aus der Render-Tick-Zeit: 0..1 während der Animation,
 * sonst null (kein Ripple aktiv). Deterministisch, ohne Zufall.
 */
export function clickRippleProgress(startedAt: number, now: number): number | null {
  if (!Number.isFinite(startedAt) || startedAt < 0) return null;
  const elapsed = now - startedAt;
  if (!(elapsed >= 0) || elapsed >= CLICK_RIPPLE_MS) return null;
  return elapsed / CLICK_RIPPLE_MS;
}

/** Weiche Auslaufkurve (ease-out) für Radius und Deckkraft des Ripples. */
export function clickRippleEase(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return 1 - (1 - c) * (1 - c);
}
