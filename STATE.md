# STATE — Projekt Kronmark
Verantwortlich: Chef Grok Bot · Stand: 2026-12-20 · wird nach jedem Auftrag/jeder Routine aktualisiert

## Aktueller Stand
- Live: https://mxneuberger-star.github.io/kronmark/ (gh-pages `f2473b6` = Pass 20 `049df56`)
- main: Pass 21 Engine `dbff326` · Pass 21 UI `43a37fc` · Pass 22 Psy-Engine `1e87499` · Befehl D Punkt 1 `03721d5` · Punkt 2 `480f92f` · Punkt 4 `efe551f` · Punkt 5 `52a8216` · Pass 22 Psy-UI `30afef0` · TownPanorama `59fc364` · Max-Entscheidungen 2/3/5/6 (dieser Commit)
- Teststand main: tsc 0 Fehler · verify-kronmark.mts 237/237 PASS · vite build grün · check-budgets.mjs PASS

## Laufend / offen
- Pass 21 UI + Pass 22 Psy → QA-Gate & Ticker (Loki) → Publish (Chef, scripts/publish-pages.mjs)
- Max 20.12.: Tages-KI-256×256-Pass vor Pass 23 (Koop zuerst) · Grafik/Animation Prio #1 · itch.io-Monsterpack pausiert · nur weiche Merges
- Befehl C: 5 [fertig] → 1 [fertig] → 4 [fertig] → 2 → 6 → 4 → 3 → 7
- Befehl D: 1 [fertig] → 2 [fertig] → 4 [fertig] → 5 [fertig] → 3 → 6 → 7 → 8 → 9 · Punkt 10 dauerhaft

## Bekannte Stolpersteine
- /workspace/kronmark hat uncommittete Fremdänderungen → immer isolierter Worktree /tmp/kronmark-*, vor Push rebasen (lessons-kronmark.md)
- Nur live-Link oben teilen, nie lake-kite-amber-vivid.grok.me
- Signaturen vor UI/Audio-Anschluss festlegen
- Unit-Tests ersetzen keinen Klick-Playtest (Start-Modal, Sidebar-Scroll)
- Kronmark.tsx (5427 Z.) und engine.ts (~11000 Z.) sind Monolithen → tech-debt.md
- Calder-Kampf läuft über Power-Formel statt 9×5-Grid (Boss-Pass-Kandidat)
- Tages-KI 256×256 über 5-ms-Ziel (6,46 Solo / 9,37 Koop ms) → eigener Optimierungs-Pass (Max)
- Bundle ~93 % des Gates → Code-Splitting-Plan tech-debt.md
- 24 von 88 SFX unverdrahtet (Befund Dreck ohne seele, unbestätigt bis Dead-SFX-Check)

## Nächste Schritte
1. Pass 21+22 QA & Live-Ticker (Loki), dann Publish  2. Befehl D Punkt 3 (Visuelle Regressionstests)  3. UI-Anbindung Save-Robustheit (gdfhBot)
