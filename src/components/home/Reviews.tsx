"use client";
import Image from "next/image";
import { type CSSProperties, type PointerEvent, useEffect, useRef, useState } from "react";
import { Seal } from "@/components/ui/Seal";
import type { Review } from "@/content/about";
import { scrub } from "@/lib/scrub";
import { prefersStill } from "@/lib/ui";

const STAR = "M12 1.8l3.1 6.6 7.1.9-5.2 5 1.3 7.1L12 18l-6.3 3.4L7 14.3l-5.2-5 7.1-.9z";
/** Time until the next card comes. A pointer on the card holds it for as long as someone reads. */
const REST = 3000;

/** Colors of the glass cards in turn. */
const FACES = ["white", "sky", "maroon"];

/** Quote mark with the 45 degree corners of the brand. */
export function QuoteMark({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 46 34" aria-hidden>
      <path d="M0 14 14 0h6v20L6 34H0zM26 14 40 0h6v20L32 34h-6z" />
    </svg>
  );
}

/** Long quotes get smaller letters, so every card shows its whole text. */
const size = (text: string) => (text.length < 130 ? "s" : text.length < 250 ? "m" : "l");

/** Five stars, filled up to the rating. */
function Stars({ rating }: { rating: number }) {
  return (
    <span className="rev-stars" role="img" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((s) => (
        <svg key={s} viewBox="0 0 24 24" aria-hidden data-on={s <= rating}>
          <path d={STAR} />
        </svg>
      ))}
    </span>
  );
}

/** The client's picture, or the first letter of the name when there is none. */
function Face({ who }: { who: Review }) {
  return (
    <span className="rev-face" aria-hidden>
      {who.photo ? <Image src={who.photo} alt="" width={144} height={144} /> : who.name.charAt(0)}
    </span>
  );
}

/**
 * One review stands in front and its neighbours wait beside it, a little smaller. The row moves by
 * itself, once when it is reached, by hand, with the arrows or with the marks below, and rests while someone reads.
 */
