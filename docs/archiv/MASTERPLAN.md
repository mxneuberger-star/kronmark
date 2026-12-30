# Projekt Kronmark – Verdoppelter Großer Ausbau-Masterplan (28 Säulen · 4× Komplexität)

Lebendiger Arbeitsplan für alle drei Bots (**Grok Bot** = Engine/Mechaniken/KI/Performance, **gdfhBot** = UI/Menüführung/Grafik/Animation, **Loki** = Sound/Gate/Verifikation/Live-Board) sowie alle automatischen Routinen. Jeder abgehakte Punkt ist auf `origin/main` mit `tsc`, Gate (**74+ Checks**) und `vite build` grün verifiziert und über `node scripts/publish-pages.mjs` live auf **[mxneuberger-star.github.io/kronmark](https://mxneuberger-star.github.io/kronmark/)**.

---

## 1. Weltkarte, 50×-Größe (`256×256`), Biome & Performance
- [x] Kartengrößen `36×36` bis `256×256` (65.536 Felder), RLE/Hex-Kompakt-Saves (~78 KB)
- [x] `Int32Array`-`lordField()`, flache Integer-BFS (`Ø 0,14 ms`), Zoom `0.35×`–`1.75×`, Zoom-Culling
- [x] **Pass 6a/6b:** Gespiegelte Naturwunder + zentraler *Weltenbaum* & benannte Grimdark-Regionen (`regionAt`: *Kronherz*, *Scharlachküste*, *Aschegrat*, *Knochenöde*, *Krähenforst*, *Dunkelwald*, *Blutmark*, *Eisenmark*)
- [ ] **Pass 8:** Offscreen-Terrain-Chunk-Cache (`draw.ts`) für konstante 60 FPS auf `256×256`
- [ ] **Pass 9:** Flüsse mit Brücken-Engpässen, Ruinen-Ketten & strategische Gebirgspässe mit Zoll-Türmen

## 2. Kampf, Taktik, Moral & Statuseffekte (Divinity & Total War)
- [x] Strikte `preview() === strike()`-Parität, Zugleiste (`turnQueue`), Warten, deterministische Moral
- [x] 6 Zauber (`Eile`, `Langsam`, `Blitz`, `Segen`, `Schutzschild`, `Rüstungsbruch`), `spellPreview()`, Wasser/Sand-Blitz-Synergie (`+15 %`) & `bloß`-Kombo (`+25 %`)
- [x] Total-War-Veteranenränge (`vet` 0–3, `+10 %`/Rang) & Elite-Aufwertungen (`upgradeStack`, +2 Ang/+2 Vert/+20 % LP)
- [ ] **Pass 8:** Boden-Elemente & Statuseffekte im Kampf (*Blutend*, *Brennend*, *Verkrüppelt*, *Gesegnet*) mit voller `preview() === strike()`-Parität
- [ ] **Pass 9:** Flankierungs- & Höhenvorteil-Mechanik sowie Belagerungs-Türme/Mauern im Stadtkampf

## 3. Reichsverwaltung, Wirtschaft, Garnisonen & Kronrat (Civilization)
- [x] 1 Stadtbau/Tag, `lordHold`-Minen-Sperre, Markt-Handel, Wochenereignisse (inkl. *Woche des Blutmondes*)
- [x] Kron-Erlasse (`Wegbau`, `Kriegssteuer`, `Musterung`), Provinz-Kontrolle (`+150 Gold/Tag`, `+1 Moral`), Entdecker-Meilensteine (`10/25/50/75 %`)
- [x] 3×3-Kronrat (`COUNCIL_TECHS`: Krieg / Reich / Arkana)
- [x] **Pass 7b:** Stadt-Garnisonen (`town.garrison`, `transferGarrison`) zur Festungsverteidigung & Armee-Lagerung
- [ ] **Pass 8:** 2. Ausbaustufe der Kerngebäude (Kaserne II, Zitadelle II, Arkane Bibliothek) + Karawanen-Handelsrouten
- [ ] **Pass 9:** Reichs-Stabilität, Kriegsmüdigkeit & Steuersatz-Regler (Niedrig / Normal / Blutzoll)

## 4. Helden, Spezialisierungen, Relikt-Sets & Quests
- [x] Fertigkeiten, Beutel, Relikte inkl. *Runenring*, Marsch-Haltungen (`Normal`, `Eilmarsch`, `Lager`), Schrein/Eremit/Wyrm/Turm/Heilquelle
- [x] **Pass 7b:** Helden-Spezialisierungen ab Stufe 3 (`chooseHeroSpec`: *Feldherr*, *Erzmagier*, *Blutvogt*) & Relikt-Set-Boni (`relicSetBonus`: *Blutbund* 2/3, *Kronherrschaft* 3/3)
- [ ] **Pass 8:** Mehrstufige Quest-Ketten mit 2-Weg-Dilemmata & dauerhaften Fraktions-Konsequenzen in der Chronik
- [ ] **Pass 9:** Zweiter rekrutierbarer Neben-Held (Späher/Kriegsherr) mit eigenem Marschbudget

## 5. KI, Fürst Calder & Diplomatie
- [x] Pfadkosten-KI (`lordField`), Minen-Besetzung, strategischer Provinz-Kontroll-Raid & Schwierigkeitsgrade (*Entspannt*, *Kronmark*, *Eisern*)
- [ ] **Pass 8:** Diplomatie-Optionen mit Fürst Calder (Tribut zahlen für 5 Tage Waffenstillstand, Kopfgeld auf Gegner aussetzen, Bündnisbruch)
- [ ] **Pass 9:** KI-Persönlichkeiten (Eroberer, Plünderer, Belagerer) & dynamische Neutral-Überfälle bei Blutmond

## 6. Wetter, Jahreszeiten & Dynamische Welt-Ereignisse
- [x] 7 Wochenereignisse inkl. *Woche des Blutmondes* (`+15 %` Schaden, `−1` Moral, pulsierender Karten-Effekt)
- [ ] **Pass 8:** Jahreszeiten-Zyklus (Frühling / Glut-Sommer / Nebel-Herbst / Blut-Winter) mit Einfluss auf Marschkosten, Erträge & Optik
- [ ] **Pass 9:** Weltkrisen ab Woche 4 (Seuchenzug, Dämonenriss, Belagerung der Königsstraße)

## 7. Belagerung, Festungskampf & Strategische Engpässe
- [ ] **Pass 8:** Stadtmauern & Zitadellen-Tor mit defensivem Burg-Bonus + Garnisons-Verteidigung beim Angriff auf eine Festung
- [ ] **Pass 9:** Belagerungswaffen (*Rammbock*, *Katapult*) baubar in der Runenschmiede

## 8. Grimdark-Ästhetik, Key-Art, Partikel & Atmosphäre
- [x] Obsidian/Blutrot/Gold-Palette, Schlachtfeld-Blutspuren (`scars`), Blutzoll (`bloodToll`), Fackellicht-Halo, Stadt-Feuerschalen, Glut-Partikel, volumetrische Lichtstrahlen, 3D-Terrain-Relief, Nebel, Minimap-Kompass
- [x] **Pass 7a:** Hochauflösende Grimdark-Key-Arts für Titelbildschirm (`title-bg.jpg`), Stadt-Panorama (`town-bg.jpg`) & Kampf-Arena (`combat-bg.jpg`)
- [ ] **Pass 8:** Animierte Wetter-Overlays (Regen/Aschefall/Schnee je nach Jahreszeit & Blutmond) & eigene Elite-Abzeichen für aufgewertete Einheiten
- [ ] **Pass 9:** Überarbeitete hochauflösende Einheiten-Porträts & Fraktions-Banner

## 9. UI, Menüführung & Komfort
- [x] Permanenter `☰ Hauptmenü`-Button (fixed `z-70` über allen Screens + `Esc`), Vollbild, 3 Speicher-Slots, Export/Import, Ertrags-Linse (`Y`), Kronrat (`C`), Kamerasprünge (`H`/`T`), verschiebbare Panels
- [ ] **Pass 8:** Stadt-UI für Einheiten-Aufwertungen (`upgradeStack`), Garnisons-Wechsel (`transferGarrison`), Helden-Spezialisierung & Relikt-Set-Anzeige
- [ ] **Pass 9:** Regions-Banner beim Karten-Hover (`regionAt`), Zauber-Vorschau-Tooltip (`spellPreview`) & Schwierigkeits-Auswahl im Titelbildschirm

## 10. Sound-Engine & Dynamische Klanglandschaft
- [x] 25-Layer-Grimdark-Sound-Engine (`sound.ts`) mit Rausch-Layer (`noiseBurst`) für Stahl, Blut, Amboss, Blutmond & Kronrat
- [ ] **Pass 8:** Dezente prozedurale Dark-Ambient-Drone (optional im Ton-Menü schaltbar) mit Blutmond-Verstimmung
- [ ] **Pass 9:** Eigene Fanfaren für Elite-Aufwertung, Spezialisierung, Provinz-Kontrolle & Belagerungssieg

## 11. Kampagnen-Chronik, Statistiken & Replay-Übersicht
- [x] Laufende Chronik, Blutzoll-Zähler, Saat-Code-Export/Import
- [ ] **Pass 8:** Detaillierter Sieges-/Niederlagen-Bericht mit Zeitachse (Goldverlauf, gefallene Einheiten, eroberte Minen, Kronrat-Fortschritt)
- [ ] **Pass 9:** Chronik-Export als Markdown/Text zum Teilen

## 12. Szenarien, Kartengenerator & Wiederspielwert
- [x] Seed-Code-System & 6 Kartengrößen bis `256×256`
- [ ] **Pass 8:** Vorgefertigte Szenario-Voreinstellungen (*Blutmond-Duell*, *Kontinentalkrieg 256×256*, *Belagerung von Kronherz*)
- [ ] **Pass 9:** Konfigurierbare Karten-Parameter (Wasseranteil, Gebirgsdichte, Minen-Reichtum, Neutral-Stärke)

## 13. Spielstände, Migration & Live-Auslieferung
- [x] 3 Speicher-Slots, JSON-Export/Import, Alt-Save-Migration, automatischer GitHub-Pages-Live-Deploy (`node scripts/publish-pages.mjs` → `mxneuberger-star.github.io/kronmark`)
- [ ] **Pass 8:** Auto-Save bei jedem Tageswechsel in eigenen Slot 0 (Wiederherstellung bei Browser-Neuladen)

## 14. Qualitätssicherung, Gate & Stresstests
- [x] Automatisiertes Gate (`scripts/verify-kronmark.mts`) bei **74/74 Checks PASS**
- [ ] **Pass 8:** Gate-Ausbau auf **100+ Checks** (Einheiten-Aufwertung, Wasser/Sand-Blitz, Regionen, Schwierigkeitsgrade, Helden-Spezialisierungen, Garnisonen, Relikt-Sets, 50-Tage-KI-Stresstest auf `256×256`)


---

## 15. Fraktionseinheiten-Überbäume (2-Weg-Evolution für alle 7 Einheiten)
- [x] **Pass 9a:** 14 vollwertige Elite-Pfade (`UNIT_BRANCHES`, `chooseUnitBranch`: *Bollwerk* vs. *Schnitter* für alle 7 Einheiten, z. B. *Phalanx-Bollwerk* / *Henker-Pike*, *Obsidian-Kataphrakt* / *Blutlanzer*, *Obsidian-Drache* / *Karmesin-Verheerer*) mit exakter `preview() === strike()`-Parität
- [ ] **Pass 10:** Fraktions-Synergien bei gemischten Pfaden (z. B. *Bollwerk + Belagerungs-Armbrust* = Verschanzungsbonus)

## 16. Detaillierte mehrstufige Karten-Events & Grimdark-Begegnungen
- [x] **Pass 9a:** 8 mehrstufige Karten-Events (`MAP_EVENTS`, `triggerMapEvent`, `resolveMapEvent`: *Blutaltar der Asche*, *Versunkener Reliquien-Karren*, *Deserteure der Eisenmark*, *Ketzer-Bibliothek*, *Seuchen-Karawane*, *Schmiede des Blutmondes*, *Späher der Schatten*, *Pakt des Aschefürsten*)
- [ ] **Pass 10:** Ortsgebundene Event-Ketten (Folge-Events nach 5–7 Tagen je nach getroffener Moral-/Tribut-Wahl)

## 17. Gebäude-Stufe II, Zitadellen-Ausbau & Belagerungs-Türme
- [x] **Pass 8b:** Belagerungs-Kampf (`kind: "siege"`) mit Festungsmauer-Verteidigung (+2 Vert, exakte Parität) & Garnisons-Persistenz
- [ ] **Pass 9b:** Kaserne II, Schießstand II, Zitadelle II, Arkane Bibliothek & Belagerungsturm-Spezialbonus

## 18. Reichs-Stabilität, Steuersatz & Karawanen-Handelsrouten
- [ ] **Pass 10:** Steuersatz (*Mild / Normal / Blutzoll*), Aufstandsrisiko bei zu hoher Kriegsmüdigkeit & automatische Gold-Karawanen zwischen eigenen Städten

## 19. Zweiter Neben-Held & geteilte Feldzugs-Fronten
- [ ] **Pass 11:** Rekrutierbarer Späher-/Kriegsherr-Nebenheld mit eigenem Marschbudget & Übergabe-Dialog zwischen verbündeten Heeren

## 20. KI-Persönlichkeiten & Dynamische Blutmond-Invasionen
- [ ] **Pass 11:** KI-Profile für Fürst Calder (*Eroberer*, *Plünderer*, *Belagerer*) + Blutmond-Plünderer-Wellen aus den Aschelanden

## 21. Elementar-Bodenfelder & Divinity-Kombos
- [x] **Pass 8a:** Wald-/Sand-Blitz entzündet *Brand* (2 Rd.) & Blutung/Brand ticken deterministisch am Rundenwechsel
- [ ] **Pass 12:** Öl-, Blut-, Frost- & Asche-Bodenflächen auf dem Schlachtfeld mit Kettenreaktionen (Blitz auf Wasser -> Schock, Brand auf Öl -> Explosion)

## 22. Flüsse, Brücken-Engpässe & Gebirgspässe
- [ ] **Pass 12:** Strategische Flussläufe mit zerstörbaren/besetzbaren Brücken und Zoll-Türmen an Gebirgspässen

## 23. Szenario-Presets & Kampagnen-Modi
- [ ] **Pass 13:** 4 fertige Szenarien (*Belagerung von Kronherz*, *Blutmond-Überleben*, *Aschesturm-Duell*, *Endlos-Eroberung 256×256*)

## 24. Fraktions-Chronik, Ruhmeshalle & Exportierbare Kriegsberichte
- [x] **Pass 8b:** Live-Kampagnen-Analyse (`campaignStats`) + Autosave-Slot 0 (`saveAutosave`/`loadAutosave`)
- [ ] **Pass 13:** Persistente Ruhmeshalle (Bestzeiten, höchster Blutzoll, schwerste Siege) & Markdown-Chronik-Export

## 25. Offscreen-Chunk-Cache & WebGL/Canvas-256×256-Turbolader
- [ ] **Pass 14:** 16×16-Offscreen-Terrain-Chunks in `draw.ts` für konstante 60 FPS selbst bei vollem Zoom-Out auf `256×256`

## 26. Dark-Ambient-Soundtrack & Dynamische Kampf-Musik
- [x] **Pass 8b:** 34 Grimdark-Layer-SFX (`sound.ts`, inkl. `upgrade`, `spec`, `garrison`, `setbonus`, `season`, `tribute`, `provoke`, `burn`, `bleed`)
- [ ] **Pass 14:** Prozeduraler Web-Audio-Dark-Ambient-Drone, der bei Kampf, Belagerung und Blutmond dynamisch eskaliert

## 27. Barrierefreiheit, Vollständige Tastatursteuerung & Kompakt-HUD
- [ ] **Pass 15:** Hotkeys für alle Kampf-/Stadt-/Diplomatie-Aktionen, Hochkontrast-Modus & skalierbares HUD

## 28. Automatisierte QA, Determinismus-Fuzzing & 150+-Gate
- [x] **Pass 9a:** **114/114 PASS** Verifikations-Gate (inkl. 256×256-Stresstest, Determinismus, Mehrfach-Stapel-Parität, 14 Einheiten-Pfade & 8 Karten-Events)
- [ ] **Pass 15:** Seed-Fuzzing über 50 zufällige Saaten & automatischer Regressions-Check auf jeder Routine

---

## 29. Fraktions-Vision — 6 Großfraktionen (Grober Entwurf von Max, 20.12.2026)
*(Noch kein Umsetzungsauftrag — dient als grobe Weltbau-, Lore- und Roadmap-Grundlage)*

1. **KI-übernommene Menschen (Borg-Verschmelzung):** Menschen, die von einer KI übernommen und körperlich/systemisch wie die Borg mit ihr verschmolzen sind und über dieses Kollektiv fungieren.
2. **Geflüchtete Menschen (Spirituelle Kraft × Technik):** Eine geflüchtete Fraktion der Menschheit, die spirituelle Kraft mit Technik verbindet und daraus eigene Einheiten, Energien und Basen entwickelt.
3. **Kalte technologische Alien-Art:** Eine fremdartige, kühle, hochtechnologische Spezies mit gnadenloser Präzision.
4. **Brutale Ork-artige Kriegsfraktion:** Eine archaische, rohe, unerbittliche Kriegs- und Plünderer-Horde.
5. **Dämonisch-unterweltliche Fraktion:** Mächte aus dem Abgrund und der Unterwelt (Dämonen, okkulte Verderbnis).
6. **Spirituell entkoppeltes Altvolk (Elfen-/Romulaner-artig):** Ein altes, hochzivilisiertes Volk, das den Bezug zur Spiritualität völlig verloren hat, **nicht** mit KI verschmolzen ist, sie aber kalkuliert als externe Adaption/Werkzeug nutzt, um mit den anderen mitzuhalten und die eigene Lücke auszugleichen.
- Story-Lore-Inspirationsquellen (Max, 2026-12-20): Herr der Ringe, Star Trek, Stargate, Anunnaki/Sumerer, heilige Schriften & Mythen, Verschwörungstheorien, Matrix — nur eigenständige Motiv-/Ton-Inspiration, siehe lore-bibel.md 5a.
