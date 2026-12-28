# Game-Dev-Playbook — Projekt Kronmark

Stand: 2026-12-28 (GB-82) · Verantwortlich: Grok Bot (Lead) mit Game-Dev-Berater / Blinde-Flecken-Wächter
Zweck: Dauerhaft gespeichertes Wissen über **etablierte Methoden professioneller Spieleentwicklung**. Es wird vor jeder Analyse, Reparatur, Optimierung und Ergänzung gelesen, angewandt und nach jeder Live-Verifikation um bewährte Methoden ergänzt (geschlossener Memory-Loop, siehe `SYSTEMPROMPT-KRONMARK.md`).

Regel: Methoden, die sich ergänzen, werden **kombiniert** (siehe Abschnitt 5). Kein Wissen aus dem Gedächtnis raten — erst hier nachsehen, fehlt eine Methode, gezielt per Deepsearch nachrecherchieren und hier eintragen.

---

## 1. Säule 1 — Animation & Game Feel („Juice“) in 2.5D-/Rundenstrategie

### 1.1 Steve Swink — *Game Feel* (2008)
- Game Feel = **Echtzeit-Steuerung virtueller Objekte in einem simulierten Raum, verstärkt durch Politur**. Sechs Teile: **Eingabe, Reaktion, Kontext, Politur, Metapher, Regeln**.
- **Reaktion als ADSR-Hülle** denken: Wie schnell antwortet das Spiel auf die Eingabe (Attack), wie lange läuft die Bewegung (Sustain), wie klingt sie aus (Release)? Träge oder abrupte Reaktionen fühlen sich „billig“ an.
- **Politur** (Staub, Wippen, Kamera, Sound, Trefferblitz) ändert die Regeln nicht, aber sie macht Wirkung und Gewicht sichtbar. Politur darf die Lesbarkeit nie verdecken.
- Prüffrage: *Reagiert das Spiel sofort sichtbar auf jeden Klick, und endet jede Bewegung weich statt abrupt?*

### 1.2 Jan Willem Nijman / Vlambeer — *The Art of Screenshake* (INDIGO 2013)
Rund 30 kleine Tricks, die Wirkung verstärken. Für Rundenstrategie dosiert einsetzen (Zusammenfassung u. a. bei Blue Tengu, „Experiments Based on the Art of Screenshake“, 2014):
- **Sleep / Freeze-Frames:** kurze Bildpause beim Treffer oder Tod — nur so kurz, dass der Spieler sie nicht bewusst als Ruckeln wahrnimmt.
- **Screenshake:** nur bei wichtigen Ereignissen, kurz und abklingend; in taktischen Spielen sparsam, weil die Übersicht zählt.
- **Rückstoß des Angreifers (Kickback)** und **Rückstoß des Getroffenen (Knockback)**: zeigen Kraft und Richtung des Treffers.
- **Permanenz:** Spuren bleiben kurz sichtbar (Staub, Einschlag, gefallene Figuren), damit die Folge einer Aktion lesbar bleibt.
- **Lehre aus Praxistests:** Nicht jeder Trick passt zu jedem Genre. Rückstoß, der Position oder Kontrolle verfälscht, wirkt wie ein Bug. In Rundenstrategie ist Rückstoß nur **visuell** und endet exakt auf dem logischen Feld.

### 1.3 Disney — 12 Prinzipien der Animation, übertragen auf Spiele
Für taktische Spiele zählen vor allem:
- **Anticipation (Ausholen):** Vor dem Schlag kurz zurückziehen/anspannen. Ohne Ausholen wirkt ein Angriff wie ein Teleport.
- **Slow in / Slow out (Ease-in-out):** Bewegungen starten und enden weich; konstante Geschwindigkeit wirkt mechanisch.
- **Follow-through / Overlapping:** Nachschwingen (Umhang, Waffe, Rückkehr in die Grundstellung) nach dem Treffer.
- **Staging:** Die wichtige Aktion muss im Bild sein und darf nicht von Effekten verdeckt werden.
- **Secondary Action:** kleine Nebenbewegungen (Atmen im Idle, Staub beim Schritt) — günstig als einfache Sinus-/Offset-Bewegung, keine teure Physik.
- **Appeal / Silhouette:** Figuren müssen auf einen Blick erkennbar sein (Einheitentyp, Seite). Pixelige Kleinstsprites verlieren gegen gemalte Figuren.
- Vorsicht bei Spielen: Anticipation darf die Steuerung nicht spürbar verzögern (Eingabe → sichtbare Reaktion bleibt sofort).

