import { memo, useMemo, useState } from "react";
import { Check, ChevronLeft, ChevronRight, Dices, Shield, Sparkles, Swords, User, Users } from "lucide-react";
import {
  HERO_ATTR_BREAKPOINT,
  HERO_ATTR_DEFS,
  HERO_ATTR_IDS,
  HERO_ATTR_START_MAX,
  HERO_CLASS_IDS,
  HERO_CLASSES,
  HERO_ORIGIN_IDS,
  HERO_ORIGINS,
  HERO_POINT_BUY_BUDGET,
  PLAYABLE_FACTION_IDS,
  PLAYABLE_FACTIONS,
  SKILLS,
  type HeroAttrId,
  type HeroAttributes,
  type HeroClassId,
  type HeroOriginId,
  type PlayableFactionId,
} from "@/game/content";
import {
  HERO_BASE_START_MANA,
  HERO_BASE_START_SPELLS,
  computeHeroDerivedStats,
  normalizeHeroAttributes,
  type Difficulty,
  type GameMode,
  type Hero,
  type HeroLook,
  type MapBiome,
} from "@/game/engine";

export interface CreatorPlayerDraft {
  name: string;
  crest: string;
  faction: PlayableFactionId;
  origin: HeroOriginId;
  classId: HeroClassId;
  attrs: HeroAttributes;
  look?: HeroLook;
}

export const CREATOR_CRESTS = [
  { id: "krone", label: "Eisenkrone" },
  { id: "asche", label: "Aschesiegel" },
  { id: "rabe", label: "Rabenbanner" },
  { id: "flamme", label: "Runenflamme" },
] as const;

export const CLASS_DEFAULT_ATTRS: Record<HeroClassId, HeroAttributes> = {
  commander: { might: 4, fortitude: 2, arcana: 0, knowledge: 1, command: 3 },
  arcanist: { might: 0, fortitude: 1, arcana: 4, knowledge: 4, command: 1 },
  ranger: { might: 2, fortitude: 1, arcana: 1, knowledge: 2, command: 4 },
  marshal: { might: 2, fortitude: 4, arcana: 0, knowledge: 1, command: 3 },
};

const P1_NAMES = [
  "Vaelen Ascheklinge",
  "Kaelen Eisenwacht",
  "Morwen Blutkrone",
  "Theron Sturmspeer",
  "Isolde Schattenmark",
  "Draven Runenbrecher",
];

const P2_NAMES = [
  "Seraphina Aschevogt",
  "Lyra Glutklinge",
  "Cassian Nebelwart",
  "Valeria Stahlherz",
  "Orin Runenschmied",
  "Nyx Rabenkrone",
];

const MAP_CHOICES: readonly { size: number; label: string }[] = [
  { size: 36, label: "Klein" },
  { size: 84, label: "Mittel" },
  { size: 160, label: "Groß" },
];

export const DEFAULT_LOOK: HeroLook = { armor: "#4b5563", cloak: "#7f1d1d", helm: "ohne" };
const LOOK_SWATCHES = ["#4b5563", "#1f2937", "#7f1d1d", "#1e3a8a", "#14532d", "#78350f", "#d4a24c", "#e5e7eb"] as const;
const HELM_CHOICES = [["krone", "Krone"], ["kapuze", "Kapuze"], ["vollhelm", "Vollhelm"], ["ohne", "Ohne"]] as const;
const BIOME_CHOICES: readonly { id: MapBiome; label: string }[] = [
  { id: "kronmark", label: "Kronmark" },
  { id: "frostmark", label: "Frostmark" },
  { id: "aschewueste", label: "Aschewüste" },
  { id: "blutmoor", label: "Blutmoor" },
];

