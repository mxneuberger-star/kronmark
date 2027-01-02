# Design-Pillars — Projekt Kronmark
Verantwortlich: Chef Grok Bot & Neuer (Systemdesign) · Grundlage vom 2026-12-20, Fakten nachgezogen am 2027-01-02 (PR 57) · Quellen: `STATE.md`, `ARCHITECTURE.md`, `lore-bibel.md`, `docs/archiv/MASTERPLAN.md`, `src/game/engine.ts` (`origin/main`)

---

## 1. Design-Pillars (5)
1. **Deterministische Runden-Taktik (`preview() === strike()`):** Jede Kampf-, Zauber-, Fähigkeits-, Prop-, Rückstoß- und Psionik-Aktion ist 100 % rundenbasiert und zufallsfrei berechenbar. Spieler gewinnen durch Positionierung auf dem Sechseck-Kampffeld (15×11, alte Spielstände 9×5), Elementar-Ketten und Timing — nie durch verborgenes Würfelglück.
2. **Verzahnte Makro- und Mikro-Strategie:** Großkarte, Festungsbau, Steuern/Ordnung, Handel/Karawanen, Forschung, Reliquiar und Diplomatie greifen direkt ineinander. Wirtschaftliche und politische Entscheidungen auf der Karte prägen spürbar die taktischen Gefechte.
3. **Erwachsene, gnostisch-hermetische 3D-Grimdark-Sci-Fi-Fantasy:** Eine zerfallende Grenzmark unter toten Orbitalschalen und Pleroma-Rissen (*„Wie im Kern, so im Fleisch“*): stark stilisiertes, dramatisch inszeniertes 3D mit Rim-Lighting, wuchtiger Rundenkampf-Choreografie und tragischer Expeditions-Schwere.
4. **Spielbare Tiefe im Browser bei stabilen 60 FPS:** Sofort ohne Installation im Browser spielbar (1P Solo, 1v1 Hotseat, 2P Koop), mit reproduzierbaren Kampagnen-Seeds, robusten Spielständen (`kronmark-v2`) und verbindlichen Performance-Budgets.
5. **Echte Konsequenzen & klare Lesbarkeit:** Jede Machtquelle (Okkulte Überladung, Steuern/Erpressung, Eidbruch, Schlachtfeld-Narben) hat einen transparenten Preis; das UI zeigt Ursachen und Folgen vor dem Klick.

---

## 2. Zielgruppe & Sitzungslänge *(Annahmen explizit markiert)*
- **Zielgruppe `[Annahme]`:** Erwachsene Taktik- und Rundenstrategie-Spieler (Fans von *Heroes of Might & Magic*, *Total War*, *Baldur's Gate 3* / *Divinity*, *Warhammer 40k* / *Expedition 33*), die deterministische Planung, düstere Weltatmosphäre und tiefe System-Synergien schätzen.
- **Sitzungslänge `[Annahme]`:**
  - Einzelsitzung: **25–45 Minuten** (dank Autosave & 3 Slots jederzeit unterbrechbar).
  - Voller Durchlauf (1P Solo / 2P Koop): **20–35 Spieltage** (~2–4 Stunden je nach Kartengröße `64×64` bis `256×256` und Schwierigkeitsgrad).
- **Einstiegshürde `[Annahme]`:** Erster Zug in unter 60 Sekunden im neuen **1P-Solo-Default** spielbar; Tiefensysteme entfalten sich schrittweise.

---

## 3. Sieg- & Niederlagebedingungen (belegt aus `src/game/engine.ts`)
- **1P Solo & 1v1 Hotseat (`checkWinner`):**
  - **Sieg:** Eine Partei hält sämtliche Festungen (`owners.size === 1`).
  - **Niederlage:** Verlust aller eigenen Festungen an den Gegner.
- **Große Weltkarte, nur solo (`src/game/worldMap.ts`):** Sieg mit 5 Städten, darunter Nebelwehr.
- **2-Spieler-Koop (`checkWinner`, `syncCoopCapitalCountdown`):**
  - **Gemeinsamer Sieg:** **Fürst Calder** (`g.lord`) wird bezwungen (`!g.lord.alive`).
  - **Gemeinsame Niederlage:** Beide Koop-Hauptstädte fallen, beide Helden-Armeen und Festungen sind vernichtet, **oder** eine gefallene Hauptstadt wird nicht innerhalb des **3-Tage-Rückeroberungstimers** (`COOP_CAPITAL_RECAPTURE_DAYS`) befreit.
- **Endgame-Druck (`tickSevenSeals`, `tickCampaignChapter`):** Die 3-Akt-Kampagne und die Sieben-Siegel-Eskalation treiben Welt-Druck, Weltbosse und Risiko bis zum Finale *(Hinweis: eigenständige Siegel-Niederlage aktuell `unbestätigt` / im Masterplan als Endgame-Krise geführt)*.

---

## 4. Ausdrückliche Nicht-Ziele (5)
1. **Kein Echtzeit-Gameplay und kein Neuaufbau:** Kronmark bleibt 100 % rundenbasiert und iterativ auf dem bestehenden Repo — niemals Echtzeit-Klickhektik.
2. **Kein RNG in Kampf- oder Vorschaulogik:** Kein `Math.random()` in `engine.ts`; Treffer, Kettenreaktionen und KI-Entscheidungen bleiben reproduzierbar.
3. **Keine Cartoon-, Retro-Pixel- oder Comedy-Ästhetik:** Kein Kitsch, kein Comic-Bouncing, kein alberner Humor und kein billiger Esoterik-Kitsch.
4. **Keine Pay-to-Win-, Live-Service- oder Backend-Pflicht:** Keine Mikrotransaktionen, kein Zwangskonto, kein Server-Backend erforderlich — 100 % eigenständig im Browser.
5. **Kein ungebremstes Feature-Kriechen ohne Verzahnung:** Keine isolierten Minispiele oder parallelen Upgrade-Schienen ohne klare Rolle im Kernkreislauf und ohne QA-/Budget-Gate.
