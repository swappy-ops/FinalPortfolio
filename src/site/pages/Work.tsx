import { useState } from "react";
import { Link } from "../router";
import { Arrow, Eyebrow, Plate, StatusChip } from "../components";
import { CATEGORIES, PROJECTS, type Project } from "../data";

export default function Work() {
  const [filter, setFilter] = useState("All");
  const [active, setActive] = useState<Project | null>(null);
  const shown = filter === "All" ? PROJECTS : PROJECTS.filter((p) => p.category === filter);
  const preview = active && shown.includes(active) ? active : shown[0];

  return (
    <>
      <section className="page-head wrap">
        <Eyebrow no="Index">Work / {String(PROJECTS.length).padStart(2, "0")} entries</Eyebrow>
        <h1 data-reveal>Work, <em>unfolded.</em></h1>
        <div className="page-head__grid">
          <p>
            An index of things built and things proposed — products, media, research and systems.
            Each entry keeps its own status: live, verified, proposal, concept or historical.
          </p>
          <div className="page-head__side mono">
            <span>Selected from the source archive</span>
            <span>No invented clients, outcomes or metrics</span>
          </div>
        </div>
      </section>

      <section className="section section--index">
        <div className="wrap">
          <div className="filters" role="group" aria-label="Filter work by discipline">
            {["All", ...CATEGORIES].map((c) => {
              const count = c === "All" ? PROJECTS.length : PROJECTS.filter((p) => p.category === c).length;
              return (
                <button
                  key={c}
                  type="button"
                  className="filter mono"
                  aria-pressed={filter === c}
                  onClick={() => {
                    setFilter(c);
                    setActive(null);
                  }}
                >
                  {c} <span>{String(count).padStart(2, "0")}</span>
                </button>
              );
            })}
          </div>

          <div className="work__layout">
            <ol className="work-list">
              {shown.map((p) => (
                <li key={p.id}>
                  <Link
                    to={`/work/${p.slug}`}
                    className="work-row"
                    onMouseEnter={() => setActive(p)}
                    onFocus={() => setActive(p)}
                    onMouseLeave={() => setActive(null)}
                  >
                    <span className="work-row__no mono">{p.no}</span>
                    <span className="work-row__title">{p.title}</span>
                    <span className="work-row__meta mono">
                      {p.category} <span className="work-row__sep">/</span> {p.year}
                    </span>
                    <span className="work-row__status"><StatusChip text={p.badge} /></span>
                    <Arrow />
                  </Link>
                </li>
              ))}
            </ol>

            <aside className="work-preview" aria-label="Project preview">
              {preview && (
                <>
                  <div className="work-preview__label mono">Preview / {preview.no}</div>
                  {/* Text first, plate second — same hierarchy as the cards. */}
                  <div className="work-preview__title">{preview.title}</div>
                  <p className="work-preview__desc">{preview.description}</p>
                  <Plate project={preview} />
                </>
              )}
            </aside>
          </div>

          <div className="section__end mono">
            <Link to="/board">Prefer a map? Enter the board <Arrow /></Link>
          </div>
        </div>
      </section>
    </>
  );
}
