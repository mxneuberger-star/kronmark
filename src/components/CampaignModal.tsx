import { memo, useState } from "react";
import type { SoundKind } from "@/game/sound";
import {
  calendar,
  CAMPAIGN_CHAPTERS_DE,
  chooseCampaignBranch,
  getCampaignState,
  type CampaignActId,
  type Game,
} from "@/game/engine";
import { goalHint } from "@/game/goal";
import { SideQuests } from "@/components/PendulumQuest";
import { LORE_CATEGORIES, LORE_CODEX } from "@/game/content";

interface CampaignModalProps {
  state: Game;
  onClose: () => void;
  onShow: (x: number, y: number) => void;
  onReplaceGame: (game: Game) => void;
  sfx: (kind: SoundKind) => void;
  onChoiceSealed?: () => void;
}

/** Fortlaufender Spieltag samt Kalenderangabe der Kopfzeile, z. B. "Tag 11 (Monat 1, Woche 2, Tag 4)". */
const dayText = (day: number) => {
  const c = calendar(day);
  return `Tag ${day} (Monat ${c.month}, Woche ${c.week}, Tag ${c.day})`;
};

const ACT_ROMAN: Record<CampaignActId, string> = { 1: "I", 2: "II", 3: "III" };

export const CampaignModal = memo(function CampaignModal({
  state,
  onClose,
  onShow,
  onReplaceGame,
  sfx,
  onChoiceSealed,
}: CampaignModalProps) {
  const campaign = getCampaignState(state);
  const [loreOpen, setLoreOpen] = useState(false);
  const [loreCat, setLoreCat] = useState<(typeof LORE_CATEGORIES)[number]["id"]>("biome");
  const pendingChapter =
    campaign.pendingAct != null
      ? CAMPAIGN_CHAPTERS_DE.find((ch) => ch.act === campaign.pendingAct) ?? null
      : null;

  const handleChoose = (actId: CampaignActId, choiceId: string) => {
    const next = chooseCampaignBranch(state, actId, choiceId);
    if (next === state) {
      sfx("error");
      return;
    }
    if (onChoiceSealed) onChoiceSealed();
    else sfx("decree");
    onReplaceGame(next);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-3"
      onClick={onClose}
    >
      <div
        data-testid="campaign-modal"
        className="frame max-h-[90vh] w-full max-w-3xl overflow-y-auto p-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-gold/30 pb-3">
          <div>
            <p className="text-[12px] uppercase tracking-[0.22em] text-gold">
              3-Akt-Kampagne · Kronmark-Chronik
            </p>
            <h2 className="font-display text-2xl text-parchment">
              Akt {ACT_ROMAN[campaign.currentAct]} — Pfad des Demiurgen
            </h2>
            <p data-testid="campaign-today" className="text-xs text-muted">Heute: Spieltag {state.day}, in der Kopfzeile {dayText(state.day).replace(/^.*\(|\)$/g, "")}</p>
          </div>
          <div className="flex gap-1.5">
            <button
              data-testid="lore-codex-toggle"
              className={`btn btn-tiny ${loreOpen ? "btn-primary" : ""}`}
              onClick={() => setLoreOpen((v) => !v)}
            >
              {loreOpen ? "Kampagne" : "Chronik & Lore"}
            </button>
            <button
              className="btn btn-tiny"
              onClick={() => {
                onClose();
              }}
            >
              Schließen
            </button>
          </div>
        </div>

        {loreOpen && (
          <div className="mt-3" data-testid="lore-codex">
            <div className="flex flex-wrap gap-1.5 border-b border-gold-dim/40 pb-2">
              {LORE_CATEGORIES.map((c) => (
                <button
                  key={c.id}
                  data-testid={`lore-cat-${c.id}`}
                  className={`btn btn-tiny ${loreCat === c.id ? "btn-primary" : ""}`}
                  onClick={() => setLoreCat(c.id)}
                >
                  {c.label}
                </button>
              ))}
            </div>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {LORE_CODEX.filter((e) => e[0] === loreCat).map((e) => (
                <article key={e[1]} className="border border-gold-dim/40 bg-black/35 p-3">
                  <h3 className="font-display text-base text-gold">{e[1]}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-parchment">{e[2]}</p>
                </article>
              ))}
            </div>
          </div>
        )}
        {!loreOpen && (
        <>
        <p data-testid="campaign-goal" className="mt-3 text-sm font-semibold text-gold">Dein Ziel: {goalHint(state).goal}.</p>
        <SideQuests state={state} onShow={onShow} />
        {/* 3-Akt-Fortschrittsleiste */}
        <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-2">
          {CAMPAIGN_CHAPTERS_DE.map((ch) => {
            const pickedId = campaign.choices[ch.act];
            const isPending = campaign.pendingAct === ch.act;
            const picked = pickedId ? ch.choices.find((c) => c.id === pickedId) : null;
            return (
              <div
                key={ch.act}
                className={`rounded border px-2.5 py-2 text-xs ${
                  isPending
                    ? "border-amber-400/90 bg-amber-950/45 text-amber-100 shadow-[0_0_16px_rgba(245,158,11,0.25)]"
                    : picked
                      ? "border-emerald-500/50 bg-emerald-950/25 text-emerald-100"
                      : "border-white/15 bg-black/35 text-muted"
                }`}
              >
                <div className="flex items-center justify-between gap-1 font-semibold">
                  <span>Akt {ACT_ROMAN[ch.act]}</span>
                  <span className="text-[12px] uppercase tracking-wider">
                    {isPending ? "Entscheidung offen" : picked ? "Besiegelt" : `Ab Spieltag ${ch.minDay}`}
                  </span>
                </div>
                <p className="mt-0.5 truncate text-[12px] opacity-90">{ch.title.replace(/^Akt [IVX]+:\s*/, "")}</p>
                {picked && (
                  <p className="mt-1 truncate text-[12px] text-emerald-300">→ {picked.title}</p>
                )}
              </div>
            );
          })}
        </div>

        {/* Aktive verzweigte Entscheidung */}
        {pendingChapter ? (
          <div className="mt-4 rounded border border-amber-400/70 bg-gradient-to-b from-amber-950/35 to-[#120c14]/95 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display text-xl text-amber-200">{pendingChapter.title}</h3>
              <span className="rounded border border-amber-400/50 bg-amber-950/70 px-2 py-0.5 text-[12px] text-amber-200">
                {pendingChapter.subtitle}
              </span>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-parchment/90">
              {pendingChapter.intro}
            </p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {pendingChapter.choices.map((choice, idx) => (
                <div
                  key={choice.id}
                  className="flex flex-col justify-between rounded border border-gold/45 bg-black/55 p-3.5 transition-colors hover:border-amber-300"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[12px] uppercase tracking-[0.2em] text-gold">
                        Pfad {idx === 0 ? "A" : "B"}
                      </span>
                    </div>
                    <h4 className="mt-1 font-display text-lg text-parchment">{choice.title}</h4>
                    <p className="text-xs italic text-amber-200/85">{choice.subtitle}</p>
                    <p className="mt-2 text-xs leading-relaxed text-parchment/85">{choice.summary}</p>
                    <p className="mt-2.5 rounded border border-gold/30 bg-ink/80 px-2.5 py-1.5 text-[12px] font-medium text-gold">
                      {choice.consequenceLabel}
                    </p>
                  </div>
                  <button
                    type="button"
                    className="btn btn-primary mt-3 w-full"
                    onClick={() => handleChoose(pendingChapter.act, choice.id)}
                  >
                    „{choice.title}“ besiegeln
                  </button>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="mt-4 rounded border border-gold/30 bg-black/35 p-3.5 text-sm text-parchment/85">
            {campaign.completedActs.length >= 3
              ? "Alle drei Akte der Kronmark-Kampagne wurden besiegelt. Deine Entscheidungen prägen Weltzustand, Diplomatie und Endkrise bis zum Finale."
              : `Akt ${ACT_ROMAN[campaign.currentAct]} ist abgeschlossen. Der nächste Akt erwacht ab ${dayText(campaign.currentAct === 1 ? 11 : 25)}${campaign.currentAct === 2 ? " (oder sobald das erste Siegel des Demiurgen bricht)" : ""}.`}
          </div>
        )}

        {/* Chronik der getroffenen Entscheidungen */}
        {campaign.chronicleNotes.length > 0 && (
          <div className="mt-4 rounded border border-white/15 bg-black/35 p-3.5">
            <p className="text-[12px] uppercase tracking-[0.2em] text-gold">
              Besiegelte Kampagnen-Chronik
            </p>
            <ul className="mt-2 space-y-1.5 text-xs text-parchment/90">
              {campaign.chronicleNotes.map((note, idx) => (
                <li key={idx} className="border-l-2 border-gold/60 pl-2.5 leading-relaxed">
                  {note}
                </li>
              ))}
            </ul>
          </div>
        )}
      </>
        )}
      </div>
    </div>
  );
});
