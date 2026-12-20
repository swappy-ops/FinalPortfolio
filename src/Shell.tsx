/* THE SHELL — one SPA, five perspectives.

   Individual → Human experience → Interconnected universe → Underlying
   information. The mode is derived from the URL; the selected entity and
   the timeline year live in shared stores (src/model/store.ts), so
   switching perspective preserves context. Each mode mounts fresh on
   entry and consumes the selection once (consume-on-mount), then reports
   its own selections back up. */

import { useCallback, useEffect, useRef, useState } from "react";
import App from "./App";
import RpgApp from "./rpg/RpgApp";
import SiteApp from "./site/SiteApp";
import { UniverseApp } from "./universe/UniverseApp";
import { ModeSelector } from "./mode/ModeSelector";
import { findNode } from "./data/nodes";
import { boardNodeIdFor, entity } from "./model/registry";
import {
  MODE_ROUTES,
  getSelection,
  onShellNavigate,
  setSelection,
  setVeilNavigator,
  shellNavigate,
  stripBase,
  useTimelineYear,
  withBase,
  type Mode,
} from "./model/store";

/* The Universe is the opening; Biodata is where reading starts. After six
   quiet seconds on the overview the shell hands over, cross-fading through
   the veil below. Any interaction cancels the handover, and it happens at
   most once per page load so a deliberate return to the Universe stays. */
const HANDOVER_MS = 6000;
/* Under reduced motion the veil runs at 1ms, so the tear-in phase must not
   hold the new mode hostage for the full 460ms. */
const VEIL_IN_MS =
  typeof window !== "undefined" &&
  window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    ? 16
    : 460;
let handoverDone = false;
function modeFromPath(pathname: string): Mode {
  const p = stripBase(pathname).replace(/\/+$/, "") || "/";
  /* "/" is the Universe home; "/universe" is a legacy alias.
     "/biodata" (and "/portfolio") plus every unrecognised site route
     (/work/*, /writing/*, /about, …) are Biodata. */
  if (p === "/" || p === "/universe") return "universe";
  if (p === "/map" || p === "/board") return "map";
  if (p === "/rpg" || p.startsWith("/rpg/")) return "rpg";
  /* The field notes are one page; article routing lives inside the frame. */
  if (p === "/notes") return "notes";
  return "biodata";
}



