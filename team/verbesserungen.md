# Verbesserungen der Arbeitsweise

Regeln in `TEAM.md`, K5. Immer nur eine laufende Änderung, neueste oben. Ergebnis: `läuft`, `gewirkt` oder `zurückgenommen`, mit Zahl.

| Seit | Bremse, gemessen | Änderung | Woran wir Erfolg messen | Prüfen am | Ergebnis |
|---|---|---|---|---|---|
| 2027-01-02 | Die Sperre gegen direktes Schreiben auf main wirkte in Cloud-Threads nicht, niemand merkte es. Für große Änderungen gab es keinen festgehaltenen Plan | Git-Sperre, die jeder mit `npm ci` oder `wissen` einschaltet, und ein Kurzplan im Pull Request | Kein direkter Push auf main; der Prüfer findet mindestens einmal eine Abweichung vom Kurzplan, sonst kommt der Kurzplan wieder raus | nach den nächsten zwei großen Paketen, spätestens 2027-01-16 | läuft |
| 2027-01-02 | Max: Tokens zu schnell weg. Der volle Lauf war je Paket doppelt vorgesehen (Erbauer und GitHub), teils lief er beim Prüfer noch einmal; dazu zwei Pakete zugleich und drei Tester je Runde | Ein Paket zur Zeit mit zwei bis drei zusammengehörigen Dingen, ein voller Lauf nur auf GitHub, ein Tester, Prüfung nach Risiko, Tagesrunde ruht, solange etwas im Bau ist | Je Paket ein voller Lauf und höchstens ein Tester; `npm run -s tempo`: Dauer je Paket sinkt; `durchgerutscht` steigt nicht | nach den nächsten zwei Paketen, spätestens 2027-01-09 | bleibt, am 2027-01-02 nach PR 51 und 52 bewertet: volle Läufe am Pull Request 2 und 1 (PR 42 und 43: 3 und 5; PR 48 und 49 schon vorher je 1), kein Tester-Helfer, 13 und 12 min bis zur Übernahme. Der zweite Lauf bei PR 51 kam durch eine Lücke, die der Prüfer fand. `durchgerutscht` noch offen, bis Max beide gespielt hat |
| 2026-12-30 | Tester meldeten nichts Blockierendes, Max fand fünf Punkte beim ersten Spielen (P-55 bis P-59) | Pflichtfragen zu Ruckeln, Erkennbarkeit, Kampflänge und Klickgefühl in den Testerrollen | Die Tester nennen in der nächsten Runde von selbst mindestens drei dieser fünf Punkte | 2026-12-31 | läuft; erster Hinweis am 30.12.: tester-aufbau nannte Orte, Besitzer und Ruckeln von selbst |

## Nächste Kandidaten
- Jeder Helfer startet mit rund 75.000 Tokens Vorlauf. Geändert: Werkzeugliste je Rolle (`tools:`). Zahl: Startgröße eines Helfers in einer neuen Sitzung, Ziel unter 20.000. In der laufenden Sitzung griff die Änderung nicht.
- Stillstand durch das Nutzungslimit (am 2026-12-30 dreimal): Wirkt „höchstens zwei Threads bauen gleichzeitig“? Zahl: Stunden Stillstand je Tag.
- Bildrate auf Max’ echten Geräten fehlt, wir messen nur ohne Grafikkarte. Idee: Anzeige der Bildrate im Spiel, die Max ablesen kann.
