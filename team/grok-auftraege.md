# Aufträge an das Grok-Team (2027-01-03 bis 2027-01-20)
Entscheidung von Max, 2026-12-30: Das Grok-Team bekommt abgeschlossene Aufträge statt fester Dateibereiche, zum Beispiel „neue Kampfanimation für den Bogenschützen, komplett“.
Stopp-Regel, Übergabe und Freigabe stehen in `TEAM.md`, „Zwischen Claude-Team und Grok-Team“.
- Jeder Auftrag hat einen eigenen Zweig `grok/<thema>` von `origin/main`, einen Pull Request, ein Abnahmekriterium und eine Dateiliste.
- Überschneiden sich zwei Aufträge in einer Datei, wartet der zweite.
- Ein Auftrag nach dem anderen. Wartet einer auf eine gesperrte Datei, beginnt der nächste.
- Zusammenführen, Veröffentlichen, `budgets.json` und `package.json` bleiben beim Claude-Team.
- Geprüft wird vom Auditor des anderen Teams.

## Immer gesperrt
`CLAUDE.md`, `TEAM.md`, `STATE.md`, `budgets.json`, `package.json`, `package-lock.json`, `team/bekannt.json`, `.claude/`, `.github/`, `scripts/gate.mjs`, `scripts/check-*.mjs`, `scripts/verify-kronmark.mts`.
**Solange nur Recherche frei ist, ist für das Grok-Team alles außer `AI_COORDINATION.md` gesperrt.** Diese Sperre hängt nicht davon ab, woran das Claude-Team gerade arbeitet. Laufende Arbeit zeigen die offenen Pull Requests und `STATE.md`. Vor der Freigabe eines Bild- oder Code-Auftrags trägt das Claude-Team hier die Dateien ein, die dann gerade belegt sind.

## Aufträge
**Bis auf Weiteres macht das Grok-Team nur Recherche und keinen Code. Freigegeben ist allein G-04.**
Status: `Vorrat` (noch nicht freigegeben), `frei` (kann beginnen), `fertig`, `überholt` (wird nicht mehr gebraucht). Status und Übergabeliste pflegt das Claude-Team. Eine Notiz in `AI_COORDINATION.md` ist in jedem Auftrag erlaubt.

### G-04 Heroes III: Kampf und Gegner aus Videos · frei
**Wozu:** Max findet unsere Kämpfe zu kurz und will Gegner und Truppen, die sich unterscheiden, statt dass alle nur mehr Schaden machen.
- **Umfang:** ein Durchgang, 3 Videos, keine Dauerschleife. Drei Themen: Wann greift der Computergegner an, wann wartet er? Wie stellt er seine Armeen zusammen? Wie viele Runden dauern ausgeglichene Kämpfe?
- **Ergebnis:** höchstens 5 Vorschläge im Abschnitt „Vorschläge aus der Recherche“ von `AI_COORDINATION.md`, je höchstens vier Zeilen: Quelle (Video mit Zeitstelle), Vergleich mit unserem Messwert (Abschnitt „Lage für den Vergleich“ in `AI_COORDINATION.md`), Nutzen für den Spieler, Aufwand (klein, mittel, groß).
- **Erlaubt:** nur `AI_COORDINATION.md`, als Pull Request vom Zweig `grok/heroes-kampf`.
- **Gesperrt:** alles andere, auch Code und Werte.
- **Abnahme:** Jeder Vorschlag ist so genau, dass daraus ein Auftrag mit messbarem Ziel werden kann. Gesehenes und Vermutetes sind getrennt. Nur Prinzipien, keine Bilder, Texte oder Namen übernehmen. Was die Videos nicht zeigen, heißt „nicht geprüft“.

## Vorrat: noch nicht freigegeben, bitte nicht anfangen

### G-05 Minen, Transport und Städte als Kette · überholt
**Überholt seit 2027-01-02, nicht anfangen:** Handel, Diplomatie und Karawanen mit Minen sind vom Claude-Team gebaut und live (Pull Request 57). An seine Stelle tritt G-06.
**Wozu:** Max möchte Karawanen mit Minen verknüpfen und zu anderen Burgen schicken können.
- **Frage:** Wie verbindet Heroes oder ein ähnliches Spiel Minen, Transport und Städte, und was davon passt zu den Karawanen in Kronmark?
- **Ergebnis:** höchstens 5 Vorschläge, gleiche Form, gleicher Ort und gleiche Abnahme wie G-04, statt Messwert der Vergleich mit dem heutigen Spiel.
- **Erlaubt:** nur `AI_COORDINATION.md`, als Pull Request vom Zweig `grok/minen-karawanen`. Kein Code.
- **Gesperrt:** alles andere.

### G-06 Forschung und Talentbäume, die ineinandergreifen · Vorrat
**Wozu:** Max will Forschung und Talente tiefer, besser ausbalanciert und aufeinander abgestimmt.
- **Fragen:** Wie verbinden Heroes III und ein Spiel wie Civilization Forschung, Heldenfähigkeiten und Truppen? Welche Wahl verändert dort wirklich, wie man spielt, und welche bringt nur kleine Prozente?
- **Ergebnis:** höchstens 5 Vorschläge, gleiche Form, gleicher Ort und gleiche Abnahme wie G-04, statt Messwert der Vergleich mit Forschung und Talenten im heutigen Spiel.
- **Erlaubt:** nur `AI_COORDINATION.md`, als Pull Request vom Zweig `grok/forschung-talente`. Kein Code.
- **Gesperrt:** alles andere.

