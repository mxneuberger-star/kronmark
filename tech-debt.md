# Tech-Debt — Projekt Kronmark
Verantwortlich: richter + Chef Grok Bot · max. 1 kleine getestete Aufräumaktion/Woche, nie parallel zu Feature-Arbeit am selben Modul

| Schwachstelle | Risiko | Aufwand | Vorschlag |
|---|---|---|---|
| engine.ts Monolith (10730 Z.) | mittel | hoch | Modul-Split — vorgemerkt, erst nach Freigabe; nur mit unveränderten Tests (≥ 224), Paritäts-Paaren & Determinismus-Ausgabe |
| Kronmark.tsx Monolith (5427 Z.) | mittel | hoch | weitere Modals als React.memo auslagern — gleiche Bedingungen |
| Save ohne Versionsfeld/Prüfsumme | mittel | mittel | Befehl D Punkt 5 |