export default function Shell() {
  const [path, setPath] = useState(() => window.location.pathname);
  /* Datamosh handover phases: "in" tears the veil over the Universe, "out"
     tears it away over Biodata, "off" is idle. */
  const [veil, setVeil] = useState<"off" | "in" | "out">("off");
  const veilRef = useRef(veil);
  veilRef.current = veil;
  /* The Work toast is a one-shot only after the quiet-idle handover, never
     after an ordinary pill/chip datamosh. */
  const handoverToastRef = useRef(false);
  /* Which layer the current tear belongs to: the veil is tinted, textured
     and timed per destination mode (v-universe, v-biodata, …). */
  const [veilTarget, setVeilTarget] = useState<Mode | null>(null);
  /* The post-handover toast on the Work side: it fades in only once the
     datamosh has fully torn away, then dismisses itself like the Universe
     "about this page" toast. "off" → "on" (fade in) → "idle" (faded out). */
  const [workToast, setWorkToast] = useState<"off" | "on" | "idle">("off");

  useEffect(
    () =>
      onShellNavigate(() => {
        setPath(window.location.pathname);
      }),
    [],
  );

  /* Every mode change tears the datamosh over the outgoing view: pill taps,
     "View in…" chips and cross-mode bridges all route through modeNavigate.
     A tap while a tear is already running lands immediately and just tears
     away. Same-path taps do nothing at all. */
  const pendingRouteRef = useRef<string | null>(null);
  const veilInTimer = useRef<number | null>(null);
  useEffect(() => {
    setVeilNavigator((path) => {
      if (stripBase(path) === stripBase(window.location.pathname)) return;
      setVeilTarget(modeFromPath(stripBase(path)));
      if (veilRef.current !== "off") {
        pendingRouteRef.current = null;
        shellNavigate(path);
        setVeil("out");
        return;
      }
      pendingRouteRef.current = path;
      setVeil("in");
      if (veilInTimer.current) window.clearTimeout(veilInTimer.current);
      veilInTimer.current = window.setTimeout(() => {
        veilInTimer.current = null;
        const route = pendingRouteRef.current;
        pendingRouteRef.current = null;
        if (route) shellNavigate(route);
        setVeil("out");
      }, VEIL_IN_MS);
    });
    return () => {
      setVeilNavigator(null);
      if (veilInTimer.current) window.clearTimeout(veilInTimer.current);
    };
  }, []);

  const mode = modeFromPath(path);
  const timelineYear = useTimelineYear();

  /* Universe → Biodata handover. */
  useEffect(() => {
    if (mode !== "universe" || handoverDone) return;
    if (getSelection()) return;

    let cancelled = false;
    const timers: number[] = [];

    const cancel = () => {
      cancelled = true;
      timers.forEach((t) => window.clearTimeout(t));
    };

    timers.push(
      window.setTimeout(() => {
        if (cancelled) return;
        handoverDone = true;
        handoverToastRef.current = true;
        setVeilTarget("biodata");
        setVeil("in");
        timers.push(
          window.setTimeout(() => {
            shellNavigate(MODE_ROUTES.biodata);
            setVeil("out");
          }, VEIL_IN_MS),
        );
      }, HANDOVER_MS),
    );

    const events = ["pointerdown", "keydown", "wheel", "touchstart"] as const;
    events.forEach((e) => window.addEventListener(e, cancel, { passive: true }));
    return () => {
      cancel();
      events.forEach((e) => window.removeEventListener(e, cancel));
    };
  }, [mode]);

  useEffect(() => {
    document.body.dataset.mode = mode;
    /* Biodata and RPG set their own per-page titles; only the modes
       without a title owner are titled here (setting it unconditionally
       clobbered the page titles the child modes had just written). */
    if (mode === "universe") document.title = "Swapnil S. Karki — THE UNIVERSE";
    if (mode === "map") document.title = "Map — Swapnil S. Karki";
    if (mode === "notes") document.title = "Field notes: Swapnil S. Karki";
  }, [mode]);

  /* The Work toast is a one-shot: leaving Biodata clears it so a later
     plain navigation never replays a stale notice. */
  useEffect(() => {
    if (mode !== "biodata" && workToast !== "off") setWorkToast("off");
  }, [mode, workToast]);

  /* Self-dismiss timer for the Work toast, same language as the Universe
     "about this page" toast. */
  useEffect(() => {
    if (workToast !== "on") return;
    const t = window.setTimeout(() => setWorkToast("idle"), 4500);
    return () => window.clearTimeout(t);
  }, [workToast]);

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

  /* The mode pill idles out after 2.5s and only wakes on pointer and key
     events seen by the shell's own window. Everything inside the notes
     frame happens in the frame's document, where those events never reach
     the shell, so forward them: same origin, so the frame's window is
     reachable. Without this the pill would sleep for good over the blog. */
  const notesFrameRef = useRef<HTMLIFrameElement | null>(null);
  useEffect(() => {
    if (mode !== "notes") return;
    const frame = notesFrameRef.current;
    if (!frame) return;

    const TYPES = ["pointermove", "pointerdown", "keydown", "touchstart"];
    let attached: Window | null = null;

    const forward = (evt: Event) => {
      if (evt.type === "pointermove") {
        const { clientX, clientY } = evt as MouseEvent;
        window.dispatchEvent(
          typeof PointerEvent === "function"
            ? new PointerEvent("pointermove", { clientX, clientY })
            : new MouseEvent("pointermove", { clientX, clientY }),
        );
        return;
      }
      window.dispatchEvent(new Event(evt.type));
    };

    const detach = () => {
      if (!attached) return;
      for (const type of TYPES) attached.removeEventListener(type, forward);
      attached = null;
    };

    /* The frame swaps documents on load, which drops the old listeners,
       so re-attach on every load rather than once on mount. */
    const attach = () => {
      detach();
      const win = frame.contentWindow;
      if (!win) return;
      for (const type of TYPES) win.addEventListener(type, forward);
      attached = win;
    };

    attach();
    frame.addEventListener("load", attach);
    return () => {
      frame.removeEventListener("load", attach);
      detach();
    };
  }, [mode]);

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

      {mode === "notes" && (
        <div className="mode-root" key="notes">
          <iframe
            ref={notesFrameRef}
            className="notes-frame"
            src={withBase("/blog.html")}
            title="Field notes: Swapnil S. Karki"
          />
        </div>
      )}

      <ModeSelector mode={mode} />
      {mode === "biodata" && workToast !== "off" && (
        <div
          className={`mode-toast${workToast === "idle" ? " is-idle" : ""}`}
          role="status"
          aria-live="polite"
        >
          <p>
            The detailed case studies live here, in Work. The overview was{" "}
            <b>Universe</b>; switch back from the pill.
          </p>
          <a
            href="https://swappy-ops.github.io/portfolio-helpdesk/"
            target="_blank"
            rel="noopener noreferrer"
          >
            About this page ?
          </a>
        </div>
      )}
      <div
        className={`mode-veil is-${veil}${veilTarget ? ` v-${veilTarget}` : ""}`}
        aria-hidden="true"
        onAnimationEnd={() => {
          /* The Work toast arrives only when this tear-away belongs to the
             quiet-idle handover, and only after the datamosh has fully
             finished — never during the animation, never on pill taps. */
          if (veil === "out" && handoverToastRef.current) {
            handoverToastRef.current = false;
            setWorkToast("on");
          }
          if (veil === "out") setVeilTarget(null);
          setVeil((v) => (v === "out" ? "off" : v));
        }}
      />
    </>
  );
}
