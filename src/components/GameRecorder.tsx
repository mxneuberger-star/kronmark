import { useEffect, useState, useSyncExternalStore } from "react";
import { isEditable } from "@/game/inputContext";
import { deleteSession, exportSession, listSessions, recorderView, setDraft, startRecording, stopRecording, subscribeRecorder, toggleNote, type RecordMode, type RecordSource, type Session } from "@/lib/recorder/recorder";
export { startRecording };

const useRecorder = () => useSyncExternalStore(subscribeRecorder, recorderView, recorderView);
const clock = (ms: number) => `${Math.floor(ms / 60_000)}:${String(Math.floor(ms / 1000) % 60).padStart(2, "0")}`;
const mb = (bytes: number) => `${(bytes / 1_000_000).toLocaleString("de-DE", { maximumFractionDigits: 1 })} MB`;

/** Eine fertige Aufnahme: speichern und verschicken, oder löschen. */
function SessionRow({ s, onGone }: { s: Session; onGone?: () => void }) {
  const [note, setNote] = useState("");
  const [sure, setSure] = useState(false);
  const save = async (what: "notes" | "video") => {
    setNote("Datei wird vorbereitet …");
    try {
      const files = await exportSession(s.id, what);
      for (const f of files) {
        const a = document.createElement("a");
        a.href = URL.createObjectURL(f.blob);
        a.download = f.name;
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 60_000);
        // Mehrere Downloads im selben Moment verwirft der Browser.
        await new Promise((r) => setTimeout(r, 400));
      }
      setNote(files.length ? `Liegt in deinen Downloads: ${files.map((f) => `${f.name} (${mb(f.blob.size)})`).join(", ")}` : "Diese Aufnahme enthält kein Video.");
    } catch {
      setNote("Die Datei ließ sich nicht erstellen. Versuch es noch einmal.");
    }
  };
  return (
    <div data-testid="rec-session" className="grid gap-2 border-t border-gold-dim/40 pt-2">
      <p className="text-[14px]">{new Date(s.id).toLocaleString("de-DE", { dateStyle: "medium", timeStyle: "short" })} · {clock(s.ms)} Minuten · {s.notes === 1 ? "1 Notiz" : `${s.notes} Notizen`} · {mb(s.bytes)}</p>
      <div className="flex flex-wrap gap-2">
        <button type="button" data-testid="rec-save" className="btn btn-primary" onClick={() => void save("notes")}>Datei speichern</button>
        {s.full && <button type="button" data-testid="rec-save-video" className="btn" onClick={() => void save("video")}>Ganzes Video speichern</button>}
        <button type="button" data-testid="rec-delete" className="btn" onClick={() => { if (!sure) return setSure(true); void deleteSession(s.id).then(onGone); }}>{sure ? "Wirklich löschen" : "Löschen"}</button>
      </div>
      {note && <p role="status" className="text-[13px] break-words text-muted">{note}</p>}
    </div>
  );
}

/** Seite im Hauptmenü: einschalten, beenden, frühere Aufnahmen. */
export function RecordPage({ source, onStarted }: { source: RecordSource; onStarted: () => void }) {
  const rec = useRecorder();
  const [list, setList] = useState<Session[]>([]);
  const refresh = () => void listSessions().then(setList, () => setList([]));
  useEffect(refresh, [rec.on]);
  const start = (mode: RecordMode) => void startRecording(mode, source).then(() => { if (recorderView().on) onStarted(); });
  return (
    <section data-testid="rec-page" className="grid gap-3">
      <h3 className="font-display text-xl text-gold">Partie aufnehmen</h3>
      <p>Drück beim Spielen auf „Notiz“ und sag, was dir auffällt. Gespeichert werden deine Stimme, das Video ab 15 Sekunden davor, der Spielstand und wie flüssig es lief.</p>
      <p className="km-touch-only text-muted">Am Handy zeigt das Video Karte und Kampf, aber keine Menüs.</p>
      <p className="text-muted">Alles bleibt auf diesem Gerät, bis du die Datei selbst verschickst.</p>
      {rec.on ? (
        <button type="button" data-testid="rec-stop-menu" className="btn btn-primary justify-self-start" disabled={rec.busy} onClick={() => void stopRecording()}>Aufnahme beenden</button>
      ) : (
        <div className="flex flex-wrap gap-2">
          <button type="button" data-testid="rec-start-clips" className="btn btn-primary" disabled={rec.busy} onClick={() => start("clips")}>Nur Stellen mit Notiz</button>
          <button type="button" data-testid="rec-start-full" className="btn" disabled={rec.busy} onClick={() => start("full")}>Ganze Partie als Video</button>
        </div>
      )}
      {!rec.on && rec.message && <p role="status">{rec.message}</p>}
      {!rec.on && list.map((s) => <SessionRow key={s.id} s={s} onGone={refresh} />)}
      <p className="border-t border-gold-dim/40 pt-2 text-muted">Nur eine Stelle ausprobieren? Dieser Feldzug bleibt dabei unberührt. <a data-testid="test-link-menu" className="text-gold underline" href="?test" target="_blank" rel="noreferrer">Testmodus öffnen</a></p>
    </section>
  );
}

