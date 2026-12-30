// Erzählte Szenen, Bunker und Nachwort: Anzeige = Folge, jede Wahl erreichbar, nichts verrät oder blockiert.
import { applyStory, endTurn, deserializeSave, explored, getCampaignState, getFactionMemory, newGame, serializeSave, startGame, type Game } from "../../src/game/engine";
import { advanceDialogue, createDialogueState, getAvailableChoices, performSkillCheck, SEKTOR_MUENSTER_RELAIS_SCENE as BUNKER, successChancePct } from "../../src/game/rpg/dialogueEngine";
import { BUNKER_OUTCOMES, BUNKER_SCENE_ID, bunkerPending, bunkerRows, chooseStory, epilogue, finishBunker, pendingStory, SPEAKERS, STORY_SCENES, storyBlocked, storyChips } from "../../src/game/story";
import { toCrpgCharacterSheet } from "../../src/game/world/heroMax";

type Check = (name: string, ok: boolean, detail?: string) => void;

const start = (gameMode: "solo" | "coop" | "hotseat") => startGame(newGame(3, "foe", 84, "kronmark", { gameMode }));
/** Spielstand kurz vor der Szene: alles Frühere mit `prev` beantwortet. */
function at(day: number, picks: Record<string, string> = {}, choices: Record<number, string> = {}): Game {
  const g = start("solo");
  return {
    ...g, day, combatSeq: 1, activeCrisisEvent: null, activeMapEvent: null, event: null, offer: null, lastCombatSummary: null,
    mines: g.mines.map((m, i) => (i === 0 ? { ...m, owner: 0 as const } : m)),
    players: [{ ...g.players[0], resources: { gold: 5000, wood: 20, ore: 20, crystal: 5, gems: 5 } }, g.players[1]],
    campaign: { ...getCampaignState(g), pendingAct: null, choices },
    story: { picks, lastDay: 0 },
  } as Game;
}

