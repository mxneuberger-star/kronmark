# Lore-Bibel — Projekt Kronmark
Verantwortlich: Neuer Bothbt (Experten-Rat Lore) · Freigabe: Chef Grok Bot · Status: Entwurf (Befehl D Punkt 2)
Quellenstand: `origin/main` Commit `03721d5` (`src/game/content.ts`, `src/game/engine.ts`, `src/components/Kronmark.tsx`, `docs/archiv/MASTERPLAN.md`, `STATE.md`, `ARCHITECTURE.md`)
Regel: Nur aus realem Spieltext & `docs/archiv/MASTERPLAN.md` abgeleitet. Jede eigene Ergänzung ist als **`[Vorschlag]`** markiert und wird erst durch Freigabe von Chef Grok Bot Kanon.

---

## 1. Kanon-Fakten

### 1.1 Welt — Die Kronmark
- **Zustand:** Die Kronmark ist eine zerfallende Grenzmark unter toten Orbitalschalen und aufbrechenden Pleroma-Rissen, gefangen im alchemistischen Stadium der **Nigredo** (*Schwärzung*). Nach dem Intro-Kanon (`INTRO_SCENES`, `Kronmark.tsx`) wurde diese Welt nicht erschaffen, sondern als fehlerhafte Maschine zurückgelassen.
- **Atmosphäre & Grundgesetz:** Hermetisches Prinzip *„Wie im Kern, so im Fleisch“* (`ORIGIN_DOCTRINES`, `content.ts`). Jede Transmutation und jeder Sieg fordert einen sichtbaren Preis: dauerhafte **Schlachtfeld-Narben** (`scars`) und **Blutzoll** (`bloodToll`).
- **8 benannte Regionen (`regionAt`, `engine.ts`):**
  - **Kronherz** — Umkämpftes Zentrum der Mark
  - **Blutmark** — Rotes Kernland (Nordwesten)
  - **Eisenmark** — Blaues Kernland (Südosten; Standort von Fürst Calders Eisenmark-Lager)
  - **Scharlachküste** — Küstengewässer (Blitz-Zauber +15 %)
  - **Aschegrat** — Karge Höhen & Erzadern
  - **Knochenöde** — Sandiges Ödland (schwerer Marsch, Blitz +15 %)
  - **Krähenforst** & **Dunkelwald** — Bewaldete Zonen (+1 Kampf-Rüstung)

### 1.2 Fraktionen
- **Start-Seiten im Spiel (`engine.ts`):** **Rotsiegel** (Solo-Spieler / P1, Standard-Held: *Severin*) und **Blaupakt** (Koop-Partner / P2, Standard-Heldin: *Maelis*).
- **4 spielbare Start-Fraktionen (`PLAYABLE_FACTIONS`, `content.ts`):**
  - **Eisenkrone** (*Bollwerk der alten Mark*) — disziplinierte Pikenwachen und Langbogen-Schützen (+1 Verteidigung).
  - **Aschezirkel** (*Runenmagier & Blut-Alchemisten*) — arkan-alchemistische Streitmacht (+1 Angriff, +10 Mana, Start-Zauberbuch).
  - **Blutrudel** (*Wilde Bestien & Grenz-Plünderer*) — schnelle Schattenwölfe und Wegelagerer (+1 Angriff, +2 Bewegung).
  - **Eisenpakt** (*Belagerungs-Ingenieure & Erz-Barone*) — Erz-Wirtschaft, Schmiede-Rabatt, Piken & Reiter.
- **4 Diplomatie-Fraktionen (`defaultFactionName`, `engine.ts`):**
  - **Fürst Calder (Eisenmark)** — Hauptantagonist.
  - **Gegenhaus der Mark** — rivalisierendes bzw. verbündetes Haus (Koop).
  - **Hanse der Dampfkarawanen** (*Gilde*) — Handelsnetz, Eskorten, dynamischer Markt.
  - **Zirkel der Siegelwächter** (*Orden*) — Hüter der hermetischen Archive und Siegel-Sicherung.
- **`[Vorschlag]` 6-Großfraktionen-Vision (`docs/archiv/MASTERPLAN.md` Säule 29, Max 20.12.2026 — noch kein Umsetzungsauftrag):**
  1. KI-übernommene Menschen (Borg-artige Verschmelzung)
  2. Geflüchtete Menschen (spirituelle Kraft × Technik für Einheiten, Energien & Basen)
  3. Kalte technologische Alien-Art
  4. Brutale Ork-artige Kriegsfraktion
  5. Dämonisch-unterweltliche Fraktion
  6. Spirituell entkoppeltes Altvolk (Elfen-/Romulaner-artig; nicht mit KI verschmolzen, nutzt KI gezielt als externes Werkzeug)

