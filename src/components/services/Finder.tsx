"use client";
import Link from "next/link";
import { useState } from "react";
import { Roll } from "@/components/ui/Roll";
import { TalkLink } from "@/components/ui/TalkLink";
import { serviceColors } from "@/content/service-colors";
import { ServicePicture } from "./ServicePicture";

export type Problem = {
  say: string;
  slug: string;
  name: string;
  ask: string;
  first: { name: string; text: string };
  with: { slug: string; name: string }[];
};

/** The visitor picks what is wrong. The line turns into a block that plugs into the answer. */
export function Finder({ items }: { items: Problem[] }) {
  const [[on, was], set] = useState([0, 0]);
  const s = items[on],
    [face, ink] = serviceColors[s.slug];
  return (
    <div
      className="fx"
      style={
        {
          "--on": on,
          "--face": face,
          "--ink": ink,
          "--was": serviceColors[items[was].slug][0],
        } as React.CSSProperties
      }
    >
      <i className="fx-bar" aria-hidden />
      {items.map((x, i) => (
        <button
          key={x.slug}
          type="button"
          className="fx-ask"
          aria-pressed={i === on}
          style={{ order: i * 2 }}
          onClick={() => i !== on && set([i, on])}
        >
          {x.say}
        </button>
      ))}
      <div className="fx-out" style={{ order: on * 2 + 1 }}>
        <div className="fx-face" aria-live="polite">
          <div key={s.slug} className="fx-in">
            <div className="fx-top">
              <p className="small">Start with</p>
              <h3 className="fx-name">{s.name}</h3>
            </div>
            <p className="fx-first">
              <b>The first step: {s.first.name.toLowerCase()}.</b> {s.first.text}
            </p>
            <p className="fx-with">
              Goes well with{" "}
              {s.with.map((o, i) => (
                <span key={o.slug}>
                  {i > 0 && " and "}
                  <Link className="link" href={`/services/${o.slug}`}>
                    {o.name}
                  </Link>
                </span>
              ))}
            </p>
            <div className="door-act">
              <TalkLink topic={s.ask}>{`Ask about ${s.ask}`}</TalkLink>
              <Link className="btn" href={`/services/${s.slug}`}>
                <Roll>See this service</Roll>
              </Link>
            </div>
          </div>
        </div>
        <div className="fx-plate slab">
          <div key={s.slug} className="fx-pic">
            <ServicePicture slug={s.slug} base="wide" sizes="(min-width: 900px) 30vw, 100vw" />
          </div>
        </div>
      </div>
    </div>
  );
}
