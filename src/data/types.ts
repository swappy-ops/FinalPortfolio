// Content schema for the board.
// CONFIRMED/PROPOSED/TBD/EXCLUDED distinctions from the source spec are preserved
// via `status` and `badge` fields. Never invent values not present in the source.

export type Lens = "explore" | "getmade" | "shared";

export type NodeStatus =
  | "verified" // checked on GitHub / live
  | "confirmed" // user-confirmed fact
  | "live" // live demo
  | "proposal" // proposal stage, not built
  | "resume" // resume-only concept
  | "historical" // past work, not current claim
  | "private" // no public repo
  | "tbd" // awaiting confirmation
  | "ended"; // finished role

export interface NodeLink {
  label: string;
  url: string;
}

export interface NodeFact {
  label: string;
  value: string;
}

export interface BoardNode {
  id: string;
  title: string;
  /** chapter = explore chapter, service = get-made, item = level-2/3 content,
   *  artifact = explorable sub-system, door = writing entry, piece = Daybook piece */
  kind: "root" | "chapter" | "service" | "item" | "artifact" | "door" | "piece";
  lens: Lens;
  /** one-line hover peek */
  peek: string;
  /** small date/meta line shown on the node */
  date?: string;
  status?: NodeStatus;
  /** short uppercase chip, e.g. "VERIFIED", "PROPOSAL STAGE", "RESUME-ONLY"
   *  (kept distinct from status for display copy taken from the source) */
  badge?: string;
  /** longer panel copy — paragraphs, kept verbatim-faithful to the source */
  summary?: string[];
  /** one-sentence problem statement: who had the problem, what hurt, what
   *  they needed, and what the build does about it (Niharika review, 20 Dec) */
  problem?: string;
  /** how the problem was found / what research exists in the archive */
  research?: string;
  /** the brainstorming stage: ideas tried, prototypes, named iterations */
  ideas?: string;
  /** evidence that exists but sits on an unrecovered device (Swapnil's
   *  phone, Dec 2026): shown as a data-locked frame, never faked or hidden */
  locked?: string;
  facts?: NodeFact[];
  note?: string;
  links?: NodeLink[];
  children?: BoardNode[];
  /** radial fan for small sets, grid archive for large sets (e.g. the Daybook) */
  layout?: "radial" | "grid";
  /** references a flow in services.ts */
  serviceId?: string;
  /** cross-links shown when this node is selected */
  related?: string[];
  /** internal-only content, never shown unless internal mode is on */
  internal?: boolean;
  proposed?: boolean;
}

export interface CrossLink {
  from: string;
  to: string;
  label?: string;
}

export interface ServiceFlow {
  id: string;
  title: string;
  lens: "getmade";
  peek: string;
  what: string[];
  deliverables: string[];
  proof: { label: string; note?: string; nodeId?: string; url?: string }[];
  process: string[];
  briefHint: string;
  /** music-only detailed structure from the source spec */
  structure?: { label: string; items: string[] }[];
}
