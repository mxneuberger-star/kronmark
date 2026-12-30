// Eigene Musik als Noten statt als Datei: gleiches Stück und gleiche Nummer ergeben immer dieselbe Phrase.
// Ein gemeinsames Motiv (MOTIF) zieht sich durch alle Orte, nur Tonart, Tempo und Besetzung wechseln.

export type MusicTrack = "title" | "world" | "town" | "combat" | "calder" | "bloodmoon" | "story" | "bunker";
export const MUSIC_TRACKS: readonly MusicTrack[] = ["title", "world", "town", "combat", "calder", "bloodmoon", "story", "bunker"];
export type Instrument = "lute" | "flute" | "fiddle" | "low" | "choir" | "horn" | "bell" | "drum" | "frame" | "pulse";

export interface MusicNote {
  /** Beginn und Dauer in Schlägen ab Phrasenanfang. */
  t: number;
  dur: number;
  /** Tonhöhe als MIDI-Nummer, bei Trommeln ohne Bedeutung. */
  midi: number;
  inst: Instrument;
  vel: number;
}
export interface MusicPhrase { bpm: number; beats: number; notes: MusicNote[] }

const DORIAN = [0, 2, 3, 5, 7, 9, 10];
const MINOR = [0, 2, 3, 5, 7, 8, 10];
const PHRYGIAN = [0, 1, 3, 5, 7, 8, 10];
const MIXO = [0, 2, 4, 5, 7, 9, 10];

/** Stufen der Tonleiter mit Dauer: Sprung zur Quinte, Seufzer, Rückweg. */
const MOTIF: ReadonlyArray<readonly [degree: number, beats: number]> = [[0, 1.5], [4, 0.5], [5, 1], [4, 1], [3, 1], [2, 0.5], [1, 0.5], [0, 2]];
export const MOTIF_DEGREES: readonly number[] = MOTIF.map(([d]) => d);

interface Piece {
  bpm: number;
  root: number;
  scale: readonly number[];
  /** Akkorde als Stufen, je einer pro Takt, acht Takte. */
  chords: ReadonlyArray<readonly number[]>;
  lead: readonly Instrument[];
  /** Jede wievielte Phrase bleibt ohne Melodie, damit das Ohr ausruht. */
  rest: number;
}

const PIECES: Record<MusicTrack, Piece> = {
  title: { bpm: 60, root: 50, scale: MINOR, chords: [[0, 0, 5, 5, 2, 2, 6, 6], [0, 5, 3, 4, 0, 5, 6, 0]], lead: ["horn", "fiddle"], rest: 4 },
  world: { bpm: 66, root: 50, scale: DORIAN, chords: [[0, 6, 3, 0, 2, 6, 3, 0], [0, 0, 2, 6, 3, 3, 4, 0], [3, 0, 6, 0, 3, 2, 6, 0]], lead: ["flute", "fiddle", "lute"], rest: 3 },
  town: { bpm: 78, root: 53, scale: MIXO, chords: [[0, 6, 3, 0, 0, 3, 6, 0], [3, 0, 4, 0, 3, 6, 3, 0]], lead: ["flute", "lute", "fiddle"], rest: 4 },
  combat: { bpm: 96, root: 50, scale: MINOR, chords: [[0, 0, 5, 5, 3, 3, 6, 6], [0, 0, 6, 6, 5, 5, 6, 6]], lead: ["horn", "fiddle"], rest: 3 },
  calder: { bpm: 104, root: 48, scale: PHRYGIAN, chords: [[0, 0, 1, 1, 0, 0, 6, 1], [0, 1, 5, 4, 0, 1, 6, 0]], lead: ["horn", "choir"], rest: 4 },
  bloodmoon: { bpm: 54, root: 49, scale: PHRYGIAN, chords: [[0, 0, 1, 1, 0, 0, 6, 0], [0, 1, 0, 6, 5, 5, 1, 0]], lead: ["fiddle", "bell"], rest: 2 },
  story: { bpm: 56, root: 52, scale: MINOR, chords: [[0, 5, 2, 6, 0, 3, 5, 0], [5, 5, 2, 2, 3, 3, 0, 0]], lead: ["lute", "flute"], rest: 2 },
  bunker: { bpm: 50, root: 46, scale: PHRYGIAN, chords: [[0, 0, 0, 0, 1, 1, 0, 0], [0, 0, 5, 5, 0, 0, 1, 0]], lead: ["bell"], rest: 2 },
};

