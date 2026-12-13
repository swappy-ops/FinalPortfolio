/* THE SHELL — one SPA, four perspectives.

   Individual → Human experience → Interconnected universe → Underlying
   information. The mode is derived from the URL; the selected entity and
   the timeline year live in shared stores (src/model/store.ts), so
   switching perspective preserves context. Each mode mounts fresh on
   entry and consumes the selection once (consume-on-mount), then reports
   its own selections back up. */

import { useCallback, useEffect, useMemo, useState } from "react";
import App from "./App";
import RpgApp from "./rpg/RpgApp";
import SiteApp from "./site/SiteApp";
import { UniverseApp } from "./universe/UniverseApp";
import { ModeSelector } from "./mode/ModeSelector";
import { boardNodeIdFor, entity } from "./model/registry";
import { getSelection, onShellNavigate, setSelection, stripBase, useSelection, useTimelineYear, type Mode } from "./model/store";

function modeFromPath(pathname: string): Mode {
  const p = stripBase(pathname).replace(/\/+$/, "") || "/";
  /* "/" is the Editorial home (the default entry point); "/portfolio" is its alias. */
  if (p === "/universe") return "universe";
  if (p === "/map" || p === "/board") return "map";
  if (p === "/rpg" || p.startsWith("/rpg/")) return "rpg";
  return "editorial";
}

/** Mode roots of the OTHER modes — a remembered selection may redirect when
    Editorial is entered through one of these. "/" and "/portfolio" are
    deliberately excluded: a fresh visit to the home must show the home,
    not jump to whatever entity was last selected in another mode. */
const MODE_ROOTS = new Set(["/universe", "/map", "/board", "/rpg"]);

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
  const selection = useSelection();
  const timelineYear = useTimelineYear();

  useEffect(() => {
    document.body.dataset.mode = mode;
    /* Editorial and RPG set their own per-page titles; only the two modes
       without a title owner are titled here (setting it unconditionally
       clobbered the page titles the child modes had just written). */
    if (mode === "universe") document.title = "Swapnil S. Karki — THE UNIVERSE";
    if (mode === "map") document.title = "Map — Swapnil S. Karki";
  }, [mode]);

  /* Editorial shows the URL's own page. The redirect below only fires at
     other modes' roots ("/universe", "/map", …) — paths that mount their
     own modes, so in practice cross-mode entity landings arrive via the
     bridge (src/model/bridge.ts) navigating straight to editorialRoute.
     "/" and "/portfolio" are deliberately NOT redirect roots: a fresh
     visit, a reload, or tapping Editorial in the mode selector must show
     the home, never jump to a remembered selection. Deep editorial URLs
     always win over any selection. */
  const editorialPath = useMemo(() => {
    const p = stripBase(path).replace(/\/+$/, "") || "/";
    const e = entity(selection);
    if (MODE_ROOTS.has(p) && e?.editorialRoute) return e.editorialRoute;
    return stripBase(path);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path]);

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
        <div className="mode-root" key="rpg">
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
