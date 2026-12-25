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
    refundDays: string;
    cancelBeforeStart: string;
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
  tagline: "Make your business hard to ignore.",
  description:
    "LYNORM builds websites, sets up AI automation and edits video for growing businesses. Two experienced founders, one team, clients worldwide.",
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
    updated: "December 25, 2026",
    refundDays: "30",
    cancelBeforeStart:
      "If you cancel before we begin, we return your advance minus any costs we have already paid to others for your project, such as a domain or a license.",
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

/** Opening words of the home page, one entry per line. */
export const hero = {
  lines: ["Make your business", "hard to ignore."],
  text: "We build websites, set up AI automation and edit video for growing businesses.",
};
/**
 * Websites we built, shown in the web section. The pictures are in public/live, named by key.
 * To change an address, change url. New pictures: node scripts/art/live-sites.mjs
 */
export type LiveSite = {
  key: string;
  name: string;
  line: string;
  url: string; /** Each tall picture of the site is saved in pieces, placed one under the other. */
  parts: { wide: string[]; phone: string[] };
};
/** Real websites that can be opened from the work page. */
export const liveSites: LiveSite[] = [
  {
    key: "diskoshaman-tv",
    name: "Diskoshaman TV",
    line: "Video and photography studio, Perth",
    url: "https://diskoshamantv.vercel.app",
    parts: { wide: ["0", "1", "2"], phone: ["0", "1", "c2", "c3"] },
  },
  {
    key: "focus-tv",
    name: "Focus TV",
    line: "Film production company, Australia",
    url: "https://focustv.tv",
    parts: { wide: ["0", "1", "2"], phone: ["0", "1", "b2"] },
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
  { label: "Refunds", href: "/refund" },
];

/** Shown in the footer and in the sitemap. */
export const moreNav = [{ label: "Questions", href: "/questions" }];

/** WhatsApp link with a message already typed. Returns null while no number is set. */
export function whatsappLink(topic?: string, number = site.phones[0]) {
  if (!number) return null;
  const text = topic
    ? `Hi LYNORM, I would like to ask about ${topic}.`
    : "Hi LYNORM, I have a question.";
  return `https://wa.me/${number.replace(/\D/g, "")}?text=${encodeURIComponent(text)}`;
}
