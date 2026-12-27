// M4B: Lädt ausgelagerte Flavor-Texte (siehe scripts/blurb-extract-plugin.mjs) vor dem ersten Rendern.
const BASE = (((import.meta as { env?: { BASE_URL?: string } }).env?.BASE_URL) ?? "/").replace(/\/?$/, "/");

let loaded: string[] | null = null;

function fill(obj: unknown, list: string[], seen: Set<object>, deep: boolean): void {
  if (!obj || typeof obj !== "object" || seen.has(obj)) return;
  seen.add(obj);
  const rec = obj as Record<string, unknown>;
  for (const k of Object.keys(rec)) {
    const v = rec[k];
    if (typeof v === "string") {
      if (/^#\d+$/.test(v) && (deep || k === "blurb" || k === "effectBlurb" || k === "desc" || k === "hint" || k === "text")) {
        const t = list[Number(v.slice(1))];
        if (typeof t === "string") rec[k] = t;
      }
    } else if (v && typeof v === "object") {
      fill(v, list, seen, deep);
    }
  }
}

export async function loadBlurbs(modules: unknown[]): Promise<void> {
  try {
    const r = await fetch(BASE + "game/km-blurbs.json");
    if (!r.ok) return;
    const list = (await r.json()) as string[];
    loaded = list;
    const seen = new Set<object>();
    for (const m of modules) fill(m, list, seen, false);
  } catch {
    /* Texte bleiben leer, Spiel bleibt spielbar */
  }
}

/** Ersetzt Platzhalter, die vor dem Laden in den Spielzustand kopiert wurden. */
export function refillBlurbs(state: unknown): void {
  if (!loaded) return;
  fill(state, loaded, new Set<object>(), true);
}
