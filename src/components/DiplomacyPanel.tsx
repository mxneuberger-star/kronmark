import { useState } from "react";
import { DIPLOMACY_STANCE_LABELS_DE, RES_LABEL } from "@/game/content";
import { cityOffers, costText, freeCities, JOIN_REP, rivalOffers, sendEnvoy, type Offer } from "@/game/diplomacy";
import { diplomacyAction, stanceForAttitude, tributeBlock, tributeCost, type Game } from "@/game/engine";
import { canSplitUp } from "@/game/parties";
import { PowerCards, RepBar } from "@/components/RealmOverview";
import { dailyRep, tieOf, wishOf } from "@/game/ties";

const NAMES: Record<Offer["id"], string> = { gift: "Geschenk", pact: "Handelsvertrag", join: "Ins Reich aufnehmen", quit: "Vertrag kündigen" };

function Act({ name, cost, gain, no, onClick, testid, breaks }: { name: string; cost?: string; gain: string; no: string | null; onClick: () => void; testid: string; breaks?: boolean }) {
  // Ein Bruch lässt sich nicht zurücknehmen, deshalb fragt derselbe Knopf einmal nach.
  const [sure, setSure] = useState(false);
  return (
    <div className="flex flex-wrap items-center justify-end gap-2 text-[12px]">
      <span className="flex-1 basis-44 text-parchment/85">{gain}{no && <span className="block text-amber-200">{no}</span>}</span>
      <button data-testid={testid} className={`btn km-why btn-tiny shrink-0 ${no || (breaks && !sure) ? "" : "btn-primary"}`} disabled={!!no} onBlur={() => setSure(false)} onClick={() => { if (breaks && !sure) setSure(true); else { setSure(false); onClick(); } }}>{sure ? "Wirklich? " : ""}{name}{cost ? ` (${cost})` : ""}</button>
    </div>
  );
}

/** Boten zu Calder, zum Gegner und zu den freien Städten. */
export function DiplomacyPanel({ state, act }: { state: Game; act: (g: Game) => void }) {
  const offers = (to: "rival" | number, list: Offer[]) => list.map((o) => (
    <Act key={o.id} testid={`envoy-${to}-${o.id}`} name={NAMES[o.id]} cost={costText(o.cost)} gain={o.gain} no={o.no} breaks={o.id === "quit"} onClick={() => act(sendEnvoy(state, to, o.id))} />
  ));
  const truce = (state.truceUntilDay ?? 0) >= state.day;
  const calder = canSplitUp(state) && state.lord?.alive && state.lord.stance !== "red" ? (
    <>
      <Act testid="envoy-calder-tribute" name="Tribut" cost={`${tributeCost(state)} Gold`} gain="4 Tage Waffenstillstand. Calder rüstet mit deinem Gold, und der nächste Tribut kostet mehr" no={tributeBlock(state)} onClick={() => act(diplomacyAction(state, "tribute"))} />
      {truce && <Act testid="envoy-calder-provoke" name="Waffenstillstand brechen" gain="+150 Erfahrung, Ansehen −40. Eine Woche nimmt er kein Gold" no={null} breaks onClick={() => act(diplomacyAction(state, "provoke"))} />}
    </>
  ) : null;
  const { known, hidden } = freeCities(state);
  return (
    <div data-testid="diplomacy" className="mt-3 space-y-3">
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        <PowerCards state={state} actions={{ calder, rival: offers("rival", rivalOffers(state)) }} />
      </div>
      {known.length + hidden > 0 && (
        <>
          <div>
            <h3 className="font-display text-sm text-gold">Freie Städte</h3>
            <p className="text-[12px] text-muted">
              Geschenke und Karawanen heben dein Ansehen. Ab +25 lässt Nebelwehr eine Stadt in Ruhe, ab +{JOIN_REP} schließt sie sich dir ohne Kampf an. Greifst du eine an, misstrauen dir die übrigen.
              {hidden > 0 && ` ${hidden} ${hidden === 1 ? "Stadt hast" : "Städte hast"} du noch nicht entdeckt.`}
            </p>
          </div>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {known.map((t) => {
              const { rep, pact } = tieOf(state, t.id), up = pact ? dailyRep(state, t) : 0;
              return (
                <section key={t.id} data-testid={`city-${t.id}`} className="km-eco-panel space-y-2">
                  <RepBar name={t.name} label={DIPLOMACY_STANCE_LABELS_DE[stanceForAttitude(rep)].name} rep={rep} />
                  <p className="text-[13px] text-parchment">
                    {pact ? `Handelsvertrag${up ? `, Ansehen +${up} am Tag durch deinen Handel` : ", noch fährt keine Karawane hin"}` : "Kein Vertrag"}. Braucht {RES_LABEL[wishOf(state, t)]}.
                  </p>
                  {offers(t.id, cityOffers(state, t))}
                </section>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
