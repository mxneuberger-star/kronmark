# Automatischer Playtest-Bericht — Projekt Kronmark

Erzeugt von `npx tsx scripts/playtest-profiles.mts --write` · Solo, 84×84, höchstens 40 Tage, Seeds 3/11/27/42/77.
Die Zahlen gelten für diese Bots, nicht für Menschen. Spaß und Verständlichkeit misst nur der Browser-Playtest (Rolle playtester) oder ein echter Tester.

## Harte Fehler

Keine neuen: kein Absturz, kein blockiertes Fenster, Schadensvorschau = Ergebnis bei Angriff, Zauber und Fähigkeit, gleicher Seed = gleiches Ergebnis.
- Bekannt: P-01: 15 Partien betroffen, siehe team/befunde.md

## Ergebnis je Spielertyp

| Spielertyp | Stufe | Sieg / Niederlage / Tageslimit | Endtag (Median) | Erste sinnvolle Aktion | Kämpfe | davon verloren | Siege ohne Verlust | Runden je Kampf (Median, höchstens) | Tage ohne Fortschritt | Gold am Ende (Median) |
|---|---|---|---|---|---|---|---|---|---|---|
| Zufall | kronmark | 0 / 5 / 0 | 26 | Tag 1, 1, 1, 1, 1 | 49 | 35 % | 41 % | 2, 7 | 24 % | 24677 |
| Vorsichtig | kronmark | 0 / 1 / 4 | 40 | Tag 1, 1, 1, 1, 1 | 78 | 3 % | 79 % | 1, 13 | 28 % | 82907 |
| Angreifer | kronmark | 0 / 2 / 3 | 40 | Tag 1, 1, 1, 1, 1 | 160 | 2 % | 78 % | 1, 9 | 29 % | 54949 |
| Wirtschaft | kronmark | 0 / 3 / 2 | 25 | Tag 1, 1, 1, 1, 1 | 79 | 4 % | 75 % | 1, 7 | 16 % | 115277 |
| Anfaenger | relaxed | 0 / 0 / 5 | 40 | Tag 1, 1, 1, 1, 1 | 102 | 6 % | 78 % | 1, 16 | 43 % | 57494 |

## Auffälligkeiten

- Vorsichtig: 79 % der gewonnenen Kämpfe kosten keine einzige Einheit. Kämpfe sind zu leicht.
- Vorsichtig: Median 1 Runden je Kampf, Ziel sind 2 bis 6.
- Vorsichtig: 28 % der Tage ohne Kampf, Bau, Mine oder neue Gegend. Zum Teil liegt das am Bot, bitte im Browser gegenprüfen.
- Angreifer: 78 % der gewonnenen Kämpfe kosten keine einzige Einheit. Kämpfe sind zu leicht.
- Angreifer: Median 1 Runden je Kampf, Ziel sind 2 bis 6.
- Angreifer: 29 % der Tage ohne Kampf, Bau, Mine oder neue Gegend. Zum Teil liegt das am Bot, bitte im Browser gegenprüfen.
- Angreifer: 1 von 5 Partien stehen mindestens 8 Tage still (Seed 11 ab Tag 21). Entweder fehlt dem Spieler ein Ziel oder dem Bot die Idee, im Browser prüfen.
- Wirtschaft: 75 % der gewonnenen Kämpfe kosten keine einzige Einheit. Kämpfe sind zu leicht.
- Wirtschaft: Median 1 Runden je Kampf, Ziel sind 2 bis 6.
- Anfaenger: 78 % der gewonnenen Kämpfe kosten keine einzige Einheit. Kämpfe sind zu leicht.
- Anfaenger: Median 1 Runden je Kampf, Ziel sind 2 bis 6.
- Anfaenger: 43 % der Tage ohne Kampf, Bau, Mine oder neue Gegend. Zum Teil liegt das am Bot, bitte im Browser gegenprüfen.
- Anfaenger gewinnt auf „relaxed“ 0 von 5 Partien, Ziel ist mindestens die Hälfte.

## Was die Bots benutzt haben

| Spielertyp | Aktionen über alle Seeds |
|---|---|
| Zufall | Einheiten-Faehigkeit 35, Mine 28, Forschung 23, Verteidigen oder Warten 17, Rekrutieren 10, Bau foundry 5, Bau sawmill 5, Bau watch 4, Bau barracks 3, Bau citadel 3, Bau market 3, Zauber haste 3, Bau silo 2, Bau spire 2, Bau range 1, Bau stable 1, Zauber bolt 1, Zauber ward 1 |
| Vorsichtig | Einheiten-Faehigkeit 114, Mine 104, Zauber bolt 103, Rekrutieren 49, Forschung 36, Bau barracks 5, Bau citadel 5, Bau foundry 5, Bau market 5, Bau range 5, Bau sawmill 5, Bau stable 5, Bau watch 5 |
| Angreifer | Einheiten-Faehigkeit 160, Zauber bolt 120, Mine 77, Forschung 40, Rekrutieren 27, Bau barracks 5, Bau market 5, Bau range 5, Bau sawmill 5, Bau stable 5, Bau watch 5, Bau spire 4 |
| Wirtschaft | Mine 105, Zauber bolt 98, Einheiten-Faehigkeit 87, Forschung 42, Rekrutieren 29, Bau barracks 5, Bau citadel 5, Bau foundry 5, Bau market 5, Bau range 5, Bau sawmill 5, Bau silo 5, Bau spire 5, Bau stable 5, Bau watch 5, Markt 3 |
| Anfaenger | Einheiten-Faehigkeit 66, Mine 65, Rekrutieren 56, Zauber bolt 41, Forschung 17, Bau barracks 5, Bau range 5, Bau watch 5 |
