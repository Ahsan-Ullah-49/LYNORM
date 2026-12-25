import { SayIt } from "@/components/contact/SayIt";
import { CallTime } from "@/components/contact/CallTime";
import { WriteUs } from "@/components/contact/WriteUs";
import { ContactWays } from "@/components/contact/ContactWays";
import { Faq } from "@/components/ui/Faq";
import { Edge } from "@/components/ui/Edge";
import { HeroScene } from "@/components/ui/HeroScene";
import { homeQuestions } from "@/content/about";
import { crumbsLd, Ld, meta, pageLd } from "@/lib/seo";

const seo = {
  title: "Contact Us on WhatsApp, by Call or Email",
  description:
    "Message LYNORM on WhatsApp, ask for a call or send the details by form. Tell us what your business needs. Asking is free, with no obligation.",
  path: "/contact",
  og: "contact",
};
export const metadata = meta(seo);

/** Contact page: pick a call time, or write with the same form as the contact panel. */
export default function Contact() {
  return (
    <>
      <section className="sec ch" data-ground="deep" data-tone="deep" data-hero>
        <HeroScene kind="type" className="ch-wall" />
        <div className="wrap ch-in">
          <div>
            <h1 className="title">
              <span className="ml">
                <span>Tell us what</span>
              </span>
              <span className="ml" style={{ "--i": 1 } as React.CSSProperties}>
                <span>you need</span>
              </span>
            </h1>
            <p className="lead">
              Say it the way you would say it to a friend. We will ask about the rest.
            </p>
          </div>
          <SayIt />
        </div>
      </section>
      <section className="sec" data-tone="flip" aria-labelledby="ways">
        <Edge />
        <div className="wrap">
          <h2 id="ways" className="head cw-head" data-lines>
            Pick what is easiest for you
          </h2>
          <ContactWays />
        </div>
      </section>
      <section className="sec" data-tone="wine" aria-labelledby="when">
        <Edge />
        <div className="wrap">
          <div className="split-head">
            <h2 id="when" className="head" data-lines>
              When would a call suit you?
            </h2>
            <p className="lead">
              Choose a day and an hour. It is a request, so wait for our email before you put it in
              your calendar.
            </p>
          </div>
          <CallTime />
        </div>
      </section>
      <section className="sec" data-tone="plaster" aria-labelledby="wu">
        <Edge />
        <div className="wrap">
          <WriteUs />
        </div>
      </section>
      <section className="sec" data-tone="chalk" aria-labelledby="ask">
        <Edge />
        <div className="wrap how">
          <div className="how-head">
            <h2 id="ask" className="head" data-lines>
              Before you write
            </h2>
          </div>
          <Faq items={homeQuestions.slice(0, 4)} />
        </div>
      </section>
      <Ld
        graph={[
          pageLd("ContactPage", seo.path, seo.title, seo.description),
          crumbsLd(["Contact", seo.path]),
        ]}
      />
    </>
  );
}
