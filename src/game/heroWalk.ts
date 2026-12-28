// GB-83 Paket A1/A2: Anzeige-Wegpunkte des letzten Heldenzuges und Weg-Animation.
// Reine Darstellung: nichts davon liegt im Spielzustand, daher bleibt das Save-Format kronmark-v2 unveraendert.
// Deterministisch, ohne Zufall oder Uhrzeit — die Bewegung ist rein zeitbasiert (dt) und bildratenunabhaengig.

export interface WalkPoint {
  x: number;
  y: number;
}

interface StoredWalk {
  seq: number;
  side: 0 | 1;
  points: WalkPoint[];
}

let stored: StoredWalk | null = null;

/** Merkt den gelaufenen Weg (Start + Wegfelder bis zum tatsaechlichen Endfeld) fuer die Darstellung. */
export function rememberHeroWalk(
  seq: number,
  side: 0 | 1,
  from: WalkPoint,
  path: ReadonlyArray<WalkPoint>,
  to: WalkPoint,
): void {
  const points: WalkPoint[] = [{ x: from.x, y: from.y }];
  for (const p of path) {
    points.push({ x: p.x, y: p.y });
    if (p.x === to.x && p.y === to.y) break;
  }
  const last = points[points.length - 1];
  if (last.x !== to.x || last.y !== to.y) points.push({ x: to.x, y: to.y });
  stored = { seq, side, points };
}

/** Weg des Zuges mit dieser seq/Seite, sonst null (z. B. nach Laden oder Teleport). */
export function heroWalkFor(seq: number, side: 0 | 1): WalkPoint[] | null {
  if (!stored || stored.seq !== seq || stored.side !== side) return null;
  return stored.points;
}

export function clearHeroWalk(): void {
  stored = null;
}

export interface WalkTrack {
  /** aktuell angezeigte Position */
  x: number;
  y: number;
  /** logisches Ziel, das zuletzt uebernommen wurde */
  tx: number;
  ty: number;
  /** Route inkl. Startpunkt; null = keine Bewegung */
  route: WalkPoint[] | null;
  /** zurueckgelegte Strecke entlang der Route (Felder) */
  s: number;
  /** Gesamtlaenge der Route (Felder) */
  len: number;
  /** bisherige Dauer der Bewegung (s) */
  elapsed: number;
  /** geplante Gesamtdauer (s) */
  dur: number;
  /** zuletzt gesehene lastMove.seq */
  seq: number;
  seen: boolean;
}

export const HERO_WALK_SPEED = 3.6; // Felder pro Sekunde (wie bisher dt * 3.6)
const HERO_WALK_MIN_DUR = 0.16;
/** Groesserer Sprung ohne passenden Zug = Teleport/Laden/Rueckzug -> hart setzen. */
export const HERO_SNAP_DIST = 7;

export function createWalkTrack(x: number, y: number): WalkTrack {
  return { x, y, tx: x, ty: y, route: null, s: 0, len: 0, elapsed: 0, dur: 0, seq: -1, seen: false };
}

function routeLength(route: WalkPoint[]): number {
  let len = 0;
  for (let i = 1; i < route.length; i++) len += Math.hypot(route[i].x - route[i - 1].x, route[i].y - route[i - 1].y);
  return len;
}

/** Punkt auf der Route bei Strecke s. */
export function pointAlongRoute(route: WalkPoint[], s: number): WalkPoint {
  if (route.length === 0) return { x: 0, y: 0 };
  if (s <= 0) return { x: route[0].x, y: route[0].y };
  let rest = s;
  for (let i = 1; i < route.length; i++) {
    const a = route[i - 1];
    const b = route[i];
    const d = Math.hypot(b.x - a.x, b.y - a.y);
    if (rest <= d || i === route.length - 1) {
      const u = d > 1e-9 ? Math.min(1, rest / d) : 1;
      return { x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u };
    }
    rest -= d;
  }
  const e = route[route.length - 1];
  return { x: e.x, y: e.y };
}

/** Ease-in-out (Smoothstep): startet und endet weich. */
export function easeInOut(u: number): number {
  const t = Math.max(0, Math.min(1, u));
  return t * t * (3 - 2 * t);
}

function beginRoute(tr: WalkTrack, route: WalkPoint[]): void {
  // Doppelte Punkte entfernen
  const clean: WalkPoint[] = [];
  for (const p of route) {
    const last = clean[clean.length - 1];
    if (!last || Math.hypot(last.x - p.x, last.y - p.y) > 1e-6) clean.push({ x: p.x, y: p.y });
  }
  const len = routeLength(clean);
  if (clean.length < 2 || len < 1e-4) {
    tr.route = null;
    return;
  }
  tr.route = clean;
  tr.len = len;
  tr.s = 0;
  tr.elapsed = 0;
  tr.dur = Math.max(HERO_WALK_MIN_DUR, len / HERO_WALK_SPEED);
}

export interface WalkTarget {
  x: number;
  y: number;
  /** seq von lastMove (oder -1) */
  seq: number;
  /** Weg des letzten Zuges, falls er zu diesem Ziel fuehrt */
  path: WalkPoint[] | null;
  /** aktiver Spieler hat gewechselt -> hart setzen */
  playerSwitched: boolean;
  reducedMotion?: boolean;
}

