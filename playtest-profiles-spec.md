# Playtest-Profile & Menschlicher Testplan — Projekt Kronmark

**Stand:** `origin/main` (`1e87499`) · **Geltungsbereich:** Befehl C Punkt 4 (`playtest-report.md`, `HUMAN-TODO.md`) · **Ablage:** Entwurf für Schritt 4 (Engine/QA-Umsetzung durch Grok Bot, Loki & richter).

---

## 1. Rahmen & Determinismus-Garantie

- **Reine öffentliche Engine-API:** Der Runner ruft ausschließlich exportierte Funktionen aus `src/game/engine.ts` auf und mutiert `Game` nie direkt.
- **Kein `Math.random()` / `Date.now()`:** Alle Profil-Entscheidungen nutzen einen eigenen deterministischen 32-Bit-PRNG (`prng32(seed ^ profileHash ^ (day * 31) ^ step)`, analog `rng32` in `src/game/engine.ts`).
- **Standard-Testmatrix (Ziel-Laufzeit < 3 s gesamt):**
  - 5 Profile × 5 feste Seeds (`[3, 11, 27, 42, 77]`) im Solo-Modus (`newGame(seed, "foe", 36, difficulty, { gameMode: "solo" })`), je 40 Tage auf `kronmark` (plus Kurz-Check `relaxed` für `beginner` und `iron` für `aggressive`/`defensive`).
  - 1 zusätzlicher 60×60-Midgame-Lauf (60 Tage, Seed `11`) für Krisen-/Siegel-Metriken (`g.sevenSeals`).
  - 1 Koop-Rauchtest (`coop: true`, Seed `3`, `36×36`, 25 Tage) mit `aggressive` (P1) + `economy` (P2) inkl. `takeSeat()`.

---

## 2. Gemeinsamer Zustands-Dispatcher & Softlock-Wächter

Pro Schritt wertet der Runner `g.mode` (`"title" | "handoff" | "map" | "town" | "combat" | "victory"`) aus:

1. **`"title"`** → `startGame(g)`.
2. **`"handoff"`** → `takeSeat(g)`.
3. **`"victory"`** → Lauf beendet (`winner: 0 | 1`).
4. **Offene Pflicht-Prompts auf `"map"`** (vor Bewegung abräumen):
   - Kampf-Zusammenfassung: `dismissCombatSummary(g)`.
   - Level-Up (`g.offer === g.turn`): `chooseGrowth(g, pick)`.
   - Event (`g.event`): `resolveEvent(g, "a" | "b" | "leave")`.
   - Karten-Event (`g.activeMapEvent`): `resolveMapEvent(g, choiceIndex)`.
   - Kampagnen-Entscheidung (`g.campaign`): `chooseCampaignBranch(g, actId, choiceId)`.
5. **`"town"`** → Profil-Bau/Rekrutierung (`build`, `startSlotBuild`, `recruit`, `setProvinceEdict`, `setTownTax`, `buyTownGear`, `upgradeGear`, `enchantGear`), danach `closeTown(g)`.
6. **`"combat"`** → Pro eigenem Zug (`activeUnit(g.combat)?.side === 0`): Profil wählt zwischen `useUnitAbility`, `castSpell`, `triggerArenaProp`, `moveCombatUnit`, `attackTarget`, `brace`, `waitTurn`, `fleeCombat` (oder `autoResolveCombat` nur falls explizit getestet). Gegnerzug über `aiStrike(g)`.
7. **`"map"`** → `setHeroStance`, `setCrownDecree`, `startResearch` (via `getAvailableTechs`), Zielwahl aus `reachable(g)` → `tryMove(g, tx, ty)`. Wenn keine sinnvolle Bewegung/Aktion mehr übrig: `endTurn(g)`.

**Abbruch- & Softlock-Regeln:**
- `MAX_STEPS_PER_DAY = 80` (verhindert Endlosschleifen in Modals/Stadt).
- `MAX_COMBAT_ROUNDS = 40` → Abbruchcode `COMBAT_LOOP`.
- `STALL_DAYS = 8` Tage in Folge ohne Fortschritt (kein neuer Kampf, kein Bau, keine neue Mine, kein Erkundungszuwachs via `explorationStats`) → Abbruchcode `STALL_LOOP`.
- Unbehandelter Zustand / Ausnahme → Abbruchcode `SOFTLOCK_MODE` + letzter Seed, Tag, `mode`.

---

## 3. Die 5 deterministischen Playtest-Profile

