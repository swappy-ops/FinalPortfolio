/* RPG screens — INVENTORY · SKILLS · QUEST LOG · JOURNAL · SETTINGS */

import { useMemo, useState } from "react";
import {
  CATEGORY_LABEL,
  ITEM_MAP,
  JOURNAL_ENTRIES,
  JOURNAL_RANGE,
  ORPHAN_ARTEFACTS,
  PROJECT_CLUSTERS,
  QUESTS,
  SKILL_EDGES,
  SKILL_NODES,
  artefactsForProject,
  itemsByCategory,
  type InvCategory,
  type InvItem,
  type Tier,
} from "./rpg-data";
import { Chip, Icon, ItemInspector, Panel, QuestInspector, SkillInspector } from "./ui";
import type { ScreenProps } from "./screens-char";
import { withBase } from "../model/store";

const TIER_ORDER: Record<Tier, number> = { featured: 0, rich: 1, standard: 2, minor: 3 };

/* arrow-key roving focus across a slot grid (geometry-aware) */
function gridArrowNav(e: React.KeyboardEvent) {
  if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)) return;
  const grid = e.currentTarget as HTMLElement;
  const slots = Array.from(grid.querySelectorAll<HTMLElement>(".r-slot"));
  if (!slots.length) return;
  const active = document.activeElement;
  const idx = active ? slots.indexOf(active as HTMLElement) : -1;
  if (idx === -1) {
    slots[0].focus();
    e.preventDefault();
    return;
  }
  const top0 = slots[0].offsetTop;
  let cols = 1;
  while (cols < slots.length && slots[cols].offsetTop === top0) cols++;
  let next = idx;
  if (e.key === "ArrowRight") next = Math.min(slots.length - 1, idx + 1);
  if (e.key === "ArrowLeft") next = Math.max(0, idx - 1);
  if (e.key === "ArrowDown") next = Math.min(slots.length - 1, idx + cols);
  if (e.key === "ArrowUp") next = Math.max(0, idx - cols);
  e.preventDefault();
  slots[next].focus();
}

/* ── INVENTORY ────────────────────────────────────────────────────────── */

const CATS: InvCategory[] = ["projects", "experiences", "abilities", "equipment"];

