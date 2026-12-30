# Umstellung auf Sechsecke: Stand und nächste Schritte

Stand 2026-12-30, Zweig `claude/project-thread-u5vh3p`. Pausiert auf Wunsch von Max, bis die laufenden Pakete live sind.

## Fertig: Stufe 1, Kampffeld
- Rechenkern `src/game/hex.ts`, Prüfungen `scripts/pruefungen/hex.mts`. Regeln, Gegner, Bild und Antippen nutzen sechs Nachbarn.
- Namen und Rückgabe von `pickCell` und `pickTile` sind unverändert, die Touch-Steuerung ist darauf abgestimmt.
- Schnelles Gate grün (14/14) auf main `a110bd3`. Messlauf vorher und nachher: Startkämpfe bis auf eine Zahl gleich, Calder-Schlachten auf „Eisern“ im Median 6 statt 7 Runden.
- Das volle Gate lief nur vor dem Einholen von main: 17 von 21 grün. Die vier roten:
  - `verify` (Raster-Prüfung M3C.1): behoben, das Dauerraster bleibt aus.
  - `prozess` (vier umbenannte Prüfungen): in `decisions.md` begründet.
  - `texttabelle`: neu gebaut.
  - `qa-geschichte` (1920×1080, „Nach dem Laden steht wieder die Frage da“): einzeln wiederholt grün, 46 von 46. Vermutlich Rechnerlast, nicht bewiesen.

## Offen vor dem Pull Request
1. main holen, `npm run gate -- --voll`, danach Auditor und Nachspielen durch tester-taktiker.
2. Belagerung im Browser ansehen: Mauer und Tor stehen auf versetzten Reihen. Bisher nur die Regel geprüft.

## Stufe 2: Weltkarte (noch nicht begonnen)
- Die Mittelpunkte der heutigen Rauten bilden schon ein Sechseckgitter. Es fehlen nur die Nachbarn (+1,+1) und (−1,−1). Orte, Bilder, `iso()` und Spielstände können bleiben.
- Abstand: `max(|dx|,|dy|)` bei gleichem Vorzeichen, sonst `|dx|+|dy|`. Feldform im Bild: oben flach, 4/3 der halben Rautenbreite breit, volle Rautenhöhe hoch.
- Zu ändern: Wegsuche, `lordField`, Nachschub, NPC-Züge, `manhattan()`, Bodenkanten in `draw.ts`, `pickTile`, Pfeiltasten. Wege werden kürzer, also vorher und nachher messen.
- Erst nach dem Kartenumbau (Pull Request 6), zuerst ein Probebild.

## Weitere Befunde
- Grafik: Karte und Kampf zeichnen mit Canvas 2D, nur der Titel nutzt WebGL (Three.js). Kein Wechsel, solange keine Messung auf einem echten Handy ihn begründet; sie fehlt noch.
- Spielstand: Prüfsumme und Laden alter Stände vorhanden, als Formatkennung nur `_packed: 2`, keine Regelversion.
- Offline: Der veröffentlichte Build (`vite.pages.config.ts`) hat weder Manifest noch Service Worker.