### 1.3 Der Stumme Demiurg, Archonten & Pleroma
- **Der Stumme Demiurg:** Ein blinder, verstummter Gott aus Stahl. Tief unter der Schlacke pulsiert die zerbrochene **Archonten-Maschine**, deren Reaktoren noch immer das Schicksal der Mark takten (`INTRO_SCENES`).
- **Archonten:** Vollstrecker und Relikte der alten Maschinenordnung (u. a. *Archonten-Spulen*, *Archonten-Gefäß* aus Kampagnen-Akt II, *Archon-Koloss*).
- **Pleroma & Pleroma-Risse:** Haarfeine Spalten aus weißem Licht jenseits der materiellen Maschine. Offene Risse zerren an Wirtschaft, Festungen und Moral; sie können mit Gold, Kristall oder Mana versiegelt werden (`SEVEN_SEALS_RIFT_SEAL_COST`). Im Koop treten gekoppelte Riss-Tore auf, die synchron geschlossen werden müssen.
- **Gnosis-Kerne (`GNOSIS_CORES`, `content.ts`):** Reliquiar-Kerne zur Artefakt-Veredelung — *Nigredo-Linse*, *Archonten-Spulenkern*, *Blut-Sigil* und *Dampf-Schleier-Kern*.

### 1.4 Die Sieben Siegel (`SEVEN_SEALS_DEFS`, `content.ts`)
Die Endzeitkrise der Kronmark erwacht regulär an **Tag 29** (bei aktivem Schwur *Schweigen der Archonten* bereits an **Tag 22**) und eskaliert im **4-Tage-Takt** über sieben Siegel (Phasen: `dormant` → `awakening` → `escalation` → `apocalypse` → `sealed`):
1. **I. Siegel der Kalten Asche** — Erster Pleroma-Riss am Grenzstein; Holz & Erz verknappen unter grauem Staub.
2. **II. Siegel des Gespaltenen Glases** — Kristalladern singen falsch; im Koop öffnen sich zwei gekoppelte Riss-Tore zugleich.
3. **III. Siegel der Rostigen Waage** — Doppelte Wegzölle für Karawanen; Erz zieht unter Rissdruck an.
4. **IV. Siegel des Blinden Archonten** — Weltbestien wittern das offene Pleroma und steuern Schreine an.
5. **V. Siegel der Schwarzen Sonne** — Albedo erlischt zu Nigredo; belagerte Märkte wanken.
6. **VI. Siegel des Geborstenen Pleromas** — Zwei gekoppelte Risse zerren an den Festungsmauern.
7. **VII. Siegel des Demiurgen** — Alle offenen Risse speisen den Demiurgen, bis die Kronmark sie schließt.

### 1.5 Fürst Calder
- **Rolle:** Archont des Kesselthrons und Hauptantagonist mit Stützpunkt im **Eisenmark-Lager** (`engine.ts`). Hat die zerstreuten Siegel an sich gerissen und sich selbst zum Vollstrecker des Stummen Demiurgen gekrönt (`INTRO_SCENES`).
- **Verhalten (Kanon aus `engine.ts` & `content.ts`):** Reagiert adaptiv auf die Forschungsrichtung des Spielers (`CALDER_TECH_COUNTER_DE`: Überfälle gegen Ökonomie, Belagerungsdruck gegen Elementar, Stützpunkt-Sicherung gegen Kriegskunst), fordert **450 Gold** für einen Tribut-Pakt (außer bei *Schweigen der Archonten*) und spricht in kalter, zynisch-liturgischer Autorität (`CALDER_REACTIONS_DE`).

### 1.6 Einheiten & Spezial-Einheiten (`UNITS`, `content.ts`)
- **3 Spezial-Einheiten (freischaltbar über Festungs-Ketten):**
  - **Nigredo-Alchemist** → *Meister-Destillateur* (Fernkampf, alchemistische Destillation/Flächenwirkung)
  - **Relikt-Automat** → *Archon-Koloss* (schwere gepanzerte Maschinen-Konstruktion)
  - **Siegel-Inquisitorin** → *Pleroma-Inquisitorin* (sakral-okkulte Elite-Kämpferin)
- **Basis- & Wild-Einheiten (Bestand):** *Pikenwache* (*Blut-Hellebardier*), *Langbogen* (*Scharfschütze*), *Rittmeister* (*Eisengardist*); Wild: *Wolf* (*Schattenwolf*), *Wegelagerer* (*Henker*), *Oger* (*Kriegsschlächter*), *Wyrm* (*Aschewyrm*).