function rngOf(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let x = Math.imul(a ^ (a >>> 15), 1 | a);
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}

const BAR = 4;
export const PHRASE_BARS = 8;

/** Phrase Nummer `n` eines Stücks: acht Takte Viervierteltakt. */
export function composePhrase(track: MusicTrack, n: number): MusicPhrase {
  const p = PIECES[track];
  const rnd = rngOf(MUSIC_TRACKS.indexOf(track) * 7919 + n * 104729 + 17);
  const chords = p.chords[n % p.chords.length];
  const notes: MusicNote[] = [];
  const pitch = (deg: number, octave = 0) => p.root + 12 * (octave + Math.floor(deg / 7)) + p.scale[((deg % 7) + 7) % 7];
  const put = (inst: Instrument, t: number, dur: number, midi: number, vel: number) => notes.push({ t, dur, midi, inst, vel });
  const fight = track === "combat" || track === "calder";
  const melody = n % p.rest !== p.rest - 1;

  chords.forEach((c, bar) => {
    const t = bar * BAR;
    const held = bar > 0 && chords[bar - 1] === c;
    // Fläche: Akkord liegt, solange er sich nicht ändert.
    if (!held && track !== "town") {
      const len = (chords[bar + 1] === c ? 2 : 1) * BAR;
      const pad: Instrument = track === "bunker" ? "pulse" : "choir";
      for (const d of [0, 2, 4]) put(pad, t, len + 0.6, pitch(c + d), fight ? 0.3 : 0.45);
      put("low", t, len + 0.3, pitch(c, -1), 0.5);
    }
    if (track === "world" || track === "town" || track === "story") {
      // Gezupfte Begleitung mit kleinen Lücken, damit sie nicht wie eine Spieluhr läuft.
      const run = track === "town" ? [0, 4, 7, 9, 7, 4, 9, 4] : [0, 4, 7, 9, 11, 9, 7, 4];
      run.forEach((d, i) => {
        if (track === "story" ? i % 2 === 1 : i > 0 && rnd() < 0.18) return;
        put("lute", t + i / 2 + (rnd() - 0.5) * 0.03, 2, pitch(c + d, -1), (i === 0 ? 0.62 : 0.4) + rnd() * 0.1);
      });
    }
    if (track === "town") {
      put("low", t, BAR, pitch(c, -1), 0.35);
      put("frame", t, 1, 0, 0.4);
      put("frame", t + 2.5, 1, 0, 0.25);
      if (bar % 2 === 1) put("frame", t + 3.5, 1, 0, 0.2);
    }
    if (track === "bloodmoon") { put("drum", t, 1, 0, 0.5); put("drum", t + 0.75, 1, 0, 0.3); }
    if (track === "bunker" && bar % 2 === 0) put("bell", t + 2 + Math.floor(rnd() * 4) / 2, 4, pitch(rnd() < 0.5 ? 1 : 4, 2), 0.25);
    if (fight) {
      // Treibende Achtel in den tiefen Streichern, Trommeln auf unregelmäßigen Betonungen.
      const push = track === "calder" ? [0, 0, 1, 0, 0, 1, 0, -1] : [0, 0, 4, 0, 0, 4, 2, 4];
      push.forEach((d, i) => put("low", t + i / 2, 0.42, pitch(c + d, -1), i % 3 === 0 ? 0.62 : 0.4));
      for (const [b, v] of track === "calder" ? [[0, 0.9], [0.75, 0.5], [1.5, 0.75], [2.5, 0.6], [3, 0.8], [3.5, 0.55]] : [[0, 0.85], [1.5, 0.6], [3, 0.7]]) put("drum", t + b, 1, 0, v);
      for (const b of [1, 2, 2.75]) if (rnd() < 0.7) put("frame", t + b, 1, 0, 0.3);
      if (bar === PHRASE_BARS - 1) for (let i = 0; i < 4; i++) put("drum", t + 2 + i / 2, 1, 0, 0.45 + i * 0.13);
    }
  });

  if (melody) {
    const inst = p.lead[n % p.lead.length];
    const oct = inst === "horn" || inst === "choir" ? 0 : 1;
    const loud = inst === "bell" ? 0.35 : 0.6;
    const sing = (t: number, deg: number, beats: number, vel = loud) => put(inst, t, beats * 0.96, pitch(deg, oct), vel);
    // Takte 1–2: Motiv. Im Kampf und unter dem Blutmond doppelt so breit.
    const wide = fight || track === "bloodmoon" || track === "title" ? 2 : 1;
    let t = 0;
    for (const [d, b] of MOTIF) { sing(t, d, b * wide); t += b * wide; }
    // Danach eine Antwort: schrittweise, auf betonten Zeiten ein Akkordton, am Ende der Grundton.
    let deg = 4;
    for (t = Math.max(t, 16); t < 28;) {
      const c = chords[Math.floor(t / BAR)];
      const beats = [1, 1, 2, 1.5, 0.5][Math.floor(rnd() * 5)] * (track === "bunker" ? 2 : 1);
      if (t % 2 === 0) {
        const tones = [-3, 0, 2, 4, 7].map((x) => c + x).filter((x) => x >= -1 && x <= 8);
        deg = tones.sort((a, b) => Math.abs(a - deg) - Math.abs(b - deg))[rnd() < 0.7 ? 0 : 1] ?? c;
      } else deg += rnd() < 0.5 ? -1 : 1;
      deg = Math.max(-1, Math.min(8, deg));
      if (rnd() > 0.12) sing(t, deg, beats, loud * 0.88);
      t += beats;
    }
    const last = chords[PHRASE_BARS - 1];
    sing(Math.max(28, t), [0, 2, 4].map((x) => (last + x) % 7).sort((a, b) => Math.abs(a - deg) - Math.abs(b - deg))[0], 3);
  }
  return { bpm: p.bpm, beats: PHRASE_BARS * BAR, notes: notes.sort((a, b) => a.t - b.t) };
}

