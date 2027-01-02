// Drei Wege: Kurs des Kronrats, Forschung, Talente und Grundsätze greifen ineinander.
import { HERO_KEYSTONES, SKILLS, TECH_TREE } from "../../src/game/content";
import { aiStrike, attackTarget, autoResolveCombat, canUnlockKeystone, chooseGrowth, dayMarch, deserializeSave, endTurn, getTownEconomySummary, incomeOf, keepGrowth, moveOf, newGame, preview, researchPreview, serializeSave, spendTalentPoint, startGame, startResearch, tryLevel, tryMove, unlockKeystone, type Combatant, type Game } from "../../src/game/engine";
import { chooseBranch, freeCrew } from "../../src/game/townBranch";
import { adoptCreed, creedBlock, CREEDS, setCourse, WAY_IDS, wayChoiceOpen } from "../../src/game/ways";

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
  const learned = { war: { offense: 2 }, realm: { estates: 2 }, arcane: { archery: 2 } };
  const ripe = (way: "war" | "realm" | "arcane") => {
    const g = fresh({ research: all, council: [way + "1", way + "2"], course: way, courseWeek: 1 });
    g.players[0].hero.skills = learned[way] as never;
    return g;
  };
  const lacks = (["research", "council", "course"] as const).every((k) => { const g = ripe("war"); delete g.players[0][k]; return !!creedBlock(g, "war", 0) && adoptCreed(g, "war", 0) === g; });
  const dull = ripe("war");
  dull.players[0].hero.skills = { estates: 2 } as never;
  const one = adoptCreed(ripe("war"), "war", 0);
  check("Wege: Ein Grundsatz braucht Techniken, Beschlüsse, Kurs und einen kundigen Helden, kostet und ist endgültig", lacks && !!creedBlock(dull, "war", 0) && one.players[0].creeds?.war === 0 && one.players[0].resources.gold === 18800 && adoptCreed(one, "war", 1) === one);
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
  duo.players[1].hero.skills = { logistics: 2 } as never;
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

  // Zweiter Spieler, zwei Heere: Jeder Grundsatz wirkt bei ihm genauso, der Partner bekommt nichts davon.
  const second = (way: "war" | "realm" | "arcane", pick: 0 | 1 | null) => {
    const g = structuredClone(newGame(173, "foe", 60, "kronmark", undefined, true)) as Game;
    Object.assign(g, { mode: "map", turn: 1, day: 14, monsters: [], lord: null });
    for (const p of g.players) {
      Object.assign(p.hero, { maxMana: 40, mana: 0, x: 1, y: 1 });
      p.reserve = [{ ...structuredClone(p.hero), pid: 1, x: 3, y: 1 }];
    }
    if (pick != null) g.players[1].creeds = { [way]: pick };
    const home = g.towns.find((t) => t.owner === 1)!;
    home.buildings = [...new Set([...home.buildings, "barracks" as const, "stable" as const])];
    home.pool = {} as never;
    if (home.economy) home.economy.order = 0;
    const n = endTurn(g);
    return n.players.map((p) => [p.hero, ...(p.reserve ?? [])].map((h) => `${h.mp}/${h.mana}`).join("+")).concat(JSON.stringify(n.towns.find((t) => t.owner === 1)!.pool));
  };
  const none = second("war", null), heer = second("war", 1), road = second("realm", 1), well = second("arcane", 1);
  const plus = (row: string, mp: number, mana: number) => row.split("+").map((h) => h.split("/").map(Number)).map(([a, b]) => `${a + mp}/${b + mana}`).join("+");
  const troops = (row: string) => JSON.parse(row) as Record<string, number>;
  const old7 = troops(none[2]), new7 = troops(heer[2]);
  check("Wege im Koop: Königsstraßen und Weltenquell gelten für beide Heere des zweiten Spielers, nicht für den Partner", road[1] === plus(none[1], 2, 0) && well[1] === plus(none[1], 0, 4) && road[0] === none[0] && well[0] === none[0] && none[1].includes("+"), `${none[1]} | ${road[1]} | ${well[1]}`);
  check("Wege im Koop: Volksheer bringt jeder Truppe mehr, auch den Reitern", Object.keys(old7).length >= 2 && Object.keys(old7).every((u) => new7[u] >= Math.max(old7[u] + 1, Math.floor(old7[u] * 1.1))), `${none[2]} ${heer[2]}`);

  // Die Anzeige „Marsch heute“ rechnet wie der Morgen: Erlass, Forschung und Grundsatz zählen mit.
  const full2 = ripe("realm");
  Object.assign(full2.players[0], { creeds: { realm: 1 }, decree: "roads" });
  Object.assign(full2.players[0].hero, { x: 1, y: 1 });
  const dawn = endTurn(full2), lead = dawn.players[0].hero;
  check("Wege: Der angezeigte Tagesmarsch ist der vom Morgen", lead.mp === dayMarch(dawn, 0, lead) && lead.mp >= moveOf(lead) + 6, `${lead.mp} gegen ${dayMarch(dawn, 0, lead)}`);

  // Zwei Spieler gegeneinander: Der Sturmangriff hängt am Schlagenden.
  const duel = (creeds: object, whose: 0 | 1, turn: 0 | 1) => {
    const g = fight({}), c = g.combat!;
    Object.assign(g, { turn });
    g.players[turn].hero.army = [{ unitId: "rider", count: 20 }] as never;
    Object.assign(g.players[whose], { creeds });
    const unit = (side: 0 | 1, unitId: Combatant["unitId"], x: number): Combatant => ({ ...c.units[0], side, unitId, count: 20, topHp: 5, x, y: 2, mp: 3, maxMp: 3, guard: false, retaliated: false, acted: false, abilityCd: 0 });
    c.units = [unit(0, "rider", 2), unit(1, "ogre", 3)];
    Object.assign(c, { order: [0, 1], cursor: 0, props: [], siegeState: undefined, exposed: null, arenaMod: undefined });
    return preview(g, 1)!.hit;
  };
  check("Wege im Koop: Sturmangriff hilft nur dem Spieler, der ihn beschlossen hat", duel({ war: 0 }, 1, 1) > duel({}, 1, 1) && duel({ war: 0 }, 0, 1) === duel({}, 0, 1));

  // Aufgehobene Punkte: Ein volles Talent steigt nicht über seinen Höchstrang.
  let full = structuredClone(up) as Game;
  full.players[0].hero.unspentTalentPoints = 6;
  const pickId = full.deals[0], stale = structuredClone(full) as Game;
  stale.players[0].hero.skills[pickId] = SKILLS[pickId].max;
  for (let i = 0; i < SKILLS[pickId].max; i++) full = spendTalentPoint(full, pickId);
  check("Wege: Kein Talent steigt über den Höchstrang", chooseGrowth(stale, pickId) === stale && full.players[0].hero.skills[pickId] === SKILLS[pickId].max && !full.deals.includes(pickId) && full.deals.length > 0);

  const odd = structuredClone(one) as Game;
  Object.assign(odd.players[0], { research: { completed: ["war_drill", "war_drill", "gibtsnicht"], active: { id: "auchnicht", daysLeft: 1, totalDays: 2 } }, creeds: { war: 0, realm: 0, arcane: 0 } });
  const fixed = deserializeSave(serializeSave(odd))!;
  check("Wege: Unbekannte und doppelte Techniken fallen beim Laden weg", fixed.players[0].research!.completed.join() === "war_drill" && !fixed.players[0].research!.active && Object.keys(fixed.players[0].creeds!).length === 2 && !wayChoiceOpen({ ...fixed, turn: 0 }));
}
