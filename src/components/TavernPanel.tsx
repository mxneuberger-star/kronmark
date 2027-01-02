import { buildingById, HERO_CLASSES, SKILLS, unitLabel, type SkillId, type UnitId } from "@/game/content";
import type { Game, Town } from "@/game/engine";
import { candidates, hireBlock, partyRole } from "@/game/marshal";
import { PartyFace } from "@/components/PartyBar";

/** Gaststätte: fremde Helden anheuern, geschlagene zurückholen. */
export function TavernPanel({ state, town, unitSpriteSrc, onHire }: { state: Game; town: Town; unitSpriteSrc: (id: UnitId) => string; onHire: (name: string) => void }) {
  if (!town.buildings.includes("tavern")) return <p className="text-[13px] text-stone-300">Baue hier zuerst die {buildingById("tavern").name}. Dort heuerst du weitere Helden an, jeder mit eigenem Heer und eigenem Marsch.</p>;
  return (
    <div className="space-y-2" data-testid="tavern">
      <p className="text-[13px] leading-snug text-stone-300">Am Feuer sitzen Leute, die für Gold ein Heer führen. Jede Woche andere.</p>
      {candidates(state, town).map(({ hero, gold, returning }) => {
        const block = hireBlock(state, town, { hero, gold, returning });
        const skills = (Object.entries(hero.skills) as Array<[SkillId, number]>).filter(([, n]) => n > 0).map(([id, n]) => `${SKILLS[id].name} ${n}`).join(", ");
        return (
          <div key={hero.name} className="border border-amber-900/60 bg-black/30 p-2">
            <div className="flex items-center gap-2.5">
              <PartyFace hero={hero} size={52} unitSpriteSrc={unitSpriteSrc} />
              <div className="min-w-0">
                <p className="font-display text-sm text-amber-50">{hero.name}</p>
                <p className="text-[12px] text-amber-300">{partyRole(hero)}, Stufe {hero.level}{returning ? ", verwundet heimgekehrt" : ""}</p>
                <p className="text-[12px] text-stone-400">{skills}. Bringt {hero.army.map((s) => `${s.count} ${unitLabel(s.unitId, s.upgraded)}`).join(", ")} mit</p>
              </div>
            </div>
            {hero.classId && !returning && <p className="mt-1 text-[12px] leading-snug text-stone-300">{HERO_CLASSES[hero.classId].doctrine}</p>}
            <button
              type="button"
              data-testid={returning ? "hire-back" : "hire-hero"}
              disabled={block != null}
              onClick={() => onHire(hero.name)}
              className="km-medieval-btn km-red mt-1.5 min-h-9 w-full px-2 text-[13px] font-semibold text-amber-100 disabled:opacity-50"
            >
              {block ?? `${returning ? "Zurückholen" : "Anheuern"} für ${gold} Gold`}
            </button>
          </div>
        );
      })}
    </div>
  );
}
