import Image from "next/image";
import Link from "next/link";
import { Close } from "@/components/Close";
import { Faq } from "@/components/Faq";
import { Founders } from "@/components/Founders";
import { ProjectCard } from "@/components/ProjectCard";
import { FilmDemo } from "@/components/demos/FilmDemo";
import { FlowDemo } from "@/components/demos/FlowDemo";
import { WebDemo } from "@/components/demos/WebDemo";
import { Process } from "@/components/home/Process";
import { Reviews } from "@/components/home/Reviews";
import { ServiceList } from "@/components/home/ServiceList";
import { Edge } from "@/components/ui/Edge";
import { AskMark } from "@/components/ui/AskMark";
import { Prop } from "@/components/ui/Prop";
import { Record } from "@/components/ui/Record";
import { Roll } from "@/components/ui/Roll";
import { TalkLink } from "@/components/ui/TalkLink";
import { clients, homeQuestions, reviews } from "@/content/about";
import { getProject } from "@/content/projects";
import { getService, leadServices, services } from "@/content/services";
import { hero, liveSites, site } from "@/content/site";
import { faqLd, Ld, meta, pageLd } from "@/lib/seo";

export const metadata = meta({ description: site.description, path: "/" });

/** Projects shown on the home page. */
const picks = ["korrin-tiles", "long-table", "harbenfield-stays", "low-tide", "norrelby"].map((s) =>
  getProject(s)!,
);

/** One lead service on the home page: its words, a working demonstration and links. */
function Chapter({
  slug,
  children,
  tone,
  title,
}: {
  slug: string;
  children: React.ReactNode;
  tone: "chalk" | "wine" | "deep";
  title: string;
}) {
  const s = getService(slug)!;
  const n = leadServices.findIndex((x) => x.slug === slug) + 1;
  return (
    <section
      className={`sec chapter ch-${n}`}
      data-ground={tone}
      data-tone={tone}
      aria-labelledby={`ch-${slug}`}
    >
      <Edge />
      <div className="wrap ch-grid">
        <header className="ch-head">
          <p className="ch-word">
            <span>{s.word}</span>{" "}
            <span className="soft">
              {n} of {leadServices.length}
            </span>
          </p>
          <h2 id={`ch-${slug}`} className="head" data-lines>
            {title}
          </h2>
          <p className="lead">{s.intro}</p>
          <div className="ch-act">
            <TalkLink
              topic={s.ask}
              className={n === 1 ? "btn btn-solid" : "btn"}
            >{`Ask about ${s.ask}`}</TalkLink>
            <Link className="link" href={`/services/${s.slug}`}>
              See {s.name.toLowerCase().replace("ai ", "AI ")}
            </Link>
          </div>
        </header>
        <div className="ch-demo">{children}</div>
      </div>
    </section>
  );
}

