// Eine Bauart für alles Bedienbare: Jede Knopf- und Fensterklasse trägt eine Fläche aus public/game/ui, und jede genannte Datei gibt es.
import { existsSync, readFileSync } from "node:fs";

type Check = (name: string, ok: boolean, detail?: string) => void;

export default function (check: Check) {
  const css = readFileSync("src/styles.css", "utf8");
  const plates = { ".frame": "stein", ".km-stone-panel": "stein", ".km-medieval-panel": "stein", ".btn": "eisen", ".km-plaque": "eisen", ".km-medieval-btn": "eisen", ".btn-primary": "rot", ".km-plaque-primary": "rot", ".km-red": "rot", ".km-endturn-btn": "rot", ".km-spell-slot": "blau" };
  const bare = Object.entries(plates).filter(([sel, plate]) => {
    const body = css.split(`\n${sel} {`)[1]?.split("}")[0] ?? "";
    return !body.includes(`/game/ui/${plate}.webp`) || body.includes("gradient");
  });
  const icons = ["stadt", "forschung", "kronrat", "reich", "kampagne"].map((n) => `/game/ui/zeichen-${n}.webp`);
  const missing = [...css.matchAll(/url\("(\/game\/ui\/[^"]+)"\)/g)].map((m) => m[1]).concat(icons).filter((f) => !existsSync(`public${f}`));
  check("Knopfstil: Knöpfe und Fenster tragen dieselben Flächen, alle Dateien vorhanden", bare.length === 0 && missing.length === 0, JSON.stringify({ bare, missing }));
}
