import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type AnchorHTMLAttributes,
  type MouseEvent,
  type ReactNode,
} from "react";
import { onShellNavigate, stripBase, withBase } from "../model/store";

type Navigate = (to: string) => void;

const NavContext = createContext<Navigate>(() => undefined);
const RouteContext = createContext<string>("/");

export function useNavigate(): Navigate {
  return useContext(NavContext);
}

export function useRoute(): string {
  return useContext(RouteContext);
}

const clean = (p: string) => p.replace(/\/+$/, "") || "/";

/* ── scroll memory ────────────────────────────────────────────────────────
   Back/Forward must land where the reader left off. Positions live in a
   module map (the live session) mirrored into sessionStorage (survives a
   reload). A scroll listener keeps them current, so a popstate never has to
   read a position the browser may already have moved. */
const SCROLL_KEY = "biodata:scroll";
const positions = new Map<string, number>();

function loadPositions(): void {
  if (positions.size) return;
  try {
    const raw = sessionStorage.getItem(SCROLL_KEY);
    const parsed = raw ? (JSON.parse(raw) as Record<string, unknown>) : null;
    if (parsed && typeof parsed === "object") {
      for (const [key, value] of Object.entries(parsed)) {
        if (typeof value === "number" && Number.isFinite(value)) positions.set(key, value);
      }
    }
  } catch {
    /* storage unavailable (private mode) — the in-memory map still works */
  }
}

function persistPositions(): void {
  try {
    sessionStorage.setItem(SCROLL_KEY, JSON.stringify(Object.fromEntries(positions)));
  } catch {
    /* ignore */
  }
}

/** Instant jump: `html { scroll-behavior: smooth }` would animate a restore. */
function jumpTo(y: number): void {
  const root = document.documentElement;
  const prev = root.style.scrollBehavior;
  root.style.scrollBehavior = "auto";
  window.scrollTo(0, y);
  root.style.scrollBehavior = prev;
}

/** Minimal history-API router — no external dependency, real URLs, real back button.
    `initialPath` lets the Shell hand the Biodata mode a route derived from the
    shared selection at mount (consume-on-mount; the Router owns it afterwards). */
export function Router({ children, initialPath }: { children: ReactNode; initialPath?: string }) {
  const [path, setPath] = useState(() => clean(initialPath ?? stripBase(window.location.pathname)));
  /* The ref is the synchronous source of truth: the scroll listener and the
     popstate handler must agree on the current path before React re-renders. */
  const pathRef = useRef(path);
  const setRoute = useCallback((next: string) => {
    pathRef.current = next;
    setPath(next);
  }, []);

  useEffect(() => {
    loadPositions();
    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        positions.set(pathRef.current, Math.round(window.scrollY));
      });
    };
    const onHide = () => persistPositions();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pagehide", onHide);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pagehide", onHide);
      if (raf) cancelAnimationFrame(raf);
      persistPositions();
    };
  }, []);

  useEffect(() => {
    /* Back/Forward: restore the position this path was left at. */
    const onPop = () => {
      const next = clean(stripBase(window.location.pathname));
      if (next === pathRef.current) return;
      setRoute(next);
      persistPositions();
      const y = positions.get(next);
      if (y === undefined) {
        window.scrollTo(0, 0);
        return;
      }
      /* after the route has rendered (two frames: layout, then paint) */
      requestAnimationFrame(() => requestAnimationFrame(() => jumpTo(y)));
    };
    window.addEventListener("popstate", onPop);
    /* Shell navigation (mode-pill taps, cross-mode chips/bridge) while
       Biodata stays mounted — e.g. tapping Biodata from a deep page —
       must sync the view to the URL, not just the address bar. That is a
       fresh navigation, so it starts at the top. */
    const offShell = onShellNavigate(() => {
      const next = clean(stripBase(window.location.pathname));
      if (next === pathRef.current) return;
      setRoute(next);
      persistPositions();
      window.scrollTo(0, 0);
    });
    return () => {
      window.removeEventListener("popstate", onPop);
      offShell();
    };
  }, [setRoute]);

  const navigate = useCallback<Navigate>((to) => {
    const next = clean(to);
    if (next === clean(stripBase(window.location.pathname))) {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    positions.set(pathRef.current, Math.round(window.scrollY));
    window.history.pushState({}, "", withBase(next));
    setRoute(next);
    persistPositions();
    window.scrollTo(0, 0);
  }, [setRoute]);

  return (
    <NavContext.Provider value={navigate}>
      <RouteContext.Provider value={path}>{children}</RouteContext.Provider>
    </NavContext.Provider>
  );
}

interface LinkProps extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> {
  to: string;
  children: ReactNode;
}

export function Link({ to, children, onClick, ...rest }: LinkProps) {
  const navigate = useNavigate();
  const handle = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (
      e.defaultPrevented ||
      e.button !== 0 ||
      e.metaKey ||
      e.ctrlKey ||
      e.shiftKey ||
      e.altKey ||
      rest.target === "_blank"
    )
      return;
    e.preventDefault();
    navigate(to);
  };
  return (
    /* href carries the deployment base: without it, copy-link / cmd-click /
       open-in-new-tab on GitHub Pages resolved to the domain root (404). */
    <a href={withBase(to)} onClick={handle} {...rest}>
      {children}
    </a>
  );
}

export function matchRoute(path: string): { name: string; param?: string } {
  // "/portfolio" is the editorial front page; "/biodata" is its legacy
  // alias and "/" is reachable only as a fallback (Universe owns the URL "/").
  if (path === "/biodata" || path === "/" || path === "") return { name: "home" };
  const parts = path.split("/").filter(Boolean);
  if (parts[0] === "biodata" && !parts[1]) return { name: "home" };
  if (parts[0] === "portfolio") return { name: "home" };
  if (parts[0] === "work") return parts[1] ? { name: "project", param: parts[1] } : { name: "work" };
  if (parts[0] === "writing") return parts[1] ? { name: "piece", param: parts[1] } : { name: "writing" };
  if (["about", "timeline", "contact", "board", "sound"].includes(parts[0])) return { name: parts[0] };
  return { name: "notfound" };
}
