# Kronmark — Schwarmstatus

Projekt: `/workspace` (Kronmark, Hotseat, isometrische Kampagnenkarte)
Meilenstein: Die Karte liest sich als Gelände mit Höhe, und Marsch, Stadt und Schlacht bleiben in einem Zug spielbar.

## Rollen
- Koordinator / Prüfer: Grok
- Umsetzer Karte: Agent Karte — nur `src/game/engine.ts`
- Umsetzer Tafel: abgebrochen, Lieferung durch Koordinator in `src/components/Kronmark.tsx`

## Aufgaben

| id | Status | Dateien | Prüfung |
|---|---|---|---|
| K1 | fertig | src/game/draw.ts | Klippen clippen `/game/road.png` bzw. `/game/rock.png`, links dunkler, rechts heller. `pickTile` unverändert. |
| K2 | fertig | src/game/engine.ts | Furt bleibt `(10,7)` Straße. Westufer x=9 nur nördlich der Straße, Ostufer x=11 nur südlich. Haine nur auf Gras, nicht auf Stadt oder Straße. |
| K3 | fertig | src/components/Kronmark.tsx | Feldschlacht: Rauten 2:1, Grasnarbe, Erdkante, Figuren darauf. Angriff und Abbrechen unverändert. |

## Prüfung
- `npx tsc --noEmit` — bestanden (Exit 0).
- Weg Dornwacht → Furt → Nebelwehr: Straße x=2..9/y=11, x=9/y=11..7, (10,7), x=11/y=7..2, x=11..17/y=2. Von `widenRiver` nicht überschrieben.

## Log
- 21:19 Runde 1 geclaimt.
- 21:24 K2 im Engine-File sichtbar (Fluss + Haine).
- 21:25 K3 vom Koordinator eingesetzt, Tafel-Agent gestoppt (Datei war noch unverändert, Doppelarbeit vermieden).
- 21:25 tsc grün. Runde 1 zu.

## Nächster Schritt
Nicht gestartet. Vorschlag Runde 2: Wegkacheln an den Flussufern optisch als Furt markieren, sonst wartet die Runde auf Freigabe.
