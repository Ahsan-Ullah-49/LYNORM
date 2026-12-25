import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Close } from "@/components/ui/Close";
import { Faq } from "@/components/ui/Faq";
import { ProjectCard } from "@/components/work/ProjectCard";
import { FilmDemo } from "@/components/demos/FilmDemo";
import { FlowDemo } from "@/components/demos/FlowDemo";
import { LookDemo } from "@/components/demos/LookDemo";
import { MarketDemo } from "@/components/demos/MarketDemo";
import { SheetDemo } from "@/components/demos/SheetDemo";
import { WebDemo } from "@/components/demos/WebDemo";
import { WeekDemo } from "@/components/demos/WeekDemo";
import { Rail } from "@/components/services/Rail";
import { Sign } from "@/components/services/Sign";
import { ServicePicture } from "@/components/services/ServicePicture";
import { Edge } from "@/components/ui/Edge";
import { TalkLink } from "@/components/ui/TalkLink";
import { serviceColors } from "@/content/service-colors";
import { projects } from "@/content/projects";
import { getService, services } from "@/content/services";
import { liveSites } from "@/content/site";
import { at, crumbsLd, faqLd, ids, Ld, meta, pageLd } from "@/lib/seo";

/** Only the services in src/content/services.ts have a page. Anything else is a 404. */
export const dynamicParams = false;
export const generateStaticParams = () => services.map((s) => ({ service: s.slug }));
type Props = { params: Promise<{ service: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const s = getService((await params).service);
  if (!s) return {};
  return meta({
    title: s.seoTitle,
    description: s.metaDescription,
    path: `/services/${s.slug}`,
    og: s.slug,
  });
}

/** The working demonstration each service page shows. */
const demos: Record<
  string,
  { node: React.ReactNode; title: string; tone: "chalk" | "wine" | "deep" }
> = {
  "web-development": {
    node: <WebDemo sites={liveSites} />,
    title: "Websites we built",
    tone: "chalk",
  },
  "ai-automation": { node: <FlowDemo />, title: "Follow one message", tone: "wine" },
  "video-editing": { node: <FilmDemo />, title: "From raw to finished", tone: "deep" },
  "digital-marketing": {
    node: <MarketDemo />,
    title: "From a stranger to a message",
    tone: "chalk",
  },
  "social-media-management": {
    node: <WeekDemo />,
    title: "A week, ready to approve",
    tone: "chalk",
  },
  "software-development": { node: <SheetDemo />, title: "From a sheet to a system", tone: "chalk" },
  "graphic-design": { node: <LookDemo />, title: "Change it once", tone: "chalk" },
};

const aiKinds = [
  {
    name: "A simple rule",
    text: "When this happens, do that. A form is sent, so a row is added and a thank-you goes out. It costs little and does the same thing every time.",
  },
  {
    name: "An assistant",
    text: "It understands a question and answers from your content. It does not act on its own. Good for support and for searching documents.",
  },
  {
    name: "An agent",
    text: "It can take steps, such as checking a calendar or preparing an order. It works inside limits you set, and important steps wait for a person.",
  },
];

/** One template for all seven service pages. The words come from src/content/services.ts. */
export default async function ServicePage({ params }: Props) {
  const s = getService((await params).service);
  if (!s) notFound();
  const path = `/services/${s.slug}`;
  const demo = demos[s.slug];
  const own = projects.filter((p) => p.service === s.slug);
  const work = (
    s.work
      ? [...own, ...projects.filter((p) => p.category === s.work && !own.includes(p))].slice(
          0,
          Math.max(2, own.length),
        )
      : own
  ).slice(0, 3);
  const next = services[(services.indexOf(s) + 1) % services.length];
  // The closing section below is chalk, so a chalk plate would disappear into it.
  const [face, ink] =
    serviceColors[next.slug][0] === "#cfe3f2" ? ["#74182a", "#e2eef7"] : serviceColors[next.slug];
  return (
    <>
      <section
        className="sec page-head sx-head sv-head"
        data-ground="deep"
        data-tone="deep"
        data-world="sign"
        data-sign={s.slug}
      >
        <div className="sv-still">
          <Sign slug={s.slug} />
        </div>
        <div className="wrap">
          <nav aria-label="Breadcrumb" className="crumb small">
            <Link className="link link-quiet" href="/services">
              Services
            </Link>
          </nav>
          <h1 className="title">
            <span className="ml">
              <span>{s.name}</span>
            </span>
          </h1>
          <p className="lead">{s.intro}</p>
          <TalkLink topic={s.ask}>{`Ask about ${s.ask}`}</TalkLink>
        </div>
      </section>

      <section
        className={`sec chapter sv-demo sv-${s.slug}`}
        data-ground={demo.tone === "deep" ? demo.tone : undefined}
        data-tone={demo.tone}
        aria-labelledby="demo-title"
      >
        <Edge />
        <div className="wrap">
          <h2 id="demo-title" className="head sv-demo-title" data-lines>
            {demo.title}
          </h2>
          {demo.node}
        </div>
      </section>

      <Rail slug={s.slug} lead={s.level === "lead"} title={s.title} line={s.line} subs={s.subs} />

      {s.slug === "ai-automation" && (
        <section className="sec" data-tone="chalk" aria-labelledby="kinds-title">
          <Edge />
          <div className="wrap">
            <h2 id="kinds-title" className="head" data-lines>
              Rule, assistant or agent?
            </h2>
            <div className="kinds" data-scrub="enter">
              {aiKinds.map((k) => (
                <div key={k.name}>
                  <h3 className="steps-name">{k.name}</h3>
                  <p>{k.text}</p>
                </div>
              ))}
            </div>
            <p className="lead kinds-end">
              We set up assistants and agents to say when they are unsure and to hand over to a
              person. You can switch them off at any time.
            </p>
          </div>
        </section>
      )}

      <section className="sec suits" data-tone="wine" aria-labelledby="fit-title">
        <Edge />
        <div className="wrap">
          <h2 id="fit-title" className="lead">
            Sounds like you?
          </h2>
          <ul className="fit">
            {s.suits.map((x) => (
              <li key={x} data-scrub="through">
                <span>{x}</span>
              </li>
            ))}
          </ul>
          <TalkLink topic={s.ask} className="btn">
            Tell us about it
          </TalkLink>
        </div>
      </section>

      {work.length > 0 && (
        <section className="sec" data-tone="chalk" aria-labelledby="w-title">
          <Edge />
          <div className="wrap">
            <div className="split-head">
              <h2 id="w-title" className="head" data-lines>
                Related work
              </h2>
              <Link className="link" href={`/work${s.work ? `?type=${s.work}` : ""}`}>
                See more
              </Link>
            </div>
            <div className={`trio trio-${work.length}`}>
              {work.map((p) => (
                <ProjectCard key={p.slug} p={p} />
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="sec climb" data-tone="deep" aria-labelledby="st-title">
        <Edge />
        <div className="wrap">
          <h2 id="st-title" className="head" data-lines>
            How it goes
          </h2>
          <ol className="stair" data-scrub="enter">
            {s.steps.map((x, i) => (
              <li key={x.name} style={{ "--i": i } as React.CSSProperties}>
                <h3 className="sub">{x.name}</h3>
                <p>{x.text}</p>
                <i aria-hidden />
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="sec" data-tone="flip" aria-labelledby="q-title">
        <Edge />
        <div className="wrap how">
          <div className="how-head">
            <h2 id="q-title" className="head" data-lines>
              Questions we hear
            </h2>
          </div>
          <Faq items={s.questions} />
        </div>
      </section>

      <Link
        href={`/services/${next.slug}`}
        className="sv-next"
        data-tone="deep"
        style={{ "--face": face, "--ink": ink } as React.CSSProperties}
      >
        <span className="sv-next-in">
          <span>Next service</span>
          <span className="title">{next.name}</span>
          <i aria-hidden />
        </span>
        <span className="sv-next-pic" data-scrub="enter">
          <ServicePicture slug={next.slug} base="wide" sizes="(min-width: 900px) 50vw, 100vw" />
        </span>
      </Link>
      <Close topic={s.ask} button={`Ask about ${s.ask}`} />
      <Ld
        graph={[
          {
            "@type": "Service",
            "@id": `${at(path)}#service`,
            name: s.name,
            serviceType: s.name,
            description: s.metaDescription,
            url: at(path),
            image: at(`/og/${s.slug}.jpg`),
            areaServed: "Worldwide",
            provider: { "@id": ids.org },
            hasOfferCatalog: {
              "@type": "OfferCatalog",
              name: s.name,
              itemListElement: s.subs.map((x) => ({
                "@type": "Offer",
                itemOffered: { "@type": "Service", name: x.name, description: x.text },
              })),
            },
          },
          pageLd("WebPage", path, s.seoTitle, s.metaDescription, {
            mainEntity: { "@id": `${at(path)}#service` },
          }),
          faqLd(s.questions, path),
          crumbsLd(["Services", "/services"], [s.name, path]),
        ]}
      />
    </>
  );
}
