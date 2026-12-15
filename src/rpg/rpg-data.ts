/* RPG data layer — every item below is derived from the existing portfolio
   archive (src/site/data.ts, src/data/nodes.ts, src/data/pieceIndex.ts).
   Nothing is invented. Rarity is the archive's own status field; tiers
   reflect how much real source material exists, never invented importance. */

import { PROJECTS, PROJECT_IDS, TIMELINE, SKILLS, timelineInDisplayOrder, type Project } from "../site/data";
import { CROSS_LINKS } from "../data/links";
import { findNode } from "../data/nodes";
import { PIECE_INDEX } from "../data/pieceIndex";
import { PROFILES } from "../data/contact";
import type { IconName } from "./pixel";

export type InvCategory = "projects" | "equipment" | "artefacts" | "experiences" | "abilities";
export type Tier = "featured" | "rich" | "standard" | "minor";

export interface InvItem {
  id: string;
  name: string;
  category: InvCategory;
  sub: string; // classification line, e.g. "Design project"
  icon: IconName;
  rarity: string; // archive status chip, e.g. "VERIFIED" — or "TOOLKIT"
  tier: Tier;
  year?: string;
  desc: string; // one honest line
  shortName?: string; // compact label for dense grids; the full name stays intact
  detail?: string[]; // paragraphs for the inspection panel
  facts?: { label: string; value: string }[];
  links?: { label: string; url: string }[];
  href?: string; // route into the biodata portfolio
  parentId?: string; // parent project for grouped artefacts
  relatedIds?: string[]; // source-backed related project ids
  skill?: string; // skill-tree node this item evidences
}

export const CATEGORY_LABEL: Record<InvCategory, string> = {
  projects: "PROJECTS",
  equipment: "EQUIPMENT",
  artefacts: "ARTEFACTS",
  experiences: "EXPERIENCES",
  abilities: "ABILITIES",
};

/* Rarity labels come from the archive's own status vocabulary. */
const RARITY: Record<string, string> = {
  verified: "VERIFIED",
  live: "VERIFIED · LIVE",
  confirmed: "CONFIRMED",
  proposal: "PROPOSAL",
  resume: "RESUME-ONLY",
  historical: "HISTORICAL",
  private: "PRIVATE",
  tbd: "PARTLY RECORDED",
  ended: "ENDED",
};

const SUB_BY_CATEGORY: Record<string, string> = {
  "Products & Systems": "Software build",
  "Creative Practice": "Creative work",
  "Research & Community": "Field research",
  "College & Community": "Campus system",
};

/* Tier = how much real material the archive holds for this entry. */
function tierOf(p: Project): Tier {
  if (p.featured) return "featured";
  const signals = p.paragraphs.length + p.facts.length + p.links.length;
  if (signals >= 4) return "rich";
  if (signals >= 2) return "standard";
  return "minor";
}

const PROJECT_ICON: Record<string, IconName> = {
  workgraph: "graph",
  lifeos: "app",
  baton: "branch",
  projskep: "flask",
  semantic: "branch",
  "stars-pines": "map",
  cott: "map",
  supriyo: "app",
  digidhaara: "scroll",
  "stone-age": "scroll",
  "nid-obs": "eye",
  opencodest: "book",
  "textile-archive": "book",
  localllm: "chip",
  "gamified-todo": "sprite",
  "side-rpg": "sprite",
  psytrance: "wave",
  auditorium: "note",
  ytwork: "camera",
  musicprod: "keys",
  kasareconomy: "map",
  waterintel: "map",
  edc: "users",
  bdes: "school",
};

/** Source-backed project relationships. Direct node links and explicit
    cross-links are both used; nothing is inferred from name similarity. */
function relatedProjectIds(id: string): string[] {
  const ids = new Set<string>();
  for (const related of findNode(id)?.related ?? []) {
    if (PROJECT_IDS.has(related)) ids.add(related);
  }
  for (const link of CROSS_LINKS) {
    if (link.from === id && PROJECT_IDS.has(link.to)) ids.add(link.to);
    if (link.to === id && PROJECT_IDS.has(link.from)) ids.add(link.from);
  }
  return [...ids];
}

