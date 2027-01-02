import { useEffect, useState } from "react";
import { PENDULUM, UNITS } from "@/game/content";
import { marchDays } from "@/game/goal";
import { autoResolvePreview, pendulumCave, pendulumOffering, pendulumQuest, pendulumShadow, resolveEvent, type EventPick, type Game } from "@/game/engine";

type Show = (x: number, y: number) => void;
const caveOf = (state: Game) => { const cave = pendulumCave(state); return cave?.used ? undefined : cave; };
const wayText = (state: Game, at: { x: number; y: number }) => {
  const days = marchDays(state, at);
  return days <= 1 ? "höchstens ein Tagesritt" : `etwa ${days} Tage Ritt`;
};

/** Abschnitt im Händlerfenster: Predigt, Auftrag, Weg zur Höhle. */
export function SmithQuest({ state, onAccept, onShow }: { state: Game; onAccept: () => void; onShow: Show }) {
  const quest = pendulumQuest(state);
  const cave = caveOf(state);
  return (
    <section data-testid="smith-quest" className="mt-3 rounded-xs border border-gold/50 bg-black/35 p-3">
      <h3 className="font-display text-base text-gold">Auftrag: {PENDULUM.quest}</h3>
      <p className="mt-1 text-sm text-parchment">„{!quest ? PENDULUM.sermon : quest.done ? PENDULUM.done : PENDULUM.open}“</p>
      {!quest && <button data-testid="smith-accept" className="btn btn-primary mt-2" onClick={onAccept}>Auftrag annehmen</button>}
      {quest && !quest.done && cave && <button className="btn mt-2" onClick={() => onShow(cave.x, cave.y)}>Höhle zeigen ({wayText(state, cave)})</button>}
    </section>
  );
}

/** Drei Plätze in der Höhle. Gegner und Opfer stehen genau so da, wie sie danach gelten. */
export function CaveChoices({ state, onPick }: { state: Game; onPick: (pick: EventPick) => void }) {
  const army = state.players[state.turn].hero.army;
  const gift = pendulumOffering(army);
  // Probekampf wie im Lagebericht der Karte: genau diese Wahl, an einer Kopie durchgespielt.
  // Einer nach dem anderen, erst nachdem das Fenster steht: Große Heere kosten je Kampf spürbar Zeit.
  const [done, setDone] = useState<{ of: Game; list: [EventPick, ReturnType<typeof autoResolvePreview>][] }>({ of: state, list: [] });
  useEffect(() => {
    const list: [EventPick, ReturnType<typeof autoResolvePreview>][] = [];
    let timer = 0;
    const next = () => {
      const pick = (["a", "b", "c"] as const)[list.length];
      if (!pick) return;
      list.push([pick, autoResolvePreview(resolveEvent(state, pick))]);
      setDone({ of: state, list: [...list] });
      timer = window.setTimeout(next, 30);
    };
    timer = window.setTimeout(next, 60);
    return () => window.clearTimeout(timer);
  }, [state]);
  const fights = new Map(done.of === state ? done.list : []);
  const rows: [EventPick, string, string][] = [
    ["a", "In die Mitte", "Beute: Das Pendel."],
    ["b", "Ans Feuer", `Der Schatten wird größer. Beute: Das Pendel und ${PENDULUM.lightGold} Gold.`],
    ["c", "Ins Dunkel", gift ? `Das Dunkel behält vorher ${UNITS[gift.unitId].name} ×${gift.count} für immer. Beute: Das Pendel.` : "Dein Heer ist zu klein für ein Opfer."],
  ];
  return (
    <div className="grid w-full gap-2">
      {rows.map(([pick, label, text]) => (
        <button key={pick} data-testid={`cave-${pick}`} disabled={pick === "c" && !gift} className="btn h-auto w-full py-2 text-left whitespace-normal" onClick={() => onPick(pick)}>
          <span className="block">{label}</span>
          <span className="block font-sans text-xs font-normal">{text} Gegner: {pendulumShadow(state, pick).map((s) => `${UNITS[s.unitId].name} ×${s.count}`).join(", ")}.</span>
          {!fights.has(pick) && (pick !== "c" || gift) && <span className="block font-sans text-xs font-normal text-muted">Schnellkampf jetzt: wird geprüft</span>}
          {fights.get(pick) && <span className={`block font-sans text-xs font-normal ${fights.get(pick)?.victor === "player" ? "text-emerald-300" : "text-red-300"}`}>Schnellkampf jetzt: {fights.get(pick)?.summaryDe}</span>}
        </button>
      ))}
    </div>
  );
}

/** Offene Nebenaufgaben im Kampagnenfenster. */
export function SideQuests({ state, onShow }: { state: Game; onShow: Show }) {
  const open = state.quests.filter((q) => !q.done && (q.by == null || q.by === state.turn));
  const cave = caveOf(state);
  if (!open.length) return null;
  return (
    <div data-testid="side-quests" className="mt-2 grid gap-1">
      {open.map((q) => (
        <p key={q.id} className="flex flex-wrap items-center gap-2 text-sm text-parchment">
          <span><strong className="text-gold">Nebenaufgabe: {q.title}.</strong> {q.text}</span>
          {q.id === "pendulum" && cave && <button className="btn btn-tiny" onClick={() => onShow(cave.x, cave.y)}>Höhle zeigen ({wayText(state, cave)})</button>}
        </p>
      ))}
    </div>
  );
}
