"use client";
import { usePathname, useRouter } from "next/navigation";
import { type CSSProperties, useEffect, useRef } from "react";
import { LETTERS } from "@/components/ui/Logo";
import { prefersStill } from "@/lib/ui";

/** From the click until the screen may be uncovered, so the logo has time to come together. */
const HOLD = 1240;

/**
 * Page change: sheets with a 45 degree edge cross the screen. While they cover it, the logo is put together from
 * its pieces, and if the next page takes longer the pieces move apart and set again.
 */
export function Wipe() {
  const el = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const path = usePathname();
  const busy = useRef(false);
  const since = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  /** Moves the sheet away. */
  const uncover = () => {
    clearTimeout(timer.current);
    if (!busy.current || !el.current) return;
    busy.current = false;
    el.current.dataset.state = "out";
    timer.current = setTimeout(() => {
      if (el.current && !busy.current) el.current.dataset.state = "idle";
    }, 640);
  };

  // The new page is there: go to its top and uncover it.
  useEffect(() => {
    if (!busy.current) return;
    window.dispatchEvent(new Event("lynorm:top"));
    clearTimeout(timer.current);
    timer.current = setTimeout(
      () => requestAnimationFrame(() => requestAnimationFrame(uncover)),
      Math.max(0, since.current + HOLD - performance.now()),
    );
  }, [path]);

  // Ordinary links inside the site cover the screen first. New tabs, downloads and marked links are left alone.
  useEffect(() => {
    const click = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)
        return;
      const a = (e.target as Element).closest?.("a");
      if (
        !a ||
        a.target === "_blank" ||
        a.hasAttribute("download") ||
        a.hasAttribute("data-talk") ||
        a.hasAttribute("data-plain")
      )
        return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || url.pathname === location.pathname) return;
      if (prefersStill()) return;
      e.preventDefault();
      if (busy.current) return;
      busy.current = true;
      since.current = performance.now();
      const to = url.pathname + url.search + url.hash;
      router.prefetch(to);
      el.current!.dataset.state = "in";
      clearTimeout(timer.current);
      timer.current = setTimeout(() => {
        router.push(to);
        // If the page takes too long, the screen is never left covered.
        timer.current = setTimeout(uncover, 5000);
      }, 430);
    };
    document.addEventListener("click", click, true);
    return () => document.removeEventListener("click", click, true);
  }, [router]);

  return (
    <div ref={el} className="wipe" data-state="idle" aria-hidden>
      <i />
      <i />
      <i>
        <span className="wipe-logo">
          <span className="wipe-mark">
            <b />
            <b />
            <b />
          </span>
          {LETTERS.map((l, i) => (
            <span
              key={l.mid}
              className="wipe-letter"
              style={{ "--i": i, "--x": l.from, "--w": l.to - l.from } as CSSProperties}
            >
              <svg viewBox={`${l.from} -1.2 ${l.to - l.from} 60.4`}>
                <path d={l.d} fill="currentColor" />
              </svg>
            </span>
          ))}
        </span>
      </i>
    </div>
  );
}
