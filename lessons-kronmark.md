# Lernlog — Projekt Kronmark (`lessons-kronmark.md`)

> **Multi-Agenten-Gedächtnispflicht (seit 2026-12-28, Auftrag von Max, verbindlich für alle Kronmark-Agenten):** Grok Bot (Lead/Orchestrator/Game-Dev-Berater), `gdfhBot`, `Loki` und alle Kronmark-Spezialisten lesen vor jeder Aufgabe `STATE.md`, `lessons-kronmark.md`, `game-dev-playbook.md` und ihr eigenes Gedächtnis und verknüpfen frühere Erkenntnisse, Ursachen, Bewährtes und Fehler mit jeder Entscheidung. Nach jeder Aufgabe schreiben sie neue Ursachen, bewährte Muster, Fehler/Anti-Patterns und Prüf-Zahlen hierher, ins Playbook (bei Methoden), nach `STATE.md` und ins eigene Gedächtnis zurück. Grok Bot weist Lieferungen zurück, die den Memory-Loop übersprungen oder einen dokumentierten Fehler wiederholt haben. Details: `SYSTEMPROMPT-KRONMARK.md`, Abschnitt 7.

**Geltungsbereich:** Ergänzt die Arbeitsweise (Booster A). Bestehende Befehle, Qualitätsregeln (Determinismus, 100 % Parität `preview()===strike()`, `abilityPreview()===useUnitAbility()`, `spellPreview()===castSpell()`, 60 FPS, Tages-KI ≤ 5 ms, `kronmark-v2`-Kompatibilität, Leitbild, strikt SFW) und der Masterplan haben bei Widerspruch immer Vorrang.

**Pflege:** Append-only durch Chef Grok Bot (wöchentlich auf max. 15 Kernregeln verdichtet). Vor jeder Aufgabe liest jedes Mitglied die Einträge seines Bereichs.

**Eintragsformat:**
`[Datum] [Bereich] Situation -> Fehler/Erkenntnis -> Regel für künftig (1 Satz) -> betroffene Dateien`

---

## Anti-Pattern-Liste (laufend gepflegt)
- Feature-Kriechen ohne ausdrücklichen Auftrag von Max
- Magic Numbers statt benannter Konstanten
- UI-Logik, die Engine-Zustand direkt mutiert
- Nicht-deterministische Zufälle (`Math.random()` in Engine/KI/Kampf)
- Objekt-/Array-Allokationen im Render- oder Physik-Hot-Path
- Texte länger als nötig
- Tests, die nur den Happy-Path statt Randfälle, Parität & Alt-Saves prüfen
- Parallele Arbeit zweier Bots im selben Worktree oder an derselben Datei

---

## Kernregeln & Einträge

- `[2026-12-20] [Git/Workflow] Mehrere Bots greifen auf /workspace/kronmark zu -> Uncommittete Änderungen blockieren Merges/Pulls -> Jeder Bot arbeitet strikt in einem isolierten Worktree (/tmp/kronmark-*) mit strikter Dateigrenze und rebased vor Push auf origin/main -> alle Repo-Dateien`
- `[2026-12-20] [Publish] Veralteter Link lake-kite-amber-vivid.grok.me -> Nutzer landet auf altem Stand -> Immer über node scripts/publish-pages.mjs deployen und ausschließlich https://mxneuberger-star.github.io/kronmark/ teilen -> scripts/publish-pages.mjs`
- `[2026-12-20] [Engine/UI] Neue Mechaniken (Belagerung, Kampagne, SFX) -> Schnittstellen-Missverständnisse verzögern UI/Audio-Integration -> Exakte Funktionssignaturen, Konstanten und Feldnamen vorab im Auftrag festlegen und erst danach UI/Audio anschließen -> src/game/engine.ts, src/components/Kronmark.tsx, src/game/sound.ts`
- `[2026-12-20] [UI/Performance] Große Monolith-Komponente Kronmark.tsx -> Unnötige Re-Renders und schwere Wartbarkeit -> Eigenständige Modals konsequent als React.memo-Komponenten auslagern (wie ReliquaryModal/RealmModal) -> src/components/Kronmark.tsx`
- `[2026-12-20] [QA/Playtest] Automatisierte 218/218 Unit-Tests grün, aber Live-Browser-Playtest zeigt UX-Blocker (Start-Modal-Overlay, fehlender 1P-Solo-Toggle, Sidebar-Scroll) -> Unit-Tests ersetzen keinen echten Klick-Playtest -> Große Meilensteine nach Publish kurz live im Browser durchklicken (Erststart, Karte, Kampf, Stadt) -> src/components/Kronmark.tsx, src/styles.css`

