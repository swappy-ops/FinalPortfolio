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
import { boardNodeIdFor, entity } from "./model/registry";
import { getSelection, onShellNavigate, setSelection, stripBase, useTimelineYear, type Mode } from "./model/store";

function modeFromPath(pathname: string): Mode {
  const p = stripBase(pathname).replace(/\/+$/, "") || "/";
  /* "/" is the Editorial home (the default entry point); "/portfolio" is its alias. */
  if (p === "/universe") return "universe";
  if (p === "/map" || p === "/board") return "map";
  if (p === "/rpg" || p.startsWith("/rpg/")) return "rpg";
  return "editorial";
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

  useEffect(() => {
    document.body.dataset.mode = mode;
    /* Editorial and RPG set their own per-page titles; only the two modes
       without a title owner are titled here (setting it unconditionally
       clobbered the page titles the child modes had just written). */
    if (mode === "universe") document.title = "Swapnil S. Karki — THE UNIVERSE";
    if (mode === "map") document.title = "Map — Swapnil S. Karki";
  }, [mode]);

  /* Editorial always shows the URL's own page — never a remembered
     selection. Cross-mode entity landings arrive via the bridge
     (src/model/bridge.ts) navigating straight to editorialRoute, and "/"
     plus its "/portfolio" alias must show the home. While mounted, the
     editorial Router also syncs to shell navigation (src/site/router.tsx),
     so same-mode rail taps (e.g. Editorial from a deep page) land on the
     home view too. */
  const editorialPath = stripBase(path);

  const handleMapSelection = useCallback((id: string | null) => {
    setSelection(id);
  }, []);

  /* consume-on-mount ids: each mode reads the selection once at mount */
  const sel = getSelection();
  const mapInitial = mode === "map" && sel ? (boardNodeIdFor(sel) ?? null) : null;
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

      {mode === "editorial" && (
        <div className="mode-root" key="editorial">
          <SiteApp initialPath={editorialPath} />
        </div>
      )}

      <ModeSelector mode={mode} />
    </>
  );
}
