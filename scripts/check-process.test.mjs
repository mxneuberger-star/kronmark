import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { compare, importsOf } from "./check-process.mjs";

const BASE = {
  "src/router.tsx": 'import { App } from "@/components/App";',
  "src/components/App.tsx": 'import {\n  buildPreview,\n} from "../game/engine";\nconst L = lazy(() => import("./Lazy"));',
  "src/components/Lazy.tsx": "export default 1;",
  "src/game/engine.ts": "export function buildPreview() {}\nexport function oldPreview() {}",
  "src/game/orphan.ts": "export const alt = 1;",
  "scripts/verify-kronmark.mts": 'check("Seed gleich", true);\ncheck(\n  "Alte Saves laden", true);',
  "budgets.json": '{"metrics":{"gzip":{"limit":100},"offen":{"status":"open"}}}',
  "decisions.md": "- alt",
};

function tree(files) {
  const root = mkdtempSync(join(tmpdir(), "km-process-test-"));
  for (const [p, text] of Object.entries(files)) {
    mkdirSync(dirname(join(root, p)), { recursive: true });
    writeFileSync(join(root, p), text);
  }
  return root;
}
const names = (change) => compare(tree(BASE), tree({ ...BASE, ...change })).map((f) => f.name);

test("unveränderter Stand samt Altbestand bleibt grün", () => assert.deepEqual(names({}), []));

test("angehobenes und entferntes Budget wird gemeldet, gesenktes nicht", () => {
  assert.deepEqual(names({ "budgets.json": '{"metrics":{"gzip":{"limit":101}}}' }), ["gzip"]);
  assert.deepEqual(names({ "budgets.json": '{"metrics":{}}' }), ["gzip"]);
  assert.deepEqual(names({ "budgets.json": '{"metrics":{"gzip":{"limit":99}}}' }), []);
});

test("neue Zeile in decisions.md erlaubt die Ausnahme", () => {
  const raised = { "budgets.json": '{"metrics":{"gzip":{"limit":101}}}' };
  assert.deepEqual(names({ ...raised, "decisions.md": "- alt\n- Max: gzip auf 101" }), []);
});

test("entfernte Prüfung wird gemeldet", () => {
  assert.deepEqual(names({ "scripts/verify-kronmark.mts": 'check("Seed gleich", true);' }), ["Alte Saves laden"]);
});

test("neues Modul muss vom Spiel geladen werden, Typ-Import genügt nicht", () => {
  const neu = { "src/game/neu.ts": "export type T = 1;" };
  assert.deepEqual(names(neu), ["src/game/neu.ts"]);
  assert.deepEqual(names({ ...neu, "src/components/Lazy.tsx": 'import type { T } from "@/game/neu";' }), ["src/game/neu.ts"]);
  assert.deepEqual(names({ ...neu, "src/components/Lazy.tsx": 'import { T } from "@/game/neu";' }), []);
});

test("neue Vorschau ohne Aufruf wird gemeldet", () => {
  const engine = `${BASE["src/game/engine.ts"]}\nexport function newPreview() {}`;
  assert.deepEqual(names({ "src/game/engine.ts": engine }), ["newPreview"]);
});

test("Importformen", () => {
  assert.deepEqual(importsOf('import "./a";\nexport * from "./b";\nimport type { C } from "./c";\nimport("./d");').sort(), ["./a", "./b", "./d"]);
});