### 1.7 Weltbosse / Archon-Bestien
- Im Spielzustand existiert `WorldBossState` (`engine.ts`, patrouilliert Wegpunkte und steuert ab Siegel IV offene Pleroma-Risse/Schreine an).
- Konkret benannte wandernde Archon-Bestien im Bestandstext (`WORLD_RUMORS_DE`, `content.ts`):
  - **Chrom-Wyrm** — metallisch geschuppte Bestie entlang alter Gleise; in ihrer Nähe verstummen Kompasse.
  - **Asche-Juggernaut** — vergessenes, stampfendes Werkzeug des Demiurgen im Nebel, das noch immer seine tote Runde geht.
  *(Hinweis: Eine eigene `WORLD_BOSSES`-Konstante ist im Code-Stand `03721d5` noch nicht hinterlegt — nur `WorldBossState` + `WORLD_RUMORS_DE`.)*

### 1.8 Expeditions-Schwüre (`EXPEDITION_OATHS`, `content.ts`)
Freiwillige Opfer-Schwüre vor Feldzugsbeginn:
- **Brennende Mark** — doppelte Ölfass- & Trockengras-Dichte (+25 % Beute, +20 % Wertung).
- **Eiserner Zehnt** — +30 % Festungs-Unterhalt, dafür −20 % Reliquiar-Kosten (+25 % Wertung).
- **Schweigen der Archonten** — kein Tribut-Pakt mit Calder, Sieben Siegel ab Tag 22 (+50 % Veteranen-EP, +30 % Wertung).

---

## 2. Zeitlinie

| Epoche / Zeitpunkt | Ereignis | Status |
|---|---|---|
| **Vorzeit (Der Fall)** | Die Orbitalschalen sterben; die Archonten-Maschine unter der Mark zerbricht. Der Demiurg verstummt, die Welt sinkt in die Nigredo. | Kanon (`INTRO_SCENES`) |
| **Zeitalter der Asche** | Schmiede bergen Gnosis-Fragmente und brennen okkulte Blut-Sigillen in Chrom und Stahl; Handels-Hanse und Siegelwächter-Zirkel halten Restordnungen aufrecht. | Kanon (`INTRO_SCENES`, `engine.ts`) |
| **Vor Spielstart** | Fürst Calder reißt zerstreute Siegel an sich, errichtet den Kesselthron in der Eisenmark und unterwirft renitente Häuser. | Kanon (`INTRO_SCENES`, `engine.ts`) |
| **Tag 1–10 (Akt I)** | *Die Eiserne Charta:* Die Hochöfen glühen kalt, erste Konvois verschwinden. Rotsiegel (und im Koop Blaupakt) erheben das Banner und wählen zwischen Enteignung oder Hermetischem Pakt. | Kanon (`CAMPAIGN_CHAPTERS_DE`) |
| **Tag 11–24 (Akt II)** | *Das Gefäß des Demiurgen:* Unter den Basaltbrüchen wird ein pulsierendes Archonten-Gefäß geborgen — Sezierung provoziert Calder, Versiegelung stärkt die Bastionen. | Kanon (`CAMPAIGN_CHAPTERS_DE`) |
| **Tag 22 (optional)** | Bei aktivem Schwur *Schweigen der Archonten* erwachen die Sieben Siegel verfrüht. | Kanon (`content.ts`) |
| **Tag 25+ (Akt III)** | *Stunde der Bresche:* Die Sieben Siegel brennen am Horizont; Wahl zwischen Pleroma-Opfer oder Archonten-Tribut. | Kanon (`CAMPAIGN_CHAPTERS_DE`) |
| **Tag 29+ (4-Tage-Takt)** | Die Sieben Siegel (I–VII) brechen nacheinander; Pleroma-Risse öffnen sich, Weltbestien ziehen zu den Schreinen. | Kanon (`SEVEN_SEALS_DEFS`) |
| **Nach Siegel VII** | `[Vorschlag]` Entscheidung zwischen Schließung des Pleromas (stille Albedo-Dämmerung) oder endgültigem Kollaps der Mark in den Takt des Demiurgen. | `[Vorschlag]` |

---

## 3. Figurenliste (Name · Wunsch · Makel · Stimme)

*(Wunsch und Makel sind dort, wo der Code nur Namen/Rollen liefert, explizit als `[Vorschlag]` gekennzeichnet.)*

