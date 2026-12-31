import type { AnimState } from "./spriteSheet";

/**
 * Wo die gemalten Figuren stehen: je Fuß oder Huf Mitte, Sohle und halbe Breite als Anteil des Bildes.
 * Die Füße stehen schräg im Raum, deshalb liegt jede Sohle auf anderer Höhe. Nur ein Fußpunkt je Bild
 * lässt die hinteren Füße schweben. Geprüft gegen die Bilder in scripts/pruefungen/fuesse.mts.
 */
export type Foot = readonly [x: number, y: number, half: number];
export const STANCE: Record<string, readonly Foot[]> = {
  pike: [[0.315, 0.96, 0.06], [0.76, 0.944, 0.095]],
  bow: [[0.19, 0.946, 0.05], [0.62, 0.936, 0.075]],
  bandit: [[0.3, 0.96, 0.06], [0.7, 0.905, 0.09]],
  wolf: [[0.157, 0.818, 0.05], [0.4, 0.785, 0.05], [0.555, 0.893, 0.065], [0.82, 0.85, 0.075]],
  ogre: [[0.39, 0.934, 0.09], [0.815, 0.96, 0.12]],
  rider: [[0.11, 0.93, 0.04], [0.245, 0.907, 0.045], [0.52, 0.89, 0.055], [0.67, 0.87, 0.055]],
  wyrm: [[0.27, 0.924, 0.065], [0.53, 0.96, 0.075], [0.655, 0.885, 0.025], [0.83, 0.92, 0.085]],
  alchemist: [[0.44, 0.957, 0.045], [0.76, 0.867, 0.06]],
  automaton: [[0.44, 0.893, 0.11], [0.78, 0.957, 0.07]],
  inquisitor: [[0.4, 0.905, 0.06], [0.71, 0.957, 0.035]],
  "hero-red": [[0.41, 0.883, 0.045], [0.55, 0.848, 0.035], [0.74, 0.863, 0.035]],
  "hero-blue": [[0.23, 0.941, 0.05], [0.42, 0.926, 0.035], [0.68, 0.96, 0.065]],
};

/** Punkt des Bildes, der auf der Feldmitte steht: mitten zwischen den Füßen. */
export function standPoint(feet: readonly Foot[]): { x: number; y: number } {
  const xs = feet.map((f) => f[0]), ys = feet.map((f) => f[1]);
  return { x: 0.25 + (Math.min(...xs) + Math.max(...xs)) / 4, y: (Math.min(...ys) + Math.max(...ys)) / 2 };
}

export interface Pose { lean: number; stretch: number; alpha: number; foot: number }

/**
 * Haltung im Augenblick. Gedreht wird immer um einen Fuß, der am Boden bleibt (foot); im Gehen wechselt er mit
 * jedem Schritt. dir: 1, wenn das Bild ungespiegelt gezeichnet wird; lean gilt schon für das gezeichnete Bild.
 */
export function figurePose(feet: readonly Foot[], state: AnimState, t: number, progress: number, facing: 1 | -1, dir: 1 | -1, still: boolean): Pose {
  const u = Math.max(0, Math.min(1, progress));
  const order = feet.map((_, i) => i).sort((a, b) => (feet[a][0] - feet[b][0]) * dir * facing);
  const back = order[0], front = order[order.length - 1];
  if (state === "walk" && !still) {
    const step = Math.sin(t * 10);
    // Vorneigen hebt den hinteren Fuß, Zurücknehmen den vorderen.
    return { lean: facing * 0.055 * step, stretch: 1 + 0.018 * Math.abs(step), alpha: 1, foot: step >= 0 ? front : back };
  }
  if (state === "attack") {
    const lean = u < 0.4 ? -0.1 * (u / 0.4) : 0.12 * Math.sin(((u - 0.4) / 0.6) * Math.PI);
    return { lean: facing * lean, stretch: 1, alpha: 1, foot: lean < 0 ? back : front };
  }
  if (state === "hit") return { lean: -facing * 0.12 * (1 - u), stretch: 1, alpha: 1, foot: back };
  if (state === "death") return { lean: -facing * 1.35 * Math.min(1, u / 0.7), stretch: 1, alpha: u < 0.8 ? 1 : Math.max(0, 1 - (u - 0.8) / 0.2), foot: back };
  return { lean: 0, stretch: state === "idle" && !still ? 1 + 0.012 * Math.sin(t * 2.6) : 1, alpha: 1, foot: front };
}

/** Verschiebung jedes Fußes gegen seinen Platz am Boden, in Punkten. size: gezeichnete Bildhöhe und -breite. */
export function footLift(feet: readonly Foot[], pose: Pose, dir: 1 | -1, size: number): number[] {
  const p = feet[pose.foot], sin = Math.sin(pose.lean), cos = Math.cos(pose.lean);
  return feet.map((f) => {
    const x = (f[0] - p[0]) * dir * size, y = (f[1] - p[1]) * pose.stretch * size;
    return (f[1] - p[1]) * size - (x * sin + y * cos);
  });
}
