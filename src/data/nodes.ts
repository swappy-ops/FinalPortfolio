import type { BoardNode } from "./types";
import { PIECE_INDEX } from "./pieceIndex";

/**
 * The board tree. All copy is faithful to Swapnil_Portfolio_Complete_Representation.md
 * and the Freeplane mindmap. Status badges preserve CONFIRMED / PROPOSED / TBD.
 * EXCLUDED items (Behance, Abhiram, namesakes, superseded/placeholder repos) are absent.
 */

/* Static artefacts shipped from public/artefacts/ (single-file HTML builds and
   coursework PDFs added Dec 2026). BASE_URL keeps links correct at both "/"
   (local/Vercel) and "/FinalPortfolio/" (GitHub Pages). */
const BASE = import.meta.env.BASE_URL ?? "/";
const art = (path: string) => `${BASE}artefacts/${path}`;

const edcSystems: BoardNode[] = [
  {
    id: "edc-onboarding",
    title: "Onboarding frameworks",
    kind: "artifact",
    lens: "explore",
    peek: "How new members are brought into the club.",
    summary: [
      "An existing system of the Experience Design Club: the framework that takes a new member from first contact to working participation.",
    ],
    badge: "EXISTING SYSTEM",
  },
  {
    id: "edc-sops",
    title: "SOPs",
    kind: "artifact",
    lens: "explore",
    peek: "Standard operating procedures for club work.",
    summary: [
      "Standard operating procedures written for the club's recurring work, so operations do not live only in people's heads.",
    ],
    badge: "EXISTING SYSTEM",
  },
  {
    id: "edc-elections",
    title: "Election systems",
    kind: "artifact",
    lens: "explore",
    peek: "How club leadership is chosen.",
    summary: [
      "The election system used to choose club leadership — part of the governance infrastructure described in the resume.",
    ],
    badge: "EXISTING SYSTEM",
  },
  {
    id: "edc-docs",
    title: "Documentation pipelines",
    kind: "artifact",
    lens: "explore",
    peek: "How club work gets written down and handed over.",
    summary: [
      "Documentation pipelines that keep club decisions, work and handovers written down and retrievable.",
    ],
    badge: "EXISTING SYSTEM",
  },
  {
    id: "edc-archives",
    title: "Archival workflows",
    kind: "artifact",
    lens: "explore",
    peek: "How the club keeps its record over time.",
    summary: [
      "Archival workflows for preserving the club's record — events, decisions and artefacts — across cohorts.",
    ],
    badge: "EXISTING SYSTEM",
  },
  {
    id: "edc-discourse",
    title: "Participatory discourse",
    kind: "artifact",
    lens: "explore",
    peek: "Formats that let members actually take part.",
    summary: [
      "Participatory discourse formats that give members a structured way to take part in club decisions and critique.",
    ],
    badge: "EXISTING SYSTEM",
  },
  {
    id: "edc-culture",
    title: "Interdisciplinary cultural programming",
    kind: "artifact",
    lens: "explore",
    peek: "Events that cross department and discipline lines.",
    summary: [
      "Interdisciplinary cultural programming — events and collaborations that cross department and discipline boundaries on campus.",
    ],
    badge: "EXISTING SYSTEM",
  },
];

