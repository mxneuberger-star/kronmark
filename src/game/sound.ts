import type { MusicTrack } from "./music";
import { nowPlaying, playTrack } from "./musicPlayer";
import { holdLines, nowSong, playSong, songFor, speakLines, type SmithLine } from "./ownAudio";

export interface SoundSettings {
  enabled: boolean;
  volume: number; // 0..1
  uiSfx?: boolean;
  combatSfx?: boolean;
  chainHops?: number;
  playerIndex?: number;
  resonanceTriggered?: boolean;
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
  | "synergy"
  | "arrow"
  | "fireball"
  | "energy"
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
  | "oilbarrel"
  | "waterbarrel"
  | "chainlightning"
  | "pillar"
  | "turnswitch"
  | "mapping"
  | "transfer"
  | "relicawaken"
  | "warhorn"
  | "irongong"
  | "titleimpact"
  | "edhover"
  | "edselect"
  | "e33Windup"
  | "e33Impact"
  | "e33HeavyImpact"
  | "debrisWood"
  | "debrisMetal"
  | "wallSlam"
  | "shockwave"
  | "evolve"
  | "transmute"
  | "sealOpen"
  | "sealClose"
  | "finisherHit"
  | "gateBreach"
  | "psyMindRend"
  | "psyTelekinesis"
  | "psyAegis"
  | "psyShatterWill"
  | "psyPrecognition"
  | "psyResonance"
  | "error";

export const SOUND_KINDS: readonly SoundKind[] = [
  "click", "step", "build", "gold", "hit", "crit", "kill", "shatter",
  "spell", "arrow", "fireball", "energy", "wait", "day", "bloodmoon", "victory", "forge", "well",
  "watchtower", "decree", "council", "stance", "ward", "milestone",
  "morale", "drill", "wonder", "upgrade", "spec", "garrison", "setbonus",
  "season", "tribute", "provoke", "burn", "bleed",
  "branch", "altar", "crypt", "caravan", "mercenary",
  "ritual", "curse", "relicforge", "boss", "siegehorn", "hover", "transition", "ability", "flank", "shieldwall", "flankblock", "dotTick", "calderDrum", "rune", "merchant", "ignite", "splash", "electrify", "shatterObj", "steam", "freeze", "coopPing", "coopTransfer", "oilbarrel", "waterbarrel", "chainlightning", "pillar", "turnswitch", "mapping", "transfer", "relicawaken", "warhorn", "irongong", "titleimpact", "edhover", "edselect", "e33Windup", "e33Impact", "e33HeavyImpact", "debrisWood", "debrisMetal", "wallSlam", "shockwave", "evolve", "transmute", "sealOpen", "sealClose", "finisherHit", "gateBreach", "psyMindRend", "psyTelekinesis", "psyAegis", "psyShatterWill", "psyPrecognition", "psyResonance", "error",
] as const;

export const PSY_SPELL_SOUND: Readonly<Record<string, SoundKind>> = {
  psy_mind_rend: "psyMindRend",
  psy_telekinesis: "psyTelekinesis",
  psy_aegis: "psyAegis",
  psy_shatter_will: "psyShatterWill",
  psy_precognition: "psyPrecognition",
};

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

// ── 3-Bus-Mixer, Master-Limiter & Voice-Cap (Anti-Clipping für Kettenreaktionen) ──
let buses: { sfx: GainNode; ui: GainNode; amb: GainNode; master: GainNode } | null = null;
let busesCtx: AudioContext | null = null;
let activeVoices = 0;
const MAX_ACTIVE_VOICES = 24;

function getBus(audio: AudioContext, kind: "sfx" | "ui" | "amb"): AudioNode {
  if (!buses || busesCtx !== audio) {
    const limiter = audio.createDynamicsCompressor();
    limiter.threshold.value = -10;
    limiter.knee.value = 6;
    limiter.ratio.value = 12;
    limiter.attack.value = 0.003;
    limiter.release.value = 0.25;
    const master = audio.createGain();
    master.gain.value = 0.9;
    master.connect(limiter);
    limiter.connect(audio.destination);
    const mk = (g: number) => {
      const n = audio.createGain();
      n.gain.value = g;
      n.connect(master);
      return n;
    };
    buses = { sfx: mk(1.0), ui: mk(0.8), amb: mk(1.0), master };
    busesCtx = audio;
  }
  return buses[kind];
}

function duckAmbient(audio: AudioContext, depth: number, holdSec: number) {
  if (!buses) return;
  const now = audio.currentTime;
  buses.amb.gain.cancelScheduledValues(now);
  buses.amb.gain.setTargetAtTime(depth, now, 0.03);
  buses.amb.gain.setTargetAtTime(1.0, now + holdSec, 0.6);
}

const jit = (x: number, p: number) => x * (1 + (Math.random() * 2 - 1) * p);

const lastHits = new Map<SoundKind, number[]>();
const lastPlayTime = new Map<SoundKind, number>();
const KIND_COOLDOWN: Partial<Record<SoundKind, number>> = {
  oilbarrel: 0.09,
  pillar: 0.15,
  shatterObj: 0.15,
  waterbarrel: 0.06,
  splash: 0.06,
  steam: 0.12,
  debrisWood: 0.08,
  debrisMetal: 0.08,
  wallSlam: 0.1,
  shockwave: 0.12,
  finisherHit: 0.14,
  gateBreach: 0.18,
  sealOpen: 0.25,
  sealClose: 0.2,
  psyMindRend: 0.12,
  psyTelekinesis: 0.12,
  psyAegis: 0.12,
  psyShatterWill: 0.12,
  psyPrecognition: 0.12,
  psyResonance: 0.15,
};

function chainFactor(audio: AudioContext, kind: SoundKind): number {
  const now = audio.currentTime;
  const arr = (lastHits.get(kind) ?? []).filter((t) => now - t < 0.4);
  arr.push(now);
  lastHits.set(kind, arr);
  return Math.max(0.25, Math.pow(0.7, arr.length - 1));
}

function noiseSweep(
  audio: AudioContext,
  duration: number,
  gainPeak: number,
  filterType: BiquadFilterType,
  fromHz: number,
  toHz: number,
  q = 1.0,
  delay = 0,
  attack = 0.015,
  busKind: "sfx" | "ui" = "sfx"
) {
  if (activeVoices >= MAX_ACTIVE_VOICES && gainPeak < 0.085) return;
  const now = audio.currentTime + delay;
  const src = audio.createBufferSource();
  src.buffer = getNoiseBuffer(audio);
  src.loop = true;
  src.playbackRate.value = 0.9 + Math.random() * 0.2;
  const filter = audio.createBiquadFilter();
  filter.type = filterType;
  filter.frequency.setValueAtTime(fromHz, now);
  filter.frequency.exponentialRampToValueAtTime(Math.max(30, toHz), now + duration);
  filter.Q.setValueAtTime(q, now);
  const gain = audio.createGain();
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(Math.max(0.0001, gainPeak), now + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  src.connect(filter);
  filter.connect(gain);
  gain.connect(getBus(audio, busKind));
  activeVoices++;
  src.onended = () => { activeVoices = Math.max(0, activeVoices - 1); };
  src.start(now);
  src.stop(now + duration + 0.02);
}

function hornTone(
  audio: AudioContext,
  from: number,
  to: number,
  duration: number,
  gainPeak: number,
  cutoffHz: number,
  delay = 0
) {
  if (activeVoices >= MAX_ACTIVE_VOICES && gainPeak < 0.085) return;
  const now = audio.currentTime + delay;
  const osc = audio.createOscillator();
  const filter = audio.createBiquadFilter();
  const gain = audio.createGain();
  const vib = audio.createOscillator();
  const vibGain = audio.createGain();
  osc.type = "sawtooth";
  osc.frequency.setValueAtTime(from, now);
  osc.frequency.exponentialRampToValueAtTime(to, now + 0.3);
  vib.frequency.value = 4.8;
  vibGain.gain.setValueAtTime(0, now);
  vibGain.gain.linearRampToValueAtTime(6, now + 0.8);
  vib.connect(vibGain);
  vibGain.connect(osc.detune);
  filter.type = "lowpass";
  filter.frequency.setValueAtTime(cutoffHz, now);
  filter.Q.setValueAtTime(1.35, now);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(Math.max(0.0001, gainPeak), now + 0.25);
  gain.gain.setValueAtTime(Math.max(0.0001, gainPeak), now + Math.max(0.3, duration - 0.6));
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(filter);
  filter.connect(gain);
  gain.connect(getBus(audio, "sfx"));
  activeVoices++;
  osc.onended = () => { activeVoices = Math.max(0, activeVoices - 1); };
  osc.start(now);
  vib.start(now);
  osc.stop(now + duration + 0.03);
  vib.stop(now + duration + 0.03);
}

function tone(
  audio: AudioContext,
  freq: number,
  duration: number,
  gainPeak: number,
  type: OscillatorType = "triangle",
  delay = 0,
  endFreq?: number,
  cutoffHz = 1800,
  busKind: "sfx" | "ui" = "sfx"
) {
  if (activeVoices >= MAX_ACTIVE_VOICES && gainPeak < 0.085) return;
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
  gain.connect(getBus(audio, busKind));
  activeVoices++;
  osc.onended = () => { activeVoices = Math.max(0, activeVoices - 1); };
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
  delay = 0,
  busKind: "sfx" | "ui" = "sfx"
) {
  if (activeVoices >= MAX_ACTIVE_VOICES && gainPeak < 0.085) return;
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
  gain.connect(getBus(audio, busKind));
  activeVoices++;
  src.onended = () => { activeVoices = Math.max(0, activeVoices - 1); };
  src.start(now);
  src.stop(now + duration + 0.02);
}

const COMBAT_SOUNDS = new Set<SoundKind>(["hit", "crit", "kill", "shatter", "spell", "wait", "ward", "morale", "ability", "flank", "shieldwall", "flankblock", "dotTick", "calderDrum", "ignite", "splash", "electrify", "shatterObj", "steam", "freeze", "oilbarrel", "waterbarrel", "chainlightning", "pillar", "e33Windup", "e33Impact", "e33HeavyImpact", "debrisWood", "debrisMetal", "wallSlam", "shockwave", "finisherHit", "gateBreach", "psyMindRend", "psyTelekinesis", "psyAegis", "psyShatterWill", "psyPrecognition", "psyResonance"]);

function triggerPsyResonanceLayer(audio: AudioContext, v: number, delay = 0, scale = 1.0) {
  const s = v * scale;
  duckAmbient(audio, 0.55, 0.6);
  tone(audio, 293.7, 0.22, s * 0.48, "sine", delay, 880, 3600);
  tone(audio, 1174.7, 0.58, s * 0.42, "triangle", delay + 0.09, 1181, 4500);
  tone(audio, 1479.9, 0.55, s * 0.28, "sine", delay + 0.12, 1486, 4800);
  tone(audio, 73.4, 0.62, s * 0.65, "sine", delay + 0.06, 55, 220);
  noiseSweep(audio, 0.45, s * 0.26, "bandpass", 2600, 5200, 7.0, delay + 0.05, 0.04);
}

/**
 * Grimdark / Diablo- & Warhammer-40k-inspiriertes Layer-Klangprofil:
 * Tiefpass-Oszillatoren + Sub-Bass + gefilterte Rausch-Bursts (Stahl, Stein, Blut, Amboss).
 */
export function playSound(kind: SoundKind, settings: SoundSettings): void {
  if (kind === "click" || kind === "hover" || kind === "edhover" || kind === "edselect" || kind === "transition" || kind === "wait") return;
  if (!settings.enabled || settings.volume <= 0) return;
  const isCombat = COMBAT_SOUNDS.has(kind);
  if (isCombat && settings.combatSfx === false) return;
  if (!isCombat && settings.uiSfx === false) return;

  const audio = getAudioContext();
  if (!audio) return;
  const cd = KIND_COOLDOWN[kind];
  if (cd) {
    const prev = lastPlayTime.get(kind) ?? -999;
    if (audio.currentTime - prev < cd) return;
    lastPlayTime.set(kind, audio.currentTime);
  }
  const v = Math.min(1, Math.max(0, settings.volume)) * 0.28;

  switch (kind) {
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
      // Klarer Heldenzauber-Runenakkord (Segen / Buff / Wirken)
      tone(audio, 261, 0.18, v * 0.72, "triangle", 0, 392, 1750);
      tone(audio, 523, 0.21, v * 0.52, "sine", 0.045, 659, 2600);
      noiseBurst(audio, 0.1, v * 0.26, "highpass", 2800, 2.0, 0.03);
      break;
    case "synergy":
      // Knackiger taktischer Synergie-Klang (Kreuzfeuer / Arkan-Bruch / Schild-Anker)
      tone(audio, 587, 0.13, v * 0.42, "triangle", 0, 880, 2600);
      tone(audio, 880, 0.17, v * 0.34, "sine", 0.038, 1175, 3400);
      noiseBurst(audio, 0.055, v * 0.14, "highpass", 3400, 2.2, 0.02);
      break;
    case "arrow":
      // Sehnen-Snap + enger Luft-Zisch + kurzer Einschlag-Thud
      tone(audio, 290, 0.055, v * 0.85, "triangle", 0, 125, 1600);
      noiseSweep(audio, 0.085, v * 0.6, "bandpass", 3400, 1100, 3.2, 0.01, 0.005);
      tone(audio, 115, 0.055, v * 0.55, "sine", 0.075, 48, 520);
      break;
    case "fireball":
      // Flammen-Whoosh + tiefer Detonations-Boom + Knistern
      noiseSweep(audio, 0.11, v * 0.62, "lowpass", 240, 1150, 1.5, 0, 0.012);
      tone(audio, 92, 0.23, v * 1.0, "sine", 0.095, 28, 360);
      noiseBurst(audio, 0.12, v * 0.55, "bandpass", 1850, 1.8, 0.105);
      break;
    case "energy":
      // Scharfer Plasma-Zap + harmonischer Strahl-Abklang
      tone(audio, 1480, 0.115, v * 0.78, "sawtooth", 0, 280, 3800);
      tone(audio, 740, 0.13, v * 0.55, "triangle", 0.012, 190, 2400);
      noiseSweep(audio, 0.08, v * 0.45, "highpass", 3600, 1400, 2.0, 0.008, 0.004);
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
    case "oilbarrel": {
      const c = chainFactor(audio, kind);
      const w = v * c;
      noiseBurst(audio, 0.05, w * 0.75, "highpass", 2600, 0.8);
      noiseSweep(audio, 0.9, w * 0.55, "lowpass", jit(2400, 0.08), 180, 0.9);
      tone(audio, jit(70, 0.07), 0.55, w * 0.9, "sine", 0, 28, 300);
      tone(audio, jit(140, 0.08), 0.3, w * 0.5, "sawtooth", 0.005, 45, 700);
      for (const d of [0.35, 0.55, 0.8]) {
        noiseBurst(audio, 0.12, w * 0.12, "bandpass", jit(1400, 0.3), 1.6, d + (Math.random() * 2 - 1) * 0.06);
      }
      duckAmbient(audio, 0.45, 1.1);
      break;
    }
    case "waterbarrel": {
      const c = chainFactor(audio, kind);
      const w = v * c;
      tone(audio, jit(180, 0.08), 0.08, w * 0.55, "triangle", 0, 75, 950);
      noiseSweep(audio, 0.48, w * 0.52, "bandpass", jit(1450, 0.1), 420, 1.2, 0.02);
      noiseBurst(audio, 0.22, w * 0.25, "highpass", 2100, 1.0, 0.08);
      break;
    }
    case "chainlightning": {
      const hops = Math.min(6, Math.max(1, settings.chainHops ?? 3));
      tone(audio, 220, 0.25, v * 0.25, "sawtooth", 0, 880, 2400);
      noiseBurst(audio, 0.2, v * 0.12, "bandpass", 3000, 4);
      let t = 0.22;
      for (let k = 0; k < hops; k++) {
        const g = Math.pow(0.82, k);
        const p = Math.pow(1.06, k);
        noiseBurst(audio, 0.04, v * 0.7 * g, "highpass", 3000 * p, 0.9, t);
        tone(audio, 1760 * p, 0.09, v * 0.35 * g, "square", t, 220 * p, 5000);
        noiseBurst(audio, 0.12, v * 0.25 * g, "bandpass", 2200 * p, 6, t + 0.01);
        if (k === 0 || k === hops - 1) tone(audio, 58, 0.4, v * 0.6, "sawtooth", t, 36, 260);
        t += Math.max(0.07, 0.11 * Math.pow(0.92, k)) + Math.random() * 0.025;
      }
      duckAmbient(audio, 0.45, t + 0.3);
      break;
    }
    case "pillar": {
      const c = chainFactor(audio, kind);
      const w = v * c;
      tone(audio, jit(92, 0.07), 0.34, w * 0.85, "sawtooth", 0, 34, 480);
      noiseSweep(audio, 0.52, w * 0.6, "lowpass", jit(1500, 0.1), 220, 1.0, 0.01);
      for (const d of [0.16, 0.28, 0.42]) {
        noiseBurst(audio, 0.09, w * 0.24, "bandpass", jit(820, 0.25), 1.5, d);
      }
      duckAmbient(audio, 0.45, 0.65);
      break;
    }
    case "turnswitch": {
      const off = [0, 3, 5, 7][settings.playerIndex ?? 0] ?? 0;
      const b = 146.8 * Math.pow(2, off / 12);
      tone(audio, b, 0.22, v * 0.5, "sawtooth", 0, b, 900, "ui");
      tone(audio, b * 1.189, 0.22, v * 0.42, "triangle", 0.09, undefined, 1400, "ui");
      tone(audio, b * 1.498, 0.4, v * 0.45, "triangle", 0.18, undefined, 1700, "ui");
      tone(audio, b * 2, 0.45, v * 0.18, "sine", 0.18, undefined, 2400, "ui");
      noiseBurst(audio, 0.05, v * 0.12, "bandpass", 2400, 2.0, 0.18, "ui");
      duckAmbient(audio, 0.7, 0.7);
      break;
    }
    case "mapping":
      tone(audio, 880, 0.1, v * 0.45, "sine", 0, 1175, 3200, "ui");
      tone(audio, 1318, 0.16, v * 0.38, "triangle", 0.07, 1568, 3400, "ui");
      break;
    case "transfer":
      tone(audio, 523.3, 0.09, v * 0.4, "triangle", 0, undefined, 2200, "ui");
      tone(audio, 659.3, 0.09, v * 0.38, "triangle", 0.07, undefined, 2400, "ui");
      tone(audio, 784, 0.28, v * 0.42, "sine", 0.14, 830, 2500, "ui");
      noiseBurst(audio, 0.04, v * 0.12, "highpass", 3200, 1.2, 0.14, "ui");
      break;
    case "relicawaken": {
      tone(audio, 110, 1.2, v * 0.45, "sawtooth", 0, 440, 900);
      tone(audio, 293.7, 1.0, v * 0.25, "sine", 0.4, undefined, 2200);
      tone(audio, 349.2, 1.0, v * 0.2, "sine", 0.5, undefined, 2200);
      tone(audio, 440, 1.1, v * 0.2, "triangle", 0.6, undefined, 2400);
      for (let k = 0; k < 6; k++) {
        tone(audio, jit(2400, 0.3), 0.03, v * 0.08, "square", 0.3 + k * 0.12, undefined, 5000);
      }
      noiseSweep(audio, 1.2, v * 0.18, "bandpass", 400, 3200, 4);
      duckAmbient(audio, 0.6, 1.6);
      break;
    }
    case "warhorn":
      hornTone(audio, 61.7, 73.4, 1.9, v * 0.75, 520);
      tone(audio, 110, 1.8, v * 0.35, "sawtooth", 0.05, 110, 760);
      tone(audio, 146.8, 1.6, v * 0.18, "square", 0.1, 146.8, 900);
      noiseBurst(audio, 0.25, v * 0.12, "bandpass", 900, 1.2);
      duckAmbient(audio, 0.5, 2.2);
      break;
    case "irongong": {
      noiseBurst(audio, 0.04, v * 0.5, "bandpass", 1500, 1.5);
      tone(audio, 98, 0.15, v * 0.4, "sine", 0, 70, 400);
      const partials: [number, number, number][] = [
        [1, 4.5, 0.35], [1.47, 3.8, 0.25], [2.09, 3.0, 0.2],
        [2.56, 2.4, 0.14], [3.42, 1.6, 0.1], [4.95, 0.9, 0.07],
      ];
      for (const [r, d, g] of partials) {
        tone(audio, 98 * r, d, v * g, "sine", 0, undefined, 4000);
        tone(audio, 98 * r * 1.0017, d, v * g * 0.5, "sine", 0, undefined, 4000);
      }
      noiseSweep(audio, 3.5, v * 0.04, "bandpass", 2400, 1200, 12);
      duckAmbient(audio, 0.55, 4.5);
      break;
    }
    case "titleimpact": {
      noiseSweep(audio, 0.4, v * 0.25, "lowpass", 300, 4000, 0.8, 0, 0.38);
      tone(audio, 90, 1.6, v * 0.95, "sine", 0.4, 24, 220);
      noiseBurst(audio, 0.06, v * 0.7, "highpass", 2200, 0.9, 0.4);
      tone(audio, 220, 0.35, v * 0.4, "square", 0.4, 55, 1400);
      tone(audio, 523, 0.6, v * 0.12, "triangle", 0.4, 466, 2600);
      noiseBurst(audio, 0.3, v * 0.45, "lowpass", 400, 1.1, 0.4);
      for (let k = 0; k < 4; k++) {
        noiseBurst(audio, 0.25, v * 0.14 * Math.pow(0.6, k), "bandpass", 900 - k * 120, 1.4, 0.4 + 0.18 * (k + 1));
      }
      noiseSweep(audio, 1.6, v * 0.06, "lowpass", 1500, 200, 0.7, 0.6);
      duckAmbient(audio, 0.3, 2.0);
      break;
    }
    case "e33Windup":
      // Gespannter Kamera-Snap-Zoom + Anticipation-Swell vor dem Durchzug (65 ms Beat)
      noiseSweep(audio, 0.14, v * 0.34, "bandpass", 320, 2600, 1.4, 0, 0.11);
      tone(audio, 98, 0.13, v * 0.38, "sawtooth", 0, 294, 1200);
      break;
    case "e33Impact":
      // Explosiver Stahl-/Plasma-Durchzug + harter Hitstop-Sub-Drop
      noiseBurst(audio, 0.045, v * 0.78, "highpass", 2400, 0.9, 0);
      tone(audio, 82, 0.28, v * 0.92, "sine", 0, 26, 260);
      tone(audio, 310, 0.14, v * 0.48, "sawtooth", 0.008, 68, 1650);
      noiseSweep(audio, 0.24, v * 0.42, "lowpass", 1800, 240, 1.0, 0.015);
      duckAmbient(audio, 0.55, 0.45);
      break;
    case "e33HeavyImpact":
      // Schwere Flanken-/Krit-/Fähigkeits-Wucht: Pre-Transient + Sub-Drop + radiale Schockwelle
      noiseBurst(audio, 0.055, v * 0.85, "highpass", 2100, 0.85, 0);
      tone(audio, 96, 0.48, v * 1.0, "sine", 0, 24, 240);
      tone(audio, 196, 0.26, v * 0.58, "sawtooth", 0.006, 42, 1200);
      noiseSweep(audio, 0.46, v * 0.55, "lowpass", 2200, 160, 0.95, 0.02);
      tone(audio, 523, 0.22, v * 0.18, "triangle", 0.02, 294, 2600);
      duckAmbient(audio, 0.42, 0.85);
      break;
    case "debrisWood": {
      const c = chainFactor(audio, kind);
      const w = v * c;
      // Splittern + 2 schwere, gedämpfte Boden-Abpraller (kein Gummi-Bounce)
      noiseBurst(audio, 0.055, w * 0.62, "bandpass", jit(1150, 0.15), 1.6, 0);
      tone(audio, jit(210, 0.12), 0.06, w * 0.45, "triangle", 0, 95, 1100);
      noiseBurst(audio, 0.038, w * 0.34, "bandpass", jit(920, 0.18), 2.0, 0.13);
      tone(audio, jit(175, 0.12), 0.04, w * 0.25, "triangle", 0.13, 88, 900);
      noiseBurst(audio, 0.028, w * 0.18, "bandpass", jit(780, 0.18), 2.2, 0.23);
      break;
    }
    case "debrisMetal": {
      const c = chainFactor(audio, kind);
      const w = v * c;
      // Klirrende Metall-/Schlacke-Splitter + Abprall
      noiseBurst(audio, 0.045, w * 0.52, "highpass", 2800, 1.1, 0);
      tone(audio, jit(1380, 0.08), 0.16, w * 0.28, "triangle", 0, 1120, 4200);
      tone(audio, jit(2090, 0.08), 0.12, w * 0.2, "sine", 0.015, 1890, 4800);
      tone(audio, jit(1640, 0.1), 0.09, w * 0.16, "triangle", 0.12, 1480, 4000);
      tone(audio, jit(1240, 0.1), 0.07, w * 0.1, "sine", 0.21, 1160, 3600);
      break;
    }
    case "wallSlam": {
      const c = chainFactor(audio, kind);
      const w = v * c;
      // Schwerer Wand-/Säulen-Aufprall beim Knockback
      tone(audio, jit(78, 0.06), 0.38, w * 0.95, "sine", 0, 24, 240);
      tone(audio, jit(148, 0.08), 0.22, w * 0.58, "sawtooth", 0.004, 38, 620);
      noiseBurst(audio, 0.08, w * 0.72, "lowpass", 880, 1.1, 0);
      noiseSweep(audio, 0.32, w * 0.34, "bandpass", 1100, 260, 1.2, 0.04);
      duckAmbient(audio, 0.48, 0.6);
      break;
    }
    case "shockwave": {
      const c = chainFactor(audio, kind);
      const w = v * c;
      // Radiale Druckwelle (drückt Nebel & Splitter weg)
      tone(audio, 64, 0.52, w * 0.88, "sine", 0, 24, 210);
      noiseSweep(audio, 0.56, w * 0.62, "lowpass", 950, 110, 0.9, 0.01, 0.025);
      noiseBurst(audio, 0.045, w * 0.48, "bandpass", 1800, 1.2, 0);
      duckAmbient(audio, 0.45, 0.75);
      break;
    }
    case "evolve":
      // Permanente Einheiten-Weihe (T1 -> T4)
      tone(audio, 146.8, 0.34, v * 0.58, "sawtooth", 0, 146.8, 980, "ui");
      tone(audio, 220, 0.38, v * 0.48, "triangle", 0.08, 220, 1500, "ui");
      tone(audio, 293.7, 0.52, v * 0.52, "triangle", 0.16, 293.7, 2100, "ui");
      tone(audio, 440, 0.64, v * 0.28, "sine", 0.24, 440, 2800, "ui");
      noiseBurst(audio, 0.06, v * 0.22, "bandpass", 2400, 1.8, 0.16, "ui");
      duckAmbient(audio, 0.65, 0.85);
      break;
    case "transmute":
      // Reliquiar-Schmiede: Gnosis-Kern-Fassung, Transmutation & Okkulte Überladung
      tone(audio, 165, 0.42, v * 0.45, "sawtooth", 0, 330, 1200, "ui");
      noiseSweep(audio, 0.38, v * 0.24, "bandpass", 520, 2800, 3.2, 0.02, 0.04, "ui");
      tone(audio, 587.3, 0.28, v * 0.42, "triangle", 0.24, 659.3, 2600, "ui");
      tone(audio, 880, 0.36, v * 0.28, "sine", 0.3, 880, 3400, "ui");
      duckAmbient(audio, 0.68, 0.7);
      break;
    case "sealOpen":
      // Gnostisch-hermetischer Siegelbruch: tiefer Pleroma-Riss + dissonante Archonten-Resonanz
      tone(audio, 46.2, 1.35, v * 0.85, "sawtooth", 0, 32.7, 360, "ui");
      tone(audio, 138.6, 0.95, v * 0.42, "triangle", 0.08, 123.5, 1100, "ui");
      tone(audio, 293.7, 0.85, v * 0.28, "sine", 0.16, 277.2, 2200, "ui");
      noiseSweep(audio, 1.1, v * 0.34, "bandpass", 280, 1900, 3.6, 0.04, 0.12, "ui");
      duckAmbient(audio, 0.48, 1.3);
      break;
    case "sealClose":
      // Pleroma-Riss versiegelt / Kampagnen-Akt besiegelt: schweres Einrasten + sakrale Quinte
      noiseBurst(audio, 0.055, v * 0.52, "bandpass", 1600, 1.6, 0, "ui");
      tone(audio, 110, 0.42, v * 0.62, "sawtooth", 0, 73.4, 820, "ui");
      tone(audio, 220, 0.48, v * 0.46, "triangle", 0.1, 220, 1500, "ui");
      tone(audio, 329.6, 0.62, v * 0.44, "triangle", 0.2, 329.6, 2100, "ui");
      tone(audio, 440, 0.72, v * 0.26, "sine", 0.28, 440, 2800, "ui");
      duckAmbient(audio, 0.58, 0.95);
      break;
    case "finisherHit":
      // Expedition-33-Finisher-Stinger: kurzer Pre-Suck + kolossaler Sub-Drop + Metall-Durchzug + Echo-Tail
      noiseSweep(audio, 0.14, v * 0.28, "lowpass", 260, 2800, 0.9, 0, 0.12);
      noiseBurst(audio, 0.06, v * 0.88, "highpass", 2200, 0.85, 0.14);
      tone(audio, 92, 0.72, v * 1.0, "sine", 0.14, 24, 220);
      tone(audio, 185, 0.34, v * 0.62, "sawtooth", 0.145, 38, 1280);
      tone(audio, 587.3, 0.36, v * 0.2, "triangle", 0.15, 293.7, 2600);
      noiseSweep(audio, 0.62, v * 0.54, "lowpass", 2100, 150, 0.95, 0.16);
      duckAmbient(audio, 0.35, 1.15);
      break;
    case "gateBreach": {
      // Belagerungs-Torbruch: schweres Zerbersten von Eisen & Eiche + Stein-Kaskade + Schockwelle
      const c = chainFactor(audio, kind);
      const w = v * c;
      noiseBurst(audio, 0.08, w * 0.88, "bandpass", 980, 1.0, 0);
      tone(audio, jit(74, 0.06), 0.68, w * 0.98, "sine", 0, 24, 240);
      tone(audio, jit(142, 0.08), 0.38, w * 0.64, "sawtooth", 0.006, 36, 720);
      noiseSweep(audio, 0.78, w * 0.65, "lowpass", 1900, 160, 0.9, 0.02);
      for (const d of [0.16, 0.29, 0.44]) {
        noiseBurst(audio, 0.09, w * 0.28, "bandpass", jit(860, 0.25), 1.6, d);
      }
      duckAmbient(audio, 0.38, 1.25);
      break;
    }
    case "psyMindRend": {
      const f = chainFactor(audio, kind);
      duckAmbient(audio, 0.65, 0.45);
      noiseSweep(audio, 0.16, v * 0.65 * f, "bandpass", 3800, 920, 5.5, 0, 0.008);
      tone(audio, jit(622, 0.02), 0.32, v * 0.55 * f, "sawtooth", 0, 415, 2400);
      tone(audio, jit(440, 0.02), 0.38, v * 0.5 * f, "triangle", 0.02, 311, 1900);
      tone(audio, 118, 0.48, v * 0.75 * f, "sine", 0.06, 46, 260);
      if (settings.resonanceTriggered) triggerPsyResonanceLayer(audio, v, 0.065, 0.55);
      break;
    }
    case "psyTelekinesis": {
      const f = chainFactor(audio, kind);
      duckAmbient(audio, 0.55, 0.55);
      noiseSweep(audio, 0.12, v * 0.45 * f, "bandpass", 220, 1600, 3.2, 0, 0.08);
      tone(audio, 95, 0.11, v * 0.4 * f, "sine", 0, 260, 600);
      tone(audio, jit(155, 0.03), 0.46, v * 1.1 * f, "sine", 0.11, 38, 320);
      noiseSweep(audio, 0.42, v * 0.7 * f, "lowpass", 2200, 180, 1.8, 0.11, 0.01);
      tone(audio, 520, 0.24, v * 0.38 * f, "triangle", 0.12, 140, 1400);
      if (settings.resonanceTriggered) triggerPsyResonanceLayer(audio, v, 0.12, 0.55);
      break;
    }
    case "psyAegis": {
      duckAmbient(audio, 0.75, 0.5);
      tone(audio, 293.7, 0.65, v * 0.62, "sine", 0, 293.7, 1400);
      tone(audio, 440, 0.62, v * 0.46, "triangle", 0.03, 445, 2200);
      tone(audio, 880, 0.52, v * 0.32, "sine", 0.08, 884, 3200);
      noiseSweep(audio, 0.35, v * 0.28, "bandpass", 1400, 4200, 6.0, 0.02, 0.04);
      if (settings.resonanceTriggered) triggerPsyResonanceLayer(audio, v, 0.08, 0.55);
      break;
    }
    case "psyShatterWill": {
      const f = chainFactor(audio, kind);
      duckAmbient(audio, 0.6, 0.55);
      noiseBurst(audio, 0.09, v * 0.58 * f, "highpass", 2400, 2.4, 0);
      tone(audio, jit(370, 0.02), 0.44, v * 0.52 * f, "sawtooth", 0.01, 233, 1500);
      tone(audio, jit(392, 0.02), 0.48, v * 0.46 * f, "sawtooth", 0.03, 246.9, 1350);
      tone(audio, 98, 0.58, v * 0.85 * f, "sine", 0.08, 41, 240);
      noiseSweep(audio, 0.38, v * 0.36 * f, "bandpass", 1800, 420, 3.0, 0.07, 0.015);
      if (settings.resonanceTriggered) triggerPsyResonanceLayer(audio, v, 0.07, 0.55);
      break;
    }
    case "psyPrecognition": {
      duckAmbient(audio, 0.8, 0.35);
      noiseSweep(audio, 0.15, v * 0.34, "bandpass", 600, 3600, 5.0, 0, 0.11);
      tone(audio, 587.3, 0.24, v * 0.52, "sine", 0.11, 590, 3200);
      tone(audio, 1174.7, 0.32, v * 0.46, "triangle", 0.19, 1179, 4200);
      tone(audio, 1760, 0.26, v * 0.22, "sine", 0.22, 1760, 4800);
      if (settings.resonanceTriggered) triggerPsyResonanceLayer(audio, v, 0.14, 0.55);
      break;
    }
    case "psyResonance":
      triggerPsyResonanceLayer(audio, v, 0, 1.0);
      break;
    case "victory":
      tone(audio, 147, 0.18, v * 0.85, "sawtooth", 0, 147, 980);
      tone(audio, 220, 0.18, v * 0.8, "triangle", 0.14, 220, 1300);
      tone(audio, 262, 0.22, v * 0.8, "triangle", 0.28, 262, 1500);
      tone(audio, 294, 0.46, v * 0.9, "triangle", 0.42, 294, 1700);
      break;
  }
}

// ── Früherer Klang: Hintergrundbrummen, wählbar in den Einstellungen ──
let ambientNodes: { osc1: OscillatorNode; osc2: OscillatorNode; gain: GainNode } | null = null;

export function setAmbient(enabled: boolean, volume = 0.25, mode: "normal" | "bloodmoon" | "combat" = "normal") {
  if (typeof window === "undefined") return;
  if (!enabled) {
    if (ambientNodes) {
      try {
        ambientNodes.osc1.stop();
        ambientNodes.osc2.stop();
        ambientNodes.gain.disconnect();
      } catch { /* Knoten schon beendet oder Ton gesperrt */ }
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
    gain.connect(getBus(audio, "amb"));
    osc1.start();
    osc2.start();
    ambientNodes = { osc1, osc2, gain };
  } catch { /* Knoten schon beendet oder Ton gesperrt */ }
}

// ── Musik: läuft erst nach der ersten Eingabe, schweigt im verdeckten Fenster und weicht der Erzählerstimme ──
let music: { track: MusicTrack | null; volume: number; songs: boolean; cave: boolean } = { track: null, volume: 0, songs: false, cave: false };
let musicWired = false;
let narrating = false;

function applyMusic(): void {
  if (!navigator.userActivation?.hasBeenActive && !ctx) return;
  const want = document.hidden ? null : music.track;
  if (!want && !ctx) return;
  const audio = getAudioContext();
  if (!audio) return;
  const song = music.songs ? songFor(want, music.cave) : null, level = music.volume * (narrating ? 0.35 : 1);
  // Lässt sich eine Datei nicht abspielen, übernimmt das gespielte Notenstück.
  playSong(audio, getBus(audio, "amb"), song, level, applyMusic);
  playTrack(audio, getBus(audio, "amb"), song ? null : want, level);
  // Für Prüfungen und Fehlersuche ablesbar, was gerade spielt.
  document.documentElement.dataset.music = (song ? want : nowPlaying()) ?? "";
  document.documentElement.dataset.song = nowSong() ?? "";
}

/** Sprüche von Max dem Coolen. Die Musik weicht ihnen wie der Erzählerstimme. */
export function saySmith(lines: readonly SmithLine[], volume: number): void {
  if (lines.length) stopNarration();
  speakLines(lines, volume, (talking) => { narrating = talking; applyMusic(); });
}

export function setMusic(track: MusicTrack | null, volume = 0.6, songs = false, cave = false): void {
  if (typeof window === "undefined") return;
  music = { track: volume > 0 ? track : null, volume, songs, cave };
  if (!musicWired) {
    musicWired = true;
    for (const ev of ["pointerup", "keydown"]) window.addEventListener(ev, applyMusic, { once: true });
    document.addEventListener("visibilitychange", () => { holdLines(document.hidden); applyMusic(); });
  }
  applyMusic();
}

// ── 5 Kampfgebiet-Ambient-Drones (Fade-in 3 s, Crossfade 4 s, Fade-out 2 s) ──
export type BattleZone = "ruinen" | "blutboden" | "runenstein" | "anhoehe" | "aschenebel" | "intro";
export type ArenaZoneInput = BattleZone | "ruins" | "bloodground" | "runestone" | "highground" | "ashfog";

const ARENA_ALIAS: Record<ArenaZoneInput, BattleZone> = {
  ruinen: "ruinen",
  ruins: "ruinen",
  blutboden: "blutboden",
  bloodground: "blutboden",
  runenstein: "runenstein",
  runestone: "runenstein",
  anhoehe: "anhoehe",
  highground: "anhoehe",
  aschenebel: "aschenebel",
  ashfog: "aschenebel",
  intro: "intro",
};

interface DroneOsc {
  type: OscillatorType;
  freq: number;
  gain: number;
  detune?: number;
  lfo?: { rate: number; depth: number; target: "detune" | "gain" };
}
interface DroneNoise {
  type: BiquadFilterType;
  freq: number;
  q: number;
  gain: number;
  lfo?: { rate: number; depth: number; target: "freq" | "gain" };
}
interface DronePreset {
  factor: number;
  cutoff: number;
  q: number;
  cutoffLfo?: { rate: number; depth: number };
  ampLfo?: { rate: number; depth: number };
  oscs: DroneOsc[];
  noise: DroneNoise[];
}

export const DRONE_PRESETS: Record<BattleZone, DronePreset> = {
  ruinen: {
    factor: 1.0, cutoff: 240, q: 0.9, cutoffLfo: { rate: 0.071, depth: 40 },
    oscs: [
      { type: "sine", freq: 55.0, gain: 0.55 },
      { type: "triangle", freq: 82.4, gain: 0.35, detune: -7, lfo: { rate: 0.043, depth: 6, target: "detune" } },
      { type: "sine", freq: 110.0, gain: 0.15, detune: 5 },
    ],
    noise: [{ type: "bandpass", freq: 420, q: 0.7, gain: 0.06, lfo: { rate: 0.031, depth: 0.03, target: "gain" } }],
  },
  blutboden: {
    factor: 0.95, cutoff: 200, q: 1.6, cutoffLfo: { rate: 0.057, depth: 35 }, ampLfo: { rate: 0.9, depth: 0.12 },
    oscs: [
      { type: "sawtooth", freq: 49.0, gain: 0.4 },
      { type: "sawtooth", freq: 51.9, gain: 0.25, detune: 3 },
      { type: "sine", freq: 24.5, gain: 0.3 },
    ],
    noise: [{ type: "lowpass", freq: 180, q: 1.0, gain: 0.05 }],
  },
  runenstein: {
    factor: 0.85, cutoff: 700, q: 0.7,
    oscs: [
      { type: "sine", freq: 65.4, gain: 0.45 },
      { type: "sine", freq: 98.0, gain: 0.3 },
      { type: "triangle", freq: 155.6, gain: 0.12, lfo: { rate: 0.067, depth: 9, target: "detune" } },
      { type: "sine", freq: 523.3, gain: 0.0125, lfo: { rate: 0.11, depth: 0.0125, target: "gain" } },
    ],
    noise: [],
  },
  anhoehe: {
    factor: 0.9, cutoff: 320, q: 0.8,
    oscs: [
      { type: "triangle", freq: 73.4, gain: 0.4 },
      { type: "sine", freq: 110.0, gain: 0.25 },
      { type: "sine", freq: 146.8, gain: 0.1, detune: 4 },
    ],
    noise: [{ type: "bandpass", freq: 800, q: 0.5, gain: 0.12, lfo: { rate: 0.09, depth: 350, target: "freq" } }],
  },
  aschenebel: {
    factor: 0.9, cutoff: 170, q: 1.1, cutoffLfo: { rate: 0.049, depth: 30 },
    oscs: [
      { type: "sawtooth", freq: 41.2, gain: 0.35 },
      { type: "triangle", freq: 61.7, gain: 0.25, detune: -9 },
      { type: "sine", freq: 87.3, gain: 0.08 },
    ],
    noise: [
      { type: "highpass", freq: 2200, q: 0.7, gain: 0.015, lfo: { rate: 0.6, depth: 0.01, target: "gain" } },
      { type: "lowpass", freq: 300, q: 0.7, gain: 0.08 },
    ],
  },
  intro: {
    factor: 1.0, cutoff: 190, q: 1.2, cutoffLfo: { rate: 0.043, depth: 35 },
    oscs: [
      { type: "sine", freq: 36.7, gain: 0.5 },
      { type: "sawtooth", freq: 55.0, gain: 0.22, detune: -6, lfo: { rate: 0.037, depth: 8, target: "detune" } },
      { type: "sawtooth", freq: 77.8, gain: 0.035, lfo: { rate: 0.023, depth: 0.035, target: "gain" } },
    ],
    noise: [
      { type: "bandpass", freq: 587, q: 18, gain: 0.02, lfo: { rate: 0.051, depth: 12, target: "freq" } },
      { type: "bandpass", freq: 831, q: 18, gain: 0.014, lfo: { rate: 0.051, depth: 17, target: "freq" } },
      { type: "bandpass", freq: 1244, q: 18, gain: 0.008, lfo: { rate: 0.051, depth: 25, target: "freq" } },
    ],
  },
};

interface ActiveDrone {
  zone: BattleZone;
  gain: GainNode;
  stoppers: Array<() => void>;
}
let activeDrone: ActiveDrone | null = null;

export function setBattleZone(zone: ArenaZoneInput | null, volume = 0.25, classicBeat = false): void {
  if (typeof window === "undefined") return;
  const audio = getAudioContext();
  if (!audio) return;
  const now = audio.currentTime;

  const targetZone = zone ? ARENA_ALIAS[zone] : null;
  if (activeDrone && activeDrone.zone === targetZone && targetZone) {
    const preset = DRONE_PRESETS[targetZone];
    const targetGain = Math.max(0.01, Math.min(0.12, volume * 0.08)) * preset.factor;
    activeDrone.gain.gain.setTargetAtTime(targetGain, now, 0.5);
    return;
  }

  if (activeDrone) {
    const old = activeDrone;
    activeDrone = null;
    try {
      old.gain.gain.cancelScheduledValues(now);
      old.gain.gain.setTargetAtTime(0.0001, now, targetZone ? 1.2 : 0.6);
      setTimeout(() => {
        for (const fn of old.stoppers) {
          try { fn(); } catch {}
        }
        try { old.gain.disconnect(); } catch {}
      }, targetZone ? 5000 : 2600);
    } catch {}
  }

  if (!targetZone || volume <= 0) return;

  try {
    const preset = DRONE_PRESETS[targetZone];
    const stoppers: Array<() => void> = [];
    const droneGain = audio.createGain();
    const targetGain = Math.max(0.01, Math.min(0.12, volume * 0.08)) * preset.factor;
    droneGain.gain.setValueAtTime(0.0001, now);
    droneGain.gain.setTargetAtTime(targetGain, now, targetZone === "intro" ? 2.0 : 1.0);
    droneGain.connect(getBus(audio, "amb"));

    const masterFilter = audio.createBiquadFilter();
    masterFilter.type = "lowpass";
    masterFilter.frequency.setValueAtTime(preset.cutoff, now);
    masterFilter.Q.setValueAtTime(preset.q, now);
    masterFilter.connect(droneGain);

    if (preset.cutoffLfo) {
      const lfo = audio.createOscillator();
      const lfoGain = audio.createGain();
      lfo.type = "sine";
      lfo.frequency.value = preset.cutoffLfo.rate;
      lfoGain.gain.value = preset.cutoffLfo.depth;
      lfo.connect(lfoGain);
      lfoGain.connect(masterFilter.frequency);
      lfo.start(now);
      stoppers.push(() => lfo.stop());
    }

    if (preset.ampLfo) {
      const lfo = audio.createOscillator();
      const lfoGain = audio.createGain();
      lfo.type = "sine";
      lfo.frequency.value = preset.ampLfo.rate;
      lfoGain.gain.value = targetGain * preset.ampLfo.depth;
      lfo.connect(lfoGain);
      lfoGain.connect(droneGain.gain);
      lfo.start(now);
      stoppers.push(() => lfo.stop());
    }

    for (const o of preset.oscs) {
      const osc = audio.createOscillator();
      const g = audio.createGain();
      osc.type = o.type;
      osc.frequency.value = o.freq;
      if (o.detune != null) osc.detune.value = o.detune;
      g.gain.value = o.gain;
      if (o.lfo) {
        const lfo = audio.createOscillator();
        const lg = audio.createGain();
        lfo.type = "sine";
        lfo.frequency.value = o.lfo.rate;
        lg.gain.value = o.lfo.depth;
        lfo.connect(lg);
        lg.connect(o.lfo.target === "detune" ? osc.detune : g.gain);
        lfo.start(now);
        stoppers.push(() => lfo.stop());
      }
      osc.connect(g);
      g.connect(masterFilter);
      osc.start(now);
      stoppers.push(() => osc.stop());
    }

    for (const n of preset.noise) {
      const src = audio.createBufferSource();
      src.buffer = getNoiseBuffer(audio);
      src.loop = true;
      const f = audio.createBiquadFilter();
      f.type = n.type;
      f.frequency.value = n.freq;
      f.Q.value = n.q;
      const g = audio.createGain();
      g.gain.value = n.gain;
      if (n.lfo) {
        const lfo = audio.createOscillator();
        const lg = audio.createGain();
        lfo.type = "sine";
        lfo.frequency.value = n.lfo.rate;
        lg.gain.value = n.lfo.depth;
        lfo.connect(lg);
        lg.connect(n.lfo.target === "freq" ? f.frequency : g.gain);
        lfo.start(now);
        stoppers.push(() => lfo.stop());
      }
      src.connect(f);
      f.connect(g);
      g.connect(droneGain);
      src.start(now);
      stoppers.push(() => src.stop());
    }

    // Früherer Klang: gleichbleibender Kampftakt, wählbar in den Einstellungen
    if (classicBeat) {
    const lofiChords = [
      [146.83, 174.61, 220.0, 261.63, 329.63], // Dm9
      [116.54, 174.61, 220.0, 293.66],         // Bbmaj7
      [196.0, 233.08, 293.66, 349.23],         // Gm7
      [110.0, 164.81, 207.65, 261.63],         // A7#5
    ];
    const lofiBus = audio.createBiquadFilter();
    lofiBus.type = "lowpass";
    lofiBus.frequency.value = 920;
    lofiBus.Q.value = 0.7;
    const lofiGain = audio.createGain();
    lofiGain.gain.value = 0.55;
    lofiBus.connect(lofiGain);
    lofiGain.connect(droneGain);

    let lofiStep = 0;
    const stepMs = 405; // ~74 BPM eighth-note chill groove
    const playLofiStep = () => {
      if (audio.state !== "running") return;
      const t = audio.currentTime + 0.02;
      const bar = Math.floor(lofiStep / 8) % lofiChords.length;
      const beat = lofiStep % 8;
      // Warm Rhodes / Pad chord on beat 0
      if (beat === 0) {
        for (const freq of lofiChords[bar]) {
          const o = audio.createOscillator();
          const g = audio.createGain();
          o.type = "triangle";
          o.frequency.setValueAtTime(freq, t);
          o.detune.setValueAtTime((Math.random() - 0.5) * 9, t);
          g.gain.setValueAtTime(0.0001, t);
          g.gain.linearRampToValueAtTime(0.09, t + 0.09);
          g.gain.exponentialRampToValueAtTime(0.0001, t + 3.1);
          o.connect(g);
          g.connect(lofiBus);
          o.start(t);
          o.stop(t + 3.15);
        }
      }
      // Soft lo-fi kick on 0 and 5
      if (beat === 0 || beat === 5) {
        const ko = audio.createOscillator();
        const kg = audio.createGain();
        ko.type = "sine";
        ko.frequency.setValueAtTime(112, t);
        ko.frequency.exponentialRampToValueAtTime(42, t + 0.14);
        kg.gain.setValueAtTime(0.24, t);
        kg.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);
        ko.connect(kg);
        kg.connect(lofiBus);
        ko.start(t);
        ko.stop(t + 0.22);
      }
      // Brushed lo-fi snare on 2 and 6
      if (beat === 2 || beat === 6) {
        const ns = audio.createBufferSource();
        ns.buffer = getNoiseBuffer(audio);
        const nf = audio.createBiquadFilter();
        nf.type = "bandpass";
        nf.frequency.value = 1150;
        nf.Q.value = 0.9;
        const ng = audio.createGain();
        ng.gain.setValueAtTime(0.09, t);
        ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.11);
        ns.connect(nf);
        nf.connect(ng);
        ng.connect(lofiBus);
        ns.start(t);
        ns.stop(t + 0.13);
      }
      // Subtle dusty hi-hat tick
      if (beat % 2 === 1) {
        const hs = audio.createBufferSource();
        hs.buffer = getNoiseBuffer(audio);
        const hf = audio.createBiquadFilter();
        hf.type = "highpass";
        hf.frequency.value = 4200;
        const hg = audio.createGain();
        hg.gain.setValueAtTime(0.025, t);
        hg.gain.exponentialRampToValueAtTime(0.0001, t + 0.04);
        hs.connect(hf);
        hf.connect(hg);
        hg.connect(lofiBus);
        hs.start(t);
        hs.stop(t + 0.05);
      }
      lofiStep = (lofiStep + 1) % 32;
    };
    playLofiStep();
    const lofiTimer = window.setInterval(playLofiStep, stepMs);
    stoppers.push(() => { window.clearInterval(lofiTimer); try { lofiGain.disconnect(); } catch { /* Knoten schon getrennt */ } });
    }

    activeDrone = { zone: targetZone, gain: droneGain, stoppers };
  } catch {}
}

// ── Neuronale MP3: Deutsche Sprachausgabe über vorgenerierte neuronale Erzähler-Aufnahmen (MP3) ──
// Keine Browser-Sprachsynthese mehr, nur aufgenommene Erzähler-Dateien. Rein präsentativ.
export type VoiceLineId = "act1" | "act2" | "act3" | "crisis" | "victory" | "siege" | "aether";

/** Gesprochener Text jeder Zeile (Transkript der MP3-Aufnahme). */
export const VOICE_LINES: Readonly<Record<VoiceLineId, string>> = {
  act1: "Akt Eins. Die Eiserne Charta. Die Hochöfen glühen kalt, und die Kronmark wartet auf dein Banner.",
  act2: "Akt Zwei. Das Gefäß des Demiurgen. Unter den Basaltbrüchen pulsiert, was besser versiegelt geblieben wäre.",
  act3: "Akt Drei. Stunde der Bresche. Die sieben Siegel brennen am Horizont. Nun entscheidet sich die Mark.",
  crisis: "Hört, ihr Herren der Mark! Eine Krise steht vor den Toren. Der Herold verlangt eure Entscheidung.",
  victory: "Der Sieg ist unser! Die Banner der Kronmark wehen über dem geschlagenen Feld.",
  siege: "Die Festung ist gefallen! Mauern und Tore beugen sich dem Banner der Eroberer.",
  aether: "Aus dem Äther hallt eine Stimme: Legenden vergehen, doch Max bleibt der Beste und Coolste der ganzen Kronmark.",
};

/** Datei unter public/game/voice/ je Erzählerzeile. */
export const VOICE_FILES: Readonly<Record<VoiceLineId, string>> = {
  act1: "act1.mp3",
  act2: "act2.mp3",
  act3: "act3.mp3",
  crisis: "crisis.mp3",
  victory: "victory.mp3",
  siege: "siege.mp3",
  aether: "max_aether.mp3",
};

export interface VoiceSettings {
  enabled: boolean;
  volume: number; // 0..1
  rate: number; // 0.6..1.4
}

const clampN = (n: number, lo: number, hi: number, fallback: number) =>
  Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : fallback;

/** Pfad des ASCII-Stimmenpakets (Base64-MP3s) relativ zur Basis-URL ("/" lokal, "/kronmark/" auf GitHub Pages). */
export function voicePackUrl(): string {
  const base = (((import.meta as { env?: { BASE_URL?: string } }).env?.BASE_URL) ?? "/").replace(/\/?$/, "/");
  return `${base}game/voice/voice-pack.json`;
}

/** Schlüssel im Stimmenpaket je Erzählerzeile (Dateiname ohne .mp3). */
export function voicePackKey(id: VoiceLineId): string {
  return VOICE_FILES[id].replace(/\.mp3$/, "");
}

let voiceAudio: HTMLAudioElement | null = null;

function getVoiceAudio(): HTMLAudioElement | null {
  try {
    if (typeof Audio === "undefined") return null;
    if (!voiceAudio) {
      voiceAudio = new Audio();
      voiceAudio.preload = "auto";
      for (const ev of ["play", "pause", "ended"]) voiceAudio.addEventListener?.(ev, () => { narrating = ev === "play"; applyMusic(); });
    }
    return voiceAudio;
  } catch {
    return null;
  }
}

// GB-66 (Option B): Die Aufnahmen liegen als Base64-Text in game/voice/voice-pack.json (rein ASCII,
// übersteht jeden Text-Upload unverändert). Laufzeit: Paket einmal laden, Base64 -> Bytes -> Blob(audio/mpeg)
// -> URL.createObjectURL. Keine Browser-Sprachsynthese.
const voiceBlobUrls: Partial<Record<VoiceLineId, string>> = {};
let voicePackPromise: Promise<boolean> | null = null;
let voiceRequestSeq = 0;

function decodeBase64Mp3(b64: string): Blob | null {
  try {
    if (typeof atob !== "function") return null;
    const bin = atob(b64);
    if (bin.length < 4) return null;
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i) & 0xff;
    const id3 = bytes[0] === 0x49 && bytes[1] === 0x44 && bytes[2] === 0x33;
    const frame = bytes[0] === 0xff && (bytes[1] & 0xe0) === 0xe0;
    if (!id3 && !frame) return null;
    return new Blob([bytes], { type: "audio/mpeg" });
  } catch {
    return null;
  }
}

