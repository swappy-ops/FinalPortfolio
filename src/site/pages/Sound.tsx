import { Link } from "../router";
import { Arrow, Eyebrow } from "../components";

/* Real releases on the SoundCloud profile the user supplied.
   Titles, permalinks and play counts were read from that profile on
   2026-12-13; nothing here is a placeholder or a invented track. */
const TRACKS = [
  {
    title: "Fallacy of Belief in a System",
    url: "https://soundcloud.com/swapnil-karki/fallacy-of-belief-in-a-system",
    plays: "52",
    note: "Dark psytrance at 135 BPM with three-voice spoken-word narration — also the psytrance case study.",
  },
  {
    title: "nice",
    url: "https://soundcloud.com/swapnil-karki/nice",
    plays: "25",
    note: "Recent release on the Swappy profile.",
  },
  {
    title: "yaad hai mujhe",
    url: "https://soundcloud.com/swapnil-karki/yaad-hai-mujhe",
    plays: "9",
    note: "Recent release on the Swappy profile.",
  },
  {
    title: "homage",
    url: "https://soundcloud.com/swapnil-karki/homage",
    plays: "8",
    note: "Recent release on the Swappy profile.",
  },
  {
    title: "father and Son",
    url: "https://soundcloud.com/swapnil-karki/father-and-son",
    plays: "7",
    note: "Recent release on the Swappy profile.",
  },
  {
    title: "baarish",
    url: "https://soundcloud.com/swapnil-karki/baarish",
    plays: "5",
    note: "Recent release on the Swappy profile.",
  },
];

function embed(url: string) {
  const params = new URLSearchParams({
    url,
    color: "#e4572e",
    auto_play: "false",
    hide_related: "false",
    show_comments: "false",
    show_user: "true",
    show_reposts: "false",
    show_teaser: "false",
  });
  return `https://w.soundcloud.com/player/?${params.toString()}`;
}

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
            <a href="https://soundcloud.com/swapnil-karki" target="_blank" rel="noreferrer noopener">
              Full profile — 44 tracks <Arrow />
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
