import React, { memo, useState } from "react";
import {
  BUILDING_CHAINS,
  CHAIN_IDS,
  EDICT_IDS,
  FORTRESS_SLOTS,
  MARKET_ESCORT_COSTS,
  MARKET_GOODS,
  PROVINCE_EDICTS,
  REBEL_ORDER_THRESHOLD,
  RES_LABEL,
  TAX_LEVEL_IDS,
  TAX_TIERS,
  type BuildingTier,
  type ChainId,
  type MarketGood,
} from "@/game/content";
import {
  cancelSlotBuild,
  cancelTradeRoute,
  demolishSlotBuilding,
  establishTradeRoute,
  getMarketQuotes,
  isCoop,
  getTownEconomy,
  getTownEconomySummary,
  getTradeRoutes,
  setProvinceEdict,
  setTownTax,
  setTradeDiplomacy,
  setTradeRouteEscort,
  startSlotBuild,
  slotBuildPreview,
  missingText,
  spendWarChest,
  tradeMarketGood,
  WAR_CHEST_ACTIONS,
  WAR_CHEST_IDS,
  warChestPreview,
  type Game,
} from "@/game/engine";
import { caravanMines } from "@/game/ties";
import { CaravanPanel } from "@/components/CaravanPanel";
import { DiplomacyPanel } from "@/components/DiplomacyPanel";
import { RealmOverview } from "@/components/RealmOverview";
import type { SoundKind } from "@/game/sound";

interface RealmModalProps {
  state: Game;
  onClose: () => void;
  onOpenWorld: () => void;
  onFocusTile: (x: number, y: number) => void;
  onReplaceGame: (game: Game) => void;
  sfx: (kind: SoundKind) => void;
}

