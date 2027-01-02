# Tech-Debt — Projekt Kronmark
Verantwortlich: Claude-Team · Stand 2027-01-02 (PR 57) · Aufräumen nur beim Bearbeiten der Stelle, als eigener Commit ohne Änderung am Verhalten (`TEAM.md`, „Ablauf je Punkt“)

| Schwachstelle | Risiko | Aufwand | Vorschlag |
|---|---|---|---|
| engine.ts sehr groß (20.300 Zeilen, am 20.12. noch 10.730) | mittel | hoch | Neue Regeln in eigene Dateien, wie `ties.ts`, `parties.ts`, `worldMap.ts`. Kein Umbau am Stück ohne Freigabe von Max, und nur mit unveränderten Tests, Paritäts-Paaren und gleichem Ergebnis je Seed |
| Kronmark.tsx groß (4.200 Zeilen, am 20.12. noch 5.427) | mittel | hoch | Den bearbeiteten Teil jeweils herauslösen |
| ~~Spielstand ohne Prüfsumme~~ **ERLEDIGT:** `_checksum`, ohne Prüfsumme gilt ein Stand als alt und lädt trotzdem | erledigt | erledigt | `src/game/engine.ts` |
| ~~Tages-KI 256×256 über 5-ms-Ziel~~ **ERLEDIGT (2026-12-20, Max-Entscheidung 1):** Koop 9,367→2,193 ms (p95 2,476 ms), Solo 6,456→2,114 ms (p95 2,598 ms), 64×64 0,794→0,539 ms | erledigt (unter 5-ms-Ziel) | erledigt | `lordField` (WeakMap-Terrain-Kosten, 3-Bucket-Int32Array-Scratch, ausgerollte 4-Nachbarn), Shallow-Copy bei P1-Handoff & `takeSeat`, Dirty-Check in `reveal`; 100 % SHA-256-Parität, Freeze-Limit durch +10 %-Budgets (2,325 / 2,412 ms) ersetzt |
| Spielgröße: rund 485.570 von 495.000 Byte | hoch (nächste Funktion kann die Grenze reißen) | mittel | Zeichnungen, Tabellen und Texte in die Texttabelle auslagern (`scripts/text-extract-plugin.mjs`), Messung `npm run -s check:budgets`. Aus dem Plan vom Dezember (Max-Entscheidung 6) erledigt: 3D-Teile laden erst bei Bedarf. Offen: `React.lazy` auch für `RealmModal`, `ReliquaryModal`, `WorldIntelModal`, `CampaignModal`, `TownPanorama`; danach Modul-Split nur nach Freigabe |
