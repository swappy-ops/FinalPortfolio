/* Input to scripts/gen-og-pages.mjs: every shareable Work page.
   Kept separate from the app so the build script can bundle it for Node. */
import { PROJECTS } from "../src/site/data";

export interface OgPage {
  path: string; // relative to the deployment base, ends with /
  title: string;
  description: string;
  image?: string; // filename inside public/shots/, undefined keeps the site default
  type: string;
}

export const OG_PAGES: OgPage[] = [
  {
    path: "work/",
    title: "Work: case studies",
    description:
      "The full index of case studies: products, systems, research and creative work, each with its problem, process and builds.",
    image: "workgraph.jpg",
    type: "website",
  },
  ...PROJECTS.map((p) => ({
    path: `work/${p.slug}/`,
    title: `${p.title}: case study`,
    description: p.problem ?? p.description,
    image: p.shot ? `${p.slug}.jpg` : undefined,
    type: "article",
  })),
];
