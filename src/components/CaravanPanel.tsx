import { RES_LABEL } from "@/game/content";
import { caravanChoices, caravanFull } from "@/game/diplomacy";
import { evaluateSupplyRouteStatus, sendCaravan, type Game } from "@/game/engine";
import { supplyNote } from "@/game/supplyArt";
import { CARAVAN_ORDER, caravanMines, MAX_CARAVANS, wishOf } from "@/game/ties";

/** Jede eigene Mine und wohin ihr Wagen fährt. */
export function CaravanPanel({ state, act, show }: { state: Game; act: (g: Game) => void; show: (x: number, y: number) => void }) {
  const mines = state.mines.filter((m) => m.owner === state.turn && !m.lordHold);
  return (
    <div className="km-eco-panel" data-testid="caravans">
      <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
        <strong className="text-xs text-gold">Karawanen ab deinen Minen</strong>
        <span className="text-[12px] text-muted">{caravanMines(state, state.turn).length} von höchstens {MAX_CARAVANS} Wagen umgeleitet</span>
      </div>
      <p className="mb-2 text-[12px] text-muted">
        Vertragspartner zahlen mehr als der Markt. In einer eigenen Stadt zählt deren Ausbau, und sie gewinnt +{CARAVAN_ORDER} Ordnung am Tag. Gold geht nur in eigene Städte. Weite Wege sind leichter zu überfallen.
      </p>
      {mines.length === 0 ? <p className="text-[12px] text-muted">Du hältst noch keine Mine.</p> : (
        <ul className="grid gap-1.5 md:grid-cols-2">
          {mines.map((m) => {
            const list = caravanChoices(state, m), home = list.find((c) => c.own);
            const route = state.supplyRoutes?.find((r) => r.owner === state.turn && r.mineX === m.x && r.mineY === m.y);
            const rep = route && evaluateSupplyRouteStatus(state, route.id);
            const note = rep ? supplyNote(rep) : "";
            const full = caravanFull(state, m);
            return (
              <li key={`${m.x},${m.y}`} className="km-eco-slot flex min-w-0 flex-wrap items-center justify-between gap-2 text-[12px]">
                <span><strong className="text-parchment">{RES_LABEL[m.resource]}</strong> <button className="btn btn-tiny" onClick={() => show(m.x, m.y)}>Zeigen</button>{note && <span className="block text-amber-200">{note}</span>}</span>
                <select
                  aria-label={`Ziel der Karawane mit ${RES_LABEL[m.resource]} bei ${m.x}, ${m.y}`}
                  data-testid={`caravan-${m.x}-${m.y}`}
                  className="w-full min-w-0 rounded border sm:w-auto border-gold/35 bg-[#141016] px-2 py-1 text-xs text-parchment"
                  value={m.caravanTo ?? home?.town.id ?? ""}
                  disabled={list.length < 2 || full}
                  onChange={(e) => { const id = Number(e.target.value); act(sendCaravan(state, m.x, m.y, id === home?.town.id ? null : id)); }}
                >
                  {list.map((c) => (
                    <option key={c.town.id} value={c.town.id}>
                      {c.town.name}: {[c.res && `${c.res} ${RES_LABEL[m.resource]}`, c.gold && `${c.gold} Gold`].filter(Boolean).join(" und ")} am Tag{c.town.owner == null ? `, Ansehen bis +${wishOf(state, c.town) === m.resource ? 2 : 1}` : ""}, {c.far} Felder
                    </option>
                  ))}
                </select>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
