/** Exact links from the source spec. Email: swapnil.karki@gmail.com */

export interface ProfileLink {
  label: string;
  handle?: string;
  url: string;
}

export const EMAIL = "swapnil.karki@gmail.com";

export const PROFILES: ProfileLink[] = [
  { label: "Email", handle: "swapnil.karki@gmail.com", url: "mailto:swapnil.karki@gmail.com" },
  { label: "LinkedIn", handle: "swapnil-karki-ab1159196", url: "https://www.linkedin.com/in/swapnil-karki-ab1159196" },
  { label: "GitHub", handle: "swappy-ops", url: "https://github.com/swappy-ops" },
  { label: "Instagram", handle: "@swappysin", url: "https://www.instagram.com/swappysin/" },
  { label: "Instagram", handle: "@swapnilkarki", url: "https://www.instagram.com/swapnilkarki/" },
  { label: "SoundCloud", handle: "swapnil-karki", url: "https://soundcloud.com/swapnil-karki" },
];

/** Contact/brief form — fields kept short per the spec (not a long questionnaire). */
export interface BriefField {
  name: string;
  label: string;
  type: "text" | "email" | "select" | "textarea";
  placeholder?: string;
  options?: string[];
  required?: boolean;
}

export const BRIEF_FIELDS: BriefField[] = [
  { name: "name", label: "Your name", type: "text", placeholder: "Who am I talking to?", required: true },
  { name: "contact", label: "How to reach you", type: "text", placeholder: "Email, phone or handle", required: true },
  {
    name: "service",
    label: "What you want made",
    type: "select",
    options: [
      "Music — soundtrack / song",
      "Website / digital product",
      "Digital presence — from zero",
      "Film score",
      "Video editing",
      "Writing",
      "Something else",
    ],
    required: true,
  },
  {
    name: "brief",
    label: "The brief — three lines is enough",
    type: "textarea",
    placeholder: "What it is, who it's for, and when you need it.",
    required: true,
  },
];

export const SERVICE_OPTIONS = BRIEF_FIELDS[2].options ?? [];
