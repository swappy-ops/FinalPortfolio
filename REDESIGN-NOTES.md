# Redesign notes — "Ember & Ink" visual overhaul

Complete visual redesign of the portfolio site (December 2026). All content,
data, routes, and the interactive board archive are unchanged — only the
visual system was rebuilt.

## What changed

**Direction.** The light paper/terracotta editorial theme is replaced by a
dark, warm editorial system: deep charcoal canvas (`#100f0d`), bone text,
one ember-orange accent (`#e4572e`), hairline structure, film-grain texture
and a soft ember glow behind the hero.

**Typography.**
- Display: Instrument Serif (self-hosted, as before) — bigger, tighter, with
  ember italic accent words.
- Body/UI: Instrument Sans (new, self-hosted variable font) replaces
  Helvetica.
- Labels: JetBrains Mono (new, self-hosted variable font) for all
  micro-labels, chips and captions.

**New elements.**
- Sticky masthead with blur, "Briefs welcome" pulse chip.
- Serif italic marquee strip under the hero.
- Color-coded status chips (verified/proposal/in-progress/private…).
- Giant serif footer wordmark.
- Custom scrollbar, selection, focus states.

**Layout overhauls.** Home hero, feature cards (lead/half/wide), disciplines
table rows, chronology, work index with sticky hover preview, case-study
sections, timeline (ghost years + shaped markers), writing index, poem
reader (serif, pre-wrap), brief form, footer — all re-composed on a 12-column
grid with mobile breakpoints at 1180px and 760px, reveal-on-scroll retained,
and `prefers-reduced-motion` fully respected.

**Files touched.** `src/site/site.css` (rewritten), `src/site/components.tsx`
(masthead, footer, status chips), `src/site/pages/Home.tsx` (marquee strip),
`index.html` (theme color, font preload, favicon). Nothing else.

## Run it

```bash
npm install     # node_modules in the original zip were Windows binaries
npm run dev     # local dev at :5173
npm run build   # production build into dist/
npm run preview # serve the production build
```

The interactive board lives at `/archive.html` (also embedded at `/board`).
The board's own base theme is still reachable at `/archive.html?theme=base`.
