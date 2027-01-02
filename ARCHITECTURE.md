# ARCHITECTURE — Projekt Kronmark
Verantwortlich: Claude-Team, Zuständigkeit je Thema in `TEAM.md` · Zahlen gerundet, Stand 2027-01-02 (PR 57). Genau: `wc -l <Datei>`.

## Dateikarte
| Pfad | Zeilen | Inhalt |
|---|---|---|
| src/game/engine.ts | 20.300 | Spielzustand (`Game`), Regeln, Kampf, KI, Wirtschaft, Spielstände |
| src/game/{battlefield,hex,troops}.ts | klein | Kampffeld und Hindernisse, Sechseck-Rechnung, Truppen teilen |
| src/game/{worldMap,parties,marshal}.ts | klein | große Weltkarte, mehrere Heere, Gaststätte und Übergabe |
| src/game/{ties,diplomacy}.ts | klein | Karawanen ab der Mine, Verträge und Ansehen |
| src/game/{goal,firstSteps,realmLedger}.ts | klein | Zielkasten, geführter Einstieg, Einnahmen und Ausgaben |
| src/game/content.ts | 2.800 | Feste Spieldaten: Einheiten, Zauber, Gebäude, Kosten |
| src/components/Kronmark.tsx | 4.200 | Oberfläche (React), Eingabe, Einstellungen |
| src/components/*.tsx | je unter 1.100 | Fenster und Leisten: Reich, Diplomatie, Karawanen, Gaststätte, Übersicht, Held, Stadt |
| src/game/draw.ts | 3.200 | Gemalte Weltkarte auf Canvas 2D |
| src/game/combat25d.ts | 2.000 | Kampfbild auf Canvas 2D |
| src/game/three/ | – | Three.js: 3D-Karte, Kampf, Titel, Burg, wird erst bei Bedarf geladen |
| src/game/physics25d.ts | 660 | Partikel für die Darstellung |
| src/game/sound.ts, music*.ts | 1.600 | Geräusche und Musik |
| src/styles.css | – | Globale Stile (Pfad ist **nicht** src/game/styles.css) |
| scripts/verify-kronmark.mts | 16.600 | Regelprüfungen; neue als eigene Datei in `scripts/pruefungen/` |
| scripts/gate.mjs | – | Ein Befehl für alle Prüfungen |
| public/game/ | 180 Dateien | Bilder, Effekte, 3D-Modelle; Herkunft und Lizenz in `CREDITS.md` |

## Datenfluss
Engine (reine Funktionen `state → neuer state`, z. B. `endTurn`, `castSpell`) → UI (Kronmark.tsx hält State, ruft Engine) → Renderer (draw.ts liest Game, zeichnet Canvas) → Audio (sound.ts, von UI getriggert). Regel: UI mutiert Engine-Zustand nie direkt.

## Hexfelder (`src/game/hex.ts`)
- Neue Kämpfe laufen auf 15×11 Feldern (`WIDE_FIELD` in `battlefield.ts`), ältere Spielstände auf 9×5. Spitze oben, ungerade Reihen ein halbes Feld nach rechts. `{x, y}` bleibt Spalte und Reihe wie im Spielstand, alte Spielstände laden ohne Umrechnung.
- Regeln rechnen im Kampf nur über `cellDistance()` und `combatNeighbors()`, Bild und Finger nur über `hexCenterU`, `hexCorners`, `hexAt`. `manhattan()` gilt weiter allein für die Weltkarte.

## Paritäts-Paare (engine.ts, getestet in verify-kronmark.mts)
- `preview()` ↔ Nahkampf-/Fernkampf-Schlag (viele „Vorschau = Schlag“-Checks, z. B. Flanke, Runen, Schmiede, Aschesturm, Festungsmauer)
- `spellPreview()` ↔ `castSpell()`
- `abilityPreview()` ↔ `useUnitAbility()`
- `propPreview()` ↔ `triggerArenaProp()` (beide rufen `resolveArenaProp`); nur noch für Fässer, Säulen und Pylone in älteren Spielständen
- Koop-Moral +1 (≤ 3 Felder) nutzt dieselbe Abfrage in Vorschau und Schlag (Pass 21)

## Determinismus
- PRNG: `rng32(seed)` (mulberry32-Variante) in engine.ts; genutzt in `newGame` (`rng32(seed)`), Prop-Generierung (`propSeed`) und `rng32((seed ^ 0x51f15e) >>> 0)`.
- Kein `Math.random` in den Regeln, Uhrzeit nur für Zeitstempel und Messung. Geprüft in `scripts/pruefungen/zufall.mts`, auch für neue Regeldateien. Zufall gibt es nur in Darstellung und Ton (`physics25d.ts`, `combat25d.ts`, `sound.ts`).
- `exportSeedCode()` für teilbare Expeditions-Seeds. Gleicher Seed → gleiche Welt (Fuzzer prüft).

## Save-Format & Migration
- Key `SAVE_KEY = "kronmark-v2"` (localStorage); Slots `SAVE_SLOTS = [1,2,3]` (`saveToSlot`/`loadFromSlot`); Autosave `kronmark-v2-autosave` (`saveAutosave`/`loadAutosave`); JSON-Export `exportSaveJson`/`importSaveJson`.
- `serializeSave` → `packGame` (Terrain RLE, Sicht-Bitsets `b64v2`, Marker `_packed: 2`).
- `deserializeSave` → `normalizeLoadedGame`: akzeptiert gepackt und ungepackt (Terrain-Array), validiert Größe/Spieler, ergänzt fehlende Felder mit Standardwerten (z. B. Festungs-Slots). Das ist der Migrationspfad; keine explizite Versionsnummer außer `_packed`.
- Weitere Keys: `kronmark-chronicle-v1`, UI: `kronmark-gfx`, `kronmark-ui`, `kronmark-intro-seen`.
- Prüfsumme `_checksum` im Spielstand; fehlt sie, gilt er als alter Stand und lädt trotzdem. Schreibfehler bei vollem Speicher meldet `saveGame` statt sie zu verschlucken.

## Rolle: Game-Dev-Berater / Blinde-Flecken-Wächter (seit 2026-12-28, Auftrag von Max)
- Angebunden an den Orchestrator, geleitet von Grok Bot. Aufgabe: vor jeder Lieferung gezielt nach Details suchen, die ein Laie in der Spieleentwicklung leicht übersieht — Engine/Spielstand/Zustand, Grafik/Rendering/Viewport, Spielstruktur/UX/Onboarding, Build/Budgets/Release.
- Arbeitsweise: nur echte Befunde aus Code, Build oder Live-Seite, jeweils mit Datei und Zahl als Beleg; jeder Hinweis in 1–2 einfachen deutschen Sätzen; neue Funktionen nur nach der Regel zur freien Hand in `CLAUDE.md`, sonst als Vorschlag.
- Zeitpunkt: vor jedem Arbeitsbeginn (Planung) und vor der Auslieferung an Max (zusammen mit dem Qualitäts-/Sicht-Gate des Orchestrators).

### Erster Blinde-Flecken-Check (2026-12-28, Stand `972b286`), nur noch Verlauf
Punkt 1 (Speicherfehler) und die Zahlen zu Dateien sind überholt, offene Punkte stehen in `team/befunde.md`.
1. **Engine/Spielstand:** `saveGame` (`src/game/engine.ts:12096-12101`) verschluckt Schreibfehler mit `/* ignore quota */`, und `Kronmark.tsx:1204-1206` ruft es bei jeder Zustandsänderung auf — ist der Browser-Speicher voll, merkt der Spieler nicht, dass nicht gespeichert wurde. Außerdem bewegen die Pfeiltasten in `Kronmark.tsx:1448-1452` den Helden, ohne offene Fenster (z. B. Heldenbogen) oder ein fokussiertes Eingabefeld zu prüfen.
2. **Grafik/Speicher:** Der Welt-Cache in `src/game/draw.ts:2305` hat `STATIC_PAD = 480`, also bei 1920×1080 und DPR 1 rund 2880×2040 Pixel ≈ 23,5 MB nur für diesen einen Zwischenspeicher; dazu kommt `soldier.glb` mit 2.160.468 B (`public/game/3d/models/`), das jede Kampfeinheit außer Automat und Wolf lädt.
3. **Spielstruktur/UX:** Im Heldenbogen stehen 11 Beschriftungen in `text-[9px]` und 19 in `text-[10px]`; Erklärungen zu Attributen und Talenten gibt es nur als `title`-Tooltip beim Überfahren mit der Maus.
4. **Build/Release:** `origin/main` enthielt die 4 GB-79-Artefakt-PNGs nicht (nur auf `cf22467`), deshalb schlug der GB79-Bild-Audit auf einem sauberen `main` fehl; `gh-pages` sammelt alte Bundles (133 JS-Dateien unter `assets/`, zusammen ca. 27,9 MB, Stand `20d63f3`). Gzip lag bei GB-80 bei 97,1 %, Assets bei 98,2 % des Limits.
