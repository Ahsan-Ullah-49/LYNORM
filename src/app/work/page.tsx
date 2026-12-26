import { getImageProps } from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { Close } from "@/components/ui/Close";
import { Edge } from "@/components/ui/Edge";
import { HeroScene } from "@/components/ui/HeroScene";
import { LiveSites } from "@/components/work/LiveSites";
import { AllWork, WorkList } from "@/components/work/WorkList";
import { categories, projects } from "@/content/projects";
import { liveSites } from "@/content/site";
import { at, crumbsLd, Ld, meta, pageLd } from "@/lib/seo";

/** Projects that are not samples. Search engines only hear about these. */
const real = projects.filter((p) => !p.sample);
/** The blocks of the wall: the client websites, then every wide picture of the projects. */
const covers = [0, 1].flatMap((nth) => [
  ...liveSites.map((s) => ({
    src: `/live/${s.key}-wide-${nth}.webp`,
    href: `#${s.key}`,
    name: s.name,
    type: "Client website, live",
  })),
  ...projects.flatMap((p) => {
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
  description: `Websites, software, AI automation, video editing and graphic design by LYNORM. See what each project needed and what we made.${real.length < projects.length ? " Includes sample projects." : ""}`,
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
            Start with two client websites you can open right now. Everything else is sorted by
            type.
          </p>
        </div>
      </section>
      <section className="sec" data-tone="wine" aria-labelledby="live">
        <Edge />
        <div className="wrap">
          <div className="split-head">
            <h2 id="live" className="head" data-lines>
              Built for clients, live today
            </h2>
          </div>
          <LiveSites />
        </div>
      </section>
      <section className="sec work-sec" data-tone="flip" aria-labelledby="pl">
        <Edge />
        <div className="wrap">
          <div className="work-top">
            <h2 id="pl" className="head" data-lines>
              By type of work
            </h2>
            {samples && (
              <p className="lead">
                Everything tagged Sample is invented. It holds the place until client work goes in.
              </p>
            )}
          </div>
          <Suspense fallback={<AllWork />}>
            <WorkList />
          </Suspense>
        </div>
      </section>
      <Close title="Have something like this in mind?" />
      <Ld
        graph={[
          pageLd("CollectionPage", seo.path, seo.title, seo.description, {
            mainEntity: {
              "@type": "ItemList",
              itemListElement: [
                ...liveSites.map((x) => ({ name: x.name, url: x.url })),
                ...real.map((p) => ({ name: p.name, url: at(`/work/${p.slug}`) })),
              ].map((x, i) => ({ "@type": "ListItem", position: i + 1, ...x })),
            },
          }),
          crumbsLd(["Work", seo.path]),
        ]}
      />
    </>
  );
}
