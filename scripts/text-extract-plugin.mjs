import ts from "typescript";
import { writeFileSync, mkdirSync, rmSync, existsSync, copyFileSync, readdirSync, readFileSync, statSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { join } from "node:path";

const list = [];
const index = new Map();
function idFor(v) {
  if (index.has(v)) return index.get(v);
  const i = list.length;
  list.push(v);
  index.set(v, i);
  return i;
}
const CLASSY = /(^|\s)_\w+(\s|$)/;
const DENY = new Set(["INPUT","TEXTAREA","SELECT","Enter","Arrow","Escape","Home","ArrowLeft","ArrowRight","ArrowUp","ArrowDown","Esc","Tab","GoogleDrive","Gmail","GoogleCalendar","Outlook","OutlookCalendar","MicrosoftTeams","Wyrm","Oger","Wegelager","Strauch","Dieb","px)"]);

const UTIL = /^(?:flex|grid|block|inline|inline-flex|inline-block|hidden|absolute|relative|fixed|sticky|contents|btn|rounded|border|shadow|uppercase|lowercase|capitalize|truncate|grow|shrink|static|visible|invisible|isolate|container|sr-only|contents)$/;
const UTIL_PREFIX = /^(?:p|px|py|pt|pb|pl|pr|m|mx|my|mt|mb|ml|mr|ms|me|gap|gap-x|gap-y|text|bg|border|rounded|w|h|min-w|min-h|max-w|max-h|size|z|top|left|right|bottom|inset|font|tracking|leading|opacity|overflow|overflow-x|overflow-y|items|justify|self|place|content|col|row|order|basis|object|pointer-events|cursor|select|transition|duration|ease|animate|scale|translate|rotate|origin|ring|outline|divide|space-x|space-y|from|to|via|fill|stroke|aspect|backdrop|blur|drop-shadow|shadow|decoration|underline|indent|align|whitespace|break|list|columns|float|clear|box|table|caption|accent|caret|scroll|snap|touch|will-change|mix-blend|bg-blend)-/;
function isClassString(v) {
  if (!/\s/.test(v) && !UTIL.test(v) && !UTIL_PREFIX.test(v) && !/^[a-z0-9:[\]/.%_-]+$/.test(v)) return false;
  const toks = v.trim().split(/\s+/);
  if (!toks.length) return false;
  let hits = 0;
  for (const t of toks) {
    const core = t.replace(/^(?:[a-z0-9-]+:)+/, "");
    if (UTIL.test(core) || UTIL_PREFIX.test(core) || /^btn(?:-|$)/.test(core)) hits++;
  }
  return hits >= 1 && hits >= Math.ceil(toks.length * 0.5);
}

function isUiText(v) {
  // Klassennamen werden mit ausgelagert; class-diet kürzt sie in km-texts.bin identisch.
  if (DENY.has(v)) return false;
  if (/translate3d|equipPreview/.test(v)) return false;
  if (typeof v !== "string") return false;
  if (v.length < 4) return false;
  if (CLASSY.test(v)) return false;
  // Eingebettete SVG-Bilder wandern mit in die Texttabelle, das entlastet das Spielpaket.
  if (v.startsWith("data:image/svg+xml,")) return true;
  // Gemalte Pfade (Porträts, Wappen, Zeiger) ebenso: lange Zahlenreihen packen im Spielpaket schlecht.
  if (v.length > 24 && /^(M-?[\d.]|<path |<circle )/.test(v)) return true;
  if (/^(#|\/|https?:|data:|\.\/)/.test(v)) return false;
  if (/[{}=]|=>/.test(v)) return false;
  if (!/[A-Za-zÄÖÜäöüß]/.test(v)) return false;
  if (/[äöüÄÖÜß]/.test(v)) return true;
  if (/\s/.test(v)) return true;
  if (/^[A-ZÄÖÜ][A-Za-zÄÖÜäöüß-]{3,}[.:!?]?$/.test(v)) return true;
  return false;
}
function inTypePosition(node) {
  for (let p = node.parent; p; p = p.parent) {
    if (ts.isTypeNode(p)) return true;
    if (ts.isStatement(p) || ts.isExpression(p)) return false;
  }
  return false;
}

function sourceFiles(dir, out = []) {
  for (const name of readdirSync(dir).sort()) {
    const full = join(dir, name);
    const st = statSync(full);
    if (st.isDirectory()) {
      if (name !== "node_modules") sourceFiles(full, out);
    } else if (/\.(ts|tsx)$/.test(name)) out.push(full);
  }
  return out;
}

// Feste Tabellen auf Modulebene (Werte, Karten, Zeichenlisten) wandern als JSON mit in die Texttabelle.
// Nur reine Daten: keine Namen, keine Aufrufe. In Funktionen bleibt alles, wie es ist, dort zählte jedes erneute Lesen.
const NONE = Symbol();
function plain(node) {
  if (ts.isAsExpression(node) || ts.isSatisfiesExpression(node) || ts.isParenthesizedExpression(node)) return plain(node.expression);
  if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) return node.text;
  if (ts.isNumericLiteral(node)) return Number(node.text);
  if (ts.isPrefixUnaryExpression(node) && node.operator === ts.SyntaxKind.MinusToken && ts.isNumericLiteral(node.operand)) return -Number(node.operand.text);
  if (node.kind === ts.SyntaxKind.TrueKeyword) return true;
  if (node.kind === ts.SyntaxKind.FalseKeyword) return false;
  if (node.kind === ts.SyntaxKind.NullKeyword) return null;
  if (ts.isArrayLiteralExpression(node)) {
    const out = node.elements.map(plain);
    return out.includes(NONE) ? NONE : out;
  }
  if (!ts.isObjectLiteralExpression(node)) return NONE;
  const out = {};
  for (const p of node.properties) {
    if (!ts.isPropertyAssignment(p) || ts.isComputedPropertyName(p.name)) return NONE;
    const v = plain(p.initializer);
    if (v === NONE || p.name.text === "__proto__") return NONE;
    out[p.name.text] = v;
  }
  return out;
}
function dataTable(node) {
  if (!ts.isObjectLiteralExpression(node) && !ts.isArrayLiteralExpression(node)) return null;
  if (node.end - node.pos < 120) return null;
  for (let p = node.parent; p; p = p.parent) if (ts.isFunctionLike(p) || ts.isClassLike(p)) return null;
  const v = plain(node);
  return v === NONE ? null : JSON.stringify(v);
}

function collectIds(code, clean) {
  const kind = clean.endsWith(".tsx") ? ts.ScriptKind.TSX : ts.ScriptKind.TS;
  const sf = ts.createSourceFile(clean, code, ts.ScriptTarget.Latest, true, kind);
  const visit = (node) => {
    const table = dataTable(node);
    if (table) return void idFor(table);
    if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) {
      const v = node.text;
      if (isUiText(v) && !inTypePosition(node)) {
        const p = node.parent;
        const isImport = ts.isImportDeclaration(p) || ts.isExportDeclaration(p);
        const isKey = ts.isPropertyAssignment(p) && p.name === node;
        if (!isImport && !isKey) idFor(v);
      }
    } else if (ts.isTemplateExpression(node)) {
      const parts = [node.head.text, ...node.templateSpans.map((s) => s.literal.text)];
      if (parts.some((t) => isUiText(t) || /[äöüÄÖÜß]/.test(t))) {
        const head = node.head;
        if (head.text && /[A-Za-zÄÖÜäöüß]/.test(head.text) && !CLASSY.test(head.text)) idFor(head.text);
        for (const span of node.templateSpans) {
          const lit = span.literal;
          if (lit.text && /[A-Za-zÄÖÜäöüß]/.test(lit.text) && !CLASSY.test(lit.text)) idFor(lit.text);
        }
      }
    } else if (ts.isJsxText(node)) {
      const raw = node.getText(sf);
      const trimmed = raw.trim().replace(/&(amp|lt|gt|quot|apos|nbsp|#\d+|#x[0-9a-fA-F]+);/g, (m, e) => {
        if (e === "amp") return "&";
        if (e === "lt") return "<";
        if (e === "gt") return ">";
        if (e === "quot") return '"';
        if (e === "apos") return "'";
        if (e === "nbsp") return "\u00a0";
        if (e[1] === "x" || e[1] === "X") return String.fromCodePoint(parseInt(e.slice(2), 16));
        return String.fromCodePoint(parseInt(e.slice(1), 10));
      });
      if (trimmed.length >= 2 && /[A-Za-zÄÖÜäöüß]/.test(trimmed)) idFor(trimmed);
    }
    ts.forEachChild(node, visit);
  };
  visit(sf);
}

// Zeichnungen der benutzten Lucide-Symbole wandern als JSON in dieselbe Tabelle. Sie wird vor dem Spielstart geladen.
// Die zufälligen Schlüssel der Bibliothek ersetzt eine laufende Nummer, React braucht sie nur zur Unterscheidung.
const ICONS = /\/lucide-react\/dist\/esm\/icons\/([a-z0-9-]+)\.js$/;
const iconIds = new Map();
function collectIcons(root, files) {
  iconIds.clear();
  const dir = join(root, "node_modules/lucide-react/dist/esm");
  const index = join(dir, "lucide-react.js");
  if (!existsSync(index)) return;
  const fileOf = new Map();
  for (const m of readFileSync(index, "utf8").matchAll(/export \{([^}]+)\} from '\.\/icons\/([a-z0-9-]+)\.js'/g))
    for (const n of m[1].matchAll(/default as (\w+)/g)) fileOf.set(n[1], m[2]);
  const used = new Set();
  for (const file of files)
    for (const m of readFileSync(file, "utf8").matchAll(/import \{([^}]+)\} from "lucide-react"/g))
      for (const n of m[1].split(",")) used.add(fileOf.get(n.trim().split(/\s+as\s+/)[0]));
  used.delete(undefined);
  for (const name of [...used].sort()) {
    const node = iconNode(readFileSync(join(dir, "icons", `${name}.js`), "utf8"));
    if (node) iconIds.set(name, idFor(JSON.stringify(node.list)));
  }
}
function iconNode(code) {
  const sf = ts.createSourceFile("icon.js", code, ts.ScriptTarget.Latest, true);
  for (const st of sf.statements) {
    const d = ts.isVariableStatement(st) ? st.declarationList.declarations[0] : null;
    if (d?.name.getText(sf) !== "__iconNode" || !d.initializer || !ts.isArrayLiteralExpression(d.initializer)) continue;
    const list = d.initializer.elements.map((el, i) => [
      el.elements[0].text,
      Object.fromEntries(el.elements[1].properties.map((p) => [p.name.text, p.name.text === "key" ? i : p.initializer.text])),
    ]);
    return { list, from: d.initializer.getStart(sf), to: d.initializer.getEnd() };
  }
  return null;
}

