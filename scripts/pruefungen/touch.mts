// Fingergesten: Tipp, Verschieben und Zwei-Finger-Zoom werden sauber getrennt, eine abgebrochene Berührung löst nie etwas aus.
import { TAP_SLOP_PX, TouchGesture } from "../../src/game/touchGesture";

type Check = (name: string, ok: boolean, detail?: string) => void;

export default function (check: Check) {
  const t = new TouchGesture();
  t.down(1, 100, 100);
  const roll = t.move(1, 100 + TAP_SLOP_PX - 1, 100);
  const tapped = t.up(1);
  t.down(1, 100, 100);
  const cancelled = t.up(1, true);
  check("Touch: leichtes Abrollen bleibt ein Tipp, eine abgebrochene Berührung ist keiner", roll === null && tapped && !cancelled && !t.active);

  t.down(1, 100, 100);
  const drag = t.move(1, 140, 90);
  t.move(1, 100, 100);
  check("Touch: Ziehen verschiebt um die volle Strecke und wird auch zurück am Start kein Tipp", drag?.dx === 40 && drag.dy === -10 && drag.ratio === 1 && !t.up(1));

  t.down(1, 100, 100);
  t.down(2, 200, 100);
  const pinch = t.move(2, 300, 100);
  const first = t.up(2);
  const after = t.move(1, 105, 100);
  check("Touch: zwei Finger zoomen um ihre Mitte, der verbleibende Finger verschiebt ohne Sprung und tippt nicht",
    pinch?.ratio === 2 && pinch.mx === 200 && pinch.dx === 50 && !first && after?.dx === 5 && after.ratio === 1 && !t.up(1), JSON.stringify([pinch, after]));
}