/** Kleine Leiste während der Aufnahme. Liegt über allem, damit eine Notiz auch in Fenstern und im Kampf geht. */
export function RecordBar({ combat }: { combat: boolean }) {
  const rec = useRecorder();
  const [text, setText] = useState("");
  const [, tick] = useState(0);
  const [last, setLast] = useState<Session | null>(null);
  const type = (v: string) => { setText(v); setDraft(v); };
  // Offene Fenster fangen Leertaste und Enter ab; im Feld gehören sie dem Text (stopPropagation unten).
  const press = () => void toggleNote();
  const since = rec.note !== null;
  useEffect(() => setText(""), [since]);
  useEffect(() => {
    if (!rec.note) return;
    const t = window.setInterval(() => tick((n) => n + 1), 500);
    return () => window.clearInterval(t);
  }, [rec.note]);
  useEffect(() => {
    if (!rec.on) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() !== "b" || e.repeat || e.ctrlKey || e.metaKey || e.altKey || isEditable(document.activeElement as HTMLElement | null)) return;
      e.preventDefault();
      press();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });
  useEffect(() => {
    if (rec.done == null) return setLast(null);
    void listSessions().then((l) => setLast(l.find((s) => s.id === rec.done) ?? null), () => {});
  }, [rec.done]);
  const [hidden, setHidden] = useState<number | null>(null);
  if (!rec.on) {
    if (!last || hidden === last.id) return null;
    return (
      <div data-testid="rec-done" className="km-rec km-rec-done frame">
        <p className="font-display text-lg text-gold">Aufnahme fertig</p>
        <SessionRow s={last} onGone={() => setHidden(last.id)} />
        <button type="button" className="btn" onClick={() => setHidden(last.id)}>Schließen</button>
      </div>
    );
  }
  return (
    <div data-testid="rec-bar" className={"km-rec" + (combat ? " km-rec-combat" : "")}>
      <div className="flex gap-1.5">
        <button type="button" data-testid="rec-note" aria-pressed={!!rec.note} disabled={rec.busy} title="Notiz aufnehmen (B)" className={"km-plaque flex items-center gap-1.5 px-3 py-2 text-[14px] font-semibold text-parchment" + (rec.note ? " km-plaque-primary" : "")} onClick={press}>
          <span aria-hidden className="text-red-500">●</span>
          {rec.note ? `Fertig ${clock(Date.now() - rec.note.since)}` : "Notiz"}
        </button>
        <button type="button" data-testid="rec-stop" aria-label="Aufnahme beenden" title="Aufnahme beenden" disabled={rec.busy} className="km-plaque px-3 py-2 text-[14px] font-semibold text-parchment" onClick={() => void stopRecording()}>
          <span aria-hidden>■</span>&nbsp;Ende
        </button>
      </div>
      {rec.note && (
        <input data-testid="rec-text" value={text} onChange={(e) => type(e.target.value)} onKeyDown={(e) => { e.stopPropagation(); if (e.key === "Enter") press(); }} placeholder={rec.note.voice ? "Ich höre zu, oder schreib" : "Notiz schreiben"} className="km-rec-note" />
      )}
      {rec.message && <p key={rec.message} role="status" className="km-rec-note km-rec-fade">{rec.message}</p>}
    </div>
  );
}
