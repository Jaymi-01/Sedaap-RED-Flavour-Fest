/**
 * Single source of truth for all event copy and content.
 * Swap placeholder images / handles / lineup names here — no component edits needed.
 */

export const EVENT = {
  name: "Sedaap Supreme RED Flavour Fest",
  shortName: "RED Flavour Fest",
  dateLabel: "December 17th – 18th, 2026",
  venue: "Unilag",
  time: "2pm",
  tagline: "Two days of non-stop fun, flavour and entertainment.",
  /** Day 1, 2pm Lagos time (WAT, UTC+1) */
  startISO: "2026-12-17T14:00:00+01:00",
  /** End of day 2, Lagos time — used only to decide "live" vs "over" */
  endISO: "2026-12-18T23:59:59+01:00",
} as const;

export const MARQUEE_WORDS = ["Switch up your NOODLES", "Go Red"] as const;

export interface Highlight {
  id: string;
  title: string;
  /** Text on the back of the flip card */
  back: string;
  image: string;
  /** CSS object-position / zoom so reused photos read differently */
  position?: string;
  zoom?: number;
}

export const HIGHLIGHTS: Highlight[] = [
  {
    id: "masterclass",
    title: "2-Day Cooking MasterClass",
    back: "Discover exciting ways to switch up your noodles!",
    image: "/img/cooking.png",
    position: "20% 80%",
    zoom: 1.08,
  },
  {
    id: "music",
    title: "Music & Live Entertainment",
    back: "Good music, great vibes and electrifying performances.\nGet ready to catch the RED fever!",
    image: "/img/live-entertainment.png",
    position: "92% 30%",
    zoom: 1.75,
  },
  {
    id: "tasting",
    title: "Flavourful RED Noodles Tasting",
    back: "Discover your new noodle obsession!",
    image: "/img/tasting.jpg",
    position: "50% 38%",
  },
  {
    id: "games",
    title: "Games & Interactive Competitions",
    back: "Bring your A-game, join the fun and show us how you Go RED!",
    image: "/img/games.jpg",
    position: "50% 50%",
  },
  {
    id: "prizes",
    title: "Exciting Prizes & Giveaways",
    back: "Come ready to play, participate and win!\nThere are exciting rewards up for grabs.",
    image: "/img/prizes.jpg",
    position: "50% 50%",
  },
];

export interface LineupSlot {
  id: string;
  role: string;
  name: string;
  day: string;
  image: string;
}

export const LINEUP: LineupSlot[] = [
  { id: "perf-1", role: "Music Performance", name: "Reekado Banks", day: "Performing 17th", image: "/img/REEKADOO BANKS.jpeg" },
  { id: "perf-2", role: "Music Performance", name: "Skales", day: "Performing 18th", image: "/img/SKALES.png" },
  { id: "dj", role: "DJ", name: "TBA", day: "Performing 18th", image: "/img/placeholder.png" },
  { id: "mc", role: "MC", name: "TBA", day: "Performing 18th", image: "/img/placeholder.png" },
  { id: "guest-1", role: "Guest", name: "TBA", day: "Performing 18th", image: "/img/placeholder.png" },
  { id: "guest-2", role: "Guest", name: "TBA", day: "Performing 18th", image: "/img/placeholder.png" },
];

/** Navigation targets — each `id` must match a section id on the page. */
export const NAV_LINKS = [
  { id: "home", label: "Home" },
  { id: "when", label: "Date & Venue" },
  { id: "experience", label: "The Experience" },
  { id: "lineup", label: "Line-Up" },
  { id: "product", label: "RED Noodles" },
  { id: "contact", label: "Contact" },
] as const;

export const PRODUCT_COPY =
  "Enjoy the delicious taste of Sedaap Supreme Red Noodles — a tasty, flavourful noodle experience packed with rich aroma, vibrant red colour and irresistible goodness in every bite!";

export const CONTACT = {
  company: "Sedaap Supreme Noodles",
  address: ["Plot 4 - 6, Block 1, Industrial Opic", "Estate, Agbara, Ogun State."],
  email: "info@sedaapsupremenoodles.org",
  note: "For more enquiries, send us a DM on our social media platforms.",
} as const;

/** Point these at the real brand handles before launch. */
export const SOCIALS = [
  { id: "tiktok", label: "TikTok", href: "https://www.tiktok.com/" },
  { id: "instagram", label: "Instagram", href: "https://www.instagram.com/" },
  { id: "x", label: "X (Twitter)", href: "https://x.com/" },
  { id: "facebook", label: "Facebook", href: "https://www.facebook.com/" },
  { id: "youtube", label: "YouTube", href: "https://www.youtube.com/" },
] as const;
