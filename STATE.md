# STATE — Projekt Kronmark
Verantwortlich: Claude-Team (Integrator) · Stand: 2027-01-01 · Zusammenarbeit: siehe `TEAM.md`

## Aktueller Stand
- **Auf `main` (2027-01-01):** alle Pakete bis Pull Request 37, zuletzt Hinlaufen im Nahkampf, Füße am Boden, neuer Heldenritt auf der Karte (34). Veröffentlicht ist der Stand `66cf49d`. Einzeln nachzulesen in `CHANGELOG.md`. Die Abschnitte darunter sind älter.
- **In Arbeit:** Zweig `claude/kampf-15x11` (größeres Schlachtfeld mit Hindernissen).
- **Prüfungen (`b151751` plus Teamworkflow):** ein Befehl `npm run gate`. verify 566/566 · tsc 0 Fehler · Budgets 5/5, gemessen an der veröffentlichten Fassung (Gzip 450.551 / 495.000 B = 91,0 %, Assets 87,7 %) · 25 Bot-Partien ohne Absturz oder Sackgasse.
- **Schwüre, Wertung, Bestmarke (Zweig claude/project-thread-9dxsqs):** gebaut, wartet auf Prüfer und Nachspielen. Offen: Koop-Spielende nur über die gemeinsame Wertungsfunktion geprüft, nicht im Browser. Schwüre messen: `--oaths=` bei measure-balance und playtest-profiles.
- **Altlasten (`team/bekannt.json`):** 125 Lint-Fehler, 16 rote Tests der alten Grok-App-Vorlage. Standen vorher nicht hier.
- **Befunde der Spieltester:** `team/befunde.md`.
- **Prüfung B3 bis B5 (Claude, anderer Chat):** ein Fehler gefunden und behoben. Umschalt+Pfeil, Umschalt zuerst losgelassen: Der Held marschierte 4 Felder weiter.
- **Nicht geprüft:** Bildrate auf dem Lenovo V15, echte Tastatur.
- **Rückweg:** letzter Live-Stand vor Paket B war `main` `9e9abe3` (`gh-pages` `bb0d6c6`).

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
**Großes Schlachtfeld (Zweig claude/kampf-15x11):** 15×11 Felder, Hindernisse, keine Fässer, Säulen und Pylone mehr. Siege gegen Nebelwehr T14/20/30/40 auf 10 frischen Seeds: Normal 9/8/9/8, Eisern 7/5/4/2 (Werte und Gründe in `decisions.md`). Calder-Schlacht im Median 5 Runden, Bot-Spieler auf denselben Seeds vorher und nachher gleichauf. Bildrate messen: `scripts/measure-combat-fps.mts`.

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

---
# Archiv (Stand bis 2026-12-28)

> **Stand 2026-12-28 (GB-91 Fern-Stadtbau, Nebelstreifen, deterministische Texttabelle):** Fern-Stadtbau `ebcf8b9` (eigene Stadt ohne Helden vor Ort oeffnen und bauen; fremde Stadt und Rekrutierung unveraendert). Schwarzer Diagonalstreifen `9d5b743`: Ursache in `drawSeamlessFogPass` (`src/game/draw.ts` um Zeile 1134) — Schleier-Ellipsen mit Alpha 0.42 ueberlappten sich, die Deckkraft summierte sich, und der Boost machte erkundeten, nicht mehr sichtbaren Boden nach dem Heldenzug deckend schwarz. Fix: Schleier separat mit voller Deckkraft, einmal weichzeichnen, danach mit 0.42 auflegen. Texttabelle `353165b`: `scripts/text-extract-plugin.mjs` vergibt IDs vor dem parallelen Transform in sortierter Dateireihenfolge; zwei Pages-Builds ergaben denselben sha256 `5dce007027eae25f29195893b65ade9db13543cfa7f54efb09691c3ff8b7cde3`. Gates: tsc 0 · verify 520 bestanden, 1 fehlgeschlagen (GB79, vorbestehend) · build PASS · budgets 5/5.

