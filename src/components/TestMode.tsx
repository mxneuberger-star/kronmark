import { useEffect, useRef, useState } from "react";
import { Kronmark } from "@/components/Kronmark";
import { RES_KEYS, RES_LABEL, UNITS, type UnitId } from "@/game/content";
import { DIFFICULTIES, type Game, type Stack } from "@/game/engine";
import {
  buildTest, HERO_STATS, liveValue, originalStat, readSpec, setValue, specQuery, TEST_FIELDS, TEST_FOES, TEST_MODES, testEvents, UNIT_STATS, withLive, withValues,
  type LiveKey, type TestSpec, type UnitStat,
} from "@/game/testMode";
import { MAX_TROOPS } from "@/game/troops";
import { sandboxStorage } from "@/lib/testStorage";

const safe = sandboxStorage(window);
const first = readSpec(location.search);
const EVENTS = testEvents();
const UNIT_IDS = Object.keys(UNITS) as UnitId[];
const field = "min-h-10 w-full border border-gold-dim bg-ink px-2 text-[14px] text-parchment";

/** Übernimmt erst beim Verlassen oder mit Enter, damit halb getippte Zahlen nichts auslösen. */
function Num({ label, value, was, onSet }: { label: string; value: number; was?: number; onSet: (n: number) => void }) {
  const [draft, setDraft] = useState<string | null>(null);
  const done = () => { if (draft != null && draft.trim() !== "" && Number(draft) !== value) onSet(Number(draft)); setDraft(null); };
  return (
    <label className="grid gap-1 text-[13px] text-muted">
      <span>{label}{was != null && was !== value && <b className="text-gold"> (sonst {was})</b>}</span>
      <input type="number" inputMode="numeric" className={field} value={draft ?? value} onChange={(e) => setDraft(e.target.value)} onFocus={(e) => e.target.select()} onBlur={done} onKeyDown={(e) => { if (e.key === "Enter") done(); }} />
    </label>
  );
}

function Pick({ label, value, table, onSet }: { label: string; value: string; table: Record<string, string>; onSet: (v: string) => void }) {
  return (
    <label className="grid gap-1 text-[13px] text-muted">
      <span>{label}</span>
      <select className={field} value={value} onChange={(e) => onSet(e.target.value)}>
        {Object.entries(table).map(([id, name]) => <option key={id} value={id}>{name}</option>)}
      </select>
    </label>
  );
}

const unitNames = Object.fromEntries(UNIT_IDS.map((id) => [id, UNITS[id].name]));

function Troops({ label, list, onSet }: { label: string; list: Stack[]; onSet: (a: Stack[]) => void }) {
  const put = (i: number, p: Partial<Stack>) => onSet(list.map((s, j) => (j === i ? { ...s, ...p } : s)));
  return (
    <fieldset className="grid content-start gap-2">
      <legend className="mb-1 text-[14px] text-gold">{label}</legend>
      {list.map((s, i) => (
        <div key={i} className="grid grid-cols-[1fr_5rem_2.5rem] items-end gap-2">
          <select aria-label={`${label}, Trupp ${i + 1}`} className={field} value={s.unitId} onChange={(e) => put(i, { unitId: e.target.value as UnitId })}>
            {UNIT_IDS.map((id) => <option key={id} value={id}>{unitNames[id]}</option>)}
          </select>
          <input aria-label={`${label}, Trupp ${i + 1}, Anzahl`} type="number" inputMode="numeric" className={field} value={s.count || ""} onFocus={(e) => e.target.select()} onChange={(e) => put(i, { count: Math.max(0, Math.min(9999, Math.round(Number(e.target.value)))) })} />
          <button type="button" aria-label={`Trupp ${i + 1} entfernen`} className="btn min-h-10" disabled={list.length < 2} onClick={() => onSet(list.filter((_, j) => j !== i))}>×</button>
        </div>
      ))}
      <button type="button" className="btn" disabled={list.length >= MAX_TROOPS} onClick={() => onSet([...list, { unitId: "bow", count: 10 }])}>Trupp dazu</button>
    </fieldset>
  );
}

