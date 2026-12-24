/* Global cross-mode stores.
   One selected portfolio entity + one timeline year, shared by Biodata,
   RPG and Universe. Selection survives full page loads via
   sessionStorage, so plain <a href> navigation between old routes keeps
   context too. */

import { useSyncExternalStore } from "react";

export type Mode = "universe" | "rpg" | "biodata" | "notes";

export const MODE_ROUTES: Record<Exclude<Mode, never>, string> = {
  universe: "/",
  rpg: "/rpg",
  /* The mode the pill calls "Work" lands on /about, the same page the
     Universe → About handover opens, so the cinematic first pass and a
     manual pill tap end in the same place (the internal mode id stays
     "biodata"). The case-study index at /work stays reachable from the
     About page and the site's own nav. The editorial front page lives
     at "/portfolio"; "/biodata" remains a legacy alias for it. */
  biodata: "/about",
  /* Field notes: the single-file blog embedded full viewport. */
  notes: "/notes",
};

/* ── selected entity ───────────────────────────────────────────────────── */

const SELECTION_KEY = "universe-selection";

let selectedEntityId: string | null = (() => {
  try {
    return sessionStorage.getItem(SELECTION_KEY);
  } catch {
    return null;
  }
})();

const selectionListeners = new Set<() => void>();

export function getSelection(): string | null {
  return selectedEntityId;
}

export function setSelection(id: string | null): void {
  if (id === selectedEntityId) return;
  selectedEntityId = id;
  try {
    if (id) sessionStorage.setItem(SELECTION_KEY, id);
    else sessionStorage.removeItem(SELECTION_KEY);
  } catch {
    /* private mode — in-memory only */
  }
  selectionListeners.forEach((l) => l());
}

export function useSelection(): string | null {
  return useSyncExternalStore(
    (l) => {
      selectionListeners.add(l);
      return () => {
        selectionListeners.delete(l);
      };
    },
    getSelection,
    getSelection,
  );
}

/* ── timeline year ─────────────────────────────────────────────────────── */

export const TIMELINE_MIN = 2020;
export const TIMELINE_MAX = 2027; // "now" — everything recorded so far is visible
export const TIMELINE_KEY = "universe-timeline-year";

function clampYear(y: number): number {
  return Math.min(TIMELINE_MAX, Math.max(TIMELINE_MIN, Math.round(y)));
}

let timelineYear: number = (() => {
  try {
    const raw = sessionStorage.getItem(TIMELINE_KEY);
    if (raw) return clampYear(Number(raw));
  } catch {
    /* ignore */
  }
  // Derive default from the system date; a fresh session opens on the
  // current year rather than the hardcoded cap. sessionStorage from an
  // earlier visit still takes precedence when present.
  const now = new Date().getFullYear();
  return clampYear(now);
})();

const timelineListeners = new Set<() => void>();

export function getTimelineYear(): number {
  return timelineYear;
}

export function setTimelineYear(y: number): void {
  const next = clampYear(y);
  if (next === timelineYear) return;
  timelineYear = next;
  try {
    sessionStorage.setItem(TIMELINE_KEY, String(next));
  } catch {
    /* ignore */
  }
  timelineListeners.forEach((l) => l());
}

export function useTimelineYear(): number {
  return useSyncExternalStore(
    (l) => {
      timelineListeners.add(l);
      return () => {
        timelineListeners.delete(l);
      };
    },
    getTimelineYear,
    getTimelineYear,
  );
}

/* ── shell navigation (all four modes live in one SPA) ─────────────────── */

const NAVIGATE_EVENT = "universe:navigate";

/** Deployment subpath ("" locally, "/FinalPortfolio" on GitHub Pages). */
export const BASE_PATH = (import.meta.env.BASE_URL ?? "/").replace(/\/+$/, "");

export function withBase(path: string): string {
  return `${BASE_PATH}${path.startsWith("/") ? path : `/${path}`}`;
}

export function stripBase(pathname: string): string {
  if (BASE_PATH && (pathname === BASE_PATH || pathname.startsWith(`${BASE_PATH}/`))) {
    return pathname.slice(BASE_PATH.length) || "/";
  }
  return pathname;
}

export function shellNavigate(path: string, replace = false): void {
  const clean = path.replace(/\/+$/, "") || "/";
  const url = withBase(clean);
  if (url === window.location.pathname) return;
  if (replace) window.history.replaceState({}, "", url);
  else window.history.pushState({}, "", url);
  window.dispatchEvent(new Event(NAVIGATE_EVENT));
}

export function onShellNavigate(cb: () => void): () => void {
  const handler = () => cb();
  window.addEventListener("popstate", handler);
  window.addEventListener(NAVIGATE_EVENT, handler);
  return () => {
    window.removeEventListener("popstate", handler);
    window.removeEventListener(NAVIGATE_EVENT, handler);
  };
}

/* ── datamosh mode transitions ──
   The shell registers a veil navigator so every mode change tears the
   datamosh over the outgoing view before the incoming one mounts. Callers
   use modeNavigate; without a shell (or before it mounts) the navigate
   runs directly. */
let veilNavigator: ((path: string) => void) | null = null;

export function setVeilNavigator(fn: ((path: string) => void) | null): void {
  veilNavigator = fn;
}

export function modeNavigate(path: string): void {
  if (veilNavigator) veilNavigator(path);
  else shellNavigate(path);
}
