# Papa UX Review — FinalPortfolio

**Date:** 16 Dec 2026 · **Auditor:** agent audit, no code changed · **Branch:** `main` @ `740fda9` (clean tree)
**Runtime:** Vite dev server `http://localhost:5199` (source build, not stale `dist/`), Playwright/Chromium at 1440×900, 1280×800, 1024, 900, 768, 390×844, 360×740. Harness + screenshots in `C:\Users\swapn\AppData\Local\Temp\opencode\papa-audit\` (outside the repo).

---

## 1. Executive Summary

All four modes verified live: Universe `/`, Biodata `/biodata` (+`/work`, `/about`, …), RPG `/rpg`, Map `/map`. Zero console errors or failed requests across every probe.

Twelve issues verified against code **and** runtime. The three with the highest user impact:

1. **The Biodata top nav does not stay on screen while scrolling** — despite `position: sticky` in CSS, the masthead scrolls away after one viewport (measured −567 px at scrollY 1400).
2. **The Education "last column" (status badge) collapses and wraps to its own row at ≤1180 px**, breaking the row alignment Papa flagged.
3. **Clicking the RPG button in the mode pill from a deep RPG screen desyncs URL and screen** (URL becomes `/rpg`, screen stays INVENTORY).

Papa's newest notes ("13, 14 same.. Remove 14", "19 also sam") are verified as the Work list's saree/textile cluster — Cott/Apon (#13), Supriyo (#14) and Textile Archive (#19) — visually near-identical neighbours; the data model deliberately marks them distinct, so the removal scope is a question for Papa.

Six questions need Papa's answers before implementation. No functionality was removed or changed; this document is the only file created.

---

## 2. Confirmed Issues

Confidence: **HIGH** = verified in source *and* at runtime. **MEDIUM** = verified in source, runtime agrees but interpretation is judgement. **LOW** = plausible, not fully reproducible.

### G1. "Aa" control reads as a typography toggle but is the Biodata button — every mode
- **Feedback (Papa):** flags the "Aa" control.
- **Current behaviour:** the pill's Biodata button carries the glyph `Aa`; the same pill mounts on all four modes, so RPG/Map/Universe all show an "Aa" that looks like a text-size control.
- **Evidence:** `src/mode/ModeSelector.tsx:13` (glyph `Aa`); pill mounted for all modes at `src/Shell.tsx:164`; fixed bottom-right, z-index 2100, translucent bg `rgba(8,11,18,0.82)` + `blur(10px)`, no fade logic — `src/mode/mode.css:16-31`. Runtime: pill rects identical on `/`, `/biodata`, `/rpg`, `/map` (desktop 420×60 @ right 16 / bottom 16; mobile 300×54).
- **Recommended correction:** swap the `Aa` glyph for an unambiguous Biodata monogram (or none). **Do not move the pill** — its enlarged sticky bottom-right placement is a locked decision.
- **Confidence:** HIGH (glyph existence and placement verified; "reads as typography toggle" is interpretation).

### G2. Mode pill sits over Map's legend and minimap
- **Current behaviour:** pill (x1004–1424, y824–884) overlaps the legend (x1206–1426, y857–886) and minimap (x1238–1426, y718–846) at 1440×900.
- **Evidence:** runtime rects from `/map`; overlay chrome defined in `src/ui/Chrome.tsx` (Legend/Minimap/Floaters).
- **Recommended correction:** raise Map's bottom-right chrome above the pill's band (or shift legend left of the pill's keep-out zone).
- **Confidence:** HIGH (overlap computed from measured rects).

### B1. Biodata top nav does not stay visible while scrolling (sticky is broken)
- **Feedback (Papa):** nav overlap/behaviour complaint.
- **Current behaviour:** `.masthead` is `position: sticky; top: 0; z-index: 50` (`src/site/site.css:187-193`), but its containing block `.mode-root` is `height: 100%` (`src/mode/mode.css:152-154`) — one viewport tall. The masthead can only stick inside that first viewport, then scrolls away. **Runtime-verified:** desktop masthead top = **−567 px** at scrollY 1400; mobile top = **−441 px** at scrollY 1200. No transform/overflow/contain culprit exists on ancestors (checked all four ancestors).
- **Recommended correction:** give the Biodata mode root full document height (as RPG does with `--scroll`) or make the masthead `fixed` inside the Biodata shell. Regression risk: RPG relies on `.mode-root--scroll` internals; change only the Biodata branch.
- **Confidence:** HIGH.

### B2. Education "last column" (status badge) wraps onto its own row ≤1180 px
- **Feedback (Papa):** the last column and its alignment.
- **Current behaviour:** the last grid column is the status badge (`IN PROGRESS` / `NO DEGREE` / `CONFIRMED`). At 1440 px the row is a clean 4-column grid (`150px 431px 509px 130px`), badge top-aligned with the title. At ≤1180 px the grid becomes `130px 1fr 0px` — the badge column collapses to 0 and the badge wraps to a new row **91 px below the title**, hugging the left edge. Same at 1024/900/768; on 390 px it sits under the description.
- **Evidence:** `src/site/pages/About.tsx:108-127` (render), `src/data/nodes.ts:762-803` (entries: Amity `IN PROGRESS`, Ambedkar `NO DEGREE`, `2020–2023 · discontinued`, DPS `CONFIRMED`), `src/site/site.css:877` (desktop grid), `site.css:1131-1132` and `1166-1167` (≤1180 / ≤760 grids). Runtime: measured per-width rects (badge y-offset +91 px @1180, +85 px @1024, +81 px @900).
- **Recommended correction:** at ≤1180 px keep the badge on the title row (badge column `max-content` instead of collapsing), or accept the stacked badge but align it under the date column deliberately.
- **Confidence:** HIGH (behaviour); correction is a design choice.

### B3. Work saree/textile cluster reads as duplicates — "13, 14 same.. Remove 14" · "19 also sam"
- **Feedback (Papa, 16 Dec screenshots):** "13, 14 same.. Remove 14", then "19 also sam".
- **Current behaviour:** three adjacent same-domain entries:
  - **#13 Cott / Apon** — "Static saree storefront MVP — order completes via a prefilled WhatsApp message." (`nodes.ts:234-253`)
  - **#14 Supriyo — Saree Store pilot** — "Operational saree-store pilot with WhatsApp handoff and hosted checkout — not a marketplace." (`nodes.ts:254-272`)
  - **#19 Textile Archive** — "HTML archive — 63 records, 61 WhatsApp catalogue photos", badge `PRIVATE · NO PUBLIC REPO` (`nodes.ts:343-358`)
  
  #13/#14 are adjacent rows, same subject, same `VERIFIED` badge, near-identical card anatomy. #19 is the same saree/textile business's private photo catalogue — to a reader, three cards telling one story.
- **Evidence:** the data model **deliberately** distinguishes them: `cott.summary` "Distinct from the Supriyo pilot" (`nodes.ts:245`); `supriyo.summary` "Distinct from Cott / Apon" (`nodes.ts:264`); `textile-archive` "Private project context — no public repo" (`nodes.ts:352`). Numbering generated at `src/site/data.ts:298-301`. Cross-references to clean if removed: `supriyo` → `nodes.ts:252` (`cott.related`), `services.ts:253`; `textile-archive` → `src/model/entities.ts:115` (Universe planet `["stars-pines", "cott", "supriyo", "textile-archive"]`), `src/data/services.ts:251`, `src/site/data.ts:126,164,194`, `src/rpg/rpg-data.ts:86` (RPG item type `book`), Map rendering.
- **Recommended correction (pending Papa):** remove #14 and #19 from the Work list per Papa — but decide scope first (see Q3): delete everywhere (Universe/RPG/Map/services references included) or drop from the Work list only and keep them reachable in the other modes.
- **Confidence:** HIGH (duplication *perception* verified; "are they the same project" is Papa's call).

### B4. Browser Back does not restore Biodata scroll position
- **Current behaviour:** route change scrolls to 0 correctly (`/work` lands at y=0); returning Back to `/biodata` restored y=418, not the prior 900. The Biodata router resets scroll to 0 on popstate (`src/site/router.tsx:37`).
- **Recommended correction:** save/restore scroll per route in `sessionStorage` on popstate.
- **Confidence:** MEDIUM (restoration inexactness measured once; exact expected value is judgement).

### R1. RPG pill click desyncs URL and screen
- **Feedback (Papa):** mode switching from inside RPG.
- **Current behaviour:** standing on `/rpg/inventory` and clicking the pill's **RPG** button lands on URL `/rpg` while the screen stays **INVENTORY**. RPG's internal `navigate()` uses `pushState` without notifying the shell, and RpgApp does not listen for shell navigation, so the pill's route change re-renders nothing.
- **Evidence:** `src/rpg/RpgApp.tsx` (pushState navigation, no `shellNavigate` listener; Esc/1-6 handlers at 116-135); pill dispatches shell navigation from `src/model/store.ts` (`shellNavigate`). **Runtime-verified:** `{ beforePill: /rpg/inventory · INVENTORY → afterPill: /rpg · INVENTORY }`.
- **Recommended correction:** subscribe RpgApp to `shellNavigate` (route → screen), or have the pill's RPG button deep-link to the current RPG screen. Regression risk: none obvious; number-key and tab navigation already push history correctly (verified: key `2` → `/rpg/inventory`, browser Back → `/rpg/quests`).
- **Confidence:** HIGH.

### R2. RPG Escape closes the inspector, then does nothing — and never leaves the screen
- **Current behaviour:** on QUEST LOG with a quest open: Esc #1 clears the inspector ("no quest selected"); Esc #2 does nothing; URL never changes. RPG Esc only blurs typing or clears inspection (`src/rpg/RpgApp.tsx:116-135`); there is no level-up/back behavior and no global Escape in the shell (`src/Shell.tsx` has none).
- **Recommended correction:** decide the Escape contract (see Q6) — e.g. inspector → tab root → mode root.
- **Confidence:** HIGH (behaviour); correction pending contract decision.

### U1. Universe auto-exits to Biodata after ~10 s idle
- **Current behaviour:** fresh Universe tab untouched: still `/` at 9 s, on `/biodata` at 11.6 s. Idle timer in `src/Shell.tsx:48-89`.
- **Recommended correction:** keep or remove per Papa (Q4). If kept, surface a countdown affordance so the exit never feels like a crash.
- **Confidence:** HIGH (behaviour verified; whether it is a defect is Papa's).

### U2. Timeline default year is 2027 ("NOW") with irregular tick labels
- **Current behaviour:** default year display **2027** (`TIMELINE_MAX = 2027`, `src/model/store.ts:66`) although today is Dec 2026; the cap is labelled NOW. Tick labels render as `20 22 23 25 26` — not evenly spaced. Vertical track pinned right at `right: 48px` (`src/universe/universe.css:203-215`); year/milestone verified live ("2027 / OABC Fieldwork", tooltip "13–19 Jul 2026"); clicking the track scrubs correctly (2024 mid-track, 2027 at top).
- **Recommended correction:** default to the actual current date, and make ticks even (every 1–2 years) — pending Papa's ticks note (Q5).
- **Confidence:** HIGH (representation); correction pending.

### U3. "Move to left" (Universe) — not actioned, interpretations only
- **Feedback (Papa):** "move to left" on the Universe view. **Not guessed.** Plausible referents, all currently on the right:
  1. **CONTROLS panel** — bottom-right, opens above the mode pill (runtime: x1068–1332, y653–816; button "CONTROLS" at x1343–1424).
  2. **Vertical timeline** — right edge, `right: 48px`, top 450 px (runtime x1309–1392).
  3. **Entity windows** — open toward the right of the selection (verified: window at x868–1240 for a right-side selection).
- Evidence: `src/universe/universe.css:203-215` (timeline), `359-400` (help/controls), `src/universe/UniverseApp.tsx` (window placement keep-out). → **Q1**.

### U4. Universe selection survives mode switches, but open windows do not survive Back
- **Current behaviour:** selecting Stars & Pines V2, switching to RPG and Map (their inspectors/sheets auto-open the same entity — likely intended cross-linking), then Back-Back to `/`: crumbs and selection are restored (`UNIVERSE/…/Stars & Pines V2`, sessionStorage `universe-selection`), but **zero windows** re-open. Escape layering verified: Esc closes window → Esc goes up one level (crumbs shorten); URL stays `/` throughout (`src/universe/UniverseApp.tsx:360-384`).
- **Recommended correction:** persist open-window ids with the selection in sessionStorage.
- **Confidence:** HIGH (behaviour); correction is a design choice.

### K1. Escape has no contract on Biodata; Map's Escape stops after one layer
- **Current behaviour:** Esc on `/work` (scrolled 1400) changes nothing (path and scroll unchanged). On Map: Esc #1 clears selection (status "14 shown"), Esc #2 does nothing; Map's internal nav stack (`setNav`/`goBack`, `src/App.tsx:420-437`) never touches browser history — Back from `/map` exits the mode entirely (history length constant).
- **Recommended correction:** define one Escape contract across modes (Q6); optionally give Map's internal stack real history entries.
- **Confidence:** HIGH (behaviour); correction pending.

### O1. Content passes under the translucent pill on long Biodata pages
- **Current behaviour:** at scrollY 1400 on `/about`, body text ("ProjSkep" ledger title) renders beneath the pill; the pill's own bg (0.82 alpha + blur) keeps it legible but the covered text is unreadable while under it. At page top, one paragraph tail sits under it too.
- **Recommended correction:** none needed if pill opacity stays; optionally add bottom scroll-padding on Biodata so the last line of a section can scroll clear.
- **Confidence:** MEDIUM.

---

## 3. Questions for Papa

1. **"Move to left" (Universe)** — which element? (a) CONTROLS panel, (b) the vertical timeline on the right edge, (c) entity windows opening rightward, or (d) something else.
2. **AUD / DPS** — seen in content as: `AUD` (daybook piece title, 2025-10-25, and Ambedkar University shorthand) and `DPS` (Delhi Public School, Noida, in the Education peek "…Ambedkar University attended, no degree · DPS Noida"). What did the note mean for them — spell them out, remove them, or something else?
3. **Work 13/14/19 ("Remove 14" · "19 also sam")** — the saree/textile cluster (Cott/Apon, Supriyo pilot, Textile Archive). Remove #14 and #19 everywhere (they are referenced by related links, services, the Universe planet grouping, RPG and Map), or only from the Work list? Or merge 13+14 into one card? The data notes say they are deliberately distinct (static MVP vs operational pilot vs private photo catalogue).
4. **Universe idle exit** — keep the ~10 s auto-return to Biodata, remove it, or lengthen it?
5. **Timeline** — should the default year be today (Dec 2026) instead of 2027, and should the ticks (`20 22 23 25 26`) be evenly spaced?
6. **Escape key** — what should Esc do on each mode? Proposed contract: close topmost overlay → step up one level → (Universe only) nothing further; nothing on Biodata pages.

---

## 4. Proposed Implementation Plan (no code written yet)

**Group A — Global navigation**
- A1: Replace `Aa` glyph on the Biodata pill button (G1). *No dependencies. Regression risk: minimal — visual only.*
- A2: Map bottom-right chrome keep-out for the pill (G2). *Depends on nothing. Risk: Map overlay layout at small widths — retest 390/360.*

**Group B — Biodata**
- B1: Fix masthead stickiness (B1) by letting the Biodata mode root own document height. *Depends on: nothing, but review shared `.mode-root` CSS first. Regression risk: RPG scroller (`--scroll`) and Universe full-viewport canvas share the class — scope the change to the Biodata branch only.*
- B2: Education badge alignment ≤1180 px (B2). *Independent. Risk: none beyond tablet widths — retest 1180/1024/900/768.*
- B3: Work cluster dedupe (B3) — remove #14 (`supriyo`) and #19 (`textile-archive`) per Papa; data change in `src/data/nodes.ts` plus reference cleanup (`cott.related`, `services.ts:251,253`, `entities.ts:115` Universe planet, `site/data.ts` art/labels, `rpg-data.ts:86`). *Depends on Q3 answer (scope). Risk: broken cross-links and an empty Universe planet slot if references are missed — grep `supriyo` and `textile-archive` after edit.*
- B4: Scroll restoration on Back (B4). *Independent. Risk: conflicts with reveal-on-scroll animations.*

**Group C — RPG**
- C1: Pill ↔ screen sync (R1) — subscribe RpgApp to shell navigation or deep-link the pill. *Independent. Risk: double-navigation loops if both mechanisms fire — implement one.*

**Group D — Universe**
- D1: Idle timeout keep/remove/lengthen (U1). *Depends on Q4.*
- D2: Timeline default year + even ticks (U2). *Depends on Q5. Risk: sessionStorage-persisted year overrides the default for returning visitors — decide reset policy.*
- D3: "Move to left" (U3). *Depends entirely on Q1; the locked pill placement rules out moving the mode selector itself.*
- D4: Window persistence across Back (U4). *Independent. Risk: stale window ids after data changes.*

**Group E — Keyboard**
- E1: Single Escape contract across modes (R2/K1). *Depends on Q6. Regression risk: Universe's layered Esc (search → help → window → level-up) is verified working — preserve its order; Map's Esc currently also resets zoom side-effects — keep intentional.*

Order of execution if all approved: A1 → C1 → B1 → B2 → A2 → B4 → D4, with B3/D1/D2/D3 inserted as Papa answers arrive.

---

## 5. Test Plan

1. Re-run the Playwright harness (`_audit_finalportfolio/papa-audit.mjs`, outside the repo) after each group: routes, pill rects, masthead stickiness at scrollY 1400/1200, Education rows at 1440/1180/1024/900/768/390, RPG pill-from-inventory, Esc layering, idle timer, Map overlays, history behaviour.
2. Manual passes: keyboard-only navigation (Tab, 1-6, Esc, /), `prefers-reduced-motion`, and 360 px width.
3. Specific regression gates: RPG internal scroll after B1; Map overlay taps at 390 px after A2; `grep supriyo` and `grep textile-archive` after B3 (Universe planet grouping must not lose `stars-pines`/`cott`); Universe Esc order after E1.
4. Console must stay at zero errors/failed requests (baseline: zero).

---

## 6. Blockers

1. Papa's answers to Q1–Q6 (§3) — Q1 and Q3 gate D3 and B3 entirely; Q4/Q5/Q6 gate D1, D2, E1.
2. Approval to implement — this audit made no code changes.
3. None technical: dev server, harness and baseline are all in place.

---

## 7. Savepoint

- **Branch/HEAD:** `main` @ `740fda9` — "Redesign all four views: Universe, Biodata, RPG, Map" — working tree **clean** (only this new file added).

- **Files inspected (source):** `src/Shell.tsx`, `src/App.tsx`, `src/mode/ModeSelector.tsx`, `src/mode/mode.css`, `src/site/site.css`, `src/site/router.tsx`, `src/site/pages/About.tsx`, `src/site/pages/Work.tsx`, `src/site/data.ts`, `src/data/nodes.ts`, `src/data/links.ts`, `src/data/pieces.ts`, `src/data/services.ts`, `src/rpg/RpgApp.tsx`, `src/rpg/rpg.css`, `src/rpg/rpg-data.ts`, `src/universe/UniverseApp.tsx`, `src/universe/Timeline.tsx`, `src/universe/universe.css`, `src/universe/draw.ts`, `src/model/store.ts`, `src/ui/Chrome.tsx`, `src/board/Board.tsx`, `src/styles.css`, `src/board/board.css`.
- **Runtime tests performed:** route probes on all four modes (desktop + mobile); pill geometry/glyphs; masthead stickiness (desktop + mobile, scrolled); Education alignment at six widths; RPG sticky header/scroll/Esc/keys/Back/pill-desync (desktop) and pill/tabs/status (mobile); Universe timeline/ticks/help/search/window/Esc-layering/track-scrub (desktop), layout (390, 360), idle-exit timing; cross-mode selection persistence + Back; Map selection/Esc/history/overlay rects. **Console: 0 errors, 0 failed requests.** Screenshots: 20 files in `%TEMP%\opencode\papa-audit\`.
- **Environment:** dev server running at `http://localhost:5199` (log `%TEMP%\opencode\fp-dev.log`); harness at `D:\aiwork\_audit_finalportfolio\papa-audit.mjs`.
- **Untested / not claimed:** touch gestures, real mobile devices, cross-browser (Chromium only), Papa's original handwritten note (no scan exists in the workspace — feedback interpreted from the task text and the 16 Dec screenshot).

