"use client";
import Image from "next/image";
import { useEffect, useRef } from "react";
import { liveSites } from "@/content/site";
import { prefersStill } from "@/lib/ui";

const NARROW = 340;
const PICS = [
  { src: `/live/${liveSites[0].key}-wide-0.webp`, w: 1440, h: 900 },
  { src: `/live/${liveSites[1].key}-wide-0.webp`, w: 1440, h: 900 },
  { src: "/work/korrin-tiles-1.webp", w: 1600, h: 1000 },
];

/**
 * Web development: the opening is a browser window that holds the real page. Its corner can be dragged,
 * and the layout inside changes from a desktop to a phone. It shows this once by itself.
 */
export function BrowserHero({ children }: { children: React.ReactNode }) {
  const area = useRef<HTMLDivElement>(null),
    win = useRef<HTMLDivElement>(null),
    grip = useRef<HTMLButtonElement>(null),
    size = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = win.current!,
      room = area.current!,
      handle = grip.current!,
      label = size.current!;
    let share = 1,
      goal = 1,
      speed = 0,
      raf = 0,
      last = 0,
      timer: ReturnType<typeof setTimeout> | undefined,
      held = false;
    /** 1 is as wide as there is room, 0 is a phone. */
    const put = () => {
      const full = room.clientWidth,
        // A phone has no room for a wider window, so there the window gets lower and wider in scale.
        least = Math.min(NARROW, full),
        wide = Math.round(least + (full - least) * Math.min(1.02, Math.max(0, share)));
      el.style.setProperty("--w", `${wide}px`);
      label.textContent = `${wide} px`;
      handle.setAttribute("aria-valuenow", String(wide));
      handle.setAttribute("aria-valuemax", String(full));
      el.dataset.moving = String(Math.abs(speed) > 0.02 || held);
    };
    const tick = (now: number) => {
      const dt = Math.min(0.04, (now - last) / 1000);
      last = now;
      speed += ((goal - share) * 130 - speed * 17) * dt;
      share += speed * dt;
      if (Math.abs(goal - share) < 0.0008 && Math.abs(speed) < 0.002 && !held) {
        share = goal;
        speed = raf = 0;
        put();
        return;
      }
      put();
      raf = requestAnimationFrame(tick);
    };
    const go = (to: number) => {
      goal = to;
      if (raf) return;
      last = performance.now();
      raf = requestAnimationFrame(tick);
    };
    const stop = () => timer && clearTimeout(timer);
    let from = 0,
      was = 1;
    const down = (e: PointerEvent) => {
        stop();
        held = true;
        from = e.clientX;
        was = share;
        handle.setPointerCapture(e.pointerId);
      },
      move = (e: PointerEvent) => {
        if (!held) return;
        // The window is centered, so both sides move.
        const span = Math.max(1, room.clientWidth - NARROW);
        go(Math.min(1, Math.max(0, was + ((e.clientX - from) * 2) / span)));
      },
      up = () => {
        held = false;
      },
      key = (e: KeyboardEvent) => {
        const by = { ArrowLeft: -0.12, ArrowRight: 0.12, Home: -1, End: 1 }[e.key];
        if (!by) return;
        e.preventDefault();
        stop();
        go(Math.min(1, Math.max(0, goal + by)));
      };
    handle.addEventListener("pointerdown", down);
    handle.addEventListener("pointermove", move);
    handle.addEventListener("pointerup", up);
    handle.addEventListener("pointercancel", up);
    handle.addEventListener("keydown", key);
    const watch = new ResizeObserver(put);
    watch.observe(room);
    if (!prefersStill() && room.clientWidth > NARROW * 1.6)
      timer = setTimeout(() => {
        go(0);
        timer = setTimeout(() => {
          go(0.52);
          timer = setTimeout(() => go(1), 1500);
        }, 1900);
      }, 1500);
    return () => {
      stop();
      cancelAnimationFrame(raf);
      watch.disconnect();
      handle.removeEventListener("pointerdown", down);
      handle.removeEventListener("pointermove", move);
      handle.removeEventListener("pointerup", up);
      handle.removeEventListener("pointercancel", up);
      handle.removeEventListener("keydown", key);
    };
  }, []);
  return (
    <section className="sec nh nh-web" data-ground="deep" data-tone="deep" data-hero>
      <div className="wrap">
        <div className="bw-area" ref={area}>
          <div className="bw" ref={win}>
            <div className="bw-top" aria-hidden>
              <svg viewBox="0 0 16 16">
                <path d="M1 1h4v10h10v4H1z" />
                <path className="bw-cut" d="M15 1v8H7z" />
              </svg>
              <span className="bw-url">your-business.com</span>
              <span className="bw-size" ref={size} />
            </div>
            <div className="bw-page">
              <div className="bw-words">{children}</div>
              <div className="bw-pics" aria-hidden>
                {PICS.map((p, i) => (
                  <Image
                    key={p.src}
                    src={p.src}
                    alt=""
                    width={p.w}
                    height={p.h}
                    sizes="(min-width: 900px) 45vw, 90vw"
                    priority={!i}
                  />
                ))}
              </div>
            </div>
            <button
              type="button"
              className="bw-grip"
              ref={grip}
              role="slider"
              aria-label="Width of the page"
              aria-valuemin={NARROW}
              aria-valuemax={NARROW}
              aria-valuenow={NARROW}
              aria-orientation="horizontal"
            >
              <svg viewBox="0 0 32 92" preserveAspectRatio="none" aria-hidden>
                <rect width="32" height="92" />
                <path d="M13 38v16L5 46zM19 38l8 8-8 8z" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
