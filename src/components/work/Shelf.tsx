"use client";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { damp, frames } from "@/lib/frames";
import { prefersStill } from "@/lib/ui";

export type Cover = { src: string; href: string; name: string; type: string };

/** How long a picture stays in front before the next one comes, in seconds. */
const STAY = 3.4;

/**
 * The opening of the Work page: every project stands on one long shelf. The one in the middle faces you,
 * the others show their side. It moves on by itself, and can be dragged, pressed or moved with the buttons.
 */
export function Shelf({ items }: { items: Cover[] }) {
  const box = useRef<HTMLDivElement>(null),
    goal = useRef(0),
    rest = useRef(0),
    paint = useRef<() => void>(() => {});
  const [on, setOn] = useState(0);
  const n = items.length;

  /** Brings a picture to the front by the shorter way round. */
  const go = useCallback(
    (to: number, stay = STAY * 2) => {
      goal.current = to;
      rest.current = stay;
      setOn(((Math.round(to) % n) + n) % n);
      if (prefersStill()) paint.current();
    },
    [n],
  );

  useEffect(() => {
    const el = box.current!,
      cards = [...el.querySelectorAll<HTMLElement>(".sf-card")];
    let pos = goal.current - (prefersStill() ? 0 : 2.4),
      held = false,
      moved = 0,
      from = 0,
      start = 0;
    const put = () => {
      cards.forEach((c, i) => {
        // The shelf is a ring, so there is always a neighbor on both sides.
        let f = (i - pos) % n;
        if (f > n / 2) f -= n;
        if (f < -n / 2) f += n;
        const near = Math.max(-1, Math.min(1, f)),
          far = Math.abs(f);
        c.style.setProperty("--near", near.toFixed(4));
        c.style.setProperty("--past", (f - near).toFixed(4));
        c.style.setProperty("--off", Math.min(1, far).toFixed(4));
        c.style.zIndex = String(100 - Math.round(far * 10));
        c.style.visibility = far > n / 2 - 0.6 ? "hidden" : "";
      });
    };
    paint.current = () => {
      pos = goal.current;
      put();
    };
    put();
    rest.current = STAY;
    const stop = frames(el, (dt) => {
      if (!held && !el.matches(":focus-within, :hover")) {
        rest.current -= dt;
        if (rest.current < 0) go(Math.round(goal.current) + 1, STAY);
      }
      const was = pos;
      pos = damp(pos, goal.current, held ? 14 : 5.2, dt);
      if (Math.abs(goal.current - pos) < 0.0006) pos = goal.current;
      if (pos !== was) put();
    });
    const step = () => cards[0].offsetWidth * 0.42;
    const down = (e: PointerEvent) => {
        if (e.button) return;
        held = true;
        moved = 0;
        from = e.clientX;
        start = goal.current;
      },
      move = (e: PointerEvent) => {
        if (!held) return;
        moved = Math.max(moved, Math.abs(e.clientX - from));
        if (moved < 6) return;
        if (!el.hasPointerCapture(e.pointerId)) el.setPointerCapture(e.pointerId);
        goal.current = start - (e.clientX - from) / step();
        if (prefersStill()) paint.current();
      },
      up = () => {
        if (!held) return;
        held = false;
        if (moved >= 6) go(Math.round(goal.current));
      },
      click = (e: MouseEvent) => {
        const c = (e.target as Element).closest<HTMLElement>(".sf-card");
        if (moved >= 6) e.preventDefault();
        else if (c) {
          let f = (cards.indexOf(c) - Math.round(goal.current)) % n;
          if (f > n / 2) f -= n;
          if (f < -n / 2) f += n;
          // The one in front opens. Any other comes to the front first.
          if (!f) return;
          e.preventDefault();
          go(Math.round(goal.current) + f);
        }
        e.stopPropagation();
      };
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    el.addEventListener("click", click, true);
    return () => {
      stop();
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
      el.removeEventListener("click", click, true);
    };
  }, [n, go]);

  const now = items[on];
  return (
    <>
      <div className="sf" ref={box} aria-hidden>
        <div className="sf-row">
          {items.map((c, i) => (
            <Link key={c.href} href={c.href} className="sf-card" tabIndex={-1} draggable={false}>
              <Image
                src={c.src}
                alt=""
                fill
                sizes="(min-width: 900px) 620px, 80vw"
                quality={84}
                priority={i < 2}
                loading={i < 2 ? undefined : "eager"}
                draggable={false}
              />
            </Link>
          ))}
        </div>
      </div>
      <div className="wrap sf-bar">
        <button type="button" aria-label="Previous project" onClick={() => go(goal.current - 1)}>
          <svg viewBox="0 0 20 20" aria-hidden>
            <path d="M15 3v14L4 10z" />
          </svg>
        </button>
        <Link className="sf-now" href={now.href}>
          <strong>{now.name}</strong>
          <span>{now.type}</span>
        </Link>
        <button type="button" aria-label="Next project" onClick={() => go(goal.current + 1)}>
          <svg viewBox="0 0 20 20" aria-hidden>
            <path d="M5 3v14l11-7z" />
          </svg>
        </button>
      </div>
    </>
  );
}
