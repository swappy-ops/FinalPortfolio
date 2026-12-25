import { ROOT, findNode } from "../data/nodes";
import { PIECE_INDEX } from "../data/pieceIndex";
import { CROSS_LINKS } from "../data/links";
import type { BoardNode, NodeFact, NodeLink, NodeStatus } from "../data/types";

/* Every string here comes from the existing archive. Nothing is invented. */

export type ArtKey =
  | "graph"
  | "telemetry"
  | "spectrum"
  | "movements"
  | "atlas"
  | "flow"
  | "index";

export interface Related {
  title: string;
  href: string;
  note?: string;
}

export interface CaseSection {
  no: string;
  label: string;
  paragraphs: string[];
  facts?: NodeFact[];
  links?: NodeLink[];
  related?: Related[];
  note?: string;
}

export interface Project {
  id: string;
  slug: string;
  no: string;
  title: string;
  category: string;
  year?: string;
  note?: string;
  description: string;
  badge?: string;
  status?: NodeStatus;
  paragraphs: string[];
  /* Authored process arc (item 6/7 of the Niharika checklist): a full
     problem sentence, and where the archive records them, how the problem
     was found and what was tried before the build. Absent frames show as
     gaps — never filled with invention. */
  problem?: string;
  research?: string;
  ideas?: string;
  /** evidence held on the phone pending data recovery, shown as data-locked */
  locked?: string;
  facts: NodeFact[];
  links: NodeLink[];
  related: Related[];
  art: ArtKey;
  featured: boolean;
  /* Real screenshot of the working thing (public/shots/<id>.jpg), captured
     by scripts/capture-shots.py — never a generated diagram. Undefined when
     the archive holds no runnable/public build to capture. */
  shot?: string;
  shotLabel?: string;
  /* The recorded link that opens the working thing itself (live demo,
     single-file build, release). Repos and PDFs are not demos. Powers the
     first-fold CTA and the clickable screenshot. */
  live?: NodeLink;
  /* Sequential real screens of the working build (shots/<id>-f1..fN.jpg) —
     captured scroll positions of one page, labelled as the flow it shows.
     Undefined when no runnable page exists to capture. */
  flow?: { src: string; label: string }[];
  /* What the flow row is screens OF — "the playable build", "the submission
     record". Defaults to the plate's shotLabel. */
  flowLabel?: string;
}

const CHAPTER_LABEL: Record<string, string> = {
  products: "Products & Systems",
  creative: "Creative Practice",
  research: "Research & Community",
  college: "College & Community",
};

/* A line of orientation for each shelf of the index. Written from the
   chapter descriptions already in the archive — no new claims. */
export const CATEGORY_NOTE: Record<string, string> = {
  "Products & Systems": "Interfaces and local-first systems. Stacks, repositories and live demos are recorded where they exist.",
  "College & Community": "Campus work and the degree arc — systems built for the place the work happened in.",
  "Research & Community": "Field research and public infrastructure for a village corridor.",
  "Creative Practice": "Sound, spoken word and immersive work. Source texts stay attached to the builds they fed.",
};

/* Public shelf labels keep the archive's chapter names behind the scenes
   while giving every Biodata view the same four-part vocabulary. */
export const CATEGORY_LABEL: Record<string, string> = {
  "Products & Systems": "Projects",
  "College & Community": "College",
  "Research & Community": "Research & Community",
  "Creative Practice": "Creative",
};

export const CATEGORY_KEY: Record<string, string> = {
  "Products & Systems": "projects",
  "College & Community": "college",
  "Research & Community": "research-community",
  "Creative Practice": "creative",
};

export function categoryLabel(category: string): string {
  return CATEGORY_LABEL[category] ?? category;
}

export function categoryKey(category: string): string {
  return CATEGORY_KEY[category] ?? category.toLowerCase().replace(/[^a-z0-9]+/g, "-");
}

/* Public Biodata shelf order. The archive's internal chapter ids stay
   stable; only their presentation order changes. */
