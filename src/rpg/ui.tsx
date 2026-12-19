/* Shared RPG UI primitives: status chips, panels, inspectors. */

import type { ReactNode } from "react";
import { ICONS, PixelArt } from "./pixel";
import type { InvItem, SkillNode, Quest } from "./rpg-data";
import { entityIdForRpgItem } from "../model/registry";
import { ModeChips } from "../mode/ModeSelector";
import { withBase } from "../model/store";

/** Internal routes in the archive data are root-relative; prefix the
    deployment base so they survive GitHub Pages subpath hosting. */
const localHref = (href: string) => (href.startsWith("/") ? withBase(href) : href);

export function Icon({ name, title }: { name: string; title?: string }) {
  const map = ICONS[name] ?? ICONS.app;
  return <PixelArt map={map} title={title} />;
}

/* rarity / status chip, colour-coded from the archive vocabulary */
export function Chip({ value, pulse }: { value: string; pulse?: boolean }) {
  const v = value.toUpperCase();
  let mod = "";
  if (v.includes("VERIFIED") || v.includes("LIVE")) mod = "verified";
  else if (v === "CONFIRMED" || v === "COMPLETED") mod = "confirmed";
  else if (v.includes("PROPOSAL")) mod = "proposal";
  else if (v.includes("ENDED") || v.includes("HISTORICAL") || v.includes("ARCHIVED")) mod = "ended";
  else if (v.includes("PARTLY") || v === "TBD" || v.includes("RECORDED")) mod = "tbd";
  else if (v === "ONGOING") mod = pulse ? "ongoing" : "verified";
  else mod = "tool";
  return <span className={`r-chip r-chip--${mod}`}>{value}</span>;
}

export function Panel({
  title,
  hint,
  variant = "flat",
  pinned,
  children,
  className,
}: {
  title?: string;
  hint?: string;
  variant?: "flat" | "raised";
  pinned?: boolean;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={[
        "r-panel",
        variant === "raised" ? "r-panel--raised" : "",
        pinned ? "r-panel--pinned" : "",
        className ?? "",
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {title && (
        <header className="r-panel__head">
          <span className="r-panel__title">{title}</span>
          {hint && <span className="r-panel__hint">{hint}</span>}
        </header>
      )}
      <div className="r-panel__body">{children}</div>
    </section>
  );
}

export function Facts({ facts }: { facts: { label: string; value: string }[] }) {
  return (
    <table className="r-facts">
      <tbody>
        {facts.map((f) => (
          <tr key={f.label}>
            <td>{f.label.toUpperCase()}</td>
            <td>{f.value}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/* ── item inspection panel (inventory, equipment, artefacts…) ─────────── */

export function ItemInspector({
  item,
  onClose,
}: {
  item: InvItem;
  onClose: () => void;
}) {
  const universeId = entityIdForRpgItem(item.id);
  return (
    <div className="r-inspect" role="dialog" aria-label={`Inspecting ${item.name}`}>
      <Panel variant="raised" pinned>
        <div className="r-inspect__icon-row">
          <div className="r-inspect__icon">
            <Icon name={item.icon} title={item.name} />
          </div>
          <div style={{ minWidth: 0 }}>
            <div className="r-inspect__name">{item.name}</div>
            <div className="r-inspect__sub">{item.sub}</div>
            <div style={{ display: "flex", gap: 4, marginTop: 6, flexWrap: "wrap" }}>
              <Chip value={item.rarity} pulse={item.rarity === "ONGOING"} />
              {item.year && <Chip value={item.year} />}
            </div>
          </div>
        </div>

        <p>{item.desc}</p>

        {(item.detail ?? []).map((d, i) => (
          <p key={i}>{d}</p>
        ))}

        {item.facts && item.facts.length > 0 && <Facts facts={item.facts} />}

        {item.links && item.links.length > 0 && (
          <div className="r-links">
            {item.links.map((l) => (
              <a key={l.url} className="r-link" href={l.url} target="_blank" rel="noreferrer noopener">
                {l.label} ↗
              </a>
            ))}
          </div>
        )}

        {item.href && (
          <div className="r-links">
            <a className="r-link" href={localHref(item.href)}>
              Read the full case study in Work →
            </a>
          </div>
        )}

        {universeId && <ModeChips entityId={universeId} current="rpg" />}

        <button className="r-btn r-inspect__close" onClick={onClose}>
          CLOSE [ESC]
        </button>
      </Panel>
    </div>
  );
}

/* ── skill inspection panel (character / skill tree) ──────────────────── */

export function SkillInspector({
  skill,
  onOpenItem,
  onClose,
}: {
  skill: SkillNode;
  onOpenItem?: (id: string) => void;
  onClose: () => void;
}) {
  return (
    <div className="r-inspect" role="dialog" aria-label={`Inspecting ${skill.name}`}>
      <Panel variant="raised" pinned>
        <div className="r-inspect__icon-row">
          <div className="r-inspect__icon">
            <Icon name={skill.icon} title={skill.name} />
          </div>
          <div>
            <div className="r-inspect__name">{skill.name.toUpperCase()}</div>
            <div className="r-inspect__sub">Discipline</div>
          </div>
        </div>
        <p>{skill.desc}</p>
        <div className="r-label">METHODS</div>
        <div className="r-tags">
          {skill.methods.map((m) => (
            <span key={m} className="r-tag">
              {m}
            </span>
          ))}
        </div>
        <div className="r-label">EVIDENCE</div>
        <div className="r-links">
          {skill.evidence.map((id) => (
            <SkillEvidence key={id} id={id} onOpenItem={onOpenItem} />
          ))}
        </div>
        <button className="r-btn r-inspect__close" onClick={onClose}>
          CLOSE [ESC]
        </button>
      </Panel>
    </div>
  );
}

import { ITEM_MAP } from "./rpg-data";

function SkillEvidence({ id, onOpenItem }: { id: string; onOpenItem?: (id: string) => void }) {
  const item = ITEM_MAP.get(id);
  if (!item) return null;
  return (
    <button
      className="r-btn"
      style={{ textAlign: "left", alignSelf: "flex-start" }}
      onClick={() => onOpenItem?.(id)}
      title="Inspect this evidence"
    >
      <Icon name={item.icon} /> {item.name}
    </button>
  );
}

/* ── quest inspection panel ───────────────────────────────────────────── */

export function QuestInspector({ quest, onClose }: { quest: Quest; onClose: () => void }) {
  return (
    <div className="r-inspect" role="dialog" aria-label={`Inspecting ${quest.title}`}>
      <Panel variant="raised" pinned>
        <div className="r-inspect__name" style={{ marginBottom: 4 }}>
          {quest.title}
        </div>
        <div style={{ display: "flex", gap: 4, flexWrap: "wrap", marginBottom: 8 }}>
          <Chip value={quest.cls} />
          <Chip value={quest.status} pulse={quest.status === "ONGOING"} />
        </div>
        <p>{quest.detail}</p>
        <Facts
          facts={[
            { label: "Period", value: quest.date },
            { label: "Record", value: quest.certainty.toUpperCase() },
          ]}
        />
        {quest.href && (
          <div className="r-links">
            <a className="r-link" href={localHref(quest.href)}>
              Read the full case study in Work →
            </a>
          </div>
        )}
        <button className="r-btn r-inspect__close" onClick={onClose}>
          CLOSE [ESC]
        </button>
      </Panel>
    </div>
  );
}
