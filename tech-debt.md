# Tech-Debt — Projekt Kronmark
Verantwortlich: richter + Chef Grok Bot · max. 1 kleine getestete Aufräumaktion/Woche, nie parallel zu Feature-Arbeit am selben Modul

| Schwachstelle | Risiko | Aufwand | Vorschlag |
|---|---|---|---|
| engine.ts Monolith (10730 Z.) | mittel | hoch | Modul-Split — vorgemerkt, erst nach Freigabe; nur mit unveränderten Tests (≥ 224), Paritäts-Paaren & Determinismus-Ausgabe |
| Kronmark.tsx Monolith (5427 Z.) | mittel | hoch | weitere Modals als React.memo auslagern — gleiche Bedingungen |
| Save ohne Versionsfeld/Prüfsumme | mittel | mittel | Befehl D Punkt 5 |
| ~~Tages-KI 256×256 über 5-ms-Ziel~~ **ERLEDIGT (2026-12-20, Max-Entscheidung 1):** Koop 9,367→2,193 ms (p95 2,476 ms), Solo 6,456→2,114 ms (p95 2,598 ms), 64×64 0,794→0,539 ms | erledigt (unter 5-ms-Ziel) | erledigt | `lordField` (WeakMap-Terrain-Kosten, 3-Bucket-Int32Array-Scratch, ausgerollte 4-Nachbarn), Shallow-Copy bei P1-Handoff & `takeSeat`, Dirty-Check in `reveal`; 100 % SHA-256-Parität, Freeze-Limit durch +10 %-Budgets (2,325 / 2,412 ms) ersetzt |
| Client-Bundle nahe Gate (~93 % raw/gzip; Limit 1.104.996 B / 329.479 B) | hoch (nächstes Feature kann Gate reißen) | mittel | **Code-Splitting-Plan (Max-Entscheidung 6):** (1) Vite `build.rollupOptions.output.manualChunks`: react/react-dom → `vendor`, `src/game/content.ts` → `content`; (2) `React.lazy` + `Suspense` für `RealmModal`, `ReliquaryModal`, `WorldIntelModal`, `CampaignModal`, `TownPanorama` (Initial-Chunk-Ziel ≤ 80 % des Gates); (3) `check-budgets.mjs` misst zusätzlich den Initial-Chunk; (4) danach engine.ts/Kronmark.tsx-Modul-Split nur nach Freigabe, Tests/Parität/Determinismus unverändert. UI-Teile: gdfhBot |