### 3.1 `random` (Zufalls- & Fuzzer-Profil)
- **Zweck:** Findet Abstürze, tote Zustände, ungültige Modal-Reihenfolgen und Randfälle.
- **Karte:** Wählt gleichverteilt per PRNG ein erreichbares Ziel aus `reachable(g)` (Gewichtung: 50 % Interaktionsfeld Mine/Monster/Truhe/Event/Stadt, 50 % beliebiges Feld); zufällige Haltung (`normal`/`march`/`camp`) alle 3 Tage.
- **Stadt:** Wenn in eigener Stadt (`openTown`), versucht 1 zufälliges bezahlbares Gebäude (`build` oder `startSlotBuild`) + zufällige bezahlbare Rekrutierung (`recruit`).
- **Events/Wachstum/Forschung:** Zufällige legale Wahl aus verfügbaren Optionen (`chooseGrowth`, `resolveEvent`, `resolveMapEvent`, `startResearch`).
- **Kampf:** Wählt zufällig aus legalen Aktionen (30 % `useUnitAbility` falls `abilityPreview` != null, 20 % `castSpell` falls `spellPreview` != null, 40 % `attackTarget`, 10 % `brace`/`waitTurn`). Nie `fleeCombat` außer HP < 15 % mit 20 % Chance.

### 3.2 `defensive` (Schildwall- & Überlebens-Profil)
- **Zweck:** Prüft, ob defensives Spiel stabil überlebt, nicht verhungert und Belagerungen/Calder abwehrt.
- **Karte:** `setHeroStance(g, "camp")` sobald Armeestärke < 65 % des Startwerts oder nach Verlusten; sonst `normal`. Greift Monster nur an, wenn `power(hero.army) >= power(m.army) * 1.35`. Meidet Fürst Calder unter `1.4×` Übermacht; nutzt `diplomacyAction(g, "tribute")` bei nahem Calder und ausreichend Gold.
- **Stadt:** Bau-Priorität `watch` → `citadel` → `barracks` → `range`, dazu Schutz-/Ordnungs-Slots (`startSlotBuild`), konservative Steuer (`setTownTax` niedrig/normal). Rekrutiert bevorzugt `pike` + `bow`, wählt `bulwark`-Branch (`chooseUnitBranch`).
- **Kampf:** `pike` zieht sofort `shieldwall` (`useUnitAbility`) bzw. `brace`; nutzt `ward` vor `bolt`; greift Gegner mit höchstem `preview().hit / back`-Verhältnis an; nutzt `fleeCombat` wenn eigene `power` < 30 % der gegnerischen Reststärke.
- **Wachstum:** Priorisiert `armorer` → `tactics` → `estates`.

### 3.3 `aggressive` (Tempo- & Rush-Profil)
- **Zweck:** Prüft Snowballing, Kampf-Balance, KI-Gegenwehr und ob ein früher Rush dominant ist.
- **Karte:** `setHeroStance(g, "march")`, `setCrownDecree(g, "muster")`. Priorisiert erreichbare Monster bis `power(hero.army) >= power(m.army) * 0.9`, dann feindliche Minen, Fürst Calder und gegnerische Stadt (Belagerung).
- **Stadt:** Bau-Priorität `watch` → `barracks` → `range` → `stable` → `spire`. Rekrutiert sofort maximal mögliche Truppen; wählt `reaper`-Branch (`chooseUnitBranch`).
- **Kampf:** Maximiert Burst-Schaden via Argmax über `abilityPreview` (z. B. `pierce`, `lance`, `ambush`), `spellPreview` (`bolt`, `bless`, `shatter`, Psy-Offensivzauber) und `preview(g, target).hit`. Kein `fleeCombat`, kein `brace` (außer letzter Stack blockiert).
- **Wachstum:** Priorisiert `offense` → `archery` → `logistics` → `tactics`.

### 3.4 `economy` (Ausbau- & Snowball-Profil)
- **Zweck:** Prüft Ressourcen-Engpässe, Markt/Handel, Schmiede/Runen und späte Übergänge (Woche 3–6).
- **Karte:** `setCrownDecree(g, "tax")` (ab Woche 2 ggf. `roads`). Priorisiert unbewachte/leicht bewachte Minen (`power >= 1.15×`), Truhen und Karawanen (`tradeMerchantBundle`). Greift gegnerische Hauptstadt erst ab Tag 15 und `power >= 1.5×` an.
- **Stadt:** Bau-Priorität `market` → `watch` → Rohstoff-Slots (`startSlotBuild`) → `citadel` → `spire`. Nutzt `trade()` gezielt bei Engpass (`wood < 5`, `ore < 5`, `crystal < 2`). Hält `startResearch()` permanent aktiv (`getAvailableTechs`). Investiert Überschuss-Gold in `buyTownGear`, `upgradeGear` und `enchantGear` (`greed`/`bastion`).
- **Kampf:** Effizienz-Optimierung (minimiert eigene Verluste: wählt Ziel mit niedrigstem `preview().back`, nutzt `slow`/`ward` und Fernkampf-Fokus).
- **Wachstum:** Priorisiert `estates` → `logistics` → `scouting`.

