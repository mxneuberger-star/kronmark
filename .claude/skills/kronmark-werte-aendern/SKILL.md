---
name: kronmark-werte-aendern
description: Spielwerte in Kronmark ändern (Schaden, Kosten, Erträge, Preise, Schwierigkeit) und belegen, dass es besser wurde. Nutzen vor jeder Änderung an Zahlen in content.ts oder engine.ts.
---

# Werte ändern

1. Den Wert überall suchen: `grep -n` in `src/game` und in den Anzeigetexten. Dieselbe Sache kann zwei Tabellen haben. Beispiel P-37: `MARKET` und `MARKET_BASE_PRICE` widersprachen sich und ergaben eine Geldmaschine.
2. Kriterium in Spielerworten und als Zahl festhalten, Zielwerte je Schwierigkeitsgrad stehen in `decisions.md`.
3. Vorher messen: `npx tsx scripts/measure-balance.mts > artifacts/vorher.txt`.
4. **Eine** Stellschraube ändern. Namen und Schlüssel bleiben, sonst laden alte Spielstände nicht.
5. Nachher messen, vergleichen mit `diff`. Bei Preisen zusätzlich den Kreislauf prüfen: kaufen, umwandeln, verkaufen darf nie Gewinn ohne Aufwand geben.
6. Prüfung in `scripts/pruefungen/`, die ohne die Änderung fehlschlägt. Anzeige und Vorschau nennen denselben Wert wie die Engine.
7. `npm run -s playtest -- --write`, dann Zeile in `decisions.md`: alt, neu, Messwerte, was nur am Bot liegt.

Verbessert sich die Messgröße nicht, zurücknehmen statt nachlegen.
