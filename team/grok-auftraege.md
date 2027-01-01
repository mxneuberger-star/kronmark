# Aufträge an das Grok-Team (2027-01-03 bis 2027-01-20)
Entscheidung von Max, 2026-12-30: Das Grok-Team bekommt abgeschlossene Aufträge statt fester Dateibereiche, zum Beispiel „neue Kampfanimation für den Bogenschützen, komplett“.
Stopp-Regel, Übergabe und Freigabe stehen in `TEAM.md`, „Zwischen Claude-Team und Grok-Team“.
- Jeder Auftrag hat einen eigenen Zweig `grok/<thema>` von `origin/main`, einen Pull Request, ein Abnahmekriterium und eine Dateiliste.
- Eine Datei gehört je Auftrag nur einem Team. Überschneidet sich etwas, wartet der zweite Auftrag.
- Ein Auftrag nach dem anderen. Wartet einer auf eine gesperrte Datei, beginnt der nächste.
- Zusammenführen, Veröffentlichen, `budgets.json` und `package.json` bleiben beim Claude-Team.
- Geprüft wird vom Auditor des anderen Teams.

## Immer gesperrt
`CLAUDE.md`, `TEAM.md`, `STATE.md`, `budgets.json`, `package.json`, `package-lock.json`, `team/bekannt.json`, `.claude/`, `.github/`, `scripts/gate.mjs`, `scripts/check-*.mjs`, `scripts/verify-kronmark.mts`.
**Gerade in Arbeit beim Claude-Team (Stand 2027-01-01):**
- Pull Request 34: `src/game/draw.ts`, `engine.ts`, `heroGait.ts`, `heroWalk.ts`, `src/components/Overworld3D.tsx`, `scripts/pruefungen/karte.mts`
- Zweig `claude/kampf-15x11`: `src/game/combat25d.ts`, `battlefield.ts`, `content.ts`, `engine.ts`, `src/components/CombatScene3D.tsx`, `public/game/hindernisse/`, `scripts/pruefungen/hex.mts`, `schlachtfeld.mts`

## Aufträge
Status: `frei` (kann beginnen), `in Arbeit`, `wartet`, `geprüft`, `fertig`. Den Status ändert das Grok-Team im eigenen Pull Request, `frei` und `fertig` setzt das Claude-Team.

### G-01 Rittmeister mit echten Bewegungsbildern · frei
**Der Spieler sieht danach:** Der Rittmeister steht ruhig auf vier Hufen, setzt beim Vorrücken die Beine einzeln und stößt beim Angriff mit der Lanze zu. Heute gibt es je Truppe ein einziges gemaltes Bild, das nur geneigt und verschoben wird; er sieht im Stehen aus wie im Galopp.
- **Schritt 1, sofort:** 10 Bilder: `stand`, `gehen-1` bis `gehen-6`, `angriff-1` bis `angriff-3`. Gleiche Figur und gleicher Stil wie `public/game/rider.webp` (Maschinenpferd, dunkle Rüstung, blau leuchtende Lanze), Blick nach rechts, Licht von hinten. Pull Request als Entwurf öffnen, darin alle Bilder nebeneinander zeigen.
- **Schritt 2, erst nach Freigabe:** Einbau in den Kampf. Wartet, bis `claude/kampf-15x11` in `main` ist und das Claude-Team `combat25d.ts` und `stance.ts` hier freigibt.
- **Erlaubt in Schritt 1:** neuer Ordner `public/game/truppen/rider/`, neue Zeilen in `CREDITS.md`, dieser Abschnitt, eigene Datei in `team/funk/`.
- **Gesperrt:** alles andere. `rider.webp` und `rider.png` bleiben unverändert.
- **Format:** WebP mit durchsichtigem Hintergrund, 256×256, zusammen höchstens 220 KB. Figur in jedem Bild gleich groß, Boden auf gleicher Höhe, kein Schatten im Bild (den zeichnet das Spiel).
- **Abnahme Schritt 1:** Im Standbild berühren alle vier Hufe den Boden. Die Gehbilder ergeben im Kreis abgespielt einen Schritt ohne Sprung in Größe, Farbe oder Rüstung. Werkzeug und Lizenz stehen in `CREDITS.md` und erlauben Verkauf und offenes Ablegen.
- **Abnahme Schritt 2:** volles Gate grün, Prüfung in `scripts/pruefungen/` schlägt ohne die Änderung fehl, Nachspielen bei 1366×768 und 1920×1080 zeigt den Ritt ohne Flackern, auch im Stehen.

