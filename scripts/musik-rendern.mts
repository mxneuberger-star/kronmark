// Rechnet jedes Musikstück im Browser als WAV aus und misst Pegel, Spitzen, Stille und Rechenzeit.
// Aufruf: npx tsx scripts/musik-rendern.mts [Zielordner] [Phrasen je Stück]
import { build } from "esbuild";
import { mkdirSync, writeFileSync } from "node:fs";
import { chromium } from "playwright";

const out = process.argv[2] ?? "artifacts/musik", phrases = Number(process.argv[3] ?? 2);
mkdirSync(out, { recursive: true });
const js = await build({
  stdin: { contents: `export * from "./src/game/music"; export { makeDeck, playNote } from "./src/game/musicPlayer";`, resolveDir: process.cwd(), loader: "ts" },
  bundle: true, write: false, format: "iife", globalName: "M",
});
const browser = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
const page = await browser.newPage();
await page.addScriptTag({ content: js.outputFiles[0].text });
const tracks = await page.evaluate("M.MUSIC_TRACKS") as string[];
for (const track of tracks) {
  const r = await page.evaluate(`(async () => {
    const list = Array.from({ length: ${phrases} }, (_, n) => M.composePhrase("${track}", n));
    const sec = list.reduce((s, p) => s + p.beats * 60 / p.bpm, 0) + 2, rate = 44100;
    const audio = new OfflineAudioContext(2, Math.ceil(sec * rate), rate);
    const deck = M.makeDeck(audio, audio.destination, "${track}");
    // Wie im Spiel: Noten erst kurz vorher anlegen, sonst misst man tausend wartende Klangerzeuger mit.
    let at = 0;
    const queue = [];
    for (const p of list) { const b = 60 / p.bpm; for (const n of p.notes) queue.push([Math.max(0, at + n.t * b), n, n.dur * b]); at += p.beats * b; }
    const feed = (now) => { while (queue.length && queue[0][0] < now + 1.6) { const [t, n, d] = queue.shift(); M.playNote(audio, deck, n, t, d); } };
    feed(0);
    for (let t = 0.3; t < sec - 0.5; t += 0.3) audio.suspend(t).then(() => { feed(t); void audio.resume(); });
    const t0 = performance.now(), buf = await audio.startRendering(), ms = performance.now() - t0;
    const l = buf.getChannelData(0), q = buf.getChannelData(1);
    let peak = 0, sum = 0, quiet = 0, run = 0, step = 0;
    const win = rate / 10, pcm = new Int16Array(l.length * 2);
    for (let i = 0; i < l.length; i += win) {
      let e = 0;
      for (let k = i; k < Math.min(i + win, l.length); k++) { e += l[k] ** 2 + q[k] ** 2; peak = Math.max(peak, Math.abs(l[k]), Math.abs(q[k])); }
      sum += e; run = Math.sqrt(e / win / 2) < 0.002 ? run + 0.1 : 0; quiet = Math.max(quiet, run);
    }
    for (let i = 0; i < l.length; i++) { pcm[2 * i] = Math.max(-1, Math.min(1, l[i])) * 32767; pcm[2 * i + 1] = Math.max(-1, Math.min(1, q[i])) * 32767; if (i) step = Math.max(step, Math.abs(l[i] - l[i - 1])); }
    const bytes = new Uint8Array(pcm.buffer); let bin = "";
    for (let i = 0; i < bytes.length; i += 32768) bin += String.fromCharCode(...bytes.subarray(i, i + 32768));
    return { sec, ms, peak, rms: 10 * Math.log10(sum / l.length / 2), quiet, step, data: btoa(bin) };
  })()`) as { sec: number; ms: number; peak: number; rms: number; quiet: number; step: number; data: string };
  const pcm = Buffer.from(r.data, "base64"), h = Buffer.alloc(44);
  h.write("RIFF", 0); h.writeUInt32LE(36 + pcm.length, 4); h.write("WAVEfmt ", 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(2, 22);
  h.writeUInt32LE(44100, 24); h.writeUInt32LE(176400, 28); h.writeUInt16LE(4, 32); h.writeUInt16LE(16, 34); h.write("data", 36); h.writeUInt32LE(pcm.length, 40);
  writeFileSync(`${out}/${track}.wav`, Buffer.concat([h, pcm]));
  console.log(`${track.padEnd(10)} ${r.sec.toFixed(0)} s, Pegel ${r.rms.toFixed(1)} dB, Spitze ${r.peak.toFixed(2)}, längste Stille ${r.quiet.toFixed(1)} s, größter Sprung ${r.step.toFixed(3)}, Rechenlast ${(r.ms / r.sec / 10).toFixed(1)} %`);
}
await browser.close();
