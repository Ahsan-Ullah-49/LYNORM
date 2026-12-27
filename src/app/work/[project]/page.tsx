import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Clip } from "@/components/ui/Clip";
import { Flips } from "@/components/work/Flips";
import { Close } from "@/components/ui/Close";
import { Edge } from "@/components/ui/Edge";
import { plates, serviceColors } from "@/content/service-colors";
import { categories, getProject, projects } from "@/content/projects";
import { getService } from "@/content/services";
import { at, crumbsLd, ids, Ld, meta } from "@/lib/seo";

/** Only the projects in src/content/projects.ts have a page. Anything else is a 404. */
export const dynamicParams = false;
export const generateStaticParams = () => projects.map((p) => ({ project: p.slug }));
type Props = { params: Promise<{ project: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = getProject((await params).project);
  if (!p) return {};
  return meta({
    title: `${p.sample ? "Sample: " : p.concept ? "Concept: " : ""}${p.name}, ${p.type}`,
    description: `${p.sample ? "Sample project. " : ""}${p.line}${p.concept ? ` ${p.concept}` : p.sample ? "" : ` ${p.type} by LYNORM. See what was needed and what we made.`}`,
    path: `/work/${p.slug}`,
    image: { url: p.cover.src, width: p.cover.w, height: p.cover.h, alt: p.cover.alt },
    // Samples and concepts stay out of search results.
    robots: p.sample || p.concept ? { index: false, follow: true } : undefined,
  });
}

/** One template for every project page. Sample projects are labeled as samples. */
export default async function ProjectPage({ params }: Props) {
  const p = getProject((await params).project);
  if (!p) notFound();
  const next = projects[(projects.indexOf(p) + 1) % projects.length];
  const s = getService(p.service)!,
    [face, ink] = serviceColors[p.service],
    [nf, ni] =
      serviceColors[next.service][0] === "#cfe3f2" ? plates[0] : serviceColors[next.service];
  const shape =
    p.cover.h > p.cover.w * 1.2 ? "tall" : p.cover.h > p.cover.w * 0.8 ? "square" : "wide";
  return (
    <>
      <section className={`sec page-head pj-head pj-${shape}`} data-ground="deep" data-tone="deep">
        <div className="wrap">
          <div className="pj-words">
            <nav aria-label="Breadcrumb" className="crumb small">
              <Link className="link link-quiet" href="/work">
                Work
              </Link>
              <span aria-hidden>/</span>
              <Link className="link link-quiet" href={`/work?type=${p.category}`}>
                {categories.find((c) => c.id === p.category)!.name}
              </Link>
            </nav>
            <h1 className="title">
              <span className="ml">
                <span>{p.name}</span>
              </span>
            </h1>
            <p className="lead">{p.line}</p>
            {p.sample && (
              <p className="sample-note small">
                Sample project. This business is not real. We made it to show our style.
              </p>
            )}
            {p.concept && <p className="sample-note small">{p.concept}</p>}
            {p.note && <p className="sample-note small">{p.note}</p>}
            {p.live && (
              <a className="btn btn-main" href={p.live} target="_blank" rel="noopener noreferrer">
                {p.concept ? "Open the redesign" : "Open the website"}
              </a>
            )}
          </div>
          <div
            className="pj-cover slab"
            data-scrub="through"
            style={{ "--face": face, "--ink": ink } as React.CSSProperties}
          >
            <div className="pj-in">
              {p.video ? (
                <Clip src={p.video.src} poster={p.video.poster} label={`${p.name} clip`} />
              ) : (
                <>
                  <Image
                    src={p.cover.src}
                    alt={p.cover.alt}
                    width={p.cover.w}
                    height={p.cover.h}
                    sizes={
                      shape === "wide"
                        ? "(min-width: 1552px) 1440px, 100vw"
                        : "(min-width: 900px) 44vw, 100vw"
                    }
                    quality={84}
                    priority
                  />
                  {p.shots[0] && <Flips back={p.shots[0]} color={face} />}
                </>
              )}
            </div>
          </div>
        </div>
      </section>
      <section className="sec pj-need" data-tone="wine" aria-labelledby="need">
        <Edge />
        <div className="wrap">
          <h2 id="need" className="lead">
            What was needed
          </h2>
          <p className="fit">
            <span data-scrub="through">{p.need}</span>
          </p>
        </div>
      </section>
      <section className="sec pj-made" data-tone="flip" aria-labelledby="made">
        <Edge />
        <div className="wrap pj-made-in">
          <h2 id="made" className="head" data-lines>
            What we made
          </h2>
          <ol className="pj-blocks" data-scrub="enter">
            {p.made.map((m, i) => (
              <li
                key={m}
                style={
                  {
                    "--i": i,
                    "--face": plates[(i + 1) % 4][0],
                    "--ink": plates[(i + 1) % 4][1],
                  } as React.CSSProperties
                }
              >
                <p>{m}</p>
              </li>
            ))}
          </ol>
          <dl className="pj-facts">
            <div>
              <dt>Type</dt>
              <dd>{p.type}</dd>
            </div>
            <div>
              <dt>Service</dt>
              <dd>
                <Link className="link-in" href={`/services/${s.slug}`}>
                  {s.name}
                </Link>
              </dd>
            </div>
            {p.state && (
              <div>
                <dt>Status</dt>
                <dd>{p.state}</dd>
              </div>
            )}
            <div>
              <dt>Tools</dt>
              <dd>{p.tools.join(", ")}</dd>
            </div>
            <div>
              <dt>Made by</dt>
              <dd>{p.people}</dd>
            </div>
          </dl>
        </div>
      </section>
      <section className="sec pj-shots" data-tone="chalk" aria-labelledby="look">
        <Edge />
        <div className="wrap">
          <h2 id="look" className="head" data-lines>
            A closer look
          </h2>
          {[...(p.video ? [p.cover] : []), ...p.shots].map((x) => (
            <div
              key={x.src}
              className="pj-shot slab"
              data-scrub="enter"
              style={{ "--face": face, "--ink": ink } as React.CSSProperties}
            >
              <Image
                src={x.src}
                alt={x.alt}
                width={x.w}
                height={x.h}
                sizes="(min-width: 1552px) 1440px, 100vw"
                quality={84}
              />
            </div>
          ))}
        </div>
      </section>
      <Link
        href={`/work/${next.slug}`}
        className="sv-next pj-next"
        data-tone="deep"
        style={{ "--face": nf, "--ink": ni } as React.CSSProperties}
      >
        <span className="sv-next-in">
          <span>Next project</span>
          <span className="title">{next.name}</span>
          <span>{next.type}</span>
          <i aria-hidden />
        </span>
        <span className="pj-next-pic" data-scrub="enter">
          <Image
            src={next.cover.src}
            alt=""
            width={next.cover.w}
            height={next.cover.h}
            sizes="(min-width: 900px) 44vw, 100vw"
            quality={82}
          />
        </span>
      </Link>
      <Close title="Have something like this in mind?" topic={s.ask} />
      {!p.sample && !p.concept && (
        <Ld
          graph={[
            {
              "@type": "CreativeWork",
              name: p.name,
              description: p.line,
              url: at(`/work/${p.slug}`),
              image: [p.cover, ...p.shots].map((x) => at(x.src)),
              genre: p.type,
              creator: { "@id": ids.org },
            },
            crumbsLd(["Work", "/work"], [p.name, `/work/${p.slug}`]),
          ]}
        />
      )}
    </>
  );
}
