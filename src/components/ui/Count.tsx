"use client";
import { useEffect, useRef } from "react";
import { prefersStill } from "@/lib/ui";

/** Runs from zero to the real number every time it comes into view. The full number is in the page from the start. */
export function Count({ to, after = "+" }: { to: number; after?: string }) {
  const el = useRef<HTMLSpanElement>(null);
  const text = to.toLocaleString("en-US");
  useEffect(() => {
    const n = el.current!;
    if (prefersStill()) return;
    let raf = 0,
      on = false,
      sure = 0;
    const put = (v: number) => {
      n.textContent = Math.round(v).toLocaleString("en-US") + after;
    };
    const io = new IntersectionObserver(
      (seen) => {
        const e = seen[seen.length - 1];
        if (!e.isIntersecting) {
          cancelAnimationFrame(raf);
          clearTimeout(sure);
          on = false;
          put(0);
          return;
        }
        if (on) return;
        on = true;
        const from = performance.now(),
          length = 1500;
        const step = (now: number) => {
          const t = Math.min(1, Math.max(0, (now - from) / length));
          put(to * (1 - (1 - t) ** 4));
          if (t < 1) raf = requestAnimationFrame(step);
        };
        raf = requestAnimationFrame(step);
        // Whatever happens to the frames, the real number is there two seconds later.
        sure = window.setTimeout(() => {
          cancelAnimationFrame(raf);
          put(to);
        }, length + 500);
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    io.observe(n);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      clearTimeout(sure);
      put(to);
    };
  }, [to, after]);
  return (
    <>
      <span className="vh">
        {text}
        {after}
      </span>
      <span
        className="count"
        aria-hidden
        style={{ minWidth: `${(text + after).length * 0.62}em` }}
        ref={el}
      >
        {text}
        {after}
      </span>
    </>
  );
}
