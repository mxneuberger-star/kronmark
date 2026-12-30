#!/usr/bin/env node
// Holt den aktuellen Hauptstand in den eigenen Zweig: npm run nachziehen
// CHANGELOG, decisions und Lernlog fügt Git selbst zusammen (.gitattributes). Die Texttabelle wird danach
// immer neu gebaut, weil sie zum gemeinsamen Code passen muss. Bei jedem anderen Konflikt bricht das Skript ab
// und nennt die Dateien; dort entscheidet ein Mensch oder der zuständige Agent.
// Exit 0 = fertig, 1 = Konflikte von Hand lösen, 2 = Voraussetzung fehlt.
import { execFileSync, spawnSync } from "node:child_process";

const TABLE = "public/game/km-texts.bin";
const root = new URL("..", import.meta.url).pathname;
const git = (...args) => execFileSync("git", args, { cwd: root, encoding: "utf8" }).trim();
const stop = (code, text) => { console.error(text); process.exit(code); };

if (["main", "gh-pages", "HEAD"].includes(git("rev-parse", "--abbrev-ref", "HEAD"))) stop(2, "Nur auf einem eigenen Zweig nutzen.");
if (git("status", "--porcelain", "--untracked-files=no")) stop(2, "Erst eigene Änderungen einchecken.");
git("fetch", "origin", "main");
const merge = spawnSync("git", ["merge", "--no-commit", "--no-ff", "origin/main"], { cwd: root, encoding: "utf8" });
const conflicts = git("diff", "--name-only", "--diff-filter=U").split("\n").filter(Boolean);
if (merge.status && !conflicts.length) stop(1, merge.stdout + merge.stderr);
if (conflicts.includes(TABLE)) git("checkout", "--theirs", "--", TABLE);
const open = conflicts.filter((f) => f !== TABLE);
if (open.length) stop(1, `Von Hand lösen: ${open.join(", ")}\nDanach: npx vite build --config vite.pages.config.ts, git add -A, git commit`);
if (!/Already up to date/.test(merge.stdout)) {
  execFileSync("npx", ["vite", "build", "--config", "vite.pages.config.ts"], { cwd: root, stdio: ["ignore", "ignore", "inherit"] });
  git("add", TABLE);
  git("commit", "--no-edit");
}
console.log(`Hauptstand ${git("rev-parse", "--short", "origin/main")} ist enthalten. Weiter mit: npm run gate`);
