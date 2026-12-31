// GB-83 / GB-92: Anzeige-Wegpunkte des letzten Heldenzuges, streckengekoppelte Weg-Animation & 4-Phasen-Galopp.
// Reine Darstellung: nichts davon liegt im Spielzustand, daher bleibt das Save-Format kronmark-v2 unveraendert.
// Deterministisch, ohne Zufall oder Uhrzeit — rein zeit-/streckenbasiert und Zero-GC im Hot-Path.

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

// ── Anmarsch: der Held laeuft erst hin, dann oeffnet sich Kampf, Stadt, Ort oder Haendler ──
let approach: { side: 0 | 1; points: WalkPoint[] } | null = null;

/** Laesst den Helden zum Halteplatz laufen, obwohl der Spielstand noch der alte ist. */
export function startHeroApproach(side: 0 | 1, points: WalkPoint[]): void {
  approach = { side, points };
}
export function heroApproachFor(side: number): WalkPoint[] | null {
  return approach && approach.side === side ? approach.points : null;
}
export function endHeroApproach(): void {
  approach = null;
}
/** Geplante Laufzeit in Millisekunden. */
export function walkDurationMs(points: WalkPoint[]): number {
  return walkSeconds(routeLength(softRoute(points))) * 1000;
}
/** Laenge plus Zuschlag fuers Anlaufen und Abbremsen, auf Fuenfzehntelsekunden: So kommt der Held bei 15 und 60 Bildern gleichzeitig an. */
function walkSeconds(len: number): number {
  return Math.max(4, Math.round((len / HERO_WALK_SPEED + Math.min(0.2, len * 0.05)) * 15)) / 15 - 0.001;
}

/**
 * Laufweg in moeglichst wenigen geraden Stuecken: Treppen und Seitenschritte um ein Feld verschwinden, echte Ecken bleiben.
 * Kein Feld des Marschwegs liegt weiter als ein Feld neben der Linie.
 */
export function softRoute(route: ReadonlyArray<WalkPoint>): WalkPoint[] {
  if (route.length < 2) return route.map((p) => ({ x: p.x, y: p.y }));
  const keep = (from: number, to: number): WalkPoint[] => {
    const a = route[from], b = route[to];
    const dx = b.x - a.x, dy = b.y - a.y, len2 = dx * dx + dy * dy;
    let far = 1 + 1e-9, at = -1;
    for (let i = from + 1; i < to; i++) {
      const p = route[i];
      const u = len2 ? Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / len2)) : 0;
      const d = Math.hypot(p.x - a.x - u * dx, p.y - a.y - u * dy);
      if (d > far) { far = d; at = i; }
    }
    return at < 0 ? [{ x: b.x, y: b.y }] : [...keep(from, at), ...keep(at, to)];
  };
  return [{ x: route[0].x, y: route[0].y }, ...keep(0, route.length - 1)];
}

/**
 * Weg bis zum Halteplatz, wenn der Zug etwas oeffnet, das die Karte verdeckt; sonst null.
 * Steht der Held schon davor, gibt es nichts zu laufen.
 */
export function approachRoute(
  before: { mode: string; event?: unknown; activeMapEvent?: unknown; activeMerchantId?: unknown },
  after: { mode: string; event?: unknown; activeMapEvent?: unknown; activeMerchantId?: unknown },
  from: WalkPoint,
  path: ReadonlyArray<WalkPoint> | null,
  stop: WalkPoint,
): WalkPoint[] | null {
  if (before.mode !== "map" || !path || (from.x === stop.x && from.y === stop.y)) return null;
  const opens = after.mode !== "map" || (after.event && !before.event) || (after.activeMapEvent && !before.activeMapEvent) || (after.activeMerchantId && after.activeMerchantId !== before.activeMerchantId);
  if (!opens) return null;
  const end = path.findIndex((p) => p.x === stop.x && p.y === stop.y);
  return end < 0 ? null : [{ x: from.x, y: from.y }, ...path.slice(0, end + 1).map((p) => ({ x: p.x, y: p.y }))];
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
  /** zurueckgelegte Strecke entlang der aktuellen Route (Felder) */
  s: number;
  /** Gesamtlaenge der aktuellen Route (Felder) */
  len: number;
  /** bisherige Dauer der aktuellen Route (s) */
  elapsed: number;
  /** geplante Gesamtdauer (s) */
  dur: number;
  /** Anlaufzeit (s), 0 bei fliessendem Re-Click */
  rampIn: number;
  /** Bremszeit (s) am Routenende */
  rampOut: number;
  /** normierte Laufrichtung des aktuellen Wegabschnitts (Weltkoordinaten) */
  dirX: number;
  dirY: number;
  /** kumulierte Laufstrecke in Feldern (fuer ~2 Schritte/Feld) */
  strideDist: number;
  /** relative Geschwindigkeit 0..1 */
  speedFrac: number;
  /** Anlauf/Bremsen (-1..+1) fuer Neigung */
  accelPhase: number;
  /** zuletzt gesehene lastMove.seq */
  seq: number;
  seen: boolean;
}

