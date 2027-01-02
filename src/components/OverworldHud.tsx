import { memo, useMemo, useState } from "react";
import { HeroPortrait } from "@/components/HeroPortrait";
import { PartyBar, PartyFace } from "@/components/PartyBar";
import {
  ArrowRight,
  CloudRain,
  Coins,
  Crosshair,
  Crown,
  Footprints,
  Gem,
  Maximize2,
  Menu,
  Minimize2,
  Mountain,
  Shield,
  Snowflake,
  Sparkles,
  Sun,
  Tent,
  Trees,
  Volume2,
  VolumeX,
  Wind,
} from "lucide-react";
import { PLAYABLE_FACTIONS, RES_KEYS, RES_LABEL, type ResKey, type UnitId } from "@/game/content";
import { calendar, courtLevyWarning, current, npcAlertsFor, dayMarch, seasonOfWeek, type Game, type HeroStance } from "@/game/engine";
import { realmLedger } from "@/game/realmLedger";
import { OverworldMinimap } from "./OverworldMinimap";
import { ZONES, zoneLockedDe, type ZoneId } from "@/game/world/zones";
import { goalHint } from "@/game/goal";
import { firstSteps } from "@/game/firstSteps";
import { voiceToggleLabel } from "@/game/act1Prologue";

const RES_ICONS: Record<ResKey, typeof Coins> = {
  gold: Coins,
  wood: Trees,
  ore: Mountain,
  crystal: Sparkles,
  gems: Gem,
};

export interface OverworldHudProps {
  state: Game;
  zoneId: ZoneId;
  onChangeZone: (next: ZoneId) => void;
  isFullscreen: boolean;
  townActionable: boolean;
  researchActionable: boolean;
  councilActionable: boolean;
  questActionable: boolean;
  campaignPendingAct?: number | null;
  onCenterHero: () => void;
  onToggleFullscreen: () => void;
  onOpenMainMenu: () => void;
  onChangeStance: (stance: HeroStance) => void;
  onShowGoal: (gx: number, gy: number) => void;
  onRide: (gx: number, gy: number) => void;
  onMarch: (gx: number, gy: number) => void;
  onMinimapSelect: (gx: number, gy: number) => void;
  onOpenTown: () => void;
  onOpenResearch: () => void;
  onOpenCouncil: () => void;
  onOpenRealm: () => void;
  onOpenQuest: () => void;
  onOpenHeroSheet: (tab?: "tree" | "gear" | "army") => void;
  onEndTurn: () => void;
  voiceOn: boolean;
  onToggleVoice: () => void;
  unitSpriteSrc: (id: UnitId) => string;
  onSelectParty: (pid: number) => void;
  onOpenOverview: () => void;
}

