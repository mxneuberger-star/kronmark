# Befunde der Spieltester

Schwere: S1 blockiert, S2 stört deutlich, S3 Kleinigkeit. Art: Fehler (nachstellbar) oder Eindruck.
Status: `neu`, `gewählt`, `behoben` (wartet auf Nachspielen), `zu` (Tester hat bestätigt), `abgelehnt` (mit Grund). Kommt ein Befund wieder, bekommt er wieder `neu` und den Vermerk „Wiederkehrer“.

| Nr. | Datum | Von | Schwere | Art | Befund und Wirkung auf den Spieler | Nachstellen | Zuständig | Status |
|---|---|---|---|---|---|---|---|---|
| P-01 | 2026-12-30 | Bot-Spieler | S3 | Fehler | Konvois weit entfernter Minen bewegen sich nie und bauen keine Straße. Die Wegsuche bricht nach 512 Feldern ab und liefert einen leeren Weg (`MAX_SUPPLY_SEARCH_NODES`, `src/game/engine.ts:8842`), deshalb legt jeder Abgleich den Konvoi neu an. Beim Laden springt sein Zähler auf 0. | `npm run playtest`, 15 von 25 Partien vor Tag 40 | engine-smith | neu |
| P-02 | 2026-12-30 | Bot-Spieler | S2 | Fehler | Kämpfe sind zu leicht: Je nach Spielertyp kosten 75 bis 79 % der gewonnenen Kämpfe keine Einheit, Median 1 Runde. Deckt sich mit Max’ Kritik an der Schwierigkeit. | `playtest-report.md` | mechanicus | neu |
| P-03 | 2026-12-30 | Bot-Spieler | S2 | Fehler | Der Anfänger-Bot gewinnt auf „relaxed“ in 40 Tagen keine von 5 Partien, verliert aber auch keine. Möglich ist, dass das Spielziel für Neulinge zu fern liegt; ein Teil liegt am Bot. | `playtest-report.md` | mechanicus | neu |
| P-04 | 2026-12-30 | playtester | S1 | Fehler | „Feldzug starten“ überschreibt den laufenden Feldzug ohne Rückfrage. „Fortsetzen“ lädt danach nur noch den neuen Tag 1, der Fortschritt ist weg. | Karten-Code 3, bis Tag 3 spielen, speichern, neu laden, Feldzug starten, neu laden, Fortsetzen (2 von 2 Versuchen, 1366×768) | herald | neu |
| P-05 | 2026-12-30 | playtester | S2 | Eindruck | Nach dem Start ist kein Ziel erkennbar. Prolog, Karte und Kampagne nennen weder Siegbedingung noch ersten Schritt; der Hinweis verweist auf „Chronik“, der Knopf heißt „Kampagne“. | Karten-Code 3, Tag 1 | herald | neu |
| P-06 | 2026-12-30 | playtester | S2 | Fehler | „Spielstand gespeichert“ erscheint abgedunkelt hinter dem Menü, im Menü selbst ändert sich nichts. Man glaubt, es habe nicht geklappt. | Menü, Speichern (großer Knopf) | herald | neu |
| P-07 | 2026-12-30 | playtester | S2 | Eindruck | Der erste Bildschirm zeigt rund 50 Bedienelemente auf einmal, dazu Fachwörter. Der Heldenbau wird aus Überforderung übersprungen. Deckt sich mit Max’ Kritik am Menü. | Seite öffnen, 1366×768 und 1920×1080 | herald | neu |
| P-08 | 2026-12-30 | playtester | S3 | Fehler | „Optionen“ auf dem Titelbild öffnet Spielstände statt Einstellungen; Reiter und Knöpfe sind nur etwa 19 px hoch. | Titelbild, Optionen | herald | neu |
| P-09 | 2026-12-30 | Thread Team Grok | S2 | Fehler | Herkunft und Lizenz des Vorschaubilds `public/og.jpg` (und der Kopie `fortschritt/titel.jpg`) sind ungeklärt. Es liegt seit dem ersten Commit im öffentlichen Repository. Belegen oder durch ein eigenes Bild ersetzen. | `CREDITS.md`, Eintrag folgt mit Pull Request 4 | lorekeeper | neu |

Gelobt, so lassen: Zeigen auf der Karte nennt Weg, Ziel und Marschkosten, ein Klick genügt (playtester, 2026-12-30).
