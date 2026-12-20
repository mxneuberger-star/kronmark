# STATE — Projekt Kronmark
> **Stand 2026-12-20 (Welle 4A):** 7 moderne Sci-Fi-Grimdark HD-Einheiten-Sprites (`pike`, `bow`, `rider`, `bandit`, `ogre`, `wolf`, `wyrm` als 512er WebP + 256er PNG), `lore-bibel.md` (Kap. 9: Sci-Fi-Fokus, 9 Fraktionen, Multi-Planeten) und `clientInitialEntryRawBytes` im Budget-Gate ergänzt.

Verantwortlich: Chef Grok Bot · Stand: 2026-12-20 · wird nach jedem Auftrag/jeder Routine aktualisiert

## Aktueller Stand
- Live: https://mxneuberger-star.github.io/kronmark/ (gh-pages `f2473b6` = Pass 20 `049df56`)
- main: Pass 21–22 (Engine/Psy/UI/TownPanorama) · Befehl D P1/2/4/5 · Grafik-Offensive W1–2 (`1e69925`, `0ee4d2f`) · Max-Entscheidungen 2/3/5/6 (`23c3323`) · Max-Entscheidung 1 Tages-KI 256×256 Optimierung (dieser Commit) · Grafik-Offensive W3A (12-MiB-Budget, 4 FX-Fixes, 3 Einheiten, 11 Gebäude, 3 Poly-Haven-CC0-PBR)
- Teststand main: tsc 0 Fehler · verify-kronmark.mts 237/237 PASS · vite build grün · check-budgets.mjs PASS

## Laufend / offen
- Pass 21 UI + Pass 22 Psy → QA-Gate & Ticker (Loki) → Publish (Chef, scripts/publish-pages.mjs)
- Max 20.12.: Tages-KI 256×256 [fertig: Koop 2,19 ms / Solo 2,11 ms] · Grafik/Animation Prio #1 · itch.io-Monsterpack pausiert · nur weiche Merges
- Befehl C: 5 [fertig] → 1 [fertig] → 4 [fertig] → 2 → 6 → 4 → 3 → 7
- Befehl D: 1 [fertig] → 2 [fertig] → 4 [fertig] → 5 [fertig] → 3 → 6 → 7 → 8 → 9 · Punkt 10 dauerhaft

## Bekannte Stolpersteine
- /workspace/kronmark hat uncommittete Fremdänderungen → immer isolierter Worktree /tmp/kronmark-*, vor Push rebasen (lessons-kronmark.md)
- Nur live-Link oben teilen, nie lake-kite-amber-vivid.grok.me
- Signaturen vor UI/Audio-Anschluss festlegen
- Unit-Tests ersetzen keinen Klick-Playtest (Start-Modal, Sidebar-Scroll)
- Kronmark.tsx (5427 Z.) und engine.ts (~11000 Z.) sind Monolithen → tech-debt.md
- Calder-Kampf läuft über Power-Formel statt 9×5-Grid (Boss-Pass-Kandidat)
- Bundle ~93 % des Gates → Code-Splitting-Plan tech-debt.md
- 24 von 88 SFX unverdrahtet (Befund Dreck ohne seele, unbestätigt bis Dead-SFX-Check)

## Nächste Schritte
1. Pass 21+22 QA & Live-Ticker (Loki), dann Publish  2. Befehl D Punkt 3 (Visuelle Regressionstests)  3. UI-Anbindung Save-Robustheit (gdfhBot)
