import { memo, useMemo, useState, type ReactNode } from "react";
import { HeroPortrait } from "@/components/HeroPortrait";
import { WORLD_GOAL, WORLD_SIZE } from "@/game/worldMap";
import { MenuTree, type MenuNode } from "@/components/MenuTree";
import { Dices } from "lucide-react";
import {
  DIFFICULTY_SCORE_PCT,
  EXPEDITION_OATHS,
  EXPEDITION_OATH_IDS,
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
  type ExpeditionOathId,
  type HeroAttrId,
  type HeroAttributes,
  type HeroClassId,
  type HeroOriginId,
  type PlayableFactionId,
} from "@/game/content";
import {
  DIFFICULTIES,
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

/** Partie aufnehmen: aus, nur Stellen mit Notiz, oder alles als Video. */
type RecordChoice = "" | "clips" | "full";
const RECORD_CHOICES: [RecordChoice, string, string, string][] = [
  ["", "Aus", "Aus", "Es wird nichts aufgenommen."],
  ["clips", "Nur Stellen mit Notiz", "Mit Notizen", "Beim Spielen drückst du auf „Notiz“ und sagst, was dir auffällt. Dazu kommt das Video dieser Stelle."],
  ["full", "Ganze Partie als Video", "Alles", "Zusätzlich läuft das Video die ganze Zeit mit, rund 9 MB je Minute."],
];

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

/** Die Weltkarte ist keine weitere Größe, sondern eine eigene Karte mit allen Landschaften (`welt`). */
const MAP_CHOICES: readonly { size: number; label: string; world?: boolean }[] = [
  { size: 36, label: "Klein" },
  { size: 84, label: "Mittel" },
  { size: 160, label: "Groß" },
  { size: WORLD_SIZE, label: "Weltkarte", world: true },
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

export function HeroLookFigure({ look, size = 52, faction, crest }: { look?: HeroLook; size?: number; faction?: string; crest?: string }) {
  return <HeroPortrait look={look} size={size} faction={faction} crest={crest} />;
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
  recordMode: RecordChoice;
  onChangeRecordMode: (mode: RecordChoice) => void;
  biome: MapBiome;
  onChangeBiome: (b: MapBiome) => void;
  oaths: readonly ExpeditionOathId[];
  onChangeOaths: (o: ExpeditionOathId[]) => void;
}

/** Seiten der Heldenerstellung; "1…" gehört Spieler 1, "2…" Spieler 2. */
const HERO_PAGES = [
  ["name", "Name & Wappen"],
  ["look", "Aussehen"],
  ["faction", "Fraktion"],
  ["origin", "Herkunft"],
  ["class", "Klasse"],
  ["attrs", "Attribute"],
] as const;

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
  recordMode,
  onChangeRecordMode,
  biome,
  onChangeBiome,
  oaths,
  onChangeOaths,
}: CharacterCreatorOverlayProps) {
  // Auf schmalen Bildschirmen beginnt man im Verzeichnis, sonst gleich auf der ersten Seite.
  const [page, setPage] = useState(() => (window.innerWidth < 768 ? "" : "mode"));
  const [diceIdx, setDiceIdx] = useState<[number, number]>([0, 0]);

  const slot: 0 | 1 = page[0] === "2" ? 1 : 0;
  const draft = slot === 0 ? p1 : p2;
  const setDraft = slot === 0 ? onChangeP1 : onChangeP2;
  const heroPage = /^\d/.test(page) ? page.slice(1) : "";

  const spent = sumAttrs(draft.attrs);
  const remaining = HERO_POINT_BUY_BUDGET - spent;

  const previewHero = useMemo(() => buildPreviewHero(draft), [draft]);
  const derived = useMemo(() => computeHeroDerivedStats(previewHero), [previewHero]);

  const facDef = PLAYABLE_FACTIONS[draft.faction];
  const clsDef = HERO_CLASSES[draft.classId];
  const look = draft.look ?? DEFAULT_LOOK;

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

  const modes = [
    ["solo", "Solo", "Du allein gegen die Mark und Fürst Calder."],
    ["coop", "2 Spieler gemeinsam", "Zwei verbündete Helden wechseln sich an diesem PC ab."],
    ["hotseat", "1v1 am selben PC"],
  ] as const;

  const heroNodes = (n: 1 | 2, d: CreatorPlayerDraft): MenuNode[] => {
    const values = {
      name: d.name.trim() || "Held",
      look: "",
      faction: PLAYABLE_FACTIONS[d.faction].name,
      origin: HERO_ORIGINS[d.origin].name,
      class: HERO_CLASSES[d.classId].name,
      attrs: String(sumAttrs(d.attrs)) + " / " + String(HERO_POINT_BUY_BUDGET),
    };
    return HERO_PAGES.map(([id, label]) => [String(n) + id, label, values[id]]);
  };
  const world = biome === "welt" && gameMode === "solo";
  const mapOn = (c: (typeof MAP_CHOICES)[number]) => c.size === mapSize && Boolean(c.world) === world;
  const folders: [string, string, MenuNode[]][] = [
    ["campaign", "Feldzug", [
      ["mode", "Spielweise", modes.find(([id]) => id === gameMode)![1]],
      ["world", "Karte & Schwierigkeit", [MAP_CHOICES.find(mapOn)?.label, DIFF_CHOICES.find((c) => c.id === difficulty)?.label].filter(Boolean).join(", ")],
      // Schwüre richten sich gegen Fürst Calder; im Duell am selben PC gibt es keine Wertung.
      ...(gameMode === "hotseat" ? [] : [["oaths", "Schwüre", oaths.length ? `${oaths.length} von ${EXPEDITION_OATH_IDS.length}` : "Keine"] as const]),
      ["record", "Partie aufnehmen", RECORD_CHOICES.find(([id]) => id === recordMode)![2]],
    ]],
    ["hero1", gameMode === "solo" ? "Dein Held" : "Spieler 1", heroNodes(1, p1)],
  ];
  if (gameMode !== "solo") folders.push(["hero2", gameMode === "coop" ? "Spieler 2, Verbündeter" : "Spieler 2, Rivale", heroNodes(2, p2)]);
  const pages = folders.flatMap(([, , sub]) => sub);
  const at = pages.findIndex(([id]) => id === page);

  const choice = (active: boolean, testid: string, onClick: () => void, title: string, children?: ReactNode) => (
    <button key={testid} type="button" data-testid={testid} aria-pressed={active} onClick={onClick} className="km-choice">
      <b>{title}</b>
      {children}
    </button>
  );

  return (
    <div data-testid="kronmark-title-panel" className="km-stone-panel km-creator km-split" data-page={page}>
      <MenuTree nodes={folders} active={page} onPick={setPage} label="Feldzug vorbereiten" start="campaign" />

      <section key={page} className="km-page" data-testid={"creator-page-" + page}>
        <h2 className="font-display text-gold">{pages[at]?.[1]}</h2>

        {page === "mode" && (
          <div className="grid gap-2">
            {modes.map(([id, lbl, hint]) =>
              choice(gameMode === id, "mode-btn-" + id, () => onChangeGameMode(id), lbl, <small>{hint ?? "Zwei Rivalen wechseln sich an diesem PC ab."}</small>),
            )}
          </div>
        )}

        {page === "world" && (
          <div className="grid gap-2">
            <p className="tracking-wider text-muted">Kartengröße</p>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {MAP_CHOICES.filter((c) => !c.world || gameMode === "solo").map((c) => choice(mapOn(c), c.world ? "map-world" : "map-size-" + String(c.size), () => {
                onChangeMapSize(c.size);
                if (c.world) onChangeBiome("welt");
                else if (biome === "welt") onChangeBiome("kronmark");
              }, c.label))}
            </div>
            {world ? (
              <p data-testid="world-blurb">Alle vier Landschaften auf einer Karte, dazu sechs freie Städte. Du gewinnst mit {WORLD_GOAL} Städten, Nebelwehr muss dabei sein. Nebelwehr sammelt selbst Städte ein. Das dauert deutlich länger als ein Feldzug auf der mittleren Karte.</p>
            ) : (
              <>
                <p className="mt-2 tracking-wider text-muted">Landschaft</p>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {BIOME_CHOICES.map(({ id, label }) => choice(biome === id, "biome-" + id, () => onChangeBiome(id), label))}
                </div>
              </>
            )}
            <p className="mt-2 tracking-wider text-muted">Schwierigkeit</p>
            <div className="grid grid-cols-3 gap-2">
              {DIFF_CHOICES.map(({ id, label }) => choice(difficulty === id, "diff-btn-" + id, () => onChangeDifficulty(id), label))}
            </div>
            <p data-testid="difficulty-blurb" role="status">{DIFFICULTIES[difficulty].blurb}</p>
          </div>
        )}

        {page === "record" && (
          <div className="grid gap-2">
            {RECORD_CHOICES.map(([id, label, , hint]) => choice(recordMode === id, "record-" + (id || "off"), () => onChangeRecordMode(id), label, <small>{hint}</small>))}
            <p className="km-touch-only text-muted">Am Handy zeigt das Video Karte und Kampf, aber keine Menüs.</p>
            <p>Alles bleibt auf deinem Gerät, bis du die Datei selbst verschickst. Das Mikrofon läuft nur während einer Notiz, und der Browser fragt dich vorher.</p>
          </div>
        )}

        {page === "oaths" && (
          <div className="grid gap-2">
            <p>Freiwillige Bürden für den ganzen Feldzug. Jede bringt einen Vorteil und mehr Wertung.</p>
            {EXPEDITION_OATH_IDS.map((id) => {
              const o = EXPEDITION_OATHS[id];
              const on = oaths.includes(id);
              return choice(on, "oath-" + id, () => onChangeOaths(EXPEDITION_OATH_IDS.filter((x) => (x === id ? !on : oaths.includes(x)))), `${on ? "✓ " : ""}${o.name}`, (
                <>
                  <small>{o.blurb}</small>
                  <small className="text-rose-300">Bürde: {o.riskLabel}</small>
                  <small className="text-emerald-300">Lohn: {o.rewardLabel}</small>
                </>
              ));
            })}
            <p data-testid="oath-total" role="status">
              Wertung mit Schwierigkeit {DIFF_CHOICES.find((c) => c.id === difficulty)?.label}: {100 + DIFFICULTY_SCORE_PCT[difficulty] + oaths.reduce((sum, o) => sum + EXPEDITION_OATHS[o].scoreBonusPct, 0)} %
            </p>
          </div>
        )}

        {heroPage === "name" && (
          <div className="grid gap-2">
            <div className="flex gap-2">
              <input
                type="text"
                aria-label="Name"
                data-testid={slot === 0 ? "p1-name-input" : "p2-name-input"}
                value={draft.name}
                onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                maxLength={28}
                placeholder={slot === 0 ? "Name Spieler 1" : "Name Spieler 2"}
                className="min-w-0 flex-1 rounded-sm border border-gold-dim bg-black/70 px-3 py-2 text-parchment outline-none focus:border-gold"
              />
              <button type="button" data-testid="creator-dice-btn" title="Anderen Namen vorschlagen" onClick={rollDeterministicName} className="btn">
                <Dices className="h-4 w-4 text-gold" />
              </button>
            </div>
            <p className="mt-2 tracking-wider text-muted">Wappen</p>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {CREATOR_CRESTS.map((c) => choice(draft.crest === c.id, "crest-" + c.id, () => setDraft({ ...draft, crest: c.id }), c.label))}
            </div>
          </div>
        )}

        {heroPage === "look" && (
          <div data-testid="creator-appearance" className="km-creator-look grid gap-4">
            <HeroLookFigure look={draft.look} size={168} faction={draft.faction} crest={draft.crest} />
            {([["armor", "Rüstung"], ["cloak", "Umhang"]] as const).map(([key, lbl]) => (
              <div key={key} className="flex flex-wrap items-center gap-2">
                <span className="w-full text-muted sm:w-20">{lbl}</span>
                {LOOK_SWATCHES.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setDraft({ ...draft, look: { ...look, [key]: c } })}
                    aria-label={lbl + " " + c}
                    aria-pressed={look[key] === c}
                    className={"rounded-full border-2 " + (look[key] === c ? "border-gold ring-2 ring-gold/60" : "border-white/30 hover:border-gold/60")}
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>
            ))}
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {HELM_CHOICES.map(([id, label]) => choice(look.helm === id, "helm-" + id, () => setDraft({ ...draft, look: { ...look, helm: id } }), id === "ohne" ? "Ohne Helm" : label))}
            </div>
          </div>
        )}

        {heroPage === "faction" && (
          <div className="grid gap-2 sm:grid-cols-2">
            {PLAYABLE_FACTION_IDS.map((fid) => {
              const f = PLAYABLE_FACTIONS[fid];
              return choice(draft.faction === fid, "p" + String(slot + 1) + "-faction-" + fid, () => setDraft({ ...draft, faction: fid }), f.name, (
                <>
                  <small>{f.title}</small>
                  <small className="text-emerald-300">
                    {f.attackBonus > 0 ? "+" + String(f.attackBonus) + " Angriff " : ""}
                    {f.defenseBonus > 0 ? "+" + String(f.defenseBonus) + " Verteidigung " : ""}
                    {f.mpBonus > 0 ? "+" + String(f.mpBonus) + " Marsch " : ""}
                    {f.manaBonus > 0 ? "+" + String(f.manaBonus) + " Mana" : ""}
                  </small>
                </>
              ));
            })}
          </div>
        )}

        {heroPage === "origin" && (
          <div className="grid gap-2 sm:grid-cols-2">
            {HERO_ORIGIN_IDS.map((oid) => {
              const o = HERO_ORIGINS[oid];
              return choice(draft.origin === oid, "p" + String(slot + 1) + "-origin-" + oid, () => setDraft({ ...draft, origin: oid }), o.name, (
                <>
                  <small className="text-emerald-300">{o.pro.startsWith("+") ? o.pro : `+ ${o.pro}`}</small>
                  <small className="text-rose-300">− {o.tradeoff}</small>
                </>
              ));
            })}
          </div>
        )}

        {heroPage === "class" && (
          <div className="grid gap-2 sm:grid-cols-2">
            {HERO_CLASS_IDS.map((cid) => {
              const c = HERO_CLASSES[cid];
              return choice(draft.classId === cid, "class-" + cid, () => setDraft({ ...draft, classId: cid }), c.name, (
                <>
                  <small>{c.doctrine}</small>
                  <small className="text-emerald-300">{c.blurb}</small>
                  <small>
                    Talent {SKILLS[c.startSkill].name} I, Fokus {HERO_ATTR_DEFS[c.focusAttr].name}
                  </small>
                </>
              ));
            })}
          </div>
        )}

        {heroPage === "attrs" && (
          <div className="grid gap-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span data-testid="point-buy-counter" className={remaining === 0 ? "text-emerald-300" : "text-gold"}>
                Verteilt: {spent}/{HERO_POINT_BUY_BUDGET} · Frei: {remaining}
              </span>
              <button type="button" onClick={() => setDraft({ ...draft, attrs: { ...CLASS_DEFAULT_ATTRS[draft.classId] } })} className="btn">
                Empfohlene Werte
              </button>
            </div>
            {HERO_ATTR_IDS.map((id) => {
              const def = HERO_ATTR_DEFS[id];
              const val = draft.attrs[id] ?? 0;
              return (
                <div key={id} data-testid={"attr-row-" + id} className="flex items-center justify-between gap-3 border-t border-gold-dim/40 pt-2">
                  <div className="min-w-0 flex-1">
                    <b>{def.name}</b>
                    <small className="block text-muted">{def.perPoint}</small>
                    <small data-testid={"attr-bp-" + id} className={"block " + (val >= HERO_ATTR_BREAKPOINT ? "text-gold" : "text-muted")} title={def.breakpointDesc}>
                      Ab {HERO_ATTR_BREAKPOINT}: {def.breakpointName}
                    </small>
                  </div>
                  <button type="button" data-testid={"attr-minus-" + id} aria-label={def.name + " senken"} disabled={val <= 0} onClick={() => adjustAttr(id, -1)} className="btn">
                    −
                  </button>
                  <b className="w-6 text-center text-xl tabular-nums">{val}</b>
                  <button type="button" data-testid={"attr-plus-" + id} aria-label={def.name + " erhöhen"} disabled={val >= HERO_ATTR_START_MAX || remaining <= 0} onClick={() => adjustAttr(id, 1)} className="btn">
                    +
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {heroPage && (
        <aside data-testid="creator-live-sheet">
          <span>Heldenübersicht</span>
          <div className="flex items-center gap-3">
            {heroPage !== "look" && <HeroLookFigure look={draft.look} size={84} faction={draft.faction} crest={draft.crest} />}
            <div className="min-w-0">
              <h2 className="font-display text-parchment">{draft.name.trim() || "Held"}</h2>
              <p className="text-gold">{clsDef.name}, {clsDef.epithet}</p>
              <p className="text-muted">{facDef.name}</p>
            </div>
          </div>
          <dl>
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
              <div key={lbl}>
                <dt>{lbl}</dt>
                <dd>{val}</dd>
              </div>
            ))}
          </dl>
          <p className="text-muted">
            Start-Talent: {SKILLS[clsDef.startSkill].name} I
            {draft.origin === "pathfinder" && clsDef.startSkill !== "scouting" ? ", Kundschaft I" : ""}
          </p>
          {heroPage === "attrs" && (
            <div>
              <p className="text-gold">Aktive Meisterschaften ({activeBreakpoints.length})</p>
              {activeBreakpoints.map((id) => (
                <p key={id}>
                  <b>{HERO_ATTR_DEFS[id].breakpointName}:</b> {HERO_ATTR_DEFS[id].breakpointDesc}
                </p>
              ))}
            </div>
          )}
        </aside>
      )}

      <footer>
        <button type="button" className="btn km-back" onClick={() => setPage("")}>
          Übersicht
        </button>
        {at >= 0 && at < pages.length - 1 && (
          <button type="button" data-testid="creator-next-btn" className="btn" onClick={() => setPage(pages[at + 1][0])}>
            Weiter: {pages[at + 1][1]}
          </button>
        )}
        <button type="button" data-testid="kronmark-start-btn" onClick={onLaunch} className="km-plaque km-plaque-primary">
          {gameMode === "coop" ? "Koop-Feldzug starten" : gameMode === "hotseat" ? "1v1-Duell starten" : "Feldzug starten"}
        </button>
      </footer>
    </div>
  );
});
