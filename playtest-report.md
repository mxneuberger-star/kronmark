# Automatischer Playtest-Bericht — Projekt Kronmark

Erzeugt von `npx tsx scripts/playtest-profiles.mts --write` · Solo, 84×84, höchstens 40 Tage, Seeds 3/11/27/42/77.
Die Zahlen gelten für diese Bots, nicht für Menschen. Spaß und Verständlichkeit misst nur der Browser-Playtest (Rolle playtester) oder ein echter Tester.

## Harte Fehler

Keine neuen: kein Absturz, kein blockiertes Fenster, Schadensvorschau = Ergebnis bei Angriff, Zauber und Fähigkeit, gleicher Seed = gleiches Ergebnis.
- Bekannt: P-01: 15 Partien betroffen, siehe team/befunde.md

## Ergebnis je Spielertyp

| Spielertyp | Stufe | Sieg / Niederlage / Tageslimit | Endtag (Median) | Erste sinnvolle Aktion | Kämpfe | davon verloren | Siege ohne Verlust | Runden je Kampf (Median, höchstens) | Tage ohne Fortschritt | Gold am Ende (Median) |
|---|---|---|---|---|---|---|---|---|---|---|
| Zufall | kronmark | 0 / 5 / 0 | 26 | Tag 1, 1, 1, 1, 1 | 48 | 40 % | 21 % | 2, 6 | 24 % | 19860 |
| Vorsichtig | kronmark | 0 / 0 / 5 | 40 | Tag 1, 1, 1, 1, 1 | 91 | 7 % | 61 % | 2, 12 | 19 % | 25546 |
| Angreifer | kronmark | 0 / 1 / 4 | 40 | Tag 1, 1, 1, 1, 1 | 200 | 2 % | 47 % | 2, 12 | 20 % | 24276 |
| Wirtschaft | kronmark | 0 / 3 / 2 | 29 | Tag 1, 1, 1, 1, 1 | 73 | 4 % | 57 % | 1, 8 | 23 % | 23395 |
| Anfaenger | relaxed | 0 / 0 / 5 | 40 | Tag 1, 1, 1, 1, 1 | 109 | 7 % | 67 % | 1, 12 | 37 % | 20377 |

## Auffälligkeiten

- Vorsichtig: 61 % der gewonnenen Kämpfe kosten keine einzige Einheit. Kämpfe sind zu leicht.
- Angreifer: 1 von 5 Partien stehen mindestens 8 Tage still (Seed 11 ab Tag 24). Entweder fehlt dem Spieler ein Ziel oder dem Bot die Idee, im Browser prüfen.
- Wirtschaft: 57 % der gewonnenen Kämpfe kosten keine einzige Einheit. Kämpfe sind zu leicht.
- Wirtschaft: Median 1 Runden je Kampf, Ziel sind 2 bis 6.
- Wirtschaft: 1 von 5 Partien stehen mindestens 8 Tage still (Seed 42 ab Tag 29). Entweder fehlt dem Spieler ein Ziel oder dem Bot die Idee, im Browser prüfen.
- Anfaenger: 67 % der gewonnenen Kämpfe kosten keine einzige Einheit. Kämpfe sind zu leicht.
- Anfaenger: Median 1 Runden je Kampf, Ziel sind 2 bis 6.
- Anfaenger: 37 % der Tage ohne Kampf, Bau, Mine oder neue Gegend. Zum Teil liegt das am Bot, bitte im Browser gegenprüfen.
- Anfaenger gewinnt auf „relaxed“ 0 von 5 Partien, Ziel ist mindestens die Hälfte.

## Was die Bots benutzt haben

| Spielertyp | Aktionen über alle Seeds |
|---|---|
| Zufall | Einheiten-Faehigkeit 40, Mine 27, Verteidigen oder Warten 21, Forschung 20, Rekrutieren 9, Bau foundry 5, Bau market 5, Bau sawmill 5, Bau watch 5, Zauber bolt 5, Bau silo 4, Bau barracks 3, Bau citadel 3, Bau range 3, Zauber haste 3, Bau spire 1, Bau stable 1 |
| Vorsichtig | Einheiten-Faehigkeit 180, Mine 153, Zauber bolt 150, Rekrutieren 62, Forschung 34, Bau barracks 5, Bau citadel 5, Bau foundry 5, Bau market 5, Bau range 5, Bau sawmill 5, Bau stable 5, Bau watch 5 |
| Angreifer | Einheiten-Faehigkeit 260, Zauber bolt 137, Mine 121, Forschung 42, Rekrutieren 25, Bau barracks 5, Bau market 5, Bau range 5, Bau sawmill 5, Bau spire 5, Bau stable 5, Bau watch 5 |
| Wirtschaft | Zauber bolt 112, Einheiten-Faehigkeit 109, Mine 98, Forschung 43, Rekrutieren 37, Markt 12, Bau barracks 5, Bau citadel 5, Bau foundry 5, Bau market 5, Bau range 5, Bau sawmill 5, Bau silo 5, Bau spire 5, Bau stable 5, Bau watch 5 |
| Anfaenger | Einheiten-Faehigkeit 71, Mine 69, Rekrutieren 56, Zauber bolt 38, Forschung 16, Bau barracks 5, Bau range 5, Bau watch 5 |
