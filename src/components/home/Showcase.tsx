"use client";
import { Children, type ReactNode, useEffect, useRef, useState } from "react";
import { scrub } from "@/lib/scrub";
import { prefersStill, scrollToY } from "@/lib/ui";

/** Part of the way between two cards during which nothing moves, so each card can be read and used. */
const REST = 0.24;
const glide = (t: number) => {
  const u = Math.min(1, Math.max(0, (t - REST) / (1 - REST * 2)));
  return u * u * (3 - 2 * u);
};

/**
 * Three cards that pass from right to left while the page scrolls. A card comes in tilted and stands
 * straight in the middle. --d on each card is its distance from the middle, 0 when it is there.
 * On short screens and with less motion the cards simply stand one under the other.
 */
export function Showcase({ names, children }: { names: string[]; children: ReactNode }) {
  const box = useRef<HTMLElement>(null);
  const [on, setOn] = useState(0);
  const cards = Children.toArray(children);
  const last = cards.length - 1;

  const go = (i: number) => {
    const el = box.current!,
      room = el.offsetHeight - window.innerHeight;
    if (prefersStill() || room < window.innerHeight * 0.5) {
      el.querySelectorAll(".show-card")[i]?.scrollIntoView({ block: "start" });
      return;
    }
    scrollToY(el.getBoundingClientRect().top + window.scrollY + (room * i) / last);
  };

  useEffect(() => {
    const el = box.current!;
    if (prefersStill()) return;
    const all = [...el.querySelectorAll<HTMLElement>(".show-card")];
    let p = 0,
      e = 0;
    const place = () => {
      const f = p * last,
        k = Math.min(last - 1, Math.floor(f));
      // Before the section is complete the first card is still on its way in.
      const at = p > 0 ? k + glide(f - k) : -0.42 * (1 - e) ** 1.6;
      all.forEach((c, i) => {
        const d = i - at;
        c.style.setProperty("--d", d.toFixed(4));
        c.style.setProperty("--a", Math.min(1, Math.abs(d)).toFixed(4));
        c.style.visibility = Math.abs(d) > 1.3 ? "hidden" : "";
        // Only the card in the middle takes the Tab key. The others are reached with the three names below.
        c.inert = Math.abs(d) > 0.55;
      });
      setOn(Math.round(Math.max(0, at)));
      el.style.setProperty("--f", (p * last).toFixed(4));
    };
    const a = scrub(el, "over", (v) => {
      e = v;
      place();
    });
    const b = scrub(el, "pin", (v) => {
      p = v;
      place();
    });
    return () => {
      a();
      b();
    };
  }, [last]);

  return (
    <section
      ref={box}
      className="show"
      data-ground="deep"
      data-tone="deep"
      aria-label="What we make most"
      style={{ "--n": cards.length } as React.CSSProperties}
    >
      <div className="show-pin">
        <div className="show-row">{cards}</div>
        <div className="show-tabs" role="group" aria-label="Choose a service">
          {names.map((n, i) => (
            <button
              key={n}
              type="button"
              aria-pressed={i === on}
              onClick={() => go(i)}
              style={{ "--i": i } as React.CSSProperties}
            >
              {n}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
