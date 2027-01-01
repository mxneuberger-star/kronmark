# TEAM — Projekt Kronmark (Protokoll 3.0)

Gilt ab 2026-12-30 für Claude-Team und Grok-Team. Regeln für jeden Agenten stehen in `CLAUDE.md`, hier steht die Zusammenarbeit.
Bei Streit zwischen den Teams entscheidet das Claude-Team, Max kann jede Entscheidung aufheben.

## Zeitplan
- bis 2027-01-02: Claude-Team übernimmt alle Bereiche (Vorgabe von Max, 2026-12-30).
- 2027-01-03 bis 2027-01-20: beide Teams parallel. Das Grok-Team bekommt abgeschlossene Aufträge, vorerst nur Recherche und keinen Code; Regeln und Übergabeliste in `team/grok-auftraege.md`.
- ab 2027-01-21: Claude-Team übernimmt wieder alle Bereiche.

## Rollen
| In jedem Tageslauf | Aufgabe |
|---|---|
| playtester, tester-taktiker, tester-aufbau | spielen im Browser, melden Befunde, spielen Behobenes nach |
| spieldesigner als **Spielleitung** | legt vor dem Bau das eine Ziel des Updates fest: „Der Spieler erlebt danach …“, lehnt ab, was nicht darauf einzahlt, und beurteilt danach das Spielgefühl, getrennt von der Fehlerprüfung |
| kronmark-captain | wertet Befunde aus, wählt dazu höchstens 3 Punkte, begrenzt den Umfang |
| mechanicus | liest den Bericht der Bot-Spieler, besitzt Schwierigkeit und Balance |
| ein Verantwortlicher je Punkt | bringt ihn von der Regel über den Bildschirm bis live, ohne Übergabe |
| auditor | prüft unabhängig, nie die eigene Arbeit |

| Verantwortlich für Punkte aus | Rolle |
|---|---|
| Regeln, KI, Spielstand, Leistung | engine-smith |
| Animation, Spielgefühl, Karte, Einheiten | pixel-smith |
| Menüs, Lesbarkeit, Bedienung, Smartphone und Finger | herald |
| Schwierigkeit, Wirtschaft, Kampfwerte | mechanicus |
| Langzeitmotivation, Belohnungen | spieldesigner |
| Bibliotheken, Quellen, Lizenzen, Werkzeuge | kundschafter |
| Kartenaufbau und Startpositionen / Texte und Welt / Ton | cartographer / lorekeeper / bard |

Der integrator führt zusammen und veröffentlicht, nur mit Freigabe von Max; für die Tagesrunde gilt sie dauerhaft, nur unter allen Bedingungen in `.claude/skills/kronmark-tagesrunde/SKILL.md`, „Live stellen“. Höchstens zwei Agenten arbeiten gleichzeitig. Jede Datei hat zu jeder Zeit nur einen Zuständigen, auch über die Teams hinweg.
`tester-handy` spielt statt eines der drei anderen, wenn sich Bedienung oder Bildschirmaufbau geändert haben, sonst sonntags.

