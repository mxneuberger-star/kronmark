# ARCHITECTURE — Projekt Kronmark
Verantwortlich: Chef Grok Bot + richter · abgeleitet aus Code-Stand `caee0fd` (2026-12-20). Unklares ist als **unbestätigt** markiert.

## Dateikarte
| Pfad | Zeilen | Inhalt | Verantwortlich |
|---|---|---|---|
| src/game/engine.ts | 10730 | Spielzustand (`Game`), Regeln, Kampf, KI, Wirtschaft, Saves | Chef Grok Bot |
| src/game/content.ts | 2344 | Statische Daten (Einheiten, Zauber, Festungs-Slots u. a.) | Chef Grok Bot (Texte: Neuer Bothbt) |
| src/components/Kronmark.tsx | 5427 | Haupt-UI (React), Eingabe, Einstellungen | gdfhBot |
| src/components/{CampaignModal,RealmModal,ReliquaryModal,WorldIntelModal,WorldMapHudOverlay}.tsx | 176/495/311/344/128 | Ausgelagerte Modals/Overlays | gdfhBot |
| src/game/draw.ts | 1604 | Canvas-Renderer (Iso-Projektion, Grafikstufe, Linsen, Zoom, pickTile) | gdfhBot |
| src/game/physics25d.ts | 508 | 2.5D-Physik/Partikel für Darstellung | gdfhBot (unbestätigt) |
| src/game/sound.ts | 1229 | SFX-Synthese, `SoundKind`/`SOUND_KINDS`, max. 24 Stimmen | Dreck ohne seele (unbestätigt) |
| src/styles.css | 559 | Globale Styles (Pfad ist **nicht** src/game/styles.css) | gdfhBot |
| scripts/verify-kronmark.mts | 5527 | Engine-Tests (224 Checks) | richter + Chef |
| src/components/CombatSummaryModal.tsx | neu | Post-Combat-Summary (`React.memo`, seit Pass 21 UI `43a37fc`) | gdfhBot |
| public/game/ | 76 Dateien | 56 Bilder im Hauptordner (Einheiten, Terrain, Artefakte, Arenen) + 20 in public/game/fx/ (19 WebP-Spritesheets + 1 Manifest); 0 Audio-Dateien, alle SFX prozedural in src/game/sound.ts (richter-Review) | Neuer Bot |

## Datenfluss
Engine (reine Funktionen `state → neuer state`, z. B. `endTurn`, `castSpell`) → UI (Kronmark.tsx hält State, ruft Engine) → Renderer (draw.ts liest Game, zeichnet Canvas) → Audio (sound.ts, von UI getriggert). Regel: UI mutiert Engine-Zustand nie direkt.

## Hexfelder (`src/game/hex.ts`)
- Kampffeld 9×5: Spitze oben, ungerade Reihen ein halbes Feld nach rechts. `{x, y}` bleibt Spalte und Reihe wie im Spielstand, alte Spielstände laden ohne Umrechnung.
- Regeln rechnen im Kampf nur über `cellDistance()` und `combatNeighbors()`, Bild und Finger nur über `hexCenterU`, `hexCorners`, `hexAt`. `manhattan()` gilt weiter allein für die Weltkarte.

## Paritäts-Paare (engine.ts, getestet in verify-kronmark.mts)
- `preview()` ↔ Nahkampf-/Fernkampf-Schlag (viele „Vorschau = Schlag“-Checks, z. B. Flanke, Runen, Schmiede, Aschesturm, Festungsmauer)
- `spellPreview()` ↔ `castSpell()`
- `abilityPreview()` ↔ `useUnitAbility()`
- `propPreview()` ↔ Prop-Aktion = `triggerArenaProp()` (beide rufen intern `resolveArenaProp` -> Parität bestätigt, richter-Review)
- Koop-Moral +1 (≤ 3 Felder) nutzt dieselbe Abfrage in Vorschau und Schlag (Pass 21)

## Determinismus
- PRNG: `rng32(seed)` (mulberry32-Variante) in engine.ts; genutzt in `newGame` (`rng32(seed)`), Prop-Generierung (`propSeed`) und `rng32((seed ^ 0x51f15e) >>> 0)`.
- engine.ts enthält 0× `Math.random`. Vorkommen nur in sound.ts (Tonhöhen-Jitter), physics25d.ts (13×) und Kronmark.tsx (2×) — rein kosmetisch (Kronmark.tsx bestätigt: Key-ID schwebender Kampf-Popups + Zufalls-Namens-Button im Helden-Editor, 0 Determinismus-Einfluss).
- `exportSeedCode()` für teilbare Expeditions-Seeds. Gleicher Seed → gleiche Welt (Fuzzer prüft).

