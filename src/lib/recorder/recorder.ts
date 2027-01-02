// Partie aufnehmen: Video, Sprachnotizen, Züge und Bildrate, nur auf dem Gerät des Spielers.
// Wird erst geladen, wenn jemand die Aufnahme einschaltet. Nichts wird hochgeladen.
// Video am PC: der ganze Tab. Am Handy gibt es das im Browser nicht, dort nur die gezeichnete Fläche (Karte, Kampf) ohne Menüs.
import type { Game } from "@/game/engine";
import { clipFrom, headOf, zipOf, type ZipEntry } from "./recorderFile";

export type RecordMode = "clips" | "full";
export type RecordTap = { current: ((action: { type: string }) => void) | null };
export interface RecordSource { game: () => Game; save: (g: Game) => string; tap: RecordTap }
/** Eine gespeicherte Aufnahme auf diesem Gerät. */
export interface Session { id: number; notes: number; bytes: number; ms: number; full: boolean }

const PRE_MS = 15_000;
const NOTE_MAX_MS = 120_000;
const SAMPLE_MS = 5_000;
/** Über dieser Größe wird die Datei geteilt: Chats nehmen meist höchstens 30 MB an. */
const PART_BYTES = 25_000_000;

type Chunk = { t: number; blob: Blob };
type Take = { no: number; rec: MediaRecorder; stream: MediaStream; head: Blob | null; h264: boolean; chunks: Chunk[]; pending: Blob[]; canvas?: HTMLCanvasElement; w: number; h: number };
type Note = { n: number; t: number; end?: number; day: number; mode: string; view: string; link?: string; text?: string; voice?: string; clips?: { file: string; fromMs: number }[] };
type Part =
  | { s: number; k: "log"; text: string }
  | { s: number; k: "video"; take: number; blob: Blob }
  | { s: number; k: "note"; note: Note; files: { name: string; blob: Blob }[] };

// ── Ablage im Browser ──
let dbOpen: Promise<IDBDatabase> | null = null;
const db = () => (dbOpen ??= new Promise((ok, no) => {
  const r = indexedDB.open("kronmark-aufnahme", 1);
  r.onupgradeneeded = () => {
    r.result.createObjectStore("sessions", { keyPath: "id" });
    r.result.createObjectStore("parts", { autoIncrement: true }).createIndex("s", "s");
  };
  r.onsuccess = () => ok(r.result);
  r.onerror = () => { dbOpen = null; no(r.error); };
}));
async function idb<T>(store: "sessions" | "parts", mode: IDBTransactionMode, run: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const t = (await db()).transaction(store, mode);
  const r = run(t.objectStore(store));
  return new Promise((ok, no) => { t.oncomplete = () => ok(r.result); t.onerror = t.onabort = () => no(t.error); });
}

// ── Zustand für die Anzeige ──
export interface RecorderView { on: boolean; busy: boolean; video: "tab" | "canvas" | "off"; note: { since: number; voice: boolean } | null; message: string; done: number | null }
let view: RecorderView = { on: false, busy: false, video: "off", note: null, message: "", done: null };
const listeners = new Set<() => void>();
export const recorderView = () => view;
export const subscribeRecorder = (f: () => void) => { listeners.add(f); return () => void listeners.delete(f); };
const show = (p: Partial<RecorderView>) => { view = { ...view, ...p }; listeners.forEach((f) => f()); };

// ── Laufende Aufnahme ──
let session: Session = { id: 0, notes: 0, bytes: 0, ms: 0, full: false };
let getGame: () => Game;
/** Kommt vom Spiel herein, damit die Aufnahme ein eigenes kleines Paket bleibt. */
let serializeSave: (g: Game) => string;
let tap: RecordTap;
let t0 = 0;
let log: string[] = [];
let take: Take | null = null;
let takeNo = 0;
let oldTakes: Take[] = [];
let display: MediaStream | null = null;
let fps = 30;
let note: Note | null = null;
let voice: { rec: MediaRecorder; blobs: Blob[]; stream: MediaStream } | null = null;
let noteTimer = 0;
let noteSave = "";
/** Getippter Text der laufenden Notiz. Liegt hier, damit er auf jedem Weg mitgespeichert wird. */
let draft = "";
export const setDraft = (text: string) => { draft = text; };
let raf = 0;
let chain: Promise<boolean> = Promise.resolve(true);

