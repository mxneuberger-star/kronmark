// Nichts liegt doppelt: keine zwei Dateien mit gleichem Inhalt, kein zweiter Stand in STATE.md, gleichnamige Festwerte bleiben gleich.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";

type Check = (name: string, ok: boolean, detail?: string) => void;

// Gewollte Kopien mit Grund. Jede weitere braucht hier eine Zeile.
const WANTED = new Set(["fortschritt/titel.jpg = public/og.jpg"]); // Die Fortschrittsseite steht für sich und kann public/ nicht laden.

export default function (check: Check) {
  const files = execFileSync("git", ["ls-files", "-z", "--cached", "--others", "--exclude-standard"], { encoding: "utf8", maxBuffer: 1 << 26 })
    .split("\0").filter((f) => f && existsSync(f)).sort();
  const byHash = new Map<string, string[]>();
  for (const f of files) {
    const data = readFileSync(f);
    if (!data.length) continue;
    const key = createHash("sha256").update(data).digest("hex");
    byHash.set(key, [...(byHash.get(key) ?? []), f]);
  }
  const twins = [...byHash.values()].filter((g) => g.length > 1).map((g) => g.join(" = ")).filter((g) => !WANTED.has(g));
  check("Dopplungen: keine zwei Dateien mit gleichem Inhalt", files.length > 300 && twins.length === 0, JSON.stringify({ files: files.length, twins }));

  // Getrennt geladene Teile halten manche Festwerte zweimal (Kampffeldgröße, Ereignisnamen). Ändert sich nur einer, bricht das Spiel still.
  const values = new Map<string, Map<string, string>>();
  for (const f of files.filter((n) => /^src\/.*\.tsx?$/.test(n)))
    for (const m of readFileSync(f, "utf8").matchAll(/^(?:export )?const ([A-Z][A-Z0-9_]+)(?:\s*:[^=\n]+)? = (-?[\d._]+|"[^"\n]*")(?: as const)?;/gm))
      values.set(m[1], (values.get(m[1]) ?? new Map()).set(f, m[2]));
  const shared = [...values].filter(([, at]) => at.size > 1);
  const apart = shared.filter(([, at]) => new Set(at.values()).size > 1).map(([n, at]) => `${n}: ${[...at].map((e) => e.join(" ")).join(", ")}`);
  check("Dopplungen: gleichnamige Festwerte haben überall denselben Wert", values.size > 50 && apart.length === 0, JSON.stringify({ gelesen: values.size, doppelt: shared.map(([n]) => n), apart }));

  const heads = readFileSync("STATE.md", "utf8").split("\n").filter((l) => /^#+ /.test(l));
  const again = heads.filter((h, i) => heads.indexOf(h) !== i || /^# Archiv/.test(h));
  check("Dopplungen: STATE.md hat genau einen aktuellen Stand, Altes liegt in docs/archiv", again.length === 0, JSON.stringify(again));
}
