import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ROOT } from "./data/nodes";
import { PROPOSED_SERVICES } from "./data/services";
import type { BoardNode } from "./data/types";
import { CROSS_LINKS } from "./data/links";
import { buildLayout, focusChain, visibleSet, type Box, type Layout } from "./board/layout";
import Board, { type View } from "./board/Board";
import { Floaters, Legend, Minimap, TopBar } from "./ui/Chrome";
import DetailPanel from "./ui/Sheet";
import WritingPanel from "./ui/WritingPanel";
import { Contact, Landing, Reader } from "./ui/Overlays";

/* ── two boards: public, and public + internal proposal nodes ─────────── */

const PUBLIC_LAYOUT = buildLayout(ROOT);

function internalRoot(): BoardNode {
  const extra: BoardNode[] = PROPOSED_SERVICES.map((s) => ({
    id: s.id,
    title: s.title,
    kind: "service",
    lens: "getmade",
    peek: s.peek,
    badge: "PROPOSED · INTERNAL",
    status: "proposal",
    summary: s.what,
    proposed: true,
    internal: true,
    serviceId: s.id,
    related: s.proof.map((p) => p.nodeId).filter((x): x is string => Boolean(x)),
  }));
  return { ...ROOT, children: [...(ROOT.children ?? []), ...extra] };
}

const INTERNAL_LAYOUT = buildLayout(internalRoot());

const clampK = (k: number) => Math.min(3, Math.max(0.14, k));

export interface AppProps {
  /** Embedded in the Shell (mode: map) — skips the landing, syncs selection. */
  embedded?: boolean;
  /** Consume-on-mount: the shared selection, as a board node id. */
  initialSelected?: string | null;
  /** The board reports every selection change up to the Shell's store. */
  onSelectionChange?: (id: string | null) => void;
  /** Shared timeline year — nodes first recorded after this year are dimmed. */
  timeYear?: number | null;
}

