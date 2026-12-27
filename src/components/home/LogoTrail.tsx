"use client";
import Image from "next/image";
import { useEffect, useRef } from "react";
import { clients } from "@/content/about";
import { prefersStill } from "@/lib/ui";

/**
 * Company logos in an endless loop. The track holds the row twice and moves by one row, so the end
 * meets the start. A row is wider than the window it runs in, so no logo shows twice at a time.
 * The logos rise behind a slanted edge each time the row comes into view, already moving.
 * The row can be pulled to both sides. Pulling moves the time of the running animation, so the row
 * goes on from where it was let go.
 */
export function LogoTrail() {
  const box = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (prefersStill()) return;
    const el = box.current!,
      row = track.current!;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) el.dataset.wait = "";
        else if (e.intersectionRatio > 0.55) delete el.dataset.wait;
      },
      { threshold: [0, 0.6] },
    );
    io.observe(el);

    let x = 0,
      speed = 0,
      raf = 0,
      then = 0;
    /** Moves the row by so many pixels, over the seam as well. */
    const shift = (px: number) => {
      const a = row.getAnimations()[0],
        lap = Number(a?.effect?.getComputedTiming().duration);
      if (!a || !lap) return;
      const next = Number(a.currentTime) - (px / (row.offsetWidth / 2)) * lap;
      a.currentTime = ((next % lap) + lap) % lap;
    };
    const glide = () => {
      shift(speed);
      speed *= 0.94;
      if (Math.abs(speed) > 0.3) raf = requestAnimationFrame(glide);
      else delete el.dataset.held;
    };
    const down = (e: PointerEvent) => {
      if (e.button) return;
      cancelAnimationFrame(raf);
      el.dataset.held = "";
      el.setPointerCapture(e.pointerId);
      x = e.clientX;
      speed = 0;
    };
    const move = (e: PointerEvent) => {
      if (!el.hasPointerCapture(e.pointerId)) return;
      speed = e.clientX - x;
      x = e.clientX;
      then = e.timeStamp;
      shift(speed);
    };
    const up = (e: PointerEvent) => {
      if (el.dataset.held === undefined) return;
      // Held still before letting go: no glide.
      if (e.timeStamp - then > 80) speed = 0;
      raf = requestAnimationFrame(glide);
    };
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
    };
  }, []);

  return (
    <div className="trail-set">
      <h3 className="trail-title">Brands we have worked with</h3>
      <div className="trail" ref={box}>
        <div className="trail-rise">
          <div className="trail-track" ref={track}>
            {[false, true].map((copy) => (
              <ul key={String(copy)} aria-label="Companies" aria-hidden={copy} data-copy={copy}>
                {clients.map((c) => (
                  <li key={c.logo}>
                    <Image
                      src={`/clients/${c.logo}.webp`}
                      alt={c.name}
                      width={c.width}
                      height={c.height}
                      data-logo={c.logo}
                      // Loaded with the page at low priority, so they are there when the row rises
                      loading="eager"
                      fetchPriority="low"
                      draggable={false}
                    />
                  </li>
                ))}
              </ul>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
