/* THE UNIVERSE — canvas renderer. An astronomical atlas with bitmap
   manners: dithered starfields, blocky pixel bodies, hairline orbits,
   monospace labels.

   Information density is progressive: the overview shows only galaxies,
   the core and the beacons. Solar systems resolve as you approach a
   galaxy, planets as you approach a system, moons and artefact labels
   only at planet scale. Zoom is not decoration — it is the disclosure
   mechanism. Selection overrides density: whatever is in the focus
   chain is drawn regardless of zoom, and its relationships animate. */

import type { Body, Scene } from "./scene";
import {
  corePlate,
  nameSizeFor,
  placeLabel,
  type LabelBox,
  type Plate,
} from "./layout";

export interface Camera {
  x: number;
  y: number;
  k: number;
}

export interface DrawContext {
  ctx: CanvasRenderingContext2D;
  scene: Scene;
  cam: Camera;
  w: number;
  h: number;
  time: number;
  hoverId: string | null;
  selectedId: string | null;
  chainSet: Set<string>;
  relatedSet: Set<string>; // every entity related to the selection (CROSS_LINKS + entityCrossLinks)
  alphaOf: (b: Body) => number; // combined timeline+layer alpha, 0..1
  reducedMotion: boolean;
}

const TAU = Math.PI * 2;
const INK = "232, 228, 216";
/* Selection uses the site's Ember accent; hover stays distinct in Ember-hi. */
const ACCENT = "228, 87, 46";
const HOVER = "240, 122, 68";
/* The centre's light: warm amber, the same family as the core glow it
   replaces, kept low enough that the name stays the brightest thing. */
const CORE_WARM = "255, 214, 150";
const CORE_HOT = "255, 236, 200";
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

const coreNameFont = (size: number) =>
  `italic 400 ${size}px "Instrument Serif", "Iowan Old Style", Palatino, Georgia, serif`;

/* The plate measured on the last frame. Hit testing runs outside the render
   loop, so it reads this instead of measuring the name again. */
let lastPlate: Plate | null = null;

export function currentCorePlate(): Plate | null {
  return lastPlate;
}

/* layer thresholds — the disclosure schedule. Overview: galaxies only.
   Galaxy focus: systems + planets. System focus: planets in detail.
   Planet focus: moons and artefacts. */
const L = {
  galaxyLinks: (k: number) => clamp01(1 - (k - 0.3) / 0.22),
  systems: (k: number) => clamp01((k - 0.3) / 0.2),
  planets: (k: number) => clamp01((k - 0.42) / 0.24),
  moons: (k: number) => clamp01((k - 1.6) / 0.6),
  pieces: (k: number) => clamp01((k - 0.5) / 0.28),
  planetLabels: (k: number) => clamp01((k - 0.6) / 0.3),
  pieceLabels: (k: number) => clamp01((k - 1.4) / 0.4),
  galaxyCloud: (k: number) => Math.max(0.18, 1 - (k - 0.45) / 0.5),
};

/* ── deterministic decorations ─────────────────────────────────────────── */

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const StarTileCache = new Map<string, HTMLCanvasElement>();

export function makeStarTile(size: number, stars: number, seed: number, bright: number): HTMLCanvasElement {
  const key = `${size}:${stars}:${seed}:${bright}`;
  const cached = StarTileCache.get(key);
  if (cached) return cached;
  const tile = document.createElement("canvas");
  tile.width = tile.height = size;
  const c = tile.getContext("2d")!;
  const rand = mulberry32(seed);
  for (let i = 0; i < stars; i++) {
    const x = Math.floor(rand() * size);
    const y = Math.floor(rand() * size);
    const b = rand();
    if (b < 0.62) c.fillStyle = `rgba(220, 224, 235, ${0.16 * bright})`;
    else if (b < 0.9) c.fillStyle = `rgba(220, 224, 235, ${0.34 * bright})`;
    else c.fillStyle = `rgba(255, 229, 180, ${0.5 * bright})`;
    if (b > 0.965) {
      c.fillRect(x - 1, y, 3, 1);
      c.fillRect(x, y - 1, 1, 3);
    } else {
      c.fillRect(x, y, b > 0.8 ? 2 : 1, b > 0.8 ? 2 : 1);
    }
  }
  StarTileCache.set(key, tile);
  return tile;
}

/* per-galaxy scatter motifs — each domain gets a distinct silhouette */
const ScatterDots: Map<string, Array<{ x: number; y: number; s: number; a: number }>> = new Map();