/* ── PROJECTS ──────────────────────────────────────────────────────────── */

export const PROJECT_ITEMS: InvItem[] = PROJECTS.map((p) => ({
  id: `p:${p.slug}`,
  name: p.title,
  category: "projects" as const,
  sub: SUB_BY_CATEGORY[p.category] ?? "Archive record",
  icon: PROJECT_ICON[p.slug] ?? "app",
  rarity: RARITY[p.status ?? "confirmed"] ?? "CONFIRMED",
  tier: tierOf(p),
  year: p.year !== "n.d." ? p.year : undefined,
  desc: p.description,
  detail: p.paragraphs.slice(1),
  facts: p.facts,
  links: p.links,
  href: `/work/${p.slug}`,
  relatedIds: relatedProjectIds(p.slug),
}));

/* ── EXPERIENCES — roles, education, clubs (never given project gloss) ─── */

const EXPERIENCE_ICON: Record<string, IconName> = {
  beiyo: "case",
  inamigos: "case",
  shopify: "case",
  makerlab: "case",
  vishys: "pen",
  "freelance-designer": "pen",
  "freelance-video": "camera",
  "amity-ed": "school",
  ambedkar: "school",
  dps: "school",
  edc: "users",
  bdes: "school",
};

const EXPERIENCE_NODE_IDS = [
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
];

const EXPERIENCE_SUB: Record<string, string> = {
  beiyo: "Internship",
  inamigos: "Internship",
  shopify: "Internship",
  makerlab: "Internship",
  vishys: "Internship",
  "freelance-designer": "Independent practice",
  "freelance-video": "Independent practice",
  "amity-ed": "Education",
  ambedkar: "Education",
  dps: "Education",
  edc: "Club · campus leadership",
  bdes: "Learning arc",
};

export const EXPERIENCE_ITEMS: InvItem[] = EXPERIENCE_NODE_IDS.flatMap((id) => {
  const n = findNode(id);
  if (!n) return [];
  return [
    {
      id: `x:${id}`,
      name: n.title,
      category: "experiences" as const,
      sub: EXPERIENCE_SUB[id] ?? "Experience",
      icon: EXPERIENCE_ICON[id] ?? "case",
      rarity: RARITY[n.status ?? "confirmed"] ?? "CONFIRMED",
      tier: (n.summary?.length ?? 0) >= 2 ? ("rich" as const) : ("standard" as const),
      year: n.date?.match(/\d{4}/)?.[0],
      desc: n.peek,
      detail: n.summary,
      facts: n.facts,
      href: "/about",
    },
  ];
});

/* ── EQUIPMENT — only gear and tools the archive records ───────────────── */

