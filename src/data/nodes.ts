import type { BoardNode } from "./types";
import { PIECE_INDEX } from "./pieceIndex";

/**
 * The board tree. All copy is faithful to Swapnil_Portfolio_Complete_Representation.md
 * and the Freeplane mindmap. Status badges preserve CONFIRMED / PROPOSED / TBD.
 * EXCLUDED items (Behance, Abhiram, namesakes, superseded/placeholder repos) are absent.
 */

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
    ],
    facts: [
      { label: "Stack", value: "React, Vite, Express, SQLite" },
      { label: "Repo", value: "swappy-ops/amity-workgraph" },
      { label: "Demo", value: "amity-workgraph.vercel.app (live)" },
    ],
    links: [
      { label: "Live demo", url: "https://amity-workgraph.vercel.app" },
      { label: "GitHub", url: "https://github.com/swappy-ops/amity-workgraph" },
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
    ],
    related: ["writing", "svc-writing"],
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
    ],
    facts: [
      { label: "Stack", value: "FastAPI, SQLite, five single-file web apps" },
      { label: "Repo", value: "swappy-ops/s-p" },
    ],
    links: [{ label: "GitHub", url: "https://github.com/swappy-ops/s-p" }],
    related: ["kasareconomy", "svc-website"],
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
    title: "Psytrance × Spoken Word",
    kind: "item",
    lens: "explore",
    date: "2025",
    peek: "Dark psytrance at 135 BPM with three-voice ElevenLabs narration.",
    badge: "CONFIRMED",
    status: "confirmed",
    summary: [
      "Personal production, 2025: a dark psytrance track at 135 BPM in FL Studio using Serum, with a three-voice ElevenLabs narration setup for a spoken-word AI collaboration.",
      "User-confirmed 2026-12-10: this psytrance track is 'Fallacy of Belief in a System'.",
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
    id: "mautkamela",
    title: "maut ka mela (jashn-e-mrityu)",
    kind: "item",
    lens: "explore",
    peek: "Immersive Next.js cognitive experience — a Hindi/Roman poetic mental space on life & death.",
    badge: "VERIFIED",
    status: "verified",
    summary: [
      "Immersive Next.js cognitive web experience (Framer Motion, Tone.js, Zustand, Tailwind): a Hindi/Roman poetic 'mental space' on life and death that the visitor inhabits rather than browses — deliberately no hero or CTA. Repo jashn-e-mrityu.",
      "Daybook source poems: 'Maut ka mela' (2025-06-23 and 2025-06-20 entries) and 'maut ka mela pt. II' (2026-05-25). Creative kin to AUDITORIUM, a distinct build.",
    ],
    links: [{ label: "GitHub", url: "https://github.com/swappy-ops/jashn-e-mrityu" }],
    related: [
      "p-2025-06-23-maut-ka-mela",
      "p-2025-06-20-maut-ka-mela",
      "p-2026-05-25-maut-ka-mela-pt-ii",
      "svc-writing",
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
    related: ["stars-pines", "waterintel"],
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
    related: ["kasareconomy", "stars-pines"],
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
        "The college chapter: Experience Design Club (Systems Designer & Community Infrastructure Lead, 2025–Present) with each existing system explorable as its own artifact — onboarding frameworks, SOPs, election systems, documentation pipelines, archival workflows, participatory discourse, interdisciplinary cultural programming — plus the B.Des learning arc (2023–) and the campus-born build, Amity WorkGraph.",
      ],
      children: collegeChildren,
      related: ["workgraph", "amity-ed"],
    },
    {
      id: "products",
      title: "Products & Software Systems",
      kind: "chapter",
      lens: "explore",
      date: "16 boxes",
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
      peek: "AUDITORIUM, maut ka mela, psytrance × spoken word, video work, production gear.",
      summary: [
        "Music production and audio, film and video, visual communication and creative technology: AUDITORIUM, maut ka mela (jashn-e-mrityu), Psytrance × Spoken Word ('Fallacy of Belief in a System'), YouTube music & video roles, and the production setup behind them.",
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