const products: BoardNode[] = [
  {
    id: "workgraph",
    title: "Amity WorkGraph",
    kind: "item",
    lens: "explore",
    date: "Nexus (earlier name)",
    peek: "Closed-campus marketplace for internships, freelance and research at Amity.",
    badge: "VERIFIED · LIVE",
    status: "live",
    summary: [
      "Closed-campus freelance and opportunity marketplace for Amity students and faculty — internships, freelance projects, part-time roles and research collaborations.",
      "Canonical name Amity WorkGraph; Nexus was the earlier resume name. Started from a recurring campus problem during the B.Des arc.",
      "An earlier single-file HTML prototype under the Nexus name — static, with mock listings — prefigures the React/Express build above. It is linked as an artefact, not presented as the live product.",
    ],
    facts: [
      { label: "Stack", value: "React, Vite, Express, SQLite" },
      { label: "Repo", value: "swappy-ops/amity-workgraph" },
      { label: "Demo", value: "amity-workgraph.vercel.app (live)" },
    ],
    links: [
      { label: "Live demo", url: "https://amity-workgraph.vercel.app" },
      { label: "GitHub", url: "https://github.com/swappy-ops/amity-workgraph" },
      { label: "Nexus HTML prototype — static, mock listings", url: art("campus-marketplace/index.html") },
    ],
    related: ["college", "svc-website"],
  },
  {
    id: "lifeos",
    title: "LifeOS",
    kind: "item",
    lens: "explore",
    peek: "Personal telemetry OS — sleep, workouts, food, spending, study, tasks — with local AI reflection.",
    badge: "VERIFIED · 2 REPOS",
    status: "verified",
    summary: [
      "Personal telemetry OS unifying sleep, workouts, food, spending, study and tasks into one local AI-assisted system, with reflective local AI via Ollama.",
      "Two repos: LifeOS and lifeos_webui. Earlier single-file HTML / Android WebView / Tailscale framing is superseded.",
    ],
    facts: [
      { label: "Stack", value: "FastAPI, Alembic, SQLite, Ollama" },
      { label: "Repos", value: "LifeOS, lifeos_webui" },
    ],
    links: [
      { label: "GitHub · LifeOS", url: "https://github.com/swappy-ops/LifeOS" },
      { label: "GitHub · lifeos_webui", url: "https://github.com/swappy-ops/lifeos_webui" },
      { label: "LifeOS v2 — single-file telemetry interface", url: art("lifeos-v2/index.html") },
    ],
    related: ["svc-website", "baton"],
  },
  {
    id: "baton",
    title: "Baton",
    kind: "item",
    lens: "explore",
    peek: "Local-first persistent memory and orchestration for long-horizon AI workflows.",
    badge: "VERIFIED · MIT",
    status: "verified",
    summary: [
      "Local-first persistent memory, orchestration and observability for long-horizon AI workflows — preserves semantic continuity across AI-assisted engineering when context resets. Python, Docker, Ollama; repo topics include context engineering, RAG and reasoning persistence.",
      "Cross-linked, not merged, with the earlier Local LLM Proxy work (user-confirmed 2026-12-10) — the descriptions differ. A similarly named Baton handover site found in search is not linked from the repo and is not claimed here.",
    ],
    facts: [
      { label: "Stack", value: "Python, Docker, Ollama" },
      { label: "Licence", value: "MIT" },
    ],
    links: [{ label: "GitHub", url: "https://github.com/swappy-ops/baton" }],
    related: ["localllm", "svc-website"],
  },
  {
    id: "projskep",
    title: "ProjSkep",
    kind: "item",
    lens: "explore",
    peek: "Local-first semantic audio retrieval — FFT spectral engine over 100k+ asset libraries.",
    badge: "VERIFIED",
    status: "verified",
    summary: [
      "Local-first semantic audio retrieval: 2048-point FFT spectral engine and HNSW vector index turning 100k+ asset libraries into a searchable topology for creative work. C++ core, web UIs.",
      "Phase-2 cognitive operations (intent-driven retrieval, session memory) are described as planned in the README.",
    ],
    facts: [
      { label: "Stack", value: "C++ core, web UIs, HNSW index" },
      { label: "Homepage", value: "swappy-ops.github.io/ProjSkep (listed in repo)" },
    ],
    links: [
      { label: "GitHub", url: "https://github.com/swappy-ops/ProjSkep" },
      { label: "Homepage (listed in repo)", url: "https://swappy-ops.github.io/ProjSkep/" },
    ],
    related: ["musicprod"],
  },
  {
    id: "semantic",
    title: "Semantic Observatory",
    kind: "item",
    lens: "explore",
    date: "ex-Narrative / Probabilistic Poetry",
    peek: "Nonlinear semantic traversal — poetry × systems thinking, atmospheric HCI.",
    badge: "VERIFIED · DEMO 404",
    status: "verified",
    summary: [
      "Exploratory Next.js environment for nonlinear semantic traversal and atmospheric HCI (poetry × systems thinking): traversal by semantic overlap, proximity, recurrence and probabilistic motif relations. Formerly Narrative System and Probabilistic Poetry Navigation System (merged).",
      "Earlier iteration: a single-file HTML spinning-wheel poem selector with per-poem analysis. That wheel already exists as its own project — it is linked from here, not rebuilt. The repo-linked GitHub Pages demo returned 404 on 2026-12-10; no live claim is made.",
    ],
    facts: [
      { label: "Repo", value: "swappy-ops/semantic-cognition-archive" },
      { label: "Demo", value: "GitHub Pages returned 404 (2026-12-10)" },
    ],
    links: [
      { label: "GitHub", url: "https://github.com/swappy-ops/semantic-cognition-archive" },
      { label: "Narrative System — earlier single-file iteration", url: art("narrative-system/index.html") },
    ],
    related: ["writing", "svc-writing", "cognition"],
  },
  {
    id: "stars-pines",
    title: "Stars & Pines V2",
    kind: "item",
    lens: "explore",
    date: "repo s-p",
    peek: "Local-first hospitality ops for a guesthouse & cafe in Kasar Devi — five web apps, no cloud.",
    badge: "VERIFIED",
    status: "verified",
    summary: [
      "Local-first hospitality operations for Stars and Pines guesthouse & cafe, Kasar Devi: one FastAPI + SQLite backend, five single-file web apps (guest, cafe, family, staff, dashboard), systemd/nginx/Firefox-kiosk provision — no cloud between check-in and bill.",
      "Superseded repos (stars-pines Firebase generation, starsandpinesv2) are not given separate boxes. Repo licence: Private, sits with Stars and Pines, Kasar Devi.",
      "In front of the operations system sits a guest-facing single-file site for the house on Crank's Ridge (v3.5 in the archive) — linked below as the public face of the same place.",
    ],
    facts: [
      { label: "Stack", value: "FastAPI, SQLite, five single-file web apps" },
      { label: "Repo", value: "swappy-ops/s-p" },
    ],
    links: [
      { label: "GitHub", url: "https://github.com/swappy-ops/s-p" },
      { label: "Stars & Pines — Crank's Ridge site (single-file HTML)", url: art("stars-and-pines-site/index.html") },
    ],
    related: ["kasareconomy", "svc-website", "kasar-digital-twin"],
  },
  {
    id: "cott",
    title: "Cott / Apon",
    kind: "item",
    lens: "explore",
    date: "repo apon",
    peek: "Static saree storefront MVP — order completes via a prefilled WhatsApp message.",
    badge: "VERIFIED",
    status: "verified",
    summary: [
      "Static React + Vite + TypeScript saree storefront MVP; an order completes via a prefilled WhatsApp message — no backend by design.",
      "Canonical repo apon; repo cott is a superseded duplicate, repo an empty placeholder — neither gets its own box. Distinct from the Supriyo pilot.",
    ],
    facts: [
      { label: "Stack", value: "React, Vite, TypeScript (static)" },
      { label: "Repo", value: "swappy-ops/apon" },
    ],
    links: [{ label: "GitHub", url: "https://github.com/swappy-ops/apon" }],
    related: ["supriyo"],
  },
  {
    id: "supriyo",
    title: "Supriyo — Saree Store pilot",
    kind: "item",
    lens: "explore",
    peek: "Operational saree-store pilot with WhatsApp handoff and hosted checkout — not a marketplace.",
    badge: "VERIFIED",
    status: "verified",
    summary: [
      "Operational saree-store pilot, explicitly not a marketplace: picture-first storefront, Express + SQLite order records, WhatsApp handoff, Cashfree hosted checkout and buyer tracking, with a ship → deliver → confirm → dispute → close → refund flow.",
      "Production-readiness checklist still open (real saree photos and prices). Distinct from Cott / Apon.",
    ],
    facts: [
      { label: "Stack", value: "Express, SQLite, Cashfree, WhatsApp handoff" },
      { label: "Status", value: "Production checklist open" },
    ],
    links: [{ label: "GitHub · swappy-ops", url: "https://github.com/swappy-ops" }],
    related: ["cott", "svc-website"],
  },
  {
    id: "digidhaara",
    title: "DigiDhaara",
    kind: "item",
    lens: "explore",
    date: "June 2026",
    peek: "Two-domain proposal for a foundation: community cloud + maker marketplace.",
    badge: "PROPOSAL STAGE",
    status: "proposal",
    summary: [
      "Proposal (June 2026) for the DigiDhaara Foundation: digidhaara.org Community Cloud (a participation platform replacing a WordPress brochure) and digidhaara.com Shopify marketplace connecting women makers to buyers.",
      "Static-HTML prototypes and the proposal live in the repo; estimated 5–7 working days. Proposal stage — not confirmed as built sites.",
    ],
    facts: [
      { label: "Estimated timeline", value: "5–7 working days (proposal)" },
      { label: "Repo", value: "swappy-ops/digidhaara" },
    ],
    links: [{ label: "GitHub", url: "https://github.com/swappy-ops/digidhaara" }],
    related: ["svc-website", "svc-presence"],
  },
  {
    id: "stone-age",
    title: "Stone Age Huts, Pangot",
    kind: "item",
    lens: "explore",
    date: "June 2026",
    peek: "Digital growth proposal and itemised quotation — static HTML deliverables.",
    badge: "PROPOSAL STAGE",
    status: "proposal",
    summary: [
      "Digital growth proposal and itemised quotation prepared for Stone Age Huts, Pangot (June 2026), delivered as static HTML. Proposal and quote stage — not a live website.",
    ],
    facts: [{ label: "Deliverable", value: "Proposal + itemised quotation (static HTML)" }],
    links: [{ label: "GitHub", url: "https://github.com/swappy-ops/StoneAgeHuts" }],
    related: ["svc-website"],
  },
  {
    id: "nid-obs",
    title: "NID Portfolio Observatory",
    kind: "item",
    lens: "explore",
    date: "repo portfolio_obervatory",
    peek: "Playwright capture + comparative analysis of eight NID interaction-design portfolios.",
    badge: "VERIFIED",
    status: "verified",
    summary: [
      "Playwright capture pipeline and comparative analysis of eight shortlisted NID interaction-design portfolios, plus a React/Vite/D3 visualisation app over the dataset.",
      "Canonical repo is the misspelled portfolio_obervatory; the correctly spelled twin is an empty placeholder and gets no box.",
    ],
    links: [
      { label: "GitHub", url: "https://github.com/swappy-ops/portfolio_obervatory" },
    ],
    related: ["svc-website"],
  },
  {
    id: "opencodest",
    title: "OpenCode Setup",
    kind: "item",
    lens: "explore",
    date: "opencodest",
    peek: "Agent setup & permanent-memory system — AGENTS.md, state, queue, decisions, savepoints.",
    badge: "VERIFIED",
    status: "verified",
    summary: [
      "OpenCode agent setup and permanent-memory system: AGENTS.md, SYSTEM state, queue, decisions and savepoints. Documentation and agent configuration — no application code.",
    ],
    links: [{ label: "GitHub", url: "https://github.com/swappy-ops/opencodest" }],
    related: ["baton"],
  },
  {
    id: "textile-archive",
    title: "Textile Archive",
    kind: "item",
    lens: "explore",
    peek: "HTML archive — 63 records, 61 WhatsApp catalogue photos.",
    badge: "PRIVATE · NO PUBLIC REPO",
    status: "private",
    summary: [
      "Cataloguing project: an HTML archive with 63 records and 61 WhatsApp catalogue photos; intended photo classification and product database for textile cataloguing.",
      "Private project context — no public repo.",
    ],
    facts: [
      { label: "Records", value: "63" },
      { label: "Photos", value: "61 WhatsApp catalogue photos" },
    ],
    related: ["svc-website"],
  },
  {
    id: "localllm",
    title: "Local LLM Proxy",
    kind: "item",
    lens: "explore",
    date: "2025",
    peek: "Anthropic-to-Ollama proxy on ROCm — historical work, cross-linked with Baton.",
    badge: "HISTORICAL",
    status: "historical",
    summary: [
      "2025 project: Node.js, Ollama, ROCm on Ryzen 5 5500 + AMD RX 6600 — an Anthropic-to-Ollama proxy substituting local models into the Claude Code architecture, with GPU acceleration on Ubuntu.",
      "Historical project: included as past technical work, not a current workflow preference. User-confirmed 2026-12-10: identified with Baton on GitHub — cross-linked, not merged (descriptions differ).",
    ],
    related: ["baton"],
  },
  {
    id: "gamified-todo",
    title: "Gamified To-Do List App",
    kind: "item",
    lens: "explore",
    peek: "Figma UI/UX concept — gamification in task scheduling.",
    badge: "RESUME-ONLY",
    status: "resume",
    summary: [
      "Resume project: a Figma UI/UX concept integrating gamification features into a task-scheduling app. A concept, not a shipped product.",
    ],
  },
  {
    id: "side-rpg",
    title: "Side-Scrolling RPG",
    kind: "item",
    lens: "explore",
    peek: "Resume interest project — UI/UX, sound and visual design; Godot in skills.",
    badge: "RESUME-ONLY",
    status: "resume",
    summary: [
      "Resume additional-interest project: a side-scrolling role-playing game combining UI/UX, sound and visual design for an immersive player experience. Godot appears in listed skills.",
    ],
  },
  {
    id: "cognition",
    title: "COGNITION v4",
    kind: "item",
    lens: "explore",
    date: "2026 · single-file HTML",
    peek: "A cognitive-architecture microsite — symbolic compression, associative bandwidth, a compression archive of people and chats.",
    badge: "SINGLE-FILE HTML · EXPERIMENT",
    status: "verified",
    summary: [
      "Experimental single-file site (May 2026) presenting a 'cognitive architecture': recursive cognition, symbolic compression and associative bandwidth, organised as The Architecture, Each Person Was a Discovery, The Compression Archive, What the Chats Reveal and The Profile.",
      "The on-page metrics (Cognition 0.92, Velocity, Recursion…) are part of the piece's presentational device, not measured claims — the site is linked as an artefact of systems-thinking-as-interface, in the lineage that leads to Semantic Observatory.",
    ],
    facts: [
      { label: "Format", value: "Single-file HTML, no backend" },
      { label: "Version in archive", value: "v4 (later than the EVOLVED single-file iteration)" },
    ],
    links: [{ label: "Open COGNITION v4", url: art("cognition/index.html") }],
    related: ["semantic", "opencodest"],
  },
  {
    id: "portfolio-quest",
    title: "Portfolio Quest",
    kind: "item",
    lens: "explore",
    date: "2026 · standalone HTML game",
    peek: "A playable dungeon portfolio — walk fire and water avatars through rooms to discover the work.",
    badge: "STANDALONE HTML GAME",
    status: "verified",
    summary: [
      "Standalone single-file game (March 2026): two avatars — WASD for Fire, arrow keys for Water — walk into doors to enter rooms that present the portfolio (UI/UX · graphic design · game dev · music production). ESC closes; touch sticks are included.",
      "A self-contained take on the portfolio-as-game idea, distinct from this site's RPG mode: it stands alone as one HTML file with no dependencies.",
    ],
    facts: [{ label: "Controls", value: "WASD (Fire) · Arrow keys (Water) · ESC to close" }],
    links: [{ label: "Play Portfolio Quest", url: art("portfolio-quest/index.html") }],
    related: ["side-rpg", "semantic"],
  },
  {
    id: "abbys-place",
    title: "Abby's Place — Brand Proposal",
    kind: "item",
    lens: "explore",
    date: "2026 · Crank's Ridge, Kasar Devi",
    peek: "Visual brand proposal for a ridge cottage: 'a place to talk', sold on privacy and conversation, not the view.",
    badge: "PROPOSAL STAGE",
    status: "proposal",
    summary: [
      "Visual brand proposal for Abby's Place, a cottage on Crank's Ridge, Kasar Devi — built around one idea: 'the conversations you don't usually get to have.' Privacy is framed as the luxury ('not isolation — choice'), and the copy argues the cottage should be remembered through what happens in it, not its floor plan.",
      "The proposal closes with a next phase: a public website carrying the story, rewritten listings, a photography system for experiences rather than rooms, a visual identity and social media that documents moments. Proposal stage — a pitch document with photography embedded, not a launched site.",
    ],
    facts: [
      { label: "Setting", value: "Crank's Ridge · Kasar Devi · Almora" },
      { label: "Format", value: "Single-file HTML proposal, images embedded" },
    ],
    links: [{ label: "Open the brand proposal", url: art("abbys-place/index.html") }],
    related: ["stars-pines", "kasareconomy", "svc-presence"],
  },
  {
    id: "thoda-slow",
    title: "Thoda Slow — Brand Package",
    kind: "item",
    lens: "explore",
    date: "2026 · Kasar Devi",
    peek: "Brand package v1 pitch for a Kasar Devi clothing label — palette, type and lockups sampled from 20 real posts.",
    badge: "PROPOSAL · PITCH DRAFT v1",
    status: "proposal",
    summary: [
      "Brand package pitch draft (v1 prototype) for Thoda Slow, a clothing label from Kasar Devi, Almora. Palette swatches are sampled from photographs of the actual products — the Kasar tee, the block-print stall cloth, the pine forest, the Kumaoni tee — 'not a mood board'; three logo lockups refine the existing hand-painted wordmark, kept editorial.",
      "The document runs palette · type · logo directions · signature motif ('the clothesline') · homepage prototype · build notes, under the line 'Story first. Community second. Commerce third.' What is missing to go further is named in the file itself: a cut vector logo, real prices/SKUs/inventory, real product photography, and a storefront decision (Shopify Storefront API vs a simpler headless cart) before a Next.js build.",
    ],
    facts: [
      { label: "Status in file", value: "Pitch draft — every colour and product name pulled from the actual Instagram feed" },
      { label: "Format", value: "Single-file HTML brand package" },
    ],
    links: [{ label: "Open the brand package", url: art("thoda-slow/index.html") }],
    related: ["svc-presence", "kasareconomy"],
  },
  {
    id: "bhaichara-cafe",
    title: "Bhai-Chara Cafe — Ordering",
    kind: "item",
    lens: "explore",
    date: "2026 · single-file HTML",
    peek: "Cafe menu and WhatsApp ordering on a phone — tap items, add a token/table and a note, order goes to staff.",
    badge: "PROTOTYPE · SINGLE-FILE HTML",
    status: "verified",
    summary: [
      "Phone-first cafe ordering build: beverages at ₹99 (mango shake, banana shake, cold coffee, peach ice tea, mint mojito), specials at ₹60, cans and bottles, an 'add custom item' path, quantity steppers, a table/token field and an optional note. The order completes via WhatsApp to staff — no backend, the same handoff pattern as Cott / Apon.",
      "The archive holds three iterations (June 2026); the linked file is the latest, with steppers, token and order-sent flow.",
    ],
    facts: [{ label: "Checkout", value: "Prefilled WhatsApp order to staff — no backend by design" }],
    links: [{ label: "Open the cafe ordering prototype", url: art("bhaichara-cafe/index.html") }],
    related: ["cott", "svc-website"],
  },
];

