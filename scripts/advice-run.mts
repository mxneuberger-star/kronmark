// Spielt Solo-Partien nur nach dem Rat im Zielkasten. Aufruf: npx tsx scripts/advice-run.mts [--seeds=3,11] [--grade=relaxed,kronmark] [--days=90] [--log] [--world]
import * as E from "../src/game/engine";
import { goalHint } from "../src/game/goal";
import { firstSteps } from "../src/game/firstSteps";
import { candidates, hireHero, nextParty, selectParty } from "../src/game/marshal";
import { ARTS, UNITS, CAMPAIGN_CHAPTERS_DE, type BuildingId, type SkillId } from "../src/game/content";

export interface AdviceRun { end: "Sieg" | "Niederlage" | "offen"; day: number; stuck: string[]; steps: Record<string, number>; log: string[] }

const SKILLS: SkillId[] = ["offense", "armorer", "archery", "tactics", "logistics", "luck", "shieldwall", "pathfinding"];

/** Je Kampf ein Blitz auf den Gegner, den er am härtesten trifft, sonst der Zugvorschlag des Spiels. */
function fight(g: E.Game): E.Game {
  for (let i = 0; i < 600 && g.mode === "combat" && g.combat; i++) {
    const c = g.combat, before = g;
    if (E.activeUnit(c)?.side === 1) { g = E.aiStrike(g); if (g === before) break; continue; }
    if (!c.spellUsed) {
      const hit = c.units.map((u, t) => ({ t, dmg: u.side === 1 && u.count > 0 ? E.spellPreview(g, "bolt", t)?.dmg ?? 0 : 0 })).sort((a, b) => b.dmg - a.dmg)[0];
      if (hit.dmg > 0) { const n = E.castSpell(g, "bolt", hit.t); if (n.combat?.spellUsed || n.mode !== "combat") { g = n; continue; } }
    }
    const act = E.autoChoosePlayerAction(g);
    if (!act) break;
    g = act.kind === "ability" ? E.useUnitAbility(g, act.targetIdx) : E.attackTarget(g, act.targetIdx);
    if (g === before) break;
  }
  return g.mode === "combat" ? E.autoResolveCombat(g) : g;
}

