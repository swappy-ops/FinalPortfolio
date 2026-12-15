/* THE SHELL — one SPA, four perspectives.

   Individual → Human experience → Interconnected universe → Underlying
   information. The mode is derived from the URL; the selected entity and
   the timeline year live in shared stores (src/model/store.ts), so
   switching perspective preserves context. Each mode mounts fresh on
   entry and consumes the selection once (consume-on-mount), then reports
   its own selections back up. */

import { useCallback, useEffect, useState } from "react";
import App from "./App";
import RpgApp from "./rpg/RpgApp";
import SiteApp from "./site/SiteApp";
import { UniverseApp } from "./universe/UniverseApp";
import { ModeSelector } from "./mode/ModeSelector";
import { findNode } from "./data/nodes";
import { boardNodeIdFor, entity } from "./model/registry";
import { getSelection, MODE_ROUTES, onShellNavigate, setSelection, shellNavigate, stripBase, useTimelineYear, type Mode } from "./model/store";

function modeFromPath(pathname: string): Mode {
  const p = stripBase(pathname).replace(/\/+$/, "") || "/";
  /* "/" is the Universe home; "/universe" is a legacy alias.
     "/biodata" (and "/portfolio") plus every unrecognised site route
     (/work/*, /writing/*, /about, …) are Biodata. */
  if (p === "/" || p === "/universe") return "universe";
  if (p === "/map" || p === "/board") return "map";
  if (p === "/rpg" || p.startsWith("/rpg/")) return "rpg";
  return "biodata";
}

/* Selectors that mean "a panel/window is open" — while one is present the
   Universe idle transition must not whisk the user away, and the timer
   resets when one opens or closes. */
const BLOCKING_UI = '.uwin, [role="dialog"], .overlay, .u-search__panel, .u-help';

function isBlockingUiOpen(): boolean {
  return Boolean(document.querySelector(BLOCKING_UI));
}

function isTypingFocused(): boolean {
  const el = document.activeElement as HTMLElement | null;
  return Boolean(
    el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.tagName === "SELECT" || el.isContentEditable),
  );
}

/** Universe -> Biodata after 10s idle. No-op in every other mode. */
function useIdleUniverseExit(mode: Mode) {
  useEffect(() => {
    if (mode !== "universe") return;
    const IDLE_MS = 10_000;
    let timer = 0;

    const arm = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        if (isTypingFocused() || isBlockingUiOpen()) {
          arm();
          return;
        }
        shellNavigate(MODE_ROUTES.biodata);
      }, IDLE_MS);
    };

    const reset = () => arm();
    const events = ["pointerdown", "pointermove", "wheel", "keydown", "touchstart", "focusin"] as const;
    events.forEach((e) => window.addEventListener(e, reset, { passive: true }));

    /* Windows / dialogs / panels are added to and removed from the DOM —
       re-arm when one appears or disappears. */
    const observer = new MutationObserver((records) => {
      if (records.some((r) => Array.from(r.addedNodes).some((n) => n instanceof Element && n.matches(BLOCKING_UI)) ||
                       Array.from(r.removedNodes).some((n) => n instanceof Element && n.matches(BLOCKING_UI)))) {
        arm();
      }
    });
    observer.observe(document.body, { childList: true, subtree: true });

    const offNav = onShellNavigate(reset);
    arm();

    return () => {
      window.clearTimeout(timer);
      events.forEach((e) => window.removeEventListener(e, reset));
      observer.disconnect();
      offNav();
    };
  }, [mode]);
}

export default function Shell() {
  const [path, setPath] = useState(() => window.location.pathname);

  useEffect(
    () =>
      onShellNavigate(() => {
        setPath(window.location.pathname);
      }),
    [],
  );

  const mode = modeFromPath(path);
  const timelineYear = useTimelineYear();
  useIdleUniverseExit(mode);

  useEffect(() => {
    document.body.dataset.mode = mode;
    /* Biodata and RPG set their own per-page titles; only the two modes
       without a title owner are titled here (setting it unconditionally
       clobbered the page titles the child modes had just written). */
    if (mode === "universe") document.title = "Swapnil S. Karki — THE UNIVERSE";
    if (mode === "map") document.title = "Map — Swapnil S. Karki";
  }, [mode]);

  /* Biodata always shows the URL's own page — never a remembered
     selection. Cross-mode entity landings arrive via the bridge
     (src/model/bridge.ts) navigating straight to editorialRoute, and
     "/biodata" (plus the "/portfolio" alias) must show the home. While
     mounted, the Biodata Router also syncs to shell navigation
     (src/site/router.tsx), so same-mode pill taps (e.g. Biodata from a
     deep page) land on the home view too. */
  const biodataPath = stripBase(path);

  const handleMapSelection = useCallback((id: string | null) => {
    setSelection(id);
  }, []);

  /* consume-on-mount ids: each mode reads the selection once at mount */
  const sel = getSelection();
  /* Universe entities normally resolve to their board node. A board chapter
     may not have a separate Universe entity, so keep its existing node id as
     the shared selection rather than dropping it on a mode round-trip. */
  const mapInitial =
    mode === "map" && sel ? (boardNodeIdFor(sel) ?? (findNode(sel) ? sel : null)) : null;
  const rpgInitial = mode === "rpg" ? (entity(sel)?.rpgItemId ?? null) : null;

  return (
    <>
      {mode === "universe" && <UniverseApp key="universe" />}

      {mode === "map" && (
        <div className="mode-root" key="map">
          <App
            embedded
            initialSelected={mapInitial}
            onSelectionChange={handleMapSelection}
            timeYear={timelineYear}
          />
        </div>
      )}

      {mode === "rpg" && (
        <div className="mode-root mode-root--scroll" key="rpg">
          <RpgApp initialInspect={rpgInitial} />
        </div>
      )}

      {mode === "biodata" && (
        <div className="mode-root" key="biodata">
          <SiteApp initialPath={biodataPath} />
        </div>
      )}

      <ModeSelector mode={mode} />
    </>
  );
}
