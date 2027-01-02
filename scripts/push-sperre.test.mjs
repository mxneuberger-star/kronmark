import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { cpSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

const HOOKS = new URL("../.githooks", import.meta.url).pathname;

test("Git lehnt Pushes auf main und gh-pages und das Löschen von Zweigen ab, eigene Zweige gehen durch", () => {
  const dir = mkdtempSync(join(tmpdir(), "km-push-"));
  const work = join(dir, "arbeit");
  const git = (...a) => execFileSync("git", ["-C", work, ...a], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
  execFileSync("git", ["init", "-q", "--bare", join(dir, "fern.git")]);
  execFileSync("git", ["init", "-q", "-b", "claude/x", work]);
  cpSync(HOOKS, join(work, ".githooks"), { recursive: true });
  git("config", "core.hooksPath", ".githooks");
  git("remote", "add", "origin", join(dir, "fern.git"));
  git("add", "-A");
  git("-c", "user.name=t", "-c", "user.email=t@example.invalid", "commit", "-qm", "x");
  const push = (...a) => spawnSync("git", ["-C", work, "push", ...a], { encoding: "utf8" });
  for (const a of [["origin", "HEAD:main"], ["origin", "HEAD:refs/heads/gh-pages"], ["--force", "origin", "HEAD:main"]]) {
    const r = push(...a);
    assert.notEqual(r.status, 0, a.join(" "));
    assert.match(r.stderr, /Gesperrt/);
  }
  assert.equal(push("-u", "origin", "claude/x").status, 0);
  assert.match(push("origin", "--delete", "claude/x").stderr, /Gesperrt/);
});
