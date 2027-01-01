# Lernlog — Projekt Kronmark (`lessons-kronmark.md`)

> **Multi-Agenten-Gedächtnispflicht (seit 2026-12-28, Auftrag von Max, verbindlich für alle Kronmark-Agenten):** Grok Bot (Lead/Orchestrator/Game-Dev-Berater), `gdfhBot`, `Loki` und alle Kronmark-Spezialisten lesen vor jeder Aufgabe `STATE.md`, `lessons-kronmark.md`, `game-dev-playbook.md` und ihr eigenes Gedächtnis und verknüpfen frühere Erkenntnisse, Ursachen, Bewährtes und Fehler mit jeder Entscheidung. Nach jeder Aufgabe schreiben sie neue Ursachen, bewährte Muster, Fehler/Anti-Patterns und Prüf-Zahlen hierher, ins Playbook (bei Methoden), nach `STATE.md` und ins eigene Gedächtnis zurück. Grok Bot weist Lieferungen zurück, die den Memory-Loop übersprungen oder einen dokumentierten Fehler wiederholt haben. Details: `SYSTEMPROMPT-KRONMARK.md`, Abschnitt 7.

**Geltungsbereich:** Ergänzt die Arbeitsweise (Booster A). Bestehende Befehle, Qualitätsregeln (Determinismus, 100 % Parität `preview()===strike()`, `abilityPreview()===useUnitAbility()`, `spellPreview()===castSpell()`, 60 FPS, Tages-KI ≤ 5 ms, `kronmark-v2`-Kompatibilität, Leitbild, strikt SFW) und der Masterplan haben bei Widerspruch immer Vorrang.

## Tag-Index (Schnellabruf)
| Tag | Bereich | Einträge |
|---|---|---|
| `[ANIM]` | Animation, Game Feel, Kamera, Kampf-Timing | L-10, L-11, F-06, F-07, F-08, F-19, F-28, F-35 |
| `[UX]` | Menüs, Eingabe, Schrift, Texte, Bedienung | L-04, L-06, F-09, F-11, F-14, F-17 |
| `[BALANCE]` | Wirtschaft, Kampfbalance, KI-Stärke | F-12 |
| `[ENGINE]` | Spielregeln, Spielstand, Determinismus, Schnittstellen | L-03, L-14, F-10, F-16, F-18, F-26 |
| `[PERF]` | Bundle, Speicher, GPU, Budgets | L-01, L-04, F-27 |
| `[DEPLOY]` | Git, `main`/`gh-pages`, Publish, Assets, Connector | L-02, L-07, L-08, L-13, F-01, F-02, F-15, F-36 |
| `[QA]` | Tests, Live-Prüfung, Screenshots, Berichte, Arbeitsweise | L-05, L-06, L-09, L-12, F-03, F-04, F-05, F-13, F-14, F-25, F-29, F-30, F-31, F-32, L-15 |

**Eintragsformat (seit 2026-12-28):**
`ID · [TAG] · Symptom → Ursache → Regel · Status · Datum`
Status: `aktiv` | `durch Test abgesichert` | `überholt`. Kennzeichnung: **L** = bewährt (hat funktioniert), **F** = Fehler (künftig vermeiden), **A** = Alt-Eintrag.

**Wissens-Hygiene:** Jeder Eintrag trägt Datum und Status. Wird Code oder Architektur geändert, wird der betroffene Eintrag aktualisiert oder auf `überholt` gesetzt, damit das Gedächtnis nie der Realität widerspricht.
**Fehler-zu-Test-Regel:** Jeder P0-Fehler und jeder wiederholte Fehler wird zusätzlich als automatischer Check in `scripts/verify-kronmark.mts` oder `budgets.json` abgesichert und dann hier als `durch Test abgesichert` markiert.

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
- Memory-Loop überspringen oder einen dokumentierten Fehler wiederholen

---

## 1. Was nachweislich funktioniert hat

