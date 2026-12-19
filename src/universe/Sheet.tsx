/* Entity windows — the Universe's focused panels. A workspace, not a
   page: any number of windows can be open, each draggable, each
   showing one object of the archive with its facts, artefacts,
   relationships and cross-mode chips. Opening a related object adds a
   window instead of replacing context. */

import React, { useRef } from "react";
import { entity, entityCrossLinks } from "../model/registry";
import { openEntityIn } from "../model/bridge";
import { ModeChips } from "../mode/ModeSelector";

export interface WinState {
  id: string;
  x: number;
  y: number;
  z: number;
}

const KIND_ORDER: Record<string, string> = {
  core: "THE CENTRE",
  galaxy: "GALAXY",
  star: "STAR",
  system: "SOLAR SYSTEM",
  planet: "PLANET",
  moon: "BUILD · MOON",
  piece: "DAYBOOK PIECE",
  beacon: "BEACON · GET MADE",
};

export function EntityWindow(props: {
  entityId: string;
  win: WinState;
  isTop: boolean;
  onMove: (id: string, x: number, y: number) => void;
  onFocusWin: (id: string) => void;
  onClose: (id: string) => void;
  onOpen: (id: string) => void;
  onZoom: (id: string) => void;
}) {
  const { entityId, win, isTop } = props;
  const e = entity(entityId);
  const drag = useRef<{ px: number; py: number; wx: number; wy: number } | null>(null);

  if (!e) return null;

  const onPointerDown = (ev: React.PointerEvent) => {
    if ((ev.target as HTMLElement).closest("button, a")) return;
    (ev.currentTarget as HTMLElement).setPointerCapture(ev.pointerId);
    drag.current = { px: ev.clientX, py: ev.clientY, wx: win.x, wy: win.y };
  };
  const onPointerMove = (ev: React.PointerEvent) => {
    if (!drag.current) return;
    const nx = drag.current.wx + (ev.clientX - drag.current.px);
    const ny = drag.current.wy + (ev.clientY - drag.current.py);
    props.onMove(
      entityId,
      Math.min(Math.max(8, nx), window.innerWidth - 120),
      Math.min(Math.max(8, ny), window.innerHeight - 120),
    );
  };
  const onPointerUp = () => {
    drag.current = null;
  };

  const inside = e.childIds
    .filter((id) => id !== e.id)
    .slice(0, 14)
    .map((id) => entity(id))
    .filter((c): c is NonNullable<typeof c> => Boolean(c));
  const related = entityCrossLinks(e.id).slice(0, 10);

  return (
    <section
      className={`uwin${isTop ? " uwin--top" : ""}`}
      style={{ left: win.x, top: win.y, zIndex: 100 + win.z }}
      onPointerDown={() => props.onFocusWin(entityId)}
      aria-label={`${e.typeLabel}: ${e.name}`}
    >
      <header className="uwin__head" onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerCancel={onPointerUp}>
        <span className="uwin__kind">{KIND_ORDER[e.kind] ?? e.kind}</span>
        <h2 className="uwin__title">{e.name}</h2>
        <button className="uwin__close" onClick={() => props.onClose(entityId)} aria-label={`Close ${e.name}`}>
          ×
        </button>
      </header>

      <div className="uwin__body">
        {e.badge && <span className="uwin__badge">{e.badge}</span>}
        <p className="uwin__blurb">{e.blurb}</p>
        {e.period && <p className="uwin__period">{e.period}</p>}
        {e.summary && (
          <div className="uwin__summary">
            {e.summary.map((s, i) => (
              <p key={i}>{s}</p>
            ))}
          </div>
        )}
        {e.facts && e.facts.length > 0 && (
          <dl className="uwin__facts">
            {e.facts.map((f, i) => (
              <div key={i} className="uwin__fact">
                <dt>{f.label}</dt>
                <dd>{f.value}</dd>
              </div>
            ))}
          </dl>
        )}
        {e.links && e.links.length > 0 && (
          <div className="uwin__links">
            {e.links.map((l, i) => (
              <a key={i} href={l.url} target="_blank" rel="noreferrer noopener">
                {l.label} ↗
              </a>
            ))}
          </div>
        )}

        {(inside.length > 0 || e.kind === "star") && (
          <div className="uwin__group">
            <span className="uwin__grouplabel">
              {e.kind === "galaxy" || e.kind === "system" ? "INSIDE" : "CONTAINS"}
            </span>
            <div className="uwin__chips">
              {e.kind === "star" && inside.length === 0 && (
                <span className="uwin__chipnote">See the pieces of the Daybook in Work.</span>
              )}
              {inside.map((c) => (
                <button key={c.id} className="uwin__chip" onClick={() => props.onOpen(c.id)} title={c.blurb}>
                  {c.name}
                </button>
              ))}
            </div>
          </div>
        )}

        {related.length > 0 && (
          <div className="uwin__group">
            <span className="uwin__grouplabel">RELATED</span>
            <div className="uwin__chips">
              {related.map((r) => {
                const re = entity(r.id);
                if (!re) return null;
                return (
                  <button key={r.id} className="uwin__chip uwin__chip--rel" onClick={() => props.onOpen(r.id)} title={r.label ?? re.blurb}>
                    {r.label ? `${re.name} — ${r.label}` : re.name}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div className="uwin__actions">
          {e.editorialRoute && (
            <button className="uwin__case" onClick={() => openEntityIn("biodata", entityId)}>
              Read the full case study in Work →
            </button>
          )}
          <button className="uwin__zoom" onClick={() => props.onZoom(entityId)}>
            ⤢ ZOOM HERE
          </button>
        </div>

        <ModeChips entityId={e.id} current="universe" />
      </div>
    </section>
  );
}