const now = () => Math.round(performance.now() - t0);
const write = (row: object) => log.push(JSON.stringify({ t: now(), ...row }));
const topWindow = () => [...document.querySelectorAll('[aria-modal="true"]')].at(-1)?.getAttribute("aria-label") ?? "";
const viewName = () => getGame().mode + (topWindow() ? ": " + topWindow() : "");

/** Legt Teile nacheinander ab. Ist der Speicher voll, endet die Aufnahme, und der Spieler erfährt es. */
function keep(part: Part, bytes: number): Promise<boolean> {
  session.bytes += bytes;
  session.ms = now();
  const head = { ...session };
  chain = chain.then(async () => {
    await idb("parts", "readwrite", (s) => s.add(part));
    await idb("sessions", "readwrite", (s) => s.put(head));
    return true;
  }).catch(() => {
    stopVideo();
    show({ message: "Der Speicher auf diesem Gerät ist voll. Das Video ist aus, das bisher Gespeicherte bleibt." });
    return false;
  });
  return chain;
}

// ── Video ──
/** Am liebsten ein Format, das die Grafikkarte selbst packt. Sonst das sparsamste, und dann mit halb so vielen Bildern. */
async function pickType(w: number, h: number): Promise<{ mimeType: string; chip: boolean }> {
  const types = ["h264", "vp9", "vp8"].map((c) => "video/webm;codecs=" + c).filter((c) => MediaRecorder.isTypeSupported(c));
  for (const mimeType of types) {
    const info = await navigator.mediaCapabilities?.encodingInfo({ type: "record", video: { contentType: mimeType, width: w, height: h, bitrate: 1_200_000, framerate: 30 } }).catch(() => null);
    if (info?.supported && info.powerEfficient) return { mimeType, chip: true };
  }
  return { mimeType: types.at(-1) ?? "", chip: false };
}

function mainCanvas(): HTMLCanvasElement | null {
  let best: HTMLCanvasElement | null = null;
  let area = innerWidth * innerHeight * 0.3;
  for (const c of document.querySelectorAll("canvas")) {
    const r = c.getBoundingClientRect();
    if (r.width * r.height > area) { best = c; area = r.width * r.height; }
  }
  return best;
}

async function openTake(stream: MediaStream, w: number, h: number, canvas?: HTMLCanvasElement): Promise<void> {
  const no = ++takeNo;
  const { mimeType, chip } = await pickType(w, h);
  if (no !== takeNo || !view.on || !mimeType) {
    if (canvas) stream.getTracks().forEach((x) => x.stop());
    return;
  }
  const opts = { mimeType, videoBitsPerSecond: canvas ? 900_000 : 1_200_000, videoKeyFrameIntervalDuration: 2000 };
  const rec = new MediaRecorder(stream, opts);
  const mine: Take = { no, rec, stream, head: null, h264: mimeType.includes("h264"), chunks: [], pending: [], canvas, w, h };
  let first = true;
  rec.ondataavailable = async (e) => {
    if (!e.data.size) return;
    const t = now();
    const isFirst = first;
    first = false;
    mine.chunks.push({ t, blob: e.data });
    if (isFirst) mine.head = e.data;
    const from = (note?.t ?? t) - PRE_MS - 4000;
    while (mine.chunks.length && mine.chunks[0].t < from) mine.chunks.shift();
    if (session.full) {
      mine.pending.push(e.data);
      if (mine.pending.length >= 10 || rec.state === "inactive") flushTake(mine);
    }
  };
  rec.onerror = () => { stopVideo(); show({ message: "Dein Browser hat das Video abgebrochen. Notizen, Züge und Bildrate laufen weiter." }); };
  rec.start(1000);
  take = mine;
  write({ video: canvas ? "flaeche" : "tab", take: no, w, h, codec: rec.mimeType, chip, fps });
}

