"use client";
import { useEffect, useRef } from "react";
import { scrub } from "@/lib/scrub";
import { prefersStill } from "@/lib/ui";

/**
 * Full-screen scenes that lie on top of each other. Each one waits until its last line has been on
 * screen, then the next one climbs over it. Without JavaScript or with reduced motion they are plain sections.
 */
export function Stack({ children }: { children: React.ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (prefersStill()) return;
    const el = box.current!,
      scenes = [...el.querySelectorAll<HTMLElement>(":scope > .sx-scene")];
    // A scene taller than the screen sticks once its end is reached, so nothing is ever covered unread.
    const fit = () => {
      const vh = window.innerHeight;
      scenes.forEach((s) => s.style.setProperty("--top", `${Math.min(0, vh - s.offsetHeight)}px`));
    };
    const size = new ResizeObserver(fit);
    scenes.forEach((s) => size.observe(s));
    window.addEventListener("resize", fit);
    fit();
    el.dataset.on = "true";
    const offs = scenes
      .slice(1)
      .map((next, i) =>
        scrub(next, "over", (p) => scenes[i].style.setProperty("--over", p.toFixed(4))),
      );
    // A covered scene can still hold a link. When the keyboard reaches it, bring the scene back.
    const focus = (e: FocusEvent) => {
      const i = scenes.findIndex((s) => s.contains(e.target as Node)),
        next = scenes[i + 1];
      if (!next || next.getBoundingClientRect().top > window.innerHeight * 0.9) return;
      const y =
        el.getBoundingClientRect().top +
        window.scrollY +
        scenes.slice(0, i).reduce((h, s) => h + s.offsetHeight, 0);
      window.scrollTo({
        top: y + Math.max(0, scenes[i].offsetHeight - window.innerHeight),
        behavior: "instant",
      });
    };
    el.addEventListener("focusin", focus);
    return () => {
      size.disconnect();
      window.removeEventListener("resize", fit);
      el.removeEventListener("focusin", focus);
      offs.forEach((f) => f());
      delete el.dataset.on;
    };
  }, []);
  return (
    <div className="sx" ref={box}>
      {children}
    </div>
  );
}
