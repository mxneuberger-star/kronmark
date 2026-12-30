// Schwüre, Wertung, Bestmarke, Karten-Code: Was der Bildschirm verspricht, muss die Engine tun.
import { DIFFICULTY_SCORE_PCT, EXPEDITION_OATHS, EXPEDITION_OATH_IDS } from "../../src/game/content";
import {
  buildExpeditionChronicleEntry, clearExpeditionChronicle, decodeShareSeed, encodeShareSeed, expeditionBest, expeditionScore,
  loadExpeditionChronicle, newGame, recordExpeditionChronicle, startGame, type Difficulty, type ExpeditionChronicleEntry, type Game,
} from "../../src/game/engine";

type Check = (name: string, ok: boolean, detail?: string) => void;

export default function (check: Check) {
  const make = (difficulty: Difficulty, oaths: readonly string[] = [], day = 40, extra: Partial<Game> = {}) => ({
    ...startGame(newGame(42, "foe", 36, difficulty, { gameMode: "solo", oaths: [...oaths] as never })), day, mode: "victory", winner: 0, ...extra,
  }) as Game;

  const expeditionOutcome = (g: Game) => (g.winner === 0 ? "victory" : "defeat");
  let sums = true;
  for (const d of ["relaxed", "kronmark", "iron"] as const) for (const o of [[], ["iron_tithe"], EXPEDITION_OATH_IDS]) for (const winner of [0, 1] as const) for (const day of [1, 33, 90]) {
    const g = make(d, o, day, { winner });
    const s = expeditionScore(g, expeditionOutcome(g));
    sums &&= s.lines.reduce((a, l) => a + l.points, 0) === s.total && s.total === buildExpeditionChronicleEntry(g, expeditionOutcome(g)).score;
  }
  check("Wertung: Die gezeigten Zeilen ergeben genau die Summe und die gespeicherte Wertung", sums);

  const total = (g: Game) => expeditionScore(g, expeditionOutcome(g)).total;
  check("Wertung: Schwerer zählt mehr, jeder Schwur zählt mehr",
    total(make("relaxed")) < total(make("kronmark")) && total(make("kronmark")) < total(make("iron")) &&
    EXPEDITION_OATH_IDS.every((o) => total(make("kronmark", [o])) > total(make("kronmark"))) && DIFFICULTY_SCORE_PCT.kronmark === 0);
  const lost = (day: number) => total(make("kronmark", [], day, { winner: 1 }));
  check("Wertung: Früh verlieren lohnt sich nie, früh siegen schon", lost(5) < lost(30) && lost(60) < total(make("kronmark", [], 60)) && total(make("kronmark", [], 20)) > total(make("kronmark", [], 50)));

  // Bestmarke: übersteht die Kürzung auf 20 Einträge, zählt Solo und Koop getrennt und lässt Einträge nach alter Rechnung aus.
  clearExpeditionChronicle();
  const top = recordExpeditionChronicle(make("iron", EXPEDITION_OATH_IDS, 15), "victory");
  for (let day = 21; day < 50; day++) recordExpeditionChronicle(make("relaxed", [], day), "victory");
  const list = loadExpeditionChronicle();
  const again = make("kronmark", [], 45);
  const best = expeditionBest(again, "victory");
  check("Bestmarke: bleibt nach 30 Partien erhalten und gilt nur für Solo", list.length === 20 && best.best?.id === top.id && expeditionBest({ ...again, coop: true } as Game, "victory").best === null, `${list.length} ${best.best?.score}`);
  const own = recordExpeditionChronicle(make("iron", EXPEDITION_OATH_IDS, 12), "victory");
  const after = expeditionBest(make("iron", EXPEDITION_OATH_IDS, 12), "victory");
  check("Bestmarke: Die eigene, schon gespeicherte Partie zählt nicht als frühere", after.best?.id === top.id && own.score > top.score);
  const same = recordExpeditionChronicle(make("kronmark", [], 12), "victory");
  check("Chronik: Gleiche Karte und gleicher Tag, anderer Grad: beide bleiben", loadExpeditionChronicle().some((e) => e.id === own.id) && same.id !== own.id);
  localStorage.setItem("kronmark-chronicle-v1", JSON.stringify([{ ...own, id: "alt", rules: undefined, score: 99999 } as ExpeditionChronicleEntry]));
  check("Bestmarke: Einträge nach alter Rechnung laden, zählen aber nicht", loadExpeditionChronicle().length === 1 && expeditionBest(again, "victory").best === null);
  clearExpeditionChronicle();

  // Karten-Code: Landschaft gehört zur Karte, alte Codes bleiben gültig.
  const base = { size: 84, seed: 180699, difficulty: "iron" as const, coop: false, oaths: ["iron_tithe" as const] };
  const frost = decodeShareSeed(encodeShareSeed({ ...base, biome: "frostmark" }));
  const old = decodeShareSeed("KM2-84-3VFF-I-S-2");
  check("Karten-Code: trägt die Landschaft, Codes ohne Landschaft bleiben gültig",
    frost?.biome === "frostmark" && frost.oaths[0] === "iron_tithe" && old?.seed === 180699 && (old?.biome ?? "kronmark") === "kronmark" &&
    encodeShareSeed(base) === "KM2-84-3VFF-I-S-2" && decodeShareSeed("KM2-84-3VFF-I-S-2-X") === null, encodeShareSeed(base));

  const march = EXPEDITION_OATHS.burning_march;
  check("Schwurtext: Brennende Mark nennt, was die Engine tut", !march.blurb.includes("Doppelte Ölfass") && !march.rewardLabel.includes("25 % Kampf-Beute") &&
    EXPEDITION_OATH_IDS.every((o) => EXPEDITION_OATHS[o].rewardLabel.includes(`+${EXPEDITION_OATHS[o].scoreBonusPct} % Wertung`)));
}