export const RealmModal = memo(function RealmModal({
  state,
  onClose,
  onOpenWorld,
  onFocusTile,
  onReplaceGame,
  sfx,
}: RealmModalProps) {
  const [ecoTab, setEcoTab] = useState<"overview" | "fortress" | "edicts" | "trade" | "market" | "warchest" | "diplomacy">("overview");
  const [ecoTownId, setEcoTownId] = useState<number | null>(null);
  const [ecoPickSlot, setEcoPickSlot] = useState<number | null>(null);
  const [routeTargetTownId, setRouteTargetTownId] = useState<number | null>(null);

          const myTowns = state.towns.filter((t) => t.owner === state.turn);
          const activeTown = myTowns.find((t) => t.id === ecoTownId) ?? myTowns[0] ?? null;
          const eco = activeTown ? getTownEconomy(state, activeTown.id) : null;
          const sum = activeTown ? getTownEconomySummary(state, activeTown.id) : null;
          const routes = getTradeRoutes(state, state.turn);
          const res = state.players[state.turn].resources;
          const quotes = getMarketQuotes(state, state.turn, activeTown?.id);
          const candidateTargets = activeTown
            ? state.towns.filter((t) => t.id !== activeTown.id && (t.owner === state.turn || (isCoop(state) && t.owner === (state.turn === 0 ? 1 : 0)) || t.owner !== state.turn))
            : [];
          const pickedTarget = candidateTargets.find((t) => t.id === routeTargetTownId) ?? candidateTargets[0] ?? null;
          const routeTry = ecoTab === "market" && activeTown && pickedTarget ? establishTradeRoute(state, activeTown.id, pickedTarget.id, 1) : null;
          const routeOk = !!routeTry && (routeTry.tradeRoutes?.length ?? 0) > (state.tradeRoutes?.length ?? 0);
          const orderPct = sum ? Math.max(0, Math.min(100, ((sum.order + 100) / 200) * 100)) : 50;
          const orderColor = !sum
            ? "#d4a24c"
            : sum.orderBand === "stable"
            ? "#22c55e"
            : sum.orderBand === "neutral"
            ? "#d4a24c"
            : sum.orderBand === "unrest"
            ? "#f97316"
            : "#ef4444";
          const GOOD_LABEL: Record<MarketGood, string> = {
            wood: "Holz",
            ore: "Erz",
            crystal: "Kristall",
            gems: "Edelsteine",
          };
          return (
            <div role="dialog" aria-modal="true" className="fixed inset-0 z-40 flex items-center justify-center bg-black/85 p-3" onClick={() => { onClose(); setEcoPickSlot(null); }}>
              <div
                className="max-h-[90vh] w-full max-w-5xl overflow-y-auto frame p-4"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gold-dim/40 pb-2.5">
                  <div>
                    <h2 className="font-display text-lg text-gold">Reichsverwaltung &amp; Kontor-Handel</h2>
                    <p className="text-xs text-muted">
                      Einnahmen und Ausgaben, 6 Bauplätze je Festung (Stufe 1 bis 3), Provinz-Edikte, Steuern, Karawanenrouten und Regionalmarkt
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      data-testid="realm-tab-overview"
                      className={`btn btn-tiny ${ecoTab === "overview" ? "btn-primary" : ""}`}
                      onClick={() => { setEcoTab("overview"); }}
                    >
                      Übersicht
                    </button>
                    <button
                      className={`btn btn-tiny ${ecoTab === "fortress" ? "btn-primary" : ""}`}
                      onClick={() => { setEcoTab("fortress"); }}
                    >
                      Festung &amp; Provinz
                    </button>
                    <button
                      data-testid="realm-tab-market"
                      className={`btn btn-tiny ${ecoTab === "market" ? "btn-primary" : ""}`}
                      onClick={() => { setEcoTab("market"); }}
                    >
                      Handel &amp; Markt ({routes.length + caravanMines(state, state.turn).length})
                    </button>
                    <button
                      data-testid="realm-tab-diplomacy"
                      className={`btn btn-tiny ${ecoTab === "diplomacy" ? "btn-primary" : ""}`}
                      onClick={() => { setEcoTab("diplomacy"); }}
                    >
                      Diplomatie
                    </button>
                    <button
                      className={`btn btn-tiny ${ecoTab === "warchest" ? "btn-primary" : ""}`}
                      onClick={() => { setEcoTab("warchest"); }}
                    >
                      Kriegskasse ({state.players[state.turn].resources.gold} Gold)
                    </button>
                    <button className="btn btn-tiny" data-testid="realm-world" onClick={() => { setEcoPickSlot(null); onOpenWorld(); }}>
                      Weltlage und Ruf [D]
                    </button>
                    <button className="btn btn-tiny" onClick={() => { onClose(); setEcoPickSlot(null); }}>
                      Schließen [W]
                    </button>
                  </div>
                </div>

                {ecoTab !== "overview" && ecoTab !== "diplomacy" && myTowns.length > 1 && (
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {myTowns.map((t) => (
                      <button
                        key={t.id}
                        className={`btn btn-tiny ${activeTown?.id === t.id ? "btn-primary" : ""}`}
                        onClick={() => { setEcoTownId(t.id); setEcoPickSlot(null); }}
                      >
                        {t.name}
                      </button>
                    ))}
                  </div>
                )}

                {ecoTab === "overview" ? <RealmOverview state={state} /> : ecoTab === "diplomacy" ? <DiplomacyPanel state={state} act={(next) => { sfx("gold"); onReplaceGame(next); }} /> : ecoTab === "warchest" ? (
                  <div className="mt-3 flex flex-col gap-3">
                    <div className="km-eco-panel flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div>
                        <strong className="text-gold">Kriegskasse &amp; Spätspiel-Offensive</strong>
                        <p className="text-[12px] text-muted">
                          Große Ausgaben für volle Schatzkammern. Der Preis steigt mit jeder Nutzung.
                        </p>
                      </div>
                      <span className="font-display text-sm text-gold">
                        Schatzkammer: {state.players[state.turn].resources.gold} Gold
                      </span>
                    </div>
                    <div className="grid grid-cols-1 gap-2.5 md:grid-cols-3">
                      {WAR_CHEST_IDS.map((wid) => {
                        const def = WAR_CHEST_ACTIONS[wid];
                        const pv = warChestPreview(state, wid);
                        return (
                          <div key={wid} className="km-eco-slot flex flex-col justify-between gap-2 p-3">
                            <div>
                              <div className="flex items-center justify-between gap-1">
                                <strong className="font-display text-sm text-parchment">{def.title}</strong>
                                <span className="text-[12px] text-muted">{pv.uses}/{pv.maxUses}</span>
                              </div>
                              <p className="mt-1 text-xs text-muted">{def.desc}</p>
                              <div className="mt-2 flex flex-wrap gap-1 text-[12px]">
                                <span className="rounded bg-black/50 px-1.5 py-0.5 font-semibold text-gold">
                                  Kosten: {pv.goldCost} Gold
                                </span>
                                {pv.armyCountDelta > 0 && (
                                  <span className="rounded bg-black/50 px-1.5 py-0.5 text-emerald-300">
                                    +{pv.armyCountDelta} Truppen
                                  </span>
                                )}
                                {pv.attackDelta > 0 && (
                                  <span className="rounded bg-black/50 px-1.5 py-0.5 text-emerald-300">
                                    +{pv.attackDelta} Ang / +{pv.defenseDelta} Vert
                                  </span>
                                )}
                                {pv.calderArmyDelta < 0 && (
                                  <span className="rounded bg-black/50 px-1.5 py-0.5 text-amber-300">
                                    Calder {pv.calderArmyDelta} Truppen
                                  </span>
                                )}
                              </div>
                            </div>
                            <button
                              className={`btn km-why btn-tiny w-full ${pv.allowed ? "btn-primary" : ""}`}
                              disabled={!pv.allowed}
                              onClick={() => {
                                sfx("gold");
                                onReplaceGame(spendWarChest(state, wid));
                              }}
                            >
                              {pv.allowed ? `Freigeben (−${pv.goldCost} Gold)` : ((pv.uses < pv.maxUses && missingText(res, { gold: pv.goldCost })) || pv.reasonDe || "Nicht verfügbar")}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ) : !activeTown || !eco || !sum ? (
                  <div className="p-4 text-sm text-muted">Du kontrollierst derzeit keine Festung.</div>
                ) : ecoTab === "fortress" ? (
                  <div className="mt-3 flex flex-col gap-3">
                    <div className="km-eco-panel">
                      <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                        <div className="font-semibold">
                          Provinz-Ordnung ({activeTown.name}):{" "}
                          <span style={{ color: orderColor }}>{sum.order > 0 ? `+${sum.order}` : sum.order}</span>{" "}
                          <span className="text-muted">
                            ({sum.dailyOrderDelta >= 0 ? `+${sum.dailyOrderDelta}` : sum.dailyOrderDelta}/Tag · Wachstum {sum.growthPct >= 0 ? `+${sum.growthPct}%` : `${sum.growthPct}%`})
                          </span>
                        </div>
                        <div className="flex flex-wrap gap-3">
                          <span>Steuerfaktor: <strong>{Math.round(sum.taxGoldMul * 100)}%</strong></span>
                          <span>Unterhalt: <strong>−{sum.upkeepGoldPerDay} Gold/Tag</strong></span>
                          {sum.order <= -65 && (
                            <span className="font-semibold text-red-400">Rebellen ab {REBEL_ORDER_THRESHOLD}</span>
                          )}
                          {sum.bankruptPaused && (
                            <span className="font-semibold text-amber-400">Unterhalt pausiert (Goldmangel)</span>
                          )}
                        </div>
                      </div>
                      <div className="mb-2.5 h-2.5 w-full overflow-hidden rounded bg-white/10">
                        <div style={{ width: `${orderPct}%`, height: "100%", background: orderColor, transition: "width 240ms ease" }} />
                      </div>
                      <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
                        {TAX_LEVEL_IDS.map((tid) => {
                          const td = TAX_TIERS[tid];
                          const active = sum.tax === tid;
                          return (
                            <button
                              key={tid}
                              className={`btn btn-tiny flex flex-col items-start text-left ${active ? "btn-primary" : ""}`}
                              style={{ padding: "6px 8px", height: "auto" }}
                              onClick={() => {
                                onReplaceGame(setTownTax(state, activeTown.id, tid));
                              }}
                            >
                              <span className="font-semibold">Steuer: {td.name}</span>
                              <span className="text-[12px] opacity-80">{td.blurb}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="km-eco-panel">
                      <div className="mb-1.5 flex items-center justify-between text-xs">
                        <strong className="text-gold">Provinz-Edikt</strong>
                        <span className="text-muted">
                          {sum.edictCooldownDaysLeft > 0
                            ? `Wechsel gesperrt, noch ${sum.edictCooldownDaysLeft} Tag(e)`
                            : "Sofort wechselbar, danach 3 Tage gesperrt"}
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3 lg:grid-cols-6">
                        {EDICT_IDS.map((eid) => {
                          const ed = PROVINCE_EDICTS[eid];
                          const active = sum.edict === eid;
                          const locked = !active && sum.edictCooldownDaysLeft > 0;
                          return (
                            <button
                              key={eid}
                              disabled={locked}
                              className={`btn btn-tiny flex flex-col items-start text-left ${active ? "btn-primary" : ""}`}
                              style={{ padding: "6px 8px", height: "auto", opacity: locked ? 0.5 : 1 }}
                              onClick={() => {
                                onReplaceGame(setProvinceEdict(state, activeTown.id, eid));
                              }}
                            >
                              <span className="font-semibold">{ed.name}</span>
                              <span className="text-[12px] opacity-80">{ed.blurb}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <div className="mb-1.5 text-xs font-semibold text-gold">
                        6 Bauplätze ({activeTown.name}) — immer nur ein Ausbau gleichzeitig
                      </div>
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                        {FORTRESS_SLOTS.map((meta) => {
                          const slot = eco.slots[meta.index];
                          const chainDef = slot ? BUILDING_CHAINS[slot.chain] : null;
                          const curTierDef = slot && chainDef && slot.tier >= 1 ? chainDef.tiers[slot.tier as BuildingTier] : null;
                          const nextTier = slot && slot.tier < 3 ? ((slot.tier + 1) as BuildingTier) : null;
                          const nextTierDef = slot && chainDef && nextTier ? chainDef.tiers[nextTier] : null;
                          const isPicking = ecoPickSlot === meta.index;
                          return (
                            <div key={meta.index} className="km-eco-slot">
                              <div className="flex items-center justify-between gap-2 text-xs">
                                <strong>Bauplatz {meta.index + 1}: {meta.name}</strong>
                                {slot && slot.tier >= 1 && (
                                  <span className="font-semibold text-gold">Stufe {slot.tier} · −{curTierDef?.upkeepGold ?? 0} Gold/Tag</span>
                                )}
                              </div>
                              {!slot ? (
                                <>
                                  <div className="my-1.5 text-[12px] text-muted">{meta.hint}</div>
                                  {!isPicking ? (
                                    <button
                                      className="btn btn-tiny btn-primary w-full"
                                      disabled={sum.activeBuildSlot !== null}
                                      onClick={() => { setEcoPickSlot(meta.index); }}
                                    >
                                      {sum.activeBuildSlot !== null ? "Ausbau läuft bereits" : "+ Gebäude errichten"}
                                    </button>
                                  ) : (
                                    <div className="flex flex-col gap-1">
                                      {CHAIN_IDS.map((cid) => {
                                        const cDef = BUILDING_CHAINS[cid];
                                        const t1 = cDef.tiers[1];
                                        const pv = slotBuildPreview(state, activeTown.id, meta.index, cid);
                                        const costStr = Object.entries(t1.cost)
                                          .filter(([, v]) => (v ?? 0) > 0)
                                          .map(([k, v]) => `${v} ${RES_LABEL[k as keyof typeof RES_LABEL]}`)
                                          .join(" · ");
                                        return (
                                          <button
                                            key={cid}
                                            data-testid={"chain-" + cid}
                                            disabled={!pv?.allowed}
                                            className="btn km-why btn-tiny flex flex-col items-start text-left"
                                            style={{ padding: "5px 7px", height: "auto" }}
                                            onClick={() => {
                                              sfx("build");
                                              onReplaceGame(startSlotBuild(state, activeTown.id, meta.index, cid));
                                              setEcoPickSlot(null);
                                            }}
                                          >
                                            <span className="font-semibold text-gold">{cDef.name} → {t1.name}</span>
                                            <span className="text-[12px] opacity-85">{costStr} · {t1.buildDays} {t1.buildDays === 1 ? "Tag" : "Tage"} Bauzeit · −{t1.upkeepGold} Gold/Tag</span>
                                            <span className="text-[12px] opacity-70">{t1.blurb}</span>
                                            {!pv?.allowed && <span className="text-[12px] text-amber-200">{missingText(res, t1.cost) ?? pv?.reasonDe}</span>}
                                          </button>
                                        );
                                      })}
                                      <button className="btn btn-tiny" onClick={() => setEcoPickSlot(null)}>Abbrechen</button>
                                    </div>
                                  )}
                                </>
                              ) : (
                                <>
                                  <div className="mt-1 text-xs font-semibold text-gold">
                                    {curTierDef ? curTierDef.name : `${chainDef?.name} (im Bau)`}
                                  </div>
                                  {curTierDef && <div className="my-1 text-[12px] text-muted">{curTierDef.blurb}</div>}
                                  {slot.building ? (
                                    <div className="mt-2 flex items-center justify-between gap-2 text-[12px]">
                                      <span className="font-semibold text-sky-300">
                                        Ausbau auf Stufe {slot.building.targetTier}: noch {slot.building.daysLeft} Tag(e)
                                      </span>
                                      <button
                                        className="btn btn-tiny"
                                        onClick={() => {
                                          onReplaceGame(cancelSlotBuild(state, activeTown.id, meta.index));
                                        }}
                                      >
                                        Abbrechen
                                      </button>
                                    </div>
                                  ) : (
                                    <div className="mt-2 flex flex-wrap gap-1.5">
                                      {nextTierDef && (
                                        <button
                                          className={`btn km-why btn-tiny flex-1 ${missingText(res, nextTierDef.cost) ? "" : "btn-primary"}`}
                                          disabled={!slotBuildPreview(state, activeTown.id, meta.index, slot.chain as ChainId)?.allowed}
                                          title={nextTierDef.blurb}
                                          onClick={() => {
                                            sfx("build");
                                            onReplaceGame(startSlotBuild(state, activeTown.id, meta.index, slot.chain as ChainId));
                                          }}
                                        >
                                          Stufe {nextTierDef.tier} ({nextTierDef.cost.gold ?? 0} Gold, {nextTierDef.buildDays} {nextTierDef.buildDays === 1 ? "Tag" : "Tage"}){sum.activeBuildSlot === null && missingText(res, nextTierDef.cost) ? " · " + missingText(res, nextTierDef.cost) : ""}
                                        </button>
                                      )}
                                      <button
                                        className="btn btn-tiny text-red-300"
                                        onClick={() => {
                                          onReplaceGame(demolishSlotBuilding(state, activeTown.id, meta.index));
                                        }}
                                      >
                                        Abriss
                                      </button>
                                    </div>
                                  )}
                                </>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="mt-3 flex flex-col gap-3">
                    <CaravanPanel state={state} act={onReplaceGame} show={(x, y) => { onFocusTile(x, y); onClose(); }} />
                    <div className="km-eco-panel">
                      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                        <strong className="text-xs text-gold">
                          Handelsrouten ({routes.length} aktiv · Kapazität {activeTown.name}: {sum.maxTradeRoutes})
                        </strong>
                        <div className="flex flex-wrap gap-1.5">
                          {isCoop(state) && (
                            <button
                              className="btn btn-tiny"
                              onClick={() => { onReplaceGame(setTradeDiplomacy(state, "pact")); }}
                            >
                              Koop-Handelspakt (+20 %)
                            </button>
                          )}
                          <button
                            className="btn btn-tiny"
                            onClick={() => { onReplaceGame(setTradeDiplomacy(state, "embargo")); }}
                          >
                            Embargo
                          </button>
                          <button
                            className="btn btn-tiny"
                            onClick={() => { onReplaceGame(setTradeDiplomacy(state, "lift_embargo")); }}
                          >
                            Embargo aufheben
                          </button>
                        </div>
                      </div>

                      {candidateTargets.length > 0 && (
                        <div className="mb-2.5 flex flex-wrap items-center gap-2 text-xs">
                          <span>Neue Route ab <strong>{activeTown.name}</strong> nach:</span>
                          <select
                            value={pickedTarget?.id ?? ""}
                            onChange={(e) => setRouteTargetTownId(Number(e.target.value))}
                            className="rounded border border-gold/35 bg-[#141016] px-2 py-1 text-xs text-parchment"
                          >
                            {candidateTargets.map((ct) => (
                              <option key={ct.id} value={ct.id}>
                                {ct.name} ({ct.owner === state.turn ? "Eigene Burg" : isCoop(state) ? "Koop-Partner" : ct.owner == null ? "Freie Stadt" : "Fremde Burg"})
                              </option>
                            ))}
                          </select>
                          <button
                            className="btn btn-tiny btn-primary"
                            disabled={!routeOk}
                            onClick={() => { if (routeTry) onReplaceGame(routeTry); }}
                          >
                            + Route eröffnen
                          </button>
                          {!routeOk && <span className="text-[12px] text-amber-200">{routeTry?.note}</span>}
                        </div>
                      )}

                      {routes.length === 0 ? (
                        <div className="text-xs text-muted">Noch keine aktiven Handelsrouten. Eröffne eine Verbindung zu einer anderen Burg.</div>
                      ) : (
                        <div className="flex flex-col gap-1.5">
                          {routes.map((r) => {
                            const fromT = state.towns.find((t) => t.id === r.fromTownId);
                            const toT = state.towns.find((t) => t.id === r.toTownId);
                            const riskColor = r.raidedDaysLeft > 0 ? "#ef4444" : r.threatScore >= 60 ? "#f97316" : r.threatScore >= 30 ? "#eab308" : "#22c55e";
                            return (
                              <div key={r.id} className="km-eco-slot flex flex-wrap items-center justify-between gap-2">
                                <div>
                                  <div className="text-xs font-semibold">
                                    {fromT?.name ?? `#${r.fromTownId}`} ⇄ {toT?.name ?? `#${r.toTownId}`}{" "}
                                    <span className="text-gold">+{r.baseGoldPerDay} Gold/Tag</span>
                                  </div>
                                  <div className="text-[12px]" style={{ color: riskColor }}>
                                    {r.raidedDaysLeft > 0
                                      ? `Überfallen (noch ${r.raidedDaysLeft} Tag(e) gestört)`
                                      : `Bedrohung: ${Math.round(r.threatScore)} % · Eskorte Stufe ${r.escortLevel} (−${MARKET_ESCORT_COSTS[r.escortLevel]}Gold/Tag)`}
                                  </div>
                                </div>
                                <div className="flex items-center gap-1">
                                  {([0, 1, 2] as const).map((lv) => (
                                    <button
                                      key={lv}
                                      className={`btn btn-tiny ${r.escortLevel === lv ? "btn-primary" : ""}`}
                                      onClick={() => { onReplaceGame(setTradeRouteEscort(state, r.id, lv)); }}
                                    >
                                      Eskorte {lv}
                                    </button>
                                  ))}
                                  <button
                                    className="btn btn-tiny text-red-300"
                                    onClick={() => { onReplaceGame(cancelTradeRoute(state, r.id)); }}
                                  >
                                    ✕
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    <div className="km-eco-panel">
                      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                        <strong className="text-xs text-gold">Regionalmarkt</strong>
                        <span className="text-[12px] text-muted">Tageslimit: 10 Einheiten pro Gut · Ein Depot senkt die Preisspanne</span>
                      </div>
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
                        {MARKET_GOODS.map((good) => {
                          const q = quotes[good];
                          const trendIcon = q.trend === "up" ? "↗" : q.trend === "down" ? "↘" : "→";
                          const trendColor = q.trend === "up" ? "#f97316" : q.trend === "down" ? "#22c55e" : "#cbd5e1";
                          const stock = state.players[state.turn].resources[good];
                          return (
                            <div key={good} className="km-eco-slot">
                              <div className="flex items-center justify-between text-xs">
                                <strong>{GOOD_LABEL[good]}</strong>
                                <span className="font-semibold" style={{ color: trendColor }}>
                                  {trendIcon} {Math.round(q.priceIndex * 100)}%
                                </span>
                              </div>
                              <div className="my-1 text-[12px] text-muted">
                                Bestand: <strong className="text-parchment">{stock}</strong> · Limit: <strong>{q.dailyRemaining}/{q.dailyCap}</strong>
                              </div>
                              <div className="mb-2 text-[12px]">
                                Kauf: <strong className="text-gold">{q.buyPrice} Gold</strong> · Verkauf: <strong className="text-emerald-300">{q.sellPrice} Gold</strong> ({q.spreadPct}%)
                              </div>
                              {(q.dailyRemaining < 1 || res.gold < q.buyPrice) && (
                                <div className="mb-1 text-[12px] text-amber-200">{q.dailyRemaining < 1 ? "Tageslimit erreicht" : missingText(res, { gold: q.buyPrice })}</div>
                              )}
                              <div className="grid grid-cols-2 gap-1">
                                <button
                                  className="btn btn-tiny btn-primary"
                                  disabled={q.dailyRemaining < 1 || state.players[state.turn].resources.gold < q.buyPrice}
                                  onClick={() => { onReplaceGame(tradeMarketGood(state, good, "buy", 1, activeTown.id)); }}
                                >
                                  +1 Kaufen
                                </button>
                                <button
                                  className="btn btn-tiny"
                                  disabled={q.dailyRemaining < 1 || stock < 1}
                                  onClick={() => { onReplaceGame(tradeMarketGood(state, good, "sell", 1, activeTown.id)); }}
                                >
                                  −1 Verk.
                                </button>
                                <button
                                  className="btn btn-tiny"
                                  disabled={q.dailyRemaining < 5 || state.players[state.turn].resources.gold < q.buyPrice * 5}
                                  onClick={() => { onReplaceGame(tradeMarketGood(state, good, "buy", 5, activeTown.id)); }}
                                >
                                  +5 Kaufen
                                </button>
                                <button
                                  className="btn btn-tiny"
                                  disabled={q.dailyRemaining < 5 || stock < 5}
                                  onClick={() => { onReplaceGame(tradeMarketGood(state, good, "sell", 5, activeTown.id)); }}
                                >
                                  −5 Verk.
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
});