- **L-01 · [PERF] ·** Gzip-Budget knapp (97 %) → Anzeige-, Lore- und Klassentexte lagen unkomprimiert im Bundle → `scripts/text-extract-plugin.mjs` lagert sie gzip-komprimiert aus: rund 25 KB Gzip frei (492.762 B → 469.244 B), Limit unverändert 495.000 B · Status: aktiv · 2026-12-28
- **L-02 · [DEPLOY] ·** Paketdateien kamen beschädigt an → der GitHub-Connector überträgt nur Text → `voice-pack.json` und `km-texts.bin` als reines ASCII-Base64 ausliefern · Status: aktiv · 2026-12-28
- **L-03 · [ENGINE] ·** Balancing und Regeln müssen reproduzierbar bleiben → Zufall und Einzelmessungen verschleiern Ursachen → deterministische Seed-Proben (3/11/27/42/77) plus Regressionstest, der ohne Fix nachweislich fehlschlägt (GB-78: ohne Fix 501/1, mit Fix 502/502; GB-81: ohne Fix 504/1, mit Fix 505/505) · Status: durch Test abgesichert · 2026-12-28
- **L-04 · [UX] ·** Blockfigur statt Held im Editor/Heldenbogen/HUD → Platzhalter-Grafik → gemaltes Heldenporträt im Goldmedaillon (GB-76, `9358b64`), reagiert auf Rüstungs-, Umhangfarbe und 4 Helme ohne neue Asset-Dateien · Status: aktiv · 2026-12-28
- **L-05 · [QA] ·** Fehler wurden nur vermutet → Ursache nicht belegt → Ursache immer mit Datei + Zeile beweisen (GB-78: falsches Vorzeichen in `drawFogOverlay`), dann gezielt fixen · Status: aktiv · 2026-12-28
- **L-06 · [QA] ·** Abweichungen fielen erst Max auf → Screenshots nicht selbst geprüft → Live-Prüfung mit Playwright bei `1920×1080` und `1366×768`, jeden Screenshot selbst ansehen (GB-80: Farbkreise 19×19 px rund) · Status: aktiv · 2026-12-28
- **L-07 · [DEPLOY] ·** Arbeit setzte auf veraltetem Stand auf → `main` und `gh-pages` liefen auseinander → vor jeder Arbeit `origin/main` holen und nach jedem Publish `main` = live abgleichen (GB-80 Sync `a16e160`) · Status: aktiv · 2026-12-28
- **L-08 · [DEPLOY] ·** 404 bei Händler-Artefakten → 4 PNG-Icons fehlten, Binär-Upload nicht möglich → Inline-SVG im gleichen Medaillon-Stil (GB-79), 0 Bild-404 · Status: durch Test abgesichert (GB79 Bild-Audit) · 2026-12-28
- **L-09 · [QA] ·** Laien-Blinde-Flecken blieben unentdeckt → keine eigene Prüfrolle → Game-Dev-Berater / Blinde-Flecken-Check mit Belegen (GB-81: stille Speicherfehler, Pfeiltasten bei offenem Fenster, 23,5-MB-Welt-Cache, Kleinstschrift) · Status: aktiv · 2026-12-28
- **L-10 · [ANIM] ·** Animationen wirkten schlecht → keine Studio-Methode als Maßstab → Playbook-Säule 1: Pfad-Folgen + Kamera mit Totzone, Anticipation + Hit-Stop + Rückstoß, Animations-Queue (`game-dev-playbook.md`) · Status: durch Test abgesichert (GB83 A1–A5) · 2026-12-28

- **L-11 · [ANIM] ·** Wegpunkte im Spielzustand wuerden `kronmark-v2` veraendern, und `movePreview()` ruft `tryMove()` auf einer Kopie auf → Anzeige-Pfad deshalb nur im Reducer nach einem echten Zug merken (`heroWalk.ts`), nie in der Engine · Status: durch Test abgesichert (GB83 A1) · 2026-12-28
- **L-12 · [QA] ·** GB69 zaehlt `clampCameraToMap(camRef.current` exakt 3-mal → ein zusaetzlicher Clamp in der Kamerafolge liess GB69 fehlschlagen → bestehende Quelltext-Zusicherungen vor dem Commit mitlaufen lassen · Status: aktiv · 2026-12-28

## 2. Welche Fehler wir gemacht haben

