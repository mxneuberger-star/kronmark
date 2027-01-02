// Gleicher Seed, gleiches Ergebnis: Keine Datei, aus der die Spielregeln bestehen, würfelt oder liest die Uhr.
// Ausgangspunkt sind alle Dateien, die engine.ts lädt oder die selbst Regeln aus engine.ts benutzen und einen neuen Spielstand liefern.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { importsOf } from "../check-process.mjs";

type Check = (name: string, ok: boolean, detail?: string) => void;
const GAME = resolve(dirname(fileURLToPath(import.meta.url)), "../../src/game");
/** Uhrzeit nur für Zeitstempel von Spielständen und die Messung der KI-Dauer, nie für eine Regel. */
const CLOCK_OK = /aiT0|aiElapsed|SAVE_SAVED_AT_KEY|savedAt: Date\.now|const ts = typeof timestampMs|buildAutosaveMeta\(/;

export default function (check: Check) {
  const code = (f: string) => readFileSync(f, "utf8");
  const files = new Set<string>();
  const visit = (f: string) => {
    if (files.has(f)) return;
    files.add(f);
    for (const t of importsOf(code(f))) if (t.startsWith(".")) {
      const next = [`${resolve(dirname(f), t)}.ts`, resolve(dirname(f), t, "index.ts")].find((p) => existsSync(p));
      if (next) visit(next);
    }
  };
  visit(join(GAME, "engine.ts"));
  for (const n of readdirSync(GAME)) if (n.endsWith(".ts") && /\bcloneGame\b/.test(code(join(GAME, n)))) visit(join(GAME, n));
  const names = [...files].map((f) => relative(GAME, f));
  const bad = [...files].flatMap((f) => code(f).split("\n").map((l, i) => ({ l: l.replace(/\/\/.*$/, "").replace(/^\s*\*.*$/, ""), i, f })))
    .filter(({ l }) => /\bMath\.random\b/.test(l) || (/\bDate\.now\b|\bperformance\.now\b|\bnew Date\s*\(\s*\)/.test(l) && !CLOCK_OK.test(l)))
    .map(({ l, i, f }) => `${relative(GAME, f)}:${i + 1} ${l.trim().slice(0, 60)}`);
  check("Regeln: kein Zufall und keine Uhr in engine.ts und allen Regeldateien", bad.length === 0, bad.join("; "));
  check("Regeln: auch neue Dateien mit Spielregeln werden auf Zufall geprüft", ["parties.ts", "marshal.ts", "worldMap.ts", "ties.ts", "diplomacy.ts"].every((n) => names.includes(n)), names.join(" "));
}
