// P-25: Nahkämpfer treffen nur auf Nachbarfeldern. Wer sein Ziel nicht erreicht, rückt vor und schlägt erst danach.
import { UNITS } from "../../src/game/content";
import { hexDistance } from "../../src/game/hex";
import { MARCH_SPEC, abilityPreview, aiStrike, attackTarget, autoResolveCombat, deserializeSave, newGame, preview, serializeSave, startGame, tryMove, useUnitAbility, type Combatant, type Game } from "../../src/game/engine";

type Check = (name: string, ok: boolean, detail?: string) => void;
const W = 9, H = 5;
type Unit = Combatant["unitId"];

/** Echter Kampf aus dem Spiel, danach nur Aufstellung, Boden und Hindernisse festgelegt. */
function base(seed: number): Game {
  const map = startGame(newGame(seed, "foe", 84, "kronmark", { gameMode: "solo" }));
  const camp = map.monsters[0], hero = map.players[0].hero;
  const beside = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => ({ x: camp.x + dx, y: camp.y + dy }))
    .find((c) => ["grass", "road", "sand", "forest"].includes(map.terrain[c.y * map.w + c.x]))!;
  const at = { ...map, seen: [map.seen[0].map(() => true), map.seen[1]], players: [{ ...map.players[0], hero: { ...hero, ...beside, mp: 40 } }, map.players[1]] } as Game;
  return tryMove(at, camp.x, camp.y);
}

