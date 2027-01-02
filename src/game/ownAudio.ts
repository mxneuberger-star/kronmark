// Aufgenommener Ton: Spielmusik und die Sprüche von Max dem Coolen. Jede Datei lädt erst, wenn sie spielt.
import type { MusicTrack } from "./music";

export type SongScene = "land" | "tiefe" | "schlacht";
/** Stücke je Lage, sie spielen reihum. Leere Liste: Dort klingt weiter das gespielte Notenstück aus music.ts. */
export const SONGS: Record<SongScene, readonly string[]> = { land: ["land-1", "land-2"], tiefe: ["tiefe-1"], schlacht: ["schlacht-1"] };
const broken = new Set<SongScene>();

/** Höhle und Bunker haben ihr eigenes Stück, auch im Kampf dort. */
export function songFor(track: MusicTrack | null, cave: boolean, songs = SONGS): SongScene | null {
  if (!track) return null;
  const scene: SongScene = cave || track === "bunker" ? "tiefe" : track === "combat" || track === "calder" ? "schlacht" : "land";
  return songs[scene].length && !broken.has(scene) ? scene : null;
}

const FADE = 0.45;
interface Player { el: HTMLAudioElement; gain: GainNode; at: number; timer: number }
const players = new Map<SongScene, Player>();
let current: SongScene | null = null;

function playerFor(audio: AudioContext, dest: AudioNode, scene: SongScene, onBroken: () => void): Player {
  const known = players.get(scene);
  if (known) return known;
  // Gestreamt statt entpackt: Acht Minuten im Speicher wären rund 180 MB.
  const el = new Audio(), gain = audio.createGain();
  el.preload = "none";
  gain.gain.value = 0;
  audio.createMediaElementSource(el).connect(gain).connect(dest);
  const p: Player = { el, gain, at: 0, timer: 0 };
  const list = SONGS[scene];
  el.loop = list.length === 1;
  const put = () => { el.src = `game/musik/${list[p.at % list.length]}.ogg`; };
  el.addEventListener("ended", () => {
    p.at++;
    put();
    if (current === scene) void el.play().catch(() => {});
  });
  el.addEventListener("error", () => {
    broken.add(scene);
    if (current === scene) current = null;
    onBroken();
  });
  put();
  players.set(scene, p);
  return p;
}

/** Wechselt mit Überblendung. Jedes Stück merkt sich seine Stelle. Lässt es sich nicht abspielen, meldet `onBroken`. */
export function playSong(audio: AudioContext, dest: AudioNode, scene: SongScene | null, volume: number, onBroken: () => void): void {
  if (current && current !== scene) {
    const old = players.get(current)!;
    old.gain.gain.setTargetAtTime(0, audio.currentTime, FADE);
    window.clearTimeout(old.timer);
    old.timer = window.setTimeout(() => old.el.pause(), 1900);
  }
  current = scene;
  if (!scene) return;
  const p = playerFor(audio, dest, scene, onBroken);
  window.clearTimeout(p.timer);
  p.gain.gain.setTargetAtTime(Math.max(0, Math.min(1, volume)), audio.currentTime, FADE);
  if (p.el.paused) void p.el.play().catch(() => {});
}

/** Für Prüfungen im Browser: was gerade läuft. */
export const nowSong = (): SongScene | null => current;

/** Wortlaut genau wie auf der Aufnahme, Datei `game/stimme/<Nummer>.ogg`. */
export const SMITH_LINES = {
  1: "Kalter Stahl, kühler Kopf. Such dir was aus.",
  2: "Dualität ist ein Irrtum. Kommt das Pendel dem Licht zu nah, wirft es einen größeren Schatten. Ist es zu weit weg, wird der Schatten tiefer. Leben kann man nur in der Mitte. Das eine braucht das andere. Zwei Seiten einer Münze.",
  3: "In der Höhle wartet jemand auf dich. Du kennst ihn besser als jeder andere.",
  4: "Wo stellst du dich hin?",
  5: "Mehr Licht, mehr Schatten, deine Wahl.",
  6: "Schlechte Ideen brauchen Opfer.",
  7: "Man kann sich in seinem Schatten verlieren und in seinem Spiegel.",
  8: "Es ist eine Sonate ohne Anfang und ohne Ende. Sie ist einfach für eine Weile.",
  9: "Die einen hängen links an der Waage, die anderen rechts. Ich bin der Prediger der radikalen Mitte.",
  10: "Das ist natürlich ein Witz. Die Mitte. Radikal? Nichts. Die Mitte kann nicht radikal sein. Jedes verdammte Mal.",
} as const;
export type SmithLine = keyof typeof SMITH_LINES;

let voice: HTMLAudioElement | null = null;
let queue: SmithLine[] = [];
let talk = 0;
let held = false;

function nextLine(onTalk: (talking: boolean) => void) {
  const n = queue.shift(), mine = ++talk;
  held = false;
  onTalk(n != null);
  if (n == null || !voice) return;
  // Ohne Ton geht es still weiter: Der Wortlaut steht immer auch auf dem Bildschirm. Ein längst abgelöster Spruch darf den neuen nicht abbrechen.
  const quit = () => { if (mine === talk && !held) { queue = []; talk++; onTalk(false); } };
  voice.onerror = quit;
  voice.src = `game/stimme/${n}.ogg`;
  void voice.play().catch(quit);
}

/** Im verdeckten Fenster macht er Pause und spricht danach weiter. */
export function holdLines(hidden: boolean): void {
  if (!voice || hidden === held) return;
  if (hidden) {
    if (voice.paused) return;
    held = true;
    voice.pause();
  } else {
    held = false;
    void voice.play().catch(() => voice?.onerror?.("gesperrt"));
  }
}

/** Spricht die Zeilen nacheinander. Eine leere Liste bricht ab. */
export function speakLines(lines: readonly SmithLine[], volume: number, onTalk: (talking: boolean) => void): void {
  if (typeof Audio === "undefined" || (!voice && !lines.length)) return;
  if (!voice) {
    voice = new Audio();
    voice.addEventListener("ended", () => nextLine(onTalk));
  }
  voice.pause();
  voice.volume = Math.max(0, Math.min(1, volume));
  queue = [...lines];
  nextLine(onTalk);
}