Die übrigen neun Truppen folgen erst, wenn Max der Rittmeister gefällt. Für Bilder sind insgesamt noch rund 1,4 MB frei, zehn Truppen in dieser Größe wären zu viel; die Menge je Truppe legen wir danach fest.

### G-02 Held reitet auf der Karte, Süd und Ost · frei
**Der Spieler sieht danach:** Der Held auf der Weltkarte zeigt beim Reiten die passende Richtung und bewegt die Beine. Zuerst nur Süd und Ost, die anderen sechs Richtungen nach der Abnahme.
- **Vorlage:** der blaue Ritter, `hero-knight-blue.webp` in `public/game/overworld-sprites.json`.
- **Umfang:** je Richtung 1 Standbild und 8 Galoppbilder, zusammen 18. Namen: `held_sued_stand`, `held_sued_galopp_1` bis `_8`, `held_ost_stand`, `held_ost_galopp_1` bis `_8`.
- **Erlaubt:** neuer Ordner `public/game/held/`, neue Zeilen in `CREDITS.md`, dieser Abschnitt, eigene Datei in `team/funk/`.
- **Gesperrt:** alles andere, besonders die Dateien aus Pull Request 34. Den Einbau übernimmt das Claude-Team, weil dort gerade am Heldenlauf gearbeitet wird.
- **Format:** gemalt in 512×512, abgelegt als WebP mit 256×256 und durchsichtigem Hintergrund, zusammen höchstens 400 KB. Gleiche Figur, Größe und Bodenhöhe in allen Bildern, kein Schatten im Bild.
- **Abnahme:** Galopp läuft im Kreis ohne Sprung, Held und Pferd sind in beiden Richtungen dieselben, im Stand sind alle Hufe am Boden, Lizenz wie bei G-01.

### G-03 Vorschaubild mit geklärter Herkunft (P-09) · frei
**Der Spieler sieht danach:** Wird ein Link zum Spiel geteilt, erscheint ein Bild, das zum heutigen Spiel passt. Beim jetzigen ist die Herkunft unbekannt, und das muss vor einem Verkauf geklärt sein.
- **Zuerst prüfen:** Hat das Grok-Team `public/og.jpg` selbst erzeugt? Dann genügt der Nachweis in `CREDITS.md`, und der Auftrag ist erledigt.
- **Sonst:** eigenes Bild, 1200×630, JPEG, höchstens 250 KB, gemalt und düster, ohne fremde Namen oder Figuren.
- **Erlaubt:** `public/og.jpg`, die gleiche Kopie `fortschritt/titel.jpg`, der Eintrag dazu in `CREDITS.md`, Zeile P-09 in `team/befunde.md`, dieser Abschnitt, eigene Datei in `team/funk/`.
- **Gesperrt:** alles andere.
- **Abnahme:** Beide Dateien sind gleich, Werkzeug und Lizenz belegt. Ein vorhandenes Bild wird erst ersetzt, wenn Max zu genau diesem Bild Ja gesagt hat.

### G-04 Kampf-Vergleich aus Spielvideos · frei
**Wozu:** Max findet unsere Kämpfe zu kurz und will mehr Vielfalt bei den Truppen, statt dass alle nur mehr Schaden machen. Grundlage ist der Vorschlag des Grok-Teams, Videos von Heroes III auszuwerten.
- **Umfang:** ein Durchgang, 3 bis 5 Videos, keine Dauerschleife. Drei Fragen: Wie lange dauern ausgeglichene Kämpfe? Was unterscheidet Truppen außer Schaden und Leben? Wann greift der Gegner an, wann wartet er?
- **Erlaubt:** neue Datei `team/recherche/heroes-kampf.md`, dieser Abschnitt, eigene Datei in `team/funk/`.
- **Gesperrt:** alles andere, auch Code und Werte. Die Umsetzung wählt danach das Claude-Team aus.
- **Abnahme:** höchstens eine Seite, 3 bis 5 Vorschläge. Zu jedem: Video mit Zeitstelle, Vergleich mit unserem Messwert aus `STATE.md` oder `playtest-report.md`, was der Spieler danach merkt. Gesehenes und Vermutetes getrennt. Nur Prinzipien, keine Bilder, Texte oder Namen übernehmen.

## Übergabeliste
| Datum | Von | An | Auftrag | Zweig | Ergebnis und offene Risiken |
|---|---|---|---|---|---|
| – | – | – | – | – | – |
