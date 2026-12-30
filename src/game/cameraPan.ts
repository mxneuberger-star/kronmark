import { fromIso, iso } from "./draw";

export interface CamPos {
  x: number;
  y: number;
}

/**
 * GB-69: Bildschirm = Welt + Kamera (siehe iso() in draw.ts).
 * Wer nach links/oben schauen will (lookX/lookY = -1), muss die Welt nach rechts/unten
 * schieben, also cam.x/cam.y ERHÖHEN. lookX: -1 links, +1 rechts; lookY: -1 oben, +1 unten.
 */
export function applyCameraPan(cam: CamPos, lookX: number, lookY: number, speed: number): void {
  cam.x -= lookX * speed;
  cam.y -= lookY * speed;
}

/** GB-69: Maus-Ziehen — die Karte folgt dem Cursor (Ziehen nach rechts schiebt die Karte nach rechts). */
export function applyCameraDrag(cam: CamPos, dx: number, dy: number): void {
  cam.x += dx;
  cam.y += dy;
}

/** Kartenrand-Begrenzung: der Blickmittelpunkt bleibt auf der Karte (bisher nur beim Rand-Scrollen). */
export function clampCameraToMap(cam: CamPos, viewW: number, viewH: number, mapW: number, mapH: number): void {
  const c = fromIso(viewW / 2, viewH / 2, cam);
  const tx = Math.max(0, Math.min(mapW - 1, c.x));
  const ty = Math.max(0, Math.min(mapH - 1, c.y));
  if (tx !== c.x || ty !== c.y) {
    const a = iso(c.x, c.y, cam);
    const b = iso(tx, ty, cam);
    cam.x += a.x - b.x;
    cam.y += a.y - b.y;
  }
}

/** Kamera nach einem Zoom um ratio: Der Kartenpunkt unter dem Zeiger (mx, my) bleibt an derselben Bildstelle. */
export function zoomCameraAt(cam: { x: number; y: number }, mx: number, my: number, ratio: number): { x: number; y: number } {
  return { x: mx - (mx - cam.x) * ratio, y: my - (my - cam.y) * ratio };
}
