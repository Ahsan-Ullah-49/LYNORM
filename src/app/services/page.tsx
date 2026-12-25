import Link from "next/link";
import { Close } from "@/components/ui/Close";
import { ClassicServices } from "@/components/heroes/ClassicServices";
import { VendingHero } from "@/components/heroes/VendingHero";
import { Doors } from "@/components/services/Doors";
import { Finder } from "@/components/services/Finder";
import { ServicePicture } from "@/components/services/ServicePicture";
import { Stack } from "@/components/services/Stack";
import { SubPicker } from "@/components/services/SubPicker";
import { Edge } from "@/components/ui/Edge";
import { Roll } from "@/components/ui/Roll";
import { TalkLink } from "@/components/ui/TalkLink";
import { openings } from "@/content/heroes";
import { getService, leadServices, otherServices, problems, services } from "@/content/services";
import { at, crumbsLd, Ld, meta, pageLd } from "@/lib/seo";

const seo = {
  title: "Web, AI, Video and Marketing Services",
  description:
    "Web development, AI automation, video editing, digital marketing, social media, software and graphic design. Seven services from one remote team.",
  path: "/services",
  og: "services",
};
export const metadata = meta(seo);

/** Background tones of the three lead services, in the order they appear. */
const tones = ["chalk", "wine", "deep"];

/** Services page: all seven services, and a finder that starts from the visitor's problem. */
export default function Services() {
  return (
    <>
      {openings.services === "classic" ? (
        <ClassicServices />
      ) : (
        <VendingHero items={services.map((s) => ({ slug: s.slug, name: s.name }))}>
          <h1 className="title">
            <span className="ml">
              <span>Seven services,</span>
            </span>
            <span className="ml" style={{ "--i": 1 } as React.CSSProperties}>
              <span>one team</span>
            </span>
          </h1>
          <p className="lead">
            Start with one. The others are there when you need them, and they already know your
            business.
          </p>
        </VendingHero>
      )}

      <Stack>
        {leadServices.map((s, i) => (
          <section
            key={s.slug}
            className={`sec sx-scene sx-${i + 1}`}
            data-tone={tones[i]}
            aria-labelledby={`sx-${s.slug}`}
          >
            <span className="sx-here" id={s.slug} />
            <Edge />
            <div className="sx-in">
              <div className="sx-pic" data-scrub="enter">
                <div className="sx-cut">
                  <ServicePicture
                    slug={s.slug}
                    base="tall"
                    at={{ "(min-width: 1080px)": "square", "(min-width: 700px)": "wide" }}
                    sizes="(min-width: 1080px) 50vw, 100vw"
                    first={i === 0}
                  />
                </div>
              </div>
              <div className="sx-text">
                <p className="ch-word">
                  <span>{s.word}</span>{" "}
                  <span className="soft">
                    {i + 1} of {leadServices.length}
                  </span>
                </p>
                <h2 id={`sx-${s.slug}`} className="head" data-lines>
                  {s.name}
                </h2>
                <p className="lead">{s.line}</p>
                <SubPicker subs={s.subs} label={`What we do in ${s.name}`} />
                <div className="ch-act">
                  <Link className={i ? "btn" : "btn btn-solid"} href={`/services/${s.slug}`}>
                    <Roll>See this service</Roll>
                  </Link>
                  <TalkLink topic={s.ask} className="link" plain>{`Ask about ${s.ask}`}</TalkLink>
                </div>
              </div>
            </div>
          </section>
        ))}
      </Stack>

      <section className="sec doors-sec" data-tone="flip" aria-labelledby="doors-title">
        <Edge />
        <div className="wrap">
          <div className="split-head">
            <h2 id="doors-title" className="head" data-lines>
              Four more ways we help
            </h2>
          </div>
          <Doors
            items={otherServices.map((s) => ({
              slug: s.slug,
              name: s.name,
              line: s.line,
              ask: s.ask,
              subs: s.subs.slice(0, 5).map((x) => x.name),
            }))}
          />
        </div>
      </section>

      <section className="sec fx-sec" data-tone="deep" aria-labelledby="fx-title">
        <Edge />
        <div className="wrap">
          <div className="fx-head">
            <h2 id="fx-title" className="head" data-lines>
              Start with the problem
            </h2>
            <p className="lead">
              Pick the line that sounds like you. We&apos;ll point you to the service that fixes it.
            </p>
          </div>
          <Finder
            items={problems.map((p) => {
              const s = getService(p.slug)!;
              return {
                say: p.say,
                slug: s.slug,
                name: s.name,
                ask: s.ask,
                first: s.steps[0],
                with: p.with.map((x) => ({ slug: x, name: getService(x)!.name })),
              };
            })}
          />
        </div>
      </section>

      <Close title="Still not sure? Just ask." button="Ask us" />
      <Ld
        graph={[
          pageLd("CollectionPage", seo.path, seo.title, seo.description, {
            mainEntity: {
              "@type": "ItemList",
              itemListElement: services.map((s, i) => ({
                "@type": "ListItem",
                position: i + 1,
                name: s.name,
                url: at(`/services/${s.slug}`),
              })),
            },
          }),
          crumbsLd(["Services", seo.path]),
        ]}
      />
    </>
  );
}
