import { useState } from "react";
import { RES_KEYS, RES_LABEL, TALENT_KEYSTONE_REQ_POINTS, TECH_IDS, TECH_TREE, type ResKey, type TechId } from "@/game/content";
import { canEnactCouncilTech, COUNCIL_TECHS, getAvailableTechs, getResearchState, isCoop, missingText, researchPreview, researchRateOf, type CouncilPillar, type CouncilTechId, type Game } from "@/game/engine";
import { branchesOf } from "@/game/townBranch";
import { courseBlock, creedBlock, CREEDS, decreesIn, KEYSTONE_EASE, MAX_CREEDS, scholarIn, techsIn, WAY_IDS, WAY_NEED, WAYS } from "@/game/ways";

export type WaysAction =
  | { type: "startTech"; techId: TechId }
  | { type: "cancelTech" }
  | { type: "council"; techId: CouncilTechId }
  | { type: "course"; way: CouncilPillar }
  | { type: "creed"; way: CouncilPillar; pick: 0 | 1 };

const costDe = (cost: Partial<Record<ResKey, number>>) => RES_KEYS.filter((k) => cost[k]).map((k) => `${cost[k]} ${RES_LABEL[k]}`).join(" · ");

/** Forschung, Kronrat und Grundsätze in einem Fenster, nach den drei Wegen geordnet. */
export function WaysModal({ state, start, onClose, onDo }: { state: Game; start: "tech" | "council"; onClose: () => void; onDo: (sound: "spec" | "build" | "decree", action: WaysAction) => void }) {
  const [tab, setTab] = useState<"tech" | "council" | "creed">(start);
  const player = state.players[state.turn];
  const rs = getResearchState(state);
  const open = getAvailableTechs(state);
  const rate = researchRateOf(state);
  const mate = state.players[state.turn === 0 ? 1 : 0];
  const partner = isCoop(state) ? getResearchState(state, state.turn === 0 ? 1 : 0) : null;
  const council = player.council ?? [];
  const doneDay = rs.active ? state.day + Math.ceil(rs.active.daysLeft / rate) : 0;

  const card = (key: string, on: boolean | "now", ready: boolean, title: string, badge: string, lines: string[], extra: string, cost: string, button: { id: string; label: string; go: () => void } | null) => (
    <div key={key} className={`rounded border p-2 text-xs ${on === "now" ? "border-sky-400 bg-sky-950/45" : on ? "border-gold/80 bg-gold/15" : ready ? "border-gold-dim/80 bg-ink/85" : "border-gold-dim/30 bg-black/40"}`}>
      <div className="flex items-center justify-between gap-1">
        <span className="font-semibold text-parchment">{title}</span>
        <span className={`shrink-0 text-[12px] ${on ? "font-bold text-gold" : "text-muted"}`}>{badge}</span>
      </div>
      {lines.map((l) => <p key={l} className="mt-0.5 text-[12px] leading-snug text-parchment/85">{l}</p>)}
      {extra && <p className="mt-0.5 text-[12px] leading-snug text-emerald-300">{extra}</p>}
      {cost && <p className="mt-0.5 text-[12px] text-gold/80">{cost}</p>}
      {button && (
        <button data-testid={button.id} className={`btn km-why btn-tiny mt-1 w-full ${ready ? "btn-primary" : ""}`} disabled={!ready} onClick={button.go}>
          {button.label}
        </button>
      )}
    </div>
  );

  const techCard = (id: TechId) => {
    const t = TECH_TREE[id];
    const done = rs.completed.includes(id), active = rs.active?.id === id;
    const pv = researchPreview(state, id);
    const days = pv?.estimatedTurns ?? t.days;
    const houses = branchesOf(id);
    return card(
      id, active ? "now" : done, !!pv?.allowed, `Stufe ${t.tier} · ${t.name}`,
      done ? "Erforscht" : active ? `fertig an Tag ${doneDay}` : `${days} ${days === 1 ? "Tag" : "Tage"}`,
      done || active || !pv?.wayDe.length ? [t.summary] : [t.summary, pv.wayDe.join(" · ")],
      houses.length ? `Erlaubt den Ausbau ${houses.join(", ")}` : "",
      [done ? "" : costDe(t.cost), partner?.completed.includes(id) ? (done || active ? "Koop" : "Koop: Partner kennt es, −1 Tag Arbeit") : partner?.active?.id === id ? "Koop: Partner forscht daran" : ""].filter(Boolean).join(" · "),
      done || active ? null : {
        id: "tech-" + id,
        label: pv?.allowed ? "Forschen" : !open.includes(id) ? `Benötigt: ${t.requires.map((r) => TECH_TREE[r].name).join(", ")}` : rs.active ? "Andere Forschung läuft" : missingText(player.resources, t.cost) ?? "",
        go: () => onDo("spec", { type: "startTech", techId: id }),
      },
    );
  };

  return (
    <div role="dialog" aria-modal="true" data-testid="ways-modal" className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3">
      <div className="max-h-[94vh] w-full max-w-5xl overflow-y-auto frame p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-lg text-gold">{tab === "tech" ? "Forschungsbaum & Hermetische Gnosis" : tab === "council" ? `3×3-Kronrat · ${player.name}` : "Grundsätze des Reichs"}</h2>
            <p className="text-xs text-muted">
              {tab === "tech"
                ? `Forschungsrate: ${rate}× / Tag (Magierturm verdoppelt Tempo) · Abgeschlossen: ${rs.completed.length}/${TECH_IDS.length}`
                : tab === "council"
                  ? `Beschlossene Zweige: ${council.length}/${COUNCIL_TECHS.length} · Dauerhafte Reichsboni`
                  : `Je Weg einer von zweien, höchstens ${MAX_CREEDS} im Reich, endgültig. Gewählt: ${Object.keys(player.creeds ?? {}).length}`}
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {([["tech", "Forschung"], ["council", "Beschlüsse"], ["creed", "Grundsätze"]] as const).map(([id, label]) => (
              <button key={id} data-testid={"ways-" + id} aria-pressed={tab === id} className={`btn btn-tiny ${tab === id ? "btn-primary" : ""}`} onClick={() => setTab(id)}>{label}</button>
            ))}
            <button className="btn btn-tiny" onClick={onClose}>Schließen</button>
          </div>
        </div>
        {tab === "tech" && rs.active && (
          <div className="mt-2 rounded border border-sky-400/60 bg-sky-950/35 px-3 py-1.5 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-semibold text-sky-200">Aktive Forschung: {TECH_TREE[rs.active.id].name}</span>
              <span className="text-sky-300">Fertig an Tag {doneDay}</span>
              <button className="btn btn-tiny text-red-200" onClick={() => onDo("decree", { type: "cancelTech" })}>✕ {TECH_TREE[rs.active.id].name} abbrechen</button>
            </div>
            <div className="mt-1 h-1.5 w-full overflow-hidden rounded bg-black/60">
              <div className="h-full bg-sky-400" style={{ width: `${Math.max(8, Math.round(((rs.active.totalDays - rs.active.daysLeft) / Math.max(1, rs.active.totalDays)) * 100))}%` }} />
            </div>
          </div>
        )}
        <div className="mt-2 grid gap-3 md:grid-cols-3">
          {WAY_IDS.map((way) => {
            const techs = techsIn(player, way), deeds = decreesIn(player, way), sage = scholarIn(player, way);
            const course = player.course === way, no = courseBlock(state, way);
            const links: Array<[boolean, string]> = [
              [course, "Kurs: diese Forschung −1 Tag Arbeit, andere +1"],
              [sage.points >= WAY_NEED, `Held mit ${WAY_NEED} Talenten (${Math.min(sage.points, WAY_NEED)}/${WAY_NEED}): −1 Tag Arbeit`],
              [techs >= WAY_NEED, `${WAY_NEED} Techniken (${Math.min(techs, WAY_NEED)}/${WAY_NEED}): Meisterfähigkeit ab ${TALENT_KEYSTONE_REQ_POINTS - KEYSTONE_EASE} statt ${TALENT_KEYSTONE_REQ_POINTS} Punkten`],
              [player.creeds?.[way] != null, `Alles drei und ${WAY_NEED} Beschlüsse (${Math.min(deeds, WAY_NEED)}/${WAY_NEED}): Grundsatz`],
            ];
            return (
              <div key={way} className={`space-y-1.5 rounded border p-2 ${course ? "border-gold bg-gold/5" : "border-gold-dim/35 bg-black/45"}`}>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-base text-gold">{WAYS[way].name}</h3>
                  <button data-testid={"course-" + way} className={`btn km-why btn-tiny ${no ? "" : "btn-primary"}`} disabled={!!no} onClick={() => onDo("decree", { type: "course", way })}>{no ?? `Kurs setzen, fest bis Tag ${Math.ceil(state.day / 7) * 7}`}</button>
                </div>
                <ul className="border-b border-gold-dim/30 pb-1.5 text-[12px] leading-snug">
                  {partner && mate.course === way && <li className="text-sky-300">{mate.name} hat diesen Kurs</li>}
                  {links.map(([on, text]) => <li key={text} className={on ? "text-emerald-300" : "text-muted"}>{on ? "✓" : "○"} {text}</li>)}
                </ul>
                {tab === "tech" && TECH_IDS.filter((id) => TECH_TREE[id].branch === WAYS[way].tech).sort((a, b) => TECH_TREE[a].tier - TECH_TREE[b].tier).map(techCard)}
                {tab === "council" && COUNCIL_TECHS.filter((t) => t.pillar === way).map((t) => {
                  const owned = council.includes(t.id), ready = canEnactCouncilTech(state, t.id);
                  return card(t.id, owned, ready, `${t.tier}. ${t.name}`, owned ? "Aktiv" : "", [t.blurb], "", owned ? "" : "Kosten: " + costDe(t.cost), owned ? null : {
                    id: "council-" + t.id,
                    label: ready ? "Beschließen" : t.requires && !council.includes(t.requires) ? "Zuerst: " + COUNCIL_TECHS.find((o) => o.id === t.requires)?.name : missingText(player.resources, t.cost) ?? "",
                    go: () => onDo("build", { type: "council", techId: t.id }),
                  });
                })}
                {tab === "creed" && ([0, 1] as const).map((pick) => {
                  const c = CREEDS[way][pick], why = creedBlock(state, way, pick), own = player.creeds?.[way] === pick;
                  return card(c.name, own, !why, c.name, own ? "Gilt" : "", [c.blurb], "", own ? "" : costDe(c.cost), own ? null : { id: `creed-${way}-${pick}`, label: why ?? "Endgültig wählen", go: () => onDo("build", { type: "creed", way, pick }) });
                })}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
