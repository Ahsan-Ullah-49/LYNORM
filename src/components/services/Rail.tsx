"use client";
import { useEffect, useRef } from "react";
import { Edge } from "@/components/ui/Edge";
import { plates } from "@/content/service-colors";
import type { SubService } from "@/content/services";
import { scrub } from "@/lib/scrub";
import { prefersStill } from "@/lib/ui";
import { ServicePicture } from "./ServicePicture";

const TALL = [0.84, 1, 0.74, 0.92, 0.8, 0.96];

/** What a service covers, as a street of solid plates. Scrolling down walks along it. Without JavaScript the plates wrap into rows. */
export function Rail({
  slug,
  lead,
  title,
  line,
  subs,
}: {
  slug: string;
  lead: boolean;
  title: string;
  line: string;
  subs: SubService[];
}) {
  const sec = useRef<HTMLElement>(null),
    list = useRef<HTMLUListElement>(null);
  useEffect(() => {
    if (prefersStill()) return;
    const el = sec.current!,
      ul = list.current!;
    let far = 0;
    const fit = () => {
      const on = window.innerHeight >= 540;
      el.dataset.on = String(on);
      far = on ? Math.max(0, ul.scrollWidth - ul.clientWidth) : 0;
      el.style.setProperty("--far", `${far}px`);
    };
    fit();
    const size = new ResizeObserver(fit);
    size.observe(document.documentElement);
    const off = scrub(el, "pin", (p) => {
      ul.style.transform = far ? `translate3d(${(-p * far).toFixed(1)}px, 0, 0)` : "";
    });
    return () => {
      size.disconnect();
      off();
      delete el.dataset.on;
      ul.style.transform = "";
    };
  }, []);
  return (
    <section className="sec rl" data-tone="flip" aria-labelledby="subs-title" ref={sec}>
      <Edge />
      <div className="rl-pin">
        <div className="wrap rl-head">
          <h2 id="subs-title" className="head" data-lines>
            {title}
          </h2>
          <p className="lead">{line}</p>
        </div>
        <ul className="rl-list" ref={list}>
          <li
            className="rl-pic"
            aria-hidden
            style={{ "--cut": lead ? "1" : "4 / 5" } as React.CSSProperties}
          >
            <ServicePicture
              slug={slug}
              base={lead ? "square" : "tall"}
              sizes="(min-width: 760px) 30vw, 70vw"
            />
          </li>
          {subs.map((s, i) => (
            <li
              key={s.name}
              className="rl-plate"
              style={
                {
                  "--face": plates[i % 4][0],
                  "--ink": plates[i % 4][1],
                  "--tall": TALL[i % 6],
                } as React.CSSProperties
              }
            >
              <h3>{s.name}</h3>
              <p>{s.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