export function InventoryScreen({ inspect, setInspect }: ScreenProps) {
  const [cat, setCat] = useState<InvCategory>("projects");
  const items = useMemo(
    () => itemsByCategory(cat).slice().sort((a, b) => TIER_ORDER[a.tier] - TIER_ORDER[b.tier]),
    [cat],
  );
  const selId = inspect?.kind === "item" ? inspect.id : null;
  const sel = selId ? ITEM_MAP.get(selId) : undefined;
  const isProjects = cat === "projects";

  const selectItem = (id: string) => {
    setInspect(selId === id ? null : { kind: "item", id });
  };

  return (
    <div className="rpg-screen" style={{ maxWidth: 1440, margin: "0 auto", width: "100%", padding: "clamp(10px,2vw,20px)" }}>
      <div className="r-cats" role="tablist" aria-label="Inventory categories">
        {CATS.map((c) => (
          <button
            key={c}
            className="r-cat"
            role="tab"
            aria-selected={cat === c}
            aria-pressed={cat === c}
            onClick={() => {
              setCat(c);
              setInspect(null);
            }}
          >
            {CATEGORY_LABEL[c]}
            <span className="r-cat__n">{itemsByCategory(c).length}</span>
          </button>
        ))}
      </div>

      <div className="r-inv">
        <Panel
          title={isProjects ? `PROJECTS — ${PROJECT_CLUSTERS.length} GROUPS` : `${CATEGORY_LABEL[cat]} — ${items.length} SLOTS`}
          hint={isProjects ? "artefacts stay with their parent project" : "featured entries carry the most recorded material"}
        >
          {isProjects ? (
            <div className="r-inv-groups" onKeyDown={gridArrowNav}>
              {PROJECT_CLUSTERS.map((cluster) => {
                const anchor = ITEM_MAP.get(`p:${cluster.anchorId}`);
                if (!anchor) return null;
                return (
                  <section className="r-inv-group" key={cluster.anchorId} data-cluster-id={anchor.id}>
                    {cluster.memberIds.map((memberId, index) => {
                      const project = ITEM_MAP.get(`p:${memberId}`);
                      if (!project) return null;
                      const artefacts = artefactsForProject(project.id);
                      return (
                        <div className={`r-inv-project${index > 0 ? " r-inv-project--related" : ""}`} key={project.id}>
                          {index > 0 && <div className="r-inv-relation">RELATED PROJECT</div>}
                          <InventorySlot
                            item={project}
                            selected={selId === project.id}
                            onSelect={() => selectItem(project.id)}
                          />
                          {artefacts.length > 0 && (
                            <div className="r-inv-artefacts" aria-label={`Artefacts of ${project.name}`}>
                              <div className="r-inv-relation">ARTEFACTS · {String(artefacts.length).padStart(2, "0")}</div>
                              <div className="r-grid r-grid--artefacts">
                                {artefacts.map((artefact) => (
                                  <InventorySlot
                                    key={artefact.id}
                                    item={artefact}
                                    selected={selId === artefact.id}
                                    onSelect={() => selectItem(artefact.id)}
                                    variant="artefact"
                                  />
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </section>
                );
              })}
              {ORPHAN_ARTEFACTS.length > 0 && (
                <section className="r-inv-group r-inv-group--archive" data-cluster-id="archive">
                  <div className="r-inv-relation">ARCHIVE ARTEFACTS</div>
                  <div className="r-grid r-grid--artefacts">
                    {ORPHAN_ARTEFACTS.map((artefact) => (
                      <InventorySlot
                        key={artefact.id}
                        item={artefact}
                        selected={selId === artefact.id}
                        onSelect={() => selectItem(artefact.id)}
                        variant="artefact"
                      />
                    ))}
                  </div>
                </section>
              )}
            </div>
          ) : (
            <div className="r-grid" onKeyDown={gridArrowNav}>
              {items.map((item) => (
                <InventorySlot
                  key={item.id}
                  item={item}
                  selected={selId === item.id}
                  onSelect={() => selectItem(item.id)}
                />
              ))}
            </div>
          )}
        </Panel>
        {sel ? (
          <ItemInspector item={sel} onClose={() => setInspect(null)} />
        ) : (
          <div className="r-inspect">
            <Panel title="INSPECTION" hint="no item selected">
              <p style={{ color: "var(--r-dim)" }}>
                Select a slot to inspect the item — description, recorded facts, links and its place in the
                biodata portfolio.
              </p>
              <div className="r-div" />
              <p style={{ color: "var(--r-dim)", fontSize: 11 }}>
                Tiers reflect how much material the archive holds: large slots are featured work with full case
                material; small slots are recorded in brief. Keyboard: arrows move · Enter inspects · Esc closes ·
                number keys switch screens.
              </p>
            </Panel>
          </div>
        )}
      </div>
    </div>
  );
}

function InventorySlot({
  item,
  selected,
  onSelect,
  variant = "item",
}: {
  item: InvItem;
  selected: boolean;
  onSelect: () => void;
  variant?: "item" | "artefact";
}) {
  const big = item.tier === "featured" || item.tier === "rich";
  return (
    <button
      className={`r-slot${big ? " r-slot--big" : ""}${variant === "artefact" ? " r-slot--artefact" : ""}`}
      data-item-id={item.id}
      aria-selected={selected}
      tabIndex={selected ? 0 : -1}
      onClick={onSelect}
      title={`${item.name} — ${item.desc}`}
      aria-label={`${item.name} — ${item.desc}`}
    >
      <span className="r-slot__icon">
        <Icon name={item.icon} title={item.name} />
      </span>
      <span className="r-slot__meta">
        <span className="r-slot__name">{item.shortName ?? item.name}</span>
        {big && <span className="r-slot__sub">{item.sub}</span>}
        {big && <Chip value={item.rarity} />}
      </span>
    </button>
  );
}

/* ── SKILLS (skill tree) ──────────────────────────────────────────────── */

export function SkillsScreen({ inspect, setInspect }: ScreenProps) {
  const skill = inspect?.kind === "skill" ? SKILL_NODES.find((s) => s.id === inspect.id) : undefined;
  const item = inspect?.kind === "item" ? ITEM_MAP.get(inspect.id) : undefined;

  const edges = useMemo(
    () =>
      SKILL_EDGES.map(([from, to, style]) => {
        const a = SKILL_NODES.find((n) => n.id === from)!;
        const b = SKILL_NODES.find((n) => n.id === to)!;
        const x1 = (a.col + 0.5) * 20;
        const y1 = (a.row + 0.5) * (100 / 3);
        const x2 = (b.col + 0.5) * 20;
        const y2 = (b.row + 0.5) * (100 / 3);
        return { key: `${from}-${to}`, d: `M ${x1} ${y1} L ${x2} ${y2}`, style };
      }),
    [],
  );

  return (
    <div className="rpg-screen r-tree-wrap">
      <Panel title="SKILL TREE" hint="connections drawn from recorded work">
        <div className="r-tree">
          <svg className="r-tree__edges" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
            {edges.map((e) => (
              <path
                key={e.key}
                d={e.d}
                className={`r-tree__edge${e.style === "dashed" ? " r-tree__edge--dashed" : ""}`}
                vectorEffect="non-scaling-stroke"
              />
            ))}
          </svg>
          <div className="r-tree__grid">
            {SKILL_NODES.map((n) => (
              <button
                key={n.id}
                className="r-snode"
                data-col={n.col}
                data-row={n.row}
                aria-selected={inspect?.kind === "skill" && inspect.id === n.id}
                onClick={() =>
                  setInspect(inspect?.kind === "skill" && inspect.id === n.id ? null : { kind: "skill", id: n.id })
                }
              >
                <Icon name={n.icon} title={n.name} />
                <span className="r-snode__name">{n.name.toUpperCase()}</span>
              </button>
            ))}
          </div>
        </div>
        <p style={{ color: "var(--r-dim)", fontSize: 11, marginTop: 10 }}>
          Solid lines are connections visible in the work itself; dashed lines are illustrative. Select a node for
          its description and evidence.
        </p>
      </Panel>

      {skill && (
        <SkillInspector skill={skill} onOpenItem={(id) => setInspect({ kind: "item", id })} onClose={() => setInspect(null)} />
      )}
      {item && <ItemInspector item={item} onClose={() => setInspect(null)} />}
      {!skill && !item && (
        <div className="r-inspect">
          <Panel title="INSPECTION" hint="no node selected">
            <p style={{ color: "var(--r-dim)" }}>
              Nine disciplines, arranged by how they build on each other: research and visual work feed experience
              design; experience design grows into systems thinking; experimentation feeds creative coding and
              music; music feeds storytelling.
            </p>
          </Panel>
        </div>
      )}
    </div>
  );
}

/* ── QUEST LOG ────────────────────────────────────────────────────────── */

const QUEST_FILTERS = ["ALL", "ONGOING", "COMPLETED", "ARCHIVED"] as const;

export function QuestsScreen({ inspect, setInspect }: ScreenProps) {
  const [filter, setFilter] = useState<(typeof QUEST_FILTERS)[number]>("ALL");
  const quests = QUESTS.filter((q) => filter === "ALL" || q.status === filter);
  const quest = inspect?.kind === "quest" ? QUESTS.find((q) => q.id === inspect.id) : undefined;

  return (
    <div className="rpg-screen r-quests">
      <Panel title="QUEST LOG" hint="the character's history, as recorded">
        <div className="r-cats">
          {QUEST_FILTERS.map((f, i) => (
            <button key={f} className="r-cat" aria-pressed={filter === f} onClick={() => setFilter(f)}>
              {i + 1}·{f}
            </button>
          ))}
        </div>
        <div>
          {quests.map((q) => (
            <button
              key={q.id}
              className="r-quest"
              data-quest-id={q.id}
              aria-selected={inspect?.kind === "quest" && inspect.id === q.id}
              onClick={() => setInspect(inspect?.kind === "quest" && inspect.id === q.id ? null : { kind: "quest", id: q.id })}
            >
              <span className="r-quest__top">
                <Chip value={q.cls} />
                <Chip value={q.status} pulse={q.status === "ONGOING"} />
                <span className="r-quest__title">{q.title}</span>
                <span className="r-quest__date">{q.date}</span>
              </span>
              <span className="r-quest__detail" style={{ display: "block" }}>
                {q.detail}
              </span>
              {q.certainty !== "confirmed" && (
                <span className="r-quest__cert" style={{ display: "block" }}>
                  record: {q.certainty}
                </span>
              )}
            </button>
          ))}
        </div>
      </Panel>
      {quest ? (
        <QuestInspector quest={quest} onClose={() => setInspect(null)} />
      ) : (
        <div className="r-inspect">
          <Panel title="INSPECTION" hint="no quest selected">
            <p style={{ color: "var(--r-dim)" }}>
              Education reads as the main quest line; work, internships and community roles are side quests.
              “Per resume” and approximate records keep their own flags — nothing here is upgraded beyond what
              the archive supports.
            </p>
          </Panel>
        </div>
      )}
    </div>
  );
}

/* ── JOURNAL ──────────────────────────────────────────────────────────── */

export function JournalScreen({ inspect, setInspect }: ScreenProps) {
  const [q, setQ] = useState("");
  const entries = useMemo(() => {
    const needle = q.trim().toLowerCase();
    if (!needle) return JOURNAL_ENTRIES;
    return JOURNAL_ENTRIES.filter((e) => `${e.title} ${e.snippet}`.toLowerCase().includes(needle));
  }, [q]);
  const sel = inspect?.kind === "item" && inspect.id.startsWith("j:") ? JOURNAL_ENTRIES.find((e) => `j:${e.id}` === inspect.id) : undefined;

  return (
    <div className="rpg-screen r-journal">
      <Panel title={`JOURNAL — THE DAYBOOK (${JOURNAL_ENTRIES.length} TITLED PIECES)`} hint={JOURNAL_RANGE}>
        <input
          className="r-cat"
          style={{ width: "100%", boxSizing: "border-box", marginBottom: 10, color: "var(--r-bright)" }}
          placeholder="filter by title or line…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          aria-label="Filter journal entries"
        />
        <div className="r-jlist" role="listbox" aria-label="Journal entries">
          {entries.map((e) => (
            <button
              key={e.id}
              className="r-jentry"
              role="option"
              aria-selected={sel?.id === e.id}
              onClick={() => setInspect(sel?.id === e.id ? null : { kind: "item", id: `j:${e.id}` })}
            >
              <span className="r-jentry__top">
                <span className="r-jentry__date">{e.date}</span>
                <span className="r-jentry__title">{e.title}</span>
              </span>
              <span className="r-jentry__snip">{e.snippet}</span>
            </button>
          ))}
          {entries.length === 0 && <p style={{ color: "var(--r-dim)", padding: 12 }}>No piece matches that filter.</p>}
        </div>
      </Panel>

      {sel ? (
        <div className="r-inspect" role="dialog" aria-label={`Journal entry ${sel.title}`}>
          <Panel variant="raised" pinned>
            <div className="r-inspect__name">{sel.title}</div>
            <div className="r-inspect__sub" style={{ marginBottom: 8 }}>
              {sel.date} · Daybook piece
            </div>
            <p style={{ whiteSpace: "pre-wrap" }}>{sel.snippet}…</p>
            <div className="r-links">
              <a className="r-link" href={withBase(`/writing/${sel.id}`)}>
                Read the complete piece →
              </a>
            </div>
            <button className="r-btn r-inspect__close" onClick={() => setInspect(null)}>
              CLOSE [ESC]
            </button>
          </Panel>
        </div>
      ) : (
        <div className="r-inspect">
          <Panel title="INSPECTION" hint="no entry selected">
            <p style={{ color: "var(--r-dim)" }}>
              Every titled piece the Daybook holds — nothing shortlisted, nothing invented. Untitled diary entries
              stay out, by the author's own decision. Select a piece to preview its opening lines and open the
              full text.
            </p>
          </Panel>
        </div>
      )}
    </div>
  );
}

/* ── SETTINGS ─────────────────────────────────────────────────────────── */

export interface RpgSettings {
  scanlines: boolean;
  motion: boolean;
}

export function SettingsScreen({
  settings,
  setSettings,
}: {
  settings: RpgSettings;
  setSettings: (s: RpgSettings) => void;
}) {
  const toggle = (k: keyof RpgSettings) => setSettings({ ...settings, [k]: !settings[k] });
  return (
    <div className="rpg-screen r-settings">
      <Panel title="INTERFACE SETTINGS">
        <div className="r-setrow">
          <div>
            <div className="r-setrow__label">CRT SCANLINES</div>
            <div className="r-setrow__note">A faint scanline overlay over the whole interface.</div>
          </div>
          <button
            className="r-switch r-setrow__ctl"
            aria-pressed={settings.scanlines}
            onClick={() => toggle("scanlines")}
          >
            {settings.scanlines ? "ON" : "OFF"}
          </button>
        </div>
        <div className="r-setrow">
          <div>
            <div className="r-setrow__label">MENU MOTION</div>
            <div className="r-setrow__note">Step-style transitions between screens. Turn off to disable.</div>
          </div>
          <button className="r-switch r-setrow__ctl" aria-pressed={settings.motion} onClick={() => toggle("motion")}>
            {settings.motion ? "ON" : "OFF"}
          </button>
        </div>
        <div className="r-setrow">
          <div>
            <div className="r-setrow__label">INTERACTIVE BOARD</div>
            <div className="r-setrow__note">The whole archive as an explorable isometric map.</div>
          </div>
          <a className="r-btn r-setrow__ctl" href={withBase("/map")} style={{ textDecoration: "none" }}>
            OPEN
          </a>
        </div>
      </Panel>
      <Panel title="ABOUT THIS INTERFACE" hint="content credit">
        <p style={{ color: "var(--r-dim)", fontSize: 12 }}>
          Every item, quest, skill and piece of equipment in this interface is drawn from the portfolio's own
          archive — projects, roles, tools and 66 titled Daybook pieces. Classifications reuse the archive's own
          status vocabulary (verified · confirmed · proposal · historical). Nothing is invented; thin records stay
          thin on purpose.
        </p>
      </Panel>
    </div>
  );
}
