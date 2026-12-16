/* The persistent mode selector — the one piece of chrome shared by all
   four modes. One sticky bottom-right pill at every viewport width, with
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
  { id: "biodata", label: "Biodata", hint: "The human story" },
  { id: "rpg", label: "RPG", hint: "A constructed identity" },
  { id: "map", label: "Map", hint: "The underlying information" },
];

export function ModeSelector({ mode }: { mode: Mode }) {
  const selection = useSelection();
  const sel = entity(selection);

  const visibleIn = (m: Mode): boolean => {
    if (!sel) return false;
    if (m === "universe") return true;
    if (m === "map") return Boolean(boardNodeIdFor(sel.id));
    if (m === "rpg") return Boolean(sel.rpgItemId);
    return Boolean(sel.editorialRoute);
  };

  const go = (m: Mode) => {
    setModeSwitchInFlight(true);
    shellNavigate(MODE_ROUTES[m]);
    setModeSwitchInFlight(false);
  };

  const [hidden, setHidden] = React.useState(false);
  const [modeSwitchInFlight, setModeSwitchInFlight] = React.useState(false);
  const pillRef = React.useRef<HTMLDivElement>(null);
  const buttonRef = React.useRef<HTMLButtonElement>(null);

  // Hide pill after 2.5s of genuine idle (no interaction, pointer not over, focus not inside)
  React.useEffect(() => {
    const nav = pillRef.current;
    if (!nav) return;

    let idleTimer: number;

    // Named handler functions so removeEventListener can reference them
    const onShow = () => {
      setHidden(false);
      stopIdleTimer();
    };

    const onHover = () => {
      setHidden(false);
      stopIdleTimer();
    };

    const onIdle = () => {
      setHidden(true);
    };

    const startIdleTimer = () => {
      // If already hidden or a mode switch is in flight, don't restart
      if (hidden || modeSwitchInFlight) return;
      idleTimer = setTimeout(onIdle, 2500);
    };

    const stopIdleTimer = () => {
      clearTimeout(idleTimer);
    };

    // Interaction events that show the pill and reset the idle timer
    const showEvents = ["pointermove", "pointerdown", "keydown", "touchstart", "focusin"];
    for (const evt of showEvents) {
      nav.addEventListener(evt, onShow);
    }

    // Hover/focus keep it visible
    nav.addEventListener("pointerenter", onHover);
    nav.addEventListener("focusin", onHover);

    // When pointer leaves or focus leaves, start the idle timer
    nav.addEventListener("pointerleave", startIdleTimer);
    nav.addEventListener("focusout", startIdleTimer);

    return () => {
      for (const evt of showEvents) {
        nav.removeEventListener(evt, onShow);
      }
      nav.removeEventListener("pointerenter", onHover);
      nav.removeEventListener("focusin", onHover);
      nav.removeEventListener("pointerleave", startIdleTimer);
      nav.removeEventListener("focusout", startIdleTimer);
      clearTimeout(idleTimer);
    };
  }, [hidden, modeSwitchInFlight]);

// Prevent hiding while a mode switch is in flight
  // (mode switching is handled via the go function above)

  // Show pill when button receives focus (for keyboard navigation)
  React.useEffect(() => {
    const button = buttonRef.current;
    if (!button) return;

    const onFocus = () => {
      setHidden(false);
    };

    const onBlur = () => {
      // The pointerleave/focusout on the nav handles the idle timer;
      // just ensure the pill stays visible on focus for keyboard nav
      setHidden(false);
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
      aria-label="Views of the same archive"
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
    </nav>
  );
}

/* "View in…" chips for panels/sheets inside any mode. */
export function ModeChips({ entityId, current }: { entityId: string | null; current: Mode }) {
  const e = entity(entityId);
  if (!e) return null;
  const chips = MODE_META.filter((m) => m.id !== current).map((m) => ({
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