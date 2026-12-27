// M4B Bundle-Diät: Flavor-Texte (blurb/effectBlurb) werden zur Build-Zeit in public/game/km-blurbs.json
// ausgelagert und im Bundle durch kurze Platzhalter "#<n>" ersetzt. Laufzeit: src/game/blurbLoader.ts.
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

export function blurbExtractPlugin() {
  const list = [];
  return {
    name: "kronmark-blurb-extract",
    apply: "build",
    enforce: "pre",
    transform(code, id) {
      if (this.environment && this.environment.name !== "client") return null;
      const clean = id.split("?")[0];
      if (!/src\/game\/(content|engine)\.ts$/.test(clean)) return null;
      let changed = false;
      const out = code.replace(/\b(blurb|effectBlurb|desc|hint|text):\s*"((?:[^"\\]|\\.)*)"/g, (m, key, val) => {
        if (!val) return m;
        changed = true;
        const idx = list.length;
        list.push(JSON.parse('"' + val + '"'));
        return `${key}: "#${idx}"`;
      });
      return changed ? { code: out, map: null } : null;
    },
    generateBundle() {
      if (this.environment && this.environment.name !== "client") return;
      const dir = join(process.cwd(), "public", "game");
      mkdirSync(dir, { recursive: true });
      writeFileSync(join(dir, "km-blurbs.json"), JSON.stringify(list));
    },
  };
}