- **Fürst Calder (Archont des Kesselthrons)** — *Kanon (`engine.ts`, `CALDER_REACTIONS_DE`)*
  - **Wunsch:** `[Vorschlag]` Die sterbende Mark durch absolute, mechanische Liturgie vor dem völligen Zerfall zu zwingen — selbst um den Preis jeder Menschlichkeit.
  - **Makel:** `[Vorschlag]` Hält sich für den Herrn der Archonten-Maschine, hört aber selbst nicht mehr, dass er längst nur ihr Werkzeug ist.
  - **Stimme:** Kalt, zynisch, sakral-bürokratisch (*„Ihr nennt es Widerstand. Ich nenne es Zinsrückstand.“* / *„Nimm meinen Thron aus Schlacke — bald wirst du hören, was unter ihm flüstert.“*).

- **Severin (Standard-Held, Rotsiegel)** — *Name Kanon (`engine.ts`)*
  - **Wunsch:** `[Vorschlag]` Die Linie der Mark so lange halten, bis wenigstens ein Teil der Bevölkerung den Winter und die Siegel-Krise überlebt.
  - **Makel:** `[Vorschlag]` Nimmt jede Schuld und jeden Verlust persönlich und neigt zu harten, unpopulären Befehlen (*Eiserne Konfiskation*).
  - **Stimme:** Knapp, militärisch-nüchtern, von stiller Erschöpfung geprägt (*„Wir räumen das Feld nicht aus Furcht, sondern damit morgen noch jemand das Banner hält.“*).

- **Maelis (Standard-Heldin, Blaupakt)** — *Name Kanon (`engine.ts`)*
  - **Wunsch:** `[Vorschlag]` Die Funktionsweise der Pleroma-Risse entschlüsseln, bevor die sieben Siegel jede Bastion verschlingen.
  - **Makel:** `[Vorschlag]` Vertraut hermetischem Wissen und Relikten manchmal mehr als den Menschen hinter den Mauern.
  - **Stimme:** Präzise, beobachtend, unsentimental, aber würdevoll gegenüber Gefallenen.

- **Gildenkrämer Varek & Eisenhändler Orin (Hanse der Dampfkarawanen)** — *Namen Kanon (`engine.ts`)*
  - **Wunsch:** `[Vorschlag]` Handelsrouten, Kesselwagen und Eskorten durch Kriegszonen am Laufen halten — weil ohne Nachschub jede Provinz verhungert.
  - **Makel:** `[Vorschlag]` Rechnen Menschenleben und Wegzölle zu schnell in derselben Tabelle auf.
  - **Stimme:** Pragmatisch, heiser, trocken (*„In einer sterbenden Welt wiegt Verlässlichkeit schwerer als Gold.“*).

- **Die 4 Spieler-Doktrinen (Archetypen aus `ORIGIN_DOCTRINES`, `content.ts`):**
  - **Asche-Inquisitor:** Vollstrecker der Nigredo-Doktrin · *Stimme:* streng, läuternd, unerbittlich.
  - **Eisen-Technokrat:** Hermetischer Mechaniker (*„Wie im Kern, so im Fleisch“*) · *Stimme:* sachlich, präzise, maschinenfromm.
  - **Blut-Söldner:** Mit Blut-Sigillen gezeichnet, keinem Demiurgen treu · *Stimme:* rau, lakonisch, desillusioniert.
  - **Runen-Korsar:** Schmuggler verbotener Gnosis-Fragmente entlang der Risse · *Stimme:* scharf, rastlos, berechnend.

---

## 4. Glossar fester Begriffe (verbindliche deutsche Schreibweise)

| Begriff | Verbindliche Schreibweise | Bedeutung / Hinweis |
|---|---|---|
| **Kronmark** | die Kronmark | Spielwelt und sterbende Grenzmark (ohne Artikel im Titel: *Projekt Kronmark*). |
| **Stummer Demiurg** | der Stumme Demiurg | Verstummter Maschinengott unter der Schlacke (beide Wörter groß). |
| **Archonten-Maschine** | die Archonten-Maschine | Zerbrochene Untergrund-Maschine der Mark (mit Bindestrich). |
| **Pleroma-Riss** | der Pleroma-Riss / die Pleroma-Risse | Lichtspalt aus dem Jenseits der Maschine (mit Bindestrich). |
| **Nigredo** | die Nigredo | Alchemistische Phase der Schwärzung und des Verfalls. |
| **Albedo** | die Albedo | Phase der Läuterung/Aufhellung (Kontrastbegriff zu Nigredo). |
| **Blut-Sigille** | die Blut-Sigille / die Blut-Sigillen | Okkultes Brennmal in Stahl oder Fleisch. *(Bestands-Hinweis: `content.ts` nutzt einmal `Blut-Sigil` bei `GNOSIS_CORES` — Vereinheitlichung auf `Blut-Sigille` ist **Chef-freigegebener Kanon** (2026-12-20, decisions.md); Code-Anpassung offen.)* |
| **Gnosis-Kern** | der Gnosis-Kern / die Gnosis-Kerne | Reliquiar-Komponente zur Artefakt-Veredelung. |
| **Sieben Siegel** | die Sieben Siegel | Endzeitkrise (römisch nummeriert I–VII). |
| **Kesselthron** | der Kesselthron | Machtsymbol Fürst Calders in der Eisenmark. |
| **Blutzoll** | der Blutzoll | Zähler und Preis gefallener Truppen auf den Narben der Mark. |
| **Expeditions-Schwur** | der Expeditions-Schwur / die Expeditions-Schwüre | Freiwilliger Risiko-Schwur zu Feldzugsbeginn. |
| **Reliquiar** | das Reliquiar / die Reliquiar-Schmiede | Ort der Transmutation und Gnosis-Kern-Bindung. |
| **Fürst Calder** | Fürst Calder | Immer mit Titel *Fürst* in offiziellen Texten, Kurzform *Calder* in knappen HUD-Zeilen. |

