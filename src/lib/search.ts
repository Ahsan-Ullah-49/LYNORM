import type { Answer } from "@/content/answers";

/**
 * Finds the prepared answer that fits a typed question. Runs in the browser, sends nothing anywhere.
 * To move to a live AI later, keep `find` as the fallback and call the model from a server route.
 */
const STOP = new Set(
  "a an the is are am was were be been do does did you your yours u ur i me my we our us it its this that to of in on for and or with at by from as if so can could would will shall should have has had any some there here please pls plz want need like get make give tell about just also what how which who when where why hai hain ka ki ke ko se mein main ap aap mujhe chahiye karna karte kar kya build made create provide".split(
    " ",
  ),
);

/** Short questions made only of common words. */
const PHRASES: [RegExp, string][] = [
  [/^(so )?what (do|can|does) (you|u|lynorm)( guys)? (do|offer|make|build)/, "services"],
  [/^(aap |ap )?(kya|kia) (karte|krte)/, "services"],
  [/^who (are|r) (you|u)$/, "who-norm"],
  [/^(aap |ap )?(kon|kaun) (ho|hain)/, "who-norm"],
  [/^how (are|r) (you|u)( doing| today)?$/, "how-are-you"],
  [/^where (are|r) (you|u)( guys)?$/, "where"],
  [/^(what|how) (can|do) (you|u) help/, "services"],
  [
    /^(how long|how much time|how many (days|weeks)|kitn[aei] (time|din|waqt))( does it take| will it take| it takes| lag\w* .*)?$/,
    "speed",
  ],
];

/** One spelling for words that mean the same thing here. */
const SAME: Record<string, string> = {
  websites: "website",
  site: "website",
  sites: "website",
  webpage: "website",
  web: "website",
  wesite: "website",
  webiste: "website",
  websit: "website",
  cost: "price",
  costs: "price",
  pricing: "price",
  prices: "price",
  charges: "price",
  charge: "price",
  rate: "price",
  rates: "price",
  fee: "price",
  fees: "price",
  qeemat: "price",
  keemat: "price",
  quote: "price",
  quotation: "price",
  kitna: "price",
  kitne: "price",
  paise: "price",
  paisay: "price",
  budget: "price",
  videos: "video",
  vid: "video",
  vedio: "video",
  vidoe: "video",
  reels: "reel",
  shorts: "reel",
  tiktoks: "reel",
  bot: "chatbot",
  bots: "chatbot",
  chatbots: "chatbot",
  automated: "automation",
  automate: "automation",
  automations: "automation",
  artificial: "ai",
  logos: "logo",
  branding: "brand",
  brands: "brand",
  designs: "design",
  designer: "design",
  designing: "design",
  application: "app",
  apps: "app",
  softwares: "software",
  advertising: "ads",
  advertisement: "ads",
  ad: "ads",
  advertise: "ads",
  shop: "store",
  ecommerce: "store",
  stores: "store",
  shopping: "store",
  portfolio: "work",
  projects: "project",
  examples: "example",
  samples: "sample",
  kaam: "work",
  revisions: "changes",
  revision: "changes",
  change: "changes",
  modifications: "changes",
  days: "time",
  weeks: "time",
  duration: "time",
  timeline: "time",
  deadline: "time",
  waqt: "time",
  long: "time",
  refunds: "refund",
  refunded: "refund",
  moneyback: "refund",
  wapas: "refund",
  phone: "number",
  mobile: "mobile",
  whatsap: "whatsapp",
  watsapp: "whatsapp",
  whatapp: "whatsapp",
  wa: "whatsapp",
  salam: "hello",
  assalam: "hello",
  assalamualaikum: "hello",
  aoa: "hello",
  hi: "hello",
  hey: "hello",
  helo: "hello",
  hellow: "hello",
  shukriya: "thank",
  thanks: "thank",
  thx: "thank",
  ty: "thank",
  located: "location",
  based: "location",
  kahan: "location",
  office: "location",
  founders: "founder",
  owner: "founder",
  owners: "founder",
  ceo: "founder",
  malik: "founder",
  meeting: "call",
  appointment: "call",
  zoom: "call",
  pay: "payment",
  paying: "payment",
  payments: "payment",
  deposit: "advance",
  testimonials: "reviews",
  testimonial: "reviews",
  review: "reviews",
  rating: "reviews",
  ratings: "reviews",
};
/** Cuts common endings, so "designing" and "designs" meet. */
const stem = (w: string) => (w.length > 4 ? w.replace(/(ing|ers|ed|es|s)$/, "") : w);
/** The words of a text that carry meaning, in one spelling. */
export function words(text: string) {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => SAME[w] || w)
    .filter((w) => !STOP.has(w))
    .map((w) => stem(w));
}
/** True when two words differ by one letter added, missing, wrong or swapped. */
function near(a: string, b: string) {
  if (a === b) return true;
  if (a.length < 5 || Math.abs(a.length - b.length) > 1 || a[0] !== b[0]) return false;
  let i = 0,
    j = 0,
    miss = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) {
      i++;
      j++;
      continue;
    }
    if (++miss > 1) return false;
    if (a.length === b.length && a[i] === b[j + 1] && a[i + 1] === b[j]) {
      i += 2;
      j += 2;
    } else if (a.length > b.length) i++;
    else if (b.length > a.length) j++;
    else {
      i++;
      j++;
    }
  }
  return miss + (a.length - i) + (b.length - j) <= 1;
}

