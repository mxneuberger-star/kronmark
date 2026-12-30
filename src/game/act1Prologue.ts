// GB-71 Punkt 3: 1-Klick-Stimmen-Schalter im HUD + ueberspringbarer Tag-1-Akt-I-Prolog.
// Reine, deterministische Helfer (kein Math.random), damit die Regeln testbar sind.

export const ACT1_PROLOGUE_SEEN_KEY = "kronmark-act1-prologue-seen";
export const UI_SETTINGS_KEY = "kronmark-ui";

export interface Act1PrologueText {
  kicker: string;
  title: string;
  paragraphs: readonly string[];
  skipLabel: string;
  hint: string;
}

export const ACT1_PROLOGUE: Act1PrologueText = {
  kicker: "Akt I · Tag 1",
  title: "Die Eiserne Charta",
  paragraphs: [
    "Die Hochöfen der Kronmark glühen kalt. Über den Schlackefeldern hängt der Nebel wie ein Leichentuch, und die ersten Konvois verschwinden darin, ohne je zurückzukehren.",
    "Fürst Calder hat die Siegel an sich gerissen und nennt es Ordnung. Der Rat verlangt eine erste Charta, und die Mark wartet auf ein Banner, das sich nicht beugt.",
    "Heute setzt du deinen ersten Schritt. Was daraus wird, schreibt die Chronik — oder sie verschweigt es.",
  ],
  skipLabel: "Überspringen",
  hint: "Esc überspringt den Prolog",
};

type StorageLike = Pick<Storage, "getItem" | "setItem"> | null | undefined;

export function isAct1PrologueSeen(storage: StorageLike): boolean {
  try {
    return storage?.getItem(ACT1_PROLOGUE_SEEN_KEY) === "1";
  } catch {
    return false;
  }
}

export function markAct1PrologueSeen(storage: StorageLike): void {
  try {
    storage?.setItem(ACT1_PROLOGUE_SEEN_KEY, "1");
  } catch {
    /* ignore quota / privacy errors */
  }
}

/** Prolog nur auf der Karte, nur an Tag 1 und nur, wenn er noch nie gezeigt wurde. */
export function shouldShowAct1Prologue(input: { mode: string; day: number; seen: boolean; blocked?: boolean }): boolean {
  if (input.blocked) return false;
  if (input.seen) return false;
  if (input.mode !== "map") return false;
  return input.day === 1;
}

export function voiceToggleLabel(enabled: boolean): string {
  return enabled ? "Stimme: An" : "Stimme: Aus";
}

/** Naechster Zustand des Stimmen-Schalters. Beim Ausschalten muss eine laufende Zeile sofort stoppen. */
export function nextVoiceToggle(enabled: boolean): { enabled: boolean; stopPlaying: boolean } {
  return { enabled: !enabled, stopPlaying: enabled };
}

/**
 * Die Erzählerstimme ist ab Werk aus (Wunsch von Max). Alte Stände speicherten „an“, ohne dass jemand es gewählt hatte,
 * deshalb zählt „an“ nur zusammen mit `voicePicked`.
 */
export function readStoredVoiceEnabled(storage: StorageLike): boolean {
  try {
    const raw = storage?.getItem(UI_SETTINGS_KEY);
    if (!raw) return false;
    const parsed = JSON.parse(raw) as { voiceOn?: unknown; voicePicked?: unknown };
    return parsed.voicePicked === true && parsed.voiceOn === true;
  } catch {
    return false;
  }
}
