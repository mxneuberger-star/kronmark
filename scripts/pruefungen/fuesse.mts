// Max, 31.12.2026: Einheiten schweben im Kampf. Jeder Fuß in STANCE muss auf der Sohle des Bildes liegen, und in
// jeder Haltung bleibt mindestens ein Fuß am Boden.
import { readFileSync } from "node:fs";
import { inflateSync } from "node:zlib";
import { PAINTED_COMBAT_SPRITES } from "../../src/game/combat25d";
import { figurePose, footLift, STANCE } from "../../src/game/stance";

type Check = (name: string, ok: boolean, detail?: string) => void;

/** Deckkraft je Bildpunkt eines PNG mit 8 Bit und RGBA. */
function alphaOf(file: string): { w: number; h: number; at: (x: number, y: number) => number } {
  const b = readFileSync(file), w = b.readUInt32BE(16), h = b.readUInt32BE(20), parts: Buffer[] = [];
  if (b[24] !== 8 || b[25] !== 6) throw new Error(`${file}: kein RGBA-Bild mit 8 Bit`);
  for (let p = 8; p < b.length; p += b.readUInt32BE(p) + 12) if (b.toString("latin1", p + 4, p + 8) === "IDAT") parts.push(b.subarray(p + 8, p + 8 + b.readUInt32BE(p)));
  const raw = inflateSync(Buffer.concat(parts)), n = w * 4, px = Buffer.alloc(n * h);
  for (let y = 0; y < h; y++) for (let i = 0; i < n; i++) {
    const a = i > 3 ? px[y * n + i - 4] : 0, up = y ? px[(y - 1) * n + i] : 0, c = y && i > 3 ? px[(y - 1) * n + i - 4] : 0;
    const q = a + up - c, da = Math.abs(q - a), db = Math.abs(q - up), dc = Math.abs(q - c);
    px[y * n + i] = raw[y * (n + 1) + 1 + i] + [0, a, up, (a + up) >> 1, da <= db && da <= dc ? a : db <= dc ? up : c][raw[y * (n + 1)]];
  }
  return { w, h, at: (x, y) => px[y * n + x * 4 + 3] };
}

export default function (check: Check) {
  const off: string[] = [];
  let feet = 0;
  for (const [id, def] of Object.entries(PAINTED_COMBAT_SPRITES)) {
    const img = alphaOf(`public/${def.src}`);
    for (const [x, y, half] of STANCE[id] ?? []) {
      feet++;
      let sole = -1;
      for (let px = Math.round((x - half) * img.w); px <= (x + half) * img.w; px++) {
        for (let py = Math.min(img.h - 1, Math.round((y + 0.05) * img.h)); py > sole; py--) if (img.at(px, py) > 60) sole = py;
      }
      const gap = (sole + 1) / img.h - y;
      if (Math.abs(gap) > 0.012) off.push(`${id} bei ${x}: ${(gap * 100).toFixed(1)} %`);
    }
  }
  check("Füße am Boden: jede Figur hat Fußpunkte, und jeder liegt höchstens 1,2 % neben der Sohle im Bild", feet >= 24 && off.length === 0 && Object.keys(PAINTED_COMBAT_SPRITES).every((id) => STANCE[id]?.length >= 2), `${feet} Füße; ${off.join(", ")}`);

  const size = 140, bad: string[] = [];
  for (const [id, stance] of Object.entries(STANCE)) for (const dir of [1, -1] as const) for (const facing of [1, -1] as const) {
    for (let i = 0; i < 40; i++) {
      for (const state of ["idle", "walk", "attack", "hit"] as const) {
        const lift = footLift(stance, figurePose(stance, state, i * 0.05, i / 40, facing, dir, false), dir, size);
        const [low, high] = [Math.min(...lift.map(Math.abs)), Math.max(...lift)];
        if (low > 0.5 || (state === "idle" && Math.max(...lift.map(Math.abs)) > 0.5) || high > 16) bad.push(`${id} ${state} ${i}: ${lift.map((v) => v.toFixed(1)).join("/")}`);
      }
    }
  }
  check("Füße am Boden: im Stand rührt sich kein Fuß, im Gehen und Schlagen bleibt immer einer unten", bad.length === 0, bad.slice(0, 4).join("; "));

  const steps = new Set<number>();
  for (let i = 0; i < 40; i++) steps.add(figurePose(STANCE.pike, "walk", i * 0.05, 0, 1, 1, false).foot);
  check("Füße am Boden: im Gehen wechselt der Standfuß", steps.size === 2, [...steps].join(","));
}