export default function (check: Check) {
  const start = base(3);
  const unit = (side: 0 | 1, unitId: Unit, x: number, y: number, count = 6, mp = 3): Combatant =>
    ({ ...start.combat!.units[0], side, unitId, count, topHp: 5, x, y, mp, maxMp: mp, guard: false, retaliated: false, acted: false, abilityCd: 0 });
  const field = (units: Combatant[], patch: object = {}): Game => ({ ...start, combat: {
    ...start.combat!, units, order: units.map((_, i) => i), cursor: 0, props: [], siegeState: undefined, exposed: null, arenaMod: undefined,
    grid: Array.from({ length: W * H }, (_, i) => ({ x: i % W, y: Math.floor(i / W), surface: "none" as const, ttl: 0, propId: null })), ...patch } });
  const place = (u: { x?: number; y?: number }) => ({ x: u.x!, y: u.y! });

  // Jede Entfernung: getroffen wird nur, wer danach Nachbar ist, und die Vorschau sagt es genau so voraus.
  const reach: string[] = [];
  let hits = 0, marches = 0;
  for (let x = 1; x < W; x++) for (let y = 0; y < H; y++) for (const who of ["pike", "wolf"] as const) {
    const g = field([unit(0, who, 0, 2), { ...unit(1, "ogre", x, y, 30), retaliated: true }]);
    const look = preview(g, 1)!, after = attackTarget(g, 1).combat!, la = after.lastAction!;
    const dist = hexDistance({ x: 0, y: 2 }, { x, y }), landed = la.kind !== "wait";
    if (look.hit !== la.dmg || Boolean(look.march) === landed) reach.push(`${who} nach ${x},${y}: Vorschau ${look.hit}/${look.march}, Schlag ${la.dmg}`);
    if (landed !== dist <= 4) reach.push(`${who} ${dist} Felder weit: ${landed ? "trifft" : "trifft nicht"}`);
    if (!landed && (look.approachCell?.x !== after.units[0].x || look.approachCell?.y !== after.units[0].y)) reach.push(`${who} nach ${x},${y}: anderes Zielfeld`);
    if (!landed && hexDistance(place(after.units[0]), { x, y }) !== dist - 3) reach.push(`${who} nach ${x},${y}: rückt nicht voll vor`);
    if (landed) hits++; else marches++;
  }
  check("Hinlaufen: Nahkampf trifft nur nach Ankunft neben dem Ziel, die Vorschau nennt Schlag oder Vorrücken und das Feld",
    reach.length === 0 && hits > 10 && marches > 10, `${hits} Schläge, ${marches}-mal vorgerückt; ${reach.slice(0, 4).join("; ")}`);

  // Schilde hoch: Fernkampf trifft Vorrückende schwächer, in der nächsten Runde wieder voll.
  const volley = (marching: boolean) => {
    const g = field([unit(0, "bow", 0, 2, 20), unit(1, "ogre", 8, 2, 30)]);
    if (marching) g.combat!.units[1].marching = true;
    const look = preview(g, 1)!.hit, dmg = attackTarget(g, 1).combat!.lastAction!.dmg;
    return look === dmg ? dmg : -1;
  };
  const far = field([unit(0, "pike", 0, 2, 60), unit(1, "ogre", 8, 2, 30)]);
  const marched = attackTarget(far, 1);
  let next = marched;
  for (let n = 0; n < 4 && next.combat!.round === far.combat!.round; n++) next = aiStrike(next);
  check("Hinlaufen: Vorrückende sind bis zum Rundenende gegen Fernkampf geschützt, Vorschau und Schuss stimmen überein",
    Math.abs(volley(true) / volley(false) - MARCH_SPEC.rangedDamageMul) < 0.02 && marched.combat!.units[0].marching === true && next.combat!.round > far.combat!.round && !next.combat!.units[0].marching,
    `${volley(true)} statt ${volley(false)}, Runde ${next.combat!.round}`);

  // Eine Fähigkeit auf ein unerreichbares Ziel verbraucht weder Zug noch Abklingzeit.
  const bite = field([unit(0, "wolf", 0, 2), unit(1, "ogre", 8, 2, 30)]);
  const near = field([unit(0, "wolf", 7, 2), { ...unit(1, "ogre", 8, 2, 30), retaliated: true }]);
  const missed = useUnitAbility(bite, 1).combat!;
  check("Hinlaufen: Nahkampf-Fähigkeiten brauchen ein erreichbares Ziel und kosten sonst nichts",
    abilityPreview(bite, 1) === null && missed.cursor === 0 && !missed.units[0].acted && !missed.units[0].abilityCd && missed.units[1].count === 30 &&
      abilityPreview(near, 1)!.hit === useUnitAbility(near, 1).combat!.lastAction!.dmg);

  // Belagerung: Vor der geschlossenen Mauer rammt der Angreifer das Tor, der Verteidiger dahinter wird nicht verletzt.
  const siege = field([unit(0, "pike", 0, 2, 60), unit(1, "ogre", 8, 2, 30)], {
    props: [{ id: "siege-gate", kind: "siege_gate", side: 1, intact: true, x: 6, y: 2, hp: 50, maxHp: 50 }],
    siegeState: { isSiege: true, fortressName: "Prüfburg", wallCol: 6, gateRow: 2, gateHp: 50, gateMaxHp: 50, gateBreached: false, wallCoverPct: 0.3, gatePropId: start.combat!.siegeState?.gatePropId ?? "siege-gate" } });
  const ram = preview(siege, 1), rammed = attackTarget(siege, 1).combat!;
  check("Hinlaufen: Vor dem geschlossenen Tor rammt der Angreifer das Tor statt durch die Mauer zu schlagen",
    ram?.march === "gate" && ram.hit === 0 && rammed.siegeState!.gateHp < 50 && rammed.units[1].count === 30, `${ram?.march}, Tor ${rammed.siegeState!.gateHp}/50`);

  // Pylon direkt hinter der Bresche: Auf Entspannt löst ihn kein Gegner aus, der Kampf muss trotzdem enden.
  const plugged = field([unit(0, "rider", 1, 2, 14), unit(1, "pike", 7, 2)], {
    props: [{ id: "stopfen", kind: "rune_pylon", side: 1, intact: true, x: 6, y: 2 }],
    siegeState: { ...siege.combat!.siegeState!, wallCol: 5, gateHp: 0, gateBreached: true } });
  plugged.difficulty = "relaxed";
  check("Hinlaufen: Ein Hindernis im einzigen Weg wird geräumt, der Kampf bleibt nie stecken",
    preview(plugged, 1)!.march === "clear" && attackTarget(plugged, 1).combat?.props?.[0].intact !== true && autoResolveCombat(plugged).mode !== "combat", `${preview(plugged, 1)!.march}`);

  // Jeder Kampf endet, gleicher Stand ergibt gleichen Verlauf, auch mit Fässern, Säulen und Gedränge.
  const kinds = Object.keys(UNITS) as Unit[], melee = kinds.filter((k) => !UNITS[k].ranged), ranged = kinds.filter((k) => UNITS[k].ranged);
  const stuck: string[] = [];
  let fights = 0;
  for (let seed = 1; seed <= 6; seed++) {
    const real = base(seed);
    if (!real.combat) continue;
    for (let mix = 0; mix < 10; mix++) {
      const g = structuredClone(real), c = g.combat!;
      const taken = new Set(c.props?.map((p) => `${p.x},${p.y}`));
      c.units = [0, 1].flatMap((side) => Array.from({ length: 2 + (mix + side) % 4 }, (_, i) => {
        const list = (mix + i + side) % 5 === 0 ? ranged : melee;
        return { ...unit(side as 0 | 1, list[(seed + mix * 3 + i) % list.length], side ? 7 + (i & 1) : i & 1, i, 5 + (seed * mix + i) % 9), topHp: 1 };
      })).filter((u) => !taken.has(`${u.x},${u.y}`));
      c.order = c.units.map((_, i) => i);
      c.cursor = 0;
      const end = autoResolveCombat(g);
      fights++;
      if (end.mode === "combat") stuck.push(`Karte ${seed}, Mischung ${mix}: Runde ${end.combat!.round}`);
      else if (serializeSave(end) !== serializeSave(autoResolveCombat(structuredClone(g)))) stuck.push(`Karte ${seed}, Mischung ${mix}: zwei Verläufe`);
    }
  }
  check("Hinlaufen: Jeder Kampf endet und läuft bei gleichem Stand gleich ab", stuck.length === 0 && fights >= 40, `${fights} Kämpfe; ${stuck.slice(0, 4).join("; ")}`);

  const old = deserializeSave(serializeSave(far))!, saved = deserializeSave(serializeSave(marched))!;
  check("Hinlaufen: Kämpfe aus alten Spielständen laufen weiter, der Schutz übersteht das Speichern",
    attackTarget(old, 1).combat!.units[0].x === marched.combat!.units[0].x && saved.combat!.units[0].marching === true);
}
