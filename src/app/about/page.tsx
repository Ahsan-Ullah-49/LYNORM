import Image from "next/image";
import { Record } from "@/components/ui/Record";
import { Close } from "@/components/ui/Close";
import { Square } from "@/components/about/Square";
import { Edge } from "@/components/ui/Edge";
import { SellerBadge } from "@/components/ui/SellerBadge";
import { HeroScene } from "@/components/ui/HeroScene";
import { founders, remote, values } from "@/content/about";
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

/** About page: who the founders are, how they work and what clients say. */
export default function About() {
  return (
    <>
      <section className="sec ah" data-tone="plaster" data-hero>
        <div className="wrap ah-in">
          <h1 className="title">
            <span className="ml">
              <span>Meet the two of us</span>
            </span>
          </h1>
          <p className="lead">
            We each spent years working for clients alone. Now we do it together, as LYNORM.
          </p>
          <HeroScene kind="jacks" className="ah-box" />
          <p className="ah-hint small hint" aria-hidden>
            <i />
            <i />
            <span>Scroll to meet us</span>
            <i />
            <i />
          </p>
        </div>
      </section>

      <section className="sec fo" data-tone="flip" aria-labelledby="who">
        <Edge />
        <div className="wrap fo-head">
          <h2 id="who" className="head" data-lines>
            Who you will talk to
          </h2>
          <p className="lead">Every new message is read and answered by one of these two.</p>
        </div>
        {/* Ahsan stands first here. On the home page Ikram does, as the list says. */}
        {[...founders].reverse().map((f, i) => (
          <article key={f.name} className={`fo-one fo-${i}`} data-tone={i ? "wine" : "chalk"}>
            <div className="wrap">
              <div className="fo-pic slab">
                <Image
                  src={f.photo}
                  alt={`${f.name}, co-founder of LYNORM`}
                  width={900}
                  height={1125}
                  sizes="(min-width: 900px) 40vw, 90vw"
                  quality={90}
                />
              </div>
              <div className="fo-text">
                <p className="lead">{f.role}</p>
                <h3 className="fo-name" data-lines>
                  {f.name}
                </h3>
                <p className="fo-say">{f.text}</p>
                <ul className="fo-tags">
                  <li>{f.years} years of experience</li>
                  {f.badge && (
                    <li>
                      <SellerBadge text={f.badge} profile={f.profile} />
                    </li>
                  )}
                </ul>
              </div>
            </div>
          </article>
        ))}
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
                A name you can check
              </h2>
              <p className="lead">
                LY comes from line. NORM comes from the Latin <i lang="la">norma</i>, the square a
                carpenter holds against a corner to see if it is true.
              </p>
              <p className="lead sq-last">
                A corner is square or it isn&apos;t. We&apos;d like our work to be that easy to
                judge.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="sec va" data-tone="flip" aria-labelledby="vals">
        <Edge />
        <div className="wrap">
          <h2 id="vals" className="head" data-lines>
            How we behave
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
            Remote, on purpose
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
