/* Real releases on the SoundCloud profile the user supplied.
   Titles, permalinks, play counts, dates and durations were read from
   that profile on 2026-12-13; nothing here is a placeholder or an
   invented track. Newest first, as the profile lists them. */

export const SOUNDCLOUD_PROFILE_URL = "https://soundcloud.com/swapnil-karki";

/* User id from the profile's oEmbed response — the profile-level
   (visual) player is keyed to it, the way SoundCloud's own embed is. */
export const SOUNDCLOUD_USER_ID = 799572508;

export interface SoundCloudTrack {
  title: string;
  url: string;
  plays: number;
  date: string; // YYYY-MM-DD, as listed on the profile
  durationMs: number;
  note?: string;
}

export const SOUNDCLOUD_TRACKS: SoundCloudTrack[] = [
  { title: "yaad hai mujhe", url: "https://soundcloud.com/swapnil-karki/yaad-hai-mujhe", plays: 9, date: "2026-08-04", durationMs: 377614, note: "Recent release on the Swappy profile." },
  { title: "baarish", url: "https://soundcloud.com/swapnil-karki/baarish", plays: 5, date: "2026-07-28", durationMs: 111502, note: "Recent release on the Swappy profile." },
  { title: "homage", url: "https://soundcloud.com/swapnil-karki/homage", plays: 8, date: "2026-07-18", durationMs: 77230, note: "Recent release on the Swappy profile." },
  { title: "father and Son", url: "https://soundcloud.com/swapnil-karki/father-and-son", plays: 7, date: "2026-06-17", durationMs: 170039, note: "Recent release on the Swappy profile." },
  { title: "nice", url: "https://soundcloud.com/swapnil-karki/nice", plays: 25, date: "2026-06-13", durationMs: 222139, note: "Recent release on the Swappy profile." },
  { title: "Kasaar", url: "https://soundcloud.com/swapnil-karki/kasaar", plays: 10, date: "2026-05-24", durationMs: 128162 },
  { title: "CODE", url: "https://soundcloud.com/swapnil-karki/code", plays: 35, date: "2026-04-26", durationMs: 274332 },
  { title: "tryhardjazzy", url: "https://soundcloud.com/swapnil-karki/tryhardjazzy", plays: 14, date: "2026-04-25", durationMs: 144046 },
  { title: "140D#", url: "https://soundcloud.com/swapnil-karki/140d", plays: 18, date: "2026-04-23", durationMs: 271760 },
  { title: "Fallacy of Belief in a System", url: "https://soundcloud.com/swapnil-karki/fallacy-of-belief-in-a-system", plays: 52, date: "2026-04-05", durationMs: 241551, note: "Dark psytrance at 135 BPM with three-voice spoken-word narration — also the psytrance case study." },
  { title: "dawe neu+ozo", url: "https://soundcloud.com/swapnil-karki/dawe-neu-ozo", plays: 5, date: "2026-03-31", durationMs: 84046 },
  { title: "dw3e232", url: "https://soundcloud.com/swapnil-karki/dw3e232", plays: 6, date: "2026-03-23", durationMs: 61379 },
  { title: "18.03.2026", url: "https://soundcloud.com/swapnil-karki/18-03-2026", plays: 16, date: "2026-03-17", durationMs: 132711 },
  { title: "intro", url: "https://soundcloud.com/swapnil-karki/2drmast_mastered-2", plays: 7, date: "2025-11-29", durationMs: 111674 },
  { title: "dnb", url: "https://soundcloud.com/swapnil-karki/dnb", plays: 10, date: "2025-11-29", durationMs: 147953 },
  { title: "PLUCK", url: "https://soundcloud.com/swapnil-karki/pluck", plays: 12, date: "2025-11-12", durationMs: 111698 },
  { title: "NJ", url: "https://soundcloud.com/swapnil-karki/nj", plays: 11, date: "2025-11-03", durationMs: 153646 },
  { title: "HARD", url: "https://soundcloud.com/swapnil-karki/hard", plays: 9, date: "2025-10-31", durationMs: 70263 },
  { title: "serene", url: "https://soundcloud.com/swapnil-karki/serene", plays: 8, date: "2025-10-31", durationMs: 150046 },
  { title: "dawe", url: "https://soundcloud.com/swapnil-karki/dawe", plays: 6, date: "2025-10-30", durationMs: 84046 },
  { title: "swap", url: "https://soundcloud.com/swapnil-karki/swap-2", plays: 12, date: "2025-10-08", durationMs: 253567 },
  { title: "SOFT", url: "https://soundcloud.com/swapnil-karki/soft", plays: 12, date: "2025-10-08", durationMs: 142546 },
  { title: "Alex", url: "https://soundcloud.com/swapnil-karki/a8577435-0577-4e84-ba44-587374f30693", plays: 11, date: "2025-10-05", durationMs: 111885 },
  { title: "Project 33", url: "https://soundcloud.com/swapnil-karki/project-33", plays: 7, date: "2025-09-20", durationMs: 167206 },
  { title: "Gregory", url: "https://soundcloud.com/swapnil-karki/gregory", plays: 19, date: "2025-09-16", durationMs: 144718 },
  { title: "Project_30", url: "https://soundcloud.com/swapnil-karki/project_30-1", plays: 10, date: "2025-09-13", durationMs: 184702 },
  { title: "define", url: "https://soundcloud.com/swapnil-karki/define", plays: 6, date: "2025-08-19", durationMs: 115724 },
  { title: "general zod", url: "https://soundcloud.com/swapnil-karki/general-zod", plays: 13, date: "2025-08-16", durationMs: 163486 },
  { title: "HOPE", url: "https://soundcloud.com/swapnil-karki/hope", plays: 14, date: "2025-08-12", durationMs: 153108 },
  { title: "remxi", url: "https://soundcloud.com/swapnil-karki/remxi", plays: 7, date: "2025-08-04", durationMs: 180586 },
  { title: "tanah", url: "https://soundcloud.com/swapnil-karki/tanah", plays: 9, date: "2025-07-28", durationMs: 125760 },
  { title: "bhangra", url: "https://soundcloud.com/swapnil-karki/bhangra", plays: 23, date: "2025-07-06", durationMs: 102903 },
  { title: "8bit.wav", url: "https://soundcloud.com/swapnil-karki/8bit-wav", plays: 7, date: "2025-07-05", durationMs: 106713 },
  { title: "first", url: "https://soundcloud.com/swapnil-karki/first", plays: 6, date: "2025-06-18", durationMs: 81149 },
  { title: "okla", url: "https://soundcloud.com/swapnil-karki/okla", plays: 14, date: "2025-06-16", durationMs: 146985 },
  { title: "21 able", url: "https://soundcloud.com/swapnil-karki/21-able", plays: 19, date: "2025-06-12", durationMs: 197379 },
  { title: "wavey", url: "https://soundcloud.com/swapnil-karki/wavey2-wav", plays: 16, date: "2025-06-10", durationMs: 125584 },
  { title: "wew", url: "https://soundcloud.com/swapnil-karki/wew", plays: 36, date: "2025-06-10", durationMs: 209878 },
  { title: "de evolution", url: "https://soundcloud.com/swapnil-karki/de-evolution", plays: 8, date: "2025-05-31", durationMs: 102174 },
  { title: "YP", url: "https://soundcloud.com/swapnil-karki/yp", plays: 11, date: "2025-05-31", durationMs: 214035 },
  { title: "8bitgod", url: "https://soundcloud.com/swapnil-karki/8bitgod", plays: 7, date: "2024-09-20", durationMs: 66090 },
  { title: "moidcs", url: "https://soundcloud.com/swapnil-karki/moidcs", plays: 9, date: "2025-05-31", durationMs: 172469 },
  { title: "believe", url: "https://soundcloud.com/swapnil-karki/believe-1", plays: 12, date: "2025-05-30", durationMs: 183882 },
  { title: "BASE", url: "https://soundcloud.com/swapnil-karki/pasture", plays: 35, date: "2025-04-15", durationMs: 118630 },
];

