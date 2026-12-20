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
  | "crit"
  | "kill"
  | "shatter"
  | "spell"
  | "wait"
  | "day"
  | "bloodmoon"
  | "victory"
  | "forge"
  | "well"
  | "watchtower"
  | "decree"
  | "council"
  | "stance"
  | "ward"
  | "milestone"
  | "morale"
  | "drill"
  | "wonder"
  | "upgrade"
  | "spec"
  | "garrison"
  | "setbonus"
  | "season"
  | "tribute"
  | "provoke"
  | "burn"
  | "bleed"
  | "branch"
  | "altar"
  | "crypt"
  | "caravan"
  | "mercenary"
  | "ritual"
  | "curse"
  | "relicforge"
  | "boss"
  | "siegehorn"
  | "hover"
  | "transition"
  | "ability"
  | "flank"
  | "shieldwall"
  | "flankblock"
  | "dotTick"
  | "calderDrum"
  | "rune"
  | "merchant"
  | "ignite"
  | "splash"
  | "electrify"
  | "shatterObj"
  | "steam"
  | "freeze"
  | "coopPing"
  | "coopTransfer"
  | "error";

export const SOUND_KINDS: readonly SoundKind[] = [
  "click", "step", "build", "gold", "hit", "crit", "kill", "shatter",
  "spell", "wait", "day", "bloodmoon", "victory", "forge", "well",
  "watchtower", "decree", "council", "stance", "ward", "milestone",
  "morale", "drill", "wonder", "upgrade", "spec", "garrison", "setbonus",
  "season", "tribute", "provoke", "burn", "bleed",
  "branch", "altar", "crypt", "caravan", "mercenary",
  "ritual", "curse", "relicforge", "boss", "siegehorn", "hover", "transition", "ability", "flank", "shieldwall", "flankblock", "dotTick", "calderDrum", "rune", "merchant", "ignite", "splash", "electrify", "shatterObj", "steam", "freeze", "coopPing", "coopTransfer", "error",
] as const;

let ctx: AudioContext | null = null;
let noiseBuf: AudioBuffer | null = null;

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

