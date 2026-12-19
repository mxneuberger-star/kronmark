# Kronmark – Master-Ausbauplan (Alle Elemente)

Dieser Plan erfasst jedes einzelne Spiel-, Grafik-, Performance-, Menü- und Qualitätselement von **Kronmark** und wird laufend Schritt für Schritt abgearbeitet.

**Unveränderliche Grundregeln (Invarianten):**
- **Vorschau = Schlag (1:1-Parität):** Jede Änderung, die Vorschau und tatsächlichen Schlag trennt, ist falsch.
- **Kein Neubau:** Bestehende Spielbarkeit bleibt vollständig erhalten; Spielstände bleiben rückwärtskompatibel.
- **Gate nach jedem Abschnitt:** `npx tsc --noEmit` (Exit 0), `npx vite build` (Client + SSR + Nitro) und `npx tsx scripts/verify-kronmark.mts` (100 % PASS).

---

## 1. Weltkarte & 256×256-Performance (Engine + Renderer)
- [x] Kartengrößen `36×36`, `60×60`, `84×84`, `96×96`, `160×160`, `256×256` (65.536 Felder)
- [x] Integer-Pfadsuche (`spread`/`findPath`/`reachable`) unter 1 ms auf `256×256`
- [x] Kompakte Spielstände (RLE-Gelände + Hex-Nebel, `< 80 KB` auf `256×256`)
- [x] Offscreen-Minimap-Cache (`168×168`) & WeakMap-Entity-Index in `draw.ts`
- [x] Zoom-abhängiges Culling für Namensschilder, Ertrags-Badges & Deko-Sprigs unter 55 % Zoom
- [ ] **Nächster Schritt:** Chunk-Caching für statisches Gelände auf `256×256` (Terrain-Kacheln offscreen vorrendern für konstante 60 FPS bei 35 % Zoom)
- [ ] **Nächster Schritt:** Schnellreise-Wegpunkte / Regionen-Namen auf `160×160` & `256×256`

## 2. Grafik, Animationen & Atmosphäre (`draw.ts`)
- [x] Animiertes Wasser-Schimmern, schwebende Relikte, Truhen-Glow, atmende Monster/Fürst
- [x] Leuchtende Quellen-Aura (`Heilquelle`), Wachturm-Marker, aktiver Helden-Ring
- [x] Animierte wehende Banner-Wimpel auf besetzten Minen (Rot / Blau / Fürst)
- [x] Tages-/Wochen-Lichtstimmung (subtiler Lichtton je Wochentag)
- [ ] **Nächster Schritt:** Wetter-/Biom-Partikel (sanfter Wald-Pollen, Sand-Flimmern, Schneeflocken an Gipfeln, abschaltbar im UI-Menü)
- [ ] **Nächster Schritt:** Eigene Sprites/Icons für neue Wahrzeichen, Kronrat & Einheiten-Aufwertungen

## 3. Kamera, UI & Menüführung (`Kronmark.tsx`, `styles.css`)
- [x] Permanenter `Hauptmenü`-Knopf (`Esc`) mit Reitern (*Partie & Slots*, *Ton & UI*, *Saat & Chronik*, *Steuerung*)
- [x] Vollbild-Toggle, fließende Kamera-Interpolation, ziehbare Seitenleiste (`220–460 px`), Schrift- & Deckkraft-Regler
- [x] Zoom von 35 % bis 175 % inkl. `100 %`-Reset, Ein-Klick-Sprung zu **Held** (`Pos1`) & **Stadt** (`T`, inkl. `Bau!`-Hinweis)
- [x] Tastenkürzel (`Esc`, `Y`, `Pos1`, `T`, `M`, `Enter`, `+`/`-`/`0`, Pfeiltasten)
- [ ] **Nächster Schritt:** Kompakte Minimap-Legende & Filter (Minen / Städte / Wahrzeichen / Gefahren hervorheben)
- [ ] **Nächster Schritt:** Zug-Zusammenfassung beim Tageswechsel (Einnahmen, Bau-Status, Wochenereignis, Erlass auf einen Blick)

## 4. Kampf, Taktik & Feedback (`engine.ts`, `Kronmark.tsx`)
- [x] Exakte `Vorschau = Schlag`-Parität inkl. Erstschlag, Gegenschlag, Glück, Segen, Schutzschild & Gelände
- [x] Sichtbare Zugleiste (`turnQueue`) + Divinity-Hover-Verknüpfung zwischen Trupp, Zugleiste & SVG-Feld
- [x] Total-War-Treffer- & Zauber-Aufblitzen inkl. schwebendem `⚔ Treffer`/`✦ Zauber`-Label
- [x] Deterministischer Schnellkampf (`autoResolveCombat`)
- [ ] **Nächster Schritt:** Exakte Schadenszahl im schwebenden Kampf-Label (`-24`, `Verluste: 3`) & kompaktes Kampf-Protokoll-Filter
- [ ] **Nächster Schritt:** 1 Aufwertungsstufe pro Kreatur (Pass 6, mit sauberer Vorschau=Schlag-Parität)