function flushTake(t: Take) {
  if (!t.pending.length) return;
  const blob = new Blob(t.pending);
  t.pending = [];
  void keep({ s: session.id, k: "video", take: t.no, blob }, blob.size);
}

function closeTake() {
  if (!take) return;
  const t = take;
  take = null;
  if (t.rec.state !== "inactive") t.rec.stop();
  if (t.canvas) t.stream.getTracks().forEach((x) => x.stop());
  oldTakes = [...oldTakes.slice(-3), t];
}

function stopVideo() {
  closeTake();
  takeNo++;
  display?.getTracks().forEach((x) => x.stop());
  display = null;
  if (view.video !== "off") { show({ video: "off" }); write({ video: "aus" }); }
}

let opening: HTMLCanvasElement | null = null;
/** Nur ohne Tab-Aufnahme: folgt der Fläche, die gerade zu sehen ist (Karte, Kampf). */
function followCanvas() {
  const c = mainCanvas();
  if (c && c === opening) return;
  if (take ? c === take.canvas && c?.width === take.w && c.height === take.h : !c) return;
  closeTake();
  if (!c) return;
  const stream = c.captureStream(0);
  opening = c;
  void openTake(stream, c.width, c.height, c).catch(() => { stopVideo(); show({ message: "Dein Browser hat das Video abgebrochen. Notizen, Züge und Bildrate laufen weiter." }); }).finally(() => { opening = null; });
}

// ── Bildrate, und ob das Video selbst bremst ──
let frames = 0, worst = 0, slow = 0, lastFrame = 0, sampleAt = 0, lastShot = 0, lookedAt = 0;
let lowRuns = 0, level = 0, nextProbe = 0;
let probe: { fps: number; view: string } | null = null;

function resetSample(ts: number) { frames = 0; worst = 0; slow = 0; sampleAt = ts; }

function onFrame(ts: number) {
  raf = requestAnimationFrame(onFrame);
  const gap = ts - lastFrame;
  lastFrame = ts;
  if (document.hidden || gap > 3000) return resetSample(ts);
  frames++;
  worst = Math.max(worst, gap);
  if (gap > 50) slow++;
  if (take?.canvas && !probe && ts - lastShot >= 1000 / fps - 4) {
    lastShot = ts;
    (take.stream.getVideoTracks()[0] as CanvasCaptureMediaStreamTrack | undefined)?.requestFrame();
  }
  if (view.video === "canvas" && ts - lookedAt > 300) { lookedAt = ts; followCanvas(); }
  if (ts - sampleAt >= SAMPLE_MS) sample(ts);
}

function sample(ts: number) {
  const rate = Math.round((frames * 10_000) / (ts - sampleAt)) / 10;
  const where = viewName();
  write({ fps: rate, worst: Math.round(worst), slow, view: where, video: Boolean(take) && !probe });
  resetSample(ts);
  const text = log.join("\n") + "\n";
  log = [];
  void keep({ s: session.id, k: "log", text }, text.length);
  judge(rate, where, ts);
}

/** Läuft das Spiel zäh, hält das Video kurz an. Ist es ohne deutlich flüssiger, wird das Video kleiner und dann abgeschaltet. */
function judge(rate: number, where: string, ts: number) {
  if (probe) {
    const before = probe;
    probe = null;
    if (take?.rec.state === "paused") take.rec.resume();
    if (before.view !== where || !take) return;
    write({ probe: { mit: before.fps, ohne: rate } });
    nextProbe = ts + 120_000;
    if (rate < before.fps * 1.25) return;
    level++;
    if (level > 1) {
      stopVideo();
      show({ message: "Das Video hat dein Spiel gebremst und ist jetzt aus. Notizen, Züge und Bildrate laufen weiter." });
    } else {
      fps = 10;
      void display?.getVideoTracks()[0]?.applyConstraints({ width: { max: 854 }, height: { max: 480 }, frameRate: { max: 10 } }).catch(() => {});
      nextProbe = ts + 20_000;
    }
    return;
  }
  lowRuns = rate < 45 && take ? lowRuns + 1 : 0;
  if (lowRuns < 2 || note || ts < nextProbe || !take || take.rec.state !== "recording") return;
  lowRuns = 0;
  probe = { fps: rate, view: where };
  take.rec.pause();
}