type Doc = { a: Answer; q: Set<string>; k: Set<string>; raw: string };
export type Index = { docs: Doc[]; idf: Map<string, number> };
/** Prepares the answers once. A rare word counts more than one that is in every answer. */
export function build(list: Answer[]): Index {
  const docs = list.map((a) => ({
    a,
    q: new Set(words(a.q)),
    k: new Set(words(a.k)),
    raw: a.q.toLowerCase().replace(/[^a-z0-9 ]/g, ""),
  }));
  const df = new Map<string, number>();
  docs.forEach((d) => new Set([...d.q, ...d.k]).forEach((w) => df.set(w, (df.get(w) || 0) + 1)));
  return { docs, idf: new Map([...df].map(([w, n]) => [w, Math.log(1 + list.length / n)])) };
}

export type Found = { answer: Answer | null; also: Answer[] };
/**
 * The best answer, or null when nothing fits well enough, with up to three others that come close.
 * `topic` is what the last answer was about and gives a small advantage.
 */
export function find(index: Index, text: string, topic?: string): Found {
  const raw = text
    .toLowerCase()
    .replace(/[^a-z0-9 ]/g, "")
    .trim();
  const phrase = PHRASES.find(([re]) => re.test(raw));
  if (phrase && raw.split(" ").length < 8) {
    const d = index.docs.find((x) => x.a.id === phrase[1]);
    if (d) return { answer: d.a, also: [] };
  }
  const typed = [...new Set(words(text))].slice(0, 24);
  const known = typed.map((w) =>
    index.idf.has(w) ? w : [...index.idf.keys()].find((x) => near(w, x)) || "",
  );
  const total = known.reduce((s, w) => s + (w ? index.idf.get(w)! : 3), 0) || 1;
  const list = index.docs
    .map((d) => {
      if (raw && d.raw === raw) return { d, s: 99, cover: 1 };
      let s = 0,
        got = 0;
      known.forEach((w) => {
        if (!w) return;
        const v = index.idf.get(w)!;
        if (d.q.has(w)) {
          s += v * 1.7;
          got += v;
        } else if (d.k.has(w)) {
          s += v;
          got += v;
        }
      });
      // Short, exact questions win over long ones that merely contain the word.
      const inQ = known.filter((w) => w && d.q.has(w)).length;
      s *= 0.75 + 0.25 * (inQ / Math.max(1, d.q.size));
      if (topic && d.a.topic === topic && s > 0) s *= 1.25;
      if (d.a.id.startsWith("sub-") || d.a.id.startsWith("how-")) s *= 0.86;
      return { d, s, cover: got / total };
    })
    .filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s);
  const best = list[0];
  const ok = best && (best.s >= 99 || (best.cover >= 0.42 && best.s >= 2.2));
  const also = list.slice(ok ? 1 : 0, ok ? 4 : 3).map((x) => x.d.a);
  return { answer: ok ? best.d.a : null, also };
}
