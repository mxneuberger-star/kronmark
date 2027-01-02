import { keystoneEase } from "@/game/ways";
import { Fragment, memo, useMemo, useState } from "react";
import { ArmyPanel, type ArmyPanelProps } from "@/components/ArmyPanel";
import { HeroLookFigure } from "@/components/CharacterCreatorOverlay";
import { Award, Shield, Sparkles, Swords, X } from "lucide-react";
import {
  ARTS,
  GEAR_SET_IDS,
  GEAR_SETS,
  HERO_ATTR_BREAKPOINT,
  HERO_ATTR_CAP,
  HERO_ATTR_DEFS,
  HERO_ATTR_IDS,
  HERO_CLASSES,
  HERO_KEYSTONES,
  MAX_HERO_KEYSTONES,
  PLAYABLE_FACTIONS,
  SKILLS,
  SLOT_LABEL,
  TALENT_BRANCH_IDS,
  TALENT_KEYSTONE_REQ_POINTS,
  TALENT_TIER2_REQ_POINTS,
  TALENT_TREE,
  type HeroAttrId,
  type HeroKeystoneId,
  type SkillId,
  type SlotId,
} from "@/game/content";
import {
  canUnlockKeystone,
  canUnlockTalent,
  computeHeroDerivedStats,
  equipPreview,
  getTalentBranchPoints,
  normalizeHeroAttributes,
  rank,
  unequipPreview,
  type EquipPreviewResult,
  type Game,
} from "@/game/engine";

const PAPERDOLL_SLOTS: readonly SlotId[] = ["helm", "weapon", "shield", "armor", "boots", "relic"];

type SheetTab = "tree" | "gear" | "army";

export interface HeroSheetModalProps extends Omit<ArmyPanelProps, "state"> {
  state: Game;
  initialTab?: SheetTab;
  onClose: () => void;
  onSpendAttr: (attr: HeroAttrId) => void;
  onSpendTalent: (skillId: SkillId) => void;
  onUnlockKeystone: (keystoneId: HeroKeystoneId) => void;
  onEquipBagIndex: (bagIndex: number) => void;
  onUnequipSlot: (slot: SlotId) => void;
}