/** Lädt das Stimmenpaket genau einmal und erzeugt je Zeile eine Blob-URL. Fehler: stiller Fallback (false). */
export function preloadVoicePack(): Promise<boolean> {
  if (voicePackPromise) return voicePackPromise;
  voicePackPromise = (async () => {
    try {
      if (typeof fetch !== "function" || typeof URL === "undefined" || typeof URL.createObjectURL !== "function") return false;
      const res = await fetch(voicePackUrl());
      if (!res.ok) return false;
      const pack = (await res.json()) as Record<string, unknown>;
      let n = 0;
      for (const id of Object.keys(VOICE_FILES) as VoiceLineId[]) {
        const b64 = pack?.[voicePackKey(id)];
        if (typeof b64 !== "string") continue;
        const blob = decodeBase64Mp3(b64);
        if (!blob) continue;
        voiceBlobUrls[id] = URL.createObjectURL(blob);
        n++;
      }
      return n > 0;
    } catch {
      return false;
    }
  })();
  return voicePackPromise;
}

// Im Browser das Paket schon beim Laden vorholen, damit die Wiedergabe beim ersten Klick synchron startet.
try {
  if (typeof window !== "undefined" && typeof fetch === "function") void preloadVoicePack();
} catch {}

function startVoiceClip(a: HTMLAudioElement, url: string, settings: VoiceSettings): boolean {
  try {
    try {
      a.pause();
    } catch {}
    a.src = url;
    a.volume = clampN(settings.volume, 0, 1, 0.8);
    const rate = clampN(settings.rate, 0.6, 1.4, 0.95);
    a.playbackRate = rate;
    try {
      (a as HTMLAudioElement & { preservesPitch?: boolean }).preservesPitch = true;
    } catch {}
    try {
      a.currentTime = 0;
    } catch {}
    const p = a.play() as Promise<void> | undefined;
    if (p && typeof p.catch === "function") p.catch(() => {});
    return true;
  } catch {
    return false;
  }
}

