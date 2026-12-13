# Swapnil S. Karki — UX Design Portfolio

One portfolio, four perspectives on the same archive. **Editorial is the
default entry point** (`/`); the other three extend exploration from there.

| Mode | Route | Perspective |
| --- | --- | --- |
| Editorial | `/` (alias `/portfolio`), `/work/*`, `/writing/*`, `/sound`, `/about`, `/timeline`, `/contact` | The human story — curation, typography, case studies with process boards. Project listings are text-first: title and description precede imagery. The timeline reads **Present → 2020**. |
| Universe | `/universe` | The wider view — interconnected galaxies → systems → planets → artefacts, progressive disclosure by zoom |
| Map | `/map` (standalone: `/archive.html`) | The underlying information structure — the explorable isometric board |
| RPG | `/rpg` (character sheet), `/rpg/inventory`, … | A constructed identity — character sheet, inventory, quests, skills |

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
  `VITE_BASE=/FinalPortfolio/` and deploys. Live at
  <https://swappy-ops.github.io/FinalPortfolio/>.
- **Vercel / Netlify** — import the repo; `vercel.json` / `public/_redirects`
  provide the SPA fallback. Build with the default base `/`.

Nothing is invented: every fact, date and link comes from the source archive.
Where process material (research, sketches, flows) is missing, case studies
say so explicitly on their process boards.