export const HERO_WALK_SPEED = 4.5; // Felder pro Sekunde (knackig & klar lesbar)
export const HERO_WALK_DT_CAP = 0.15; // 150 ms Deckel fuer Heldenlauf (Alberti-Vertrag: 15 vs 60 FPS <= +5%)
export const HERO_WALK_STEPS_PER_TILE = 2; // ~2 Galoppschritte pro Feld (Vergil-Vertrag)
const HERO_WALK_RAMP_IN = 0.24;
const HERO_WALK_RAMP_OUT = 0.3;
/** Groesserer Sprung ohne passenden Zug = Teleport/Laden/Rueckzug -> hart setzen. */
export const HERO_SNAP_DIST = 7;

export function createWalkTrack(x: number, y: number): WalkTrack {
  return {
    x,
    y,
    tx: x,
    ty: y,
    route: null,
    s: 0,
    len: 0,
    elapsed: 0,
    dur: 0,
    rampIn: 0,
    rampOut: 0,
    dirX: 1,
    dirY: 0,
    strideDist: 0,
    speedFrac: 0,
    accelPhase: 0,
    seq: -1,
    seen: false,
  };
}

function routeLength(route: WalkPoint[]): number {
  let len = 0;
  for (let i = 1; i < route.length; i++) len += Math.hypot(route[i].x - route[i - 1].x, route[i].y - route[i - 1].y);
  return len;
}

/** Punkt auf der Route bei Strecke s (Zero-GC bei uebergebenem out). */
export function pointAlongRoute(route: WalkPoint[], s: number, out?: WalkPoint): WalkPoint {
  const dst = out ?? { x: 0, y: 0 };
  if (route.length === 0) {
    dst.x = 0;
    dst.y = 0;
    return dst;
  }
  if (s <= 0) {
    dst.x = route[0].x;
    dst.y = route[0].y;
    return dst;
  }
  let rest = s;
  for (let i = 1; i < route.length; i++) {
    const a = route[i - 1];
    const b = route[i];
    const d = Math.hypot(b.x - a.x, b.y - a.y);
    if (rest <= d || i === route.length - 1) {
      const u = d > 1e-9 ? Math.min(1, rest / d) : 1;
      dst.x = a.x + (b.x - a.x) * u;
      dst.y = a.y + (b.y - a.y) * u;
      return dst;
    }
    rest -= d;
  }
  const e = route[route.length - 1];
  dst.x = e.x;
  dst.y = e.y;
  return dst;
}

/** Normierte Richtung des aktiven Wegabschnitts bei Strecke s (Zero-GC in out). */
export function segmentDirectionAt(route: ReadonlyArray<WalkPoint>, s: number, out: WalkPoint): WalkPoint {
  if (route.length < 2) return out;
  let rest = Math.max(0, s);
  for (let i = 1; i < route.length; i++) {
    const a = route[i - 1];
    const b = route[i];
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const d = Math.hypot(dx, dy);
    if (rest <= d || i === route.length - 1) {
      if (d > 1e-9) {
        out.x = dx / d;
        out.y = dy / d;
      }
      return out;
    }
    rest -= d;
  }
  return out;
}

/** Ease-in-out (Smoothstep): bleibt fuer bestehende Aufrufer/Tests exportiert. */
export function easeInOut(u: number): number {
  const t = Math.max(0, Math.min(1, u));
  return t * t * (3 - 2 * t);
}

interface TrapSample { s: number; speedFrac: number; accelPhase: number }
const trapOut: TrapSample = { s: 0, speedFrac: 0, accelPhase: 0 };