export function textExtractPlugin() {
  return {
    name: "kronmark-text-extract",
    apply: "build",
    enforce: "pre",
    buildStart() {
      list.length = 0;
      index.clear();
      // GB-91: IDs vor dem parallelen Transform in sortierter Dateireihenfolge vergeben,
      // damit km-texts.bin bei jedem Build dieselbe String-Reihenfolge hat.
      const root = join(process.cwd(), "src");
      for (const file of sourceFiles(root)) {
        if (file.endsWith("/src/game/blurbLoader.ts")) continue;
        collectIds(readFileSync(file, "utf8"), file);
      }
      collectIcons(process.cwd(), sourceFiles(root));
    },
    transform(code, id) {
      if (this.environment && this.environment.name !== "client") return null;
            const clean = id.split("?")[0];
      const icon = clean.match(ICONS)?.[1];
      if (iconIds.has(icon)) {
        const { from, to } = iconNode(code);
        return { code: 'import { __kmIcon } from "/src/game/blurbLoader.ts";\n' + code.slice(0, from) + "__kmIcon(" + iconIds.get(icon) + ")" + code.slice(to), map: null };
      }
      if (!clean.includes("/src/") || clean.includes("node_modules")) return null;
      if (!/\.(ts|tsx)$/.test(clean)) return null;
      if (clean.endsWith("/src/game/blurbLoader.ts")) return null;
      const kind = clean.endsWith(".tsx") ? ts.ScriptKind.TSX : ts.ScriptKind.TS;
      const sf = ts.createSourceFile(clean, code, ts.ScriptTarget.Latest, true, kind);
      const edits = [];
      const visit = (node) => {
        const table = dataTable(node);
        if (table) return void edits.push([node.getStart(sf), node.getEnd(), "__kmD(" + idFor(table) + ")"]);
        if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) {
          const v = node.text;
          if (isUiText(v) && !inTypePosition(node)) {
            const p = node.parent;
            const isImport = ts.isImportDeclaration(p) || ts.isExportDeclaration(p);
            const isKey = ts.isPropertyAssignment(p) && p.name === node;
            if (!isImport && !isKey) {
              const idx = idFor(v);
              const call = "__kmT(" + idx + ")";
              if (ts.isJsxAttribute(p)) edits.push([node.getStart(sf), node.getEnd(), "{" + call + "}"]);
              else edits.push([node.getStart(sf), node.getEnd(), call]);
            }
          }
        } else if (ts.isTemplateExpression(node)) {
          const parts = [node.head.text, ...node.templateSpans.map((s) => s.literal.text)];
          if (parts.some((t) => isUiText(t) || /[äöüÄÖÜß]/.test(t))) {
            const head = node.head;
            if (head.text && /[A-Za-zÄÖÜäöüß]/.test(head.text) && !CLASSY.test(head.text)) {
              edits.push([head.getStart(sf), head.getEnd(), "`${__kmT(" + idFor(head.text) + ")}${"]);
            }
            for (const span of node.templateSpans) {
              const lit = span.literal;
              const isTail = lit.kind === ts.SyntaxKind.TemplateTail;
              if (lit.text && /[A-Za-zÄÖÜäöüß]/.test(lit.text) && !CLASSY.test(lit.text)) {
                const repl = "}${__kmT(" + idFor(lit.text) + ")}" + (isTail ? "`" : "${");
                edits.push([lit.getStart(sf), lit.getEnd(), repl]);
              }
            }
          }
        } else if (ts.isJsxText(node)) {
          const raw = node.getText(sf);
          // GB-72: JSX-Text steht roh im Quelltext ("&amp;"); als JS-String eingesetzt muss er dekodiert werden,
          // sonst zeigt die UI woertlich "&AMP;" statt "&".
          const trimmed = raw.trim().replace(/&(amp|lt|gt|quot|apos|nbsp|#\d+|#x[0-9a-fA-F]+);/g, (m, e) => {
            if (e === "amp") return "&";
            if (e === "lt") return "<";
            if (e === "gt") return ">";
            if (e === "quot") return '"';
            if (e === "apos") return "'";
            if (e === "nbsp") return "\u00a0";
            if (e[1] === "x" || e[1] === "X") return String.fromCodePoint(parseInt(e.slice(2), 16));
            return String.fromCodePoint(parseInt(e.slice(1), 10));
          });
          if (trimmed.length >= 2 && /[A-Za-zÄÖÜäöüß]/.test(trimmed)) {
            const lead = raw.match(/^\s*/)[0];
            const trail = raw.match(/\s*$/)[0];
            const idx = idFor(trimmed);
            const leadExpr = lead.includes("\n") ? "" : lead;
            const trailExpr = trail.includes("\n") ? "" : trail;
            edits.push([node.getStart(sf), node.getEnd(), leadExpr + "{__kmT(" + idx + ")}" + trailExpr]);
          }
        }
        ts.forEachChild(node, visit);
      };
      visit(sf);
      if (!edits.length) return null;
      edits.sort((a, b) => b[0] - a[0]);
      let out = code;
      let prev = Infinity;
      for (const [s, e, rep] of edits) {
        if (e > prev) continue;
        out = out.slice(0, s) + rep + out.slice(e);
        prev = s;
      }
      out = 'import { __kmT, __kmD } from "/src/game/blurbLoader.ts";\n' + out;
      return { code: out, map: null };
    },
    
    closeBundle() {
      if (this.environment && this.environment.name !== "client") return;
      const src = join(process.cwd(), "public", "game", "km-texts.bin");
      if (!existsSync(src)) return;
      const outDir = this.environment?.config?.build?.outDir ?? "";
      const dests = [];
      if (String(outDir).includes("dist-pages")) {
        dests.push(join(process.cwd(), "dist-pages", "game", "km-texts.bin"));
      } else {
        dests.push(join(process.cwd(), ".vercel", "output", "static", "game", "km-texts.bin"));
      }
      for (const dest of dests) {
        const dir = dest.slice(0, dest.lastIndexOf("/"));
        if (!existsSync(dir)) continue;
        copyFileSync(src, dest);
      }
    },
    generateBundle() {
      if (this.environment && this.environment.name !== "client") return;
            const dir = join(process.cwd(), "public", "game");
      mkdirSync(dir, { recursive: true });
      const json = JSON.stringify(list);
      // GB-73: Base64-ASCII statt roher gzip-Bytes, damit Text-Uploads (GitHub-Connector) die Datei nicht beschaedigen.
      writeFileSync(join(dir, "km-texts.bin"), gzipSync(Buffer.from(json), { level: 9 }).toString("base64") + "\n");
      const loose = join(dir, "km-texts.json");
      if (existsSync(loose)) rmSync(loose);
      console.log("[text-extract] strings", list.length, "json", Buffer.byteLength(json), "gz", gzipSync(Buffer.from(json), { level: 9 }).length);
    },
  };
}
