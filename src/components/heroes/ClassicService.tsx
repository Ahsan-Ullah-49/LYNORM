import Link from "next/link";
import { Sign } from "@/components/services/Sign";
import { TalkLink } from "@/components/ui/TalkLink";
import type { Service } from "@/content/services";

/** The first opening of a service page: its sign, built from blocks. See src/content/heroes.ts. */
export function ClassicService({ s }: { s: Service }) {
  return (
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
  );
}