/** Trapez-Profil: Antritt (240ms) -> konstante Fahrt -> weiches Abbremsen (300ms), Zero-GC via out-Parameter. */
function trapezoidDistance(elapsed: number, dur: number, len: number, rIn: number, rOut: number, out: TrapSample = trapOut): TrapSample {
  if (dur <= 1e-6 || len <= 1e-6) {
    out.s = len;
    out.speedFrac = 0;
    out.accelPhase = 0;
    return out;
  }
  const t = Math.max(0, Math.min(dur, elapsed));
  const area = Math.max(1e-6, dur - 0.5 * rIn - 0.5 * rOut);
  const vCruise = len / area;
  let s = 0;
  let speedFrac = 1;
  let accelPhase = 0;
  if (rIn > 1e-6 && t < rIn) {
    const q = t / rIn;
    s = 0.5 * vCruise * rIn * q * q;
    speedFrac = q;
    accelPhase = 1 - q;
  } else if (rOut > 1e-6 && t > dur - rOut) {
    const tDec = t - (dur - rOut);
    const q = Math.min(1, tDec / rOut);
    const sBefore = 0.5 * vCruise * rIn + vCruise * Math.max(0, dur - rIn - rOut);
    s = sBefore + vCruise * (tDec - (tDec * tDec) / (2 * rOut));
    speedFrac = 1 - q;
    accelPhase = -(1 - q);
  } else {
    s = 0.5 * vCruise * rIn + vCruise * (t - rIn);
    speedFrac = 1;
    accelPhase = 0;
  }
  out.s = Math.min(len, Math.max(0, s));
  out.speedFrac = speedFrac;
  out.accelPhase = accelPhase;
  return out;
}

const tmpDir: WalkPoint = { x: 1, y: 0 };
const tmpPt: WalkPoint = { x: 0, y: 0 };

function snapTrack(tr: WalkTrack, x: number, y: number): void {
  tr.x = x;
  tr.y = y;
  tr.route = null;
  tr.s = 0;
  tr.len = 0;
  tr.elapsed = 0;
  tr.dur = 0;
  tr.rampIn = 0;
  tr.rampOut = 0;
  tr.strideDist = 0;
  tr.speedFrac = 0;
  tr.accelPhase = 0;
}

function beginRoute(tr: WalkTrack, route: WalkPoint[], keepMomentum: boolean): void {
  const clean: WalkPoint[] = [];
  for (const p of softRoute(route)) {
    const last = clean[clean.length - 1];
    if (!last || Math.hypot(last.x - p.x, last.y - p.y) > 1e-6) clean.push({ x: p.x, y: p.y });
  }
  const len = routeLength(clean);
  if (clean.length < 2 || len < 1e-4) {
    tr.route = null;
    tr.speedFrac = 0;
    tr.accelPhase = 0;
    return;
  }
  tr.route = clean;
  tr.len = len;
  tr.s = 0;
  tr.elapsed = 0;
  const dur = walkSeconds(len);
  tr.dur = dur;
  tr.rampIn = keepMomentum ? 0 : Math.min(HERO_WALK_RAMP_IN, dur * 0.25);
  tr.rampOut = Math.min(HERO_WALK_RAMP_OUT, dur * 0.3);
  if (!keepMomentum) tr.strideDist = 0;
  tmpDir.x = tr.dirX;
  tmpDir.y = tr.dirY;
  segmentDirectionAt(clean, 0, tmpDir);
  tr.dirX = tmpDir.x;
  tr.dirY = tmpDir.y;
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

/** Ein Animationsschritt. Liefert die angezeigte Position (Zero-GC: tr selbst). */
export function advanceWalkTrack(tr: WalkTrack, tgt: WalkTarget, dt: number): WalkPoint {
  const stepDt = Math.min(HERO_WALK_DT_CAP, Math.max(0, dt));
  if (!tr.seen) {
    tr.seen = true;
    tr.tx = tgt.x;
    tr.ty = tgt.y;
    tr.seq = tgt.seq;
    snapTrack(tr, tgt.x, tgt.y);
    return tr;
  }
  const wasMoving = tr.route !== null && tr.speedFrac > 0.2;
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
      snapTrack(tr, tgt.x, tgt.y);
    } else if (pathFits && seqAdvanced) {
      const route: WalkPoint[] = [{ x: tr.x, y: tr.y }];
      const start = path![0];
      let idx = 1;
      if (Math.hypot(start.x - tr.x, start.y - tr.y) > 0.05) {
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
      beginRoute(tr, route, wasMoving);
      if (!tr.route) snapTrack(tr, tgt.x, tgt.y);
    } else if (jump > HERO_SNAP_DIST || !seqAdvanced) {
      snapTrack(tr, tgt.x, tgt.y);
    } else {
      beginRoute(tr, [{ x: tr.x, y: tr.y }, { x: tgt.x, y: tgt.y }], wasMoving);
    }
    tr.seq = tgt.seq;
  } else if ((tgt.playerSwitched || tgt.reducedMotion) && tr.route) {
    snapTrack(tr, tgt.x, tgt.y);
  }

  if (tr.route) {
    const prevS = tr.s;
    tr.elapsed += stepDt;
    if (tr.elapsed >= tr.dur) {
      tr.strideDist += Math.max(0, tr.len - prevS);
      tr.x = tr.tx;
      tr.y = tr.ty;
      tr.s = tr.len;
      tr.route = null;
      tr.speedFrac = 0;
      tr.accelPhase = 0;
    } else {
      const prof = trapezoidDistance(tr.elapsed, tr.dur, tr.len, tr.rampIn, tr.rampOut);
      const ds = Math.max(0, prof.s - prevS);
      tr.s = prof.s;
      tr.strideDist += ds;
      tr.speedFrac = prof.speedFrac;
      tr.accelPhase = prof.accelPhase;
      tmpDir.x = tr.dirX;
      tmpDir.y = tr.dirY;
      segmentDirectionAt(tr.route, tr.s, tmpDir);
      tr.dirX = tmpDir.x;
      tr.dirY = tmpDir.y;
      const p = pointAlongRoute(tr.route, tr.s, tmpPt);
      tr.x = p.x;
      tr.y = p.y;
    }
  }
  return tr;
}

