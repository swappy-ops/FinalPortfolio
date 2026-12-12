/* The entity registry — builds every selectable object of THE UNIVERSE
   from the existing archive (src/data/nodes.ts, src/data/pieceIndex.ts,
   src/data/links.ts, src/site/data.ts). This is the single source of
   truth shared by Editorial, RPG, Map and Universe: the copy is pulled
   live from the archive nodes, never restated here. */

import { NODE_INDEX, findNode } from "../data/nodes";
import { CROSS_LINKS, neighborsOf } from "../data/links";
import { PIECE_INDEX } from "../data/pieceIndex";
import { PROJECT_IDS, TIMELINE } from "../site/data";
import { BEACON_IDS, GALAXIES, type EntityKind } from "./entities";

/** Cross-links re-exported for the scene renderer (one import site). */
export const CROSS_LINKS_SAFE = CROSS_LINKS;

export interface Entity {
  id: string;
  kind: EntityKind;
  name: string;
  typeLabel: string;
  blurb: string;
  summary?: string[];
  facts?: { label: string; value: string }[];
  links?: { label: string; url: string }[];
  badge?: string;
  period?: string;
  since?: number;
  until?: number;
  ongoing?: boolean;
  parentId?: string; // system (planets) / planet (moons) / galaxy (systems, stars)
  galaxyId?: string;
  systemId?: string;
  childIds: string[];
  relatedIds: string[];
  nodeId?: string; // the archive node this entity represents, if any
  editorialRoute?: string;
  rpgItemId?: string;
  hue: number;
}

/* ── period parsing — approximate periods stay approximate ─────────────── */

function parsePeriod(
  date?: string,
): { since?: number; until?: number; ongoing?: boolean; period?: string } {
  if (!date) return {};
  const years = [...date.matchAll(/\d{4}/g)].map((m) => Number(m[0]));
  const ongoing = /present|current|–\s*$|-\s*$/i.test(date);
  if (years.length === 0) return { ongoing, period: date };
  const since = Math.min(...years);
  const until = ongoing ? undefined : Math.max(...years);
  return { since, until, ongoing: ongoing || undefined, period: date };
}

const ENTITIES = new Map<string, Entity>();
export const CORE_ID = "root";

function put(e: Entity): void {
  ENTITIES.set(e.id, e);
}

function relatedOf(nodeId: string, selfId: string): string[] {
  const ids = new Set<string>();
  const node = findNode(nodeId);
  for (const id of [...(node?.related ?? []), ...neighborsOf(nodeId)]) {
    if (id === selfId) continue;
    // keep only ids that resolve to an archive node or a Daybook piece
    if (NODE_INDEX.has(id) || id.startsWith("p-")) ids.add(id);
  }
  return [...ids];
}

/* ── core ──────────────────────────────────────────────────────────────── */

{
  const root = findNode("root")!;
  put({
    id: CORE_ID,
    kind: "core",
    name: root.title,
    typeLabel: "The centre",
    blurb: root.peek,
    summary: root.summary,
    facts: root.facts,
    links: root.links,
    nodeId: "root",
    childIds: GALAXIES.map((g) => g.id),
    relatedIds: [],
    hue: 210,
  });
}

/* ── galaxies, stars, systems, planets, moons ──────────────────────────── */