export const OverworldHud = memo(function OverworldHud({
  state,
  zoneId,
  onChangeZone,
  isFullscreen,
  townActionable,
  researchActionable,
  councilActionable,
  questActionable,
  campaignPendingAct,
  onCenterHero,
  onToggleFullscreen,
  onOpenMainMenu,
  onChangeStance,
  onShowGoal,
  onRide,
  onMarch,
  onMinimapSelect,
  onOpenTown,
  onOpenResearch,
  onOpenCouncil,
  onOpenRealm,
  onOpenQuest,
  onOpenHeroSheet,
  onEndTurn,
  voiceOn,
  onToggleVoice,
  unitSpriteSrc,
  onSelectParty,
  onOpenOverview,
}: OverworldHudProps) {
  const player = current(state);
  const hero = player.hero;
  // Dieselbe Rechnung wie in der Reichsübersicht: was der nächste Morgen wirklich bringt.
  const income = useMemo(() => realmLedger(state, state.turn).net, [state]);
  const levyDe = useMemo(() => courtLevyWarning(state), [state]);
  const alerts = useMemo(() => npcAlertsFor(state, state.turn), [state]);
  const [alertsClosed, setAlertsClosed] = useState("");
  const alertKey = `${state.day}-${state.turn}`;
  const cal = calendar(state.day);
  const season = seasonOfWeek(state.day);
  const factionName = hero.faction ? PLAYABLE_FACTIONS[hero.faction]?.name ?? "Kronmark" : "Kronmark";
  // NAS-1: Nenner = wirksamer Tagesmarsch (dayMarch inkl. Fuehrung/Logistik/Stiefel), nie unter der Basis maxMp.
  const mpCap = Math.max(hero.maxMp, dayMarch(state, state.turn, hero));
  const mpPct = mpCap > 0 ? Math.max(0, Math.min(100, (hero.mp / mpCap) * 100)) : 0;
  const unspentHeroPoints = (hero.unspentAttrPoints ?? 0) + (hero.unspentTalentPoints ?? 0);
  const [stepsOff, setStepsOff] = useState(() => { try { return localStorage.getItem("kronmark-steps-off") === "1"; } catch { return false; } });
  const lesson = useMemo(() => (stepsOff ? null : firstSteps(state)), [state, stepsOff]);
  const goal = useMemo(() => goalHint(state), [state]);
  const hint = lesson ? { goal: goal.goal, goalAt: goal.goalAt, step: lesson.title, at: lesson.at, ride: lesson.ride, march: lesson.at } : goal;
  const ride = hint.ride ?? hint.march;
  const [goalOpen, setGoalOpen] = useState(() => {
    try { return localStorage.getItem("kronmark-goal-open") !== "0"; } catch { return true; }
  });
  const curStance: HeroStance = hero.marchStance ?? "normal";

  const SeasonIcon =
    season.id === "bloodfrost" ? Snowflake : season.id === "ashstorm" ? Wind : season.id === "thaw" ? CloudRain : Sun;

  const navButtons = [
    { id: "town", label: "Stadt", badge: townActionable, onClick: onOpenTown },
    { id: "research", label: "Forschung", badge: researchActionable, onClick: onOpenResearch },
    { id: "council", label: "Kronrat", badge: councilActionable, onClick: onOpenCouncil },
    { id: "realm", label: "Reich", badge: false, onClick: onOpenRealm },
    { id: "quest", label: "Kampagne", badge: questActionable, pendingAct: campaignPendingAct ?? null, onClick: onOpenQuest },
  ];

  const stances: Array<{ id: HeroStance; label: string; Icon: typeof Shield }> = [
    { id: "normal", label: "Normal", Icon: Shield },
    { id: "march", label: "Eilmarsch", Icon: Footprints },
    { id: "camp", label: "Lager", Icon: Tent },
  ];

  return (
    <div data-overworld-hud="aaa" className="pointer-events-none fixed inset-0 z-30 select-none">
      {state.solo && !state.coop && state.winner == null && !!state.coopCapitalCountdown?.daysLeft && (
        <div
          data-testid="solo-recapture-countdown"
          role="status"
          className="absolute left-1/2 top-14 -translate-x-1/2 rounded border border-red-400/70 bg-ink/85 px-3 py-1 text-center text-[13px] font-semibold text-red-200 shadow"
        >
          Erobere deine Festung zurück: noch {state.coopCapitalCountdown.daysLeft} {state.coopCapitalCountdown.daysLeft === 1 ? "Tag" : "Tage"}
        </div>
      )}
      {alerts.length > 0 && alertsClosed !== alertKey && (
        <section
          data-testid="npc-alerts"
          role="status"
          className="km-medieval-panel pointer-events-auto absolute top-14 right-3 w-[320px] rounded-md px-3 py-2 text-[13px] text-parchment"
        >
          <div className="mb-1 flex items-center justify-between">
            <span className="font-serif text-sm font-semibold text-red-200">Späher melden</span>
            <button type="button" data-testid="npc-alerts-close" onClick={() => setAlertsClosed(alertKey)} className="rounded px-2 py-0.5 text-[13px] text-parchment/85 hover:bg-white/10">
              Schließen
            </button>
          </div>
          <ul className="space-y-1.5">
            {alerts.map((a) => (
              <li key={`${a.x}-${a.y}-${a.textDe}`} className="flex items-start justify-between gap-2">
                <span>{a.textDe}</span>
                <button type="button" onClick={() => onShowGoal(a.x, a.y)} className="km-medieval-btn shrink-0 rounded px-2 py-0.5 text-[13px] font-semibold text-amber-200">
                  Zeigen
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
      {/* ANCHOR 1: Slim 44px Top Bar */}
      <header
        data-hud-anchor="top"
        className="km-medieval-bar pointer-events-auto fixed inset-x-0 top-0 flex h-12 items-center justify-between px-4 text-sm text-parchment"
      >
        {/* Left: Realm & Date + Weather SVG */}
        <div className="flex items-center gap-3">
          <div data-hud-wide className="flex items-center gap-1.5 font-serif text-sm font-semibold tracking-wide text-gold">
            <Crown className="size-4 text-gold" aria-hidden />
            <span>{factionName}</span>
          </div>
          <span className="h-3.5 w-px bg-gold/25" aria-hidden />
          <div className="flex items-center gap-2 text-[13px] font-medium text-parchment/90">
            <span title={`Monat ${cal.month} · Woche ${cal.week} · Wochentag ${cal.day}`}>Tag {state.day} · Woche {cal.week}, Monat {cal.month}</span>
            <span className="km-medieval-inset inline-flex items-center gap-1 rounded px-2 py-0.5 text-[12px] text-amber-100/95" title={season.name}>
              <SeasonIcon className="size-3 text-gold" aria-hidden />
              <span>{season.name}</span>
            </span>
          </div>
        </div>

        {/* Center: Resources */}
        <ul className="hidden items-center gap-3 md:flex" aria-label="Ressourcen">
          {RES_KEYS.map((key) => {
            const Icon = RES_ICONS[key];
            const inc = income[key] ?? 0;
            return (
              <li
                key={key}
                title={RES_LABEL[key]}
                className="km-medieval-inset flex items-center gap-1.5 rounded-full py-0.5 pr-2.5 pl-1 text-[13px] font-semibold tabular-nums"
              >
                <span className="km-medallion flex h-6 w-6 items-center justify-center rounded-full">
                  <Icon
                    className={
                      key === "gold"
                        ? "size-3.5 text-amber-300"
                        : key === "wood"
                          ? "size-3.5 text-amber-500"
                          : key === "ore"
                            ? "size-3.5 text-stone-300"
                            : key === "crystal"
                              ? "size-3.5 text-purple-300"
                              : "size-3.5 text-emerald-300"
                    }
                    aria-hidden
                  />
                </span>
                <span className="text-parchment">{player.resources[key]}</span>
                {inc !== 0 && (
                  <span className={inc > 0 ? "text-[12px] text-amber-300/90" : "text-[12px] text-rose-400"}>
                    {inc > 0 ? "+" + String(inc) : String(inc)}
                  </span>
                )}
              </li>
            );
          })}
        </ul>

        {/* Zone / Sector Switcher Pill (Zero-Emoji) + Utility Icon Buttons */}
        <div className="flex items-center gap-2">
          <div
            data-zone-switcher="overworld"
            role="group"
            aria-label="Sektor-Auswahl"
            className="km-medieval-inset flex items-center gap-0.5 rounded p-0.5"
          >
            {ZONES.map((z) => {
              const active = z.id === zoneId;
              const lockedDe = zoneLockedDe(z);
              return (
                <button
                  key={z.id}
                  type="button"
                  data-zone-id={z.id}
                  aria-pressed={active}
                  aria-disabled={lockedDe != null}
                  onClick={() => onChangeZone(z.id)}
                  title={lockedDe ?? z.name}
                  className={
                    active
                      ? "rounded bg-amber-600/30 px-2 py-0.5 text-[12px] font-semibold tracking-wide text-amber-200 ring-1 ring-amber-400/60 transition"
                      : lockedDe
                      ? "cursor-not-allowed rounded px-2 py-0.5 text-[12px] font-medium text-parchment/55"
                      : "rounded px-2 py-0.5 text-[12px] font-medium text-parchment/80 transition hover:bg-white/6 hover:text-parchment"
                  }
                >
                  {z.shortLabel}
                </button>
              );
            })}
          </div>
        <div className="flex items-center gap-1.5">
          {/* GB-71: 1-Klick-Stimmen-Schalter direkt im oberen HUD */}
          <button
            type="button"
            data-testid="hud-voice-toggle"
            aria-pressed={voiceOn}
            aria-label={voiceOn ? "Erzählerstimme ausschalten" : "Erzählerstimme einschalten"}
            title={voiceOn ? "Erzählerstimme ausschalten" : "Erzählerstimme einschalten"}
            onClick={onToggleVoice}
            className={
              voiceOn
                ? "km-medieval-btn flex h-7 items-center gap-1.5 rounded px-2 text-[12px] font-semibold text-amber-200 transition"
                : "km-medieval-btn flex h-7 items-center gap-1.5 rounded px-2 text-[12px] font-semibold text-parchment/60 transition hover:text-parchment"
            }
          >
            {voiceOn ? <Volume2 className="size-3.5" aria-hidden /> : <VolumeX className="size-3.5" aria-hidden />}
            <span data-hud-wide className="whitespace-nowrap">{voiceToggleLabel(voiceOn)}</span>
          </button>
          <button
            type="button"
            onClick={onCenterHero}
            title="Kamera auf Held zentrieren"
            aria-label="Zum Helden"
            className="km-medieval-btn flex h-7 w-7 items-center justify-center rounded text-parchment/90 transition hover:text-amber-200"
          >
            <Crosshair className="size-3.5" aria-hidden />
          </button>
          <button
            type="button"
            onClick={onToggleFullscreen}
            title={isFullscreen ? "Fenstermodus" : "Vollbild"}
            aria-label={isFullscreen ? "Fenstermodus" : "Vollbild"}
            className="km-medieval-btn flex h-7 w-7 items-center justify-center rounded text-parchment/90 transition hover:text-amber-200"
          >
            {isFullscreen ? <Minimize2 className="size-3.5" aria-hidden /> : <Maximize2 className="size-3.5" aria-hidden />}
          </button>
          <button
            type="button"
            onClick={onOpenMainMenu}
            title="Hauptmenü (Esc)"
            className="km-medieval-btn flex h-7 items-center gap-1.5 rounded px-2.5 text-[13px] font-semibold text-amber-200 transition"
          >
            <Menu className="size-3.5" aria-hidden />
            <span>Menü</span>
          </button>
        </div>
        </div>
      </header>

      {/* Ziel und nächster Schritt: bleiben stehen, bis man sie zuklappt */}
      <details
        open={goalOpen}
        onToggle={(e) => {
          setGoalOpen(e.currentTarget.open);
          try { localStorage.setItem("kronmark-goal-open", e.currentTarget.open ? "1" : "0"); } catch { /* Speicher gesperrt: gilt dann nur bis zum nächsten Laden */ }
        }}
        data-testid="hud-goal"
        className="km-medieval-panel pointer-events-auto absolute top-14 left-3 w-[300px] rounded-md px-3 py-2 text-[13px] text-parchment"
      >
        <summary className="cursor-pointer font-serif text-sm font-semibold text-gold">Dein Ziel</summary>
        <p className="mt-1">{hint.goal}.</p>
        {hint.goalAt && !(hint.at?.x === hint.goalAt.x && hint.at.y === hint.goalAt.y) && (
          <button
            type="button"
            data-testid="hud-goal-where"
            className="km-medieval-btn mt-1 rounded px-2.5 py-1 font-semibold text-amber-200"
            onClick={() => onShowGoal(hint.goalAt!.x, hint.goalAt!.y)}
          >
            {hint.goal.startsWith("Halte") ? "Nächste Stadt zeigen" : "Festung zeigen"}
          </button>
        )}
        {lesson && (
          <p data-testid="first-steps" className="mt-2 flex items-center gap-2 border-t border-gold/25 pt-2 text-[12px] text-parchment/75">
            Erste Schritte
            <span className="flex gap-1" aria-hidden="true">
              {Array.from({ length: lesson.total }, (_, i) => <i key={i} className={`h-1.5 w-3 rounded-sm ${i < lesson.done ? "bg-amber-400" : "bg-parchment/20"}`} />)}
            </span>
            {lesson.done} von {lesson.total}
          </p>
        )}
        <p className="mt-1.5 text-amber-100">Nächster Schritt: {hint.step}.</p>
        {lesson && <p className="mt-1 leading-snug text-parchment/85">{lesson.how}</p>}
        {hint.at && (
          <button
            type="button"
            className="km-medieval-btn mt-1.5 rounded px-2.5 py-1 font-semibold text-amber-200"
            onClick={() => onShowGoal(hint.at!.x, hint.at!.y)}
          >
            Auf der Karte zeigen
          </button>
        )}
        {ride && (
          <button
            type="button"
            data-testid="hud-goal-ride"
            className="km-medieval-btn mt-1.5 ml-1.5 rounded px-2.5 py-1 font-semibold text-amber-200"
            onClick={() => {
              if (window.innerWidth < 640) setGoalOpen(false); // Auf dem Handy läge der Kasten sonst über dem Heer.
              (hint.ride ? onRide : onMarch)(ride.x, ride.y);
            }}
          >
            Hinreiten
          </button>
        )}
        {lesson && (
          <button
            type="button"
            className="ml-auto mt-1.5 block text-[12px] text-parchment/65 underline underline-offset-2 hover:text-parchment"
            onClick={() => { setStepsOff(true); try { localStorage.setItem("kronmark-steps-off", "1"); } catch { /* gilt dann nur bis zum nächsten Laden */ } }}
          >
            Hilfe ausblenden
          </button>
        )}
      </details>

      {/* ANCHOR 2: Compact Bottom-Left Dock (Hero Card + Framed Minimap) */}
      <section
        data-hud-anchor="bottom-left"
        className="pointer-events-auto fixed bottom-3 left-3 flex items-end gap-2.5"
      >
        <div className="km-medieval-panel w-[300px] rounded-md p-2.5 text-parchment">
          <PartyBar state={state} unitSpriteSrc={unitSpriteSrc} onSelect={onSelectParty} className="mb-2" />
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              data-testid="hud-hero-sheet-btn"
              onClick={() => onOpenHeroSheet("tree")}
              title="Heldenbogen, Talente & Ausrüstung (H)"
              className="group flex min-w-0 flex-1 items-center gap-2 rounded border border-transparent p-0.5 text-left transition hover:border-gold/45 hover:bg-gold/10"
            >
              <span className="km-medallion relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-amber-200 group-hover:border-amber-300">
                {hero.troop ? <PartyFace hero={hero} size={34} unitSpriteSrc={unitSpriteSrc} /> : <HeroPortrait look={hero.look} size={34} faction={hero.faction} crest={hero.crest} />}
                {unspentHeroPoints > 0 && (
                  <span
                    data-testid="hud-hero-unspent-badge"
                    className="absolute -top-1.5 -right-1.5 flex h-4 min-w-4 items-center justify-center rounded-full border border-amber-200 bg-amber-500 px-1 text-[12px] font-bold tabular-nums text-black shadow-[0_0_8px_rgba(245,158,11,0.75)]"
                  >
                    +{unspentHeroPoints}
                  </span>
                )}
              </span>
              <div className="min-w-0">
                <p className="truncate font-serif text-sm font-semibold text-parchment group-hover:text-gold">{hero.name}</p>
                <p className="whitespace-nowrap text-[12px] text-gold/90">{hero.troop ? "Rotte ohne Held" : <>Stufe {hero.level}<span className="pointer-coarse:hidden"> · Heldenbogen</span></>}</p>
              </div>
            </button>
            <button type="button" data-testid="hud-army-btn" onClick={() => onOpenHeroSheet("army")} title="Truppen ansehen, teilen und zusammenlegen" className="km-medieval-btn shrink-0 rounded px-2 py-1 text-[12px] font-semibold text-amber-200">
              Heer
            </button>
            <div className="km-medieval-inset shrink-0 rounded px-2 py-0.5 text-[12px] font-semibold tabular-nums text-amber-200">
              {hero.mp}/{mpCap} MP
            </div>
          </div>

          {/* MP Bar */}
          <div className="km-medieval-inset mt-2 h-2 w-full overflow-hidden rounded-full">
            <div
              className="h-full rounded-full bg-gradient-to-r from-amber-700 via-amber-400 to-yellow-200 transition-all duration-300"
              style={{ width: String(mpPct) + "%" }}
            />
          </div>

          {/* Compact Stance Toggle */}
          <div className="mt-2.5 grid grid-cols-[1fr_1.2fr_1fr] gap-1" role="group" aria-label="Marschhaltung">
            {stances.map(({ id, label, Icon }) => {
              const active = curStance === id;
              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onChangeStance(id)}
                  className={
                    "km-medieval-btn flex items-center justify-center gap-1 px-1.5 py-1 text-[12px] font-medium transition " +
                    (active
                      ? "km-pressed text-amber-100"
                      : "text-parchment/75 hover:text-amber-100")
                  }
                >
                  <Icon className="size-3 shrink-0" aria-hidden />
                  <span className="truncate">{label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <OverworldMinimap state={state} onSelectTile={onMinimapSelect} onOpenOverview={onOpenOverview} />
      </section>

      {/* ANCHOR 3: Compact Bottom-Right Dock (5 Action Buttons + End Turn) */}
      <section
        data-hud-anchor="bottom-right"
        className="pointer-events-auto fixed right-3 bottom-3 flex items-center gap-2"
      >
        <div className="km-medieval-panel flex items-center gap-1 rounded-md p-1.5">
          {navButtons.map(({ id, label, badge, pendingAct, onClick }) => (
            <button
              key={id}
              type="button"
              onClick={onClick}
              aria-current={lesson?.button === id ? "step" : undefined}
              data-testid={id === "quest" && pendingAct != null ? "hud-campaign-pulse" : undefined}
              className={`relative flex flex-col items-center justify-center gap-0.5 rounded px-2.5 py-1.5 text-[12px] font-medium text-parchment/90 transition hover:bg-white/8 hover:text-gold${lesson ? (lesson.button === id ? " km-campaign-pulse" : "") : id === "quest" && pendingAct != null ? " km-campaign-pulse" : ""}`}
            >
              {pendingAct != null ? (
                <span
                  data-campaign-badge="pending"
                  className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full border border-[#090d16] bg-amber-400 px-1 text-[12px] font-bold text-[#090d16] shadow-[0_0_8px_rgba(245,158,11,0.85)]"
                  title={`Kampagnen-Entscheidung Akt ${pendingAct} offen`}
                >
                  {pendingAct}
                </span>
              ) : badge ? (
                <span
                  className="absolute top-1 right-1.5 h-1.5 w-1.5 rounded-full bg-amber-400 shadow-[0_0_8px_#f59e0b]"
                  aria-hidden
                />
              ) : null}
              <img src={`${import.meta.env.BASE_URL}game/ui/zeichen-${label.toLowerCase()}.webp`} alt="" className="size-7" />
              <span>{label}</span>
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={onEndTurn}
          aria-current={lesson?.button === "end" ? "step" : undefined}
          className={`km-endturn-btn relative flex h-12 items-center gap-2 rounded-md px-4 font-serif text-xs font-bold tracking-wider text-amber-100 uppercase transition active:scale-[0.98]${lesson?.button === "end" ? " km-campaign-pulse" : ""}`}
        >
          <span className="text-left">
            Zug beenden
            {levyDe ? <span data-testid="court-levy" title={levyDe} className="block font-sans tracking-normal text-amber-200 normal-case">{levyDe.split(" (")[0]}</span> : null}
          </span>
          <ArrowRight className="size-4 text-amber-200" aria-hidden />
        </button>
      </section>
    </div>
  );
});
