# STATE — Projekt Kronmark
Verantwortlich: Claude-Team (Integrator) · Stand: 2027-01-02 · Zusammenarbeit: siehe `TEAM.md`

## Aktueller Stand
- **Live:** `main` mit Pull Request 1 bis 64 (15 und 31 über Sammelzweige, 38 und 41 über 40), veröffentlicht am 2027-01-02, Spitze von `origin/gh-pages`.
- **Weltkarte:** erste Etappe als eigene Kartenwahl, nur solo: 160×160, vier Landschaften, sechs freie Städte, Sieg mit 5 Städten samt Nebelwehr (54). Code: `src/game/worldMap.ts`, Messung `scripts/advice-run.mts --world`.
- **Mehrere Heere (nur solo, 55):** Gaststätte mit bis zu vier Helden, bis zu vier Rotten ohne Held, Übergabe, große Übersicht (Taste M). `player.hero` ist das geführte Heer, die übrigen stehen in `player.reserve`. Code: `src/game/parties.ts`, `src/game/marshal.ts`, Prüfung `scripts/pruefungen/verbaende.mts`.
- **Reich und Heer:** Truppen lassen sich teilen und zusammenlegen, unter Reich zeigt die Übersicht Einnahmen, Ausgaben und die Haltung jeder Macht mit Gründen (51).
- **Handel und Diplomatie (57):** Karawanen ab der Mine in eigene und verbündete Städte, Boten, Verträge und Ansehen bei freien Städten, Tribut an Calder, Karawanen unter Reich, „Handel & Markt“, der Rest unter Diplomatie (nur solo). Code: `src/game/ties.ts`, `src/game/diplomacy.ts`, Prüfung `scripts/pruefungen/handel.mts`.
- **Aufnahme (59):** „Partie aufnehmen“ beim Feldzugstart und im Hauptmenü, Knopf „Notiz“ (Taste B). Code: `src/lib/recorder/`, `src/components/GameRecorder.tsx`. Schickt Max eine Datei: `python3 scripts/aufnahme-lesen.py datei.zip` macht daraus Text und Bildbögen.
- **Testmodus:** Link `?test`, siehe `docs/testmodus.md`. Tester springen damit direkt an die Stelle.
- **Stadt und Wege (63, 64):** Gebäude mit Zweigpunkten und gebundenen Bauleuten (`src/game/townBranch.ts`), Kurs, Forschung, Talente und Grundsätze greifen ineinander (`src/game/ways.ts`), auch im Koop. Entwurf: `docs/entwurf-wege.md`.
- **Koop-Regel (Max, 2027-01-02):** Alles, was solo geht, soll auch im Koop gehen. Nachzuholen: Weltkarte, mehrere Heere, Diplomatie.
- **Platz:** rund 494.000 von 495.000 Byte, Musik getrennt 8,4 von 12 MB. Zuletzt frei geworden durch ungenutzte Teile von Three.js (`scripts/three-diet-plugin.mjs`), davor durch die Texttabelle.
- **Als Nächstes:** lebendige Fraktionen, dann Kampf; Befunde P-84 bis P-91 (Reihenfolge legt die Koordination fest).
- **Karte:** ohne Rückholungen von der Grafikkarte (48), auf Max’ PC mit demselben Eingriff rund 60 Bilder je Sekunde gemessen. Pfeiltasten schieben die Karte, Umschalt+Pfeil bewegt den Helden, ein Klick auf ein fernes Ziel reitet los (52).
- **Max der Coole:** neues Aussehen, Nebenaufgabe „Das Pendel“ mit Höhle und drei Wahlen (53). Eigene Musik und zehn eingesprochene Sprüche (62), Code: `src/game/ownAudio.ts`, `src/components/PendulumQuest.tsx`, Prüfung `scripts/pruefungen/musik.mts`. Ein neues Stück: Datei nach `public/game/musik/`, Name in `SONGS` eintragen.
- **Prüfungen:** ein Befehl `npm run gate`, Zahlen stehen in seiner Ausgabe. Altlasten nur in `team/bekannt.json`.
- **Befunde der Spieltester:** `team/befunde.md`.
- **Nicht geprüft:** Klang und Lautstärke der neuen Musik nach Gehör, Aufnahme auf echtem Android und mit Grafikkarte, Bildrate auf dem Lenovo V15 (auch Weltkarte), Weltkarte auf Eisern, Sieg mit mehreren Heeren im Browser, echte Tastatur; Koop-Spielende nur über die gemeinsame Wertungsfunktion, nicht im Browser.
- **Rückweg:** voriger Live-Stand `gh-pages` `a438949` (ohne die drei Wege), davor `275cb52`, vor dem großen Schlachtfeld `b9e2408`. Älteres: `docs/archiv/STATE-bis-2026-12-28.md`.

## Messlauf C0 (Seeds 3/11/27/42/77, Solo, 84×84, `scripts/measure-balance.mts`)
| Ziel | Ist beim vernünftigen Aufbau |
|---|---|
| Erster Kontakt mit Calder Tag 12–18 | Tag 15–18, erfüllt |
| Entscheidungsschlacht 4–6 Runden | Median 2, verfehlt |
| Median-Gold Tag 40 ≤ 25.000 | 5.638, erfüllt; Seeds 27 und 77 aber 80.000–118.000 |
| Kein Holz-Engpass an Tag 1 | erfüllt; nur bei starrem Fehlstart Mangel in 4 von 5 Läufen |