const experience: BoardNode[] = [
  {
    id: "beiyo",
    title: "BEIYO",
    kind: "item",
    lens: "explore",
    date: "Apr–Jul 2025 · online",
    peek: "Designer & Visual Curator / Graphic Design Intern — remote, Apr–Jul 2025.",
    badge: "CONFIRMED · REMOTE",
    status: "confirmed",
    summary: [
      "Online (remote) Designer & Visual Curator / Graphic Design Intern, April–July 2025 (user-confirmed 2026-12-10; role online, not onsite).",
      "Hostel UX research, competitor analysis, listing presentation, moodboards, layout explorations, low-fidelity Figma wireframes, navigation and information hierarchy, promotional graphics and digital brand tone.",
    ],
    facts: [
      { label: "Mode", value: "Online (remote)" },
      { label: "Period", value: "Apr–Jul 2025" },
    ],
    related: ["svc-presence"],
  },
  {
    id: "inamigos",
    title: "InAmigos Foundation",
    kind: "item",
    lens: "explore",
    date: "May–Jun 2025 · online",
    peek: "Graphic Designer, online — Project SEVA social creatives.",
    badge: "CONFIRMED · ONLINE",
    status: "confirmed",
    summary: [
      "Graphic Designer, online, May–June 2025 (user-confirmed 2026-12-10). Project SEVA social media creatives.",
      "Scope note: the resume's street-dog welfare campaign and 50,000+ meals/clothing claim is flagged in the source for verification before public use, so it is not asserted here.",
    ],
    facts: [
      { label: "Mode", value: "Online" },
      { label: "Period", value: "May–Jun 2025" },
    ],
    related: ["svc-presence"],
  },
  {
    id: "shopify",
    title: "Shopify Partner Agency",
    kind: "item",
    lens: "explore",
    date: "2025 · ended",
    peek: "Shopify Design & Development Intern — ended; months & agency name TBD.",
    badge: "CONFIRMED · ENDED",
    status: "ended",
    summary: [
      "Shopify Design & Development Intern, 2025, ended (confirmed by Swapnil 2026-12-10; exact months and agency name TBD).",
      "Storefront UI/UX customisation, Liquid templating, client-facing design systems.",
    ],
    facts: [{ label: "Period", value: "2025 — ended (months TBD)" }],
    related: ["svc-website"],
  },
  {
    id: "makerlab",
    title: "Maker Lab Dehradun",
    kind: "item",
    lens: "explore",
    date: "Jun–Jul 2023",
    peek: "UI/UX & Social Media Manager — YouTube, Instagram, Meta for a robotics lab.",
    badge: "CONFIRMED",
    status: "confirmed",
    summary: [
      "UI/UX & Social Media Manager, June–July 2023: YouTube, Instagram and Meta presence for a robotics lab — reels, shorts, event and long-form video.",
      "One resume states 5,000+ cumulative views.",
    ],
    facts: [{ label: "Period", value: "Jun–Jul 2023" }],
    related: ["svc-video-edit", "svc-presence"],
  },
  {
    id: "vishys",
    title: "Vishy's / VSPM Trust",
    kind: "item",
    lens: "explore",
    date: "May–Jun 2023",
    peek: "Graphic/logo design & social media for a women-led handmade products trust.",
    badge: "CONFIRMED",
    status: "confirmed",
    summary: [
      "Graphic/Logo Designer & Social Media Manager, May–June 2023: brand identity, social visuals across Facebook, Instagram and Etsy for a women-led handmade products initiative.",
    ],
    facts: [{ label: "Period", value: "May–Jun 2023" }],
    related: ["svc-presence"],
  },
  {
    id: "freelance-designer",
    title: "Freelance Designer & Creative Technologist",
    kind: "item",
    lens: "explore",
    date: "2022–Present",
    peek: "UX/UI systems, interactive web, immersive frontend, audiovisual storytelling.",
    badge: "CONFIRMED",
    status: "confirmed",
    summary: [
      "2022–Present: UX/UI systems, interactive web, immersive frontend, typography/motion, audiovisual storytelling, cinematic editing and sound design.",
    ],
    facts: [{ label: "Period", value: "2022–Present" }],
    related: ["svc-website", "svc-writing"],
  },
  {
    id: "freelance-video",
    title: "Freelance Video Editor",
    kind: "item",
    lens: "explore",
    date: "Jul 2020–Present (resume)",
    peek: "Storyboarding, editing, on-time delivery — practice since 2020.",
    badge: "CONFIRMED",
    status: "confirmed",
    summary: [
      "July 2020–Present in a resume: pre-production storyboarding and post-production editing for client projects, with on-time delivery.",
    ],
    facts: [{ label: "Period", value: "Jul 2020–Present (per resume)" }],
    related: ["svc-video-edit"],
  },
];