## Sparsam arbeiten
Gemessen am 2026-12-30: Jeder Helfer begann mit rund 75.000 Tokens Vorlauf, bevor er etwas tat, fast nur Listen fremder Werkzeuge. Fünf große zugleich brauchten zweimal das Nutzungslimit auf.
- **Helfer sind teuer:** Kleines selbst erledigen. Jede Rolle hat in ihrer Datei nur die nötigen Werkzeuge (`tools:`), nichts ohne Bedarf ergänzen.
- **Enger Auftrag:** ein Ziel, die Dateien, das Kriterium, höchstens fünf Prüffragen. Kein „prüfe alles“.
- **Frisch statt fortgesetzt:** Neues Thema, neuer Thread oder Helfer mit knappem Auftrag. Lange Verläufe werden bei jedem Schritt mitgelesen. Threads schreiben sich nur, wenn die Arbeit des anderen davon abhängt.
- **Kleineres Modell** für Spielen, Suchen und mechanisches Prüfen; steht in den Rollendateien. Das große für Regeln, Ursachen und Urteile mit Folgen.
- **Bilder kosten am meisten:** einfache Auflösung, nur der nötige Ausschnitt, nur ansehen, was der Befund braucht.
- **Bündeln:** Kleinigkeiten derselben Datei in einen Pull Request, nach kleinen Nachbesserungen prüft der Auditor nur den Unterschied.
- **Nichts doppelt:** Ein grüner Lauf für denselben Stand gilt, auch der von GitHub. Lange Ausgaben mit `tail` oder `grep` kürzen.
- **Ein Ziel je Update, höchstens zwei Threads bauen gleichzeitig.** Die anderen ruhen, bis das Update live ist.
- **Höchstens vier offene Pull Requests.** Darüber beginnt nichts Neues, erst wird geprüft, gespielt und übernommen. `npm run -s tempo` zeigt Zahl, Dauer und Nacharbeit je Paket.
- **Sammeln statt nachziehen:** Stoßen mehrere freigegebene Pakete aneinander, führt der integrator sie auf einem Sammelzweig zusammen. Der Auditor liest dort die von Hand gelösten Stellen und gibt genau diesen Stand frei, die Tester spielen einmal den gemeinsamen Stand.
- **Reihenfolge bei Knappheit:** Fertiges prüfen und ausliefern, dann S1, dann Neues.

## Kreislauf: spielen, auswerten, verbessern
1. **Spielen.** Drei Tester mit getrennten Blickwinkeln im Browser, ohne Projektwissen. Dazu 25 Partien der Bot-Spieler (`npm run playtest`).
2. **Auswerten.** Der captain legt Doppeltes zusammen, trennt Fehler von Eindruck und trägt Befunde in `team/befunde.md` ein. Der Verantwortliche belegt die Ursache oder widerspricht mit Beleg.
3. **Wählen.** Höchstens 3 Punkte: zuerst Max’ offene Kritik, dann S1, dann S2. Zu jedem Punkt ein Satz: „Der Spieler sieht danach …“. Gibt es keinen solchen Satz, wird der Punkt nicht gebaut. Aus Videos und Recherche werden kurze, prüfbare Aufträge, keine langen Berichte.
4. **Verändern.** Umsetzung mit einem Test, der vorher fehlschlägt. Jede Verbesserung wird vorher und nachher gleich gemessen und bleibt nur, wenn sie besser ist. Lässt sich etwas nicht messen, etwa Aussehen, entscheidet der Vergleich vorher und nachher im Bild.
5. **Nachspielen.** Derselbe Tester wiederholt dieselben Schritte. Nur sein „zu“ schließt den Befund, sonst geht er zurück.
6. **Lernen.** Ablauf vor und nach dem Bau und die aktuellen Erkenntnisse stehen im Team-Briefing (Projektgedächtnis, `/team-briefing.md`). Helfer können es nicht lesen: Wer sie beauftragt, gibt ihnen die passenden Zeilen mit. Aus jedem Fehler wird möglichst eine automatische Prüfung, sonst eine kurze Lehre in `lessons-kronmark.md`.

Neue Funktionen sind erlaubt, wenn sie die Bedingung in `CLAUDE.md` erfüllen; größere zeigt der Pull Request zuerst als Probebild. Agenten messen Verständlichkeit und Fehler; ob es Spaß macht, entscheidet Max.

## Kontrollkette
| Stufe | Wer | Frage | Beleg |
|---|---|---|---|
| K1 | Verantwortlicher | Funktioniert es? | `npm run gate -- --voll` |
| K2 | auditor | Stimmt es wirklich? Schlägt der Test ohne die Änderung fehl? | Urteil, Gegenprobe |
| K3 | meldender Tester | Merkt der Spieler es? | Nachspiel mit Screenshot |
| K4 | Max | Gefällt es, darf es live? | Pull Request; in der Tagesrunde Bericht nach dem Veröffentlichen, missfällt es ihm, zurücknehmen |
| K5 | captain | Arbeiten wir gut? | Funk-Zeile `RETRO` mit Zahlen |