export const EQUIPMENT_ITEMS: InvItem[] = [
  {
    category: "equipment" as const,
    id: "e:workstation",
    name: "Self-built Workstation",
    sub: "Hardware · self-assembled",
    icon: "chip",
    rarity: "CONFIRMED",
    tier: "rich",
    desc: "Self-built PC — Ryzen 5 5500 with an AMD RX 6600 GPU. Runs the local-LLM stack via ROCm.",
    detail: [
      "Built and maintained by the character; the same machine runs music production, design work and the local LLM proxy experiment (Node.js, Ollama, ROCm).",
      "Computers generally: self-built machines and repairs, kept as a skill rather than a service.",
    ],
    facts: [
      { label: "CPU", value: "AMD Ryzen 5 5500" },
      { label: "GPU", value: "AMD Radeon RX 6600" },
    ],
    skill: "creative-coding",
  },
  {
    category: "equipment" as const,
    id: "e:hd560s",
    name: "Sennheiser HD560S",
    sub: "Audio · open-back headphones",
    icon: "phones",
    rarity: "WORKFLOW CONTEXT",
    tier: "standard",
    desc: "Primary headphones for mixing and spoken-word production. Recorded as workflow context, not an achievement.",
    skill: "music-production",
  },
  {
    category: "equipment" as const,
    id: "e:mr3",
    name: "Edifier MR3",
    sub: "Audio · studio monitors",
    icon: "speaker",
    rarity: "CONFIRMED",
    tier: "standard",
    desc: "Desk monitors for mixing and mastering practice.",
    skill: "music-production",
  },
  {
    category: "equipment" as const,
    id: "e:mic",
    name: "Dynamic USB Microphone",
    sub: "Audio · recording",
    icon: "mic",
    rarity: "CONFIRMED",
    tier: "standard",
    desc: "Used to record vocals, including the three-voice narration setup for the psytrance spoken-word track.",
    skill: "music-production",
  },
  {
    category: "equipment" as const,
    id: "e:minilab",
    name: "MiniLab 3",
    sub: "Creative instrument · MIDI",
    icon: "keys",
    rarity: "WORKFLOW CONTEXT",
    tier: "standard",
    desc: "MIDI keyboard used as workflow context in the production setup — recorded as-is, not claimed as an achievement.",
    skill: "music-production",
  },
  {
    category: "equipment" as const,
    id: "e:flstudio",
    name: "FL Studio",
    sub: "Software · DAW",
    icon: "note",
    rarity: "CONFIRMED",
    tier: "rich",
    desc: "Main DAW — the psytrance track at 135 BPM was built here, alongside sound design and mastering practice.",
    detail: ["FL Studio, Ableton Live and Serum; sound design, spoken-word production, audiovisual storytelling, mixing and mastering."],
    skill: "music-production",
  },
  {
    category: "equipment" as const,
    id: "e:ableton",
    name: "Ableton Live",
    sub: "Software · DAW",
    icon: "wave",
    rarity: "CONFIRMED",
    tier: "standard",
    desc: "Second DAW in the recorded production setup.",
    skill: "music-production",
  },
  {
    category: "equipment" as const,
    id: "e:serum",
    name: "Serum",
    sub: "Software · synthesizer",
    icon: "spark",
    rarity: "CONFIRMED",
    tier: "standard",
    desc: "Wavetable synthesizer used for sound design in the recorded setup.",
    skill: "music-production",
  },
  {
    category: "equipment" as const,
    id: "e:figma",
    name: "Figma",
    sub: "Software · design",
    icon: "grid",
    rarity: "CONFIRMED",
    tier: "rich",
    desc: "Primary interface-design tool — low-fidelity wireframes, navigation and information hierarchy for BEIYO, systems for the Experience Design Club.",
    skill: "experience-design",
  },
  {
    category: "equipment" as const,
    id: "e:adobe",
    name: "Adobe Toolkit",
    sub: "Software · visual suite",
    icon: "pen",
    rarity: "CONFIRMED",
    tier: "standard",
    desc: "Photoshop, Illustrator, Lightroom — brand identity, social visuals and photo work across client projects.",
    skill: "visual-design",
  },
  {
    category: "equipment" as const,
    id: "e:editing",
    name: "Editing Suite",
    sub: "Software · video",
    icon: "camera",
    rarity: "CONFIRMED",
    tier: "standard",
    desc: "After Effects, Premiere Pro, DaVinci Resolve — cinematic editing, motion and post-production practice since 2020.",
    skill: "visual-design",
  },
  {
    category: "equipment" as const,
    id: "e:godot",
    name: "Godot Engine",
    sub: "Software · game engine",
    icon: "sprite",
    rarity: "TOOLKIT",
    tier: "standard",
    desc: "Listed in the archive's frontend/engineering vocabulary — the tool behind playful interactive experiments.",
    skill: "creative-coding",
  },
  {
    category: "equipment" as const,
    id: "e:localllm",
    name: "Local-LLM Stack",
    sub: "Software · Ollama + ROCm",
    icon: "chip",
    rarity: "HISTORICAL",
    tier: "standard",
    desc: "Node.js, Ollama and ROCm on the self-built AMD machine — the intelligence stays on the machine. Historical work, cross-linked with Baton.",
    href: "/work/locallm",
    skill: "creative-coding",
  },
  {
    category: "equipment" as const,
    id: "e:stack",
    name: "Build Stack",
    sub: "Software · development environment",
    icon: "code" as IconName,
    rarity: "TOOLKIT",
    tier: "rich",
    desc: "React/Next.js + TypeScript on Vite for frontends; Python/FastAPI + SQLite for local-first backends; Liquid templating from Shopify work.",
    facts: [
      { label: "Frontend", value: "HTML5 · CSS3 · JavaScript · TypeScript · React · Next.js · Vite" },
      { label: "Backend", value: "Python · FastAPI · Express · SQLite · Alembic" },
      { label: "Templating", value: "Liquid (Shopify)" },
    ],
    skill: "frontend-development",
  },
];

