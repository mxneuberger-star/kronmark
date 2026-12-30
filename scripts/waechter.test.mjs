import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { blocked, randomInRules } from "../.claude/hooks/waechter.mjs";

const HOOK = new URL("../.claude/hooks/waechter.mjs", import.meta.url).pathname;
const run = (input) => spawnSync("node", [HOOK], { input: JSON.stringify(input), encoding: "utf8" });

// Ein eigenes kleines Projekt, damit das Ergebnis nicht davon abhängt, ob hier ein Worktree oder das Original liegt.
const PROJECT = mkdtempSync(join(tmpdir(), "km-projekt-"));
for (const d of [".git", "src/game", "public/game", "team", "artifacts/gate"]) mkdirSync(join(PROJECT, d), { recursive: true });
writeFileSync(join(PROJECT, "team/bekannt.json"), "{}");
const on = (branch) => (c) => blocked(c, PROJECT, () => branch);

test("gesperrt: main, gh-pages, Überschreiben, Löschen", () => {
  for (const c of [
    "git push origin main", "git push origin HEAD:main", "git push origin HEAD:refs/heads/gh-pages", "cd x && git -C /tmp/y push origin main",
    "git push --force origin claude/x", "git push -f", "git push -uf origin claude/x", "git push origin +claude/x", "git push origin --delete claude/x", "git push origin :claude/x",
    "(cd x && git push origin main)", "git checkout main && git push", "git switch main; git push origin HEAD", "git push --all", "git push origin 'main'", "git push origin main&",
    "timeout 60 git push origin main", "sudo /usr/bin/git push origin main", "git fetch 2>&1 | tail -1; git push origin main 2>&1 | tail -1", "echo $(git push origin main)",
    "git push origin main>log", "git push origin main 2>/dev/null", "git push >log origin main", "bash -c 'git push origin main'", "sh -lc 'cd x && git push origin main'",
    "git --git-dir x push origin main", "sudo -u bob git push origin main", "echo main | xargs git push origin main", "bash -c 'rm -rf src'",
    "rm -rf src", "rm -r ./public/game", "cd src; rm -fr ../.git", "rm -rf .", "rm -rf *", `rm -rf ${PROJECT}/src`, `rm -rf "${PROJECT}"`,
  ]) assert.ok(on("claude/x")(c), c);
  for (const c of ["git push", "git push origin HEAD", "git push -u origin @"]) assert.ok(on("main")(c), `auf main: ${c}`);
});

test("erlaubt: eigener Zweig, eigene Ausgaben, bloße Erwähnung", () => {
  for (const c of [
    "git push -u origin claude/main-menue", "git push --force-with-lease origin claude/x", "git push", "git push origin HEAD", "git fetch origin main", "git merge origin/main",
    'git commit -m "git push --force main erklärt"', 'git commit -m "Fix; git push origin main gesperrt"', "git log --grep push main", "git push -u origin claude/x # nicht -f, nie main",
    "git commit -F - <<'E'\nRegel\n\ngit push origin main ist gesperrt\nE\ngit push -u origin claude/x", "git checkout main; git checkout claude/y; git push",
    "rm -rf artifacts/gate dist-pages", "rm src/game/alt.ts", "node scripts/publish-pages.mjs", "rm -rf /tmp/irgendwas/src",
    "git push -u origin claude/x >main", "git push -u origin claude/x 2>&1 | tail -1", "git diff > main; git push origin claude/x", "bash -c 'npm run gate'", "bash scripts/x.sh -c main",
  ]) assert.equal(on("claude/x")(c), null, c);
});

test("Zufall und Uhr nur in den Spielregeln gemeldet, Kommentare zählen nicht", () => {
  assert.equal(randomInRules("src/game/engine.ts", "const a = Math.random();\n// kein Math.random()").length, 1);
  assert.equal(randomInRules("src/game/combat25d.ts", "const a = Math.random();").length, 0);
});

test("als Haken: Exit 2 mit Grund, sonst still", () => {
  const bad = run({ hook_event_name: "PreToolUse", tool_name: "Bash", tool_input: { command: "git push origin main" } });
  assert.equal(bad.status, 2);
  assert.match(bad.stderr, /integrator/);
  const good = run({ hook_event_name: "PreToolUse", tool_name: "Bash", tool_input: { command: "npm run gate" } });
  assert.deepEqual([good.status, good.stdout, good.stderr], [0, "", ""]);
  const outside = join(mkdtempSync(join(tmpdir(), "km-waechter-")), "a.ts");
  writeFileSync(outside, "const a = Math.random();");
  assert.equal(run({ hook_event_name: "PostToolUse", tool_name: "Write", tool_input: { file_path: outside } }).status, 0);
});
