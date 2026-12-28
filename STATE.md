# STATE — Projekt Kronmark
> **Stand 2026-12-28 (GB-81):** Der Heldenbogen zeigt nur noch natuerliches Deutsch (Meisterfähigkeiten statt Keystones, Meisterschaft statt BP, Meisterfähigkeit statt Meister-Keystone, erster besiegter Gegner statt erster Kill, Verteidigung statt Def. u. a.); neuer Regressionstest GB81 (505/505 PASS). Neue Rolle Game-Dev-Berater / Blinde-Flecken-Wächter in ARCHITECTURE.md verankert, erster Blinde-Flecken-Check dort dokumentiert. Die 4 GB-79-Artefakt-PNGs sind auf main wiederhergestellt. Details in CHANGELOG.md.

Verantwortlich: Chef Grok Bot · Stand: 2026-12-28 · wird nach jedem Auftrag aktualisiert

## Aktueller Stand
- Arbeitsbranch: `main` (synchron mit `gh-pages` inkl. GB-77, GB-78, GB-79, GB-80, GB-81)
- Teststand GB-81: npx tsc --noEmit 0 Fehler · verify-kronmark.mts 505/505 PASS (ohne Fix 504 bestanden, 1 fehlgeschlagen) · npm run build PASS · node scripts/check-budgets.mjs 5/5 PASS
- Budgets GB-81: Raw 1.696.397 / 1.825.000 B (93,0 %) · Gzip 480.628 / 495.000 B (97,1 %) · Initial-Entry 436.124 / 666.230 B (65,5 %) · Lazy-3D 683.684 / 720.000 B (95,0 %) · Assets 12.356.160 / 12.582.912 B (164 Dateien, 98,2 %) · kein Budget angehoben
- Live: https://mxneuberger-star.github.io/kronmark/
- Gate-Befehl: `npx tsx scripts/verify-kronmark.mts`
- Teststand GB-80: `npx tsc --noEmit` 0 Fehler · verify-kronmark.mts 504/504 PASS (ohne Fix 503 bestanden, 1 fehlgeschlagen) · `npm run build` PASS · `node scripts/check-budgets.mjs` 5/5 PASS
- Budgets GB-80 (auf main ohne rohe MP3s): Raw 1.696.442 / 1.825.000 B (93,0 %) · Gzip 480.671 / 495.000 B (97,1 %) · Initial-Entry 436.124 / 666.230 B (65,5 %) · Lazy-3D 683.684 / 720.000 B (95,0 %) · Assets 12.356.380 / 12.582.912 B (164 Dateien, 98,2 %) · kein Budget angehoben
- Teststand GB-78: `npx tsc --noEmit` 0 Fehler · verify-kronmark.mts 502/502 PASS (ohne den Fog-Fix 501 bestanden, 1 fehlgeschlagen) · `npm run build` PASS · `node scripts/check-budgets.mjs` 5/5 PASS
- Budgets: Gzip 479.661 / 495.000 B (15.339 B frei) · Assets 12.551.336 / 12.582.912 B (167 Dateien) · kein Budget angehoben
- GB-77: Kampf-Zugfolge mit Positionsnummern, Initiative-Wert und "Am Zug"; Haufen-Badges mit LP-Zahl; schwebende Schadenszahl in LP am getroffenen Haufen (auch bei gefallenen Haufen), Treffer-Blitz, Einschlagring, Zielvorschau direkt am Ziel; deutsche Beschriftungen im Kampf
- GB-78: `drawFogOverlay` verschiebt den Nebel um `+ox/+oy` statt `-ox/-oy`, damit er beim Schwenken mit dem statischen Welt-Cache mitlaeuft
- `km-texts.bin` und `voice-pack.json` sind reines ASCII (Base64), damit Text-Uploads ueber den GitHub-Connector sie nicht beschaedigen

## Punkt 4 — Messstand Calder (ehrlich)
- Regressionstest bis Tag 16 auf Seeds 3/11/27/42/77: PASS (Bewegungstage 14/13/14/14/15 von 15, secure 0 %, Belagerung im Fenster 12-18)
- Leerlauf bis Tag 40: Bewegungstage 14/13/14/14/21 von 39 — Ziel >= 18/40 nur auf Seed 77 erreicht
- Erster Kontakt ausserhalb Tag 12-18 in 6 von 40 Messlaeufen (Tag 8, 9 oder 11)
- Median-Gold Tag 40 gesamt 23.660,5 (Ziel <= 25.000 erreicht), Profil economy 59.763 und beginner 35.548 darueber
- KI max 3,314 ms (Ziel <= 5 ms erreicht)

## Bekannte Stolpersteine
- Die Reihenfolge in `km-texts.bin` haengt vom Build ab; immer die Datei aus demselben Pages-Build wie das Bundle veroeffentlichen
- `origin/main` enthaelt die 7 rohen MP3s nicht (nur `voice-pack.json`); das Spiel laedt das Paket
- Nur den Live-Link oben teilen, nie lake-kite-amber-vivid.grok.me
- Unit-Tests ersetzen keinen Klick-Playtest

## Naechste Schritte
1. Calder-Zielwerte, die noch nicht erreicht sind (Bewegungstage im Leerlauf, Kontaktfenster in einzelnen Laeufen, Gold bei economy/beginner), nur nach Entscheidung von Max weiter bearbeiten
2. GB-76 hat die Blockfigur im Charaktereditor durch das gemalte Heldenportraet ersetzt
