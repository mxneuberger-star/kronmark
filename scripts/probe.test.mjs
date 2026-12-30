import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { mergeAll, ownPulls, parseArgs } from "./probe.mjs";

test("Probe: Protokolle und Texttabelle passen zusammen, echter Konflikt wird gemeldet und ausgelassen", () => {
  const dir = mkdtempSync(join(tmpdir(), "km-probe-test-"));
  try {
    const git = (...a) => execFileSync("git", ["-c", "user.name=t", "-c", "user.email=t@localhost", ...a], { cwd: dir, encoding: "utf8" }).trim();
    const put = (f, s) => writeFileSync(join(dir, f), s);
    git("init", "-q", "-b", "main");
    mkdirSync(join(dir, "public/game"), { recursive: true });
    put(".gitattributes", readFileSync(new URL("../.gitattributes", import.meta.url), "utf8"));
    put("CHANGELOG.md", "# Titel\n");
    put("code.ts", "alt\n");
    put("public/game/km-texts.bin", "0");
    git("add", "-A");
    git("commit", "-qm", "basis");
    const branch = (name, code) => {
      git("checkout", "-q", "-b", name, "main");
      put("CHANGELOG.md", `# Titel\n${name}\n`);
      put("public/game/km-texts.bin", name);
      if (code) put("code.ts", code);
      git("commit", "-qam", name);
      return { name, ref: git("rev-parse", "HEAD") };
    };
    const heads = [branch("a", "neu a\n"), branch("b", "neu b\n"), branch("c")];
    git("checkout", "-q", "main");
    assert.deepEqual(mergeAll(dir, heads), [
      { name: "a", conflicts: [] },
      { name: "b", conflicts: ["code.ts"] },
      { name: "c", conflicts: [] },
    ]);
    const log = readFileSync(join(dir, "CHANGELOG.md"), "utf8");
    assert.ok(log.includes("a\n") && log.includes("c\n") && !log.includes("<<<"));
    assert.equal(readFileSync(join(dir, "code.ts"), "utf8"), "neu a\n");
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("Probe: Aufruf", () => {
  assert.deepEqual(parseArgs(["5", "--voll", "2"]), { voll: true, numbers: [5, 2], bad: [] });
  assert.deepEqual(parseArgs(["--vol"]).bad, ["--vol"]);
});

test("Probe: Pakete aus fremden oder gelöschten Forks werden nie ausgeführt", () => {
  const pull = (number, full_name) => ({ number, head: { repo: full_name ? { full_name } : null } });
  const pulls = [pull(1, "wir/spiel"), pull(2, "fremd/spiel"), pull(3, null), pull(4, "Wir/Spiel")];
  assert.deepEqual(ownPulls(pulls, "wir/spiel").map((p) => p.number), [1, 4]);
});
