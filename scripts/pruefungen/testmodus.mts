// Testmodus: Jeder Link führt genau dorthin, wohin er soll, immer gleich, und geänderte Werte bleiben im Testmodus.
import { UNITS } from "../../src/game/content";
import { attackTarget, autoResolveCombat, deserializeSave, MAP_EVENTS, preview, serializeSave, type Game } from "../../src/game/engine";
import { bunkerPending, pendingStory } from "../../src/game/story";
import { applyValues, buildTest, DEFAULT_SPEC, liveValue, readSpec, setValue, specQuery, testEvents, withLive, withValues, type TestSpec } from "../../src/game/testMode";

type Check = (name: string, ok: boolean, detail?: string) => void;
const spec = (p: Partial<TestSpec>): TestSpec => ({ ...DEFAULT_SPEC, values: {}, ...p });

/** Was der Spieler nach dem Start vor sich hat. */
function shown(g: Game): string {
  if (g.combat) return "kampf-" + g.combat.kind;
  if (g.mode === "victory") return g.winner === 0 ? "sieg" : "niederlage";
  if (g.activeCrisisEvent) return "krise-" + g.activeCrisisEvent;
  if (g.activeMapEvent) return "weg-" + g.activeMapEvent;
  if (g.event) return "ort-" + g.sites.find((s) => s.id === g.event)!.kind;
  if (g.activeMerchantId) return "händler-" + g.merchants!.find((m) => m.id === g.activeMerchantId)!.name;
  if (g.offer != null) return "aufstieg";
  if (bunkerPending(g)) return "szene-bunker";
  const scene = pendingStory(g);
  if (scene) return "szene-" + scene.title;
  return g.campaign?.pendingAct ? "akt-" + g.campaign.pendingAct : g.mode;
}

export default function (check: Check) {
  const pristine = JSON.stringify(UNITS);
  const wrong: string[] = [], seen = new Set<string>();
  for (const seed of [3, 11, 240]) for (const e of testEvents()) {
    const want = e.id === "pendel" ? "ort-cave" : e.id === "haendler" || e.id === "runenschmied" ? "händler-" : e.id === "szene-bunker" ? e.id : e.group === "Geschichte" ? "szene-" + e.title : e.id;
    let got: string;
    try { got = shown(deserializeSave(serializeSave(buildTest(spec({ mode: "ereignis", event: e.id, seed }))))!); } catch (err) { got = String(err); }
    if (want.endsWith("-") ? !got.startsWith(want) : got !== want) wrong.push(`${seed} ${e.id}: ${got}`);
    seen.add(e.id);
  }
  check("TESTMODUS jedes Ereignis öffnet sich auf drei Karten, auch nach Speichern und Laden", wrong.length === 0 && seen.size === testEvents().length && seen.size > Object.keys(MAP_EVENTS).length + 20, `${seen.size} Ereignisse; ${wrong.slice(0, 6).join("; ")}`);

  const fights: string[] = [];
  for (const seed of [1, 3, 11, 240, 777]) for (const field of ["grass", "forest", "sand", "road"] as const) for (const [foe, kind] of [["lager", "monster"], ["belagerung", "siege"], ["calder", "lord"]] as const) {
    const s = spec({ seed, field, foe, foes: [{ unitId: "ogre", count: 9 }, { unitId: "bow", count: 21 }] });
    const g = buildTest(s), c = g.combat;
    const count = (side: 0 | 1) => c!.units.filter((u) => u.side === side).reduce((n, u) => n + u.count, 0);
    if (c?.kind !== kind || c.terrain !== field || count(0) !== 42 || count(1) !== 30) fights.push(`${seed} ${field} ${foe}: ${c?.kind} ${c?.terrain} ${c && count(0)}:${c && count(1)}`);
    else if (serializeSave(g) !== serializeSave(buildTest(s))) fights.push(`${seed} ${field} ${foe}: nicht gleich`);
    else if (autoResolveCombat(g).combat) fights.push(`${seed} ${field} ${foe}: endet nicht`);
  }
  check("TESTMODUS Schlacht: Gegnerart, Boden und Truppen wie im Link, gleicher Link gleicher Kampf, Kampf endet", fights.length === 0, fights.slice(0, 5).join("; "));

  const values: Record<string, number> = {};
  setValue(values, "bow", "min", 500);
  setValue(values, "wolf", "health", 77);
  setValue(values, "pike", "attack", UNITS.pike.attack);
  const s = spec({ mode: "schlacht", day: 9, grade: "iron", gold: 0, values });
  check("TESTMODUS Link hin und zurück ergibt dieselbe Einstellung, Unverändertes steht nicht darin", JSON.stringify(readSpec(specQuery(s))) === JSON.stringify(s) && specQuery(DEFAULT_SPEC) === "?test=schlacht" && values["bow-max"] === 500 && !("pike-attack" in values), specQuery(s));
  const junk = readSpec("?test=toString&heer=drache-5.pike--3.constructor-9&gegner=wolf-NaN&karte=-4&tag=1e99&stufe=__proto__&feld=water&id=krise-x&werte=pike-toString-4.__proto__-min-3.wolf-health-abc.bow-speed-999");
  const built = buildTest(junk);
  check("TESTMODUS unsinniger Link führt zu einer gültigen Partie", built.mode === "combat" && junk.day === 200 && junk.seed === 1 && JSON.stringify(junk.values) === '{"bow-speed":20}', JSON.stringify(junk));

  const g = buildTest(spec({}));
  const at = g.combat!.units.findIndex((u) => u.side === 0 && u.unitId === "bow"), foe = g.combat!.units.findIndex((u) => u.side === 1 && u.unitId === "wolf");
  g.combat!.order = g.combat!.units.map((_, i) => i);
  g.combat!.cursor = at;
  const before = preview(g, foe)!;
  const strong = withValues(g, { "bow-min": 50, "bow-max": 50, "wolf-health": 77 });
  const after = preview(strong, foe)!;
  const hit = attackTarget(strong, foe).combat!.lastAction!;
  check("TESTMODUS Werte gelten sofort im laufenden Kampf, Vorschau und Treffer stimmen überein", JSON.stringify(after) !== JSON.stringify(before) && strong.combat!.units[foe].topHp === 77 && g.combat!.units[foe].topHp !== 77 && hit.dmg > 0 && JSON.stringify(after).includes(String(hit.dmg)), `${JSON.stringify(after).slice(0, 160)} / ${hit.dmg}`);
  const rich = withLive(withLive(g, "gold", 123), "attack", 40);
  check("TESTMODUS Held und Vorräte sofort änderbar, der alte Stand bleibt unberührt", liveValue(rich, "gold") === 123 && liveValue(rich, "attack") === 40 && liveValue(g, "gold") === 5000);
  applyValues({});
  check("TESTMODUS zurückgesetzt stehen alle Truppenwerte wieder auf dem Original", JSON.stringify(UNITS) === pristine);
}
