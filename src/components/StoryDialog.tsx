import { Fragment, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { HeroPortrait } from "@/components/HeroPortrait";
import type { Game } from "@/game/engine";
import { isEditable, topWindow } from "@/game/inputContext";
import { advanceDialogue, createDialogueState, getAvailableChoices, SEKTOR_MUENSTER_RELAIS_SCENE as BUNKER, successChancePct, type DialogueState, type SkillCheckBreakdown } from "@/game/rpg/dialogueEngine";
import {
  BUNKER_OUTCOMES, BUNKER_SCENE_ID, bunkerPending, bunkerRows, pendingStory, reputationNote, SPEAKERS, storyBlocked, storyChips, type BunkerOutcome, type BunkerRow, type SpeakerId, type StoryChip, type StoryScene,
} from "@/game/story";
import { toCrpgCharacterSheet } from "@/game/world/heroMax";

interface Option { id: string; text: string; chips: StoryChip[]; rows?: BunkerRow[]; blocked?: string | null }
interface Reply { scene: string; choice: string; day: number; speaker: SpeakerId; title: string; text: string; chips: StoryChip[]; note?: string | null }

const BUNKER_SPEAKER: Record<string, SpeakerId> = { hero_max: "max", klara_voss: "voss", kommissar_dorn: "dorn", relais_pa: "relay" };

function Frame({ state, speaker, kicker, title, scene, text, options, onPick, backdrop, children }: {
  state: Game; speaker: SpeakerId; kicker: string; title: string; scene?: string; text: string; options: Option[]; onPick: (id: string) => void; backdrop?: string; children?: ReactNode;
}) {
  const box = useRef<HTMLElement>(null);
  const who = SPEAKERS[speaker];
  const hero = state.players[0].hero;
  const isHero = speaker === "hero";
  // Fokus ins Fenster, damit Vorleser und Tastatur beim neuen Text beginnen und Enter keine Wahl trifft.
  useEffect(() => { box.current?.focus(); }, [text]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat || e.ctrlKey || e.altKey || e.metaKey || isEditable(document.activeElement as HTMLElement | null) || topWindow() !== box.current?.parentElement) return;
      const only = options.length === 1 && e.key === "Enter" && document.activeElement === box.current;
      const opt = only ? options[0] : options[Number(e.key) - 1];
      if (!opt || opt.blocked) return;
      e.preventDefault();
      onPick(opt.id);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [options, onPick]);
  return (
    <div role="dialog" aria-modal="true" aria-labelledby="km-story-title" data-testid="story-dialog" className="km-story-backdrop fixed inset-0 z-[60] flex items-end justify-center">
      {backdrop && <div aria-hidden="true" className="km-story-bunker absolute inset-0" style={{ backgroundImage: `url("${backdrop}")` }} />}
      <section ref={box} tabIndex={-1} className="km-story-frame relative flex max-h-[88vh] w-full max-w-[1060px] gap-6 overflow-y-auto p-6 text-parchment outline-none">
        <div className="hidden w-[132px] shrink-0 flex-col items-center gap-2 text-center sm:flex">
          {isHero || who.look ? (
            <HeroPortrait look={isHero ? hero.look : who.look} faction={isHero ? hero.faction : who.faction} crest={isHero ? hero.crest : undefined} size={124} />
          ) : null}
          <p className="font-serif text-base leading-tight font-semibold text-gold">{isHero ? hero.name : who.name}</p>
          {who.title && <p className="text-[12px] leading-snug text-parchment/70">{who.title}</p>}
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-[13px] text-parchment/70">{kicker}</p>
          <h2 id="km-story-title" className="mt-0.5 font-serif text-2xl font-bold text-amber-100">{title}</h2>
          {children}
          {scene && <p className="mt-3 text-[15px] leading-relaxed text-parchment/75 italic">{scene}</p>}
          <p className="mt-3 text-[17px] leading-relaxed" data-testid="story-text">{text}</p>
          <div className="mt-4 grid gap-2">
            {options.map((o, i) => (
              <button key={o.id} type="button" disabled={Boolean(o.blocked)} data-testid={`story-choice-${o.id}`} aria-keyshortcuts={String(i + 1)} onClick={() => onPick(o.id)} className="km-story-choice flex items-start gap-3 text-left">
                <span className="km-crisis-key" aria-hidden="true">{i + 1}</span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[15px] leading-snug">{o.text}</span>
                  <Chips chips={o.chips} />
                  {o.rows && (
                    <span data-testid="story-outcome" className="mt-1 flex flex-wrap items-baseline gap-x-2 text-[13px] text-parchment/75">
                      {o.rows.length > 1 && o.rows.every((r) => r.chips.length === 0)
                        ? "Ob es gelingt oder nicht: Das Gespräch geht weiter, noch ohne Folgen für die Mark."
                        : o.rows.map((r) => <Fragment key={r.lead}><span>{r.lead}</span><Chips chips={r.chips} /></Fragment>)}
                    </span>
                  )}
                  {o.blocked && <span className="mt-1 block text-[13px] text-rose-300">{o.blocked}</span>}
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

function Chips({ chips }: { chips: StoryChip[] }) {
  if (chips.length === 0) return null;
  return (
    <span className="mt-1.5 flex flex-wrap gap-1.5">
      {chips.map((c) => (
        <span key={c.label} className={`rounded-sm border px-1.5 py-0.5 text-[12px] font-semibold ${c.tone === "bad" ? "border-rose-400/50 text-rose-200" : c.tone === "gold" ? "border-amber-300/60 text-amber-200" : "border-emerald-300/45 text-emerald-200"}`}>{c.label}</span>
      ))}
    </span>
  );
}

function rollText(r: SkillCheckBreakdown): string {
  const dice = r.rawRolls.length > 1 ? `${r.rawRolls.join(" und ")}, es zählt ${r.selectedRoll}` : String(r.selectedRoll);
  return `${r.label}: Wurf ${dice}, dazu ${r.total - r.selectedRoll}, macht ${r.total} gegen ${r.dc}. ${r.passed ? "Geschafft." : "Misslungen."}`;
}

const BUNKER_BG = "/game/town-bg.jpg";

interface Talk { seed: number; talk: DialogueState; roll: SkillCheckBreakdown | null }

// Gleicher Seed, gleiche Würfel: Neuladen ändert keinen Wurf.
const startTalk = (seed: number): Talk => ({ seed, talk: createDialogueState(BUNKER, toCrpgCharacterSheet().sheet, { seed: `${seed}-bunker` }), roll: null });

function BunkerScene({ state, at: { talk, roll }, onTalk, onDone }: { state: Game; at: Talk; onTalk: (next: Talk) => void; onDone: (outcome: BunkerOutcome) => void }) {
  const node = BUNKER.nodes[talk.currentNodeId];
  const options: Option[] = talk.ended
    ? [{ id: "back", text: "Die Leitung bricht ab. Zurück in die Mark.", chips: [] }]
    : getAvailableChoices(BUNKER, talk).map(({ choice, available, lockReasons, checkPreview: cp }) => ({
        id: choice.id,
        text: choice.text,
        blocked: available ? null : lockReasons.join(", "),
        chips: cp ? [{ label: `Würfelprobe ${cp.label}: ${successChancePct(cp)} %`, tone: "gold" }] : [],
        rows: bunkerRows(state, choice),
      }));
  const pick = (id: string) => {
    if (talk.ended) return onDone(talk.outcomeTag as BunkerOutcome);
    const next = advanceDialogue(BUNKER, talk, id);
    onTalk({ seed: state.seed, talk: next.state, roll: next.checkResult ?? null });
  };
  return (
    <Frame state={state} speaker={BUNKER_SPEAKER[node.speakerId] ?? "relay"} kicker={`Du spielst Max. ${node.locationTag}`} title="Zwei Stockwerke unter dem Dom" backdrop={BUNKER_BG} scene={node.stageDirection} text={node.text} options={options} onPick={pick}>
      {roll && <p role="status" data-testid="story-roll" className={`mt-3 border-l-2 pl-3 text-[14px] font-semibold ${roll.passed ? "border-emerald-300 text-emerald-200" : "border-rose-400 text-rose-200"}`}>{rollText(roll)}</p>}
    </Frame>
  );
}

/** Zeigt die anstehende Szene, danach die Antwort auf die Wahl. `free`: kein anderes Fenster ist offen. */
export function StoryDialog({ state, free, onChoose, onBunker, onOpenChange }: {
  state: Game;
  free: boolean;
  onChoose: (scene: string, choice: string) => void;
  onBunker: (outcome: BunkerOutcome) => void;
  onOpenChange: (open: boolean) => void;
}) {
  const [told, setReply] = useState<Reply | null>(null);
  // Eine Antwort gehört zu der Partie, in der sie gewählt wurde. Nach Laden oder Neustart gilt sie nicht mehr.
  const reply = told && told.day === state.day && state.story?.picks[told.scene] === told.choice ? told : null;
  const [ready, setReady] = useState(false);
  // Hier gemerkt, damit ein Blick ins Menü das Gespräch nicht zurücksetzt.
  const [talk, setTalk] = useState<Talk | null>(null);
  const scene: StoryScene | null = useMemo(() => pendingStory(state), [state]);
  const bunker = bunkerPending(state);
  const waiting = free && (scene != null || bunker);
  // Kurz warten, bis Held und Kamera zur Ruhe gekommen sind.
  useEffect(() => {
    if (!waiting) { setReady(false); return; }
    const t = window.setTimeout(() => setReady(true), 900);
    return () => window.clearTimeout(t);
  }, [waiting, scene?.id]);
  const open = free && (reply != null || (waiting && ready));
  useEffect(() => { onOpenChange(open); }, [open, onOpenChange]);
  if (!open) return null;

  const day = `Tag ${state.day}`;
  if (reply) return <Frame state={state} speaker={reply.speaker} kicker={day} title={reply.title} text={reply.text} options={[{ id: "on", text: "Weiter", chips: [] }]} onPick={() => setReply(null)}><Chips chips={reply.chips} />{reply.note && <p data-testid="story-note" className="mt-1.5 text-[13px] text-parchment/75">{reply.note}</p>}</Frame>;
  if (bunker) return <BunkerScene state={state} at={talk?.seed === state.seed ? talk : startTalk(state.seed)} onTalk={setTalk} onDone={(outcome) => {
    setTalk(null);
    const end = BUNKER_OUTCOMES[outcome];
    setReply({ scene: BUNKER_SCENE_ID, choice: outcome, day: state.day, speaker: end.speaker, title: end.title, text: end.text, chips: storyChips(state, end.fx) });
    onBunker(outcome);
  }} />;
  if (!scene) return null;
  const choices = scene.choices(state);
  return (
    <Frame
      state={state} speaker={scene.speaker} kicker={day} title={scene.title} text={scene.text(state)}
      options={choices.map((c) => ({ id: c.id, text: c.text, chips: storyChips(state, c.fx), rows: c.opensBunker ? [{ lead: "Führt in ein Gespräch mit Würfelproben. Sein Ausgang wirkt auch in der Mark.", chips: [] }] : undefined, blocked: storyBlocked(state, c) }))}
      onPick={(id) => {
        const c = choices.find((x) => x.id === id)!;
        setReply({ scene: scene.id, choice: id, day: state.day, speaker: scene.speaker, title: scene.title, text: c.reply, chips: storyChips(state, c.fx), note: reputationNote(c.fx) });
        onChoose(scene.id, id);
      }}
    />
  );
}
