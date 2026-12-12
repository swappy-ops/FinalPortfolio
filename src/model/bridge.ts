/* Cross-mode bridge — the only way any mode opens an entity elsewhere.
   Selection is written first, then the shell navigates; the destination
   mode consumes the selection at mount (or live, if already mounted). */

import { entity } from "./registry";
import { MODE_ROUTES, setSelection, shellNavigate, type Mode } from "./store";

export function openEntityIn(mode: Mode, entityId: string | null): void {
  setSelection(entityId);
  /* editorial lands directly on the object's own page */
  const e = entity(entityId);
  const path = mode === "editorial" && e?.editorialRoute ? e.editorialRoute : MODE_ROUTES[mode];
  shellNavigate(path);
}