export interface MusicScene {
  mode: string;
  title: boolean;
  story: boolean;
  bunker: boolean;
  bloodmoon: boolean;
  calder: boolean;
}

/** Welches Stück zur Lage gehört. Kampf geht vor Erzählung, Erzählung vor Ort. */
export function trackFor(s: MusicScene): MusicTrack | null {
  if (s.title || s.mode === "title") return "title";
  if (s.mode === "combat") return s.calder ? "calder" : "combat";
  if (s.bunker) return "bunker";
  if (s.story) return "story";
  if (s.mode === "town") return "town";
  if (s.mode === "map") return s.bloodmoon ? "bloodmoon" : "world";
  return "title";
}

/**
 * Was klingt, wenn der frühere Klang gewählt ist. Brummen und Kampftakt ersetzen die Musik dort, wo sie laufen,
 * damit nie zwei Tonarten gegeneinander spielen. `arena`: Im Kampfgebiet liegt schon der Grundton des Bodens.
 */
export function soundMix(o: { sound: boolean; music: boolean; hum: boolean; beat: boolean; title: boolean; arena: boolean }): { music: boolean; hum: boolean; beat: boolean } {
  const beat = o.sound && o.beat && o.arena;
  const hum = o.sound && o.hum && !o.title && (!o.arena || beat || !o.music);
  return { music: o.music && !beat && !hum, hum, beat };
}