- **F-01 · [DEPLOY] ·** Bild-Audit schlug auf sauberem `main` fehl, `main` zeigte alten Stand → `main` stand auf dem Heldenporträt (`eae5428`), während live Kampf-HUD, Nebel-Fix und Artefakt-Icons liefen; 4 GB-79-PNGs fehlten auf `origin/main` → vor Arbeit und nach Publish `main` = `origin/main` = live prüfen · Status: aktiv (in GB-80/GB-81 behoben, Sync-Check noch nicht automatisiert) · 2026-12-28
- **F-02 · [DEPLOY] ·** PNG unbrauchbar → `art-storm_banner.png` über den Text-Connector hochgeladen, als UTF-8 beschädigt (3.624 statt 2.476 B) → nie Binärdateien über den Text-Connector; ASCII-Base64 oder freigegebener Binärweg, Größe danach vergleichen · Status: aktiv · 2026-12-28
- **F-03 · [QA] ·** Screenshot sah völlig anders aus als das freigegebene Konzeptbild → Screenshot vor dem Senden nicht angesehen → jeden Screenshot selbst prüfen: zeigt er den geänderten Bildschirm und das freigegebene Zielbild? · Status: aktiv · 2026-12-28
- **F-04 · [QA] ·** Fortschritt und Dashboard zeigten wiederholt denselben alten Stand und dieselben 89 % → alter Bericht wiederverwendet → jeder Bericht nennt den aktuell gemessenen Stand mit Commit und Zahlen · Status: aktiv · 2026-12-28
- **F-05 · [QA] ·** Unit-Tests grün, aber Live-Playtest zeigte UX-Blocker (Start-Modal, Solo-Toggle, Sidebar-Scroll) → nur Tests statt Klick-Playtest → nach Publish live durchklicken (Erststart, Karte, Kampf, Stadt) · Status: aktiv · 2026-12-20
- **F-06 · [ANIM] ·** Unerkundeter Nebel flackerte über erkundetem Boden (von Max gemeldet) → `drawFogOverlay` verschob mit `-ox/-oy` statt `+ox/+oy`, gegenläufig zum Welt-Cache → Overlay-Versatz immer mit derselben Richtung wie der Welt-Cache, Schwenktest · Status: durch Test abgesichert (GB78 P0 Nebel des Krieges) · 2026-12-28
- **F-07 · [ANIM] ·** Kampf zeigt kleine Spritesheet-Figuren statt gemalter Einheiten → `pike.png`, `bow.png`, `wolf.png`, `rider.png` werden geladen, aber nie gezeichnet; gezeichnet werden `public/game/sheets/*.webp` → ein Asset gilt erst als eingebaut, wenn der Live-Screenshot es zeigt · Status: durch Test abgesichert (GB83 A3) · 2026-12-28
- **F-08 · [ANIM] ·** Gegnerzug startet mitten in der Angriffsanimation; Held läuft Luftlinie, Kamera springt voraus → KI-Timer `950 ms` (`Kronmark.tsx:1226`) kürzer als Nahkampf bis ca. `1,35 s`; `smoothPos` (`draw.ts:724`) läuft gerade zum Ziel und springt bei > 7 Feldern; `focus3dTile` (`Kronmark.tsx:1216`) setzt die Kamera sofort aufs Ziel → nächste Aktion erst nach Animationsende; Figur folgt dem Pfad; Kamera folgt geglättet · Status: durch Test abgesichert (GB83 A1, A2, A5) · 2026-12-28
- **F-09 · [UX] ·** Pfeiltasten bewegen den Helden bei offenem Fenster; Tab wechselt Held/Stadt statt Fokus → `modalOpen` nur für Enter geprüft (`Kronmark.tsx:1431-1447`), nicht für Pfeiltasten (ab 1448) → zentrale Eingabe-Kontextprüfung für alle Spieltasten (`src/game/inputContext.ts`) · Status: durch Test abgesichert (B1/B2, Browser-Test `scripts/qa-input-context.mts`) · 2026-12-30
- **F-10 · [ENGINE] ·** Spielstand kann unbemerkt verloren gehen → `saveGame` verschluckt Schreibfehler (`/* ignore quota */`) → Speicherfehler sichtbar melden · Status: durch Test abgesichert (GB-86 B3, lokal; Live-Publish offen) · 2026-12-28
- **F-11 · [UX] ·** Texte schwer lesbar → über 170 Stellen mit 8–11 px (gezählt 2026-12-28 auf `2afb0da`: 238 Vorkommen `text-[8px]`–`text-[11px]` in `src/`) → Informationstexte ≥ 12 px, Menüs ≥ 14 px · Status: aktiv (Paket B4 offen) · 2026-12-28
- **F-12 · [BALANCE] ·** Balancing wirkt unfair (Max: „absoluter Bullshit“) → Tag-1-Holz-Engpass (Wachturm statt Holzhof kostet eine Woche); Startkämpfe zu leicht (Blitz für 4 Mana löscht 4 von 5 Wölfen); Calder kippt: guter Aufbau überrollt ihn an Tag 15 in 2 Runden, Startfehler verliert auf Seed 11 an Tag 8–10 → Balancing nur mit Vorher/Nachher-Messung auf denselben Seeds; keine Tag-1-Falle, kein Ausreißer-Zauber, kein 2-Runden-Überrollen · Status: aktiv (Paket C offen) · 2026-12-28
- **F-13 · [QA] ·** 16 Farbkreise im Charaktereditor zu Ovalen gestreckt → globale Regel `.km-creator button { min-height }` übersehen → globale CSS-Regeln vor UI-Änderungen prüfen · Status: durch Test abgesichert (GB80 Charaktereditor-Farbkreise) · 2026-12-28
- **F-14 · [QA] ·** Max bewertete Animationen, Menüführung und Balancing deutlich als schlecht → Kernbereiche zu lange nur kosmetisch behandelt → Kritik an Kernbereichen als Ursachenanalyse nach Playbook behandeln, Pakete A → B → C · Status: aktiv · 2026-12-28

