---
name: kronmark-tagesrunde
description: Tägliche Entwicklungsrunde für Kronmark. Tester spielen, Entwickler werten die Kritik aus und verbessern das Spiel, Prüfer kontrollieren, Max bekommt einen Pull Request. Nutzen, wenn die Tagesroutine startet oder Max eine Spieltest- oder Verbesserungsrunde möchte.
---

# Tagesrunde

Du bist kronmark-captain und führst die Runde. Es gelten `CLAUDE.md` und `TEAM.md`. Diese Runde nutzt ausdrücklich Unteragenten aus `.claude/agents/`: einen Tester und den `auditor`, nie gleichzeitig. Alles andere machst du selbst, die Rollen sind dann Blickwinkel. Die Sicherheitsregeln von Max in `CLAUDE.md` gelten hier ohne Ausnahme: Die Freigabe zum Livestellen erlaubt kein Entfernen, Umbenennen oder Neuschreiben. Sparregeln in `TEAM.md`, „Sparsam arbeiten“.

## 1. Lage (kurz)
- `git fetch origin`, vom aktuellen `origin/main` starten, `npm ci`.
- `npm run -s wissen -- lage`. Offene Pull Requests der Tagesrunde und Antworten von Max ansehen.
- **Max’ Spielkritik zuerst:** Offene Zeilen mit „Max“ in `team/befunde.md` (ausführlich im Projektgedächtnis, `/spielkritik-max.md`) sind Thema der Runde, in dieser Reihenfolge und vor eigenen Ideen. Zu ist ein Punkt erst, wenn Max ihn nach dem Livestellen nicht mehr bemängelt. Der nächste beginnt erst, wenn der vorige live ist.
- **Zuerst prüfen, ob etwas im Bau ist:** Ist irgendein Paket mit Spielcode offen oder in einem Thread in Arbeit, beginnt die Runde nichts Neues und endet hier, ohne Tester und ohne Testlauf. Ausnahme: ein liegen gebliebenes Paket der Tagesrunde, an dem kein anderer Thread arbeitet, das wird fertiggestellt. Nur eine heute fällige Bewertung in `team/verbesserungen.md` (K5) wird noch erledigt.
- Kommt eine laufende Arbeit eines anderen Zweigs derselben Datei in die Quere, anderen Punkt wählen.
- `npm run -s gate`. Ist main rot, ist das der erste Punkt des Tages.

## 2. Spielen
- Spiel bauen und starten (Befehle in `CLAUDE.md`), Adresse an die Tester geben.
- Einen Tester starten: Mo und Sa `playtester`, Di und Fr `tester-taktiker`, Mi und Do `tester-aufbau`, So `tester-handy`. Passt Max’ offene Kritik besser zu einem anderen, diesen. Im Auftrag stehen nur: Adresse, Schwerpunkt des Tages, Screenshot-Ordner unter `artifacts/`, Funk-Format. Keine bekannten Fehler, keine Projektdokumente.
- Schwerpunkt wechselt: Mo Erststart und Menü, Di Kampf, Mi Karte und Animation, Do Stadt und Wirtschaft, Fr Mittelspiel ab Tag 15, Sa Texte und Welt, So Gesamteindruck. Offene Kritik von Max geht vor.
- Währenddessen `npm run -s playtest -- --write` und mit dem letzten Bericht vergleichen (`git diff playtest-report.md`).

## 3. Auswerten
- Befunde gegen `team/befunde.md` abgleichen, Doppeltes zusammenlegen, neue Nummern vergeben. Kommt ein geschlossener Befund wieder, zählt er als `durchgerutscht` und braucht einen Test.
- Je Kandidat fragt der captain den Verantwortlichen nach Ursache mit Datei:Zeile und Aufwand. Widerspruch mit Beleg ist erwünscht.
- `spieldesigner` legt als Spielleitung das eine Ziel des Updates fest und lehnt ab, was nicht darauf einzahlt.
- Ein Paket aus zwei bis drei zusammengehörigen Punkten schnüren (Reihenfolge in `TEAM.md`). Zu jedem den Satz „Der Spieler sieht danach …“ und ein Abnahmekriterium.
- Lohnt nichts: Spiel nicht ändern. Befunde und Retro in den offenen Pull Request der Tagesrunde schreiben, sonst in einen neuen („nur Befunde“), damit sie erhalten bleiben. Max in zwei Sätzen Bescheid geben.

