#!/usr/bin/env node
// Projektgedächtnis gezielt abfragen statt 60 KB Doku zu lesen.
//   node scripts/wissen.mjs lage                 Offenes aus STATE, offene Befunde, letzte Funksprüche
//   node scripts/wissen.mjs suche UX kamera      Lehren, Methoden, Entscheidungen und Befunde, die zu den Wörtern passen
// Bereiche: ANIM UX BALANCE ENGINE PERF DEPLOY QA RENDER. Treffer mit den meisten Wörtern zuerst.
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const root = new URL("..", import.meta.url).pathname;
const read = (f) => (existsSync(join(root, f)) ? readFileSync(join(root, f), "utf8") : "");
const [mode, ...words] = process.argv.slice(2);
const cut = (s, n = 420) => (s.length > n ? `${s.slice(0, n)} …` : s);

function funk() {
  const dir = join(root, "team/funk");
  return readdirSync(dir).filter((f) => f.endsWith(".jsonl")).sort().flatMap((f) =>
    readFileSync(join(dir, f), "utf8").split("\n").filter(Boolean).map((line, i) => {
      try { return JSON.parse(line); } catch { return { t: f, von: "?", an: "?", art: "KAPUTT", was: `Zeile ${i + 1} ist kein JSON` }; }
    }));
}
const findings = () => read("team/befunde.md").split("\n").filter((l) => /^\| P-\d+/.test(l));

if (mode === "lage") {
  // Mit diesem Befehl beginnt jeder Agent. Der Wächter in .claude/ lädt nur, wenn die Sitzung im Projektordner startet, die Git-Sperre in jedem Zweig, der .githooks enthält.
  try { execFileSync("git", ["config", "core.hooksPath", ".githooks"], { cwd: root, stdio: "ignore" }); } catch { console.log("ACHTUNG: Sperre .githooks/pre-push nicht aktiv, nichts hochladen.\n"); }
  const open = read("STATE.md").match(/## Offen\n([\s\S]*?)(?=\n---|\n## |$)/)?.[1].trim() ?? "nichts gefunden";
  console.log(`# Offen (STATE.md)\n${open}\n`);
  console.log(`# Offene Befunde (team/befunde.md)\n${findings().filter((l) => !/\| (?:zu|abgelehnt)\b[^|]*\|\s*$/.test(l)).join("\n") || "keine"}\n`);
  console.log("# Letzte Funksprüche (team/funk/)");
  for (const m of funk().slice(-10)) console.log(cut(JSON.stringify(m)));
} else if (mode === "suche" && words.length) {
  const chapters = (file) => read(file).split(/\n(?=#{2,3} )/).slice(1).map((c) => ({ from: file, text: c.replace(/\s+/g, " ") }));
  const lines = (file, test) => read(file).split("\n").filter((l) => test.test(l)).map((text) => ({ from: file, text }));
  const pool = [
    ...lines("lessons-kronmark.md", /^- \*\*[LFA]-\d+/),
    ...lines("decisions.md", /^- /),
    ...chapters("game-dev-playbook.md"),
    ...findings().map((text) => ({ from: "team/befunde.md", text })),
  ];
  const hits = pool
    .map((e) => ({ ...e, n: words.filter((w) => (/^[A-Z]{2,8}$/.test(w) ? e.text.includes(`[${w}]`) : e.text.toLowerCase().includes(w.toLowerCase()))).length }))
    .filter((e) => e.n > 0)
    .sort((a, b) => b.n - a.n)
    .slice(0, 12);
  for (const h of hits) console.log(`${h.from} (${h.n}/${words.length}): ${cut(h.text)}\n`);
  if (!hits.length) console.log("Kein Treffer. Andere Wörter versuchen; fehlt die Methode wirklich, recherchieren und ins Playbook eintragen.");
} else {
  console.error("Aufruf: node scripts/wissen.mjs lage | suche <Bereich oder Wörter>");
  process.exit(2);
}