## 5. Magie, Moral & Divinity-Synergien
- [x] Magierturm, Zauberbuch & 5 Zauber (`Eile`, `Langsam`, `Blitz`, `Segen`, `Schutzschild`)
- [x] Divinity-Synergien: `Blitz` auf `bloß`-Ziel (+25 % = 30 Schaden), `Segen` reinigt `Langsam`
- [x] Deterministische Kampfmoral (`combatMoraleOf`: Fraktion, Eilmarsch `−1`, Provinz-Kontrolle `+1`)
- [ ] **Nächster Schritt:** Gelände-×-Zauber-Synergien (z. B. Wasser/Sand/Wald-Wechselwirkungen 1:1 in `preview()` und `strike()`)
- [ ] **Nächster Schritt:** 2-Weg-Entscheidungsorte mit dauerhaften Chronik-Einträgen

## 6. Wirtschaft, Städte & Civilization-Systeme
- [x] Stadtbau (1 Bau/Tag), Marktplatz, Runenschmiede (`400 Gold + 2 Edelsteine → +1 Angriff/Verteidigung`)
- [x] Civilization-Ertrags-Linse (`Taste Y`), Wochenereignisse, Kron-Erlasse (`Wegbau`, `Kriegssteuer`, `Musterung`)
- [x] Entdecker-Meilensteine (`10 % / 25 % / 50 % / 75 %`) mit Fortschrittsbalken in der Seitenleiste
- [ ] **Nächster Schritt:** **3×3-Kronrat** (Pass 6: 3 Zweige *Krieg*, *Wirtschaft*, *Arkana* als echte Langzeit-Senke für Kristalle & Edelsteine)
- [ ] **Nächster Schritt:** **Wahrzeichen / Naturwunder** auf `160×160` & `256×256` mit einmaligem Entdecker-Lohn + Reichsbonus

## 7. Total-War-Strategie & Provinz-Kontrolle
- [x] Marsch-Haltungen (`Normal`, `Eilmarsch`, `Lager`) direkt steuerbar in der Seitenleiste
- [x] Provinz-Kontrolle (`held/needed` Minen → `+150 Gold/Tag` & `+1 Moral`)
- [ ] **Nächster Schritt:** Veteranen-Ränge für überlebende Trupps nach gewonnenen Schlachten (+1 Angriff/Verteidigung ab Rang 1, 1:1 in `preview()` = `strike()`)

## 8. Helden, Relikte & Fortschritt
- [x] Ausrüstungs-Slots, Rucksack, aktive Relikte (`Marschstiefel`, `Bogensehne`) & `Runenring` (+1 Angriff, +4 Max-Mana)
- [x] Talente mit Rängen & Aufstiegs-Auswahl
- [ ] **Nächster Schritt:** Vergleichs-Tooltip beim Ausrüsten (zeigt direkt `+/-` Änderung auf Angriff, Rüstung, Marsch, Mana)

## 9. KI & Fürst Calder
- [x] Fürst Calder nutzt dieselbe Pfadsuche (`lordField`), Haltungen (`off`/`foe`/`red`/`blue`) & besetzt Minen (`lordHold`)
- [x] Kampf-KI wartet taktisch bei schnellerem Feind & bevorzugt Kills
- [ ] **Nächster Schritt:** Sichtbare Ziel-Anzeige / Chronik-Meldung für Fürst Calders nächste Absicht (Plünderung / Patrouille / Lager)

## 10. Sound, Speicherstände & QA-Gate (`sound.ts`, `verify-kronmark.mts`)
- [x] Web-Audio-Synthese (`click`, `step`, `build`, `gold`, `hit`, `spell`, `wait`, `day`, `victory`) mit Lautstärke & getrennten Schaltern
- [x] 3 manuelle Speicher-Slots, Auto-Save, JSON-Export/Import, Saat-Code-Export/Import
- [x] Automatisiertes Gate (`63/63 Checks PASS`) + 2-Stunden-Routinen für kontinuierliche Weiterentwicklung
- [ ] **Nächster Schritt:** Weitere Sound-Variationen (Wahrzeichen-Entdeckung, Kronrat-Beschluss, Provinz-Kontrolle) & wachsendes Pass-6-Gate
