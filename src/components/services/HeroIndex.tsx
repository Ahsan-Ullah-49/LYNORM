"use client";
import { useEffect, useRef, useState } from "react";
import { prefersStill } from "@/lib/ui";

/** The seven names. Each one owns a tower in the 3D scene: the scene lights the tower that is named in data-lit. */
export function HeroIndex({ items }: { items: { slug: string; name: string }[] }) {
  const nav = useRef<HTMLElement>(null),
    held = useRef(false);
  const [on, setOn] = useState(-1);
  useEffect(() => {
    nav.current!.closest<HTMLElement>("[data-world]")!.dataset.lit = String(on);
  }, [on]);
  // Left alone, the light walks from service to service.
  useEffect(() => {
    if (prefersStill()) return;
    const walk = setInterval(() => {
      if (!held.current && !document.hidden && window.scrollY < window.innerHeight * 0.5)
        setOn((n) => (n + 1) % items.length);
    }, 1900);
    return () => clearInterval(walk);
  }, [items.length]);
  const hold = (i: number) => {
      held.current = true;
      setOn(i);
    },
    free = () => {
      held.current = false;
    };
  return (
    <nav className="sx-index" aria-label="Services on this page" ref={nav}>
      <ul>
        {items.map((s, i) => (
          <li key={s.slug}>
            <a
              href={`#${s.slug}`}
              data-lit={i === on}
              onPointerEnter={() => hold(i)}
              onPointerLeave={free}
              onFocus={() => hold(i)}
              onBlur={free}
            >
              {s.name}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