/** Ein Animationsschritt. Liefert die angezeigte Position. */
export function advanceWalkTrack(tr: WalkTrack, tgt: WalkTarget, dt: number): WalkPoint {
  if (!tr.seen) {
    tr.seen = true;
    tr.x = tgt.x;
    tr.y = tgt.y;
    tr.tx = tgt.x;
    tr.ty = tgt.y;
    tr.seq = tgt.seq;
    return tr;
  }
  const targetChanged = tgt.x !== tr.tx || tgt.y !== tr.ty;
  if (targetChanged) {
    tr.tx = tgt.x;
    tr.ty = tgt.y;
    const jump = Math.hypot(tgt.x - tr.x, tgt.y - tr.y);
    const path = tgt.path;
    const pathFits =
      path !== null &&
      path.length >= 2 &&
      path[path.length - 1].x === tgt.x &&
      path[path.length - 1].y === tgt.y;
    const seqAdvanced = tgt.seq !== tr.seq;
    if (tgt.playerSwitched || tgt.reducedMotion) {
      tr.x = tgt.x;
      tr.y = tgt.y;
      tr.route = null;
    } else if (pathFits && seqAdvanced) {
      // Vom aktuell angezeigten Punkt weiter ueber die Wegfelder (auch wenn ein neuer Klick waehrend des Laufens kommt).
      const route: WalkPoint[] = [{ x: tr.x, y: tr.y }];
      const start = path![0];
      // Wegfelder, die vor der aktuellen Anzeigeposition liegen, ueberspringen
      let idx = 1;
      if (Math.hypot(start.x - tr.x, start.y - tr.y) > 0.05) {
        // Start des Zuges liegt nicht an der Anzeige: Weg ab dem naechstgelegenen Wegpunkt fortsetzen
        let best = 0;
        let bestD = Infinity;
        for (let i = 0; i < path!.length; i++) {
          const d = Math.hypot(path![i].x - tr.x, path![i].y - tr.y);
          if (d < bestD) {
            bestD = d;
            best = i;
          }
        }
        idx = best + (bestD < 0.05 ? 1 : 0);
      }
      for (let i = idx; i < path!.length; i++) route.push(path![i]);
      beginRoute(tr, route);
      if (!tr.route) {
        tr.x = tgt.x;
        tr.y = tgt.y;
      }
    } else if (jump > HERO_SNAP_DIST || !seqAdvanced) {
      // Echter Teleport, Laden, Rueckzug in die Stadt: hart setzen.
      tr.x = tgt.x;
      tr.y = tgt.y;
      tr.route = null;
    } else {
      // Zug ohne bekannten Weg (z. B. Tastenschritt vor dem Merken): gerade, aber ohne Sprung unter 7 Feldern.
      beginRoute(tr, [{ x: tr.x, y: tr.y }, { x: tgt.x, y: tgt.y }]);
    }
    tr.seq = tgt.seq;
  } else if (tgt.playerSwitched && tr.route) {
    tr.x = tgt.x;
    tr.y = tgt.y;
    tr.route = null;
  }

  if (tr.route) {
    tr.elapsed += dt;
    const u = tr.dur > 0 ? tr.elapsed / tr.dur : 1;
    if (u >= 1) {
      tr.x = tr.tx;
      tr.y = tr.ty;
      tr.route = null;
    } else {
      const p = pointAlongRoute(tr.route, easeInOut(u) * tr.len);
      tr.x = p.x;
      tr.y = p.y;
    }
  }
  return tr;
}

export function walkTrackMoving(tr: WalkTrack): boolean {
  return tr.route !== null;
}

// ── Anzeigeposition des aktiven Helden fuer die Kamera (A2) ──
let displayHero: { x: number; y: number; moving: boolean } | null = null;

export function setHeroDisplayPos(x: number, y: number, moving: boolean): void {
  displayHero = { x, y, moving };
}

export function getHeroDisplayPos(): { x: number; y: number; moving: boolean } | null {
  return displayHero;
}

// ── GB-83 A2: Kamera folgt der angezeigten Heldenposition mit Totzone ──
export const CAMERA_DEAD_ZONE_FRAC = 0.14;

/**
 * Verschiebt die Kamera sanft so, dass der Held (Bildschirmposition heroScreen) innerhalb der Totzone
 * um die Bildmitte bleibt. Innerhalb der Totzone bleibt die Kamera ruhig. Rueckgabe: true, wenn bewegt.
 */
export function followCameraDeadZone(
  cam: { x: number; y: number },
  heroScreen: { x: number; y: number },
  viewW: number,
  viewH: number,
  dt: number,
  deadFrac = CAMERA_DEAD_ZONE_FRAC,
): boolean {
  const cx = viewW / 2;
  const cy = viewH / 2 - 10;
  const dzx = viewW * deadFrac;
  const dzy = viewH * deadFrac;
  let ox = 0;
  let oy = 0;
  if (heroScreen.x > cx + dzx) ox = heroScreen.x - (cx + dzx);
  else if (heroScreen.x < cx - dzx) ox = heroScreen.x - (cx - dzx);
  if (heroScreen.y > cy + dzy) oy = heroScreen.y - (cy + dzy);
  else if (heroScreen.y < cy - dzy) oy = heroScreen.y - (cy - dzy);
  if (ox === 0 && oy === 0) return false;
  const alpha = 1 - Math.exp(-7 * Math.max(0, dt));
  // Bildschirmposition = cam + Weltanteil: damit der Held zurueck in die Totzone wandert, bewegt sich cam entgegen dem Ueberstand.
  cam.x -= ox * alpha;
  cam.y -= oy * alpha;
  return true;
}
