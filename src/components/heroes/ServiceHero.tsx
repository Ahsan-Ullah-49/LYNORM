import Link from "next/link";
import { ClassicService } from "@/components/heroes/ClassicService";
import { VideoHero } from "@/components/heroes/VideoHero";
import { WebHero } from "@/components/heroes/WebHero";
import { HeroScene } from "@/components/ui/HeroScene";
import { TalkLink } from "@/components/ui/TalkLink";
import { openings } from "@/content/heroes";
import type { Service } from "@/content/services";

/** The drawn scenes, the name of their layout and what the visitor can do in them. */
const scenes = {
  "ai-automation": { kind: "mind", look: "flow", hint: "Press to send the next message" },
  "social-media-management": {
    kind: "cube",
    look: "side",
    hint: "Drag to turn it, press a side to turn a layer",
  },
  "software-development": { kind: "system", look: "board", hint: "Press to send the next order" },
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
  const name = (
      <div className="nh-name">
        <Crumb />
        <Name>{s.name}</Name>
      </div>
    ),
    lead = <p className="lead">{s.intro}</p>;
  if (s.slug === "web-development")
    return (
      <WebHero>
        {name}
        {lead}
        {act}
      </WebHero>
    );
  if (s.slug === "video-editing")
    return (
      <VideoHero>
        {name}
        <div className="nh-more">
          {lead}
          {act}
        </div>
      </VideoHero>
    );
  if (s.slug === "digital-marketing")
    return (
      <section className="sec nh nh-market" data-ground="deep" data-tone="deep" data-hero>
        <HeroScene kind="streams" className="mk-scene" />
        <div className="wrap mk-in">
          {name}
          <div className="mk-end" data-end>
            {act}
          </div>
          {lead}
        </div>
      </section>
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
