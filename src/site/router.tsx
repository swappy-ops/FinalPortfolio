import {
  createContext,
  useCallback,
  useContext,
  useEffect,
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

/** Minimal history-API router — no external dependency, real URLs, real back button.
    `initialPath` lets the Shell hand the Biodata mode a route derived from the
    shared selection at mount (consume-on-mount; the Router owns it afterwards). */
export function Router({ children, initialPath }: { children: ReactNode; initialPath?: string }) {
  const [path, setPath] = useState(() => clean(initialPath ?? stripBase(window.location.pathname)));

  useEffect(() => {
    const onPop = () => {
      setPath(clean(stripBase(window.location.pathname)));
      window.scrollTo(0, 0);
    };
    window.addEventListener("popstate", onPop);
    /* Shell navigation (mode-pill taps, cross-mode chips/bridge) while
       Biodata stays mounted — e.g. tapping Biodata from a deep page —
       must sync the view to the URL, not just the address bar. */
    const offShell = onShellNavigate(onPop);
    return () => {
      window.removeEventListener("popstate", onPop);
      offShell();
    };
  }, []);

  const navigate = useCallback<Navigate>((to) => {
    const next = clean(to);
    if (next === clean(stripBase(window.location.pathname))) {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    window.history.pushState({}, "", withBase(next));
    setPath(next);
    window.scrollTo(0, 0);
  }, []);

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
  // "/biodata" is the Biodata home; "/portfolio" and "/" are legacy aliases.
  if (path === "/biodata" || path === "/" || path === "") return { name: "home" };
  const parts = path.split("/").filter(Boolean);
  if (parts[0] === "biodata" && !parts[1]) return { name: "home" };
  if (parts[0] === "portfolio") return { name: "home" };
  if (parts[0] === "work") return parts[1] ? { name: "project", param: parts[1] } : { name: "work" };
  if (parts[0] === "writing") return parts[1] ? { name: "piece", param: parts[1] } : { name: "writing" };
  if (["about", "timeline", "contact", "board", "sound"].includes(parts[0])) return { name: parts[0] };
  return { name: "notfound" };
}
