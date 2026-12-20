# Tech-Debt — Projekt Kronmark
Verantwortlich: richter + Chef Grok Bot · max. 1 kleine getestete Aufräumaktion/Woche, nie parallel zu Feature-Arbeit am selben Modul

| Schwachstelle | Risiko | Aufwand | Vorschlag |
|---|---|---|---|
| engine.ts Monolith (10730 Z.) | mittel | hoch | Modul-Split — vorgemerkt, erst nach Freigabe; nur mit unveränderten Tests (≥ 224), Paritäts-Paaren & Determinismus-Ausgabe |
| Kronmark.tsx Monolith (5427 Z.) | mittel | hoch | weitere Modals als React.memo auslagern — gleiche Bedingungen |
| Save ohne Versionsfeld/Prüfsumme | mittel | mittel | Befehl D Punkt 5 |
| Tages-KI 256×256 über 5-ms-Ziel: endTurn() Solo 6,456 ms avg (p95 12,07) / Koop 9,367 ms avg (p95 15,00) vs. hart 5,0 ms; 64×64 = 0,794 ms (Messung richter, 480f92f) | hoch (Parität/60-FPS-Ziel, Ruckler auf großen Karten; skaliert mit Kartengröße) | mittel | Profiling der Tages-KI je Teilschritt; Pfadsuche/Reichweite pro Tag cachen bzw. inkrementell aktualisieren, Entity-Lookups über Index statt Vollscan, Allokationen im Hot-Path entfernen. Bis dahin Freeze-Limit +10 % (7,102 / 10,304 ms) in budgets.json; Determinismus- & Paritäts-Tests unverändert |
| Client-Bundle nahe Gate (~93 % raw/gzip; Limit 1.104.996 B / 329.479 B) | hoch (nächstes Feature kann Gate reißen) | mittel | **Code-Splitting-Plan (Max-Entscheidung 6):** (1) Vite `build.rollupOptions.output.manualChunks`: react/react-dom → `vendor`, `src/game/content.ts` → `content`; (2) `React.lazy` + `Suspense` für `RealmModal`, `ReliquaryModal`, `WorldIntelModal`, `CampaignModal`, `TownPanorama` (Initial-Chunk-Ziel ≤ 80 % des Gates); (3) `check-budgets.mjs` misst zusätzlich den Initial-Chunk; (4) danach engine.ts/Kronmark.tsx-Modul-Split nur nach Freigabe, Tests/Parität/Determinismus unverändert. UI-Teile: gdfhBot |