- **F-15 · [DEPLOY] ·** GB79-Bild-Audit war auf sauberem `origin/main` `9e8a4d8` rot (504 bestanden, 1 fehlgeschlagen) → die 4 Artefakt-PNGs aus GB-81 `5fd7741` sind nicht auf `main` gelandet → vor Paketarbeit Baseline-Gates auf `origin/main` messen; fehlende Binaerdateien nicht ueber den Text-Connector hochladen · Status: aktiv · 2026-12-28
- **F-16 · [ENGINE] ·** "Spielstand laden"/"Fortsetzen" sprangen zum Tagesbeginn zurueck und holten nach "Neu beginnen" die alte Partie → `loadBestSaveWithNotice` (`Kronmark.tsx:632`) rief `loadBestAutosave` (`engine.ts:12391`), das die nur beim Tagesende geschriebene automatische Sicherung vor dem aktuellen `kronmark-v2`-Stand bevorzugte → Ladewege fuer "neuester Stand" ueber Zeitstempel vergleichen (`loadNewestSave`, Nebenschluessel `kronmark-v2-saved-at`, Save-Format unveraendert); die ausdrueckliche Autosave-Auswahl (`loadBestAutosave`) unveraendert lassen, weil "Automatische Sicherung laden" und `getAutosaveMeta` sie nutzen · Status: durch Test abgesichert (GB-86 B1/B2, lokal) · 2026-12-28
- **F-17 · [UX] ·** "×" loeschte einen Speicherplatz sofort → kein Rueckfrage-Schritt (`Kronmark.tsx:2417`) → zerstoerende Speicheraktionen nur mit zweistufiger Rueckfrage im Spielstil ("Wirklich löschen? Ja / Abbrechen") · Status: durch Test abgesichert (GB-86 B4, lokal) · 2026-12-28
- **L-13 · [DEPLOY] ·** `public/game/km-texts.bin` unterscheidet sich je nach Build: `npm run build` und `vite build --config vite.pages.config.ts` erzeugen verschiedene Reihenfolgen der Texttabelle → fuer gh-pages immer die Pages-Build-Fassung ausliefern und Hashes der Pages-Chunks vor dem Upload nicht durch erneutes Bauen veraendern · Status: aktiv · 2026-12-28