for (const g of GALAXIES) {
  const galaxyChildIds: string[] = [];
  let galaxySince: number | undefined;

  if (g.star) {
    const node = findNode(g.star);
    if (node) {
      const p = parsePeriod(node.date);
      galaxySince = p.since;
      put({
        id: g.star,
        kind: "star",
        name: node.title,
        typeLabel: "Star the galaxy orbits",
        blurb: node.peek,
        summary: node.summary,
        facts: node.facts,
        links: node.links,
        badge: node.badge,
        period: p.period,
        since: p.since,
        until: p.until,
        ongoing: p.ongoing,
        parentId: g.id,
        galaxyId: g.id,
        childIds: [],
        relatedIds: relatedOf(g.star, g.star),
        nodeId: node.id,
        editorialRoute: editorialRouteForNode(node.id, node.date),
        rpgItemId: rpgItemIdForNode(node.id),
        hue: g.hue,
      });
      galaxyChildIds.push(g.star);
    }
  }

  for (const sys of g.systems ?? []) {
    const sysChildIds: string[] = [];
    let sysSince: number | undefined;
    const starEnt = g.star ? ENTITIES.get(g.star) : undefined;
    for (const planetId of sys.planets) {
      const node = findNode(planetId);
      if (!node) continue;
      const p = parsePeriod(node.date);
      // Undated objects inherit the tenure of the star they orbit —
      // honest attribution (workgraph → 2023 via Amity; EDC systems → 2025).
      const since = p.since ?? starEnt?.since;
      if (since !== undefined && (sysSince === undefined || since < sysSince)) sysSince = since;
      const moonIds: string[] = [];
      (node.links ?? []).forEach((l, i) => {
        const moonId = `art-${planetId}-${i}`;
        moonIds.push(moonId);
        put({
          id: moonId,
          kind: "moon",
          name: l.label,
          typeLabel: "Artefact",
          blurb: `${l.label} — artefact of ${node.title}.`,
          links: [l],
          period: p.period,
          since,
          until: p.until,
          parentId: planetId,
          galaxyId: g.id,
          systemId: sys.id,
          childIds: [],
          relatedIds: [],
          nodeId: planetId,
          editorialRoute: PROJECT_IDS.has(planetId) ? `/work/${planetId}` : undefined,
          rpgItemId: `a:${planetId}:${i}`,
          hue: g.hue,
        });
      });
      put({
        id: planetId,
        kind: "planet",
        name: node.title,
        typeLabel: typeLabelForNode(node.id),
        blurb: node.peek,
        summary: node.summary,
        facts: node.facts,
        links: node.links,
        badge: node.badge,
        period: p.period,
        since,
        until: p.until,
        ongoing: p.ongoing,
        parentId: sys.id,
        galaxyId: g.id,
        systemId: sys.id,
        childIds: moonIds,
        relatedIds: relatedOf(planetId, planetId),
        nodeId: node.id,
        editorialRoute: editorialRouteForNode(node.id, node.date),
        rpgItemId: rpgItemIdForNode(node.id),
        hue: g.hue,
      });
      sysChildIds.push(planetId);
      galaxyChildIds.push(planetId);
    }
    put({
      id: sys.id,
      kind: "system",
      name: sys.name,
      typeLabel: "Solar system",
      blurb: sys.note,
      period: undefined,
      since: sysSince,
      parentId: g.id,
      galaxyId: g.id,
      childIds: sysChildIds,
      relatedIds: [],
      hue: g.hue,
    });
    galaxyChildIds.unshift(sys.id);
  }

  const looseStarEnt = g.star ? ENTITIES.get(g.star) : undefined;
  for (const planetId of g.loosePlanets ?? []) {
    const node = findNode(planetId);
    if (!node) continue;
    const p = parsePeriod(node.date);
    const since = p.since ?? looseStarEnt?.since;
    if (since !== undefined && (galaxySince === undefined || since < galaxySince))
      galaxySince = since;
    const moonIds: string[] = [];
    (node.links ?? []).forEach((l, i) => {
      const moonId = `art-${planetId}-${i}`;
      moonIds.push(moonId);
      put({
        id: moonId,
        kind: "moon",
        name: l.label,
        typeLabel: "Artefact",
        blurb: `${l.label} — artefact of ${node.title}.`,
        links: [l],
        period: p.period,
        since: p.since,
        until: p.until,
        parentId: planetId,
        galaxyId: g.id,
        childIds: [],
        relatedIds: [],
        nodeId: planetId,
        editorialRoute: PROJECT_IDS.has(planetId) ? `/work/${planetId}` : undefined,
        rpgItemId: `a:${planetId}:${i}`,
        hue: g.hue,
      });
    });
    put({
      id: planetId,
      kind: "planet",
      name: node.title,
      typeLabel: typeLabelForNode(node.id),
      blurb: node.peek,
      summary: node.summary,
      facts: node.facts,
      links: node.links,
      badge: node.badge,
      period: p.period,
      since: p.since,
      until: p.until,
      ongoing: p.ongoing,
      parentId: g.id,
      galaxyId: g.id,
      childIds: moonIds,
      relatedIds: relatedOf(planetId, planetId),
      nodeId: node.id,
      editorialRoute: editorialRouteForNode(node.id, node.date),
      rpgItemId: rpgItemIdForNode(node.id),
      hue: g.hue,
    });
    galaxyChildIds.push(planetId);
  }

  if (g.cluster === "daybook") {
    // The Daybook star + the 66-piece cluster.
    const door = findNode("door-read");
    if (door) {
      put({
        id: "door-read",
        kind: "star",
        name: "READ — the Daybook",
        typeLabel: "The writing archive",
        blurb: door.peek,
        summary: door.summary,
        badge: door.badge,
        period: "2023 → 2026",
        since: 2023,
        ongoing: true,
        parentId: g.id,
        galaxyId: g.id,
        childIds: PIECE_INDEX.map((p) => p.id),
        relatedIds: relatedOf("door-read", "door-read"),
        nodeId: "door-read",
        editorialRoute: "/writing",
        rpgItemId: "a:daybook",
        hue: g.hue,
      });
      galaxyChildIds.push("door-read");
    }
    for (const piece of PIECE_INDEX) {
      const p = parsePeriod(piece.date);
      put({
        id: piece.id,
        kind: "piece",
        name: piece.title,
        typeLabel: "Daybook piece",
        blurb: piece.snippet,
        period: piece.date,
        since: p.since,
        parentId: "door-read",
        galaxyId: g.id,
        childIds: [],
        relatedIds: [],
        nodeId: piece.id,
        editorialRoute: `/writing/${piece.id}`,
        rpgItemId: piece.id,
        hue: g.hue,
      });
    }
  }

  put({
    id: g.id,
    kind: "galaxy",
    name: g.name,
    typeLabel: "Galaxy",
    blurb: g.tagline,
    since: galaxySince,
    childIds: galaxyChildIds,
    relatedIds: [],
    hue: g.hue,
  });
}

