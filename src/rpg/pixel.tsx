/* Pixel-art primitives — sprites are drawn as SVG rects from char maps.
   No images, no icon fonts: every glyph in the RPG interface is code-drawn. */

import type { CSSProperties } from "react";

/* Shared palette — the only colours sprites may use.
   Keys: k outline · b deep navy · d dark steel · m mid steel · l light steel
   c cream · w warm white · g gold · G bright gold · r rust · R light rust
   n muted green · N light green · H hair · S skin · s skin shadow
   e eye · j jacket light · p dim khaki */
export const PAL: Record<string, string> = {
  k: "#10131a",
  b: "#1a2230",
  d: "#2a3140",
  m: "#3e4a5e",
  l: "#7d8aa0",
  c: "#e8ddc0",
  w: "#f6efdd",
  g: "#d9a441",
  G: "#f0c05a",
  r: "#a34a3a",
  R: "#c56a4a",
  n: "#4a6e4e",
  N: "#7fa86f",
  H: "#34303e",
  S: "#e6c39a",
  s: "#c2916a",
  e: "#181820",
  j: "#5f8a5f",
  p: "#8a8468",
};

export type PalKey = keyof typeof PAL;

/** Icon identifiers are plain strings; unknown names fall back to the app icon. */
export type IconName = string;

function runs(map: string[]) {
  const out: { x: number; y: number; w: number; c: string }[] = [];
  map.forEach((row, y) => {
    let x = 0;
    while (x < row.length) {
      const ch = row[x];
      if (ch !== "." && ch !== " ") {
        let w = 1;
        while (x + w < row.length && row[x + w] === ch) w++;
        out.push({ x, y, w, c: PAL[ch] ?? PAL.k });
        x += w;
      } else x++;
    }
  });
  return out;
}

export function PixelArt({
  map,
  className,
  style,
  title,
}: {
  map: string[];
  className?: string;
  style?: CSSProperties;
  title?: string;
}) {
  const h = map.length;
  const w = Math.max(...map.map((r) => r.length));
  const size = Math.max(w, h);
  return (
    <svg
      className={className}
      style={{ imageRendering: "pixelated", display: "block", ...style }}
      viewBox={`0 0 ${size} ${size}`}
      shapeRendering="crispEdges"
      role={title ? "img" : "presentation"}
      aria-label={title}
    >
      {runs(map).map((r, i) => (
        <rect
          key={i}
          x={r.x + (size - w) / 2}
          y={r.y + (size - h) / 2}
          width={r.w}
          height={1}
          fill={r.c}
        />
      ))}
    </svg>
  );
}

/* ── Icon set (12×12) ────────────────────────────────────────────────────
   Each icon is exactly 12 rows of exactly 12 chars. */

