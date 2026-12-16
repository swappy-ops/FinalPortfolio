/* Shared composition math for THE UNIVERSE's centre.

   The centre used to be two unrelated systems: a world-space disc
   (drawR 64, glow 130) and a name drawn at a fixed 30px in screen space.
   At the overview zoom the glow collapsed to a handful of pixels under a
   200px word, and galaxy labels were always tried on the right of their
   node — toward the middle for every galaxy on the left half — so they ran
   straight through the name.

   The centre is now one coordinated system: the name's measured width sets
   the corona, the corona sets the keep-out that constellation lines are
   clipped against, and the same keep-out is seeded into the label
   placement. Everything here is pure so the geometry can be tested without
   a canvas. */

export const GALAXY_RING = 1280;
export const BEACON_RING = 1820;
/** The galaxy ring is a slight ellipse, as it is on the Map board. */
export const GALAXY_Y_SQUASH = 0.92;

/* Explicit, deterministic galaxy slots. The ring is split the way the Map
   board is split, so switching views keeps the same geography: WORK domains
   sit on the RIGHT half (angles -90…90), PERSONAL domains on the LEFT half
   (90…270), and the Daybook sits at the bottom-right where the Map puts
   Writing. Angles are degrees on the galaxy ring. The slots are also spread
   far enough apart that no galaxy label is swallowed by a neighbour's label
   (the renderer drops a label it cannot place). */
export const GALAXY_SLOTS: Array<{ id: string; angle: number }> = [
  // work — right half
  { id: "galaxy-amity", angle: -70 },
  { id: "galaxy-edc", angle: -25 },
  { id: "galaxy-work", angle: 20 },
  // writing — bottom-right, below the work side (as on the Map)
  { id: "galaxy-writing", angle: 65 },
  // personal — left half
  { id: "galaxy-products", angle: 115 },
  { id: "galaxy-research", angle: 160 },
  { id: "galaxy-creative", angle: 205 },
];

/** The galaxy ring must never read smaller than this on screen. Below it the
    ring crowds the name and no galaxy label can be placed beside its node,
    which is what a portrait phone used to do: the whole atlas shrank into a
    stamp in the middle of the viewport. */
export const MIN_GALAXY_SCREEN_R = 150;

export interface Plate {
  nameSize: number;
  nameW: number;
  nameH: number;
  rx: number; // corona semi-axis, x
  ry: number; // corona semi-axis, y
  outer: number; // outermost orbital ring, as a multiple of the corona
}

export interface LabelBox {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

export interface LabelPlacement {
  x: number;
  y: number;
  align: "left" | "right";
  box: LabelBox;
}

/** The name is the focal point at every width: never smaller than 25px, and
    it grows with the viewport up to 34px rather than being shrunk to fit. */
export function nameSizeFor(w: number): number {
  return Math.round(Math.min(34, Math.max(25, w * 0.07)));
}

/** The corona is derived from the name, not from a fixed world radius, so
    the light always encloses the word with the same breathing room. */
export function corePlate(w: number, nameSize: number, nameW: number): Plate {
  const padX = Math.min(44, Math.max(22, w * 0.055));
  const rx = nameW / 2 + padX;
  const ry = Math.max(52, rx * 0.55);
  return { nameSize, nameW, nameH: nameSize * 0.92, rx, ry, outer: 1.18 };
}

/** Overview zoom: fit the whole atlas, but never let the galaxy ring fall
    below MIN_GALAXY_SCREEN_R. On a portrait phone the full fit is
    width-bound and leaves the universe as a small island in a tall
    viewport; the floor trades the outermost beacons (still reachable by
    pan, minimap, search and the a11y nav) for a legible centre. */
export function fitZoom(w: number, h: number, radius: number): number {
  const kFull = Math.min(w / (2 * radius * 1.3), h / (2 * radius * 1.04));
  return Math.max(kFull, MIN_GALAXY_SCREEN_R / GALAXY_RING);
}

/** Labels sit on the side of their node that faces away from the centre. */
export function labelSide(bodyX: number, coreX: number, deadzone = 10): "left" | "right" {
  return bodyX < coreX - deadzone ? "left" : "right";
}

/** Screen position of a galaxy slot at a given zoom. The scene applies the
    same ring and vertical squash, so this is the position the renderer
    labels. */
export function galaxyScreenPos(
  id: string,
  k: number,
  w: number,
  h: number,
): { x: number; y: number } {
  const slot = GALAXY_SLOTS.find((s) => s.id === id) ?? GALAXY_SLOTS[0];
  const a = (slot.angle * Math.PI) / 180;
  return {
    x: w / 2 + Math.cos(a) * GALAXY_RING * k,
    y: h / 2 + Math.sin(a) * GALAXY_RING * GALAXY_Y_SQUASH * k,
  };
}

export function rectsOverlap(a: LabelBox, b: LabelBox, pad = 0): boolean {
  return a.x1 < b.x2 + pad && a.x2 > b.x1 - pad && a.y1 < b.y2 + pad && a.y2 > b.y1 - pad;
}

/** Place one label: outward from the centre first, then above or below the
    node, then inward. A placement that would cross the core keep-out, the
    viewport edge or an already placed label is rejected; null means the
    label is dropped at this zoom (hover and selection still show it). */
export function placeLabel(opts: {
  nodeX: number;
  nodeY: number;
  textW: number;
  textH: number;
  gap: number;
  coreX: number;
  keepOut: LabelBox;
  viewW: number;
  placed: LabelBox[];
  margin?: number;
}): LabelPlacement | null {
  const { nodeX, nodeY, textW, textH, gap, coreX, keepOut, viewW, placed } = opts;
  const margin = opts.margin ?? 4;
  const outward = labelSide(nodeX, coreX);

  const accept = (x1: number, y1: number, align: "left" | "right"): LabelPlacement | null => {
    const box = { x1, y1, x2: x1 + textW, y2: y1 + textH };
    if (box.x1 < margin || box.x2 > viewW - margin) return null;
    if (rectsOverlap(box, keepOut, 6)) return null;
    if (placed.some((p) => rectsOverlap(box, p, 3))) return null;
    return { x: align === "right" ? x1 + textW : x1, y: y1 + textH / 2, align, box };
  };

  const outwardLeft = outward === "left";
  const side = (left: boolean) =>
    accept(left ? nodeX - gap - textW : nodeX + gap, nodeY - textH / 2, left ? "right" : "left");

  /* 1. outward, away from the centre */
  const out = side(outwardLeft);
  if (out) return out;
  /* 2. tangential: above, then below, centred on the node and nudged into
        the viewport. Keeps a label at its node's radius instead of pointing
        it at the centre. */
  const maxX1 = viewW - margin - textW;
  if (maxX1 >= margin) {
    const x1 = Math.min(Math.max(nodeX - textW / 2, margin), maxX1);
    for (const dy of [-1, 1]) {
      const y1 = dy < 0 ? nodeY - gap - textH : nodeY + gap;
      const hit = accept(x1, y1, "left");
      if (hit) return hit;
    }
  }
  /* 3. inward, only if it clears the keep-out */
  return side(!outwardLeft);
}