// ── Notizen ──
export async function toggleNote(): Promise<void> {
  if (!view.on || view.busy) return;
  if (note) return endNote();
  if (probe) { probe = null; if (take?.rec.state === "paused") take.rec.resume(); }
  const g = getGame();
  const mine: Note = (note = { n: ++session.notes, t: now(), day: g.day, mode: g.mode, view: viewName(), ...(location.search ? { link: location.search } : {}) });
  noteSave = serializeSave(g);
  draft = "";
  show({ note: { since: Date.now(), voice: false }, message: "" });
  noteTimer = window.setTimeout(() => void toggleNote(), NOTE_MAX_MS);
  let stream: MediaStream | null = null;
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, channelCount: 1 } });
    // Die Notiz kann fertig sein, bevor die Erlaubnis kommt.
    if (note !== mine || mine.end !== undefined) return stream.getTracks().forEach((x) => x.stop());
    const blobs: Blob[] = [];
    const rec = new MediaRecorder(stream, { audioBitsPerSecond: 32_000 });
    rec.ondataavailable = (e) => void blobs.push(e.data);
    rec.start();
    voice = { rec, blobs, stream };
    show({ note: { since: Date.now(), voice: true } });
  } catch {
    stream?.getTracks().forEach((x) => x.stop());
    if (note === mine && mine.end === undefined) show({ message: "Kein Zugriff auf das Mikrofon. Schreib die Notiz ins Feld." });
  }
}

const stopped = (rec: MediaRecorder) => new Promise<void>((ok) => { if (rec.state === "inactive") return ok(); rec.addEventListener("stop", () => ok(), { once: true }); rec.stop(); });

const endNote = () => saveNote().catch(() => {
  note = null;
  show({ busy: false, note: null, message: "Diese Notiz ließ sich nicht speichern." });
});

async function saveNote(): Promise<void> {
  const mine = note!;
  const save = noteSave;
  clearTimeout(noteTimer);
  show({ busy: true });
  mine.end = now();
  if (draft.trim()) mine.text = draft.trim();
  const dir = `notiz-${String(mine.n).padStart(2, "0")}/`;
  const files: { name: string; blob: Blob }[] = [{ name: dir + "stand.json", blob: new Blob([save]) }];
  if (voice) {
    const v = voice;
    voice = null;
    await stopped(v.rec);
    v.stream.getTracks().forEach((x) => x.stop());
    mine.voice = dir + "sprache." + (v.rec.mimeType.includes("mp4") ? "m4a" : "webm");
    files.push({ name: mine.voice, blob: new Blob(v.blobs, { type: v.rec.mimeType }) });
  }
  if (take?.rec.state === "recording") {
    const rec = take.rec;
    await new Promise<void>((ok) => { rec.addEventListener("dataavailable", () => ok(), { once: true }); setTimeout(ok, 1500); rec.requestData(); });
  }
  mine.clips = [];
  const from = mine.t - PRE_MS;
  for (const t of [...oldTakes, ...(take ? [take] : [])]) {
    const parts = t.chunks.filter((c) => c.t >= from - 1000 && c.t <= mine.end! + 2000);
    if (!parts.length || !t.head) continue;
    const head = new Uint8Array(await t.head.arrayBuffer());
    const body = new Uint8Array(await new Blob(parts.map((c) => c.blob)).arrayBuffer());
    const clip = parts[0].blob === t.head ? new Blob([body]) : clipFrom(t.h264 ? head : headOf(head), body);
    if (!clip) continue;
    const name = `${dir}video-${mine.clips.length + 1}.webm`;
    mine.clips.push({ file: name, fromMs: Math.max(0, parts[0].t - 1000) });
    files.push({ name, blob: clip });
  }
  write({ note: mine.n, from: mine.t, to: mine.end });
  note = null;
  const ok = await keep({ s: session.id, k: "note", note: mine, files }, files.reduce((n, f) => n + f.blob.size, 0));
  show({ busy: false, note: null, message: ok ? `Notiz ${mine.n} gespeichert.` : "Der Speicher auf diesem Gerät ist voll, diese Notiz ist nicht gespeichert. Beende die Aufnahme und lösch alte im Hauptmenü." });
}

