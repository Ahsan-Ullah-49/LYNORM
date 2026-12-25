/** Lists what is still missing before the site goes live. Run: npm run check:launch */
import { readFileSync } from "node:fs";
import nextEnv from "@next/env";
import { founders, reviews } from "../src/content/about";
import { projects } from "../src/content/projects";
import { site } from "../src/content/site";

nextEnv.loadEnvConfig(process.cwd(), false, { info: () => {}, error: console.error });
const env = process.env;
const must: [boolean, string][] = [
  [site.phones.length > 0, "WhatsApp number (src/content/site.ts)"],
  [
    Boolean(site.legal.businessName && site.legal.address && site.legal.country),
    "Legal name, address and country, for the legal pages (src/content/site.ts)",
  ],
  [Boolean(site.legal.refundDays), "Days to send a refund (src/content/site.ts)"],
  [
    Boolean(site.legal.cancelBeforeStart),
    "Rule for canceling before work begins (src/content/site.ts)",
  ],
  [Boolean(site.legal.freeFixDays), "Days of free fixes after delivery (src/content/site.ts)"],
  [
    Boolean(site.legal.keepMonths && site.legal.law),
    "Months to keep old messages, and the law that applies (src/content/site.ts)",
  ],
  [
    !readFileSync("src/app/refund/page.tsx", "utf8").includes("[Rule for refunds after approval"),
    "Rule for refunds after approval (src/app/refund/page.tsx)",
  ],
  [
    !projects.some((p) => p.sample),
    `Real projects. ${projects.filter((p) => p.sample).length} are still samples (src/content/projects.ts)`,
  ],
  [reviews.length > 0, "Real reviews (src/content/about.ts)"],
  [founders.every((f) => f.photo), "Founder photos (src/content/about.ts)"],
  [
    Boolean(env.SMTP_USER && env.SMTP_PASS),
    "Email sending, SMTP_USER and SMTP_PASS (.env.local or hosting panel)",
  ],
  [
    env.NEXT_PUBLIC_HIDE_PLACEHOLDERS === "1",
    "NEXT_PUBLIC_HIDE_PLACEHOLDERS=1, so empty sections are hidden",
  ],
  [
    /^[12]$/.test(env.TRUST_PROXY || ""),
    "TRUST_PROXY=1 on Hostinger, so message limits apply per visitor",
  ],
  [
    /^(\/|[A-Z]:)/.test(env.LEADS_DIR || "") && !/public/i.test(env.LEADS_DIR || ""),
    "LEADS_DIR: a full path outside the app and outside any public folder",
  ],
];
const nice: [boolean, string][] = [
  [
    site.social.every((s) => s.url),
    `Social links: ${site.social
      .filter((s) => !s.url)
      .map((s) => s.name)
      .join(", ")}`,
  ],
  [site.phones.length > 0, "Phone number as people should read it"],
  [Boolean(site.bookingUrl), "Booking link for calls"],
  [Boolean(env.SHEET_WEBHOOK_URL && env.SHEET_WEBHOOK_SECRET), "Google Sheet copy of messages"],
  [Boolean(env.NEXT_PUBLIC_GA_ID), "Google Analytics ID"],
  [Boolean(env.NEXT_PUBLIC_META_PIXEL_ID), "Meta Pixel ID"],
  [Boolean(env.NEXT_PUBLIC_GOOGLE_VERIFICATION), "Google Search Console code"],
];
const show = (title: string, list: [boolean, string][]) => {
  const open = list.filter(([ok]) => !ok);
  console.log(`\n${title}: ${open.length ? "" : "nothing"}`);
  open.forEach(([, t]) => console.log(`  - ${t}`));
  return open.length;
};
const left = show("Needed before launch", must);
show("Can be added later", nice);
console.log(
  "\nAlso confirm by hand: the 100+ clients and 1,000+ projects, Fiverr level, the terms and refund pages, and permission for each project shown.\n",
);
process.exitCode = left ? 1 : 0;
