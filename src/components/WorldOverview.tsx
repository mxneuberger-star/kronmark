import { useEffect, useRef, type MouseEvent } from "react";
import { PartyFace } from "@/components/PartyBar";
import { paintWorld } from "@/components/OverworldMinimap";
import type { UnitId } from "@/game/content";
import { SIDE_COLORS, sideOf } from "@/game/draw";
import { explored, type Game } from "@/game/engine";
import { partyRole, partyTown } from "@/game/marshal";
import { rosterOf } from "@/game/parties";
import { isWorld, WORLD_GOAL } from "@/game/worldMap";

const OVERVIEW_PX = 640;

/** Große Karte mit allen Städten beim Namen und allen eigenen Heeren. Ein Klick führt dorthin. */
export function WorldOverview({ state, unitSpriteSrc, onClose, onShow, onSelect }: { state: Game; unitSpriteSrc: (id: UnitId) => string; onClose: () => void; onShow: (x: number, y: number) => void; onSelect: (pid: number) => void }) {
  const ref = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    const ctx = ref.current?.getContext("2d");
    if (ctx) paintWorld(ctx, state, OVERVIEW_PX);
  }, [state]);
  const now = state.players[state.turn].hero;
  const all = rosterOf(state.players[state.turn]);
  const at = (o: { x: number; y: number }) => ({ left: `${(o.x / state.w) * 100}%`, top: `${(o.y / state.h) * 100}%` });
  const owner = (t: Game["towns"][number]) => (sideOf(t) < 0 ? "frei" : sideOf(t) === 2 ? "von Calder besetzt" : t.owner === state.turn ? "gehört dir" : `gehört ${state.players[sideOf(t)].name}`);
  const own = state.towns.filter((t) => t.owner === state.turn && !t.lordHold).length;
  const click = (e: MouseEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const tile = (p: number, len: number, n: number) => Math.max(0, Math.min(n - 1, Math.floor((p / len) * n)));
    onShow(tile(e.clientX - r.left, r.width, state.w), tile(e.clientY - r.top, r.height, state.h));
  };
  return (
    <div role="dialog" aria-modal="true" aria-label="Übersicht" data-testid="world-overview" className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-2 sm:p-4" onClick={onClose}>
      <div className="km-stone-panel flex max-h-full w-full max-w-[1080px] flex-col overflow-y-auto p-3 text-parchment sm:p-4" onClick={(e) => e.stopPropagation()}>
        <header className="mb-2 flex items-center justify-between gap-3">
          <h2 className="font-serif text-lg font-bold text-gold">Übersicht</h2>
          <p className="text-[13px] text-parchment/80">{isWorld(state) ? `${own} von ${WORLD_GOAL} Städten, die du zum Sieg brauchst` : `Tag ${state.day}`}</p>
          <button type="button" data-testid="overview-close" onClick={onClose} className="km-medieval-btn min-h-9 px-3 text-sm text-amber-100">Schließen</button>
        </header>
        <div className="grid gap-3 md:grid-cols-[auto_minmax(0,1fr)]">
          <div className="relative mx-auto aspect-square w-[min(calc(100vh-110px),calc(100vw-48px),640px)]">
            <canvas ref={ref} width={OVERVIEW_PX} height={OVERVIEW_PX} onClick={click} title="Klicken, um dorthin zu schauen" className="block size-full cursor-pointer rounded-sm border border-gold/40" />
            {state.towns.map((t) => {
              // Rücken zwei Namen zusammen, steht einer über seiner Stadt.
              const above = t.y > state.h * 0.9 || state.towns.some((o) => o.id < t.id && Math.abs(o.x - t.x) < state.w * 0.25 && Math.abs(o.y - t.y) < state.h * 0.08);
              return (
                <span
                  key={t.id}
                  data-testid={`overview-town-${t.id}`}
                  style={{ ...at(t), transform: `translate(${t.x < state.w * 0.2 ? "-12px" : t.x > state.w * 0.8 ? "calc(-100% + 12px)" : "-50%"}, ${above ? "calc(-100% - 7px)" : "7px"})`, borderColor: SIDE_COLORS[sideOf(t)] ?? "#cbb98c" }}
                  className="pointer-events-none absolute z-10 whitespace-nowrap rounded-sm border-b-2 bg-[#120c0e]/90 px-1 font-serif text-[12px] font-semibold text-parchment sm:text-[13px]"
                >
                  {t.name}
                </span>
              );
            })}
            {all.filter((h) => !partyTown(state, h)).map((h) => (
              <button
                key={h.pid ?? 0}
                type="button"
                title={h.name}
                onClick={() => onSelect(h.pid ?? 0)}
                style={at(h)}
                className={"absolute flex size-7 min-h-0! min-w-0! -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 bg-[#120c0e]/90 " + (h === now ? "border-amber-300" : "border-[#e8863c]")}
              >
                <PartyFace hero={h} size={22} unitSpriteSrc={unitSpriteSrc} />
              </button>
            ))}
          </div>
          <div className="grid min-w-0 content-start gap-3 sm:grid-cols-2 md:grid-cols-1">
            <section>
              <h3 className="mb-1 font-serif text-sm font-bold text-gold">Deine Heere</h3>
              <ul className="space-y-1">
                {all.map((h) => (
                  <li key={h.pid ?? 0}>
                    <button type="button" data-testid={`overview-party-${h.pid ?? 0}`} onClick={() => onSelect(h.pid ?? 0)} className={"flex min-h-11 w-full items-center gap-2 rounded-sm border px-2 py-1 text-left " + (h === now ? "border-amber-300 bg-gold/15" : "border-white/10 bg-black/40 hover:border-gold/50")}>
                      <PartyFace hero={h} size={32} unitSpriteSrc={unitSpriteSrc} />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-semibold">{h.name}</span>
                        <span className="block truncate text-[12px] text-parchment/75">{partyRole(h)}{partyTown(state, h) ? `, in ${partyTown(state, h)!.name}` : ""}</span>
                      </span>
                      <span className="text-right text-[12px] tabular-nums text-amber-200">{h.army.reduce((n, s) => n + s.count, 0)} Krieger<br />{h.mp} Marsch</span>
                    </button>
                  </li>
                ))}
              </ul>
            </section>
            <section>
              <h3 className="mb-1 font-serif text-sm font-bold text-gold">Städte</h3>
              <ul className="space-y-1">
                {[...state.towns].sort((a, b) => Number(b.owner === state.turn) - Number(a.owner === state.turn) || a.id - b.id).map((t) => {
                  const men = (t.garrison ?? []).reduce((n, s) => n + s.count, 0);
                  return (
                    <li key={t.id}>
                      <button type="button" onClick={() => onShow(t.x, t.y)} className="flex min-h-9 w-full items-center gap-2 rounded-sm border border-white/10 bg-black/40 px-2 py-1 text-left text-[13px] hover:border-gold/50">
                        <i aria-hidden className="h-4 w-1.5 shrink-0" style={{ background: SIDE_COLORS[sideOf(t)] ?? "#cbb98c" }} />
                        <span className="min-w-0 flex-1 truncate font-semibold">{t.name}</span>
                        <span className="text-[12px] text-parchment/75">{t.owner === state.turn && !t.lordHold ? (men ? `${men} in der Wache` : "ohne Wache") : explored(state, t.x, t.y) ? owner(t) : "unerforscht"}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