const PROJECT_CHAPTERS = ["products", "college", "research", "creative"];

const FEATURED = new Set([
  "workgraph",
  "projskep",
  "lifeos",
  "auditorium",
  "kasareconomy",
  "stars-pines",
  "elena-tutor",
  "ntcc-erickshaw",
  "kasar-digital-twin",
]);

const ART: Record<string, ArtKey> = {
  workgraph: "graph",
  lifeos: "telemetry",
  baton: "graph",
  projskep: "spectrum",
  semantic: "index",
  "stars-pines": "flow",
  cott: "flow",
  digidhaara: "graph",
  "stone-age": "index",
  "nid-obs": "index",
  opencodest: "index",
  localllm: "index",
  "gamified-todo": "index",
  "side-rpg": "index",
  psytrance: "spectrum",
  auditorium: "movements",
  ytwork: "index",
  musicprod: "spectrum",
  kasareconomy: "atlas",
  waterintel: "atlas",
  edc: "graph",
  bdes: "index",
  cognition: "index",
  "portfolio-quest": "graph",
  "abbys-place": "index",
  "thoda-slow": "index",
  "bhaichara-cafe": "flow",
  "kasar-digital-twin": "atlas",
  "elena-tutor": "telemetry",
  "healthcare-omnichannel": "flow",
  "soundcloud-analysis": "spectrum",
  "ntcc-erickshaw": "flow",
  "menstrual-hygiene-station": "index",
};

const CONTEXT_LABEL: Record<string, string> = {
  workgraph: "The campus problem",
  lifeos: "What it gathers",
  baton: "Why it exists",
  projskep: "Method and scale",
  semantic: "An earlier iteration",
  "stars-pines": "The setting",
  cott: "An intentional constraint",
  digidhaara: "Two domains",
  "stone-age": "The deliverable",
  "nid-obs": "The dataset",
  opencodest: "What lives in the repository",
  localllm: "Historical context",
  "gamified-todo": "The concept",
  "side-rpg": "The concept",
  psytrance: "The track",
  auditorium: "Four movements",
  ytwork: "Roles recorded",
  musicprod: "Setup and practice",
  kasareconomy: "The geography",
  waterintel: "Field data",
  edc: "Systems already built",
  bdes: "Where it began",
  cognition: "What the piece is",
  "portfolio-quest": "How it plays",
  "abbys-place": "The idea behind the cottage",
  "thoda-slow": "Sampled, not invented",
  "bhaichara-cafe": "From menu to WhatsApp",
  "kasar-digital-twin": "The ridge, structured",
  "elena-tutor": "Five tools, no single source of truth",
  "healthcare-omnichannel": "One patient, three contexts",
  "soundcloud-analysis": "Why SoundCloud qualifies as mature",
  "ntcc-erickshaw": "The assembly floor",
  "menstrual-hygiene-station": "The question it asks",
};

const FACT_LABEL: Record<string, string> = {
  workgraph: "Stack and surface",
  lifeos: "System",
  projskep: "Method",
  "stars-pines": "Shape of the system",
  musicprod: "Instruments and releases",
};

const LINK_LABEL: Record<string, string> = {
  workgraph: "Live and source",
  lifeos: "Repositories",
  projskep: "Repository and homepage",
  psytrance: "Listen",
  musicprod: "Listen on SoundCloud",
};

const STATUS_NOTE: Record<NodeStatus, string> = {
  live: "A live demo is recorded in the archive.",
  verified: "Verified in the source archive.",
  proposal: "Proposal stage — not built or launched.",
  resume: "Resume-only concept — not a shipped product.",
  historical: "Historical work; kept as a record, not a current workflow claim.",
  private: "Private project — no public repository.",
  tbd: "Details are unresolved in the source and are not filled in here.",
  ended: "The role has ended; exact months and agency name were not supplied.",
  confirmed: "Confirmed in the source archive.",
};