/* ── beacons — the get-made ring ───────────────────────────────────────── */

for (const id of BEACON_IDS) {
  const node = findNode(id);
  if (!node) continue;
  put({
    id,
    kind: "beacon",
    name: node.title,
    typeLabel: "Beacon · get made",
    blurb: node.peek,
    summary: node.summary,
    badge: node.badge,
    nodeId: id,
    childIds: [],
    relatedIds: relatedOf(id, id),
    editorialRoute: "/contact",
    hue: 46,
  });
}

/* ── helpers ───────────────────────────────────────────────────────────── */

function typeLabelForNode(id: string): string {
  if (id.startsWith("edc-")) return "Club system";
  if (id === "edc") return "Club · campus leadership";
  if (PROJECT_IDS.has(id)) return "Project";
  if (["amity-ed", "ambedkar", "dps"].includes(id)) return "Education";
  if (["beiyo", "inamigos", "shopify", "makerlab", "vishys"].includes(id)) return "Internship · role";
  if (["freelance-designer", "freelance-video"].includes(id)) return "Independent practice";
  return "Record";
}

function editorialRouteForNode(id: string, date?: string): string | undefined {
  if (id.startsWith("p-")) return `/writing/${id}`;
  if (PROJECT_IDS.has(id)) return `/work/${id}`;
  if (BEACON_IDS.includes(id)) return "/contact";
  if (date) return "/about"; // experiences and education live on the About page
  return "/about";
}

function rpgItemIdForNode(id: string): string | undefined {
  if (id.startsWith("p-")) return id;
  if (PROJECT_IDS.has(id)) return `p:${id}`;
  if (
    [
      "beiyo",
      "inamigos",
      "shopify",
      "makerlab",
      "vishys",
      "freelance-designer",
      "freelance-video",
      "amity-ed",
      "ambedkar",
      "dps",
      "edc",
      "bdes",
    ].includes(id)
  )
    return `x:${id}`;
  return undefined;
}

export function entity(id: string | null | undefined): Entity | undefined {
  return id ? ENTITIES.get(id) : undefined;
}

export const ALL_ENTITIES: Entity[] = [...ENTITIES.values()];

export const GALAXY_IDS = GALAXIES.map((g) => g.id);

/** Reverse map: RPG item id → universe entity id (for selection sync). */
const RPG_ITEM_TO_ENTITY = new Map<string, string>();
for (const e of ENTITIES.values()) if (e.rpgItemId) RPG_ITEM_TO_ENTITY.set(e.rpgItemId, e.id);

export function entityIdForRpgItem(itemId: string): string | undefined {
  return RPG_ITEM_TO_ENTITY.get(itemId);
}

/** Map node id → universe entity id (identity for planets/pieces/beacons). */
export function entityIdForNode(nodeId: string): string | undefined {
  return ENTITIES.get(nodeId)?.id;
}

/** The board node a mode switch should select for this entity, if any. */
export function boardNodeIdFor(entityId: string): string | undefined {
  const e = ENTITIES.get(entityId);
  if (!e) return undefined;
  if (e.kind === "galaxy" || e.kind === "system") return undefined;
  return e.nodeId;
}

/** Cross-links between entities, both directions, for the sheet + drawing. */
export function entityCrossLinks(entityId: string): Array<{ id: string; label?: string }> {
  const e = ENTITIES.get(entityId);
  if (!e) return [];
  const out = new Map<string, string | undefined>();
  for (const l of CROSS_LINKS) {
    if (l.from === entityId && ENTITIES.has(l.to)) out.set(l.to, l.label);
    if (l.to === entityId && ENTITIES.has(l.from)) out.set(l.from, l.label);
  }
  for (const id of e.relatedIds) if (id !== entityId && ENTITIES.has(id) && !out.has(id)) out.set(id, undefined);
  return [...out].map(([id, label]) => ({ id, label }));
}

/**
 * Visibility under the timeline: 1 = fully present, 0 = not yet begun.
 * Undated objects are always present; dated objects fade in over their
 * first year and stay inspectable afterwards.
 */
export function timelineAlpha(e: Entity, year: number): number {
  if (e.since === undefined) return 1;
  if (year >= e.since) return Math.min(1, 0.4 + (year - e.since) * 0.6);
  return 0;
}

/** Timeline milestones for the slider, from the archive's own chronology. */
export const TIMELINE_MILESTONES: { year: number; label: string }[] = TIMELINE.map((t) => ({
  year: Number(t.date.match(/\d{4}/)?.[0] ?? t.year.match(/\d{4}/)?.[0] ?? 2026),
  label: `${t.title} — ${t.date}`,
}));

export { ENTITIES };