const creative: BoardNode[] = [
  {
    id: "psytrance",
    title: "Fallacy of Belief in a System",
    kind: "item",
    lens: "explore",
    date: "2025",
    peek: "Dark psytrance at 135 BPM with three-voice spoken-word narration — on SoundCloud.",
    badge: "CONFIRMED · SOUNDCLOUD",
    status: "confirmed",
    summary: [
      "Personal production, 2025: a dark psytrance track at 135 BPM in FL Studio using Serum, with a three-voice ElevenLabs narration setup for a spoken-word AI collaboration.",
      "User-confirmed 2026-12-10: this psytrance track is 'Fallacy of Belief in a System'. Released on SoundCloud as Swappy.",
    ],
    facts: [{ label: "Release", value: "SoundCloud / Swappy" }],
    links: [
      { label: "Listen on SoundCloud", url: "https://soundcloud.com/swapnil-karki/fallacy-of-belief-in-a-system" },
    ],
    related: ["p-2026-04-04-fallacy-of-belief-in-a-system", "svc-music", "svc-film-score"],
  },
  {
    id: "auditorium",
    title: "AUDITORIUM",
    kind: "item",
    lens: "explore",
    peek: "Long-form theatrical/spoken-word music — four movements, English + Hindi/Urdu.",
    badge: "EVOLVING PROJECT",
    status: "confirmed",
    summary: [
      "Long-form theatrical / spoken-word music project: a four-movement English + Hindi/Urdu monologue concept, sample-based hip-hop and strings; archetypes Observer / Auditorium / Gambler-Lover-Thinker.",
      "Daybook linkage: titled pieces 'Gambler, Lover and Thinker' (2026-09-28), 'Gamblers (pt.2)', 'AUD' (2025-10-25). An evolving project.",
    ],
    related: [
      "p-2026-09-28-gambler-lover-and-thinker",
      "p-2026-09-28-gamblers-pt-2",
      "p-2025-10-25-aud",
      "svc-writing",
      "svc-music",
    ],
  },
  {
    id: "ytwork",
    title: "YouTube Music & Video Work",
    kind: "item",
    lens: "explore",
    peek: "2nd assistant director, video editor, director/audio/editor across productions.",
    badge: "ROLES ONLY · TITLES TBD",
    status: "tbd",
    summary: [
      "Resume lists roles across productions: 2nd Assistant Director (music video); Video Editor (music video); Director/Audio/Editor (interview).",
      "Specific titles and dates were not supplied in the retrieved resume (TBD).",
    ],
    related: ["svc-video-edit", "svc-film-score"],
  },
  {
    id: "musicprod",
    title: "Music Production & Audio",
    kind: "item",
    lens: "explore",
    peek: "FL Studio, Ableton Live, Serum — sound design, spoken-word production, mixing, mastering.",
    badge: "CONFIRMED",
    status: "confirmed",
    summary: [
      "FL Studio, Ableton Live and Serum; sound design, spoken-word production, audiovisual storytelling, mixing and mastering.",
      "Specs (user-supplied 2026-12-10): self-built PC — Ryzen 5 5500 + AMD RX 6600 GPU; Edifier MR3 studio monitors; Sennheiser HD560S headphones; dynamic USB microphone used to record vocals. HD560S/MiniLab 3 are workflow context, not portfolio achievements.",
    ],
    facts: [
      { label: "Instruments", value: "FL Studio · Ableton Live · Serum" },
      { label: "Releases", value: "SoundCloud / Swappy — 44 tracks" },
    ],
    links: [
      { label: "SoundCloud profile — Swappy", url: "https://soundcloud.com/swapnil-karki" },
    ],
    related: ["svc-music", "svc-film-score"],
  },
];

