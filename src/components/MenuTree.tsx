import { useEffect, useState, type KeyboardEvent } from "react";
import { ChevronRight } from "lucide-react";

/** Eintrag [id, Beschriftung, aktueller Wert | Untereinträge]. */
export type MenuNode = readonly [id: string, label: string, sub?: string | readonly MenuNode[]];

/** Verzeichnis: Es ist immer höchstens ein Ordner aufgeklappt, der Inhalt eines Eintrags erscheint daneben. */
export function MenuTree({
  nodes,
  active,
  onPick,
  label,
  start = "",
}: {
  nodes: readonly MenuNode[];
  active: string;
  onPick: (id: string) => void;
  label: string;
  start?: string;
}) {
  const [open, setOpen] = useState(start);
  useEffect(() => {
    const home = nodes.find(
      ([, , sub]) => typeof sub === "object" && sub.some(([id]) => id === active),
    );
    if (home) setOpen(home[0]);
    // Nur ein Seitenwechsel klappt um, nicht jeder neu berechnete Wert.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active]);

  const onKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    const step = e.key === "ArrowDown" ? 1 : e.key === "ArrowUp" ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    e.stopPropagation();
    const items = [...e.currentTarget.querySelectorAll("button")];
    items[
      (items.indexOf(document.activeElement as HTMLButtonElement) + step + items.length) %
        items.length
    ]?.focus();
  };

  const row = ([id, text, sub]: MenuNode) => {
    const folder = typeof sub === "object";
    return (
      <li key={id}>
        <button
          type="button"
          data-testid={"menu-" + id}
          aria-expanded={folder ? open === id : undefined}
          aria-current={active === id ? "page" : undefined}
          onClick={() => {
            if (!folder) return onPick(id);
            setOpen(open === id ? "" : id);
            // Neben dem Verzeichnis erscheint gleich die erste Seite; auf schmalen Bildschirmen würde sie es verdecken.
            if (open !== id && !sub.some(([kid]) => kid === active) && matchMedia("(min-width: 768px)").matches) onPick(sub[0][0]);
          }}
        >
          <span>{text}</span>
          {folder ? <ChevronRight aria-hidden /> : sub && <small>{sub}</small>}
        </button>
        {folder && open === id && (
          <div>
            <ul>{sub.map(row)}</ul>
          </div>
        )}
      </li>
    );
  };

  return (
    <nav className="km-tree" aria-label={label} onKeyDown={onKeyDown}>
      <ul>{nodes.map(row)}</ul>
    </nav>
  );
}
