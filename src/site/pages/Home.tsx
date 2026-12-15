import { Link } from "../router";
import { Arrow, Eyebrow, Plate, ProjectLedger, SectionHead, StatusChip } from "../components";
import {
  CATEGORY_NOTE,
  DISCIPLINES,
  PROJECTS,
  categoryLabel,
  isOngoing,
  timelineInDisplayOrder,
} from "../data";
import { PROFILES } from "../../data/contact";

/* Four ordered shelves: Projects → College → Research & Community →
   Creative. Product/UX case studies and creative work keep their distinct
   visual treatments inside that shared hierarchy. */
const UX_WORK = ["workgraph", "projskep", "lifeos", "stars-pines"];
const UX_VARIANTS = ["lead", "half", "half", "wide"];
const CREATIVE_WORK = ["auditorium", "psytrance", "musicprod"];
const CREATIVE_VARIANTS = ["wide", "half", "half"];

export default function Home() {
  const pick = (ids: string[]) => ids.map((id) => PROJECTS.find((p) => p.id === id)!).filter(Boolean);
  const ux = pick(UX_WORK);
  const creative = pick(CREATIVE_WORK);
  const projectsIn = (category: string) => PROJECTS.filter((project) => project.category === category);

  return (
    <>
      {/* 00 — opening */}
      <section className="hero wrap">
        <div className="hero__grid">
          <div className="hero__main">
            <Eyebrow>B.Des UX Design student · Amity School of Design · graduating 2027</Eyebrow>
            <h1 className="hero__title" data-reveal>
              <span className="hero__line">One person,</span>
              <span className="hero__line hero__line--shift">many <em>practices.</em></span>
            </h1>
            <div className="hero__foot mono">
              <span>Design / Systems / Research / Sound / Words</span>
              <span className="hero__asterisk">✳</span>
              <span>Scroll to read ↓</span>
            </div>
            <div className="hero__ctas">
              <Link to="/work" className="textlink">
                See the work <Arrow />
              </Link>
              <Link to="/contact" className="textlink">
                Contact / start a brief <Arrow />
              </Link>
            </div>
          </div>
          <aside className="hero__aside" data-reveal>
            <div className="hero__aside-rule" />
            <p className="hero__name">Swapnil S. Karki <span className="mono">— “Swappy”</span></p>
            <p>
              Fourth-year B.Des UX Design student at Amity School of Design, graduating 2027. AI
              product designer, UX systems thinker, frontend creative technologist. I work across
              interfaces, local-first software, community infrastructure, music and writing.
            </p>
            <p className="mono hero__location">Noida, Uttar Pradesh, India</p>
            <Link to="/about" className="textlink">
              Read the practice <Arrow />
            </Link>
          </aside>
        </div>
      </section>

      {/* marquee — the practice in one line */}
      <div className="marquee" aria-hidden="true">
        <div className="marquee__track">
          {[0, 1].map((k) => (
            <span key={k}>
              Design <i>✳</i> <b>Systems</b> <i>✳</i> Research <i>✳</i> <b>Sound</b> <i>✳</i> Words <i>✳</i> Local-first <i>✳</i> <b>Est. 2020</b> <i>✳</i>{" "}
            </span>
          ))}
        </div>
      </div>

      {/* 01 — position */}
      <section className="section section--position">
        <div className="wrap">
          <SectionHead
            no="01"
            label="Position"
            title={<>A practice, <em>not a pitch.</em></>}
            aside={<span className="mono">On building close to the machine, and to people.</span>}
          />
          <div className="position__grid">
            <div className="position__margin mono" data-reveal>
              <span>AI Product Designer</span>
              <span>UX Systems</span>
              <span>Frontend Creative Technologist</span>
              <span>Community Infrastructure</span>
            </div>
            <div className="position__body" data-reveal>
              <p className="lede">
                I build local-first AI systems, hospitality platforms and campus marketplaces —
                Python/FastAPI or React/TypeScript on SQLite, with Ollama where intelligence should
                stay on the machine.
              </p>
              <p>
                The through-line is systems people can actually inhabit: a campus marketplace born
                from a recurring problem, five small apps for a guesthouse with no cloud between
                check-in and bill, a public water atlas for a village corridor, a four-movement
               spoken-word work, and a poetry archive that refuses to be a product funnel.
              </p>
              <p className="position__hire">
                <span className="mono">If you’re hiring:</span> the <Link to="/work">work index</Link> separates product/UX
                case studies from creative practice. Each case study opens with its process and recorded artefacts.
              </p>
              <Link to="/work" className="textlink">
                All work <Arrow />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 02 — projects */}
      <section className="section section--work" id="product-work" data-biodata-section="projects">
        <div className="wrap">
          <SectionHead
            no="02"
            label={categoryLabel("Products & Systems")}
            title={<>Things made <em>and kept.</em></>}
            aside={<span className="mono">Interfaces, systems and field tools.</span>}
          />
          <div className="features">
            {ux.map((p, i) => (
              <Link
                key={p.id}
                to={`/work/${p.slug}`}
                className={`feature feature--${UX_VARIANTS[i]}`}
                data-reveal
              >
                <div className="feature__top mono">
                  <span>{p.no} / {categoryLabel(p.category)}</span>
                  <StatusChip text={p.badge} />
                </div>
                <div className="feature__body">
                  <h3>{p.title}</h3>
                  <p>{p.description}</p>
                  <span className="feature__more mono">Open case study <Arrow /></span>
                </div>
                <Plate project={p} />
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 03 — college */}
      <section className="section section--college" data-biodata-section="college">
        <div className="wrap">
          <SectionHead
            no="03"
            label={categoryLabel("College & Community")}
            title={<>School, <em>and what followed.</em></>}
            aside={<span className="mono">{CATEGORY_NOTE["College & Community"]}</span>}
          />
          <ProjectLedger projects={projectsIn("College & Community")} />
        </div>
      </section>

      {/* 04 — research and community */}
      <section className="section section--research" data-biodata-section="research-community">
        <div className="wrap">
          <SectionHead
            no="04"
            label={categoryLabel("Research & Community")}
            title={<>Field research, <em>kept in context.</em></>}
            aside={<span className="mono">{CATEGORY_NOTE["Research & Community"]}</span>}
          />
          <ProjectLedger projects={projectsIn("Research & Community")} />
        </div>
      </section>

      {/* 05 — creative practice: poems, sound, spoken word */}
      <section className="section section--creative" id="creative-work" data-biodata-section="creative">
        <div className="wrap">
          <SectionHead
            no="05"
            label={categoryLabel("Creative Practice")}
            title={<>Words, <em>made to inhabit.</em></>}
            aside={<span className="mono">Poems, sound and spoken word.</span>}
          />
          <div className="features">
            {creative.map((p, i) => (
              <Link
                key={p.id}
                to={`/work/${p.slug}`}
                className={`feature feature--${CREATIVE_VARIANTS[i]}`}
                data-reveal
              >
                <div className="feature__top mono">
                  <span>{p.no} / {categoryLabel(p.category)}</span>
                  <StatusChip text={p.badge} />
                </div>
                <div className="feature__body">
                  <h3>{p.title}</h3>
                  <p>{p.description}</p>
                  <span className="feature__more mono">Open case study <Arrow /></span>
                </div>
                <Plate project={p} />
              </Link>
            ))}
          </div>
          <div className="section__end mono section__end--split">
            <Link to="/work">Full index — {PROJECTS.length} entries, grouped by discipline <Arrow /></Link>
            <Link to="/sound">SoundCloud releases — the Sound page <Arrow /></Link>
          </div>
        </div>
      </section>

      {/* 04 — disciplines */}
      <section className="section section--disciplines">
        <div className="wrap">
          <SectionHead
            no="06"
            label="Disciplines"
            title={<>One practice, <em>several doors.</em></>}
            aside={<span className="mono">Counts from the source archive.</span>}
          />
          <div className="disciplines">
            {DISCIPLINES.map((d) => (
              <Link key={d.no} to="/work" className="discipline" data-reveal>
                <span className="discipline__no mono">{d.no}</span>
                <span className="discipline__title">{d.title}</span>
                <span className="discipline__note mono">{d.note}</span>
                <span className="discipline__count mono">{String(d.count).padStart(2, "0")}</span>
                <Arrow />
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 05 — chronology */}
      <section className="section section--chronology">
        <div className="wrap">
          <SectionHead
            no="07"
            label="Chronology"
            title={<>A record, <em>not a résumé.</em></>}
            aside={<Link to="/timeline" className="textlink">Complete timeline <Arrow /></Link>}
          />
          <ol className="chronology" aria-label="Chronology, present to 2020">
            {timelineInDisplayOrder().slice(0, 8).map((t, i) => (
              <li key={i} data-reveal>
                <span className="chronology__year mono">{isOngoing(t) ? "Present" : t.year}</span>
                <span className="chronology__dot" aria-hidden="true" />
                <span className="chronology__title">{t.title}</span>
                <span className="chronology__kind mono">{t.kind}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 08 — contact */}
      <section className="section section--contact">
        <div className="wrap contact-band">
          <Eyebrow no="08">Contact</Eyebrow>
          <h2 data-reveal>Let’s make <em>something.</em></h2>
          <div className="contact-band__grid">
            <p>
              Three lines is enough — what it is, who it’s for, and when you need it. I’ll reply with a
              direction, references and a plan.
            </p>
            <div className="contact-band__links">
              <Link to="/contact" className="biglink">Start a brief <Arrow /></Link>
              <div className="contact-band__profiles mono">
                {PROFILES.map((p, i) => (
                  <a key={i} href={p.url} target="_blank" rel="noreferrer noopener">
                    {p.label} <span>{p.handle}</span>
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