### 1.4 Hit-Stop (Trefferpause)
- Praxiswerte aus Game-Feel-Leitfäden: **ca. 35–90 ms** Einfrieren beim Einschlag, damit Treffer schwer statt „geisterhaft“ wirken. Leichte Treffer kurz, schwere Treffer/Kills länger.
- Umsetzung in Canvas/Three: nur die **Animationszeit** der beteiligten Figuren kurz anhalten (nicht die ganze Seite, nicht die Engine-Logik). Ergebnis der Engine bleibt unverändert.

### 1.5 Bewegung entlang des echten Weges
- Eine Figur folgt **Wegpunkten des berechneten Pfades**, nicht der Luftlinie zwischen Start und Ziel. Kurven werden mitgenommen, Ecken nicht geschnitten.
- Tempo mit **Ease-in am Start und Ease-out am Ziel**; konstante Schrittgeschwindigkeit pro Feld, damit lange Wege nicht rasen.
- Große Sprünge (Teleport, Laden, Spielerwechsel) dürfen hart gesetzt werden — aber nur dann, nie bei normaler Bewegung.
- Zeitbasiert rechnen (`dt`), nicht pro Frame, damit 30, 60 und 144 Hz gleich aussehen (bildratenunabhängige Glättung: `1 - exp(-k·dt)`).

### 1.6 Kamera: folgen statt springen
- Die Kamera **folgt** der Figur mit Glättung und optionaler **Totzone** (Deadzone): Innerhalb eines mittleren Bereichs bleibt die Kamera ruhig, erst am Rand zieht sie nach.
- Die Kamera darf der Figur **nicht vorauseilen** und nicht hart auf das Ziel springen, während die Figur noch läuft.
- Kameraschwenk durch den Spieler (Ziehen, Randscrollen) und Figurenbewegung sind getrennte Zustände.

### 1.7 Aktions-Warteschlange & Eingabe-Sperre
- Animationen laufen in einer **Queue**: Die nächste Aktion (z. B. Gegnerzug) startet erst, wenn die laufende Animation **fertig** ist (Callback/Promise „Animation beendet“), nicht nach einem festen Timer, der kürzer ist als die Animation.
- Während einer Animation sind neue Befehle gesperrt oder werden gepuffert; optional beschleunigt ein Klick die Animation (nie überspringen ohne Endzustand).
- Feste Timer (`setTimeout`) nur als Obergrenze/Fallback, nie als Hauptsteuerung.

### 1.8 Lesbarkeit im Rundenkampf (Into the Breach, XCOM, Darkest Dungeon, Songs of Conquest)
- **Into the Breach (Subset Games, GDC 2019, Matthew Davis „Design Postmortem“):** Kernprinzip **Klarheit** — der Spieler sieht vorher, was passieren wird (angezeigte Gegnerabsicht, Vorschau), Zufall wird reduziert, die UI zeigt Folgen direkt auf dem Feld.
- **XCOM:** Kamera und Inszenierung lenken den Blick auf Schütze und Ziel; Treffer/Fehlschuss und Schaden sind sofort ablesbar.
- **Darkest Dungeon:** starke Silhouetten, deutliches Ausholen, kurzer Treffer-Moment, klare Schadenszahl — jede Aktion ist eine kleine, lesbare Szene.
- **Songs of Conquest / HoMM:** gemalte Einheiten, ruhige Karte, Bewegung und Kampf klar getrennt.
- Übertrag: **Vorschau = Ergebnis** (bei uns ohnehin Pflicht: `preview === strike`) sichtbar am Ziel anzeigen; Treffer mit Zahl, Blitz, kurzer Pause und Rückstoß bestätigen.

