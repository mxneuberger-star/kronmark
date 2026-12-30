// Musik: gleiche Noten bei gleicher Nummer, spielbare Tonlagen, gemeinsames Motiv, jede Lage hat ihr Stück.
import { composePhrase, MOTIF_DEGREES, MUSIC_TRACKS, soundMix, trackFor, type MusicScene } from "../../src/game/music";

type Check = (name: string, ok: boolean, detail?: string) => void;

export default function musik(check: Check) {
  const all = MUSIC_TRACKS.flatMap((track) => Array.from({ length: 24 }, (_, n) => ({ track, n, p: composePhrase(track, n) })));
  check("MUSIK gleiches Stück und gleiche Nummer ergeben dieselben Noten",
    all.every(({ track, n, p }) => JSON.stringify(p) === JSON.stringify(composePhrase(track, n))));
  const bad = all.flatMap(({ track, n, p }) => p.notes.filter((x) =>
    !(x.t >= -0.05 && x.t < p.beats && x.dur > 0 && x.vel > 0 && x.vel <= 1 && (x.inst === "drum" || x.inst === "frame" || (x.midi >= 30 && x.midi <= 90)))).map((x) => `${track} ${n} ${JSON.stringify(x)}`));
  check("MUSIK jede Note liegt in der Phrase und in einer hörbaren Lage", bad.length === 0, bad.slice(0, 3).join(" | "));
  const melodic = (p: (typeof all)[number]["p"], lead: string) => p.notes.filter((x) => x.inst === lead && x.t < 16).map((x) => x.midi);
  const contour = (m: number[]) => m.slice(1, MOTIF_DEGREES.length).map((v, i) => Math.sign(v - m[i])).join();
  const want = contour([...MOTIF_DEGREES]);
  const leads = { title: "horn", world: "flute", town: "flute", combat: "horn", calder: "horn", bloodmoon: "fiddle" } as const;
  const off = Object.entries(leads).filter(([t, inst]) => contour(melodic(composePhrase(t as keyof typeof leads, 0), inst)) !== want).map(([t]) => t);
  check("MUSIK Karte, Stadt und Kämpfe tragen dasselbe Motiv", off.length === 0, off.join());
  check("MUSIK keine zwei Phrasen in Folge sind gleich",
    all.every(({ track, n, p }) => JSON.stringify(p.notes) !== JSON.stringify(composePhrase(track, n + 1).notes)));

  const map: MusicScene = { mode: "map", title: false, story: false, bunker: false, bloodmoon: false, calder: false };
  const got = [
    trackFor({ ...map, title: true }), trackFor(map), trackFor({ ...map, mode: "town" }), trackFor({ ...map, mode: "combat", bloodmoon: true }),
    trackFor({ ...map, mode: "combat", calder: true }), trackFor({ ...map, bloodmoon: true }), trackFor({ ...map, story: true, bloodmoon: true }), trackFor({ ...map, story: true, bunker: true }),
  ];
  check("MUSIK jede Lage hat ihr eigenes Stück", got.join() === "title,world,town,combat,calder,bloodmoon,story,bunker", got.join());

  const flags = [false, true];
  const cases = flags.flatMap((sound) => flags.flatMap((music) => flags.flatMap((hum) => flags.flatMap((beat) => flags.flatMap((title) => flags.map((arena) => ({ sound, music, hum, beat, title, arena })))))));
  const base = { sound: true, music: true, hum: false, beat: false, title: false, arena: false };
  check("MUSIK früherer Klang ist wählbar, ab Werk aus und spielt nie gegen die Musik", cases.every((c) => { const m = soundMix(c); return !(m.music && (m.hum || m.beat)) && (c.sound || (!m.hum && !m.beat)) && (c.hum || c.beat || m.music === c.music); }) &&
    soundMix({ ...base, hum: true }).hum && soundMix({ ...base, beat: true, arena: true }).beat && soundMix({ ...base, hum: true, arena: true }).music && soundMix({ ...base, beat: true }).music);
}
