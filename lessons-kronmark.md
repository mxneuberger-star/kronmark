# Lernlog — Projekt Kronmark (`lessons-kronmark.md`)

**Geltungsbereich:** Ergänzt die Arbeitsweise (Booster A). Bestehende Befehle, Qualitätsregeln (Determinismus, 100 % Parität `preview()===strike()`, `abilityPreview()===useUnitAbility()`, `spellPreview()===castSpell()`, 60 FPS, Tages-KI ≤ 5 ms, `kronmark-v2`-Kompatibilität, Leitbild, strikt SFW) und der Masterplan haben bei Widerspruch immer Vorrang.

**Pflege:** Append-only durch Chef Grok Bot (wöchentlich auf max. 15 Kernregeln verdichtet). Vor jeder Aufgabe liest jedes Mitglied die Einträge seines Bereichs.

**Eintragsformat:**
`[Datum] [Bereich] Situation -> Fehler/Erkenntnis -> Regel für künftig (1 Satz) -> betroffene Dateien`

---

## Anti-Pattern-Liste (laufend gepflegt)
- Feature-Kriechen ohne ausdrücklichen Auftrag von Max
- Magic Numbers statt benannter Konstanten
- UI-Logik, die Engine-Zustand direkt mutiert
- Nicht-deterministische Zufälle (`Math.random()` in Engine/KI/Kampf)
- Objekt-/Array-Allokationen im Render- oder Physik-Hot-Path
- Texte länger als nötig
- Tests, die nur den Happy-Path statt Randfälle, Parität & Alt-Saves prüfen
- Parallele Arbeit zweier Bots im selben Worktree oder an derselben Datei

---

## Kernregeln & Einträge

- `[2026-12-20] [Git/Workflow] Mehrere Bots greifen auf /workspace/kronmark zu -> Uncommittete Änderungen blockieren Merges/Pulls -> Jeder Bot arbeitet strikt in einem isolierten Worktree (/tmp/kronmark-*) mit strikter Dateigrenze und rebased vor Push auf origin/main -> alle Repo-Dateien`
- `[2026-12-20] [Publish] Veralteter Link lake-kite-amber-vivid.grok.me -> Nutzer landet auf altem Stand -> Immer über node scripts/publish-pages.mjs deployen und ausschließlich https://mxneuberger-star.github.io/kronmark/ teilen -> scripts/publish-pages.mjs`
- `[2026-12-20] [Engine/UI] Neue Mechaniken (Belagerung, Kampagne, SFX) -> Schnittstellen-Missverständnisse verzögern UI/Audio-Integration -> Exakte Funktionssignaturen, Konstanten und Feldnamen vorab im Auftrag festlegen und erst danach UI/Audio anschließen -> src/game/engine.ts, src/components/Kronmark.tsx, src/game/sound.ts`
- `[2026-12-20] [UI/Performance] Große Monolith-Komponente Kronmark.tsx -> Unnötige Re-Renders und schwere Wartbarkeit -> Eigenständige Modals konsequent als React.memo-Komponenten auslagern (wie ReliquaryModal/RealmModal) -> src/components/Kronmark.tsx`
- `[2026-12-20] [QA/Playtest] Automatisierte 218/218 Unit-Tests grün, aber Live-Browser-Playtest zeigt UX-Blocker (Start-Modal-Overlay, fehlender 1P-Solo-Toggle, Sidebar-Scroll) -> Unit-Tests ersetzen keinen echten Klick-Playtest -> Große Meilensteine nach Publish kurz live im Browser durchklicken (Erststart, Karte, Kampf, Stadt) -> src/components/Kronmark.tsx, src/styles.css`

---

## Spickzettel des Experten-Rats (5-Zeilen-Format)
*(Werden hier verlinkt, sobald auf Anfrage des Chefs erstellt: Prinzip · Anwendung auf Kronmark · typischer Fehler · Prüfkriterium)*
- [2026-12-20] [UI] In-Game-Floating-Toolbar ohne Mode-Guard -> Überlagert Setup-Buttons auf dem Titelbildschirm -> In-Game-HUD-Leisten strikt an state.mode !== "title" koppeln -> src/components/Kronmark.tsx