/**
 * Spielt eine deutsche Erzähler-Aufnahme aus dem Stimmenpaket ab. Eine laufende Zeile wird vorher abgebrochen.
 * Gibt true zurück, wenn die Wiedergabe gestartet (oder nach dem Laden des Pakets eingeplant) wurde.
 * Ohne Audio-Unterstützung oder bei blockierter Wiedergabe stiller Fallback: false bzw. kein Fehler.
 */
export function speakNarration(id: VoiceLineId, settings: VoiceSettings): boolean {
  if (!settings.enabled || !(settings.volume > 0)) return false;
  if (!VOICE_FILES[id]) return false;
  const a = getVoiceAudio();
  if (!a) return false;
  const seq = ++voiceRequestSeq;
  const ready = voiceBlobUrls[id];
  if (ready) return startVoiceClip(a, ready, settings);
  try {
    a.pause();
  } catch {}
  void preloadVoicePack().then((ok) => {
    if (!ok || seq !== voiceRequestSeq) return;
    const url = voiceBlobUrls[id];
    if (url) startVoiceClip(a, url, settings);
  });
  return true;
}

export function stopNarration(): void {
  voiceRequestSeq++;
  const a = voiceAudio;
  if (!a) return;
  try {
    a.pause();
    a.currentTime = 0;
  } catch {}
}