function routeFor(id: string): string {
  if (PROJECT_IDS.has(id)) return `/work/${id}`;
  if (id.startsWith("p-")) return `/writing/${id}`;
  if (navigateServices.has(id)) return "/contact";
  if (id === "door-read" || id === "writing" || id === "door-getmade") return "/writing";
  return "/about";
}

const navigateServices = new Set([
  "svc-music",
  "svc-website",
  "svc-presence",
  "svc-film-score",
  "svc-video-edit",
  "svc-writing",
]);

function relatedFor(node: BoardNode): Related[] {
  const out: Related[] = [];
  for (const id of node.related ?? []) {
    const target = findNode(id);
    if (target) {
      const link = CROSS_LINKS.find(
        (l) => (l.from === node.id && l.to === id) || (l.to === node.id && l.from === id),
      );
      out.push({ title: target.title, href: routeFor(id), note: link?.label });
      continue;
    }
    const piece = (ROOT.children ?? [])
      .find((c) => c.id === "writing")
      ?.children?.find((c) => c.id === "door-read")
      ?.children?.find((c) => c.id === id);
    if (piece) out.push({ title: piece.title, href: `/writing/${id}`, note: "source text" });
  }
  return out;
}


/* What each screenshot actually is — labelled honestly in the caption
   (live demo vs local build vs repository page vs PDF page 1), so a repo
   landing page is never passed off as the running app. Projects absent
   here have no public build in the archive to capture (private,
   resume-only, roles-only, research write-ups) and fall back to a plain
   typographic plate. */
export const RESUME_URL = `${import.meta.env.BASE_URL ?? "/"}artefacts/resume/resume.pdf`;
export const RESUME_INTERNSHALA_URL = `${import.meta.env.BASE_URL ?? "/"}artefacts/resume/resume-internshala.pdf`;

const SHOT_BASE = `${import.meta.env.BASE_URL ?? "/"}shots/`;const SHOTS: Record<string, string> = {
  workgraph: "Live demo — amity-workgraph.vercel.app",
  lifeos: "Working build — LifeOS v2 single-file interface",
  baton: "GitHub repository — swappy-ops/baton",
  projskep: "Live homepage — swappy-ops.github.io/ProjSkep",
  semantic: "Earlier working build — Narrative System artefact",
  "stars-pines": "Working build — Stars & Pines site (single-file HTML)",
  cott: "GitHub repository — swappy-ops/apon",
  digidhaara: "GitHub repository — proposal codebase",
  "stone-age": "GitHub repository — proposal codebase",
  "nid-obs": "GitHub repository — portfolio_obervatory",
  opencodest: "GitHub repository — OpenCode Setup",
  cognition: "Working build — COGNITION v4 (single-file HTML)",
  "portfolio-quest": "Playable build — Portfolio Quest (single-file HTML)",
  "abbys-place": "Working build — brand proposal (single-file HTML)",
  "thoda-slow": "Working build — brand package (single-file HTML)",
  "bhaichara-cafe": "Working prototype — cafe ordering (single-file HTML)",
  psytrance: "Released track — SoundCloud / Swappy",
  musicprod: "SoundCloud profile — Swappy",
  waterintel: "GitHub repository — kasar_commons atlas",
  "kasar-digital-twin": "Working build — Kasar Devi Digital Twin",
  "menstrual-hygiene-station": "Working build — Hindi awareness station",
  "elena-tutor": "Working build — Elena's Tutor Dashboard case study",
  "healthcare-omnichannel": "Submission PDF — page 1",
  "soundcloud-analysis": "Product lifecycle deck (PDF) — page 1",
  "ntcc-erickshaw": "NTCC report (PDF) — page 1",
};

/* The link that opens the working thing — the live demo, the single-file
   build, the release. Labelled "Live/Open/Play/Listen/Homepage" in the
   archive; repositories and PDFs are records, not demos, so they never
   qualify. */
const LIVE_LABEL_RE = /^(live|open|play|listen|homepage)/i;
function liveFor(links: NodeLink[]): NodeLink | undefined {
  return links.find(
    (l) =>
      !/\.pdf($|\?)/i.test(l.url) &&
      !/github\.com/.test(l.url) &&
      (LIVE_LABEL_RE.test(l.label) || /soundcloud\.com/.test(l.url)),
  );
}

