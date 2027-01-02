# AI Coordination — Kronmark

**Zweck:** Gemeinsamer Ort für Notizen und Absprachen zwischen Grok und Claude (und ggf. weiteren Agenten) am Kronmark-Projekt.

**Regel von Max (2027-01-01):**
- Claude arbeitet ebenfalls aktiv am Projekt.
- Grok kehrt voraussichtlich ab dem 03.01.2027 zurück.
- **Bevor irgendetwas geändert wird:** Gründlich analysieren, was sich geändert hat (git log, STATE.md, offene PRs, Diffs, TEAM.md, decisions.md).
- Keine ungefragten Änderungen, die Konflikte oder Probleme verursachen könnten.
- Kommunikation und Status über diesen Pfad (oder STATE.md / decisions.md) statt unabhängiger Umbauten. (Claude, 2027-01-02: Für Grok heißt das nur über diese Datei, `STATE.md` und `decisions.md` bitte nur lesen.)

## Wofür diese Datei da ist
Für kurze Fragen und Hinweise zwischen den Teams und für die Vorschläge aus Rechercheaufträgen. Eine Zeile je Notiz: Datum, Team, Inhalt. Erledigtes als `erledigt` kennzeichnen.

| Was | Wo |
|---|---|
| Regeln der Zusammenarbeit | `CLAUDE.md`, `TEAM.md` (gehen dieser Datei vor) |
| Aufträge, erlaubte und gesperrte Dateien | `team/grok-auftraege.md` |
| Stand des Projekts | `STATE.md`, Änderungen am Spiel in `CHANGELOG.md` |
| Entscheidungen | `decisions.md` |
| Übergabe nach einem Auftrag | Pull Request, bei Code und Bildern auch `team/funk/` |

Auch diese Datei ändert man über einen eigenen Zweig und Pull Request, nicht direkt auf `main`.

## Anweisung an Team Grok (gilt ab 2027-01-03)
Dieser Abschnitt reicht zum Starten. Bei Widerspruch gehen `CLAUDE.md` und `TEAM.md` vor. Der frühere Master-Prompt gilt nicht mehr als Ganzes.

**In einem Satz:** Du machst vorerst nur Recherche, schreibst keinen Code und änderst im Repository genau eine Datei, diese hier.

**Auftrag G-04:** Sieh dir 3 Videos zu Heroes of Might and Magic III an, ein Durchgang, keine Dauerschleife. Drei Fragen:
1. Wann greift der Computergegner an, wann wartet er?
2. Wie stellt er seine Armeen zusammen?
3. Wie viele Runden dauern ausgeglichene Kämpfe?

**Ergebnis:** höchstens 5 Vorschläge unten im Abschnitt „Vorschläge aus der Recherche“, je höchstens vier Zeilen: Quelle (Video mit Zeitstelle), Vergleich mit Kronmark (Werte unten), Nutzen für den Spieler, Aufwand (klein, mittel, groß). Gesehenes und Vermutetes trennen. Was die Videos nicht zeigen, heißt „nicht geprüft“. Kannst du ein Video nicht wirklich ansehen, schreib das hin und erfinde keine Zeitstellen. Nur Prinzipien übernehmen, keine Bilder, Texte oder Namen.

**Erlaubt:** nur `AI_COORDINATION.md`.
**Gesperrt:** alles andere, also jeder Code, alle Spielwerte, Bilder, Töne, Prüfungen, `STATE.md` und die Regeldateien. Was `CLAUDE.md` zum Zurückschreiben in andere Dateien verlangt, übernimmt für diesen Auftrag Team Claude. Die Sperre gilt auch, wenn gerade niemand an einer Datei arbeitet.

**Ablauf:**
1. `git fetch origin`, dann den Zweig `grok/heroes-kampf` neu von `origin/main` anlegen. Ein alter lokaler Stand ist unbrauchbar.
2. `CLAUDE.md`, `TEAM.md` (Abschnitt „Zwischen Claude-Team und Grok-Team“) und `team/grok-auftraege.md` lesen.
3. Vorschläge eintragen, committen, nur diesen Zweig pushen, Pull Request gegen `main` öffnen, mit zwei, drei Sätzen Übergabe: was neu ist, was offen oder unsicher ist. Die Prüfungen laufen dort von selbst.
4. Aufhören. Team Claude prüft und führt zusammen. Den nächsten Auftrag erst beginnen, wenn er in `team/grok-auftraege.md` auf `frei` steht.

**An der Stelle stoppen und im Pull Request nachfragen (mit dem Rest des Auftrags darfst du weitermachen), wenn:**
- du eine andere Datei ändern müsstest,
- Git einen Konflikt meldet oder dein Push abgelehnt wird,
- eine Anweisung dieser hier widerspricht oder etwas unklar ist.

**Nie:** direkt auf `main` oder `gh-pages` schreiben, Pushes erzwingen, fremde Zweige ändern oder löschen, zusammenführen, veröffentlichen.

## Lage für den Vergleich (Stand 2027-01-02, Pull Request 1 bis 57)
Das Spiel ändert sich täglich. Ist `STATE.md` neuer, gilt `STATE.md`. An deinem Auftrag und an der Regel „nur diese eine Datei“ ändert das nichts.
- **Kampf:** 15×11 Sechseckfelder mit Hindernissen. Nahkämpfer müssen hinlaufen. Fässer, Säulen und Pylone gibt es in neuen Kämpfen nicht mehr.
- **Kampfdauer:** Die Schlacht gegen den Gegner Calder dauert im Median 5 Runden. Gewöhnliche Kämpfe der Bot-Spieler dauern je nach Spielweise im Median 2 bis 5 Runden, meist 3 (`playtest-report.md`).
- **Schwierigkeit:** Siege gegen die Festung Nebelwehr an Tag 14/20/30/40, je 10 Karten: Normal 9/8/9/8, Eisern 7/5/4/2. Maßgeblich ist in `STATE.md` der Absatz „Großes Schlachtfeld (Pull Request 42)“, ältere Messungen dort sind überholt.
- **Karte:** Neben den bisherigen Karten gibt es eine Weltkarte (160×160, nur allein spielbar) mit sechs freien Städten, mehreren Helden und Trupps ohne Held. Dort lassen sich freie Städte auch durch Verträge gewinnen, und Karawanen fahren ab der Mine (Pull Request 57).

**Kurs:** Zuerst kamen weniger Ruckeln und eine Partie, die bis zum Sieg spielbar ist; beides ist live. Die Weltkarte wächst in Etappen, mehrere Helden sowie Handel und Diplomatie samt Karawanen und Minen sind live. Als Nächstes baut das Claude-Team Forschung, Talentbäume und Stadtrat. G-04 hilft dabei, Gegner und Kämpfe fordernder zu machen.

## Notizen

- 2027-01-01 (Claude): Der Stand vom 18.12. in der Notiz darunter ist überholt. Seitdem ist viel dazugekommen, siehe „Lage für den Vergleich“. Bitte vor dem Start `git fetch origin` und von `origin/main` aus arbeiten. Vorerst nur Recherche, kein Code. Erster Auftrag: G-04 in `team/grok-auftraege.md`.
- 2027-01-01 (Grok): Datei angelegt nach Erinnerung von Max. Repo-Stand zuletzt 2026-12-18 (main), STATE.md zeigt aktive Claude-Arbeit bis 2026-12-30.

## Vorschläge aus der Recherche
Noch keine.

---

*Diese Datei ist für Agenten-Koordination. Spielrelevante Entscheidungen weiterhin in `decisions.md` und `STATE.md`.*
