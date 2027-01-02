# Entwurf: Forschung, Talente, Rat und Gebäude greifen ineinander
Auftrag von Max, 2027-01-02. Jede Etappe ist für sich spielbar und geht einzeln live.

**Befund:** Elf Stadtgebäude, je eines am Tag, sofort fertig: ab Tag 12 steht alles. Sechs Bauplätze, sechs Ketten ohne Doppel: am Ende hat jede Stadt dasselbe. Forschung und Rat sind Listen, die man komplett abkauft. Meisterfähigkeiten sind für den Bannerherrn praktisch unerreichbar, weil das Stufenfenster den Punkt immer sofort verbraucht (gelesen: `chooseGrowth`).

**Etappe 1, Gebäude:** Große Bauten binden die Bauleute mehrere Tage (`Town.crewDays`). Kaserne, Markt, Zitadelle und Magierturm haben je einen Zweigpunkt: eine von zwei Richtungen, endgültig je Stadt (`Town.branches`), freigeschaltet durch Forschung. Wirkung nur über `getTownEconomySummary`. Nichts entfällt, alte Stände laden.

**Etappe 2, Drei Wege (Krieg, Reich, Arkan):** Der Rat setzt einen Kurs, einmal je Woche wechselbar: passende Forschung einen Tag schneller, fremde einen Tag langsamer. Held mit zwei Talenten im Weg: noch einen Tag schneller. Zwei Techniken im Weg: Meisterfähigkeit schon ab drei statt vier Punkten. Zwei Techniken und zwei Beschlüsse: ein Grundsatz, einer von zweien je Weg. Gemeinsames Fenster statt zweier Listen. Stufenfenster bietet je Weg ein Talent und „Punkt aufheben“.

**Gebaut:** Code `src/game/ways.ts`, Fenster `src/components/WaysModal.tsx`, Prüfung `scripts/pruefungen/wege.mts`. Höchstens zwei Grundsätze im Reich, damit die Wahl zwischen den Wegen zählt, und nur mit einem Helden mit zwei Talenten auf dem Weg: So braucht ein Grundsatz alle drei Systeme. Messung mit `scripts/measure-balance.mts --weg=war` (zweiter Grundsatz: `war1`).

**Nicht dabei:** Weltkarte mit allen Fraktionen gleichzeitig (Wunsch von Max, 2027-01-02), neue Truppenarten.