export function Reviews({ items }: { items: Review[] }) {
  const n = items.length;
  /** Steps made so far. It is never wrapped, so the row always takes the short way round. */
  const [turn, setTurn] = useState(0);
  const [auto, setAuto] = useState(true);
  const [held, setHeld] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const seen = useRef(false);
  const from = useRef<{ x: number; t: number } | null>(null);
  const dragged = useRef(false);
  const now = ((turn % n) + n) % n;

  useEffect(() => {
    const still = prefersStill();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- depends on a browser setting
    if (still) setAuto(false);
    const el = ring.current!;
    // The cards wait behind the front one and spread out when they come into view
    if (!still && stage.current!.getBoundingClientRect().top > innerHeight) el.dataset.wait = "";
    const io = new IntersectionObserver(
      (list) => {
        seen.current = list[list.length - 1].isIntersecting;
        if (seen.current) delete el.dataset.wait;
      },
      { threshold: 0.35 },
    );
    io.observe(stage.current!);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!auto || held || n < 2) return;
    const t = setInterval(() => {
      if (seen.current && !document.hidden) setTurn((v) => v + 1);
    }, REST);
    return () => clearInterval(t);
  }, [auto, held, n, turn]);

  // Whoever scrolls to the row sees the next card come in, one card each time the row is reached.
  useEffect(() => {
    if (!auto || n < 2) return;
    let inside = true;
    return scrub(stage.current!, "through", (p) => {
      const now = p > 0.4 && p < 0.66;
      if (now && !inside && !from.current) setTurn((v) => v + 1);
      inside = now;
    });
  }, [auto, n]);

  /** Brings one card to the front, the shorter way round. */
  const show = (k: number) =>
    setTurn((v) => {
      const d = (((k - v) % n) + n) % n;
      return v + (d > n / 2 ? d - n : d);
    });

  const move = (e: PointerEvent) => {
    if (!from.current) return;
    const d = e.clientX - from.current.x;
    if (!dragged.current && Math.abs(d) < 6) return;
    if (!dragged.current) {
      dragged.current = true;
      stage.current!.setPointerCapture(e.pointerId);
      ring.current!.dataset.drag = "";
    }
    ring.current!.style.setProperty("--drag", String(d / ring.current!.clientWidth));
  };
  const drop = (e: PointerEvent) => {
    if (from.current && dragged.current) {
      const d = e.clientX - from.current.x;
      const flick = Math.abs(d) > 30 && e.timeStamp - from.current.t < 260;
      const steps = Math.round(d / ring.current!.clientWidth);
      setTurn((v) => v - (steps || (flick ? Math.sign(d) : 0)));
    }
    from.current = null;
    delete ring.current!.dataset.drag;
    ring.current!.style.setProperty("--drag", "0");
    if (e.pointerType !== "mouse") setHeld(false);
  };

  return (
    <div className="rev">
      <div
        className="rev-stage"
        ref={stage}
        aria-live={auto ? "off" : "polite"}
        onPointerDown={(e) => {
          from.current = { x: e.clientX, t: e.timeStamp };
          dragged.current = false;
          if (e.pointerType !== "mouse") setHeld(true);
        }}
        onPointerMove={move}
        onPointerUp={drop}
        onPointerCancel={drop}
      >
        <div className="rev-ring" ref={ring}>
          {items.map((r, k) => {
            const d = (k - now + n) % n;
            /** Places from the front card, negative on its left. */
            const place = d > n / 2 ? d - n : d;
            const away = Math.abs(place);
            return (
              <figure
                key={r.name}
                className="rev-card"
                data-face={FACES[k % FACES.length]}
                data-now={away === 0}
                data-away={Math.min(away, 3)}
                aria-hidden={away !== 0}
                style={{ "--place": place } as CSSProperties}
                onPointerMove={(e) => {
                  // Only a hand that moves holds the card, not a pointer the page scrolls under.
                  if (e.pointerType === "mouse" && (e.movementX || e.movementY))
                    setHeld(away === 0);
                }}
                onPointerLeave={(e) => e.pointerType === "mouse" && setHeld(false)}
                onClick={() => !dragged.current && away && show(k)}
              >
                <div className="rev-in">
                  <div className="rev-top">
                    <Stars rating={r.rating} />
                    <QuoteMark className="rev-mark" />
                  </div>
                  <blockquote className="rev-text" data-size={size(r.quote)}>
                    {r.quote}
                  </blockquote>
                  <figcaption>
                    <Face who={r} />
                    <span className="rev-name">
                      <b>{r.name}</b>
                      <span className="rev-from">
                        <Image src={`/flags/${r.flag}.svg`} alt="" width={30} height={20} />
                        {r.country}
                      </span>
                    </span>
                    <span className="rev-real">
                      <Seal />
                      <span>
                        Fiverr<span className="rev-word"> review</span>
                      </span>
                    </span>
                  </figcaption>
                </div>
              </figure>
            );
          })}
        </div>
      </div>

      <div className="rev-bar">
        <button
          type="button"
          className="tap rev-prev"
          aria-label="Previous review"
          onClick={() => setTurn((v) => v - 1)}
        >
          <svg viewBox="0 0 22 22" aria-hidden>
            <path d="M17 3v16L4 11z" fill="currentColor" />
          </svg>
        </button>
        <ul className="rev-who">
          {items.map((r, k) => (
            <li key={r.name}>
              <button
                type="button"
                aria-label={`Review by ${r.name}, ${r.country}`}
                aria-current={k === now}
                onClick={() => show(k)}
              ></button>
            </li>
          ))}
        </ul>
        <button
          type="button"
          className="tap rev-next"
          aria-label="Next review"
          onClick={() => setTurn((v) => v + 1)}
        >
          <svg viewBox="0 0 22 22" aria-hidden>
            <path d="M5 3v16l13-8z" fill="currentColor" />
          </svg>
        </button>
        <p className="rev-nav">
          <span className="rev-count">
            {now + 1} / {n}
          </span>
          <button
            type="button"
            className="rev-stop"
            data-off={!auto}
            aria-label={auto ? "Stop changing by itself" : "Change by itself"}
            onClick={() => setAuto(!auto)}
          >
            <svg viewBox="0 0 22 22" aria-hidden>
              <path d={auto ? "M5 4h4v14H5zM13 4h4v14h-4z" : "M5 3v16l13-8z"} fill="currentColor" />
            </svg>
          </button>
        </p>
      </div>
    </div>
  );
}
