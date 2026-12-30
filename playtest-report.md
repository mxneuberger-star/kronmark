# Automatischer Playtest-Bericht — Projekt Kronmark

Erzeugt von `npx tsx scripts/playtest-profiles.mts --write` · Solo, 84×84, höchstens 40 Tage, Seeds 3/11/27/42/77.
Die Zahlen gelten für diese Bots, nicht für Menschen. Spaß und Verständlichkeit misst nur der Browser-Playtest (Rolle playtester) oder ein echter Tester.

## Harte Fehler

Keine neuen: kein Absturz, kein blockiertes Fenster, Schadensvorschau = Ergebnis bei Angriff, Zauber und Fähigkeit, gleicher Seed = gleiches Ergebnis.
- Bekannt: P-01: 14 Partien betroffen, siehe team/befunde.md

## Ergebnis je Spielertyp

| Spielertyp | Stufe | Sieg / Niederlage / Tageslimit | Endtag (Median) | Erste sinnvolle Aktion | Kämpfe | davon verloren | Siege ohne Verlust | Runden je Kampf (Median, höchstens) | Tage ohne Fortschritt | Gold am Ende (Median) |
|---|---|---|---|---|---|---|---|---|---|---|
| Zufall | kronmark | 0 / 5 / 0 | 26 | Tag 1, 1, 1, 1, 1 | 53 | 34 % | 20 % | 3, 7 | 19 % | 17198 |
| Vorsichtig | kronmark | 0 / 1 / 4 | 40 | Tag 1, 1, 1, 1, 1 | 83 | 2 % | 63 % | 2, 12 | 23 % | 22365 |
| Angreifer | kronmark | 0 / 2 / 3 | 40 | Tag 1, 1, 1, 1, 1 | 189 | 2 % | 43 % | 2, 10 | 23 % | 25213 |
| Wirtschaft | kronmark | 0 / 2 / 3 | 40 | Tag 1, 1, 1, 1, 1 | 84 | 14 % | 57 % | 2, 11 | 17 % | 25478 |
| Anfaenger | relaxed | 0 / 0 / 5 | 40 | Tag 1, 1, 1, 1, 1 | 109 | 2 % | 67 % | 1, 16 | 39 % | 22566 |

## Auffälligkeiten

- Vorsichtig: 63 % der gewonnenen Kämpfe kosten keine einzige Einheit. Kämpfe sind zu leicht.
- Angreifer: 1 von 5 Partien stehen mindestens 8 Tage still (Seed 11 ab Tag 24). Entweder fehlt dem Spieler ein Ziel oder dem Bot die Idee, im Browser prüfen.
- Wirtschaft: 57 % der gewonnenen Kämpfe kosten keine einzige Einheit. Kämpfe sind zu leicht.
- Anfaenger: 67 % der gewonnenen Kämpfe kosten keine einzige Einheit. Kämpfe sind zu leicht.
- Anfaenger: Median 1 Runden je Kampf, Ziel sind 2 bis 6.
- Anfaenger: 39 % der Tage ohne Kampf, Bau, Mine oder neue Gegend. Zum Teil liegt das am Bot, bitte im Browser gegenprüfen.
- Anfaenger gewinnt auf „relaxed“ 0 von 5 Partien, Ziel ist mindestens die Hälfte.

## Was die Bots benutzt haben

| Spielertyp | Aktionen über alle Seeds |
|---|---|
| Zufall | Einheiten-Faehigkeit 48, Verteidigen oder Warten 35, Mine 33, Forschung 20, Rekrutieren 13, Bau foundry 5, Bau market 5, Bau sawmill 5, Bau watch 5, Zauber bolt 5, Bau barracks 4, Bau range 4, Bau silo 4, Bau citadel 3, Bau spire 2, Zauber haste 2, Bau stable 1, Zauber bless 1, Zauber shatter 1 |
| Vorsichtig | Einheiten-Faehigkeit 155, Zauber bolt 124, Mine 117, Rekrutieren 50, Forschung 34, Bau barracks 5, Bau citadel 5, Bau foundry 5, Bau market 5, Bau range 5, Bau sawmill 5, Bau stable 5, Bau watch 5 |
| Angreifer | Einheiten-Faehigkeit 254, Zauber bolt 136, Mine 111, Forschung 42, Rekrutieren 28, Bau barracks 5, Bau market 5, Bau range 5, Bau sawmill 5, Bau spire 5, Bau stable 5, Bau watch 5 |
| Wirtschaft | Zauber bolt 142, Einheiten-Faehigkeit 137, Mine 123, Forschung 47, Rekrutieren 45, Markt 12, Bau barracks 5, Bau citadel 5, Bau foundry 5, Bau market 5, Bau range 5, Bau sawmill 5, Bau silo 5, Bau spire 5, Bau stable 5, Bau watch 5 |
| Anfaenger | Einheiten-Faehigkeit 78, Mine 68, Rekrutieren 55, Zauber bolt 44, Forschung 16, Bau barracks 5, Bau range 5, Bau watch 5 |