---

## Spickzettel des Experten-Rats (5-Zeilen-Format)
*(Werden hier verlinkt, sobald auf Anfrage des Chefs erstellt: Prinzip · Anwendung auf Kronmark · typischer Fehler · Prüfkriterium)*
- [2026-12-20] [UI] In-Game-Floating-Toolbar ohne Mode-Guard -> Überlagert Setup-Buttons auf dem Titelbildschirm -> In-Game-HUD-Leisten strikt an state.mode !== "title" koppeln -> src/components/Kronmark.tsx

---

## Erfahrungsbasis (Langzeit) — Stand 2026-12-28 (GB-82)

### 1. Was nachweislich funktioniert hat
- **`scripts/text-extract-plugin.mjs`:** Anzeige-, Lore- und Klassentexte gzip-komprimiert ausgelagert → rund **25 KB Gzip** frei (vorher 492.762 B, danach laut Bericht 469.244 B), Limit unverändert 495.000 B.
- **ASCII-Base64 für Paketdateien:** `public/game/voice/voice-pack.json` und `public/game/km-texts.bin` als reines ASCII — überstehen den Text-Upload des GitHub-Connectors unbeschädigt.
- **Deterministische Seed-Proben + Tests, die ohne Fix fehlschlagen:** Messläufe auf festen Seeds (3/11/27/42/77) und Regressionstests in `verify-kronmark` mit dokumentiertem Rot-Nachweis (z. B. GB-78: ohne Fix 501 bestanden/1 Fehler, mit Fix 502/502; GB-81: ohne Fix 504/1, mit Fix 505/505).
- **Gemaltes Heldenporträt im Goldmedaillon** (GB-76, `9358b64`): reagiert auf Rüstungs-, Umhangfarbe und 4 Helmvarianten ohne neue Asset-Dateien — budgetschonend und passend zum freigegebenen Look.
- **Ursache mit Datei + Zeile belegen:** GB-78 fand das Nebel-Flackern als falsches Vorzeichen in `drawFogOverlay`; gezielter Fix statt Umbau.
- **Live-Prüfung mit Playwright bei `1920×1080` und `1366×768`** plus Pflicht, jeden Screenshot selbst anzusehen (GB-80: Farbkreise 19×19 px rund nachgewiesen).
- **`main` und Live-Stand abgleichen** (GB-80 Sync `a16e160`): verhinderte, dass spätere Arbeit auf veraltetem `main` aufsetzt.
- **Inline-SVG statt fehlender PNGs** (GB-79): 0 Bild-404 beim wandernden Händler, obwohl kein Binär-Upload möglich war.
- **Game-Dev-Berater / Blinde-Flecken-Check** (GB-81): fand stille Speicherfehler, Pfeiltasten bei offenem Fenster, 23,5-MB-Welt-Cache und Kleinstschrift mit Belegen.

