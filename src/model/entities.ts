/* THE UNIVERSE — the canonical hierarchy of the portfolio.
   Layer 1 of the architecture: the map's spatial skeleton, expressed as
   galaxies → solar systems → planets → moons/builds.

   Every object references the existing archive by its stable node id
   (src/data/nodes.ts). No copy is duplicated here: the registry pulls
   names, summaries, facts, links and status live from the archive nodes.
   Nothing is invented; relationships come from the archive's own
   `related` fields and CROSS_LINKS (src/data/links.ts). */

import { PIECE_INDEX } from "../data/pieceIndex";

export type EntityKind =
  | "core" // the person at the centre
  | "galaxy" // a domain of the portfolio
  | "star" // an organisation/role a galaxy orbits
  | "system" // a meaningful collection (an arc, a cluster of work)
  | "planet" // a project, role, activity — an individual object
  | "moon" // an artefact of a project (repo, demo, document)
  | "piece" // a Daybook piece in the writing cluster
  | "beacon"; // a get-made offer at the edge of the universe

export interface SystemDef {
  id: string;
  name: string;
  note: string;
  planets: string[];
}

export interface GalaxyDef {
  id: string;
  name: string;
  tagline: string;
  hue: number; // base hue for the celestial palette
  star?: string; // archive node id the galaxy orbits
  systems?: SystemDef[];
  loosePlanets?: string[]; // planets orbiting the galaxy directly
  cluster?: "daybook"; // the titled-piece star cluster
}

/** Amity is its own galaxy; the Experience Design Club is NOT buried in it. */
export const GALAXIES: GalaxyDef[] = [
  {
    id: "galaxy-amity",
    name: "AMITY",
    tagline: "The B.Des arc and its campus-born build",
    hue: 40,
    star: "amity-ed",
    systems: [
      {
        id: "sys-bdes",
        name: "THE B.DES ARC",
        note: "UX & Interaction Design, 2023 —",
        planets: ["bdes", "workgraph"],
      },
    ],
  },
  {
    id: "galaxy-edc",
    name: "EXPERIENCE DESIGN CLUB",
    tagline: "Community infrastructure, already built",
    hue: 168,
    star: "edc",
    systems: [
      {
        id: "sys-edc-systems",
        name: "SEVEN EXISTING SYSTEMS",
        note: "Each system is a record, not a promise",
        planets: [
          "edc-onboarding",
          "edc-sops",
          "edc-elections",
          "edc-docs",
          "edc-archives",
          "edc-discourse",
          "edc-culture",
        ],
      },
    ],
  },
  {
    id: "galaxy-work",
    name: "PROFESSIONAL EXPERIENCE",
    tagline: "Roles and internships, in chronology",
    hue: 18,
    systems: [
      {
        id: "sys-independent",
        name: "INDEPENDENT PRACTICE",
        note: "Freelance since 2020",
        planets: ["freelance-video", "freelance-designer"],
      },
      {
        id: "sys-internships",
        name: "INTERNSHIPS & ROLES",
        note: "2023 – 2025",
        planets: ["vishys", "makerlab", "beiyo", "inamigos", "shopify"],
      },
    ],
  },
  {
    id: "galaxy-products",
    name: "PRODUCTS & SYSTEMS",
    tagline: "Verified builds, proposals and concepts",
    hue: 214,
    systems: [
      {
        id: "sys-localfirst",
        name: "LOCAL-FIRST SYSTEMS",
        note: "AI kept on the machine",
        planets: ["lifeos", "baton", "localllm", "opencodest", "projskep"],
      },
      {
        id: "sys-commerce",
        name: "COMMERCE & HOSPITALITY",
        note: "Stores, storefronts, a guesthouse OS",
        planets: ["stars-pines", "cott"],
      },
      {
        id: "sys-observatories",
        name: "OBSERVATORIES",
        note: "Tools that study other portfolios",
        planets: ["semantic", "nid-obs"],
      },
      {
        id: "sys-concepts",
        name: "PROPOSALS & CONCEPTS",
        note: "Marked as proposals, honestly",
        planets: ["digidhaara", "stone-age", "gamified-todo", "side-rpg"],
      },
    ],
  },
  {
    id: "galaxy-research",
    name: "KASAR DEVI RESEARCH",
    tagline: "Artist economy, water, a possible Commons",
    hue: 262,
    loosePlanets: ["kasareconomy", "waterintel"],
  },
  {
    id: "galaxy-creative",
    name: "CREATIVE PRACTICE",
    tagline: "Sound, screen and poetic interfaces",
    hue: 330,
    loosePlanets: ["psytrance", "auditorium", "ytwork", "musicprod"],
  },
  {
    id: "galaxy-writing",
    name: "THE DAYBOOK",
    tagline: `${PIECE_INDEX.length} titled pieces, 2023 – 2026`,
    hue: 52,
    cluster: "daybook",
  },
];

/** Get-made offers — a small ring of beacons at the edge, not fake history. */
export const BEACON_IDS = [
  "svc-music",
  "svc-website",
  "svc-presence",
  "svc-film-score",
  "svc-video-edit",
  "svc-writing",
];

/**
 * Cross-galaxy relationships, aggregated from the archive's own cross-links:
 *  - bdes/college → workgraph   (campus-born build)
 *  - edc → college, research    (campus club; community infrastructure)
 *  - kasareconomy/waterintel → stars-pines (same geography)
 *  - psytrance/auditorium → Daybook pieces (source texts)
 *  - semantic → door-read       (spinning-wheel project lives in Writing)
 *  - kasar pieces → kasareconomy (field notes)
 */
export const GALAXY_LINKS: Array<{ a: string; b: string; label: string }> = [
  { a: "galaxy-amity", b: "galaxy-edc", label: "the club lives on campus" },
  { a: "galaxy-amity", b: "galaxy-products", label: "campus-born builds" },
  { a: "galaxy-edc", b: "galaxy-research", label: "community infrastructure" },
  { a: "galaxy-products", b: "galaxy-research", label: "same geography — Kasar Devi" },
  { a: "galaxy-creative", b: "galaxy-writing", label: "source texts" },
  { a: "galaxy-products", b: "galaxy-writing", label: "the spinning wheel lives in Writing" },
  { a: "galaxy-research", b: "galaxy-writing", label: "field notes" },
];