/* ── ARTEFACTS — real repos, demos, archives the projects link to ──────── */

const ARTEFACT_ICON = (label: string): IconName =>
  /github/i.test(label) ? "code" : /listen|soundcloud/i.test(label) ? "wave" : "app";

export const ARTEFACT_ITEMS: InvItem[] = [
  ...PROJECTS.flatMap((p) =>
    (p.links ?? []).map((l, i) => ({
      id: `a:${p.slug}:${i}`,
      name: l.label.includes("·") ? l.label : `${p.title} — ${l.label}`,
      category: "artefacts" as const,
      sub: `Artefact of ${p.title}`,
      icon: ARTEFACT_ICON(l.label + l.url),
      rarity: RARITY[p.status ?? "confirmed"] ?? "CONFIRMED",
      tier: (p.featured ? "rich" : "standard") as Tier,
      year: p.year !== "n.d." ? p.year : undefined,
      desc: `${l.label} for ${p.title}, recorded in the archive.`,
      shortName: l.label,
      detail: p.paragraphs.slice(1),
      facts: p.facts,
      links: [l],
      href: `/work/${p.slug}`,
      parentId: `p:${p.slug}`,
    })),
  ),
  {
    category: "artefacts" as const,
    id: "a:daybook",
    name: "The Daybook",
    sub: "Writing archive · 66 titled pieces",
    icon: "book",
    rarity: "CONFIRMED",
    tier: "featured",
    desc: "All 66 titled Daybook pieces, 2023-08-27 → 2026-11-22 — poems, lyrics and spoken-word texts. Readable in WRITING.",
    href: "/writing",
    skill: "storytelling",
  },
  {
    category: "artefacts" as const,
    id: "a:board",
    name: "The Interactive Board",
    sub: "Archive system · isometric map",
    icon: "map",
    rarity: "VERIFIED",
    tier: "rich",
    desc: "An explorable isometric board of the whole archive — every project, role and piece as a building. Reachable from SETTINGS.",
    href: "/board",
  },
];

/* ── ABILITIES — the archive's own skill vocabulary, one slot each ─────── */

const ABILITY_ICON: Record<string, IconName> = {
  "UX and product": "eye",
  "Frontend and engineering": "code" as IconName,
  "AI and systems": "chip",
  "Visual and creative": "pen",
  "Audio and music": "note",
};

const ABILITY_SKILL: Record<string, string> = {
  "UX and product": "experience-design",
  "Frontend and engineering": "frontend-development",
  "AI and systems": "systems-thinking",
  "Visual and creative": "visual-design",
  "Audio and music": "music-production",
};

export const ABILITY_ITEMS: InvItem[] = SKILLS.flatMap((group) =>
  group.items.map((item) => ({
    id: `s:${item.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
    name: item,
    category: "abilities" as const,
    sub: group.label,
    icon: ABILITY_ICON[group.label] ?? "spark",
    rarity: "TOOLKIT",
    tier: "minor" as const,
    desc: `Listed under “${group.label}” in the archive's working vocabulary.`,
    href: "/about",
    skill: ABILITY_SKILL[group.label],
  })),
);

/* ── The full inventory, in fixed game order ───────────────────────────── */

export const ALL_ITEMS: InvItem[] = [
  ...PROJECT_ITEMS,
  ...EXPERIENCE_ITEMS,
  ...ABILITY_ITEMS,
  ...EQUIPMENT_ITEMS,
  ...ARTEFACT_ITEMS,
];

export const ITEM_MAP = new Map(ALL_ITEMS.map((i) => [i.id, i]));

