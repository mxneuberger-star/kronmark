#!/usr/bin/env node
// Wächter für alle Agenten, eingetragen in .claude/settings.json. Meldet sich nur, wenn etwas nicht stimmt (Exit 2, Grund auf stderr).
//   vor Bash:           kein Push auf main oder gh-pages, kein erzwungenes Überschreiben, kein Löschen von Zweigen oder Projektordnern
//   nach Edit/Write:    neue Lint-Fehler der geänderten Datei, Zufall oder Uhr in den Spielregeln
// Die ganze Prüfung bleibt das Gate. Bewusst kein automatisches Umformatieren: Das würde aus kleinen Änderungen große machen.
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, statSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const RULES = /^src\/game\/(engine|content|goal|heroWalk|battlefield|diplomacy|hex|marshal|parties|ties|troops|worldMap)\.ts$|^src\/game\/(rpg|world)\//;
const PROTECTED = new Set(["src", "public", "scripts", "team", "docs", ".claude", ".github", ".git"]);

/** Zerlegt eine Befehlszeile in einzelne Befehle mit Wörtern. Anführungszeichen, Heredoc-Texte und Kommentare zählen nicht als Befehl. */
export function commandsOf(line) {
  const text = line.replace(/<<-?\s*(["']?)(\w+)\1([^\n]*)\n[\s\S]*?\n\s*\2(?=\n|$)/g, "$3");
  const out = [[]];
  let word = null;
  const endWord = () => { if (word !== null) out.at(-1).push(word); word = null; };
  const endCommand = () => { endWord(); if (out.at(-1).length) out.push([]); };
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === "\\") { if (text[i + 1] !== "\n") word = (word ?? "") + (text[i + 1] ?? ""); i++; }
    else if (ch === "'" || ch === '"') {
      word ??= "";
      for (i++; i < text.length && text[i] !== ch; i++) { if (ch === '"' && text[i] === "\\") i++; word += text[i] ?? ""; }
    } else if (ch === "#" && word === null) { while (i + 1 < text.length && text[i + 1] !== "\n") i++; }
    else if (/[\n;|()`]/.test(ch) || (ch === "&" && text[i - 1] !== ">" && text[i + 1] !== ">")) endCommand();
    else if (ch === ">" || ch === "<") {
      // Umleitung samt Ziel überspringen: "push origin main>log" bleibt ein Push auf main.
      if (word !== null && /^(\d+|&)$/.test(word)) word = null;
      endWord();
      const rest = /^[<>]+[&|]?[ \t]*("[^"]*"|'[^']*'|[^\s;|&()<>`]*)/.exec(text.slice(i));
      i += rest[0].length - 1;
    } else if (/\s/.test(ch)) endWord();
    else word = (word ?? "") + ch;
  }
  endWord();
  return out.filter((c) => c.length).map((words) => {
    const w = [...words];
    while (w.length && /^(\w+=.*|\{|sudo|env|xargs|time|command|exec|nohup|then|do|else|if|!)$/s.test(w[0])) {
      const first = w.shift();
      if (["sudo", "env", "xargs"].includes(first)) while (w[0]?.startsWith("-")) if (/^-[ugCILnPsd]$/.test(w.shift())) w.shift();
    }
    if (w[0] === "timeout") { w.shift(); while (w[0]?.startsWith("-")) w.shift(); w.shift(); }
    if (w[0]) w[0] = w[0].split("/").at(-1);
    return w;
  });
}

const branchOf = (dir) => {
  try {
    return execFileSync("git", ["-C", dir, "branch", "--show-current"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
  } catch {
    return "";
  }
};

/** Trifft das Löschen das Projekt selbst oder einen seiner Hauptordner? Ganze Arbeitskopien (Worktrees) dürfen weg. */
function hitsProject(path) {
  for (let root = path; ; root = dirname(root)) {
    if (existsSync(join(root, "team/bekannt.json"))) {
      const inside = relative(root, path).split("/").filter(Boolean);
      if (!inside.length || inside[0] === "*") return statSync(join(root, ".git"), { throwIfNoEntry: false })?.isDirectory() ?? false;
      return PROTECTED.has(inside[0]) && inside.length <= 2;
    }
    if (dirname(root) === root) return false;
  }
}

export function blocked(command, cwd = process.cwd(), branch = branchOf) {
  let dir = cwd;
  let current = null;
  for (const words of commandsOf(command)) {
    if (words[0] === "cd" && words[1]) dir = resolve(dir, words[1]);
    if (/^(ba|z|da)?sh$/.test(words[0] ?? "")) {
      const c = words.findIndex((w) => /^-[a-z]*c$/.test(w));
      const inner = c > 0 && words[c + 1] ? blocked(words[c + 1], dir, branch) : null;
      if (inner) return inner;
    }
    if (words[0] === "git") {
      let at = 1;
      let where = dir;
      while (words[at]?.startsWith("-")) {
        if (words[at] === "-C") where = resolve(dir, words[at + 1] ?? ".");
        at += /^(-[Cc]|--(git-dir|work-tree|namespace|exec-path))$/.test(words[at]) ? 2 : 1;
      }
      const args = words.slice(at + 1);
      if (["checkout", "switch"].includes(words[at])) current = args.filter((w) => !w.startsWith("-"))[0] ?? current;
      if (words[at] !== "push") continue;
      const refs = args.filter((w) => !w.startsWith("-")).slice(1);
      if (args.some((w) => w === "--force" || /^-[a-z]*f[a-z]*$/.test(w)) || refs.some((r) => r.startsWith("+"))) return "Erzwungenes Überschreiben ist gesperrt. Hol den fremden Stand mit git fetch und git merge.";
      if (args.some((w) => ["--delete", "-d", "--mirror", "--prune"].includes(w)) || refs.some((r) => r.startsWith(":"))) return "Zweige löschen ist endgültig und braucht das Ja von Max.";
      const targets = refs.length ? refs.map((r) => r.split(":").at(-1).replace(/^refs\/heads\//, "")) : ["HEAD"];
      const real = targets.map((t) => (t === "HEAD" || t === "@" ? (current ?? branch(where)) : t));
      if (args.includes("--all") || real.some((t) => t === "main" || t === "gh-pages")) return "main und gh-pages ändert nur der integrator, über den Pull Request und scripts/publish-pages.mjs.";
    }
    if (words[0] === "rm" && words.some((w) => /^-[a-zA-Z]*[rR]|^--recursive$/.test(w)) && words.slice(1).some((w) => !w.startsWith("-") && hitsProject(resolve(dir, w))))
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
    const why = blocked(input.tool_input?.command ?? "", input.cwd || process.cwd());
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
