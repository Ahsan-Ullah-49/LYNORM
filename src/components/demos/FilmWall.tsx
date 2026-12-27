import Image from "next/image";
import Link from "next/link";
import { films } from "@/content/films";

/** Pictures from three real videos, standing one in front of the other. The names are slugs in films.ts. */
const wall = ["no-faking", "sage-burke-surfing", "talking-reel"];

/** The video card on the home page. It leans towards the pointer and opens the videos on the Work page. */
export function FilmWall() {
  return (
    <Link
      href="/work#films-title"
      className="fw"
      data-world="film"
      data-wave="inside"
      data-tilt
      data-label="View"
      aria-label="See the videos we edited"
    >
      {wall.map((slug) => {
        const f = films.find((x) => x.slug === slug);
        return (
          f && (
            <span key={slug} className="fw-pic">
              <Image
                src={`/films/${slug}.webp`}
                alt=""
                width={f.w}
                height={f.h}
                sizes="(min-width: 1080px) 42vw, 80vw"
                quality={82}
              />
            </span>
          )
        );
      })}
    </Link>
  );
}