/* Projects whose working page was captured as a sequence of real screens
   (public/shots/<id>-f1.jpg … -fN.jpg — scripts/capture-shots.py FLOW_SHOTS;
   the labels here must match the script). Frames are real states of the
   running page — scroll positions, named sections, activated views — so the
   row reads as the flow of the build, not staged mockups. Projects without
   a runnable page get the single plate. */
const FLOW_FRAMES: Record<string, string[]> = {
  workgraph: ["The entrance", "Cloud access — choose mode", "Inside — the student view"],
  projskep: ["Homepage — opener", "Homepage — method", "Homepage — detail"],
  lifeos: ["Dashboard — all streams", "Fitness view", "Finance view", "Work view"],
  "stars-pines": ["The ridge finds people", "Why people come back", "Three ways to sleep well", "When you're ready"],
  cognition: ["The architecture", "Each person was a discovery", "The compression archive", "What the chats reveal"],
  "abbys-place": ["A place to talk", "Privacy is the luxury", "The village, at your speed", "Not a redesign of the cottage"],
  "thoda-slow": ["Palette off the actual tees", "Type and logo lockups", "The clothesline motif", "Honest scope of the build"],
  "bhaichara-cafe": ["The menu", "Specials and custom items", "The order handoff"],
  "kasar-digital-twin": ["Map — atlas explorer", "Stories view", "Graph view", "Water intel view"],
  "menstrual-hygiene-station": ["The question", "The two, side by side", "Myths", "Habits and the vote"],
  "elena-tutor": ["The persona", "Five tools, no single source", "Her day, mapped", "The design"],
  semantic: ["Publish your inner system", "System themes", "Trending nodes", "Discovery engine"],
  "portfolio-quest": ["The entrance", "Into the dungeon"],
  /* The coursework records — real pages of the submission PDFs. */
  "healthcare-omnichannel": ["The service domain", "The three channels, as journeys", "One system, three skins"],
  "soundcloud-analysis": ["The lifecycle, framed", "Maturity and monetisation", "The product, transformed"],
  "ntcc-erickshaw": ["The report cover", "The observed workflow — seven stages", "The pain points"],
};

/* What the flow row is screens of, when it is not the working build. */
const FLOW_LABELS: Record<string, string> = {
  "healthcare-omnichannel": "the submission record",
  "soundcloud-analysis": "the analysis decks",
  "ntcc-erickshaw": "the internship report",
};

function flowFor(id: string): { src: string; label: string }[] | undefined {
  const labels = FLOW_FRAMES[id];
  if (!labels) return undefined;
  return labels.map((label, i) => ({
    src: `${SHOT_BASE}${id}-f${i + 1}.jpg`,
    label,
  }));
}

/* One reading order everywhere Biodata is represented:
   Projects → College → Research & Community → Creative. Entry numbers follow
   this order so the ledgers read continuously top to bottom. */
export const CATEGORY_ORDER = [
  "Products & Systems",
  "College & Community",
  "Research & Community",
  "Creative Practice",
];

const rawProjects: BoardNode[] = (ROOT.children ?? [])
  .filter((c) => PROJECT_CHAPTERS.includes(c.id))
  .flatMap((c) => c.children ?? [])
  .filter((c) => c.kind === "item" && Boolean(c.summary?.length));

export const PROJECT_IDS = new Set(rawProjects.map((p) => p.id));

/* Build the entries, group them into the CATEGORY_ORDER shelves, keep the
   archive order inside each shelf, then number straight down the combined
   list — so every index page reads 01, 02, 03 … without jumps backwards. */