function getNoiseBuffer(audio: AudioContext): AudioBuffer {
  if (noiseBuf && noiseBuf.sampleRate === audio.sampleRate) return noiseBuf;
  const len = Math.floor(audio.sampleRate * 0.45);
  const buf = audio.createBuffer(1, len, audio.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  noiseBuf = buf;
  return buf;
}

function tone(
  audio: AudioContext,
  freq: number,
  duration: number,
  gainPeak: number,
  type: OscillatorType = "triangle",
  delay = 0,
  endFreq?: number,
  cutoffHz = 1800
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
  filter.Q.setValueAtTime(1.35, now);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(Math.max(0.0001, gainPeak), now + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(filter);
  filter.connect(gain);
  gain.connect(audio.destination);
  osc.start(now);
  osc.stop(now + duration + 0.03);
}

function noiseBurst(
  audio: AudioContext,
  duration: number,
  gainPeak: number,
  filterType: BiquadFilterType,
  freqHz: number,
  q = 1.4,
  delay = 0
) {
  const now = audio.currentTime + delay;
  const src = audio.createBufferSource();
  src.buffer = getNoiseBuffer(audio);
  const filter = audio.createBiquadFilter();
  filter.type = filterType;
  filter.frequency.setValueAtTime(freqHz, now);
  filter.Q.setValueAtTime(q, now);
  const gain = audio.createGain();
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(Math.max(0.0001, gainPeak), now + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  src.connect(filter);
  filter.connect(gain);
  gain.connect(audio.destination);
  src.start(now);
  src.stop(now + duration + 0.02);
}

const COMBAT_SOUNDS = new Set<SoundKind>(["hit", "crit", "kill", "shatter", "spell", "wait", "ward", "morale"]);

/**
 * Grimdark / Diablo- & Warhammer-40k-inspiriertes Layer-Klangprofil:
 * Tiefpass-Oszillatoren + Sub-Bass + gefilterte Rausch-Bursts (Stahl, Stein, Blut, Amboss).
 */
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
      tone(audio, 270, 0.048, v * 0.6, "triangle", 0, 155, 1100);
      noiseBurst(audio, 0.022, v * 0.25, "bandpass", 1800, 2.5);
      break;
    case "step":
      tone(audio, 112, 0.075, v * 0.68, "sine", 0, 56, 620);
      noiseBurst(audio, 0.045, v * 0.3, "lowpass", 680, 1.0, 0.005);
      break;
    case "build":
      tone(audio, 146, 0.13, v * 0.9, "sawtooth", 0, 88, 920);
      noiseBurst(audio, 0.07, v * 0.45, "bandpass", 950, 1.8, 0.01);
      tone(audio, 220, 0.19, v * 0.75, "triangle", 0.09, 174, 1380);
      break;
    case "gold":
      tone(audio, 587, 0.08, v * 0.6, "triangle", 0, 659, 2300);
      tone(audio, 784, 0.15, v * 0.55, "sine", 0.06, 880, 2500);
      noiseBurst(audio, 0.035, v * 0.18, "highpass", 3200, 1.2, 0.02);
      break;
    case "hit":
      // Wuchtiger Stahl-/Blut-Einschlag (Saw + Sub-Bass + Rausch-Knall)
      tone(audio, 134, 0.15, v * 1.1, "sawtooth", 0, 38, 920);
      tone(audio, 76, 0.2, v * 0.95, "sine", 0.008, 28, 420);
      noiseBurst(audio, 0.085, v * 0.6, "bandpass", 1150, 1.3);
      break;
    case "crit":
      // Vernichtender Treffer mit Metall-Klirren
      tone(audio, 150, 0.18, v * 1.15, "sawtooth", 0, 34, 1200);
      tone(audio, 68, 0.24, v * 1.05, "sine", 0.01, 26, 380);
      noiseBurst(audio, 0.11, v * 0.7, "bandpass", 1900, 2.0);
      tone(audio, 740, 0.14, v * 0.4, "triangle", 0.03, 520, 2600);
      break;
    case "kill":
      // Schwerer Fall + dunkler Nachhall
      tone(audio, 96, 0.26, v * 1.05, "sawtooth", 0, 32, 680);
      tone(audio, 58, 0.34, v * 0.95, "sine", 0.02, 24, 340);
      noiseBurst(audio, 0.14, v * 0.55, "lowpass", 720, 1.1, 0.015);
      break;
    case "shatter":
      // Rüstungsbruch: berstendes Eisen + dunkler Fall
      noiseBurst(audio, 0.13, v * 0.75, "bandpass", 2400, 2.4);
      tone(audio, 220, 0.18, v * 0.95, "sawtooth", 0, 62, 1450);
      tone(audio, 92, 0.24, v * 0.85, "sine", 0.04, 36, 480);
      break;
    case "spell":
      tone(audio, 196, 0.22, v * 0.8, "sawtooth", 0, 277, 1350);
      tone(audio, 294, 0.28, v * 0.6, "triangle", 0.07, 415, 1900);
      noiseBurst(audio, 0.16, v * 0.35, "bandpass", 1600, 2.6, 0.03);
      break;
    case "ward":
      tone(audio, 185, 0.2, v * 0.75, "triangle", 0, 247, 1200);
      tone(audio, 277, 0.26, v * 0.55, "sine", 0.08, 370, 1600);
      noiseBurst(audio, 0.09, v * 0.22, "highpass", 2200, 1.8, 0.04);
      break;
    case "morale":
      tone(audio, 147, 0.16, v * 0.8, "sawtooth", 0, 147, 980);
      tone(audio, 220, 0.18, v * 0.75, "triangle", 0.11, 220, 1300);
      tone(audio, 294, 0.28, v * 0.8, "triangle", 0.22, 262, 1500);
      break;
    case "wait":
      tone(audio, 205, 0.1, v * 0.55, "sine", 0, 150, 780);
      break;
    case "forge":
      tone(audio, 165, 0.12, v * 0.95, "sawtooth", 0, 98, 1200);
      noiseBurst(audio, 0.09, v * 0.5, "bandpass", 2600, 3.0, 0.015);
      tone(audio, 622, 0.22, v * 0.55, "triangle", 0.04, 740, 2400);
      tone(audio, 932, 0.26, v * 0.4, "sine", 0.11, 880, 2600);
      break;
    case "drill":
      tone(audio, 130, 0.1, v * 0.9, "sawtooth", 0, 82, 1050);
      noiseBurst(audio, 0.05, v * 0.4, "bandpass", 2100, 2.2, 0.01);
      tone(audio, 260, 0.12, v * 0.7, "triangle", 0.08, 196, 1500);
      tone(audio, 392, 0.18, v * 0.65, "triangle", 0.16, 330, 1800);
      break;
    case "wonder":
      tone(audio, 98, 0.36, v * 0.85, "sine", 0, 110, 700);
      tone(audio, 147, 0.4, v * 0.7, "triangle", 0.08, 175, 1200);
      tone(audio, 294, 0.45, v * 0.55, "sine", 0.18, 330, 1600);
      noiseBurst(audio, 0.25, v * 0.2, "lowpass", 520, 1.2, 0.05);
      break;
    case "well":
      tone(audio, 294, 0.16, v * 0.55, "sine", 0, 349, 1600);
      tone(audio, 392, 0.18, v * 0.55, "sine", 0.09, 440, 1800);
      tone(audio, 587, 0.26, v * 0.45, "sine", 0.18, 659, 2000);
      break;
    case "watchtower":
      tone(audio, 165, 0.18, v * 0.75, "triangle", 0, 196, 1100);
      tone(audio, 247, 0.32, v * 0.75, "triangle", 0.14, 247, 1300);
      break;
    case "decree":
    case "council":
      // Schwerer Kathedralen-/Kronrat-Akkord (D-Moll + Eisen-Glocke)
      tone(audio, 110, 0.26, v * 0.85, "sawtooth", 0, 110, 820);
      tone(audio, 165, 0.28, v * 0.7, "triangle", 0.09, 165, 1150);
      tone(audio, 220, 0.38, v * 0.75, "triangle", 0.18, 208, 1400);
      noiseBurst(audio, 0.06, v * 0.22, "bandpass", 1400, 2.0, 0.02);
      break;
    case "stance":
      tone(audio, 190, 0.08, v * 0.7, "triangle", 0, 240, 1100);
      tone(audio, 260, 0.1, v * 0.55, "sine", 0.06, 220, 1200);
      break;
    case "milestone":
      tone(audio, 220, 0.14, v * 0.75, "triangle", 0, 220, 1300);
      tone(audio, 262, 0.14, v * 0.75, "triangle", 0.1, 262, 1400);
      tone(audio, 330, 0.18, v * 0.8, "triangle", 0.2, 330, 1600);
      tone(audio, 440, 0.34, v * 0.8, "sine", 0.3, 440, 1900);
      break;
    case "error":
      tone(audio, 135, 0.15, v * 0.8, "sawtooth", 0, 84, 720);
      break;
    case "day":
      tone(audio, 147, 0.22, v * 0.8, "triangle", 0, 147, 1000);
      tone(audio, 175, 0.26, v * 0.7, "triangle", 0.13, 175, 1150);
      tone(audio, 220, 0.34, v * 0.75, "sine", 0.26, 220, 1400);
      break;
    case "bloodmoon":
      // Bedrohliches Blutmond-Omen (tiefer Sub-Bass + Tritonus)
      tone(audio, 73, 0.48, v * 0.95, "sawtooth", 0, 69, 540);
      tone(audio, 104, 0.44, v * 0.75, "triangle", 0.12, 98, 860);
      tone(audio, 155, 0.42, v * 0.6, "sine", 0.24, 147, 1100);
      noiseBurst(audio, 0.3, v * 0.28, "lowpass", 420, 1.0, 0.04);
      break;
    case "upgrade":
      // Elite-Aufwertung: schwerer Amboss-Schlag + aufsteigender Gold-Akkord
      noiseBurst(audio, 0.09, v * 0.48, "bandpass", 2400, 3.0);
      tone(audio, 147, 0.14, v * 0.85, "sawtooth", 0, 165, 1100);
      tone(audio, 294, 0.2, v * 0.78, "triangle", 0.08, 330, 1600);
      tone(audio, 440, 0.28, v * 0.7, "sine", 0.16, 440, 2000);
      break;
    case "spec":
      // Helden-Spezialisierung: feierliches dunkles Horn + Quint-Glocke
      tone(audio, 110, 0.28, v * 0.9, "sawtooth", 0, 110, 760);
      tone(audio, 165, 0.3, v * 0.78, "triangle", 0.12, 165, 1200);
      tone(audio, 220, 0.36, v * 0.75, "sine", 0.24, 220, 1600);
      break;
    case "garrison":
      // Truppen-Garnison: gedämpfter Marschschritt + Eisentor
      noiseBurst(audio, 0.07, v * 0.38, "lowpass", 640, 1.4);
      tone(audio, 120, 0.11, v * 0.7, "triangle", 0, 92, 680);
      tone(audio, 160, 0.12, v * 0.65, "triangle", 0.09, 130, 820);
      break;
    case "setbonus":
      // Relikt-Set-Aktivierung: kristalliner Blut-Resonanz-Akkord
      tone(audio, 220, 0.2, v * 0.72, "sine", 0, 220, 1600);
      tone(audio, 330, 0.24, v * 0.74, "triangle", 0.08, 330, 1900);
      tone(audio, 440, 0.32, v * 0.76, "sine", 0.16, 494, 2200);
      break;
    case "season":
      // Jahreszeiten-Wechsel: tiefer Windstoß + getragenes Mark-Horn
      noiseBurst(audio, 0.28, v * 0.24, "bandpass", 520, 1.2);
      tone(audio, 131, 0.34, v * 0.8, "triangle", 0.04, 147, 940);
      tone(audio, 196, 0.36, v * 0.68, "sine", 0.18, 196, 1300);
      break;
    case "tribute":
      // Diplomatie-Tribut: schwerer Münz-Sack + gedämpfter Siegel-Ton
      tone(audio, 520, 0.07, v * 0.65, "triangle", 0, 480, 1900);
      tone(audio, 680, 0.09, v * 0.6, "sine", 0.06, 640, 2100);
      tone(audio, 196, 0.22, v * 0.7, "triangle", 0.14, 175, 1100);
      break;
    case "provoke":
      // Herausforderung: schneidendes Kriegshorn + Stahlklirren
      noiseBurst(audio, 0.08, v * 0.45, "highpass", 2200, 2.2);
      tone(audio, 98, 0.32, v * 0.95, "sawtooth", 0, 110, 720);
      tone(audio, 147, 0.28, v * 0.8, "sawtooth", 0.1, 139, 980);
      break;
    case "burn":
      // Brand-Tick: heißes Knistern + Zischen
      noiseBurst(audio, 0.14, v * 0.42, "bandpass", 1850, 1.6);
      tone(audio, 180, 0.12, v * 0.5, "sawtooth", 0, 95, 920);
      break;
    case "bleed":
      // Blutungs-Tick: dunkler, dumpfer Puls
      noiseBurst(audio, 0.06, v * 0.35, "lowpass", 780, 1.8);
      tone(audio, 96, 0.12, v * 0.75, "sine", 0, 62, 520);
      break;
    case "branch":
      // Fraktions-Techbaum-Verzweigung: tiefer Amboss + triumphale Quinte
      noiseBurst(audio, 0.08, v * 0.45, "bandpass", 2200, 2.8);
      tone(audio, 147, 0.16, v * 0.85, "sawtooth", 0, 147, 980);
      tone(audio, 220, 0.22, v * 0.8, "triangle", 0.09, 262, 1450);
      tone(audio, 330, 0.34, v * 0.78, "sine", 0.18, 392, 1900);
      break;
    case "altar":
      // Blutaltar: dunkler Tritonus-Chor + Sub-Bass-Puls
      tone(audio, 73, 0.42, v * 0.9, "sawtooth", 0, 69, 480);
      tone(audio, 104, 0.38, v * 0.72, "triangle", 0.1, 98, 820);
      tone(audio, 208, 0.32, v * 0.55, "sine", 0.22, 196, 1100);
      break;
    case "crypt":
      // Verfluchte Gruft: schleifender Stein + hohler Nachhall
      noiseBurst(audio, 0.24, v * 0.42, "lowpass", 460, 1.5);
      tone(audio, 82, 0.36, v * 0.8, "triangle", 0.04, 65, 520);
      break;
    case "caravan":
      // Karawane: Holzrad-Knarren + Münz-Klimpern
      noiseBurst(audio, 0.12, v * 0.32, "bandpass", 900, 2.0);
      tone(audio, 587, 0.08, v * 0.65, "triangle", 0.06, 659, 2100);
      tone(audio, 784, 0.11, v * 0.6, "sine", 0.14, 740, 2200);
      break;
    case "mercenary":
      // Söldnerlager: gezogene Klingen + kurzer Marsch-Trommelwirbel
      noiseBurst(audio, 0.09, v * 0.5, "highpass", 2800, 2.6);
      tone(audio, 110, 0.1, v * 0.8, "triangle", 0, 92, 620);
      tone(audio, 110, 0.12, v * 0.82, "triangle", 0.11, 98, 660);
      break;
    case "ritual":
      // Großritual: schwellender arkaner Akkord + Rauschen
      noiseBurst(audio, 0.32, v * 0.26, "bandpass", 1200, 1.8);
      tone(audio, 110, 0.45, v * 0.85, "sawtooth", 0, 147, 780);
      tone(audio, 220, 0.42, v * 0.7, "sine", 0.12, 294, 1500);
      tone(audio, 330, 0.4, v * 0.65, "triangle", 0.24, 440, 2000);
      break;
    case "curse":
      // Verfluchtes Relikt / Fluch: abfallende Dissonanz
      tone(audio, 233, 0.26, v * 0.8, "sawtooth", 0, 139, 980);
      tone(audio, 165, 0.34, v * 0.75, "triangle", 0.08, 98, 720);
      break;
    case "relicforge":
      // Relikt-Schmiede: heller Stahl-Hammer + glühendes Zischen
      noiseBurst(audio, 0.06, v * 0.55, "highpass", 3100, 3.2);
      noiseBurst(audio, 0.18, v * 0.3, "bandpass", 1700, 1.4, 0.08);
      tone(audio, 523, 0.18, v * 0.72, "triangle", 0.02, 587, 2200);
      break;
    case "boss":
      // Welt-Boss-Begegnung: monumentales Tiefhorn + Donnerschlag
      noiseBurst(audio, 0.36, v * 0.5, "lowpass", 360, 1.1);
      tone(audio, 55, 0.6, v * 1.0, "sawtooth", 0, 52, 420);
      tone(audio, 82, 0.54, v * 0.82, "sawtooth", 0.14, 73, 620);
      break;
    case "siegehorn":
      // Belagerungshorn: langgezogener tiefer Hornstoß
      tone(audio, 98, 0.48, v * 0.92, "sawtooth", 0, 104, 680);
      tone(audio, 147, 0.44, v * 0.74, "triangle", 0.06, 155, 980);
      break;
    case "hover":
      tone(audio, 740, 0.03, v * 0.2, "sine", 0, 820, 2600);
      break;
    case "transition":
      noiseBurst(audio, 0.15, v * 0.18, "bandpass", 920, 1.0);
      tone(audio, 196, 0.17, v * 0.34, "triangle", 0, 247, 1100);
      break;
    case "ability":
      noiseBurst(audio, 0.07, v * 0.42, "highpass", 2400, 2.2);
      tone(audio, 330, 0.16, v * 0.72, "sawtooth", 0, 494, 1900);
      tone(audio, 659, 0.14, v * 0.55, "triangle", 0.05, 880, 2800);
      break;
    case "flank":
      noiseBurst(audio, 0.06, v * 0.58, "highpass", 2900, 2.6);
      tone(audio, 440, 0.09, v * 0.68, "sawtooth", 0, 220, 1800);
      tone(audio, 587, 0.12, v * 0.74, "sawtooth", 0.06, 294, 2100);
      break;
    case "shieldwall":
      noiseBurst(audio, 0.08, v * 0.52, "bandpass", 1900, 2.4);
      tone(audio, 220, 0.2, v * 0.7, "triangle", 0, 165, 1400);
      tone(audio, 440, 0.16, v * 0.48, "sine", 0.03, 330, 2200);
      break;
    case "flankblock":
      noiseBurst(audio, 0.07, v * 0.46, "lowpass", 1100, 1.8);
      tone(audio, 147, 0.14, v * 0.65, "triangle", 0, 110, 820);
      break;
    case "dotTick":
      noiseBurst(audio, 0.05, v * 0.26, "highpass", 3100, 2.4);
      tone(audio, 520, 0.06, v * 0.28, "sine", 0, 390, 1800);
      break;
    case "calderDrum":
      noiseBurst(audio, 0.24, v * 0.36, "lowpass", 320, 1.1);
      tone(audio, 62, 0.42, v * 0.85, "triangle", 0, 49, 360);
      tone(audio, 62, 0.38, v * 0.75, "triangle", 0.22, 46, 340);
      break;
    case "rune":
      tone(audio, 587, 0.22, v * 0.6, "sine", 0, 880, 3200);
      tone(audio, 880, 0.28, v * 0.48, "triangle", 0.06, 1175, 3600);
      break;
    case "merchant":
      tone(audio, 1318, 0.07, v * 0.48, "sine", 0, 1568, 3800);
      tone(audio, 1760, 0.1, v * 0.42, "triangle", 0.05, 2093, 4200);
      break;
    case "ignite":
      noiseBurst(audio, 0.28, v * 0.65, "lowpass", 780, 0.9);
      noiseBurst(audio, 0.22, v * 0.42, "bandpass", 1800, 1.5, 0.04);
      tone(audio, 110, 0.24, v * 0.78, "sawtooth", 0, 65, 520);
      break;
    case "splash":
      noiseBurst(audio, 0.22, v * 0.55, "bandpass", 1150, 0.8);
      tone(audio, 320, 0.12, v * 0.35, "sine", 0, 190, 900);
      break;
    case "electrify":
      noiseBurst(audio, 0.18, v * 0.6, "highpass", 2900, 2.8);
      tone(audio, 980, 0.08, v * 0.62, "sawtooth", 0, 420, 3400);
      tone(audio, 1240, 0.12, v * 0.55, "square", 0.06, 310, 3200);
      break;
    case "shatterObj":
      noiseBurst(audio, 0.2, v * 0.72, "bandpass", 950, 1.2);
      noiseBurst(audio, 0.14, v * 0.5, "highpass", 2200, 2.0, 0.04);
      tone(audio, 140, 0.16, v * 0.7, "triangle", 0, 58, 520);
      break;
    case "steam":
      noiseBurst(audio, 0.34, v * 0.48, "highpass", 2600, 1.1);
      break;
    case "freeze":
      tone(audio, 1046, 0.12, v * 0.52, "sine", 0, 1568, 4000);
      tone(audio, 1396, 0.18, v * 0.48, "triangle", 0.05, 2093, 4200);
      noiseBurst(audio, 0.12, v * 0.35, "highpass", 3600, 3.0, 0.03);
      break;
    case "coopPing":
      tone(audio, 880, 0.1, v * 0.48, "sine", 0, 1175, 3400);
      tone(audio, 1175, 0.14, v * 0.38, "triangle", 0.07, 1318, 3600);
      break;
    case "coopTransfer":
      tone(audio, 659, 0.09, v * 0.48, "triangle", 0, 880, 2800);
      tone(audio, 988, 0.14, v * 0.48, "sine", 0.06, 1318, 3400);
      break;
    case "victory":
      tone(audio, 147, 0.18, v * 0.85, "sawtooth", 0, 147, 980);
      tone(audio, 220, 0.18, v * 0.8, "triangle", 0.14, 220, 1300);
      tone(audio, 262, 0.22, v * 0.8, "triangle", 0.28, 262, 1500);
      tone(audio, 294, 0.46, v * 0.9, "triangle", 0.42, 294, 1700);
      break;
  }
}

// ── Prozedurale Dark-Ambient-Klangfläche (abschaltbar) ──
let ambientNodes: { osc1: OscillatorNode; osc2: OscillatorNode; gain: GainNode } | null = null;

export function setAmbient(enabled: boolean, volume = 0.25, mode: "normal" | "bloodmoon" | "combat" = "normal") {
  if (typeof window === "undefined") return;
  if (!enabled) {
    if (ambientNodes) {
      try {
        ambientNodes.osc1.stop();
        ambientNodes.osc2.stop();
        ambientNodes.gain.disconnect();
      } catch {}
      ambientNodes = null;
    }
    return;
  }
  const audio = getAudioContext();
  if (!audio) return;
  if (ambientNodes) {
    ambientNodes.gain.gain.setTargetAtTime(Math.max(0.01, Math.min(0.12, volume * 0.08)), audio.currentTime, 0.4);
    return;
  }
  try {
    const filter = audio.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = mode === "bloodmoon" ? 190 : mode === "combat" ? 260 : 210;
    const gain = audio.createGain();
    gain.gain.value = Math.max(0.01, Math.min(0.12, volume * 0.08));
    const osc1 = audio.createOscillator();
    osc1.type = "sawtooth";
    osc1.frequency.value = mode === "bloodmoon" ? 55 : 65.4;
    const osc2 = audio.createOscillator();
    osc2.type = "triangle";
    osc2.frequency.value = mode === "bloodmoon" ? 77.8 : 98.0;
    osc1.connect(filter);
    osc2.connect(filter);
    filter.connect(gain);
    gain.connect(audio.destination);
    osc1.start();
    osc2.start();
    ambientNodes = { osc1, osc2, gain };
  } catch {}
}
