import { useEffect, useMemo, useRef, useState } from "react";
import { PIECE_INDEX } from "../data/pieceIndex";
import { BRIEF_FIELDS, PROFILES, SERVICE_OPTIONS } from "../data/contact";

/* ── landing ──────────────────────────────────────────────────────────── */

export function Landing({ onDismiss, leaving }: { onDismiss: () => void; leaving: boolean }) {
  useEffect(() => {
    const go = () => onDismiss();
    const key = (e: KeyboardEvent) => {
      if (e.key === "Tab") return;
      onDismiss();
    };
    window.addEventListener("wheel", go, { passive: true, once: true });
    window.addEventListener("keydown", key);
    window.addEventListener("touchstart", go, { passive: true, once: true });
    return () => {
      window.removeEventListener("wheel", go);
      window.removeEventListener("keydown", key);
      window.removeEventListener("touchstart", go);
    };
  }, [onDismiss]);

  return (
    <div
      className={`landing${leaving ? " gone" : ""}`}
      onClick={onDismiss}
      role="button"
      tabIndex={0}
      aria-label="Enter the board"
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") onDismiss();
      }}
    >
      <div className="inner">
        <h1>
          Hi — I'm Swapnil. <em>Everything I've made is on this board.</em>
        </h1>
        <p>
          Work I've built, things I'll build with you, and everything I've written — laid out as one
          map you can wander.
        </p>
        <div className="hint">
          <span className="pointer-only">Click anywhere to start exploring</span>
          <span className="touch-only">Tap anywhere to start exploring</span>
        </div>
        <div className="keys">
          <span className="pointer-only">Scroll — zoom</span>
          <span className="touch-only">Pinch — zoom</span>
          <span>Drag — pan</span>
          <span className="pointer-only">Click — open a level</span>
          <span className="touch-only">Tap — open a level</span>
          <span className="pointer-only">/ — search · Esc — back up</span>
        </div>
      </div>
    </div>
  );
}

/* ── reader ───────────────────────────────────────────────────────────── */

type Piece = { id: string; date: string; title: string; text: string };

export function Reader({
  pieceId,
  onClose,
  onOpen,
}: {
  pieceId: string;
  onClose: () => void;
  onOpen: (id: string) => void;
}) {
  const [piece, setPiece] = useState<Piece | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "missing">("loading");
  const scroller = useRef<HTMLDivElement>(null);

  const idx = PIECE_INDEX.findIndex((p) => p.id === pieceId);
  const meta = idx >= 0 ? PIECE_INDEX[idx] : null;

  useEffect(() => {
    let alive = true;
    setStatus("loading");
    setPiece(null);
    import("../data/pieces")
      .then((mod) => {
        if (!alive) return;
        const found = mod.PIECES.find((p) => p.id === pieceId) ?? null;
        setPiece(found);
        setStatus(found ? "ready" : "missing");
      })
      .catch(() => alive && setStatus("missing"));
    scroller.current?.scrollTo({ top: 0 });
    return () => {
      alive = false;
    };
  }, [pieceId]);

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [onClose]);

  const prev = idx > 0 ? PIECE_INDEX[idx - 1] : null;
  const next = idx >= 0 && idx < PIECE_INDEX.length - 1 ? PIECE_INDEX[idx + 1] : null;

  return (
    <div className="overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <article className="reader" ref={scroller} aria-label="Piece reader">
        <div className="closebar">
          <span className="k">
            Writing · READ · {idx >= 0 ? idx + 1 : "–"} / {PIECE_INDEX.length}
          </span>
          <button className="iconbtn" onClick={onClose} aria-label="Close reader">
            ✕
          </button>
        </div>
        <div className="reader-inner">
          <div className="kicker">Daybook</div>
          <h1>{meta?.title ?? "Untitled"}</h1>
          <div className="date">{meta?.date ?? ""}</div>

          {status === "loading" && <p className="loading">Loading the full text…</p>}
          {status === "missing" && (
            <p className="loading">
              The full text of this piece isn't available in the archive. It is not reproduced here.
            </p>
          )}
          {status === "ready" && piece && <div className="text">{piece.text}</div>}

          <div className="nav">
            {prev && (
              <button className="chip" onClick={() => onOpen(prev.id)}>
                ← {prev.title}
              </button>
            )}
            {next && (
              <button className="chip" onClick={() => onOpen(next.id)}>
                {next.title} →
              </button>
            )}
            <button className="chip primary" onClick={onClose}>
              Back to the board
            </button>
          </div>
        </div>
      </article>
    </div>
  );
}

/* ── contact terminal ─────────────────────────────────────────────────── */