## Addendum — 16 Dec 2026

Papa answered the six questions and added further notes. The approved fixes were implemented on `main` in **`740fda9..595798a`** (14 commits):

| Change | Commit |
|---|---|
| Merge Cott/Apon, Supriyo pilot and Textile Archive into one entry everywhere | `f2f8b99` |
| Remove the Biodata marquee band and the `cott → cott` self-link | `637a44a` |
| Universe: timeline to the left, even ticks, open on today, idle exit removed | `6b410f3` |
| Spell out AUD and DPS | `2d041f8` |
| Fix stale `inspect` state in the RPG Escape handler | `589bc90` |
| Mode selector: text-only labels with separators | `ff1dcde` |
| Publish `swapnil.karki@gmail.com` | `9f816cb` |
| Biodata nav: Work after About | `cbc938d` |
| RPG: square sprite canvases | `28c5555` |
| Fix missing React key in the mode selector | `5e3960a` |
| Hide the mode selector when idle | `f866ebb` |
| Fix the mode pill idle timer | `356de41` |
| Keep the mode pill visible while the pointer is over it | `32ba7c7` |
| RPG: one icon size scale across menus | `595798a` |

Verified after implementation: `/work` shows 33 entries with one saree row at #13; the marquee is gone; the Universe timeline sits at `left: 48px` with year 2026 and ticks 20/22/24/26; 15 s idle no longer leaves `/`; the pill reads `Universe·Biodata·RPG·Map`, hides after 3 s idle and stays visible while hovered; RPG icons render only at 24/32/64/160; console errors 0 on all four modes.
