#!/usr/bin/env node
// Prozess-Prüfung: vergleicht den Arbeitsstand mit origin/main und meldet Fehler, die im Verlauf mehrfach vorkamen:
//   1. Budget-Grenze angehoben oder entfernt   2. Prüfung aus verify-kronmark.mts oder pruefungen/ verschwunden
//   3. neues Modul, das kein Bildschirm lädt   4. neue ...Preview-Funktion, die das Spiel nie aufruft
//   5. Bild, Ton oder Spielwert (z. B. UNITS.pike) entfernt oder umbenannt   6. Datei zu über 60 % neu geschrieben
//   5 und 6 sind Sicherheitsregeln von Max: Die Zeile in decisions.md nennt seine Zustimmung.
// Ausnahme: eine neue Zeile in decisions.md nennt den gemeldeten Namen. Altbestand wird nur gezählt.
// Aufruf: node scripts/check-process.mjs [Vergleichsstand]   Exit 0 = gut, 1 = Befund, 2 = nicht prüfbar.
import { execFileSync } from "node:child_process";
import ts from "typescript";
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, relative } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ENTRIES = ["src/router.tsx", "src/pages-entry.tsx"];
const read = (root, p) => (existsSync(join(root, p)) ? readFileSync(join(root, p), "utf8") : "");

function sourceFiles(root, dir = "src") {
  if (!existsSync(join(root, dir))) return [];
  return readdirSync(join(root, dir))
    .sort()
    .flatMap((name) => {
      const p = `${dir}/${name}`;
      if (statSync(join(root, p)).isDirectory()) return sourceFiles(root, p);
      return /\.tsx?$/.test(name) && !/\.(d|test)\.tsx?$/.test(name) ? [p] : [];
    });
}