export function Contact({
  prefill,
  onClose,
}: {
  prefill?: string;
  onClose: () => void;
}) {
  const [values, setValues] = useState<Record<string, string>>({});
  const [sent, setSent] = useState(false);
  const [copied, setCopied] = useState(false);
  const [copyFailed, setCopyFailed] = useState(false);

  useEffect(() => {
    if (!prefill) return;
    const needle = prefill.toLowerCase();
    const option = SERVICE_OPTIONS.find(
      (o) => o.toLowerCase().includes(needle) || needle.includes(o.split("—")[0].trim().toLowerCase()),
    );
    if (option) setValues((v) => ({ ...v, service: option }));
  }, [prefill]);

  useEffect(() => {
    const key = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [onClose]);

  const composed = useMemo(() => {
    const lines = BRIEF_FIELDS.map((f) => `${f.label}: ${values[f.name] || "—"}`);
    return `Brief for Swapnil\n\n${lines.join("\n")}`;
  }, [values]);

  const copy = async () => {
    try {
      if (!navigator.clipboard?.writeText) throw new Error("Clipboard unavailable");
      await navigator.clipboard.writeText(composed);
      setCopied(true);
      setCopyFailed(false);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // Insecure contexts and denied permissions still need a working route.
      const ta = document.createElement("textarea");
      ta.value = composed;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand("copy");
      document.body.removeChild(ta);
      setCopied(ok);
      setCopyFailed(!ok);
      if (ok) window.setTimeout(() => setCopied(false), 2200);
    }
  };

  const ready = BRIEF_FIELDS.filter((f) => f.required).every((f) => (values[f.name] ?? "").trim());

  return (
    <div className="overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <aside className="sheet wide" aria-label="Contact">
        <div className="sheet-head">
          <div className="grow">
            <div className="kicker">Terminal</div>
            <h2>Contact me</h2>
          </div>
          <button className="iconbtn" onClick={onClose} aria-label="Close contact">
            ✕
          </button>
        </div>
        <div className="sheet-body">
          <p className="lead">
            Three lines is enough. Tell me what you want made, who it's for, and when you need it —
            I'll reply with a direction, references and a plan.
          </p>

          {!sent ? (
            <form
              className="form"
              onSubmit={(e) => {
                e.preventDefault();
                if (ready) setSent(true);
              }}
            >
              {BRIEF_FIELDS.map((f) => (
                <div className="field" key={f.name}>
                  <label htmlFor={`f-${f.name}`}>{f.label}</label>
                  {f.type === "textarea" ? (
                    <textarea
                      id={`f-${f.name}`}
                      placeholder={f.placeholder}
                      required={f.required}
                      value={values[f.name] ?? ""}
                      onChange={(e) => setValues((v) => ({ ...v, [f.name]: e.target.value }))}
                    />
                  ) : f.type === "select" ? (
                    <select
                      id={`f-${f.name}`}
                      required={f.required}
                      value={values[f.name] ?? ""}
                      onChange={(e) => setValues((v) => ({ ...v, [f.name]: e.target.value }))}
                    >
                      <option value="">Choose one…</option>
                      {f.options?.map((o) => (
                        <option key={o} value={o}>
                          {o}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      id={`f-${f.name}`}
                      type={f.type}
                      placeholder={f.placeholder}
                      required={f.required}
                      value={values[f.name] ?? ""}
                      onChange={(e) => setValues((v) => ({ ...v, [f.name]: e.target.value }))}
                    />
                  )}
                </div>
              ))}
              <div className="formactions">
                <button className="btn" type="submit" disabled={!ready}>
                  Compose brief
                </button>
                <button className="btn ghost" type="button" onClick={onClose}>
                  Cancel
                </button>
              </div>
              <div className="formnote">
                This site is static — nothing you type is sent anywhere. Composing gives you the
                brief as text to send through any channel below.
              </div>
            </form>
          ) : (
            <>
              <div className="compose">{composed}</div>
              <div className="formactions" style={{ marginTop: 12 }}>
                <button className="btn" onClick={copy}>
                  {copied ? "Copied ✓" : "Copy brief"}
                </button>
                <a
                  className="btn ghost"
                  href="https://www.linkedin.com/in/swapnil-karki-ab1159196"
                  target="_blank"
                  rel="noreferrer noopener"
                  style={{ textDecoration: "none", display: "inline-block" }}
                >
                  Send on LinkedIn
                </a>
                <button className="btn ghost" onClick={() => setSent(false)}>
                  Edit
                </button>
              </div>
              {copyFailed && (
                <p className="formnote">
                  Automatic copy isn't available here — select the brief above and copy it manually.
                </p>
              )}
            </>
          )}

          <h3>Or reach me directly</h3>
          <div className="linkrow">
            {PROFILES.map((p) => (
              <a key={p.url} href={p.url} target="_blank" rel="noreferrer noopener">
                {p.label}
                <span>{p.handle ?? "↗"}</span>
              </a>
            ))}
          </div>
          <div className="formnote">
            <a href="mailto:swapnil.karki@gmail.com" target="_blank" rel="noreferrer noopener" className="mono">
              swapnil.karki@gmail.com
            </a>. LinkedIn is the direct route.
          </div>
        </div>
      </aside>
    </div>
  );
}
