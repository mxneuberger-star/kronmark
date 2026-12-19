export interface SoundSettings {
  enabled: boolean;
  volume: number; // 0..1
  uiSfx?: boolean;
  combatSfx?: boolean;
}

export type SoundKind =
  | "click"
  | "step"
  | "build"
  | "gold"
  | "hit"
  | "spell"
  | "wait"
  | "day"
  | "victory"
  | "forge"
  | "well"
  | "watchtower"
  | "decree"
  | "stance"
  | "ward"
  | "milestone"
  | "morale"
  | "drill"
  | "wonder"
  | "error";

let ctx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const Ctor =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  if (!ctx) ctx = new Ctor();
  if (ctx.state === "suspended") {
    void ctx.resume().catch(() => {});
  }
  return ctx;
}

function tone(
  audio: AudioContext,
  freq: number,
  duration: number,
  gainPeak: number,
  type: OscillatorType = "triangle",
  delay = 0,
  endFreq?: number,
  cutoffHz = 1850
) {
  const now = audio.currentTime + delay;
  const osc = audio.createOscillator();
  const filter = audio.createBiquadFilter();
  const gain = audio.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (endFreq != null) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(24, endFreq), now + duration);
  }
  filter.type = "lowpass";
  filter.frequency.setValueAtTime(cutoffHz, now);
  filter.Q.setValueAtTime(1.2, now);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(Math.max(0.0001, gainPeak), now + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(filter);
  filter.connect(gain);
  gain.connect(audio.destination);
  osc.start(now);
  osc.stop(now + duration + 0.03);
}

const COMBAT_SOUNDS = new Set<SoundKind>(["hit", "spell", "wait", "ward", "morale"]);

