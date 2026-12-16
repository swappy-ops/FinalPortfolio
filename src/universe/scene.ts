/* Scene geometry for THE UNIVERSE — deterministic, seeded layout.
   Universe ring → galaxies → solar systems → planets → moons,
   plus the Daybook star cluster and the get-made beacon ring.
   All positions are computed once; nothing drifts or reflows. */

import { BEACON_IDS, GALAXIES, GALAXY_LINKS, type EntityKind } from "../model/entities";
import { ALL_ENTITIES, CROSS_LINKS_SAFE, entity, type Entity } from "../model/registry";

export interface Body {
  id: string;
  kind: EntityKind;
  label: string;
  x: number;
  y: number;
  drawR: number; // visual radius, world units
  hitR: number; // hit radius, world units
  orbitR: number; // orbital radius around its parent (0 = fixed)
  angle: number;
  parentId?: string;
  galaxyId?: string;
  systemId?: string;
  hue: number;
  since?: number;
  bright?: boolean; // slightly emphasised (featured/cross-linked)
}

export interface Scene {
  core: Body;
  galaxies: Map<string, Body>;
  bodiesById: Map<string, Body>;
  starOf: Map<string, Body>; // galaxyId → star body (if any)
  systemsOf: Map<string, Body[]>; // galaxyId → system bodies
  planetsOf: Map<string, Body[]>; // systemId → planet bodies
  looseOf: Map<string, Body[]>; // galaxyId → loose planets
  moonsOf: Map<string, Body[]>; // planetId → moons
  pieces: Body[]; // the Daybook cluster
  beacons: Body[];
  galaxyLinks: Array<{ a: string; b: string; label: string }>;
  bodyLinks: Array<{ a: string; b: string; label?: string }>; // planet/piece-level links
  radius: number; // full extent
}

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

const TAU = Math.PI * 2;
const GALAXY_RING = 1280;
const BEACON_RING = 1820;

/* Explicit, deterministic galaxy slots replace the old seeded ring jitter.
   The ring is split the way the Map board is split, so switching views keeps
   the same geography: WORK domains sit on the RIGHT half (angles -90…90),
   PERSONAL domains on the LEFT half (90…270), and the Daybook sits at the
   bottom-right where the Map puts Writing. Angles are degrees on the galaxy
   ring; the beacons keep their own outer ring and are untouched. The slots
   are also spread far enough apart that no galaxy label is swallowed by a
   neighbour's label (the renderer drops a label it cannot place). */
const GALAXY_SLOTS: Record<string, number> = {
  // work — right half
  "galaxy-amity": -70,
  "galaxy-edc": -25,
  "galaxy-work": 20,
  // writing — bottom-right, below the work side (as on the Map)
  "galaxy-writing": 65,
  // personal — left half
  "galaxy-products": 115,
  "galaxy-research": 160,
  "galaxy-creative": 205,
};

