import { memo, useState } from "react";
import { unitLabel, VETERAN_RANKS, type UnitId } from "@/game/content";
import { power, type Game } from "@/game/engine";
import { handBlock, neighbours, sendBlock } from "@/game/marshal";
import { canSplitUp } from "@/game/parties";
import { MAX_TROOPS, mergedTroop, mergeTargets, minPart, splitBlock, troopRank } from "@/game/troops";

export interface ArmyPanelProps {
  state: Game;
  unitSpriteSrc: (id: UnitId) => string;
  onSplit: (at: number, n: number) => void;
  onMerge: (from: number, into: number) => void;
  onSend: (at: number, n: number) => void;
  onHand: (pid: number, at: number, n: number) => void;
}

/** Das Heer als Liste: Trupp wählen, teilen, gleiche zusammenlegen. */
export const ArmyPanel = memo(function ArmyPanel({ state, unitSpriteSrc, onSplit, onMerge, onSend, onHand }: ArmyPanelProps) {
  const army = state.players[state.turn].hero.army;
  const [picked, setPicked] = useState(0);
  const [wish, setWish] = useState<number | null>(null);
  const [away, setAway] = useState<number | null>(null);
  const at = Math.min(picked, army.length - 1);
  const troop = army[at];
  if (!troop) return <p className="p-4 text-sm text-muted">Dein Held führt gerade keine Truppen.</p>;

  const blocked = splitBlock(state, at);
  const least = minPart(state, at);
  const most = troop.count - least;
  const n = Math.max(least, Math.min(most, wish ?? Math.floor(troop.count / 2)));
  const targets = mergeTargets(state, at);
  const choose = (i: number) => { setPicked(i); setWish(null); setAway(null); };
  const name = (i: number) => unitLabel(army[i].unitId, army[i].upgraded, army[i].branch);
  const step = (by: number) => setWish(Math.max(least, Math.min(most, n + by)));

  const hero = state.players[state.turn].hero;
  // Beim Helden bleibt mindestens ein Krieger.
  const spare = Math.min(troop.count, army.reduce((sum, s) => sum + s.count, 0) - (hero.troop ? 0 : 1));
  const leaving = Math.max(1, Math.min(spare, away ?? spare));
  const near = neighbours(state);
  const sendOff = sendBlock(state, at, leaving);

  return (
    <div data-testid="hero-panel-army" className="mt-2.5 grid min-h-0 flex-1 content-start gap-3 overflow-y-auto sm:grid-cols-[1fr_1.1fr]">
      <section>
        <p className="mb-1.5 text-[13px] text-muted">
          {army.length} {army.length === 1 ? "Trupp" : "Trupps"}, Macht {power(army)}. Teilen geht bis {MAX_TROOPS} Trupps.
        </p>
        <ul className="space-y-1.5">
          {army.map((s, i) => (
            <li key={i}>
              <button
                type="button"
                data-testid={`army-troop-${i}`}
                aria-pressed={i === at}
                onClick={() => choose(i)}
                className={
                  "flex min-h-11 w-full items-center gap-2.5 rounded-sm border px-2.5 py-1.5 text-left transition " +
                  (i === at ? "border-gold bg-gold/15" : "border-white/10 bg-black/40 hover:border-gold/50")
                }
              >
                <img src={unitSpriteSrc(s.unitId)} alt="" className="h-11 w-10 object-contain" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-bold text-parchment">{name(i)}</span>
                  <span className="block text-[12px] text-muted">
                    Rang {troopRank(s)} ({VETERAN_RANKS[troopRank(s)].title}){s.vet ? ` · Drill ${s.vet}` : ""}
                  </span>
                </span>
                <strong className="text-lg tabular-nums text-gold">{s.count}</strong>
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section className="space-y-3">
        <div className="rounded-sm border border-gold/25 bg-black/35 p-3">
          <h3 className="font-serif text-sm font-bold text-gold">{troop.count} {name(at)} teilen</h3>
          {blocked ? (
            <p data-testid="army-split-blocked" className="mt-1.5 text-[13px] text-amber-200">{blocked}</p>
          ) : (
            <>
              <div className="mt-2 flex items-center justify-between text-center tabular-nums">
                <span className="flex-1"><strong className="block text-xl text-parchment">{troop.count - n}</strong><span className="text-[12px] text-muted">bleiben</span></span>
                <span aria-hidden className="text-gold/60">|</span>
                <span className="flex-1"><strong className="block text-xl text-parchment">{n}</strong><span className="text-[12px] text-muted">neuer Trupp</span></span>
              </div>
              <div className="mt-2 flex items-center gap-2">
                <button type="button" aria-label="Einen weniger abteilen" disabled={n <= least} onClick={() => step(-1)} className="km-medieval-btn h-11 w-11 shrink-0 text-lg text-amber-100 disabled:opacity-40">−</button>
                <input
                  type="range"
                  data-testid="army-split-range"
                  aria-label="Größe des neuen Trupps"
                  min={least}
                  max={most}
                  value={n}
                  onChange={(e) => setWish(Number(e.target.value))}
                  className="h-11 min-w-0 flex-1 accent-amber-400"
                />
                <button type="button" aria-label="Einen mehr abteilen" disabled={n >= most} onClick={() => step(1)} className="km-medieval-btn h-11 w-11 shrink-0 text-lg text-amber-100 disabled:opacity-40">+</button>
              </div>
              <button type="button" data-testid="army-split" onClick={() => { onSplit(at, n); setWish(null); }} className="km-medieval-btn km-red mt-2 min-h-11 w-full px-3 text-sm font-semibold text-amber-50">
                In {troop.count - n} und {n} teilen
              </button>
              <p className="mt-1.5 text-[12px] text-muted">Jeder Teil braucht mindestens {least}. Erfahrung und Ausbildung behalten beide. Neue Rekruten füllen zuerst den kleinsten Trupp.</p>
            </>
          )}
        </div>

        {canSplitUp(state) && spare > 0 && (
          <div className="rounded-sm border border-gold/25 bg-black/35 p-3">
            <h3 className="font-serif text-sm font-bold text-gold">Losschicken{near.length ? " oder übergeben" : ""}</h3>
            {spare > 1 && (
              <label className="mt-1 flex items-center gap-3 text-[13px] text-parchment">
                <input type="range" data-testid="army-send-range" aria-label="Wie viele Krieger gehen" min={1} max={spare} value={leaving} onChange={(e) => setAway(Number(e.target.value))} className="h-11 min-w-0 flex-1 accent-amber-400" />
                <strong className="w-10 text-right text-xl tabular-nums">{leaving}</strong>
              </label>
            )}
            <div className="mt-1 space-y-1.5">
              {near.map((h) => {
                const stop = handBlock(state, h.pid ?? 0, at, leaving);
                return (
                  <button key={h.pid ?? 0} type="button" data-testid={`army-hand-${h.pid ?? 0}`} disabled={stop != null} title={stop ?? undefined} onClick={() => { onHand(h.pid ?? 0, at, leaving); setAway(null); }} className="km-medieval-btn min-h-11 w-full px-3 py-1.5 text-[13px] text-amber-100 disabled:opacity-50">
                    {stop ?? `${leaving} an ${h.name} übergeben`}
                    {!stop && h.mp > hero.mp ? <span className="block text-[12px] text-amber-300">{h.name} kann danach heute noch {hero.mp} weit</span> : null}
                  </button>
                );
              })}
              {!hero.troop || army.length > 1 || leaving < troop.count ? (
                <button type="button" data-testid="army-send" disabled={sendOff != null} onClick={() => { onSend(at, leaving); setAway(null); }} className="km-medieval-btn km-red min-h-11 w-full px-3 text-sm font-semibold text-amber-50 disabled:opacity-50">
                  {sendOff ?? `${leaving} ohne Held losschicken`}
                </button>
              ) : null}
            </div>
            <p className="mt-1.5 text-[12px] text-muted">Ein Trupp ohne Held marschiert, kämpft und hält Minen und Städte. Zaubern, Orte betreten und Ausrüstung tragen kann nur ein Held.</p>
          </div>
        )}

        {targets.length > 0 && (
          <div className="rounded-sm border border-gold/25 bg-black/35 p-3">
            <h3 className="font-serif text-sm font-bold text-gold">Zusammenlegen</h3>
            <div className="mt-2 space-y-1.5">
              {targets.map((into) => {
                const both = mergedTroop(army[into], troop);
                const lower = troopRank(both) < Math.max(troopRank(army[into]), troopRank(troop));
                return (
                  <button
                    key={into}
                    type="button"
                    data-testid={`army-merge-${into}`}
                    onClick={() => { onMerge(at, into); choose(into > at ? into - 1 : into); }}
                    className="km-medieval-btn min-h-11 w-full px-3 py-1.5 text-[13px] text-amber-100"
                  >
                    Mit den {army[into].count} zu {both.count} zusammenlegen
                    {lower ? <span className="block text-[12px] text-amber-300">Der Rang sinkt auf {troopRank(both)}, die Erfahrung verteilt sich</span> : null}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </section>
    </div>
  );
});
