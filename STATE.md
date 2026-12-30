# STATE — Projekt Kronmark
Verantwortlich: Claude-Team (Integrator) · Stand: 2026-12-30 · Zusammenarbeit: siehe `TEAM.md`

## Aktueller Stand
- **Auf `main`:** Paket A, Speichern/Laden, Solo-Niederlage, Paket B1 bis B5 (Eingabe, Kamera, Schrift, Rekrutieren), Messlauf C0, repariertes `npm ci`. Freigabe von Max für die Veröffentlichung: 2026-12-30.
- **Prüfungen:** tsc 0 Fehler · verify 562/562 · Budgets 5/5 (Gzip 490.289 / 495.000 B = 99,0 %, Assets 98,2 %) · Browser: Bedienung 40/40, Schrift 22/22 Ansichten bei 1920×1080 und 1366×768.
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
| Normal | 5/5, 0 % | 4/5, 8 % | 5/5, 0 % | 4/5, 21 % | 6 % → 14 % |
| Eisern | 4/5, 1 % | 4/5, 19 % | 5/5, 0 % | 2/5, 100 % | 6 % → 20 % |

Nachher einschließlich Hofhaltung. Gegenprobe auf 10 frischen Seeds, Nebelwehr T40: Normal 9/10 Siege, 6 % Verlust; Eisern 7/10 Siege, 18 % Verlust. Normal: erste Calder-Schlacht 9/0 gewonnen, Median 4 Runden. Erster Kontakt mit Calder an Tag 12–18: auf den fünf Seeds 3/5 statt 4/5 (auf Seed 27 kommt es bis Tag 40 zu keinem Kampf), auf den 10 frischen 9/10 statt 8/10. Koop und Spiel zu zweit sind nicht gemessen.

## Offen
1. Gemalte Stadt (`claude/r2-stadt`): Entwurf fertig, wartet auf Freigabe von Max.
2. Hofhaltung ist eingebaut (Max hat am 2026-12-30 alle genannten Ideen freigegeben): Goldvorrat an Tag 40 auf allen Graden höchstens 24.583 statt bis zu 134.805.
3. Startkämpfe: mit Langbogen und Blitz weiter meist ohne Verluste (Median 0 auf allen Graden).
4. Sektor Münster und Kepler-IX haben keine Karte. `src/game/rpg/` und `economySim.ts` sind nicht ins Spiel eingebunden.
5. Neue Helden können ohne Schild oder Harnisch nicht verteidigen.
6. Gzip-Budget überschritten: `main` `b151751` 495.726 B, mit den Schwierigkeitsgraden 496.130 B, Grenze 495.000 B. Menütexte 12 px statt 14 px.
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