function Panel({ state, spec, valuesFirst, onLive, onStart, onClose }: { state: Game; spec: TestSpec; valuesFirst: boolean; onLive: (g: Game, values?: Record<string, number>) => void; onStart: (s: TestSpec) => void; onClose: () => void }) {
  const [draft, setDraft] = useState(spec);
  const [unit, setUnit] = useState<UnitId>(spec.army[0].unitId);
  const [copied, setCopied] = useState("");
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => box.current?.focus(), []);
  const set = (p: Partial<TestSpec>) => { setDraft((d) => ({ ...d, ...p })); setCopied(""); };
  // Leere Anzahlen zählen erst beim Starten, sonst verschwände der Trupp beim Tippen.
  const ready = (): TestSpec => ({ ...draft, values: spec.values, army: draft.army.map((s) => ({ ...s, count: s.count || 1 })), foes: draft.foes.map((s) => ({ ...s, count: s.count || 1 })) });
  const link = location.origin + location.pathname + specQuery(ready());
  const change = (stat: UnitStat, n: number) => {
    const values = { ...spec.values };
    setValue(values, unit, stat, n);
    onLive(withValues(state, values), values);
    setCopied("");
  };
  const copy = () => navigator.clipboard.writeText(link).then(() => setCopied("Link kopiert."), () => setCopied("Kopieren geht hier nicht. Markier den Link und kopier ihn selbst."));
  const live = (key: LiveKey, label: string) => <Num key={key} label={label} value={liveValue(state, key)} onSet={(n) => onLive(withLive(state, key, n))} />;
  const where = (
        <section className="grid gap-3">
          <h3 className="font-display text-xl text-gold">Wohin?</h3>
          <div className="flex flex-wrap gap-2">
            {Object.entries(TEST_MODES).map(([id, name]) => (
              <button key={id} type="button" data-testid={`test-mode-${id}`} aria-pressed={draft.mode === id} className={`btn ${draft.mode === id ? "btn-primary" : ""}`} onClick={() => set({ mode: id as TestSpec["mode"] })}>{name}</button>
            ))}
          </div>
          {draft.mode === "ereignis" && (
            <label className="grid gap-1 text-[13px] text-muted">
              <span>Ereignis</span>
              <select data-testid="test-event" className={field} value={draft.event} onChange={(e) => set({ event: e.target.value })}>
                {[...new Set(EVENTS.map((e) => e.group))].map((g) => (
                  <optgroup key={g} label={g}>{EVENTS.filter((e) => e.group === g).map((e) => <option key={e.id} value={e.id}>{e.title}</option>)}</optgroup>
                ))}
              </select>
            </label>
          )}
          <div className="grid gap-4 sm:grid-cols-2">
            <Troops label="Dein Heer" list={draft.army} onSet={(army) => set({ army })} />
            {draft.mode === "schlacht" && <Troops label="Gegner" list={draft.foes} onSet={(foes) => set({ foes })} />}
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {draft.mode === "schlacht" && <Pick label="Gegen" value={draft.foe} table={TEST_FOES} onSet={(v) => set({ foe: v as TestSpec["foe"] })} />}
            {draft.mode === "schlacht" && <Pick label="Boden" value={draft.field} table={TEST_FIELDS} onSet={(v) => set({ field: v as TestSpec["field"] })} />}
            <Pick label="Schwierigkeit" value={draft.grade} table={Object.fromEntries(Object.entries(DIFFICULTIES).map(([id, d]) => [id, d.name]))} onSet={(v) => set({ grade: v as TestSpec["grade"] })} />
            <Num label="Tag" value={draft.day} onSet={(n) => set({ day: Math.max(1, Math.min(200, Math.round(n))) })} />
            <Num label="Startgold" value={draft.gold} onSet={(n) => set({ gold: Math.max(0, Math.min(999_999, Math.round(n))) })} />
            <Num label="Karte" value={draft.seed} onSet={(n) => set({ seed: Math.max(1, Math.min(999_999, Math.round(n))) })} />
          </div>
          {draft.mode === "schlacht" && draft.foe === "lager" && <p className="text-[13px] text-muted">Ein Lager teilt sich zu Kampfbeginn in mehrere Trupps auf, wie im Spiel.</p>}
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" data-testid="test-start" className="btn btn-primary" onClick={() => onStart(ready())}>Starten</button>
            <button type="button" data-testid="test-copy" className="btn" onClick={() => void copy()}>Link kopieren</button>
            {copied ? <span role="status">{copied}</span> : <span className="text-muted">Starten beginnt frisch, der laufende Test endet.</span>}
          </div>
          <input readOnly aria-label="Link zu diesem Test" data-testid="test-link" className={field} value={link} onFocus={(e) => e.target.select()} />
        </section>
  );
  const values = (
        <section className="grid gap-3">
          <h3 className="font-display text-xl text-gold">Werte sofort ändern</h3>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            <Pick label="Truppe" value={unit} table={unitNames} onSet={(v) => setUnit(v as UnitId)} />
            {(Object.keys(UNIT_STATS) as UnitStat[]).map((stat) => <Num key={unit + stat} label={UNIT_STATS[stat][0]} value={UNITS[unit][stat]} was={originalStat(unit, stat)} onSet={(n) => change(stat, n)} />)}
            <button type="button" className="btn self-end" disabled={!Object.keys(spec.values).length} onClick={() => onLive(withValues(state, {}), {})}>Alle zurücksetzen</button>
          </div>
          <p className="text-[13px] text-muted">Truppenwerte gelten für beide Seiten und stehen mit im Link. Das Tempo zählt ab der nächsten Kampfrunde.</p>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
            {Object.entries(HERO_STATS).map(([k, name]) => live(k as LiveKey, `Held: ${name}`))}
            {RES_KEYS.map((k) => live(k, RES_LABEL[k]))}
          </div>
        </section>
  );
  return (
    <div className="fixed inset-0 z-[122] grid place-items-center bg-black/70 p-2">
      <div
        ref={box} role="dialog" aria-modal="true" aria-label="Testmodus" data-testid="test-panel" tabIndex={-1}
        className="frame grid max-h-full w-full max-w-3xl gap-4 overflow-auto p-4 text-[14px] text-parchment"
        onKeyDown={(e) => { if (e.key !== "Tab") e.stopPropagation(); if (e.key === "Escape") onClose(); }}
      >
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-2xl text-gold">Testmodus</h2>
          <button type="button" data-testid="test-close" className="btn" onClick={onClose}>Schließen</button>
        </div>
        <p className="text-muted">Nichts hiervon landet in deinen Spielständen oder Bestmarken. Beim Neuladen beginnt der Test von vorn.</p>

        {valuesFirst ? <>{values}{where}</> : <>{where}{values}</>}
        <a className="justify-self-start text-gold underline" href={location.pathname}>Testmodus verlassen</a>
      </div>
    </div>
  );
}