export const ICONS: Record<string, string[]> = {
  /* projects */
  graph: [
    "............",
    "....k..k....",
    "...kNk.kNk..",
    "...kkk.kkk..",
    "....g...g...",
    ".....g.g....",
    "....g...g...",
    "...kNk.kNk..",
    "...kkk.kkk..",
    "............",
    "............",
    "............",
  ],
  app: [
    "kkkkkkkkkkkk",
    "kcccccccccck",
    "kckkkkkkkkck",
    "kcccccccccck",
    "kcckccccckck",
    "kcckccccckck",
    "kcckkgkkkckk",
    "kcckkgkkkckk",
    "kcckccccckck",
    "kcckkkkkkkck",
    "kcccccccccck",
    "kkkkkkkkkkkk",
  ],
  flask: [
    "....kkkk....",
    "...kcccck...",
    "....kcck....",
    "....kk......",
    "...kcck.....",
    "..kccccck...",
    "..kccNccck..",
    "..kcNNNcck..",
    "..kcccNcck..",
    "...kcccccck.",
    "....kkkkkk..",
    "............",
  ],
  note: [
    "........kk..",
    "........kck.",
    "........kck.",
    "........kck.",
    "........kck.",
    "....kkkkkck.",
    "....kcccck..",
    "....kcck....",
    "..kkkcck....",
    ".kcccck.....",
    ".kcck.......",
    "..kk........",
  ],
  wave: [
    "............",
    "............",
    "..k.......k.",
    "..kk.....kk.",
    "..kcck.kcck.",
    "..kccckcck..",
    "..kcckcck...",
    "..kk...kk...",
    "............",
    "............",
    "............",
    "............",
  ],
  book: [
    ".kkkkkkkkkk.",
    ".kccccckccck",
    ".kcckkkkccck",
    ".kcckkkkccck",
    ".kcckkkkccck",
    ".kcckkkkccck",
    ".kcckkkkccck",
    ".kcckkkkccck",
    ".kcckkkkccck",
    ".kcckkkkggck",
    ".kccccccccck",
    ".kkkkkkkkkkk",
  ],
  map: [
    "kkkkkkkkkkkk",
    "kccccckcccck",
    "kccckccccNck",
    "kcckccckcNck",
    "kckgckcccNck",
    "kckggckccNck",
    "kcckgkccNNck",
    "kcccckccNcck",
    "kccckccccNck",
    "kccckccccckk",
    "kcckccccckkk",
    "kkkkkkkkkkkk",
  ],
  scroll: [
    "..kkkkkkkk..",
    ".kccccccccck",
    ".kckkkkkkkkk",
    ".kccccccccck",
    ".kccccggccck",
    ".kccccccccck",
    ".kckkkkkcck.",
    ".kccccccccck",
    ".kckkkkkkkkk",
    ".kccccccccck",
    "..kkkkkkkk..",
    "............",
  ],
  camera: [
    "...kkkkkk...",
    "..kcccccck..",
    ".kkkkkkkkkkk",
    ".kccccccccck",
    ".kcckkkkkcck",
    ".kckbbbbkck.",
    ".kckbgggbkck",
    ".kckbbbbkck.",
    ".kcckkkkkcck",
    ".kccccccccck",
    ".kkkkkkkkkkk",
    "............",
  ],
  sprite: [
    "............",
    "...kkkkkk...",
    "..kHHHHHHk..",
    ".kHHHHHHHHk.",
    ".kHSSHHSSHk.",
    ".kHSeHSSeHk.",
    ".kHSSSSSSHk.",
    ".kHSsSSsSHk.",
    "..kSSSSSSk..",
    ".kNjNjjjNjNk",
    ".kjkjjjkjjk.",
    "..kk.kk.kk..",
  ],
  case: [
    "....kkkk....",
    "....kcck....",
    ".kkkkkkkkkkk",
    ".kccccccccck",
    ".kcckkkkkkck",
    ".kcckggggkck",
    ".kcckggggkck",
    ".kcckkkkkkck",
    ".kccccccccck",
    ".kccccccccck",
    ".kkkkkkkkkkk",
    "............",
  ],
  school: [
    ".....kk.....",
    "....kcck....",
    "...kccccck..",
    "..kkkkkkkkk.",
    "..kccccccck.",
    "..kckkkkkck.",
    "..kckggkkck.",
    "..kckggkkck.",
    "..kckkkkkck.",
    "..kccccccck.",
    "..kkkkkkkkk.",
    "............",
  ],
  users: [
    "..kk...kk...",
    ".kcck.kcck..",
    ".kssk.kssk..",
    "..kk...kk...",
    ".kHHk.kHHk..",
    "kNNNkkNNNk..",
    "kNjNkkNjNk..",
    "kjjjkkjjjk..",
    "kjjjkNjjjk..",
    "kjjjkjjjjk..",
    ".kkkk.kkkk..",
    "............",
  ],
  star: [
    ".....kk.....",
    "....kGGk....",
    "....kggk....",
    ".kkkkgggkkkk",
    ".kggggggggGk",
    "..kgggggggk.",
    "...kgggggk..",
    "..kgggggggk.",
    "..kggkkggk..",
    ".kggk..kggk.",
    ".kk......kk.",
    "............",
  ],

  /* equipment */
  monitor: [
    "kkkkkkkkkkkk",
    "kcccccccccck",
    "kcbbbbbbbbck",
    "kcbNNbbbbbck",
    "kcbbbbbgbgck",
    "kcbbbbbbbbck",
    "kcbbbbbbbbck",
    "kcbbbbbbbbck",
    "kcbbbbbbbbck",
    "kcccccccccck",
    "kkkkgkkkkkkk",
    "...kkkk.....",
  ],
  phones: [
    "...kkkkkk...",
    "..k......k..",
    ".k........k.",
    ".k........k.",
    "kk........kk",
    "kck......kck",
    "kcck....kcck",
    "kcdck..kcdck",
    "kcddckkcddck",
    "kcddckkcddck",
    ".kkkckkckkk.",
    ".....kk.....",
  ],
  speaker: [
    "kkkkkkkkkkkk",
    "kccccccccck.",
    "kcckkkkkkcck",
    "kcbbbbbbkck.",
    "kcbbbbbbkck.",
    "kcckkkkkkcck",
    "kcbbbbbbkck.",
    "kcbgbbbbbck.",
    "kcbbbbbbkck.",
    "kcckkkkkkcck",
    "kccccccccck.",
    "kkkkkkkkkkk.",
  ],
  keys: [
    "............",
    ".kkkkkkkkkk.",
    ".kckkckkckk.",
    ".kkkkkkkkkkk",
    ".kckkckkckk.",
    ".kkkkkkkkkkk",
    ".kckkcggkck.",
    ".kkkkkgkkkkk",
    ".kckkckkckk.",
    ".kkkkkkkkkkk",
    "............",
    "............",
  ],
  mic: [
    "....kkkk....",
    "...kcccck...",
    "..kccggccck.",
    "..kcggggkck.",
    "..kcggggkck.",
    "..kccggccck.",
    "...kcccck...",
    "....kcck....",
    ".....kcck...",
    "....kcck....",
    "..kkkcckkk..",
    "..kkkkkkkk..",
  ],
  chip: [
    "...kkkkkk...",
    "..kcccccck..",
    ".kkkkkkkkkkk",
    ".kcckkkkkkck",
    ".kckbbbbkbck",
    ".kckbNNbkbck",
    ".kckbNNbkbck",
    ".kckbbbbkbck",
    ".kcckkkkkkck",
    ".kkkkkkkkkkk",
    "..kcccccck..",
    "...kkkkkk...",
  ],
  pen: [
    "............",
    ".......kkkk.",
    "......kcggk.",
    ".....kcggk..",
    "....kcggk...",
    "...kcggk....",
    "..kcggk.....",
    ".kccck......",
    ".kcck.......",
    "kkk.........",
    "............",
    "............",
  ],

  /* abilities */
  eye: [
    "............",
    "....kkkk....",
    "..kkcccck...",
    ".kcccbbcck..",
    "kccbbbbbkcck",
    "kccbbkbbbck.",
    "kccbbbbbkcck",
    ".kcccbbcck..",
    "..kkcccck...",
    "....kkkk....",
    "............",
    "............",
  ],
  branch: [
    ".....k......",
    "....kgk.....",
    "....kgk.....",
    "..kkkgkkk...",
    ".kNkgkk.kNk.",
    ".kkkkg..kkk.",
    "...kgkkgk...",
    "...kgk.kgk..",
    "...kg...kg..",
    "...kgk..kgk.",
    "....kk...kk.",
    "............",
  ],
  grid: [
    "kkkkkkkkkkkk",
    "kcccgcgcgcck",
    "kkkkkkkkkkkk",
    "kcgcgcgcgcck",
    "kkkkkkkkkkkk",
    "kcgcgcgcgcck",
    "kkkkkkkkkkkk",
    "kcgcgcgcgcck",
    "kkkkkkkkkkkk",
    "kcgcgcgcgcck",
    "kkkkkkkkkkkk",
    "............",
  ],
  compass: [
    "....kkkk....",
    "..kkcccckk..",
    ".kcc....cck.",
    "kc..kkkk..ck",
    "kc.kGGGGk..ck",
    "kc.kG..Gk..ck",
    "kc.kG..Gk..ck",
    "kc.kGGGGk..ck",
    "kc..kkkk..ck",
    ".kcc....cck.",
    "..kkcccckk..",
    "....kkkk....",
  ],
  terminal: [
    "kkkkkkkkkkkk",
    "kcccccccccck",
    "kc........ck",
    "kc.gg....ckk",
    "kc.gg.gg.ckk",
    "kc.gg.gg.ckk",
    "kc.gg.gg.ckk",
    "kc......ggck",
    "kc.gg....ckk",
    "kc.gg....ckk",
    "kcccccccccck",
    "kkkkkkkkkkkk",
  ],
  layers: [
    "............",
    "....kkkk....",
    "..kkcccckk..",
    ".kcc....cck.",
    "kkkkkkkkkkkk",
    ".kcccccccck.",
    "..kkcccckk..",
    ".kcccccccck.",
    "kkkkkkkkkkkk",
    ".kcc....cck.",
    "..kk....kk..",
    "............",
  ],
  spark: [
    "....kk......",
    "...kggk.....",
    "...kggk.....",
    "..kggk......",
    ".kggggggkk..",
    "..kgggggggk.",
    "...kggggggk.",
    "....kggggk..",
    "...kgggggk..",
    "..kggkkggk..",
    "..kk....kk..",
    "............",
  ],
  quill: [
    "........kk..",
    ".......kcck.",
    "......kcck..",
    ".....kcck...",
    "....kcck....",
    "...kcck.....",
    "..kcck......",
    ".kgcck......",
    "kgkcck......",
    "kck.kck.....",
    "kk...kk.....",
    "............",
  ],
  code: [
    "............",
    "............",
    "...g....g...",
    "..g......g..",
    ".g...gg...g.",
    ".g...gg...g.",
    "..g......g..",
    "...g....g...",
    "............",
    "............",
    "............",
    "............",
  ],
  heart: [
    "..kkk..kkk..",
    ".kccckkccck.",
    "kcRcccccccck",
    "kcRcccccck..",
    "kcccccccck..",
    ".kccccccck..",
    "..kcccccck..",
    "...kcccck...",
    "....kcck....",
    ".....kk.....",
    "............",
    "............",
  ],
};