const research: BoardNode[] = [
  {
    id: "kasareconomy",
    title: "Kasar Devi Artist Economy",
    kind: "item",
    lens: "explore",
    peek: "Research on the Gadholi–Mat–Materna corridor artist economy and a possible Commons model.",
    badge: "RESEARCH",
    status: "confirmed",
    summary: [
      "Research around the Gadholi–Mat–Materna corridor, temple belt and Crank's Ridge: local artist economy, village-level creative/community infrastructure and a possible Commons model.",
      "Proposals and hypotheses are research, not implemented outcomes. Verified builds in the same geography: Stars & Pines V2 (s-p) and the kasar_commons atlas.",
    ],
    related: ["stars-pines", "waterintel", "kasar-digital-twin"],
  },
  {
    id: "waterintel",
    title: "Water Intelligence / Kasar Commons",
    kind: "item",
    lens: "explore",
    date: "public atlas: kasar_commons",
    peek: "Open field data & atlas — water nodes, GPX trail/water maps, water-intelligence UI.",
    badge: "VERIFIED REPO",
    status: "verified",
    summary: [
      "Research and mapping on water infrastructure, local resource allocation and community systems around Kasar Devi: Gadholi/Mat village context, panchayat information needs, spring maintenance, pipeline history and water rights.",
      "Public companion repo kasar_commons: open field data and atlas — water nodes, GPX trail/water maps and a water-intelligence UI. Underlying kasar_water_intelligence research data is private. Earlier frozen-snapshot note (2–3 Jun 2026) not externally verified.",
    ],
    links: [{ label: "GitHub · kasar_commons", url: "https://github.com/swappy-ops/kasar_commons" }],
    related: ["kasareconomy", "stars-pines", "kasar-digital-twin"],
  },
  {
    id: "kasar-digital-twin",
    title: "Kasar Devi Digital Twin",
    kind: "item",
    lens: "explore",
    date: "2026 · single-file HTML · v1.0",
    peek: "Interactive atlas of the ridge — zones, locations, stories, graph, directory, water intelligence and community in one file.",
    badge: "SINGLE-FILE HTML · VERIFIED BUILD",
    status: "verified",
    summary: [
      "Interactive geographic intelligence system for Kasar Devi, Almora (29.63°N · 79.65°E · 2,116 m): Atlas, Stories, Graph, Directory, Water Intel and Community views over zones A–G — C-Belt / Stars & Pines corridor, Crank's Ridge, Gadholi / Mat cluster, Ram Singh Mehra belt, Kasar Devi temple belt, Forest & Trails, and Water Infrastructure — with satellite/terrain/Earth layer links.",
      "The July 2026 build is the latest of the archive's Kasar single-file builds (the June atlas and commons files precede it; their identical duplicate copies collapse into this one artefact). Self-contained single HTML file — no backend, no data fetch at runtime.",
    ],
    facts: [
      { label: "Coordinates", value: "29.6300°N · 79.6500°E · 2,116 m" },
      { label: "Zones", value: "A–G, temple belt to water infrastructure" },
    ],
    links: [{ label: "Open the digital twin", url: art("kasar-devi-digital-twin/index.html") }],
    related: ["waterintel", "kasareconomy", "stars-pines"],
  },
  {
    id: "menstrual-hygiene-station",
    title: "Menstrual Hygiene Station",
    kind: "item",
    lens: "explore",
    date: "2026 · Hindi · single-file HTML",
    peek: "A Hindi health-awareness station asking why urination gets a toilet, water and privacy — and menstruation gets silence.",
    badge: "HEALTH AWARENESS · SINGLE-FILE HTML",
    status: "confirmed",
    summary: [
      "Hindi (Devanagari) awareness-station page built around one question — 'मासिक धर्म और पेशाब: क्या अंतर है?' (Menstruation and urination: what is the difference?) 'जब दोनों प्राकृतिक हैं — तो एक पर चुप्पी क्यों?' (When both are natural, why silence on one?) It sets the two side by side: both natural processes, both needing a toilet, water, privacy and hygiene, neither a disease, both part of women's lives. The differences are practical and social — minutes versus 4–7 days, no product versus pads/cloth/cups changed every 4–6 hours, safe disposal, and the stigma attached to one and not the other.",
      "Myths are answered one by one (periods are impure; periods must not be talked about; old cloth is always safe; the pickle myth), followed by habits — change pads every 4–6 hours, wash hands with soap, use clean water, dispose of used pads safely, consult a health worker, talk about periods openly. The station closes with an activity inviting visitors to vote on the biggest barrier: lack of information, shame/stigma, lack of facilities, or cost. The file carries no designer credit; authorship was confirmed by Swapnil (Dec 2026).",
    ],
    facts: [
      { label: "Language", value: "Hindi (Devanagari)" },
      { label: "Format", value: "Single-file HTML awareness station with visitor sticker-vote activity" },
    ],
    links: [{ label: "Open the awareness station", url: art("menstrual-hygiene-station/index.html") }],
  },
];