// ── Anfang und Ende ──
/** Muss aus einem Klick heraus laufen, sonst darf der Browser nicht nach dem Video fragen. */
export async function startRecording(mode: RecordMode, source: RecordSource): Promise<void> {
  if (view.on || view.busy) return;
  try {
    await begin(mode, source);
  } catch {
    source.tap.current = null;
    cancelAnimationFrame(raf);
    stopVideo();
    show({ on: false, busy: false, video: "off", message: "Die Aufnahme ließ sich nicht starten." });
  }
}

async function begin(mode: RecordMode, source: RecordSource): Promise<void> {
  show({ busy: true, done: null, message: "" });
  display = null;
  const wide = !matchMedia("(pointer: coarse)").matches && Boolean(navigator.mediaDevices?.getDisplayMedia);
  const type = await pickType(1280, 720);
  fps = wide && type.chip ? 30 : 15;
  let message = "";
  if (!type.mimeType) message = "Dieser Browser kann kein Video aufnehmen. Notizen, Züge und Bildrate gehen trotzdem.";
  else if (wide) {
    const ask = { video: { width: { max: 1280 }, height: { max: 720 }, frameRate: { max: fps } }, audio: false, preferCurrentTab: true, selfBrowserSurface: "include" };
    display = await navigator.mediaDevices.getDisplayMedia(ask).catch(() => null);
    if (!display) message = "Ohne deine Freigabe nimmt das Spiel nur Karte und Kampf auf, keine Menüs.";
  }
  // Der Start der Partie läuft gerade erst durch; der Anfangsstand gilt danach.
  await new Promise((r) => setTimeout(r, 50));
  getGame = source.game;
  serializeSave = source.save;
  tap = source.tap;
  t0 = performance.now();
  session = { id: Date.now(), notes: 0, bytes: 0, ms: 0, full: mode === "full" };
  log = []; oldTakes = []; take = null; note = null; probe = null; level = 0; lowRuns = 0; nextProbe = 0;
  lastFrame = performance.now();
  resetSample(lastFrame);
  write({ start: new Date().toISOString(), mode, browser: navigator.userAgent, w: innerWidth, h: innerHeight, dpr: devicePixelRatio, kerne: navigator.hardwareConcurrency, stand: serializeSave(getGame()) });
  tap.current = (action) => {
    // Ein geladener Stand ist groß und enthält alles; er kommt als Spielstand ins Protokoll.
    const { type, game: whole } = action as { type: string; game?: Game };
    // Ein Fehler beim Mitschreiben darf nie einen Zug kosten.
    try { write(whole ? { zug: { type }, stand: serializeSave(whole) } : { zug: action }); } catch { write({ zug: { type } }); }
  };
  void navigator.storage?.persist?.().catch(() => false);
  show({ on: true, busy: false, video: display ? "tab" : type.mimeType ? "canvas" : "off", message });
  raf = requestAnimationFrame(onFrame);
  if (display) {
    const track = display.getVideoTracks()[0];
    track.onended = () => { if (view.video !== "tab") return; stopVideo(); show({ message: "Das Video ist beendet. Notizen, Züge und Bildrate laufen weiter." }); };
    const s = track.getSettings();
    await openTake(display, s.width ?? 1280, s.height ?? 720);
  } else if (type.mimeType) {
    fps = 15;
    followCanvas();
  }
}

