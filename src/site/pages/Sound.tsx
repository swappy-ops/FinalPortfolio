import { Link } from "../router";
import { Arrow, Eyebrow } from "../components";
import {
  FEATURED_TRACKS as TRACKS,
  SOUNDCLOUD_PROFILE_URL,
  SOUNDCLOUD_TRACKS,
  soundCloudEmbedUrl as embed,
} from "../soundcloud";

export default function Sound() {
  return (
    <>
      <section className="page-head wrap">
        <Eyebrow no="Sound">Swappy / SoundCloud</Eyebrow>
        <h1 data-reveal>Sound, <em>out loud.</em></h1>
        <div className="page-head__grid">
          <p>
            Released music, played straight from SoundCloud. Six real tracks — including the
            psytrance and spoken-word work <Link to="/work/psytrance">Fallacy of Belief in a System</Link>.
          </p>
          <div className="page-head__side mono">
            <span>Players load from SoundCloud</span>
            <span>Plays recorded 2026-12-13</span>
          </div>
        </div>
      </section>

      <section className="section section--sound">
        <div className="wrap">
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
          <div className="section__end mono">
            <a href={SOUNDCLOUD_PROFILE_URL} target="_blank" rel="noreferrer noopener">
              Full profile — {SOUNDCLOUD_TRACKS.length} tracks <Arrow />
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
