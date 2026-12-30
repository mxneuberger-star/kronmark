import React, { memo, useState } from "react";
import {
  AI_INTENT_LABELS_DE,
  CALDER_TECH_COUNTER_DE,
  DIPLOMACY_STANCE_LABELS_DE,
  EXPEDITION_OATHS,
  MEMORY_REASON_SPEC,
  SEAL_PHASE_LABELS_DE,
  SEVEN_SEALS_RIFT_SEAL_COST,
} from "@/game/content";
import {
  encodeShareSeed,
  evaluateRouteSafety,
  getFactionMemory,
  getFactionTradeBonusPct,
  getLordIntent,
  getSevenSealsSummary,
  getTradeRoutes,
  getWorldTicker,
  inSight,
  loadExpeditionChronicle,
  type Game,
} from "@/game/engine";

interface WorldIntelModalProps {
  state: Game;
  onClose: () => void;
  onSealRift: (riftId: string) => void;
  onFocusTile: (x: number, y: number) => void;
}

export const WorldIntelModal = memo(function WorldIntelModal({
  state,
  onClose,
  onSealRift,
  onFocusTile,
}: WorldIntelModalProps) {
  const [copiedSeed, setCopiedSeed] = useState(false);
  const lord = state.lord;
  const lordVisible = Boolean(lord?.alive && (inSight(state, lord.x, lord.y) || lord.stance !== "foe"));
  const lordIntent = lordVisible ? getLordIntent(state) : null;
  const memories = Object.values(getFactionMemory(state));
  const ticker = getWorldTicker(state);
  const routes = getTradeRoutes(state, state.turn);
  const bosses = state.worldBoss ? [state.worldBoss] : [];
  const seals = getSevenSealsSummary(state);
  const sealPhase = SEAL_PHASE_LABELS_DE[seals.phase];
  const curHero = state.players[state.turn]?.hero;
  const shareCode = encodeShareSeed({
    size: state.w,
    seed: state.seed,
    difficulty: state.difficulty ?? "kronmark",
    coop: Boolean(state.coop),
    oaths: state.oaths ?? [],
  });
  const chronicle = loadExpeditionChronicle().slice(0, 5);

  const handleCopySeed = () => {
    try {
      navigator.clipboard?.writeText(shareCode);
      setCopiedSeed(true);
      window.setTimeout(() => setCopiedSeed(false), 1800);
    } catch {
      /* ignore clipboard error */
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/85 p-3"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-5xl overflow-y-auto rounded border border-gold/70 bg-[#0d090e] p-4 shadow-[0_0_40px_rgba(0,0,0,0.95)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gold-dim/40 pb-2.5">
          <div>
            <h2 className="font-display text-lg text-gold">Lebendige Welt, Sieben Siegel &amp; Diplomatie-Gedächtnis</h2>
            <p className="text-xs text-muted">
              Utility-KI-Telegraphing (Fog-of-War-treu), Endgame-Krise, Fraktions-Haltung (−100 bis +100) &amp; Seed-Code
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              className="btn btn-tiny"
              onClick={handleCopySeed}
              title="Teilbaren Expeditions-Seed kopieren"
            >
              {copiedSeed ? "Seed kopiert" : `Seed: ${shareCode}`}
            </button>
            <button className="btn btn-tiny" onClick={onClose}>
              Schließen [D]
            </button>
          </div>
        </div>

        {/* Active Expedition Oaths */}
        {state.oaths && state.oaths.length > 0 && (
          <div className="mt-2.5 flex flex-wrap items-center gap-1.5 text-[12px]">
            <span className="text-muted">Aktive Schwüre:</span>
            {state.oaths.map((oid) => {
              const od = EXPEDITION_OATHS[oid];
              if (!od) return null;
              return (
                <span
                  key={oid}
                  className="rounded border border-amber-500/45 bg-amber-950/40 px-2 py-0.5 font-semibold text-amber-200"
                  title={`${od.blurb} (${od.rewardLabel})`}
                >
                  {od.icon} {od.name}
                </span>
              );
            })}
          </div>
        )}

        {/* Pass 18: Endgame Crisis "Die Sieben Siegel des Demiurgen" */}
        <div className="km-eco-panel mt-3 border border-purple-500/40 bg-purple-950/15">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <strong className="text-xs text-purple-200">
              Die Sieben Siegel des Demiurgen — {sealPhase.name} ({seals.sealedCount}/7 versiegelt)
            </strong>
            <div className="flex flex-wrap items-center gap-1.5 text-[12px]">
              <span className="rounded bg-purple-950/70 px-2 py-0.5 text-purple-200">{sealPhase.badge}</span>
              {seals.marketPressurePct > 0 && (
                <span className="rounded bg-amber-950/70 px-2 py-0.5 text-amber-200">
                  Marktdruck +{seals.marketPressurePct}%
                </span>
              )}
              {seals.bossEnragePct > 0 && (
                <span className="rounded bg-red-950/70 px-2 py-0.5 text-red-200">
                  Boss-Zorn +{seals.bossEnragePct}%
                </span>
              )}
            </div>
          </div>
          <p className="mt-1 text-[12px] text-parchment/80">{sealPhase.blurb}</p>
          {seals.activeRifts.length > 0 && (
            <div className="mt-2 flex flex-col gap-1.5">
              {seals.activeRifts.map((r) => {
                const dist = curHero ? Math.abs(curHero.x - r.x) + Math.abs(curHero.y - r.y) : 999;
                const inRange = dist <= 2;
                return (
                  <div
                    key={r.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded border border-purple-500/30 bg-black/35 px-2.5 py-1.5 text-[12px]"
                  >
                    <div>
                      <span className="font-semibold text-purple-200">
                        [{r.sealed ? "Versiegelt" : "Offen"}] Siegel #{r.sealIndex} — {r.sectorLabel}
                      </span>{" "}
                      <span className="text-muted">
                        ({r.x}, {r.y}) · {r.sealed ? "Versiegelt" : r.pairedRiftId ? "Koop-Sync-Riss" : `Distanz ${dist}`}
                      </span>
                    </div>
                    {!r.sealed && (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          className="btn btn-tiny"
                          onClick={() => {
                            onFocusTile(r.x, r.y);
                            onClose();
                          }}
                        >
                          Karte
                        </button>
                        <button
                          type="button"
                          className={`btn btn-tiny ${inRange ? "btn-primary" : ""}`}
                          disabled={!inRange}
                          onClick={() => onSealRift(r.id)}
                          title={
                            inRange
                              ? `Kostet ${SEVEN_SEALS_RIFT_SEAL_COST.gold} Gold & ${SEVEN_SEALS_RIFT_SEAL_COST.crystal} Kristall`
                              : "Held muss innerhalb von 2 Feldern am Riss stehen"
                          }
                        >
                          Versiegeln ({SEVEN_SEALS_RIFT_SEAL_COST.gold} Gold / {SEVEN_SEALS_RIFT_SEAL_COST.crystal} Kristall)
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="mt-3 grid grid-cols-1 gap-3 lg:grid-cols-2">
          {/* Fürst Calder Spähbericht + Tech-Konter */}
          <div className="km-eco-panel">
            <strong className="mb-1.5 block text-xs text-gold">Fürst Calder — Taktischer Spähbericht</strong>
            {!lord?.alive ? (
              <div className="text-xs text-emerald-300">Fürst Calder ist geschlagen. Die Kronmark atmet auf.</div>
            ) : !lordVisible || !lordIntent ? (
              <div className="text-xs text-muted">
                Fürst Calder verbirgt sich im Nebel des Krieges. Entsende Späher oder nähere dich seinen Ländereien, um seine Absicht aufzudecken.
              </div>
            ) : (
              <div className="flex flex-col gap-1.5 text-xs">
                <div className="flex items-center justify-between">
                  <span>Aktuelle Strategie:</span>
                  <span className="rounded bg-amber-950/80 px-2 py-0.5 font-semibold text-gold">
                    {AI_INTENT_LABELS_DE[lordIntent.intent].badge} {AI_INTENT_LABELS_DE[lordIntent.intent].name}
                  </span>
                </div>
                <div className="text-[12px] text-parchment/85">{AI_INTENT_LABELS_DE[lordIntent.intent].blurb}</div>
                {lordIntent.counterBranch && (
                  <div className="rounded border border-red-500/35 bg-red-950/25 px-2 py-1 text-[12px] text-red-200">
                    <strong>{CALDER_TECH_COUNTER_DE[lordIntent.counterBranch].label}:</strong>{" "}
                    {CALDER_TECH_COUNTER_DE[lordIntent.counterBranch].strategy}
                  </div>
                )}
                <div className="text-[12px] text-muted">
                  Position: ({lord.x}, {lord.y}) · Haltung: {lord.stance}
                </div>
              </div>
            )}

            {/* Welt-Boss & Karawanen-Gefahr */}
            <div className="mt-3 border-t border-gold-dim/25 pt-2.5">
              <strong className="mb-1 block text-xs text-gold">Wandernder Schrecken &amp; Karawanen-Sicherheit</strong>
              {bosses.length === 0 ? (
                <div className="text-[12px] text-muted">Derzeit zieht kein großer Schrecken über die Karte.</div>
              ) : (
                bosses.map((b) => {
                  const seen = inSight(state, b.x, b.y);
                  return (
                    <div key={b.id} className="mb-1.5 rounded bg-purple-950/35 px-2 py-1 text-[12px] text-purple-200">
                      <span className="font-semibold">{b.name}</span>{" "}
                      {b.alive ? (seen ? `· Gesichtet bei (${b.x}, ${b.y})` : "· Verhüllt im Nebel des Krieges") : "· Bezwungen"}
                    </div>
                  );
                })
              )}
              {routes.length === 0 ? (
                <div className="text-[12px] text-muted">Keine aktiven Handelsrouten (siehe Reich [W]).</div>
              ) : (
                <div className="flex flex-col gap-1">
                  {routes.map((r) => {
                    const rep = evaluateRouteSafety(state, r.id);
                    if (!rep) return null;
                    const col = rep.dangerWarning ? "#ef4444" : rep.threatScore >= 30 ? "#f97316" : "#22c55e";
                    return (
                      <div key={r.id} className="flex items-center justify-between text-[12px]">
                        <span>Handelsroute {r.fromTownId}⇄{r.toTownId}</span>
                        <span style={{ color: col }}>
                          {rep.dangerWarning ? "HOHE GEFAHR" : "Stabil"} ({Math.round(rep.threatScore)}% · Empf. Eskorte {rep.recommendedEscort})
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Diplomatie-Gedächtnis */}
          <div className="km-eco-panel flex flex-col gap-2">
            <strong className="block text-xs text-gold">Diplomatie-Gedächtnis (−100 bis +100)</strong>
            {memories.map((fm) => {
              const bonus = getFactionTradeBonusPct(state, fm.factionId);
              const pct = Math.max(0, Math.min(100, ((fm.attitude + 100) / 200) * 100));
              return (
                <div key={fm.factionId} className="rounded border border-gold-dim/25 bg-black/30 p-2">
                  <div className="mb-1 flex items-center justify-between text-xs">
                    <span className="font-semibold text-parchment">{fm.name}</span>
                    <span className="text-[12px] text-gold">
                      {DIPLOMACY_STANCE_LABELS_DE[fm.stance].name} ({fm.attitude >= 0 ? `+${fm.attitude}` : fm.attitude}){fm.factionId !== "guild" ? "" : bonus ? ` · Ausrüstung bei Karawanen ${Math.abs(bonus)} % ${bonus > 0 ? "günstiger" : "teurer"}` : " · Karawanen zum üblichen Preis"}
                    </span>
                  </div>
                  <div className="mb-1.5 h-1.5 w-full overflow-hidden rounded bg-white/10">
                    <div
                      className="h-full transition-all"
                      style={{
                        width: `${pct}%`,
                        background: fm.attitude >= 25 ? "#22c55e" : fm.attitude <= -25 ? "#ef4444" : "#eab308",
                      }}
                    />
                  </div>
                  {fm.entries.length === 0 ? (
                    <div className="text-[12px] text-muted">Noch keine prägenden Ereignisse verzeichnet.</div>
                  ) : (
                    <div className="flex flex-col gap-0.5 text-[12px]">
                      {fm.entries.slice(0, 6).map((en, idx) => (
                        <div key={`${en.reason}-${en.day}-${idx}`} className="flex items-center justify-between gap-2">
                          <span className="truncate opacity-85">
                            Tag {en.day}: {MEMORY_REASON_SPEC[en.reason]?.label ?? en.reason}
                          </span>
                          <span className={en.delta >= 0 ? "font-semibold text-emerald-300" : "font-semibold text-red-300"}>
                            {en.delta >= 0 ? `+${en.delta}` : en.delta}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Welt-Chronik & Expeditions-Archiv */}
        <div className="mt-3 grid grid-cols-1 gap-3 lg:grid-cols-2">
          <div className="km-eco-panel">
            <strong className="mb-1.5 block text-xs text-gold">Welt-Chronik, Reaktionen &amp; Gerüchte ({ticker.length})</strong>
            {ticker.length === 0 ? (
              <div className="text-xs text-muted">Die Kronmark liegt still. Beende einen Tag, um neue Berichte zu erhalten.</div>
            ) : (
              <div className="flex max-h-44 flex-col gap-1 overflow-y-auto text-xs">
                {ticker.map((e) => (
                  <div key={e.id} className="rounded bg-white/5 px-2 py-1 text-[12px]">
                    <span className="font-semibold text-gold">Tag {e.day}</span>
                    {e.speaker ? <span className="text-sky-300"> · {e.speaker}</span> : null}: {e.text}
                  </div>
                ))}
              </div>
            )}
          </div>
          <div className="km-eco-panel">
            <strong className="mb-1.5 block text-xs text-gold">Lokale Expeditions-Chronik ({chronicle.length})</strong>
            {chronicle.length === 0 ? (
              <div className="text-xs text-muted">Noch keine abgeschlossenen Feldzüge gespeichert.</div>
            ) : (
              <div className="flex max-h-44 flex-col gap-1 overflow-y-auto text-[12px]">
                {chronicle.map((c) => (
                  <div key={c.id} className="flex items-center justify-between rounded bg-white/5 px-2 py-1">
                    <span className="truncate">
                      <strong>{c.heroName}</strong> · {c.outcome === "sealed" ? "Versiegelt" : c.outcome === "victory" ? "Sieg" : "Gefallen"} · Tag {c.days}
                    </span>
                    <span className="shrink-0 font-mono text-gold">{c.score} Pkt · {c.shareCode}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
});