export async function stopRecording(): Promise<void> {
  if (!view.on || view.busy) return;
  if (note) await endNote();
  show({ busy: true });
  cancelAnimationFrame(raf);
  tap.current = null;
  const last = take;
  const lastStop = last && last.rec.state !== "inactive" ? new Promise<void>((ok) => last.rec.addEventListener("stop", () => ok(), { once: true })) : null;
  closeTake();
  await lastStop;
  if (last) flushTake(last);
  stopVideo();
  write({ ende: true });
  const text2 = log.join("\n") + "\n";
  log = [];
  await keep({ s: session.id, k: "log", text: text2 }, text2.length);
  oldTakes = [];
  show({ on: false, busy: false, video: "off", done: session.id, message: "" });
}

// ── Gespeicherte Aufnahmen ──
export const listSessions = async (): Promise<Session[]> => (await idb<Session[]>("sessions", "readonly", (s) => s.getAll() as IDBRequest<Session[]>)).reverse();

export async function deleteSession(id: number): Promise<void> {
  const t = (await db()).transaction(["sessions", "parts"], "readwrite");
  t.objectStore("sessions").delete(id);
  const r = t.objectStore("parts").index("s").openKeyCursor(IDBKeyRange.only(id));
  r.onsuccess = () => { const c = r.result; if (c) { t.objectStore("parts").delete(c.primaryKey); c.continue(); } };
  await new Promise<void>((ok, no) => { t.oncomplete = () => ok(); t.onerror = () => no(t.error); });
  if (view.done === id) show({ done: null });
}

/** Fertige Dateien zum Schicken: Notizen mit allem Drum und Dran, geteilt ab 25 MB, und auf Wunsch das ganze Video. */
export async function exportSession(id: number, what: "notes" | "video"): Promise<{ name: string; blob: Blob }[]> {
  const parts = await idb<Part[]>("parts", "readonly", (s) => s.index("s").getAll(IDBKeyRange.only(id)) as IDBRequest<Part[]>);
  const d = new Date(id);
  const two = (n: number) => String(n).padStart(2, "0");
  const base = `kronmark-aufnahme-${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}-${two(d.getHours())}${two(d.getMinutes())}`;
  if (what === "video") {
    const takes = new Map<number, Blob[]>();
    for (const p of parts) if (p.k === "video") takes.set(p.take, [...(takes.get(p.take) ?? []), p.blob]);
    const all = [...takes.values()].map((b) => new Blob(b, { type: "video/webm" }));
    if (all.length === 1) return [{ name: base + "-video.webm", blob: all[0] }];
    return all.length ? [{ name: base + "-video.zip", blob: await zipOf(all.map((blob, i) => ({ name: `video-${two(i + 1)}.webm`, blob }))) }] : [];
  }
  const notes = parts.filter((p) => p.k === "note");
  const logText = parts.map((p) => (p.k === "log" ? p.text : "")).join("");
  const packs: ZipEntry[][] = [[
    { name: "notizen.json", blob: new Blob([JSON.stringify(notes.map((p) => p.note), null, 1)]), pack: true },
    { name: "protokoll.jsonl", blob: new Blob([logText]), pack: true },
  ]];
  let size = 0;
  for (const p of notes) {
    const own = p.files.reduce((n, f) => n + f.blob.size, 0);
    if (size && size + own > PART_BYTES) { packs.push([]); size = 0; }
    size += own;
    packs.at(-1)!.push(...p.files.map((f) => ({ ...f, pack: f.name.endsWith(".json") })));
  }
  return Promise.all(packs.map(async (entries, i) => ({ name: base + (packs.length > 1 ? `-teil${i + 1}` : "") + ".zip", blob: await zipOf(entries) })));
}
