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

// GB-67: Ausgelagerte UI-/Lore-Texte (scripts/text-extract-plugin.mjs), gzip-Datei km-texts.bin.
// GB-73: km-texts.bin enthaelt den gzip-Inhalt als Base64-ASCII (wie voice-pack.json).
// Top-Level-Await: Module, die __kmT beim Initialisieren aufrufen, warten auf die Tabelle.
let __kmTexts: string[] = [];

export function __kmT(index: number): string {
  const t = __kmTexts[index];
  return typeof t === "string" ? t : "";
}

/** Zeichnung eines Symbols aus der Tabelle. Fehlt sie, bleibt das Symbol leer, das Spiel läuft weiter. */
export const __kmIcon = (index: number): never[] => JSON.parse(__kmT(index) || "[]");

/** Feste Tabelle aus demselben Vorrat, siehe dataTable in scripts/text-extract-plugin.mjs. */
export const __kmD = (index: number): unknown => JSON.parse(withBase(__kmT(index)));

// Die Tabelle entsteht aus dem Quelltext, dort heißt der Ordner immer /game/. Die echte Seite liegt unter /kronmark/.
const withBase = (json: string): string => json.replace(/"\/(?=game\/)/g, `"${import.meta.env?.BASE_URL ?? "/"}`);

async function loadKmTexts(): Promise<void> {
  if (typeof window === "undefined" || typeof fetch !== "function") return;
  try {
    const r = await fetch(BASE + "game/km-texts.bin", { cache: "no-cache" }); // nach einem Update nie alte Texte zum neuen Code
    if (!r.ok) return;
    let buf = await r.arrayBuffer();
    let bytes = new Uint8Array(buf);
    // GB-73: Die Datei liegt als Base64-Text (rein ASCII, uebersteht Text-Uploads unveraendert).
    // Beginnt sie nicht mit der gzip-Kennung 1f 8b, zuerst Base64 -> Bytes dekodieren.
    const rawGz = bytes.length >= 2 && bytes[0] === 0x1f && bytes[1] === 0x8b;
    if (!rawGz && typeof atob === "function") {
      const b64 = new TextDecoder().decode(bytes).replace(/\s+/g, "");
      const bin = atob(b64);
      const decoded = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) decoded[i] = bin.charCodeAt(i) & 0xff;
      bytes = decoded;
      buf = decoded.buffer;
    }
    const gz = bytes.length >= 2 && bytes[0] === 0x1f && bytes[1] === 0x8b;
    let text: string;
    if (gz && typeof DecompressionStream === "function") {
      const stream = new Blob([buf]).stream().pipeThrough(new DecompressionStream("gzip"));
      text = await new Response(stream).text();
    } else {
      text = new TextDecoder().decode(bytes);
    }
    const parsed = JSON.parse(text) as unknown;
    if (Array.isArray(parsed)) __kmTexts = parsed as string[];
  } catch {
    /* Texte bleiben leer, Spiel bleibt startbar */
  }
}

await loadKmTexts();
