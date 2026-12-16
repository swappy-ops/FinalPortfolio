/* RPG screens — CHARACTER and EQUIPMENT */

import { useMemo } from "react";
import { findNode } from "../data/nodes";
import {
  CHARACTER,
  EQUIPMENT_ITEMS,
  ITEM_MAP,
  SKILL_NODES,
  type InvItem,
} from "./rpg-data";
import { PixelArt, PORTRAIT, STANDING } from "./pixel";
import { Icon, ItemInspector, Panel, SkillInspector } from "./ui";
import { withBase } from "../model/store";

export type Inspect =
  | { kind: "item"; id: string }
  | { kind: "skill"; id: string }
  | { kind: "quest"; id: string }
  | null;

export interface ScreenProps {
  inspect: Inspect;
  setInspect: (i: Inspect) => void;
}

/* ── CHARACTER ────────────────────────────────────────────────────────── */

/* The archive keeps its qualifiers ("· online", "(resume)") because they are
   part of the record. In the character sheet they only ragged the date
   column, so the row shows the period alone and the qualifier stays in the
   panel behind it. */
function periodOf(date?: string): string {
  if (!date) return "—";
  return date
    .replace(/\s*[·-]\s*online\b/gi, "")
    .replace(/\s*\(resume\)/gi, "")
    .replace(/\s*[·-]\s*ended\b/gi, "")
    .trim();
}

function NodeRows({ ids, href }: { ids: string[]; href?: string }) {
  return (
    <ul className="r-rows">
      {ids.flatMap((id) => {
        const n = findNode(id);
        if (!n) return [];
        return [
          <li key={id}>
            <span className="r-rows__date">{periodOf(n.date)}</span>
            <span className="r-rows__body">
              {href ? (
                <a className="r-link" style={{ borderBottom: 0 }} href={withBase(href)}>
                  {n.title}
                </a>
              ) : (
                <span className="r-rows__title">{n.title}</span>
              )}
              <div className="r-rows__note">{n.peek}</div>
            </span>
          </li>,
        ];
      })}
    </ul>
  );
}

