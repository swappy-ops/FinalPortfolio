# THE UNIVERSE — Swapnil S. Karki

One portfolio, four perspectives on the same archive (progressively zooming out):

| Mode | Route | Perspective |
| --- | --- | --- |
| RPG | `/rpg` | A constructed identity — character sheet, inventory, quests, skills |
| Editorial | `/portfolio`, `/work/*`, `/writing/*`, `/about`, `/timeline`, `/contact` | The human story — curation, typography, case studies with process boards |
| Universe | `/` and `/universe` | The wider view — interconnected galaxies → systems → planets → artefacts, progressive disclosure by zoom |
| Map | `/map` (standalone: `/archive.html`) | The underlying information structure — the explorable isometric board |

All four modes share one data model (`src/model/registry.ts`, built live from
`src/data/nodes.ts`), one selected entity, and one timeline year
(`src/model/store.ts`). Switching modes preserves the selected object;
cross-mode chips inside any panel jump perspective without losing context.

## Develop

```bash
npm install
npm run dev    # http://localhost:5173
```

## Build & deploy

```bash
npm run build  # type-check + production build to dist/
```

- **GitHub Pages** — push to `main`; `.github/workflows/pages.yml` builds with
  `VITE_BASE=/SpacePortfolio/` and deploys. Live at
  <https://swappy-ops.github.io/SpacePortfolio/>.
- **Vercel / Netlify** — import the repo; `vercel.json` / `public/_redirects`
  provide the SPA fallback. Build with the default base `/`.

Nothing is invented: every fact, date and link comes from the source archive.
Where process material (research, sketches, flows) is missing, case studies
say so explicitly on their process boards.
