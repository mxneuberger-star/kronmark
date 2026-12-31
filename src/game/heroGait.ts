// Galopp aus dem gemalten Ritterbild: Beine, Umhang und Fahne werden als Teile bewegt und einmal je Phase vorgemalt.
// Reine Darstellung. Masse beziehen sich auf das Bild 276×320 (Blick nach rechts).

const W = 276;
const H = 320;
/** Platz unter den Hufen: Ein gestrecktes Bein reicht tiefer als im gemalten Bild. */
export const GAIT_TALL = 1.05;
/** Bilder je Galoppzyklus und Stufen der Beinarbeit (0 Stand, 1 Anlauf, 2 voller Lauf). */
export const GAIT_FRAMES = 12;
const LEVELS = [0, 0.5, 1];

/** Umriss, Huefte, Knie und Takt je Bein. Ferne Beine zuerst, damit die nahen davor liegen. */
const LEGS = [
  { shape: [100, 205, 137, 205, 137, 262, 147, 280, 147, 304, 120, 304, 116, 276, 103, 262], hip: [125, 234], knee: [122, 262], beat: 0.12 },
  { shape: [200, 205, 236, 222, 242, 250, 236, 272, 228, 296, 204, 296, 206, 262, 200, 240], hip: [213, 236], knee: [231, 252], beat: 0.62 },
  { shape: [66, 205, 108, 205, 106, 246, 84, 282, 82, 308, 56, 308, 56, 280, 66, 240], hip: [90, 226], knee: [73, 266], beat: 0 },
  { shape: [158, 205, 200, 205, 198, 262, 203, 282, 206, 297, 220, 303, 220, 320, 192, 320, 186, 288, 172, 246, 158, 240], hip: [178, 232], knee: [192, 268], beat: 0.5 },
] as const;
/** Unterkante des Rumpfs: alles darunter gehoert den Beinen. */
const BODY = [0, 0, W, 0, W, 236, 222, 236, 200, 241, 176, 243, 158, 247, 140, 243, 118, 242, 104, 232, 84, 226, 62, 234, 0, 234];

/** Wo die Beine gerade sind: Schwung der Huefte und Beugen des Knies in Bogenmass. */
export function legSwing(beat: number, phase: number, amount: number): { hip: number; knee: number } {
  const a = (phase - beat) * Math.PI * 2;
  return { hip: Math.sin(a) * -0.42 * amount, knee: Math.max(0, Math.cos(a)) * 0.62 * amount };
}

const cache = new Map<string, HTMLCanvasElement>();

function trace(g: CanvasRenderingContext2D, pts: readonly number[]) {
  g.beginPath();
  for (let i = 0; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]);
  g.closePath();
}

function turn(g: CanvasRenderingContext2D, at: readonly number[], angle: number) {
  g.translate(at[0], at[1]);
  g.rotate(angle);
  g.translate(-at[0], -at[1]);
}

/** Hufe in der Reihenfolge von LEGS: gemalte Lage und Boden darunter. */
const HOOVES = [[134, 303, 303], [217, 295, 312], [69, 307, 307], [206, 318, 318]] as const;
export interface HoofPrint { x: number; ground: number; gap: number }
export interface GaitStep { frame: number; level: number; dip: number; hooves: HoofPrint[] }
const steps = new Map<number, GaitStep>();

/**
 * Schritt zu Phase und Tempo. Angewinkelte Beine sind kuerzer: `dip` senkt den Reiter so weit, dass immer
 * mindestens ein Huf den Boden beruehrt, `gap` ist der Rest bis zum Boden. Masse in Bildpunkten des 276×320-Bilds.
 */
export function gaitStep(phase: number, speed: number): GaitStep {
  const frame = Math.floor((((phase % 1) + 1) % 1) * GAIT_FRAMES);
  const level = speed <= 0 ? 0 : speed < 0.6 ? 1 : 2;
  const known = steps.get(level * GAIT_FRAMES + frame);
  if (known) return known;
  const at = HOOVES.map(([px, py, ground], i) => {
    const { hip, knee } = legSwing(LEGS[i].beat, frame / GAIT_FRAMES, LEVELS[level]);
    let x: number = px, y: number = py;
    for (const [joint, angle] of [[LEGS[i].knee, knee], [LEGS[i].hip, hip]] as const) {
      const dx = x - joint[0], dy = y - joint[1];
      x = joint[0] + dx * Math.cos(angle) - dy * Math.sin(angle);
      y = joint[1] + dx * Math.sin(angle) + dy * Math.cos(angle);
    }
    return { x, ground, gap: ground - y };
  });
  const dip = Math.min(...at.map((h) => h.gap));
  const step = { frame, level, dip, hooves: at.map((h) => ({ ...h, gap: h.gap - dip })) };
  steps.set(level * GAIT_FRAMES + frame, step);
  return step;
}

/** Fertiges Bild fuer diese Phase (0..1) und dieses Tempo (0..1). `key` unterscheidet die Ritter. */
export function gaitFrame(img: HTMLImageElement | HTMLCanvasElement, key: string, phase: number, speed: number): HTMLCanvasElement {
  const { frame: f, level } = gaitStep(phase, speed);
  const id = `${key}|${level}|${f}`;
  const known = cache.get(id);
  if (known) return known;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H * GAIT_TALL;
  const g = c.getContext("2d")!;
  const amount = LEVELS[level];
  const p = f / GAIT_FRAMES;
  for (const leg of LEGS) {
    const { hip, knee } = legSwing(leg.beat, p, amount);
    g.save();
    turn(g, leg.hip, hip);
    // Unterschenkel zuerst, der Oberschenkel deckt das Gelenk ab.
    for (const lower of [true, false]) {
      g.save();
      if (lower) turn(g, leg.knee, knee);
      trace(g, leg.shape);
      g.clip();
      g.beginPath();
      if (lower) g.rect(-W, leg.knee[1] - 3, W * 3, H);
      else g.rect(0, 0, W, leg.knee[1] + 3);
      g.clip();
      g.drawImage(img, 0, 0, W, H);
      g.restore();
    }
    g.restore();
  }
  g.save();
  trace(g, BODY);
  g.clip();
  // Umhang links und Fahne rechts oben wehen in schmalen Streifen, je weiter aussen, desto staerker.
  const cloth = 2 + amount * 3.5;
  const wave = (d: number, span: number) => Math.sin(p * Math.PI * 2 - (d / span) * 4) * cloth * (d / span);
  for (let x = 0; x < 72; x += 2) g.drawImage(img, x, 0, 2, H, x, wave(72 - x, 72), 2, H);
  g.drawImage(img, 72, 0, 108, H, 72, 0, 108, H);
  for (let x = 180; x < W; x += 2) {
    g.drawImage(img, x, 0, 2, 110, x, wave(x - 180, W - 180), 2, 110);
    g.drawImage(img, x, 110, 2, H - 110, x, 110, 2, H - 110);
  }
  g.restore();
  cache.set(id, c);
  return c;
}
