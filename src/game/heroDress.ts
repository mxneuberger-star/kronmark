// Gewaehltes Aussehen auf dem gemalten Ritter: Umhang und Ruestung umgefaerbt, Kopfschmuck dazugemalt.
// Reine Darstellung. Masse beziehen sich auf das Bild 276×320 (Blick nach rechts); die Fahne behaelt die Farbe des Spielers.
import type { HeroLook } from "./engine";

const W = 276;
const H = 320;
type Rgb = readonly number[];
const rgb = (hex: string): Rgb => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

/** Rechter Rand des Umhangs je Bildzeile: Rueckenlinie des Reiters, darunter der Sattel. */
const capeEdge = (y: number) => (y < 160 ? 134 : y < 180 ? 116 : 116 - (y - 180));

/** Neue Farbe eines Bildpunkts, null: bleibt gemalt. Licht und Falten kommen aus dem Bild. */
export function dyePixel(x: number, y: number, [r, g, b]: Rgb, cloak: Rgb, armor: Rgb): Rgb | null {
  const max = Math.max(r, g, b);
  const sat = max ? (max - Math.min(r, g, b)) / max : 0;
  const cape = y > 92 && y < 222 && x < capeEdge(y) && (sat > 0.56 || (x < 100 && y < 165));
  // Goldsaum: weder rot noch blau, also viel Gruen gegenueber dem Rest. Er bleibt gemalt.
  const part = cape ? clamp01((sat - 0.45) * 5) * (g < max * 0.52 ? 1 : 0) : y > 74 && y < 240 && (x < 172 || y > 116) ? clamp01((0.56 - sat) * 5) * 0.8 : 0;
  if (!part) return null;
  const light = cape ? max / 165 : max / 140;
  const tone = cape ? cloak : armor;
  const old = [r, g, b];
  // Sehr dunkle Farben brauchen etwas Grundhelligkeit, sonst verschwinden die Falten.
  return old.map((v, i) => {
    const t = (tone[i] * 0.88 + 16) * light;
    return v + (Math.min(255, light > 1 ? t + (light - 1) * 70 : t) - v) * part;
  });
}

const done = new Map<string, HTMLCanvasElement>();

/** Ritterbild in den Farben des Spielers, je Aussehen einmal gemalt. */
export function dressKnight(img: HTMLImageElement, key: string, look: HeroLook): HTMLCanvasElement {
  const known = done.get(key);
  if (known) return known;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d")!;
  g.drawImage(img, 0, 0, W, H);
  const cloak = rgb(look.cloak);
  const px = g.getImageData(0, 0, W, H);
  const d = px.data;
  for (let i = 0; i < d.length; i += 4) {
    if (!d[i + 3]) continue;
    const to = dyePixel((i / 4) % W, Math.floor(i / 4 / W), [d[i], d[i + 1], d[i + 2]], cloak, rgb(look.armor));
    if (to) for (let k = 0; k < 3; k++) d[i + k] = to[k];
  }
  g.putImageData(px, 0, 0);
  const tone = (f: number) => `rgb(${cloak.map((v) => Math.min(255, (v * 0.88 + 16) * f)).join()})`;
  const shape = (path: string, fill: string | CanvasGradient) => {
    const p = new Path2D(path);
    g.fillStyle = fill;
    g.fill(p);
    g.strokeStyle = "rgba(18, 10, 8, 0.75)";
    g.lineWidth = 1.4;
    g.stroke(p);
  };
  const across = (x0: number, x1: number, a: string, b: string, z: string) => {
    const l = g.createLinearGradient(x0, 0, x1, 0);
    l.addColorStop(0, a);
    l.addColorStop(0.55, b);
    l.addColorStop(1, z);
    return l;
  };
  if (look.helm === "krone") {
    shape("M133 89L131 74L138 81L141 70L145 80L150 70L152 81L159 75L156 89Q145 93 133 89Z", across(131, 159, "#8a5a1c", "#f6d67c", "#a8742a"));
    g.fillStyle = "#b3202a";
    g.fillRect(143, 84, 4, 4);
  } else if (look.helm === "kapuze") {
    shape("M124 112Q121 78 143 70Q158 72 160 90Q153 82 146 88Q140 98 147 111Q136 118 124 112Z", across(122, 160, tone(0.55), tone(1.25), tone(0.7)));
  } else if (look.helm === "vollhelm") {
    shape("M149 79Q143 67 129 69Q115 73 110 92L116 89L114 101L121 94L122 104Q126 88 138 81Z", across(110, 149, tone(0.6), tone(1.3), tone(0.8)));
  }
  done.set(key, c);
  return c;
}
