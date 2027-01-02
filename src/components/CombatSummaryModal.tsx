import { memo, useEffect } from "react";
import type { CombatSummary } from "@/game/engine";
import { ARTS, PENDULUM } from "@/game/content";

interface CombatSummaryModalProps {
  summary: CombatSummary;
  onDismiss: () => void;
}

export const CombatSummaryModal = memo(function CombatSummaryModal({
  summary,
  onDismiss,
}: CombatSummaryModalProps) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Enter" || e.key === "Escape") {
        e.preventDefault();
        onDismiss();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onDismiss]);

  const title =
    summary.victor === "player"
      ? "Sieg auf dem Schlachtfeld"
      : summary.victor === "retreat"
        ? "Rückzug geordnet"
        : "Niederlage im Gefecht";

  const toneBorder =
    summary.victor === "player"
      ? "border-amber-400/80"
      : summary.victor === "retreat"
        ? "border-sky-400/70"
        : "border-crimson/80";

  const lootEntries: string[] = [];
  if (summary.loot.gold) lootEntries.push(`+${summary.loot.gold} Gold`);
  if (summary.loot.wood) lootEntries.push(`+${summary.loot.wood} Holz`);
  if (summary.loot.ore) lootEntries.push(`+${summary.loot.ore} Erz`);
  if (summary.loot.gems) lootEntries.push(`+${summary.loot.gems} Edelsteine`);
  if (summary.loot.crystals) lootEntries.push(`+${summary.loot.crystals} Kristalle`);
  if (summary.loot.artifactName) lootEntries.push(`Relikt: ${summary.loot.artifactName}${summary.loot.artifactLeft ? " (Beutel voll, liegt auf dem Feld)" : ""}`);

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/85 p-4"
      onClick={onDismiss}
    >
      <div
        className="frame max-h-[88vh] w-full max-w-lg overflow-y-auto p-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className={`flex flex-wrap items-start justify-between gap-2 border-b-2 ${toneBorder} pb-3`}>
          <div>
            <p className="text-[12px] uppercase tracking-[0.2em] text-gold">
              Gefechtsbericht · {summary.turnCount} {summary.turnCount === 1 ? "Runde" : "Runden"}
              {summary.quickCombat ? " · Schnellkampf" : ""}
            </p>
            <h2 className="mt-0.5 font-display text-2xl text-parchment">{title}</h2>
            <p className="text-xs text-muted">Gegner: {summary.enemyName}</p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {summary.gateBreached && (
              <span className="rounded border border-amber-400/70 bg-amber-950/60 px-2 py-0.5 text-[12px] font-semibold text-amber-200">
                Torhaus durchbrochen
              </span>
            )}
            {summary.flankingBonus && (
              <span className="rounded border border-sky-400/70 bg-sky-950/60 px-2 py-0.5 text-[12px] font-semibold text-sky-200">
                Koop-Flanke (+1 Moral)
              </span>
            )}
          </div>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div className="rounded border border-white/15 bg-black/40 p-3">
            <p className="text-[12px] font-semibold uppercase tracking-wider text-crimson">
              Eigene Verluste
            </p>
            {summary.playerLosses.length === 0 ? (
              <p className="mt-1.5 text-xs text-emerald-300">Keine Verluste</p>
            ) : (
              <ul className="mt-1.5 space-y-1 text-xs text-parchment/90">
                {summary.playerLosses.map((l) => (
                  <li key={l.id} className="flex items-center justify-between gap-2">
                    <span className="truncate">{l.name}</span>
                    <span className="shrink-0 font-semibold text-red-300">−{l.lost}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="rounded border border-white/15 bg-black/40 p-3">
            <p className="text-[12px] font-semibold uppercase tracking-wider text-gold">
              Feindverluste
            </p>
            {summary.enemyLosses.length === 0 ? (
              <p className="mt-1.5 text-xs text-muted">Keine</p>
            ) : (
              <ul className="mt-1.5 space-y-1 text-xs text-parchment/90">
                {summary.enemyLosses.map((l) => (
                  <li key={l.id} className="flex items-center justify-between gap-2">
                    <span className="truncate">{l.name}</span>
                    <span className="shrink-0 font-semibold text-amber-200">−{l.lost}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2 rounded border border-gold/30 bg-ink/75 px-3 py-2.5 text-xs">
          <span className="font-semibold text-gold">
            +{summary.xpGained} Erfahrung
          </span>
          {summary.leveledUp && (
            <span className="rounded border border-amber-400/70 bg-amber-950/60 px-2 py-0.5 font-semibold text-amber-200">
              Stufenaufstieg!
            </span>
          )}
        </div>

        {summary.victor === "player" && (
          <div data-testid="combat-loot" className="mt-3 rounded border border-gold/30 bg-black/40 px-3 py-2.5 text-xs">
            <p className="text-[12px] font-semibold uppercase tracking-wider text-gold">Beute</p>
            <p className={`mt-1.5 ${lootEntries.length ? "text-sm font-semibold text-parchment" : "text-muted"}`}>
              {lootEntries.join(" · ") || "Diese Gegner trugen nichts bei sich."}
            </p>
          </div>
        )}

        {summary.victor === "player" && summary.enemyName === PENDULUM.foe && (
          <p data-testid="pendulum-won" className="mt-3 rounded border border-gold/30 bg-black/40 px-3 py-2.5 text-sm text-parchment">
            <strong className="text-gold">Auftrag erfüllt: {PENDULUM.quest}.</strong> {ARTS.pendulum.blurb}
          </p>
        )}

        {summary.orderGain && (
          <p data-testid="combat-order-gain" className="mt-3 rounded border border-gold/30 bg-black/40 px-3 py-2.5 text-sm text-parchment">
            {summary.orderGain.townName} atmet auf: Ordnung +{summary.orderGain.gain}, jetzt {summary.orderGain.orderAfter}.
          </p>
        )}

        <div className="mt-4 flex justify-end">
          <button type="button" className="btn btn-primary" onClick={onDismiss}>
            Weiter (Enter)
          </button>
        </div>
      </div>
    </div>
  );
});
