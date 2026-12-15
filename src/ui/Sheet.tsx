import React from "react";
import type { BoardNode } from "../data/types";
import { neighborsOf } from "../data/links";
import { getService } from "../data/services";
import { PIECE_INDEX } from "../data/pieceIndex";
import { ModeChips } from "../mode/ModeSelector";

interface Props {
  node: BoardNode;
  onNavigate: (id: string) => void;
  onClose: () => void;
  onOpenReader: (id: string) => void;
  onOpenContact: (prefill?: string) => void;
  index: Map<string, BoardNode>;
}

const LANE_LABEL: Record<string, string> = {
  explore: "Personal",
  getmade: "Work",
  shared: "Work",
};

const KIND_LABEL: Record<string, string> = {
  root: "Board",
  chapter: "Chapter",
  service: "Service",
  item: "Record",
  artifact: "Existing system",
  door: "Door",
  piece: "Daybook piece",
};

function badgeTone(node: BoardNode): string {
  if (node.status === "proposal" || node.proposed) return "warn";
  if (node.status === "tbd" || node.status === "ended") return "warn";
  if (node.id === "writing" || node.id === "door-read" || node.id.startsWith("p-")) return "made";
  return node.lens === "explore" ? "explore" : "made";
}

export default function DetailPanel({
  node,
  onNavigate,
  onClose,
  onOpenReader,
  onOpenContact,
  index,
}: Props) {
  const service = node.serviceId ? getService(node.serviceId) : undefined;
  const kids = node.children ?? [];
  const relIds = Array.from(new Set([...(node.related ?? []), ...neighborsOf(node.id)])).filter(
    (id) => id !== node.id && index.has(id),
  );
  const isArchive = node.layout === "grid" && node.kind === "door";
  const laneLabel =
    node.id === "writing" || node.id === "door-read" || node.id.startsWith("p-")
      ? "Work"
      : LANE_LABEL[node.lens];

  return (
    <aside className="sheet" aria-label={`${node.title} details`}>
      <div className="sheet-head">
        <div className="grow">
          <div className="kicker">
            <span>{laneLabel}</span>
            <span aria-hidden>·</span>
            <span>{KIND_LABEL[node.kind]}</span>
            {node.date && (
              <>
                <span aria-hidden>·</span>
                <span>{node.date}</span>
              </>
            )}
          </div>
          <h2>{node.title}</h2>
        </div>
        <button className="iconbtn" onClick={onClose} aria-label="Close details">
          ✕
        </button>
      </div>

      <div className="sheet-body">
        {(node.badge || node.status) && (
          <p style={{ marginTop: 0 }}>
            <span className={`badge ${badgeTone(node)}`}>{node.badge ?? node.status}</span>
          </p>
        )}

        {node.summary?.map((p, i) => (
          <p key={i} className={i === 0 ? "lead" : undefined}>
            {p}
          </p>
        ))}
        {!node.summary?.length && node.peek && <p className="lead">{node.peek}</p>}

        {node.kind === "piece" && (
          <div className="formactions" style={{ marginTop: 4 }}>
            <button className="btn" onClick={() => onOpenReader(node.id)}>
              Read the full piece
            </button>
          </div>
        )}

        {node.note && <div className="note">{node.note}</div>}

        {node.facts && node.facts.length > 0 && (
          <>
            <h3>Facts</h3>
            <dl className="facts">
              {node.facts.map((f) => (
                <React.Fragment key={f.label}>
                  <dt>{f.label}</dt>
                  <dd>{f.value}</dd>
                </React.Fragment>
              ))}
            </dl>
          </>
        )}

        {service && (
          <>
            <h3>What it is</h3>
            {service.what.map((p, i) => (
              <p key={i}>{p}</p>
            ))}

            {service.structure && (
              <>
                <h3>Structure</h3>
                {service.structure.map((s) => (
                  <div className="struct" key={s.label}>
                    <b>{s.label}</b>
                    <ul>
                      {s.items.map((it) => (
                        <li key={it}>{it}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </>
            )}

            <h3>What you get</h3>
            <ul className="list">
              {service.deliverables.map((d, i) => (
                <li key={d}>
                  <span className="n">{String(i + 1).padStart(2, "0")}</span>
                  <span>{d}</span>
                </li>
              ))}
            </ul>

            <h3>Proof</h3>
            <div className="proof">
              {service.proof.map((p) =>
                p.url ? (
                  <a key={p.label} href={p.url} target="_blank" rel="noreferrer noopener">
                    {p.label}
                    {p.note && <small>{p.note}</small>}
                  </a>
                ) : (
                  <button key={p.label} onClick={() => p.nodeId && onNavigate(p.nodeId)}>
                    {p.label}
                    {p.note && <small>{p.note}</small>}
                  </button>
                ),
              )}
            </div>

            <h3>Process</h3>
            <ul className="list">
              {service.process.map((s, i) => (
                <li key={s}>
                  <span className="n">{String(i + 1).padStart(2, "0")}</span>
                  <span>{s}</span>
                </li>
              ))}
            </ul>

            <h3>Start a brief</h3>
            <p>{service.briefHint}</p>
            <div className="formactions">
              <button className="btn" onClick={() => onOpenContact(node.title)}>
                Contact me
              </button>
            </div>
          </>
        )}

        {node.links && node.links.length > 0 && (
          <>
            <h3>Links</h3>
            <div className="linkrow">
              {node.links.map((l) => (
                <a key={l.url} href={l.url} target="_blank" rel="noreferrer noopener">
                  {l.label}
                  <span>↗</span>
                </a>
              ))}
            </div>
          </>
        )}

        {isArchive && (
          <>
            <h3>All {kids.length} pieces</h3>
            <div className="archive">
              {PIECE_INDEX.map((p) => (
                <button key={p.id} onClick={() => onOpenReader(p.id)}>
                  <div className="ad">{p.date}</div>
                  <div className="at">{p.title}</div>
                </button>
              ))}
            </div>
          </>
        )}

        {!isArchive && kids.length > 0 && (
          <>
            <h3>
              Inside — {kids.length} {kids.length === 1 ? "item" : "items"}
            </h3>
            <div className="chips">
              {kids.map((c) => (
                <button key={c.id} className="chip" onClick={() => onNavigate(c.id)}>
                  {c.title}
                </button>
              ))}
            </div>
          </>
        )}

        {relIds.length > 0 && (
          <>
            <h3>Related</h3>
            <div className="chips">
              {relIds.map((id) => {
                const n = index.get(id)!;
                return (
                  <button key={id} className="chip" onClick={() => onNavigate(id)}>
                    {n.title}
                  </button>
                );
              })}
            </div>
          </>
        )}

        <ModeChips entityId={node.id} current="map" />

        <div className="formactions" style={{ marginTop: 22 }}>
          {(node.children?.length ?? 0) > 0 && (
            <button className="btn ghost" onClick={() => onNavigate(node.id)}>
              Zoom in
            </button>
          )}
          <button className="btn ghost" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </aside>
  );
}
