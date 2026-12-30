// Spielt die Noten aus music.ts mit kleinen Klangerzeugern im Browser. Keine Audiodateien, keine Lizenzen.
import { composePhrase, PHRASE_BARS, type Instrument, type MusicNote, type MusicTrack } from "./music";

const hz = (midi: number) => 440 * 2 ** ((midi - 69) / 12);

const plucks = new Map<string, AudioBuffer>();
/** Gezupfte Saite nach Karplus und Strong: ein Rauschstoß, der in einer Schleife ausklingt. */
function pluck(audio: BaseAudioContext, midi: number): AudioBuffer {
  const key = `${audio.sampleRate}:${midi}`;
  const hit = plucks.get(key);
  if (hit) return hit;
  const rate = audio.sampleRate, period = rate / hz(midi), size = Math.floor(period);
  const buf = audio.createBuffer(1, Math.floor(rate * 2.2), rate), out = buf.getChannelData(0);
  const line = new Float32Array(size);
  let seed = midi * 7919 + 1, soft = 0;
  for (let i = 0; i < size; i++) {
    seed = (Math.imul(seed, 1103515245) + 12345) & 0x7fffffff;
    soft += 0.45 * ((seed / 0x3fffffff - 1) - soft);
    line[i] = soft;
  }
  for (let i = 0, k = 0; i < out.length; i++, k = (k + 1) % size) {
    const next = line[(k + 1) % size];
    out[i] = line[k] * Math.min(1, i / (rate * 0.002), (out.length - i) / (rate * 0.2));
    line[k] = 0.4985 * (line[k] + next);
  }
  plucks.set(key, buf);
  return buf;
}

let hall: AudioBuffer | null = null;
/** Nachhall eines steinernen Saals, einmal berechnet. */
function hallOf(audio: BaseAudioContext): AudioBuffer {
  if (hall?.sampleRate === audio.sampleRate) return hall;
  const len = Math.floor(audio.sampleRate * 1.8);
  hall = audio.createBuffer(2, len, audio.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = hall.getChannelData(ch);
    let seed = 4711 + ch * 97, low = 0;
    for (let i = 0; i < len; i++) {
      seed = (Math.imul(seed, 1103515245) + 12345) & 0x7fffffff;
      low += (0.5 - 0.42 * (i / len)) * ((seed / 0x3fffffff - 1) - low);
      d[i] = low * (1 - i / len) ** 2.6;
    }
  }
  return hall;
}

/** Klangfarbe: Wellenform, zweite Stimme (Verstimmung in Cent), Filter, An- und Abschwellen, Pegel, Panorama. */
const VOICE: Record<Exclude<Instrument, "lute" | "drum" | "frame">, { wave: OscillatorType; detune: number; cut: number; attack: number; release: number; gain: number; pan: number; vibrato?: number }> = {
  flute: { wave: "triangle", detune: 0, cut: 2400, attack: 0.07, release: 0.18, gain: 0.16, pan: 0.25, vibrato: 9 },
  fiddle: { wave: "sawtooth", detune: 7, cut: 1700, attack: 0.12, release: 0.25, gain: 0.07, pan: -0.3, vibrato: 11 },
  horn: { wave: "sawtooth", detune: 4, cut: 760, attack: 0.1, release: 0.35, gain: 0.13, pan: -0.15 },
  low: { wave: "sawtooth", detune: 9, cut: 420, attack: 0.05, release: 0.16, gain: 0.14, pan: 0.1 },
  choir: { wave: "triangle", detune: 12, cut: 900, attack: 0.9, release: 1.3, gain: 0.05, pan: 0 },
  pulse: { wave: "square", detune: 5, cut: 300, attack: 1.2, release: 1.4, gain: 0.05, pan: 0 },
  bell: { wave: "sine", detune: 0, cut: 6000, attack: 0.004, release: 2.6, gain: 0.12, pan: 0.35 },
};

/** Filter und Platz im Raum gelten für alle Töne eines Instruments und werden einmal je Stück angelegt. */
function seat(audio: BaseAudioContext, deck: Deck, inst: keyof typeof VOICE): AudioNode {
  const known = deck.seats.get(inst);
  if (known) return known;
  const filter = audio.createBiquadFilter(), pan = audio.createStereoPanner();
  filter.type = "lowpass";
  filter.frequency.value = VOICE[inst].cut;
  pan.pan.value = VOICE[inst].pan;
  filter.connect(pan).connect(deck.input);
  deck.seats.set(inst, filter);
  return filter;
}