### Checkliste Säule 1
- [ ] Figur folgt dem echten Pfad, Ease-in/out, kein Luftlinien-Schnitt, kein Sprung bei normaler Bewegung.
- [ ] Kamera folgt geglättet, eilt nicht voraus, springt nicht.
- [ ] Angriff hat Ausholen → Ausfall → Treffer → Rückkehr.
- [ ] Treffer: Hit-Stop 35–90 ms, sichtbarer Rückstoß (nur visuell), Schadenszahl, kurzer Blitz.
- [ ] Nächste Aktion erst nach Animationsende (Queue), kein Timer kürzer als die Animation.
- [ ] Gemalte Einheitenbilder werden tatsächlich gezeichnet, nicht nur geladen.
- [ ] `prefers-reduced-motion` wird respektiert.
- [ ] Animationen verändern nie Engine-Zustand, Determinismus oder Parität.

---

## 2. Säule 2 — Strategie-UI/UX & Menüführung

### 2.1 Modale Fenster besitzen die Eingabe (Fokus-Falle)
- Solange ein Fenster/Dialog offen ist, gehen **Tastatur und Spielbefehle an das Fenster**, nicht an die Welt. Pfeiltasten, Enter, Leertaste und Tab dürfen keine Heldenbewegung, keinen Zugwechsel und keinen Kameraschwenk auslösen.
- Standard aus der Web-Barrierefreiheit (modale Dialoge): Fokus bleibt im Dialog, `Esc` schließt, beim Schließen kehrt der Fokus zum auslösenden Element zurück.
- Eingabefelder (`input`, `textarea`, `select`, `contenteditable`) schlucken Spieltasten immer.
- Umsetzung: **eine** zentrale Funktion `isModalOpen()` bzw. Eingabe-Kontext (`welt | fenster | eingabe`), die alle Tastenprüfungen nutzen — keine verstreuten Sonderlisten.

### 2.2 Tastatur und Maus im Einklang
- Jede Taste hat **eine** Bedeutung pro Kontext. Tab gehört in Fenstern der Fokus-Navigation, nicht dem Wechsel Held/Stadt.
- Tastenkürzel werden im Tooltip/Hilfe angezeigt; Maus und Tastatur führen zum gleichen Ergebnis.

### 2.3 Kamera-Schwenk von Einheitenbewegung trennen
- Schwenken (Ziehen, Rand, Minikarte) bewegt nur die Kamera. Bewegen nur per Klick auf ein Ziel oder Richtungstaste im Welt-Kontext.
- Ein Knopf, der etwas nicht tun kann, sagt warum (z. B. „Stadt betreten: erst hinlaufen“) statt stumm die Kamera zu schwenken.

### 2.4 Klick-Budget senken
- Häufige Aktionen (Rekrutieren, Bauen, Zug beenden) in **möglichst wenigen Klicks**; Mengenwahl direkt am Knopf, Standardmenge sinnvoll vorbelegt.
- Jeder Klick gibt sofort sichtbares Feedback (Knopfzustand, Zahl, Sound).

### 2.5 Lesbare Schrift (Untergrenze)
- **Xbox Accessibility Guideline 101 (Textanzeige):** Mindestgrößen einhalten, Textgröße möglichst einstellbar.
- **Valve / Steam Deck:** kein Zeichen kleiner als 9 px bei 1280×800, **12 px wann immer möglich**; Praktiker-Empfehlung: Menüs 14 px und mehr, HUD mindestens 12 px.
- Kronmark-Untergrenze: **Fließtext/Menüs ≥ 14 px, HUD ≥ 12 px**; 8–11 px nur für unwichtige Deko, nie für Information.
- Text über der Welt auf dunkler Platte oder mit Kontur.

