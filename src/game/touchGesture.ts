/**
 * Fingergesten ohne Browserbezug: ein Finger verschiebt, zwei Finger zoomen und verschieben, kurzes Antippen ist ein Tipp.
 * Kennt keine Felder. Welches Feld unter dem Finger liegt, sagen allein pickTile (Karte) und pickCell (Kampf).
 */
export interface GestureMove {
  dx: number;
  dy: number;
  /** Abstand der Finger im Verhältnis zum letzten Ereignis, 1 = kein Zoom. */
  ratio: number;
  /** Mittelpunkt der Finger, um ihn wird gezoomt. */
  mx: number;
  my: number;
}

/** Ein Finger rollt beim Tippen leicht ab: Bis zu dieser Strecke bleibt es ein Tipp. */
export const TAP_SLOP_PX = 12;

export class TouchGesture {
  private readonly fingers = new Map<number, { x: number; y: number }>();
  private startX = 0;
  private startY = 0;
  private tap = false;

  get active(): boolean {
    return this.fingers.size > 0;
  }

  down(id: number, x: number, y: number): void {
    this.tap = this.fingers.size === 0;
    this.fingers.set(id, { x, y });
    this.startX = x;
    this.startY = y;
  }

  move(id: number, x: number, y: number): GestureMove | null {
    const finger = this.fingers.get(id);
    if (!finger) return null;
    if (this.tap && Math.hypot(x - this.startX, y - this.startY) <= TAP_SLOP_PX) return null;
    this.tap = false;
    const before = this.span();
    finger.x = x;
    finger.y = y;
    const after = this.span();
    return {
      dx: after.mx - before.mx,
      dy: after.my - before.my,
      ratio: before.dist > 0 && after.dist > 0 ? after.dist / before.dist : 1,
      mx: after.mx,
      my: after.my,
    };
  }

  /** Finger weg. true = es war ein Tipp. Bricht der Browser die Geste ab (cancelled), ist es nie einer. */
  up(id: number, cancelled = false): boolean {
    if (!this.fingers.delete(id)) return false;
    const tapped = this.tap && !cancelled;
    this.tap = false;
    return tapped;
  }

  private span(): { mx: number; my: number; dist: number } {
    const [a, b] = [...this.fingers.values()];
    if (!b) return { mx: a.x, my: a.y, dist: 0 };
    return { mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2, dist: Math.hypot(a.x - b.x, a.y - b.y) };
  }
}

/** Kurzer Impuls als Bestätigung, wo das Gerät ihn kann. */
export function tapPulse(): void {
  if (typeof navigator !== "undefined") navigator.vibrate?.(12);
}
