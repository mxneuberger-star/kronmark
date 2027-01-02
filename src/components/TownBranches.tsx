import { RES_KEYS, RES_LABEL, type BuildingId } from "@/game/content";
import type { Game, Town } from "@/game/engine";
import { BRANCH_DAYS, branchBlock, TOWN_BRANCHES } from "@/game/townBranch";

/** Zweigpunkt eines Hauses: zwei Richtungen, eine Wahl, endgültig für diese Stadt. */
export function TownBranches({ state, town, id, onPick }: { state: Game; town: Town; id: BuildingId; onPick: (pick: 0 | 1) => void }) {
  const pair = TOWN_BRANCHES[id];
  if (!pair) return null;
  if (!town.buildings.includes(id)) return <p className="mt-1 text-[12px] text-stone-400">Wächst später zu {pair[0].name} oder {pair[1].name}.</p>;
  const done = town.branches?.[id];
  if (done != null) {
    return (
      <p data-testid={`branch-done-${id}`} className="mt-1.5 border-t border-amber-900/60 pt-1.5 text-[12px] text-stone-300">
        <strong className="text-amber-200">{pair[done].name}{town.growing === id ? `, im Bau bis Tag ${town.crewUntil}` : ""}:</strong> {pair[done].blurb}
      </p>
    );
  }
  return (
    <div className="mt-1.5 border-t border-amber-900/60 pt-1.5">
      <p className="text-[12px] text-amber-200">Eine Richtung, endgültig für {town.name}. {BRANCH_DAYS} Tage Bau.</p>
      <div className="mt-1 grid grid-cols-2 gap-1.5">
        {([0, 1] as const).map((i) => {
          const why = branchBlock(state, town, id, i);
          return (
            <div key={i} className="flex flex-col justify-between gap-1 border border-amber-900/60 bg-black/30 p-1.5">
              <div>
                <p className="font-display text-xs text-amber-50">{pair[i].name}</p>
                <p className="text-[12px] leading-snug text-stone-300">{pair[i].blurb}</p>
                <p className="text-[12px] text-amber-300/85">{RES_KEYS.filter((k) => pair[i].cost[k]).map((k) => `${pair[i].cost[k]} ${RES_LABEL[k]}`).join(" · ")}</p>
              </div>
              <button
                data-testid={`branch-${id}-${i}`}
                className={"km-medieval-btn km-why px-1.5 py-1 text-[12px] font-semibold " + (why ? "text-stone-300" : "km-red text-amber-100")}
                disabled={!!why}
                onClick={(e) => { e.stopPropagation(); onPick(i); }}
              >
                {why ?? "Ausbauen"}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
