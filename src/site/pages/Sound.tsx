import { Link } from "../router";
import { Arrow, Eyebrow, Plate, ProjectLedger, SectionHead, StatusChip } from "../components";
import { PROJECT_MAP } from "../data";
import { PIECE_INDEX } from "../../data/pieceIndex";
import {
  FEATURED_TRACKS as TRACKS,
  SOUNDCLOUD_PROFILE_URL,
  SOUNDCLOUD_TRACKS,
  soundCloudEmbedUrl as embed,
} from "../soundcloud";
import type { Project } from "../data";

/* The hobbies page carries four shelves, all read from the archive:
   coding projects, music, writing and community work. Nothing is invented
   for this page — every count, quote and link resolves to a record. */

const CODING_FEATURED = ["lifeos", "projskep", "semantic"];
const CODING_LEDGER = [
  "baton",
  "stars-pines",
  "opencodest",
  "localllm",
  "cognition",
  "portfolio-quest",
  "gamified-todo",
  "side-rpg",
  "nid-obs",
];
const COMMUNITY = ["edc", "kasareconomy", "waterintel", "kasar-digital-twin", "menstrual-hygiene-station"];

const WRITING_PICKS: { id: string; tie?: { text: string; to: string } }[] = [
  {
    id: "p-2026-04-04-fallacy-of-belief-in-a-system",
    tie: { text: "Also released as the title track", to: "/work/psytrance" },
  },
  {
    id: "p-2026-09-28-gambler-lover-and-thinker",
    tie: { text: "Source text behind Auditorium", to: "/work/auditorium" },
  },
  {
    id: "p-2026-08-12-kasar",
    tie: { text: "Written about the corridor in Community", to: "#community" },
  },
];

const pick = (ids: string[]): Project[] => ids.map((id) => PROJECT_MAP.get(id)!).filter(Boolean);
const codingFeatured = pick(CODING_FEATURED);
const codingLedger = pick(CODING_LEDGER);
const community = pick(COMMUNITY);
const totalPlays = SOUNDCLOUD_TRACKS.reduce((n, t) => n + t.plays, 0);
const codingCount = codingFeatured.length + codingLedger.length;

const SHELVES = [
  { no: "01", id: "coding", title: "Coding Projects", note: `${String(codingCount).padStart(2, "0")} personal builds` },
  { no: "02", id: "music", title: "Music", note: `${String(SOUNDCLOUD_TRACKS.length).padStart(2, "0")} tracks released` },
  { no: "03", id: "writing", title: "Writing", note: `${String(PIECE_INDEX.length).padStart(2, "0")} titled pieces` },
  { no: "04", id: "community", title: "Community Work", note: `${String(community.length).padStart(2, "0")} records` },
];

