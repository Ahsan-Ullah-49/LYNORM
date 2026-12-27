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
      a: "We plan the pages, write the text, design the website, build it and test it on many phone sizes. We make business websites, 3D and animated websites, landing pages and online stores. We can also give your old website a new design and take care of hosting.",
    },
    more: ["web-pages", "web-tech", "web-host", "web-seo", "web-3d", "web-store"],
    cost: {
      q: "How much does a website cost?",
      a: "It depends on how many pages you need, how special the design is and what we must connect, like a store or bookings. Tell us what you need and you get one full price in writing before we start. Asking is free.",
    },
  },
  "ai-automation": {
    what: {
      q: "What is AI automation?",
      a: "AI automation is software that does the work you repeat every day. It can answer common questions, sort messages, take bookings and fill in sheets. If it is not sure, it asks a person.",
    },
    more: ["ai-small", "ai-whatsapp", "ai-first", "ai-human", "ai-lang", "ai-train", "ai-tools"],
    cost: {
      q: "How much does AI automation cost?",
      a: "It depends on how many apps we must connect and how many different things the AI must do. The AI model and the apps can have their own fees, and we tell you about them before you decide. You get our full price in writing first.",
    },
  },
  "video-editing": {
    what: {
      q: "What is included in video editing?",
      a: "You send us your videos and tell us the goal. We cut them, fix the color and sound, and add captions and graphics. You get the final files in every size you need, ready to post.",
    },
    more: ["vid-shorts", "vid-phone", "vid-captions", "vid-size", "vid-shoot", "vid-regular"],
    cost: {
      q: "How much does video editing cost?",
      a: "It depends on how long your videos are, how many you need and how much animation you want. Send us a sample and a video you like. You get one price in writing before we start.",
    },
  },
  "digital-marketing": {
    what: {
      q: "What does digital marketing include?",
      a: "Digital marketing brings people to your business from Google, Facebook and Instagram. We do SEO, Google Ads and Meta Ads. We also make the page and the form people see after they press the ad. Then you get a short report in simple words.",
    },
    more: ["mk-first", "mk-time"],
    cost: {
      q: "How much does digital marketing cost?",
      a: "There are two parts. The first is our work, and you get that price in writing before we start. The second is the ad money. You pay it directly to Google or Meta, and you decide how much.",
    },
  },
  "social-media-management": {
    what: {
      q: "What does social media management include?",
      a: "We plan the month, design the posts, edit the reels and write the text. You approve them and we post them on time. We also sort comments and messages, send you the important ones and tell you what worked.",
    },
    more: ["sm-new"],
    cost: {
      q: "How much does social media management cost?",
      a: "It depends on how many pages, posts and reels you need each month. You get the plan and the price in writing before the first post.",
    },
  },
  "software-development": {
    what: {
      q: "What is custom software?",
      a: "Custom software is an app made only for your business. It can keep your customers, orders, stock or staff in one place. You need it when sheets and ready-made apps are not enough any more.",
    },
    more: ["sw-saas", "sw-mvp", "web-mobile"],
    cost: {
      q: "How much does custom software cost?",
      a: "It depends on what the first version must do, who will use it and what we must connect. We can start with a smaller version. You get the full price in writing before we build.",
    },
  },
  "graphic-design": {
    what: {
      q: "What does graphic design include?",
      a: "Logos, brand design, social posts, ads, screens for websites and apps, and print like cards, menus and packaging. You see a few ideas first and choose one. At the end you get all the files.",
    },
    more: ["changes", "ownership"],
    cost: {
      q: "How much does a logo or brand design cost?",
      a: "It depends on how much you need. One logo is less work than a full brand with posts and print. Tell us where you will use the design, and you get one price in writing before we start.",
    },
  },
};
/** The questions at the end of a service page. */
export function serviceQuestions(s: Service): Item[] {
  const x = about[s.slug];
  return x ? [x.what, ...s.questions, ...pick(...x.more), x.cost] : s.questions;
}