- **F-18 · [ENGINE] ·** Keystone-Texte (`breaker_doctrine`, `iron_phalanx`, `kill_zone`) versprachen unverdrahtete Zweiteffekte → Content-Texte wurden ohne Engine-Wahrheitstest gepflegt → jeder Talent-/Keystone-Text muss exakt der realen `engine.ts`-Ausführung entsprechen und per Wahrheitstest abgesichert sein · Status: durch Test abgesichert (GB88 C1–C4) · 2026-12-28
- **F-19 · [ANIM] ·** `closingCombat` nutzte feste Timeouts (u. a. 1050 ms bei `fastAnim`, 450 ms bei `reduced`) ohne `kronmark-combat-anim-settled` → 1-Hit-Kill-Todesanimationen konnten vorzeitig abgeschnitten werden → Kampfende immer an `COMBAT_ANIM_SETTLED_EVENT` + `combatAnimating()` mit Mindest-Haltezeit und Sicherheits-Fallback koppeln · Status: durch Test abgesichert (GB88 Kill-Shot) · 2026-12-28
- **F-21 · [UX] ·** Neues Fenster lässt Tasten auf die Karte durch → Fensterliste wurde von Hand gepflegt, Händler und Kampfauswertung fehlten → jedes Fenster trägt `role="dialog"` und `aria-modal="true"`, die Eingabeprüfung erkennt es dann selbst · Status: durch Test abgesichert (B2) · 2026-12-30
- **F-22 · [QA] ·** Harmlose Umbenennung einer Variable machte GB71 rot → Test sucht Text im Quellcode statt Verhalten zu prüfen → Bedienung künftig im Browser testen, Quelltext-Suche nur für reine Verdrahtung · Status: aktiv · 2026-12-30
- **F-23 · [QA] ·** Prüfung auf abgeschnittene Texte meldete fälschlich „alles gut“ → 1 px Toleranz verdeckte genau den Fehler → jede neue Prüfung erst gegen einen absichtlich eingebauten Fehler laufen lassen · Status: aktiv · 2026-12-30
- **F-24 · [UX] ·** Umschalt+Pfeil und Umschalt zuerst losgelassen: Held marschierte ungewollt → Tastenwiederholung ohne Umschalt zählte als neuer Befehl → Taste gehört bis zum neuen Druck der Aktion, mit der sie begann; Tests für Tastenkombinationen immer auch in umgekehrter Loslass-Reihenfolge · Status: behoben · 2026-12-30
- **F-30 · [QA] ·** STATE.md meldete alle Prüfungen grün, auf main war das Gzip-Budget gerissen und 16 Tests rot → jede Prüfung war ein eigener Befehl, einzelne wurden ausgelassen → nur noch das Ergebnis von `npm run gate` berichten · Status: durch Test abgesichert (`scripts/gate.mjs`, GitHub-Prüfung) · 2026-12-30
- **F-31 · [QA] ·** Neuer Prüfer meldete 25-mal „Spielstand weicht ab“, davon waren die meisten harmlos ergänzte Standardwerte → Vergleich der ganzen Datei statt der Bedeutung → bei Spielständen nur prüfen, ob ein vorhandener Wert verloren geht oder sich ändert · Status: aktiv · 2026-12-30
- **F-32 · [QA] ·** Der neue Prüfbefehl meldete Grün trotz neuer Fehler (59 Tests liefen nie, Altlasten nur als Summe gezählt) → Prüfer selbst nie gegen eingebaute Fehler getestet, erst der Auditor tat es → jede neue Prüfung mit einem absichtlich eingebauten Fehler abnehmen; Altlasten einzeln nennen, nie als Summe (siehe F-23) · Status: durch Test abgesichert (`team/bekannt.json`, `mindestTests`) · 2026-12-30

### Rückblick auf die Arbeitsweise des Grok-Teams (18.–29.12.2026)
- **F-25 · [QA] ·** Max nannte Animation, Menü und Balance schlecht, obwohl alle Prüfungen grün waren → 26 fast stündliche Engine-Commits (20.12. 13 Uhr bis 21.12. 23 Uhr) wählten, was leicht zu prüfen war, nicht was Spieler störte → jeder Lauf beginnt mit offener Kritik von Max oder einem Playtest-Befund und nennt, was man danach im Spiel sieht; ohne Befund kein Commit · Status: aktiv · 2026-12-30
- **F-26 · [ENGINE] ·** 20 Vorschau-Funktionen galten als fertig, das Spiel rief bis `9e9abe3` keine davon auf (`b151751`: 14 weiter ungenutzt, dazu 10 Module ohne Anschluss) → getestet wurde die Funktion, nicht ihre Verwendung → fertig heißt im Spiel erreichbar · Status: durch Test abgesichert (`scripts/check-process.mjs`) · 2026-12-30
- **F-27 · [PERF] ·** Gzip-Grenze am Tag ihrer Einführung von 329.479 auf 495.000 B angehoben (`e751548`), heute wieder ausgeschöpft → Grenze der Funktion angepasst statt umgekehrt → Anheben nur mit Entscheidung von Max in `decisions.md` · Status: durch Test abgesichert (`scripts/check-process.mjs`) · 2026-12-30
- **F-28 · [ANIM] ·** 3D-Kampf, 3D-Karte und 3D-Festung am 20.12. gebaut, am 21.12. durch gemalte 2,5D-Ansichten ersetzt (`fa10f22`) → Stilrichtung erst nach dem Umbau beurteilt → Richtungswechsel zuerst als ein Probebild zeigen, dann umbauen · Status: aktiv · 2026-12-30
- **F-29 · [QA] ·** Testplan mit 5 Spielerprofilen seit 20.12. fertig, `playtest-report.md` am 30.12. noch leer → Plan zählte als Ergebnis → ein Punkt ist erst mit gemessenem Ergebnis erledigt · Status: aktiv · 2026-12-30
- **L-15 · [QA] ·** Gut und beizubehalten: feste Seeds, Vorschau = Ergebnis, ein Test, der ohne die Änderung fehlschlägt, und Fehler als Symptom → Ursache → Regel. Diese Vorgaben machten die Fehlersuche ab 28.12. zügig und belegbar · Status: aktiv · 2026-12-30

