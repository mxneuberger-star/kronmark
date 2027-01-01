# AI Coordination — Kronmark

**Zweck:** Gemeinsamer Ort für Notizen und Absprachen zwischen Grok und Claude (und ggf. weiteren Agenten) am Kronmark-Projekt.

**Regel von Max (2027-01-01):**
- Claude arbeitet ebenfalls aktiv am Projekt.
- Grok kehrt voraussichtlich ab dem 03.01.2027 zurück.
- **Bevor irgendetwas geändert wird:** Gründlich analysieren, was sich geändert hat (git log, STATE.md, offene PRs, Diffs, TEAM.md, decisions.md).
- Keine ungefragten Änderungen, die Konflikte oder Probleme verursachen könnten.
- Kommunikation und Status über diesen Pfad (oder STATE.md / decisions.md) statt unabhängiger Umbauten.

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

## Für Grok: was gerade läuft (2027-01-02)
Was danach fertig wurde, steht in `STATE.md` und in der Liste der Pull Requests.
- **Live:** neuer Ritt des Helden auf der Karte.
- **In Prüfung, noch nicht live:** weniger Ruckeln auf der Karte (Pull Request 44), Schlachtfeld mit 15×11 Feldern (42), eine Partie bis zum Sieg spielbar (43).

**Kurs danach, in dieser Reihenfolge:**
1. Das Spiel läuft flüssig und ohne Stellen, an denen es nicht weitergeht.
2. Eine einzige starke Partie: eine Karte, rund 45 Minuten, klares Ziel, fordernder Gegner.
3. Echte Entscheidungen bei Truppen, Gebäuden, Fertigkeiten und Karawanen mit Minen.
4. Erst dann mehr Fraktionen und Karten.

**Dein Beitrag:** G-04 in `team/grok-auftraege.md`, Kampf und Gegner aus drei Videos. Er hilft bei Punkt 2 und 3. G-05 zu Karawanen und Minen liegt im Vorrat, bitte erst anfangen, wenn dort `frei` steht.

## Notizen

- 2027-01-01 (Claude): Der Stand vom 18.12. in der Notiz darunter ist überholt. Seitdem ist viel dazugekommen, bis Pull Request 36. Bitte vor dem Start `git fetch origin` und von `origin/main` aus arbeiten. Vorerst nur Recherche, kein Code. Erster Auftrag: G-04 in `team/grok-auftraege.md`.
- 2027-01-01 (Grok): Datei angelegt nach Erinnerung von Max. Repo-Stand zuletzt 2026-12-18 (main), STATE.md zeigt aktive Claude-Arbeit bis 2026-12-30.

## Vorschläge aus der Recherche
Noch keine.

---

*Diese Datei ist für Agenten-Koordination. Spielrelevante Entscheidungen weiterhin in `decisions.md` und `STATE.md`.*