export function ensureScatter(scene: Scene): void {
  if (ScatterDots.size) return;
  const motifs = ["ellipse", "ring", "bar", "spiral", "core", "wide", "cluster"];
  let gi = 0;
  scene.galaxies.forEach((g) => {
    const rand = mulberry32(91000 + gi * 977);
    const dots: Array<{ x: number; y: number; s: number; a: number }> = [];
    const motif = motifs[gi % motifs.length];
    const n = motif === "cluster" ? 70 : 64;
    for (let i = 0; i < n; i++) {
      let x = 0;
      let y = 0;
      const r = rand();
      switch (motif) {
        case "ellipse": {
          const a = rand() * TAU;
          const rr = 60 + r * 190;
          x = Math.cos(a) * rr;
          y = Math.sin(a) * rr * 0.55;
          break;
        }
        case "ring": {
          const a = rand() * TAU;
          const rr = 175 + r * 60;
          x = Math.cos(a) * rr;
          y = Math.sin(a) * rr;
          break;
        }
        case "bar": {
          const t = (rand() - 0.5) * 440;
          x = t;
          y = t * 0.32 + (rand() - 0.5) * 46;
          break;
        }
        case "spiral": {
          const arm = i % 2;
          const a = rand() * 2.4 + arm * Math.PI;
          const rr = 40 + r * 205;
          x = Math.cos(a) * rr;
          y = Math.sin(a) * rr * 0.8;
          break;
        }
        case "core": {
          const a = rand() * TAU;
          const rr = 30 + r * 120;
          x = Math.cos(a) * rr;
          y = Math.sin(a) * rr * 0.7;
          break;
        }
        case "wide": {
          const a = rand() * TAU;
          const rr = 60 + Math.pow(r, 0.6) * 230;
          x = Math.cos(a) * rr;
          y = Math.sin(a) * rr * 0.75;
          break;
        }
        default: {
          const a = rand() * TAU;
          const rr = 25 + Math.pow(rand(), 0.5) * 210;
          x = Math.cos(a) * rr;
          y = Math.sin(a) * rr;
        }
      }
      dots.push({ x, y, s: rand() > 0.82 ? 3 : 2, a: 0.16 + rand() * 0.3 });
    }
    ScatterDots.set(g.id, dots);
    gi += 1;
  });
}

/* nebula dither-dot halos, one set per galaxy */
const NebulaDots: Map<string, Array<{ x: number; y: number; s: number; a: number }>> = new Map();

export function ensureNebulae(scene: Scene): void {
  if (NebulaDots.size) return;
  let gi = 0;
  scene.galaxies.forEach((g) => {
    const rand = mulberry32(73000 + gi * 613);
    const dots: Array<{ x: number; y: number; s: number; a: number }> = [];
    for (let i = 0; i < 46; i++) {
      const a = rand() * TAU;
      const rr = Math.pow(rand(), 0.7) * 330;
      dots.push({
        x: Math.cos(a) * rr,
        y: Math.sin(a) * rr * 0.6,
        s: 3 + Math.floor(rand() * 4),
        a: 0.02 + rand() * 0.05,
      });
    }
    NebulaDots.set(g.id, dots);
    gi += 1;
  });
}

/* ── projection ────────────────────────────────────────────────────────── */

export function worldToScreen(d: DrawContext, x: number, y: number): [number, number] {
  return [(x - d.cam.x) * d.cam.k + d.w / 2, (y - d.cam.y) * d.cam.k + d.h / 2];
}

/* ── pixel bodies ──────────────────────────────────────────────────────── */

function pixelCircle(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, unit: number): void {
  const s = Math.max(1, Math.round(r / unit));
  for (let dy = -s; dy <= s; dy++) {
    for (let dx = -s; dx <= s; dx++) {
      if (dx * dx + dy * dy <= s * s) {
        ctx.fillRect(x + dx * unit - unit / 2, y + dy * unit - unit / 2, unit, unit);
      }
    }
  }
}

function hsl(h: number, s: number, l: number, a = 1): string {
  return `hsla(${h}, ${s}%, ${l}%, ${a})`;
}

/* ── main entry ────────────────────────────────────────────────────────── */

export function drawUniverse(d: DrawContext): void {
  const { ctx, cam, w, h, time } = d;
  ctx.save();
  ctx.fillStyle = "#04060c";
  ctx.fillRect(0, 0, w, h);

  /* starfield — two parallax layers, screen-space tiled */
  drawStars(d, 0.045, 0.55, 512, 130, 11);
  drawStars(d, 0.1, 0.9, 512, 90, 23);

  /* the centre's geometry is screen-space, like the name it holds. It is
     painted under the world so a galaxy that drifts into the corona at low
     zoom stays in front of the light. */
  const plate = measurePlate(d);
  lastPlate = plate;
  drawCorePlate(d, plate);

  /* world space */
  ctx.translate(w / 2, h / 2);
  ctx.scale(cam.k, cam.k);
  ctx.translate(-cam.x, -cam.y);
  const hair = 1 / cam.k;

  drawNebulae(d);
  /* every line pass is clipped out of the centre, so no constellation line
     can cross the name at any zoom */
  withCoreVoid(d, plate, () => {
    drawGalaxyLinks(d, hair);
    drawBodyLinksStatic(d, hair);
    drawOrbits(d, hair);
  });
  drawGalaxies(d, time);
  drawSystems(d, hair);
  drawPlanets(d, time);
  drawMoons(d);
  drawPieces(d);
  drawBeacons(d, time);
  withCoreVoid(d, plate, () => drawSelectionRelations(d, hair, time));

  ctx.restore();

  /* screen space: labels, then the name on top of everything */
  drawLabels(d, plate);
  drawCoreName(d, plate);
  drawReticle(d, time, plate);
}

/* ── the centre ────────────────────────────────────────────────────────── */