export const PROJECTS: Project[] = rawProjects
  .map((node) => {
    const project: Project = {
      id: node.id,
      slug: node.id,
      no: "",
      title: node.title,
      category:
        CHAPTER_LABEL[
          (ROOT.children ?? []).find((c) => c.children?.some((x) => x.id === node.id))?.id ?? ""
        ] ?? "Archive",
      year: node.date && /\d{4}/.test(node.date) ? node.date : undefined,
      note: node.date && !/\d{4}/.test(node.date) ? node.date : undefined,
      description: node.peek,
      badge: node.badge,
      status: node.status,
      paragraphs: node.summary ?? [],
      problem: node.problem,
      research: node.research,
      ideas: node.ideas,
      locked: node.locked,
      facts: node.facts ?? [],
      links: node.links ?? [],
      related: relatedFor(node),
      art: ART[node.id] ?? "index",
      featured: FEATURED.has(node.id),
      shot: SHOTS[node.id] ? `${SHOT_BASE}${node.id}.jpg` : undefined,
      shotLabel: SHOTS[node.id],
      live: liveFor(node.links ?? []),
      flow: flowFor(node.id),
      flowLabel: FLOW_LABELS[node.id],
    };
    return project;
  })
  .sort((a, b) => CATEGORY_ORDER.indexOf(a.category) - CATEGORY_ORDER.indexOf(b.category))
  .map((project, i) => ({ ...project, no: String(i + 1).padStart(2, "0") }));

export const PROJECT_MAP = new Map(PROJECTS.map((p) => [p.slug, p]));

export function sectionsFor(p: Project): CaseSection[] {
  const sections: CaseSection[] = [];
  let n = 1;
  const add = (s: Omit<CaseSection, "no">) => sections.push({ no: String(n++).padStart(2, "0"), ...s });

  if (p.paragraphs.length > 1) {
    add({
      label: CONTEXT_LABEL[p.id] ?? "Context and scope",
      paragraphs: p.paragraphs.slice(1),
    });
  }
  if (p.facts.length) {
    add({ label: FACT_LABEL[p.id] ?? "Specification", paragraphs: [], facts: p.facts });
  }
  if (p.links.length) {
    add({ label: LINK_LABEL[p.id] ?? "Builds", paragraphs: [], links: p.links });
  }
  if (p.related.length) {
    add({ label: "Connections", paragraphs: [], related: p.related });
  }
  if (p.status) {
    add({
      label: "Current status",
      paragraphs: [],
      note: `${p.badge ?? p.status.replace(/-/g, " ").toUpperCase()} — ${STATUS_NOTE[p.status]}`,
    });
  }
  return sections;
}

export const CATEGORIES = CATEGORY_ORDER.filter((c) => PROJECTS.some((p) => p.category === c));

/* Working Vocabulary — ordered most important to least, and phrased as
   capabilities ("what I can do") rather than passive category labels. */
export const DISCIPLINES = [
  { no: "01", title: "Interface", note: "I build products and software systems", count: PROJECTS.filter((p) => p.category === "Products & Systems").length },
  { no: "02", title: "Practice", note: "I lead experience, teams and events", count: findNode("experience")?.children?.length ?? 0 },
  { no: "03", title: "Sound", note: "I produce music, film scores and spoken word", count: findNode("creative")?.children?.length ?? 0 },
  { no: "04", title: "Research", note: "I study communities and field systems", count: PROJECTS.filter((p) => p.category === "Research & Community").length },
  { no: "05", title: "Writing", note: "I write titled essays and poems", count: PIECE_INDEX.length },
];

export interface TimelineEntry {
  year: string;
  date: string;
  title: string;
  detail: string;
  kind: string;
  certainty: "confirmed" | "per resume" | "proposal" | "approximate";
  href?: string;
}

