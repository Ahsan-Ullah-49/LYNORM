import { byId } from "./answers";
import type { Service } from "./services";

type Item = { q: string; a: string };
/** The prepared answers with these ids, so the pages and Norm always say the same. */
const pick = (...list: string[]): Item[] =>
  list.map((id) => {
    const x = byId.get(id);
    if (!x) throw new Error(`No answer with the id ${id}`);
    return { q: x.q, a: x.a };
  });

/** Everything on the questions page, one group after the other. */
export const groups: { id: string; name: string; items: Item[] }[] = [
  {
    id: "lynorm",
    name: "About LYNORM",
    items: pick(
      "what",
      "founders",
      "who-works",
      "experience",
      "where",
      "countries",
      "timezone",
      "freelancer",
      "reviews",
      "name",
    ),
  },
  {
    id: "choosing",
    name: "Choosing a service",
    items: pick("services", "which", "bundle", "small", "startup", "industries", "not-do"),
  },
  {
    id: "price",
    name: "Price and payment",
    items: pick(
      "price",
      "price-what",
      "why-no-price",
      "small-budget",
      "free",
      "payment",
      "payment-method",
      "retainer",
    ),
  },
  {
    id: "starting",
    name: "Starting a project",
    items: pick("start", "prepare", "process", "contract", "nda", "content", "access"),
  },
  {
    id: "during",
    name: "Time and changes",
    items: pick("speed", "urgent", "updates", "communication", "late", "changes", "dislike"),
  },
  {
    id: "after",
    name: "After delivery",
    items: pick(
      "files",
      "ownership",
      "training",
      "after",
      "cancel",
      "refund",
      "portfolio-private",
      "privacy",
    ),
  },
];

/** For each service: what it is, prepared answers that belong to it, and what decides the price. */
const about: Record<string, { what: Item; more: string[]; cost: Item }> = {
  "web-development": {
    what: {
      q: "What is included in web development?",
      a: "We plan the pages, write the words, design the site, build it and test it on phone sizes. That covers business websites, 3D and animated sites, landing pages, online stores and redesigns. Hosting and maintenance can be added.",
    },
    more: ["web-pages", "web-tech", "web-host", "web-seo", "web-3d", "web-store"],
    cost: {
      q: "How much does a website cost?",
      a: "It depends on the number of pages, how special the design is and what has to be connected, such as a store or bookings. Tell us what you need and you get one full price in writing before work starts. Asking is free.",
    },
  },
  "ai-automation": {
    what: {
      q: "What is AI automation?",
      a: "AI automation is software that does repeat work for you and uses an AI model where a fixed rule is not enough. It can answer common questions, sort messages, take bookings and fill in sheets. When it is unsure, it passes the case to a person.",
    },
    more: ["ai-small", "ai-whatsapp", "ai-first", "ai-human", "ai-lang", "ai-train", "ai-tools"],
    cost: {
      q: "How much does AI automation cost?",
      a: "It depends on how many tools have to be connected and how many cases the system must handle. Fees for the AI model or the apps are separate, and we list them before you decide. You get our full price in writing first.",
    },
  },
  "video-editing": {
    what: {
      q: "What is included in video editing?",
      a: "You send the footage and the goal. We build the story and pace, then do the color and sound and add captions and graphics. You get final files in every size you need, named and ready to post.",
    },
    more: ["vid-shorts", "vid-phone", "vid-captions", "vid-size", "vid-shoot", "vid-regular"],
    cost: {
      q: "How much does video editing cost?",
      a: "It depends on the length of the footage, the number of videos and how much animation they need. Send a sample and a video you like, and you get one price in writing before we start.",
    },
  },
  "digital-marketing": {
    what: {
      q: "What does digital marketing include?",
      a: "Digital marketing brings people to your business through search, ads and social platforms. We handle SEO, Google Ads and Meta Ads, and build the landing page, form and follow-up behind them. After each round you get a short report in plain words.",
    },
    more: ["mk-first", "mk-time"],
    cost: {
      q: "How much does digital marketing cost?",
      a: "There are two parts. Our work is quoted in writing before we start. The ad budget goes straight to Google or Meta from your own account, so you decide the amount and always see it.",
    },
  },
  "social-media-management": {
    what: {
      q: "What does social media management include?",
      a: "We plan the month, design the posts, edit the reels, write the captions and publish on time after you approve. We also sort comments and messages, send you the important ones and report what worked.",
    },
    more: ["sm-new"],
    cost: {
      q: "How much does social media management cost?",
      a: "It depends on the number of platforms, posts and reels each month. We agree on the monthly plan and its price in writing before the first post.",
    },
  },
  "software-development": {
    what: {
      q: "What is custom software?",
      a: "Custom software is an app built around the way your business works, such as a CRM, a dashboard, an inventory system or a SaaS product. It makes sense when spreadsheets or ready-made tools no longer fit the job.",
    },
    more: ["sw-saas", "sw-mvp", "web-mobile"],
    cost: {
      q: "How much does custom software cost?",
      a: "It depends on what the first version must do, how many kinds of users it has and what it connects to. We can cut the idea down to a smaller first version, and you get the full price in writing before we build.",
    },
  },
  "graphic-design": {
    what: {
      q: "What does graphic design include?",
      a: "Logos, brand identity, social posts, ad creatives, screens for sites and apps, and print such as cards, menus and packaging. You see different ideas first, choose one, and get organized files at the end.",
    },
    more: ["changes", "ownership"],
    cost: {
      q: "How much does a logo or brand design cost?",
      a: "It depends on how much you need. One logo is a smaller job than a full identity with posts and print. Tell us where the design will be used and you get one price in writing before we start.",
    },
  },
};
/** The questions at the end of a service page. */
export function serviceQuestions(s: Service): Item[] {
  const x = about[s.slug];
  return x ? [x.what, ...s.questions, ...pick(...x.more), x.cost] : s.questions;
}