export default function (check: Check) {
  // Jede Fassung jeder Szene mit jeder Vorgeschichte, die sie kennt.
  const pasts: Record<string, string>[] = [];
  for (const wages of ["pay", "take"]) for (const prisoner of ["free", "question", "enlist"]) pasts.push({ mine_wages: wages, prisoner });
  const acts = [{}, { 1: "iron_confiscation", 2: "relic_dissection", 3: "pleroma_sacrifice" }, { 1: "hermetic_pact", 2: "seal_anchoring", 3: "archon_tribute" }] as Record<number, string>[];
  const seen = new Set<string>(), wrong: string[] = [], dull: string[] = [];
  for (const past of pasts) for (const choices of acts) for (const scene of STORY_SCENES) {
    // Alle anderen Szenen gelten als erzählt, damit genau diese dran ist.
    const picks: Record<string, string> = Object.fromEntries(STORY_SCENES.filter((s) => s.id !== scene.id).map((s) => [s.id, past[s.id] ?? "x"]));
    if (scene.id !== BUNKER_SCENE_ID) picks[BUNKER_SCENE_ID] = "syndicate_pact_sealed";
    const g = at(scene.day, picks, choices);
    if (pendingStory(g) !== scene) continue;
    seen.add(`${scene.id}/${scene.speaker}`);
    const options = scene.choices(g);
    if (options.length < 2 || !options.some((o) => Object.values(o.fx.res ?? {}).every((v) => v >= 0)) || !SPEAKERS[scene.speaker]) dull.push(scene.id);
    if (new Set(options.map((o) => JSON.stringify(storyChips(g, o.fx)))).size !== options.length) dull.push(`${scene.id}: gleiche Folgen`);
    for (const o of options) {
      const n = chooseStory(g, scene.id, o.id), a = g.players[0], b = n.players[0], fx = o.fx;
      const men = (x: typeof a) => x.hero.army.reduce((s, u) => s + u.count, 0);
      const order = (x: Game) => x.towns.find((t) => t.owner === 0)?.economy?.order ?? 0;
      const like = (x: Game, id: string) => getFactionMemory(x)[id].attitude;
      const levelled = b.hero.level > a.hero.level;
      const ok = n.story?.picks[scene.id] === o.id && n.story.lastDay === g.day &&
        (["gold", "wood", "ore", "crystal", "gems"] as const).every((k) => b.resources[k] - a.resources[k] === (fx.res?.[k] ?? 0)) &&
        men(b) - men(a) === (fx.units?.count ?? 0) && b.hero.defense - a.hero.defense === (fx.defense ?? 0) &&
        b.hero.attack - a.hero.attack === (fx.attack ?? 0) && (levelled || b.hero.xp - a.hero.xp === (fx.xp ?? 0)) &&
        (!fx.order || order(n) === Math.max(-100, Math.min(100, order({ ...g, towns: applyStory(g, "nullprobe", "x", {}, "").towns }) + fx.order)) || g.towns[0].economy == null) &&
        like(n, "guild") - like(g, "guild") === (fx.guild ?? 0) && like(n, "order") - like(g, "order") === (fx.keepers ?? 0) &&
        (!fx.scout || explored(n, g.lord!.campX, g.lord!.campY)) &&
        JSON.stringify(chooseStory(g, scene.id, o.id)) === JSON.stringify(n) && pendingStory(n) == null;
      if (!ok) wrong.push(`${scene.id}/${o.id}`);
    }
  }
  const all = new Set(STORY_SCENES.map((s) => `${s.id}/${s.speaker}`));
  check("Geschichte: jede Szene ist erreichbar, jede Wahl bewirkt genau, was der Knopf nennt, und zählt einmal", wrong.length === 0 && seen.size === all.size,
    JSON.stringify({ wrong: [...new Set(wrong)], fehlt: [...all].filter((s) => !seen.has(s)) }));
  check("Geschichte: jede Szene hat mindestens zwei Wege mit verschiedenen Folgen, einer davon kostet nichts", dull.length === 0, dull.join(", "));

  const first = at(2);
  const poor = { ...first, players: [{ ...first.players[0], resources: { ...first.players[0].resources, gold: 10 } }, first.players[1]] } as Game;
  const pay = STORY_SCENES[0].choices(poor)[0];
  check("Geschichte: zu wenig Gold sperrt die Wahl und ändert nichts", storyBlocked(poor, pay) != null && chooseStory(poor, "mine_wages", "pay").story?.picks.mine_wages == null);
  check("Geschichte: schweigt bei Ereignis, Krise, Stufenwahl, offener Kampagne, Kampfbericht, falschem Zug und zu zweit gegeneinander",
    pendingStory(first)?.id === "mine_wages" &&
    [{ event: "x" }, { activeCrisisEvent: "border_mutiny" }, { offer: 0 }, { lastCombatSummary: {} }, { turn: 1 }, { mode: "town" }, { winner: 0 }, { solo: false },
      { campaign: { ...getCampaignState(first), pendingAct: 1 } }, { story: { picks: {}, lastDay: 1 } }, { resolvedCrisisEvents: ["border_mutiny@2"] }]
      .every((patch) => pendingStory({ ...first, ...patch } as Game) == null) &&
    pendingStory({ ...start("hotseat"), day: 9 } as Game) == null);
  const next = endTurn(first);
  check("Geschichte: eine offene Szene hält den Zug nicht auf", next.day === first.day + 1);

  const told = chooseStory(first, "mine_wages", "pay"), loaded = deserializeSave(serializeSave(told));
  const broken = deserializeSave(serializeSave({ ...told, story: { picks: { a: 1, mine_wages: "pay" }, lastDay: "x" } } as unknown as Game));
  check("Geschichte: Entscheidungen überstehen Speichern und Laden, alte und beschädigte Stände laden",
    JSON.stringify(loaded?.story) === JSON.stringify(told.story) && deserializeSave(serializeSave({ ...told, story: undefined }))?.story === undefined &&
    JSON.stringify(broken?.story) === JSON.stringify({ picks: { mine_wages: "pay" }, lastDay: 0 }), JSON.stringify({ l: loaded?.story, b: broken?.story }));

  // Bunker: jeden Weg gehen, jeder Ausgang führt zurück in die Mark.
  const called = chooseStory(at(12, Object.fromEntries(STORY_SCENES.filter((s) => s.id !== "radio_call").map((s) => [s.id, "x"]))), "radio_call", "listen");
  const ends = new Set<string>();
  let stuck = 0;
  const sheet = toCrpgCharacterSheet().sheet;
  for (let seed = 0; seed < 30; seed++) {
    const walk = (talk: ReturnType<typeof createDialogueState>, depth: number) => {
      if (talk.ended) { ends.add(talk.outcomeTag ?? "?"); return; }
      const open = getAvailableChoices(BUNKER, talk).filter((c) => c.available);
      if (open.length === 0 || depth > 8) { stuck++; return; }
      for (const o of open) walk(advanceDialogue(BUNKER, talk, o.choice.id).state, depth + 1);
    };
    walk(createDialogueState(BUNKER, sheet, { seed: `${seed}-bunker` }), 0);
  }
  check("Bunker: kein Weg endet in der Sackgasse, jeder Ausgang hat Folgen in der Mark und zählt einmal",
    bunkerPending(called) && stuck === 0 && ends.size === 4 && [...ends].every((e) => {
      const back = finishBunker(called, e);
      return e in BUNKER_OUTCOMES && storyChips(back, BUNKER_OUTCOMES[e as keyof typeof BUNKER_OUTCOMES].fx).length > 0 && back.story?.picks[BUNKER_SCENE_ID] === e && !bunkerPending(back) && finishBunker(back, e) === back;
    }) && finishBunker(called, "quatsch") === called, JSON.stringify({ stuck, ends: [...ends] }));

  // Jeder Knopf im Bunker nennt für jeden Wurf, was danach wirklich kommt.
  const lies: string[] = [];
  for (const node of Object.values(BUNKER.nodes)) for (const choice of node.choices) {
    const rows = bunkerRows(called, choice);
    [choice.nextNodeId, choice.skillCheck ? choice.failNodeId! : null].forEach((to, i) => {
      if (to == null) return;
      const tag = BUNKER.nodes[to].outcomeTag as keyof typeof BUNKER_OUTCOMES | undefined;
      const honest = tag ? JSON.stringify(rows[i]?.chips) === JSON.stringify(storyChips(called, BUNKER_OUTCOMES[tag].fx)) && rows[i].chips.length > 0 : /geht weiter/.test(rows[i]?.lead ?? "");
      if (!honest) lies.push(`${choice.id}/${i}`);
    });
    if (rows.length !== (choice.skillCheck ? 2 : 1)) lies.push(choice.id);
  }
  check("Bunker: jeder Knopf nennt die Folgen, zu denen er führt, auch die Ordnung", lies.length === 0 &&
    JSON.stringify(bunkerRows(called, BUNKER.nodes.bunker_entry.choices.find((c) => c.id === "splice_blackbox_direct")!)).includes("Ordnung"), lies.join(", "));

  // Der Funkruf kommt nicht aus dem Nichts: In einem gewöhnlichen Feldzug fällt Münster vorher.
  const hinted: string[] = [];
  let run = at(2);
  for (let day = 2; day <= 24; day++) {
    run = { ...run, day, offer: null };
    const scene = pendingStory(run);
    if (!scene) continue;
    hinted.push(`${day}:${scene.id}`);
    run = chooseStory(run, scene.id, scene.choices(run)[0].id);
  }
  const order = hinted.map((s) => s.split(":")[1]);
  check("Geschichte: der Kurier kündigt Münster vor dem Funkruf an, und der Ruf kommt bis Tag 18", order.indexOf("courier") >= 0 && order.indexOf("courier") < order.indexOf("radio_call") &&
    Number(hinted.find((s) => s.endsWith("radio_call"))?.split(":")[0]) <= 18, hinted.join(" "));

  // Angezeigte Aussicht gegen 4000 echte Würfe je Probe.
  const off: string[] = [];
  const talk = createDialogueState(BUNKER, sheet);
  for (const c of getAvailableChoices(BUNKER, talk)) {
    if (!c.checkPreview || !c.choice.skillCheck) continue;
    let hits = 0;
    for (let i = 0; i < 4000; i++) if (performSkillCheck(c.choice.skillCheck, { ...talk, seed: `probe-${i}` }, 0).passed) hits++;
    if (Math.abs(hits / 40 - successChancePct(c.checkPreview)) > 3) off.push(`${c.choice.id}: ${successChancePct(c.checkPreview)} % gegen ${hits / 40} %`);
  }
  check("Bunker: die angezeigte Erfolgsaussicht stimmt mit den Würfen überein", off.length === 0, off.join("; "));

  // Nachwort: spiegelt die Entscheidungen, Sieg und Niederlage klingen verschieden.
  const end = (picks: Record<string, string>, winner: 0 | 1) => epilogue({ ...at(40, picks, { 3: "archon_tribute" }), winner, mode: "victory" } as Game).join(" ");
  const kind = end({ mine_wages: "pay", prisoner: "free", bunker: "syndicate_pact_sealed" }, 0), hard = end({ mine_wages: "take", prisoner: "question", calder_offer: "accept" }, 0);
  check("Nachwort: erzählt die eigenen Entscheidungen, auch bei Niederlage, und nichts Erfundenes",
    kind.includes("Bergleute grüßen") && kind.includes("Münster") && !kind.includes("achthundert") && hard.includes("achthundert Gold") && hard.includes("kein Grab") && !hard.includes("Münster") &&
    end({}, 1).includes("Banner gefallen") && epilogue(start("solo")).length === 0 && epilogue({ ...start("hotseat"), winner: 0 } as Game).length === 0);

  const ascii = JSON.stringify(BUNKER, (k, v) => (k === "text" || k === "stageDirection" || k === "locationTag" || k === "label" ? v : typeof v === "object" ? v : undefined));
  check("Bunker: Texte tragen echte Umlaute", !/\b(fuer|ueber|Muenster|Tuer|waehrend|zurueck)\b/.test(ascii));

  // Skalen enden bei 100: Der Knopf nennt, was ankommt, nicht was in den Daten steht.
  const capped = [98, 100, -99].map((order) => {
    const g0 = applyStory(first, "nullprobe", "x", { order: 0, guild: 1 }, "");
    const g = { ...g0, story: undefined, towns: g0.towns.map((t) => (t.owner === 0 ? { ...t, economy: { ...endTurn(first).towns[0].economy!, order } } : t)) } as Game;
    const fx = { order: order < 0 ? -6 : 6, guild: 100 };
    const n = applyStory(g, "probe", "x", fx, "");
    const moved = n.towns.find((t) => t.owner === 0)!.economy!.order - order;
    const liked = getFactionMemory(n).guild.attitude - getFactionMemory(g).guild.attitude;
    const labels = storyChips(g, fx).map((c) => c.label);
    return { moved, liked, labels, ok: labels.includes(moved ? `${moved > 0 ? "+" : "−"}${Math.abs(moved)} Ordnung in deinen Städten` : "Ordnung ist schon am Höchstwert") && labels.includes(`+${liked} Ruf bei der Hanse`) };
  });
  check("Geschichte: am Ende der Skala nennt der Knopf den echten Zuwachs", capped.every((c) => c.ok) && capped.map((c) => c.moved).join() === "2,0,-1", JSON.stringify(capped));

  const once = applyStory(first, "probe", "x", { res: { gold: 100 } }, "");
  check("Geschichte: dieselbe Szene zahlt kein zweites Mal", applyStory(once, "probe", "y", { res: { gold: 100 } }, "") === once && once.players[0].resources.gold === first.players[0].resources.gold + 100);

  const ringing = { ...at(12), story: { picks: { radio_call: "listen" }, lastDay: 12 } } as Game;
  check("Geschichte: der Bunker wartet, solange ein anderes Fenster eine Antwort verlangt",
    bunkerPending(ringing) && [{ activeCrisisEvent: "border_mutiny" }, { event: "x" }, { offer: 0 }, { lastCombatSummary: {} }].every((patch) => !bunkerPending({ ...ringing, ...patch } as unknown as Game)));
  const echo = STORY_SCENES.find((s) => s.id === "prisoner_echo")!;
  const after = (prisoner: string, alive: boolean) => { const g = at(9, { prisoner }); return echo.when({ ...g, lord: { ...g.lord!, alive } } as Game); };
  check("Geschichte: ein gefallener Calder schreibt nicht mehr", ["question", "enlist"].every((p) => after(p, true) && !after(p, false)) && after("free", false));
  const far = deserializeSave(serializeSave({ ...told, story: { ...told.story!, lastDay: 1e9 } } as Game));
  check("Geschichte: ein unmöglicher Tag im Spielstand schaltet die Szenen nicht stumm", far.story?.lastDay === far.day, JSON.stringify(far.story));
}