### 2.6 Visuelle Hierarchie & Progressive Disclosure
- Wichtigstes zuerst: Größe, Kontrast, Position. Pro Bildschirm ein klarer Hauptknopf.
- **Progressive Disclosure:** Details (Werte, Erklärungen) erst auf Nachfrage zeigen — aber auch per Tastatur/Fokus und Touch, nicht nur per Maus-Hover (`title`-Tooltip reicht nicht).
- Kein Web-Formular-Look; Spiel-HUD lässt die Welt sichtbar (Ziel ≥ 75 % freie Spielfläche).

### 2.7 Interessante Entscheidungen (Sid Meier, GDC 2012)
- „Ein Spiel ist eine Reihe interessanter Entscheidungen.“ Menüs sollen Optionen vergleichbar machen (Kosten, Nutzen, Folge), nicht verstecken.

### Checkliste Säule 2
- [ ] Bei offenem Fenster bewegt keine Taste den Helden oder die Kamera; `Esc` schließt.
- [ ] Eingabefelder schlucken Spieltasten.
- [ ] Tab verhält sich im Fenster als Fokuswechsel.
- [ ] Kamera-Schwenk und Heldenbewegung sind getrennt.
- [ ] Knöpfe erklären, warum sie gerade nichts tun.
- [ ] Keine Informationstexte unter 12 px (Menüs ≥ 14 px), geprüft bei 1920×1080 **und** 1366×768.
- [ ] Erklärungen auch per Tastatur/Touch erreichbar.
- [ ] Häufige Aktionen: Klicks gezählt und reduziert.

---

## 3. Säule 3 — Balancing & Wirtschaft in der Rundenstrategie

### 3.1 Frühspiel: Risiko-Ertrags-Kurve
- Erste Kämpfe sollen **lehrreich, aber nicht gratis** sein: kleine, spürbare Verluste oder Ressourcenkosten, klare Belohnung.
- Ein einzelner Zauber oder eine Einheit darf einen ganzen Startkampf nicht allein entscheiden (Ausreißer prüfen).

### 3.2 Engpässe glätten (Ökonomie-Design)
- Ökonomie-Handbuch (Game Developer, „I designed economies for $150M games“): Quellen (Faucets) und Senken (Sinks) im Gleichgewicht halten; Währung stabil halten (Tauschmittel, Wertmaßstab, Wertspeicher).
- **Engpass-Ressource** erkennen: Wenn eine Ressource (bei uns Holz) alles blockiert, während eine andere (Gold) sich stapelt, ist die Kurve schief. Lösung: Startvorrat, Preis oder Produktion des Engpasses anpassen oder Umwandlung anbieten — nicht einfach alles billiger machen.
- **Stetig knapper werdende Ressourcen** (Gameplay Design Patterns): Knappheit erzeugt Entscheidungen, aber ein Engpass am ersten Tag erzeugt nur Frust.

### 3.3 Keine Tag-1-Fallen
- Kein Bauplan darf am ersten Tag eine ganze Woche kosten, ohne dass der Spieler das vorher sehen konnte. Startoptionen müssen robust sein; Hinweise zeigen Folgen („Holzhof bringt Holz für weitere Bauten“).

### 3.4 Anti-Schneeball & faire KI-Skalierung
- Strategie-Design (z. B. „Anti-Snowball Design“, Wayward Strategy, 2020): Vorteil bringt **abnehmenden Grenznutzen**; Aufholen entsteht durch Spielmechanik, nicht durch sichtbares Schummeln.
- KI-Stärke wächst mit der Zeit planbar (Kurve), statt früh zu stark oder spät zu schwach zu sein. Rubber-Banding nur unsichtbar und fair, nie durch Regelbruch.
- Ziel: Ein gut geführter Spieler gewinnt mit Aufwand; ein Fehler am Anfang ist aufholbar.