const education: BoardNode[] = [
  {
    id: "amity-ed",
    title: "Amity University, Noida",
    kind: "item",
    lens: "explore",
    date: "2023–Present",
    peek: "Bachelor of Design — UX & Interaction Design.",
    badge: "IN PROGRESS",
    status: "confirmed",
    summary: [
      "Bachelor of Design — UX & Interaction Design, 2023–Present, Amity University, Noida.",
    ],
    facts: [{ label: "Programme", value: "B.Des, UX & Interaction Design" }],
    related: ["college"],
  },
  {
    id: "ambedkar",
    title: "Dr. B. R. Ambedkar University Delhi",
    kind: "item",
    lens: "explore",
    date: "2020–2023 · discontinued",
    peek: "Attended B.Sc. Mathematics (Honours) — left in 2023, no degree awarded.",
    badge: "NO DEGREE",
    status: "tbd",
    summary: [
      "Attended the B.Sc. Mathematics (Honours) programme from 2020–2023; quit in 2023 before completion. No degree awarded (user-confirmed 2026-12-10).",
    ],
    facts: [{ label: "Attended", value: "2020–2023, discontinued" }],
  },
  {
    id: "dps",
    title: "Delhi Public School, Noida",
    kind: "item",
    lens: "explore",
    date: "2020 · 88.75%",
    peek: "Senior Secondary (Commerce), 88.75%.",
    badge: "CONFIRMED",
    status: "confirmed",
    summary: ["Delhi Public School, Noida — Senior Secondary (Commerce), 2020, 88.75%."],
  },
];

const collegeChildren: BoardNode[] = [
  {
    id: "edc",
    title: "Experience Design Club",
    kind: "item",
    lens: "explore",
    date: "2025–Present",
    peek: "Systems Designer & Community Infrastructure Lead — seven existing club systems inside.",
    badge: "CONFIRMED",
    status: "confirmed",
    summary: [
      "Experience Design Club, Amity University — Systems Designer & Community Infrastructure Lead, 2025–Present.",
      "Resume describes governance, participation and operational systems. Each system below is an already-built record, explorable as its own artifact — not a promise or service.",
      "EDC start month is still to be checked by Swapnil (TBD).",
    ],
    facts: [{ label: "Role", value: "Systems Designer & Community Infrastructure Lead" }],
    children: edcSystems,
    related: ["college", "research"],
  },
  {
    id: "bdes",
    title: "B.Des learning arc",
    kind: "item",
    lens: "explore",
    date: "2023–",
    peek: "The design degree arc — and where Amity WorkGraph was born.",
    badge: "IN PROGRESS",
    status: "confirmed",
    summary: [
      "The B.Des learning arc from 2023 onward, and the campus-born build that came out of it: Amity WorkGraph, started from a recurring campus problem.",
    ],
    related: ["workgraph", "amity-ed"],
  },
  {
    id: "elena-tutor",
    title: "Elena's Tutor Dashboard",
    kind: "item",
    lens: "explore",
    date: "B.Des · 5th semester coursework",
    peek: "One home for an independent tutor's schedule, progress, invoices and parent messages — replacing five scattered tools.",
    badge: "COURSEWORK · PERSONA-BASED CONCEPT",
    status: "confirmed",
    summary: [
      "Persona-based dashboard concept (research → data plan → layout): Elena Petrova, 42, an independent online tutor teaching high-school Mathematics and Physics to 15–20 students, 30–40 hours a week from her home office. Sessions run over Zoom and Google Meet; notes live in Miro and spreadsheets; payments arrive via PayPal/Stripe — and because she works alone, every admin task is hers alone too. Teaching is only half the job; scheduling, tracking, invoicing and parent communication is where her time and income leak away.",
      "Each dashboard block exists because a documented task needs it: check the schedule (chronological sessions with meeting links, day/week filters), review student progress (topics covered, scores, areas to improve), prepare for sessions (next 24–48h prep list), send invoices and track payments (outstanding/overdue summary, one-click reminders), and communicate with parents (one inbox with routine-update templates). Every data element was classified by type (categorical / quantitative / temporal), source (CRM, calendar API, payment platform) and update frequency, then prioritised critical vs secondary before any layout was drawn.",
      "Concept coursework, not a shipped product for a real tutor — the persona and task documentation are the Assignment 2 deliverable, and the data & visualisation plan is Assignment 3. Both PDFs are linked below alongside the HTML case study.",
    ],
    facts: [
      { label: "Persona", value: "Elena Petrova, 42 — independent online tutor, 15–20 students" },
      { label: "Deliverables", value: "User profile & task documentation · Data & visualisation plan · HTML case study" },
    ],
    links: [
      { label: "HTML case study", url: art("elena-tutor/index.html") },
      { label: "Assignment 2 — user profile & task documentation (PDF)", url: art("elena-tutor/user-profile-task.pdf") },
      { label: "Assignment 3 — data & visualisation plan (PDF)", url: art("elena-tutor/data-visualisation-plan.pdf") },
    ],
    related: ["bdes", "college"],
  },
  {
    id: "healthcare-omnichannel",
    title: "Healthcare, Across Three Channels",
    kind: "item",
    lens: "explore",
    date: "B.Des coursework · omnichannel submission",
    peek: "Doctor consultation designed across mobile app, desktop portal and hospital kiosk — one service, three contexts.",
    badge: "COURSEWORK · OMNICHANNEL ANALYSIS",
    status: "confirmed",
    summary: [
      "Omnichannel analysis for doctor consultation across a mobile app, a desktop portal and a hospital kiosk, built around one persona: Priya Sharma, 34, a marketing professional with Type 2 diabetes needing quarterly and urgent consults, fluent on both phone and desktop. Each channel is justified by motivation, context and limitation — mobile for convenience on the go (small screen, distractions), desktop for full-featured secure work at a desk (less portable), kiosk for immediate in-person service (public, limited functions).",
      "The submission lists eighteen storyboard frames (six per channel, each with its emotional beat — from 'Reminder in coffee shop (Relieved)' to the kiosk's 'Printed token with directions (Relieved)'), low-fidelity wireframe specs per channel, and a consistency matrix: one brand blue (#2563EB) held constant while logo scale, navigation (bottom tab / sidebar / minimal top bar), button size (44px / 40px / 80px), authentication (biometric-PIN / password-2FA / QR) and flow length (5 / 6 / 4 steps) adapt to device and context. The honesty note, stated plainly: this PDF carries the frames and specs as text — the storyboard and wireframe images were to be attached separately and are not embedded in it, so none are shown here as if they were.",
      "Reflection and cases: consistency creates trust and safety in healthcare while adaptation is necessary for usability — Kaiser Permanente (unified brand, real-time sync) against fragmented Indian government hospital portals (siloed data, redundant IDs).",
    ],
    facts: [
      { label: "Persona", value: "Priya Sharma, 34 — Type 2 diabetes, quarterly + urgent consults" },
      { label: "Channels", value: "Mobile app · Desktop portal · Hospital kiosk" },
      { label: "Deliverable in archive", value: "Text submission PDF — storyboard/wireframe images not embedded" },
    ],
    links: [
      { label: "Submission PDF — frames listed in text; images not embedded", url: art("healthcare-omnichannel/healthcare-omnichannel-submission.pdf") },
    ],
    related: ["bdes", "elena-tutor"],
  },
  {
    id: "soundcloud-analysis",
    title: "SoundCloud, Analysed",
    kind: "item",
    lens: "explore",
    date: "B.Des coursework · product analysis",
    peek: "Product lifecycle 2007–present, and the UX analytics data structure behind listening, retention and churn.",
    badge: "COURSEWORK · PRODUCT ANALYSIS",
    status: "confirmed",
    summary: [
      "Two linked analyses of SoundCloud — a platform Swapnil also publishes on as Swappy. The lifecycle analysis (10-page visual deck) traces four stages: Introduction 2007–2010 (basic upload/share for early adopters, no monetisation), Growth 2011–2016 (mobile apps, social features, algorithmic discovery), Maturity 2017–2022 (advertising, subscription tiers, creator payouts, analytics tools; Juice WRLD and Lil Tecca surfacing through the platform), and Stabilisation 2023–present (refinement amid streaming competition, creator-economy positioning). Its key insight: the most significant UX transformations coincide with monetisation and scaling phases, and the platform has shifted from creator-first to balancing revenue against engagement.",
      "The companion assignment (Data Analytics in UX, Module II) designs the data structure behind those questions: where users abandon listening sessions, how repeated exposure to a track changes engagement, which behaviours separate retained from churned users, how often engagement features fire during listening, and how session length and device type affect listening depth — each framed by why a wrong answer misleads design.",
    ],
    facts: [
      { label: "Lifecycle deck", value: "2007–present · four stages · 10 pages" },
      { label: "Analytics questions", value: "Abandonment · repeat exposure · retention vs churn · engagement · session/device" },
    ],
    links: [
      { label: "Product lifecycle analysis (PDF deck)", url: art("soundcloud-analysis/product-lifecycle-analysis.pdf") },
      { label: "Assignment 2 — the data structure behind UX analytics (PDF)", url: art("soundcloud-analysis/ux-analytics-data-structure.pdf") },
    ],
    related: ["musicprod", "bdes"],
  },
  {
    id: "ntcc-erickshaw",
    title: "NTCC — E-Rickshaw Assembly UX",
    kind: "item",
    lens: "explore",
    date: "May–Jul 2026 · Ahuja Industries, Meerut",
    peek: "UX research inside an e-rickshaw assembly plant — workflow mapping, paper-based bottlenecks and digital tracking concepts.",
    badge: "NTCC · INDUSTRIAL DESIGN PROJECT",
    status: "confirmed",
    summary: [
      "Industrial Design Project report (37 pages) from an internship at Ahuja Industries, Meerut — an e-rickshaw assembly organisation — under Mr. Sanjay Sudarshan, Amity School of Design. The question: how UX design principles improve operational workflows in an industrial environment where production planning, inventory, quality control, logistics and delivery still depend on manual documentation and hand-to-hand communication.",
      "Method was observational research on the floor — studying how workers, supervisors, documentation and inventory systems interact across seven workflow stages (material procurement, inventory, assembly, inspection, administration, dispatch), mapped stage-by-stage by primary user, information required and output. Recurring challenges: paper-based records with repeated entry and hard-to-locate history, production status tracked by walking the floor, inventory visibility dependent on physical verification, and inspection records kept apart from production. Improvement concepts developed from those observations: standardised digital documentation, production dashboards, QR-based inventory tracking, simplified inspection interfaces and process visualisation for workers and supervisors.",
      "The linked PDF is a compressed web copy of the submitted report (the archive original is 22 MB; this copy is 5.4 MB, pages as images).",
    ],
    facts: [
      { label: "Organisation", value: "Ahuja Industries, Meerut — e-rickshaw assembly" },
      { label: "Guide", value: "Mr. Sanjay Sudarshan, Amity School of Design" },
      { label: "Report", value: "37 pages · May–Jul 2026" },
    ],
    links: [{ label: "NTCC report (PDF, compressed web copy)", url: art("ntcc-erickshaw/ntcc-erickshaw-report.pdf") }],
    related: ["bdes", "college"],
  },
];

