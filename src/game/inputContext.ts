/**
 * Paket B1/B2: zentrale Eingabe-Kontextprüfung.
 * Jede Taste gehört genau einem Kontext: Textfeld ("eingabe"), offenes Fenster ("fenster") oder Karte ("welt").
 * Ein Fenster zählt automatisch, sobald es aria-modal="true" trägt.
 */
export type InputContext = "eingabe" | "fenster" | "welt";

export interface KeyInfo {
  key: string;
  ctrlKey?: boolean;
  metaKey?: boolean;
  altKey?: boolean;
  repeat?: boolean;
}

interface ElementInfo {
  tagName: string;
  isContentEditable?: boolean;
}

/** Tasten, die in einem offenen Fenster an das Spiel gehen dürfen: Schließen und Wechsel zwischen den Übersichtsfenstern. */
const WINDOW_KEYS: ReadonlySet<string> = new Set(["escape", "c", "w", "h", "e", "d"]);
/** Tasten, die gehalten werden dürfen: Marsch und Zoom. Alles andere löst je Tastendruck nur einmal aus. */
const REPEATABLE_KEYS: ReadonlySet<string> = new Set(["arrowleft", "arrowright", "arrowup", "arrowdown", "+", "=", "-"]);

const MODAL_SELECTOR = '[aria-modal="true"]';
const FOCUSABLE_SELECTOR =
  'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function isEditable(el: ElementInfo | null | undefined): boolean {
  return !!el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.tagName === "SELECT" || el.isContentEditable === true);
}

export function resolveInputContext(focused: ElementInfo | null | undefined, windowOpen: boolean): InputContext {
  if (isEditable(focused)) return "eingabe";
  return windowOpen ? "fenster" : "welt";
}

/** Darf das Spiel diese Taste auswerten? Sonst gehört sie dem Browser bzw. dem fokussierten Element. */
export function gameOwnsKey(e: KeyInfo, ctx: InputContext): boolean {
  if (e.ctrlKey || e.metaKey || e.altKey) return false;
  const key = e.key.toLowerCase();
  if (e.repeat && !REPEATABLE_KEYS.has(key)) return false;
  if (ctx === "eingabe") return key === "escape";
  if (ctx === "fenster") return WINDOW_KEYS.has(key);
  return true;
}

/** Nächster Index im Fokus-Kreis. current = -1: Fokus liegt noch außerhalb des Fensters. */
export function nextFocusIndex(current: number, count: number, backwards: boolean): number {
  if (count <= 0) return -1;
  if (current < 0) return backwards ? count - 1 : 0;
  return (current + (backwards ? count - 1 : 1)) % count;
}

/** Oberstes offenes Fenster: höchste Ebene, bei Gleichstand das zuletzt gezeichnete. */
export function topWindow(): HTMLElement | null {
  let top: HTMLElement | null = null;
  let topZ = -Infinity;
  for (const el of document.querySelectorAll<HTMLElement>(MODAL_SELECTOR)) {
    if (el.getClientRects().length === 0) continue;
    const z = Number.parseInt(getComputedStyle(el).zIndex, 10) || 0;
    if (z >= topZ) {
      top = el;
      topZ = z;
    }
  }
  return top;
}

export function currentInputContext(windowFlag = false): InputContext {
  return resolveInputContext(document.activeElement as HTMLElement | null, windowFlag || topWindow() !== null);
}

/** Hält Tab im obersten Fenster und verhindert, dass Enter/Leertaste einen verdeckten Knopf dahinter auslösen. */
export function guardWindowFocus(e: KeyboardEvent): void {
  const win = topWindow();
  if (!win) return;
  const active = document.activeElement;
  if (e.key === "Tab") {
    const items = [...win.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)].filter((el) => el.getClientRects().length > 0);
    e.preventDefault();
    items[nextFocusIndex(items.indexOf(active as HTMLElement), items.length, e.shiftKey)]?.focus();
  } else if ((e.key === "Enter" || e.key === " ") && !win.contains(active)) {
    e.preventDefault();
  }
}