export const TIMELINE: TimelineEntry[] = [
  {
    year: "2020",
    date: "2020",
    title: "Senior Secondary, Commerce",
    detail: "Delhi Public School, Noida — 88.75%.",
    kind: "Education",
    certainty: "confirmed",
    href: "/about",
  },
  {
    year: "2020",
    date: "Jul 2020 – present",
    title: "Freelance Video Editor",
    detail: "Storyboarding and post-production. Period as listed in the resume.",
    kind: "Work",
    certainty: "per resume",
  },
  {
    year: "2020–23",
    date: "2020–2023",
    title: "B.Sc Mathematics (Honours), attended",
    detail: "Dr. B. R. Ambedkar University Delhi. Left in 2023 before completion; no degree awarded.",
    kind: "Education",
    certainty: "confirmed",
    href: "/about",
  },
  {
    year: "2022–",
    date: "2022 – present",
    title: "Freelance Designer & Creative Technologist",
    detail: "UX/UI systems, interactive web, immersive frontend, typography and motion, audiovisual work.",
    kind: "Practice",
    certainty: "confirmed",
  },
  {
    year: "2023",
    date: "May–Jun 2023",
    title: "Vishy's / VSPM Trust",
    detail: "Graphic and logo design, social media — women-led handmade products.",
    kind: "Work",
    certainty: "confirmed",
    href: "/about",
  },
  {
    year: "2023",
    date: "Jun–Jul 2023",
    title: "Maker Lab Dehradun",
    detail: "UI/UX and social media manager for a robotics lab.",
    kind: "Work",
    certainty: "confirmed",
    href: "/about",
  },
  {
    year: "2023–",
    date: "2023 – present",
    title: "B.Des, UX & Interaction Design",
    detail: "Amity University, Noida. In progress.",
    kind: "Education",
    certainty: "confirmed",
    href: "/about",
  },
  {
    year: "2025",
    date: "2025",
    title: "Local LLM Proxy",
    detail: "Node.js, Ollama and ROCm on a self-built AMD machine. Historical work, cross-linked with Baton.",
    kind: "Project",
    certainty: "confirmed",
    href: "/work/localllm",
  },
  {
    year: "2025",
    date: "Apr–Jul 2025 · online",
    title: "BEIYO",
    detail: "Designer and Visual Curator / Graphic Design Intern, remote.",
    kind: "Work",
    certainty: "confirmed",
    href: "/about",
  },
  {
    year: "2025",
    date: "May–Jun 2025 · online",
    title: "InAmigos Foundation",
    detail: "Graphic designer, online — Project SEVA social creatives.",
    kind: "Work",
    certainty: "confirmed",
    href: "/about",
  },
  {
    year: "2025",
    date: "2025 · ended",
    title: "Shopify Partner Agency",
    detail: "Shopify design and development internship. Months and agency name not supplied.",
    kind: "Work",
    certainty: "approximate",
    href: "/about",
  },
  {
    year: "2025",
    date: "2025",
    title: "Fallacy of Belief in a System",
    detail: "Dark psytrance at 135 BPM with three-voice narration. On SoundCloud.",
    kind: "Sound",
    certainty: "confirmed",
    href: "/work/psytrance",
  },
  {
    year: "2025-",
    date: "2025 - present",
    title: "Experience Design Club",
    detail: "Systems Designer and Community Infrastructure Lead. Start month still to be checked.",
    kind: "Community",
    certainty: "approximate",
    href: "/work/edc",
  },
  {
    year: "2025",
    date: "Oct 2025",
    title: "Scratch Games - Project Guide",
    detail: "Written project guide: Scratch basics and ten game projects. PDF in the archive.",
    kind: "Project",
    certainty: "confirmed",
    href: "/work/scratch-games-guide",
  },
  {
    year: "2026",
    date: "June 2026",
    title: "DigiDhaara",
    detail: "Two-domain proposal for a foundation. Proposal only — not a launched site.",
    kind: "Proposal",
    certainty: "proposal",
    href: "/work/digidhaara",
  },
  {
    year: "2026",
    date: "June 2026",
    title: "Stone Age Huts, Pangot",
    detail: "Digital growth proposal and itemised quotation, delivered as static HTML.",
    kind: "Proposal",
    certainty: "proposal",
    href: "/work/stone-age",
  },
  {
    year: "2026",
    date: "May–Jul 2026",
    title: "NTCC — UX Research at Ahuja Industries",
    detail: "Industrial Design Project: workflow optimisation for e-rickshaw assembly operations, Meerut.",
    kind: "Project",
    certainty: "confirmed",
    href: "/work/ntcc-erickshaw",
  },
  {
    year: "2026",
    date: "13–19 Jul 2026",
    title: "OABC Fieldwork — Kind Beings",
    detail: "Week 1: topic finalisation and initial familiarisation for community outreach around Kasar Devi.",
    kind: "Fieldwork",
    certainty: "confirmed",
    href: "/work/kasareconomy",
  },
];

