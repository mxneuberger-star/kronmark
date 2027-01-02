// Gleicher Seed, gleiches Ergebnis: Keine Datei in src/game würfelt oder liest die Uhr, außer reiner Darstellung und Ton.
// Neue Dateien zählen von selbst mit. In SHOW gehört nur, was den Spielstand nie verändert.
import { readdirSync, readFileSync } from "node:fs";

type Check = (name: string, ok: boolean, detail?: string) => void;
const GAME = new URL("../../src/game/", import.meta.url);
const SHOW = /^(three\/|(combat25d|physics25d|draw|sound)\.ts$)/;
/** Uhrzeit nur für Zeitstempel von Spielständen und die Messung der KI-Dauer, nie für eine Regel. */
const CLOCK_OK = /const aiT0 =|const aiElapsed =|SAVE_SAVED_AT_KEY|savedAt: Date\.now|const ts = typeof timestampMs|buildAutosaveMeta\(/;
const DICE = /\bMath\s*\[|\bMath\.random\b|\}\s*=\s*Math\b|\bgetRandomValues\b|\brandomUUID\b/;
const CLOCK = /\bDate\.now\b|\bperformance\.now\b|\bnew Date\b(?!\s*\(\s*[^)\s])/;

export default function (check: Check) {
  const files = (readdirSync(GAME, { recursive: true }) as string[]).filter((n) => /\.tsx?$/.test(n) && !SHOW.test(n));
  const bad = files.flatMap((n) => readFileSync(new URL(n, GAME), "utf8")
    .replace(/\/\*[\s\S]*?\*\//g, (c) => c.replace(/[^\n]/g, "")).split("\n")
    .map((l, i) => ({ l: l.replace(/(^|\s)\/\/.*$/, ""), at: `${n}:${i + 1}` })))
    .filter(({ l }) => DICE.test(l) || (CLOCK.test(l) && !CLOCK_OK.test(l)))
    .map(({ l, at }) => `${at} ${l.trim().slice(0, 60)}`);
  const seen = ["engine.ts", "story.ts", "diplomacy.ts", "rpg/dialogueEngine.ts"].every((n) => files.includes(n));
  check("Regeln: kein Zufall und keine Uhr in src/game außer in Darstellung und Ton", seen && bad.length === 0, `${files.length} Dateien; ${bad.join("; ")}`);
}