/* ── Character portrait (20×22 bust sprite) ───────────────────────────── */

export const PORTRAIT: string[] = [
  "....kkkkkkkkkkkk....",
  "..kkHHHHHHHHHHHHkk..",
  ".kHHHHHHHHHHHHHHHHk.",
  ".kHHHHHHHHHHHHHHHHk.",
  "kHHHHHHHHHHHHHHHHHHk",
  "kHHHHHHHHHHHHHHHHHHk",
  "kHHHSSSSSSSSSSSSHHHk",
  "kHHSSSSSSSSSSSSSSHHk",
  "kHHSSeSSSSSSSSeSSHHk",
  "kHHSSeeSSSSSSeeSSHHk",
  "kHHSSSSSSSSSSSSSSHHk",
  "kHHSSSSssssssSSSSHHk",
  "kHHSSSSSSSSSSSSSSHHk",
  ".kHSSSsSSSSSSsSSSHk.",
  ".kHSSSSSssssSSSSSHk.",
  "..kSSSSSSSSSSSSSSk..",
  "...kkSSSssssSSSkk...",
  "..kNNNSSSSSSSSNNNk..",
  ".kNjjNNSSSSSSNjjjNk.",
  ".kNjjNNkSSSSkNjjNk..",
  "..kjjNkkgggkkNjjk...",
  "...kkkkkkkkkkkkkk...",
];

/* ── Small standing sprite for the equipment screen (14×18) ───────────── */

export const STANDING: string[] = [
  "...kkkkkkkk...",
  "..kHHHHHHHHk..",
  ".kHHHHHHHHHHk.",
  ".kHHHHHHHHHHk.",
  ".kHHSSSSSSHHk.",
  ".kHSSeSSeSSHk.",
  ".kHSSSSSSSSHk.",
  "..kSSSsssSSk..",
  "..kSSSSSSSSk..",
  "...kSSssSSk...",
  "..kNNjjjjNNk..",
  ".kNjjjjjjjjNk.",
  ".kNjjgjjgjjNk.",
  ".kNjjjjjjjjNk.",
  ".kcjjjjjjjjck.",
  "..kjjjjjjjjk..",
  "...kjj..jjk...",
  "...kk....kk...",
];