---

## 5. Tonregeln

1. **Grundton:** Sehr erwachsene, düstere Sci-Fi-Fantasy (sakral-technisches Grimdark à la Warhammer 40k / Dune / Diablo) veredelt mit **tragisch-melancholischen *Expedition-33*-Nuancen** (stille Würde angesichts unaufhaltsamen Verfalls, bewusste menschliche Opfer, gezeichnete Gefährten auf fast aussichtsloser Mission).
2. **Kein Kitsch & kein Albernheits-Humor:** Keine modernen Slang-Witze, keine verniedlichenden Formulierungen, kein esoterischer Wohlfühl-Kitsch.
3. **Kürze als Gesetz:** Maximal 1–2 wuchtige, präzise deutsche Sätze pro Event, Dialog, Tooltip oder Ticker-Zeile — keine Textwände.
4. **Bildsprache:** Ruß, Schlacke, kaltes Chrom, Messing, Ozon, Wachs-Siegel, Asche, weißes Riss-Licht, dampfende Kessel, gezeichnetes Eisen.
5. **Strikt SFW:** Düster, ernst und kriegsgezeichnet — ohne grafische Gewalt-Exzesse, ohne sexuelle Inhalte, ohne menschenverachtende Ideologie.

---

## 5a. Inspirations- & Motivrahmen (Auftraggeber, 2026-12-20)

Eigenständige Motiv- und Ton-Säulen für die Kronmark-Welt — **keine** fremden Markennamen, Figuren oder Texte kopieren. Bestehender Spieltext bleibt unverändert Kanon; konkrete neue Motiv-Brücken sind als **`[Vorschlag]`** markiert:

| Motiv-Säule | Eigenständige Kronmark-Übersetzung (`[Vorschlag]` für Ausbau) | Verbindung zu Kanon & Säule 29 |
|---|---|---|
| **Epische Zeitalter & Artefakt-Last** | Tiefe Abfolge versunkener Ären; mächtige Relikte und Siegel tragen eine schwere, korrumpierende Bürde statt bloßer Stat-Boni. | Verbindet Gnosis-Kerne, Reliquiar-Schmiede und Expeditions-Schwüre. |
| **Hochtechnologie, Tore & falsche Götter** | Uralte Portal-Strukturen und fremde Sternen-Zivilisationen; mächtige Entitäten nutzen überlegene Technik, um sich als Götter anbeten zu lassen. | Brücke zu toten Orbitalschalen, Pleroma-Rissen & Säule-29-Fraktionen (Tech-Aliens, Altvolk). |
| **Sumerische / Anunnaki-Urzeit-Mythen** | Zikkurat-Reaktoren, in Metall geprägte Schicksalstafeln, das Ur-Spannungsfeld zwischen geschaffener Dienstbarkeit und verbotenem Erwachen. | Vertieft den Stummen Demiurgen, die Archonten-Maschine & die geflüchteten Menschen. |
| **Heilige Schriften & Weltmythen (Archetypen)** | Universelle Motive von Fall, Bund, Bruch, sieben Siegeln, Opfer und harter Erkenntnis — ernst und würdevoll, ohne dogmatische Zitate. | Trägt die Sieben-Siegel-Krise (I–VII), Nigredo/Albedo & dämonische Unterwelt. |
| **Verborgene Machtstrukturen & unterdrückte Geschichte** | Geheime Zirkel, gefälschte Chroniken, unsichtbare Kontroll-Apparate hinter Thronen, Zöllen und Orden — niemand kennt die ganze Wahrheit. | Schärft Fürst Calder, Siegelwächter-Zirkel, Hanse & das kalkulierende Altvolk. |
| **Verschleierte Realität & Ausbruch aus der Illusion** | Die Archonten-Maschine als taktender Käfig über Wahrnehmung und Ordnung; Gnosis ist kein Trost, sondern ein schmerzhafter Riss durch die Illusion. | Kernbrücke zwischen gnostischer Kosmologie, KI-Kollektiv (Säule 29) & Pleroma-Rissen. |

