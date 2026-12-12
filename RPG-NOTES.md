# RPG Interface — "The website is the character screen"

Redesign of the portfolio (December 2026) into an 8/16-bit RPG character-management
interface. Built on the same React 18 + Vite + TypeScript framework, no new runtime
dependencies — only a self-hosted pixel font asset (Press Start 2P, OFL license).

## Run it

```bash
npm install
npm run dev      # dev server at :5173
npm run build    # production build into dist/
npm run preview  # serve the production build
```

## Routes

| Route | Screen |
| --- | --- |
| `/` | CHARACTER — the default landing |
| `/rpg/inventory` | INVENTORY — 115 slots in 5 categories |
| `/rpg/equipment` | EQUIPMENT — slots flanking the sprite |
| `/rpg/skills` | SKILLS — 9-node skill tree |
| `/rpg/quests` | QUEST LOG — the archive timeline, classified |
| `/rpg/journal` | JOURNAL — all 66 titled Daybook pieces |
| `/rpg/settings` | SETTINGS — scanlines, motion, exits |
| `/portfolio` | The clean editorial portfolio (previous home page) |
| `/work/*`, `/writing/*`, `/about`, `/timeline`, `/contact` | Editorial site, unchanged |
| `/board`, `/archive.html` | Interactive isometric board archive, unchanged |

The editorial portfolio stays reachable from: the ⏻ EDITORIAL button in the menu bar,
every inspector's "Open in the editorial portfolio" link, and Settings.

## What is real (content rules)

- Every inventory item, quest, skill node, equipment piece and journal entry is derived
  from the existing archive (`src/site/data.ts`, `src/data/nodes.ts`,
  `src/data/pieceIndex.ts`). Nothing is invented.
- "Rarity" chips reuse the archive's own status vocabulary (VERIFIED · CONFIRMED ·
  PROPOSAL · HISTORICAL · ENDED · PARTLY RECORDED · WORKFLOW CONTEXT · TOOLKIT).
- No numerical skill ratings anywhere. Attributes and skills are descriptive and cite
  recorded evidence.
- **Tiering = material depth, not decoration.** Featured/rich slots (large, with chips)
  are entries the archive holds full case material for; thin one-line records stay in
  small slots with honest short descriptions.
- Equipment lists only what the archive records: Ryzen 5 5500 + RX 6600 self-built PC,
  Edifier MR3, Sennheiser HD560S, dynamic USB mic, MiniLab 3 (labelled workflow
  context), FL Studio, Ableton Live, Serum, Figma, Adobe/editing suites, Godot, the
  local-LLM stack and the React/FastAPI build stack.

## Interaction

- Hover highlight · selected slot gets a gold pixel-bracket border · dedicated
  inspection panel per item/skill/quest.
- Keyboard: `1–7` switch screens · arrows move through slot grids, tab list and quest
  lists · `Enter` inspects · `Esc` closes (inspector, filter focus).
- `prefers-reduced-motion` respected; MENU MOTION toggle in Settings; CRT scanline
  toggle persisted in `localStorage`.
- Mobile: single-column panels, full-width equipment slots, 3-column inventory grid,
  touch-sized slots, no page-level horizontal scroll at 375px.

## Files

- `src/rpg/pixel.tsx` — palette + hand-drawn sprite maps (28 icons, portrait, standing
  figure) rendered as SVG rects. Validated by `scripts/validate-pixelmaps.cjs`.
- `src/rpg/rpg-data.ts` — the whole game data layer, derived from the archive.
- `src/rpg/ui.tsx` — chips, panels, inspectors.
- `src/rpg/screens-char.tsx` — CHARACTER + EQUIPMENT screens.
- `src/rpg/screens-content.tsx` — INVENTORY + SKILLS + QUEST LOG + JOURNAL + SETTINGS.
- `src/rpg/RpgApp.tsx` — menu bar, routing, keyboard, settings persistence.
- `src/rpg/rpg.css` — the pixel visual system.
- `src/main.tsx` — entry switch: RPG owns `/` + `/rpg/*`, SiteApp everything else.

Deploying statically requires SPA fallback rewrites for `/rpg/*`, `/portfolio`,
`/work/*`, `/writing/*` (as before).