/* The six players the Sound page carries, in the order it has always
   carried them. Every other track is indexed, not embedded, on the
   music-production case page. */
const FEATURED_SLUGS = [
  "fallacy-of-belief-in-a-system",
  "nice",
  "yaad-hai-mujhe",
  "homage",
  "father-and-son",
  "baarish",
];

export const FEATURED_TRACKS: SoundCloudTrack[] = FEATURED_SLUGS.map(
  (slug) => SOUNDCLOUD_TRACKS.find((t) => t.url.endsWith(`/${slug}`))!,
);

export function soundCloudEmbedUrl(trackUrl: string): string {
  const params = new URLSearchParams({
    url: trackUrl,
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

/* Profile-level visual player — the same URL shape SoundCloud's own
   oEmbed returns for the profile — so every track on the profile is
   playable from one player, tracklist included. */
export function soundCloudProfileEmbedUrl(): string {
  const params = new URLSearchParams({
    url: `https://api.soundcloud.com/users/${SOUNDCLOUD_USER_ID}`,
    visual: "true",
    show_artwork: "true",
  });
  return `https://w.soundcloud.com/player/?${params.toString()}`;
}

export function formatTrackDuration(durationMs: number): string {
  const totalSeconds = Math.round(durationMs / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = String(totalSeconds % 60).padStart(2, "0");
  return `${minutes}:${seconds}`;
}