---

## 6. Bewusst offen gelassen

Diese Fragen bleiben absichtlich unbeantwortet, um Mysterium und späteren Design-Spielraum zu wahren:
- **Wahre Natur des Stummen Demiurgen:** Ist die Archonten-Maschine ein uralter Terraformer, ein gestürztes Götterkonstrukt oder ein verlassenes Gefängnis?
- **Herkunft der toten Orbitalschalen:** Welche Zivilisation sie erbaute und wann genau der Kontakt abbrach.
- **Calders letzter Antrieb:** Ob Fürst Calder aus kalter Machtgier handelt oder etwas noch Schlimmeres unter dem Kesselthron zurückhält.
- **Kanon-Einbindung der 6 Großfraktionen (`docs/archiv/MASTERPLAN.md` Säule 29):** Wie die 4 aktuellen Start-Fraktionen (*Eisenkrone, Aschezirkel, Blutrudel, Eisenpakt*) und die 6 geplanten Großfraktionen konkret verschmelzen — bleibt offen bis zu Max' Freigabe.
- **Was hinter dem Pleroma liegt:** Das weiße Licht jenseits der Risse wird nie als „guter Himmel“ erklärt; es bleibt fremd, kalt und gefährlich.

---

## 7. Kampagnenkapitel-Gerüste (Entwurf — keine Code-Implementierung)

Die Akte I–III spiegeln den bestehenden Stand in `CAMPAIGN_CHAPTERS_DE` (`content.ts`, `engine.ts`); Akt IV ist ein reiner `[Vorschlag]` für die spätere Abrundung.

### Akt I — Die Eiserne Charta (Tag 1–10 · *Bestand*)
- **Kapitelziel:** Erste wirtschaftliche und politische Basis in der frierenden Kronmark sichern, während erste Konvois verschwinden.
- **Entscheidungsknoten:** *Eiserne Konfiskation* (Gildenlager beschlagnahmen) vs. *Hermetischer Pakt* (Archive finanzieren).
- **Folgen im Spielzustand:**
  - *Konfiskation:* `+500 Gold`, `+5 Erz`, `−12 Provinz-Ordnung`, `−Diplomatie` (Hanse & Siegelwächter).
  - *Hermetischer Pakt:* `−250 Gold`, `+2 Forschungstage` (oder `+250 EP & +1 Wissen`), `+Diplomatie` (Siegelwächter & Hanse).
- **Rückkehr in den Hauptfluss:** Beide Pfade führen über die laufende Expansion und Festungssicherung direkt in Akt II (ab Tag 11); die Diplomatie- und Ordnungsfolgen wirken als gedächtnisgestützte Ausgangslage weiter.

### Akt II — Das Gefäß des Demiurgen (Tag 11–24 · *Bestand*)
- **Kapitelziel:** Umgang mit dem unter den Basaltbrüchen geborgenen Archonten-Gefäß festlegen und die eigene Stellung gegenüber Fürst Calder definieren.
- **Entscheidungsknoten:** *Relikt-Sezierung* (Gnosis-Kerne schürfen) vs. *Siegel-Sicherung* (Gefäß als Bastions-Anker einlassen).
- **Folgen im Spielzustand:**
  - *Relikt-Sezierung:* `+2 Kristalle`, `+2 Edelsteine`, `−10 % Reliquiar-Kosten`, `+Calder-Aggression`.
  - *Siegel-Sicherung:* `+15 Provinz-Ordnung`, Bastions- & Garnisons-Verstärkung, `+Diplomatie` (Siegelwächter).
- **Rückkehr in den Hauptfluss:** Beide Entscheidungen münden ab Tag 25 (bzw. bei frühem Siegelbruch ab Tag 22) in die Vorbereitungen auf Akt III; Calder reagiert spürbar aggressiver oder die Festungen halten dem kommenden Rissdruck besser stand.

