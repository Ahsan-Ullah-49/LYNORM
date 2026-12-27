import made from "./films.json";

/** The groups on the video page, in the order of the buttons. */
export const filmKinds = [
  { id: "business", name: "Business reels" },
  { id: "brand", name: "Brand videos" },
  { id: "gaming", name: "Gaming" },
  { id: "estate", name: "Real estate" },
  { id: "music", name: "Music and rap" },
] as const;
export type FilmKind = (typeof filmKinds)[number]["id"];

export type Film = {
  slug: string;
  name: string;
  /** What it is, in two or three words */
  type: string;
  kind: FilmKind;
  /** Order on the home page. The first two whose pictures or files are ready are shown there. */
  home?: number;
  /** The part after "v=" in the YouTube address. With it the picture gets a Watch button. */
  youtube?: string;
  /** Size of the picture or the video, from films.json */
  w: number;
  h: number;
  /** Length. Only there when the video files themselves are in public/films. */
  seconds?: number;
};

/**
 * Videos the team has edited. A video shows on the site as soon as films.json has its size. There are two ways:
 *   A. YouTube: a still picture as public/films/<slug>.webp, its size in films.json, and the id of the
 *      video in `youtube` below. Without the id only the picture shows.
 *   B. Files: put the original in scripts/art/raw/videos (never pushed), named as in `from`, and run
 *      node scripts/art/films.mjs. That makes a silent loop, a full version and a still picture.
 */
export const filmPlan: (Omit<Film, "w" | "h" | "seconds"> & { from: string })[] = [
  {
    slug: "blacmagik-finger-tape",
    from: "BlacMagik Finger Tape.mp4",
    name: "BlacMagik Finger Tape",
    type: "Product reel",
    kind: "brand",
    home: 1,
  },
  {
    slug: "reel-end",
    from: "Reel End.mp4",
    name: "Reel End",
    type: "Reel with captions",
    kind: "business",
    home: 2,
  },
  {
    slug: "seven-signs",
    from: "Reel 2.mp4",
    name: "7 signs your body needs help",
    type: "Reel with captions",
    kind: "business",
    home: 3,
  },
  {
    slug: "one-cup",
    from: "Reel 1.mp4",
    name: "Drink one cup",
    type: "Reel with captions",
    kind: "business",
    home: 4,
  },
  {
    slug: "talking-reel",
    from: "3rd Reel.mp4",
    name: "Talking reel",
    type: "Reel for social media",
    kind: "business",
  },
  {
    slug: "sage-burke-surfing",
    from: "Sage Burke Surfing.mp4",
    name: "Sage Burke Surfing",
    type: "Video intro",
    kind: "brand",
  },
  {
    slug: "no-faking",
    from: "HW no faking Landscape.mp4",
    name: "No Faking",
    type: "Brand video",
    kind: "brand",
  },
  {
    slug: "cinematic-promo",
    from: "Cinematic Promo.mp4",
    name: "Cinematic Promo",
    type: "Promo video",
    kind: "brand",
  },
  {
    slug: "cod-warzone",
    from: "COD Warzone Short .mp4",
    name: "Call of Duty Warzone",
    type: "Gaming short",
    kind: "gaming",
  },
  {
    slug: "real-estate",
    from: "Real Estate.mp4",
    name: "Real estate tour",
    type: "Property video",
    kind: "estate",
  },
  { slug: "raptv", from: "RapTV 86.mp4", name: "RapTV", type: "Music news reel", kind: "music" },
];

const sizes = made as Record<string, { w: number; h: number; seconds?: number } | undefined>;
/** Videos that can be shown. */
export const films: Film[] = filmPlan.flatMap(({ slug, name, type, kind, home, youtube }) => {
  const size = sizes[slug];
  return size ? [{ slug, name, type, kind, home, youtube, ...size }] : [];
});
export const homeFilms = films
  .filter((f) => f.home)
  .sort((a, b) => a.home! - b.home!)
  .slice(0, 2);