/** ROOT — the whole board. */
export const ROOT: BoardNode = {
  id: "root",
  title: "SWAPNIL S. KARKI",
  kind: "root",
  lens: "shared",
  peek: "AI Product Designer · UX Systems · Frontend Creative Technologist · Community Infrastructure.",
  summary: [
    "Alias \"Swappy\", Noida, Uttar Pradesh, India.",
    "LinkedIn headline (verified by search snippet): AI Product Designer · UX Systems · Frontend Creative Technologist · Community Infrastructure.",
    "GitHub framing (swappy-ops profile README): Full-stack developer building local-first AI systems, hospitality platforms, and campus marketplaces — Python/FastAPI or React/TypeScript on SQLite, Ollama where intelligence should stay on the machine.",
  ],
  facts: [
    { label: "Location", value: "Noida, Uttar Pradesh, India" },
    { label: "GitHub", value: "github.com/swappy-ops — 23 public repos" },
    { label: "Instagram", value: "@swappysin · @swapnilkarki" },
    { label: "SoundCloud", value: "soundcloud.com/swapnil-karki (Swappy)" },
  ],
  links: [
    { label: "LinkedIn", url: "https://www.linkedin.com/in/swapnil-karki-ab1159196" },
    { label: "GitHub", url: "https://github.com/swappy-ops" },
  ],
  children: [
    {
      id: "college",
      title: "College Experience",
      kind: "chapter",
      lens: "explore",
      date: "Amity University",
      peek: "The Experience Design Club, its seven systems, and the B.Des arc.",
      summary: [
        "The college chapter: Experience Design Club (Systems Designer & Community Infrastructure Lead, 2025–Present) with each existing system explorable as its own artifact — onboarding frameworks, SOPs, election systems, documentation pipelines, archival workflows, participatory discourse, interdisciplinary cultural programming — plus the B.Des learning arc (2023–), the campus-born build Amity WorkGraph, and four coursework case studies with their artefacts attached (Elena's Tutor Dashboard, healthcare omnichannel, the SoundCloud analyses, and the NTCC e-rickshaw assembly project).",
      ],
      children: collegeChildren,
      related: ["workgraph", "amity-ed"],
    },
    {
      id: "products",
      title: "Products & Software Systems",
      kind: "chapter",
      lens: "explore",
      date: "21 boxes",
      peek: "Verified GitHub builds, proposals and concepts — canonical names, no superseded duplicates.",
      summary: [
        "Product concepts and software builds. Canonical names and repository distinctions from the source are preserved; superseded and placeholder repos (cott, stars-pines, starsandpinesv2, apan, the portfolio_observatory twin) are not given separate boxes.",
      ],
      children: products,
      related: ["experience", "research"],
    },
    {
      id: "experience",
      title: "Experience & Leadership",
      kind: "chapter",
      lens: "explore",
      date: "2020–Present",
      peek: "Employment, internships, freelance and campus leadership — remote roles labelled.",
      summary: [
        "Employment, internships, freelance work and campus leadership. Remote roles are labelled remote/online where the source specifies; proposals are not turned into delivered work.",
      ],
      children: experience,
      related: ["college", "svc-presence"],
    },
    {
      id: "creative",
      title: "Creative Practice & Media",
      kind: "chapter",
      lens: "explore",
      date: "music · film · visual · creative tech",
      peek: "AUDITORIUM, SoundCloud releases, video work, production gear.",
      summary: [
        "Music production and audio, film and video, visual communication and creative technology: AUDITORIUM, the SoundCloud release 'Fallacy of Belief in a System', YouTube music & video roles, and the production setup behind them.",
      ],
      children: creative,
      related: ["writing", "svc-music"],
    },
    {
      id: "research",
      title: "Research & Community Systems",
      kind: "chapter",
      lens: "explore",
      date: "Kasar Devi",
      peek: "Artist economy research and the public water atlas — actual status and scope.",
      summary: [
        "Research and community infrastructure projects, with actual status and scope preserved: the Kasar Devi artist economy research (proposals = research, not outcomes) and the Water Intelligence / Kasar Commons public atlas. Community infrastructure of the Experience Design Club lives in College Experience, not duplicated here.",
      ],
      children: research,
      related: ["stars-pines", "products"],
    },
    {
      id: "education",
      title: "Education",
      kind: "chapter",
      lens: "explore",
      date: "2020–Present",
      peek: "Amity B.Des in progress · Ambedkar University attended, no degree · DPS Noida.",
      summary: [
        "Academic history as recorded: Amity University B.Des (2023–Present); Dr. B. R. Ambedkar University Delhi B.Sc. Mathematics (Honours), attended 2020–2023 and discontinued without a degree; Delhi Public School, Noida Senior Secondary (Commerce), 2020, 88.75%.",
      ],
      children: education,
      related: ["college"],
    },
    {
      id: "writing",
      title: "Writing",
      kind: "chapter",
      lens: "shared",
      date: "66 titled pieces",
      peek: "Two doors: READ the 66 titled pieces, or GET MADE — commission creative writing.",
      summary: [
        "Writing as its own section with two doors. READ: all 66 titled Daybook pieces (Swapnil's decision, 2026-12-10 — no shortlist), each opening as a clean reading page with title, date and complete text. Untitled diary entries stay out; missing poem text is never invented; duplicate titles remain distinct entries.",
        "GET MADE: creative writing in English — poems, lyrics and spoken-word, poetic text for film/sites/experiences, essays. Not generic commercial copywriting.",
        "Ordering/grouping of the 66 on the board is TBD in the source; this build defaults to chronological.",
      ],
      children: [
        {
          id: "door-read",
          title: "READ",
          kind: "door",
          lens: "explore",
          date: "66 pieces",
          peek: "All 66 titled pieces — click any to read the complete text.",
          summary: [
            "All 66 titled pieces from the Daybook extraction (entries.csv, 2023-08-27 → 2026-11-22). Only titled pieces appear; untitled diary entries are excluded.",
          ],
          children: PIECE_INDEX.map((p) => ({
            id: p.id,
            title: p.title,
            kind: "piece" as const,
            lens: "explore" as const,
            date: p.date,
            peek: p.snippet,
          })),
          layout: "grid" as const,
        },
        {
          id: "door-getmade",
          title: "GET MADE",
          kind: "door",
          lens: "getmade",
          peek: "Commission writing — poems, lyrics, spoken-word, poetic text, essays.",
          serviceId: "svc-writing",
          summary: [
            "The commission door for writing: what I can write, proof from real writing work, a short process, a way to start a brief, then Contact.",
          ],
        },
      ],
      related: ["semantic", "creative"],
    },
    // ——— GET-MADE lane (confirmed services) ———
    {
      id: "svc-music",
      title: "Music",
      kind: "service",
      lens: "getmade",
      date: "soundtrack / song",
      peek: "Get a soundtrack or song made — solo or together, full production to mastering.",
      serviceId: "svc-music",
      summary: [
        "Get a soundtrack or song made: kind of track (solo — a track made for you, or together — made with people), my roles selectable (I sing on it · I rap on it · full production from composition through mixing to mastering), proof on SoundCloud, then a brief and Contact.",
      ],
    },
    {
      id: "svc-website",
      title: "Website / Digital Product",
      kind: "service",
      lens: "getmade",
      date: "idea → launched",
      peek: "From a bare idea to a launched product, as easily as possible.",
      serviceId: "svc-website",
      summary: [
        "From a bare idea to a launched product, as easily as possible. Proof filtered to your need: platform → Amity WorkGraph (live); personal/local system → LifeOS; operations → Stars & Pines V2.",
      ],
      related: ["workgraph", "lifeos", "stars-pines"],
    },
    {
      id: "svc-presence",
      title: "Digital Presence",
      kind: "service",
      lens: "getmade",
      date: "built from the ground up",
      peek: "For businesses starting from zero — identity → socials → site as one presence.",
      serviceId: "svc-presence",
      summary: [
        "For businesses starting from zero: identity → socials → site, curated as one presence from scratch.",
      ],
      related: ["vishys", "inamigos", "makerlab", "beiyo"],
    },
    {
      id: "svc-film-score",
      title: "Film Score",
      kind: "service",
      lens: "getmade",
      date: "for film / short / video",
      peek: "A score for your film, short or video.",
      serviceId: "svc-film-score",
      summary: ["Score for a film, short or video, from full music production practice."],
      related: ["musicprod", "psytrance", "ytwork"],
    },
    {
      id: "svc-video-edit",
      title: "Video Editing",
      kind: "service",
      lens: "getmade",
      date: "cuts · reels · long-form",
      peek: "Cuts, reels, long-form — editing practice since 2020.",
      serviceId: "svc-video-edit",
      summary: [
        "Cuts, reels and long-form editing. Video-editor practice since 2020 (resume) plus editor/director credits. Structure is minimal in the source and can be fleshed out on Swapnil's go.",
      ],
      related: ["freelance-video", "ytwork", "makerlab"],
    },
    {
      id: "svc-writing",
      title: "Writing",
      kind: "service",
      lens: "getmade",
      date: "shared with READ",
      peek: "Creative writing in English — poems, lyrics, spoken-word, poetic text, essays.",
      serviceId: "svc-writing",
      summary: [
        "The shared Writing box, get-made door: creative writing in English, not generic commercial copywriting. Counted once on the board, entered from either door.",
      ],
      related: ["writing", "door-read"],
    },
  ],
};

/** Build-time index of every node for search / cross-link resolution. */
export const NODE_INDEX: Map<string, BoardNode> = (() => {
  const map = new Map<string, BoardNode>();
  const walk = (n: BoardNode) => {
    map.set(n.id, n);
    n.children?.forEach(walk);
  };
  walk(ROOT);
  return map;
})();

export function findNode(id: string): BoardNode | undefined {
  return NODE_INDEX.get(id);
}

/** Ancestor chain from root to id (inclusive). */
export function pathTo(id: string): string[] {
  const path: string[] = [];
  const walk = (n: BoardNode, acc: BoardNode[]): boolean => {
    const next = [...acc, n];
    if (n.id === id) {
      path.push(...next.map((x) => x.id));
      return true;
    }
    return n.children?.some((c) => walk(c, next)) ?? false;
  };
  walk(ROOT, []);
  return path;
}
