# Automatischer Playtest-Bericht — Projekt Kronmark

Erzeugt von `npx tsx scripts/playtest-profiles.mts --write` · Solo, 84×84, höchstens 40 Tage, Seeds 3/11/27/42/77.
Die Zahlen gelten für diese Bots, nicht für Menschen. Spaß und Verständlichkeit misst nur der Browser-Playtest (Rolle playtester) oder ein echter Tester.

## Harte Fehler

Keine neuen: kein Absturz, kein blockiertes Fenster, Schadensvorschau = Ergebnis bei Angriff, Zauber und Fähigkeit, gleicher Seed = gleiches Ergebnis.
- Bekannt: P-01: 13 Partien betroffen, siehe team/befunde.md

## Ergebnis je Spielertyp

| Spielertyp | Stufe | Sieg / Niederlage / Tageslimit | Endtag (Median) | Erste sinnvolle Aktion | Kämpfe | davon verloren | Siege ohne Verlust | Runden je Kampf (Median, höchstens) | Tage ohne Fortschritt | Gold am Ende (Median) |
|---|---|---|---|---|---|---|---|---|---|---|
| Zufall | kronmark | 0 / 5 / 0 | 27 | Tag 1, 1, 1, 1, 1 | 60 | 62 % | 13 % | 5, 13 | 21 % | 15247 |
| Vorsichtig | kronmark | 0 / 1 / 4 | 40 | Tag 1, 1, 1, 1, 1 | 79 | 5 % | 44 % | 3, 14 | 27 % | 22554 |
| Angreifer | kronmark | 0 / 5 / 0 | 25 | Tag 1, 1, 1, 1, 1 | 102 | 6 % | 35 % | 3, 8 | 22 % | 23379 |
| Wirtschaft | kronmark | 0 / 3 / 2 | 29 | Tag 1, 1, 1, 1, 1 | 70 | 11 % | 40 % | 3, 7 | 17 % | 25562 |
| Anfaenger | relaxed | 0 / 0 / 5 | 40 | Tag 1, 1, 1, 1, 1 | 115 | 18 % | 56 % | 2, 12 | 39 % | 21979 |

## Auffälligkeiten

- Vorsichtig: 27 % der Tage ohne Kampf, Bau, Mine oder neue Gegend. Zum Teil liegt das am Bot, bitte im Browser gegenprüfen.
- Vorsichtig: 1 von 5 Partien stehen mindestens 8 Tage still (Seed 11 ab Tag 27). Entweder fehlt dem Spieler ein Ziel oder dem Bot die Idee, im Browser prüfen.
- Angreifer: 1 von 5 Partien stehen mindestens 8 Tage still (Seed 27 ab Tag 24). Entweder fehlt dem Spieler ein Ziel oder dem Bot die Idee, im Browser prüfen.
- Anfaenger: 56 % der gewonnenen Kämpfe kosten keine einzige Einheit. Kämpfe sind zu leicht.
- Anfaenger: 39 % der Tage ohne Kampf, Bau, Mine oder neue Gegend. Zum Teil liegt das am Bot, bitte im Browser gegenprüfen.
- Anfaenger gewinnt auf „relaxed“ 0 von 5 Partien, Ziel ist mindestens die Hälfte.

## Was die Bots benutzt haben

| Spielertyp | Aktionen über alle Seeds |
|---|---|
| Zufall | Einheiten-Faehigkeit 75, Verteidigen oder Warten 42, Mine 26, Forschung 24, Zauber bolt 14, Rekrutieren 10, Bau market 5, Bau sawmill 5, Bau foundry 4, Bau silo 4, Bau watch 4, Bau range 3, Zauber haste 3, Zauber slow 3, Bau barracks 2, Bau citadel 2, Bau spire 2, Zauber bless 2, Zauber ward 2, Bau stable 1, Zauber shatter 1 |
| Vorsichtig | Einheiten-Faehigkeit 151, Zauber bolt 140, Mine 107, Rekrutieren 55, Forschung 25, Bau barracks 5, Bau citadel 5, Bau foundry 5, Bau market 5, Bau range 5, Bau sawmill 5, Bau stable 5, Bau watch 5 |
| Angreifer | Zauber bolt 126, Einheiten-Faehigkeit 123, Mine 73, Rekrutieren 21, Forschung 19, Bau barracks 5, Bau market 5, Bau range 5, Bau sawmill 5, Bau spire 5, Bau stable 5, Bau watch 5 |
| Wirtschaft | Zauber bolt 131, Mine 110, Einheiten-Faehigkeit 107, Forschung 43, Rekrutieren 39, Markt 10, Bau barracks 5, Bau citadel 5, Bau foundry 5, Bau market 5, Bau range 5, Bau sawmill 5, Bau silo 5, Bau spire 5, Bau stable 5, Bau watch 5 |
| Anfaenger | Mine 79, Einheiten-Faehigkeit 77, Zauber bolt 65, Rekrutieren 59, Forschung 16, Bau barracks 5, Bau range 5, Bau watch 5 |
