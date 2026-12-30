import { useMemo, useState } from "react";
import { encodeShareSeed, expeditionBest, expeditionScore, type ExpeditionChronicleEntry, type Game } from "@/game/engine";

const points = (n: number) => n.toLocaleString("de-DE");

/** Spielende: Wertung Zeile für Zeile, eigene Bestmarke und der Code dieser Karte. */
export function RunScore({ state, outcome }: { state: Game; outcome: ExpeditionChronicleEntry["outcome"] }) {
  const [copied, setCopied] = useState(false);
  const { score, best, onMap, code } = useMemo(() => {
    return {
      score: expeditionScore(state, outcome),
      ...expeditionBest(state, outcome),
      code: encodeShareSeed({ size: state.w, seed: state.seed, difficulty: state.difficulty ?? "kronmark", coop: Boolean(state.coop), oaths: state.oaths ?? [], biome: state.biome }),
    };
  }, [state, outcome]);
  const verdict = !best
    ? "Deine erste gewertete Partie. Das ist jetzt deine Bestmarke."
    : score.total > best.score
      ? `Neue Bestmarke! Bisher ${points(best.score)}.`
      : `Deine Bestmarke: ${points(best.score)}${score.total === best.score ? ", genau erreicht" : `, dir fehlten ${points(best.score - score.total)}`}.`;
  return (
    <section data-testid="run-score" aria-label="Wertung" className="mt-4 text-left text-sm">
      <dl>
        {score.lines.map((l) => (
          <div key={l.label} className="flex justify-between gap-4 py-0.5">
            <dt className="text-parchment/85">{l.label}</dt>
            <dd className="tabular-nums text-parchment">{l.points < 0 ? "−" : ""}{points(Math.abs(l.points))}</dd>
          </div>
        ))}
        <div className="mt-1 flex justify-between gap-4 border-t border-gold/40 pt-1.5 font-display text-xl text-gold">
          <dt>Wertung</dt>
          <dd data-testid="run-score-total" className="tabular-nums">{points(score.total)}</dd>
        </div>
      </dl>
      <p data-testid="run-score-best" className="mt-1.5 text-gold">{verdict}</p>
      {onMap && onMap.id !== best?.id && <p className="text-parchment/85">Auf dieser Karte bisher: {points(onMap.score)}.</p>}
      <p className="mt-2 flex flex-wrap items-center gap-2 text-parchment/85">
        Karten-Code <code className="select-all text-parchment">{code}</code>
        <button type="button" className="btn" onClick={() => void navigator.clipboard?.writeText(code).then(() => setCopied(true), () => {})}>
          {copied ? "Kopiert" : "Kopieren"}
        </button>
      </p>
    </section>
  );
}