function Bar({ state, replace }: { state: Game; replace: (g: Game) => void }) {
  const [spec, setSpec] = useState(first);
  // „?test“ ohne Ziel öffnet gleich die Auswahl.
  const [choosing, setChoosing] = useState(() => !new URLSearchParams(location.search).get("test"));
  const [open, setOpen] = useState(choosing);
  const title = state.mode === "title";
  // Am Startmenü beginnen echte Feldzüge. Die dürfen nicht im flüchtigen Speicher landen.
  useEffect(() => { if (title) location.replace(location.pathname); }, [title]);
  const note = (s: TestSpec) => { setSpec(s); history.replaceState(null, "", specQuery(s)); };
  const close = () => { setOpen(false); setChoosing(false); };
  const start = (s: TestSpec) => { note(s); replace(buildTest(s)); close(); };
  return (
    <>
      {!open && <button type="button" data-testid="test-open" className="km-test km-plaque km-plaque-primary" title="Ort wählen und Werte ändern" onClick={() => setOpen(true)}>Testmodus<small className="opacity-80"> · speichert nicht</small></button>}
      {open && <Panel state={state} spec={spec} valuesFirst={!choosing} onLive={(g, values) => { if (values) note({ ...spec, values }); replace(g); }} onStart={start} onClose={close} />}
    </>
  );
}

export default function TestMode() {
  const [game] = useState(() => (safe ? buildTest(first) : null));
  useEffect(() => { document.title = "Testmodus · Kronmark"; }, []);
  if (!game) return <p className="p-6 text-parchment">Der Testmodus startet in diesem Browser nicht, weil deine Spielstände sonst nicht geschützt wären. <a className="underline" href={location.pathname}>Zum Spiel</a></p>;
  return <Kronmark test={{ game, bar: (state, replace) => <Bar state={state} replace={replace} /> }} />;
}
