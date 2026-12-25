import Image from "next/image";
import Link from "next/link";
import { projects } from "@/content/projects";
import { liveSites } from "@/content/site";

type Pic = { key: string; href: string; src: string; w: number; h: number };
/** The cover of one project, or nothing if the project was removed. */
const pick = (slug: string): Pic[] => {
  const p = projects.find((x) => x.slug === slug);
  return p
    ? [{ key: p.slug, href: `/work/${p.slug}`, src: p.cover.src, w: p.cover.w, h: p.cover.h }]
    : [];
};
/** Client work is on top of the pile. The rest is a mix of shapes from the list below. */
const pics: Pic[] = [
  ...liveSites.map((s) => ({
    key: s.key,
    href: `#${s.key}`,
    src: `/live/${s.key}-wide-0.webp`,
    w: 1440,
    h: 900,
  })),
  ...[
    "korrin-tiles",
    "fennimoor",
    "brasswick",
    "low-tide",
    "long-table",
    "stokkline",
    "norrelby",
    "paceyard",
  ].flatMap(pick),
];

/** The opening of the Work page: a pile of pictures that scrolling deals out over the table. The list below holds the same work, so this is decoration for a reader. */
export function Pile() {
  return (
    <div className="pile" aria-hidden>
      {pics.map((p, i) => (
        <Link
          key={p.key}
          href={p.href}
          tabIndex={-1}
          className={`pile-card pile-${i}`}
          style={
            { "--i": i, "--n": pics.length, aspectRatio: `${p.w} / ${p.h}` } as React.CSSProperties
          }
        >
          <span className="pile-in">
            <Image
              src={p.src}
              alt=""
              width={p.w}
              height={p.h}
              sizes="(min-width: 900px) 30vw, 60vw"
              quality={80}
              priority={i < 2}
            />
          </span>
        </Link>
      ))}
    </div>
  );
}