## Save-Format & Migration
- Key `SAVE_KEY = "kronmark-v2"` (localStorage); Slots `SAVE_SLOTS = [1,2,3]` (`saveToSlot`/`loadFromSlot`); Autosave `kronmark-v2-autosave` (`saveAutosave`/`loadAutosave`); JSON-Export `exportSaveJson`/`importSaveJson`.
- `serializeSave` → `packGame` (Terrain RLE, Sicht-Bitsets `b64v2`, Marker `_packed: 2`).
- `deserializeSave` → `normalizeLoadedGame`: akzeptiert gepackt und ungepackt (Terrain-Array), validiert Größe/Spieler, ergänzt fehlende Felder mit Standardwerten (z. B. Festungs-Slots). Das ist der Migrationspfad; keine explizite Versionsnummer außer `_packed`.
- Weitere Keys: `kronmark-chronicle-v1`, UI: `kronmark-gfx`, `kronmark-ui`, `kronmark-intro-seen`.
- Prüfsumme/Rotation/Korruptions-Fallback: noch nicht vorhanden (Befehl D Punkt 5).

## Rolle: Game-Dev-Berater / Blinde-Flecken-Wächter (seit 2026-12-28, Auftrag von Max)
- Angebunden an den Orchestrator, geleitet von Grok Bot. Aufgabe: vor jeder Lieferung gezielt nach Details suchen, die ein Laie in der Spieleentwicklung leicht übersieht — Engine/Spielstand/Zustand, Grafik/Rendering/Viewport, Spielstruktur/UX/Onboarding, Build/Budgets/Release.
- Arbeitsweise: nur echte Befunde aus Code, Build oder Live-Seite, jeweils mit Datei und Zahl als Beleg; jeder Hinweis in 1–2 einfachen deutschen Sätzen; neue Funktionen nur nach der Regel zur freien Hand in `CLAUDE.md`, sonst als Vorschlag.
- Zeitpunkt: vor jedem Arbeitsbeginn (Planung) und vor der Auslieferung an Max (zusammen mit dem Qualitäts-/Sicht-Gate des Orchestrators).

### Erster Blinde-Flecken-Check (2026-12-28, Stand `972b286`)
1. **Engine/Spielstand:** `saveGame` (`src/game/engine.ts:12096-12101`) verschluckt Schreibfehler mit `/* ignore quota */`, und `Kronmark.tsx:1204-1206` ruft es bei jeder Zustandsänderung auf — ist der Browser-Speicher voll, merkt der Spieler nicht, dass nicht gespeichert wurde. Außerdem bewegen die Pfeiltasten in `Kronmark.tsx:1448-1452` den Helden, ohne offene Fenster (z. B. Heldenbogen) oder ein fokussiertes Eingabefeld zu prüfen.
2. **Grafik/Speicher:** Der Welt-Cache in `src/game/draw.ts:2305` hat `STATIC_PAD = 480`, also bei 1920×1080 und DPR 1 rund 2880×2040 Pixel ≈ 23,5 MB nur für diesen einen Zwischenspeicher; dazu kommt `soldier.glb` mit 2.160.468 B (`public/game/3d/models/`), das jede Kampfeinheit außer Automat und Wolf lädt.
3. **Spielstruktur/UX:** Im Heldenbogen stehen 11 Beschriftungen in `text-[9px]` und 19 in `text-[10px]`; Erklärungen zu Attributen und Talenten gibt es nur als `title`-Tooltip beim Überfahren mit der Maus.
4. **Build/Release:** `origin/main` enthielt die 4 GB-79-Artefakt-PNGs nicht (nur auf `cf22467`), deshalb schlug der GB79-Bild-Audit auf einem sauberen `main` fehl; `gh-pages` sammelt alte Bundles (133 JS-Dateien unter `assets/`, zusammen ca. 27,9 MB, Stand `20d63f3`). Gzip lag bei GB-80 bei 97,1 %, Assets bei 98,2 % des Limits.