### 2. Welche Fehler wir gemacht haben
- **`main` vs. `gh-pages` Drift:** `main` stand noch auf dem Heldenporträt (`eae5428`), während live schon Kampf-HUD, Nebel-Fix und Artefakt-Icons liefen; die 4 GB-79-PNGs fehlten auf `origin/main`, der Bild-Audit schlug auf sauberem `main` fehl.
- **Binäre PNG über den reinen Text-Connector:** Probe-Upload von `art-storm_banner.png` kam als UTF-8 beschädigt an (3.624 statt 2.476 B).
- **Ungeprüfte Screenshots an Max:** Ein Screenshot sah völlig anders aus als das freigegebene Konzeptbild; Max musste die Abweichung selbst feststellen.
- **Alter Fortschritt gemeldet:** Fortschritts-Updates und Dashboard zeigten wiederholt denselben alten Stand und dieselben 89 %.
- **Nebel des Krieges mit falschem Vorzeichen:** `drawFogOverlay` verschob mit `-ox/-oy` statt `+ox/+oy`; der unerkundete Nebel lief beim Schwenken über erkundeten Boden und sprang zurück (Flackern, von Max gemeldet).
- **Gemalte Kampfsprites geladen, aber nie gezeichnet:** `pike.png`, `bow.png`, `wolf.png`, `rider.png` liegen bereit, der Kampf zeichnet weiter die kleinen Spritesheet-Frames (`public/game/sheets/*.webp`).
- **Gegnerzug mitten in der Animation:** KI-Zug nach `950 ms` (`Kronmark.tsx:1226`), während die Nahkampfanimation bis ca. `1,35 s` läuft.
- **Heldenbewegung in Luftlinie + Kamera springt voraus:** `smoothPos` (`draw.ts:724`) läuft gerade zum Ziel und springt bei > 7 Feldern; `focus3dTile` (`Kronmark.tsx:1216`) setzt die Kamera sofort aufs Ziel.
- **Pfeiltasten bewegen den Helden bei offenem Fenster:** `modalOpen` wird nur für Enter geprüft (`Kronmark.tsx:1431-1447`), nicht für die Pfeiltasten (ab Zeile 1448).
- **Stille Speicherfehler:** `saveGame` verschluckt Schreibfehler (`/* ignore quota */`); der Spieler merkt nicht, dass nichts gespeichert wurde.
- **Kleinstschrift:** über 170 Stellen mit 8–11 px; gezählt am 2026-12-28 auf `2afb0da`: 238 Vorkommen von `text-[8px]` bis `text-[11px]` in `src/`.
- **Balancing-Schieflage:** Tag-1-Holz-Engpass (Wachturm statt Holzhof kostet eine Woche), Startkämpfe zu leicht (ein Blitz für 4 Mana löscht 4 von 5 Wölfen), Calder-Abstand kippt: sauberer Aufbau überrollt Calder an Tag 15 in 2 Runden, ein Startfehler verliert auf Seed 11 an Tag 8–10.
- **Globale CSS-Regel übersehen:** `.km-creator button { min-height }` streckte Farbkreise zu Ovalen (GB-80).
- **Animationen, Menüführung und Balancing zu lange nur kosmetisch behandelt**, bis Max sie deutlich als schlecht bewertete.

### 3. Was wir künftig strikt vermeiden
- Nie von einem `main` arbeiten, der nicht mit `origin/main` und dem Live-Stand abgeglichen ist; nach jedem Publish prüfen, dass `main` = live.
- Nie Binärdateien über den Text-Connector hochladen; Binärdaten nur als ASCII-Base64 verpacken oder über den freigegebenen Binärweg; Größe danach vergleichen.
- Nie einen Screenshot senden, der nicht selbst angesehen wurde und den geänderten Bildschirm sowie das freigegebene Zielbild zeigt.
- Nie alte Fortschrittszahlen wiederholen; jeder Bericht nennt den aktuell gemessenen Stand.
- Bei jedem Overlay-/Cache-Versatz Vorzeichen und Richtung gegen den Welt-Cache prüfen und mit Schwenktest absichern.
- Kein Asset als „eingebaut“ melden, das nur geladen, aber nicht gezeichnet wird; Live-Screenshot des Kampfs prüfen.
- Keine festen Timer, die kürzer sind als die laufende Animation; nächste Aktion erst nach Animationsende.
- Figuren nie in Luftlinie bewegen, wenn ein Pfad existiert; Kamera nie vor die Figur springen lassen.
- Keine Spieltaste ohne zentrale Prüfung auf offene Fenster und Eingabefelder.
- Speicherfehler nie still verschlucken.
- Keine Informationstexte unter 12 px (Menüs ≥ 14 px).
- Balancing nur mit Vorher/Nachher-Messung auf denselben Seeds ändern; keine Tag-1-Falle, kein Ausreißer-Zauber, kein 2-Runden-Überrollen.
- Globale CSS-Regeln vor UI-Änderungen prüfen (min-height, padding).
- Max' Kritik an Kernbereichen (Animation, Menü, Balancing) als Ursachenanalyse nach Playbook behandeln, nicht als Kosmetik.
- Nie den Memory-Loop überspringen (siehe Kopfhinweis).