/** Ein Spieler, der genau tut, was der Zielkasten sagt, und je Kampf einen Blitz wirft, den Rest spielt der Schnellkampf. */
export function playByAdvice(seed: number, grade: E.Difficulty, days: number, world = false): AdviceRun {
  let g = E.startGame(E.newGame(seed, "foe", world ? 160 : 84, grade, { gameMode: "solo", ...(world ? { biome: "welt" as const } : {}) }));
  const run: AdviceRun = { end: "offen", day: 1, stuck: [], steps: {}, log: [] };
  const settle = () => {
    for (let i = 0; i < 60 && g.winner == null; i++) {
      if (g.mode === "handoff") g = E.takeSeat(g);
      else if (g.mode === "combat") { const foe = g.combat!.kind, d = g.day; g = fight(g); if (foe !== "monster") run.log.push(`T${d} Kampf ${foe}: ${g.lastCombatSummary?.victor}`); g = E.dismissCombatSummary(g); }
      else if (g.offer != null) g = E.chooseGrowth(g, SKILLS.find((k) => g.deals.includes(k)) ?? g.deals[0]);
      else if (g.event) { const n = E.resolveEvent(g, "a"); g = n.event ? E.resolveEvent(n, "leave") : n; }
      else if (g.activeMapEvent) { const id = g.activeMapEvent; for (const c of [0, 1, 2]) if (g.activeMapEvent === id) g = E.resolveMapEvent(g, c); }
      else if (g.activeCrisisEvent) { const id = g.activeCrisisEvent; for (const c of [0, 1, 2]) if (g.activeCrisisEvent === id) g = E.resolveCrisisEvent(g, c); }
      else if (g.activeMerchantId) g = { ...g, activeMerchantId: null };
      else if ((g.players[0].hero.unspentAttrPoints ?? 0) > 0) { const n = E.spendAttributePoint(g, "might"); if ((n.players[0].hero.unspentAttrPoints ?? 0) >= g.players[0].hero.unspentAttrPoints!) return; g = n; }
      else {
        const { bag, worn } = g.players[0].hero, slot = bag.findIndex((a) => !worn[ARTS[a].slot]);
        const n = slot >= 0 && g.mode === "map" ? E.equipItem(g, slot) : g;
        if (n.players[0].hero.bag.length >= bag.length) return;
        g = n;
      }
    }
  };
  // Hat ein Heer nichts mehr vor, kommt das nächste dran, dann erst der neue Tag.
  let done = "";
  let last = "", repeat = 0, seenFlags = "";
  while (g.winner == null && g.day <= days) {
    settle();
    if (g.winner != null) break;
    if (g.mode === "town") g = E.closeTown(g);
    const lesson = firstSteps(g), goal = goalHint(g), h = g.players[0].hero;
    const hint = lesson ? { step: lesson.title, at: lesson.at, ride: lesson.ride, march: undefined } : goal;
    const march = (hint as { march?: { x: number; y: number } }).march;
    const key = hint.step.replace(/[„“].*?[“]/g, "„…“").replace(/\d+/g, "#").slice(0, 60);
    run.steps[key] = (run.steps[key] ?? 0) + 1;
    const mark = `${g.day}|${h.pid ?? 0}|${h.x},${h.y}|${hint.step}|${h.army.map((s) => s.count)}`;
    repeat = mark === last ? repeat + 1 : 0;
    last = mark;
    const flags = g.towns.map((t) => (t.lordHold ? "C" : t.owner ?? "-")).join("");
    if (flags !== seenFlags) run.log.push(`T${g.day} Städte ${(seenFlags = flags)} Heer ${E.power(h.army)}`);
    const before = g;
    const pending = E.getCampaignState(g).pendingAct;
    const held = g.towns.filter((t) => t.owner === 0 && !t.lordHold), town = held.find((t) => hint.step.includes(t.name)) ?? held[0];
    const end = () => {
      const d = g.day;
      done += `${g.day}:${h.pid ?? 0} `;
      const next = nextParty(g);
      if (next != null && !done.includes(`${g.day}:${next} `)) { g = selectParty(g, next); return; }
      done = "";
      g = E.endTurn(g); settle(); if (g.day === d && g.winner == null) run.stuck.push(`T${d} Zugende geht nicht: ${g.note}`); };
    if (repeat > 0) end();
    else if (/Kampagne|Asche-Charta/.test(hint.step) && pending) g = E.chooseCampaignBranch(g, pending, CAMPAIGN_CHAPTERS_DE.find((c) => c.act === pending)!.choices[0].id);
    else if (/hole dein Heer dorthin/.test(hint.step)) {
      const to = g.towns.find((t) => hint.step.includes(`blättere zu ${t.name} `))!;
      g = E.closeTown(E.travelTo(E.openTown(g, to.id), to.id));
    }
    else if (/^Heuere/.test(hint.step) && town) { const inn = E.openTown(g, town.id); g = E.closeTown(hireHero(inn, town.id, candidates(inn, town)[0].hero.name)); }
    else if (/^Beende den Zug/.test(hint.step)) end();
    else if (/^Baue|^Für neue Truppen/.test(hint.step) && town) {
      g = E.openTown(g, town.id);
      const name = /„(.+?)“/.exec(hint.step)?.[1];
      for (const b of ["watch", "barracks", "range", "sawmill", "market", "stable", "foundry", "citadel", "spire", "silo", "tavern"] as BuildingId[]) {
        if (E.buildPreview(g, b)?.allowed && (!name || E.buildPreview(g, b)?.buildingName === name)) { g = E.build(g, b); break; }
      }
      g = E.closeTown(g);
    } else if (/^Wirb/.test(hint.step) && town) {
      g = E.openTown(g, town.id);
      for (const u of E.getTownRecruitableUnits(g.towns.find((t) => t.id === town.id)!).reverse()) { const n = E.maxAffordableRecruitCount(g, u); if (n > 0) g = E.recruit(g, u, n); }
      g = E.closeTown(g);
    } else if (/^Werte/.test(hint.step) && town) {
      g = E.openTown(g, town.id);
      for (const s of g.players[0].hero.army) if (hint.step.includes(`„${UNITS[s.unitId].name}“`)) g = E.upgradeStack(g, s.unitId);
      g = E.closeTown(g);
    } else {
      const to = hint.ride ?? (march ? E.approachStep(g, march.x, march.y) : hint.at ? E.marchStep(g, hint.at.x, hint.at.y) : null);
      if (to && (to.x !== h.x || to.y !== h.y)) g = E.tryMove(g, to.x, to.y);
      else end();
    }
    if (g === before) end();
    if (run.stuck.length) break;
  }
  run.day = g.day;
  run.end = g.winner === 0 ? "Sieg" : g.winner === 1 ? "Niederlage" : "offen";
  run.log.push(`Heer ${E.power(g.players[0].hero.army)} gegen ${E.power(g.players[1].hero.army)}, Gold ${g.players[0].resources.gold}, letzter Rat: ${g.winner == null ? goalHint(g).step : "-"}`);
  return run;
}

const arg = (n: string) => process.argv.find((a) => a.startsWith(`--${n}=`))?.slice(n.length + 3);
if (process.argv[1]?.endsWith("advice-run.mts")) {
  for (const grade of (arg("grade") ?? "relaxed,kronmark,iron").split(",") as E.Difficulty[]) for (const seed of (arg("seeds") ?? "3,11,27,42,77").split(",").map(Number)) {
    const r = playByAdvice(seed, grade, Number(arg("days") ?? 90), process.argv.includes("--world"));
    console.log(grade, seed, r.end, "Tag", r.day, r.stuck.join("; "), "|", r.log.slice(-4).join(" | "));
    if (process.argv.includes("--log")) console.log(r.steps, r.log);
  }
}
