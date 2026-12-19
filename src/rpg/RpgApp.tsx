/* RPG shell — menu-bar navigation, keyboard support, screen routing.
   Owns "/rpg/*" (the character sheet lives at "/rpg"). "/" is the
   Universe home; "/biodata" is the Biodata portfolio. */

import { useCallback, useEffect, useMemo, useState } from "react";
import { ALL_ITEMS, CATEGORY_LABEL, CHARACTER, ITEM_MAP, itemsByCategory, PIECE_COUNT } from "./rpg-data";
import { CharacterScreen, EquipmentScreen } from "./screens-char";
import {
  InventoryScreen,
  JournalScreen,
  QuestsScreen,
  SettingsScreen,
  SkillsScreen,
  type RpgSettings,
} from "./screens-content";
import type { Inspect } from "./screens-char";
import { Icon } from "./ui";
import { entityIdForRpgItem } from "../model/registry";
import { onShellNavigate, setSelection, stripBase, withBase } from "../model/store";

/* Public screen order. The Journal remains a resolvable source-backed route,
   but it is not part of the primary tab bar. */
const SCREENS = [
  { key: "character", label: "CHARACTER", route: "/rpg", note: "the character sheet" },
  { key: "inventory", label: "INVENTORY", route: "/rpg/inventory", note: "projects · experiences · abilities · equipment" },
  { key: "skills", label: "SKILLS", route: "/rpg/skills", note: "the skill tree" },
  { key: "equipment", label: "EQUIPMENT", route: "/rpg/equipment", note: "the recorded loadout" },
  { key: "quests", label: "QUEST LOG", route: "/rpg/quests", note: "education · roles · practice" },
  { key: "settings", label: "SETTINGS", route: "/rpg/settings", note: "interface options" },
] as const;

const HIDDEN_SCREEN = {
  key: "journal",
  label: "JOURNAL",
  route: "/rpg/journal",
  note: `the Daybook, ${PIECE_COUNT} pieces`,
} as const;

const ALL_SCREENS = [...SCREENS, HIDDEN_SCREEN] as const;

type PublicScreenKey = (typeof SCREENS)[number]["key"];
type ScreenKey = PublicScreenKey | (typeof HIDDEN_SCREEN)["key"];

function routeToScreen(pathname: string): ScreenKey {
  const p = stripBase(pathname).replace(/\/+$/, "") || "/";
  const hit = ALL_SCREENS.find((s) => s.route === p);
  if (hit) return hit.key;
  if (p.startsWith("/rpg/")) {
    const rest = p.slice(5).split("/")[0];
    const hit2 = ALL_SCREENS.find((s) => s.key === rest);
    if (hit2) return hit2.key;
  }
  return "character";
}

const SETTINGS_KEY = "rpg-interface-settings";

function loadSettings(): RpgSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (raw) return { scanlines: true, motion: true, ...JSON.parse(raw) };
  } catch {
    /* private mode — defaults are fine */
  }
  return { scanlines: true, motion: true };
}