export default function Sound() {
  return (
    <>
      <section className="page-head wrap">
        <Eyebrow no="Hobbies">Off the clock, kept as practice</Eyebrow>
        <h1 data-reveal>Four practices, <em>no brief.</em></h1>
        <div className="page-head__grid">
          <p>
            The hobbies here are not a gallery of interests. They are the things that keep happening
            outside client work: software built for its own use, forty-four tracks released as
            Swappy, sixty-three titled Daybook pieces, and systems built for a campus club and a
            village corridor.
          </p>
          <div className="page-head__side mono">
            <span>Every item links to its record</span>
            <span>Counts read from the archive, 2026-12</span>
          </div>
        </div>
        <nav className="hb-index" aria-label="Hobbies shelves" data-reveal>
          {SHELVES.map((s) => (
            <a href={`#${s.id}`} key={s.id}>
              <span className="hb-index__no mono">{s.no}</span>
              <span className="hb-index__title">{s.title}</span>
              <span className="hb-index__note mono">{s.note}</span>
            </a>
          ))}
        </nav>
      </section>

      {/* 01 — coding projects */}
      <section className="section hb-shelf" id="coding">
        <div className="wrap">
          <SectionHead
            no="01"
            label="Coding Projects"
            title={<>Built <em>before any brief.</em></>}
            aside={<span className="mono">Local-first tools and single-file builds, each with its repository or demo recorded.</span>}
          />
          <div className="features">
            {codingFeatured.map((p, i) => (
              <Link key={p.id} to={`/work/${p.slug}`} className="feature" data-reveal>
                <div className="feature__top mono">
                  <span>{String(i + 1).padStart(2, "0")} / Coding Project</span>
                  <StatusChip text={p.badge} />
                </div>
                <div className="feature__body">
                  <h3>{p.title}</h3>
                  <p>{p.description}</p>
                  <span className="feature__more mono">Open case study <Arrow /></span>
                </div>
                <Plate project={p} no={String(i + 1).padStart(2, "0")} />
              </Link>
            ))}
          </div>
          <ProjectLedger projects={codingLedger} className="hb-ledger" start={CODING_FEATURED.length + 1} />
          <div className="section__end mono">
            <Link to="/work">The full work index — client and coursework included <Arrow /></Link>
          </div>
        </div>
      </section>

      {/* 02 — music */}
      <section className="section hb-shelf section--sound" id="music">
        <div className="wrap">
          <SectionHead
            no="02"
            label="Music"
            title={<>Sound, <em>out loud.</em></>}
            aside={<span className="mono">Released on SoundCloud as Swappy. Players load live from the profile.</span>}
          />
          <div className="hb-stats" data-reveal>
            <div className="hb-stat">
              <div className="hb-stat__num">{SOUNDCLOUD_TRACKS.length}</div>
              <div className="hb-stat__label mono">Tracks released</div>
            </div>
            <div className="hb-stat">
              <div className="hb-stat__num">{totalPlays}</div>
              <div className="hb-stat__label mono">Plays — recorded 2026-12-13</div>
            </div>
            <div className="hb-stat">
              <div className="hb-stat__num">2021–</div>
              <div className="hb-stat__label mono">Produced on a self-built local setup</div>
            </div>
          </div>
          <div className="sound-list">
            {TRACKS.map((track, i) => (
              <article className="sound-track" key={track.url} id={track.url.split("/").pop()}>
                <div className="sound-track__meta mono">
                  <span className="sound-track__no">{String(i + 1).padStart(2, "0")}</span>
                  <span>SoundCloud / Swappy</span>
                  <span>{track.plays} plays</span>
                </div>
                <h2>{track.title}</h2>
                <p>{track.note}</p>
                <div className="sound-track__player">
                  <iframe
                    title={`Play ${track.title} on SoundCloud`}
                    src={embed(track.url)}
                    height="166"
                    width="100%"
                    allow="autoplay"
                    loading="lazy"
                  />
                </div>
                <div className="sound-track__links mono">
                  <a href={track.url} target="_blank" rel="noreferrer noopener">Open on SoundCloud ↗</a>
                  {track.title.startsWith("Fallacy") && (
                    <Link to="/work/psytrance">Read the case study <Arrow /></Link>
                  )}
                </div>
              </article>
            ))}
          </div>
          <div className="section__end mono section__end--split">
            <a href={SOUNDCLOUD_PROFILE_URL} target="_blank" rel="noreferrer noopener">
              Full profile — {SOUNDCLOUD_TRACKS.length} tracks <Arrow />
            </a>
            <Link to="/work/musicprod">Music production — setup and practice <Arrow /></Link>
          </div>
        </div>
      </section>

      {/* 03 — writing */}
      <section className="section hb-shelf" id="writing">
        <div className="wrap">
          <SectionHead
            no="03"
            label="Writing"
            title={<>Pieces kept, <em>not posted.</em></>}
            aside={<span className="mono">Titled poems and essays from the Daybook, 2023–2026. Untitled entries stay out.</span>}
          />
          <div className="hb-quotes">
            {WRITING_PICKS.map((pickSpec) => {
              const idx = PIECE_INDEX.findIndex((p) => p.id === pickSpec.id);
              const piece = PIECE_INDEX[idx];
              if (!piece) return null;
              return (
                <Link to={`/writing/${piece.id}`} className="hb-quote" key={piece.id} data-reveal>
                  <div className="hb-quote__meta mono">
                    <span>Daybook / {piece.date}</span>
                    <span>{String(idx + 1).padStart(2, "0")} / {PIECE_INDEX.length}</span>
                  </div>
                  <h3 className="hb-quote__title">{piece.title}</h3>
                  <p className="hb-quote__text">{piece.snippet}</p>
                  {pickSpec.tie && (
                    <div className="hb-quote__tie mono">
                      {pickSpec.tie.to.startsWith("#") ? (
                        <a href={pickSpec.tie.to}>{pickSpec.tie.text} <Arrow /></a>
                      ) : (
                        <Link to={pickSpec.tie.to}>{pickSpec.tie.text} <Arrow /></Link>
                      )}
                    </div>
                  )}
                  <span className="hb-quote__more mono">Read the piece <Arrow /></span>
                </Link>
              );
            })}
          </div>
          <div className="section__end mono section__end--split">
            <Link to="/writing">All {PIECE_INDEX.length} titled pieces <Arrow /></Link>
            <span>Some pieces are the source texts behind builds elsewhere in the archive.</span>
          </div>
        </div>
      </section>

      {/* 04 — community work */}
      <section className="section hb-shelf" id="community">
        <div className="wrap">
          <SectionHead
            no="04"
            label="Community Work"
            title={<>Infrastructure <em>for other people.</em></>}
            aside={<span className="mono">Club systems, field research and a public atlas — status shown as recorded.</span>}
          />
          <div className="hb-community">
            <div className="hb-community__body" data-reveal>
              <p className="lede">
                Systems Designer and Community Infrastructure Lead of the Experience Design Club at
                Amity University since 2025 — onboarding, elections, SOPs, documentation and
                archives built as records that outlast a term.
              </p>
              <p>
                Away from campus the same work runs at Kasar Devi: field research on the corridor’s
                artist economy, open water data a panchayat can plan with, and a single-file digital
                twin of the whole ridge.
              </p>
            </div>
            <div className="hb-facts mono" data-reveal>
              <span>Role — EDC Systems Designer &amp; Community Infrastructure Lead</span>
              <span>Since — 2025, start month still to be checked</span>
              <span>Fieldwork — OABC Kind Beings, 13–19 Jul 2026</span>
              <span>
                Open data —{" "}
                <a href="https://github.com/swappy-ops/kasar_commons" target="_blank" rel="noreferrer noopener">
                  kasar_commons ↗
                </a>
              </span>
            </div>
          </div>
          <ProjectLedger projects={community} className="hb-ledger" start={1} />
          <div className="section__end mono">
            <Link to="/timeline">Where this sits in the record <Arrow /></Link>
          </div>
        </div>
      </section>
    </>
  );
}
