# Umstellung auf Sechsecke: Stand und nächste Schritte

Stand 2026-12-30, Zweig `claude/project-thread-u5vh3p`. Stufe 1 geht als Pull Request in die Prüfung, die Weltkarte beginnt erst danach.

## Fertig: Stufe 1, Kampffeld
- Rechenkern `src/game/hex.ts`, Prüfungen `scripts/pruefungen/hex.mts`. Regeln, Gegner, Bild und Antippen nutzen sechs Nachbarn.
- Namen und Rückgabe von `pickCell` und `pickTile` sind unverändert, die Touch-Steuerung ist darauf abgestimmt.
- Belagerung bei 1366×768 und 1920×1080 angesehen: Die Mauer war vorher unsichtbar und wird jetzt gezeichnet, das Tor steht als Turm in der Lücke.
- Fässer, Säulen und Pylone haben feste Plätze mit Grund (`initCombatGrid`), Prüfung in `scripts/pruefungen/hex.mts`.
- Messlauf gegen main `73a77a2` auf drei Stufen: Probekämpfe je Stufe höchstens ein Sieg Unterschied, drei knappe Schlachten gegen Fürst Calder gehen jetzt verloren. Gesamtdauer und Schwierigkeit der Kämpfe liegen beim Balance-Thread.

## Stufe 2: Weltkarte (noch nicht begonnen)
- Die Mittelpunkte der heutigen Rauten bilden schon ein Sechseckgitter. Es fehlen nur die Nachbarn (+1,+1) und (−1,−1). Orte, Bilder, `iso()` und Spielstände können bleiben.
- Abstand: `max(|dx|,|dy|)` bei gleichem Vorzeichen, sonst `|dx|+|dy|`. Feldform im Bild: oben flach, 4/3 der halben Rautenbreite breit, volle Rautenhöhe hoch.
- Zu ändern: Wegsuche, `lordField`, Nachschub, NPC-Züge, `manhattan()`, Bodenkanten in `draw.ts`, `pickTile`, Pfeiltasten. Wege werden kürzer, also vorher und nachher messen.
- Zuerst ein Probebild.

## Weitere Befunde
- Grafik: Karte und Kampf zeichnen mit Canvas 2D, nur der Titel nutzt WebGL (Three.js). Kein Wechsel, solange keine Messung auf einem echten Handy ihn begründet; sie fehlt noch.
- Spielstand: Prüfsumme und Laden alter Stände vorhanden, als Formatkennung nur `_packed: 2`, keine Regelversion.
- Offline: Der veröffentlichte Build (`vite.pages.config.ts`) hat weder Manifest noch Service Worker.
