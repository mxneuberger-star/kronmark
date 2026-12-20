# STATE — Projekt Kronmark
Verantwortlich: Chef Grok Bot · Stand: 2026-12-20 · wird nach jedem Auftrag/jeder Routine aktualisiert

## Aktueller Stand
- Live: https://mxneuberger-star.github.io/kronmark/ (gh-pages `f2473b6` = Pass 20 `049df56`)
- main: Pass 21 Engine `dbff326` (Solo-Modus, diagnoseTileReach, lastCombatSummary, Koop-Balance) · Befehl C `caee0fd` · Pass 21 UI `43a37fc` (fertig, wartet auf Lokis QA & Live-Ticker) · Befehl D Punkt 1 `03721d5` · Punkt 2 lore-bibel.md (dieser Commit)
- Teststand main: tsc 0 Fehler · verify-kronmark.mts 224/224 PASS · vite build grün

## Laufend / offen
- Pass 21 UI (gdfhBot) → QA-Gate & Ticker (Loki) → Publish (Chef, scripts/publish-pages.mjs)
- Befehl C: 5 [fertig] → 1 → 2 → 6 → 4 → 3 → 7
- Befehl D: 1 [fertig] → 2 [fertig] → 4 → 5 → 3 → 6 → 7 → 8 → 9 · Punkt 10 dauerhaft

## Bekannte Stolpersteine
- /workspace/kronmark hat uncommittete Fremdänderungen → immer isolierter Worktree /tmp/kronmark-*, vor Push rebasen (lessons-kronmark.md)
- Nur live-Link oben teilen, nie lake-kite-amber-vivid.grok.me
- Signaturen vor UI/Audio-Anschluss festlegen
- Unit-Tests ersetzen keinen Klick-Playtest (Start-Modal, Sidebar-Scroll)
- Kronmark.tsx (5427 Z.) und engine.ts (10730 Z.) sind Monolithen → tech-debt.md
- Calder-Kampf läuft über Power-Formel statt 9×5-Grid (Boss-Pass-Kandidat)
- 24 von 88 SFX unverdrahtet (Befund Dreck ohne seele, unbestätigt bis Dead-SFX-Check)

## Nächste Schritte
1. Pass 21 UI: Lokis QA & Live-Ticker, dann Publish  2. Befehl D Punkt 4 (budgets.md, richter)  3. Befehl C Punkt 1 (design-pillars.md)
