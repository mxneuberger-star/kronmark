# Automatischer Playtest-Bericht — Projekt Kronmark

Erzeugt von `npx tsx scripts/playtest-profiles.mts --write` · Solo, 84×84, höchstens 40 Tage, Seeds 3/11/27/42/77.
Die Zahlen gelten für diese Bots, nicht für Menschen. Spaß und Verständlichkeit misst nur der Browser-Playtest (Rolle playtester) oder ein echter Tester.

## Harte Fehler

Keine neuen: kein Absturz, kein blockiertes Fenster, Schadensvorschau = Ergebnis bei Angriff, Zauber und Fähigkeit, gleicher Seed = gleiches Ergebnis.
- Bekannt: P-01: 13 Partien betroffen, siehe team/befunde.md

## Ergebnis je Spielertyp

| Spielertyp | Stufe | Sieg / Niederlage / Tageslimit | Endtag (Median) | Erste sinnvolle Aktion | Kämpfe | davon verloren | Siege ohne Verlust | Runden je Kampf (Median, höchstens) | Tage ohne Fortschritt | Gold am Ende (Median) |
|---|---|---|---|---|---|---|---|---|---|---|
| Zufall | kronmark | 0 / 5 / 0 | 26 | Tag 1, 1, 1, 1, 1 | 46 | 57 % | 5 % | 5, 11 | 22 % | 11378 |
| Vorsichtig | kronmark | 0 / 0 / 5 | 40 | Tag 1, 1, 1, 1, 1 | 81 | 25 % | 49 % | 3, 8 | 22 % | 21855 |
| Angreifer | kronmark | 0 / 4 / 1 | 25 | Tag 1, 1, 1, 1, 1 | 131 | 9 % | 38 % | 3, 8 | 16 % | 23521 |
| Wirtschaft | kronmark | 0 / 2 / 3 | 40 | Tag 1, 1, 1, 1, 1 | 86 | 21 % | 46 % | 2, 13 | 14 % | 22395 |
| Anfaenger | relaxed | 0 / 0 / 5 | 40 | Tag 1, 1, 1, 1, 1 | 123 | 24 % | 57 % | 2, 13 | 33 % | 18726 |

## Auffälligkeiten

- Anfaenger: 57 % der gewonnenen Kämpfe kosten keine einzige Einheit. Kämpfe sind zu leicht.
- Anfaenger: 33 % der Tage ohne Kampf, Bau, Mine oder neue Gegend. Zum Teil liegt das am Bot, bitte im Browser gegenprüfen.
- Anfaenger gewinnt auf „relaxed“ 0 von 5 Partien, Ziel ist mindestens die Hälfte.

## Was die Bots benutzt haben

| Spielertyp | Aktionen über alle Seeds |
|---|---|
| Zufall | Einheiten-Faehigkeit 65, Verteidigen oder Warten 46, Mine 31, Forschung 14, Zauber bolt 9, Bau sawmill 5, Bau watch 5, Rekrutieren 5, Bau foundry 4, Bau market 4, Zauber ward 4, Zauber haste 3, Bau citadel 2, Bau range 2, Bau silo 2, Bau barracks 1, Bau stable 1 |
| Vorsichtig | Zauber bolt 167, Mine 141, Einheiten-Faehigkeit 117, Rekrutieren 65, Forschung 33, Bau barracks 5, Bau citadel 5, Bau foundry 5, Bau market 5, Bau range 5, Bau sawmill 5, Bau stable 5, Bau watch 5 |
| Angreifer | Einheiten-Faehigkeit 162, Zauber bolt 146, Mine 69, Rekrutieren 33, Forschung 23, Bau barracks 5, Bau market 5, Bau range 5, Bau sawmill 5, Bau spire 5, Bau stable 5, Bau watch 5 |
| Wirtschaft | Zauber bolt 165, Einheiten-Faehigkeit 116, Mine 114, Forschung 43, Rekrutieren 39, Bau barracks 5, Bau citadel 5, Bau foundry 5, Bau market 5, Bau range 5, Bau sawmill 5, Bau spire 5, Bau watch 5, Bau silo 4, Bau stable 4 |
| Anfaenger | Einheiten-Faehigkeit 89, Mine 83, Zauber bolt 75, Rekrutieren 59, Forschung 15, Bau barracks 5, Bau range 5, Bau watch 5 |
