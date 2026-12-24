import { Link } from "../router";
import { Arrow, Eyebrow } from "../components";
import { timelineGroups, type TimelineEntry } from "../data";

const CERTAINTY_TEXT: Record<TimelineEntry["certainty"], string> = {
  confirmed: "Confirmed",
  "per resume": "Per resume",
  proposal: "Proposal",
  approximate: "Awaiting detail",
};

export default function Timeline() {
  const groups = timelineGroups().filter((group) => group.label !== "2020–23" && group.label !== "2020");

  return (
    <>
      <section className="page-head wrap">
        <Eyebrow no="Timeline">Present → 2020</Eyebrow>
        <h1 data-reveal>Dates, with <em>their edges.</em></h1>
        <div className="page-head__grid">
          <p>
            Education, roles, projects, collaborations and independent experiments — read backwards
            from the present to 2020, the order the record is now kept in. Ongoing entries lead under
            “Present”; everything after runs newest to oldest.
          </p>
          <div className="page-head__side mono">
            <span>Filled circles = confirmed</span>
            <span>Hollow circles = per resume or approximate</span>
            <span>Squares = proposal stage</span>
          </div>
        </div>
      </section>

      <section className="section section--timeline">
        <div className="wrap">
          <div className="timeline">
            {groups.map((group) => (
              <div className="timeline__group" key={group.label}>
                <div className="timeline__year mono">{group.label}</div>
                <ol className="timeline__entries">
                  {group.entries.map((t, i) => (
                    <li key={`${group.label}-${i}`} className={`timeline__entry is-${t.certainty.replace(/\s/g, "-")}`} data-reveal>
                      <span className="timeline__marker" aria-hidden="true" />
                      <div className="timeline__content">
                        <div className="timeline__top mono">
                          <span>{t.date}</span>
                          <span>{t.kind}</span>
                        </div>
                        <h3>
                          {t.href ? <Link to={t.href}>{t.title}</Link> : t.title}
                        </h3>
                        <p>{t.detail}</p>
                        <span className="timeline__certainty mono">{CERTAINTY_TEXT[t.certainty]}</span>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            ))}
          </div>
          <div className="section__end mono">
            <Link to="/work">See the work these dates belong to <Arrow /></Link>
          </div>
        </div>
      </section>
    </>
  );
}
