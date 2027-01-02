// Musik: gleiche Noten bei gleicher Nummer, spielbare Tonlagen, gemeinsames Motiv, jede Lage hat ihr Stück.
import { existsSync } from "node:fs";
import { inCave, smithLines } from "../../src/components/PendulumQuest";
import { RUNE_SMITH } from "../../src/game/content";
import { acceptPendulum, autoResolveCombat, fleeCombat, newGame, resolveEvent, startGame, tryMove, type Game } from "../../src/game/engine";
import { SMITH_LINES, SONGS, songFor, speakLines } from "../../src/game/ownAudio";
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

  const scenes = [songFor("world", false), songFor("town", false), songFor("combat", false), songFor("calder", false), songFor("combat", true), songFor("bunker", false), songFor(null, true), songFor("combat", false, { ...SONGS, schlacht: [] })];
  check("TON Stück zur Lage: Land, Kampf, Höhle; ohne Datei spielt das Notenstück", scenes.join() === "land,land,schlacht,schlacht,tiefe,tiefe,,", scenes.join());
  const files = [...Object.values(SONGS).flat().map((n) => `musik/${n}`), ...Object.keys(SMITH_LINES).map((n) => `stimme/${n}`)];
  check("TON jede genannte Datei liegt im Spiel", files.length === 14 && files.every((f) => existsSync(`public/game/${f}.ogg`)));

  // Der ganze Weg der Aufgabe, Spruch für Spruch.
  const g0 = startGame(newGame(7, "off", 64, "kronmark", { gameMode: "solo" }));
  const met: Game = { ...g0, activeMerchantId: g0.merchants!.find((m) => m.name === RUNE_SMITH.name)!.id };
  const taken = acceptPendulum(met);
  const road = structuredClone({ ...taken, activeMerchantId: null }) as Game;
  road.players[0].hero.army = [{ unitId: "pike", count: 80 }];
  road.players[0].hero.mp = 99;
  const site = road.sites.find((s) => s.kind === "cave")!;
  const inside = tryMove(road, site.x, site.y);
  const fight = (pick: "a" | "b" | "c") => resolveEvent(inside, pick);
  const won = autoResolveCombat(fight("a"));
  const said = [smithLines(g0, met), smithLines(met, taken), smithLines(taken, road), smithLines(road, inside), smithLines(inside, fight("a")), smithLines(inside, fight("b")), smithLines(inside, fight("c")),
    smithLines(fight("a"), fleeCombat(fight("a"))), smithLines(fight("a"), won), smithLines({ ...won, activeMerchantId: null }, { ...won, activeMerchantId: met.activeMerchantId }), smithLines(road, road)];
  check("TON jeder Spruch kommt an seiner Stelle", JSON.stringify(said) === "[[1,2],[3],[],[4],[],[5],[6],[7],[8],[9],null]", JSON.stringify(said));
  check("TON die Höhle klingt im Fenster und im Schattenkampf, sonst nicht", inCave(inside) && inCave(fight("a")) && !inCave(road) && !inCave(won));

  // Ein noch ladender Spruch wird abgelöst: Sein verspäteter Abbruch darf den neuen nicht verschlucken. Ein Ladefehler gibt die Musik wieder frei.
  const plays: { src: string; stop: () => void }[] = [], talks: boolean[] = [], heard: Record<string, () => void> = {};
  const real = globalThis.Audio;
  let box: { onerror?: () => void } = {};
  globalThis.Audio = function (this: unknown) {
    return box = { src: "", volume: 1, paused: true, pause() {}, addEventListener(name: string, fn: () => void) { heard[name] = fn; },
      play(this: { src: string }) { return { catch: (stop: () => void) => plays.push({ src: this.src, stop }) }; } } as never;
  } as never;
  const talk = (on: boolean) => talks.push(on);
  speakLines([4], 1, talk);
  speakLines([1, 2], 1, talk);
  plays[0].stop();
  heard.ended();
  check("TON ein abgelöster Spruch verschluckt den nächsten nicht", plays.map((p) => p.src.match(/\d+/)![0]).join() === "4,1,2" && talks.every(Boolean), JSON.stringify(talks));
  box.onerror?.();
  check("TON nach einem Ladefehler wird die Musik wieder laut", talks.at(-1) === false);
  globalThis.Audio = real;
}
