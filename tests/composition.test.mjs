/* Regression tests for the Universe centre and its label placement.

   Run with:  npm test        (Node 22.18+ strips the TypeScript types)

   These cover the two failures the redesign fixed:
   - the name was drawn at a fixed screen size over a world-space glow that
     collapsed to a few pixels at the overview zoom;
   - galaxy labels were always tried on the right of their node, so every
     galaxy on the left half pointed its label through the name.

   The renderer measures the real font; the tests use conservative upper
   bounds for the advance widths, so a pass here means the real layout has
   at least as much room. */

import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import {
  BEACON_RING,
  GALAXY_RING,
  GALAXY_SLOTS,
  MIN_GALAXY_SCREEN_R,
  corePlate,
  fitZoom,
  galaxyScreenPos,
  labelSide,
  nameSizeFor,
  placeLabel,
  rectsOverlap,
} from "../src/universe/layout.ts";

const RADIUS = BEACON_RING + 320;
const NAME = "Swapnil S. Karki";

const VIEWPORTS = [
  { name: "mobile 360", w: 360, h: 800 },
  { name: "mobile 390", w: 390, h: 844 },
  { name: "mobile 430", w: 430, h: 932 },
  { name: "desktop 1366", w: 1366, h: 768 },
  { name: "desktop 1440", w: 1440, h: 900 },
];

/* Instrument Serif italic sets this string at roughly 0.38em per glyph;
   0.42 is a safe upper bound. JetBrains Mono at 0.12em tracking is 0.72em
   per glyph; 0.75 is a safe upper bound. */
const nameWidth = (size) => NAME.length * size * 0.42;
const labelWidth = (text, size) => text.length * size * 0.75;

const GALAXY_LABELS = {
  "galaxy-amity": "AMITY",
  "galaxy-edc": "EXPERIENCE DESIGN CLUB",
  "galaxy-work": "PROFESSIONAL EXPERIENCE",
  "galaxy-writing": "THE DAYBOOK",
  "galaxy-products": "PRODUCTS & SYSTEMS",
  "galaxy-research": "KASAR DEVI RESEARCH",
  "galaxy-creative": "CREATIVE PRACTICE",
};

function layoutFor(w, h) {
  const k = fitZoom(w, h, RADIUS);
  const nameSize = nameSizeFor(w);
  const plate = corePlate(w, nameSize, nameWidth(nameSize));
  const coreX = w / 2;
  const coreY = h / 2;
  const keepOut = {
    x1: coreX - plate.nameW / 2 - 12,
    y1: coreY - plate.nameH / 2 - 10,
    x2: coreX + plate.nameW / 2 + 12,
    y2: coreY + plate.nameH / 2 + 10,
  };
  return { k, nameSize, plate, coreX, coreY, keepOut };
}

test("the name stays readable at every width", () => {
  for (const v of VIEWPORTS) {
    const size = nameSizeFor(v.w);
    assert.ok(size >= 25, `${v.name}: name is ${size}px, below the 25px floor`);
    assert.ok(size <= 34, `${v.name}: name is ${size}px, above the 34px cap`);
  }
});

test("the corona encloses the name with breathing room", () => {
  for (const v of VIEWPORTS) {
    const { plate } = layoutFor(v.w, v.h);
    assert.ok(
      plate.rx * 2 >= plate.nameW + 40,
      `${v.name}: corona ${plate.rx * 2}px does not clear the ${plate.nameW}px name`,
    );
    assert.ok(plate.ry * 2 >= plate.nameH + 40, `${v.name}: corona is too shallow`);
  }
});

test("the corona never overflows the viewport", () => {
  for (const v of VIEWPORTS) {
    const { plate } = layoutFor(v.w, v.h);
    assert.ok(plate.rx * 2 <= v.w, `${v.name}: corona ${plate.rx * 2}px wider than ${v.w}px`);
  }
});

test("the galaxy ring stays legible at the overview zoom", () => {
  for (const v of VIEWPORTS) {
    const { k, plate } = layoutFor(v.w, v.h);
    const ringR = GALAXY_RING * k;
    assert.ok(
      ringR >= MIN_GALAXY_SCREEN_R - 0.001,
      `${v.name}: galaxy ring is ${ringR.toFixed(1)}px, below the ${MIN_GALAXY_SCREEN_R}px floor`,
    );
    assert.ok(
      ringR > plate.rx,
      `${v.name}: the corona (${plate.rx.toFixed(1)}px) swallows the galaxy ring (${ringR.toFixed(1)}px)`,
    );
  }
});

test("desktop still frames the whole atlas", () => {
  for (const v of VIEWPORTS.filter((x) => x.w >= 1366)) {
    const { k } = layoutFor(v.w, v.h);
    assert.ok(
      BEACON_RING * k <= v.w / 2,
      `${v.name}: the beacon ring is off screen at the overview zoom`,
    );
  }
});

test("labels are placed away from the centre", () => {
  assert.equal(labelSide(900, 500), "right");
  assert.equal(labelSide(100, 500), "left");
  assert.equal(labelSide(505, 500), "right");
});

test("no galaxy label crosses the name at the initial zoom", () => {
  for (const v of VIEWPORTS) {
    const { k, plate, coreX, coreY, keepOut } = layoutFor(v.w, v.h);
    const size = v.w < 700 ? 10.5 : 12;
    const gap = v.w < 700 ? 14 : 18;
    const placed = [];
    for (const slot of GALAXY_SLOTS) {
      const text = GALAXY_LABELS[slot.id];
      const pos = galaxyScreenPos(slot.id, k, v.w, v.h);
      const spot = placeLabel({
        nodeX: pos.x,
        nodeY: pos.y,
        textW: labelWidth(text, size),
        textH: size + 5,
        gap,
        coreX,
        keepOut,
        viewW: v.w,
        placed,
      });
      if (!spot) continue;
      placed.push(spot.box);
      assert.ok(
        !rectsOverlap(spot.box, keepOut),
        `${v.name}: "${text}" overlaps the name`,
      );
      assert.ok(
        spot.box.x1 >= 0 && spot.box.x2 <= v.w,
        `${v.name}: "${text}" runs off the viewport`,
      );
    }
    assert.ok(
      placed.length >= 5,
      `${v.name}: only ${placed.length} of ${GALAXY_SLOTS.length} galaxy labels could be placed`,
    );
    assert.ok(plate.rx > 0);
  }
});

test("the timeline carries no numerical tick labels", () => {
  const src = readFileSync(
    fileURLToPath(new URL("../src/universe/Timeline.tsx", import.meta.url)),
    "utf8",
  );
  const tick = src.slice(src.indexOf("u-timeline__tick"));
  assert.ok(!/<b>/.test(tick), "the tick span still renders a year figure");
  assert.ok(/<i \/>/.test(tick), "the tick marks themselves were removed");
});
