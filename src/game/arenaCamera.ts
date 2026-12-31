/** Kampfkamera: reine Rechnung ohne Browserbezug. Bild, Klick und Namensschilder benutzen dieselbe Umrechnung. */
export interface Point { x: number; y: number }
/** Bildmitte in Punkten der ganzen Kampfszene und Vergrößerung. z = 1 zeigt alles. */
export interface View extends Point { z: number }

export const CAMERA_SPEC = { zoom: 1.45, maxZoom: 2.4, minPairZoom: 1.25, follow: 4.2 } as const;

export const toView = (v: View, w: number, h: number, p: Point): Point => ({ x: (p.x - v.x) * v.z + w / 2, y: (p.y - v.y) * v.z + h / 2 });
export const toScene = (v: View, w: number, h: number, p: Point): Point => ({ x: (p.x - w / 2) / v.z + v.x, y: (p.y - h / 2) / v.z + v.y });

/** Hält das Bild innerhalb der Szene. low: Punkte am unteren Bildrand, die eine Leiste verdeckt; nur dort darf die Szene enden. */
export function clampView(v: View, w: number, h: number, low = 0): View {
  const z = Math.max(1, Math.min(CAMERA_SPEC.maxZoom, v.z)), hx = w / 2 / z, hy = h / 2 / z;
  return { x: Math.max(hx, Math.min(w - hx, v.x)), y: Math.max(hy, Math.min(h - hy + low / z, v.y)), z };
}

/** Ausschnitt, in dem alle Punkte mit Platz für Figur und Namensschild zu sehen sind, höchstens zoom-fach vergrößert. */
export function frameView(points: readonly Point[], w: number, h: number, zoom: number, low = 0): View {
  const xs = points.map((p) => p.x), ys = points.map((p) => p.y);
  const x0 = Math.min(...xs) - w * 0.1, x1 = Math.max(...xs) + w * 0.1;
  const y0 = Math.min(...ys) - h * 0.31, y1 = Math.max(...ys) + h * 0.07;
  const z = Math.max(1, Math.min(zoom, w / (x1 - x0), (h - low) / (y1 - y0)));
  return clampView({ x: (x0 + x1) / 2, y: (y0 + y1) / 2 + low / 2 / z, z }, w, h, low);
}

/** Der Trupp am Zug mit dem nächsten Gegner. Steht der zu weit weg, nur der Trupp, mit Blick in dessen Richtung. */
export function followView(active: Point, foes: readonly Point[], w: number, h: number, zoom: number, low = 0): View {
  let near: Point | null = null, best = Infinity;
  for (const f of foes) {
    const d = Math.hypot(f.x - active.x, (f.y - active.y) * 2);
    if (d < best) { best = d; near = f; }
  }
  if (!near) return frameView([active], w, h, zoom, low);
  const both = frameView([active, near], w, h, zoom, low);
  if (both.z >= Math.min(zoom, CAMERA_SPEC.minPairZoom)) return both;
  return frameView([active, { x: active.x + Math.sign(near.x - active.x) * w * 0.3, y: active.y }], w, h, zoom, low);
}