/** Importziele einer Datei; reine Typ-Importe zählen nicht, weil sie nichts ins Spiel bringen. */
export function importsOf(code) {
  const out = [];
  for (const m of code.matchAll(/\b(?:import|export)\s+(type\s)?[^'";]*?\bfrom\s*["']([^"']+)["']/g)) if (!m[1]) out.push(m[2]);
  for (const m of code.matchAll(/\bimport\s*\(?\s*["']([^"']+)["']/g)) out.push(m[1]);
  return out;
}

export function unconnectedModules(root) {
  const files = new Set(sourceFiles(root));
  const seen = new Set();
  const queue = ENTRIES.filter((e) => files.has(e));
  while (queue.length) {
    const file = queue.pop();
    if (seen.has(file)) continue;
    seen.add(file);
    for (const spec of importsOf(read(root, file))) {
      const base = spec.startsWith("@/")
        ? `src/${spec.slice(2)}`
        : spec.startsWith(".")
          ? relative(root, join(root, dirname(file), spec))
          : null;
      if (!base) continue;
      const hit = [base, `${base}.ts`, `${base}.tsx`, `${base}/index.ts`, `${base}/index.tsx`].find((p) => files.has(p));
      if (hit) queue.push(hit);
    }
  }
  return [...files].filter((f) => /^src\/(game|components)\//.test(f) && !seen.has(f));
}

export function unusedPreviews(root) {
  const engine = "src/game/engine.ts";
  const names = [...read(root, engine).matchAll(/^export function (\w+Preview)\b/gm)].map((m) => m[1]);
  const rest = sourceFiles(root)
    .filter((f) => f !== engine)
    .map((f) => read(root, f))
    .join("\n");
  return names.filter((n) => !new RegExp(`\\b${n}\\b`).test(rest));
}

export function checkNames(code) {
  return [...code.matchAll(/\bcheck\(\s*(["'`])((?:\\.|(?!\1)[^\\])*)\1/g)].map((m) => m[2]);
}

/** Prüfungen der Hauptdatei und aller Einzeldateien; Umziehen zwischen beiden ist kein Entfernen. */
export function verifyNames(root) {
  const dir = "scripts/pruefungen";
  const parts = existsSync(join(root, dir)) ? readdirSync(join(root, dir)).filter((n) => n.endsWith(".mts")).map((n) => `${dir}/${n}`) : [];
  return ["scripts/verify-kronmark.mts", ...parts].flatMap((f) => checkNames(read(root, f)));
}

/** Spielwerte aus exportierten GROSS geschriebenen Tabellen in src/game: Name, Schlüssel und deren Felder, bei Listen die id. */
export function gameValues(root) {
  const out = new Set();
  const label = (n) => (n && (ts.isIdentifier(n) || ts.isStringLiteralLike(n) || ts.isNumericLiteral(n)) ? n.text : null);
  const bare = (n) => (n && (ts.isAsExpression(n) || ts.isSatisfiesExpression(n) || ts.isParenthesizedExpression(n)) ? bare(n.expression) : n);
  const walk = (raw, path, depth) => {
    const node = bare(raw);
    if (!node || depth > 2) return;
    if (ts.isObjectLiteralExpression(node)) {
      for (const p of node.properties) {
        const key = label(p.name);
        if (key === null) continue;
        out.add(`${path}.${key}`);
        walk(p.initializer, `${path}.${key}`, depth + 1);
      }
    } else if (ts.isArrayLiteralExpression(node) && depth === 1) {
      for (const e of node.elements.map(bare)) {
        const id = ts.isObjectLiteralExpression(e) ? bare(e.properties.find((p) => label(p.name) === "id")?.initializer) : e;
        if (!id || !ts.isStringLiteralLike(id)) continue;
        out.add(`${path}.${id.text}`);
        walk(e, `${path}.${id.text}`, depth + 1);
      }
    }
  };
  for (const file of sourceFiles(root).filter((f) => f.startsWith("src/game/"))) {
    for (const st of ts.createSourceFile(file, read(root, file), ts.ScriptTarget.Latest).statements) {
      if (!ts.isVariableStatement(st) || !st.modifiers?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword)) continue;
      for (const d of st.declarationList.declarations) {
        const name = label(d.name);
        if (!name || !/^[A-Z][A-Z0-9_]+$/.test(name)) continue;
        out.add(name);
        walk(d.initializer, name, 1);
      }
    }
  }
  return [...out];
}

/** Fehlt ein ganzer Eintrag, genügt eine Meldung für ihn statt einer je Feld. */
export function removedValues(baseRoot, headRoot) {
  const now = new Set(gameValues(headRoot));
  const gone = new Set(gameValues(baseRoot).filter((v) => !now.has(v)));
  return [...gone].filter((v) => !gone.has(v.slice(0, v.lastIndexOf("."))));
}

function assetFiles(root, dir = "public") {
  if (!existsSync(join(root, dir))) return [];
  return readdirSync(join(root, dir)).flatMap((n) => (statSync(join(root, dir, n)).isDirectory() ? assetFiles(root, `${dir}/${n}`) : [`${dir}/${n}`])).filter((f) => !f.endsWith("/km-texts.bin")); // entsteht beim Build
}

/** Dateien ab 200 Zeilen, von denen über 60 % der alten Zeilen nicht mehr vorkommen. Gelöschte Dateien zählen mit. */
export function rewrittenFiles(baseRoot, headRoot) {
  const files = new Set(sourceFiles(headRoot));
  const fresh = [...files].filter((f) => !existsSync(join(baseRoot, f)));
  return sourceFiles(baseRoot).filter((f) => {
    const old = read(baseRoot, f).split("\n").map((l) => l.trim()).filter((l) => l.length > 3);
    if (old.length < 200) return false;
    // Umgezogen oder aufgeteilt ist nicht neu geschrieben: neue Dateien zählen mit.
    const now = new Set([f, ...fresh].map((p) => read(headRoot, p)).join("\n").split("\n").map((l) => l.trim()));
    return old.filter((l) => !now.has(l)).length > old.length * 0.6;
  });
}

export function loosenedBudgets(before, after) {
  return Object.keys(before.metrics).filter((k) => {
    const old = before.metrics[k].limit;
    const now = after.metrics[k]?.limit;
    return typeof old === "number" && (typeof now !== "number" || now > old);
  });
}

export function compare(baseRoot, headRoot) {
  const oldDecisions = new Set(read(baseRoot, "decisions.md").split("\n"));
  const approved = read(headRoot, "decisions.md")
    .split("\n")
    .filter((l) => !oldDecisions.has(l));
  const added = (fn) => {
    const old = new Set(fn(baseRoot));
    return fn(headRoot).filter((x) => !old.has(x));
  };
  const nowNames = new Set(verifyNames(headRoot));
  const findings = [
    ...loosenedBudgets(JSON.parse(read(baseRoot, "budgets.json")), JSON.parse(read(headRoot, "budgets.json"))).map((name) => ({ kind: "Budget-Grenze angehoben oder entfernt", name })),
    ...verifyNames(baseRoot).filter((n) => !nowNames.has(n)).map((name) => ({ kind: "Prüfung entfernt oder umbenannt", name })),
    ...added(unconnectedModules).map((name) => ({ kind: "Neues Modul ohne Anschluss ans Spiel", name })),
    ...added(unusedPreviews).map((name) => ({ kind: "Neue Vorschau, die das Spiel nie aufruft", name })),
    ...assetFiles(baseRoot).filter((f) => !existsSync(join(headRoot, f))).map((name) => ({ kind: "Bild oder Ton entfernt oder umbenannt", max: true, name })),
    ...removedValues(baseRoot, headRoot).map((name) => ({ kind: "Spielwert entfernt oder umbenannt", max: true, name })),
    ...rewrittenFiles(baseRoot, headRoot).map((name) => ({ kind: "Datei weitgehend neu geschrieben oder gelöscht", max: true, name })),
  ];
  // Ganzer Name, damit UNITS.pikeman nicht UNITS.pike freigibt. Die Sicherheitsregeln von Max hebt nur eine Zeile auf, die sein Ja nennt.
  const named = (line, name) => line.split(name).some((_, i, parts) => i > 0 && !/^[\w.]*\w/.test(parts[i]) && !/[\w.]$/.test(parts[i - 1]));
  return findings.filter((f) => !approved.some((l) => named(l, f.name) && (!f.max || (/\bMax\b/.test(l) && /\bJa\b|Freigabe|freigegeben/.test(l)))));
}

function main() {
  const root = join(dirname(fileURLToPath(import.meta.url)), "..");
  const git = (...args) => execFileSync("git", args, { cwd: root, encoding: "buffer", maxBuffer: 1 << 28, stdio: ["ignore", "pipe", "pipe"] });
  const tmp = mkdtempSync(join(tmpdir(), "km-process-"));
  try {
    // Gemeinsamer Vorfahr statt Spitze: Fortschritt anderer auf main gilt nicht als eigener Rückschritt.
    const base = git("merge-base", process.argv[2] ?? "origin/main", "HEAD").toString().trim();
    execFileSync("tar", ["-x", "-C", tmp], { input: git("archive", base, "src", "scripts", "public", "budgets.json", "decisions.md") });
    const findings = compare(tmp, root);
    for (const f of findings) console.log(`FAIL ${f.kind}: ${f.name}`);
    console.log(`Altbestand: ${unconnectedModules(root).length} Module ohne Anschluss, ${unusedPreviews(root).length} ungenutzte Vorschauen`);
    console.log(findings.length ? `${findings.length} Befunde gegenüber ${base.slice(0, 7)}` : `PASS Prozess-Prüfung gegenüber ${base.slice(0, 7)}`);
    process.exitCode = findings.length ? 1 : 0;
  } catch (e) {
    console.error(`NICHT PRÜFBAR: ${e.message}`);
    process.exitCode = 2;
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
