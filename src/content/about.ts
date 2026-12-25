/** The two founders, as shown on the home and about pages. */
export const founders = [
  {
    name: "Ahsan Ullah",
    role: "Co-founder",
    years: 3,
    badge: "",
    profile: "",
    line: "Builds the websites, software and automation.",
    text: "A developer with 3 years of experience. Ahsan plans how a project will work, builds it and keeps it fast.",
    photo: "/team/ahsan-ullah-afzal.webp",
  },
  {
    name: "Ikram Raza",
    role: "Co-founder",
    years: 6,
    badge: "Level 2 seller on Fiverr",
    profile: "https://www.fiverr.com/ikramraza",
    line: "Leads client work, from first message to final files.",
    text: "A freelancer with 6 years of experience and a Level 2 seller profile on Fiverr. Ikram has spent those years learning what clients need and delivering it.",
    photo: "/team/ikram-raza.webp",
  },
];

/** Founders' record before LYNORM. Check against the Fiverr profile before launch. */
export const record = [
  { to: 1000, label: "projects delivered" },
  { to: 100, label: "clients worked with on Fiverr" },
];
/** Seller level on Fiverr. Check it on the day of launch. */
export const level = {
  title: "Level 2 seller",
  text: "Seller status on Fiverr, held by Ikram Raza",
  profile: "https://www.fiverr.com/ikramraza",
};

export const values = [
  {
    name: "Square with people",
    text: "You know the price, the date and the scope before we start. If something slips, you hear it from us first.",
  },
  {
    name: "Finish the corner",
    text: "Spelling, captions, loading speed, how it looks on a phone. People tend to skip these, so we check them twice.",
  },
  {
    name: "One team on the job",
    text: "The people who build the site also know the video, the ads and the automation behind it.",
  },
  { name: "Leave it better", text: "Every project ends with something you can run without us." },
];

/** How working from a distance goes, one line at a time */
export const remote = [
  "You don't pay for an office.",
  "We meet on a call, at an hour that suits you.",
  "You follow the work through a private link.",
  "What we decide together, we write down.",
];

/** How a project runs, step by step. */
export const processSteps = [
  { name: "Talk", text: "Tell us what you need by message or call. Asking is free." },
  {
    name: "Plan",
    text: "We meet at a time that suits you and agree on the scope, price and date.",
  },
  { name: "Gather", text: "You send your content and files. We tell you exactly what is missing." },
  { name: "Build", text: "We share progress as we go and take your feedback on the way." },
  { name: "Review", text: "You see a demo and ask for changes within the agreed scope." },
  { name: "Deliver", text: "You approve, the balance is paid and the final files are yours." },
];

/**
 * Real reviews only. Copy the exact words, the rating and the country from Fiverr.
 * While this list is empty the site shows marked placeholders during preview
 * and hides the section on the live site.
 */
export type Review = {
  quote: string;
  name: string;
  country?: string;
  service?: string;
  rating: number;
};
/**
 * Real reviews only, in the client's exact words. While this is empty the placeholders below are
 * shown.
 */
export const reviews: Review[] = [];
/** Clearly marked placeholders. NEXT_PUBLIC_HIDE_PLACEHOLDERS=1 hides them. */
export const reviewPlaceholders: Review[] = [
  {
    quote: "[First real review goes here, in the client's exact words.]",
    name: "[Client name]",
    country: "[Country]",
    service: "[Service]",
    rating: 5,
  },
  {
    quote: "[Second real review. Two or three sentences read best.]",
    name: "[Client name]",
    country: "[Country]",
    service: "[Service]",
    rating: 5,
  },
  {
    quote: "[Third real review. Choose one about video or AI, so each lead service has a voice.]",
    name: "[Client name]",
    country: "[Country]",
    service: "[Service]",
    rating: 5,
  },
  {
    quote: "[Fourth real review. A repeat client is a good choice.]",
    name: "[Client name]",
    country: "[Country]",
    service: "[Service]",
    rating: 5,
  },
  {
    quote: "[Fifth real review. Add as many as you like, the cards keep turning.]",
    name: "[Client name]",
    country: "[Country]",
    service: "[Service]",
    rating: 5,
  },
];

/** Questions at the end of the home page. */
export const homeQuestions = [
  {
    q: "How do we start?",
    a: "Send us a message or ask for a call. Tell us what you need in your own words. We ask a few questions, then send you a scope, a price and a date to agree on.",
  },
  {
    q: "How does payment work?",
    a: "You pay an advance to start, usually 10 to 20 percent. The balance is due when you approve the finished work, and then you get the final files.",
  },
  {
    q: "What if I want changes?",
    a: "Changes within the agreed scope are part of the job. If you ask for something new, we tell you what it adds before we begin it.",
  },
  {
    q: "Does it matter where I am?",
    a: "No. We work remotely, so your country is rarely a problem, and we meet at a time that suits you.",
  },
  {
    q: "Who will do the work?",
    a: "You deal with the two founders from the first message to the final files. A trusted specialist may help on some projects.",
  },
  {
    q: "Will I own what you make?",
    a: "Yes. After the final payment, the finished work is yours. Fonts, stock and other third-party parts keep their own licenses.",
  },
];