### 3.5 Deterministische Telemetrie über Seeds (Monte-Carlo-Prinzip)
- Balancing über **viele feste Seeds** messen (bei uns mindestens 3, 11, 27, dazu 42, 77), gleiche Ausgangslage, gleiche Spielprofile (Anfänger, Wirtschaft, Militär).
- Kennzahlen je Tag: Gold, Holz, Armeestärke Spieler vs. KI, Verluste in Startkämpfen, Tag des ersten KI-Kontakts, Siegtag.
- Ergebnisse als **Bereiche/Median**, nicht als Einzelwert. Zufallssysteme über Zielbereiche statt exakter Werte bewerten (Leitfaden „Balancing and Simulating Stochastic Game Systems“).
- Vorher/Nachher mit denselben Seeds vergleichen; Determinismus bleibt erhalten (kein `Math.random` in Engine/KI).

### 3.6 Zielkurven Früh-/Mittel-/Endspiel
- **Früh (Tag 1–5):** Einstieg ohne Sackgasse, Startkämpfe mit kleinen Verlusten, Holz reicht für den Grundaufbau.
- **Mitte (Tag 6–14):** KI wird sichtbar, erste echte Entscheidungen zwischen Wirtschaft und Armee.
- **Spät (Tag 15+):** Entscheidungsschlacht, kein 2-Runden-Überrollen und kein früher Totalverlust.

### Checkliste Säule 3
- [ ] Startkämpfe auf Seeds 3/11/27 gemessen: Verluste, Wirkung von Blitz/Langbogen.
- [ ] Holz/Gold-Verlauf Tag 1–20 gemessen; kein Engpass, der den Grundaufbau blockiert.
- [ ] Tag-1-Bauvarianten verglichen; keine Falle ohne Hinweis.
- [ ] Spieler- vs. Calder-Stärke Tag 8–20 gemessen; kein Überrollen in 2 Runden, kein früher Verlust bei normalem Spiel.
- [ ] Vorher/Nachher gleiche Seeds, Ergebnis als Tabelle.
- [ ] Parität, Determinismus, Tages-KI ≤ 5 ms, `kronmark-v2`-Saves unverändert gültig.

---

## 4. Architektur- & Performance-Hygiene (Lenovo V15 G4 AMN: 8 GB RAM, 5,83 GB nutzbar, AMD Athlon Gold 7220U, Radeon 610M)
- **Speicher:** Große Canvas-Caches begrenzen (Welt-Cache mit `STATIC_PAD = 480` ≈ 23,5 MB bei 1920×1080); keine unnötigen Zweitkopien; große Modelle (`soldier.glb` 2,16 MB) nicht mehrfach laden.
- **GPU:** Integrierte Grafik — Partikel, Schatten und Vollbild-Effekte budgetieren; Animationen über `transform`/Canvas-Offsets, keine Layout-Neuberechnung pro Frame.
- **Bildrate:** Zeitbasiert animieren (`dt`), Allokationen im Render-Hot-Path vermeiden (Anti-Pattern aus `lessons-kronmark.md`).
- **Budgets:** `budgets.json` nie anheben. Stand GB-81: Gzip 480.628 / 495.000 B (97,1 %), Assets 12.356.160 / 12.582.912 B (98,2 %) — neue Grafik nur durch Einsparen oder kompakte Formate.
- **Assets:** Jeder Bildpfad im Code muss existieren (Bild-Audit wie GB-79). Binärdateien nie über den reinen Text-Upload des GitHub-Connectors schicken (Korruption, GB-79).
- **Speichern:** Fehler beim Speichern (`localStorage` voll) sichtbar melden, nie still verschlucken.
- **Release:** `main` und `gh-pages` nach jedem Publish vergleichen; nur https://mxneuberger-star.github.io/kronmark/ teilen.

---

