import type { CrossLink } from "./types";

/**
 * Secondary relationships shown when a node is selected.
 * Every edge here is supported by an explicit statement in the source
 * (mindmap structure, markdown cross-references, or user-confirmed notes).
 */
export const CROSS_LINKS: CrossLink[] = [
  // Campus-born build
  { from: "college", to: "workgraph", label: "campus-born build" },
  { from: "bdes", to: "workgraph", label: "started from a campus problem" },

  // Baton ↔ Local LLM Proxy: cross-linked, not merged (user-confirmed)
  { from: "baton", to: "localllm", label: "cross-linked, not merged" },

  // Storefront lineage: distinct builds
  { from: "cott", to: "supriyo", label: "distinct builds" },

  // Kasar geography: research ↔ verified builds
  { from: "kasareconomy", to: "stars-pines", label: "same geography" },
  { from: "waterintel", to: "stars-pines", label: "same geography" },
  { from: "kasareconomy", to: "waterintel", label: "Commons model" },

  // Semantic Observatory ↔ Writing (linked, not rebuilt)
  { from: "semantic", to: "door-read", label: "spinning-wheel project lives here" },

  // Writing doors
  { from: "writing", to: "door-read", label: "READ door" },
  { from: "writing", to: "door-getmade", label: "GET MADE door" },
  { from: "door-getmade", to: "svc-writing", label: "shared box" },

  // Project-matching Daybook pieces cross-link to their project boxes
  { from: "p-2026-04-04-fallacy-of-belief-in-a-system", to: "psytrance", label: "same work" },
  { from: "p-2026-09-28-gambler-lover-and-thinker", to: "auditorium", label: "AUDITORIUM archetype" },
  { from: "p-2026-09-28-gamblers-pt-2", to: "auditorium", label: "AUDITORIUM archetype" },
  { from: "p-2025-10-25-aud", to: "auditorium", label: "AUDITORIUM" },
  { from: "p-2025-06-23-maut-ka-mela", to: "mautkamela", label: "source poem" },
  { from: "p-2025-06-20-maut-ka-mela", to: "mautkamela", label: "source poem" },
  { from: "p-2026-05-25-maut-ka-mela-pt-ii", to: "mautkamela", label: "source poem" },
  { from: "p-2026-08-12-kasar", to: "kasareconomy", label: "Kasar research" },
  { from: "p-2026-08-12-people-of-kasar", to: "kasareconomy", label: "Kasar research" },

  // Skills/certifications live under Education chapter depth (kept out of separate boxes)
  { from: "education", to: "amity-ed", label: "current" },
];

/** Cross-links touching a node id (either direction). */
export function linksFor(id: string): CrossLink[] {
  return CROSS_LINKS.filter((l) => l.from === id || l.to === id);
}

/** All ids a node links to (for related-node chips). */
export function neighborsOf(id: string): string[] {
  return linksFor(id).map((l) => (l.from === id ? l.to : l.from));
}
