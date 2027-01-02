# Werkzeuge, Bibliotheken, Quellen

Stand 2026-12-30. Vor jeder eigenen Suche hier nachsehen. Neue Zeile nur mit Urteil und Grund. Versionen und Lizenzen von Paketen stammen aus der npm-Registry.
Zwei Bedingungen gelten immer: **Verkauf erlaubt** (das Spiel soll 1 € kosten) und **offenes Ablegen erlaubt** (dieses Repository ist öffentlich).

## Vor jeder neuen Bibliothek
KI-Modelle erfinden Paketnamen, und Angreifer melden solche Namen an. Deshalb vor `npm install`: `npm view <name> repository license time.modified maintainers`. Name genau wie in der offiziellen Anleitung, Quelltext verlinkt und gepflegt, Lizenz erfüllt beide Bedingungen oben. Ergebnis als Zeile in die Tabelle. Geht es mit wenigen eigenen Zeilen, keine Bibliothek.

## Bibliotheken
| Paket | Lizenz | Urteil |
|---|---|---|
| Three.js | MIT | **bleibt.** Zeichnet bereits über WebGL, der Rest über Canvas 2D |
| pixi.js 8.24, phaser 4.3 | MIT | offen, entscheidet der Thread für Sechseckfelder mit Messung auf schwachen Geräten. Ein zweiter großer Zeichner neben Three.js sprengt leicht das Größenbudget |
| honeycomb-grid 4.1.5 | MIT | nicht einbauen: letzte Veröffentlichung 2023, und der Kern sind wenige Funktionen, die zur schnellen Feldliste der Engine passen müssen. Brauchbar als Gegenprobe im Test |
| fast-check 5.0 | MIT | **empfohlen, nur für Tests**, sobald die Sechseck-Rechnung entsteht: prüft Regeln wie „Feld zu Bildpunkt und zurück ergibt dasselbe Feld“ mit vielen Zufallswerten bei festem Seed |
| pathfinding, easystarjs | unklar / MIT | nein, letzte Pflege 2022, die Engine hat eigene Wegsuche mit Geländekosten |
| howler 2.2, zzfx 1.4 | MIT | nein, `src/game/sound.ts` deckt den Bedarf |
| vite-plugin-pwa 2.0 | MIT | offen für Offline-Spiel; `scripts/grok-pwa-plugin.mjs` ist schon da, erst dessen Umfang prüfen |
| knip 6 | ISC | nicht einbauen, bei Bedarf einmal `npx knip`; toten Code zählt schon die Prozess-Prüfung |

## Wissen und Vorbilder mit offenem Code
Nur Prinzipien übernehmen, keinen Code, keine Bilder. Lizenzangabe laut Projektseite, vor jeder weitergehenden Nutzung LICENSE lesen. Bilder und Musik sind dort oft anders lizenziert als der Code.
| Quelle | Wofür |
|---|---|
| [Red Blob Games, Hexagonal Grids](https://www.redblobgames.com/grids/hexagons/) | Standardwerk: Koordinaten, Entfernung, Runden, Bildpunkt zu Feld |
| [banners-of-the-realm](https://github.com/brepre109/banners-of-the-realm) (MIT) | nächster Verwandter: Karte, Stadt und Sechseck-Kampf in TypeScript, Umstellung alter Spielstände, Gegner in eigenem Rechenfaden |
| [hexfolk](https://github.com/federicolucca/hexfolk) (Code MIT, Bilder CC BY 4.0) | Sechseckkarte mit Canvas 2D, am Telefon mit einer Hand spielbar |
| [Blades-of-Hex](https://github.com/Frostrain5015/Blades-of-Hex) (MIT) | Computer gegen Computer ohne Bildschirm für Balance-Läufe |
| [yomi](https://github.com/ginstrom/yomi) (Code MIT, Musik nicht verkaufbar) | Trefferprognose, Flanke und Blickrichtung auf Sechsecken |

## Bilder und Töne
| Quelle | Lizenz | Urteil |
|---|---|---|
| Poly Haven, AmbientCG | CC0 | ja, Entscheidung vom 2026-12-20 |
| Kenney (kenney.nl), z. B. RPG Audio, Impact Sounds | CC0 | ja für Töne; die Bilder passen nicht zum gemalten Stil |
| Freesound | je Datei verschieden | nur Dateien mit CC0, Lizenz je Datei notieren |
| [Sonniss GDC Bundle](https://sonniss.com/gdc-bundle-license/) | eigene Lizenz 2.0 | **nein, solange das Repository öffentlich ist:** Verkauf im Spiel erlaubt, Weitergabe der Tondateien verboten |
| Suno und ähnliche in der Gratisstufe | nicht kommerziell | nein |

## Claude Code
| Mittel | Urteil |
|---|---|
| `CLAUDE.md` kurz, Abläufe in Skills | übernommen, Empfehlung des Herstellers: unter 200 Zeilen |
| Wächter vor und nach Werkzeugaufrufen (Hooks) | übernommen, `.claude/hooks/waechter.mjs`. Regeln ohne Ausnahme gehören in einen Wächter, nicht nur in Text |
| Automatisch formatieren nach jeder Änderung | abgelehnt, macht aus kleinen Änderungen große |
| Kleineres Modell und Obergrenze an Schritten je Rolle (`model`, `maxTurns`) | übernommen für Tester und Kundschafter |
| Agententeams | abgelehnt, laut Hersteller mit Planungsmodus rund siebenfacher Verbrauch |
| Rollenkürzel wie `[QA]` in jeder Nachricht | abgelehnt, Max liest Ergebnisse, die Funk-Zeilen nennen den Absender schon |
| `/plan`, `/context`, `/compact`, `/rewind`, `/effort` | nur beim Arbeiten im Terminal. Hier leisten Zweige, Pull Requests und kurze Aufträge dasselbe |
| Playwright | vorhanden, reicht für alle Browser-Prüfungen |
| Context7 | für Doku zu Three.js, Vite, React; ist es nicht erreichbar, offizielle Doku per Websuche |
| Weitere Anbindungen (Figma, Unity, Godot, Adobe) | nein, lösen hier kein Problem und kosten Platz im Arbeitsspeicher der Agenten |

Quellen: [Kosten](https://code.claude.com/docs/en/costs), [Hooks](https://code.claude.com/docs/en/hooks), [Unteragenten](https://code.claude.com/docs/en/sub-agents), [Arbeitsweise](https://code.claude.com/docs/en/best-practices).