Gold, Kontakt und Rundenzahl hängen von der Spielweise des Mess-Bots ab.

## Runde 2 (Zweig claude/runde-2)
- verify 566/566 · Browser: Bedienung 40, Karte 54, Kampf und Menüs 52, Schrift 22 Ansichten, alle grün.
- Calder-Schlacht: Median A/B 5 Runden (vorher 2), auf 10 frischen Seeds 4 bis 4,5. Starre Spielweise C liegt mit 7 bis 8 über dem Ziel.

## Schwierigkeit (Zweig claude/project-thread-04urac)
Messung `scripts/measure-balance.mts`, Solo, 84×84, Seeds 3/11/27/42/77, Spielweise A (vernünftiger Aufbau). Probekampf gegen Nebelwehr: Siege und Median-Verlust.
| Grad | T20 vorher | T20 nachher | T40 vorher | T40 nachher | Startkampf 14 Piken mit Blitz, Verlust vorher → nachher |
|---|---|---|---|---|---|
| Entspannt | 5/5, 0 % | 5/5, 2 % | 5/5, 0 % | 5/5, 2 % | 6 % → 6 % |
| Normal | 5/5, 0 % | 4/5, 11 % | 5/5, 0 % | 3/5, 7 % | 6 % → 20 % |
| Eisern | 4/5, 1 % | 4/5, 20 % | 5/5, 0 % | 2/5, 100 % | 6 % → 20 % |

Gegenprobe auf 10 frischen Seeds, Nebelwehr T40: Normal 8/10 Siege, 13 % Verlust; Eisern 6/10 Siege, 44 % Verlust. Erste Calder-Schlacht dort: Normal 9 Siege, 0 Niederlagen, Median 4 Runden; Eisern 7 zu 3, Median 5 Runden. Erster Kontakt mit Calder an Tag 12–18 auf Normal: 3/5 statt 4/5, frische Seeds 7/10 statt 8/10. Hofhaltung ist enthalten: Goldvorrat an Tag 40 höchstens 24.133 statt bis zu 134.805.
**Lager (P-02, P-10):** Seit der Aufstellung in mehreren Haufen gewinnen die Bot-Spieler auf Normal 43 bis 59 % ihrer Kämpfe ohne Verlust (vorher 78 bis 85 %), Median 2 Runden. Nebelwehr T40 danach: Normal 4/5 und auf frischen Seeds 8/10, Eisern 3/5 und 6/10. Offen: 14 Piken, 8 Bogen und Blitz verlieren auf Normal im Median weiter nichts.

**Züge der Figuren:** Händler, Streifzüge und Trupps aus Nebelwehr ändern die Schwierigkeit nur im Rahmen der Streuung. Nebelwehr T40 mit Haufen → mit Zügen: Normal 4/5 → 4/5 und frisch 8/10 → 8/10, Eisern 3/5 → 4/5 und frisch 6/10 → 6/10 (Verlust 24 → 51 %), Entspannt 5/5 und frisch 9/10 unverändert. Tageswechsel auf 256×256: Median 3,6 ms statt 2,3 ohne Händler. Eine passive Partie verliert bis Tag 40 im Schnitt 3 bis 4 Minen, jede mit eigener Warnung. Neue Prüfungen durch acht gezielte Eingriffe in die Engine gegengeprüft.
**Großes Schlachtfeld (Pull Request 42):** 15×11 Felder, Hindernisse, keine Fässer, Säulen und Pylone mehr. Siege gegen Nebelwehr T14/20/30/40 auf 10 frischen Seeds: Normal 9/8/9/8, Eisern 7/5/4/2 (Werte und Gründe in `decisions.md`). Calder-Schlacht im Median 5 Runden, Bot-Spieler auf denselben Seeds vorher und nachher gleichauf. Bildrate messen: `scripts/measure-combat-fps.mts`.

**Hinlaufen (P-25):** Siege gegen Nebelwehr T14/20/30/40 auf 10 frischen Seeds, vorher → nachher: Normal 9/8/7/8 → 8/8/7/7, Eisern 6/7/7/6 → 7/6/6/5. 14 Piken ohne Blitz gegen ein Lager: Normal 3 → 4 Runden, 28 → 50 % Verlust; Eisern 4 → 5 Runden, 42 → 72 %. Siege der Bots ohne Verlust auf Normal 62/54/55 → 44/26/34 %. Median aller Bot-Kämpfe weiter 2 Runden: Die Lager sind noch zu schwach, das ist der nächste Schritt.

**Messpunkt für die nächste Runde:** Starre Spielweise C gewinnt auf Tag 40 nur 2/5 auf Normal und 0/5 auf Eisern (Nachmessung der Prüfung zu PR 2).

## Offen
1. Gemalte Stadt (`claude/r2-stadt`): Entwurf fertig, wartet auf Freigabe von Max.
2. PR 2: Koop und Spiel zu zweit sind mit den neuen Schwierigkeitswerten nicht gemessen.
3. Kämpfe sind zu leicht, jetzt gemessen: Befund P-02.
4. Sektor Münster und Kepler-IX haben keine Karte. Aus `src/game/rpg/` läuft nur die Bunkerszene (`dialogueEngine.ts`) im Spiel, `economySim.ts` gar nicht.
5. Neue Helden können ohne Schild oder Harnisch nicht verteidigen.
6. Menütexte 12 px statt 14 px. Three.js-Paket bei 97,9 % seiner Grenze.
7. Zeittests (M1, Pass 17) schlagen unter Rechnerlast fehl.

