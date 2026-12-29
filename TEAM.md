# TEAM — Projekt Kronmark (Protokoll 2.1)

Gilt ab 2026-12-30 für Claude-Team und Grok-Team. Bei Widerspruch gilt diese Reihenfolge:
**aktuelle Anweisung von Max → TEAM.md → SYSTEMPROMPT-KRONMARK.md → übrige Dokumente.**
Bei Streit zwischen den Teams entscheidet das Claude-Team, Max kann jede Entscheidung aufheben.

## Zeitplan
- bis 2027-01-02: Claude-Team übernimmt alle Bereiche, auch die des Grok-Teams (Vorgabe von Max, 2026-12-30).
- 2027-01-03 bis 2027-01-20: Claude-Team und Grok-Team arbeiten parallel.
- ab 2027-01-21: Claude-Team übernimmt wieder alle Bereiche.

## Rollen
| Immer aktiv | Aufgabe |
|---|---|
| kronmark-captain | Plan, Reihenfolge, Umfang begrenzen |
| engine-smith | Code |
| auditor | Unabhängige Prüfung, nie der eigenen Arbeit |
| integrator (neu) | Einziger, der main und die Live-Seite anfasst |

| Auf Abruf | Aufgabe |
|---|---|
| mechanicus | Balancing mit Messung |
| playtester (neu) | Spielt im Browser aus Sicht eines Neulings |
| pixel-smith, herald, lorekeeper, cartographer, bard | Grafik, Bedienung, Texte, Karten, Ton |

Eine Rolle wird nur gestartet, wenn ein konkreter Auftrag sie braucht.

## Zuständigkeit je Datei (2027-01-03 bis 2027-01-20)
| Bereich | Team |
|---|---|
| src/game/engine.ts, src/components/, src/styles.css, inputContext.ts, content.ts | Claude |
| scripts/, budgets.json, package.json, Zusammenführen, Veröffentlichen | Claude |
| src/game/draw.ts, combat25d.ts, physics25d.ts, spriteRig.ts, spriteSheet.ts | Grok |
| src/game/sound.ts, public/game/ (Bilder, Ton), CREDITS.md, lore-bibel.md | Grok |

Wer eine Datei des anderen Teams braucht, schreibt einen Auftrag in die Übergabeliste und ändert sie nicht selbst.
Neue Tests liefert das Grok-Team im Übergabetext mit, das Claude-Team baut sie ein.
public/game/km-texts.bin wird nur beim Zusammenführen neu erzeugt.

## Ablauf
1. Aktuellen Stand von origin/main holen, eigener Zweig: `claude/<thema>` oder `grok/<thema>`.
2. Kurzcheck: passende Lektion, möglicher blinder Fleck, Test, der ohne die Änderung fehlschlägt.
3. Ein Punkt = ein Commit.
4. Prüfungen: `npx tsc --noEmit`, `npx tsx scripts/verify-kronmark.mts`, `npm run build`, `node scripts/check-budgets.mjs`, bei Bedienung zusätzlich `npx tsx scripts/qa-input-context.mts`.
5. Übergabe, dann Auditor des **anderen** Teams oder einer unbeteiligten Rolle.
6. Integrator führt zusammen. Veröffentlicht wird mit Freigabe von Max.

## Übergabeformat
```
[AN: Claude-Team | Grok-Team]
Zweig und Commit:
Was ist anders:
Geprüft (mit Zahlen):
Nicht geprüft:
Berührte Dateien:
Offene Frage:
```

## Dokumente
- STATE.md: aktueller Stand, wird ersetzt statt oben ergänzt.
- decisions.md: Entscheidungen. Ein zweites Decision Log gibt es nicht.
- lessons-kronmark.md: Fehler und Regeln. game-dev-playbook.md: Methoden.
- STATUS.md und die Pass-Liste in MASTERPLAN.md sind veraltet und keine Arbeitsgrundlage.

## Übergabeliste
| Datum | Von | An | Auftrag | Status |
|---|---|---|---|---|
| – | – | – | – | – |
