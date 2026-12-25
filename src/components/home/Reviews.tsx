"use client";
import { useEffect, useRef, useState } from "react";
import { Seal } from "@/components/ui/Seal";
import type { Review } from "@/content/about";
import { prefersStill } from "@/lib/ui";

const STAR = "M12 1.8l3.1 6.6 7.1.9-5.2 5 1.3 7.1L12 18l-6.3 3.4L7 14.3l-5.2-5 7.1-.9z";

/** A deck of review cards. It turns by itself every three seconds and stops while someone reads. */
export function Reviews({ items }: { items: Review[] }) {
  const [i, setI] = useState(0);
  const [auto, setAuto] = useState(true);
  const [held, setHeld] = useState(false);
  const deck = useRef<HTMLDivElement>(null);
  const seen = useRef(false);
  const start = useRef<number | null>(null);
  const n = items.length;

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- depends on a browser setting
    if (prefersStill()) setAuto(false);
    const io = new IntersectionObserver(
      (list) => {
        seen.current = list[list.length - 1].isIntersecting;
      },
      { threshold: 0.4 },
    );
    io.observe(deck.current!);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (!auto || held || n < 2) return;
    const t = setInterval(() => {
      if (seen.current && !document.hidden) setI((v) => (v + 1) % n);
    }, 3000);
    return () => clearInterval(t);
  }, [auto, held, n, i]);

  const go = (d: number) => setI((v) => (v + d + n) % n);
  return (
    <div className="rev">
      <div
        className="rev-deck"
        ref={deck}
        aria-live={auto ? "off" : "polite"}
        onPointerEnter={(e) => {
          if (e.pointerType === "mouse") setHeld(true);
        }}
        onPointerLeave={() => {
          setHeld(false);
          start.current = null;
        }}
        onFocus={() => setHeld(true)}
        onBlur={() => setHeld(false)}
        onPointerDown={(e) => {
          start.current = e.clientX;
          if (e.pointerType !== "mouse") setHeld(true);
        }}
        onPointerUp={(e) => {
          const d = start.current === null ? 0 : e.clientX - start.current;
          start.current = null;
          if (Math.abs(d) > 40) go(d < 0 ? 1 : -1);
          if (e.pointerType !== "mouse") setHeld(false);
        }}
        onPointerCancel={() => {
          start.current = null;
          setHeld(false);
        }}
      >
        {items.map((r, k) => {
          const at = (k - i + n) % n;
          return (
            <figure
              key={k}
              className="slab"
              data-face={k % 3}
              data-at={at === n - 1 && n > 3 ? "out" : Math.min(at, 3)}
              aria-hidden={at !== 0}
              style={{ zIndex: at === n - 1 && n > 3 ? n + 1 : n - at }}
            >
              <div className="rev-top">
                <span className="rev-face" aria-hidden>
                  {r.name
                    .replace(/[^a-z]/gi, "")
                    .charAt(0)
                    .toUpperCase()}
                </span>
                <figcaption>
                  <b>{r.name}</b>
                  <span>{r.country}</span>
                </figcaption>
                <span className="rev-real">
                  <Seal />
                  Verified on Fiverr
                </span>
              </div>
              <div className="rev-stars" role="img" aria-label={`${r.rating} out of 5 stars`}>
                {[1, 2, 3, 4, 5].map((s) => (
                  <svg key={s} viewBox="0 0 24 24" aria-hidden data-on={s <= r.rating}>
                    <path d={STAR} />
                  </svg>
                ))}
              </div>
              <blockquote data-lenis-prevent>{r.quote}</blockquote>
              <p className="rev-for">
                <span>Hired us for</span> <b>{r.service}</b>
              </p>
            </figure>
          );
        })}
      </div>
      <button
        type="button"
        className="tap rev-prev"
        aria-label="Previous review"
        onClick={() => go(-1)}
      >
        <svg viewBox="0 0 22 22" aria-hidden>
          <path d="M17 3v16L4 11z" fill="currentColor" />
        </svg>
      </button>
      <button type="button" className="tap rev-next" aria-label="Next review" onClick={() => go(1)}>
        <svg viewBox="0 0 22 22" aria-hidden>
          <path d="M5 3v16l13-8z" fill="currentColor" />
        </svg>
      </button>
      <p className="rev-nav">
        <span className="rev-count">
          {i + 1} / {n}
        </span>
        <button
          type="button"
          className="rev-stop"
          aria-label={auto ? "Stop changing by itself" : "Change by itself"}
          onClick={() => setAuto(!auto)}
        >
          <svg viewBox="0 0 22 22" aria-hidden>
            <path d={auto ? "M5 4h4v14H5zM13 4h4v14h-4z" : "M5 3v16l13-8z"} fill="currentColor" />
          </svg>
        </button>
      </p>
    </div>
  );
}
