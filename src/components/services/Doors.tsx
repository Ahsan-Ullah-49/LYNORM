"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { ServicePicture } from "./ServicePicture";
import { Roll } from "@/components/ui/Roll";
import { TalkLink } from "@/components/ui/TalkLink";

type Item = { slug: string; name: string; line: string; ask: string; subs: string[] };

/**
 * Four doors, one always open. Side by side on wide screens, one under the other on phones.
 * Only a mouse that really moves opens a door. A door that slides under a resting pointer stays as it is.
 */
export function Doors({ items }: { items: Item[] }) {
  const [on, setOn] = useState(0);
  const list = useRef<HTMLUListElement>(null);
  // The links at the top of the page can ask for a door by its name.
  useEffect(() => {
    const el = list.current!;
    /** The door opens at once here. If it moved, the doors above would still change the place to scroll to. */
    const open = (hash: string) => {
      const i = items.findIndex((s) => `#${s.slug}` === hash);
      if (i < 0) return null;
      el.dataset.jump = "";
      flushSync(() => setOn(i));
      void el.offsetHeight;
      delete el.dataset.jump;
      return el.children[i];
    };
    const click = (e: MouseEvent) => {
      const a = (e.target as Element).closest?.("a[href^='#']");
      if (a) open(a.getAttribute("href")!);
    };
    const hash = () => open(window.location.hash)?.scrollIntoView();
    const first = setTimeout(hash);
    document.addEventListener("click", click);
    window.addEventListener("hashchange", hash);
    return () => {
      clearTimeout(first);
      document.removeEventListener("click", click);
      window.removeEventListener("hashchange", hash);
    };
  }, [items]);
  return (
    <ul className="doors" ref={list}>
      {items.map((s, i) => (
        <li
          key={s.slug}
          id={s.slug}
          className="door"
          data-open={i === on}
          onPointerMove={(e) => {
            if (
              i !== on &&
              e.pointerType === "mouse" &&
              (e.movementX || e.movementY) &&
              window.matchMedia("(min-width: 1080px)").matches
            )
              setOn(i);
          }}
        >
          <h3 className="door-top">
            <button
              type="button"
              aria-expanded={i === on}
              aria-controls={`door-${s.slug}`}
              onClick={() => setOn(i)}
            >
              <span>{s.name}</span>
              <i aria-hidden />
            </button>
          </h3>
          <div id={`door-${s.slug}`} className="door-body" inert={i !== on}>
            <div className="door-in">
              <div className="door-pic">
                <ServicePicture
                  slug={s.slug}
                  base="wide"
                  at={{ "(min-width: 700px)": "tall" }}
                  sizes="(min-width: 700px) 45vw, 100vw"
                />
              </div>
              <div className="door-text" data-name={s.name}>
                <p>{s.line}</p>
                <p className="small">{s.subs.join(", ")}</p>
                <div className="door-act">
                  <Link className="btn" href={`/services/${s.slug}`}>
                    <Roll>See this service</Roll>
                  </Link>
                  <TalkLink topic={s.ask} className="link" plain>{`Ask about ${s.ask}`}</TalkLink>
                </div>
              </div>
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}
