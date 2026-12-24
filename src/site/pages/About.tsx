import type { ReactNode } from "react";
import { Link } from "../router";
import { Arrow, Eyebrow, ProjectLedger, SectionHead } from "../components";
import {
  CATEGORY_NOTE,
  PROJECTS,
  SKILLS,
  categoryKey,
} from "../data";

const CATEGORY_TITLE: Record<string, ReactNode> = {
  "Creative Practice": <>Hobbies, <em>made to inhabit.</em></>,
};

export default function About() {
  return (
    <>
      <section className="page-head wrap">
        <Eyebrow no="About">One person, several practices</Eyebrow>
        <h1 data-reveal>A studio <em>of one.</em></h1>
        <div className="page-head__grid">
          <p className="lede">
            Swapnil S. Karki — alias “Swappy”, based in Noida, Uttar Pradesh, India. Designer,
            builder, researcher and creative practitioner working across interfaces, local-first
            systems, community infrastructure, music and writing.
          </p>
          <div className="page-head__side mono">
            <span>AI Product Designer</span>
            <span>UX Systems</span>
            <span>Frontend Creative Technologist</span>
            <span>Community Infrastructure</span>
          </div>
        </div>
      </section>

      <section className="section section--about-intro">
        <div className="wrap about-intro">
          <div className="about-intro__mark mono" data-reveal>
            <span>01</span>
            <span>Practice</span>
          </div>
          <div data-reveal>
            <p className="lede">
              I build local-first AI systems, hospitality platforms and campus marketplaces —
              Python/FastAPI or React/TypeScript on SQLite, with Ollama where intelligence should
              stay on the machine.
            </p>
            <p>
              The work sits between design and engineering: product interfaces, local-first tools,
              field research, sound and text. Proposals are marked as proposals; concepts as
              concepts; verified builds carry their repositories.
            </p>
            <Link to="/work" className="textlink">See what that looks like <Arrow /></Link>
          </div>
        </div>
      </section>

      <section className="section section--skills">
        <div className="wrap">
          <SectionHead
            no="02"
            label="Tooling"
            title={<>The working <em>vocabulary.</em></>}
            aside={<span className="mono">As listed in the source archive.</span>}
          />
          <div className="skills">
            {SKILLS.map((s) => (
              <p className="skill" key={s.label} data-reveal>
                <span className="skill__label">{s.label}</span>{" "}
                {s.items.map((item, i) => (
                  <span key={item}>{i > 0 ? ", " : ""}{item}</span>
                ))}
                .
              </p>
            ))}
          </div>
        </div>
      </section>

      <section
        className={`section section--about-${categoryKey("Creative Practice")}`}
        data-biodata-section={categoryKey("Creative Practice")}
      >
        <div className="wrap">
          <SectionHead
            no="03"
            label="Hobbies"
            title={CATEGORY_TITLE["Creative Practice"]}
            aside={<span className="mono">{CATEGORY_NOTE["Creative Practice"]}</span>}
          />
          <ProjectLedger
            projects={PROJECTS.filter((project) => project.category === "Creative Practice").map((project) =>
              project.id === "psytrance" ? { ...project, description: "Released on SoundCloud" } : project,
            )}
          />
        </div>
      </section>
    </>
  );
}
