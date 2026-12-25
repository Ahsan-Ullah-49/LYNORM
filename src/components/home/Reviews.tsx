"use client";
import Image from "next/image";
import { type CSSProperties, type PointerEvent, useEffect, useRef, useState } from "react";
import { Seal } from "@/components/ui/Seal";
import { type ClientProject, fiverrScore, type Review } from "@/content/about";
import { prefersStill } from "@/lib/ui";

const STAR = "M12 1.8l3.1 6.6 7.1.9-5.2 5 1.3 7.1L12 18l-6.3 3.4L7 14.3l-5.2-5 7.1-.9z";
/** Time to read a card before the ring turns by itself. */
const REST = 6000;

/** A card holds a client's own words, or a project in ours. */
type Card = Review | ClientProject;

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

/** Ikram's whole score on Fiverr, above the ring. Opens his profile. */
export function FiverrScore() {
  return (
    <a className="rev-score" href={fiverrScore.url} target="_blank" rel="noopener noreferrer">
      <b>{fiverrScore.rating.toFixed(1)}</b>
      <span>
        <Stars rating={fiverrScore.rating} />
        <span className="rev-score-of">{fiverrScore.count} reviews on Ikram&apos;s Fiverr</span>
      </span>
      <span className="sr-only">, opens in a new tab</span>
    </a>
  );
}

/** The client's picture, or the first letter of the name when there is none. */
function Face({ who }: { who: Card }) {
  return (
    <span className="rev-face" aria-hidden>
      {who.photo ? <Image src={who.photo} alt="" width={144} height={144} /> : who.name.charAt(0)}
    </span>
  );
}

/**
 * Reviews and client projects on solid plates that stand in a 3D ring. The ring turns by itself, by hand, with the
 * arrows or by choosing a face, and rests while someone reads.
 */
export function Reviews({ items }: { items: Card[] }) {
  const n = items.length;
  /** Turns made so far. It is never wrapped, so the ring always takes the short way round. */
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
    // The cards wait together in the middle and open into a ring when they come into view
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

  /** Turns to one card along the shorter side of the ring. */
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
    <div className="rev" style={{ "--n": n } as CSSProperties}>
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
        <div className="rev-ring" ref={ring} style={{ "--turn": turn } as CSSProperties}>
          {items.map((r, k) => {
            const d = (k - now + n) % n;
            const away = Math.min(d, n - d);
            return (
              <figure
                key={r.name}
                className="rev-card"
                data-face={"quote" in r ? (k - Math.floor(k / 4)) % 3 : "project"}
                data-now={away === 0}
                data-far={away > n / 4 + 0.5}
                aria-hidden={away !== 0}
                style={{ "--k": k, "--far": away / (n / 2) } as CSSProperties}
                onPointerMove={(e) => e.pointerType === "mouse" && setHeld(away === 0)}
                onPointerLeave={(e) => e.pointerType === "mouse" && setHeld(false)}
                onClick={() => !dragged.current && away && show(k)}
              >
                <i />
                <i />
                <i />
                <i />
                <div className="rev-in">
                  {"quote" in r ? (
                    <>
                      <div className="rev-top">
                        <b aria-hidden>{r.rating.toFixed(1)}</b>
                        <Stars rating={r.rating} />
                        <span className="rev-real">
                          <Seal />
                          Verified on Fiverr
                        </span>
                      </div>
                      <blockquote className="rev-text" data-size={size(r.quote)}>
                        {r.quote}
                      </blockquote>
                    </>
                  ) : (
                    <>
                      <div className="rev-top">
                        <Image className="rev-logo" {...r.logo} alt="" draggable={false} />
                        <span className="rev-real">Built by Ahsan</span>
                      </div>
                      <div className="rev-text" data-size="m">
                        <p>{r.text}</p>
                        {r.url && (
                          <a
                            className="rev-open"
                            href={r.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            draggable={false}
                            tabIndex={away ? -1 : 0}
                            onClick={(e) => (dragged.current || away) && e.preventDefault()}
                          >
                            Open the website
                            <span className="sr-only">, opens in a new tab</span>
                          </a>
                        )}
                      </div>
                    </>
                  )}
                  <figcaption>
                    <Face who={r} />
                    <span>
                      <b>{r.name}</b>
                      <span className="rev-from">
                        <Image src={`/flags/${r.flag}.svg`} alt="" width={30} height={20} />
                        {r.country}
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
          aria-label="Previous client"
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
                aria-label={`${"quote" in r ? "Review by" : "Project for"} ${r.name}, ${r.country}`}
                aria-current={k === now}
                onClick={() => show(k)}
              >
                <Face who={r} />
              </button>
            </li>
          ))}
        </ul>
        <button
          type="button"
          className="tap rev-next"
          aria-label="Next client"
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
