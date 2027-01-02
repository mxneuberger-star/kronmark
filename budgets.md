# Kronmark Performance-, Speicher- & Bundle-Budgets

**Stand:** 2026-12-20 | **Basis-Commit:** `480f92f` (`origin/main`) | **Spielraum-Regel:** höchstens **+10 %** über gemessenem Startwert (harte Zielgrenzen bleiben bestehen).
**Maschinenlesbare Grenze für das Qualitäts-Gate:** `budgets.json` · Gate: `node scripts/check-budgets.mjs` (prüft Bundle raw/gzip & `public/game/`).

---

## 1. Gemessene Startwerte & feste Budgets (Headless verifiziert auf `480f92f`)

| Kennzahl | Gemessen (`480f92f`) | Feste Grenze (+10 %) | Status | Messbefehl / Quelle |
|---|---:|---:|---|---|
| **Client-Bundle Gesamt (raw)** | `1.004.542 B` (`981,0 KiB`) | `1.104.996 B` (`1.079,1 KiB`) | Gemessen | `npm run build` -> `.vercel/output/static/assets/*` |
| ↳ `index-*.js` (raw / gzip) | `441.359 B` / `137.824 B` | — | Gemessen | Build-Output |
| ↳ `routes-*.js` (raw / gzip) | `487.798 B` / `148.435 B` | — | Gemessen | Build-Output |
| ↳ `styles-*.css` (raw / gzip) | `75.385 B` / `13.267 B` | — | Gemessen | Build-Output |
| **Client-Bundle Gesamt (gzip)** | `299.526 B` (`292,5 KiB`) | `329.479 B` (`321,8 KiB`) | Gemessen | `gzip -c .vercel/output/static/assets/* \| wc -c` |
| **`public/game/` Assets (76 Dateien)** | `4.740.924 B` (`4,52 MiB`) | `5.215.016 B` (`4,97 MiB`) | Gemessen | `du -sb public/game` |
| **Save-Größe `256×256` (Start, `_packed: 2`)** | `121.105 B` (`118,3 KiB`) | `133.216 B` (`130,1 KiB`) | Gemessen | `serializeSave(startGame(newGame(256)))` |
| **Save-Größe `256×256` (Tag 30 Solo)** | `127.837 B` (`124,8 KiB`) | `140.621 B` (`137,3 KiB`) | Gemessen | `serializeSave()` nach 30 Tagen Solo |
| **Save-Größe `256×256` (Tag 30 Koop)** | `106.311 B` (`103,8 KiB`) | `116.942 B` (`114,2 KiB`) | Gemessen | `serializeSave()` nach 30 Tagen Koop |
| **Engine-Init `newGame(256×256)`** | `31,69 ms` | `34,86 ms` | Gemessen | `startGame(newGame(7,"foe",256))` |
| **Save-Serialisierung / -Laden (`256×256`)** | `4,27 ms` / `6,01 ms` | `4,70 ms` / `6,61 ms` | Gemessen | `serializeSave` / `deserializeSave` |
| **Tages-KI `64×64` Solo (30 Tage warm)** | `0,539 ms` avg (`p95 1,321 ms`, `max 1,661 ms`) | `0,593 ms` (Ziel `<= 5,0 ms`) | Gemessen (grün) | 30× `endTurn()` nach 5-Tage-Warmup (zuvor 0,794 / 1,227 ms) |
| **Tages-KI `256×256` Solo (30 Tage warm)** | `2,114 ms` avg (`p95 2,598 ms`, `max 2,821 ms`) | `2,325 ms` (Ziel `<= 5,0 ms`) | **Gemessen (grün)** | 30× `endTurn()` nach 5-Tage-Warmup (zuvor 6,456 / 6,309 ms) |
| **Tages-KI `256×256` Koop (30 Tage warm)** | `2,193 ms` avg (`p95 2,476 ms`, `max 2,848 ms`) | `2,412 ms` (Ziel `<= 5,0 ms`) | **Gemessen (grün)** | 30× voller Koop-Tag P1+P2+KI (zuvor 9,367 / 8,864 ms) |
| **Node-Heap-Delta `256×256` (1 Game-State)** | `35,28 MiB` | `38,81 MiB` | Teilweise gemessen | `process.memoryUsage().heapUsed` Delta |

