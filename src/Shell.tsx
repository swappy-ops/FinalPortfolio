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
  if (p === "/" || p === "/universe") return "universe";
  if (p === "/map" || p === "/board") return "map";
  if (p === "/rpg" || p.startsWith("/rpg/")) return "rpg";
  return "editorial";
}

/** Paths that mean "just entered this mode" — a selection may redirect. */
const MODE_ROOTS = new Set(["/", "/universe", "/map", "/board", "/rpg"]);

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
    document.title = "Swapnil S. Karki — THE UNIVERSE";
  }, [mode]);

  /* Editorial consumes the selection's own page when it mounts at a mode
     root (reload on /portfolio with a live selection, or arrival from
     another mode). Deep editorial URLs always win. */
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
