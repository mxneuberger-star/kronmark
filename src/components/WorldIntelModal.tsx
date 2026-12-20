import React, { memo } from "react";
import {
  AI_INTENT_LABELS_DE,
  DIPLOMACY_STANCE_LABELS_DE,
  MEMORY_REASON_SPEC,
} from "@/game/content";
import {
  evaluateRouteSafety,
  getFactionMemory,
  getFactionTradeBonusPct,
  getLordIntent,
  getTradeRoutes,
  getWorldTicker,
  inSight,
  type Game,
} from "@/game/engine";

interface WorldIntelModalProps {
  state: Game;
  onClose: () => void;
}

export const WorldIntelModal = memo(function WorldIntelModal({ state, onClose }: WorldIntelModalProps) {
  const lord = state.lord;
  const lordVisible = Boolean(lord?.alive && (inSight(state, lord.x, lord.y) || lord.stance !== "foe"));
  const lordIntent = lordVisible ? getLordIntent(state) : null;
  const memories = Object.values(getFactionMemory(state));
  const ticker = getWorldTicker(state);
  const routes = getTradeRoutes(state, state.turn);
  const bosses = state.worldBoss ? [state.worldBoss] : [];

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/80 p-3 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-5xl overflow-y-auto rounded border border-gold/70 bg-[#0d090e] p-4 shadow-[0_0_40px_rgba(0,0,0,0.95)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gold-dim/40 pb-2.5">
          <div>
            <h2 className="font-display text-lg text-gold">🕊️ Lebendige Welt, Spähbericht &amp; Diplomatie-Gedächtnis</h2>
            <p className="text-xs text-muted">
              Utility-KI-Telegraphing (Fog-of-War-treu), Fraktions-Haltung (−100 bis +100), Karawanen-Sicherheit &amp; Welt-Chronik
            </p>
          </div>
          <button className="btn btn-tiny" onClick={onClose}>
            Schließen [D]
          </button>
        </div>

        <div className="mt-3 grid grid-cols-1 gap-3 lg:grid-cols-2">
          {/* Fürst Calder Spähbericht */}
          <div className="km-eco-panel">
            <strong className="mb-1.5 block text-xs text-gold">👁 Fürst Calder — Taktischer Spähbericht</strong>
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
                <div className="text-[11px] text-parchment/85">{AI_INTENT_LABELS_DE[lordIntent.intent].blurb}</div>
                <div className="text-[11px] text-muted">
                  Position: ({lord.x}, {lord.y}) · Haltung: {lord.stance}
                </div>
              </div>
            )}

            {/* Welt-Boss & Karawanen-Gefahr */}
            <div className="mt-3 border-t border-gold-dim/25 pt-2.5">
              <strong className="mb-1 block text-xs text-gold">🌀 Welt-Boss &amp; Karawanen-Sicherheit</strong>
              {bosses.length === 0 ? (
                <div className="text-[11px] text-muted">Derzeit kein aktiver Welt-Boss auf der Karte.</div>
              ) : (
                bosses.map((b) => {
                  const seen = inSight(state, b.x, b.y);
                  return (
                    <div key={b.id} className="mb-1.5 rounded bg-purple-950/35 px-2 py-1 text-[11px] text-purple-200">
                      <span className="font-semibold">{b.name}</span>{" "}
                      {b.alive ? (seen ? `· Gesichtet bei (${b.x}, ${b.y})` : "· Verhüllt im Nebel des Krieges") : "· Bezwungen"}
                    </div>
                  );
                })
              )}
              {routes.length === 0 ? (
                <div className="text-[11px] text-muted">Keine aktiven Handelsrouten (siehe 🏛️ Reich [W]).</div>
              ) : (
                <div className="flex flex-col gap-1">
                  {routes.map((r) => {
                    const rep = evaluateRouteSafety(state, r.id);
                    if (!rep) return null;
                    const col = rep.dangerWarning ? "#ef4444" : rep.threatScore >= 30 ? "#f97316" : "#22c55e";
                    return (
                      <div key={r.id} className="flex items-center justify-between text-[11px]">
                        <span>🐪 Route #{r.fromTownId}⇄#{r.toTownId}</span>
                        <span style={{ color: col }}>
                          {rep.dangerWarning ? "⚠ HOHE GEFAHR" : "Stabil"} ({Math.round(rep.threatScore)}% · Empf. Eskorte 🛡{rep.recommendedEscort})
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
            <strong className="block text-xs text-gold">⚖ Diplomatie-Gedächtnis (−100 bis +100)</strong>
            {memories.map((fm) => {
              const bonus = getFactionTradeBonusPct(state, fm.factionId);
              const pct = Math.max(0, Math.min(100, ((fm.attitude + 100) / 200) * 100));
              return (
                <div key={fm.factionId} className="rounded border border-gold-dim/25 bg-black/30 p-2">
                  <div className="mb-1 flex items-center justify-between text-xs">
                    <span className="font-semibold text-parchment">{fm.name}</span>
                    <span className="text-[11px] text-gold">
                      {DIPLOMACY_STANCE_LABELS_DE[fm.stance].name} ({fm.attitude >= 0 ? `+${fm.attitude}` : fm.attitude}) · Handel {bonus >= 0 ? `+${bonus}%` : `${bonus}%`}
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
                    <div className="text-[11px] text-muted">Noch keine prägenden Ereignisse verzeichnet.</div>
                  ) : (
                    <div className="flex flex-col gap-0.5 text-[11px]">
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

        {/* Welt-Chronik & Gerüchte */}
        <div className="km-eco-panel mt-3">
          <strong className="mb-1.5 block text-xs text-gold">📜 Welt-Chronik, Reaktionen &amp; Gerüchte ({ticker.length})</strong>
          {ticker.length === 0 ? (
            <div className="text-xs text-muted">Die Kronmark liegt still. Beende einen Tag, um neue Berichte zu erhalten.</div>
          ) : (
            <div className="flex max-h-48 flex-col gap-1 overflow-y-auto text-xs">
              {ticker.map((e) => (
                <div key={e.id} className="rounded bg-white/5 px-2 py-1 text-[11px]">
                  <span className="font-semibold text-gold">Tag {e.day}</span>
                  {e.speaker ? <span className="text-sky-300"> · {e.speaker}</span> : null}: {e.text}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
});
