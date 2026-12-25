"use client";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

/**
 * Paints the background of every [data-ground] section in a layer under the 3D canvas,
 * so the blocks sit between a section's color and its words. Without JavaScript each
 * section simply paints its own background.
 */
export function Grounds() {
  const box = useRef<HTMLDivElement>(null);
  const path = usePathname();
  useEffect(() => {
    const root = document.documentElement,
      main = document.getElementById("main"),
      el = box.current!;
    if (!main) return;
    const list = [...main.querySelectorAll<HTMLElement>("[data-ground]")];
    el.replaceChildren(
      ...list.map((s) => {
        const d = document.createElement("div");
        d.dataset.tone = s.dataset.tone || s.dataset.ground;
        return d;
      }),
    );
    const place = () => {
      const y = window.scrollY;
      const spots = list.map((s) => s.getBoundingClientRect());
      spots.forEach((r, i) => {
        const d = el.children[i] as HTMLElement;
        d.style.top = `${r.top + y}px`;
        d.style.height = `${r.height}px`;
      });
      root.dataset.grounds = "on";
    };
    place();
    const watch = new ResizeObserver(place);
    watch.observe(main);
    list.forEach((s) => watch.observe(s));
    return () => {
      watch.disconnect();
      delete root.dataset.grounds;
    };
  }, [path]);
  return <div className="grounds" ref={box} aria-hidden />;
}
