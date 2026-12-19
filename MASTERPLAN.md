# Projekt Kronmark – Großer Ausbau- & Verbesserungs-Masterplan

Lebendiger Arbeitsplan für alle drei Bots (**Grok Bot** = Engine/Mechaniken/Performance, **gdfhBot** = UI/Menüführung/Grafik/Animation/Sound, **Loki** = Gate/Verifikation/Fortschrittsseite) sowie die automatischen Routinen. Jeder abgehakte Punkt ist auf `origin/main` mit `tsc`, Gate und `vite build` grün verifiziert.

---

## 1. Weltkarte, 50×-Größe (`256×256`) & Performance
- [x] Kartengrößen `36×36`, `60×60`, `84×84`, `96×96`, `160×160`, `256×256` (65.536 Felder)
- [x] RLE-Gelände & Hex-Nebel-Kompression für Spielstände (`256×256` ~78 KB, rückwärtskompatibel)
- [x] `Int32Array`-`lordField()` + flache Integer-BFS in `spread()`/`reachable()` (`Ø 0,14 ms/Aufruf` auf `256×256`)
- [x] Offscreen-Minimap-Cache, `WeakMap`-Entity-Index, Zoom `0.35×`–`1.75×`, Zoom-Culling `< 55 %`
- [x] **Pass 6a:** Naturwunder / Wahrzeichen (`kind: "wonder"`, gespiegelt ab `60×60`, zentraler Weltenbaum ab `160×160`) mit 2-Weg-Entscheidung (Dauerbonus +1 Ang/+1 Vert + Sicht 14 oder Schatz)
- [ ] **Pass 6b:** Biom-Zonen & Straßennetze auf `160×160`/`256×256` (Küsten, Gebirgspässe, benannte Regionen)
- [ ] **Pass 7:** Offscreen-Terrain-Chunk-Cache (`draw.ts`) für konstante 60 FPS beim freien Scrollen auf `256×256`

## 2. Kampf, Taktik, Moral & Magie (Divinity & Total War)
- [x] Strikte `preview() === strike()`-Parität, sichtbare Zugleiste (`turnQueue`), Warten-Taktik & KI
- [x] Deterministische Moral (Fraktionsmix, `Eilmarsch` −1, `Provinz-Kontrolle` +1, `Banner der Krone` +1)
- [x] 6 Zauber: `Eile`, `Langsam`, `Blitz`, `Segen`, `Schutzschild (ward)`, `Rüstungsbruch (shatter)`
- [x] Divinity-Synergien: `Blitz` +25 % gegen `bloß`, `Segen` löst `Langsam`, `Rüstungsbruch` löst Schild/Deckung & setzt `bloß`
- [x] Kampf-Gelände-Modifikatoren (Wald, Straße, Sand) & Schnellkampf
- [x] **Pass 6a:** Total-War-Veteranenränge (`vet` 0–3, `+10 %` Schaden je Rang in `blow()`, 100 % `preview() === strike()`, Aufstieg durch gewonnene Kämpfe & `drillStack()` in eigener Stadt)
- [ ] **Pass 6b:** Wasser-/Sand-Zauber-Synergie (`Blitz` am Wasser/Sand +15 % / Gelände-Effekt im Tooltip) & Flankierungs-Vorschau
- [ ] **Pass 7:** 1 echte Einheiten-Aufwertungsstufe je Kreatur in der Stadt (z. B. *Pikenier → Hellebardier*)

## 3. Reichsverwaltung, Wirtschaft & Langzeit-Strategie (Civilization)
- [x] 1 Stadtbau/Tag, `lordHold`-Minen-Sperre, Markt-Handel, Wochenereignisse
- [x] Kron-Erlasse (`Wegbau`, `Kriegssteuer`, `Musterung`, 1×/Woche)
- [x] Provinz-Kontrollbonus (`+150 Gold/Tag`, `+1 Moral`) & Entdecker-Meilensteine (`10/25/50/75 %`)
- [x] 3×3-Kronrat (`COUNCIL_TECHS`: Krieg / Reich / Arkana, Kristall- & Edelstein-Senke)
- [ ] **Pass 6b:** UI-Panel für 3×3-Kronrat, Veteranen-Drill & Naturwunder-Markierung (`Kronmark.tsx` / `draw.ts`)
- [ ] **Pass 7:** Stadt-Garnisonen & Ausbau-Stufen (Kaserne II, Zitadelle mit Wochenwuchs-Bonus)

## 4. Helden, Relikte, Quests & Chronik
- [x] Fertigkeiten, Beutel, Relikte inkl. `Runenring` (+1 Ang, +4 Max-Mana) & Runenschmiede
- [x] Marsch-Haltungen (`Normal`, `Eilmarsch`, `Lager`)
- [x] Schrein, Eremit/Wyrm-Quest, Lager, Aussichtsturm, Heilquelle, Chronik & Saat-Code
- [ ] **Pass 6b:** 2-Weg-Entscheidungsereignisse an Wahrzeichen/Ruinen mit dauerhaften Chronik-Einträgen
- [ ] **Pass 7:** Held-Spezialisierungen ab Stufe 4 (Taktiker, Erzmagier, Landesherr)

## 5. KI & Fürst Calder
- [x] Pfadkosten-KI (`lordField()` mit `Int32Array`), Minen-Besetzung (`lordHold`)
- [ ] **Pass 6b:** Fürst Calder reagiert auf Provinz-Kontrolle & greift unbewachte Randminen strategisch an
- [ ] **Pass 7:** Schwierigkeitsgrade (*Entspannt*, *Kronmark*, *Eisern*) mit klarer Transparenz im Hauptmenü

## 6. UI, Menüführung, Grafik, Animation & Sound
- [x] Permanentes Hauptmenü mit Reitern (*Partie & Slots*, *Ton & UI*, *Saat & Chronik*, *Steuerung*)
- [x] Vollbild, verschiebbare/skalierbare Menüs, Ertrags-Linse (`Y`), Zugleisten-Hover, Kamerasprünge
- [x] Sound-SFX, Treffer-/Zauber-Blitze, wehende Minen-Wimpel
- [ ] **Pass 6b:** Kronrat-Reiter im Hauptmenü/HUD, Veteranen-Abzeichen (`★`) auf Einheitenkarten, Wahrzeichen-Glow auf Karte
- [ ] **Pass 7:** Kompakte Kampf-Schadenszahlen, Audio-Atmosphäre (Wochenwechsel/Sieg-Fanfare), Tooltips für alle Modifikatoren

## 7. Spielstände, Qualitätssicherung & Gate
- [x] 3 Speicher-Slots + JSON-Export/Import + Alt-Save-Migration
- [x] Automatisiertes Gate (`scripts/verify-kronmark.mts`, aktuell **63/63 Checks PASS**)
- [ ] **Pass 6a/6b:** Gate-Ausbau auf **70+ Checks** (Kronrat, Rüstungsbruch, Naturwunder, Veteranen-Parität, `256×256`-Stresstest)
