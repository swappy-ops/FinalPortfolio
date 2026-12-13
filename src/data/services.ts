import type { ServiceFlow } from "./types";

/**
 * GET-MADE service flows.
 * The 6 confirmed services follow the shared template from the source spec:
 * what it is → what you get → proof → process → start a brief → CONTACT ME.
 * The 5 PROPOSED services are internal-only content configuration (shown only
 * in internal mode) and must not appear as established offers.
 */

export const SERVICES: ServiceFlow[] = [
  {
    id: "svc-music",
    title: "Music — soundtrack / song production",
    lens: "getmade",
    peek: "Solo or together · I sing · I rap · full production composition → mixing → mastering.",
    what: [
      "Get a soundtrack or song made — for a film, a project, or for you.",
      "Kind of track: solo (a track made for you) or together (made with people).",
    ],
    deliverables: [
      "Solo tracks — a track made for you",
      "Collaborative tracks — made with people",
      "Singing on the track",
      "Rapping on the track",
      "Full production from composition through mixing and mastering",
    ],
    proof: [
      {
        label: "SoundCloud — Swappy",
        note: "Indexed tracks include \"swap\" and \"PLUCK\", tagged solo vs with-people",
        url: "https://soundcloud.com/swapnil-karki",
      },
      { label: "Psytrance × Spoken Word — 'Fallacy of Belief in a System'", nodeId: "psytrance" },
      { label: "Music Production & Audio — setup and practice", nodeId: "musicprod" },
      { label: "AUDITORIUM — long-form spoken-word music", nodeId: "auditorium" },
    ],
    process: [
      "Send a brief — three lines is enough (kind of track, what it's for, when).",
      "I reply with a direction, references and a plan.",
      "Production runs composition → mixing → mastering; you hear it at milestones.",
      "Delivery on SoundCloud or as files, as agreed in the brief.",
    ],
    briefHint: "Three lines: what kind of track, what it's for, and when you need it.",
    structure: [
      {
        label: "Kind of track",
        items: ["Solo — a track made for you", "Together — made with people"],
      },
      {
        label: "My roles, selectable",
        items: ["I sing on it", "I rap on it", "Full production — composition → mixing → mastering"],
      },
      {
        label: "Music equipment & production setup",
        items: [
          "Self-built PC — Ryzen 5 5500 + AMD RX 6600 GPU",
          "Edifier MR3 studio monitors (confirmed)",
          "Sennheiser HD560S headphones",
          "Dynamic USB microphone used to record vocals",
          "FL Studio, Ableton Live, Serum",
        ],
      },
      {
        label: "Proof on SoundCloud",
        items: [
          "soundcloud.com/swapnil-karki — display name Swappy",
          "Indexed tracks: \"swap\", \"PLUCK\"",
          "Tracks tagged solo vs with-people",
        ],
      },
    ],
  },
  {
    id: "svc-website",
    title: "Website / Digital Product",
    lens: "getmade",
    peek: "From a bare idea to a launched product, as easily as possible.",
    what: [
      "From a bare idea to a launched product, as easily as possible.",
      "Websites, web apps and digital products — designed, built and launched.",
    ],
    deliverables: [
      "A working product, not a mockup — designed and built end to end",
      "Local-first or cloud as the problem needs (SQLite/Ollama where intelligence should stay on the machine)",
      "A launch you can point people at",
    ],
    proof: [
      { label: "Platform → Amity WorkGraph (live)", nodeId: "workgraph" },
      { label: "Personal / local system → LifeOS", nodeId: "lifeos" },
      { label: "Operations → Stars & Pines V2", nodeId: "stars-pines" },
      { label: "Storefront → Cott / Apon", nodeId: "cott" },
    ],
    process: [
      "Send a brief — three lines is enough (what it is, who it's for, when).",
      "I reply with scope, a rough plan and proof relevant to your case.",
      "Design and build in visible milestones; you review as it grows.",
      "Launch, handover and docs.",
    ],
    briefHint: "Three lines: what the product is, who it's for, and when you want it live.",
  },
  {
    id: "svc-presence",
    title: "Digital Presence — built from the ground up",
    lens: "getmade",
    peek: "For businesses starting from zero: identity → socials → site, curated as one presence.",
    what: [
      "For businesses starting from zero: identity → socials → site, curated as one presence from scratch.",
      "One coherent presence instead of three disconnected pieces.",
    ],
    deliverables: [
      "Identity — logo, visual language, brand tone",
      "Socials — profile setup, content system, first posts",
      "Site — a home for the presence, built and launched",
    ],
    proof: [
      { label: "Vishy's / VSPM Trust — identity, social visuals", nodeId: "vishys" },
      { label: "InAmigos Foundation — Project SEVA creatives", nodeId: "inamigos" },
      { label: "Maker Lab Dehradun — social & video", nodeId: "makerlab" },
      { label: "BEIYO — brand tone & layout", nodeId: "beiyo" },
    ],
    process: [
      "Send a brief — three lines is enough (what the business is, where it is now, where it should be).",
      "I reply with a plan across identity, socials and site — in that order.",
      "We build the presence piece by piece so each one lands before the next.",
      "Handover with everything you need to keep posting and publishing.",
    ],
    briefHint: "Three lines: what the business is, what exists already, and where you want to be.",
  },
  {
    id: "svc-film-score",
    title: "Film Score",
    lens: "getmade",
    peek: "A score for your film, short or video.",
    what: ["A score for a film, short or video — composed and produced to picture."],
    deliverables: [
      "A composed score matched to your cut",
      "Production in FL Studio / Ableton / Serum — sound design where needed",
      "Mix-ready delivery",
    ],
    proof: [
      { label: "Full music production — FL Studio / Serum", nodeId: "musicprod" },
      { label: "Psytrance × Spoken Word — 'Fallacy of Belief in a System'", nodeId: "psytrance" },
      { label: "Video/film credits — AD, editor, director/audio", nodeId: "ytwork" },
    ],
    process: [
      "Send a brief — three lines is enough (what the film is, length, deadline).",
      "I reply with a direction and reference points.",
      "Composition against your cut, revisions at agreed points.",
      "Final delivery in the format you need.",
    ],
    briefHint: "Three lines: what the film is, its length, and your deadline.",
  },
  {
    id: "svc-video-edit",
    title: "Video Editing",
    lens: "getmade",
    peek: "Cuts, reels, long-form — video-editor practice since 2020.",
    what: ["Cuts, reels and long-form edits — storyboarding through final cut."],
    deliverables: [
      "Cuts and edits for music videos, interviews and events",
      "Reels and shorts for social",
      "Long-form edits with storyboarding",
    ],
    proof: [
      { label: "Freelance Video Editor — Jul 2020–Present (resume)", nodeId: "freelance-video" },
      { label: "YouTube Music & Video Work — editor / director credits", nodeId: "ytwork" },
      { label: "Maker Lab Dehradun — reels, shorts, long-form", nodeId: "makerlab" },
    ],
    process: [
      "Send a brief — three lines is enough (footage, format, deadline).",
      "I reply with a plan and a first-cut timeline.",
      "Edit, review rounds as agreed, final delivery.",
    ],
    briefHint: "Three lines: what the footage is, the format you want, and your deadline.",
    // Source status: box retained; structure not yet fleshed ("maybe have that part" — Swapnil).
  },
  {
    id: "svc-writing",
    title: "Writing",
    lens: "getmade",
    peek: "Creative writing in English — poems, lyrics, spoken-word, poetic text, essays.",
    what: [
      "Creative writing in English — not generic commercial copywriting.",
      "The forms below are grounded in work already done.",
    ],
    deliverables: [
      "Poems for a person or a project",
      "Lyrics and spoken-word texts (I sing and rap — this feeds the Music box)",
      "Spoken-word texts and narration for music, film and interactive work",
      "Essays and reflective writing in English",
    ],
    proof: [
      { label: "The READ door itself — all 66 titled pieces", nodeId: "door-read" },
      { label: "AUDITORIUM — monologue texts, four movements", nodeId: "auditorium" },
      { label: "Fallacy of Belief in a System — spoken-word narration", nodeId: "psytrance" },
      {
        label: "Titled argumentative pieces",
        note: "Fallacy of Belief in a System · Argument · Theory and Actions · Police As an Institutional Performance",
        nodeId: "door-read",
      },
    ],
    process: [
      "Send a brief — three lines is enough (what it's for, tone, length, deadline).",
      "I reply with a direction and a short sample approach.",
      "Draft, revise, deliver — original wording preserved as agreed.",
    ],
    briefHint: "Three lines: what it's for, the tone you want, and when you need it.",
  },
];

