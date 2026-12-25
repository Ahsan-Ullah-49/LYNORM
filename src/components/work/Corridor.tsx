import { HeroScene } from "@/components/ui/HeroScene";
import { projects } from "@/content/projects";
import { liveSites } from "@/content/site";

/** Everything the passage shows. Client websites come twice, so one of them is always close. */
const live = liveSites.map((s) => ({
    src: `/live/${s.key}-wide-0.webp`,
    href: `#${s.key}`,
    name: s.name,
    w: 1440,
    h: 900,
  })),
  made = projects.map((p) => ({
    src: p.cover.src,
    href: `/work/${p.slug}`,
    name: p.name,
    w: p.cover.w,
    h: p.cover.h,
  }));
const pics = [...live, ...made.slice(0, 6), ...live, ...made.slice(6)];

/**
 * The opening of the Work page: a passage of pictures that leads through the title. The page below lists
 * the same work, so for a reader this is decoration.
 */
export function Corridor() {
  return (
    <div className="co" data-pics={JSON.stringify(pics)} aria-hidden>
      <HeroScene kind="corridor" className="co-scene" />
      <span className="co-label" data-label data-on="false" />
      {/* The scene presses these, so the page change stays the same as everywhere. */}
      <div hidden>
        {[...new Map(pics.map((p) => [p.href, p])).values()].map((p) => (
          <a key={p.href} href={p.href} tabIndex={-1}>
            {p.name}
          </a>
        ))}
      </div>
    </div>
  );
}