export function HeroLookFigure({ look, size = 52 }: { look?: HeroLook; size?: number }) {
  const l = look ?? DEFAULT_LOOK;
  return (
    <span className="inline-flex shrink-0 flex-col items-center justify-end" style={{ width: size * 0.8, height: size }}>
      <i className="h-[14%] w-[36%] rounded-t-full" style={{ background: l.helm === "krone" ? "#e2b84a" : l.helm === "ohne" ? "#c8a27a" : l.helm === "kapuze" ? l.cloak : l.armor }} />
      <i className="h-[12%] w-[30%] rounded-full bg-[#c8a27a]" />
      <i className="h-[46%] w-[78%] rounded-sm border-x-[5px]" style={{ background: l.armor, borderColor: l.cloak }} />
    </span>
  );
}

const DIFF_CHOICES: readonly { id: Difficulty; label: string }[] = [
  { id: "relaxed", label: "Entspannt" },
  { id: "kronmark", label: "Normal" },
  { id: "iron", label: "Eisern" },
];

function sumAttrs(a: HeroAttributes): number {
  return HERO_ATTR_IDS.reduce((acc, id) => acc + (a[id] ?? 0), 0);
}

function buildPreviewHero(draft: CreatorPlayerDraft): Hero {
  const f = PLAYABLE_FACTIONS[draft.faction];
  const cls = HERO_CLASSES[draft.classId];
  const attrs = normalizeHeroAttributes(draft.attrs, true);
  const skills: Hero["skills"] = { [cls.startSkill]: 1 };
  let attack = 2 + f.attackBonus;
  let defense = 2 + f.defenseBonus;
  let maxMp = 18 + f.mpBonus;
  let maxMana = HERO_BASE_START_MANA + f.manaBonus;
  if (draft.origin === "warlord") attack += 2;
  if (draft.origin === "runemage") maxMana += 10;
  if (draft.origin === "pathfinder") {
    maxMp += 3;
    skills.scouting = Math.max(1, skills.scouting ?? 0);
  }
  return {
    name: draft.name.trim() || "Held",
    x: 0,
    y: 0,
    mp: maxMp,
    maxMp,
    attack,
    defense,
    xp: 0,
    level: 1,
    skills,
    bag: [],
    worn: {},
    spent: [],
    trail: false,
    mana: maxMana,
    maxMana,
    spells: [...HERO_BASE_START_SPELLS],
    army: f.startArmy.map((s) => ({ ...s })),
    faction: draft.faction,
    origin: draft.origin,
    classId: draft.classId,
    crest: draft.crest,
    epithet: cls.epithet,
    attrs,
  };
}

export interface CharacterCreatorOverlayProps {
  gameMode: GameMode;
  onChangeGameMode: (m: GameMode) => void;
  mapSize: number;
  onChangeMapSize: (size: number) => void;
  difficulty: Difficulty;
  onChangeDifficulty: (d: Difficulty) => void;
  p1: CreatorPlayerDraft;
  p2: CreatorPlayerDraft;
  onChangeP1: (next: CreatorPlayerDraft) => void;
  onChangeP2: (next: CreatorPlayerDraft) => void;
  onLaunch: () => void;
  biome: MapBiome;
  onChangeBiome: (b: MapBiome) => void;
}