> **Stand 2026-12-28 (GB-88 Schritt 2 Talente C1–C4 & Kill-Shot-Animationsende):** Auf Zweig `fix/c1-c4-talents-killshot` (Worktree `/tmp/kronmark-gb88`, Basis `fix/b1-b4-save-load` `9ab2418`) umgesetzt: C1 `0d18744` (`war_commissar` in `getTownEconomySummary` verdrahtet), C2 `ebce61d` (`breaker_doctrine`), C3 `044b2ee` (`iron_phalanx`), C4 `6b30a28` (`kill_zone`), Kill-Shot `6c0e932` (`closingCombat` wartet auf `kronmark-combat-anim-settled`), Texttabelle `a0ae51b`. Lokal: tsc 0 Fehler · verify 518 bestanden, 1 fehlgeschlagen (GB79, vorbestehend) · build PASS · budgets 5/5 PASS (Raw 1.706.732 / 1.825.000 B = 93,5 % · Gzip 484.225 / 495.000 B = 97,8 % · Initial-Entry 436.124 / 666.230 B = 65,5 % · Lazy-3D 686.654 / 720.000 B = 95,4 % · Assets 12.341.840 / 12.582.912 B = 98,1 %, 160 Dateien). Browser-QA lokal am Pages-Build bei 1920x1080 und 1366x768: C1–C4 im Heldenbogen + 1-Hit-Kill-Shot-Übergang bestanden, 0 Konsolen-, 0 Netzwerkfehler. **Nicht gepusht** (auftragsgemäß lokal auf `fix/c1-c4-talents-killshot`).

> **Stand 2026-12-28 (GB-86 Schritt 1 Speichern & Laden B1–B4):** Auf Zweig `fix/b1-b4-save-load` (Worktree `/tmp/kronmark-gb86`, Basis `origin/main` `f9ec67a`) umgesetzt: B1 `c49c807`, B2 `6198110`, B3 `66b6dab`, B4 `fbf2fbb`, Texttabelle `1d44aec`. Lokal: tsc 0 Fehler · verify 513 bestanden, 1 fehlgeschlagen (GB79, vorbestehend) · build PASS · budgets 5/5 PASS. Browser-QA lokal am Pages-Build bei 1920x1080 und 1366x768: B1–B4 bestanden, 0 Konsolen-, 0 Netzwerkfehler. **Nicht veroeffentlicht:** GitHub-Connector hier nicht verfuegbar, gh-Token ungueltig; `origin/main` steht weiter auf `f9ec67a`, live weiter GB-83.

> **Stand 2026-12-28 (GB-83 Paket A):** Animationen A1–A5 umgesetzt: Held laeuft den echten Weg, Kamera folgt mit Totzone, Kampf zeigt gemalte Einheiten, Angriff mit Ausholen/Trefferpause/Rueckstoss, Gegnerzug wartet auf Animationsende. Lokale Gates: tsc 0 Fehler · verify-kronmark 510/510 PASS · build PASS · budgets 5/5 PASS. Live auf GitHub Pages veroeffentlicht und per Live-Browser-QA (1920x1080 + 1366x768) mit 0 Konsolen- und 0 Netzwerk-/404-Fehlern geprueft.

Verantwortlich: Chef Grok Bot · Stand: 2026-12-28 · wird nach jedem Auftrag aktualisiert

## Aktueller Stand
- Synced auf `origin/main` (`61d86ab` + STATE-Update) und live auf `gh-pages`
- Commits: A1 `8229dea` · A2 `8c12c4f` · A3 `16173fa` · A4 `aca731e` · A5 `eed1084` · Asset-Restore `921c2ae` · Feinschliff `72f24ef`
- Lokaler Teststand: npx tsc --noEmit 0 Fehler · verify-kronmark.mts 510/510 PASS · npm run build PASS · node scripts/check-budgets.mjs 5/5 PASS
- Budgets lokal: Raw 1.703.845 / 1.825.000 B (93,4 %) · Gzip 483.363 / 495.000 B (97,6 %) · Initial-Entry 436.124 / 666.230 B (65,5 %) · Lazy-3D 686.656 / 720.000 B (95,4 %) · Assets 12.355.964 / 12.582.912 B (164 Dateien, 98,2 %) · kein Budget angehoben
- Baseline `origin/main` `9e8a4d8`: verify 504 bestanden, 1 fehlgeschlagen (GB79), weil die 4 Artefakt-PNGs fehlen
- Live: https://mxneuberger-star.github.io/kronmark/
- GB-78: `drawFogOverlay` verschiebt den Nebel um `+ox/+oy`
- Naechstes Paket nach Abnahme: Paket B Menuefuehrung
