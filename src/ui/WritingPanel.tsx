import { useEffect, useMemo, useRef } from "react";
import { PIECE_INDEX } from "../data/pieceIndex";
import { ROOT } from "../data/nodes";

interface Props {
  focusId: string | null;
  onClose: () => void;
  onOpenPiece: (id: string) => void;
}

/** The expanded Writing container. Pieces run newest → 2020 (the site's
    reverse-chronological convention); the archive grid and the reader keep
    the source order. */
export default function WritingPanel({ focusId, onClose, onOpenPiece }: Props) {
  const writing = ROOT.children?.find((node) => node.id === "writing");
  const activeRef = useRef<HTMLButtonElement | null>(null);
  const closeRef = useRef<HTMLButtonElement | null>(null);

  /* ISO dates sort lexicographically; equal dates keep source order. */
  const ordered = useMemo(
    () =>
      PIECE_INDEX.map((piece, index) => ({ piece, index }))
        .sort((a, b) => b.piece.date.localeCompare(a.piece.date) || a.index - b.index)
        .map((entry) => entry.piece),
    [],
  );

  useEffect(() => {
    (activeRef.current ?? closeRef.current)?.focus();
  }, []);

  return (
    <aside
      className="writing-expand"
      role="dialog"
      aria-modal="false"
      aria-labelledby="writing-expand-title"
      data-writing-expanded="true"
      onDoubleClick={(event) => {
        if ((event.target as HTMLElement).closest("button, a")) return;
        onClose();
      }}
    >
      <header className="writing-expand__head">
        <div>
          <div className="writing-expand__kicker">Work / Writing</div>
          <h2 id="writing-expand-title">{writing?.title ?? "Writing"}</h2>
          <p>{writing?.peek}</p>
        </div>
        <button
          ref={closeRef}
          className="writing-expand__close"
          type="button"
          onClick={onClose}
          aria-label="Close expanded writing"
        >
          Close expanded writing <span aria-hidden="true">×</span>
        </button>
      </header>

      {writing?.summary?.map((paragraph, i) => (
        <p className="writing-expand__source" key={i}>
          {paragraph}
        </p>
      ))}

      <ol className="writing-expand__list" aria-label="All writing, newest first">
        {ordered.map((piece, index) => (
          <li key={piece.id}>
            <button
              ref={piece.id === focusId ? activeRef : undefined}
              type="button"
              data-writing-id={piece.id}
              className={piece.id === focusId ? "is-active" : undefined}
              onClick={() => onOpenPiece(piece.id)}
            >
              <span className="writing-expand__no">{String(index + 1).padStart(2, "0")}</span>
              <span className="writing-expand__title">{piece.title}</span>
              <span className="writing-expand__snippet">{piece.snippet}</span>
              <span className="writing-expand__date">{piece.date}</span>
            </button>
          </li>
        ))}
      </ol>
    </aside>
  );
}
