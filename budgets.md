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
| **Tages-KI `64×64` Solo (30 Tage warm)** | `0,794 ms` avg (`p95 1,098 ms`, `max 1,353 ms`) | `0,873 ms` (Ziel `<= 5,0 ms`) | Gemessen (grün) | 30× `endTurn()` nach 5-Tage-Warmup |
| **Tages-KI `256×256` Solo (30 Tage warm)** | `6,456 ms` avg (`p95 12,069 ms`, `max 15,807 ms`) | **Freeze `7,102 ms`** / **Ziel `<= 5,0 ms`** | **ÜBER ZIEL** | 30× `endTurn()` nach 5-Tage-Warmup |
| **Tages-KI `256×256` Koop (30 Tage warm)** | `9,367 ms` avg (`p95 14,999 ms`, `max 16,228 ms`) | **Freeze `10,304 ms`** / **Ziel `<= 5,0 ms`** | **ÜBER ZIEL** | 30× voller Koop-Tag (P1+P2+KI) |
| **Node-Heap-Delta `256×256` (1 Game-State)** | `35,28 MiB` | `38,81 MiB` | Teilweise gemessen | `process.memoryUsage().heapUsed` Delta |

### Wichtiger Befund zur Tages-KI (`256×256`)
Auf `64×64` liegt die Tages-KI mit `0,794 ms` deutlich unter dem `5 ms`-Ziel. Auf `256×256` liegt `endTurn()` jedoch aktuell bei **`6,456 ms` (Solo)** bzw. **`9,367 ms` (Koop)** — also über dem harten `5 ms`-Ziel. Für das Qualitäts-Gate empfehle ich sofort das **+10 %-Freeze-Limit (`7,102 ms` / `10,304 ms`)** gegen weitere Regression, und parallel einen Eintrag in `tech-debt.md` zur Optimierung von `256×256`-`endTurn()` zurück unter `5,0 ms`.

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
