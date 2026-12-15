import React, { useEffect, useRef, useState } from "react";
import type { BoardNode } from "../data/types";
import type { Layout } from "../board/layout";
import type { View } from "../board/Board";

/* ── top bar ──────────────────────────────────────────────────────────── */

export function TopBar(props: {
  crumbs: BoardNode[];
  onCrumb: (id: string) => void;
  lens: "all" | "personal" | "work";
  setLens: (l: "all" | "personal" | "work") => void;
  query: string;
  setQuery: (q: string) => void;
  results: BoardNode[];
  onPick: (id: string) => void;
  onBack: () => void;
  onForward: () => void;
  canBack: boolean;
  canForward: boolean;
  internal: boolean;
  setInternal: (b: boolean) => void;
  onContact: () => void;
}) {
  const [open, setOpen] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);
  const activeRef = useRef(0);
  const [active, setActive] = useState(0);

  useEffect(() => {
    activeRef.current = active;
  }, [active]);

  useEffect(() => {
    const away = (e: MouseEvent) => {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", away);
    return () => document.removeEventListener("mousedown", away);
  }, []);

  const choose = (id: string) => {
    props.onPick(id);
    setOpen(false);
    props.setQuery("");
    setActive(0);
  };

  return (
    <header className="topbar">
      <div className="brand">
        Swapnil S. Karki <span>/ board</span>
      </div>

      <div className="crumbs" aria-label="Current location">
        {props.crumbs.map((c, i) => (
          <React.Fragment key={c.id}>
            {i > 0 && (
              <span className="sep" aria-hidden>
                ›
              </span>
            )}
            <button
              onClick={() => props.onCrumb(c.id)}
              aria-current={i === props.crumbs.length - 1 ? "page" : undefined}
              title={c.title}
            >
              {c.title}
            </button>
          </React.Fragment>
        ))}
      </div>

      <div className="search" ref={boxRef}>
        <span className="mag" aria-hidden>
          ⌕
        </span>
        <input
          value={props.query}
          placeholder="Search the board  /"
          aria-label="Search the board"
          onChange={(e) => {
            props.setQuery(e.target.value);
            setOpen(e.target.value.trim().length > 0);
            setActive(0);
          }}
          onFocus={() => props.query.trim() && setOpen(true)}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") {
              e.preventDefault();
              setActive((a) => Math.min(a + 1, props.results.length - 1));
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              setActive((a) => Math.max(a - 1, 0));
            } else if (e.key === "Enter") {
              e.preventDefault();
              const hit = props.results[activeRef.current];
              if (hit) choose(hit.id);
            } else if (e.key === "Escape") {
              setOpen(false);
              props.setQuery("");
              (e.target as HTMLInputElement).blur();
            }
          }}
        />
        {open && props.query.trim() && (
          <div className="results" role="listbox">
            {props.results.length === 0 ? (
              <div className="empty">Nothing on the board matches that.</div>
            ) : (
              props.results.slice(0, 9).map((n, i) => (
                <button
                  key={n.id}
                  role="option"
                  aria-selected={i === active}
                  data-active={i === active}
                  onMouseEnter={() => setActive(i)}
                  onClick={() => choose(n.id)}
                >
                  <div className="lane">
                    {n.id === "writing" || n.id === "door-read" || n.id.startsWith("p-")
                      ? "Work"
                      : n.lens === "explore"
                        ? "Personal"
                        : "Work"}
                    {" · "}
                    {n.kind}
                  </div>
                  <div className="rt">{n.title}</div>
                  <div className="rp">{n.peek}</div>
                </button>
              ))
            )}
          </div>
        )}
      </div>

      <div className="seg map-tabs" role="tablist" aria-label="Map side">
        <button
          role="tab"
          aria-selected={props.lens === "all"}
          aria-pressed={props.lens === "all"}
          onClick={() => props.setLens("all")}
        >
          All
        </button>
        <button
          role="tab"
          data-lane="personal"
          aria-selected={props.lens === "personal"}
          aria-pressed={props.lens === "personal"}
          onClick={() => props.setLens("personal")}
        >
          Personal
        </button>
        <button
          role="tab"
          data-lane="work"
          aria-selected={props.lens === "work"}
          aria-pressed={props.lens === "work"}
          onClick={() => props.setLens("work")}
        >
          Work
        </button>
      </div>

      <div className="floater" style={{ position: "static", boxShadow: "none" }}>
        <button onClick={props.onBack} disabled={!props.canBack} aria-label="Back">
          ←
        </button>
        <button onClick={props.onForward} disabled={!props.canForward} aria-label="Forward">
          →
        </button>
      </div>

      <button
        className="iconbtn wide"
        onClick={() => props.setInternal(!props.internal)}
        aria-pressed={props.internal}
        title="Show internal-only proposal nodes (not public content)"
      >
        {props.internal ? "Internal on" : "Internal"}
      </button>

      <button className="iconbtn wide" onClick={() => props.onContact()}>
        Contact
      </button>
    </header>
  );
}

