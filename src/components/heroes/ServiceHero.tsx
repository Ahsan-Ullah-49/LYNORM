import Link from "next/link";
import { BrowserHero } from "@/components/heroes/BrowserHero";
import { ClassicService } from "@/components/heroes/ClassicService";
import { HeroScene } from "@/components/ui/HeroScene";
import { TalkLink } from "@/components/ui/TalkLink";
import { openings } from "@/content/heroes";
import type { Service } from "@/content/services";

/** The scene of each service, the name of its layout and what the visitor can do in it. */
const scenes = {
  "ai-automation": { kind: "inbox", look: "flow", hint: "Press the mess to throw it apart" },
  "video-editing": {
    kind: "slit",
    look: "film",
    hint: "Move over the clip to line it up, press to cut",
  },
  "digital-marketing": { kind: "crowd", look: "crowd", hint: "Press anywhere to call them over" },
  "social-media-management": {
    kind: "cube",
    look: "side",
    hint: "Drag to turn it, press a side to turn a layer",
  },
  "software-development": {
    kind: "gears",
    look: "side",
    hint: "Press the loose gear to lift it out or drop it in",
  },
  "graphic-design": { kind: "outline", look: "sheet", hint: "Pull any point of the letters" },
} as const;

const Crumb = () => (
  <nav aria-label="Breadcrumb" className="crumb small">
    <Link className="link link-quiet" href="/services">
      Services
    </Link>
  </nav>
);
const Name = ({ children }: { children: string }) => (
  <h1 className="title" data-keep>
    <span className="ml">
      <span>{children}</span>
    </span>
  </h1>
);

/** The opening of a service page. Every service has its own scene and its own layout. */
export function ServiceHero({ s }: { s: Service }) {
  if (openings[s.slug] === "classic") return <ClassicService s={s} />;
  const act = <TalkLink topic={s.ask}>{`Ask about ${s.ask}`}</TalkLink>;
  if (s.slug === "web-development")
    return (
      <BrowserHero>
        <Crumb />
        <Name>{s.name}</Name>
        <p className="lead">{s.intro}</p>
        {act}
      </BrowserHero>
    );
  const { kind, look, hint } = scenes[s.slug as keyof typeof scenes];
  return (
    <section
      className={`sec nh nh-${look} nh-${kind}`}
      data-ground="deep"
      data-tone="deep"
      data-hero
    >
      <HeroScene kind={kind} className="nh-scene" />
      <div className="wrap nh-words">
        <div className="nh-name">
          <Crumb />
          <Name>{s.name}</Name>
        </div>
        <div className="nh-more">
          <p className="lead" data-keep>
            {s.intro}
          </p>
          <div className="nh-act" data-call>
            {act}
          </div>
        </div>
        <p className="small hint nh-hint" aria-hidden>
          {hint}
        </p>
      </div>
    </section>
  );
}