export function CharacterScreen({ inspect, setInspect }: ScreenProps) {
  const experience = findNode("experience")?.children ?? [];
  const education = findNode("education")?.children ?? [];
  const creative = findNode("creative")?.children ?? [];

  const skill = inspect?.kind === "skill" ? SKILL_NODES.find((s) => s.id === inspect.id) : undefined;
  const item = inspect?.kind === "item" ? ITEM_MAP.get(inspect.id) : undefined;

  return (
    <div className="rpg-screen r-char">
      {/* LEFT — the character */}
      <div style={{ display: "grid", gap: 14 }}>
        <Panel variant="raised" pinned>
          <div className="r-portrait">
            <div className="r-portrait__frame">
              <PixelPortrait />
            </div>
            <div className="r-name">{CHARACTER.name}</div>
            <div className="r-class">CLASS · {CHARACTER.cls.toUpperCase()}</div>
            <div className="r-alias">
              “{CHARACTER.alias}” · {CHARACTER.location}
            </div>
          </div>
        </Panel>

        <Panel title="STATUS">
          <ul className="r-rows">
            {CHARACTER.status.map((s) => (
              <li key={s.label}>
                <span className="r-rows__date">{s.label.toUpperCase()}</span>
                <span className="r-rows__body">
                  <span className="r-rows__title">{s.value}</span>
                </span>
              </li>
            ))}
          </ul>
        </Panel>

        <Panel title="ATTRIBUTES" hint="descriptive, not rated">
          <table className="r-attrs">
            <tbody>
              {CHARACTER.attributes.map((a) => (
                <tr key={a.name}>
                  <td>{a.name}</td>
                  <td>{a.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Panel>
      </div>

      {/* CENTRE — character information */}
      <div style={{ display: "grid", gap: 14, alignContent: "start" }}>
        <Panel title="ABOUT THE CHARACTER" hint="from the archive">
          {CHARACTER.about.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
          <div className="r-div" />
          <p style={{ color: "var(--r-dim)" }}>{CHARACTER.headline}</p>
        </Panel>

        <Panel title="EDUCATION">
          <NodeRows ids={education.map((n) => n.id)} href="/about" />
        </Panel>

        <Panel title="INTERESTS & EXPLORATIONS" hint="current practice and open directions">
          <div className="r-interest-groups">
            <div className="r-interest-group">
              <div className="r-label">CURRENT INTERESTS</div>
              <div className="r-tags">
                {CHARACTER.interests.map((t) => (
                  <span key={t} className="r-tag">
                    {t}
                  </span>
                ))}
              </div>
            </div>
            <div className="r-interest-group">
              <div className="r-label">AREAS OF EXPLORATION</div>
              <div className="r-tags">
                {CHARACTER.explorations.map((t) => (
                  <span key={t} className="r-tag">
                    {t}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </Panel>

        <Panel title="PROFESSIONAL EXPERIENCE" hint="roles as recorded">
          <NodeRows ids={experience.map((n) => n.id)} href="/about" />
        </Panel>

        <Panel title="CREATIVE PURSUITS">
          <NodeRows ids={creative.map((n) => n.id)} href="/work" />
        </Panel>
      </div>

      {/* RIGHT — skills as an RPG skill list */}
      <div className="r-char__right" style={{ display: "grid", gap: 14, alignContent: "start" }}>
        <Panel title="SKILLS" hint="select for evidence">
          {SKILL_NODES.map((s) => (
            <button
              key={s.id}
              className="r-skillrow"
              aria-selected={inspect?.kind === "skill" && inspect.id === s.id}
              onClick={() =>
                setInspect(inspect?.kind === "skill" && inspect.id === s.id ? null : { kind: "skill", id: s.id })
              }
            >
              <span className="r-skillrow__top">
                <Icon name={s.icon} />
                {s.name.toUpperCase()}
                <span className="r-skillrow__chev">▸</span>
              </span>
              <span className="r-skillrow__note" style={{ display: "block" }}>
                {s.desc.split(". ")[0]}.
              </span>
              <span className="r-skillrow__evidence" style={{ display: "block" }}>
                {s.evidence.length} recorded evidence item{s.evidence.length === 1 ? "" : "s"}
              </span>
            </button>
          ))}
        </Panel>

        {skill && (
          <SkillInspector skill={skill} onOpenItem={(id) => setInspect({ kind: "item", id })} onClose={() => setInspect(null)} />
        )}
        {item && <ItemInspector item={item} onClose={() => setInspect(null)} />}
      </div>
    </div>
  );
}

function PixelPortrait() {
  return (
    <PixelArt map={PORTRAIT} title="Pixel-art portrait of Swapnil" style={{ width: "160px", height: "auto" }} />
  );
}

/* ── EQUIPMENT ────────────────────────────────────────────────────────── */

const SLOTS: { key: string; label: string; itemId: string; pos: string }[] = [
  { key: "main", label: "MAIN TOOL", itemId: "e:workstation", pos: "main" },
  { key: "secondary", label: "SECONDARY", itemId: "e:figma", pos: "secondary" },
  { key: "audio", label: "AUDIO", itemId: "e:hd560s", pos: "audio" },
  { key: "instrument", label: "INSTRUMENT", itemId: "e:minilab", pos: "instrument" },
  { key: "research", label: "RESEARCH", itemId: "e:localllm", pos: "research" },
  { key: "devenv", label: "DEV ENV", itemId: "e:stack", pos: "devenv" },
];

export function EquipmentScreen({ inspect, setInspect }: ScreenProps) {
  const equipped = useMemo(() => SLOTS.map((s) => ({ ...s, item: ITEM_MAP.get(s.itemId) })), []);
  const selId = inspect?.kind === "item" ? inspect.id : null;
  const sel = selId ? ITEM_MAP.get(selId) : undefined;
  const unequipped = EQUIPMENT_ITEMS.filter((i) => !SLOTS.some((s) => s.itemId === i.id));

  return (
    <div className="rpg-screen r-equip">
      {/* stage with equipment slots flanking the sprite */}
      <Panel title="EQUIPPED" hint="select a slot">
        <div className="r-equip__ring">
          <div className="r-equip__col">
            {equipped.slice(3, 6).map((s) =>
              s.item ? (
                <EquipSlot key={s.key} slot={s} selected={selId === s.itemId} onSelect={() => setInspect(selId === s.itemId ? null : { kind: "item", id: s.itemId })} />
              ) : null,
            )}
          </div>
          <div className="r-equip__stage">
            <PixelArt map={STANDING} title="Character figure" />
          </div>
          <div className="r-equip__col">
            {equipped.slice(0, 3).map((s) =>
              s.item ? (
                <EquipSlot key={s.key} slot={s} selected={selId === s.itemId} onSelect={() => setInspect(selId === s.itemId ? null : { kind: "item", id: s.itemId })} />
              ) : null,
            )}
          </div>
        </div>
        <div className="r-div" />
        <ul className="r-rows r-equip__list">
          {equipped.map((s) =>
            s.item ? (
              <li key={s.key}>
                <span className="r-rows__date">{s.label}</span>
                <span className="r-rows__body">
                  <button
                    className="r-link"
                    style={{ background: "none", border: 0, cursor: "pointer", padding: 0 }}
                    onClick={() => setInspect({ kind: "item", id: s.itemId })}
                  >
                    {s.item.name}
                  </button>
                  <div className="r-rows__note">{s.item.desc}</div>
                </span>
              </li>
            ) : null,
          )}
        </ul>
      </Panel>

      {/* the rest of the loadout */}
      <div style={{ display: "grid", gap: 14, alignContent: "start" }}>
        <Panel title="OTHER CARRIED EQUIPMENT" hint="from the recorded setup">
          <div className="r-grid" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(96px, 1fr))" }}>
            {unequipped.map((i) => (
              <EquipmentSlot key={i.id} item={i} selected={selId === i.id} onSelect={() => setInspect(selId === i.id ? null : { kind: "item", id: i.id })} />
            ))}
          </div>
        </Panel>
        {sel && <ItemInspector item={sel} onClose={() => setInspect(null)} />}
      </div>
    </div>
  );
}

function EquipmentSlot({ item, selected, onSelect }: { item: InvItem; selected: boolean; onSelect: () => void }) {
  return (
    <button className="r-slot" aria-selected={selected} onClick={onSelect} title={`${item.name} — ${item.desc}`}>
      <span className="r-slot__icon">
        <Icon name={item.icon} title={item.name} />
      </span>
      <span className="r-slot__meta">
        <span className="r-slot__name">{item.name}</span>
        <span className="r-slot__sub">{item.sub.split("·").pop()?.trim()}</span>
      </span>
    </button>
  );
}

function EquipSlot({
  slot,
  selected,
  onSelect,
}: {
  slot: { key: string; label: string; itemId: string; item?: InvItem };
  selected: boolean;
  onSelect: () => void;
}) {
  const item = slot.item;
  if (!item) return null;
  return (
    <button className="r-eslot" aria-selected={selected} onClick={onSelect} title={`${slot.label} — ${item.name}`}>
      <span className="r-eslot__tag">{slot.label}</span>
      <span className="r-eslot__icon">
        <Icon name={item.icon} title={item.name} />
      </span>
      <span className="r-eslot__name">{item.name}</span>
    </button>
  );
}
