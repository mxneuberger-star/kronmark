// Drei Wege: Kurs des Kronrats, Forschung, Talente und Grundsätze greifen ineinander.
import { HERO_KEYSTONES, SKILLS, TECH_TREE } from "../../src/game/content";
import { aiStrike, attackTarget, autoResolveCombat, canUnlockKeystone, chooseGrowth, deserializeSave, endTurn, getTownEconomySummary, incomeOf, keepGrowth, newGame, preview, researchPreview, serializeSave, startGame, startResearch, tryLevel, tryMove, unlockKeystone, type Combatant, type Game } from "../../src/game/engine";
import { chooseBranch, freeCrew } from "../../src/game/townBranch";
import { adoptCreed, creedBlock, CREEDS, setCourse, WAY_IDS } from "../../src/game/ways";

type Check = (name: string, ok: boolean, detail?: string) => void;

export default function (check: Check) {
  const fresh = (set: Record<string, unknown> = {}): Game => {
    const g = structuredClone(startGame(newGame(11, "foe", 84, "kronmark", { gameMode: "solo" }))) as Game;
    Object.assign(g, { monsters: [], lord: null, eventSites: [], merchants: [], mode: "map" });
    if (g.campaign) g.campaign.pendingAct = null;
    Object.assign(g.players[0], { resources: { gold: 20000, wood: 60, ore: 60, crystal: 20, gems: 20 }, ...set });
    g.players[0].hero.skills = {} as never;
    return g;
  };
  const days = (g: Game, id: "war_drill" | "eco_ledger" | "war_flank") => {
    const pv = researchPreview(g, id)!, real = startResearch(g, id).players[0].research?.active?.totalDays;
    return pv.totalDays === real ? real : `Vorschau ${pv.totalDays}, echt ${real}`;
  };

  // Kurs und Held ändern die Dauer, die Vorschau stimmt, ohne Kurs bleibt alles wie früher.
  const done = { completed: ["war_drill"], active: null };
  const plain = fresh({ research: done }), war = setCourse(plain, "war"), sage = structuredClone(war) as Game;
  sage.players[0].hero.skills.offense = 2;
  const got = [days(plain, "war_flank"), days(war, "war_flank"), days(sage, "war_flank"), days(war, "eco_ledger"), days(plain, "eco_ledger")].join();
  check("Wege: Kurs und kundiger Held beschleunigen passende Forschung, fremde dauert länger", got === "3,2,1,3,2", got);
  const again = setCourse(war, "realm"), later = setCourse({ ...war, day: 8 }, "realm");
  check("Wege: Der Kurs wechselt höchstens einmal je Woche", again === war && later.players[0].course === "realm");

  // Forschung öffnet die Meisterfähigkeit früher, aber nur auf demselben Weg.
  const master = (techs: string[], points: number) => {
    const g = fresh({ research: { completed: techs, active: null } });
    Object.assign(g.players[0].hero, { skills: { offense: 2, armorer: points - 2 }, unspentTalentPoints: 1, keystones: [] });
    return unlockKeystone(g, "iron_phalanx").players[0].hero.keystones!.length === 1;
  };
  check("Wege: Meisterfähigkeit ab drei Punkten nur mit zwei passenden Techniken", master(["war_drill", "war_flank"], 3) && !master(["eco_ledger", "eco_roads"], 3) && !master(["war_drill", "war_flank"], 2) && master([], 4) && !canUnlockKeystone(fresh().players[0].hero, "iron_phalanx").ok && !!HERO_KEYSTONES.iron_phalanx);

  // Stufenfenster: ein Talent je Zweig, zweite Reihe erst mit Punkten, Punkt lässt sich aufheben.
  const up = fresh();
  up.players[0].hero.xp = 1000;
  up.players[0].hero.level = 1;
  tryLevel(up);
  const zweige = new Set(up.deals.map((id) => SKILLS[id].branch));
  const points = up.players[0].hero.unspentTalentPoints ?? 0;
  const kept = keepGrowth(up), taken = chooseGrowth(up, up.deals[0]);
  check("Wege: Das Stufenfenster bietet je Zweig ein erlaubtes Talent", up.deals.length === 3 && zweige.size === 3 && up.deals.every((id) => SKILLS[id].tier !== 2), up.deals.join());
  check("Wege: Ein aufgehobener Talentpunkt bleibt erhalten", (kept.players[0].hero.unspentTalentPoints ?? 0) >= points && kept.players[0].hero.level > up.players[0].hero.level && (taken.players[0].hero.skills[up.deals[0]] ?? 0) === 1);

  // Grundsätze: Bedingungen, Preis, endgültig, höchstens zwei.
  const all = { completed: Object.keys(TECH_TREE).filter((id) => TECH_TREE[id as never]["tier"] <= 2), active: null };
  const ripe = (way: "war" | "realm" | "arcane") => fresh({ research: all, council: [way + "1", way + "2"], course: way, courseWeek: 1 });
  const lacks = (["research", "council", "course"] as const).every((k) => { const g = ripe("war"); delete g.players[0][k]; return !!creedBlock(g, "war", 0) && adoptCreed(g, "war", 0) === g; });
  const one = adoptCreed(ripe("war"), "war", 0);
  check("Wege: Ein Grundsatz braucht Techniken, Beschlüsse und Kurs, kostet und ist endgültig", lacks && one.players[0].creeds?.war === 0 && one.players[0].resources.gold === 18800 && adoptCreed(one, "war", 1) === one);
  const third = ripe("arcane");
  third.players[0].creeds = { war: 0, realm: 1 };
  check("Wege: Höchstens zwei Grundsätze im Reich", adoptCreed(third, "arcane", 0) === third);

  // Jeder Grundsatz tut, was sein Text sagt.
  const night = (g: Game) => { const p = structuredClone(g) as Game; p.players[0].hero.maxMana = 40; p.players[0].hero.mana = 0; Object.assign(p.players[0].hero, { x: 1, y: 1 }); return endTurn(p).players[0].hero; };
  const wrong = WAY_IDS.flatMap((way) => ([0, 1] as const).map((pick) => {
    const a = ripe(way), b = adoptCreed(a, way, pick), x = night(a), y = night(b), t = a.towns[0].id;
    const fact = [getTownEconomySummary(b, t).growthPct - getTownEconomySummary(a, t).growthPct, incomeOf(b, 0).gold - incomeOf(a, 0).gold, y.mp - x.mp, (y.mana ?? 0) - (x.mana ?? 0)].join();
    const want = { war0: "0,0,0,0", war1: "20,0,0,0", realm0: "0,280,0,0", realm1: "0,0,2,0", arcane0: "0,0,0,0", arcane1: "0,0,0,4" }[way + pick];
    return fact === want ? "" : `${CREEDS[way][pick].name}: ${fact} statt ${want}`;
  })).filter(Boolean);
  check("Wege: Jeder Grundsatz bringt genau das, was er verspricht", !wrong.length, wrong.join("; "));

  // Alte und beschädigte Stände laden.
  const bad = structuredClone(one) as Game;
  Object.assign(bad.players[0], { course: "quatsch", creeds: { war: 1, mond: 0, realm: 7 } });
  const back = deserializeSave(serializeSave(bad))!, good = deserializeSave(serializeSave(one))!, old = deserializeSave(serializeSave(fresh()))!;
  check("Wege: Spielstände behalten Kurs und Grundsätze, Unsinn fällt weg", back.players[0].course === undefined && JSON.stringify(back.players[0].creeds) === '{"war":1}' && good.players[0].course === "war" && good.players[0].creeds?.war === 0 && old.players[0].course === undefined);

  // Kampf: Reiter schlagen mit Sturmangriff härter zu, aber nicht zurück. Kriegsschule zählt erst beim Sieg.
  const map = startGame(newGame(3, "foe", 84, "kronmark", { gameMode: "solo" })), camp = map.monsters[0];
  const beside = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => ({ x: camp.x + dx, y: camp.y + dy })).find((c) => ["grass", "road", "sand", "forest"].includes(map.terrain[c.y * map.w + c.x]))!;
  const fight = (creeds: object) => {
    const g = structuredClone(map) as Game;
    g.seen[0] = g.seen[0].map(() => true);
    Object.assign(g.players[0], { creeds });
    Object.assign(g.players[0].hero, beside, { mp: 40, xp: 0, level: 9, army: [{ unitId: "rider", count: 60 }] });
    return tryMove(g, camp.x, camp.y);
  };
  const blows = (creeds: object, mine: "rider" | "pike") => {
    const g = fight(creeds), c = g.combat!;
    const unit = (side: 0 | 1, unitId: Combatant["unitId"], x: number): Combatant => ({ ...c.units[0], side, unitId, count: 20, topHp: 5, x, y: 2, mp: 3, maxMp: 3, guard: false, retaliated: false, acted: false, abilityCd: 0 });
    c.units = [unit(0, mine, 2), unit(1, "ogre", 3)];
    Object.assign(c, { order: [0, 1], cursor: 0, props: [], siegeState: undefined, exposed: null, arenaMod: undefined });
    const look = preview(g, 1)!.hit;
    return look === attackTarget(g, 1).combat!.lastAction!.dmg ? look : -1;
  };
  const ride = blows({ war: 0 }, "rider") / blows({}, "rider");
  check("Wege: Sturmangriff stärkt nur angreifende Reiter, Vorschau und Schlag stimmen überein", ride > 1.15 && ride <= 1.26 && blows({ war: 0 }, "pike") === blows({}, "pike") && blows({ war: 1 }, "rider") === blows({}, "rider"), ride.toFixed(2));
  const counter = (creeds: object) => {
    const g = fight(creeds), c = g.combat!;
    const unit = (side: 0 | 1, unitId: Combatant["unitId"], x: number): Combatant => ({ ...c.units[0], side, unitId, count: 20, topHp: 5, x, y: 2, mp: 3, maxMp: 3, guard: false, retaliated: false, acted: false, abilityCd: 0 });
    c.units = [unit(0, "rider", 2), { ...unit(1, "ogre", 3), waited: true }];
    Object.assign(c, { order: [1, 0], cursor: 0, props: [], siegeState: undefined, exposed: null, arenaMod: undefined });
    const foe = aiStrike(g).combat!.units[1];
    return `${foe.count}/${foe.topHp}`;
  };
  check("Wege: Sturmangriff gilt nicht für den Gegenschlag", counter({ war: 0 }) === counter({}) && counter({}) !== "20/5", counter({}));
  const xp = (creeds: object) => { const g = autoResolveCombat(fight(creeds)); return g.combat ? -1 : g.players[0].hero.xp; };
  check("Wege: Kriegsschule gibt ein Viertel mehr Erfahrung", xp({}) > 0 && Math.abs(xp({ arcane: 0 }) - xp({}) * 1.25) <= 1, `${xp({ arcane: 0 })} statt ${xp({})}`);

  // Koop: Jeder Spieler hat eigenen Kurs, eigene Grundsätze und eigene Ausbauten, nichts färbt auf den Partner ab.
  let duo = structuredClone(newGame(173, "foe", 60, "kronmark", undefined, true)) as Game;
  Object.assign(duo, { mode: "map", turn: 1, monsters: [], lord: null });
  for (const p of duo.players) Object.assign(p, { resources: { gold: 20000, wood: 60, ore: 60, crystal: 20, gems: 20 }, research: structuredClone(all), council: ["realm1", "realm2"] });
  const mate = duo.towns.find((t) => t.owner === 1)!;
  mate.buildings = [...new Set([...mate.buildings, "market" as const])];
  const before = [incomeOf(duo, 0).gold, incomeOf(duo, 1).gold];
  duo = adoptCreed(setCourse(duo, "realm"), "realm", 0);
  duo = chooseBranch({ ...duo, mode: "town", focusTown: mate.id }, "market", 0);
  const mine = duo.towns.find((t) => t.owner === 1)!;
  freeCrew(mine);
  const gain = [incomeOf(duo, 0).gold - before[0], incomeOf(duo, 1).gold - before[1]].join();
  const saved = deserializeSave(serializeSave(duo))!;
  check("Wege im Koop: Kurs, Grundsatz und Ausbau gelten für den, der sie wählt, auch nach dem Laden", gain === "0,480" && !duo.players[0].course && saved.players[1].creeds?.realm === 0 && saved.towns.find((t) => t.owner === 1)!.branches?.market === 0, gain);
  duo.players[0].research = { completed: ["war_drill", "war_flank"], active: null };
  duo.players[1].research = { completed: ["war_drill"], active: null };
  duo.mode = "map";
  const shared = researchPreview(setCourse({ ...duo, day: 8 }, "war"), "war_flank")!;
  check("Wege im Koop: Kurs und Wissen des Partners zählen zusammen, mindestens ein Tag", shared.totalDays === 1 && shared.coopDiscountDays === 1, `${shared.totalDays}`);
}