export default function App({
  embedded = false,
  initialSelected = null,
  onSelectionChange,
  timeYear = null,
}: AppProps) {
  const [internal, setInternal] = useState(false);
  const layout: Layout = internal ? INTERNAL_LAYOUT : PUBLIC_LAYOUT;

  const [nav, setNav] = useState({ stack: ["root"], idx: 0 });
  const focus = nav.stack[nav.idx] ?? "root";

  const [selected, setSelected] = useState<string | null>(initialSelected);
  const [hover, setHover] = useState<{ id: string; x: number; y: number } | null>(null);
  const [lens, setLens] = useState<"all" | "personal" | "work">(() =>
    window.matchMedia("(max-width: 860px)").matches ? "personal" : "all",
  );
  const [expandedWriting, setExpandedWriting] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [view, setView] = useState<View>({ x: 0, y: 0, k: 1 });
  const [smooth, setSmooth] = useState(true);
  const [landing, setLanding] = useState<"show" | "leaving" | "gone">(embedded ? "gone" : "show");
  const [reader, setReader] = useState<string | null>(null);
  const [contact, setContact] = useState<{ open: boolean; prefill?: string }>({ open: false });

  const stageRef = useRef<HTMLDivElement>(null);
  const [vp, setVp] = useState({ w: 1280, h: 720 });

  /* viewport measurement */
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const measure = () => {
      const r = el.getBoundingClientRect();
      setVp({ w: Math.max(1, r.width), h: Math.max(1, r.height) });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const mobile = vp.w <= 860;
  const sheetOpen = Boolean(selected) && !reader && !contact.open;
  const insetR = !mobile
    ? expandedWriting
      ? Math.min(720, vp.w * 0.58)
      : sheetOpen
        ? Math.min(430, vp.w * 0.92)
        : 0
    : 0;
  const insetB = mobile
    ? expandedWriting
      ? vp.h * 0.48
      : sheetOpen
        ? vp.h * 0.46
        : 0
    : 0;

  /* ── fitting ─────────────────────────────────────────────────────────── */

  const fitIds = useCallback(
    (
      ids: string[],
      smoothFit = true,
      maxK = 1.7,
      opts?: { minK?: number; anchorId?: string | null },
    ) => {
      const bs = ids.map((id) => layout.boxes.get(id)).filter((b): b is Box => Boolean(b));
      if (!bs.length) return;
      // The SVG renders raw world coordinates; frame those exact footprints.
      const corners = bs.flatMap((b) => [
        { x: b.x - b.w / 2, y: b.y - b.h / 2 },
        { x: b.x + b.w / 2, y: b.y - b.h / 2 },
        { x: b.x + b.w / 2, y: b.y + b.h / 2 },
        { x: b.x - b.w / 2, y: b.y + b.h / 2 },
      ]);
      const minX = Math.min(...corners.map((p) => p.x));
      const maxX = Math.max(...corners.map((p) => p.x));
      const minY = Math.min(...corners.map((p) => p.y)) - 52; // side labels + breathing room
      const maxY = Math.max(...corners.map((p) => p.y));
      const pad = 60;
      const availW = Math.max(220, vp.w - insetR - pad * 2);
      const availH = Math.max(180, vp.h - insetB - pad * 2);
      const rawK = Math.min(
        maxK,
        availW / Math.max(1, maxX - minX),
        availH / Math.max(1, maxY - minY),
      );
      const k = clampK(Math.max(opts?.minK ?? 0, rawK));
      // When the fit is forced above overview scale, centre the focus node —
      // otherwise narrow screens land on empty space between branches.
      const anchor =
        k > rawK
          ? opts?.anchorId === null
            ? undefined
            : layout.boxes.get(opts?.anchorId ?? ids[0])
          : undefined;
      const anchorPt = anchor ? { x: anchor.x, y: anchor.y } : null;
      const cx = anchorPt ? anchorPt.x : (minX + maxX) / 2;
      const cy = anchorPt ? anchorPt.y - 30 : (minY + maxY) / 2;
      setSmooth(smoothFit);
      setView({
        k,
        x: (vp.w - insetR) / 2 - cx * k,
        y: (vp.h - insetB) / 2 - cy * k,
      });
    },
    [layout, vp.w, vp.h, insetR, insetB],
  );

  const focusIdsOf = useCallback(
    (id: string) => {
      let cur: string | null = id;
      while (cur) {
        const kids: string[] = [];
        for (const [child, parent] of layout.parents) if (parent === cur) kids.push(child);
        if (kids.length > 0) return [cur, ...kids];
        cur = layout.parents.get(cur) ?? null;
      }
      return [id];
    },
    [layout],
  );

  const sideOverviewIds = useMemo(() => {
    if (lens === "all") return [];
    return [...layout.boxes.values()]
      .filter((box) => box.side === lens && box.parentId === "root")
      .map((box) => box.id);
  }, [layout, lens]);

  /* refit when the focus level, side, panel or viewport changes */
  useEffect(() => {
    if (landing === "show") return;
    const sideOverview = lens !== "all" && focus === "root";
    const targets = sideOverview ? sideOverviewIds : focusIdsOf(focus);
    const anchorId = sideOverview ? null : focus;
    fitIds(targets, true, 1.7, mobile ? { minK: 0.58, anchorId } : undefined);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focus, lens, sideOverviewIds, insetR, insetB, vp.w, vp.h, layout, landing, mobile]);

  /* landing shows the whole top level of the board, dimmed */
  useEffect(() => {
    if (landing !== "show") return;
    const t = window.setTimeout(
      () => fitIds(focusIdsOf("root"), false, 1.7, mobile ? { minK: 0.58, anchorId: "root" } : undefined),
      30,
    );
    return () => window.clearTimeout(t);
  }, [landing, fitIds, focusIdsOf, mobile]);

  /* keep focus valid when the board changes */
  useEffect(() => {
    if (!layout.boxes.has(focus)) {
      setNav({ stack: ["root"], idx: 0 });
      setSelected(null);
    }
  }, [layout, focus]);

  /* A selection restored from another mode returns with its parent in view. */
  useEffect(() => {
    if (!initialSelected || !layout.boxes.has(initialSelected)) return;
    const parent = layout.parents.get(initialSelected);
    if (parent && parent !== "root") {
      setNav({ stack: ["root", parent], idx: 1 });
    }
  }, [initialSelected, layout]);

  /* ── navigation ──────────────────────────────────────────────────────── */

  const navigate = useCallback((id: string) => {
    setNav((n) => (n.stack[n.idx] === id ? n : { stack: [...n.stack.slice(0, n.idx + 1), id], idx: n.idx + 1 }));
  }, []);
  const goBack = useCallback(() => setNav((n) => (n.idx > 0 ? { ...n, idx: n.idx - 1 } : n)), []);
  const goForward = useCallback(
    () => setNav((n) => (n.idx < n.stack.length - 1 ? { ...n, idx: n.idx + 1 } : n)),
    [],
  );
  const goUp = useCallback(() => {
    const p = layout.parents.get(focus);
    if (p) {
      setSelected(p);
      navigate(p);
    } else {
      setSelected(null);
    }
  }, [layout, focus, navigate]);

  const closeWriting = useCallback(() => {
    const sourceId = expandedWriting;
    setExpandedWriting(null);
    if (sourceId) {
      window.requestAnimationFrame(() => {
        document.getElementById(`box-${sourceId}`)?.focus();
      });
    }
  }, [expandedWriting]);

  const handleEscape = useCallback(() => {
    if (expandedWriting) {
      closeWriting();
      return;
    }
    goUp();
  }, [expandedWriting, closeWriting, goUp]);

  const openNode = useCallback(
    (id: string) => {
      if (!layout.boxes.has(id)) return;
      const side = layout.boxes.get(id)?.side;
      if (side === "personal" || side === "work") setLens(side);
      setSelected(id);
      navigate(id);
      if (layout.nodeIndex.get(id)?.kind === "piece") setReader(id);
    },
    [layout, navigate],
  );

  const handleWritingDoubleClick = useCallback((id: string) => {
    setExpandedWriting((current) => (current === id ? null : id));
  }, []);

  const goHome = useCallback(() => {
    setSelected(null);
    navigate("root");
  }, [navigate]);

  /* ── derived ─────────────────────────────────────────────────────────── */

  const visible = useMemo(() => {
    const v = visibleSet(layout, focus);
    if (!internal) for (const [id, n] of layout.nodeIndex) if (n.internal) v.delete(id);
    return v;
  }, [layout, focus, internal]);

  const dimIds = useMemo(() => {
    const out = new Set<string>();
    const q = query.trim().toLowerCase();
    for (const [id, n] of layout.nodeIndex) {
      if (n.internal && !internal) continue;
      const side = layout.boxes.get(id)?.side;
      if (lens !== "all" && side !== lens && side !== "root") out.add(id);
      if (q) {
        const hay = `${n.title} ${n.peek} ${n.badge ?? ""} ${n.date ?? ""}`.toLowerCase();
        if (!hay.includes(q)) out.add(id);
      }
      if (timeYear != null) {
        const y = n.date?.match(/\d{4}/);
        if (y && Number(y[0]) > timeYear) out.add(id);
      }
    }
    return out;
  }, [layout, lens, query, internal, timeYear]);

  /* report every selection up to the shared store (no-op when equal) */
  useEffect(() => {
    onSelectionChange?.(selected);
  }, [selected, onSelectionChange]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const hits: BoardNode[] = [];
    for (const n of layout.nodeIndex.values()) {
      if (n.internal && !internal) continue;
      const hay = `${n.title} ${n.peek} ${n.badge ?? ""} ${n.date ?? ""}`.toLowerCase();
      if (hay.includes(q)) hits.push(n);
    }
    hits.sort(
      (a, b) => (layout.boxes.get(a.id)?.depth ?? 9) - (layout.boxes.get(b.id)?.depth ?? 9),
    );
    return hits;
  }, [layout, query, internal]);

  const crossEdges = useMemo(() => {
    if (!selected) return [];
    const out: { d: string; key: string }[] = [];
    for (const l of CROSS_LINKS) {
      if (l.from !== selected && l.to !== selected) continue;
      const a = layout.boxes.get(l.from);
      const b = layout.boxes.get(l.to);
      if (!a || !b) continue;
      if (!visible.has(l.from) || !visible.has(l.to)) continue;
      const mx = (a.x + b.x) / 2;
      const my = (a.y + b.y) / 2;
      const nx = -(b.y - a.y);
      const ny = b.x - a.x;
      const len = Math.hypot(nx, ny) || 1;
      const bend = Math.min(90, Math.hypot(b.x - a.x, b.y - a.y) * 0.2);
      out.push({
        key: `${l.from}|${l.to}`,
        d: `M ${a.x} ${a.y} Q ${mx + (nx / len) * bend} ${my + (ny / len) * bend} ${b.x} ${b.y}`,
      });
    }
    return out;
  }, [layout, selected, visible]);

  const crumbs = useMemo(() => {
    const out: BoardNode[] = [];
    for (const id of focusChain(layout, focus)) {
      const n = layout.nodeIndex.get(id);
      if (n) out.push(n);
    }
    return out;
  }, [layout, focus]);

  const selectedNode = selected ? layout.nodeIndex.get(selected) ?? null : null;

  /* ── view controls ───────────────────────────────────────────────────── */

  const onViewChange = useCallback((v: View, isSmooth: boolean) => {
    setSmooth(isSmooth);
    setView(v);
  }, []);

  const zoomBy = useCallback(
    (f: number) => {
      const cx = (vp.w - insetR) / 2;
      const cy = (vp.h - insetB) / 2;
      const k = clampK(view.k * f);
      const wx = (cx - view.x) / view.k;
      const wy = (cy - view.y) / view.k;
      setSmooth(true);
      setView({ k, x: cx - wx * k, y: cy - wy * k });
    },
    [view, vp.w, vp.h, insetR, insetB],
  );

  const jump = useCallback(
    (wx: number, wy: number) => {
      setSmooth(true);
      setView({ ...view, x: vp.w / 2 - wx * view.k, y: vp.h / 2 - wy * view.k });
    },
    [view, vp.w, vp.h],
  );

  /* ── landing ─────────────────────────────────────────────────────────── */

  const dismissLanding = useCallback(() => {
    setLanding((s) => (s === "show" ? "leaving" : s));
  }, []);

  useEffect(() => {
    if (landing !== "leaving") return;
    const t = window.setTimeout(() => {
      setLanding("gone");
      fitIds(focusIdsOf("root"), true, 1.7, mobile ? { minK: 0.58, anchorId: "root" } : undefined);
    }, 480);
    return () => window.clearTimeout(t);
  }, [landing, fitIds, focusIdsOf, mobile]);

  /* ── keyboard ────────────────────────────────────────────────────────── */

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      const typing =
        t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "SELECT" || t.isContentEditable);
      if (typing || e.defaultPrevented) return;

      if (landing !== "gone") {
        dismissLanding();
        return;
      }
      if (e.key === "/") {
        e.preventDefault();
        document.querySelector<HTMLInputElement>(".search input")?.focus();
        return;
      }
      if (e.key === "Escape" && expandedWriting) {
        e.preventDefault();
        closeWriting();
        return;
      }
      if (reader) {
        if (e.key === "Escape") setReader(null);
        return;
      }
      if (contact.open && e.key === "Escape") {
        setContact({ open: false });
        return;
      }
      if (e.key === "Escape") {
        if (selected) setSelected(null);
        else goUp();
        return;
      }
      if (e.key === "Backspace") {
        e.preventDefault();
        goUp();
        return;
      }
      if (e.key === "0" || e.key === "h") {
        goHome();
        return;
      }
      if (e.key === "f") {
        fitIds([...layout.boxes.keys()], true, 3);
        return;
      }
      if (e.key === "+" || e.key === "=") {
        zoomBy(1.35);
        return;
      }
      if (e.key === "-" || e.key === "_") {
        zoomBy(1 / 1.35);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [landing, reader, contact.open, selected, expandedWriting, dismissLanding, closeWriting, goUp, goHome, fitIds, layout, zoomBy]);

  /* ── hover peek ──────────────────────────────────────────────────────── */

  const onHover = useCallback((id: string | null, cx: number, cy: number) => {
    if (!id) {
      setHover(null);
      return;
    }
    const el = stageRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const x = Math.min(Math.max(cx - r.left, 150), Math.max(150, r.width - 150));
    const y = cy - r.top - 16;
    setHover({ id, x, y });
  }, []);

  const hoverNode = hover ? layout.nodeIndex.get(hover.id) ?? null : null;

  /* ── render ──────────────────────────────────────────────────────────── */

  const statusText = [
    crumbs.length > 0 ? crumbs[crumbs.length - 1].title : "Board",
    `${visible.size} shown`,
    lens === "all" ? null : lens === "personal" ? "Personal side" : "Work side",
    query.trim() ? `filter: “${query.trim()}”` : null,
    "drag to pan · scroll to zoom · / to search",
  ]
    .filter(Boolean)
    .join("  ·  ");

  return (
    <div className="shell map-shell">
      <TopBar
        crumbs={crumbs}
        onCrumb={(id) => {
          setSelected(id);
          navigate(id);
        }}
        lens={lens}
        setLens={(next) => {
          setLens(next);
          setNav({ stack: ["root"], idx: 0 });
        }}
        query={query}
        setQuery={setQuery}
        results={results}
        onPick={openNode}
        onBack={goBack}
        onForward={goForward}
        canBack={nav.idx > 0}
        canForward={nav.idx < nav.stack.length - 1}
        internal={internal}
        setInternal={(b) => {
          setInternal(b);
          if (!b && selected && INTERNAL_LAYOUT.boxes.has(selected) && !PUBLIC_LAYOUT.boxes.has(selected)) {
            setSelected(null);
          }
        }}
        onContact={() => setContact({ open: true })}
      />

      <div className="stage" ref={stageRef}>
        <Board
          layout={layout}
          root={ROOT}
          visible={visible}
          focus={focus}
          selected={selected}
          lens={lens}
          view={view}
          smooth={smooth}
          dimIds={dimIds}
          crossEdges={crossEdges}
          onNavigate={navigate}
          onActivate={openNode}
          onSelect={setSelected}
          onHover={onHover}
          onViewChange={onViewChange}
          onWritingDoubleClick={handleWritingDoubleClick}
          onEscape={handleEscape}
        />

        {hover && hoverNode && landing === "gone" && (
          <div className="peek" style={{ left: hover.x, top: hover.y }} role="status">
            <b>{hoverNode.kind}</b>
            {hoverNode.peek}
          </div>
        )}

        <Floaters
          onZoom={zoomBy}
          onFit={() => fitIds([...layout.boxes.keys()], true, 3)}
          onHome={goHome}
          onUp={goUp}
          canUp={Boolean(layout.parents.get(focus))}
          zoomLabel={`${Math.round(view.k * 100)}%`}
        />
        <Legend />
        <Minimap layout={layout} view={view} viewport={vp} onJump={jump} />
        <div className="statusbar">{statusText}</div>

        {selectedNode && !reader && !contact.open && (
          <DetailPanel
            node={selectedNode}
            index={layout.nodeIndex}
            onNavigate={openNode}
            onClose={() => setSelected(null)}
            onOpenReader={(id) => setReader(id)}
            onOpenContact={(prefill) => setContact({ open: true, prefill })}
          />
        )}

        {expandedWriting && (
          <WritingPanel
            focusId={expandedWriting === "writing" ? null : expandedWriting}
            onClose={closeWriting}
            onOpenPiece={(id) => {
              setSelected(id);
              setExpandedWriting(null);
              setReader(id);
            }}
          />
        )}

        {reader && (
          <Reader pieceId={reader} onClose={() => setReader(null)} onOpen={(id) => setReader(id)} />
        )}

        {contact.open && (
          <Contact prefill={contact.prefill} onClose={() => setContact({ open: false })} />
        )}

        {landing !== "gone" && <Landing onDismiss={dismissLanding} leaving={landing === "leaving"} />}
      </div>
    </div>
  );
}
