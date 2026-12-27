import Link from "next/link";
import { Close } from "@/components/ui/Close";
import { Faq } from "@/components/ui/Faq";
import { Founders } from "@/components/about/Founders";
import { AgentFlow } from "@/components/demos/AgentFlow";
import { FilmWall } from "@/components/demos/FilmWall";
import { ScreenDemo } from "@/components/demos/ScreenDemo";
import { LogoTrail } from "@/components/home/LogoTrail";
import { Process } from "@/components/home/Process";
import { HeroReel } from "@/components/home/HeroReel";
import { QuoteMark, Reviews } from "@/components/home/Reviews";
import { ServiceList } from "@/components/home/ServiceList";
import { Showcase } from "@/components/home/Showcase";
import { Works } from "@/components/home/Works";
import { Desk } from "@/components/ui/Desk";
import { Edge } from "@/components/ui/Edge";
import { AskMark } from "@/components/ui/AskMark";
import { Record } from "@/components/ui/Record";
import { Roll } from "@/components/ui/Roll";
import { TalkLink } from "@/components/ui/TalkLink";
import { homeQuestions, reviews } from "@/content/about";
import { getService, services } from "@/content/services";
import { hero, heroTitle, site } from "@/content/site";
import { faqLd, Ld, meta, pageLd } from "@/lib/seo";

export const metadata = meta({ description: site.description, path: "/" });

/** One lead service on the home page: a few words on one side, a working demonstration on the other. */
function Card({
  slug,
  kind,
  tone,
  title,
  text,
  more,
  children,
}: {
  slug: string;
  kind: "web" | "flow" | "film";
  tone: "chalk" | "wine" | "deep";
  title: string;
  text: string;
  more: string;
  children: React.ReactNode;
}) {
  const s = getService(slug)!;
  return (
    <article
      className={`show-card show-${kind}`}
      data-band
      data-tone={tone}
      aria-labelledby={`ch-${slug}`}
    >
      <div className="show-text">
        <h2 id={`ch-${slug}`}>{title}</h2>
        <p>{text}</p>
        <div className="show-act">
          <TalkLink topic={s.ask} className={tone === "chalk" ? "btn btn-solid" : "btn"}>
            Get a free quote
          </TalkLink>
          <Link className="link" href={`/services/${s.slug}`}>
            {more}
          </Link>
        </div>
      </div>
      <div className="show-demo">{children}</div>
    </article>
  );
}

/** Home page. Most of its words come from src/content. */
export default function Home() {
  return (
    <>
      <div className="hero sec" data-tone="lacquer" data-head="lacquer">
        <section className="hero-mid">
          <HeroReel />
          <h1 className="display" aria-label={heroTitle}>
            {hero.lines.map((l, i) => (
              <span key={l} className="ml" style={{ "--i": i } as React.CSSProperties} aria-hidden>
                <span>{l}</span>
              </span>
            ))}
            <span
              className="hero-words"
              style={{ "--n": hero.words.length } as React.CSSProperties}
              aria-hidden
            >
              {hero.words.map((word, i) => (
                <span key={word} style={{ "--k": i } as React.CSSProperties}>
                  {word}
                </span>
              ))}
            </span>
          </h1>
          <p className="lead">{hero.text}</p>
          <div className="hero-act">
            <TalkLink />
            <Link href="/work" className="btn">
              <Roll>See our work</Roll>
            </Link>
          </div>
        </section>
      </div>

      {/* The blocks begin here. They set into a straight wall behind the coins while the section comes in. */}
      <section
        className="sec rec-sec"
        data-ground="deep"
        data-tone="deep"
        data-world="field"
        aria-labelledby="rec-title"
      >
        <div className="hero-still" aria-hidden />
        <div className="wrap">
          <h2 id="rec-title" className="head" data-lines>
            Years of work before LYNORM
          </h2>
          <Record />
        </div>
      </section>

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

      <Showcase names={["Websites", "AI automation", "Video editing"]}>
        <Card
          slug="web-development"
          kind="web"
          tone="chalk"
          title="We build 3D websites"
          text="Your website opens fast, works on every phone and looks like no other. We also build simple business sites and online stores."
          more="More about websites"
        >
          <ScreenDemo
            film="ahsan-portfolio"
            name="Ahsan Ullah"
            label="The portfolio of Ahsan Ullah, designed and built by our team"
          />
        </Card>
        <Card
          slug="ai-automation"
          kind="flow"
          tone="wine"
          title="AI that replies for you"
          text="It answers your customers on WhatsApp day and night. When it is not sure, it asks you."
          more="More about AI"
        >
          <AgentFlow />
        </Card>
        <Card
          slug="video-editing"
          kind="film"
          tone="deep"
          title="We edit your videos"
          text="Send us the raw video. We cut it, fix the colors and the sound, and add captions. These pictures are from videos we edited."
          more="More about videos"
        >
          <FilmWall />
        </Card>
      </Showcase>

      <Process
        title="How we work with you"
        text="You pay nothing until you have seen the finished work and said yes to it."
      />

      <Works />

      {reviews.length > 0 && (
        <section id="reviews" className="sec rev-sec" data-tone="chalk" aria-labelledby="rev-title">
          <Edge />
          <div className="rev-marks" aria-hidden>
            {[1, 2, 3, 4, 5].map((k) => (
              <QuoteMark key={k} />
            ))}
          </div>
          <div className="wrap rev-wrap">
            <h2 id="rev-title" className="head" data-lines>
              What our clients say
            </h2>
            <Reviews items={reviews} />
            <LogoTrail />
            <TalkLink className="btn btn-main btn-wide">Tell us what you need</TalkLink>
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
              Ikram and Ahsan started LYNORM. Behind them is a team with people for websites,
              software, AI, video, design and marketing.
            </p>
          </div>
          <Link className="btn us-more" href="/about">
            <Roll>About LYNORM</Roll>
          </Link>
          <Desk className="us-scene" />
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
              Frequently asked questions
            </h2>
            <AskMark />
          </div>
          <div className="faq-side">
            <Faq items={homeQuestions} />
            <Link className="link" href="/questions">
              All questions and answers
            </Link>
          </div>
        </div>
      </section>

      <Close />
      <Ld graph={[pageLd("WebPage", "/", "LYNORM", site.description), faqLd(homeQuestions, "/")]} />
    </>
  );
}
