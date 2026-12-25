# Swapnil S. Karki — UX Design Portfolio

One portfolio, four perspectives on the same archive. **Universe is the
default entry point** (`/`); Editorial and RPG extend exploration from
there, and **Terminal** (`/notes`) sits alongside them.

| Mode | Route | Perspective |
| --- | --- | --- |
| Editorial | `/portfolio` (legacy alias `/biodata`), `/work`, `/work/*`, `/writing/*`, `/sound`, `/about`, `/timeline`, `/contact` | The Work portfolio — case studies with process boards, plus the human story on the front page. Project listings are text-first: title and description precede imagery. The timeline reads **Present → 2020**. |
| Universe | `/` (alias `/universe`) | The wider view — interconnected galaxies → systems → planets → artefacts, progressive disclosure by zoom |
| RPG | `/rpg` (character sheet), `/rpg/inventory`, … | A constructed identity — character sheet, inventory, quests, skills |
| Terminal | `/notes` (page: `blog.html`) | Field notes from the terminal: a self-contained single-file blog embedded full viewport, with its own theme, typewriter and GitHub counters |

All three perspective modes share one data model (`src/model/registry.ts`, built
live from
`src/data/nodes.ts`), one selected entity, and one timeline year
(`src/model/store.ts`). Switching modes preserves the selected object;
cross-mode chips inside any panel jump perspective without losing context.
Terminal is not a view of the selection, so it never appears as a chip.

The **Confused?** button in the persistent mode pill opens the standalone help
desk at <https://swappy-ops.github.io/portfolio-helpdesk/> in a new tab. That
page explains the four perspectives and the one archive beneath them. Keeping
it on its own repo makes the explanation editable without touching the site.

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

## Archive additions (December 2026)

Sorted from the local Downloads/College archive into the shared data model
(Editorial, Universe and RPG all pick them up automatically):

- **College case studies** — `elena-tutor` (persona dashboard concept +
  Assignments 2–3 PDFs), `healthcare-omnichannel` (submission PDF; its
  storyboard/wireframe images were to be attached separately and are **not**
  embedded — the case study says so), `soundcloud-analysis` (lifecycle deck +
  UX analytics assignment), `ntcc-erickshaw` (37-page NTCC report, shipped as
  a 5.4 MB compressed web copy of the 22 MB submitted original).
- **Research** — `kasar-digital-twin`, the latest of the Kasar single-file
  builds; earlier identical copies collapse into this one artefact. Also
  `menstrual-hygiene-station`, a Hindi health-awareness station page
  (authorship confirmed by Swapnil, Dec 2026 — the file itself carries no
  credit line).
- **Products** — `cognition` (COGNITION v4), `portfolio-quest` (standalone
  HTML game), `abbys-place`, `thoda-slow` and `bhaichara-cafe` (proposal/
  prototype builds, labelled as such). Artefact links were also added to the
  existing WorkGraph (Nexus prototype), LifeOS (v2 HTML), Semantic
  Observatory (Narrative System) and Stars & Pines (v3.5 site) entries.

Static artefacts live in `public/artefacts/<slug>/` and are linked with
`import.meta.env.BASE_URL`, so they resolve at both `/` and
`/FinalPortfolio/`. Deliberately excluded: personal documents (ID/bank
papers), other students' work found in the same folders (e.g. the Niharika
Upadhyay NTCC report and its compressed copies), and files with no verifiable
authorship (e.g. the Hasiru Harmony blueprint and the
neuroinclusive/ageing research papers).

## Phone dump additions (December 2026)

A second pass over the phone dump (`D:\phonme`) added static artefacts and
entries that were not yet in the archive:

- **Résumé** - `resume.pdf` and `resume-internshala.pdf` under
  `public/artefacts/resume/`, linked as downloads from the home hero and the
  About page.
- **New entries** - `scratch-games-guide` (college: *Scratch Games - Project
  Guide*, PDF, October 2025, authored by Swapnil S Karki),
  `police-as-performers` (research: field protocol v2 for Delhi
  demonstrations, single-file HTML) and `portfolio-earlier` (products: an
  earlier single-file portfolio build).
- **Artefact links added to existing entries** - `stars-pines` (operations
  dashboard HTML and operations pack ZIP), `digidhaara` (concept, proposal and
  quotation HTMLs), `kasar-digital-twin` (June Kasar Devi Atlas, Kasar Commons
  and Kasar Devi Commons builds), `cognition` (earlier EVOLVED iteration,
  May 2026) and `bhaichara-cafe` (earlier single-file build).

Deliberately excluded from the publish: files that are not Swapnil's work or
have unverified authorship (an 8-Ball Pool game analysis credited to another
student, a scanned Graphic Design task with no author, an IntelliDB assignment
brief, a Team Kind Beings task brief, email forwards, Stigmas script,
transcript and GD task files), plus chats, offer letters, other students'
files, library books, downloaded media, APKs and ROMs.