export function playNote(audio: BaseAudioContext, deck: Deck, note: MusicNote, at: number, sec: number): void {
  const env = audio.createGain(), dest = deck.input;
  if (note.inst === "lute") {
    const src = audio.createBufferSource();
    src.buffer = pluck(audio, note.midi);
    env.gain.value = note.vel * 0.55;
    // Die Schleife hat ganze Längen plus eine halbe durch die Mittelung. Der Rest wird über das Tempo gestimmt.
    src.playbackRate.value = (hz(note.midi) * (Math.floor(audio.sampleRate / hz(note.midi)) + 0.5)) / audio.sampleRate;
    src.connect(env).connect(dest);
    src.start(at);
    return;
  }
  if (note.inst === "drum" || note.inst === "frame") {
    const deep = note.inst === "drum", len = deep ? 0.55 : 0.2;
    const o = audio.createOscillator();
    o.frequency.setValueAtTime(deep ? 105 : 210, at);
    o.frequency.exponentialRampToValueAtTime(deep ? 46 : 130, at + len * 0.35);
    env.gain.setValueAtTime(note.vel * (deep ? 0.55 : 0.3), at);
    env.gain.exponentialRampToValueAtTime(0.0005, at + len);
    o.connect(env).connect(dest);
    o.start(at);
    o.stop(at + len);
    return;
  }
  const v = VOICE[note.inst], peak = note.vel * v.gain, end = at + Math.max(sec, v.attack), stop = end + v.release;
  env.gain.setValueAtTime(0, at);
  env.gain.linearRampToValueAtTime(peak, at + v.attack);
  if (note.inst === "bell") env.gain.exponentialRampToValueAtTime(0.0002, stop);
  else {
    env.gain.setValueAtTime(peak, end);
    env.gain.linearRampToValueAtTime(0, stop);
  }
  env.connect(seat(audio, deck, note.inst));
  // Glocke: zweiter Teilton unharmonisch. Sonst zwei leicht verstimmte Stimmen, das klingt nach Gruppe.
  const partials = note.inst === "bell" ? [1, 2.76] : v.detune ? [1, 1] : [1];
  partials.forEach((ratio, i) => {
    const o = audio.createOscillator();
    o.type = v.wave;
    o.frequency.value = hz(note.midi) * ratio;
    o.detune.value = i ? v.detune : -v.detune;
    if (v.vibrato && sec > 0.5) {
      const wobble = audio.createOscillator(), depth = audio.createGain();
      wobble.frequency.value = 5.1;
      depth.gain.setValueAtTime(0, at + 0.25);
      depth.gain.linearRampToValueAtTime(v.vibrato, at + 0.8);
      wobble.connect(depth).connect(o.detune);
      wobble.start(at);
      wobble.stop(stop);
    }
    o.connect(env);
    o.start(at);
    o.stop(stop);
  });
}

export interface Deck { input: GainNode; out: GainNode; seats: Map<Instrument, AudioNode> }
/** Gemessen mit scripts/musik-rendern.mts: Alle Stücke liegen bei -23 LUFS, Kämpfe bei -21. */
const LEVEL: Record<MusicTrack, number> = { title: 1.02, world: 0.7, town: 0.73, combat: 0.84, calder: 0.66, bloodmoon: 1.15, story: 0.82, bunker: 1.23 };

/** Ein Plattenteller: trockener Klang plus Saalhall, eigener Regler zum Überblenden. */
export function makeDeck(audio: BaseAudioContext, dest: AudioNode, track: MusicTrack): Deck {
  const input = audio.createGain(), out = audio.createGain(), wet = audio.createGain(), room = audio.createConvolver();
  room.buffer = hallOf(audio);
  wet.gain.value = 0.35;
  input.connect(out);
  input.connect(room).connect(wet).connect(out);
  out.connect(dest);
  input.gain.value = LEVEL[track];
  return { input, out, seats: new Map() };
}

const FADE = 1.4, LOOKAHEAD = 1.6, TICK_MS = 300;
interface Playing { track: MusicTrack; deck: Deck; start: number; next: number; notes: MusicNote[]; beat: number; beats: number }
let playing: Playing | null = null;
let timer = 0;
/** Jeder Ort setzt sein Stück fort, statt nach jedem Kampf wieder mit Takt eins zu beginnen. */
const phraseNo = new Map<MusicTrack, number>();

function load(p: Playing, start: number) {
  const n = phraseNo.get(p.track) ?? 0;
  phraseNo.set(p.track, n + 1);
  const phrase = composePhrase(p.track, n);
  p.beat = 60 / phrase.bpm;
  p.beats = PHRASE_BARS * 4;
  p.notes = phrase.notes;
  p.start = start;
  p.next = 0;
}

function tick(audio: AudioContext) {
  const p = playing;
  if (!p || audio.state !== "running") return;
  const now = audio.currentTime;
  // Der Browser bremst verdeckte Fenster: nach einer langen Lücke neu ansetzen statt alles nachzuholen.
  if (now > p.start + p.beats * p.beat) load(p, now + 0.1);
  for (;;) {
    if (p.next >= p.notes.length) {
      const end = p.start + p.beats * p.beat;
      if (end > now + LOOKAHEAD) return;
      load(p, end);
    }
    const note = p.notes[p.next], at = p.start + note.t * p.beat;
    if (at > now + LOOKAHEAD) return;
    p.next++;
    if (at > now - 0.05) playNote(audio, p.deck, note, Math.max(at, now), note.dur * p.beat);
  }
}

/** Wechselt das Stück mit Überblendung oder regelt nur die Lautstärke. `null` blendet aus. */
export function playTrack(audio: AudioContext, dest: AudioNode, track: MusicTrack | null, volume: number): void {
  const now = audio.currentTime, level = Math.max(0, Math.min(1, volume));
  if (playing && playing.track === track && level > 0) {
    playing.deck.out.gain.setTargetAtTime(level, now, 0.15);
    return;
  }
  if (playing) {
    const old = playing.deck;
    playing = null;
    old.out.gain.cancelScheduledValues(now);
    old.out.gain.setTargetAtTime(0, now, FADE / 4);
    window.setTimeout(() => old.out.disconnect(), (FADE + 0.4) * 1000);
  }
  window.clearInterval(timer);
  if (!track || level <= 0) return;
  const deck = makeDeck(audio, dest, track);
  deck.out.gain.setValueAtTime(0, now);
  deck.out.gain.setTargetAtTime(level, now + 0.2, FADE / 3);
  playing = { track, deck, start: 0, next: 0, notes: [], beat: 1, beats: 0 };
  load(playing, now + 0.4);
  tick(audio);
  timer = window.setInterval(() => tick(audio), TICK_MS);
}

/** Für Prüfungen im Browser: was gerade läuft. */
export const nowPlaying = (): MusicTrack | null => playing?.track ?? null;
