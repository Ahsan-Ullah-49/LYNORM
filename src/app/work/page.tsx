import { getImageProps } from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { Close } from "@/components/ui/Close";
import { Edge } from "@/components/ui/Edge";
import { HeroScene } from "@/components/ui/HeroScene";
import { Designs } from "@/components/work/Designs";
import { Films } from "@/components/work/Films";
import { LiveSites } from "@/components/work/LiveSites";
import { AllWork, WorkList } from "@/components/work/WorkList";
import { designs } from "@/content/designs";
import { films } from "@/content/films";
import { categories, projects, realProjects } from "@/content/projects";
import { liveSites } from "@/content/site";
import { at, crumbsLd, Ld, meta, pageLd } from "@/lib/seo";

/** The blocks of the wall: the websites that can be opened, then every wide picture of the other projects. */
const covers = [0, 1].flatMap((nth) => [
  ...liveSites.map((s) => ({
    src: `/live/${s.key}-wide-${nth}.webp`,
    href: `#${s.key}`,
    name: s.name,
    type: s.line,
  })),
  ...projects
    .filter((p) => !liveSites.some((s) => s.key === p.slug))
    .flatMap((p) => {
      const pic = [p.cover, ...p.shots].filter((x) => x.w > x.h)[nth],
        type = categories.find((c) => c.id === p.category)?.name ?? "";
      return pic
        ? [
            {
              src: pic.src,
              href: `/work/${p.slug}`,
              name: p.name,
              type: p.sample ? `${type}, sample` : type,
            },
          ]
        : [];
    }),
]);
/** Address of a picture at the size the wall needs. */
const small = (src: string) =>
  getImageProps({ src, alt: "", width: 828, height: 518, quality: 84 }).props.srcSet!.split(" ")[0];
const seo = {
  title: "Our Work in Web, AI, Video and Design",
  description: `Websites, software, AI automation, video editing and graphic design by LYNORM. See what each project needed and what we made.${projects.some((p) => p.sample) ? " Includes sample projects." : ""}`,
  path: "/work",
  og: "work",
};
export const metadata = meta(seo);

/** Work page: live websites first, then every project with a filter by type. */
export default function Work() {
  const samples = projects.some((p) => p.sample);
  return (
    <>
      <section className="sec wo" data-ground="deep" data-tone="deep" data-hero>
        <HeroScene kind="wall" className="wo-wall" />
        <div className="wo-tags" aria-hidden>
          {covers.map((c) => (
            <Link key={c.src} href={c.href} tabIndex={-1} data-src={small(c.src)}>
              <strong>{c.name}</strong>
              <span>{c.type}</span>
            </Link>
          ))}
        </div>
        <div className="wrap wo-words">
          <h1 className="wo-title">
            <span className="ml">
              <span>Our work</span>
            </span>
          </h1>
          <p className="lead">
            Websites, software, AI, videos and designs. See what each one needed and what we made.
          </p>
        </div>
      </section>
      <section className="sec" data-tone="wine" aria-labelledby="live">
        <Edge />
        <div className="wrap">
          <div className="split-head">
            <h2 id="live" className="head" data-lines>
              Open these websites now
            </h2>
          </div>
          <LiveSites />
        </div>
      </section>
      {films.length > 0 && (
        <section className="sec" data-tone="plaster" aria-labelledby="films-title">
          <Edge />
          <div className="wrap">
            <h2 id="films-title" className="head films-title" data-lines>
              Videos we edited
            </h2>
            <Films films={films} filter />
          </div>
        </section>
      )}
      <section className="sec" data-tone="wine" aria-labelledby="designs-title">
        <Edge />
        <div className="wrap">
          <h2 id="designs-title" className="head films-title" data-lines>
            Designs and ads
          </h2>
          <Designs items={designs} />
        </div>
      </section>
      <section className="sec work-sec" data-tone="flip" aria-labelledby="pl">
        <Edge />
        <div className="wrap">
          <div className="work-top">
            <h2 id="pl" className="head" data-lines>
              All projects
            </h2>
            {samples && (
              <p className="lead">
                Some projects here say Sample. We made them up to show our style. We will change
                them for real ones soon.
              </p>
            )}
          </div>
          <Suspense fallback={<AllWork />}>
            <WorkList />
          </Suspense>
        </div>
      </section>
      <Close title="Want something like this?" />
      <Ld
        graph={[
          pageLd("CollectionPage", seo.path, seo.title, seo.description, {
            mainEntity: {
              "@type": "ItemList",
              itemListElement: realProjects.map((p, i) => ({
                "@type": "ListItem",
                position: i + 1,
                name: p.name,
                url: at(`/work/${p.slug}`),
              })),
            },
          }),
          crumbsLd(["Work", seo.path]),
        ]}
      />
    </>
  );
}
