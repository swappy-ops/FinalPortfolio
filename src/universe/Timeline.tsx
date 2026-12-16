/* The shared timeline — one slider that drives the visible historical
   state of the Universe (and dims the Map's records). Vertical on
   desktop, horizontal on mobile. Ticks are evenly spaced across the
   track's range; milestones dim entities but do not dictate tick density. */

import React, { useCallback, useRef } from "react";
import { TIMELINE_MAX, TIMELINE_MIN, setTimelineYear, useTimelineYear } from "../model/store";
import { TIMELINE_MILESTONES } from "../model/registry";

export function Timeline() {
  // Evenly spaced tick years: every second year from MIN to MAX-1 for legibility
  // at 1440px (44px track). Chosen over "every year" which would crowd 8 labels
  // into ~44px (~5.5px per label — illegible at normal reading distance).
  const TICK_STEP = 2; // every second year
  const YEARS: number[] = [];
  for (let y = TIMELINE_MIN; y < TIMELINE_MAX; y += TICK_STEP) {
    YEARS.push(y);
  }

  const year = useTimelineYear();
  const trackRef = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);

  const apply = useCallback((clientX: number, clientY: number) => {
    const el = trackRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const vertical = r.height >= r.width;
    const frac = vertical
      ? 1 - (clientY - r.top) / r.height
      : (clientX - r.left) / r.width;
    const v = TIMELINE_MIN + Math.min(1, Math.max(0, frac)) * (TIMELINE_MAX - TIMELINE_MIN);
    setTimelineYear(Math.round(v));
  }, []);

  const nearestMilestone = useCallback(() => {
    const past = TIMELINE_MILESTONES.filter((m) => m.year <= year);
    return past.length ? past[past.length - 1] : TIMELINE_MILESTONES[0];
  }, [year]);

  const pct = ((year - TIMELINE_MIN) / (TIMELINE_MAX - TIMELINE_MIN)) * 100;
  const ms = nearestMilestone();

  return (
    <div className="u-timeline" role="group" aria-label="Timeline — drag to move through the record">
      <div className="u-timeline__head">
        <span className="u-timeline__year">{year}</span>
        <span className="u-timeline__ms" title={ms?.label}>{ms?.label.split(" — ")[0] ?? ""}</span>
      </div>
      <div
        ref={trackRef}
        className="u-timeline__track"
        onPointerDown={(e) => {
          /* the native range keeps keyboard control but never receives the
             pointer — the track itself routes every click and drag */
          e.preventDefault();
          dragging.current = true;
          e.currentTarget.setPointerCapture(e.pointerId);
          apply(e.clientX, e.clientY);
        }}
        onPointerMove={(e) => {
          if (dragging.current) apply(e.clientX, e.clientY);
        }}
        onPointerUp={() => {
          dragging.current = false;
        }}
        onPointerCancel={() => {
          dragging.current = false;
        }}
      >
        <div className="u-timeline__rail" />
        <div className="u-timeline__fill" style={{ "--p": `${pct}%` } as React.CSSProperties} />
        <div className="u-timeline__thumb" style={{ "--p": `${pct}%` } as React.CSSProperties} />
        {YEARS.map((y) => {
          const p = ((y - TIMELINE_MIN) / (TIMELINE_MAX - TIMELINE_MIN)) * 100;
          return (
            <span
              key={y}
              className={`u-timeline__tick${y <= year ? " is-past" : ""}`}
              style={{ "--p": `${p}%` } as React.CSSProperties}
              aria-hidden="true"
            >
              <i />
              <b>{String(y).slice(2)}</b>
            </span>
          );
        })}
        <input
          className="u-timeline__native"
          type="range"
          min={TIMELINE_MIN}
          max={TIMELINE_MAX}
          step={1}
          value={year}
          onChange={(e) => setTimelineYear(Number(e.target.value))}
          aria-label={`Timeline year: ${year}. ${ms?.label ?? ""}`}
          aria-valuetext={`${year}, ${ms?.label ?? ""}`}
        />
        {/* NOW marks the far end of the range: top of the vertical track
            (desktop), right end of the horizontal track (mobile). */}
        <span className="u-timeline__cap">NOW</span>
      </div>
    </div>
  );
}