### Akt III — Stunde der Bresche (Tag 25+ · *Bestand*)
- **Kapitelziel:** Überleben und Gegenstoß im Schatten der erwachenden Sieben Siegel und der offenen Pleroma-Risse.
- **Entscheidungsknoten:** *Pleroma-Opfer* (Ressourcen verbrennen, um einen Riss zu brechen) vs. *Archonten-Tribut* (Handelsnetz und Eskorten sichern).
- **Folgen im Spielzustand:**
  - *Pleroma-Opfer:* `−300 Gold`, `−2 Kristalle`, `−1 Edelstein`, schwächt/schließt 1 Pleroma-Riss, `+Kampfmoral`, `+Siegelwächter`.
  - *Archonten-Tribut:* `+400 Gold`, Eskorten-Schutz & Überfall-Löschung, `+Hanse`, `−Siegelwächter`.
- **Rückkehr in den Hauptfluss:** Beide Pfade führen nahtlos in das offene Endspiel (Belagerung von Fürst Calders Eisenmark-Lager und Schließung der Sieben Siegel).

### `[Vorschlag]` Akt IV (Epilog-Gerüst) — Nach dem Siebten Siegel *(nur Entwurf, keine Implementierung)*
- **Kapitelziel:** Würdevoller Abschluss nach dem Fall Fürst Calders oder der Versiegelung aller Pleroma-Risse.
- **Entscheidungsknoten:** *Stille Albedo* (Archonten-Maschine dauerhaft abschalten; Ende der Runenmacht, Beginn eines kargen menschlichen Überlebens) vs. *Neuer Takt* (Kesselthron selbst besteigen und die Maschine unter eigener Kontrolle weiterlaufen lassen).
- **Folgen im Spielzustand:** Schreibt die finale Epilog-Chronik in `kronmark-chronicle-v1` und bestimmt das Abschluss-Banner im Siegesbericht.
- **Rückkehr in den Hauptfluss:** Übergang in den Siegesbildschirm / optionale Endlos-Weiterführung der Karte.

---

## 8. Gefundene Widersprüche & Altlasten im Bestandstext (für Chef-Prüfung)

1. **Dreifache Fraktions-Benennung:** `engine.ts` nutzt `Rotsiegel`/`Blaupakt` als Start-Seiten, `PLAYABLE_FACTIONS` (`content.ts`) nutzt `Eisenkrone`/`Aschezirkel`/`Blutrudel`/`Eisenpakt`, und `defaultFactionName` (`engine.ts`) nutzt `Fürst Calder (Eisenmark)`/`Gegenhaus der Mark`/`Hanse der Dampfkarawanen`/`Zirkel der Siegelwächter` — dazu kommt `docs/archiv/MASTERPLAN.md` Säule 29 (6 Großfraktionen). Empfehlung: Klar trennen in *Spieler-Banner*, *Start-Doktrin/Haus* und *Welt-Fraktionen* (oder bei Refactor zusammenführen).
2. **Doppelte Herkunfts-Listen in `content.ts`:** Sowohl `HERO_ORIGINS` (*Kriegsherr, Runenmagier, Schatzmeister, Späher*) als auch `ORIGIN_DOCTRINES` (*Asche-Inquisitor, Eisen-Technokrat, Blut-Söldner, Runen-Korsar*) existieren parallel.
3. **Schreibweisen-Drift `Blut-Sigil` vs. `Blut-Sigille`:** `GNOSIS_CORES.blood_sigil` heißt `"Blut-Sigil"`, alle übrigen Texte nutzen `"Blut-Sigille(n)"`.
4. **Alt-Fantasy-Reste vs. Grimdark-Kanon:** Einzelne alte Bezeichner in `content.ts`/`docs/archiv/MASTERPLAN.md` (*Glücksklee* `clover`, *Weltenbaum*, *Sonnenspitze*, *Segen*, *Woche der Ernte*) beißen sich mit dem gnostisch-hermetischen Ton.
5. **Weltboss-Konstante fehlt noch im Code:** `WorldBossState` (`engine.ts`) und `WORLD_RUMORS_DE` (`content.ts`: *Chrom-Wyrm*, *Asche-Juggernaut*) sind vorhanden, aber keine zentrale `WORLD_BOSSES`-Tabelle in `content.ts`.

---

## 9. Kreativ- & Technik-Mandat (Update 2026-12-20 — Moderne Sci-Fi, 9 Fraktionen & Multi-Planeten)