### 3.5 `beginner` (Anfänger- & Erstspieler-Heuristik)
- **Zweck:** Misst reale Einstiegshürde und ob das Spiel ohne Kenntnis aller 20 Systeme fair spielbar bleibt.
- **Karte:** Bleibt dauerhaft in `normal`-Haltung; ignoriert in Woche 1 (Tag 1–7) bewusst Kron-Erlasse, Provinz-Edikte, Forschung, Diplomatie, Schmiede/Runen und Reliquiar. Läuft einfach zum nächstgelegenen sichtbaren Ziel (Truhe → Mine → Monster mit `power >= 0.85×`).
- **Stadt:** Öffnet Stadt nur alle 3 Tage (`day % 3 === 1`), baut das erste bezahlbare Basisgebäude (`watch`/`barracks`/`range`) und rekrutiert nur, wenn Gold > 800 (vergiss-Simulation für typische Erstspieler).
- **Kampf:** Nutzt zu 65 % Standard-Angriff (`attackTarget` auf den nächsten/ersten lebenden Gegner), nur zu 35 % (deterministisch via PRNG) `useUnitAbility` oder `castSpell`. Nutzt nie `waitTurn`, `brace` oder `fleeCombat`.
- **Wachstum:** Wählt immer die erste angebotene Option (`chooseGrowth` Index 0, `resolveEvent` `"a"`).

---

## 4. Profil-Metriken (Ausgabe für `playtest-report.md`)

Pro Profil und Schwierigkeit erfasst der Runner ein kompaktes JSON/Markdown-Summary:

| Metrik | Bedeutung / Warnschwelle |
|---|---|
| `winRate` / `lossRate` / `stallRate` | `stallRate > 0 %` = sofortiger P0-Blocker; `beginner` auf `relaxed` sollte ≥ 50 % gewinnen. |
| `avgDaysToEnd` | Tempo-Indikator (36×36 Ziel: 12–35 Tage). |
| `firstMeaningfulActionDay` | Tag bis 1. Mine **oder** 1. Bau **oder** 1. gewonnener Kampf (Ziel: Tag 1–2). |
| `avgCombatRounds` | Kampf-Pacing (Ziel: 2–6 Runden; > 12 deutet auf Schadens-/Rüstungs-Stalemate hin). |
| `daysToCrisis` | Erster Tag mit `sevenSeals.openedSeals > 0` (auf 60×60). |
| `deadDecisions` | Aktionen/Systeme, die über alle Läufe eines Profils 0× profitabel gewählt wurden. |
| `parityMismatches` | Stichproben-Abweichungen zwischen `preview()`/`abilityPreview()`/`spellPreview()` und echtem Ergebnis (muss **0** sein). |
| `dominanceDelta` | Abstand `winRate(bestProfile) - winRate(secondBest)` (> 35 Prozentpunkte = Balancing-Alarm). |

---

## 5. Checkliste: Menschlicher Playtest-Plan (für `HUMAN-TODO.md`)

**Setup:** 3–5 Testpersonen (Mix aus 1–2 Strategie-/HoMM-Spielern und 1–2 Gelegenheitsspielern), je 15–20 Min. live auf `https://mxneuberger-star.github.io/kronmark/` (Solo-Modus, `36×36`, Schwierigkeit `Kronmark`). Kein Vorab-Erklären, lautes Denken (Think-Aloud).

**Die 5 Leitfragen (direkt nach Minute 5 stellen):**
1. War innerhalb von 30 Sekunden klar, wie du das Spiel startest und was dein erster Zug ist?
2. Gab es einen Moment, in dem ein Klick nichts bewirkt hat oder unklar war, warum ein Feld nicht erreichbar ist?
3. Hast du den ersten Kampf ohne Anleitung verstanden (Zugleiste, Schadensvorschau, aktive Fähigkeiten)?
4. Welche Panels oder Knöpfe hast du bewusst ignoriert, weil sie dich zu früh erschlagen haben?
5. Hattest du nach 5 Minuten Lust auf „noch einen Zug“ — und was war der größte Bremsklotz?

**Messpunkte pro Testperson (Protokollzeile):**
- Zeit bis Spielstart (Sekunden) & Zeit bis 1. Kampf (Sekunden)
- Anzahl Klick-Hänger / Rückfragen an den Beobachter
- Bewertung (1–5): **Spielspaß**, **UI-Klarheit**, **Kampf-Lesbarkeit**
- Schwierigkeitsempfinden: `zu leicht` / `genau richtig` / `unfair`
- 1 Satz: „Was würdest du als Erstes verbessern?“