/* ── floating zoom controls ───────────────────────────────────────────── */

export function Floaters(props: {
  onZoom: (factor: number) => void;
  onFit: () => void;
  onHome: () => void;
  onUp: () => void;
  canUp: boolean;
  zoomLabel: string;
}) {
  return (
    <div className="floaters">
      <div className="floater">
        <button onClick={() => props.onZoom(1 / 1.35)} aria-label="Zoom out">
          −
        </button>
        <span className="lbl">{props.zoomLabel}</span>
        <button onClick={() => props.onZoom(1.35)} aria-label="Zoom in">
          +
        </button>
      </div>
      <div className="floater">
        <button onClick={props.onUp} disabled={!props.canUp} title="Up one level">
          ↑ Up
        </button>
        <button onClick={props.onFit} title="Fit the whole board">
          ⤢ Fit
        </button>
        <button onClick={props.onHome} title="Back to the start">
          ◎ Home
        </button>
      </div>
    </div>
  );
}

/* ── legend + minimap ─────────────────────────────────────────────────── */

export function Legend() {
  return (
    <div className="legend">
      <div className="lanes">
        <span>
          <i style={{ background: "var(--explore)" }} />
          Personal
        </span>
        <span>
          <i style={{ background: "var(--made)" }} />
          Work + Writing
        </span>
      </div>
    </div>
  );
}

const MM_W = 176;
const MM_H = 116;

export function Minimap({
  layout,
  view,
  viewport,
  onJump,
}: {
  layout: Layout;
  view: View;
  viewport: { w: number; h: number };
  onJump: (wx: number, wy: number) => void;
}) {
  const { bounds } = layout;
  const bw = Math.max(1, bounds.maxX - bounds.minX);
  const bh = Math.max(1, bounds.maxY - bounds.minY);
  const pad = 4;
  const s = Math.min((MM_W - pad * 2) / bw, (MM_H - pad * 2) / bh);
  const ox = pad + (MM_W - pad * 2 - bw * s) / 2 - bounds.minX * s;
  const oy = pad + (MM_H - pad * 2 - bh * s) / 2 - bounds.minY * s;

  const worldLeft = -view.x / view.k;
  const worldTop = -view.y / view.k;
  const worldW = viewport.w / view.k;
  const worldH = viewport.h / view.k;

  return (
    <div className="minimap" aria-label="Minimap">
      <svg
        width={MM_W}
        height={MM_H}
        onClick={(e) => {
          const r = (e.target as SVGElement).ownerSVGElement?.getBoundingClientRect() ??
            (e.currentTarget as SVGSVGElement).getBoundingClientRect();
          const px = e.clientX - r.left;
          const py = e.clientY - r.top;
          onJump((px - ox) / s, (py - oy) / s);
        }}
      >
        {[...layout.boxes.values()].map((b) => (
          <rect
            key={b.id}
            className="mm-box"
            x={ox + (b.x - b.w / 2) * s}
            y={oy + (b.y - b.h / 2) * s}
            width={Math.max(1.5, b.w * s)}
            height={Math.max(1.2, b.h * s)}
            rx={1}
          />
        ))}
        <rect
          className="mm-view"
          x={ox + worldLeft * s}
          y={oy + worldTop * s}
          width={Math.max(4, worldW * s)}
          height={Math.max(4, worldH * s)}
        />
      </svg>
    </div>
  );
}
