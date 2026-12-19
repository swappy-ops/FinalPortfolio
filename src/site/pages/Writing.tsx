import { useEffect, useMemo, useState } from "react";
import { Link } from "../router";
import { Arrow, Eyebrow } from "../components";
import { PIECE_INDEX } from "../../data/pieceIndex";
import { CROSS_LINKS } from "../../data/links";
import { PROJECT_MAP } from "../data";

type Piece = { id: string; date: string; title: string; text: string };

export function WritingIndex() {
  const [year, setYear] = useState("All");
  const years = useMemo(
    () => Array.from(new Set(PIECE_INDEX.map((p) => p.date.slice(0, 4)))).sort(),
    [],
  );
  const shown = year === "All" ? PIECE_INDEX : PIECE_INDEX.filter((p) => p.date.startsWith(year));

  return (
    <>
      <section className="page-head wrap">
        <Eyebrow no="Writing">{PIECE_INDEX.length} titled pieces</Eyebrow>
        <h1 data-reveal>Words kept <em>as writing.</em></h1>
        <div className="page-head__grid">
          <p>
            Titled pieces and poems extracted from the Daybook, 2023–2026. Untitled diary entries
            stay out. Duplicate titles remain distinct entries, as recorded in the source.
          </p>
          <div className="page-head__side mono">
            <span>Chronological order</span>
            <span>Full texts load on opening</span>
          </div>
        </div>
      </section>

      <section className="section section--writing">
        <div className="wrap">
          <div className="filters" role="group" aria-label="Filter pieces by year">
            {["All", ...years].map((y) => (
              <button key={y} type="button" className="filter mono" aria-pressed={year === y} onClick={() => setYear(y)}>
                {y} <span>{String(y === "All" ? PIECE_INDEX.length : PIECE_INDEX.filter((p) => p.date.startsWith(y)).length).padStart(2, "0")}</span>
              </button>
            ))}
          </div>
          <ol className="writing-list">
            {shown.map((p) => {
              const idx = PIECE_INDEX.findIndex((x) => x.id === p.id) + 1;
              return (
                <li key={p.id}>
                  <Link to={`/writing/${p.id}`}>
                    <span className="writing-list__no mono">{String(idx).padStart(2, "0")}</span>
                    <span className="writing-list__title">{p.title}</span>
                    <span className="writing-list__snippet">{p.snippet}</span>
                    <span className="writing-list__date mono">{p.date}</span>
                    <Arrow />
                  </Link>
                </li>
              );
            })}
          </ol>
          <div className="section__end mono">
            <Link to="/contact">Commission writing <Arrow /></Link>
          </div>
        </div>
      </section>
    </>
  );
}

export function Piece({ id }: { id: string }) {
  const [piece, setPiece] = useState<Piece | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "missing">("loading");
  const idx = PIECE_INDEX.findIndex((p) => p.id === id);
  const meta = idx >= 0 ? PIECE_INDEX[idx] : null;
  const prev = idx > 0 ? PIECE_INDEX[idx - 1] : null;
  const next = idx >= 0 && idx < PIECE_INDEX.length - 1 ? PIECE_INDEX[idx + 1] : null;

  useEffect(() => {
    let alive = true;
    setStatus("loading");
    setPiece(null);
    import("../../data/pieces")
      .then((mod) => {
        if (!alive) return;
        const found = mod.PIECES.find((p) => p.id === id) ?? null;
        setPiece(found);
        setStatus(found ? "ready" : "missing");
      })
      .catch(() => alive && setStatus("missing"));
    return () => {
      alive = false;
    };
  }, [id]);

  const links = CROSS_LINKS.filter((l) => l.from === id || l.to === id)
    .map((l) => (l.from === id ? l.to : l.from))
    .map((target) => ({ target, project: PROJECT_MAP.get(target) }))
    .filter((x) => x.project);

  if (!meta) {
    return (
      <section className="page-head wrap notfound">
        <Eyebrow no="404">Not in the archive</Eyebrow>
        <h1>No such <em>piece.</em></h1>
        <p>That title isn’t in the extracted archive. Nothing is reconstructed to fill the gap.</p>
        <Link to="/writing" className="textlink">Back to writing <Arrow /></Link>
      </section>
    );
  }

  return (
    <section className="piece wrap">
      <div className="crumbs mono">
        <Link to="/writing">Writing</Link>
        <span>/</span>
        <span>{idx + 1} of {PIECE_INDEX.length}</span>
      </div>
      <Eyebrow>Daybook / titled piece</Eyebrow>
      <h1 className="piece__title" data-reveal>{meta.title}</h1>
      <div className="piece__date mono">{meta.date}</div>

      {status === "loading" && <p className="mono piece__loading">Loading the full text…</p>}
      {status === "missing" && (
        <p className="piece__loading">
          The full text of this piece isn’t available in the archive. It is not reproduced here.
        </p>
      )}
      {status === "ready" && piece && <div className="piece__text">{piece.text}</div>}

      {links.length > 0 && (
        <div className="piece__links">
          <div className="mono">In the archive</div>
          {links.map((l) => (
            <Link key={l.target} to={`/work/${l.target}`}>
              {l.project!.title} <Arrow />
            </Link>
          ))}
        </div>
      )}

      <nav className="piece__nav" aria-label="Writing navigation">
        {prev ? <Link to={`/writing/${prev.id}`}>← {prev.title}</Link> : <span />}
        <Link to="/writing">Index</Link>
        {next ? <Link to={`/writing/${next.id}`}>{next.title} →</Link> : <span />}
      </nav>
    </section>
  );
}