function measurePlate(d: DrawContext): Plate {
  const { ctx, w } = d;
  const nameSize = nameSizeFor(w);
  ctx.save();
  ctx.font = coreNameFont(nameSize);
  const nameW = ctx.measureText(d.scene.core.label).width;
  ctx.restore();
  return corePlate(w, nameSize, nameW);
}

/** Clip a world-space pass out of the core's ellipse (even-odd hole). */
function withCoreVoid(d: DrawContext, plate: Plate, pass: () => void): void {
  const { ctx, scene, cam } = d;
  ctx.save();
  ctx.beginPath();
  ctx.rect(-1e6, -1e6, 2e6, 2e6);
  ctx.ellipse(scene.core.x, scene.core.y, (plate.rx * 1.04) / cam.k, (plate.ry * 1.04) / cam.k, 0, 0, TAU);
  ctx.clip("evenodd");
  pass();
  ctx.restore();
}

/* Deterministic decorations for the centre: a few specks inside the corona
   and a handful of satellites on the orbital rings. Normalised to the
   corona, so they scale with the name at every viewport. */
const CORE_SPECKS = (() => {
  const rand = mulberry32(4242);
  const out: Array<{ x: number; y: number; s: number; a: number }> = [];
  for (let i = 0; i < 16; i++) {
    const a = rand() * TAU;
    const r = 0.5 + rand() * 0.66;
    out.push({
      x: Math.cos(a) * r,
      y: Math.sin(a) * r,
      s: rand() > 0.72 ? 2 : 1,
      a: 0.16 + rand() * 0.3,
    });
  }
  return out;
})();

const CORE_SATELLITES: Array<{ ring: number; angle: number; r: number; warm: number }> = [
  { ring: 0.9, angle: -1.18, r: 2.6, warm: 1 },
  { ring: 0.9, angle: 1.34, r: 1.9, warm: 0.7 },
  { ring: 0.9, angle: 2.64, r: 2.2, warm: 0.85 },
  { ring: 1.18, angle: -2.06, r: 3, warm: 1 },
  { ring: 1.18, angle: 0.6, r: 2.2, warm: 0.75 },
  { ring: 1.18, angle: 2.96, r: 2.5, warm: 0.9 },
];

const CORE_TILT = -0.16;