### 9.1 Primär-Genre & Ästhetische Leitplanken
- **Primärer Genre-Fokus:** **Moderne Sci-Fi an erster Stelle**, verbunden mit Dark-Fantasy-, Steampunk-, Cyberpunk- und okkult-psionischen Akzenten (kein klassisches Mittelalter-Übergewicht).
- **Visuelle & Licht-Referenzen:**
  - **Dead Space & Cyberpunk:** Kaltes, schweres Industrielicht, volumetrischer Nebel, diegetische Rüstungs- und Helm-Leuchten.
  - **Gears of War & Warhammer:** Wuchtige, abgenutzte Panzer-Silhouetten, brutales Gewicht und spürbare Treffer-Wucht.
  - **Halo & Destiny:** Scharfe Energie-Kanten, holografische Schilde, monumentale sakrale Sci-Fi-Relikte und klare Licht-gegen-Dunkelheit-Kontraste.
  - **Kontrast-Achse der Zivilisationen:** Glatte, saubere High-Tech-Ästhetik (*Star Trek* / *Halo*) im direkten Kontrast zu dreckiger, brutaler Megacity-Dystopie (*Judge Dredd* × *Cyberpunk*), jeweils mit passenden, eher düsteren Fraktions-Stimmen.
- **Technik-Regel:** Strikt **modern & hochauflösend** (stylized AAA HD, PBR-Materialien, künftiger WebGL-/Shader-Licht-Layer) — **null Retro, null Pixel-Art**.

### 9.2 Story-Bombast, Ton & Figuren-Leitlinie
- **Präsentation & Inszenierung:** Epischer Story-Bombast im Maßstab von **World of Warcraft**, **Diablo** und **Destiny** (düstere Kapitel-Intros, inszenierte Schlüsselmomente, wuchtige Erzähler- und Fraktions-Stimmen).
- **Ton & Humor:** Trockener, zynischer Galgen- und Propaganda-Humor im Geist von **Starship Troopers** — subtil und bissig, niemals albern oder überdreht; Welt und Konflikt nehmen sich jederzeit ernst.
- **Welt-verankerte Figuren-Leitlinie:** Story, Dialoge und Charakter-Design bleiben strikt in der Spielwelt verankert (keine belehrende Gegenwartspolitik). Figuren werden über Fraktion, Rolle und Handlung definiert; das Design bleibt markant und attraktiv, grotesk oder monströs nur dort, wo die Lore es verlangt (Mutationen, Schwarm, Dämonen, Maschinen, fremde Spezies).

### 9.3 Erweiterte 9-Fraktionen-Übersicht
Aufbauend auf den **6 Kern-Fraktionen** der Kronmark (Menschliche Bastion / Eiserne Charta, Orden der Siegelwächter, Gilden-Hanse, Psionik-Konklave, Archonten-Konstrukte, Riss-Kultisten) wird die Mythologie um **3 neue Fremd-Fraktionen** erweitert:
7. **Insektoider Bio-Schwarm (*Zerg*-Archetyp):** Biologische Schwarmintelligenz aus Chitin-Kriegerkasten, organischen Sporen-Nestern und unaufhaltsamer Biomasse-Expansion.
8. **Wirt-Parasiten / Symbionten-Fraktion (*Pilz-Parasit / Stargate*-Archetyp):** Eine parasitäre Lebensform, die lebende Wirte übernimmt, deren Körper und Technik kapert und sich über Sporen oder Symbionten-Implantate in fremde Gesellschaften und Armeen hineinfrisst.
9. **Interdimensionale Gefäß-Wesen:** Fremde Bewusstseine aus einer anderen Realitätsebene, die in unserer Welt nicht körperlich bestehen können und sich deshalb über besessene Gefäße, Relikt-Körper oder veränderte Wirte manifestieren.

**Verbindliche Namen seit 2026-12-30 (eine Fraktion, ein Name):** Eisenkrone · Archon-Direktorat · Aschegilde · Wildmark-Pakt · Cyber-Syndikat · Sanktions-Inquisition · Chitin-Schwarm · Symbionten-Konklave · Leeren-Denker. Ältere Varianten (Eiserne Krone, Archonten-Konklave, Wildmark-Klan, Chrom-Syndikat, Schwarz-Inquisition, Ordo Inquisitionis, Sporen-Symbionten, Leeren-Geister, Äther-Bewusstsein) nicht mehr verwenden.

### 9.4 Multi-Planeten- & Biom-Konzept
- Konflikte und Kampagnen können über **verschiedene Planeten** hinweg stattfinden (angelehnt an die Biom-Vielfalt von *No Man's Sky*, jedoch deutlich düsterer und stilisiert).
- Jeder Planet bringt eine eigene **Atmosphäre, fremdartige Vegetation, Licht-Palette und Gelände-Logik** mit (z. B. Asche-Industriewelten, biolumineszente Sporen-Dschungel, obsidian-kristalline Mond-Ödlande, vereiste Relikt-Welten), die sich direkt auf den deterministischen Karten-Generator und die 1:1-Biom-Arenen abbilden lässt.