/* ── PROJECT GROUPS ─────────────────────────────────────────────────────── */

/** A project cluster follows explicit archive relationships. The first
    project in source order is the anchor; related projects sit inside the
    same cluster instead of appearing as unrelated inventory rows. */
export interface ProjectCluster {
  anchorId: string;
  memberIds: string[];
}

const PROJECT_ORDER = new Map(PROJECTS.map((project, index) => [project.id, index]));
const PROJECT_ADJACENCY = new Map<string, Set<string>>(
  PROJECTS.map((project) => [project.id, new Set<string>()]),
);

for (const project of PROJECTS) {
  for (const related of relatedProjectIds(project.id)) {
    PROJECT_ADJACENCY.get(project.id)?.add(related);
    PROJECT_ADJACENCY.get(related)?.add(project.id);
  }
}

export const PROJECT_CLUSTERS: ProjectCluster[] = (() => {
  const visited = new Set<string>();
  const clusters: ProjectCluster[] = [];

  for (const project of PROJECTS) {
    if (visited.has(project.id)) continue;
    const members: string[] = [];
    const stack = [project.id];
    while (stack.length) {
      const current = stack.pop()!;
      if (visited.has(current)) continue;
      visited.add(current);
      members.push(current);
      for (const related of PROJECT_ADJACENCY.get(current) ?? []) {
        if (!visited.has(related)) stack.push(related);
      }
    }
    members.sort((a, b) => (PROJECT_ORDER.get(a) ?? 0) - (PROJECT_ORDER.get(b) ?? 0));
    clusters.push({ anchorId: members[0], memberIds: members });
  }

  return clusters;
})();

/** Every `a:slug:i` artefact stays attached to its `p:slug` parent. */
export function artefactsForProject(projectItemId: string): InvItem[] {
  return ARTEFACT_ITEMS.filter((item) => item.parentId === projectItemId);
}

/** Archive-wide artefacts with no project parent remain in one honest group. */
export const ORPHAN_ARTEFACTS = ARTEFACT_ITEMS.filter((item) => !item.parentId);

/** True when the RPG inventory actually holds this id (cross-mode guards). */
export function hasRpgItem(id: string): boolean {
  return ITEM_MAP.has(id);
}

export function itemsByCategory(cat: InvCategory): InvItem[] {
  return ALL_ITEMS.filter((i) => i.category === cat);
}

/* ── SKILL TREE — nine disciplines, edges drawn from real connections ──── */

export interface SkillNode {
  id: string;
  name: string;
  icon: IconName;
  col: number;
  row: number;
  desc: string;
  evidence: string[]; // inventory item ids
  methods: string[]; // archive vocabulary
}

export const SKILL_EDGES: [string, string, "solid" | "dashed"][] = [
  ["ux-research", "experience-design", "solid"],
  ["visual-design", "experience-design", "solid"],
  ["experimentation", "creative-coding", "solid"],
  ["experience-design", "systems-thinking", "solid"],
  ["creative-coding", "frontend-development", "solid"],
  ["music-production", "storytelling", "solid"],
  ["experimentation", "music-production", "dashed"],
  ["visual-design", "storytelling", "dashed"],
  ["frontend-development", "systems-thinking", "dashed"],
];

