import { memo, type ReactNode } from "react";
import { RES_KEYS, RES_LABEL } from "@/game/content";
import { power, type Game } from "@/game/engine";
import { heldCities, isWorld, WORLD_GOAL } from "@/game/worldMap";
import { amountText, powerViews, realmLedger, type LedgerRow } from "@/game/realmLedger";

const signed = (n: number) => (n > 0 ? `+${n}` : n < 0 ? `−${-n}` : "0");
const tone = (n: number) => (n > 0 ? "text-emerald-300" : n < 0 ? "text-red-300" : "text-muted");

function Rows({ title, rows, empty, bar, testid }: { title: string; rows: LedgerRow[]; empty: string; bar: string; testid: string }) {
  const top = Math.max(1, ...rows.map((r) => Math.abs(r.amount.gold ?? 0)));
  return (
    <section className="km-eco-panel" data-testid={testid}>
      <h3 className="mb-2 font-display text-sm text-gold">{title}</h3>
      {rows.length === 0 ? <p className="text-[13px] text-muted">{empty}</p> : (
        <ul className="space-y-2">
          {rows.map((r) => (
            <li key={r.label}>
              <div className="flex items-baseline justify-between gap-3 text-[13px]">
                <span className="text-parchment">{r.label}</span>
                <span className="shrink-0 text-right font-semibold tabular-nums text-parchment">{amountText(r.amount)}</span>
              </div>
              {r.amount.gold ? (
                <div className="mt-1 h-1.5 overflow-hidden rounded bg-white/10" aria-hidden>
                  <div className={`h-full ${bar}`} style={{ width: `${Math.max(2, (Math.abs(r.amount.gold) / top) * 100)}%` }} />
                </div>
              ) : null}
              {r.why ? <p className="mt-0.5 text-[12px] text-muted">{r.why}</p> : null}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

/** Name, Haltung und Balken von −100 bis +100. */
export function RepBar({ name, label, rep }: { name: string; label: string; rep: number }) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-2">
        <strong className="text-sm text-parchment">{name}</strong>
        <span className={`shrink-0 text-[13px] font-semibold ${rep >= 25 ? "text-emerald-300" : rep <= -15 ? "text-red-300" : "text-amber-200"}`}>{label} {signed(rep)}</span>
      </div>
      <div className="relative mt-1.5 h-2 rounded bg-white/10" aria-hidden>
        <span className="absolute inset-y-0 left-1/2 w-px bg-parchment/50" />
        <span
          className={`absolute inset-y-0 rounded ${rep >= 0 ? "bg-emerald-500" : "bg-red-500"}`}
          style={{ left: `${50 + Math.min(0, rep) / 2}%`, width: `${Math.abs(rep) / 2}%` }}
        />
      </div>
    </div>
  );
}

/** Eine Karte je Macht, auch für „Weltlage und Ruf“. Mit `actions` stehen darunter die Boten. */
export function PowerCards({ state, actions }: { state: Game; actions?: Record<string, ReactNode> }) {
  return (
    <>
        {powerViews(state).map((p) => (
          <section key={p.id} data-testid={`power-${p.id}`} className="km-eco-panel">
            <RepBar name={p.name} label={p.stanceName} rep={p.attitude} />
            <p className="mt-2 text-[13px] text-parchment">{p.now}.</p>
            <p className="text-[12px] text-muted">{p.effect}</p>
            <p className="mt-2 text-[12px] font-semibold text-gold">Warum</p>
            <ul className="text-[12px]">
              {p.reasons.length === 0 ? <li className="text-muted">Bisher ist nichts vorgefallen.</li> : p.reasons.map((r, i) => (
                <li key={i} className="flex justify-between gap-2">
                  <span className="text-parchment/85">{r.text}</span>
                  <span className={`tabular-nums ${tone(r.delta)}`}>{signed(r.delta)}</span>
                </li>
              ))}
            </ul>
            {actions?.[p.id] && <div className="mt-2 space-y-2 border-t border-gold-dim/25 pt-2">{actions[p.id]}</div>}
          </section>
        ))}
    </>
  );
}

/** Reich auf einen Blick: was hereinkommt, was hinausgeht, wer wie zum Spieler steht und warum. */
export const RealmOverview = memo(function RealmOverview({ state }: { state: Game }) {
  const book = realmLedger(state, state.turn);
  const have = state.players[state.turn].resources;
  return (
    <div data-testid="realm-overview" className="mt-3 space-y-3">
      <p className="text-[13px] text-muted">Abrechnung am Morgen von Tag {book.day}, wenn du jetzt den Zug beendest. Überfälle und Funde kommen noch dazu.</p>
      <ul className="grid grid-cols-2 gap-2 sm:grid-cols-5">
        {RES_KEYS.map((k) => (
          <li key={k} data-testid={`ledger-${k}`} className="km-eco-slot text-center">
            <span className="block text-[12px] text-muted">{RES_LABEL[k]}</span>
            <strong className={`block text-lg tabular-nums ${tone(book.net[k])}`}>{signed(book.net[k])}</strong>
            <span className="block text-[12px] tabular-nums text-parchment/80">{have[k]} → {book.after[k]}</span>
          </li>
        ))}
      </ul>
      {book.broke && (
        <p role="alert" className="rounded border border-red-400/60 bg-red-950/40 px-3 py-2 text-[13px] text-red-200">
          Das Gold reicht morgen nicht für den Unterhalt. Deine Festungen verlieren Ordnung, und die Bauplätze stehen still.
        </p>
      )}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        <Rows testid="ledger-in" title="Kommt herein" rows={book.income} empty="Noch keine Einnahmen." bar="bg-emerald-500" />
        <Rows testid="ledger-out" title="Geht hinaus" rows={book.costs} empty="Zurzeit keine laufenden Kosten." bar="bg-red-500" />
      </div>
      {book.lost && (
        <p data-testid="ledger-lost" className="km-eco-panel text-[13px] text-amber-200">
          {book.lost.label}, dir entgehen {amountText(book.lost.amount).replaceAll("+", "")} am Tag. {book.lost.why}.
        </p>
      )}

      {isWorld(state) && (
        <section className="km-eco-panel" data-testid="world-cities">
          <h3 className="mb-2 font-display text-sm text-gold">Städte der Welt: {heldCities(state, state.turn).length} von {WORLD_GOAL}</h3>
          <ul className="grid gap-x-6 gap-y-1 text-[13px] sm:grid-cols-2">
            {state.towns.map((t) => (
              <li key={t.id} className="flex justify-between gap-3">
                <span className="text-parchment">{t.name}{t.id === 1 ? " (Pflicht)" : ""}</span>
                <span className={t.lordHold ? "text-amber-200" : t.owner === state.turn ? "text-emerald-300" : t.owner == null ? "text-muted" : "text-red-300"}>
                  {t.lordHold ? "von Calder besetzt" : t.owner === state.turn ? "gehört dir" : `${t.owner == null ? "frei" : state.players[t.owner].name}${t.garrison?.length ? `, Besatzung Macht ${power(t.garrison)}` : ""}`}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <h3 className="pt-1 font-display text-sm text-gold">Wie die Mächte zu dir stehen</h3>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2"><PowerCards state={state} /></div>
    </div>
  );
});
