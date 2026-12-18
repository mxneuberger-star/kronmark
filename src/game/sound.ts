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
  | "victory";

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
  endFreq?: number
) {
  const now = audio.currentTime + delay;
  const osc = audio.createOscillator();
  const gain = audio.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (endFreq != null) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
  }
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(Math.max(0.0001, gainPeak), now + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(gain);
  gain.connect(audio.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export function playSound(kind: SoundKind, settings: SoundSettings): void {
  if (!settings.enabled || settings.volume <= 0) return;
  const isCombat = kind === "hit" || kind === "spell" || kind === "wait";
  if (isCombat && settings.combatSfx === false) return;
  if (!isCombat && settings.uiSfx === false) return;

  const audio = getAudioContext();
  if (!audio) return;
  const v = Math.min(1, Math.max(0, settings.volume)) * 0.25;

  switch (kind) {
    case "click":
      tone(audio, 520, 0.055, v * 0.6, "triangle", 0, 420);
      break;
    case "step":
      tone(audio, 170, 0.06, v * 0.55, "sine", 0, 110);
      break;
    case "build":
      tone(audio, 220, 0.09, v * 0.8, "triangle", 0, 260);
      tone(audio, 330, 0.14, v * 0.75, "triangle", 0.08, 392);
      break;
    case "gold":
      tone(audio, 880, 0.08, v * 0.65, "sine", 0, 990);
      tone(audio, 1175, 0.14, v * 0.6, "sine", 0.06, 1320);
      break;
    case "hit":
      tone(audio, 160, 0.12, v * 1.0, "sawtooth", 0, 58);
      break;
    case "spell":
      tone(audio, 440, 0.18, v * 0.7, "sine", 0, 740);
      tone(audio, 660, 0.22, v * 0.55, "triangle", 0.07, 990);
      break;
    case "wait":
      tone(audio, 340, 0.09, v * 0.5, "sine", 0, 300);
      break;
    case "day":
      tone(audio, 330, 0.14, v * 0.65, "triangle", 0);
      tone(audio, 440, 0.18, v * 0.65, "triangle", 0.11);
      tone(audio, 554, 0.24, v * 0.6, "triangle", 0.22);
      break;
    case "victory":
      tone(audio, 392, 0.15, v * 0.75, "triangle", 0);
      tone(audio, 494, 0.15, v * 0.75, "triangle", 0.12);
      tone(audio, 587, 0.18, v * 0.8, "triangle", 0.24);
      tone(audio, 784, 0.34, v * 0.85, "triangle", 0.36);
      break;
  }
}
