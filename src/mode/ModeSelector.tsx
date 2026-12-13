/* The persistent mode selector — the one piece of chrome shared by all
   four modes. Vertical rail on desktop, expanding FAB on mobile.
   A dot marks modes where the currently selected entity can also be
   inspected, so context is never lost when switching perspectives. */

import { useState } from "react";
import { MODE_ROUTES, shellNavigate, useSelection, type Mode } from "../model/store";
import { boardNodeIdFor, entity } from "../model/registry";
import { openEntityIn } from "../model/bridge";
import { hasRpgItem } from "../rpg/rpg-data";

export const MODE_META: { id: Mode; label: string; glyph: string; hint: string }[] = [
  { id: "universe", label: "Universe", glyph: "✦", hint: "Interconnected systems" },
  { id: "map", label: "Map", glyph: "▦", hint: "The underlying information" },
  { id: "rpg", label: "RPG", glyph: "★", hint: "A constructed identity" },
  { id: "editorial", label: "Editorial", glyph: "Aa", hint: "Start here — the human story" },
];

export function ModeSelector({ mode }: { mode: Mode }) {
  const selection = useSelection();
  const [open, setOpen] = useState(false);
  const sel = entity(selection);

  const visibleIn = (m: Mode): boolean => {
    if (!sel) return false;
    if (m === "universe") return true;
    if (m === "map") return Boolean(boardNodeIdFor(sel.id));
    if (m === "rpg") return Boolean(sel.rpgItemId);
    return Boolean(sel.editorialRoute);
  };

  const go = (m: Mode) => {
    setOpen(false);
    shellNavigate(MODE_ROUTES[m]);
  };

  return (
    <>
      <nav className="mode-rail" aria-label="Views of the same archive">
        <span className="mode-rail__views mono" aria-hidden="true">VIEWS</span>
        <span className="mode-rail__cap" aria-hidden="true" />
        {MODE_META.map((m) => (
          <button
            key={m.id}
            className={`mode-rail__btn${m.id === mode ? " is-current" : ""}`}
            onClick={() => go(m.id)}
            aria-current={m.id === mode ? "true" : undefined}
            title={`${m.label} — ${m.hint}`}
          >
            <span className="mode-rail__glyph" aria-hidden="true">
              {m.glyph}
            </span>
            <span className="mode-rail__label">{m.label}</span>
            {m.id !== mode && visibleIn(m.id) && <span className="mode-rail__dot" aria-label="Selection also viewable here" />}
          </button>
        ))}
        <span className="mode-rail__cap mode-rail__cap--end" aria-hidden="true" />
      </nav>

      <div className={`mode-fab${open ? " is-open" : ""}`}>
        <button
          className="mode-fab__btn"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          aria-label={`Perspective: ${MODE_META.find((m) => m.id === mode)?.label}. Switch perspective.`}
        >
          {MODE_META.find((m) => m.id === mode)?.glyph ?? "✦"}
        </button>
        {open && (
          <div className="mode-fab__menu" role="menu">
            {MODE_META.map((m) => (
              <button
                key={m.id}
                role="menuitem"
                aria-current={m.id === mode ? "true" : undefined}
                className={`mode-fab__item${m.id === mode ? " is-current" : ""}`}
                onClick={() => go(m.id)}
              >
                <span className="mode-fab__glyph" aria-hidden="true">
                  {m.glyph}
                </span>
                <span>
                  <span className="mode-fab__label">{m.label}</span>
                  <span className="mode-fab__hint">{m.hint}</span>
                </span>
                {m.id !== mode && visibleIn(m.id) && <span className="mode-rail__dot" />}
              </button>
            ))}
          </div>
        )}
      </div>
    </>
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
      (m.id === "editorial" && !e.editorialRoute),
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
