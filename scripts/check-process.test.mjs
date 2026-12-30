import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { compare, gameValues, importsOf } from "./check-process.mjs";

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

const WERTE = 'export const UNITS: Record<string, U> = {\n  pike: { hp: 10, atk: 2 },\n  bow: { hp: 6 },\n};\nexport const HAUS = [{ id: "hall", cost: 5 }] as const;';
const besitz = { ...BASE, "src/game/orphan.ts": WERTE, "public/game/wolf.webp": "x" };
const fehlt = (change) => {
  const now = { ...besitz, ...change };
  for (const k of Object.keys(now)) if (now[k] === null) delete now[k];
  return compare(tree(besitz), tree(now)).map((f) => f.name);
};

test("entfernter oder umbenannter Spielwert wird gemeldet, geänderter nicht", () => {
  assert.deepEqual(gameValues(tree(besitz)), ["UNITS", "UNITS.pike", "UNITS.pike.hp", "UNITS.pike.atk", "UNITS.bow", "UNITS.bow.hp", "HAUS", "HAUS.hall", "HAUS.hall.id", "HAUS.hall.cost"]);
  assert.deepEqual(fehlt({ "src/game/orphan.ts": WERTE.replace("hp: 10", "hp: 12") }), []);
  assert.deepEqual(fehlt({ "src/game/orphan.ts": WERTE.replace("bow:", "archer:") }), ["UNITS.bow"]);
  assert.deepEqual(fehlt({ "src/game/orphan.ts": WERTE.replace(", atk: 2", "") }), ["UNITS.pike.atk"]);
  assert.deepEqual(fehlt({ "src/game/orphan.ts": WERTE.replace('"hall"', '"burg"') }), ["HAUS.hall"]);
});

test("Umziehen in eine andere Datei ist kein Entfernen", () => {
  assert.deepEqual(fehlt({ "src/game/orphan.ts": "export const alt = 1;", "src/game/engine.ts": `${BASE["src/game/engine.ts"]}\n${WERTE}` }), []);
});

test("entferntes Bild wird gemeldet, Zustimmung in decisions.md erlaubt es", () => {
  assert.deepEqual(fehlt({ "public/game/wolf.webp": null }), ["public/game/wolf.webp"]);
  assert.deepEqual(fehlt({ "public/game/wolf.webp": null, "decisions.md": "- alt\n- Ja von Max: public/game/wolf.webp entfällt" }), []);
  assert.deepEqual(fehlt({ "public/game/wolf.webp": null, "decisions.md": "- alt\n- Max sagt Nein: public/game/wolf.webp bleibt" }), ["public/game/wolf.webp"]);
  assert.deepEqual(compare(tree({ ...besitz, "public/anderswo/ton.mp3": "x" }), tree(besitz)).map((f) => f.name), ["public/anderswo/ton.mp3"]);
  assert.deepEqual(fehlt({ "public/game/wolf.webp": null, "decisions.md": "- alt\n- Team: public/game/wolf.webp entfällt" }), ["public/game/wolf.webp"]);
  assert.deepEqual(fehlt({ "src/game/orphan.ts": WERTE.replace("bow:", "archer:"), "decisions.md": "- alt\n- Ja von Max: UNITS.bowman neu" }), ["UNITS.bow"]);
  assert.deepEqual(fehlt({ "src/game/orphan.ts": WERTE.replace("bow:", "archer:"), "decisions.md": "- alt\n- Ja von Max: UNITS.bow, heißt jetzt archer." }), []);
});

test("komplett neu geschriebene Datei wird gemeldet, gezielte Änderung nicht", () => {
  const zeilen = (wort, von = 0) => Array.from({ length: 300 }, (_, i) => `// ${i < von ? "alt" : wort} Zeile ${i}`).join("\n");
  const vorher = { ...BASE, "src/game/orphan.ts": zeilen("alt") };
  const lauf = (text) => compare(tree(vorher), tree({ ...BASE, "src/game/orphan.ts": text })).map((f) => f.name);
  assert.deepEqual(lauf(zeilen("neu", 200)), []);
  assert.deepEqual(lauf(zeilen("neu", 50)), ["src/game/orphan.ts"]);
  const geteilt = compare(tree(vorher), tree({ ...BASE, "src/game/orphan.ts": "export const alt = 1;", "src/components/Lazy.tsx": 'import "@/game/teil";', "src/game/teil.ts": zeilen("alt") }));
  assert.deepEqual(geteilt.map((f) => f.name), []);
});

test("Importformen", () => {
  assert.deepEqual(importsOf('import "./a";\nexport * from "./b";\nimport type { C } from "./c";\nimport("./d");').sort(), ["./a", "./b", "./d"]);
});
