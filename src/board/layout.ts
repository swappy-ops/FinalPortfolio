import type { BoardNode } from "../data/types";

/**
 * Static world layout, computed once for the whole tree.
 *
 * Mirrored horizontal tree: EXPLORE branches grow left of the root, GET-MADE
 * branches grow right, shared boxes (Writing) sit above. Rows stack by subtree
 * extent so no two boxes ever overlap; leaf-heavy sets (products, the 66-piece
 * archive) collapse into compact grid blocks.
 *
 * Positions never shift while exploring — zooming and revealing never reflow
 * the world, which keeps the visitor's sense of place.
 */

export type Dir = { dx: -1 | 0 | 1; dy: -1 | 0 | 1 };

export interface Box {
  id: string;
  x: number; // center
  y: number; // center
  w: number;
  h: number;
  depth: number;
  parentId: string | null;
  dir: Dir;
}

export interface TreeEdge {
  from: string;
  to: string;
  d: string;
}

export interface Layout {
  boxes: Map<string, Box>;
  edges: TreeEdge[];
  parents: Map<string, string | null>;
  nodeIndex: Map<string, BoardNode>;
  bounds: { minX: number; minY: number; maxX: number; maxY: number };
}

const GAP_X = 128; // gap along the growth direction
const GAP_Y = 36; // gap along the stacking direction
const CELL_GAP_X = 26;
const CELL_GAP_Y = 18;
const PIECE_COLS = 6;

const LEFT: Dir = { dx: -1, dy: 0 };
const RIGHT: Dir = { dx: 1, dy: 0 };
const TOP: Dir = { dx: 0, dy: -1 };
const CENTER: Dir = { dx: 0, dy: 0 };

function sizeOf(node: BoardNode): { w: number; h: number } {
  switch (node.kind) {
    case "root":
      return { w: 300, h: 96 };
    case "chapter":
      return { w: 232, h: 74 };
    case "service":
      return { w: 224, h: 70 };
    case "door":
      return { w: 190, h: 64 };
    case "artifact":
      return { w: 196, h: 56 };
    case "piece":
      return { w: 204, h: 52 };
    default:
      return { w: 214, h: 62 };
  }
}

interface GridSpec {
  cols: number;
  rows: number;
  cw: number;
  ch: number;
  blockW: number;
  blockH: number;
}

function gridSpec(children: BoardNode[], forcedCols?: number): GridSpec {
  const maxW = Math.max(...children.map((c) => sizeOf(c).w));
  const maxH = Math.max(...children.map((c) => sizeOf(c).h));
  const cw = maxW + CELL_GAP_X;
  const ch = maxH + CELL_GAP_Y;
  const cols = forcedCols ?? Math.max(2, Math.ceil(Math.sqrt(children.length)));
  const rows = Math.ceil(children.length / cols);
  return {
    cols,
    rows,
    cw,
    ch,
    blockW: cols * cw - CELL_GAP_X,
    blockH: rows * ch - CELL_GAP_Y,
  };
}

function isGrid(node: BoardNode, children: BoardNode[]): boolean {
  if (node.layout === "grid") return true;
  const allLeaves = children.every((c) => !c.children || c.children.length === 0);
  return allLeaves && children.length >= 4;
}

