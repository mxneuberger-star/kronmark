#!/usr/bin/env node
// Ein Befehl für alle Prüfungen. Ausgabe kurz, volle Protokolle in artifacts/gate/<name>.log.
//   npm run gate                 schnell (rund 40 s): Regeln, Typen, Lint, Einheitentests, Spielertypen, Builds, Budgets
//   npm run gate -- --voll       dazu alle Browser-Prüfungen
//   npm run gate -- --nur=verify,tsc   nur diese Schritte (nach einem Fehler genau die roten wiederholen)
// Exit 0 = alles grün, 1 = mindestens ein Schritt rot, 2 = falscher Aufruf.
// Altlasten stehen in team/bekannt.json. Dort nichts ergänzen, um grün zu werden: Die Liste darf nur kürzer werden.
import { spawn, execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";

const root = new URL("..", import.meta.url).pathname;
process.chdir(root);
const LOGS = join(root, "artifacts/gate");
mkdirSync(LOGS, { recursive: true });
const known = JSON.parse(readFileSync("team/bekannt.json", "utf8"));
const git = (...args) => execFileSync("git", args, { encoding: "utf8" }).trim();

function exec(name, cmd, env = {}) {
  return new Promise((resolve) => {
    const child = spawn("bash", ["-c", cmd], { env: { ...process.env, ...env } });
    let out = "";
    child.stdout.on("data", (d) => (out += d));
    child.stderr.on("data", (d) => (out += d));
    child.on("error", (e) => resolve({ code: 1, out: String(e) }));
    child.on("close", (code) => {
      writeFileSync(join(LOGS, `${name}.log`), out);
      resolve({ code: code ?? 1, out });
    });
  });
}
const summary = (out) => out.match(/(?:Summary|SUMMARY)[^\n]*|\w+_VERIFY_OK[^\n]*|ALL_\w+_PASSED[^\n]*/g)?.at(-1) ?? "";
const plain = ({ code, out }) => ({ ok: code === 0, info: summary(out) });

function lint({ out }) {
  let files;
  try { files = JSON.parse(out); } catch { return { ok: false, info: "ESLint lieferte kein Ergebnis" }; }
  const now = {};
  for (const f of files) for (const m of f.messages) if (m.severity === 2) {
    const key = `${relative(root, f.filePath)} ${m.ruleId ?? "kaputte Datei"}`;
    now[key] = (now[key] ?? 0) + 1;
  }
  const fresh = Object.keys(now).filter((k) => now[k] > (known.lint[k] ?? 0));
  const gone = Object.keys(known.lint).filter((k) => (now[k] ?? 0) < known.lint[k]);
  if (process.env.GATE_LINT_LISTE) writeFileSync(process.env.GATE_LINT_LISTE, JSON.stringify(now));
  return { ok: files.length > 0 && !fresh.length, info: fresh.length ? `NEU: ${fresh.join("; ")}` : `nur Altlasten${gone.length ? `, ${gone.length} behoben, bitte aus team/bekannt.json streichen` : ""}` };
}
/** Altlasten dürfen gegenüber origin/main nur weniger werden, Mindestzahlen nur steigen. */
function debt({ code, out }) {
  if (code === 3) return { ok: true, info: "auf main noch keine Liste" };
  let base;
  try { base = JSON.parse(out); } catch { return { ok: false, info: "origin/main nicht lesbar, erst git fetch origin main" }; }
  const looser = [
    ...Object.keys(known.lint).filter((k) => known.lint[k] > (base.lint[k] ?? 0)),
    ...known.rotVorlage.filter((n) => !base.rotVorlage.includes(n)),
    ...known.playtest.map((p) => p.muster).filter((m) => !base.playtest.some((p) => p.muster === m)),
    ...Object.keys(base.mindestTests).filter((k) => (known.mindestTests[k] ?? 0) < base.mindestTests[k]),
  ];
  return { ok: !looser.length, info: looser.length ? `gelockert: ${looser.join("; ")}` : "" };
}
const unit = (name) => ({ out }) => {
  const total = Number(out.match(/^# tests (\d+)/m)?.[1] ?? 0);
  const red = [...out.matchAll(/^not ok \d+ - (.*)$/gm)].map((m) => m[1]);
  const fresh = red.filter((n) => !known.rotVorlage.includes(n));
  const least = known.mindestTests[name];
  const idle = ["skipped", "todo", "cancelled"].reduce((sum, k) => sum + Number(out.match(new RegExp(`^# ${k} (\\d+)`, "m"))?.[1] ?? 0), 0);
  const cut = `${total < least ? `, NUR ${total} VON MINDESTENS ${least} TESTS GELAUFEN` : ""}${idle ? `, ${idle} ÜBERSPRUNGEN ODER ABGEBROCHEN` : ""}`;
  return { ok: !cut && fresh.length === 0, info: `${total - red.length}/${total} grün, ${red.length - fresh.length} bekannte Altlasten${fresh.length ? `, NEU ROT: ${fresh.join("; ")}` : ""}${cut}` };
};

const browser = (name, viewport) => ({ name: `qa-${name}${viewport ? `-${viewport}` : ""}`, cmd: `npx tsx scripts/qa-${name}.mts`, env: viewport ? { KM_VIEWPORT: viewport } : {} });
const step = (name, cmd, read = plain) => ({ name, cmd, read });

// Phase 1 läuft allein: verify enthält Zeitmessungen, die unter Rechnerlast fälschlich rot werden.
// Phase 2 parallel; die Builds bleiben in einer Kette, weil beide public/game/km-texts.bin schreiben.
const tableHash = () => createHash("sha256").update(readFileSync("public/game/km-texts.bin")).digest("hex");
let firstTable = "";
const phases = [
  [[step("verify", "npx tsx scripts/verify-kronmark.mts"), step("verify-economy", "npx tsx scripts/verify-economy.mts")]],
  [
    [step("tsc", "npx tsc --noEmit"), step("altlasten", "git rev-parse -q --verify origin/main >/dev/null || exit 1; git cat-file -e origin/main:team/bekannt.json 2>/dev/null || exit 3; git show origin/main:team/bekannt.json", debt), step("prozess", "node scripts/check-process.mjs")],
    [step("lint", "npx eslint . -f json 2>/dev/null", lint), step("unit-skripte", "npm run -s test:skripte", unit("skripte")), step("unit-app", "npm run -s test:app", unit("app"))],
    [step("verify-rpg", "npx tsx scripts/verify-rpg.mts"), step("playtest", "npx tsx scripts/playtest-profiles.mts")],
    [
      step("build", "npm run build"),
      step("pages", "npx vite build --config vite.pages.config.ts"),
      step("budgets", "node scripts/check-budgets.mjs", ({ code, out }) => ({ ok: code === 0, info: out.match(/^FAIL.*$/gm)?.join("; ") ?? `Gzip ${out.match(/Gzip\w*: (\d+ <= \d+ \([\d.]+ ?%)/)?.[1] ?? "?"})` })),
      step("texttabelle", "true", () => ({ ok: tableHash() === firstTable, info: tableHash() === firstTable ? "" : "zwei Builds desselben Stands erzeugen verschiedene Texttabellen" })),
    ],
  ],
];
const browserPhase = [[browser("overworld", "1920")], [browser("overworld", "1366")], [browser("input-context"), browser("font-size")], [browser("battle-menus")], [browser("menu")], [browser("geschichte"), browser("touch"), browser("testmodus")], [browser("partie")]];

const args = process.argv.slice(2);
const only = args.find((a) => a.startsWith("--nur="))?.slice(6).split(",");
const bad = args.filter((a) => a !== "--voll" && !a.startsWith("--nur="));
const all = [...phases, browserPhase];
const names = all.flat(2).map((s) => s.name);
const missing = only?.filter((n) => !names.includes(n)) ?? [];
if (bad.length || missing.length) {
  console.error(`Unbekannt: ${[...bad, ...missing].join(", ")}\nSchritte: ${names.join(", ")}`);
  process.exit(2);
}
// Budgets und Texttabelle gelten nur für einen frischen Build, deshalb wird er bei Teilläufen mitgenommen.
if (only?.some((n) => ["budgets", "texttabelle"].includes(n))) only.push("build", "pages");
const plan = (only ? all : args.includes("--voll") ? all : phases)
  .map((phase) => phase.map((chain) => chain.filter((s) => !only || only.includes(s.name))).filter((c) => c.length))
  .filter((phase) => phase.length);

if (!existsSync("node_modules/.bin/tsx")) {
  console.log("Pakete fehlen, installiere mit npm ci ...");
  execFileSync("npm", ["ci", "--no-audit", "--no-fund"], { stdio: "inherit" });
}
// verify liest die Texttabelle, sie ist nicht eingecheckt und muss zum aktuellen Code passen.
const planned = plan.flat(2).map((s) => s.name);
const needsPages = planned.some((n) => ["verify", "texttabelle"].includes(n)) || (planned.some((n) => n.startsWith("qa-")) && !planned.includes("pages"));
if (needsPages && (await exec("pages", "npx vite build --config vite.pages.config.ts")).code) {
  console.error("ROT  pages, der Build schlägt fehl. Protokoll: artifacts/gate/pages.log");
  process.exit(1);
}
if (needsPages) firstTable = tableHash();

const results = [];
const began = Date.now();
for (const phase of plan) {
  await Promise.all(phase.map(async (chain) => {
    for (const s of chain) {
      const t = Date.now();
      const { ok, info } = (s.read ?? plain)(await exec(s.name, s.cmd, s.env));
      const seconds = Math.round((Date.now() - t) / 1000);
      results.push({ name: s.name, ok, seconds, info });
      console.log(`${ok ? "ok  " : "ROT "} ${s.name.padEnd(20)} ${String(seconds).padStart(3)} s  ${info}`);
    }
  }));
}
const red = results.filter((r) => !r.ok).map((r) => r.name);
const dirty = git("status", "--porcelain") !== "";
writeFileSync(join(LOGS, "ergebnis.json"), JSON.stringify({ commit: git("rev-parse", "--short", "HEAD"), geaendert: dirty, sekunden: Math.round((Date.now() - began) / 1000), rot: red, schritte: results }, null, 1));
console.log(`\n${only ? "TEILLAUF" : args.includes("--voll") ? "Gate voll" : "Gate schnell"} ${red.length ? "ROT" : "GRUEN"}: ${results.length - red.length}/${results.length} Schritte in ${Math.round((Date.now() - began) / 1000)} s, Stand ${git("rev-parse", "--short", "HEAD")}${dirty ? " mit offenen Änderungen" : ""}`);
if (red.length) console.log(`Nur Rotes wiederholen: npm run gate -- --nur=${red.join(",")}   Protokolle: artifacts/gate/`);
process.exit(red.length ? 1 : 0);