export const SKILL_NODES: SkillNode[] = [
  {
    id: "ux-research",
    name: "UX Research",
    icon: "compass",
    col: 2,
    row: 0,
    desc: "Hostel UX research and competitor analysis at BEIYO; information hierarchy and navigation studies. Research is treated as evidence for design decisions, not decoration.",
    evidence: ["x:beiyo", "x:makerlab"],
    methods: ["Competitor analysis", "Wireframing", "Usability", "Information architecture"],
  },
  {
    id: "visual-design",
    name: "Visual Design",
    icon: "pen",
    col: 4,
    row: 0,
    desc: "Brand identity and social visuals for Vishy's / VSPM Trust, promotional graphics and moodboards at BEIYO, social creatives for Project SEVA. Typography and motion sit in the same practice.",
    evidence: ["x:vishys", "x:beiyo", "x:inamigos", "e:adobe"],
    methods: ["Brand identity", "Moodboards", "Typography", "Motion design"],
  },
  {
    id: "experimentation",
    name: "Experimentation",
    icon: "spark",
    col: 0,
    row: 0,
    desc: "The habit of building to find out: a local-LLM proxy on self-built hardware, a gamified todo concept, an RPG side-project, a 135 BPM psytrance hybrid. Proposals are marked as proposals; experiments as experiments.",
    evidence: ["p:locallm", "p:gamified-todo", "p:side-rpg", "p:psytrance"],
    methods: ["Prototyping", "AI-assisted workflows", "Automation thinking"],
  },
  {
    id: "experience-design",
    name: "Experience Design",
    icon: "grid",
    col: 3,
    row: 1,
    desc: "Interfaces people inhabit rather than browse — Amity WorkGraph's campus workflows, local-first tools, club systems designed for participation. The B.Des degree path, in progress.",
    evidence: ["p:workgraph", "p:stars-pines", "x:edc", "x:amity-ed"],
    methods: ["Interaction design", "Design systems", "Product thinking", "Visual storytelling"],
  },
  {
    id: "creative-coding",
    name: "Creative Coding",
    icon: "terminal",
    col: 0,
    row: 1,
    desc: "Local LLMs kept on the machine; Godot experiments; interactive frontend work in the verified repositories. Code treated as a creative medium.",
    evidence: ["p:locallm", "p:side-rpg", "p:projskep", "e:localllm"],
    methods: ["Creative coding", "Context engineering", "Prompt systems"],
  },
  {
    id: "music-production",
    name: "Music Production",
    icon: "note",
    col: 4,
    row: 1,
    desc: "FL Studio, Ableton Live and Serum on a self-built machine — dark psytrance at 135 BPM, the four-movement AUDITORIUM concept, mixing and mastering practice.",
    evidence: ["p:psytrance", "p:auditorium", "p:musicprod", "e:flstudio"],
    methods: ["Sound design", "Spoken-word production", "Mixing", "Mastering"],
  },
  {
    id: "systems-thinking",
    name: "Systems Thinking",
    icon: "layers",
    col: 2,
    row: 2,
    desc: "Seven already-built systems inside the Experience Design Club — onboarding, SOPs, elections, documentation, archives, discourse, culture. LifeOS and WorkGraph apply the same thinking to personal and campus workflows.",
    evidence: ["x:edc", "p:lifeos", "p:workgraph"],
    methods: ["Community infrastructure", "Governance design", "Documentation pipelines"],
  },
  {
    id: "frontend-development",
    name: "Frontend Development",
    icon: "code" as IconName,
    col: 0,
    row: 2,
    desc: "Verified repositories carry the builds: React/TypeScript frontends, FastAPI backends, Shopify Liquid templating from internship work. Verified builds carry their repositories; proposals don't pretend.",
    evidence: ["p:workgraph", "p:projskep", "p:stone-age", "e:stack"],
    methods: ["React", "TypeScript", "FastAPI", "Responsive design", "API integration"],
  },
  {
    id: "storytelling",
    name: "Storytelling",
    icon: "quill",
    col: 3,
    row: 2,
    desc: "66 titled Daybook pieces feeding everything else: AUDITORIUM's monologue archetypes, and 'Fallacy of Belief in a System' narrated in three voices.",
    evidence: ["a:daybook", "p:auditorium", "p:psytrance"],
    methods: ["Poetry", "Spoken word", "Narrative structure", "Essays"],
  },
];

/* ── QUEST LOG — the archive timeline, classified conservatively ───────── */

export type QuestClass = "MAIN QUEST" | "SIDE QUEST";
export type QuestStatus = "ONGOING" | "COMPLETED" | "ARCHIVED";

export interface Quest {
  id: string;
  title: string;
  date: string;
  detail: string;
  cls: QuestClass;
  status: QuestStatus;
  certainty: string;
  href?: string;
}

function classify(kind: string): QuestClass {
  return kind === "Education" || kind === "Practice" ? "MAIN QUEST" : "SIDE QUEST";
}

