# Release-Checkliste — Projekt Kronmark
Verantwortlich: der Thread, der veröffentlicht · Stand 2027-01-02 · Freigabe und Urteil: `CLAUDE.md` und `TEAM.md`

- [ ] GitHub-Prüfungen grün für genau diesen Stand, nötiges Urteil liegt vor (`TEAM.md`, „Prüftiefe nach Risiko“)
- [ ] Zusammenführen und Veröffentlichen als zwei Schritte: erst `"merged": true` lesen, dann `node scripts/publish-pages.mjs`
- [ ] Voriger Live-Stand als Rückweg in `STATE.md` notiert
- [ ] Budgets (budgets.md) eingehalten
- [ ] Sichtbares bei 1366×768 und 1920×1080 selbst angesehen
- [ ] Save-Migration: alte kronmark-v2-Saves laden
- [ ] CREDITS.md / Lizenzen vollständig
- [ ] Barrierefreiheits-Optionen geprüft
- [ ] Diagnose-Export funktioniert
- [ ] CHANGELOG.md aktualisiert
- [ ] gh-pages-Stand = freigegebener Commit
- [ ] GitHub-Prüfung „Live-Seite startet“ grün, https://mxneuberger-star.github.io/kronmark/

## Notfallplan
main oder gh-pages kaputt → wer veröffentlicht hat, stellt letzten grünen Stand per neuem Revert-Commit her (kein Force-Push), meldet Max Ursache & Dauer, legt Eintrag in lessons-kronmark.md an.

## Veröffentlichung
Store, Trailer, Namens-/Markenprüfung, Datenschutzhinweis, Altersfreigabe: nur vorbereiten, Sammlung in HUMAN-TODO.md.