/** Grimdark / Diablo- & Warhammer-inspiriertes Klangprofil (tief, metallisch, Moll-/Tritonus-Klangfarben). */
export function playSound(kind: SoundKind, settings: SoundSettings): void {
  if (!settings.enabled || settings.volume <= 0) return;
  const isCombat = COMBAT_SOUNDS.has(kind);
  if (isCombat && settings.combatSfx === false) return;
  if (!isCombat && settings.uiSfx === false) return;

  const audio = getAudioContext();
  if (!audio) return;
  const v = Math.min(1, Math.max(0, settings.volume)) * 0.28;

  switch (kind) {
    case "click":
      // Dunkler Eisen-/Stein-Klick
      tone(audio, 280, 0.05, v * 0.65, "triangle", 0, 165, 1100);
      break;
    case "step":
      // Schwerer Stiefeltritt
      tone(audio, 118, 0.075, v * 0.7, "sine", 0, 62, 650);
      break;
    case "build":
      // Schwerer Hammer auf Stein & Eisen
      tone(audio, 146, 0.12, v * 0.9, "sawtooth", 0, 92, 950);
      tone(audio, 220, 0.18, v * 0.75, "triangle", 0.09, 174, 1400);
      break;
    case "gold":
      // Schweres Münzklimpern in dunklerer Lage
      tone(audio, 587, 0.08, v * 0.6, "triangle", 0, 659, 2400);
      tone(audio, 784, 0.15, v * 0.55, "sine", 0.06, 880, 2600);
      break;
    case "hit":
      // Wuchtiger Blut-/Stahl-Einschlag mit Sub-Bass
      tone(audio, 132, 0.15, v * 1.1, "sawtooth", 0, 38, 920);
      tone(audio, 78, 0.19, v * 0.95, "sine", 0.01, 30, 420);
      break;
    case "spell":
      // Düsterer arkaner Impuls mit Tritonus-Obertönen
      tone(audio, 196, 0.22, v * 0.8, "sawtooth", 0, 277, 1350);
      tone(audio, 294, 0.28, v * 0.6, "triangle", 0.07, 415, 1900);
      break;
    case "ward":
      // Tiefe Eisen-Aegis-Resonanz
      tone(audio, 185, 0.2, v * 0.75, "triangle", 0, 247, 1200);
      tone(audio, 277, 0.26, v * 0.55, "sine", 0.08, 370, 1600);
      break;
    case "morale":
      // Kriegshorn in D-Moll
      tone(audio, 147, 0.16, v * 0.8, "sawtooth", 0, 147, 980);
      tone(audio, 220, 0.18, v * 0.75, "triangle", 0.11, 220, 1300);
      tone(audio, 294, 0.28, v * 0.8, "triangle", 0.22, 262, 1500);
      break;
    case "wait":
      tone(audio, 210, 0.1, v * 0.55, "sine", 0, 155, 800);
      break;
    case "forge":
      // Glühender Runen-Amboss
      tone(audio, 165, 0.12, v * 0.95, "sawtooth", 0, 98, 1200);
      tone(audio, 622, 0.22, v * 0.55, "triangle", 0.04, 740, 2400);
      tone(audio, 932, 0.26, v * 0.4, "sine", 0.11, 880, 2600);
      break;
    case "drill":
      // Schwert- & Schild-Takt des Veteranen-Drills
      tone(audio, 130, 0.1, v * 0.9, "sawtooth", 0, 82, 1050);
      tone(audio, 260, 0.12, v * 0.7, "triangle", 0.08, 196, 1500);
      tone(audio, 392, 0.18, v * 0.65, "triangle", 0.16, 330, 1800);
      break;
    case "wonder":
      // Tiefes Monolith-/Wahrzeichen-Dröhnen
      tone(audio, 98, 0.34, v * 0.85, "sine", 0, 110, 700);
      tone(audio, 147, 0.38, v * 0.7, "triangle", 0.08, 175, 1200);
      tone(audio, 294, 0.42, v * 0.55, "sine", 0.18, 330, 1600);
      break;
    case "well":
      // Gedämpfte dunkle Quell-Harfe
      tone(audio, 294, 0.16, v * 0.55, "sine", 0, 349, 1600);
      tone(audio, 392, 0.18, v * 0.55, "sine", 0.09, 440, 1800);
      tone(audio, 587, 0.26, v * 0.45, "sine", 0.18, 659, 2000);
      break;
    case "watchtower":
      // Tiefes Späher-Horn
      tone(audio, 165, 0.18, v * 0.75, "triangle", 0, 196, 1100);
      tone(audio, 247, 0.32, v * 0.75, "triangle", 0.14, 247, 1300);
      break;
    case "decree":
      // Schwerer Kathedralen-/Kronrat-Akkord (D-Moll)
      tone(audio, 110, 0.24, v * 0.85, "sawtooth", 0, 110, 820);
      tone(audio, 165, 0.26, v * 0.7, "triangle", 0.09, 165, 1150);
      tone(audio, 220, 0.36, v * 0.75, "triangle", 0.18, 208, 1400);
      break;
    case "stance":
      // Rüstungs- & Marschwechsel
      tone(audio, 190, 0.08, v * 0.7, "triangle", 0, 240, 1100);
      tone(audio, 260, 0.1, v * 0.55, "sine", 0.06, 220, 1200);
      break;
    case "milestone":
      // Dunkle Entdecker-Fanfare (Moll -> Quinte)
      tone(audio, 220, 0.14, v * 0.75, "triangle", 0, 220, 1300);
      tone(audio, 262, 0.14, v * 0.75, "triangle", 0.1, 262, 1400);
      tone(audio, 330, 0.18, v * 0.8, "triangle", 0.2, 330, 1600);
      tone(audio, 440, 0.34, v * 0.8, "sine", 0.3, 440, 1900);
      break;
    case "error":
      tone(audio, 135, 0.15, v * 0.8, "sawtooth", 0, 84, 720);
      break;
    case "day":
      // Tiefe Kriegsglocke zum Tagesanbruch (D-Moll)
      tone(audio, 147, 0.2, v * 0.8, "triangle", 0, 147, 1000);
      tone(audio, 175, 0.24, v * 0.7, "triangle", 0.13, 175, 1150);
      tone(audio, 220, 0.32, v * 0.75, "sine", 0.26, 220, 1400);
      break;
    case "victory":
      // Düstere Imperiale Siegesfanfare
      tone(audio, 147, 0.18, v * 0.85, "sawtooth", 0, 147, 980);
      tone(audio, 220, 0.18, v * 0.8, "triangle", 0.14, 220, 1300);
      tone(audio, 262, 0.22, v * 0.8, "triangle", 0.28, 262, 1500);
      tone(audio, 294, 0.44, v * 0.9, "triangle", 0.42, 294, 1700);
      break;
  }
}
