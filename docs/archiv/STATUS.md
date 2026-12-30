# Kronmark — Fortschritt

Projekt: https://github.com/mxneuberger-star/kronmark

## Pass-2-Gate (Moral und Magie)

Grün, wenn `npx tsc --noEmit` mit Exit 0 endet und das Gate **28/28** besteht:

`npx esbuild scripts/verify-kronmark.mts --bundle --platform=node --format=esm --outfile=/tmp/verify-kronmark.mjs && node /tmp/verify-kronmark.mjs`

Enthalten:
- Moral ist an Saat, Runde und Haufen gebunden. Ein Volk hebt, ein gemischtes Heer senkt.
- Magierturm: +2 Angriff und Mana 12/12.
- Vier Sprüche: Eile, Bannen, Blitz, Segen. Einer pro Runde, jeder kostet 3.
- `preview()` und der Schlag nennen mit Segen dieselbe Zahl.
- Die eigene Stadt mit Turm füllt das Mana.
- Alte Stände ohne Magie-Felder laden. 36×36 bleibt gültig.

## Nächster Block

Deutlich größere Karten auf `g.w × g.h`. Erzeugung nimmt die Kantenlänge (36, 48, 64). `restoreGame()` akzeptiert jeden Stand, dessen Gelände zur Kante passt, und füllt fehlende Felder. Zeichnen und Minikarte lesen `game.w` und `game.h` und lassen Felder außerhalb des Fensters aus.
