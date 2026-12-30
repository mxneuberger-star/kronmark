import React, { memo, useState } from "react";
import {
  ARTS,
  BUILDING_CHAINS,
  GNOSIS_CORES,
  GNOSIS_CORE_IDS,
  OVERCHARGE_SPEC,
  RES_LABEL,
  SPECIAL_UNIT_UNLOCKS,
  UNITS,
  UNIT_EVOLUTIONS,
  VETERAN_RANKS,
  type ArtId,
  type ArtifactTier,
  type EvolutionId,
  type GnosisCoreId,
  type UnitId,
} from "@/game/content";
import {
  evolveUnitStack,
  getReliquaryDiscount,
  getEffectiveSocketCost,
  getEffectiveTransmuteCost,
  missingText,
  getStackProgression,
  townCanRecruitUnit,
  socketGnosisCore,
  toggleArtifactOvercharge,
  transmuteArtifacts,
  type Game,
} from "@/game/engine";
import type { SoundKind } from "@/game/sound";

interface ReliquaryModalProps {
  state: Game;
  onClose: () => void;
  onReplaceGame: (game: Game) => void;
  sfx: (kind: SoundKind) => void;
}

export const ReliquaryModal = memo(function ReliquaryModal({
  state,
  onClose,
  onReplaceGame,
  sfx,
}: ReliquaryModalProps) {
  const [relTab, setRelTab] = useState<"evo" | "forge" | "special">("evo");
  const [transTarget, setTransTarget] = useState<ArtId | "">("");
  const [transSac, setTransSac] = useState<ArtId | "">("");

          const hero = state.players[state.turn].hero;
          const res = state.players[state.turn].resources;
          const myTown = state.towns.find((t) => t.owner === state.turn) ?? null;
          const equippedArts = Object.values(hero.worn).filter((a): a is ArtId => Boolean(a));
          const allOwnedArts = Array.from(new Set<ArtId>([...equippedArts, ...hero.bag]));
          const specialUnits: Array<{ id: UnitId; req: string }> = [
            { id: "alchemist", req: "Nigredo-Raffinerie Stufe 2" },
            { id: "automaton", req: "Schlacke-Schmiede Stufe 2" },
            { id: "inquisitor", req: "Archonten-Kathedrale Stufe 2" },
          ];
          const transTry = transTarget && transSac ? transmuteArtifacts(state, transTarget, transSac) : null;
          const transOk = !!transTry && transTry.players[state.turn].hero.bag.length < hero.bag.length;
          const transTier = transTarget ? hero.gearTiers?.[transTarget] ?? 1 : 1;
          const transCost = transTier < 3 ? getEffectiveTransmuteCost(state, transTier as 1 | 2) : null;
          const evolvableCount = hero.army.filter((s) => s.count > 0 && getStackProgression(s).canEvolve).length;
          return (
            <div role="dialog" aria-modal="true" className="fixed inset-0 z-40 flex items-center justify-center bg-black/85 p-3" onClick={() => onClose()}>
              <div
                className="max-h-[90vh] w-full max-w-5xl overflow-y-auto rounded border border-gold/70 bg-[#0d090e] p-4 shadow-[0_0_40px_rgba(0,0,0,0.95)]"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gold-dim/40 pb-2.5">
                  <div>
                    <h2 className="font-display text-lg text-gold">Einheiten-Evolution (Rang 1 bis 4) &amp; Reliquiar-Schmiede</h2>
                    <p className="text-xs text-muted">
                      Verzweigende Trupp-Evolution, okkulte Spezial-Einheiten, Gnosis-Kerne, 2→1 Transmutation &amp; Überladung
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      className={`btn btn-tiny ${relTab === "evo" ? "btn-primary" : ""}`}
                      onClick={() => { setRelTab("evo"); }}
                    >
                      Evolution {evolvableCount > 0 ? `(${evolvableCount} bereit!)` : ""}
                    </button>
                    <button
                      className={`btn btn-tiny ${relTab === "forge" ? "btn-primary" : ""}`}
                      onClick={() => { setRelTab("forge"); }}
                    >
                      Reliquiar-Schmiede ({allOwnedArts.length})
                      {(() => {
                        const disc = getReliquaryDiscount(state, state.turn);
                        if (disc.discountPct <= 0) return null;
                        const parts: string[] = [];
                        if (disc.edictActive) parts.push("Raffinations-Edikt");
                        if (disc.oathActive) parts.push("Eiserner Zehnt");
                        if (disc.campaignActive) parts.push("Akt II Sezierung");
                        return (
                          <span className="ml-2 rounded border border-amber-400/50 bg-amber-950/60 px-2 py-0.5 text-[12px] font-semibold text-amber-200">
                            −{disc.discountPct}% Rabatt ({parts.join(" + ")})
                          </span>
                        );
                      })()}
                    </button>
                    <button className="btn btn-tiny" onClick={() => onClose()}>
                      Schließen [E]
                    </button>
                  </div>
                </div>

                {relTab === "evo" ? (
                  <div className="mt-3 flex flex-col gap-3">
                    <div className="km-eco-panel">
                      <strong className="mb-2 block text-xs text-gold">Heer von {hero.name} — Veteranen-Ränge &amp; Evolution</strong>
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                        {hero.army.filter((s) => s.count > 0).map((s, idx) => {
                          const prog = getStackProgression(s);
                          const uDef = UNITS[s.unitId];
                          const pct = prog.nextXp ? Math.min(100, Math.round((prog.xp / prog.nextXp) * 100)) : 100;
                          const evoDef = prog.evolution ? UNIT_EVOLUTIONS[prog.evolution] : null;
                          return (
                            <div key={`${s.unitId}-${idx}`} className="km-eco-slot">
                              <div className="flex items-center justify-between gap-2 text-xs">
                                <strong>
                                  {s.count}× {evoDef ? evoDef.name : uDef.name}{" "}
                                  <span className="text-gold">Rang {prog.rank} ({prog.title})</span>
                                </strong>
                                <span className="text-[12px] text-muted">
                                  {prog.nextXp ? `${prog.xp}/${prog.nextXp} EP` : `${prog.xp} EP (Höchstrang)`}
                                </span>
                              </div>
                              <div className="my-1.5 h-2 w-full overflow-hidden rounded bg-white/10">
                                <div style={{ width: `${pct}%`, height: "100%", background: prog.canEvolve ? "#c084fc" : "#d4a24c" }} />
                              </div>
                              {evoDef ? (
                                <div className="text-[12px] text-sky-300">
                                  Pfad {evoDef.path}: {evoDef.blurb} {prog.evolutionActive ? `· ${evoDef.effectBlurb}` : "(Sonderwirkung ab Rang 3)"}
                                </div>
                              ) : prog.canEvolve && prog.availableEvolutions.length > 0 ? (
                                <div className="mt-1.5 flex flex-col gap-1">
                                  <div className="text-[12px] font-semibold text-purple-300">Verzweigung wählen (dauerhaft):</div>
                                  {prog.availableEvolutions.map((eid) => {
                                    const ed = UNIT_EVOLUTIONS[eid as EvolutionId];
                                    return (
                                      <button
                                        key={eid}
                                        className="btn btn-tiny btn-primary flex flex-col items-start text-left"
                                        style={{ padding: "5px 7px", height: "auto" }}
                                        onClick={() => {
                                          sfx("evolve");
                                          onReplaceGame(evolveUnitStack(state, s.unitId, eid as EvolutionId));
                                        }}
                                      >
                                        <span className="font-semibold">Pfad {ed.path}: {ed.name}</span>
                                        <span className="text-[12px] opacity-90">{ed.blurb} · {ed.effectBlurb}</span>
                                      </button>
                                    );
                                  })}
                                </div>
                              ) : (
                                <div className="text-[12px] text-muted">
                                  {prog.rank < 2
                                    ? `Ab Rang 2 (${VETERAN_RANKS[2].xpThreshold} EP) wählst du eine Verzweigung.`
                                    : "Spezial- oder Höchststufen-Trupp."}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    <div className="km-eco-panel">
                      <strong className="mb-2 block text-xs text-gold">Spezial-Einheiten (freigeschaltet durch Festungsbauten der Stufe 2)</strong>
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                        {specialUnits.map((su) => {
                          const uDef = UNITS[su.id];
                          const unlocked = myTown ? townCanRecruitUnit(myTown, su.id) : false;
                          const unlockInfo = SPECIAL_UNIT_UNLOCKS[su.id as keyof typeof SPECIAL_UNIT_UNLOCKS];
                          return (
                            <div key={su.id} className="km-eco-slot">
                              <div className="flex items-center justify-between text-xs">
                                <strong className="text-gold">{uDef.name}</strong>
                                <span className={unlocked ? "text-emerald-400 font-semibold" : "text-muted"}>
                                  {unlocked ? "Rekrutierbar" : `Gesperrt: ${su.req}`}
                                </span>
                              </div>
                              <div className="mt-1 text-[12px] text-muted">
                                ANG {uDef.attack} · VER {uDef.defense} · LP {uDef.health} · {uDef.ranged ? "Fernkampf" : "Nahkampf"} · {uDef.cost.gold ?? 0} Gold
                              </div>
                              {unlockInfo && (
                                <div className="mt-1 text-[12px] opacity-75">
                                  Gebäude: {BUILDING_CHAINS[unlockInfo.chain].name} (ab Stufe {unlockInfo.minTier})
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="mt-3 flex flex-col gap-3">
                    <div className="km-eco-panel">
                      <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs">
                        <strong className="text-gold">Artefakte — Gnosis-Sockelung &amp; Okkulte Überladung</strong>
                        <span className="text-[12px] text-muted">{OVERCHARGE_SPEC.blurb}</span>
                      </div>
                      {allOwnedArts.length === 0 ? (
                        <div className="text-xs text-muted">Noch keine Artefakte im Besitz.</div>
                      ) : (
                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                          {allOwnedArts.map((artId) => {
                            const art = ARTS[artId];
                            const tier = (hero.gearTiers?.[artId] ?? 1) as ArtifactTier;
                            const coreId = hero.gearCores?.[artId] ?? null;
                            const overcharged = Boolean(hero.gearOvercharged?.[artId]);
                            const isEq = equippedArts.includes(artId);
                            return (
                              <div key={artId} className="km-eco-slot">
                                <div className="flex items-center justify-between gap-2 text-xs">
                                  <strong>
                                    {art.name} <span className="text-gold">Stufe {tier}</span>{" "}
                                    <span className="text-[12px] text-muted">({isEq ? "Angelegt" : "Rucksack"})</span>
                                  </strong>
                                  <button
                                    className={`btn btn-tiny ${overcharged ? "btn-primary" : ""}`}
                                    title={OVERCHARGE_SPEC.blurb}
                                    onClick={() => {
                                      sfx("transmute");
                                      onReplaceGame(toggleArtifactOvercharge(state, artId));
                                    }}
                                  >
                                    {overcharged ? "Überladung aktiv" : "Überladung"}
                                  </button>
                                </div>
                                <div className="my-1 text-[12px] text-sky-300">
                                  Gnosis-Kern: {coreId ? GNOSIS_CORES[coreId].name : "Keiner gesockelt (max. 1)"}
                                </div>
                                <div className="grid grid-cols-2 gap-1">
                                  {GNOSIS_CORE_IDS.map((cid) => {
                                    const cd = GNOSIS_CORES[cid];
                                    const active = coreId === cid;
                                    const cost = getEffectiveSocketCost(state, cid);
                                    const missing = active ? null : missingText(res, cost);
                                    return (
                                      <button
                                        key={cid}
                                        data-testid={"core-" + cid}
                                        disabled={active || !!missing}
                                        className={`btn ${active ? "" : "km-why"} btn-tiny text-left ${active ? "btn-primary" : ""}`}
                                        title={cd.blurb}
                                        onClick={() => {
                                          sfx("transmute");
                                          onReplaceGame(socketGnosisCore(state, artId, cid as GnosisCoreId));
                                        }}
                                      >
                                        {cd.name} ({cost.gold ?? 0} Gold{cost.crystal ? ", " + cost.crystal + " Kristall" : ""})
                                        {missing && <span className="block text-[12px] text-amber-200">{missing}</span>}
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    <div className="km-eco-panel">
                      <strong className="mb-1.5 block text-xs text-gold">2→1 Reliquiar-Transmutation (Rucksack-Artefakte gleicher Stufe ergeben eines der nächsten)</strong>
                      {hero.bag.length < 2 ? (
                        <div className="text-xs text-muted">Lege mindestens zwei unangelegte Artefakte gleicher Stufe in den Rucksack, um sie aufzuwerten.</div>
                      ) : (
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <select
                            value={transTarget}
                            onChange={(e) => setTransTarget(e.target.value as ArtId | "")}
                            className="rounded border border-gold/35 bg-[#141016] px-2 py-1 text-xs text-parchment"
                          >
                            <option value="">Ziel-Artefakt wählen…</option>
                            {hero.bag.map((a, idx) => (
                              <option key={`t-${a}-${idx}`} value={a}>
                                {ARTS[a].name} (Stufe {hero.gearTiers?.[a] ?? 1})
                              </option>
                            ))}
                          </select>
                          <span>+ Opfer:</span>
                          <select
                            value={transSac}
                            onChange={(e) => setTransSac(e.target.value as ArtId | "")}
                            className="rounded border border-gold/35 bg-[#141016] px-2 py-1 text-xs text-parchment"
                          >
                            <option value="">Opfer-Artefakt wählen…</option>
                            {hero.bag.map((a, idx) => (
                              <option key={`s-${a}-${idx}`} value={a}>
                                {ARTS[a].name} (Stufe {hero.gearTiers?.[a] ?? 1})
                              </option>
                            ))}
                          </select>
                          <button
                            className="btn btn-tiny btn-primary"
                            data-testid="transmute-btn"
                            disabled={!transOk}
                            onClick={() => {
                              if (!transTry) return;
                              sfx("transmute");
                              onReplaceGame(transTry);
                              setTransTarget("");
                              setTransSac("");
                            }}
                          >
                            Transmutieren (+1 Stufe)
                          </button>
                          {transCost && <span className="text-[12px] text-muted">Kosten: {(Object.keys(transCost) as (keyof typeof RES_LABEL)[]).map((k) => `${transCost[k]} ${RES_LABEL[k]}`).join(", ")}</span>}
                          {transTry && !transOk && <span className="text-[12px] text-amber-200">{(transCost && missingText(res, transCost)) || transTry.note}</span>}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
});
