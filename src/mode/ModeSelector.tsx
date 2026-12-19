/* The persistent mode selector — the one piece of chrome shared by every
   mode. One sticky bottom-right pill at every viewport width, with
   visible labels. A dot marks modes where the currently selected entity
   can also be inspected, so context is never lost when switching views. */

import * as React from "react";
import { Fragment } from "react";
import { MODE_ROUTES, shellNavigate, useSelection, type Mode } from "../model/store";
import { boardNodeIdFor, entity } from "../model/registry";
import { openEntityIn } from "../model/bridge";
import { hasRpgItem } from "../rpg/rpg-data";

export const MODE_META: { id: Mode; label: string; hint: string }[] = [
  { id: "universe", label: "Universe", hint: "Interconnected systems" },
  { id: "biodata", label: "Work", hint: "Case studies and process" },
  { id: "rpg", label: "RPG", hint: "A constructed identity" },
  { id: "map", label: "Map", hint: "The underlying information" },
  { id: "notes", label: "Terminal", hint: "Field notes from the terminal" },
];

export function ModeSelector({ mode }: { mode: Mode }) {
  const selection = useSelection();
  const sel = entity(selection);

  const visibleIn = (m: Mode): boolean => {
    if (!sel) return false;
    if (m === "universe") return true;
    if (m === "map") return Boolean(boardNodeIdFor(sel.id));
    if (m === "rpg") return Boolean(sel.rpgItemId);
    /* The field notes are not a perspective on the selection. */
    if (m === "notes") return false;
    return Boolean(sel.editorialRoute);
  };

  const go = (m: Mode) => {
    shellNavigate(MODE_ROUTES[m]);
  };

  const [hidden, setHidden] = React.useState(false);

  const idleTimerRef = React.useRef<number | null>(null);
  const hoveringRef = React.useRef<boolean>(false);
  const focusedRef = React.useRef<boolean>(false);

  // Last known pointer position. The pill can fade in underneath a pointer
  // that never moved, in which case pointerenter never fires — so the idle
  // timer has to check the position itself rather than trust hoveringRef.
  const pointerRef = React.useRef<{ x: number; y: number } | null>(null);

  const pillRef = React.useRef<HTMLDivElement>(null);
  const buttonRef = React.useRef<HTMLButtonElement>(null);

  const pointerInsidePill = () => {
    const p = pointerRef.current;
    const pill = pillRef.current;
    if (!p || !pill) return false;
    const r = pill.getBoundingClientRect();
    return p.x >= r.left && p.x <= r.right && p.y >= r.top && p.y <= r.bottom;
  };

  // Hide pill after 2.5s of genuine idle (no interaction, pointer not over, focus not inside)
  const onIdle = () => {
    if (hoveringRef.current || focusedRef.current) return;
    // Pointer resting on the pill without ever entering it: keep it up and
    // re-arm, so it only hides once the pointer has actually moved away.
    if (pointerInsidePill()) {
      startIdleTimer();
      return;
    }
    setHidden(true);
  };

  // Start the idle timer (2.5s)
  const startIdleTimer = () => {
    if (idleTimerRef.current) {
      clearTimeout(idleTimerRef.current);
    }
    idleTimerRef.current = setTimeout(onIdle, 2500);
  };

  // Stop the idle timer
  const stopIdleTimer = () => {
    if (idleTimerRef.current) {
      clearTimeout(idleTimerRef.current);
      idleTimerRef.current = null;
    }
  };

  React.useEffect(() => {
    // Start the idle timer on mount
    startIdleTimer();

    const nav = pillRef.current;
    if (!nav) return;

    // Show pill and reset state on pointerenter
    const onEnter = () => {
      stopIdleTimer();
      hoveringRef.current = true;
      focusedRef.current = false;
      setHidden(false);
    };

    // Show pill and reset state on focusin (keyboard tab)
    const onFocusIn = () => {
      stopIdleTimer();
      hoveringRef.current = false;
      focusedRef.current = true;
      setHidden(false);
    };

    // Interaction events on window that show the pill and restart the idle timer
    const onShow = () => {
      stopIdleTimer();
      setHidden(false);
      startIdleTimer();
    };

    const showEvents = ["pointermove", "pointerdown", "keydown", "touchstart"];
    for (const evt of showEvents) {
      window.addEventListener(evt, onShow);
    }

    // Track where the pointer is, so the idle timer can tell whether the pill
    // is sitting under a stationary cursor.
    const onPointerMove = (e: PointerEvent) => {
      pointerRef.current = { x: e.clientX, y: e.clientY };
    };
    window.addEventListener("pointermove", onPointerMove);

    // Hover/focus keep it visible
    nav.addEventListener("pointerenter", onEnter);
    nav.addEventListener("focusin", onFocusIn);

    // When pointer leaves, mark not hovering and start the idle timer
    nav.addEventListener("pointerleave", () => {
      hoveringRef.current = false;
      startIdleTimer();
    });

    // When focus leaves, mark not focused and start the idle timer
    nav.addEventListener("focusout", () => {
      focusedRef.current = false;
      startIdleTimer();
    });

    return () => {
      for (const evt of showEvents) {
        window.removeEventListener(evt, onShow);
      }
      window.removeEventListener("pointermove", onPointerMove);
      nav.removeEventListener("pointerenter", onEnter);
      nav.removeEventListener("focusin", onFocusIn);
      nav.removeEventListener("pointerleave", () => {
        hoveringRef.current = false;
        startIdleTimer();
      });
      nav.removeEventListener("focusout", () => {
        focusedRef.current = false;
        startIdleTimer();
      });
      if (idleTimerRef.current) {
        clearTimeout(idleTimerRef.current);
        idleTimerRef.current = null;
      }
    };
  }, []); // Empty deps — runs once on mount

  // Show pill when button receives focus (for keyboard navigation)
  React.useEffect(() => {
    const button = buttonRef.current;
    if (!button) return;

    const onFocus = () => {
      stopIdleTimer();
      focusedRef.current = true;
      setHidden(false);
    };

    const onBlur = () => {
      // The pointerleave/focusout on the nav handles the idle timer
    };

    button.addEventListener("focus", onFocus);
    button.addEventListener("blur", onBlur);

    return () => {
      button.removeEventListener("focus", onFocus);
      button.removeEventListener("blur", onBlur);
    };
  }, []);

  return (
    <nav
      className={`mode-pill${hidden ? " is-hidden" : ""}`}
      aria-label="Views of this portfolio"
      ref={pillRef}
    >
      {MODE_META.map((m, i) => (
        <Fragment key={m.id}>
          <button
            ref={buttonRef}
            key={m.id}
            className={`mode-pill__btn${m.id === mode ? " is-current" : ""}`}
            onClick={() => go(m.id)}
            aria-current={m.id === mode ? "true" : undefined}
            title={`${m.label} — ${m.hint}`}
          >
            <span className="mode-pill__label">{m.label}</span>
            {m.id !== mode && visibleIn(m.id) && (
              <span className="mode-pill__dot" aria-label="Selection also viewable here" />
            )}
          </button>
          {i < MODE_META.length - 1 && (
            <span className="mode-pill__sep" aria-hidden="true">·</span>
          )}
        </Fragment>
      ))}
      <span className="mode-pill__sep mode-pill__sep--help" aria-hidden="true">·</span>
      <a
        className="mode-pill__btn mode-pill__help"
        href="https://swappy-ops.github.io/portfolio-helpdesk/"
        target="_blank"
        rel="noopener noreferrer"
        title="What is this? A guide to the five perspectives (opens in a new tab)"
      >
        <span className="mode-pill__help-mark" aria-hidden="true">?</span>
        <span className="mode-pill__help-label">Confused?</span>
      </a>
    </nav>
  );
}

/* "View in…" chips for panels/sheets inside any mode. */
export function ModeChips({ entityId, current }: { entityId: string | null; current: Mode }) {
  const e = entity(entityId);
  if (!e) return null;
  const chips = MODE_META.filter((m) => m.id !== current && m.id !== "notes").map((m) => ({
    ...m,
    disabled:
      (m.id === "map" && !boardNodeIdFor(e.id)) ||
      (m.id === "rpg" && !e.rpgItemId) ||
      (m.id === "biodata" && !e.editorialRoute),
  }));
  const usable = chips.filter(
    (c) => !c.disabled && (c.id !== "rpg" || hasRpgItem(e.rpgItemId ?? "")),
  );
  if (!usable.length) return null;
  return (
    <div className="mc-row" role="group" aria-label="View this in another perspective">
      <span className="mc-row__label">VIEW IN</span>
      {usable.map((c) => (
        <button key={c.id} className="mc-chip" onClick={() => openEntityIn(c.id, e.id)} title={c.hint}>
          {c.label}
        </button>
      ))}
    </div>
  );
}