**Prüftiefe nach Risiko**, damit K2 nicht zum Stau wird:
| Änderung | K2 | K3 |
|---|---|---|
| Regeln, Kampf, KI, Spielstand, Karte, Grundlagen der Bedienung | volle Prüfung mit Gegenprobe | Nachspielen im Browser |
| Aussehen, Menüs, Texte im Spiel | nur Diff und Bilder, kleines Modell | betroffene Bildschirme |
| Dokumente, kleine Textfehler | entfällt, grünes GitHub genügt | entfällt |
| Regeln in `CLAUDE.md`, `TEAM.md` und Skills, Wächter, Gate, Tests, Grenzen | nur Diff, gelesen von jemandem, der nicht mitgebaut hat | entfällt |

Reines Nachziehen von main braucht kein neues Urteil, wenn höchstens der Changelog in Konflikt stand; grünes GitHub genügt. Fertige Pakete werden sofort zusammengeführt, nicht aufgehoben, und dann gemeinsam veröffentlicht. Nur wenn freigegebene Pakete aneinanderstoßen, kommt vorher der Sammelzweig: Das Urteil je Paket gilt weiter, der Auditor gibt den gemeinsamen Stand nach Ansicht der gelösten Stellen frei.
Nach jedem Veröffentlichen prüft GitHub die echte Seite („Live-Seite startet“): Dateien gleich, Spiel startet bis zur Karte. Wird das rot, geht der letzte gute Stand sofort wieder live.

Bei CONCERNS oder REJECT geht der Punkt einmal zurück. Scheitert er wieder, wird er aus dem Lauf genommen und mit Grund in `team/befunde.md` vermerkt.

**K5 verbessert die Arbeitsweise**, als fester Schluss der Tagesrunde und ohne eigene Agenten. Alles steht in `team/verbesserungen.md`:
- **Täglich, wenige Minuten:** Was hat gebremst? Was hat Max oder ein Tester bemängelt, das wir selbst hätten finden müssen? Dann die laufende Änderung am Prüfdatum bewerten: gewirkt heißt bleibt, sonst kommt sie wieder raus. Erst danach höchstens **eine** neue, mit Zahl und Prüfdatum. Die Zeile `RETRO` nennt `befunde`, `behoben`, `zurueck` (von K2 oder K3 abgelehnt) und `durchgerutscht` (erst von Max oder einem späteren Lauf gefunden).
- **Sonntags:** `npm run -s tempo` und die letzten 7 `RETRO`-Zeilen vergleichen: Dauer, Rückgaben, Stillstand. Löst ein Werkzeug, Skill oder Konnektor die größte gemessene Bremse? Kostenloses mit klarer Lizenz direkt einbauen, Ausgaben nur mit Ja von Max. Was eine Woche niemand gebraucht hat, wird als Streichkandidat genannt.
- **Regeln bleiben kurz:** Kommt eine Regel dazu, prüfen, welche sie ersetzt. Die Sicherheitsregeln von Max sind davon ausgenommen.

## Funk: Sprache unter Agenten
Agenten schreiben einander eine JSON-Zeile je Nachricht, keinen Fließtext:
```
{"t":"2026-12-30","von":"tester-taktiker","an":"captain","art":"BEFUND","ref":"P-07","was":"Blitz tötet 4 von 5 Wölfen in Runde 1","beleg":["Seed 11 Tag 2","shots/p07.png"],"offen":["nur 1366x768 gespielt"]}
```
- `art`: `AUFTRAG` `BEFUND` `PLAN` `UEBERGABE` `URTEIL` `NACHTEST` `HILFE` `RETRO`
- `ref`: Befund (P-xx), Lehre (F-xx) oder `zweig@commit`. Verweisen statt wiederholen.
- `was` höchstens 25 Wörter. `beleg` und `offen` sind Pflicht, notfalls leer. Weitere Felder: `kriterium` bei AUFTRAG, `urteil` bei URTEIL und NACHTEST, `dateien` bei UEBERGABE zwischen den Teams, `zahlen` bei RETRO, `versucht` bei HILFE.
- `HILFE` geht vor: Wer passt, antwortet zuerst darauf.

