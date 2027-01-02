import { memo } from "react";
import { HeroPortrait } from "@/components/HeroPortrait";
import type { UnitId } from "@/game/content";
import { moveOf, type Game, type Hero } from "@/game/engine";
import { mainUnit, partyRole, partyTown } from "@/game/marshal";
import { rosterOf } from "@/game/parties";

/** Kopf des Heeres: Porträt des Helden, beim Trupp seine stärkste Truppe. */
export function PartyFace({ hero, size, unitSpriteSrc }: { hero: Hero; size: number; unitSpriteSrc: (id: UnitId) => string }) {
  return hero.troop
    ? <img src={unitSpriteSrc(mainUnit(hero))} alt="" style={{ width: size, height: size }} className="object-contain" />
    : <HeroPortrait look={hero.look} size={size} faction={hero.faction} crest={hero.crest} />;
}

/** Alle eigenen Heere zum Umschalten. Mit nur einem Heer bleibt die Leiste leer. */
export const PartyBar = memo(function PartyBar({ state, unitSpriteSrc, onSelect, className = "" }: { state: Game; unitSpriteSrc: (id: UnitId) => string; onSelect: (pid: number) => void; className?: string }) {
  const now = state.players[state.turn].hero;
  const all = rosterOf(state.players[state.turn]);
  if (all.length < 2) return null;
  return (
    <div data-testid="party-bar" role="group" aria-label="Deine Heere" className={"grid grid-cols-4 gap-1 " + className}>
      {all.map((h) => {
        const pid = h.pid ?? 0;
        const men = h.army.reduce((n, s) => n + s.count, 0);
        const town = partyTown(state, h);
        const text = `${h.name}, ${partyRole(h)}, ${men} Krieger, ${h.mp} Marsch übrig${town ? `, in ${town.name}` : ""}`;
        return (
          <button
            key={pid}
            type="button"
            data-testid={`party-${pid}`}
            aria-pressed={h === now}
            aria-label={text}
            title={text}
            onClick={() => onSelect(pid)}
            className={"relative flex min-h-11 min-w-0 flex-col items-center rounded-sm border px-1 pt-1 pb-1.5 transition " + (h === now ? "border-amber-300 bg-gold/20" : "border-white/15 bg-black/40 hover:border-gold/60") + (h.mp > 0 ? "" : " opacity-60")}
          >
            <PartyFace hero={h} size={30} unitSpriteSrc={unitSpriteSrc} />
            <span className="w-full truncate text-center text-[12px] leading-tight text-parchment">{h.troop ? h.name.replace("Rotte ", "") : h.name.split(" ")[0]}</span>
            <span aria-hidden className="absolute inset-x-1 bottom-0.5 h-1 overflow-hidden rounded-full bg-black/70">
              <i className="block h-full bg-amber-400" style={{ width: `${Math.min(100, (h.mp / Math.max(1, moveOf(h))) * 100)}%` }} />
            </span>
          </button>
        );
      })}
    </div>
  );
});