## 3. Was wir künftig strikt vermeiden
- **[DEPLOY]** Nie von einem `main` arbeiten, der nicht mit `origin/main` und dem Live-Stand abgeglichen ist (F-01, L-07).
- **[DEPLOY]** Nie Binärdateien über den Text-Connector hochladen (F-02, L-02).
- **[QA]** Nie einen ungeprüften Screenshot senden (F-03, L-06); nie alte Fortschrittszahlen wiederholen (F-04); nie nur Unit-Tests statt Live-Klicktest (F-05).
- **[ANIM]** Nie Overlay-Versatz mit falschem Vorzeichen (F-06); nie ein nur geladenes Asset als eingebaut melden (F-07); keine Timer kürzer als die Animation, keine Luftlinie bei vorhandenem Pfad, keine vorauseilende Kamera (F-08).
- **[UX]** Keine Spieltaste ohne Prüfung auf offene Fenster und Eingabefelder (F-09); keine Informationstexte unter 12 px (F-11); globale CSS-Regeln nicht übersehen (F-13).
- **[ENGINE]** Speicherfehler nie still verschlucken (F-10).
- **[BALANCE]** Keine Balance-Änderung ohne Seed-Messung vorher/nachher (F-12).
- **[BALANCE]** Ein Schwierigkeitsgrad muss alle Gegner erfassen, nicht nur Calder: Lager und Nebelwehr waren auf jedem Grad gleich stark. Neue Gegnerwerte gehören in `DIFFICULTY_RULES` · Status: durch Test abgesichert · 2026-12-30
- **[UX]** Warnung vor einem nächtlichen Abzug fehlte Spieler 1 zu zweit → die Zugvorschau meldet nur beim Tageswechsel, den löst Spieler 2 aus → jede Vorschau in Solo, Koop und zu zweit je Spieler testen · Status: durch Test abgesichert · 2026-12-30
- **[QA]** Konfliktmarken landeten beim Einmischen im Prüfskript → `git add -A` nach nur einem gelösten Konflikt, die Ausgabe war gekürzt → vor dem Commit `git diff --name-only --diff-filter=U` lesen und jede Datei einzeln lösen · Status: aktiv · 2026-12-30
- **[QA]** Kernkritik nie als Kosmetik behandeln (F-14); nie den Memory-Loop überspringen.

---

## Alt-Einträge (2026-12-20, im neuen Format übernommen)
- **A-01 · [DEPLOY] ·** Uncommittete Änderungen blockieren Merges/Pulls → mehrere Bots greifen auf `/workspace/kronmark` zu → jeder Bot arbeitet in isoliertem Worktree (`/tmp/kronmark-*`) und rebased vor Push auf `origin/main` · Status: aktiv · 2026-12-20
- **A-02 · [DEPLOY] ·** Nutzer landet auf altem Stand → veralteter Link lake-kite-amber-vivid.grok.me → immer über `node scripts/publish-pages.mjs` deployen und nur https://mxneuberger-star.github.io/kronmark/ teilen · Status: aktiv · 2026-12-20
- **A-03 · [ENGINE] ·** UI/Audio-Integration verzögert → Schnittstellen-Missverständnisse bei neuen Mechaniken → Funktionssignaturen, Konstanten und Feldnamen vorab im Auftrag festlegen · Status: aktiv · 2026-12-20
- **A-04 · [PERF] ·** Unnötige Re-Renders → große Monolith-Komponente `Kronmark.tsx` → eigenständige Modals als `React.memo` auslagern · Status: aktiv · 2026-12-20
- **A-05 · [UX] ·** In-Game-Floating-Toolbar überlagert Setup-Buttons auf dem Titelbildschirm → kein Mode-Guard → HUD-Leisten strikt an `state.mode !== "title"` koppeln · Status: aktiv · 2026-12-20