function drawCorePlate(d: DrawContext, plate: Plate): void {
  const { ctx, scene } = d;
  const [sx, sy] = worldToScreen(d, scene.core.x, scene.core.y);
  const { rx, ry } = plate;
  if (sx < -rx * 2 || sx > d.w + rx * 2 || sy < -ry * 2 || sy > d.h + ry * 2) return;
  const pulse = d.reducedMotion ? 0.5 : (Math.sin(d.time / 1500) + 1) / 2;
  const squash = ry / rx;

  /* the light: an elliptical corona, not a dot under the word. The body is
     limb-brightened — brightest just inside its edge — so it reads as a
     luminous sphere with the name held in its darker middle. */
  ctx.save();
  ctx.translate(sx, sy);
  ctx.scale(1, squash);
  const halo = ctx.createRadialGradient(0, 0, 0, 0, 0, rx * 1.7);
  halo.addColorStop(0, `rgba(${CORE_WARM}, 0.16)`);
  halo.addColorStop(0.38, `rgba(${CORE_WARM}, 0.11)`);
  halo.addColorStop(0.66, `rgba(${CORE_WARM}, 0.05)`);
  halo.addColorStop(1, `rgba(${CORE_WARM}, 0)`);
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(0, 0, rx * 1.7, 0, TAU);
  ctx.fill();

  const body = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
  body.addColorStop(0, `rgba(${CORE_HOT}, ${0.1 + pulse * 0.02})`);
  body.addColorStop(0.5, `rgba(${CORE_WARM}, 0.12)`);
  body.addColorStop(0.82, `rgba(${CORE_WARM}, ${0.2 + pulse * 0.03})`);
  body.addColorStop(0.95, `rgba(${CORE_HOT}, 0.09)`);
  body.addColorStop(1, `rgba(${CORE_WARM}, 0)`);
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.arc(0, 0, rx, 0, TAU);
  ctx.fill();
  ctx.restore();

  /* orbital rings: hairline ellipses, the outer ones tilted so the centre
     reads as a body with orbits rather than a flat badge */
  const ring = (scale: number, alpha: number, tilt = 0) => {
    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(tilt);
    ctx.strokeStyle = `rgba(${CORE_WARM}, ${alpha})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx * scale, ry * scale, 0, 0, TAU);
    ctx.stroke();
    ctx.restore();
  };
  ring(0.9, 0.26);
  ring(1, 0.12);
  ring(1.06, 0.07, 0.3);
  ring(plate.outer, 0.1, CORE_TILT);

  /* a lit limb on the inner ring — the sun has a direction */
  ctx.save();
  ctx.translate(sx, sy);
  ctx.strokeStyle = `rgba(${CORE_HOT}, ${0.34 + pulse * 0.12})`;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.ellipse(0, 0, rx * 0.9, ry * 0.9, 0, Math.PI * 1.08, Math.PI * 1.92);
  ctx.stroke();
  ctx.restore();

  /* spokes from the inner ring to the outer one, at the outer satellites */
  ctx.save();
  ctx.translate(sx, sy);
  ctx.strokeStyle = `rgba(${CORE_WARM}, 0.07)`;
  ctx.lineWidth = 1;
  for (const s of CORE_SATELLITES) {
    if (s.ring < 1) continue;
    const a = s.angle + CORE_TILT;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * rx * 0.9, Math.sin(a) * ry * 0.9);
    ctx.lineTo(Math.cos(a) * rx * plate.outer, Math.sin(a) * ry * plate.outer);
    ctx.stroke();
  }
  ctx.restore();

  /* restrained starfield inside the light */
  for (const p of CORE_SPECKS) {
    ctx.fillStyle = `rgba(${CORE_HOT}, ${p.a})`;
    ctx.fillRect(sx + p.x * rx - p.s / 2, sy + p.y * ry - p.s / 2, p.s, p.s);
  }

  /* the satellites themselves */
  for (const s of CORE_SATELLITES) {
    const tilt = s.ring > 1 ? CORE_TILT : 0;
    const a = s.angle + tilt;
    const x = sx + Math.cos(a) * rx * s.ring;
    const y = sy + Math.sin(a) * ry * s.ring;
    ctx.fillStyle = `rgba(${CORE_WARM}, ${0.1 * s.warm})`;
    ctx.beginPath();
    ctx.arc(x, y, s.r * 2.6, 0, TAU);
    ctx.fill();
    ctx.fillStyle = `rgba(${CORE_HOT}, ${0.85 * s.warm})`;
    ctx.beginPath();
    ctx.arc(x, y, s.r, 0, TAU);
    ctx.fill();
  }
}

/* ── layers ────────────────────────────────────────────────────────────── */

function drawStars(d: DrawContext, parallax: number, bright: number, size: number, n: number, seed: number): void {
  const { ctx, cam, w, h } = d;
  const tile = makeStarTile(size, n, seed, bright);
  const ox = ((-cam.x * cam.k * parallax) % size + size) % size;
  const oy = ((-cam.y * cam.k * parallax) % size + size) % size;
  ctx.save();
  ctx.translate(ox, oy);
  const pattern = ctx.createPattern(tile, "repeat");
  if (pattern) {
    ctx.fillStyle = pattern;
    ctx.fillRect(-ox, -oy, w + size, h + size);
  }
  ctx.restore();
}

function drawNebulae(d: DrawContext): void {
  const { ctx, scene } = d;
  scene.galaxies.forEach((g) => {
    const dots = NebulaDots.get(g.id);
    if (!dots) return;
    ctx.fillStyle = hsl(g.hue, 45, 55);
    for (const p of dots) {
      ctx.globalAlpha = p.a;
      ctx.fillRect(g.x + p.x, g.y + p.y, p.s, p.s);
    }
  });
  ctx.globalAlpha = 1;
}

function drawGalaxyLinks(d: DrawContext, hair: number): void {
  const a = L.galaxyLinks(d.cam.k);
  if (a <= 0.01) return;
  const { ctx, scene } = d;
  /* unrelated galaxy links recede while an entity is selected */
  ctx.strokeStyle = `rgba(${INK}, ${0.16 * a * (d.selectedId ? 0.6 : 1)})`;
  ctx.lineWidth = hair;
  for (const l of scene.galaxyLinks) {
    const ga = scene.galaxies.get(l.a);
    const gb = scene.galaxies.get(l.b);
    if (!ga || !gb) continue;
    ctx.beginPath();
    const mx = (ga.x + gb.x) / 2;
    const my = (ga.y + gb.y) / 2;
    const dx = gb.x - ga.x;
    const dy = gb.y - ga.y;
    const nx = -dy * 0.12;
    const ny = dx * 0.12;
    ctx.moveTo(ga.x, ga.y);
    ctx.quadraticCurveTo(mx + nx, my + ny, gb.x, gb.y);
    ctx.stroke();
  }
}

function drawBodyLinksStatic(d: DrawContext, hair: number): void {
  const a = Math.min(L.planets(d.cam.k), 0.35);
  if (a <= 0.01) return;
  const { ctx, scene } = d;
  ctx.lineWidth = hair;
  ctx.setLineDash([4 * hair, 4 * hair]);
  for (const l of scene.bodyLinks) {
    /* links touching the selection are drawn by the animated selection pass;
       all other links dim so the constellation reads clearly */
    if (d.selectedId && (l.a === d.selectedId || l.b === d.selectedId)) continue;
    ctx.strokeStyle = `rgba(${INK}, ${d.selectedId ? a * 0.45 : a})`;
    const ba = scene.bodiesById.get(l.a);
    const bb = scene.bodiesById.get(l.b);
    if (!ba || !bb) continue;
    ctx.beginPath();
    ctx.moveTo(ba.x, ba.y);
    ctx.lineTo(bb.x, bb.y);
    ctx.stroke();
  }
  ctx.setLineDash([]);
}

function drawOrbits(d: DrawContext, hair: number): void {
  const { ctx, scene, cam } = d;
  const sysA = L.systems(cam.k);
  const plA = L.planets(cam.k);
  const moA = L.moons(cam.k);
  scene.systemsOf.forEach((systems, gid) => {
    const g = scene.galaxies.get(gid);
    if (!g) return;
    for (const s of systems) {
      const a = sysA * d.alphaOf(s);
      if (a <= 0.01) continue;
      ctx.strokeStyle = hsl(g.hue, 30, 60, 0.13 * a);
      ctx.lineWidth = hair;
      ctx.beginPath();
      ctx.arc(g.x, g.y, s.orbitR, 0, TAU);
      ctx.stroke();
    }
  });
  scene.planetsOf.forEach((planets, sid) => {
    const s = scene.bodiesById.get(sid);
    if (!s) return;
    const g = s.galaxyId ? scene.galaxies.get(s.galaxyId) : undefined;
    for (const p of planets) {
      const a = plA * d.alphaOf(p);
      if (a <= 0.01) continue;
      ctx.strokeStyle = hsl(g?.hue ?? 210, 30, 62, 0.14 * a);
      ctx.lineWidth = hair;
      ctx.beginPath();
      ctx.arc(s.x, s.y, p.orbitR, 0, TAU);
      ctx.stroke();
    }
  });
  if (moA > 0.01) {
    scene.moonsOf.forEach((moons, pid) => {
      const p = scene.bodiesById.get(pid);
      if (!p) return;
      for (const m of moons) {
        const a = moA * d.alphaOf(m);
        if (a <= 0.01) continue;
        ctx.strokeStyle = `rgba(${INK}, ${0.16 * a})`;
        ctx.lineWidth = hair;
        ctx.beginPath();
        ctx.arc(p.x, p.y, m.orbitR, 0, TAU);
        ctx.stroke();
      }
    });
  }
}

function drawGalaxies(d: DrawContext, time: number): void {
  const { ctx, scene, cam } = d;
  const cloudA = L.galaxyCloud(cam.k);
  ensureScatter(scene);
  ensureNebulae(scene);
  scene.galaxies.forEach((g) => {
    const alpha = d.alphaOf(g);
    if (alpha <= 0.01) return;
    const dots = ScatterDots.get(g.id) ?? [];
    const focused = d.chainSet.has(g.id);
    const ca = alpha * (focused ? Math.max(cloudA, 0.5) : cloudA);
    ctx.fillStyle = hsl(g.hue, 55, 68);
    for (const p of dots) {
      ctx.globalAlpha = p.a * ca;
      ctx.fillRect(g.x + p.x, g.y + p.y, p.s, p.s);
    }
    ctx.globalAlpha = 1;
    /* core glow */
    const grad = ctx.createRadialGradient(g.x, g.y, 0, g.x, g.y, 60);
    grad.addColorStop(0, hsl(g.hue, 70, 78, 0.5 * alpha));
    grad.addColorStop(1, hsl(g.hue, 70, 78, 0));
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(g.x, g.y, 60, 0, TAU);
    ctx.fill();
  });
  void time;
}

function drawSystems(d: DrawContext, hair: number): void {
  const { ctx, scene, cam } = d;
  const a = L.systems(cam.k);
  if (a <= 0.01) return;
  scene.systemsOf.forEach((systems) => {
    for (const s of systems) {
      const sa = a * d.alphaOf(s);
      if (sa <= 0.01) continue;
      const focused = d.chainSet.has(s.id);
      ctx.fillStyle = hsl(s.hue, 40, 72, (focused ? 0.95 : 0.55) * sa);
      /* square hub, rotated 45° — a collecting point, not a fake sun */
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.rotate(Math.PI / 4);
      const r = focused ? 7 : 5;
      ctx.fillRect(-r, -r, r * 2, r * 2);
      ctx.restore();
      void hair;
    }
  });
}

function drawPlanets(d: DrawContext, time: number): void {
  const { ctx, scene, cam } = d;
  const a = L.planets(cam.k);
  if (a <= 0.01) return;
  const collect: Body[] = [];
  scene.planetsOf.forEach((ps) => collect.push(...ps));
  scene.looseOf.forEach((ps) => collect.push(...ps));
  for (const p of collect) {
    const pa = a * d.alphaOf(p);
    if (pa <= 0.01) continue;
    const screenR = p.drawR * cam.k;
    const isSel = d.selectedId === p.id;
    const isHover = d.hoverId === p.id;
    const focused = d.chainSet.has(p.id) || isHover || isSel;
    const tint = isSel ? ACCENT : isHover ? HOVER : null;
    ctx.fillStyle = tint
      ? `rgba(${tint}, ${Math.max(pa, 0.95)})`
      : hsl(p.hue, focused ? 68 : 48, focused ? 70 : 60, focused ? Math.max(pa, 0.95) : 0.85 * pa);
    if (screenR < 2.4) {
      ctx.fillRect(p.x - 1, p.y - 1, 2, 2);
    } else if (screenR < 5) {
      const s = Math.max(1, screenR);
      ctx.fillRect(p.x - s / 2, p.y - s / 2, s, s);
    } else {
      pixelCircle(ctx, p.x, p.y, p.drawR, Math.max(1.6, p.drawR / 6));
      /* terminator shading — light comes from the core of the universe */
      if (screenR > 9) {
        ctx.fillStyle = `rgba(4, 6, 12, ${0.35 * pa})`;
        const dx = p.x - 0;
        const dy = p.y - 0;
        const len = Math.hypot(dx, dy) || 1;
        pixelCircle(ctx, p.x + (dx / len) * p.drawR * 0.38, p.y + (dy / len) * p.drawR * 0.38, p.drawR * 0.72, Math.max(1.6, p.drawR / 6));
      }
    }
    /* bright ring for cross-linked objects */
    if (p.bright && !focused) {
      ctx.strokeStyle = `rgba(${INK}, ${0.4 * pa})`;
      ctx.lineWidth = 1 / cam.k;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.drawR + 4, 0, TAU);
      ctx.stroke();
    }
  }
  void time;
}

function drawMoons(d: DrawContext): void {
  const { ctx, scene, cam } = d;
  const a = L.moons(cam.k);
  if (a <= 0.01) return;
  scene.moonsOf.forEach((moons) => {
    for (const m of moons) {
      const ma = a * d.alphaOf(m);
      if (ma <= 0.01) continue;
      ctx.fillStyle = `rgba(${INK}, ${0.9 * ma})`;
      ctx.fillRect(m.x - 2, m.y - 2, 4, 4);
    }
  });
  void cam;
}

function drawPieces(d: DrawContext): void {
  const { ctx, scene, cam } = d;
  const writingFocused = d.chainSet.has("galaxy-writing");
  let a = L.pieces(cam.k);
  if (writingFocused) a = Math.max(a, 0.9);
  if (a <= 0.01) return;
  for (const p of scene.pieces) {
    const pa = a * d.alphaOf(p);
    if (pa <= 0.01) continue;
    const isSel = d.selectedId === p.id;
    const isHover = d.hoverId === p.id;
    ctx.fillStyle = isSel
      ? `rgba(${ACCENT}, ${pa})`
      : isHover
        ? `rgba(${HOVER}, ${pa})`
        : `rgba(214, 208, 188, ${0.62 * pa})`;
    const s = p.bright || isSel || isHover ? 4 : 3;
    ctx.fillRect(p.x - s / 2, p.y - s / 2, s, s);
  }
  void cam;
}

function drawBeacons(d: DrawContext, time: number): void {
  const { ctx, scene } = d;
  for (const b of scene.beacons) {
    const ba = d.alphaOf(b);
    if (ba <= 0.01) continue;
    const pulse = d.reducedMotion ? 0 : (Math.sin(time / 700 + b.x) + 1) / 2;
    ctx.save();
    ctx.translate(b.x, b.y);
    ctx.rotate(Math.PI / 4);
    ctx.strokeStyle = `rgba(${ACCENT}, ${0.85 * ba})`;
    ctx.lineWidth = 1.4 / d.cam.k;
    const r = b.drawR;
    ctx.strokeRect(-r, -r, r * 2, r * 2);
    ctx.strokeStyle = `rgba(${ACCENT}, ${(0.12 + pulse * 0.22) * ba})`;
    ctx.strokeRect(-r - 6 - pulse * 5, -r - 6 - pulse * 5, (r + 6 + pulse * 5) * 2, (r + 6 + pulse * 5) * 2);
    ctx.restore();
  }
}

/* selection: relationships animate — marching dashes toward every related
   entity from CROSS_LINKS / entityCrossLinks (not only planet-level links) */
function drawSelectionRelations(d: DrawContext, hair: number, time: number): void {
  const { ctx, scene, selectedId, relatedSet } = d;
  if (!selectedId) return;
  const sel = scene.bodiesById.get(selectedId);
  if (!sel) return;
  if (!relatedSet.size) return;
  ctx.strokeStyle = `rgba(${ACCENT}, 0.8)`;
  ctx.lineWidth = Math.max(hair, 1.1 / d.cam.k);
  ctx.setLineDash([7 / d.cam.k, 6 / d.cam.k]);
  ctx.lineDashOffset = d.reducedMotion ? 0 : -(time / 40) / d.cam.k;
  for (const id of relatedSet) {
    const b = scene.bodiesById.get(id);
    if (!b || b === sel) continue;
    ctx.strokeStyle = `rgba(${ACCENT}, 0.8)`;
    ctx.setLineDash([7 / d.cam.k, 6 / d.cam.k]);
    ctx.beginPath();
    ctx.moveTo(sel.x, sel.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();
    /* marker on the related body */
    ctx.setLineDash([]);
    ctx.strokeStyle = `rgba(${ACCENT}, 0.9)`;
    ctx.beginPath();
    ctx.arc(b.x, b.y, (b.drawR + 6), 0, TAU);
    ctx.stroke();
    ctx.setLineDash([7 / d.cam.k, 6 / d.cam.k]);
  }
  ctx.setLineDash([]);
}

/* ── screen-space passes ───────────────────────────────────────────────── */

function labelAlphaFor(d: DrawContext, b: Body): number {
  const { cam } = d;
  let a = 0;
  if (b.kind === "galaxy") a = 1;
  else if (b.kind === "core") a = 1;
  else if (b.kind === "beacon") a = 0.85;
  else if (b.kind === "star") a = Math.max(L.systems(cam.k), 0.5);
  else if (b.kind === "system") a = L.systems(cam.k);
  else if (b.kind === "planet") a = L.planetLabels(cam.k);
  else if (b.kind === "moon") a = L.moons(cam.k);
  else if (b.kind === "piece") a = L.pieceLabels(cam.k);
  if (d.chainSet.has(b.id) || d.hoverId === b.id || d.selectedId === b.id) a = 1;
  return Math.min(a, d.alphaOf(b) > 0.01 ? 1 : 0) * (d.alphaOf(b) > 0.01 ? 1 : 0);
}

/* The DOM chrome sits over the canvas, so labels must not run under it.
   These rects mirror the stylesheet: the vertical timeline and minimap on
   desktop, the horizontal timeline on mobile, the help button and the mode
   pill on both. */
function chromeKeepOuts(d: DrawContext): LabelBox[] {
  const out: LabelBox[] = [];
  if (d.w > 860) {
    out.push({ x1: 0, y1: d.h / 2 - 240, x2: 196, y2: d.h / 2 + 240 }); // timeline
    out.push({ x1: 0, y1: 40, x2: 176, y2: 176 }); // minimap
  } else {
    out.push({ x1: 0, y1: d.h - 180, x2: Math.min(d.w, 300), y2: d.h - 60 }); // timeline
  }
  out.push({ x1: d.w - 64, y1: d.h - 140, x2: d.w, y2: d.h - 56 }); // help
  out.push({ x1: 0, y1: d.h - 84, x2: d.w, y2: d.h }); // mode pill
  return out;
}

function drawLabels(d: DrawContext, plate: Plate): void {
  const { ctx, scene, cam } = d;
  ctx.textBaseline = "middle";
  try {
    (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = "0.12em";
  } catch {
    /* older browsers */
  }
  /* The name owns the middle of the sky: its rect is the keep-out every
     label is placed around, so no galaxy label can cross it. */
  const [coreX, coreY] = worldToScreen(d, scene.core.x, scene.core.y);
  const keepOut: LabelBox = {
    x1: coreX - plate.nameW / 2 - 12,
    y1: coreY - plate.nameH / 2 - 10,
    x2: coreX + plate.nameW / 2 + 12,
    y2: coreY + plate.nameH / 2 + 10,
  };
  const placed: LabelBox[] = chromeKeepOuts(d);
  const draw = (b: Body, size: number, gap: number, dim: number) => {
    const a = labelAlphaFor(d, b);
    if (a <= 0.02) return;
    const [sx, sy] = worldToScreen(d, b.x, b.y);
    /* a label never appears without its node: the node must be on screen */
    if (sx < 0 || sy < 0 || sx > d.w || sy > d.h) return;
    const isSel = d.selectedId === b.id;
    const isHover = d.hoverId === b.id;
    const isHot = isHover || isSel;
    const hotColor = isSel ? ACCENT : HOVER;
    ctx.font = `${size}px "JetBrains Mono", ui-monospace, monospace`;
    const text = b.label.toUpperCase();
    const tw = ctx.measureText(text).width;
    const hh = size + 5;
    const spot = placeLabel({
      nodeX: sx,
      nodeY: sy,
      textW: tw,
      textH: hh,
      gap,
      coreX,
      keepOut,
      viewW: d.w,
      placed,
    });
    if (!spot) return;
    placed.push(spot.box);
    ctx.fillStyle = isHot ? `rgba(${hotColor}, ${a})` : `rgba(${INK}, ${dim * a})`;
    ctx.textAlign = spot.align;
    ctx.fillText(text, spot.x, spot.y);
    ctx.textAlign = "left";
  };
  /* galaxy labels shrink a little on narrow viewports so the ring keeps its
     air; the geography, not the type size, carries the hierarchy */
  const galaxySize = d.w < 700 ? 10.5 : 12;
  scene.galaxies.forEach((g) => draw(g, galaxySize, d.w < 700 ? 14 : 18, 0.92));
  for (const b of scene.beacons) draw(b, 9.5, 16, 0.75);
  scene.systemsOf.forEach((systems) => {
    for (const s of systems) draw(s, 9.5, 14, 0.62);
  });
  scene.planetsOf.forEach((ps) => {
    for (const p of ps) draw(p, 9, 12, 0.6);
  });
  scene.looseOf.forEach((ps) => {
    for (const p of ps) draw(p, 9, 12, 0.6);
  });
  scene.moonsOf.forEach((ms) => {
    for (const m of ms) draw(m, 8, 9, 0.5);
  });
  if (L.pieceLabels(cam.k) > 0.02) {
    for (const p of scene.pieces) draw(p, 8, 9, 0.55);
  }
  try {
    (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = "0em";
  } catch {
    /* ignore */
  }
}

/* The centre speaks in the editorial display face — the same italic the
   Biodata hero uses for "practices." — so the middle of the universe reads
   as a name, not as another monospace label. */
function drawCoreName(d: DrawContext, plate: Plate): void {
  const { ctx, scene } = d;
  const b = scene.core;
  const a = labelAlphaFor(d, b);
  if (a <= 0.02) return;
  const [sx, sy] = worldToScreen(d, b.x, b.y);
  const isHot = d.hoverId === b.id || d.selectedId === b.id;
  ctx.save();
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  try {
    (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = "0em";
  } catch {
    /* older browsers */
  }
  ctx.font = coreNameFont(plate.nameSize);
  /* a dark halo knocks the name out of the corona, so it stays legible over
     the brightest part of the light */
  ctx.shadowColor = "rgba(4, 6, 12, 0.85)";
  ctx.shadowBlur = Math.round(plate.nameSize * 0.45);
  ctx.fillStyle = isHot ? `rgba(${HOVER}, ${a})` : `rgba(${INK}, ${0.97 * a})`;
  ctx.fillText(b.label, sx, sy);
  ctx.restore();
}

function drawReticle(d: DrawContext, time: number, plate: Plate): void {
  const { ctx, selectedId, cam } = d;
  if (!selectedId) return;
  const b = scene_bodies(d).get(selectedId);
  if (!b) return;
  const [sx, sy] = worldToScreen(d, b.x, b.y);
  const pulse = d.reducedMotion ? 0 : Math.sin(time / 500) * 1.5;
  /* the centre is an ellipse, not a body: ring it instead of boxing it, so
     the reticle never cuts through the name */
  if (b.kind === "core") {
    ctx.strokeStyle = `rgba(${ACCENT}, 0.95)`;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.ellipse(sx, sy, plate.rx + 10, plate.ry + 10, 0, 0, TAU);
    ctx.stroke();
    if (pulse) {
      ctx.strokeStyle = `rgba(${ACCENT}, 0.3)`;
      ctx.beginPath();
      ctx.ellipse(sx, sy, plate.rx + 14 + pulse, plate.ry + 14 + pulse, 0, 0, TAU);
      ctx.stroke();
    }
    return;
  }
  const r = Math.max(14, b.drawR * cam.k + 10);
  ctx.strokeStyle = `rgba(${ACCENT}, 0.95)`;
  ctx.lineWidth = 1.2;
  const c = 5;
  /* four corner ticks */
  for (const [tx, ty] of [
    [-1, -1],
    [1, -1],
    [-1, 1],
    [1, 1],
  ]) {
    ctx.beginPath();
    ctx.moveTo(sx + tx * r, sy + ty * r - ty * c);
    ctx.lineTo(sx + tx * r, sy + ty * r);
    ctx.lineTo(sx + tx * r - tx * c, sy + ty * r);
    ctx.stroke();
  }
  if (pulse) {
    ctx.strokeStyle = `rgba(${ACCENT}, 0.3)`;
    ctx.strokeRect(sx - r - 4 - pulse, sy - r - 4 - pulse, (r + 4 + pulse) * 2, (r + 4 + pulse) * 2);
  }
}

function scene_bodies(d: DrawContext): Map<string, Body> {
  return d.scene.bodiesById;
}

/* ── hit testing ───────────────────────────────────────────────────────── */

export interface HitEnv {
  scene: Scene;
  cam: Camera;
  w: number;
  h: number;
  chainSet: Set<string>;
  alphaOf: (b: Body) => number;
  /** screen-space radius of the centre's corona, so the sun is clickable */
  coreHitR?: number;
}

export function hitTest(d: HitEnv, sx: number, sy: number): Body | null {
  const { scene, cam } = d;
  const wx = (sx - d.w / 2) / cam.k + cam.x;
  const wy = (sy - d.h / 2) / cam.k + cam.y;
  let best: Body | null = null;
  let bestDist = Infinity;
  const consider = (b: Body, visible: boolean, screenR = 0) => {
    if (!visible) return;
    const dist = Math.hypot(wx - b.x, wy - b.y);
    const eff = Math.max(b.hitR, 12 / cam.k, screenR / cam.k);
    if (dist <= eff && dist < bestDist) {
      best = b;
      bestDist = dist;
    }
  };
  /* top-most first: moons > pieces > planets > systems > stars > galaxies > beacons */
  scene.moonsOf.forEach((ms) => {
    for (const m of ms) consider(m, d.alphaOf(m) > 0.05);
  });
  if (L.pieces(cam.k) > 0.05 || d.chainSet.has("galaxy-writing")) {
    for (const p of scene.pieces) consider(p, true);
  }
  scene.planetsOf.forEach((ps) => {
    for (const p of ps) consider(p, d.alphaOf(p) > 0.05 && L.planets(cam.k) > 0.03);
  });
  scene.looseOf.forEach((ps) => {
    for (const p of ps) consider(p, d.alphaOf(p) > 0.05 && L.planets(cam.k) > 0.03);
  });
  scene.systemsOf.forEach((ss) => {
    for (const s of ss) consider(s, d.alphaOf(s) > 0.05 && L.systems(cam.k) > 0.03);
  });
  scene.starOf.forEach((s) => consider(s, d.alphaOf(s) > 0.05));
  scene.galaxies.forEach((g) => consider(g, d.alphaOf(g) > 0.05));
  for (const b of scene.beacons) consider(b, true);
  consider(scene.core, true, d.coreHitR ?? 0);
  return best;
}
