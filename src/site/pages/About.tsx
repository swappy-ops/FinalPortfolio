import { Link } from "../router";
import { Arrow, Eyebrow, SectionHead } from "../components";
import { CERTIFICATIONS, SKILLS } from "../data";
import { findNode } from "../../data/nodes";
import { PROFILES } from "../../data/contact";

const roles = findNode("experience")?.children ?? [];
const education = findNode("education")?.children ?? [];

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
              <div className="skill" key={s.label} data-reveal>
                <h3>{s.label}</h3>
                <ul>
                  {s.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section section--roles">
        <div className="wrap">
          <SectionHead
            no="03"
            label="Roles"
            title={<>Where the work <em>happened.</em></>}
            aside={<span className="mono">Online roles marked as such.</span>}
          />
          <ul className="record-list">
            {roles.map((r) => (
              <li key={r.id} data-reveal>
                <span className="record-list__date mono">{r.date ?? "—"}</span>
                <span className="record-list__title">{r.title}</span>
                <span className="record-list__peek">{r.peek}</span>
                <span className="record-list__badge mono">{r.badge}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section section--education">
        <div className="wrap">
          <SectionHead
            no="04"
            label="Education"
            title={<>School, <em>and what followed.</em></>}
          />
          <ul className="record-list record-list--edu">
            {education.map((e) => (
              <li key={e.id} data-reveal>
                <span className="record-list__date mono">{e.date ?? "—"}</span>
                <span className="record-list__title">{e.title}</span>
                <span className="record-list__peek">{e.peek}</span>
                <span className="record-list__badge mono">{e.badge}</span>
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

      <section className="section section--elsewhere">
        <div className="wrap">
          <SectionHead no="05" label="Elsewhere" title={<>Find the <em>working notes.</em></>} />
          <div className="profiles">
            {PROFILES.map((p, i) => (
              <a key={i} href={p.url} target="_blank" rel="noreferrer noopener" data-reveal>
                <span>{p.label}</span>
                <span className="mono">{p.handle}</span>
                <Arrow />
              </a>
            ))}
          </div>
          <div className="section__end mono">
            <Link to="/contact">Or start a brief <Arrow /></Link>
          </div>
        </div>
      </section>
    </>
  );
}
