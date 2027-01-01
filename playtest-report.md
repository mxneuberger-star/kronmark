# Automatischer Playtest-Bericht — Projekt Kronmark

Erzeugt von `npx tsx scripts/playtest-profiles.mts --write` · Solo, 84×84, höchstens 40 Tage, Seeds 3/11/27/42/77.
Die Zahlen gelten für diese Bots, nicht für Menschen. Spaß und Verständlichkeit misst nur der Browser-Playtest (Rolle playtester) oder ein echter Tester.

## Harte Fehler

Keine neuen: kein Absturz, kein blockiertes Fenster, Schadensvorschau = Ergebnis bei Angriff, Zauber und Fähigkeit, gleicher Seed = gleiches Ergebnis.
- Bekannt: P-01: 14 Partien betroffen, siehe team/befunde.md

## Ergebnis je Spielertyp

| Spielertyp | Stufe | Sieg / Niederlage / Tageslimit | Endtag (Median) | Erste sinnvolle Aktion | Kämpfe | davon verloren | Siege ohne Verlust | Runden je Kampf (Median, höchstens) | Tage ohne Fortschritt | Gold am Ende (Median) |
|---|---|---|---|---|---|---|---|---|---|---|
| Zufall | kronmark | 0 / 5 / 0 | 26 | Tag 1, 1, 1, 1, 1 | 48 | 48 % | 12 % | 3, 7 | 15 % | 9758 |
| Vorsichtig | kronmark | 0 / 1 / 4 | 40 | Tag 1, 1, 1, 1, 1 | 79 | 11 % | 44 % | 2, 15 | 26 % | 22540 |
| Angreifer | kronmark | 0 / 2 / 3 | 40 | Tag 1, 1, 1, 1, 1 | 125 | 12 % | 26 % | 2, 12 | 25 % | 20974 |
| Wirtschaft | kronmark | 0 / 2 / 3 | 40 | Tag 1, 1, 1, 1, 1 | 78 | 18 % | 34 % | 2, 12 | 20 % | 25083 |
| Anfaenger | relaxed | 0 / 0 / 5 | 40 | Tag 1, 1, 1, 1, 1 | 108 | 3 % | 61 % | 1, 18 | 40 % | 21972 |

## Auffälligkeiten

- Vorsichtig: 26 % der Tage ohne Kampf, Bau, Mine oder neue Gegend. Zum Teil liegt das am Bot, bitte im Browser gegenprüfen.
- Angreifer: 1 von 5 Partien stehen mindestens 8 Tage still (Seed 11 ab Tag 22). Entweder fehlt dem Spieler ein Ziel oder dem Bot die Idee, im Browser prüfen.
- Anfaenger: 61 % der gewonnenen Kämpfe kosten keine einzige Einheit. Kämpfe sind zu leicht.
- Anfaenger: Median 1 Runden je Kampf, Ziel sind 2 bis 6.
- Anfaenger: 40 % der Tage ohne Kampf, Bau, Mine oder neue Gegend. Zum Teil liegt das am Bot, bitte im Browser gegenprüfen.
- Anfaenger gewinnt auf „relaxed“ 0 von 5 Partien, Ziel ist mindestens die Hälfte.

## Was die Bots benutzt haben

| Spielertyp | Aktionen über alle Seeds |
|---|---|
| Zufall | Einheiten-Faehigkeit 50, Verteidigen oder Warten 27, Mine 25, Forschung 14, Bau foundry 5, Bau market 5, Bau sawmill 5, Bau watch 5, Rekrutieren 5, Zauber ward 4, Bau barracks 3, Bau citadel 3, Bau range 3, Zauber bolt 3, Bau silo 2, Bau stable 1 |
| Vorsichtig | Einheiten-Faehigkeit 154, Zauber bolt 138, Mine 121, Rekrutieren 59, Forschung 26, Bau barracks 5, Bau citadel 5, Bau foundry 5, Bau market 5, Bau range 5, Bau sawmill 5, Bau stable 5, Bau watch 5 |
| Angreifer | Einheiten-Faehigkeit 171, Zauber bolt 147, Mine 100, Rekrutieren 47, Forschung 26, Bau barracks 5, Bau market 5, Bau range 5, Bau sawmill 5, Bau spire 5, Bau stable 5, Bau watch 5 |
| Wirtschaft | Zauber bolt 144, Einheiten-Faehigkeit 128, Mine 120, Forschung 48, Rekrutieren 48, Markt 11, Bau barracks 5, Bau citadel 5, Bau foundry 5, Bau market 5, Bau range 5, Bau sawmill 5, Bau silo 5, Bau spire 5, Bau stable 5, Bau watch 5 |
| Anfaenger | Einheiten-Faehigkeit 74, Mine 65, Rekrutieren 58, Zauber bolt 48, Forschung 16, Bau barracks 5, Bau range 5, Bau watch 5 |