/* ── Present → 2020 presentation order ─────────────────────────────────────
   The TIMELINE array above stays the chronological source record (2020 →
   latest, as recorded). Display order is reverse-chronological: entries
   still ongoing lead under "Present", then closed years run newest →
   oldest, ending at 2020. No dates are invented or altered here. */

export const isOngoing = (t: TimelineEntry): boolean => /present/i.test(t.date);

const startYearOf = (t: TimelineEntry): number =>
  Number(t.date.match(/\d{4}/)?.[0] ?? t.year.match(/\d{4}/)?.[0] ?? 2020);

/** Last year mentioned in the date (2020 for "2020", 2023 for "2020–2023") —
    used to rank spanning entries such as the 2020–23 B.Sc above plain 2020. */
const endYearOf = (t: TimelineEntry): number => {
  const years = t.date.match(/\d{4}/g);
  return years ? Number(years[years.length - 1]) : startYearOf(t);
};

export interface TimelineGroup {
  label: string;
  entries: TimelineEntry[];
}

export function timelineGroups(): TimelineGroup[] {
  const byStartDesc = (a: TimelineEntry, b: TimelineEntry) => startYearOf(b) - startYearOf(a);
  const present = TIMELINE.filter(isOngoing).sort(byStartDesc);
  const closed = TIMELINE.filter((t) => !isOngoing(t));

  const groupMap = new Map<string, TimelineEntry[]>();
  for (const t of closed) {
    const list = groupMap.get(t.year) ?? [];
    list.push(t);
    groupMap.set(t.year, list);
  }
  const closedGroups = [...groupMap.entries()]
    .map(([label, entries]) => ({
      label,
      entries,
      sortYear: Math.max(...entries.map(endYearOf)),
      /* at equal years a plain year ("2023") precedes a range ("2020–23") */
      singleYear: /^\d{4}$/.test(label) ? 1 : 0,
    }))
    .sort((a, b) => b.sortYear - a.sortYear || b.singleYear - a.singleYear)
    .map(({ label, entries }) => ({ label, entries }));

  return [...(present.length ? [{ label: "Present", entries: present }] : []), ...closedGroups];
}

/** All entries in display order (Present first, then newest → oldest). */
export function timelineInDisplayOrder(): TimelineEntry[] {
  return timelineGroups().flatMap((g) => g.entries);
}

export const SKILLS: { label: string; items: string[] }[] = [
  { label: "UX and product", items: ["UX & UI design", "Interaction design", "Design systems", "Information architecture", "Wireframing", "Product thinking", "Visual storytelling", "Motion design", "Usability"] },
  { label: "Frontend and engineering", items: ["HTML5", "CSS3", "JavaScript", "TypeScript", "React", "Next.js", "Vite", "Python", "FastAPI", "Express", "SQLite", "Alembic", "Responsive design", "API integration", "Liquid templating", "Godot Engine"] },
  { label: "AI and systems", items: ["AI-assisted workflows", "Prompt systems", "Automation thinking", "AI product ideation", "Ollama / local LLMs", "Context engineering and persistent-memory orchestration"] },
  { label: "Visual and creative", items: ["Figma", "Photoshop", "Illustrator", "Lightroom", "GIMP", "After Effects", "Premiere Pro", "DaVinci Resolve"] },
  { label: "Audio and music", items: ["FL Studio", "Ableton Live", "Serum", "Sound design", "Spoken-word production", "Mixing and mastering"] },
];

export const CERTIFICATIONS = [
  { label: "Google — Digital Marketing & E-commerce", note: "Resume-listed" },
];