export function buildScene(): Scene {
  const rand = mulberry32(20261210);
  const bodiesById = new Map<string, Body>();
  const galaxies = new Map<string, Body>();
  const starOf = new Map<string, Body>();
  const systemsOf = new Map<string, Body[]>();
  const planetsOf = new Map<string, Body[]>();
  const looseOf = new Map<string, Body[]>();
  const moonsOf = new Map<string, Body[]>();
  const pieces: Body[] = [];
  const beacons: Body[] = [];

  const put = (b: Body) => {
    bodiesById.set(b.id, b);
    return b;
  };

  const core = put({
    id: "root",
    kind: "core",
    label: "Swapnil S. Karki",
    x: 0,
    y: 0,
    drawR: 64,
    hitR: 110,
    orbitR: 0,
    angle: 0,
    hue: 210,
  });

  GALAXIES.forEach((g) => {
    const slot = GALAXY_SLOTS[g.id];
    const angle = (slot ?? -90) * (Math.PI / 180);
    const gx = Math.cos(angle) * GALAXY_RING;
    const gy = Math.sin(angle) * GALAXY_RING * 0.92; // slight ellipse
    const galaxy = put({
      id: g.id,
      kind: "galaxy",
      label: g.name,
      x: gx,
      y: gy,
      drawR: 250,
      hitR: 265,
      orbitR: GALAXY_RING,
      angle,
      hue: g.hue,
    });
    galaxies.set(g.id, galaxy);

    const gEnt = entity(g.id);
    const starSince = gEnt?.since;

    if (g.star) {
      starOf.set(
        g.id,
        put({
          id: g.star,
          kind: "star",
          label: entity(g.star)?.name ?? g.star,
          x: gx,
          y: gy,
          drawR: 26,
          hitR: 40,
          orbitR: 0,
          angle: 0,
          galaxyId: g.id,
          hue: g.hue,
          since: starSince,
          bright: true,
        }),
      );
    }

    const systems: Body[] = [];
    (g.systems ?? []).forEach((sys, si) => {
      const orbitR = 330 + si * 165;
      const angle2 = rand() * TAU;
      const sx = gx + Math.cos(angle2) * orbitR;
      const sy = gy + Math.sin(angle2) * orbitR;
      const sysBody = put({
        id: sys.id,
        kind: "system",
        label: sys.name,
        x: sx,
        y: sy,
        drawR: 0,
        hitR: 86,
        orbitR,
        angle: angle2,
        parentId: g.id,
        galaxyId: g.id,
        hue: g.hue,
        since: entity(sys.id)?.since ?? starSince,
      });
      systems.push(sysBody);

      const planets: Body[] = [];
      sys.planets.forEach((pid, pi) => {
        const pEnt = entity(pid);
        const pOrbit = 74 + pi * 62;
        const pAngle = rand() * TAU;
        const px = sx + Math.cos(pAngle) * pOrbit;
        const py = sy + Math.sin(pAngle) * pOrbit;
        const drawR = pEnt && pEnt.childIds.length > 0 ? 13 : 9.5;
        const planet = put({
          id: pid,
          kind: "planet",
          label: pEnt?.name ?? pid,
          x: px,
          y: py,
          drawR,
          hitR: Math.max(drawR + 9, 17),
          orbitR: pOrbit,
          angle: pAngle,
          parentId: sys.id,
          galaxyId: g.id,
          systemId: sys.id,
          hue: g.hue,
          since: pEnt?.since,
          bright: Boolean(pEnt && (pEnt.relatedIds.length > 1 || pEnt.links?.length)),
        });
        planets.push(planet);
        addMoons(planet, pEnt, rand, g.hue);
      });
      planetsOf.set(sys.id, planets);
    });
    systemsOf.set(g.id, systems);

    const loose: Body[] = [];
    (g.loosePlanets ?? []).forEach((pid, pi) => {
      const pEnt = entity(pid);
      const orbitR = 320 + pi * 115;
      const pAngle = rand() * TAU;
      const px = gx + Math.cos(pAngle) * orbitR;
      const py = gy + Math.sin(pAngle) * orbitR;
      const drawR = pEnt && pEnt.childIds.length > 0 ? 13 : 9.5;
      const planet = put({
        id: pid,
        kind: "planet",
        label: pEnt?.name ?? pid,
        x: px,
        y: py,
        drawR,
        hitR: Math.max(drawR + 9, 17),
        orbitR,
        angle: pAngle,
        parentId: g.id,
        galaxyId: g.id,
        hue: g.hue,
        since: pEnt?.since ?? starSince,
        bright: Boolean(pEnt && (pEnt.relatedIds.length > 1 || pEnt.links?.length)),
      });
      loose.push(planet);
      addMoons(planet, pEnt, rand, g.hue);
    });
    looseOf.set(g.id, loose);

    if (g.cluster === "daybook") {
      // the READ star at the centre of the cluster
      starOf.set(
        "door-read",
        put({
          id: "door-read",
          kind: "star",
          label: "READ — the Daybook",
          x: gx,
          y: gy,
          drawR: 30,
          hitR: 46,
          orbitR: 0,
          angle: 0,
          galaxyId: g.id,
          hue: g.hue,
          since: 2023,
          bright: true,
        }),
      );
      for (const piece of ALL_ENTITIES.filter((e) => e.kind === "piece")) {
        const r = 60 + 300 * Math.sqrt(rand());
        const a = rand() * TAU;
        pieces.push(
          put({
            id: piece.id,
            kind: "piece",
            label: piece.name,
            x: gx + Math.cos(a) * r,
            y: gy + Math.sin(a) * r,
            drawR: piece.relatedIds.length > 0 || piece.id.includes("fallacy") ? 7 : 5,
            hitR: 10,
            orbitR: r,
            angle: a,
            parentId: "door-read",
            galaxyId: g.id,
            hue: g.hue,
            since: piece.since,
            bright: piece.relatedIds.length > 0,
          }),
        );
      }
    }
  });

  function addMoons(planet: Body, pEnt: Entity | undefined, rnd: () => number, hue: number) {
    if (!pEnt) return;
    const moons: Body[] = [];
    (pEnt.childIds ?? []).forEach((mid, i) => {
      const mEnt = entity(mid);
      const orbitR = 24 + i * 12;
      const a = rnd() * TAU;
      moons.push(
        put({
          id: mid,
          kind: "moon",
          label: mEnt?.name ?? mid,
          x: planet.x + Math.cos(a) * orbitR,
          y: planet.y + Math.sin(a) * orbitR,
          drawR: 4,
          hitR: 9,
          orbitR,
          angle: a,
          parentId: planet.id,
          galaxyId: planet.galaxyId,
          systemId: planet.systemId,
          hue,
          since: mEnt?.since,
        }),
      );
    });
    if (moons.length) moonsOf.set(planet.id, moons);
  }

  BEACON_IDS.forEach((id, i) => {
    const a = (-58 + i * 60) * (Math.PI / 180);
    const ent = entity(id);
    beacons.push(
      put({
        id,
        kind: "beacon",
        label: ent?.name ?? id,
        x: Math.cos(a) * BEACON_RING,
        y: Math.sin(a) * BEACON_RING * 0.92,
        drawR: 12,
        hitR: 24,
        orbitR: BEACON_RING,
        angle: a,
        hue: 46,
      }),
    );
  });

  const galaxyLinks = GALAXY_LINKS.filter((l) => galaxies.has(l.a) && galaxies.has(l.b));

  // Planet/piece-level links, from the archive's own cross-links.
  const bodyLinks: Array<{ a: string; b: string; label?: string }> = [];
  for (const l of CROSS_LINKS_SAFE) {
    const a = bodiesById.get(l.from);
    const b = bodiesById.get(l.to);
    if (a && b && a !== b) bodyLinks.push({ a: l.from, b: l.to, label: l.label });
  }

  return {
    core,
    galaxies,
    bodiesById,
    starOf,
    systemsOf,
    planetsOf,
    looseOf,
    moonsOf,
    pieces,
    beacons,
    galaxyLinks,
    bodyLinks,
    radius: BEACON_RING + 320,
  };
}

/** Focus chain (universe → galaxy → system → planet) for an entity. */
export function chainForEntity(id: string | null): string[] {
  if (!id) return ["universe"];
  const e = entity(id);
  if (!e) return ["universe"];
  switch (e.kind) {
    case "galaxy":
      return ["universe", id];
    case "system":
      return ["universe", e.parentId ?? "universe", id];
    case "planet":
      return e.systemId
        ? ["universe", e.galaxyId ?? "universe", e.systemId, id]
        : ["universe", e.galaxyId ?? "universe", id];
    case "moon":
      return e.systemId
        ? ["universe", e.galaxyId ?? "universe", e.systemId, e.parentId ?? "universe"]
        : ["universe", e.galaxyId ?? "universe", e.parentId ?? "universe"];
    case "star":
      return e.galaxyId
        ? ["universe", e.galaxyId]
        : ["universe"];
    case "piece":
      return ["universe", "galaxy-writing"];
    default:
      return ["universe"];
  }
}
