/* THE UNIVERSE — the wide-perspective mode. One canvas, one camera.

   The surface is understandable immediately: galaxies, the core, the
   beacons. Depth is discovered progressively — systems, planets, moons
   and artefacts resolve as the camera approaches. Selection opens
   draggable windows (a workspace, not a page); relationships animate
   when selected; the timeline moves the visible historical state. */

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { buildScene, chainForEntity } from "./scene";
import { currentCorePlate, drawUniverse, ensureNebulae, ensureScatter, hitTest, type Camera } from "./draw";
import { fitZoom } from "./layout";
import type { Body, Scene } from "./scene";
import { ALL_ENTITIES, entity, entityCrossLinks, timelineAlpha } from "../model/registry";
import { getSelection, setSelection, useSelection, useTimelineYear } from "../model/store";
import { EntityWindow, type WinState } from "./Sheet";
import { Timeline } from "./Timeline";

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const MAX_WINDOWS = 3;
const pickTop = (ws: WinState[]): WinState | undefined =>
  ws.reduce<WinState | undefined>((top, w) => (!top || w.z > top.z ? w : top), undefined);

/* Open windows survive a mode switch. The ids are stored beside the
   selection they were opened under, so a return to Universe reopens them
   only while that selection is still the shared one. */
const WINDOWS_KEY = "universe-windows";

interface StoredWindows {
  selection: string | null;
  ids: string[];
}

