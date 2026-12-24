# Niharika review checklist (20 Dec chat)

Status as of this pass. Decisions from the card answers are noted per item.

## 1. Rename "Biodata" to "Work" — DONE
Decision Q1: rename the visible label and the mode route; keep `/biodata` as a working alias so old shares do not die.
- Mode pill now reads **Work** ("Case studies and process") — `src/mode/ModeSelector.tsx`.
- Work pill and Universe handover both land on `/about` (revised 22 Dec, `eb89963` hand over to About; the case-study index `/work` stays reachable from the site nav and the About page) — `src/model/store.ts`.
- Editorial front page canonical URL is now `/portfolio` (masthead brand, Escape, board back-link, 404 home link). `/biodata` still resolves there.
- Copy sweep: RPG inspector ("Read the full case study in Work →", "Work portfolio"), Universe Daybook chip note, README route table.
- Internal mode id stays `biodata` (code only, never shown).

## 2. Universe: keep name, say what it is — DONE
Decision Q2: reveal only, no permanent static pill.
- `u-about` toast under the top bar: "An interconnected overview … Read the full case study in Work". Shows once on arrival, fades out like a toast after 4.5 s regardless of pointer activity (revised from the wake-on-motion pill — it kept re-appearing while the mouse moved, so it never really left) — `src/universe/UniverseApp.tsx`, `universe.css`.
- "About this page ?" link inside it goes to the help desk.

## 3. Universe windows redirect into the case study — DONE
Decision Q3: button in the window footer.
- Every entity window with a case-study route carries **Read the full case study in Work →** next to ZOOM HERE, using the cross-mode bridge — `src/universe/Sheet.tsx`.

## 4. Live demo: highlighted, first fold, clickable image — DONE
Decision Q4: all projects with a live URL.
- New `live` field on projects (live demo / openable build / release only; repos and PDFs never qualify) — `src/site/data.ts`.
- Case header shows a filled **Open live demo ↗** CTA — `src/site/pages/Project.tsx`.
- The hero screenshot itself is a link, with an "Open live ↗" chip on it — `Plate` in `src/site/components.tsx`.

## 5. More screens per project, in one horizontal flow — DONE
Decision Q5: default set approved (real states of the running build, in order).
- `scripts/capture-shots.py` gained a CDP flow engine: goto / click by visible text / scroll to named section or fraction.
- 40 real screens captured (3–4 per project, `public/shots/<id>-fN.jpg`) for: workgraph (entrance → cloud-access modal → logged-in student listings), projskep, lifeos (dashboard → fitness → finance → work), stars-pines, cognition, abbys-place, thoda-slow, bhaichara-cafe, kasar-digital-twin (map → stories → graph → water), menstrual-hygiene-station, elena-tutor. Every caption names the actual section shown; two label errors were caught by inspecting the images and recaptured.
- `ShotFlow` renders them as one horizontal snap row under the hero; frames link to the live demo when one exists. Projects without a runnable page keep the single plate (private, resume-only, repos, PDFs) — nothing staged or invented.

## 6. Process story: discovery, research, brainstorm, final screens — STRUCTURE DONE, ASSETS PENDING
Decision Q6: mixed per project — see the asks at the bottom.
- `ProcessBoard` rebuilt as a scan order: **Problem → Discovery → Ideas & iterations → The build → Builds → Screens → State**, header note "problem → discovery → ideas → build → screens" — `src/site/components.tsx`.
- New archive fields `problem / research / ideas` on nodes (`src/data/types.ts`), authored from recorded facts only. Empty frames still show NOT IN THE ARCHIVE with the EVIDENCE WANTED note.

## 7. Problem statements as sentences, not keyword notes — DRAFTED, awaiting your corrections
Decision Q7: AI drafts all, you correct client details.
- Every project in the Work index got a one-sentence problem statement (who had the problem, what hurt, what they needed) and, where the archive records it, discovery and iteration notes. Seeds used verbatim from the chat: WorkGraph ("no clear passage of communication between students and the opportunities offered by the institute or independent actors") and Cott/Apon ("a safe method of selling sarees while carrying a logistical guarantee").
- Several `peek` lines (the one-liner on cards) were rewritten from keyword lists into sentences; originals remain in the summary paragraphs.

## 8. Preview images and empty space — DONE
Decision Q8: both in-app and share preview.
- In-app: category shelves (`ProjectLedger` rows) now carry the screenshot as a thumbnail, hiding on narrow viewports.
- Per-project share cards: `scripts/gen-og-pages.mjs` runs after `vite build` and writes `dist/work/<slug>/index.html` shells carrying that project's og:title/description/image/url (34 pages, generated from the same archive data via esbuild). Pages serves the stub, visitors still boot the SPA from it, WhatsApp gets a real card.

## 9. "Artefacts" wording — DONE
Decision Q9: rename visible labels to Builds (British spelling was correct, but unreadable to a first-time visitor).
- Universe: moons read BUILD · MOON, typeLabel "Build", blurb "build of …".
- Case pages: the links section and process frame read **Builds**.
- RPG: "Build of …". Home: "recorded builds". Internal ids and `public/artefacts/` paths unchanged.

## 10. Commits and push — DONE
One commit per feature, pushed to `origin/main` at the end, GitHub Pages deploys from CI (`cp dist/index.html dist/404.html` step covers deep links).

## Status after the 20 Dec replies
- Q7 review: done — Apon's problem statement corrected to the truth ("no formal brief: the client ran a saree shop and needed to sell").
- Evidence that exists but sits on the phone (client threads, Stars & Pines notebook photos): a new DATA LOCKED frame in the process board, gold-tagged, copy states it will appear as-taken after recovery. Nothing faked, nothing hidden.
- Stars & Pines discovery copy fixed: no paper register existed; the reference is the ordinary notebooks hill-town shops keep.
- Apon is labelled as the first shop of a planned cultural-identity marketplace; that marketplace is a separate project. Research done separately: `C:\Users\swapn\shantipur-marketplace\research.md` (Shantipur handloom cluster, GI, channels, models, phased plan; kept out of the portfolio repo).
- Help desk (portfolio-helpdesk, pushed): Editorial renamed to Work everywhere, Universe card says it is the overview with case studies in Work, new Q.05 (what a build is) and Q.06 (why /work, /portfolio, /biodata).

## Still open (needs you)
- WorkGraph: messages or posts showing the "no passage" problem, if any are worth exporting after the phone recovery.
- Bhai-Chara Cafe: the two earlier June 2026 iterations (only the latest is linked).
- Elena's Tutor Dashboard / Healthcare / SoundCloud / NTCC: Figma wireframe exports; the coursework PDFs already carry the research text.
- Per-project share cards now ship; if the site later moves hosts, update ORIGIN in `scripts/gen-og-pages.mjs`.

## Unrelated in the tree
- `public/blog.html`: notes-desktop window tab strip + post meta (pre-existing WIP, committed separately).
- `tmp-scan.js`: leftover scratch script from an earlier session — untracked, delete when convenient.
