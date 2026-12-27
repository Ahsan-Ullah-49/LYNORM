import Image from "next/image";
import Link from "next/link";
import { Roll } from "@/components/ui/Roll";
import { Designs } from "@/components/work/Designs";
import { Films } from "@/components/work/Films";
import { designs } from "@/content/designs";
import { homeFilms } from "@/content/films";
import { getProject } from "@/content/projects";

/**
 * Our work on the home page: the school software large, two reels beside it, then designs and ads in one
 * row. The other websites are on the Work page. What shows here is set by `home` in src/content/films.ts
 * and src/content/designs.ts.
 */
export function Works() {
  const soft = getProject("school-software")!;
  return (
    <section
      className="sec job-sec"
      data-ground="lacquer"
      data-tone="lacquer"
      aria-labelledby="work-title"
    >
      <div className="wrap">
        <h2 id="work-title" className="job-title" data-scrub="enter" aria-label="Our work">
          <span aria-hidden>Our</span> <span aria-hidden>work</span>
        </h2>
        <div className="job-lead">
          <p className="lead">Software, reels, designs and ads. More of it is on the work page.</p>
          <Link className="btn btn-main" href="/work">
            <Roll>See all our work</Roll>
          </Link>
        </div>
        <div className="job-grid">
          <article className="job job-a" data-scrub="enter">
            <Link href={`/work/${soft.slug}`} className="job-link" data-label="View" data-tilt>
              <span className="job-pic">
                <Image
                  src={soft.cover.src}
                  alt={soft.cover.alt}
                  width={soft.cover.w}
                  height={soft.cover.h}
                  sizes="(min-width: 900px) 56vw, 100vw"
                />
              </span>
              <span className="job-text">
                <h3>{soft.name}</h3>
                <span>{soft.type}</span>
              </span>
            </Link>
          </article>
          <div className="job job-b" data-scrub="enter">
            <Films films={homeFilms} />
          </div>
          <div className="job job-c" data-scrub="enter">
            <Designs items={designs.filter((d) => d.home)} link />
          </div>
        </div>
      </div>
    </section>
  );
}