## 4. Verändern
- Je Punkt ein Verantwortlicher im eigenen Worktree, ein Commit, ein Test, der vorher fehlschlägt. Teilen sich Punkte eine Datei, nacheinander.
- Neue Methode nötig: gezielt recherchieren, Quelle und Kern ins Playbook. Kostenpflichtige Erzeugung (Bilder, Ton, Video, 3D) nur, wenn Max für diesen Zweck einen Betrag freigegeben hat.
- Werkzeug nach Bedarf, sonst keins laden:

| Punkt | Werkzeug, falls vorhanden |
|---|---|
| Menü, Schrift, Fenster | Skills `ui-design-review:review` und `frontend-design` |
| Fehler unklarer Ursache | Skill `superpowers:systematic-debugging` |
| Bibliothek (Three.js, Vite, React) | Context7, sonst offizielle Doku per Websuche |
| Spielmethode, Vorbild | `npm run -s wissen -- suche`, dann erst Websuche |
| Bilder, Töne, Modelle | Skill `kronmark-datei-einbauen` |
| Spielwerte | Skill `kronmark-werte-aendern` |
| Neues Feld im Spielstand | Skill `kronmark-spielstand` |
- Bricht das Nutzungslimit die Runde ab: angefangenen Zweig sichern, nichts live stellen, was nicht alle Belege hat, beim nächsten Start dort weitermachen.

## 5. Kontrollieren
- K1 `npm run -s gate` und die betroffene Browser-Prüfung, danach nur Rotes wiederholen. Den vollen Lauf macht GitHub am Pull Request, einmal.
- K2 `auditor` mit Auftrag, Kriterium und Diff, ohne Begründung des Entwicklers.
- K3 nur bei sichtbaren Änderungen: neu bauen, der Tester spielt das ganze Paket einmal nach.
- Höchstens zwei Versuche je Punkt, dann herausnehmen und Grund notieren. Lieber ein fertiger Punkt als drei halbe.

## 6. Abschließen
- `team/befunde.md`, `STATE.md`, `CHANGELOG.md`, bei Bedarf Lernlog und Playbook. Funk-Datei des Tages mit `UEBERGABE` und `RETRO`. Dann der Verbesserungskreislauf K5 aus `TEAM.md`: täglich kurz, sonntags mit Zahlen, Ergebnis in `team/verbesserungen.md`. Zuletzt das Team-Briefing im Projektgedächtnis (`/team-briefing.md`) pflegen: prüfen, kürzen, und was geht in automatische Prüfungen überführen.
- Fortschrittsseite für Max (Artefakt `1e71d351-230a-4055-93dc-2440639a151f`): nur `fortschritt/fortschritt.json` ändern, dann mit `publish_files` als `fortschritt.json` aktualisieren, `index.html` nie. `stand` immer (Berliner Zeit); `s: "fertig"` nur, wenn auf main und geprüft, mit `beleg`; `messwerte` aus `artifacts/gate/ergebnis.json` und Messlauf; `erkenntnisse` neueste zuerst, höchstens 6. Meilensteine nur ergänzen, nie löschen. Keine geschätzten Prozente, keine Fachkürzel.
- Ein Pull Request, Titel beginnt mit `Tagesrunde <Datum>:`. Text: was der Spieler jetzt sieht, Vorher- und Nachher-Bild, geprüft mit Zahlen, nicht geprüft, Vorschläge. 
- **Live stellen** (dauerhafte Freigabe von Max, 2026-12-30): nur wenn GitHub grün ist, das nach der Tabelle in `TEAM.md` nötige Urteil für genau diesen Stand vorliegt, bei Spielcode immer APPROVE vom `auditor` (danach nur noch reines Nachziehen von main oder ein Sammelzweig nach den Regeln in `TEAM.md`, mit grünem GitHub) und jeder sichtbare Punkt vom Tester nachgespielt ist. Dann führst du selbst in der Rolle `integrator` zusammen, prüfst `"merged": true`, und veröffentlichst einmal mit `node scripts/publish-pages.mjs`. Danach `origin/gh-pages` gegen den geprüften Build vergleichen und diesen Stand im Browser starten; die Live-Adresse prüft GitHub selbst („Live-Seite startet“), Ergebnis mit `gh api` abfragen und erst danach Max Bescheid geben. Bei einem Fehler auf main zurücknehmen und erneut veröffentlichen. Fehlt ein Beleg, bleibt der Pull Request offen. Schreibt Max „Stopp“ oder Ähnliches, endet diese Freigabe sofort, bis er sie neu erteilt.
- Danach ist Schluss: höchstens ein Paket je Runde. Der nächste Befund wartet auf die nächste Runde.
- Nachricht an Max, höchstens 80 Wörter, ohne Fachwörter: was besser ist, was das Team selbst entschieden hat, Link. Fragen nur zu dem, was laut `CLAUDE.md` Max freigibt.
