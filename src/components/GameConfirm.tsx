export interface Question {
  text: string;
  yes: string;
  answer: (ok: boolean) => void;
}

/** Rückfrage im Stil des Spiels. Esc und „Abbrechen“ ändern nichts. */
export function GameConfirm({ q }: { q: Question }) {
  return (
    <dialog
      ref={(el) => {
        if (el && !el.open) el.showModal();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="game-confirm-text"
      data-testid="game-confirm"
      className="frame m-auto w-full max-w-md p-6 text-parchment backdrop:bg-black/70"
      // Tasten gehören nur diesem Fenster, sonst schließt Esc zugleich das Menü dahinter.
      onKeyDown={(e) => {
        e.stopPropagation();
        if (e.key !== "Tab") return;
        // Zwei Knöpfe: Tab wechselt nur zwischen ihnen und verlässt das Fenster nie.
        e.preventDefault();
        const [no, yes] = e.currentTarget.querySelectorAll("button");
        (document.activeElement === no ? yes : no).focus();
      }}
      onCancel={(e) => {
        e.preventDefault();
        q.answer(false);
      }}
    >
      <p id="game-confirm-text" className="text-base leading-relaxed">{q.text}</p>
      <div className="mt-5 flex justify-end gap-3">
        <button type="button" autoFocus data-testid="game-confirm-no" className="btn" onClick={() => q.answer(false)}>
          Abbrechen
        </button>
        <button type="button" data-testid="game-confirm-yes" className="btn btn-primary" onClick={() => q.answer(true)}>
          {q.yes}
        </button>
      </div>
    </dialog>
  );
}