export default function RpgApp({ initialInspect }: { initialInspect?: string | null }) {
  /* consume-on-mount: the shared selection opens the matching item,
     Daybook pieces land on the journal screen */
  const [screen, setScreen] = useState<ScreenKey>(() =>
    initialInspect?.startsWith("p-") ? "journal" : routeToScreen(window.location.pathname),
  );
  const [inspect, setInspect] = useState<Inspect>(() =>
    initialInspect && !initialInspect.startsWith("p-") && ITEM_MAP.has(initialInspect)
      ? { kind: "item", id: initialInspect }
      : null,
  );
  const [settings, setSettingsState] = useState<RpgSettings>(loadSettings);

  /* report RPG inspections up to the shared store (selection sync) */
  useEffect(() => {
    if (!inspect || inspect.kind !== "item") return;
    const eid = entityIdForRpgItem(inspect.id);
    if (eid) setSelection(eid);
  }, [inspect]);

  const setSettings = useCallback((s: RpgSettings) => {
    setSettingsState(s);
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(s));
    } catch {
      /* ignore */
    }
  }, []);

  const navigate = useCallback((key: PublicScreenKey) => {
    const target = SCREENS.find((s) => s.key === key)!;
    setScreen(key);
    setInspect(null);
    const url = target.route;
    if (withBase(url) !== window.location.pathname) window.history.pushState({}, "", withBase(url));
    window.scrollTo({ top: 0 });
  }, []);

  /* back/forward */
  useEffect(() => {
    const onPop = () => {
      setScreen(routeToScreen(window.location.pathname));
      setInspect(null);
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  /* Shell navigation (mode-pill taps, cross-mode chips/bridge) while this
     app stays mounted — e.g. tapping RPG from /rpg/inventory — must sync the
     screen to the URL, not just the address bar. */
  useEffect(
    () =>
      onShellNavigate(() => {
        setScreen(routeToScreen(window.location.pathname));
        setInspect(null);
      }),
    [],
  );

  /* global keyboard: Esc closes inspection · 1–6 switch public screens */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      const typing =
        t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "SELECT" || t.isContentEditable);
      if (e.key === "Escape") {
        if (typing) (t as HTMLElement).blur();
        else if (inspect) setInspect(null);
        else navigate("character");
        return;
      }
      if (typing) return;
      const n = Number(e.key);
      if (n >= 1 && n <= SCREENS.length && !e.metaKey && !e.ctrlKey && !e.altKey) {
        navigate(SCREENS[n - 1].key);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [navigate, inspect]);

  /* document title per screen */
  useEffect(() => {
    const s = ALL_SCREENS.find((x) => x.key === screen)!;
    document.title = `${CHARACTER.name} — ${s.label} · RPG Portfolio`;
  }, [screen]);

  const counts = useMemo(
    () => Object.fromEntries((Object.keys(CATEGORY_LABEL) as (keyof typeof CATEGORY_LABEL)[]).map((c) => [c, itemsByCategory(c).length])),
    [],
  );
  const current = ALL_SCREENS.find((s) => s.key === screen)!;

  return (
    <div
      className={`rpg${settings.scanlines ? " rpg--scanlines" : ""}${settings.motion ? "" : " rpg--reduced"}`}
    >
      {/* ── top menu bar ── */}
      <header className="rpg-top">
        <div className="rpg-top__row">
          <div className="rpg-brand">
            <span className="rpg-brand__crest">
              <Icon name="star" title="crest" />
            </span>
            <span className="r-brand__textwrap" style={{ minWidth: 0 }}>
              <span className="rpg-brand__text">{CHARACTER.name}</span>
              <br />
              <span className="rpg-brand__sub">{CHARACTER.cls}</span>
            </span>
          </div>

          <nav className="rpg-tabs" role="tablist" aria-label="RPG menu screens">
            {SCREENS.map((s) => (
              <button
                key={s.key}
                role="tab"
                className="rpg-tab"
                aria-selected={screen === s.key}
                tabIndex={screen === s.key ? 0 : -1}
                onClick={() => navigate(s.key)}
                onKeyDown={(e) => {
                  if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
                    e.preventDefault();
                    const dir = e.key === "ArrowRight" ? 1 : -1;
                    const next = SCREENS[(SCREENS.indexOf(s) + dir + SCREENS.length) % SCREENS.length];
                    navigate(next.key);
                    // move focus to the newly selected tab
                    requestAnimationFrame(() => {
                      document.querySelector<HTMLButtonElement>(`.rpg-tab[aria-selected="true"]`)?.focus();
                    });
                  }
                }}
                title={s.note}
              >
                {s.label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      {/* ── screen header ── */}
      <div className="r-screenhead">
        <h1>{current.label}</h1>
        <span className="r-screenhead__note">{current.note}</span>
        {screen === "inventory" && (
          <span className="r-screenhead__note">
            · {ALL_ITEMS.length} items across 4 categories ({counts.projects} projects · {counts.experiences} experiences ·{" "}
            {counts.abilities} abilities · {counts.equipment} equipment · {counts.artefacts} artefacts grouped under projects)
          </span>
        )}
      </div>

      {/* ── screens ── */}
      <main style={{ flex: 1 }}>
        {screen === "character" && <CharacterScreen inspect={inspect} setInspect={setInspect} />}
        {screen === "inventory" && <InventoryScreen inspect={inspect} setInspect={setInspect} />}
        {screen === "equipment" && <EquipmentScreen inspect={inspect} setInspect={setInspect} />}
        {screen === "skills" && <SkillsScreen inspect={inspect} setInspect={setInspect} />}
        {screen === "quests" && <QuestsScreen inspect={inspect} setInspect={setInspect} />}
        {screen === "journal" && <JournalScreen inspect={inspect} setInspect={setInspect} />}
        {screen === "settings" && <SettingsScreen settings={settings} setSettings={setSettings} />}
      </main>

      {/* ── status bar ── */}
      <footer className="r-status">
        <span>
          <span className="r-status__key">1–6</span> screens
        </span>
        <span>
          <span className="r-status__key">↑↓←→</span> move
        </span>
        <span>
          <span className="r-status__key">ENTER</span> inspect
        </span>
        <span>
          <span className="r-status__key">ESC</span> close
        </span>
        <span className="r-status__spacer">
          {ITEM_MAP.size} recorded items · classifications reuse the archive's own status vocabulary
        </span>
      </footer>
    </div>
  );
}
