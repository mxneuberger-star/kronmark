# Roadmap — Projekt Kronmark

*(Gerüst angelegt gem. Befehl C, Punkt 2 — Standardziel bis zur Entscheidung des Auftraggebers: stabiler, durchgängig spielbarer vertikaler Slice, danach öffentliche Demo.)*

## Arbeitsannahme Release-Ziel
- **Vertikaler Slice:** Intro → Onboarding → Weltkarte → mehrere Kämpfe → Festung → erste Krise → Speichern/Laden
- **Danach:** Öffentliche Demo

## Aktive Reihenfolge (Befehl C)
`5 (Sicherheit) -> 1 (Design-Pillars) -> 2 (Roadmap & Scope-Schnitt) -> 6 (Lizenzen & CREDITS-Audit) -> 4 (Automatisierte Playtest-Profile) -> 3 (Onboarding/Tutorial-Prüfung) -> 7 (Barrierefreiheit & Perf-Untergrenze)`

## Laufender Auftrag
- **Pass 21:** Solo-Modus, UX- & Flow-Polish, Koop-Balance (in Arbeit)

## Budget-Vorsorge (Max-Entscheidung 6)
1. Vite `manualChunks` (vendor/content) — direkt nach dem Tages-KI-Pass
2. Lazy-Loading `RealmModal`, `ReliquaryModal`, `WorldIntelModal`, `CampaignModal`, `TownPanorama` (gdfhBot)
3. Initial-Chunk ins Budget-Gate aufnehmen, Ziel ≤ 80 % des Gates
4. engine.ts- & Kronmark.tsx-Modul-Split erst nach Freigabe (Details tech-debt.md)

## Max-Entscheidungen 2026-12-20
- Tages-KI-256×256-Pass vor Pass 23 · Lore-Cleanup umgesetzt · nur weiche Merges (UI/Pacing) · itch.io-Monsterpack pausiert

## Scope-Schnitt-Liste (was fliegt zuerst raus)
- *(wird in Schritt 2 auf Basis des Team-Brainstorms & der Design-Pillars ausgefüllt)*

## Phase-3-Optionen *(nur auf ausdrücklichen Auftrag von Max)*
- *(werden erst nach Prüfung gegen Design-Pillars & Roadmap vorgeschlagen)*
