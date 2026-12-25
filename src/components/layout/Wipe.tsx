"use client";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { prefersStill } from "@/lib/ui";

/** Page change: a sheet with a 45 degree edge crosses the screen. */
export function Wipe() {
  const el = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const path = usePathname();
  const busy = useRef(false);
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
    const id = requestAnimationFrame(() => requestAnimationFrame(uncover));
    return () => cancelAnimationFrame(id);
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
    </div>
  );
}