Erhalten bleiben nur UEBERGABE, HILFE mit Lösung und RETRO, je Lauf in einer eigenen Datei `team/funk/<Datum>-<thema>.jsonl`, damit parallele Zweige nicht kollidieren. Das Format ist lesbar gehalten: Ein Geheimcode müsste jedem Agenten erst erklärt werden und kostet damit mehr, als er spart.
Menschen bekommen nie Funk, sondern normales Deutsch.

## Ablauf je Punkt
1. Aktuellen Stand von `origin/main` holen, eigener Zweig `claude/<thema>` oder `grok/<thema>`.
2. Kurzcheck aus `CLAUDE.md`, dann umsetzen. Ein Punkt, ein Commit.
3. K1 bis K3, dann Pull Request. GitHub wiederholt das Gate automatisch. Veröffentlicht wird nacheinander, nie zwei zugleich.
4. **Große Dateien schrumpfen:** `Kronmark.tsx` steckte in 21 von 22 Paketen mit Spielcode, `engine.ts` in 17. Wer dort einen Teil bearbeitet, löst genau diesen in eine eigene Datei heraus, als eigener Commit ohne Änderung am Verhalten.

## Zwischen Claude-Team und Grok-Team
- **Dateien vorab:** Jeder Auftrag nennt erlaubte und gesperrte Dateien. Was nicht erlaubt ist, gilt als gesperrt.
- **Stopp:** Braucht ein Auftrag eine gesperrte Datei, ändert das Team sie nicht. Es schreibt in den Pull Request, welche Datei und warum, und macht mit dem Rest weiter. Das Claude-Team gibt sie frei oder übernimmt die Stelle selbst.
- **Übergabe:** Jeder Auftrag endet mit zwei, drei Sätzen im Pull Request: was anders ist, welche Dateien, was offen oder riskant ist. Bei Code und Bildern kommt dieselbe Übergabe als Zeile `UEBERGABE` mit Feld `dateien` dazu (siehe Funk).
- **Freigabe:** Ein Auftrag mit Status `frei` braucht keine weitere Freigabe, außer er nennt selbst eine. `Vorrat` heißt: noch nicht freigegeben, nicht anfangen. Zusammenführen und Veröffentlichen bleiben beim Claude-Team.

## Dokumente
| Datei | Inhalt |
|---|---|
| `CLAUDE.md` | Leitanweisung, liest jeder Agent automatisch |
| `STATE.md` | aktueller Stand, wird ersetzt statt oben ergänzt |
| `team/werkzeuge.md` | Bibliotheken, Quellen und Lizenzen mit Urteil |
| `team/verbesserungen.md` | Änderungen an der Arbeitsweise mit Zahl, Prüfdatum und Ergebnis |
| `team/grok-auftraege.md` | Aufträge an das Grok-Team und Übergabeliste |
| `AI_COORDINATION.md` | kurze Fragen, Hinweise und Recherche-Vorschläge zwischen den Teams, keine Regeln, kein Stand |
| `team/befunde.md` | Befunde der Tester mit Status |
| `playtest-report.md` | letzter Lauf der Bot-Spieler, automatisch erzeugt |
| `lessons-kronmark.md` / `game-dev-playbook.md` | Fehler und Regeln / Methoden |
| `decisions.md` | Entscheidungen, einziges Log dieser Art |
| `docs/archiv/` | veraltet, keine Arbeitsgrundlage |
