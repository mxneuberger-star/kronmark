---
name: kronmark-datei-einbauen
description: Bild, Ton, Schrift oder Modell in Kronmark einbauen, mit geprüfter Lizenz, Größe und Eintrag in CREDITS.md. Nutzen, sobald eine neue Datei nach public/game soll.
---

# Datei einbauen

1. **Lizenz an der Quelle lesen**, nicht im Suchergebnis. Sie muss zweierlei erlauben: Verkauf im Spiel **und** offenes Ablegen in diesem öffentlichen Repository. CC0 und Eigenproduktion erfüllen beides. Quellen mit Urteil: `team/werkzeuge.md`. Unklar heißt nein, Eintrag in `HUMAN-TODO.md`.
2. Erzeugte Bilder und Töne: Bedingungen des Werkzeugs prüfen (kostenlose Zugänge verbieten oft den Verkauf). Kosten nur mit freigegebenem Betrag von Max.
3. **Stil:** gemalt, düster, gedeckt. Neben vorhandene Bilder legen und ansehen, bevor es eingebaut wird.
4. **Größe:** Bilder als WebP, unter 250 KB je Datei. Gesamtgrenze in `budgets.json`, vorher `du -sb public/game`.
5. Zeile in `CREDITS.md`: Pfad, Art und Maße, Quelle mit Adresse, Lizenz, Autor, Datum.
6. **Wird es wirklich benutzt?** Im Browser bei 1366×768 und 1920×1080 zeigen. Geladen, aber nie gezeichnet, zählt als nicht eingebaut (Lehre F-07).
7. Vorhandene Dateien nicht ersetzen oder löschen, ohne dass Max Ja gesagt hat.