### Befund & Lösung zur Tages-KI (`256×256`, Max-Entscheidung 1 vom 2026-12-20)
- **Ursache (V8-CPU-Profil auf 60 Tagen Koop `256×256`):** (1) `lordField()` + `stepPrice()` beanspruchten **48,8 %** der CPU (~5,5–6,0 ms/Tag) durch tägliche Allokation von 2× `Int32Array(65536)`, 2× `Uint8Array(65536)` und 201 JS-Bucket-Arrays sowie ~200.000 String-Vergleiche in `stepPrice()`; (2) `structuredClone()` in `cloneGame()` beanspruchte **32,1 %** (~2,5–3,0 ms/Tag im Koop, da 4× pro Tag bei P1-`endTurn`, P2-`takeSeat`, P2-`endTurn`, P1-`takeSeat` aufgerufen); (3) `reveal()` beanspruchte **6,7 %** durch unnötige 65.536-Elemente-`seen.slice()`-Kopien; (4) GC-Last **5,8 %**.
- **Optimierung (100 % bit-identische SHA-256-Parität auf allen Fix-Seeds):** `WeakMap<Terrain[], Uint8Array>`-Kosten-Cache, wiederverwendbare Scratch-TypedArrays mit 3 zyklischen `Int32Array`-Buckets (Kantengewichte ∈ {1, 2}) und ausgerollter 4-Nachbarn-Schleife in `lordField()`, Shallow-Copy für P1→P2-Handoff in `endTurn()` und `takeSeat()` (bei ausbleibendem Wyrm-Quest-Abschluss), sowie Dirty-Check in `reveal()` vor `.slice()`.
- **Ergebnis:** `256×256` Koop **`9,367 ms` → `2,193 ms`** (`p95 2,476 ms`), `256×256` Solo **`6,456 ms` → `2,114 ms`** (`p95 2,598 ms`), `64×64` Solo **`0,794 ms` → `0,539 ms`**. Freeze-Limits aufgehoben; neue feste +10 %-Budgets (`2,325 ms` Solo / `2,412 ms` Koop) liegen unter der Hälfte des harten `5,0 ms`-Ziels.

---

## 2. Browser- & GPU-Metriken (`nicht geprüft`)

Folgende Werte sind im Headless-Lauf ohne Browser-Rendering und GPU-Context nicht direkt messbar und daher explizit als **`nicht geprüft`** markiert:

| Kennzahl | Ziel-Budget | Status | Grund |
|---|---:|---|---|
| **Ladezeit bis spielbar (Cold Load im Browser)** | `<= 2.500 ms` | `nicht geprüft` | Kein Browser-Netzwerk-/Render-Trace im Headless-Lauf. |
| **Browser-Gesamtspeicher (JS + Canvas + GPU-Texturen)** | `<= 250 MiB` | `nicht geprüft` | Kein Browser-Renderer/GPU-Texturspeicher im Headless-Lauf. |
| **60-FPS-Budget `3D Ultra`** | `<= 16,67 ms/Frame` | `nicht geprüft` | Kein echter Canvas/GPU-Context im Headless-Lauf. |
| **60-FPS-Budget `3D Hoch`** | `<= 16,67 ms/Frame` | `nicht geprüft` | Kein echter Canvas/GPU-Context im Headless-Lauf. |
| **60-FPS-Budget `Leistung`** | `<= 16,67 ms/Frame` | `nicht geprüft` | Kein echter Canvas/GPU-Context im Headless-Lauf. |

**Nächster Schritt für die Browser-Werte:** Einmalige Messung im echten Browser (Chrome DevTools Performance + Memory Snapshot) auf `480f92f` für alle drei Grafikstufen (`3D Ultra`, `3D Hoch`, `Leistung`), danach Nachtrag der gemessenen Startwerte mit +10 %-Grenze in `budgets.json`.

---

## 3. Verifikation auf `480f92f`
- Build: `npm run build` -> Exit 0, Client-Bundle in `.vercel/output/static/assets/` (`1.004.542 B` raw / `299.526 B` gzip).
- QA-Gate: `./node_modules/.bin/jiti scripts/verify-kronmark.mts` -> **`224 passed, 0 failed`**.


## Grafik-Offensive Welle 3A (2026-12-20)
- **`publicGameAssetsTotalBytes`** gem. Max-Freigabe (Option 1) von 5 MiB auf **12 MiB (12.582.912 B)** angehoben; Soft-Cap **250 KB pro Datei** (WebP-Standard). Gemessener Stand nach Welle 3A: **5.894.721 B** (96 Dateien, 46.8 %).
- **`publicMusicTotalBytes`** (neu, Ja von Max am 2027-01-02): Musik unter `public/game/musik/` hat eine eigene Grenze von **12 MB (12.000.000 B)**, weil sie erst beim Abspielen lädt. Sie zählt nicht zu `publicGameAssetsTotalBytes`, dessen Grenze unverändert bleibt.