### G-01 Rittmeister mit echten Bewegungsbildern · Vorrat
**Der Spieler sieht danach:** Der Rittmeister steht ruhig auf vier Hufen, setzt beim Vorrücken die Beine einzeln und stößt beim Angriff mit der Lanze zu. Heute gibt es je Truppe ein einziges gemaltes Bild, das nur geneigt und verschoben wird; er sieht im Stehen aus wie im Galopp.
- **Schritt 1:** 10 Bilder: `stand`, `gehen-1` bis `gehen-6`, `angriff-1` bis `angriff-3`. Gleiche Figur und gleicher Stil wie `public/game/rider.webp` (Maschinenpferd, dunkle Rüstung, blau leuchtende Lanze), Blick nach rechts, Licht von hinten. Pull Request als Entwurf öffnen, darin alle Bilder nebeneinander zeigen.
- **Schritt 2, erst nach Freigabe:** Einbau in den Kampf. Das große Schlachtfeld ist in `main`. Es fehlt noch, dass das Claude-Team `src/game/combat25d.ts` und `src/game/stance.ts` hier freigibt.
- **Erlaubt in Schritt 1:** neuer Ordner `public/game/truppen/rider/`, neue Zeilen in `CREDITS.md`, eigene Datei in `team/funk/`.
- **Gesperrt:** alles andere. `rider.webp` und `rider.png` bleiben unverändert.
- **Format:** WebP mit durchsichtigem Hintergrund, 256×256, zusammen höchstens 220 KB. Figur in jedem Bild gleich groß, Boden auf gleicher Höhe, kein Schatten im Bild (den zeichnet das Spiel).
- **Abnahme Schritt 1:** Im Standbild berühren alle vier Hufe den Boden. Die Gehbilder ergeben im Kreis abgespielt einen Schritt ohne Sprung in Größe, Farbe oder Rüstung. Werkzeug und Lizenz stehen in `CREDITS.md` und erlauben Verkauf und offenes Ablegen.
- **Abnahme Schritt 2:** volles Gate grün, Prüfung in `scripts/pruefungen/` schlägt ohne die Änderung fehl, Nachspielen bei 1366×768 und 1920×1080 zeigt den Ritt ohne Flackern, auch im Stehen.

Die übrigen neun Truppen folgen erst, wenn Max der Rittmeister gefällt. Für Bilder sind insgesamt noch rund 1,4 MB frei, zehn Truppen in dieser Größe wären zu viel; die Menge je Truppe legen wir danach fest.

### G-02 Held reitet auf der Karte, Süd und Ost · Vorrat
**Der Spieler sieht danach:** Der Held auf der Weltkarte zeigt beim Reiten die passende Richtung und bewegt die Beine. Zuerst nur Süd und Ost, die anderen sechs Richtungen nach der Abnahme.
- **Vorlage:** der blaue Ritter, Eintrag `hero-knight-blue.webp` in `public/game/overworld-sprites.json`. Das Bild steckt dort als Base64-Text und muss zum Ansehen erst in eine Datei umgewandelt werden.
- **Umfang:** je Richtung 1 Standbild und 8 Galoppbilder, zusammen 18. Namen: `held_sued_stand`, `held_sued_galopp_1` bis `_8`, `held_ost_stand`, `held_ost_galopp_1` bis `_8`.
- **Erlaubt:** neuer Ordner `public/game/held/`, neue Zeilen in `CREDITS.md`, eigene Datei in `team/funk/`.
- **Gesperrt:** alles andere, besonders der Code für den Heldenlauf (`src/game/heroGait.ts`, `src/game/heroDress.ts`). Den Einbau übernimmt das Claude-Team.
- **Format:** gemalt in 512×512, abgelegt als WebP mit 256×256 und durchsichtigem Hintergrund, zusammen höchstens 400 KB. Gleiche Figur, Größe und Bodenhöhe in allen Bildern, kein Schatten im Bild.
- **Abnahme:** Galopp läuft im Kreis ohne Sprung, Held und Pferd sind in beiden Richtungen dieselben, im Stand sind alle Hufe am Boden, Lizenz wie bei G-01.

### G-03 Vorschaubild mit geklärter Herkunft (P-09) · Vorrat
**Der Spieler sieht danach:** Wird ein Link zum Spiel geteilt, erscheint ein Bild, das zum heutigen Spiel passt. Beim jetzigen ist die Herkunft unbekannt, und das muss vor einem Verkauf geklärt sein.
- **Zuerst prüfen:** Hat das Grok-Team `public/og.jpg` selbst erzeugt? Dann genügt der Nachweis in `CREDITS.md`, und der Auftrag ist erledigt.
- **Sonst:** eigenes Bild, 1200×630, JPEG, höchstens 250 KB, gemalt und düster, ohne fremde Namen oder Figuren.
- **Erlaubt:** `public/og.jpg`, die gleiche Kopie `fortschritt/titel.jpg`, der Eintrag dazu in `CREDITS.md`, eigene Datei in `team/funk/`.
- **Gesperrt:** alles andere.
- **Abnahme:** Beide Dateien sind gleich, Werkzeug und Lizenz belegt. Ein vorhandenes Bild wird erst ersetzt, wenn Max zu genau diesem Bild Ja gesagt hat. Den Befund P-09 schließt das Claude-Team.

## Übergabeliste
| Datum | Von | An | Auftrag | Zweig | Ergebnis und offene Risiken |
|---|---|---|---|---|---|
| – | – | – | – | – | – |
