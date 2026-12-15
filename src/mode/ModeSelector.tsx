/* The persistent mode selector — the one piece of chrome shared by all
   four modes. One sticky bottom-right pill at every viewport width, with
   visible labels. A dot marks modes where the currently selected entity
   can also be inspected, so context is never lost when switching views. */

import { MODE_ROUTES, shellNavigate, useSelection, type Mode } from "../model/store";
import { boardNodeIdFor, entity } from "../model/registry";
import { openEntityIn } from "../model/bridge";
import { hasRpgItem } from "../rpg/rpg-data";

export const MODE_META: { id: Mode; label: string; glyph: string; hint: string }[] = [
  { id: "universe", label: "Universe", glyph: "✦", hint: "Interconnected systems" },
  { id: "biodata", label: "Biodata", glyph: "Aa", hint: "The human story" },
  { id: "rpg", label: "RPG", glyph: "★", hint: "A constructed identity" },
  { id: "map", label: "Map", glyph: "▦", hint: "The underlying information" },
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

  const go = (m: Mode) => shellNavigate(MODE_ROUTES[m]);

  return (
    <nav className="mode-pill" aria-label="Views of the same archive">
      {MODE_META.map((m) => (
        <button
          key={m.id}
          className={`mode-pill__btn${m.id === mode ? " is-current" : ""}`}
          onClick={() => go(m.id)}
          aria-current={m.id === mode ? "true" : undefined}
          title={`${m.label} — ${m.hint}`}
        >
          <span className="mode-pill__glyph" aria-hidden="true">
            {m.glyph}
          </span>
          <span className="mode-pill__label">{m.label}</span>
          {m.id !== mode && visibleIn(m.id) && (
            <span className="mode-pill__dot" aria-label="Selection also viewable here" />
          )}
        </button>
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
          <span aria-hidden="true">{c.glyph}</span> {c.label}
        </button>
      ))}
    </div>
  );
}
