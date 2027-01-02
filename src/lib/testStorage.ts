// Testmodus: Ersetzt den Browser-Speicher dieser Seite durch einen flüchtigen im Arbeitsspeicher.
// So kann kein Schreibzugriff, auch kein künftiger, echte Spielstände, Bestmarken oder Einstellungen erreichen.

/** Nur Einstellungen werden gelesen, damit Ton und Grafik stimmen. */
const COPIED = ["kronmark-ui", "kronmark-gfx-quality", "kronmark-gfx"];
/** Vorspann, Prolog und erste Schritte stören beim Testen. */
const SKIPPED = ["kronmark-intro-seen", "kronmark-act1-prologue-seen", "kronmark-steps-off"];

/** Gibt false zurück, wenn der Tausch nicht gelungen ist. Dann darf der Testmodus nicht starten. */
export function sandboxStorage(win: { localStorage: Storage }): boolean {
  const data = new Map<string, string>(SKIPPED.map((k) => [k, "1"]));
  for (const k of COPIED) {
    try {
      const v = win.localStorage.getItem(k);
      if (v != null) data.set(k, v);
    } catch { /* gesperrter Speicher: Startwerte genügen */ }
  }
  const fake: Storage = {
    get length() { return data.size; },
    key: (i) => [...data.keys()][i] ?? null,
    getItem: (k) => data.get(String(k)) ?? null,
    setItem: (k, v) => void data.set(String(k), String(v)),
    removeItem: (k) => void data.delete(String(k)),
    clear: () => data.clear(),
  };
  try { Object.defineProperty(win, "localStorage", { value: fake, configurable: true }); } catch { return false; }
  return win.localStorage === fake;
}
