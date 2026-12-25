import Link from "next/link";
import { Toc } from "@/components/legal/Toc";
import { Close } from "@/components/ui/Close";
import { Edge } from "@/components/ui/Edge";
import { groups } from "@/content/questions";
import { services } from "@/content/services";
import { crumbsLd, faqLd, Ld, meta, pageLd } from "@/lib/seo";
import { ASK } from "@/lib/shapes";

const seo = {
  title: "Questions About Price, Time and How We Work",
  description:
    "Straight answers about working with LYNORM: what a project costs, how payment works, how long it takes, who does the work and what you own at the end.",
  path: "/questions",
};
export const metadata = meta(seo);

/** Every common question with its answer in plain sight, for people, search engines and AI assistants. */
export default function Questions() {
  return (
    <>
      <section className="sec qh" data-tone="deep" data-hero>
        <div className="wrap qh-in">
          <div className="qh-words">
            <h1 className="title">
              <span className="ml">
                <span>Questions,</span>
              </span>
              <span className="ml" style={{ "--i": 1 } as React.CSSProperties}>
                <span>answered</span>
              </span>
            </h1>
            <p className="lead">
              What people ask before they work with us. Every answer is here, so you can read it
              before you write.
            </p>
          </div>
          <svg className="qh-mark" viewBox="0 0 70 100" aria-hidden>
            {ASK.flatMap((line, y) =>
              [...line].map(
                (v, x) =>
                  v === "x" && (
                    <rect
                      key={`${x}-${y}`}
                      x={x * 10}
                      y={y * 10}
                      width="9.6"
                      height="9.6"
                      data-part={y > 6 ? "dot" : (x + y) % 2}
                      style={{ "--n": 9 - y + x * 0.35 } as React.CSSProperties}
                    />
                  ),
              ),
            )}
          </svg>
        </div>
      </section>
      <section className="sec" data-tone="plaster">
        <Edge />
        <div className="wrap lg">
          <Toc />
          <div className="prose qa">
            {groups.map((g) => (
              <section key={g.id} aria-labelledby={g.id}>
                <h2 id={g.id}>{g.name}</h2>
                {g.items.map((x) => (
                  <div key={x.q}>
                    <h3>{x.q}</h3>
                    <p>{x.a}</p>
                  </div>
                ))}
              </section>
            ))}
            <section aria-labelledby="services">
              <h2 id="services">Questions about one service</h2>
              <p>Each service page ends with its own questions, from file sizes to monthly fees.</p>
              <ul>
                {services.map((s) => (
                  <li key={s.slug}>
                    <Link href={`/services/${s.slug}#q-title`}>{s.name}</Link>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </div>
      </section>
      <Close />
      <Ld
        graph={[
          pageLd("WebPage", seo.path, seo.title, seo.description),
          faqLd(
            groups.flatMap((g) => g.items),
            seo.path,
          ),
          crumbsLd(["Questions", seo.path]),
        ]}
      />
    </>
  );
}
