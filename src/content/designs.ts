/**
 * Single designs and ads. All of them are on the Work page and on the page of their `service`, the ones
 * with `home: true` also on the home page. Pictures: public/design.
 * `client` names the business a design was made for. Without it the design is a sample of ours with an
 * invented brand, and the page says so. Never put in work that somebody else has made.
 */
export type Design = {
  file: string;
  name: string;
  kind: string;
  client?: string;
  /** The service page it belongs to */
  service: "graphic-design" | "digital-marketing" | "social-media-management";
  home?: boolean;
  w: number;
  h: number;
  alt: string;
};
export const designs: Design[] = [
  {
    file: "tarro-cans",
    name: "Tarro cans",
    kind: "Packaging design",
    service: "graphic-design",
    home: true,
    w: 1500,
    h: 1200,
    alt: "Three drink cans in lime, orange and plum on orange steps with cut fruit",
  },
  {
    file: "tarro-poster",
    name: "Cold can. No rush.",
    kind: "Poster design",
    service: "graphic-design",
    home: true,
    w: 1080,
    h: 1350,
    alt: "Poster with a wet orange can in front of large letters and flying orange slices",
  },
  {
    file: "tarro-ads",
    name: "Lime and mint launch",
    kind: "Digital marketing campaign",
    service: "digital-marketing",
    home: true,
    w: 1200,
    h: 1200,
    alt: "An Instagram ad on a phone, a search ad and a landing page for the same drink",
  },
  {
    file: "tarro-feed",
    name: "A month of posts",
    kind: "Social media management",
    service: "social-media-management",
    home: true,
    w: 1080,
    h: 1350,
    alt: "Phone with the Instagram feed of a drink brand and a plan for the week",
  },
  {
    file: "orion-education",
    name: "Study in Australia",
    kind: "Social post",
    service: "graphic-design",
    client: "Orion Education",
    w: 1080,
    h: 1080,
    alt: "Post for Orion Education about studying in Australia, with a student in front of Sydney",
  },
  {
    file: "thumb-desk",
    name: "Desk under $100",
    kind: "YouTube thumbnail",
    service: "graphic-design",
    w: 1280,
    h: 720,
    alt: "Yellow and black video thumbnail with a drawn desk and screen",
  },
  {
    file: "post-cup",
    name: "Second cup is free",
    kind: "Social post",
    service: "graphic-design",
    w: 1080,
    h: 1080,
    alt: "Cafe post with a red coffee cup and a weekday offer",
  },
  {
    file: "story-coast",
    name: "Three quiet days",
    kind: "Travel ad",
    service: "graphic-design",
    w: 1080,
    h: 1350,
    alt: "Travel ad with the sea at sunset in an arch",
  },
  {
    file: "ad-tiles",
    name: "See the floor first",
    kind: "Display ad",
    service: "digital-marketing",
    w: 1280,
    h: 720,
    alt: "Dark blue ad for a tile store with a pattern of tiles",
  },
];
