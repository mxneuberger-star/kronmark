# Automatischer Playtest-Bericht — Projekt Kronmark

Erzeugt von `npx tsx scripts/playtest-profiles.mts --write` · Solo, 84×84, höchstens 40 Tage, Seeds 3/11/27/42/77.
Die Zahlen gelten für diese Bots, nicht für Menschen. Spaß und Verständlichkeit misst nur der Browser-Playtest (Rolle playtester) oder ein echter Tester.

## Harte Fehler

Keine neuen: kein Absturz, kein blockiertes Fenster, Schadensvorschau = Ergebnis bei Angriff, Zauber und Fähigkeit, gleicher Seed = gleiches Ergebnis.
- Bekannt: P-01: 14 Partien betroffen, siehe team/befunde.md

## Ergebnis je Spielertyp

| Spielertyp | Stufe | Sieg / Niederlage / Tageslimit | Endtag (Median) | Erste sinnvolle Aktion | Kämpfe | davon verloren | Siege ohne Verlust | Runden je Kampf (Median, höchstens) | Tage ohne Fortschritt | Gold am Ende (Median) |
|---|---|---|---|---|---|---|---|---|---|---|
| Zufall | kronmark | 0 / 4 / 1 | 28 | Tag 1, 1, 1, 1, 1 | 58 | 48 % | 37 % | 2, 8 | 15 % | 18058 |
| Vorsichtig | kronmark | 0 / 2 / 3 | 40 | Tag 1, 1, 1, 1, 1 | 76 | 3 % | 85 % | 1, 11 | 17 % | 25493 |
| Angreifer | kronmark | 0 / 5 / 0 | 25 | Tag 1, 1, 1, 1, 1 | 141 | 1 % | 81 % | 1, 4 | 13 % | 23112 |
| Wirtschaft | kronmark | 0 / 2 / 3 | 40 | Tag 1, 1, 1, 1, 1 | 76 | 4 % | 78 % | 1, 8 | 17 % | 24555 |
| Anfaenger | relaxed | 0 / 0 / 5 | 40 | Tag 1, 1, 1, 1, 1 | 108 | 6 % | 81 % | 1, 16 | 42 % | 20281 |

## Auffälligkeiten

- Vorsichtig: 85 % der gewonnenen Kämpfe kosten keine einzige Einheit. Kämpfe sind zu leicht.
- Vorsichtig: Median 1 Runden je Kampf, Ziel sind 2 bis 6.
- Angreifer: 81 % der gewonnenen Kämpfe kosten keine einzige Einheit. Kämpfe sind zu leicht.
- Angreifer: Median 1 Runden je Kampf, Ziel sind 2 bis 6.
- Wirtschaft: 78 % der gewonnenen Kämpfe kosten keine einzige Einheit. Kämpfe sind zu leicht.
- Wirtschaft: Median 1 Runden je Kampf, Ziel sind 2 bis 6.
- Wirtschaft: 1 von 5 Partien stehen mindestens 8 Tage still (Seed 27 ab Tag 27). Entweder fehlt dem Spieler ein Ziel oder dem Bot die Idee, im Browser prüfen.
- Anfaenger: 81 % der gewonnenen Kämpfe kosten keine einzige Einheit. Kämpfe sind zu leicht.
- Anfaenger: Median 1 Runden je Kampf, Ziel sind 2 bis 6.
- Anfaenger: 42 % der Tage ohne Kampf, Bau, Mine oder neue Gegend. Zum Teil liegt das am Bot, bitte im Browser gegenprüfen.
- Anfaenger gewinnt auf „relaxed“ 0 von 5 Partien, Ziel ist mindestens die Hälfte.

## Was die Bots benutzt haben

| Spielertyp | Aktionen über alle Seeds |
|---|---|
| Zufall | Einheiten-Faehigkeit 52, Mine 35, Forschung 24, Verteidigen oder Warten 17, Rekrutieren 6, Bau barracks 5, Bau citadel 5, Bau foundry 5, Bau market 5, Bau sawmill 5, Bau watch 5, Zauber bolt 5, Bau stable 4, Bau silo 3, Bau range 2, Bau spire 2, Zauber shatter 2, Zauber haste 1, Zauber slow 1 |
| Vorsichtig | Mine 113, Einheiten-Faehigkeit 103, Zauber bolt 89, Rekrutieren 40, Forschung 35, Bau barracks 5, Bau citadel 5, Bau foundry 5, Bau market 5, Bau range 5, Bau sawmill 5, Bau stable 5, Bau watch 5 |
| Angreifer | Einheiten-Faehigkeit 169, Zauber bolt 97, Mine 89, Forschung 22, Rekrutieren 14, Bau barracks 5, Bau market 5, Bau range 5, Bau sawmill 5, Bau spire 5, Bau stable 5, Bau watch 5 |
| Wirtschaft | Mine 109, Einheiten-Faehigkeit 103, Zauber bolt 103, Forschung 46, Rekrutieren 39, Markt 13, Bau barracks 5, Bau citadel 5, Bau foundry 5, Bau market 5, Bau range 5, Bau sawmill 5, Bau silo 5, Bau spire 5, Bau stable 5, Bau watch 5 |
| Anfaenger | Mine 62, Einheiten-Faehigkeit 60, Rekrutieren 56, Zauber bolt 40, Forschung 20, Bau barracks 5, Bau range 5, Bau watch 5 |