/** PROPOSED services — dashed, internal-only until Swapnil approves them. */
export const PROPOSED_SERVICES: ServiceFlow[] = [
  {
    id: "prop-brand",
    title: "Brand identity + social kit",
    lens: "getmade",
    peek: "PROPOSED — logo, visuals, posting system.",
    what: ["PROPOSED, not a confirmed offer. Logo, visuals and a posting system as one kit."],
    deliverables: ["Logo", "Visual system", "Posting system"],
    proof: [
      { label: "Vishy's", nodeId: "vishys" },
      { label: "InAmigos", nodeId: "inamigos" },
      { label: "Maker Lab", nodeId: "makerlab" },
    ],
    process: ["Proposed structure — awaiting Swapnil's keep/drop/rename."],
    briefHint: "Not open for briefs yet.",
  },
  {
    id: "prop-sprint",
    title: "Prototype / UX sprint",
    lens: "getmade",
    peek: "PROPOSED — low-fi → clickable Figma before building.",
    what: ["PROPOSED, not a confirmed offer. Low-fi → clickable Figma before building."],
    deliverables: ["Low-fi flows", "Clickable Figma prototype"],
    proof: [
      { label: "BEIYO wireframes", nodeId: "beiyo" },
      { label: "Amity WorkGraph", nodeId: "workgraph" },
    ],
    process: ["Proposed structure — awaiting Swapnil's keep/drop/rename."],
    briefHint: "Not open for briefs yet.",
  },
  {
    id: "prop-catalogue",
    title: "Catalogue & archive system",
    lens: "getmade",
    peek: "PROPOSED — messy photos/records → searchable catalogue.",
    what: ["PROPOSED, not a confirmed offer. Messy photos and records → a searchable catalogue."],
    deliverables: ["Import & classification", "Searchable catalogue"],
    proof: [
      { label: "Textile Archive", nodeId: "textile-archive" },
      { label: "kasar_commons", nodeId: "waterintel" },
      { label: "Supriyo / Cott storefronts", nodeId: "supriyo" },
    ],
    process: ["Proposed structure — awaiting Swapnil's keep/drop/rename."],
    briefHint: "Not open for briefs yet.",
  },
  {
    id: "prop-microsite",
    title: "Immersive microsite",
    lens: "getmade",
    peek: "PROPOSED — poetic/event/launch page people inhabit.",
    what: ["PROPOSED, not a confirmed offer. A poetic, event or launch page people inhabit."],
    deliverables: ["An immersive single-page experience"],
    proof: [
      { label: "Semantic Observatory", nodeId: "semantic" },
      { label: "AUDITORIUM — long-form spoken-word structure", nodeId: "auditorium" },
    ],
    process: ["Proposed structure — awaiting Swapnil's keep/drop/rename."],
    briefHint: "Not open for briefs yet.",
  },
  {
    id: "prop-localai",
    title: "Local AI workflow setup",
    lens: "getmade",
    peek: "PROPOSED — personal memory/second-brain staying on-machine.",
    what: ["PROPOSED, not a confirmed offer. A personal memory / second-brain system staying on-machine."],
    deliverables: ["Local LLM workflow", "Persistent memory setup"],
    proof: [
      { label: "LifeOS", nodeId: "lifeos" },
      { label: "Baton", nodeId: "baton" },
      { label: "opencodest", nodeId: "opencodest" },
    ],
    process: ["Proposed structure — awaiting Swapnil's keep/drop/rename."],
    briefHint: "Not open for briefs yet.",
  },
];

export function getService(id: string): ServiceFlow | undefined {
  return SERVICES.find((s) => s.id === id) ?? PROPOSED_SERVICES.find((s) => s.id === id);
}