export function buildLayout(root: BoardNode): Layout {
  const boxes = new Map<string, Box>();
  const edges: TreeEdge[] = [];
  const parents = new Map<string, string | null>();
  const nodeIndex = new Map<string, BoardNode>();

  const setBox = (
    node: BoardNode,
    x: number,
    y: number,
    depth: number,
    dir: Dir,
    parentId: string | null,
  ) => {
    const { w, h } = sizeOf(node);
    boxes.set(node.id, { id: node.id, x, y, w, h, depth, parentId, dir });
    parents.set(node.id, parentId);
    nodeIndex.set(node.id, node);
  };

  const link = (from: Box, to: Box, dir: Dir) => {
    let x1 = from.x;
    let y1 = from.y;
    let x2 = to.x;
    let y2 = to.y;
    if (dir.dx === -1) {
      x1 = from.x - from.w / 2;
      x2 = to.x + to.w / 2;
    } else if (dir.dx === 1) {
      x1 = from.x + from.w / 2;
      x2 = to.x - to.w / 2;
    } else if (dir.dy === -1) {
      y1 = from.y - from.h / 2;
      y2 = to.y + to.h / 2;
    } else {
      y1 = from.y + from.h / 2;
      y2 = to.y - to.h / 2;
    }
    const horiz = dir.dx !== 0;
    const c1x = horiz ? x1 + (x2 - x1) * 0.45 : x1;
    const c1y = horiz ? y1 : y1 + (y2 - y1) * 0.45;
    const c2x = horiz ? x2 - (x2 - x1) * 0.45 : x2;
    const c2y = horiz ? y2 : y2 - (y2 - y1) * 0.45;
    edges.push({
      from: from.id,
      to: to.id,
      d: `M ${x1} ${y1} C ${c1x} ${c1y}, ${c2x} ${c2y}, ${x2} ${y2}`,
    });
  };

  /** Extent of a subtree along the axis perpendicular to its growth direction. */
  const spanCache = new Map<string, number>();
  const spanOf = (node: BoardNode, dir: Dir): number => {
    const key = `${node.id}|${dir.dx},${dir.dy}`;
    const hit = spanCache.get(key);
    if (hit !== undefined) return hit;
    const horiz = dir.dx !== 0;
    const own = horiz ? sizeOf(node).h : sizeOf(node).w;
    const children = node.children ?? [];
    let extent = 0;
    if (children.length > 0) {
      if (isGrid(node, children)) {
        const g = gridSpec(children, node.layout === "grid" ? PIECE_COLS : undefined);
        extent = horiz ? g.blockH : g.blockW;
      } else {
        extent =
          children.reduce((a, c) => a + spanOf(c, dir), 0) + GAP_Y * (children.length - 1);
      }
    }
    const value = Math.max(own, extent);
    spanCache.set(key, value);
    return value;
  };

  const place = (node: BoardNode, box: Box, depth: number, dir: Dir) => {
    const children = node.children ?? [];
    if (children.length === 0) return;
    if (isGrid(node, children)) {
      placeGrid(node, box, children, depth, dir);
    } else {
      placeStack(node, box, children, depth, dir);
    }
  };

  const placeStack = (
    parent: BoardNode,
    pBox: Box,
    children: BoardNode[],
    depth: number,
    dir: Dir,
  ) => {
    const horiz = dir.dx !== 0;
    const spans = children.map((c) => spanOf(c, dir));
    const total = spans.reduce((a, b) => a + b, 0) + GAP_Y * (children.length - 1);
    let cursor = horiz ? pBox.y - total / 2 : pBox.x - total / 2;
    children.forEach((child, i) => {
      const s = spans[i];
      const { w, h } = sizeOf(child);
      let cx: number;
      let cy: number;
      if (horiz) {
        cy = cursor + s / 2;
        cursor += s + GAP_Y;
        cx = pBox.x + dir.dx * (pBox.w / 2 + GAP_X + w / 2);
      } else {
        cx = cursor + s / 2;
        cursor += s + GAP_Y;
        cy = pBox.y + dir.dy * (pBox.h / 2 + GAP_X + h / 2);
      }
      setBox(child, cx, cy, depth, dir, parent.id);
      const cb = boxes.get(child.id)!;
      link(pBox, cb, dir);
      place(child, cb, depth + 1, dir);
    });
  };

  const placeGrid = (
    parent: BoardNode,
    pBox: Box,
    children: BoardNode[],
    depth: number,
    dir: Dir,
  ) => {
    const g = gridSpec(children, parent.layout === "grid" ? PIECE_COLS : undefined);
    const horiz = dir.dx !== 0;
    let blockCx: number;
    let blockCy: number;
    if (horiz) {
      const nearEdge = pBox.x + dir.dx * (pBox.w / 2 + GAP_X);
      blockCx = nearEdge + (dir.dx * g.blockW) / 2;
      blockCy = pBox.y;
    } else {
      const nearEdge = pBox.y + dir.dy * (pBox.h / 2 + GAP_X);
      blockCy = nearEdge + (dir.dy * g.blockH) / 2;
      blockCx = pBox.x;
    }

    children.forEach((child, i) => {
      const row = Math.floor(i / g.cols);
      const col = i % g.cols;
      // First child sits nearest the parent's edge.
      const ordCol = horiz ? (dir.dx === -1 ? g.cols - 1 - col : col) : col;
      const ordRow = horiz ? row : dir.dy === -1 ? g.rows - 1 - row : row;
      const cellCx = blockCx - g.blockW / 2 + ordCol * g.cw + g.cw / 2;
      const cellCy = blockCy - g.blockH / 2 + ordRow * g.ch + g.ch / 2;
      setBox(child, cellCx, cellCy, depth, dir, parent.id);
      const cb = boxes.get(child.id)!;
      link(pBox, cb, dir);
      place(child, cb, depth + 1, dir);
    });
  };

  // ── root ────────────────────────────────────────────────────────────────
  setBox(root, 0, 0, 0, CENTER, null);
  const rootBox = boxes.get(root.id)!;
  const rootChildren = root.children ?? [];
  const explore = rootChildren.filter((c) => c.lens === "explore");
  const made = rootChildren.filter((c) => c.lens === "getmade");
  const shared = rootChildren.filter((c) => c.lens === "shared");

  // LEFT — explore chapters stacked in rows.
  {
    const spans = explore.map((c) => spanOf(c, LEFT));
    const total = spans.reduce((a, b) => a + b, 0) + GAP_Y * Math.max(0, explore.length - 1);
    let cursor = rootBox.y - total / 2;
    explore.forEach((chapter, i) => {
      const s = spans[i];
      const cy = cursor + s / 2;
      cursor += s + GAP_Y;
      const { w } = sizeOf(chapter);
      const cx = rootBox.x - rootBox.w / 2 - GAP_X - w / 2;
      setBox(chapter, cx, cy, 1, LEFT, root.id);
      const cb = boxes.get(chapter.id)!;
      link(rootBox, cb, LEFT);
      place(chapter, cb, 2, LEFT);
    });
  }

  // RIGHT — get-made services as a grid block.
  if (made.length > 0) {
    placeGrid(root, rootBox, made, 1, RIGHT);
  }

  // TOP — shared boxes (Writing).
  if (shared.length > 0) {
    const spans = shared.map((c) => spanOf(c, TOP));
    const total = spans.reduce((a, b) => a + b, 0) + GAP_Y * Math.max(0, shared.length - 1);
    let cursor = rootBox.x - total / 2;
    shared.forEach((node, i) => {
      const s = spans[i];
      const cx = cursor + s / 2;
      cursor += s + GAP_Y;
      const { h } = sizeOf(node);
      const cy = rootBox.y - rootBox.h / 2 - GAP_X - h / 2;
      setBox(node, cx, cy, 1, TOP, root.id);
      const cb = boxes.get(node.id)!;
      link(rootBox, cb, TOP);
      place(node, cb, 2, TOP);
    });
  }

  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const b of boxes.values()) {
    minX = Math.min(minX, b.x - b.w / 2);
    maxX = Math.max(maxX, b.x + b.w / 2);
    minY = Math.min(minY, b.y - b.h / 2);
    maxY = Math.max(maxY, b.y + b.h / 2);
  }

  return {
    boxes,
    edges,
    parents,
    nodeIndex,
    bounds: { minX, minY, maxX, maxY },
  };
}

/** Visible set: the focus path, plus each path node's children. */
export function visibleSet(layout: Layout, focusId: string): Set<string> {
  const visible = new Set<string>();
  const chain: string[] = [];
  let cursor: string | null = focusId;
  while (cursor) {
    chain.push(cursor);
    cursor = layout.parents.get(cursor) ?? null;
  }
  for (const id of chain) {
    visible.add(id);
    for (const [childId, parent] of layout.parents) {
      if (parent === id) visible.add(childId);
    }
  }
  return visible;
}

/** Boxes forming the focus path root → focus, in order. */
export function focusChain(layout: Layout, focusId: string): string[] {
  const chain: string[] = [];
  let cursor: string | null = focusId;
  while (cursor) {
    chain.push(cursor);
    cursor = layout.parents.get(cursor) ?? null;
  }
  return chain.reverse();
}
