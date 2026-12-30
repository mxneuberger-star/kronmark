#!/usr/bin/env node
// Wächter für alle Agenten, eingetragen in .claude/settings.json. Meldet sich nur, wenn etwas nicht stimmt (Exit 2, Grund auf stderr).
//   vor Bash:           kein Push auf main oder gh-pages, kein erzwungenes Überschreiben, kein Löschen von Zweigen oder Projektordnern
//   nach Edit/Write:    neue Lint-Fehler der geänderten Datei, Zufall oder Uhr in den Spielregeln
// Die ganze Prüfung bleibt das Gate. Bewusst kein automatisches Umformatieren: Das würde aus kleinen Änderungen große machen.
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, statSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { pathToFileURL } from "node:url";

const RULES = /^src\/game\/(engine|content|goal|heroWalk)\.ts$|^src\/game\/(rpg|world)\//;
const PROTECTED = /^(\.\/)?(src|public|scripts|team|docs|\.claude|\.github|\.git)(\/[\w.*-]*)?\/?$/;

export function blocked(command) {
  for (const part of command.split(/\n|&&|\|\||[;|]/)) {
    const words = part.trim().split(/\s+/).map((w) => w.replace(/^["']|["']$/g, ""));
    while (/^\w+=/.test(words[0] ?? "")) words.shift();
    if (words[0] === "git") {
      const at = words.indexOf("push");
      if (at < 1 || words.slice(1, at).some((w, i, all) => !w.startsWith("-") && !/^-[Cc]$/.test(all[i - 1] ?? ""))) continue;
      const args = words.slice(at + 1);
      const refs = args.filter((w) => !w.startsWith("-")).slice(1);
      const targets = refs.map((r) => r.replace(/^\+/, "").split(":").at(-1).replace(/^refs\/heads\//, ""));
      if (args.some((w) => w === "--force" || /^-[a-z]*f[a-z]*$/.test(w)) || refs.some((r) => r.startsWith("+"))) return "Erzwungenes Überschreiben ist gesperrt. Hol den fremden Stand mit git fetch und git merge.";
      if (args.some((w) => ["--delete", "-d", "--mirror", "--prune"].includes(w)) || refs.some((r) => r.startsWith(":"))) return "Zweige löschen ist endgültig und braucht das Ja von Max.";
      if (targets.some((t) => t === "main" || t === "gh-pages")) return "main und gh-pages ändert nur der integrator, über den Pull Request und scripts/publish-pages.mjs.";
    }
    if (words[0] === "rm" && words.some((w) => /^-[a-zA-Z]*[rR]|^--recursive$/.test(w)) && words.slice(1).some((w) => PROTECTED.test(w)))
      return "Projektordner werden nicht still gelöscht. Einzelne Dateien mit git rm und Begründung in decisions.md, Bestehendes nur mit Ja von Max.";
  }
  return null;
}

export function randomInRules(file, text) {
  if (!RULES.test(file)) return [];
  return text.split("\n").filter((l) => /\bMath\.random\s*\(|\bDate\.now\s*\(|\bnew Date\s*\(\s*\)/.test(l.replace(/\/\/.*$/, "")));
}

function lintNews(root, file) {
  // Große Dateien brauchen über eine Sekunde je Änderung, dort genügt das Gate.
  if (!/\.(ts|tsx|mts|mjs)$/.test(file) || statSync(join(root, file)).size > 400_000 || !existsSync(join(root, "node_modules/.bin/eslint"))) return [];
  let out;
  try {
    out = execFileSync("node_modules/.bin/eslint", [file, "-f", "json"], { cwd: root, encoding: "utf8", maxBuffer: 1 << 26, stdio: ["ignore", "pipe", "ignore"] });
  } catch (e) {
    out = e.stdout;
  }
  let messages;
  try {
    messages = JSON.parse(out)[0]?.messages ?? [];
  } catch {
    return [];
  }
  const known = JSON.parse(readFileSync(join(root, "team/bekannt.json"), "utf8")).lint;
  const byRule = {};
  for (const m of messages) if (m.severity === 2) (byRule[m.ruleId ?? "kaputte Datei"] ??= []).push(m);
  return Object.entries(byRule)
    .filter(([rule, list]) => list.length > (known[`${file} ${rule}`] ?? 0))
    .map(([rule, list]) => `${file}:${list.at(-1).line} ${rule}: ${list.at(-1).message}`);
}

function main() {
  const input = JSON.parse(readFileSync(0, "utf8"));
  const stop = (text) => {
    console.error(text);
    process.exitCode = 2;
  };
  if (input.hook_event_name === "PreToolUse") {
    const why = blocked(input.tool_input?.command ?? "");
    return why ? stop(`Gesperrt: ${why}`) : undefined;
  }
  const path = input.tool_input?.file_path;
  if (!path || !existsSync(path)) return;
  // Die Datei kann in einem anderen Arbeitsbereich liegen als dieser Wächter.
  let root;
  try {
    root = execFileSync("git", ["-C", dirname(path), "rev-parse", "--show-toplevel"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
  } catch {
    return;
  }
  const file = relative(root, path);
  if (!existsSync(join(root, "team/bekannt.json")) || file.startsWith("..")) return;
  const text = readFileSync(path, "utf8");
  let before = "";
  try {
    before = execFileSync("git", ["-C", root, "show", `HEAD:${file}`], { encoding: "utf8", maxBuffer: 1 << 26, stdio: ["ignore", "pipe", "ignore"] });
  } catch {
    before = ""; // neue Datei
  }
  const old = new Set(randomInRules(file, before));
  const found = [
    ...randomInRules(file, text).filter((l) => !old.has(l)).map((l) => `${file}: Zufall oder Uhr in den Spielregeln, gleicher Seed muss gleiches Ergebnis geben: ${l.trim().slice(0, 100)}`),
    ...lintNews(root, file),
  ];
  if (found.length) stop(`Neu in dieser Datei:\n${found.slice(0, 5).join("\n")}`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    main();
  } catch (e) {
    // Ein kaputter Wächter darf die Arbeit nicht anhalten; das Gate prüft alles noch einmal.
    console.error(`Wächter übersprungen: ${e.message}`);
    process.exitCode = 0;
  }
}