export function walkTrackMoving(tr: WalkTrack): boolean {
  return tr.route !== null;
}

/** Bilineare Hoeheninterpolation ueber die 4 Nachbarfelder (keine Huegel-Spruenge an Feldgrenzen). */
export function sampleInterpolatedLift(
  x: number,
  y: number,
  liftAt: (gx: number, gy: number) => number,
): number {
  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const fx = x - x0;
  const fy = y - y0;
  const l00 = liftAt(x0, y0);
  if (fx === 0 && fy === 0) return l00;
  const l10 = liftAt(x0 + 1, y0);
  const l01 = liftAt(x0, y0 + 1);
  const l11 = liftAt(x0 + 1, y0 + 1);
  const top = l00 + (l10 - l00) * fx;
  const bot = l01 + (l11 - l01) * fx;
  return top + (bot - top) * fy;
}

export interface GallopPose {
  lift: number;
  breath: number;
  lean: number;
  shadowScale: number;
}

const sharedPose: GallopPose = { lift: 0, breath: 0, lean: 0, shadowScale: 1 };

/** Stand im Galoppzyklus: zwei Schritte sind ein Zyklus, Beine und Koerper teilen sich den Takt. */
export function heroGaitPhase(tr: WalkTrack): number {
  return (tr.strideDist * HERO_WALK_STEPS_PER_TILE) / 2;
}

/** 4-Phasen-Galopp gekoppelt an die zurueckgelegte Strecke (~2 Schritte/Feld), Zero-GC. */
export function heroGallopPose(tr: WalkTrack, timeSec: number, heroIdx: number, reducedMotion = false): GallopPose {
  if (reducedMotion) {
    sharedPose.lift = 0;
    sharedPose.breath = 0;
    sharedPose.lean = 0;
    sharedPose.shadowScale = 1;
    return sharedPose;
  }
  if (tr.route !== null) {
    const phase = heroGaitPhase(tr) * Math.PI * 2;
    const s = Math.sin(phase);
    const c = Math.cos(phase);
    const amp = 0.35 + 0.65 * tr.speedFrac;
    // Max-Grenzwert ow_grd <= 2px: knackige Huf-Federung (<=1.4px) statt Schweben
    const lift = Math.max(0, s) * 1.4 * amp;
    sharedPose.lift = lift;
    sharedPose.breath = -c * 0.012 * amp;
    sharedPose.lean = tr.speedFrac * 0.02 + tr.accelPhase * 0.05 - c * 0.035 * amp;
    sharedPose.shadowScale = 1 - (lift / 1.4) * 0.14;
  } else {
    const idle = Math.sin(timeSec * 1.85 + heroIdx * 1.7);
    sharedPose.lift = 0;
    sharedPose.breath = idle * 0.014;
    sharedPose.lean = 0;
    sharedPose.shadowScale = 1;
  }
  return sharedPose;
}

// ── Anzeigeposition des aktiven Helden fuer die Kamera (A2 / GB-92 Zero-GC) ──
const displayHeroObj = { x: 0, y: 0, moving: false };
let hasDisplayHero = false;

export function setHeroDisplayPos(x: number, y: number, moving: boolean): void {
  displayHeroObj.x = x;
  displayHeroObj.y = y;
  displayHeroObj.moving = moving;
  hasDisplayHero = true;
}

export function getHeroDisplayPos(): { x: number; y: number; moving: boolean } | null {
  return hasDisplayHero ? displayHeroObj : null;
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
  cam.x -= ox * alpha;
  cam.y -= oy * alpha;
  return true;
}
