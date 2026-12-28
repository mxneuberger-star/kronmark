# STATE — Projekt Kronmark
> **Stand 2026-12-28 (GB-75, Abschluss Punkt 5):** Schub 5 (0a), Gzip-Reserve (0b), Kamera (1), Maus-Feedback (2), Stimmen-Schalter + Tag-1-Prolog (3), Menue-/Deutsch-Pass, Titel-Optionen-Fix und Punkt 4 (P0-Blutungs-Fix, Calder-KI) sind umgesetzt. Details in `CHANGELOG.md`.

Verantwortlich: Chef Grok Bot · Stand: 2026-12-28 · wird nach jedem Auftrag aktualisiert

## Aktueller Stand
- Arbeitsbranch: `gb65-neural-voice`, Basis `13b3b3f` (Punkt 4) + dieser Doku-Commit
- Live: https://mxneuberger-star.github.io/kronmark/
- Gate-Befehl: `npx tsx scripts/verify-kronmark.mts`
- Teststand: `npx tsc --noEmit` 0 Fehler · verify-kronmark.mts 499/499 PASS · `npm run build` PASS · `node scripts/check-budgets.mjs` 5/5 PASS
- Budgets: Gzip 474.015 / 495.000 B (20.985 B frei) · Assets 12.551.000 / 12.582.912 B (167 Dateien) · kein Budget angehoben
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
2. Helden-Icon im Charaktereditor ist noch die einfache Blockfigur