## 5. Kombinationen, die sich ergänzen
| Kombination | Warum zusammen |
|---|---|
| Pfad-Folgen (1.5) + Kamera-Folgen mit Totzone (1.6) | Figur und Kamera bewegen sich als Einheit; kein Vorausspringen, kein Flackern durch Cache-Versatz |
| Anticipation (1.3) + Hit-Stop (1.4) + Rückstoß/Permanenz (1.2) | Ausholen baut Erwartung auf, Trefferpause und Rückstoß lösen sie ein, Spur macht die Folge lesbar |
| Animations-Queue (1.7) + Klarheit/Vorschau (1.8) | Jede Aktion wird zu Ende gezeigt, bevor die nächste beginnt; Vorschau und Ergebnis bleiben vergleichbar |
| Modale Eingabe-Hoheit (2.1) + Tastatur/Maus-Einklang (2.2) | Eine zentrale Kontextprüfung löst Pfeiltasten-, Tab- und Enter-Konflikte gleichzeitig |
| Schrift-Untergrenze (2.5) + Hierarchie/Progressive Disclosure (2.6) | Größere Schrift zwingt zu weniger, wichtigerem Text — besser lesbar und ruhiger |
| Seed-Telemetrie (3.5) + Zielkurven (3.6) + Engpass-Glättung (3.2) | Messwerte zeigen, wo die Kurve kippt; Änderungen werden mit denselben Seeds bewiesen |
| Anti-Schneeball (3.4) + Tag-1-Fallen vermeiden (3.3) | Frühfehler bleiben aufholbar, guter Aufbau gewinnt nicht automatisch in 2 Runden |

---

## 6. Anwendung auf Kronmark: Optimieren, Reparieren & Ergänzen (Pakete A, B, C)

Reihenfolge verbindlich: **Diagnose & Playbook-Abgleich → Paket A → Paket B → Paket C**. Jedes Paket in kleinen Punkten, **1 Punkt = 1 Commit**, jeweils mit Test, der ohne Fix fehlschlägt, 4/4 Gates und Live-Prüfung.

Ausgangsstand Code (`origin/main` `2afb0da`, beim Start von Paket A erneut prüfen):
- `src/game/draw.ts:724` `smoothPos`: zieht die Heldenfigur in Luftlinie zum Ziel (`cur += Richtung · Schritt`), springt bei Abstand > 7 Felder direkt (`Math.abs(dx)+Math.abs(dy) > 7`).
- `src/game/engine.ts:891` `lastMove?: HeroMoveTelemetry` speichert nur `from` und `to`, **nicht** die Wegpunkte; der Pfad selbst entsteht in `findPath` (`engine.ts:1286`).
- `src/components/Kronmark.tsx:1210-1216`: `focus3dTile(h.x, h.y)` setzt das Kameraziel sofort auf die neue Heldenposition.
- Kampf läuft über `CombatScene3D` → `CombatArena25D` (`src/game/combat25d.ts`), Einheiten aus `public/game/sheets/*.webp` (z. B. `pike.webp` 100×59 Frames); gemalte `pike.png`, `bow.png`, `wolf.png`, `rider.png` (256×256) liegen in `public/game/`.
- `combat25d.ts:523-525`: Nahkampf-Phasen Ausholen 0,38–0,55 s + Schlag 0,38 s + Rückkehr 0,30–0,42 s ≈ bis ca. 1,35 s; `combat25d.ts:1220` Rückstoß nur 3 px.
- `src/components/Kronmark.tsx:1226`: Gegnerzug per `setTimeout(..., 950)`.
- `Kronmark.tsx:1431-1447`: `modalOpen` wird nur für **Enter** geprüft; die Pfeiltasten (ab Zeile 1448) prüfen es nicht. `Tab` (Zeile 1413) wechselt Held/Stadt.

### Paket A — Animationen (zuerst)
Methoden: 1.3 Ease-in-out + Anticipation, 1.5 Pfad-Folgen, 1.6 Kamera-Folgen, 1.2/1.4 Trefferwirkung, 1.7 Queue, 1.8 Lesbarkeit.

