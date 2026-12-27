import { Record } from "@/components/ui/Record";
import { Close } from "@/components/ui/Close";
import { Square } from "@/components/about/Square";
import { Edge } from "@/components/ui/Edge";
import { FounderPair } from "@/components/about/FounderPair";
import { FounderPosters } from "@/components/about/FounderPosters";
import { FounderRows } from "@/components/about/FounderRows";
import { HeroScene } from "@/components/ui/HeroScene";
import { founderCards, founders, remote, values } from "@/content/about";
import { plates } from "@/content/service-colors";
import { crumbsLd, Ld, meta, pageLd, peopleLd } from "@/lib/seo";

const seo = {
  title: "About Our Founders, Ahsan Ullah and Ikram Raza",
  description:
    "LYNORM is run by Ahsan Ullah and Ikram Raza, two experienced freelancers who now work as one remote team for clients worldwide. Meet both of them.",
  path: "/about",
  og: "about",
};
export const metadata = meta(seo);

const Cards = { posters: FounderPosters, pair: FounderPair, rows: FounderRows }[founderCards];

/** About page: who the founders are, how they work and what clients say. */
export default function About() {
  return (
    <>
      <section className="sec ah" data-tone="plaster" data-hero>
        <div className="wrap ah-in">
          <h1 className="title">
            <span className="ml">
              <span>Meet our founders</span>
            </span>
          </h1>
          <p className="lead">
            We both worked with clients on our own for years. Now we work together as LYNORM.
          </p>
          <HeroScene kind="jacks" className="ah-box" />
          <p className="ah-hint small hint" aria-hidden>
            <i />
            <i />
            <span>Scroll down to meet us</span>
            <i />
            <i />
          </p>
        </div>
      </section>

      <section className="sec fo" data-tone="flip" aria-labelledby="who">
        <Edge />
        <div className="wrap fo-head">
          <h2 id="who" className="head" data-lines>
            Who started LYNORM
          </h2>
          <p className="lead">
            Ahsan and Ikram started LYNORM. Our team has people for websites, software, AI, video,
            design and marketing.
          </p>
        </div>
        {/* Ahsan stands first here. On the home page Ikram does, as the list says. */}
        <Cards people={[...founders].reverse()} />
      </section>

      <section className="sec ab-rec" data-tone="oxide" aria-labelledby="rec">
        <Edge />
        <div className="wrap">
          <h2 id="rec" className="vh">
            Our record
          </h2>
          <Record />
        </div>
      </section>

      <section className="sec sq" data-tone="lacquer" aria-labelledby="name">
        <Edge />
        <div className="sq-pin">
          <div className="wrap">
            <Square />
            <div className="sq-text">
              <h2 id="name" className="head" data-lines>
                What our name means
              </h2>
              <p className="lead">
                LY comes from the word line. NORM comes from <i lang="la">norma</i>, a Latin word
                for the tool a carpenter uses to check that a corner is straight.
              </p>
              <p className="lead sq-last">
                We want our work to be like that. You can check it yourself and see that it is
                right.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="sec va" data-tone="flip" aria-labelledby="vals">
        <Edge />
        <div className="wrap">
          <h2 id="vals" className="head" data-lines>
            What you can expect from us
          </h2>
          <ol className="va-list">
            {values.map((v, i) => (
              <li
                key={v.name}
                style={
                  { "--i": i, "--face": plates[i][0], "--ink": plates[i][1] } as React.CSSProperties
                }
              >
                <h3>{v.name}</h3>
                <p>{v.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="sec suits" data-tone="wine" aria-labelledby="rem">
        <Edge />
        <div className="wrap">
          <h2 id="rem" className="lead">
            We work online
          </h2>
          <ul className="fit">
            {remote.map((x) => (
              <li key={x} data-scrub="through">
                <span>{x}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <Close />
      <Ld
        graph={[
          pageLd("AboutPage", seo.path, seo.title, seo.description, { mainEntity: peopleLd }),
          crumbsLd(["About", seo.path]),
        ]}
      />
    </>
  );
}
