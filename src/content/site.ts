/**
 * The public address. Set NEXT_PUBLIC_SITE_URL once the domain is connected. Until then Vercel's own
 * address counts, because a search engine drops pages that point to an address that is not online.
 */
const home =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "https://lynorm.com");

/**
 * Everything the founders may need to change lives here.
 * Empty strings are safe: the site hides or explains whatever is missing.
 * Run `npm run check:launch` to list what is still empty.
 */
export type Site = {
  name: string;
  url: string;
  tagline: string;
  description: string;
  email: string;
  phones: string[];
  bookingUrl: string;
  bookingHours: string;
  location: string;
  legal: {
    businessName: string;
    owners: string;
    address: string;
    country: string;
    updated: string;
    freeFixDays: string;
    keepMonths: string;
    law: string;
  };
  social: { name: string; url: string }[];
};

/**
 * Contact details, legal facts and addresses. An empty value shows as a [placeholder] or stays
 * hidden.
 */
export const site: Site = {
  name: "LYNORM",
  url: home.replace(/\/+$/, ""),
  tagline: "Grow your business online.",
  description:
    "LYNORM builds websites, sets up AI automation and edits videos for your business. One team for everything, with clients all over the world.",
  email: "lynormstudio@gmail.com",
  /** Both numbers are on WhatsApp and take calls. The first one is behind the green button. */
  phones: ["+92 320 7308858", "+92 310 6211049"],
  /** Link to a booking page, for example Google Calendar appointment schedule or Cal.com */
  bookingUrl: "",
  bookingHours: "",
  location: "Remote team, clients worldwide",
  legal: {
    businessName: "LYNORM",
    owners: "Ahsan Ullah and Ikram Raza",
    /** Street address. Leave it empty and the pages show only the country. */
    address: "",
    country: "Pakistan",
    updated: "December 27, 2026",
    freeFixDays: "30",
    /** Months to keep messages that did not become a project */
    keepMonths: "6",
    /** Country or state whose law applies to the terms */
    law: "Pakistan",
  },
  /** Add the full address and the icon becomes a link. */
  social: [
    { name: "Instagram", url: "" },
    { name: "LinkedIn", url: "" },
    { name: "Facebook", url: "" },
    { name: "TikTok", url: "" },
    { name: "YouTube", url: "" },
  ],
};

/** Opening words of the home page, one entry per line. The last line changes between `words`. */
export const hero = {
  lines: ["Grow your business", "online through"],
  words: ["websites", "video editing", "digital marketing", "AI automation"],
  text: "We build websites, set up AI that answers your customers, and edit videos. One team does it all.",
};
/** The same words in one piece, for search engines and screen readers. */
export const heroTitle = `${hero.lines.join(" ")} ${hero.words.slice(0, -1).join(", ")} and ${hero.words.at(-1)}`;
/**
 * The showreel behind the opening words, without sound. The one here is a stand-in, cut from free stock
 * clips and our own footage by scripts/art/showreel.mjs. To use the real one, replace the three files in
 * public/video: a wide one, a tall one for phones, and a still picture of the first frame.
 */
export const showreel = {
  src: "/video/showreel.mp4",
  phone: "/video/showreel-phone.mp4",
  poster: "/video/showreel.webp",
};
/**
 * Websites we built, shown in the web section. The pictures are in public/live, named by key, which
 * is also the slug of the project. To change an address, change url. New pictures:
 * node scripts/art/live-sites.mjs. A site without phone pictures shows its desktop ones.
 */
export type LiveSite = {
  key: string;
  name: string;
  line: string;
  url: string;
  /** Text on the button that opens it */
  open: string;
  /** Each tall picture of the site is saved in pieces, placed one under the other. */
  parts: { wide: string[]; phone: string[] };
};
/** Websites that can be opened from the home, web and work pages. */
export const liveSites: LiveSite[] = [
  {
    key: "food-point",
    name: "Food Point",
    line: "Fast food shop in Okara, live preview",
    url: "https://aufp.vercel.app",
    open: "Open the website",
    parts: { wide: ["0", "1", "2"], phone: ["0", "1", "2"] },
  },
  {
    key: "university-of-sahiwal",
    name: "University of Sahiwal",
    line: "Our redesign idea, not the official website",
    url: "https://uniofsahiwal.netlify.app",
    open: "Open the redesign",
    parts: { wide: ["0", "1", "2"], phone: [] },
  },
];

/** Links in the header, the phone menu and the footer. */
export const nav = [
  { label: "Home", href: "/" },
  { label: "Services", href: "/services" },
  { label: "Work", href: "/work" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

export const legalNav = [
  { label: "Privacy", href: "/privacy" },
  { label: "Terms", href: "/terms" },
];

/** Shown in the footer and in the sitemap. */
export const moreNav = [{ label: "FAQs", href: "/questions" }];

/** WhatsApp link with a message already typed. Returns null while no number is set. */
export function whatsappLink(topic?: string, number = site.phones[0]) {
  if (!number) return null;
  const text = topic
    ? `Hi LYNORM, I would like to ask about ${topic}.`
    : "Hi LYNORM, I have a question.";
  return `https://wa.me/${number.replace(/\D/g, "")}?text=${encodeURIComponent(text)}`;
}
