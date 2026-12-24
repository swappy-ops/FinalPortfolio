import { useEffect, useState, type ReactNode } from "react";
import { Link, useRoute } from "./router";
import { PIECE_INDEX } from "../data/pieceIndex";
import type { Project } from "./data";
import {
  SOUNDCLOUD_PROFILE_URL,
  SOUNDCLOUD_TRACKS,
  formatTrackDuration,
  soundCloudEmbedUrl,
  soundCloudProfileEmbedUrl,
} from "./soundcloud";

type Piece = { id: string; date: string; title: string; text: string };

/* ── chrome ────────────────────────────────────────────────────────────── */

const NAV = [
  { to: "/about", label: "About" },
  { to: "/work", label: "Work" },
  { to: "/timeline", label: "Timeline" },
  { to: "/sound", label: "Hobbies" },
  { to: "/writing", label: "Writing" },
  { to: "/contact", label: "Contact" },
];

export function Masthead() {
  const path = useRoute();
  return (
    <header className="masthead">
      <div className="masthead__inner wrap">
        <Link to="/portfolio" className="brand" aria-label="Swapnil S. Karki — home">
          <span className="brand__name">Swapnil S. Karki</span>
          <span className="brand__slash">/</span>
          <span className="brand__role">Independent practice</span>
        </Link>
        <nav className="nav" aria-label="Primary">
          {NAV.map((item) => {
            const current = path === item.to || (item.to === "/work" && path.startsWith("/work/"));
            return (
              <Link key={item.to} to={item.to} className="nav__link" aria-current={current ? "page" : undefined}>
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="masthead__meta" aria-hidden="true">
          NOIDA, IN <span className="dot" /> 2026
        </div>
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="footer">
      <div className="wrap">
        <div className="footer__top">
          <div>
            <div className="eyebrow">Index / end of the archive</div>
            <p className="footer__wordmark">
              Swapnil <i>S.</i> Karki
            </p>
            <p className="footer__line">Design <i>/</i> systems <i>/</i> sound <i>/</i> words</p>
          </div>
          <div className="footer__links">
            <Link to="/work" className="footer__board">Read the work <Arrow /></Link>
            <Link to="/contact" className="footer__board">Start a brief <Arrow /></Link>
          </div>
        </div>
        <div className="footer__bottom mono">
          <span>Swapnil S. Karki — independent practice</span>
          <span>Noida, Uttar Pradesh, India</span>
          <span>Source archive, 2026. Nothing invented.</span>
          <a href="#main" className="footer__top-link">Back to top ↑</a>
        </div>
      </div>
    </footer>
  );
}

export function Arrow() {
  return (
    <svg className="arrow" viewBox="0 0 16 16" aria-hidden="true">
      <path d="M2 8h11M9 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  );
}

/* ── Biodata primitives ──────────────────────────────────────────────── */

export function Eyebrow({ children, no }: { children: ReactNode; no?: string }) {
  return (
    <div className="eyebrow">
      {no && <span className="eyebrow__no">{no}</span>}
      <span>{children}</span>
    </div>
  );
}

export function SectionHead({
  no,
  label,
  title,
  aside,
}: {
  no: string;
  label: string;
  title: ReactNode;
  aside?: ReactNode;
}) {
  return (
    <div className="section-head">
      <div className="section-head__meta">
        <Eyebrow no={no}>{label}</Eyebrow>
      </div>
      <h2 className="section-head__title">{title}</h2>
      {aside && <div className="section-head__aside">{aside}</div>}
    </div>
  );
}

export function Meta({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="meta-item">
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}

export function StatusChip({ text }: { text?: string }) {
  if (!text || !/PROPOSAL/.test(text)) return null;
  return <span className="status-chip mono" data-badge={text}>{text}</span>;
}


/* ── figure: a real screenshot of the working thing ───────────────────────
   Every project with a runnable or public build shows a captured screenshot
   (public/shots/<id>.jpg, scripts/capture-shots.py) — the live demo, the
   single-file build, the SoundCloud release, the repository page, or PDF
   page 1 — labelled as exactly what it is in the caption. Projects with no
   public build to capture fall back to a plain typographic plate: number,
   title, status. No generated diagrams. */
export function Plate({
  project,
  className = "",
  liveHref,
  no,
}: {
  project: Project;
  className?: string;
  liveHref?: string;
  /* Figure number to print when a shelf renumbers rows by position. */
  no?: string;
}) {
  const figNo = no ?? project.no;
  return (
    <figure className={`plate ${project.shot ? "plate--shot" : "plate--text"} ${className}`} data-reveal>
      {project.shot ? (
        <div className="plate__canvas plate__canvas--shot">
          <img
            src={project.shot}
            alt={`${project.title} — ${project.shotLabel ?? "screenshot"}`}
            width="1280"
            height="800"
            loading="lazy"
            decoding="async"
          />
          {liveHref && (
            <a
              className="plate__live mono"
              href={liveHref}
              target="_blank"
              rel="noreferrer noopener"
            >
              Open live ↗
            </a>
          )}
        </div>
      ) : (
        <div className="plate__canvas plate__canvas--text" aria-hidden="true">
          <span className="plate__bignum">{figNo}</span>
          <span className="plate__textbadge mono">{project.badge ?? project.category}</span>
          <span className="plate__texttitle">{project.title}</span>
        </div>
      )}
      <figcaption className="plate__caption mono">
        <span>Fig. {figNo}</span>
        <span>{project.shot ? project.shotLabel : "No public build in the archive"}</span>
        <span>{project.year}</span>
      </figcaption>
    </figure>
  );
}


/* 3-4 real screens of one working build, in a row — the flow, not a
   sedentary screenshot. Every frame is a captured view of the page itself;
   clicking any frame opens the live demo when there is one. */
export function ShotFlow({ project }: { project: Project }) {
  if (!project.flow?.length) return null;
  return (
    <div className="shot-flow" data-reveal>
      <div className="shot-flow__label">
        {project.flowLabel
          ? `The record in sequence — ${project.flow.length} captured screens of ${project.flowLabel}`
          : `The build in sequence — ${project.flow.length} captured screens of ${project.shotLabel ?? "the working build"}`}
      </div>
      <ol className="shot-flow__row">
        {project.flow.map((frame, i) => (
          <li className="shot-flow__frame" key={frame.src}>
            <figure>
              {project.live ? (
                <a href={project.live.url} target="_blank" rel="noreferrer noopener" aria-label={`Open the live demo at screen ${i + 1}`}>
                  <img className="shot-flow__img" src={frame.src} alt={`${project.title} — ${frame.label}`} loading="lazy" decoding="async" />
                </a>
              ) : (
                <img className="shot-flow__img" src={frame.src} alt={`${project.title} — ${frame.label}`} loading="lazy" decoding="async" />
              )}
              <figcaption className="shot-flow__caption">
                <span>Fig. {project.no}.{i + 1}</span>
                <span>{frame.label}</span>
              </figcaption>
            </figure>
          </li>
        ))}
      </ol>
    </div>
  );
}


/* A compact archive ledger for category shelves. It keeps the title,
   description, period and status of every project while keeping generated
   plates subordinate to the text. Projects with a real screenshot carry it
   as a row thumbnail, so a preview is never a blank column. */
export function ProjectLedger({
  projects,
  className = "",
  start,
}: {
  projects: Project[];
  className?: string;
  /* Set when the shelf renumbers by position (a curated subset whose
     archive numbers skip); otherwise the canonical project number shows. */
  start?: number;
}) {
  return (
    <ol className={`project-ledger ${className}`.trim()}>
      {projects.map((project, i) => (
        <li key={project.id} data-reveal>
          <Link
            to={`/work/${project.slug}`}
            className={`project-ledger__row${project.shot ? " project-ledger__row--thumb" : ""}`}
          >
            <span className="project-ledger__no mono">
              {start == null ? project.no : String(start + i).padStart(2, "0")}
            </span>
            {project.shot && (
              <span className="project-ledger__thumb" aria-hidden="true">
                <img src={project.shot} alt="" loading="lazy" decoding="async" />
              </span>
            )}
            <span className="project-ledger__body">
              <span className="project-ledger__title">{project.title}</span>
              <span className="project-ledger__desc">{project.description}</span>
            </span>
            <span className="project-ledger__meta mono">{project.year}</span>
            <span className="project-ledger__status"><StatusChip text={project.badge} /></span>
            <Arrow />
          </Link>
        </li>
      ))}
    </ol>
  );
}

/* A real SoundCloud player for work that was released as a track. */
export function SoundCloudEmbed({ url, title }: { url: string; title: string }) {
  return (
    <figure className="sc-embed" data-reveal>
      <div className="sc-embed__head mono">
        <span>Listen / SoundCloud</span>
        <span>Released as Swappy</span>
      </div>
      <iframe
        title={`Play ${title} on SoundCloud`}
        src={soundCloudEmbedUrl(url)}
        height="166"
        width="100%"
        allow="autoplay"
        loading="lazy"
      />
      <figcaption className="mono">{title} — real player from the release.</figcaption>
    </figure>
  );
}

/* The music-production case page's releases: one profile player (every
   track on the profile playable from it, tracklist included) over a
   complete index of the profile's entries. */
export function MusicProdReleases() {
  return (
    <section className="sc-releases" aria-labelledby="sc-releases-head" data-reveal>
      <div className="sc-releases__head mono">
        <span id="sc-releases-head">Released as Swappy / SoundCloud</span>
        <span>{SOUNDCLOUD_TRACKS.length} tracks · plays recorded 2026-12-13</span>
      </div>
      <div className="sc-releases__player">
        <iframe
          title="Play Swappy on SoundCloud"
          src={soundCloudProfileEmbedUrl()}
          height="450"
          width="100%"
          allow="autoplay"
          loading="lazy"
        />
      </div>
      <ol className="sc-index">
        {SOUNDCLOUD_TRACKS.map((track, i) => (
          <li className="sc-index__row" key={track.url}>
            <span className="sc-index__no mono">{String(i + 1).padStart(2, "0")}</span>
            <a className="sc-index__title" href={track.url} target="_blank" rel="noreferrer noopener">
              {track.title}
            </a>
            <span className="sc-index__meta mono">
              {track.date} · {track.plays} plays · {formatTrackDuration(track.durationMs)}
            </span>
            <span className="sc-index__go mono" aria-hidden="true">↗</span>
          </li>
        ))}
      </ol>
      <p className="sc-releases__foot mono">
        <a href={SOUNDCLOUD_PROFILE_URL} target="_blank" rel="noreferrer noopener">
          Full profile — {SOUNDCLOUD_TRACKS.length} tracks on SoundCloud ↗
        </a>
      </p>
    </section>
  );
}

/* ── source texts behind a build ─────────────────────────────────────────
   Where a build grew from Daybook pieces, the actual texts open on its
   case study in full — not behind a further click. */
export function SourceTexts({ project }: { project: Project }) {
  const ids = project.related
    .filter((r) => r.href.startsWith("/writing/"))
    .map((r) => r.href.slice("/writing/".length));
  const [texts, setTexts] = useState<Record<string, string>>({});
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!ids.length) return;
    setTexts({});
    setReady(false);
    let alive = true;
    import("../data/pieces")
      .then(({ PIECES }) => {
        if (!alive) return;
        const found: Record<string, string> = {};
        for (const piece of PIECES as Piece[]) if (ids.includes(piece.id)) found[piece.id] = piece.text;
        setTexts(found);
        setReady(true);
      })
      .catch(() => alive && setReady(true));
    return () => { alive = false; };
  }, [project.id]);

  if (!ids.length) return null;
  return (
    <section className="source-texts" aria-labelledby="source-texts-head">
      <div className="source-texts__head mono" id="source-texts-head">
        Source texts <span>{String(ids.length).padStart(2, "0")} Daybook pieces behind this build</span>
      </div>
      <p className="source-texts__intro">Reproduced from the archive, not rewritten for this case study.</p>
      <div className="source-texts__grid">
        {ids.slice(0, 3).map((id) => {
          const meta = PIECE_INDEX.find((p) => p.id === id);
          return (
            <article className="source-text" key={id}>
              <div className="source-text__top mono">
                <span>{meta?.date ?? "n.d."}</span>
                <Link to={`/writing/${id}`}>Own page ↗</Link>
              </div>
              <h3>{meta?.title ?? id}</h3>
              {!ready ? (
                <p className="mono source-text__loading">Loading the recorded text…</p>
              ) : texts[id] ? (
                <div className="source-text__body">{texts[id]}</div>
              ) : (
                <p className="mono source-text__loading">Full text not available in the archive.</p>
              )}
            </article>
          );
        })}
      </div>
      <Link to="/writing" className="source-texts__all mono">All {PIECE_INDEX.length} titled pieces <Arrow /></Link>
    </section>
  );
}

export function Paragraphs({ items }: { items: string[] }) {
  return (
    <div className="prose">
      {items.map((p, i) => (
        <p key={i}>{p}</p>
      ))}
    </div>
  );
}

/* ── process board — the thinking, not just the outcome ──────────────────
   The arc a visitor actually scans (Niharika's note, 20 Dec): the problem
   as a sentence, how it was discovered, what was tried before the build,
   what the build is made of, the screens it produced, and its state. Each
   frame is tagged RECORDED when the archive holds it and NOT IN THE ARCHIVE
   when it doesn't — gaps are shown honestly, never filled with invention. */

const PROBLEM_RE =
  /problem|recurring|needed|no central|fragmented|scattered|manual|hard to|difficult|repeated|issue|because|so that|in order to/i;

export function ProcessBoard({ project }: { project: Project }) {
  // A missing keyword match is not a missing process: fall back to the
  // first recorded paragraph rather than showing an empty frame.
  const problem =
    project.problem ??
    project.paragraphs.find((t) => PROBLEM_RE.test(t)) ??
    project.paragraphs[0];
  const decisions = project.facts;
  const builds = project.links;
  const anyRecorded = Boolean(problem || project.research || project.ideas || decisions.length || builds.length);

  const frames: { label: string; ok: boolean; node: ReactNode; lockedText?: string }[] = [
    {
      label: "Problem",
      ok: Boolean(problem),
      node: <p className="proc__text">{problem}</p>,
    },
    {
      label: "Discovery",
      ok: Boolean(project.research),
      node: <p className="proc__text">{project.research}</p>,
    },
    {
      label: "Ideas & iterations",
      ok: Boolean(project.ideas),
      node: <p className="proc__text">{project.ideas}</p>,
    },
    ...(project.locked
      ? [
          {
            label: "Evidence in hand",
            ok: false,
            node: null,
            lockedText: project.locked,
          },
        ]
      : []),
    {
      label: "The build",
      ok: decisions.length > 0,
      node: (
        <dl className="facts">
          {decisions.map((f) => (
            <div className="fact" key={f.label}>
              <dt>{f.label}</dt>
              <dd>{f.value}</dd>
            </div>
          ))}
        </dl>
      ),
    },
    {
      label: "Builds",
      ok: builds.length > 0,
      node: (
        <div className="linklist">
          {builds.map((l) => (
            <a key={l.url} href={l.url} target="_blank" rel="noreferrer noopener">
              <span>{l.label}</span>
              <span className="mono" aria-hidden="true">↗</span>
            </a>
          ))}
        </div>
      ),
    },
    {
      label: "Screens",
      ok: Boolean(project.flow?.length || project.shot),
      node: project.flow?.length ? (
        <p className="proc__text">
          {project.flow.length} captured screens of the working build are shown above, in sequence.
        </p>
      ) : (
        <p className="proc__text">The screenshot above — Fig. {project.no} — is what the build looks like running.</p>
      ),
    },
    {
      label: "State",
      ok: Boolean(project.badge || project.status),
      node: (
        <p className="proc__text">
          <StatusChip text={project.badge} /> <span className="mono proc__state">{project.year}</span>
        </p>
      ),
    },
  ];

  return (
    <div className="proc" data-reveal>
      <div className="proc__head mono">
        <span>Process — how the thinking ran</span>
        <span className="proc__headnote">problem → discovery → ideas → build → screens</span>
      </div>
      <div className="proc__grid">
        {frames.map((f, i) => (
          <div key={f.label} className={`proc__frame${f.lockedText ? " proc__frame--locked" : f.ok ? "" : " proc__frame--empty"}`}>
            <div className="proc__framehead mono">
              <b>
                {String(i + 1).padStart(2, "0")} / {f.label}
              </b>
              <span
                className={`proc__tag${f.lockedText ? " proc__tag--locked" : f.ok ? "" : " proc__tag--missing"}`}
              >
                {f.lockedText ? "DATA LOCKED" : f.ok ? "RECORDED" : "NOT IN THE ARCHIVE"}
              </span>
            </div>
            {f.lockedText ? (
              <p className="proc__locked">
                <span aria-hidden="true">🔒</span> {f.lockedText}
              </p>
            ) : f.ok ? (
              f.node
            ) : (
              <p className="proc__empty">Not documented in the source archive — nothing invented to fill the gap.</p>
            )}
          </div>
        ))}
      </div>
      <div className="proc__missing">
        <span className="mono">EVIDENCE WANTED</span>
        <p>
          Research notes, sketches, user flows, interface comparisons and iteration records from
          this period are {anyRecorded ? "partly " : ""}not part of the archive yet. Adding them
          would show the process itself — this page only shows what was recorded.
        </p>
      </div>
    </div>
  );
}