function statusOf(entry: (typeof TIMELINE)[number]): QuestStatus {
  if (entry.certainty === "proposal") return "ARCHIVED";
  if (/present|–$/i.test(entry.date) && /present/i.test(entry.date)) return "ONGOING";
  if (entry.certainty === "approximate") return "ARCHIVED";
  if (entry.kind === "Education") return "COMPLETED";
  return "COMPLETED";
}

/* Display order is Present → newest → 2020. Quest ids remain attached to
   the original TIMELINE positions so no record changes identity. */
const TIMELINE_INDEX = new Map(TIMELINE.map((entry, index) => [entry, index]));

export const QUESTS: Quest[] = timelineInDisplayOrder().map((entry) => ({
  id: `q:${TIMELINE_INDEX.get(entry) ?? 0}`,
  title: entry.title,
  date: entry.date,
  detail: entry.detail,
  cls: classify(entry.kind),
  status: statusOf(entry),
  certainty: entry.certainty,
  href: entry.href,
}));

/* Ongoing entries whose date ends in "present" — the statusOf above checks that. */
for (const q of QUESTS) {
  if (/present/i.test(q.date)) q.status = "ONGOING";
  if (q.certainty === "proposal") q.status = "ARCHIVED";
  if (q.title.includes("Mathematics") || q.title.includes("Shopify")) q.status = "ARCHIVED";
}

/* ── JOURNAL — the Daybook, all 66 titled pieces ───────────────────────── */

export interface JournalEntry {
  id: string;
  title: string;
  date: string;
  snippet: string;
}

export const JOURNAL_ENTRIES: JournalEntry[] = PIECE_INDEX.map((p) => ({
  id: p.id,
  title: p.title,
  date: p.date,
  snippet: p.snippet,
})).sort((a, b) => (a.date < b.date ? 1 : -1));

export const JOURNAL_RANGE = (() => {
  const dates = PIECE_INDEX.map((p) => p.date).sort();
  return `${dates[0]} → ${dates[dates.length - 1]}`;
})();

/* ── CHARACTER ─────────────────────────────────────────────────────────── */

export const CHARACTER = {
  name: "SWAPNIL S. KARKI",
  alias: "Swappy",
  cls: "Multidisciplinary Builder",
  location: "Noida, Uttar Pradesh, India",
  headline: "AI Product Designer · UX Systems · Frontend Creative Technologist · Community Infrastructure",
  intro:
    "Designer, builder, researcher and creative practitioner working across interfaces, local-first systems, community infrastructure, music and writing. The work sits between design and engineering: product interfaces, local-first tools, field research, sound and text.",
  status: [
    { label: "Study", value: "B.Des, UX & Interaction Design — in progress" },
    { label: "Practice", value: "Freelance designer & creative technologist, 2022–present" },
    { label: "Base", value: "Amity University, Noida" },
    { label: "Guild", value: "Experience Design Club — systems & community infrastructure" },
  ],
  attributes: [
    { name: "DESIGN", note: "Primary discipline — degree in progress, client work since 2023" },
    { name: "ENGINEERING", note: "Verified repositories; local-first builds on self-assembled hardware" },
    { name: "SOUND", note: "Produced work released — psytrance, AUDITORIUM, spoken-word production" },
    { name: "RESEARCH", note: "Field-based — Kasar Devi artist economy and water systems" },
    { name: "WRITING", note: "66 titled Daybook pieces, 2023–2026" },
  ],
  about: [
    "I build local-first AI systems, hospitality platforms and campus marketplaces — Python/FastAPI or React/TypeScript on SQLite, with Ollama where intelligence should stay on the machine.",
    "Proposals are marked as proposals; concepts as concepts; verified builds carry their repositories.",
  ],
  interests: [
    "Local-first AI systems",
    "Community infrastructure",
    "Experience design as a club practice",
    "Poetic interfaces",
    "Field research around Kasar Devi",
  ],
  explorations: [
    "Kasar Devi artist economy & water atlas",
    "Spoken-word × electronic music hybrids",
    "Campus governance and participation systems",
    "Godot and playable experiments",
  ],
};

export const PROFILES_EXPORT = PROFILES;