**A1 — Held läuft den echten Weg**
- Ursache beweisen: Bildfolge nach Klick auf ein Ziel hinter einer Kurve; Luftlinie in `smoothPos` zeigen.
- Lösung: Wegpunkte des letzten Zuges **nur für die Darstellung** bereitstellen (z. B. Pfad in der UI aus `findPath` vor dem Zug merken oder `lastMove` um eine reine Anzeige-Pfadliste ergänzen — Save-Format `kronmark-v2` nicht ändern). `smoothPos` läuft Wegpunkt für Wegpunkt mit Ease-in am Start und Ease-out am Ziel; Sprung nur bei echtem Teleport/Laden/Spielerwechsel.
- Test ohne Fix: Figurposition liegt während der Bewegung auf der Luftlinie statt auf einem Wegfeld → Test schlägt fehl.
- Abnahme: Held folgt sichtbar jeder Kurve des Weges.

**A2 — Kamera folgt dem Helden**
- Lösung: Kameraziel = geglättete Helden-Anzeigeposition (oder Totzone um die Bildmitte), kein sofortiges `focus3dTile` auf das Ziel; manuelles Schwenken bleibt unberührt.
- Test ohne Fix: Kamera steht schon am Ziel, während der Held noch läuft.
- Abnahme: Kamera und Held kommen gemeinsam an; Welt-Cache und Nebel bleiben deckungsgleich (GB-78 nicht zurückdrehen).

**A3 — Kampf zeigt die gemalten Einheiten**
- Lösung: gemalte Einheitenbilder für die Kampfdarstellung nutzen (Standbild mit Rig-Bewegung: Wippen, Neigen, Ausholen), Stil muss zum freigegebenen gemalten Look passen; vorher Screenshot intern gegen den Look prüfen.
- Test ohne Fix: Renderer lädt/zeichnet die gemalten Bilder nicht.
- Abnahme: Live-Kampfscreenshot zeigt gemalte Einheiten, keine Pixelsprites; Budget bleibt 5/5.

**A4 — Angriff mit Gewicht**
- Lösung: deutliches Ausholen, Ausfall, Hit-Stop 35–90 ms beim Einschlag, Rückstoß des Ziels ca. 8–10 px (nur visuell, endet auf dem Feld), Rückkehr mit Nachschwingen; `prefers-reduced-motion` verkürzt.
- Test ohne Fix: Rückstoß ≤ 3 px bzw. kein Hit-Stop.
- Abnahme: Treffer im Live-Kampf sichtbar wuchtig, Schadenszahl (GB-77) bleibt lesbar.

**A5 — Gegnerzug wartet auf das Animationsende**
- Lösung: Gegnerzug startet über „Animation beendet“ der Arena (Queue), `950 ms` nur noch als Fallback-Obergrenze nach Ende; gilt auch für Gegenangriffe.
- Test ohne Fix: KI-Zug wird geplant, bevor die Angriffsanimation fertig ist.
- Abnahme: Kein Gegnerzug mitten in einer laufenden Animation.

### Paket B — Menüführung (danach)
Methoden: 2.1, 2.2, 2.3, 2.4, 2.5, 2.6.
- **B1** Zentrale Eingabe-Kontextprüfung: Pfeiltasten, Enter, Leertaste bewegen bei offenem Fenster oder fokussiertem Eingabefeld nichts. Test: Heldenbogen offen + Pfeiltaste → Held darf sich nicht bewegen.
- **B2** Tab in Fenstern = Fokuswechsel; Held/Stadt-Wechsel nur im Welt-Kontext.
- **B3** Kamera-Schwenk von Bewegung trennen; Stadt-Knopf öffnet die Stadt, wenn möglich, sonst führt er hin **und** sagt warum.
- **B4** Schrift-Untergrenze: Informationstexte ≥ 12 px, Menüs ≥ 14 px; Zählung vorher/nachher bei 1920×1080 und 1366×768.
- **B5** Rekrutieren mit weniger Klicks (Mengenwahl direkt), Erklärungen auch per Tastatur/Touch.
- Zusätzlich aus dem Blinde-Flecken-Check: sichtbare Warnung, wenn Speichern fehlschlägt.