function readStoredWindows(): StoredWindows | null {
  try {
    const raw = sessionStorage.getItem(WINDOWS_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<StoredWindows> | null;
    if (!parsed || !Array.isArray(parsed.ids)) return null;
    /* an id whose entity has since gone is dropped silently */
    const ids = parsed.ids.filter(
      (id): id is string => typeof id === "string" && Boolean(entity(id)),
    );
    return { selection: typeof parsed.selection === "string" ? parsed.selection : null, ids };
  } catch {
    return null;
  }
}

const KIND_LABEL: Record<string, string> = {
  core: "the centre",
  galaxy: "galaxy",
  star: "star",
  system: "solar system",
  planet: "planet",
  moon: "artefact",
  piece: "daybook piece",
  beacon: "beacon",
};

/* The same action has several tools. The help panel switches between them
   instead of printing every method at once. */
const HELP_TOOLS = [
  {
    id: "pointer",
    label: "POINTER",
    lines: [
      "CLICK — select & focus an object",
      "CLICK AGAIN — close its window",
      "DRAG — pan the sky",
      "SCROLL — zoom at the cursor",
      "MINIMAP — click to jump",
    ],
  },
  {
    id: "keyboard",
    label: "KEYBOARD",
    lines: [
      "ESC / ⌫ — up one level",
      "F — fit the focus · 0 / H — overview",
      "+ / − — zoom in and out",
      "ARROWS — pan",
      "/ — search every object",
    ],
  },
  {
    id: "touch",
    label: "TOUCH",
    lines: [
      "TAP — select & focus an object",
      "DRAG — pan the sky",
      "PINCH — zoom",
      "TAP the minimap — jump",
    ],
  },
] as const;

type HelpTool = (typeof HELP_TOOLS)[number]["id"];

export function UniverseApp() {
  const scene: Scene = useMemo(() => {
    const s = buildScene();
    ensureScatter(s);
    ensureNebulae(s);
    return s;
  }, []);

  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const miniRef = useRef<HTMLCanvasElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const sizeRef = useRef({ w: 800, h: 600 });
  const camRef = useRef<Camera>({ x: 0, y: 0, k: 0.18 });
  const targetRef = useRef<Camera>({ x: 0, y: 0, k: 0.18 });
  const hoverRef = useRef<string | null>(null);
  const reducedRef = useRef(false);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const pinch = useRef<{ dist: number; k: number } | null>(null);
  const drag = useRef<{ sx: number; sy: number; cx: number; cy: number; moved: boolean } | null>(null);

  const selection = useSelection();
  const year = useTimelineYear();
  const yearRef = useRef(year);
  yearRef.current = year;

  const chain = useMemo(() => chainForEntity(selection), [selection]);
  const chainSet = useMemo(() => new Set(chain), [chain]);
  const chainSetRef = useRef(chainSet);
  chainSetRef.current = chainSet;
  const chainArrRef = useRef(chain);
  chainArrRef.current = chain;
  const selRef = useRef(selection);
  selRef.current = selection;

  /* Every entity related to the selection, from CROSS_LINKS/entityCrossLinks
     plus the scene's planet-level links. Precomputed once per selection so
     the render loop stays allocation-free. */
  const relatedSet = useMemo(() => {
    const s = new Set<string>();
    if (selection) {
      for (const r of entityCrossLinks(selection)) s.add(r.id);
      for (const l of scene.bodyLinks) {
        if (l.a === selection) s.add(l.b);
        if (l.b === selection) s.add(l.a);
      }
    }
    return s;
  }, [selection, scene]);
  const relatedSetRef = useRef(relatedSet);
  relatedSetRef.current = relatedSet;

  const [wins, setWins] = useState<WinState[]>([]);
  const winsRef = useRef(wins);
  winsRef.current = wins;
  const zRef = useRef(1);
  const [query, setQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);

  /* The "about this page" line follows the mode-pill behaviour (Niharika:
     the expectation to set is that Universe is only the interconnected
     overview; the case studies live in Work). It is visible on arrival and
     whenever the visitor moves or scrolls, and fades to idle so the sky
     stays the page — reveal, not a permanent badge. */
  const [aboutVisible, setAboutVisible] = useState(true);
  const aboutTimer = useRef<number | null>(null);
  useEffect(() => {
    const show = () => {
      setAboutVisible(true);
      if (aboutTimer.current) window.clearTimeout(aboutTimer.current);
      aboutTimer.current = window.setTimeout(() => setAboutVisible(false), 4000);
    };
    show();
    const EVENTS = ["pointermove", "pointerdown", "wheel", "keydown", "touchstart"] as const;
    EVENTS.forEach((e) => window.addEventListener(e, show, { passive: true }));
    return () => {
      if (aboutTimer.current) window.clearTimeout(aboutTimer.current);
      EVENTS.forEach((e) => window.removeEventListener(e, show));
    };
  }, []);
  const [helpTool, setHelpTool] = useState<HelpTool>("pointer");

  /* ── camera helpers ─────────────────────────────────────────────────── */

  const fitUniverse = useCallback((): Camera => {
    const { w, h } = sizeRef.current;
    // Fit each axis separately (with headroom for labels) so nothing clips
    // on square/portrait viewports, not just wide ones. On a portrait phone
    // the full fit is width-bound and leaves the atlas as a stamp in the
    // middle of the screen, so fitZoom keeps the galaxy ring legible.
    return { x: 0, y: 0, k: fitZoom(w, h, scene.radius) };
  }, [scene]);

  const targetFor = useCallback(
    (ch: string[]): Camera => {
      if (ch.length <= 1) return fitUniverse();
      const b = scene.bodiesById.get(ch[ch.length - 1]);
      if (!b) return fitUniverse();
      if (ch.length === 2) return { x: b.x, y: b.y, k: 0.52 };
      if (ch.length === 3) return { x: b.x, y: b.y, k: 1.5 };
      return { x: b.x, y: b.y, k: 3.4 };
    },
    [scene, fitUniverse],
  );

  const zoomAbs = useCallback((sx: number, sy: number, k2raw: number) => {
    const cam = camRef.current;
    const { w, h } = sizeRef.current;
    const kFit = fitZoom(w, h, scene.radius);
    const kMin = kFit * 0.55;
    const k2 = clamp(k2raw, kMin, 6.5);
    const wx = (sx - w / 2) / cam.k + cam.x;
    const wy = (sy - h / 2) / cam.k + cam.y;
    cam.x = wx - (sx - w / 2) / k2;
    cam.y = wy - (sy - h / 2) / k2;
    cam.k = k2;
    targetRef.current = { ...cam };
  }, [scene.radius]);

  const panBy = useCallback((dx: number, dy: number) => {
    const cam = camRef.current;
    cam.x += dx / cam.k;
    cam.y += dy / cam.k;
    targetRef.current = { ...cam };
  }, []);

  /* ── selection + windows ────────────────────────────────────────────── */

  /* One placement rule for every window, opened now or restored: the
     desktop chrome keeps a 200px column free on the right, so windows open
     to its left, cascading as more arrive. */
  const placeWin = useCallback((taken: WinState[], id: string, z: number): WinState => {
    const { w: vw, h: vh } = sizeRef.current;
    const WIN_W = 372;
    const RIGHT_KEEPOUT = 200;
    const n = taken.length;
    const x = clamp(
      vw - WIN_W - RIGHT_KEEPOUT - (n % 3) * 26,
      12,
      Math.max(12, vw - WIN_W - RIGHT_KEEPOUT),
    );
    const y = clamp(76 + (n % 4) * 30, 12, Math.max(12, vh - 240));
    return { id, x, y, z };
  }, []);

  const openWindow = useCallback((id: string) => {
    if (!entity(id)) return;
    zRef.current += 1;
    const z = zRef.current;
    const ws = winsRef.current;
    const existing = ws.find((w) => w.id === id);
    if (existing) {
      setWins(ws.map((w) => (w.id === id ? { ...w, z } : w)));
      return;
    }
    /* cap at three: the fourth opening replaces the oldest (lowest z) */
    let next = ws;
    if (ws.length >= MAX_WINDOWS) {
      const oldest = ws.reduce((a, b) => (b.z < a.z ? b : a));
      next = ws.filter((w) => w.id !== oldest.id);
    }
    setWins([...next, placeWin(next, id, z)]);
  }, [placeWin]);

  /* With windows left, promote the top one to selection (and camera, via
     the chain effect). `collapse` also clears selection when the last one
     goes — used by click-to-toggle. */
  const closeWin = useCallback((id: string, collapse = false) => {
    const remaining = winsRef.current.filter((w) => w.id !== id);
    setWins(remaining);
    const top = pickTop(remaining);
    if (top) setSelection(top.id);
    else if (collapse) setSelection(null);
  }, []);

  const closeTopWin = useCallback(() => {
    const top = pickTop(winsRef.current);
    if (top) closeWin(top.id);
    return Boolean(top);
  }, [closeWin]);

  const select = useCallback(
    (id: string | null, open = true) => {
      /* clicking the already-selected object toggles its window shut */
      if (id && open && selRef.current === id && winsRef.current.some((w) => w.id === id)) {
        closeWin(id, true);
        return;
      }
      if (id && open) openWindow(id);
      setSelection(id);
      targetRef.current = targetFor(chainForEntity(id));
    },
    [closeWin, openWindow, targetFor],
  );

  const moveWin = useCallback((id: string, x: number, y: number) => {
    setWins((ws) => ws.map((w) => (w.id === id ? { ...w, x, y } : w)));
  }, []);

  const focusWin = useCallback((id: string) => {
    const ws = winsRef.current;
    if (!ws.some((w) => w.id === id)) return;
    zRef.current += 1;
    const z = zRef.current;
    setWins(ws.map((w) => (w.id === id ? { ...w, z } : w)));
    setSelection(id);
  }, []);

  /* Reopen the windows a mode switch interrupted. Declared before the
     persist effect below so the stored value is read before it can be
     rewritten by the empty first render. */
  useEffect(() => {
    const stored = readStoredWindows();
    if (!stored || !stored.ids.length) return;
    if (stored.selection !== getSelection()) return;
    /* the canvas has not measured itself yet — place against the real box
       so the keep-out and cascade land where a fresh open would */
    const wrap = wrapRef.current;
    if (wrap && wrap.clientWidth && wrap.clientHeight) {
      sizeRef.current = { w: wrap.clientWidth, h: wrap.clientHeight };
    }
    const restored: WinState[] = [];
    for (const id of stored.ids.slice(0, MAX_WINDOWS)) {
      if (restored.some((w) => w.id === id)) continue;
      zRef.current += 1;
      restored.push(placeWin(restored, id, zRef.current));
    }
    if (restored.length) setWins(restored);
  }, [placeWin]);

  /* Persist the open window ids beside the selection they belong to. */
  useEffect(() => {
    try {
      if (!wins.length) sessionStorage.removeItem(WINDOWS_KEY);
      else
        sessionStorage.setItem(
          WINDOWS_KEY,
          JSON.stringify({ selection: getSelection(), ids: wins.map((w) => w.id) }),
        );
    } catch {
      /* private mode — in-memory only */
    }
  }, [wins, selection]);

  /* focus the camera whenever the focus chain changes */
  useEffect(() => {
    targetRef.current = targetFor(chain);
  }, [chain, targetFor]);

  /* ── timeline alpha ─────────────────────────────────────────────────── */

  const alphaOf = useCallback((b: Body): number => {
    const e = entity(b.id);
    return e ? timelineAlpha(e, yearRef.current) : 1;
  }, []);

  const env = useCallback(
    () => ({
      scene,
      cam: camRef.current,
      w: sizeRef.current.w,
      h: sizeRef.current.h,
      chainSet: chainSetRef.current,
      alphaOf,
      coreHitR: currentCorePlate()?.rx ?? 0,
    }),
    [scene, alphaOf],
  );

  /* ── pointer interaction ────────────────────────────────────────────── */

  const onPointerDown = (e: React.PointerEvent) => {
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.current.size === 1) {
      const cam = camRef.current;
      drag.current = { sx: e.clientX, sy: e.clientY, cx: cam.x, cy: cam.y, moved: false };
    } else if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()];
      pinch.current = { dist: Math.hypot(a.x - b.x, a.y - b.y), k: camRef.current.k };
      drag.current = null;
    }
  };

  const onPointerMove = (e: React.PointerEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const sx = e.clientX - rect.left;
    const sy = e.clientY - rect.top;
    const pt = pointers.current.get(e.pointerId);
    if (pt) {
      pt.x = e.clientX;
      pt.y = e.clientY;
    }

    if (pointers.current.size === 2 && pinch.current) {
      const [a, b] = [...pointers.current.values()];
      const dist = Math.hypot(a.x - b.x, a.y - b.y);
      const midX = (a.x + b.x) / 2 - rect.left;
      const midY = (a.y + b.y) / 2 - rect.top;
      if (dist > 8) zoomAbs(midX, midY, pinch.current.k * (dist / pinch.current.dist));
      return;
    }

    if (drag.current && pt) {
      const dx = e.clientX - drag.current.sx;
      const dy = e.clientY - drag.current.sy;
      if (drag.current.moved || Math.hypot(dx, dy) > 4) {
        drag.current.moved = true;
        const cam = camRef.current;
        cam.x = drag.current.cx - dx / cam.k;
        cam.y = drag.current.cy - dy / cam.k;
        targetRef.current = { ...cam };
      }
      return;
    }

    /* hover preview */
    const hit = hitTest(env(), sx, sy);
    if ((hit?.id ?? null) !== hoverRef.current) {
      hoverRef.current = hit?.id ?? null;
      canvas.style.cursor = hit ? "pointer" : "grab";
      const tip = tooltipRef.current;
      if (tip) {
        tip.textContent = hit ? `${hit.label.toUpperCase()} — ${KIND_LABEL[hit.kind] ?? hit.kind}` : "";
        tip.style.opacity = hit ? "1" : "0";
      }
    }
    if (hit && tooltipRef.current) {
      tooltipRef.current.style.transform = `translate(${sx + 16}px, ${sy + 14}px)`;
    }
  };

  const onPointerUp = (e: React.PointerEvent) => {
    pointers.current.delete(e.pointerId);
    if (pointers.current.size < 2) pinch.current = null;
    const canvas = canvasRef.current;
    const wasDrag = drag.current?.moved;
    drag.current = null;
    if (!canvas || wasDrag) return;
    const rect = canvas.getBoundingClientRect();
    const hit = hitTest(env(), e.clientX - rect.left, e.clientY - rect.top);
    if (hit) select(hit.id);
  };

  /* wheel — non-passive so the page never scrolls away */
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const rect = canvas.getBoundingClientRect();
      const factor = Math.exp(-e.deltaY * (e.ctrlKey ? 0.004 : 0.0012));
      zoomAbs(e.clientX - rect.left, e.clientY - rect.top, camRef.current.k * factor);
    };
    canvas.addEventListener("wheel", onWheel, { passive: false });
    return () => canvas.removeEventListener("wheel", onWheel);
  }, [zoomAbs]);

  /* ── keyboard ───────────────────────────────────────────────────────── */

  const upOneLevel = useCallback(() => {
    const ch = chainArrRef.current;
    if (ch.length <= 1) return;
    const parent = ch[ch.length - 2];
    select(parent === "universe" ? null : parent, false);
  }, [select]);

  /* A text-entry field owns its own keys. The invisible timeline range is
     an input but not a text field: it keeps the native arrow-key year
     control, and Escape must still fall through the layer order. */
  const isTextEntry = (t: HTMLElement | null): boolean => {
    if (!t) return false;
    if (t.tagName === "TEXTAREA" || t.isContentEditable) return true;
    if (t.tagName === "INPUT") {
      const type = (t as HTMLInputElement).type;
      return !["range", "checkbox", "radio", "button", "submit", "reset", "file"].includes(type);
    }
    return false;
  };
  const inField = (t: HTMLElement | null): boolean =>
    Boolean(t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable));

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tgt = e.target as HTMLElement | null;
      const typing = isTextEntry(tgt);
      if (e.key === "Escape") {
        /* typing never triggers a global Escape action — only the search
           panel itself may close while an input owns the key */
        if (typing) {
          if (searchOpen) {
            setSearchOpen(false);
            setQuery("");
          }
          return;
        }
        /* topmost-first: search panel, then help panel, then the top
           window; only then does Escape navigate up a level */
        if (searchOpen) {
          setSearchOpen(false);
          setQuery("");
          return;
        }
        if (helpOpen) {
          setHelpOpen(false);
          return;
        }
        if (closeTopWin()) return;
        upOneLevel();
        return;
      }
      if (inField(tgt)) return;
      const { w, h } = sizeRef.current;
      switch (e.key) {
        case "Backspace":
          e.preventDefault();
          upOneLevel();
          break;
        case "=":
        case "+":
          zoomAbs(w / 2, h / 2, camRef.current.k * 1.3);
          break;
        case "-":
        case "_":
          zoomAbs(w / 2, h / 2, camRef.current.k / 1.3);
          break;
        case "0":
        case "h":
        case "H":
          select(null, false);
          break;
        case "f":
        case "F":
          targetRef.current = targetFor(chainArrRef.current);
          break;
        case "/":
          e.preventDefault();
          setSearchOpen(true);
          requestAnimationFrame(() => searchInputRef.current?.focus());
          break;
        case "ArrowLeft":
          panBy(90, 0);
          break;
        case "ArrowRight":
          panBy(-90, 0);
          break;
        case "ArrowUp":
          panBy(0, 90);
          break;
        case "ArrowDown":
          panBy(0, -90);
          break;
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [searchOpen, helpOpen, upOneLevel, closeTopWin, zoomAbs, select, targetFor, panBy]);

  /* ── search ─────────────────────────────────────────────────────────── */

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const scored = ALL_ENTITIES.filter(
      (e) => e.name.toLowerCase().includes(q) || e.typeLabel.toLowerCase().includes(q),
    );
    scored.sort((a, b) => {
      const ai = a.name.toLowerCase().startsWith(q) ? 0 : 1;
      const bi = b.name.toLowerCase().startsWith(q) ? 0 : 1;
      return ai - bi || a.kind.localeCompare(b.kind);
    });
    return scored.slice(0, 14);
  }, [query]);

  /* ── render loop ────────────────────────────────────────────────────── */

  useEffect(() => {
    const canvas = canvasRef.current!;
    const wrap = wrapRef.current!;
    const ctx = canvas.getContext("2d")!;
    let raf = 0;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    reducedRef.current = reduce.matches;
    const onReduce = () => {
      reducedRef.current = reduce.matches;
    };
    reduce.addEventListener?.("change", onReduce);

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = wrap.clientWidth;
      const h = wrap.clientHeight;
      sizeRef.current = { w, h };
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      if (chainArrRef.current.length <= 1) targetRef.current = targetFor(chainArrRef.current);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);

    /* initial camera: fit the overview, or fly to an inherited selection */
    const t0 = targetFor(chainForEntity(getSelection()));
    camRef.current = { ...t0 };
    targetRef.current = { ...t0 };

    const drawMini = () => {
      const mini = miniRef.current;
      if (!mini) return;
      const c = mini.getContext("2d");
      if (!c) return;
      const W = mini.width;
      const H = mini.height;
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.clearRect(0, 0, W, H);
      const R = scene.radius;
      const mx = (wx: number) => (wx / R * 0.5 + 0.5) * W;
      const my = (wy: number) => (wy / R * 0.5 + 0.5) * H;
      c.fillStyle = "rgba(232, 228, 216, 0.14)";
      c.fillRect(0, 0, W, H);
      scene.galaxies.forEach((g) => {
        const a = alphaOf(g);
        if (a <= 0.01) return;
        c.fillStyle = `hsla(${g.hue}, 60%, 66%, ${0.9})`;
        c.fillRect(mx(g.x) - 2, my(g.y) - 2, 4, 4);
      });
      c.fillStyle = "rgba(255, 224, 168, 0.95)";
      c.fillRect(mx(0) - 2, my(0) - 2, 4, 4);
      c.fillStyle = "rgba(228, 87, 46, 0.85)";
      for (const b of scene.beacons) c.fillRect(mx(b.x) - 1.5, my(b.y) - 1.5, 3, 3);
      const cam = camRef.current;
      const { w, h } = sizeRef.current;
      const vw = (w / cam.k / R) * 0.5 * W;
      const vh = (h / cam.k / R) * 0.5 * H;
      c.strokeStyle = "rgba(232, 228, 216, 0.55)";
      c.lineWidth = 1;
      c.strokeRect(mx(cam.x) - vw / 2, my(cam.y) - vh / 2, vw, vh);
    };

    const loop = (time: number) => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const cam = camRef.current;
      const t = targetRef.current;
      if (reducedRef.current) {
        cam.x = t.x;
        cam.y = t.y;
        cam.k = t.k;
      } else {
        cam.x += (t.x - cam.x) * 0.16;
        cam.y += (t.y - cam.y) * 0.16;
        cam.k += (t.k - cam.k) * 0.16;
        if (Math.abs(t.k - cam.k) < 0.0004 && Math.abs(t.x - cam.x) < 0.4 && Math.abs(t.y - cam.y) < 0.4) {
          cam.x = t.x;
          cam.y = t.y;
          cam.k = t.k;
        }
      }
      drawUniverse({
        ctx,
        scene,
        cam,
        w: sizeRef.current.w,
        h: sizeRef.current.h,
        time,
        hoverId: hoverRef.current,
        selectedId: selRef.current,
        chainSet: chainSetRef.current,
        relatedSet: relatedSetRef.current,
        alphaOf,
        reducedMotion: reducedRef.current,
      });
      drawMini();
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      reduce.removeEventListener?.("change", onReduce);
    };
  }, [scene, alphaOf, targetFor]);

  const onMiniClick = (e: React.MouseEvent) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const fx = (e.clientX - rect.left) / rect.width;
    const fy = (e.clientY - rect.top) / rect.height;
    const cam = camRef.current;
    cam.x = (fx - 0.5) * 2 * scene.radius;
    cam.y = (fy - 0.5) * 2 * scene.radius;
    targetRef.current = { ...cam };
  };

  /* ── render ─────────────────────────────────────────────────────────── */

  const maxZ = wins.length ? Math.max(...wins.map((w) => w.z)) : 0;

  return (
    <div className="u-wrap" ref={wrapRef}>
      <canvas
        ref={canvasRef}
        className="u-canvas"
        role="application"
        aria-label="THE UNIVERSE — an interactive atlas of this portfolio. Arrow keys pan, plus and minus zoom, Escape goes up one level, slash searches."
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      />
      <div className="u-tooltip" ref={tooltipRef} aria-hidden="true" />

      <header className="u-top">
        <nav className="u-crumbs" aria-label="Where you are">
          {chain.map((id, i) => {
            const isUniverse = i === 0;
            const e = isUniverse ? undefined : entity(id);
            return (
              <React.Fragment key={`${id}-${i}`}>
                {i > 0 && (
                  <span className="u-crumbs__sep" aria-hidden="true">
                    /
                  </span>
                )}
                <button
                  className={`u-crumbs__crumb${i === chain.length - 1 ? " is-current" : ""}`}
                  onClick={() => select(isUniverse ? null : id, false)}
                >
                  {isUniverse ? "UNIVERSE" : (e?.name ?? id)}
                </button>
              </React.Fragment>
            );
          })}
        </nav>

        <div className={`u-search${searchOpen ? " is-open" : ""}`}>
          <button className="u-search__btn" onClick={() => setSearchOpen(!searchOpen)} aria-label="Search the universe" aria-expanded={searchOpen}>
            ⌕
          </button>
          {searchOpen && (
            <div className="u-search__panel">
              <input
                ref={searchInputRef}
                className="u-search__input"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && results[0]) {
                    select(results[0].id);
                    setSearchOpen(false);
                    setQuery("");
                  }
                }}
                placeholder="Search every object…"
                aria-label="Search objects"
              />
              {results.length > 0 && (
                <ul className="u-search__results">
                  {results.map((r) => (
                    <li key={r.id}>
                      <button
                        onClick={() => {
                          select(r.id);
                          setSearchOpen(false);
                          setQuery("");
                        }}
                      >
                        <span className="u-search__name">{r.name}</span>
                        <span className="u-search__kind">{r.typeLabel}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
      </header>

      <div className={`u-about${aboutVisible ? "" : " is-idle"}`} aria-live="polite">
        <p>
          An interconnected overview of the whole archive — the detailed case studies live in the
          Work portfolio. Open any object and follow <b>Read the full case study in Work</b>.
        </p>
        <a
          className="u-about__help"
          href="https://swappy-ops.github.io/portfolio-helpdesk/"
          target="_blank"
          rel="noopener noreferrer"
        >
          About this page ?
        </a>
      </div>

      <Timeline />

      <canvas ref={miniRef} className="u-minimap" width={296} height={216} aria-hidden="true" onClick={onMiniClick} />

      <button className="u-help-btn" onClick={() => setHelpOpen(!helpOpen)} aria-expanded={helpOpen} aria-label="Controls and keyboard help">
        ?
      </button>
      {helpOpen && (
        <div className="u-help" role="note" aria-label="Controls">
          <div className="u-help__tabs" role="tablist" aria-label="Choose a tool">
            {HELP_TOOLS.map((t) => (
              <button
                key={t.id}
                role="tab"
                aria-selected={helpTool === t.id}
                className={`u-help__tab${helpTool === t.id ? " is-current" : ""}`}
                onClick={() => setHelpTool(t.id)}
              >
                {t.label}
              </button>
            ))}
          </div>
          <b>{HELP_TOOLS.find((t) => t.id === helpTool)?.label}</b>
          {HELP_TOOLS.find((t) => t.id === helpTool)?.lines.map((line) => (
            <span key={line}>{line}</span>
          ))}
        </div>
      )}

      {wins.map((w) => (
        <EntityWindow
          key={w.id}
          entityId={w.id}
          win={w}
          isTop={w.z === maxZ}
          onMove={moveWin}
          onFocusWin={focusWin}
          onClose={(id) => closeWin(id)}
          onOpen={(id) => select(id)}
          onZoom={(id) => select(id, false)}
        />
      ))}

      <nav className="u-a11y" aria-label="Universe destinations">
        <button onClick={() => select(null, false)}>Overview</button>
        {[...scene.galaxies.values()].map((g) => (
          <button key={g.id} onClick={() => select(g.id, false)}>
            Enter {g.label}
          </button>
        ))}
        {scene.beacons.map((b) => (
          <button key={b.id} onClick={() => select(b.id)}>
            Beacon: {b.label}
          </button>
        ))}
      </nav>
    </div>
  );
}
