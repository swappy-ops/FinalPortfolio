import { Link } from "../router";
import { Arrow, Eyebrow, Meta, MusicProdReleases, Paragraphs, Plate, ProcessBoard, ShotFlow, SourceTexts, SoundCloudEmbed, StatusChip } from "../components";
import { PROJECTS, PROJECT_MAP, categoryLabel, sectionsFor } from "../data";

export default function Project({ slug }: { slug: string }) {
  const p = PROJECT_MAP.get(slug);
  if (!p) {
    return (
      <section className="page-head wrap notfound">
        <Eyebrow no="404">Not in the archive</Eyebrow>
        <h1>Nothing <em>here.</em></h1>
        <p>That entry isn’t in the source archive. Nothing has been invented to fill the gap.</p>
        <Link to="/work" className="textlink">Back to the index <Arrow /></Link>
      </section>
    );
  }

  const sections = sectionsFor(p);
  /* Track-permalink links only — a bare profile link is listed, not embedded. */
  const trackLinks = p.links.filter((l) => /soundcloud\.com\/swapnil-karki\/.+/.test(l.url));
  const i = PROJECTS.findIndex((x) => x.id === p.id);
  const next = PROJECTS[(i + 1) % PROJECTS.length];

  return (
    <>
      <section className="page-head case-head wrap">
        <div className="crumbs mono">
          <Link to="/work">Work</Link>
          <span>/</span>
          <span>{categoryLabel(p.category)}</span>
          <span>/</span>
          <span>{p.no}</span>
        </div>
        <Eyebrow>{p.badge ?? "Archive entry"}</Eyebrow>
        <h1 data-reveal>{p.title}</h1>
        <p className="case-head__desc">{p.description}</p>
        {p.live && (
          <div className="case-live">
            <a className="case-live__btn" href={p.live.url} target="_blank" rel="noreferrer noopener">
              Open live demo ↗
            </a>
            <span className="case-live__note mono">{p.live.label}</span>
          </div>
        )}
        <dl className="case-meta">
          <Meta label="Discipline" value={categoryLabel(p.category)} />
          <Meta label="Period" value={p.year} />
          {p.note && <Meta label="Archive note" value={p.note} />}
          <Meta label="Status" value={<StatusChip text={p.badge} />} />
          <Meta label="Entry" value={`${p.no} / ${String(PROJECTS.length).padStart(2, "0")}`} />
        </dl>
      </section>

      <section className="wrap case-plate">
        <Plate project={p} className="plate--case" liveHref={p.live?.url} />
        <ShotFlow project={p} />
        {p.id === "musicprod" ? (
          <MusicProdReleases />
        ) : (
          trackLinks.map((l) => <SoundCloudEmbed key={l.url} url={l.url} title={p.title} />)
        )}
      </section>

      <section className="section case-body wrap">
        <div className="case-lead">
          <div className="case-lead__label mono">00 / Overview</div>
          <Paragraphs items={p.paragraphs.slice(0, 1)} />
        </div>

        <ProcessBoard project={p} />

        <SourceTexts project={p} />

        {sections.map((s) => (
          <div className="case-section" key={s.no} data-reveal>
            <div className="case-section__label mono">
              {s.no} / {s.label}
            </div>
            <div className="case-section__body">
              {s.paragraphs.length > 0 && <Paragraphs items={s.paragraphs} />}

              {s.facts && s.facts.length > 0 && (
                <dl className="facts">
                  {s.facts.map((f) => (
                    <div className="fact" key={f.label}>
                      <dt>{f.label}</dt>
                      <dd>{f.value}</dd>
                    </div>
                  ))}
                </dl>
              )}

              {s.links && s.links.length > 0 && (
                <div className="linklist">
                  {s.links.map((l) => (
                    <a key={l.url} href={l.url} target="_blank" rel="noreferrer noopener">
                      <span>{l.label}</span>
                      <span className="mono" aria-hidden="true">↗</span>
                    </a>
                  ))}
                </div>
              )}

              {s.related && s.related.length > 0 && (
                <ul className="related">
                  {s.related.map((r, idx) => (
                    <li key={`${r.href}-${idx}`}>
                      <Link to={r.href}>
                        <span>{r.title}</span>
                        {r.note && <span className="mono">{r.note}</span>}
                        <Arrow />
                      </Link>
                    </li>
                  ))}
                </ul>
              )}

              {s.note && <p className="note">{s.note}</p>}
            </div>
          </div>
        ))}
      </section>

      <nav className="case-next wrap" aria-label="Next project">
        <span className="mono">Next / {next.no}</span>
        <Link to={`/work/${next.slug}`}>
          {next.title} <Arrow />
        </Link>
      </nav>
    </>
  );
}
