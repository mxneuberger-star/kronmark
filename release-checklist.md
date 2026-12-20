# Release-Checkliste — Projekt Kronmark
Verantwortlich: Chef Grok Bot + Loki · Status: Gerüst (Befehl D Punkt 9)

- [ ] Qualitäts-Gate (tsc 0 Fehler, verify-kronmark.mts alle PASS, Build grün, Fuzzer sauber)
- [ ] Budgets (budgets.md) eingehalten
- [ ] Visuelle Regressionstests grün
- [ ] Save-Migration: alte kronmark-v2-Saves laden
- [ ] CREDITS.md / Lizenzen vollständig
- [ ] Barrierefreiheits-Optionen geprüft
- [ ] Diagnose-Export funktioniert
- [ ] CHANGELOG.md aktualisiert
- [ ] gh-pages-Stand = freigegebener Commit
- [ ] Live-Link https://mxneuberger-star.github.io/kronmark/ erreichbar

## Notfallplan
main oder gh-pages kaputt → Chef stellt letzten grünen Stand per neuem Revert-Commit her (kein Force-Push), meldet Max Ursache & Dauer, legt Eintrag in lessons-kronmark.md an.

## Veröffentlichung
Store, Trailer, Namens-/Markenprüfung, Datenschutzhinweis, Altersfreigabe: nur vorbereiten, Sammlung in HUMAN-TODO.md.
