import type { ReactNode } from "react";
import { Link } from "../router";
import { Arrow, Eyebrow, ProjectLedger, SectionHead, StatusChip } from "../components";
import {
  CATEGORY_NOTE,
  CERTIFICATIONS,
  PROJECTS,
  RESUME_INTERNSHALA_URL,
  RESUME_URL,
  SKILLS,
  categoryKey,
} from "../data";
import { findNode } from "../../data/nodes";

const education = findNode("education")?.children ?? [];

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
            <div style={{ display: "flex", gap: "18px", flexWrap: "wrap", alignItems: "center" }}>
              <Link to="/work" className="textlink">See what that looks like <Arrow /></Link>
              <a href={RESUME_URL} className="textlink" download="Swapnil-Karki-Resume.pdf">Resume (PDF) <Arrow /></a>
              <a href={RESUME_INTERNSHALA_URL} className="textlink" download="Swapnil-Karki-Resume-Internshala.pdf">Resume - Internshala (PDF) <Arrow /></a>
            </div>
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

      {/* Restored from eb89963: the education record lives here, in About. */}
      <section className="section">
        <div className="wrap">
          <SectionHead
            no="03"
            label="Education"
            title={<>School, <em>and what followed.</em></>}
            aside={<span className="mono">Status marked as such.</span>}
          />
          <ul className="record-list record-list--edu">
            {education.map((e) => (
              <li key={e.id} data-reveal>
                <span className="record-list__date mono">{e.date ?? "—"}</span>
                <span className="record-list__title">{e.title}</span>
                <span className="record-list__peek">{e.peek}</span>
                <span className="record-list__badge">
                  <StatusChip text={e.badge} />
                </span>
              </li>
            ))}
          </ul>
          <div className="about-note mono">
            {CERTIFICATIONS.map((c) => (
              <span key={c.label}>{c.label} — {c.note}</span>
            ))}
            <span>Computers: self-built machines and repairs, kept as skill rather than service.</span>
          </div>
        </div>
      </section>

      <section
        className={`section section--about-${categoryKey("Creative Practice")}`}
        data-biodata-section={categoryKey("Creative Practice")}
      >
        <div className="wrap">
          <SectionHead
            no="04"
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
