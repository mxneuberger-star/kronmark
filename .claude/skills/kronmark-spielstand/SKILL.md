---
name: kronmark-spielstand
description: Aufbau des Spielstands in Kronmark erweitern oder umstellen, ohne alte Spielstände zu zerstören. Nutzen bei jedem neuen Feld im Typ Game und vor großen Umbauten wie dem Wechsel auf Sechseckfelder.
---

# Spielstand erweitern

1. Lesen: `serializeSave` und `verifyAndParseSave` in `src/game/engine.ts`, dazu die Lehren mit `npm run -s wissen -- suche spielstand`.
2. **Neues Feld ist freiwillig** (`feld?:`). Fehlt es, gilt ein fester Standardwert, der das alte Verhalten ergibt. Nichts umbenennen, nichts umdeuten.
3. **Vor der Änderung** mit dem alten Stand einen echten Spielstand sichern: nach `scripts/fixtures/saves/`, Name nennt den Stand. `verify-kronmark.mts` lädt jede Datei dort und spielt einen Tag weiter. Vorhandene Dateien nie ändern.
4. Eigene Prüfung in `scripts/pruefungen/`: alter Stand laden, speichern, wieder laden. Kein vorhandener Wert geht verloren (Lehre F-31: Bedeutung vergleichen, nicht die ganze Datei). Danach gleicher Seed, gleiches Ergebnis.
5. Größe prüfen, Grenzen in `budgets.json` (`saveSize…`).
6. Im Browser: alten Stand laden, einen Tag spielen, speichern, Seite neu laden.

**Lässt sich ein alter Stand nicht übersetzen** (anderes Spielfeld): Die Partie läuft mit den alten Regeln zu Ende, nur neue Partien nutzen die neuen. Den Stand nie still verwerfen. Geht auch das nicht, entscheidet Max.
