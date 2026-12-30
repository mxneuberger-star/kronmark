# Automatischer Playtest-Bericht — Projekt Kronmark

Erzeugt von `npx tsx scripts/playtest-profiles.mts --write` · Solo, 84×84, höchstens 40 Tage, Seeds 3/11/27/42/77.
Die Zahlen gelten für diese Bots, nicht für Menschen. Spaß und Verständlichkeit misst nur der Browser-Playtest (Rolle playtester) oder ein echter Tester.

## Harte Fehler

Keine neuen: kein Absturz, kein blockiertes Fenster, Schadensvorschau = Ergebnis bei Angriff, Zauber und Fähigkeit, gleicher Seed = gleiches Ergebnis.
- Bekannt: P-01: 17 Partien betroffen, siehe team/befunde.md

## Ergebnis je Spielertyp

| Spielertyp | Stufe | Sieg / Niederlage / Tageslimit | Endtag (Median) | Erste sinnvolle Aktion | Kämpfe | davon verloren | Siege ohne Verlust | Runden je Kampf (Median, höchstens) | Tage ohne Fortschritt | Gold am Ende (Median) |
|---|---|---|---|---|---|---|---|---|---|---|
| Zufall | kronmark | 0 / 5 / 0 | 25 | Tag 1, 1, 1, 1, 1 | 55 | 36 % | 17 % | 3, 7 | 18 % | 21134 |
| Vorsichtig | kronmark | 0 / 2 / 3 | 40 | Tag 1, 1, 1, 1, 1 | 80 | 5 % | 59 % | 2, 16 | 17 % | 25012 |
| Angreifer | kronmark | 0 / 3 / 2 | 25 | Tag 1, 1, 1, 1, 1 | 125 | 2 % | 43 % | 2, 6 | 29 % | 21277 |
| Wirtschaft | kronmark | 0 / 3 / 2 | 25 | Tag 1, 1, 1, 1, 1 | 68 | 4 % | 54 % | 2, 16 | 20 % | 26029 |
| Anfaenger | relaxed | 0 / 0 / 5 | 40 | Tag 1, 1, 1, 1, 1 | 110 | 4 % | 69 % | 1, 12 | 41 % | 20771 |

## Auffälligkeiten

- Vorsichtig: 59 % der gewonnenen Kämpfe kosten keine einzige Einheit. Kämpfe sind zu leicht.
- Angreifer: 29 % der Tage ohne Kampf, Bau, Mine oder neue Gegend. Zum Teil liegt das am Bot, bitte im Browser gegenprüfen.
- Angreifer: 2 von 5 Partien stehen mindestens 8 Tage still (Seed 11 ab Tag 24, Seed 42 ab Tag 27). Entweder fehlt dem Spieler ein Ziel oder dem Bot die Idee, im Browser prüfen.
- Wirtschaft: 54 % der gewonnenen Kämpfe kosten keine einzige Einheit. Kämpfe sind zu leicht.
- Wirtschaft: 1 von 5 Partien stehen mindestens 8 Tage still (Seed 27 ab Tag 27). Entweder fehlt dem Spieler ein Ziel oder dem Bot die Idee, im Browser prüfen.
- Anfaenger: 69 % der gewonnenen Kämpfe kosten keine einzige Einheit. Kämpfe sind zu leicht.
- Anfaenger: Median 1 Runden je Kampf, Ziel sind 2 bis 6.
- Anfaenger: 41 % der Tage ohne Kampf, Bau, Mine oder neue Gegend. Zum Teil liegt das am Bot, bitte im Browser gegenprüfen.
- Anfaenger gewinnt auf „relaxed“ 0 von 5 Partien, Ziel ist mindestens die Hälfte.

## Was die Bots benutzt haben

| Spielertyp | Aktionen über alle Seeds |
|---|---|
| Zufall | Einheiten-Faehigkeit 48, Verteidigen oder Warten 30, Mine 28, Forschung 23, Rekrutieren 14, Bau market 5, Bau sawmill 5, Zauber bolt 5, Bau barracks 4, Bau foundry 4, Bau silo 4, Bau watch 4, Bau citadel 3, Bau range 3, Zauber haste 3, Zauber slow 3, Bau spire 2, Bau stable 2, Zauber bless 1 |
| Vorsichtig | Einheiten-Faehigkeit 145, Zauber bolt 120, Mine 106, Rekrutieren 48, Forschung 30, Bau barracks 5, Bau citadel 5, Bau foundry 5, Bau market 5, Bau range 5, Bau sawmill 5, Bau stable 5, Bau watch 5 |
| Angreifer | Einheiten-Faehigkeit 168, Zauber bolt 98, Mine 86, Forschung 31, Rekrutieren 23, Bau barracks 5, Bau market 5, Bau range 5, Bau sawmill 5, Bau spire 5, Bau stable 5, Bau watch 5 |
| Wirtschaft | Zauber bolt 109, Mine 92, Einheiten-Faehigkeit 90, Forschung 41, Rekrutieren 28, Markt 12, Bau barracks 5, Bau citadel 5, Bau foundry 5, Bau market 5, Bau range 5, Bau sawmill 5, Bau silo 5, Bau spire 5, Bau stable 5, Bau watch 5 |
| Anfaenger | Einheiten-Faehigkeit 72, Mine 64, Rekrutieren 55, Zauber bolt 43, Forschung 21, Bau barracks 5, Bau range 5, Bau watch 5 |