export const HeroSheetModal = memo(function HeroSheetModal({
  state,
  initialTab = "tree",
  onClose,
  onSpendAttr,
  onSpendTalent,
  onUnlockKeystone,
  onEquipBagIndex,
  onUnequipSlot,
  unitSpriteSrc,
  onSplit,
  onMerge,
  onSend,
  onHand,
}: HeroSheetModalProps) {
  const [picked, setTab] = useState<SheetTab>(initialTab);
  const [hoverBagIdx, setHoverBagIdx] = useState<number | null>(null);
  const [hoverSlot, setHoverSlot] = useState<SlotId | null>(null);

  const hero = state.players[state.turn].hero;
  // Ein Trupp ohne Held hat weder Talente noch Ausrüstung.
  const tab = hero.troop ? "army" : picked;
  const attrs = useMemo(() => normalizeHeroAttributes(hero.attrs), [hero.attrs]);
  const derived = useMemo(() => computeHeroDerivedStats(hero), [hero]);
  const unspentAttr = hero.unspentAttrPoints ?? 0;
  const unspentTalent = hero.unspentTalentPoints ?? 0;
  const ownedKeystones = hero.keystones ?? [];
  const clsDef = hero.classId ? HERO_CLASSES[hero.classId] : null;
  const facName = hero.faction ? PLAYABLE_FACTIONS[hero.faction]?.name ?? "Kronmark" : "Kronmark";

  const preview: EquipPreviewResult | null = useMemo(() => {
    if (hoverBagIdx !== null && hoverBagIdx >= 0 && hoverBagIdx < hero.bag.length) {
      return equipPreview(state, hoverBagIdx);
    }
    if (hoverSlot && hero.worn[hoverSlot]) {
      return unequipPreview(state, hoverSlot);
    }
    return null;
  }, [state, hero.bag.length, hero.worn, hoverBagIdx, hoverSlot]);

  const deltaRows: Array<{ label: string; before: number; after: number; delta: number; suffix?: string }> = preview
    ? [
        { label: "Angriff", before: preview.before.attack, after: preview.after.attack, delta: preview.delta.attack },
        { label: "Verteidigung", before: preview.before.defense, after: preview.after.defense, delta: preview.delta.defense },
        { label: "Max-Mana", before: preview.before.maxMana, after: preview.after.maxMana, delta: preview.delta.maxMana },
        { label: "Mana-Regen", before: preview.before.manaRegen, after: preview.after.manaRegen, delta: preview.delta.manaRegen },
        { label: "Zaubermacht", before: preview.before.spellPowerPct, after: preview.after.spellPowerPct, delta: preview.delta.spellPowerPct, suffix: "%" },
        { label: "Marsch", before: preview.before.march, after: preview.after.march, delta: preview.delta.march },
        { label: "Moral", before: preview.before.morale, after: preview.after.morale, delta: preview.delta.morale },
        { label: "Initiative", before: preview.before.initiative, after: preview.after.initiative, delta: preview.delta.initiative },
        { label: "Sicht", before: preview.before.sightBonus, after: preview.after.sightBonus, delta: preview.delta.sightBonus },
      ].filter((r) => r.delta !== 0)
    : [];

  return (
    <div
      data-testid="hero-sheet-modal"
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/82 p-3"
      onClick={onClose}
    >
      <div
        className="km-stone-panel flex h-[min(720px,calc(100vh-24px))] w-full max-w-[1180px] flex-col overflow-hidden p-4 text-parchment"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="flex flex-wrap items-center justify-between gap-2 border-b border-gold/25 pb-2.5">
          <div className="flex items-center gap-2">
            {hero.look ? <HeroLookFigure look={hero.look} size={56} faction={hero.faction} crest={hero.crest} /> : null}
          <div>
            <h2 className="font-serif text-lg font-bold leading-tight text-parchment">
              {hero.name}
              {hero.epithet ? <span className="ml-1.5 text-sm font-normal text-gold/85">{hero.epithet}</span> : null}
            </h2>
            <p className="text-[12px] text-muted">
              {hero.troop ? "Rotte ohne Held" : <>Stufe {hero.level} · {facName}
              {clsDef ? " · " + clsDef.name : ""} · Meisterfähigkeiten {ownedKeystones.length}/{MAX_HERO_KEYSTONES}</>}
            </p>
          </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 rounded-sm border border-gold/30 bg-black/50 p-0.5" role="tablist" hidden={hero.troop}>
              <button
                type="button"
                role="tab"
                aria-selected={tab === "tree"}
                data-testid="hero-tab-tree"
                onClick={() => setTab("tree")}
                className={
                  "flex items-center gap-1.5 rounded-xs px-3 py-1 text-xs font-bold uppercase tracking-wider transition max-sm:px-1.5 max-sm:tracking-normal " +
                  (tab === "tree" ? "bg-gold/22 text-gold" : "text-parchment/70 hover:text-parchment")
                }
              >
                <Sparkles className="h-3.5 w-3.5 max-sm:hidden" />
                <span>Talentbaum</span>
                {unspentAttr + unspentTalent > 0 && (
                  <span className="rounded-xs bg-amber-400 px-1.5 py-0.5 text-[12px] font-extrabold text-black">
                    +{unspentAttr + unspentTalent}
                  </span>
                )}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={tab === "gear"}
                data-testid="hero-tab-gear"
                onClick={() => setTab("gear")}
                className={
                  "flex items-center gap-1.5 rounded-xs px-3 py-1 text-xs font-bold uppercase tracking-wider transition max-sm:px-1.5 max-sm:tracking-normal " +
                  (tab === "gear" ? "bg-gold/22 text-gold" : "text-parchment/70 hover:text-parchment")
                }
              >
                <Shield className="h-3.5 w-3.5 max-sm:hidden" />
                <span>Ausrüstung ({Object.values(hero.worn).filter(Boolean).length}/6)</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={tab === "army"}
                data-testid="hero-tab-army"
                onClick={() => setTab("army")}
                className={
                  "flex items-center gap-1.5 rounded-xs px-3 py-1 text-xs font-bold uppercase tracking-wider transition max-sm:px-1.5 max-sm:tracking-normal " +
                  (tab === "army" ? "bg-gold/22 text-gold" : "text-parchment/70 hover:text-parchment")
                }
              >
                <Swords className="h-3.5 w-3.5 max-sm:hidden" />
                <span>Truppen ({hero.army.length})</span>
              </button>
            </div>

            <button
              type="button"
              data-testid="hero-sheet-close"
              onClick={onClose}
              title="Schließen (Esc)"
              className="flex h-8 w-8 items-center justify-center rounded-sm border border-white/15 bg-black/50 text-parchment/80 hover:border-gold hover:text-gold"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </header>

        {tab === "army" && <ArmyPanel state={state} unitSpriteSrc={unitSpriteSrc} onSplit={onSplit} onMerge={onMerge} onSend={onSend} onHand={onHand} />}

        {tab === "tree" && (
          <div data-testid="hero-panel-tree" className="mt-2.5 flex min-h-0 flex-1 flex-col gap-2.5 overflow-y-auto">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-sm border border-gold/25 bg-black/35 px-3 py-2">
              <div className="grid flex-1 basis-full grid-cols-2 sm:grid-cols-3 lg:basis-0 lg:grid-cols-5 gap-1.5">
                {HERO_ATTR_IDS.map((id) => {
                  const def = HERO_ATTR_DEFS[id];
                  const val = attrs[id] ?? 0;
                  const bp = val >= HERO_ATTR_BREAKPOINT;
                  const canAdd = unspentAttr > 0 && val < HERO_ATTR_CAP;
                  return (
                    <div
                      key={id}
                      data-testid={"sheet-attr-" + id}
                      title={def.perPoint + " · " + def.breakpointDesc}
                      className={
                        "flex items-center justify-between rounded-xs border px-2 py-1 " +
                        (bp ? "border-gold/70 bg-gold/12" : "border-white/10 bg-black/45")
                      }
                    >
                      <div className="min-w-0">
                        <div className="truncate text-[12px] font-semibold text-muted">{def.name}</div>
                        <div className="flex items-center gap-1">
                          <span className="text-xs font-bold tabular-nums text-parchment">{val}</span>
                          {bp && <span className="text-[12px] font-bold text-amber-300" title="Meisterschaft ab 4 Punkten">Meisterschaft</span>}
                        </div>
                      </div>
                      <button
                        type="button"
                        data-testid={"sheet-attr-plus-" + id}
                        disabled={!canAdd}
                        onClick={() => onSpendAttr(id)}
                        className={
                          "flex h-6 w-6 shrink-0 items-center justify-center rounded-xs border text-xs font-bold transition " +
                          (canAdd
                            ? "border-amber-300 bg-amber-400/20 text-amber-200 hover:bg-amber-400/35"
                            : "border-white/10 bg-black/30 text-muted/40")
                        }
                      >
                        +
                      </button>
                    </div>
                  );
                })}
              </div>

              <div className="flex items-center gap-2 text-[12px]">
                <span className="rounded-xs border border-gold/40 bg-black/50 px-2 py-1 tabular-nums">
                  Attributpunkte: <strong className={unspentAttr > 0 ? "text-amber-300" : "text-parchment"}>{unspentAttr}</strong>
                </span>
                <span className="rounded-xs border border-gold/40 bg-black/50 px-2 py-1 tabular-nums">
                  Talentpunkte: <strong className={unspentTalent > 0 ? "text-amber-300" : "text-parchment"}>{unspentTalent}</strong>
                </span>
              </div>
            </div>

            <div className="grid min-h-0 flex-1 grid-cols-1 sm:grid-cols-3 gap-3">
              {TALENT_BRANCH_IDS.map((bid) => {
                const branch = TALENT_TREE[bid];
                const branchPts = getTalentBranchPoints(hero, bid);
                const keyReq = TALENT_KEYSTONE_REQ_POINTS - keystoneEase(state.players[state.turn], bid);
                const chosenInBranch = branch.keystones.find((k) => ownedKeystones.includes(k)) ?? null;

                const renderNode = (sid: SkillId) => {
                  const def = SKILLS[sid];
                  const cur = rank(hero, sid);
                  const maxed = cur >= def.max;
                  const check = canUnlockTalent(hero, sid);
                  const locked = !maxed && !check.ok && cur === 0;
                  const borderCls = maxed
                    ? "border-amber-300 bg-gold/20"
                    : check.ok
                      ? "border-gold bg-gold/10 hover:bg-gold/18 cursor-pointer"
                      : cur > 0
                        ? "border-amber-500/60 bg-amber-950/25"
                        : "border-white/10 bg-black/40 opacity-60";

                  return (
                    <button
                      key={sid}
                      type="button"
                      data-testid={"talent-node-" + sid}
                      disabled={!check.ok}
                      onClick={() => onSpendTalent(sid)}
                      title={check.ok ? def.blurb : check.reason ?? def.blurb}
                      className={"flex flex-col justify-between rounded-sm border p-2 text-left transition " + borderCls}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="truncate text-xs font-bold text-parchment">{def.name}</span>
                        <span className="shrink-0 rounded-xs bg-black/60 px-1.5 py-0.5 text-[12px] font-bold tabular-nums text-gold">
                          {cur}/{def.max}
                        </span>
                      </div>
                      <p className="mt-1 text-[12px] leading-tight text-parchment/75">{def.blurb}</p>
                      <div className="mt-1 flex flex-wrap items-center justify-between text-[12px]">
                        <span className="text-sky-300/90">{def.synergy ? "Passt zu: " + def.synergy : ""}</span>
                        <span className={maxed ? "font-bold text-amber-300" : locked ? "text-muted" : "text-gold"}>
                          {maxed ? "VOLL AUSGEBAUT" : check.ok ? "FREISCHALTBAR" : cur > 0 ? "AKTIV" : "GESPERRT"}
                        </span>
                      </div>
                    </button>
                  );
                };

                return (
                  <section
                    key={bid}
                    data-testid={"talent-branch-" + bid}
                    className="flex flex-col justify-between rounded-sm border border-gold/25 bg-black/35 p-2.5"
                  >
                    <div className="flex items-center justify-between border-b border-white/10 pb-1.5">
                      <h3 className="font-serif text-xs font-bold uppercase tracking-wider text-gold">{branch.label}</h3>
                      <span className="rounded-xs border border-gold/35 bg-black/50 px-1.5 py-0.5 text-[12px] font-bold tabular-nums text-parchment">
                        {branchPts} Pkt.
                      </span>
                    </div>

                    <div className="mt-1.5">
                      <div className="mb-1 text-[12px] font-semibold uppercase tracking-widest text-muted">Stufe 1 · Basis</div>
                      <div className="grid grid-cols-2 gap-1.5">{branch.tier1.map(renderNode)}</div>
                    </div>

                    <div className="flex items-center justify-center py-0.5">
                      <svg width="120" height="12" viewBox="0 0 120 12" aria-hidden className="text-gold/45">
                        <path d="M30 0 V6 H90 V0 M60 6 V12" fill="none" stroke="currentColor" strokeWidth="1.2" />
                      </svg>
                    </div>

                    <div>
                      <div className="mb-1 flex items-center justify-between text-[12px] font-semibold uppercase tracking-widest">
                        <span className="text-muted">Stufe 2 · Spezialisierung</span>
                        <span className={branchPts >= TALENT_TIER2_REQ_POINTS ? "text-emerald-300" : "text-amber-300/80"}>
                          {Math.min(branchPts, TALENT_TIER2_REQ_POINTS)}/{TALENT_TIER2_REQ_POINTS} Pkt.
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-1.5">{branch.tier2.map(renderNode)}</div>
                    </div>

                    <div className="flex items-center justify-center py-0.5">
                      <svg width="120" height="12" viewBox="0 0 120 12" aria-hidden className="text-gold/45">
                        <path d="M30 0 V6 H90 V0 M60 6 V12" fill="none" stroke="currentColor" strokeWidth="1.2" />
                      </svg>
                    </div>

                    <div>
                      <div className="mb-1 flex items-center justify-between text-[12px] font-semibold uppercase tracking-widest">
                        <span className="text-amber-300">Stufe 3 · Meisterfähigkeit (1 aus 2)</span>
                        <span className={branchPts >= keyReq ? "text-emerald-300" : "text-amber-300/80"}>
                          {Math.min(branchPts, keyReq)}/{keyReq} Pkt.
                        </span>
                      </div>
                      <div className="grid grid-cols-[1fr_auto_1fr] items-stretch gap-1">
                        {branch.keystones.map((kid, idx) => {
                          const kdef = HERO_KEYSTONES[kid];
                          const owned = ownedKeystones.includes(kid);
                          const lockedBySibling = chosenInBranch !== null && chosenInBranch !== kid;
                          const check = canUnlockKeystone(hero, kid, state.players[state.turn]);
                          const cardCls = owned
                            ? "border-amber-300 bg-gold/22"
                            : lockedBySibling
                              ? "border-rose-900/60 bg-black/55 opacity-45"
                              : check.ok
                                ? "border-gold bg-gold/12 hover:bg-gold/20 cursor-pointer"
                                : "border-white/10 bg-black/40 opacity-60";

                          return (
                            <Fragment key={kid}>
                              {idx === 1 && (
                                <div className="flex items-center justify-center px-0.5 text-[12px] font-bold text-gold/70">
                                  ODER
                                </div>
                              )}
                              <button
                                type="button"
                                data-testid={"keystone-" + kid}
                                disabled={!check.ok}
                                onClick={() => onUnlockKeystone(kid)}
                                title={check.ok ? kdef.blurb : check.reason ?? kdef.blurb}
                                className={"flex flex-col justify-between rounded-sm border p-2 text-left transition " + cardCls}
                              >
                                <div className="flex items-center justify-between gap-1">
                                  <span className="truncate text-[12px] font-bold text-parchment">{kdef.name}</span>
                                  {owned && <Award className="h-3.5 w-3.5 shrink-0 text-amber-300" />}
                                </div>
                                <p className="mt-0.5 text-[12px] leading-tight text-parchment/75">{kdef.blurb}</p>
                                <div className="mt-1 flex flex-wrap items-center justify-between text-[12px]">
                                  <span className="text-sky-300/85">{kdef.synergy}</span>
                                  <span className={owned ? "font-bold text-amber-300" : lockedBySibling ? "text-rose-400" : "text-muted"}>
                                    {owned ? "AKTIV" : lockedBySibling ? "GESPERRT" : check.ok ? "WÄHLEN" : keyReq + "+ PKT"}
                                  </span>
                                </div>
                              </button>
                            </Fragment>
                          );
                        })}
                      </div>
                    </div>
                  </section>
                );
              })}
            </div>
          </div>
        )}

        {tab === "gear" && (
          <div data-testid="hero-panel-gear" className="mt-2.5 grid min-h-0 flex-1 grid-cols-1 gap-3 lg:grid-cols-[330px_minmax(0,1fr)_310px]">
            <section className="flex flex-col justify-between rounded-sm border border-gold/25 bg-black/35 p-3">
              <div>
                <div className="flex items-center justify-between border-b border-white/10 pb-1.5">
                  <h3 className="font-serif text-xs font-bold uppercase tracking-wider text-gold">Ausrüstung · 6 Plätze</h3>
                  <span className="text-[12px] text-muted">Auswählen = Ablegen</span>
                </div>

                <div className="mt-2.5 grid grid-cols-2 gap-2">
                  {PAPERDOLL_SLOTS.map((slot) => {
                    const artId = hero.worn[slot];
                    const art = artId ? ARTS[artId] : null;
                    return (
                      <button
                        key={slot}
                        type="button"
                        data-testid={"paperdoll-slot-" + slot}
                        disabled={!art}
                        onMouseEnter={() => { setHoverBagIdx(null); setHoverSlot(slot); }}
                        onFocus={() => { setHoverBagIdx(null); setHoverSlot(slot); }}
                        onMouseLeave={() => setHoverSlot(null)}
                        onClick={() => {
                          if (art) {
                            onUnequipSlot(slot);
                            setHoverSlot(null);
                          }
                        }}
                        className={
                          "flex flex-col justify-between rounded-sm border p-2 text-left transition " +
                          (art
                            ? "border-gold/65 bg-gold/12 hover:border-amber-300 hover:bg-gold/20"
                            : "border-white/10 bg-black/40 opacity-60")
                        }
                      >
                        <span className="text-[12px] font-bold uppercase tracking-widest text-gold/80">{SLOT_LABEL[slot]}</span>
                        <span className="mt-1 truncate text-xs font-bold text-parchment">{art ? art.name : "Leer"}</span>
                        <span className="mt-0.5 truncate text-[12px] text-muted">
                          {art?.setId ? GEAR_SETS[art.setId].name : art?.sourceTag ?? "Kein Gegenstand"}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-3 border-t border-white/10 pt-2">
                <p className="text-[12px] font-semibold uppercase tracking-wider text-gold/80">Ausrüstungssätze (2 Teile)</p>
                <div className="mt-1.5 space-y-1.5">
                  {GEAR_SET_IDS.map((sid) => {
                    const def = GEAR_SETS[sid];
                    const prog = derived.setProgress[sid];
                    return (
                      <div
                        key={sid}
                        data-testid={"set-pill-" + sid}
                        className={
                          "rounded-xs border px-2 py-1.5 " +
                          (prog.active ? "border-amber-300 bg-amber-400/15" : "border-white/10 bg-black/45")
                        }
                      >
                        <div className="flex items-center justify-between text-[12px]">
                          <span className="font-bold text-parchment">{def.name}</span>
                          <span className={prog.active ? "font-extrabold text-amber-300" : "text-muted"}>
                            {prog.equipped}/2 {prog.active ? "AKTIV" : ""}
                          </span>
                        </div>
                        <p className="mt-0.5 text-[12px] text-parchment/75">{def.blurb}</p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>

            <section className="flex flex-col rounded-sm border border-gold/25 bg-black/35 p-3">
              <div className="flex items-center justify-between border-b border-white/10 pb-1.5">
                <h3 className="font-serif text-xs font-bold uppercase tracking-wider text-gold">
                  Beutel ({hero.bag.length}/6)
                </h3>
                <span className="text-[12px] text-muted">Auswählen zum Anlegen / Tauschen</span>
              </div>

              {hero.bag.length === 0 ? (
                <div className="flex flex-1 items-center justify-center text-center text-xs text-muted">
                  Beutel ist leer. Finde Ausrüstung in Ruinen, Kämpfen oder der Festungs-Schmiede.
                </div>
              ) : (
                <div className="mt-2 space-y-1.5">
                  {hero.bag.map((artId, idx) => {
                    const art = ARTS[artId];
                    const selected = hoverBagIdx === idx;
                    return (
                      <button
                        key={artId + "-" + String(idx)}
                        type="button"
                        data-testid={"bag-item-" + String(idx)}
                        onMouseEnter={() => { setHoverSlot(null); setHoverBagIdx(idx); }}
                        onFocus={() => { setHoverSlot(null); setHoverBagIdx(idx); }}
                        onMouseLeave={() => setHoverBagIdx(null)}
                        onClick={() => {
                          onEquipBagIndex(idx);
                          setHoverBagIdx(null);
                        }}
                        className={
                          "flex w-full items-center justify-between gap-2 rounded-sm border px-3 py-2 text-left transition " +
                          (selected
                            ? "border-gold bg-gold/16"
                            : "border-white/12 bg-black/45 hover:border-gold/65 hover:bg-gold/10")
                        }
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <span className="truncate text-xs font-bold text-parchment">{art.name}</span>
                            <span className="rounded-xs border border-white/15 bg-black/60 px-1.5 py-0.5 text-[12px] uppercase text-gold/90">
                              {SLOT_LABEL[art.slot]}
                            </span>
                            {art.sourceTag && (
                              <span className="rounded-xs bg-white/6 px-1.5 py-0.5 text-[12px] text-muted">{art.sourceTag}</span>
                            )}
                          </div>
                          <p className="mt-0.5 text-[12px] text-parchment/75">{art.blurb}</p>
                        </div>
                        <span className="shrink-0 rounded-xs border border-gold/50 bg-gold/12 px-2 py-1 text-[12px] font-bold uppercase text-gold">
                          {hero.worn[art.slot] ? "Tauschen" : "Anlegen"}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </section>

            <aside
              data-testid="gear-preview-card"
              className="flex flex-col justify-between rounded-sm border border-gold/35 bg-black/35 p-3"
            >
              {preview ? (
                <div className="space-y-2.5">
                  <div className="border-b border-gold/20 pb-2">
                    <div className="text-[12px] font-bold uppercase tracking-wider text-gold">
                      {preview.bagIndex >= 0 ? "Anlegen-Vorschau" : "Ablegen-Vorschau"} · {SLOT_LABEL[preview.slot]}
                    </div>
                    <h4 className="mt-0.5 font-serif text-sm font-bold text-parchment">{ARTS[preview.artId].name}</h4>
                    {preview.bagIndex >= 0 && preview.replacedArtId && (
                      <p className="text-[12px] text-muted">Ersetzt: {ARTS[preview.replacedArtId].name}</p>
                    )}
                    <p className="mt-1 text-[12px] leading-snug text-parchment/85">{ARTS[preview.artId].blurb}</p>
                  </div>

                  <div>
                    <p className="text-[12px] font-semibold uppercase tracking-wider text-muted">Werte-Änderung</p>
                    {deltaRows.length === 0 ? (
                      <p className="mt-1 text-[12px] text-muted">Nur Regel- oder Sondereffekt (keine Basiswert-Änderung).</p>
                    ) : (
                      <div className="mt-1 space-y-1">
                        {deltaRows.map((r) => (
                          <div key={r.label} className="flex items-center justify-between rounded-xs border border-white/10 bg-black/45 px-2 py-1 text-xs">
                            <span className="text-muted">{r.label}</span>
                            <span className="tabular-nums">
                              <span className="text-parchment/70">{r.before}{r.suffix ?? ""} → </span>
                              <strong className="text-parchment">{r.after}{r.suffix ?? ""}</strong>{" "}
                              <span className={r.delta > 0 ? "font-bold text-emerald-300" : "font-bold text-rose-400"}>
                                ({r.delta > 0 ? "+" + String(r.delta) : String(r.delta)}{r.suffix ?? ""})
                              </span>
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {(preview.setsActivated.length > 0 || preview.setsDeactivated.length > 0) && (
                    <div className="space-y-1 border-t border-white/10 pt-2">
                      {preview.setsActivated.map((sid) => (
                        <div key={sid} className="rounded-xs border border-amber-300/70 bg-amber-400/15 px-2 py-1 text-[12px] text-amber-200">
                          Satz vollständig: <strong>{GEAR_SETS[sid].name}</strong> (1/2 → 2/2 AKTIV)
                        </div>
                      ))}
                      {preview.setsDeactivated.map((sid) => (
                        <div key={sid} className="rounded-xs border border-rose-500/60 bg-rose-950/35 px-2 py-1 text-[12px] text-rose-300">
                          Satz zerrissen: <strong>{GEAR_SETS[sid].name}</strong> (2/2 → 1/2)
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-2.5">
                  <div className="border-b border-gold/20 pb-2">
                    <div className="flex items-center gap-1.5 text-[12px] font-bold uppercase tracking-wider text-gold">
                      <Swords className="h-3.5 w-3.5" />
                      <span>Aktuelle Heldenwerte</span>
                    </div>
                    <p className="mt-0.5 text-[12px] text-muted">
                      Fahre über einen Gegenstand im Beutel oder auf einem Ausrüstungsplatz für die exakte Vorher→Nachher-Vorschau.
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-1.5 text-xs">
                    {(
                      [
                        ["Angriff", String(derived.attack)],
                        ["Verteidigung", String(derived.defense)],
                        ["Max-Mana", String(derived.maxMana) + " (+" + String(derived.manaRegen) + "/Tag)"],
                        ["Zaubermacht", "+" + String(derived.spellPowerPct) + "%"],
                        ["Marsch", String(derived.march) + " MP"],
                        ["Moral", derived.morale >= 0 ? "+" + String(derived.morale) : String(derived.morale)],
                        ["Initiative", "+" + String(derived.initiative)],
                        ["Sichtbonus", "+" + String(derived.sightBonus)],
                      ] as const
                    ).map(([lbl, val]) => (
                      <div key={lbl} className="flex items-center justify-between rounded-xs border border-white/10 bg-black/45 px-2 py-1">
                        <span className="text-[12px] text-muted">{lbl}</span>
                        <span className="font-bold tabular-nums text-parchment">{val}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="border-t border-white/10 pt-2 text-[12px] text-muted">
                Die Vorschau zeigt genau die Werte, die nach dem Anlegen oder Ablegen gelten.
              </div>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
});