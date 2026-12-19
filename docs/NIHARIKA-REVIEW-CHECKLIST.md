# Niharika review checklist (20 Dec chat)

Status as of this pass. Decisions from the card answers are noted per item.

## 1. Rename "Biodata" to "Work" — DONE
Decision Q1: rename the visible label and the mode route; keep `/biodata` as a working alias so old shares do not die.
- Mode pill now reads **Work** ("Case studies and process") — `src/mode/ModeSelector.tsx`.
- Work pill and Universe handover land on the case-study index `/work` — `src/model/store.ts`.
- Editorial front page canonical URL is now `/portfolio` (masthead brand, Escape, board back-link, 404 home link). `/biodata` still resolves there.
- Copy sweep: RPG inspector ("Read the full case study in Work →", "Work portfolio"), Universe Daybook chip note, README route table.
- Internal mode id stays `biodata` (code only, never shown).

## 2. Universe: keep name, say what it is — DONE
Decision Q2: reveal only, no permanent static pill.
- `u-about` line under the top bar: "An interconnected overview … Read the full case study in Work". Visible on arrival, wakes on pointer/scroll/key activity, fades to idle after 4 s (same language as the mode pill) — `src/universe/UniverseApp.tsx`, `universe.css`.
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

## 8. Preview images and empty space — DONE (site level), per-URL og pending
Decision Q8: both in-app and share preview.
- In-app: category shelves (`ProjectLedger` rows) now carry the screenshot as a thumbnail, hiding on narrow viewports.
- `index.html` gained `og:title/description/image/url` + `twitter:card` so any link paste shows a card (uses the WorkGraph live shot).
- Not possible on this stack: per-project og images for WhatsApp. The site is one SPA `index.html` on GitHub Pages, and WhatsApp never runs JS, so every `/work/<slug>` paste shows the same site card. True per-project cards need build-time static stubs — flagged, not done here.

## 9. "Artefacts" wording — DONE
Decision Q9: rename visible labels to Builds (British spelling was correct, but unreadable to a first-time visitor).
- Universe: moons read BUILD · MOON, typeLabel "Build", blurb "build of …".
- Case pages: the links section and process frame read **Builds**.
- RPG: "Build of …". Home: "recorded builds". Internal ids and `public/artefacts/` paths unchanged.

## 10. Commits and push — DONE
One commit per feature, pushed to `origin/main` at the end, GitHub Pages deploys from CI (`cp dist/index.html dist/404.html` step covers deep links).

## Still open (needs you)
- Q7 review pass: correct any client facts in the new problem sentences (especially Cott/Apon, Abby's Place, DigiDhaara — the ones with named clients).
- Per-project assets to turn NOT IN THE ARCHIVE frames into RECORDED:
  - Amity WorkGraph: user interviews/messages that showed the "no passage" problem?
  - Cott / Apon: the client's original ask (screenshot of the brief/WhatsApp thread).
  - Stars & Pines: the paper booking register or notes that motivated the rebuild.
  - Bhai-Chara Cafe: the two earlier iterations (only the latest is linked).
  - Abby's Place / Thoda Slow: any rejected brand directions worth showing.
  - Elena's Tutor Dashboard / Healthcare / SoundCloud / NTCC: Figma wireframe exports (the coursework PDFs already carry the research text).
- Help desk (separate repo) should add the one-line gloss for "Builds" and note the Work/Portfolio route names.

## Unrelated in the tree
- `public/blog.html`: notes-desktop window tab strip + post meta (pre-existing WIP, committed separately).
- `tmp-scan.js`: leftover scratch script from an earlier session — untracked, delete when convenient.
