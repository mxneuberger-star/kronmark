# Testmodus
Springt ohne Partie direkt in Schlacht, Stadt, Ereignis oder Karte. Ein Link genügt, am PC und am Handy. Der Reiter „Testmodus“ am linken Rand öffnet Auswahl und Werte.

**Adresse:** `https://mxneuberger-star.github.io/kronmark/?test` öffnet die Auswahl, lokal `pages.html?test`. Im Spiel: Menü, „Partie aufnehmen“, „Testmodus öffnen“.

| Teil | Werte | Beispiel |
|---|---|---|
| `test` | `schlacht`, `stadt`, `ereignis`, `karte` | `?test=schlacht` |
| `heer`, `gegner` | Truppe-Anzahl, mit Punkt getrennt, höchstens 7 | `heer=pike-30.bow-12` |
| `art` | `lager`, `belagerung`, `calder` | `art=calder` |
| `feld` | `grass`, `forest`, `sand`, `road` | `feld=forest` |
| `id` | Kennung des Ereignisses | `npx tsx scripts/testlink.mts meuterei` |
| `tag`, `stufe`, `gold`, `karte` | Tag, `relaxed`/`kronmark`/`iron`, Startgold, Karten-Nummer | `tag=20&stufe=iron` |
| `werte` | Truppe-Wert-Zahl; Werte `attack`, `defense`, `min`, `max`, `health`, `speed` | `werte=pike-health-55` |

Truppen: `pike`, `bow`, `rider`, `wolf`, `bandit`, `ogre`, `wyrm`, `alchemist`, `automaton`, `inquisitor`. Derselbe Link ergibt immer denselben Stand. Unbekanntes wird zum Startwert.

**Schutz:** Die Seite tauscht vor dem Start den Browser-Speicher gegen einen flüchtigen aus (`src/lib/testStorage.ts`). Gelingt das nicht, startet der Testmodus nicht. Nur die Aufnahme speichert weiter echt, damit Notizen erhalten bleiben; sie vermerkt den Link.

**Grenzen:** Es zählt nur der Kalendertag, Lager und Calder sind nicht mitgewachsen. Für Balance weiter `scripts/measure-balance.mts` nehmen. Ob eine ganze Partie trägt, zeigt nur eine ganze Partie.

Code: `src/game/testMode.ts` (Link und Stand), `src/components/TestMode.tsx` (Fenster). Prüfung: `scripts/pruefungen/testmodus.mts`, `scripts/qa-testmodus.mts`. Neue Ereignisse aus den Tabellen für Krisen, Wege, Szenen und Akte erscheinen von selbst.