## Spickzettel des Experten-Rats (5-Zeilen-Format)
*(Prinzip · Anwendung auf Kronmark · typischer Fehler · Prüfkriterium — Studio-Methoden stehen jetzt in `game-dev-playbook.md`.)*
- **F-20 · [RENDER] ·** Schwarzer diagonaler Nebelstreifen nach Heldenzug → Schleier-Ellipsen mit Alpha 0.42 in `drawSeamlessFogPass` ueberlappten sich, Deckkraft summierte sich, Boost machte erkundeten unsichtbaren Boden deckend schwarz; Offset `+ox/+oy` war korrekt → halbtransparente Ueberlagerungen nie mit Alpha < 1 in dieselbe Maske zeichnen, sondern separat deckend aufbauen und einmal mit Ziel-Alpha auflegen · Status: durch Test abgesichert (GB91 Fog-Overlay) · 2026-12-28
- **F-35 · [ANIM] ·** Schaden stand vor dem Pfeileinschlag am Ziel und erschien danach noch einmal → Oberfläche und Arena zeichneten dieselbe Zahl unabhängig voneinander → was zu einem Treffer gehört (Zahl, Lebenspunkte, Klang, Beben), hängt an `onImpact` aus `combat25d.ts`, nie am Klick oder an einem eigenen Zeitgeber · Status: durch Test abgesichert · 2026-12-30
- **F-36 · [DEPLOY] ·** Neue Kartenfigur blieb unsichtbar, der alte Ersatz wurde gezeichnet → `sheet()` in `draw.ts` liest `.webp` nur aus `overworld-sprites.json` → einzelne Figuren nach `public/game/figuren/` legen · Status: aktiv · 2026-12-30
- **F-50 · [QA] ·** Bildrate „beim Verschieben“ war zweimal falsch → ein Pfeil allein bewegt den Helden, die Karte schiebt nur Umschalt+Pfeil oder A/S; das Skript zählte Bilder, ohne zu prüfen, ob sich etwas bewegt → jede Messung weist ihre Voraussetzung selbst nach (zurückgelegte Strecke), `scripts/measure-map-fps.mts` · Status: aktiv · 2026-12-30
- **F-51 · [QA] ·** Bildvergleich der verschobenen Karte blieb trotz 4 Pixel Versatz grün → unterwegs nachgeladene Bilder malen den ganzen Grund neu und verdecken den Fehler → neue Prüfung immer einmal mit absichtlichem Fehler laufen lassen, Gegend vorher laden · Status: durch Test abgesichert (qa-overworld 3g) · 2026-12-30
- **F-52 · [QA] ·** Vier Tester meldeten „nichts Blockierendes“, Max fand beim ersten Spielen Ruckeln, unklare Orte und zu kurze Kämpfe → die Aufträge fragten nach Fehlern, nicht nach dem Spielgefühl, und Ruckeln galt als „nur Software-Grafik“ → Pflichtfragen in den Testerrollen; Ruckeln immer melden, auf echtem Gerät bestätigen lassen · Status: aktiv · 2026-12-30
- **F-21 · [UX] ·** Überfallwarnung für den Spieler unsichtbar → `g.note` wird auf der Karte nirgends angezeigt, die Chronik liegt im Menü → was der Spieler vor dem Zugende wissen muss, bekommt ein eigenes Element auf der Karte und eine Browser-Prüfung; zu zweit nie in die gemeinsame Chronik (`sharedLog`) · Status: durch Test abgesichert · 2026-12-30
- **F-37 · [BALANCE] ·** Zwei Märkte mit getrennten Preislisten (`MARKET` und `MARKET_BASE_PRICE`) ergaben eine Geldmaschine; die alte Prüfung sah nur Kauf und Verkauf am selben Markt → jede Ware hat genau einen Ankaufspreis (`getMarketQuotes`), und jede neue Kauf- oder Tauschquelle kommt in `scripts/pruefungen/markt.mts`, das alle Wege über alle Kurse und Depots durchrechnet. Die Bot-Spieler verkaufen nie, der Messlauf sieht so etwas also nicht · Status: durch Test abgesichert · 2026-12-30
- **F-54 · [ANIM] ·** Bewegung wirkte hölzern und stockte, obwohl die Bildrate beim Schieben gut war → gleich teure Wege liefen im rechten Winkel, der Reiter war ein starres Bild, und jeder Schritt malte den ganzen Kartengrund neu → Bewegung als Bildfolge ansehen, dazu die ersten zehn Bilder nach dem Klick messen; der Grund wird nur bei echter Änderung gemalt (`groundChange` in `draw.ts`) · Status: durch Test abgesichert (`karte.mts`, `qa-overworld` 3i)
- **F-55 · [ANIM] ·** Vergleichsvideo ging mit einem Reiter an Max, der in jedem zweiten Bild auf ein Drittel der Breite gequetscht war → nur einzelne, weit auseinanderliegende Bilder angesehen, und die Prüfung ersetzte genau diese Funktion durch einen Platzhalter → jede Bewegung vor dem Zeigen in allen Richtungen und im Stand in aufeinanderfolgenden Bildern ansehen; Seitenansichten nie durch Stauchen wenden · Status: durch Test abgesichert (`karte.mts`)
- **F-56 · [ANIM] ·** „Alle Einheiten schweben“ (Max) → die Schattenmitte lag unter der untersten Bildzeile, also vor den Füßen, und angewinkelte Beine sind kürzer als gestreckte → Schatten zwischen vordere und hintere Füße legen, je Fuß ein eigener Abdruck, Figur je Bild bis zum Boden absenken; Füße dreifach vergrößert ansehen · Status: Reiter durch Test abgesichert (`karte.mts`), Figuren nur angesehen
- **F-57 · [GRAFIK] ·** Beim selbst gestalteten Helden lagen farbige Rechtecke über Hals und Pferd → die Flächen stammten von einer älteren Figur und wurden beim Bildwechsel nie angepasst, alle Aufnahmen zeigten nur den Standardhelden → Aussehen im gemalten Bild umfärben, Aufnahmen immer auch mit gewähltem Aussehen machen · Status: abgesichert (`karte.mts`)
- **F-60 · [ANIM] ·** Alle Einheiten schwebten im Kampf → je Bild galt nur der tiefste Bildpunkt, auf 64 Punkte gerundet, als Fußpunkt; gemalte Füße stehen aber schräg im Raum, der hintere bis zu 11 % höher (Wolf), und beim Gehen hob sich das ganze Bild → Fußpunkte je Figur in `src/game/stance.ts`, Schatten unter jeder Sohle, Drehung immer um den Standfuß; neue Figuren dort eintragen · Status: durch Test abgesichert (`scripts/pruefungen/fuesse.mts`) · 2026-12-31
- **F-61 · [PERF] ·** Karte ruckelte auf Max’ PC trotz aktiver Grafikkarte (19 bis 46 Bilder je Sekunde, Aussetzer bis 210 ms) → der vorgemalte Kartengrund entsteht auf dem Prozessor: breite weiche Kanten (224 Striche, 534 ms) und 23 Rückholungen von der Grafikkarte (180 ms) in fünf langen Bildern; dazu wurde beim Scrollen und Zoomen mehr neu gemalt als nötig → breite weiche Kanten einmal klein vormalen (`softLayer` in `worldArt.ts`), Bilder, aus denen gelesen wird, mit `willReadFrequently` anlegen, vorhandenen Grund verschieben und nur freie Ränder malen (`stepStaticJob`), beim Zoomen das alte Bild gestreckt zeigen. Die Cloud hat keine Grafikkarte: Ursachen auf dem echten Gerät per Trace suchen, in der Cloud nur vorher/nachher vergleichen · Status: durch Test abgesichert (`qa-overworld` 3k, `karte.mts`), auf Max’ PC ungeprüft · 2027-01-02