export const CharacterCreatorOverlay = memo(function CharacterCreatorOverlay({
  gameMode,
  onChangeGameMode,
  mapSize,
  onChangeMapSize,
  difficulty,
  onChangeDifficulty,
  p1,
  p2,
  onChangeP1,
  onChangeP2,
  onLaunch,
  biome,
  onChangeBiome,
}: CharacterCreatorOverlayProps) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [activeSlot, setActiveSlot] = useState<0 | 1>(0);
  const [diceIdx, setDiceIdx] = useState<[number, number]>([0, 0]);

  const slot: 0 | 1 = gameMode === "solo" ? 0 : activeSlot;
  const draft = slot === 0 ? p1 : p2;
  const setDraft = slot === 0 ? onChangeP1 : onChangeP2;

  const spent = sumAttrs(draft.attrs);
  const remaining = HERO_POINT_BUY_BUDGET - spent;
  const p1Ready = sumAttrs(p1.attrs) === HERO_POINT_BUY_BUDGET;
  const p2Ready = sumAttrs(p2.attrs) === HERO_POINT_BUY_BUDGET;

  const previewHero = useMemo(() => buildPreviewHero(draft), [draft]);
  const derived = useMemo(() => computeHeroDerivedStats(previewHero), [previewHero]);

  const facDef = PLAYABLE_FACTIONS[draft.faction];
  const origDef = HERO_ORIGINS[draft.origin];
  const clsDef = HERO_CLASSES[draft.classId];
  const crestLabel = CREATOR_CRESTS.find((c) => c.id === draft.crest)?.label ?? "Eisenkrone";

  const rollDeterministicName = () => {
    const pool = slot === 0 ? P1_NAMES : P2_NAMES;
    const nextI = (diceIdx[slot] + 1) % pool.length;
    setDiceIdx((prev) => (slot === 0 ? [nextI, prev[1]] : [prev[0], nextI]));
    setDraft({ ...draft, name: pool[nextI] });
  };

  const adjustAttr = (id: HeroAttrId, delta: 1 | -1) => {
    const cur = draft.attrs[id] ?? 0;
    const nextVal = cur + delta;
    if (nextVal < 0 || nextVal > HERO_ATTR_START_MAX) return;
    if (delta > 0 && remaining <= 0) return;
    setDraft({ ...draft, attrs: { ...draft.attrs, [id]: nextVal } });
  };

  const activeBreakpoints = HERO_ATTR_IDS.filter((id) => (draft.attrs[id] ?? 0) >= HERO_ATTR_BREAKPOINT);

  return (
    <div
      data-testid="kronmark-title-panel"
      className="km-stone-panel km-creator flex w-full max-w-[1300px] flex-col overflow-hidden p-4 text-parchment"
    >
      <div className="km-creator-top flex flex-wrap items-center justify-between gap-2 border-b border-gold/25 pb-2.5">
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              ["solo", "Solo"],
              ["coop", "2 Spieler gemeinsam"],
              ["hotseat", "1v1 am selben PC"],
            ] as const
          ).map(([id, lbl]) => {
            const active = gameMode === id;
            return (
              <button
                key={id}
                type="button"
                data-testid={"mode-btn-" + id}
                onClick={() => onChangeGameMode(id)}
                className={
                  "flex items-center gap-1.5 rounded-sm border px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider transition " +
                  (active
                    ? id === "coop"
                      ? "border-sky-400/85 bg-sky-500/20 text-sky-100"
                      : "border-gold/85 bg-gold/20 text-parchment"
                    : "border-white/12 bg-black/45 text-muted hover:border-gold-dim/50 hover:text-parchment")
                }
              >
                {id === "coop" ? <Users className="h-3.5 w-3.5 text-sky-300" /> : <Swords className="h-3.5 w-3.5 text-gold" />}
                <span>{lbl}</span>
              </button>
            );
          })}

          {gameMode !== "solo" && (
            <div data-testid="coop-player-switch" className="ml-1 flex items-center gap-1 rounded-sm border border-sky-400/35 bg-black/50 p-0.5">
              {(
                [
                  [0, "Spieler 1 · Kommando", p1Ready],
                  [1, gameMode === "coop" ? "Spieler 2 · Verbündeter" : "Spieler 2 · Rivale", p2Ready],
                ] as const
              ).map(([idx, lbl, ready]) => (
                <button
                  key={idx}
                  type="button"
                  data-testid={"creator-slot-" + String(idx + 1)}
                  onClick={() => setActiveSlot(idx)}
                  className={
                    "flex items-center gap-1.5 rounded-xs px-2.5 py-1 text-[11px] font-semibold transition " +
                    (slot === idx
                      ? idx === 0
                        ? "bg-crimson/65 text-parchment ring-1 ring-gold/60"
                        : "bg-sky-600/45 text-sky-100 ring-1 ring-sky-300/70"
                      : "text-parchment/70 hover:text-parchment")
                  }
                >
                  <User className="h-3 w-3" />
                  <span>{lbl}</span>
                  {ready && <Check className="h-3 w-3 text-emerald-400" />}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 text-[10px]">
          <div className="flex items-center gap-1 rounded-sm border border-white/10 bg-black/45 p-0.5">
            <span className="px-1.5 uppercase tracking-wider text-muted">Karte</span>
            {MAP_CHOICES.map(({ size, label }) => (
              <button
                key={size}
                type="button"
                data-testid={"map-size-" + String(size)}
                onClick={() => onChangeMapSize(size)}
                className={
                  "rounded-xs px-2 py-0.5 font-semibold transition " +
                  (mapSize === size ? "bg-crimson/65 text-parchment" : "text-muted hover:text-parchment")
                }
              >
                {label}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-1 rounded-sm border border-white/10 bg-black/45 p-0.5">
            <span className="px-1.5 uppercase tracking-wider text-muted">Schwierigkeit</span>
            {DIFF_CHOICES.map(({ id, label }) => (
              <button
                key={id}
                type="button"
                data-testid={"diff-btn-" + id}
                onClick={() => onChangeDifficulty(id)}
                className={
                  "rounded-xs px-2 py-0.5 font-semibold transition " +
                  (difficulty === id ? "bg-gold/25 text-gold" : "text-muted hover:text-parchment")
                }
              >
                {label}
              </button>
            ))}
          </div>
          <label className="flex items-center gap-1 rounded-sm border border-white/10 bg-black/45 px-1.5 py-0.5 uppercase tracking-wider text-muted">
            Biom
            <select value={biome} onChange={(e) => onChangeBiome(e.target.value as MapBiome)} className="bg-black/60 text-[10px] font-semibold normal-case text-emerald-50 outline-none">
              {BIOME_CHOICES.map(({ id, label }) => (
                <option key={id} value={id} data-testid={"biome-" + id}>{label}</option>
              ))}
            </select>
          </label>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-1 gap-4 lg:grid-cols-[1fr_340px]">
        <div className="flex min-w-0 flex-col justify-between gap-3">
          <div className="grid grid-cols-3 gap-1.5" role="tablist" aria-label="Charaktereditor Schritte">
            {(
              [
                [1, "1 · Identität & Aussehen"],
                [2, "2 · Klasse & Spielweise"],
                [3, "3 · Attribute (" + String(spent) + "/" + String(HERO_POINT_BUY_BUDGET) + ")"],
              ] as const
            ).map(([s, lbl]) => (
              <button
                key={s}
                type="button"
                role="tab"
                aria-selected={step === s}
                data-testid={"creator-step-" + String(s)}
                onClick={() => setStep(s)}
                className={
                  "rounded-sm border px-3 py-1.5 text-left text-[11px] font-bold uppercase tracking-[0.12em] transition " +
                  (step === s
                    ? "border-gold bg-gold/18 text-gold"
                    : "border-white/12 bg-black/45 text-parchment/70 hover:border-gold/45 hover:text-parchment")
                }
              >
                {lbl}
              </button>
            ))}
          </div>

          {step === 1 && (
            <div data-testid="creator-panel-step-1" className="space-y-3">
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-[1fr_auto]">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-gold/85">Name</p>
                  <div className="mt-1 flex gap-1.5">
                    <input
                      type="text"
                      data-testid={slot === 0 ? "p1-name-input" : "p2-name-input"}
                      value={draft.name}
                      onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                      maxLength={28}
                      placeholder={slot === 0 ? "Name Spieler 1" : "Name Spieler 2"}
                      className="min-w-0 flex-1 rounded-sm border border-white/15 bg-black/70 px-2.5 py-1.5 text-xs text-parchment outline-none focus:border-gold"
                    />
                    <button
                      type="button"
                      data-testid="creator-dice-btn"
                      title="Anderen Namen vorschlagen"
                      onClick={rollDeterministicName}
                      className="flex items-center justify-center rounded-sm border border-white/15 bg-black/60 px-2.5 text-gold transition hover:border-gold hover:bg-gold/15"
                    >
                      <Dices className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-gold/85">Wappen</p>
                  <div className="mt-1 grid grid-cols-2 gap-1 sm:grid-cols-4">
                    {CREATOR_CRESTS.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        data-testid={"crest-" + c.id}
                        onClick={() => setDraft({ ...draft, crest: c.id })}
                        className={
                          "rounded-sm border px-2 py-1.5 text-[11px] font-semibold transition " +
                          (draft.crest === c.id
                            ? "border-gold bg-gold/18 text-gold"
                            : "border-white/12 bg-black/45 text-parchment/75 hover:border-gold/45")
                        }
                      >
                        {c.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-gold/85">Fraktion</p>
                <div className="mt-1 grid grid-cols-2 gap-1.5 sm:grid-cols-4">
                  {PLAYABLE_FACTION_IDS.map((fid) => {
                    const f = PLAYABLE_FACTIONS[fid];
                    const active = draft.faction === fid;
                    return (
                      <button
                        key={fid}
                        type="button"
                        data-testid={"p" + String(slot + 1) + "-faction-" + fid}
                        onClick={() => setDraft({ ...draft, faction: fid })}
                        className={
                          "relative overflow-hidden rounded-sm border px-2.5 py-2 text-left transition " +
                          (active
                            ? "border-gold bg-gold/16 text-parchment"
                            : "border-white/12 bg-black/45 text-parchment/75 hover:border-gold/45")
                        }
                      >
                        <span
                          className="absolute top-0 left-0 h-full w-[3px]"
                          style={{ backgroundColor: active ? f.color : "rgba(255,255,255,0.16)" }}
                        />
                        <div className="pl-1 text-xs font-bold">{f.name}</div>
                        <div className="pl-1 text-[10px] text-muted">
                          {f.attackBonus > 0 ? "+" + String(f.attackBonus) + " Angriff " : ""}
                          {f.defenseBonus > 0 ? "+" + String(f.defenseBonus) + " Verteidigung " : ""}
                          {f.mpBonus > 0 ? "+" + String(f.mpBonus) + " Marsch " : ""}
                          {f.manaBonus > 0 ? "+" + String(f.manaBonus) + " Mana" : ""}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-gold/85">Herkunft (Vorteil &amp; Preis)</p>
                <div className="mt-1 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                  {HERO_ORIGIN_IDS.map((oid) => {
                    const o = HERO_ORIGINS[oid];
                    const active = draft.origin === oid;
                    return (
                      <button
                        key={oid}
                        type="button"
                        data-testid={"p" + String(slot + 1) + "-origin-" + oid}
                        onClick={() => setDraft({ ...draft, origin: oid })}
                        className={
                          "rounded-sm border px-3 py-2 text-left transition " +
                          (active
                            ? "border-gold bg-gold/15 text-parchment"
                            : "border-white/12 bg-black/45 text-parchment/80 hover:border-gold/45")
                        }
                      >
                        <div className="text-xs font-bold text-parchment">{o.name}</div>
                        <div className="mt-0.5 text-[11px] leading-snug text-emerald-300">+ {o.pro}</div>
                        <div className="mt-0.5 text-[11px] leading-snug text-rose-300">− {o.tradeoff}</div>
                      </button>
                    );
                  })}
                </div>
              </div>
              <div data-testid="creator-appearance" className="rounded-sm border border-gold/40 bg-black/45 p-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-gold">Aussehen · Rüstung, Umhang &amp; Helm</p>
                  <button
                    type="button"
                    data-testid="creator-jump-attributes"
                    onClick={() => setStep(3)}
                    className="rounded-sm border border-gold/65 bg-gold/15 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-gold hover:bg-gold/25"
                  >
                    {HERO_POINT_BUY_BUDGET} Attribut-Punkte verteilen
                  </button>
                </div>
                <div className="km-creator-look mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px]">
                  <HeroLookFigure look={draft.look} size={60} />
                  {([["armor", "Rüstung"], ["cloak", "Umhang"]] as const).map(([key, lbl]) => (
                    <div key={key} className="flex items-center gap-1">
                      <span className="w-12 text-muted">{lbl}</span>
                      {LOOK_SWATCHES.map((c) => (
                        <button
                          key={c}
                          type="button"
                          onClick={() => setDraft({ ...draft, look: { ...(draft.look ?? DEFAULT_LOOK), [key]: c } })}
                          aria-label={lbl + " " + c}
                          className={"h-6 w-6 rounded-full border-2 " + ((draft.look ?? DEFAULT_LOOK)[key] === c ? "border-gold ring-2 ring-gold/60" : "border-white/30 hover:border-gold/60")}
                          style={{ backgroundColor: c }}
                        />
                      ))}
                    </div>
                  ))}
                  <div className="flex items-center gap-1">
                    <span className="text-muted">Helm</span>
                    {HELM_CHOICES.map(([id, label]) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setDraft({ ...draft, look: { ...(draft.look ?? DEFAULT_LOOK), helm: id } })}
                        className={"rounded-xs border px-2 py-1 font-semibold " + ((draft.look ?? DEFAULT_LOOK).helm === id ? "border-gold bg-gold/18 text-gold" : "border-white/12 text-parchment/75")}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div data-testid="creator-panel-step-2" className="space-y-2.5">
              <div className="flex items-center justify-between">
                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-gold/85">
                  Klasse &amp; Spielweise (Start-Talent &amp; Beiname)
                </p>
                <button
                  type="button"
                  onClick={() => setDraft({ ...draft, attrs: { ...CLASS_DEFAULT_ATTRS[draft.classId] } })}
                  className="rounded-sm border border-gold/45 bg-gold/10 px-2 py-0.5 text-[10px] font-semibold text-gold hover:bg-gold/20"
                >
                  Empfohlene Attribute laden
                </button>
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {HERO_CLASS_IDS.map((cid) => {
                  const c = HERO_CLASSES[cid];
                  const active = draft.classId === cid;
                  const skillName = SKILLS[c.startSkill].name;
                  const focusName = HERO_ATTR_DEFS[c.focusAttr].name;
                  return (
                    <button
                      key={cid}
                      type="button"
                      data-testid={"class-" + cid}
                      onClick={() => setDraft({ ...draft, classId: cid })}
                      className={
                        "flex flex-col justify-between rounded-sm border p-3 text-left transition " +
                        (active
                          ? "border-gold bg-gold/16 text-parchment"
                          : "border-white/12 bg-black/45 text-parchment/80 hover:border-gold/45")
                      }
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-serif text-sm font-bold text-parchment">{c.name}</span>
                          <span className="rounded-xs border border-gold/45 bg-gold/12 px-1.5 py-0.5 text-[10px] font-semibold text-gold">
                            {skillName} I
                          </span>
                        </div>
                        <p className="text-[11px] italic text-gold/85">{c.epithet}</p>
                        <p className="mt-1.5 text-[11px] leading-snug text-parchment/85">{c.doctrine}</p>
                      </div>
                      <div className="mt-2 flex items-center justify-between border-t border-white/10 pt-1.5 text-[10px]">
                        <span className="text-emerald-300">{c.blurb}</span>
                        <span className="shrink-0 text-muted">Fokus: {focusName}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {step === 3 && (
            <div data-testid="creator-panel-step-3" className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-gold/85">
                  Attribute (0–{HERO_ATTR_START_MAX} · Meisterschaft ab {HERO_ATTR_BREAKPOINT})
                </p>
                <div className="flex items-center gap-2">
                  <span
                    data-testid="point-buy-counter"
                    className={
                      "rounded-sm border px-2 py-0.5 text-[11px] font-bold tabular-nums " +
                      (remaining === 0
                        ? "border-emerald-400/60 bg-emerald-950/50 text-emerald-200"
                        : "border-gold/65 bg-gold/15 text-gold")
                    }
                  >
                    Verteilt: {spent}/{HERO_POINT_BUY_BUDGET} · Frei: {remaining}
                  </span>
                  <button
                    type="button"
                    onClick={() => setDraft({ ...draft, attrs: { ...CLASS_DEFAULT_ATTRS[draft.classId] } })}
                    className="rounded-sm border border-white/15 bg-black/50 px-2 py-0.5 text-[10px] text-parchment/80 hover:border-gold/60 hover:text-gold"
                  >
                    Empfohlene Werte
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                {HERO_ATTR_IDS.map((id) => {
                  const def = HERO_ATTR_DEFS[id];
                  const val = draft.attrs[id] ?? 0;
                  const bpActive = val >= HERO_ATTR_BREAKPOINT;
                  return (
                    <div
                      key={id}
                      data-testid={"attr-row-" + id}
                      className={
                        "flex items-center justify-between gap-2 rounded-sm border px-2.5 py-1.5 " +
                        (bpActive ? "border-gold/75 bg-gold/10" : "border-white/10 bg-black/45")
                      }
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-parchment">{def.name}</span>
                          <span
                            data-testid={"attr-bp-" + id}
                            className={
                              "rounded-xs border px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider " +
                              (bpActive
                                ? "border-amber-300 bg-amber-400/20 text-amber-200"
                                : "border-white/12 bg-black/40 text-muted")
                            }
                            title={def.breakpointDesc}
                          >
                            4+ · {def.breakpointName}
                          </span>
                        </div>
                        <p className="truncate text-[10px] text-parchment/70">{def.perPoint}</p>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          data-testid={"attr-minus-" + id}
                          disabled={val <= 0}
                          onClick={() => adjustAttr(id, -1)}
                          className="flex h-6 w-6 items-center justify-center rounded-xs border border-white/20 bg-black/60 text-xs font-bold text-parchment disabled:opacity-35 hover:border-gold"
                        >
                          −
                        </button>
                        <div className="flex items-center gap-0.5" aria-label={def.name + ": " + String(val)}>
                          {[1, 2, 3, 4, 5].map((seg) => (
                            <span
                              key={seg}
                              className={
                                "h-3.5 w-3 rounded-[1px] border " +
                                (seg <= val
                                  ? seg >= HERO_ATTR_BREAKPOINT
                                    ? "border-amber-300 bg-amber-400"
                                    : "border-gold/80 bg-gold/75"
                                  : seg === HERO_ATTR_BREAKPOINT
                                    ? "border-amber-400/50 bg-black/50"
                                    : "border-white/15 bg-black/50")
                              }
                            />
                          ))}
                        </div>
                        <span className="w-4 text-center text-xs font-bold tabular-nums text-parchment">{val}</span>
                        <button
                          type="button"
                          data-testid={"attr-plus-" + id}
                          disabled={val >= HERO_ATTR_START_MAX || remaining <= 0}
                          onClick={() => adjustAttr(id, 1)}
                          className="flex h-6 w-6 items-center justify-center rounded-xs border border-white/20 bg-black/60 text-xs font-bold text-parchment disabled:opacity-35 hover:border-gold"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <div className="flex items-center justify-between gap-2 border-t border-white/10 pt-2.5">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={step === 1}
                onClick={() => setStep((s) => (s > 1 ? ((s - 1) as 1 | 2 | 3) : s))}
                className="flex items-center gap-1 rounded-sm border border-white/15 bg-black/50 px-3 py-2 text-xs font-semibold text-parchment disabled:opacity-35 hover:border-gold"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                <span>Zurück</span>
              </button>
              {step < 3 && (
                <button
                  type="button"
                  data-testid="creator-next-btn"
                  onClick={() => setStep((s) => (s < 3 ? ((s + 1) as 1 | 2 | 3) : s))}
                  className="flex items-center gap-1 rounded-sm border border-gold/65 bg-gold/15 px-3 py-2 text-xs font-semibold text-gold hover:bg-gold/25"
                >
                  <span>Weiter</span>
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <button
              type="button"
              data-testid="kronmark-start-btn"
              onClick={onLaunch}
              className="km-plaque km-plaque-primary flex items-center gap-2 px-6 py-2.5 text-xs font-bold uppercase tracking-[0.16em] text-parchment"
            >
              <Swords className="h-4 w-4 text-gold" />
              <span>
                {gameMode === "coop"
                  ? "Koop-Feldzug starten"
                  : gameMode === "hotseat"
                    ? "1v1-Duell starten"
                    : "Feldzug starten"}
              </span>
            </button>
          </div>
        </div>

        <aside
          data-testid="creator-live-sheet"
          className="flex flex-col justify-between rounded-sm border border-gold/35 bg-[#090c14] p-3.5"
        >
          <div className="space-y-2.5">
            <div className="border-b border-gold/20 pb-2">
              <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.16em] text-gold/80">
                <span>Heldenübersicht</span>
                <span>{crestLabel}</span>
              </div>
              <div className="flex items-start gap-2">
                <HeroLookFigure look={draft.look} size={76} />
                <h2 className="mt-0.5 truncate font-serif text-base font-bold text-parchment">
                  {draft.name.trim() || "Held"}
                </h2>
              </div>
              <p className="text-[11px] text-gold/85">
                {clsDef.name} · {clsDef.epithet}
              </p>
              <p className="mt-0.5 text-[10px] text-muted">
                {facDef.name} · {origDef.name}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-1.5 text-xs">
              {(
                [
                  ["Angriff", String(derived.attack)],
                  ["Verteidigung", String(derived.defense)],
                  ["Mana", String(derived.maxMana) + " (+" + String(derived.manaRegen) + "/Tag)"],
                  ["Zaubermacht", "+" + String(derived.spellPowerPct) + "%"],
                  ["Marsch", String(derived.march) + " Felder"],
                  ["Moral", derived.morale >= 0 ? "+" + String(derived.morale) : String(derived.morale)],
                  ["Initiative", "+" + String(derived.initiative)],
                  ["Sichtbonus", "+" + String(derived.sightBonus)],
                ] as const
              ).map(([lbl, val]) => (
                <div key={lbl} className="flex items-center justify-between rounded-xs border border-white/10 bg-black/45 px-2 py-1">
                  <span className="text-[10px] text-muted">{lbl}</span>
                  <span className="font-bold tabular-nums text-parchment">{val}</span>
                </div>
              ))}
            </div>

            <div className="rounded-xs border border-white/10 bg-black/40 p-2">
              <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-gold/85">
                <Shield className="h-3 w-3" />
                <span>Start-Talent</span>
              </div>
              <p className="mt-0.5 text-[11px] text-parchment">
                {SKILLS[clsDef.startSkill].name} I
                {draft.origin === "pathfinder" && clsDef.startSkill !== "scouting" ? " · Kundschaft I" : ""}
              </p>
            </div>

            <div className="rounded-xs border border-white/10 bg-black/40 p-2">
              <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-amber-300">
                <Sparkles className="h-3 w-3" />
                <span>Aktive Meisterschaften ({activeBreakpoints.length})</span>
              </div>
              {activeBreakpoints.length === 0 ? (
                <p className="mt-0.5 text-[10px] text-muted">
                  Noch kein Attribut auf 4. Ab 4 Punkten in einem Attribut wird eine Meisterschaft freigeschaltet.
                </p>
              ) : (
                <ul className="mt-1 space-y-1">
                  {activeBreakpoints.map((id) => (
                    <li key={id} className="text-[10px] leading-snug text-amber-200">
                      <span className="font-bold">{HERO_ATTR_DEFS[id].breakpointName}:</span>{" "}
                      <span className="text-parchment/80">{HERO_ATTR_DEFS[id].breakpointDesc}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          <div className="mt-2 border-t border-white/10 pt-2 text-[10px] text-muted">
            Punkte: <span className="font-bold text-parchment">{spent}/{HERO_POINT_BUY_BUDGET}</span> · Werte wie im Spiel
          </div>
        </aside>
      </div>
    </div>
  );
});