### Paket C — Balancing (zuletzt)
Methoden: 3.1–3.6.
- **C0** Messlauf vorher: Seeds 3/11/27 (plus 42/77), Tag 1–20, Tabelle Gold/Holz/Stärke/Verluste/KI-Kontakt.
- **C1** Frühspiel-Wirtschaft: Start-Holz bzw. Holzhof-Kosten so anpassen, dass der Grundaufbau an Tag 1–3 ohne Falle möglich ist; Tag-1-Bauvarianten vergleichen.
- **C2** Startkämpfe: Verluste leicht spürbar; Blitz (4 Mana) und Langbogen gegen frühe Rudel prüfen und dämpfen, ohne Parität zu brechen.
- **C3** Calder: Stärkekurve ab Tag 12 so, dass gutes Spiel nicht in 2 Runden überrollt und ein Startfehler aufholbar bleibt; freigegebene Calder-KI nur mit Messbeleg ändern.
- **C4** Messlauf nachher mit denselben Seeds; Vorher/Nachher-Tabelle in `STATE.md`.

---

## 7. Quellen (Deepsearch 2026-12-28)
- Steve Swink, *Game Feel: A Game Designer’s Guide to Virtual Sensation* (2008) — Zusammenfassung: sorceress.games/blog/game-feel-steve-swink
- Jan Willem Nijman / Vlambeer, *The Art of Screenshake*, INDIGO Classes 2013 — youtube.com/watch?v=AJdEqssNZ-U; Praxisbericht: bluetengu.com/2014/12/12/art-of-screenshake-experiments/
- Disney 12 Prinzipien, übertragen auf Spiele — anim.works/the-12-principles-of-animation-reframed-for-games
- Hit-Stop-Praxiswerte 35–90 ms — sharik.fr/game-feel/blog/en/hit-stop-game-feel/
- Kamera: Folgen, Totzonen, Grenzen — kindatechnical.com/game-development/camera-systems-scrolling-parallax-and-screen-shake.html
- Matthew Davis (Subset Games), *Into the Breach Design Postmortem*, GDC 2019 — gamedeveloper.com/design/video-how-subset-games-designed-i-into-the-breach-i-
- Sid Meier, „Interesting Decisions“, GDC 2012 — gamedeveloper.com/design/gdc-2012-sid-meier-on-how-to-see-games-as-sets-of-interesting-deci
- Xbox Accessibility Guideline 101: Text display — learn.microsoft.com/en-us/xbox/accessibility/xbox-accessibility-guidelines/101
- Schriftgrößen / Steam-Deck-Minimum — cobomakesgames.com/blog/game-ui-text-size/
- Modale Dialoge & Fokus-Falle — wcagc.com/blog/accessible-modals-dialogs
- Ökonomie-Handbuch — gamedeveloper.com/production/i-designed-economies-for-150m-games-here-s-my-ultimate-handbook
- Balancing stochastischer Systeme — sinahosseini.substack.com/p/balancing-and-simulating-stochastic
- Anti-Snowball Design — waywardstrategy.com/2020/07/06/anti-snowball-design/

## 8. Änderungsprotokoll des Playbooks
- 2026-12-28 (GB-82): Erstanlage mit Säulen 1–3, Performance-Hygiene, Kombinationen und Anwendung auf Pakete A, B, C.
- 2026-12-28 (GB-83): Paket A bestaetigt Saeule 1: Pfad-Folgen mit Ease-in/out, Kamera mit Totzone an der Anzeigeposition, gemalte Standbilder mit Transform-Rig, Ausholen + Trefferpause + visueller Rueckstoss, Animations-Queue statt festem Timer. Fallback muss laenger sein als die laengste Animation (deshalb 4200 ms, nicht 1500 ms).
