# Changelog — Projekt Kronmark
Verantwortlich: Chef Grok Bot

## 2026-12-20
- **Max-Entscheidung 1 (Tages-KI 256×256 Optimierungs-Pass, Koop zuerst):** `lordField()` (`WeakMap`-Terrain-Kosten-Cache, 3-Bucket-`Int32Array`-Scratch, ausgerollte 4-Nachbarn-Schleife), Shallow-Copy für P1→P2-Handoff in `endTurn()` & `takeSeat()` sowie Dirty-Check in `reveal()`. Ergebnis bei 100 % bit-identischer SHA-256-Parität: Koop 256×256 `9,367→2,193 ms` (`p95 2,476 ms`), Solo 256×256 `6,456→2,114 ms` (`p95 2,598 ms`), Solo 64×64 `0,794→0,539 ms`; Freeze-Limits in `budgets.json`/`budgets.md` durch feste +10-%-Grenzen (`2,325 / 2,412 ms`) ersetzt, Tech-Debt erledigt.
- **Max-Entscheidungen 2/3/5/6:** Lore-Cleanup (Blut-Sigille, Schicksals-Siegel, Albedo-Siegel, Äther-Takt, Pleroma-Krater, Obelisk der Kalten Sonne, Woche des Eisenzolls; IDs unverändert), `design-pillars.md` + `playtest-profiles-spec.md` übernommen, Code-Splitting-Plan in `tech-debt.md`/`roadmap.md`, alle 6 Entscheidungen in `decisions.md`.
- **Befehl D Punkt 5 (Save-Robustheit):** Deterministische 64-Bit-Prüfsumme (`computeSaveChecksum`, `verifyAndParseSave`), 3-Slot-Autosave-Rotation mit automatischem Korruptions-Rückfall (`saveAutosaveRotated`, `loadBestAutosave`), gehärteter Datei-Export/-Import & Expeditions-Seed-Codes (`exportSaveFileJson`, `importSaveFileJson`, `encodeExpeditionSeedCode`, `decodeExpeditionSeedCode`) sowie 3 dauerhafte Migrations-Fixtures in `scripts/fixtures/saves/` (verify-kronmark.mts: 237/237 PASS).
- Befehl D Punkt 4: budgets.md + budgets.json (Messung richter, Basis `480f92f`), Gate `npm run check:budgets`, Tech-Debt Tages-KI 256×256
- Befehl D Punkt 2: lore-bibel.md (Neuer Bothbt) inkl. Inspirationsrahmen; ARCHITECTURE.md nach richter-Review; Lernlog-Eintrag gdfhBot
- Befehl D: Gerüst (STATE, ARCHITECTURE, lore-bibel, budgets, tech-debt, release-checklist, CHANGELOG) + Punkt 1 (STATE.md, ARCHITECTURE.md)
- Befehl C: Gerüst-Dateien & Git-Sicherheitsregeln (`caee0fd`)
- Pass 21 Engine: Solo-Modus, Marschpunkte-Diagnose, Post-Combat-Summary, Koop-Balance (`dbff326`, 224/224 PASS) — noch nicht live
- Pass 20: Taktische 9×5-Belagerung, 3-Akt-Kampagne, 88 SFX (`049df56`, live als gh-pages `f2473b6`)
