import { HeroIndex } from "@/components/services/HeroIndex";
import { TalkLink } from "@/components/ui/TalkLink";
import { services } from "@/content/services";

/** The first opening of the services page: seven towers of blocks. See src/content/heroes.ts. */
export function ClassicServices() {
  return (
    <section
      className="sec page-head sx-head"
      data-ground="deep"
      data-tone="deep"
      data-world="seven"
    >
      <div className="wrap">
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
        <TalkLink />
        <HeroIndex items={services.map((s) => ({ slug: s.slug, name: s.name }))} />
      </div>
    </section>
  );
}
