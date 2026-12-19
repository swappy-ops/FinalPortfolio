import { useEffect } from "react";
import { Link, matchRoute, Router, useNavigate, useRoute } from "./router";
import { Footer, Masthead } from "./components";
import { PROJECT_MAP } from "./data";
import { PIECE_INDEX } from "../data/pieceIndex";
import Home from "./pages/Home";
import Work from "./pages/Work";
import Project from "./pages/Project";
import About from "./pages/About";
import Timeline from "./pages/Timeline";
import Contact from "./pages/Contact";
import { Piece, WritingIndex } from "./pages/Writing";
import Sound from "./pages/Sound";

function titleFor(name: string, param?: string) {
  const project = param ? PROJECT_MAP.get(param) : null;
  if (project) return `${project.title} — Swapnil S. Karki`;
  if (name === "piece") {
    const piece = param ? PIECE_INDEX.find((p) => p.id === param) : null;
    if (piece) return `${piece.title} — Swapnil S. Karki`;
  }
  const map: Record<string, string> = {
    home: "Swapnil S. Karki — Design / Systems / Sound / Words",
    work: "Work — Swapnil S. Karki",
    about: "About — Swapnil S. Karki",
    timeline: "Timeline — Swapnil S. Karki",
    writing: "Writing — Swapnil S. Karki",
    sound: "Sound — Swapnil S. Karki",
    contact: "Contact — Swapnil S. Karki",
    board: "Board — Swapnil S. Karki",
    notfound: "Not found — Swapnil S. Karki",
  };
  return map[name] ?? map.notfound;
}

function RevealOnScroll({ path }: { path: string }) {
  useEffect(() => {
    const items = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]"));
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) {
      items.forEach((el) => el.classList.add("is-in"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add("is-in");
            io.unobserve(e.target);
          }
        }
      },
      { rootMargin: "0px 0px -6% 0px", threshold: 0.06 },
    );
    items.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [path]);
  return null;
}

function Views() {
  const path = useRoute();
  const navigate = useNavigate();
  const { name, param } = matchRoute(path);

  useEffect(() => {
    document.title = titleFor(name, param);
  }, [name, param]);

  /* Escape climbs back out of the page: first to the top of the current
     page, then to the default page (the home view). */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || e.defaultPrevented) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable)) return;
      if (window.scrollY > 8) {
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }
      if (name !== "home") navigate("/portfolio");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [name, navigate]);

  if (name === "board") {
    return (
      <>
        <Masthead />
        <RevealOnScroll path={path} />
        <main id="main" className="board-frame">
          <iframe src={`${import.meta.env.BASE_URL}archive.html`} title="Explorable board archive" />
          <Link to="/portfolio" className="board-frame__back mono">← Back to the site</Link>
        </main>
      </>
    );
  }

  let view;
  switch (name) {
    case "work": view = <Work />; break;
    case "project": view = <Project slug={param ?? ""} />; break;
    case "about": view = <About />; break;
    case "timeline": view = <Timeline />; break;
    case "contact": view = <Contact />; break;
    case "writing": view = <WritingIndex />; break;
    case "piece": view = <Piece id={param ?? ""} />; break;
    case "sound": view = <Sound />; break;
    default:
      view = name === "notfound" ? (
        <section className="page-head wrap notfound">
          <p className="eyebrow">404 / not in the archive</p>
          <h1>Nothing <em>here.</em></h1>
          <p>That page isn’t part of this archive. Nothing has been invented to fill the gap.</p>
          <Link to="/portfolio" className="textlink">Home <LinkArrow /></Link>
        </section>
      ) : <Home />;
  }

  return (
    <>
      <a href="#main" className="skip mono">Skip to content</a>
      <Masthead />
      <RevealOnScroll path={path} />
      <main id="main">{view}</main>
      <Footer />
    </>
  );
}

function LinkArrow() {
  return <span aria-hidden="true">→</span>;
}

export default function SiteApp({ initialPath }: { initialPath?: string }) {
  return (
    <Router initialPath={initialPath}>
      <Views />
    </Router>
  );
}
