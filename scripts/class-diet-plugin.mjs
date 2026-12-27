import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { gzipSync, gunzipSync } from "node:zlib";
import { join } from "node:path";
// Deterministic post-build class shortening.
// Renames long hyphenated/arbitrary Tailwind classes to short tokens in CSS selectors
// and in JS class strings. Plain word classes (absolute, relative, ...) stay unchanged.
export function classDietPlugin() {
  return {
    name: "kronmark-class-diet",
    apply: "build",
    enforce: "post",
    generateBundle(_opts, bundle) {
      const cssAssets = Object.values(bundle).filter((a) => a.type === "asset" && a.fileName.endsWith(".css"));
      if (!cssAssets.length) return;
      const unescape = (s) => s.replace(/\\(.)/g, "$1");
      const escapeSel = (s) => s.replace(/[^a-zA-Z0-9_-]/g, (ch) => "\\" + ch);
      const classes = new Set();
      for (const css of cssAssets) {
        const src = typeof css.source === "string" ? css.source : new TextDecoder().decode(css.source);
        for (const m of src.matchAll(/\.((?:\\.|[\w-])+)/g)) classes.add(unescape(m[1]));
      }
      const existing = new Set(classes);
      const map = new Map();
      let i = 0;
      const short = () => {
        let n;
        do n = "_" + (i++).toString(36);
        while (existing.has(n));
        existing.add(n);
        return n;
      };
      for (const c of [...classes].sort()) {
        if (c.length >= 6 && /[-\[:.]/.test(c)) map.set(c, short());
      }
      const entries = [...map.entries()].sort((a, b) => b[0].length - a[0].length || a[0].localeCompare(b[0]));
      const isClassChar = (ch) => Boolean(ch) && /[A-Za-z0-9_\-\/\[\]\.%#(),:+!]/.test(ch);

      const replaceCss = (input) => {
        let out = input;
        for (const [from, to] of entries) {
          const needle = "." + escapeSel(from);
          if (!out.includes(needle)) continue;
          let idx = 0;
          let res = "";
          while (true) {
            const p = out.indexOf(needle, idx);
            if (p < 0) {
              res += out.slice(idx);
              break;
            }
            const after = out[p + needle.length] || "";
            const cont = /[A-Za-z0-9_-]|\\/.test(after);
            res += out.slice(idx, p) + (cont ? needle : "." + to);
            idx = p + needle.length;
          }
          out = res;
        }
        return out;
      };
      const replaceJs = (input) => {
        let out = input;
        for (const [from, to] of entries) {
          if (!out.includes(from)) continue;
          let idx = 0;
          let res = "";
          while (true) {
            const p = out.indexOf(from, idx);
            if (p < 0) {
              res += out.slice(idx);
              break;
            }
            const before = out[p - 1] || "";
            const after = out[p + from.length] || "";
            const ok = !isClassChar(before) && !isClassChar(after);
            res += out.slice(idx, p) + (ok ? to : from);
            idx = p + from.length;
          }
          out = res;
        }
        return out;
      };

      // GB-67: ausgelagerte Klassennamen in km-texts.bin genauso kürzen wie im JS.
      const rewriteTexts = (file) => {
        if (!existsSync(file)) return;
        const stored = readFileSync(file);
        const gzBytes = stored.length >= 2 && stored[0] === 0x1f && stored[1] === 0x8b ? stored : Buffer.from(stored.toString("ascii").replace(/\s+/g, ""), "base64");
        const list = JSON.parse(gunzipSync(gzBytes).toString("utf8"));
        if (!Array.isArray(list)) return;
        const next = list.map((v) => (typeof v === "string" ? replaceJs(v) : v));
        writeFileSync(file, gzipSync(Buffer.from(JSON.stringify(next)), { level: 9 }).toString("base64") + "\n");
      };
      rewriteTexts(join(process.cwd(), "public", "game", "km-texts.bin"));

      for (const item of Object.values(bundle)) {
        if (item.type === "asset" && item.fileName.endsWith(".css")) {
          const src = typeof item.source === "string" ? item.source : new TextDecoder().decode(item.source);
          item.source = replaceCss(src);
        } else if (item.type === "chunk") {
          item.code = replaceJs(item.code);
        }
      }
    },
  };
}
