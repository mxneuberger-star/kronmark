import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { blocked, randomInRules } from "../.claude/hooks/waechter.mjs";

const HOOK = new URL("../.claude/hooks/waechter.mjs", import.meta.url).pathname;
const run = (input) => spawnSync("node", [HOOK], { input: JSON.stringify(input), encoding: "utf8" });

test("gesperrt: main, gh-pages, Überschreiben, Löschen", () => {
  for (const c of [
    "git push origin main", "git push origin HEAD:main", "git push origin HEAD:refs/heads/gh-pages", "cd x && git -C /tmp/y push origin main",
    "git push --force origin claude/x", "git push -f", "git push -uf origin claude/x", "git push origin +claude/x", "git push origin --delete claude/x", "git push origin :claude/x",
    "rm -rf src", "rm -r ./public/game", "cd a; rm -fr .git",
  ]) assert.ok(blocked(c), c);
});

test("erlaubt: eigener Zweig, eigene Ausgaben, bloße Erwähnung", () => {
  for (const c of [
    "git push -u origin claude/main-menue", "git push --force-with-lease origin claude/x", "git push", "git fetch origin main", "git merge origin/main",
    'git commit -m "git push --force main erklärt"', "git log --grep push main", "rm -rf artifacts/gate dist-pages", "rm src/game/alt.ts", "node scripts/publish-pages.mjs",
  ]) assert.equal(blocked(c), null, c);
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