/** Home page. Most of its words come from src/content. */
export default function Home() {
  return (
    <>
      <section className="hero sec" data-ground="deep" data-tone="deep" data-world="field">
        <div className="hero-still" aria-hidden />
        <div className="wrap hero-in" data-scrub="through">
          <h1 className="display" aria-label={hero.lines.join(" ")}>
            {hero.lines.map((l, i) => (
              <span key={l} className="ml" style={{ "--i": i } as React.CSSProperties} aria-hidden>
                <span>{l}</span>
              </span>
            ))}
          </h1>
          <div className="hero-low">
            <p className="lead">{hero.text}</p>
            <div className="hero-act">
              <TalkLink />
              <Link href="/work" className="btn">
                <Roll>See our work</Roll>
              </Link>
            </div>
          </div>
        </div>
        <div className="wrap">
          <Record />
        </div>
      </section>

      <Chapter
        slug="web-development"
        tone="chalk"
        title="Websites that load fast and make it easy to call"
      >
        <WebDemo sites={liveSites} />
      </Chapter>
      <Chapter
        slug="ai-automation"
        tone="wine"
        title={"Customers write at 2\u00a0am. Your\u00a0AI\u00a0answers."}
      >
        <FlowDemo />
      </Chapter>
      <Chapter slug="video-editing" tone="deep" title="Edits made to be watched to the end">
        <FilmDemo />
      </Chapter>

      <section className="sec svc-sec" data-tone="flip" aria-labelledby="svc-title">
        <Edge />
        <div className="wrap">
          <div className="split-head">
            <h2 id="svc-title" className="head" data-lines>
              Our services
            </h2>
          </div>
          <ServiceList items={services.map(({ slug, name, line }) => ({ slug, name, line }))} />
        </div>
      </section>

      <section className="sec picks-sec" data-tone="plaster" aria-labelledby="work-title">
        <Edge />
        <div className="wrap">
          <div className="split-head">
            <h2 id="work-title" className="head" data-lines>
              What the work looks like
            </h2>
            <Link className="btn btn-solid btn-wide" href="/work">
              <Roll>See all our work</Roll>
              <i className="btn-corner" aria-hidden />
            </Link>
          </div>
          <div className="picks">
            {picks.map((p, i) => (
              <ProjectCard
                key={p.slug}
                p={p}
                className={`pick-${i + 1}`}
                sizes={
                  i === 1 || i === 4
                    ? "(min-width: 900px) 33vw, 100vw"
                    : "(min-width: 900px) 60vw, 100vw"
                }
              />
            ))}
          </div>
        </div>
      </section>

      <section
        className="sec how-sec"
        data-ground="lacquer"
        data-tone="lacquer"
        data-world="wall"
        data-shape="stairs"
        aria-labelledby="how-title"
      >
        <Edge />
        <div className="wrap how">
          <div className="how-head">
            <h2 id="how-title" className="head" data-lines>
              From first message to final files
            </h2>
            <p className="lead">You always know what happens next.</p>
          </div>
          <Process />
        </div>
      </section>

      {reviews.length > 0 && (
        <section id="reviews" className="sec rev-sec" data-tone="chalk" aria-labelledby="rev-title">
          <Edge />
          <div className="wrap rev-wrap">
            <h2 id="rev-title" className="head" data-lines>
              What our clients say
            </h2>
            <Reviews items={reviews} />
            <div className="made">
              <h3 className="made-title">Websites and software Ahsan built for</h3>
              <ul className="made-list">
                {clients.map((c) => (
                  <li key={c.name}>
                    <span className="made-logo">
                      <Image
                        src={`/clients/${c.logo}.webp`}
                        alt={c.name}
                        width={c.width}
                        height={c.height}
                      />
                    </span>
                    <span className="made-from">
                      <Image src={`/flags/${c.flag}.svg`} alt="" width={30} height={20} />
                      {c.country}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
            <TalkLink className="btn btn-main btn-wide">Let&apos;s talk about yours</TalkLink>
          </div>
        </section>
      )}

      <section
        className="sec us-sec"
        data-ground="wine"
        data-tone="wine"
        aria-labelledby="us-title"
      >
        <Edge />
        <div className="wrap us">
          <div className="us-head">
            <h2 id="us-title" className="head" data-lines>
              Our team
            </h2>
            <p className="lead">
              Write to LYNORM and one of us answers. We stay with your project until the final files
              are sent.
            </p>
          </div>
          <Link className="btn us-more" href="/about">
            <Roll>About LYNORM</Roll>
          </Link>
          <Prop kind="team" className="us-scene" />
          <Founders />
        </div>
      </section>

      <section
        className="sec faq-sec"
        data-ground="plaster"
        data-tone="plaster"
        aria-labelledby="faq-title"
      >
        <Edge />
        <div className="wrap how">
          <div className="how-head">
            <h2 id="faq-title" className="head" data-lines>
              FAQs: good to know first
            </h2>
            <AskMark />
          </div>
          <Faq items={homeQuestions} />
        </div>
      </section>

      <Close />
      <Ld graph={[pageLd("WebPage", "/", "LYNORM", site.description), faqLd(homeQuestions, "/")]} />
    </>
  );
}
