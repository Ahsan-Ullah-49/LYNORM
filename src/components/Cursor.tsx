"use client";
import { useEffect, useRef } from "react";
import { prefersStill } from "@/lib/ui";

/**
 * The square. A small L follows the pointer. Over something you can use,
 * it moves to that item's corner and its two legs measure the item.
 * The arrow itself is a CSS cursor, so it never lags.
 */
export function Cursor() {
  const box = useRef<HTMLDivElement>(null);
  const tag = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches || prefersStill()) return;
    const b = box.current!;
    const t = tag.current!;
    let mx = -100,
      my = -100,
      x = -100,
      y = -100,
      w = 14,
      h = 14,
      tx = -100,
      ty = -100,
      raf = 0,
      last = 0,
      seen = false;
    let target: HTMLElement | null = null;
    let down = false;

    const frame = (now: number) => {
      // Same speed on a 30, 60 or 120 Hz screen
      const step = last ? Math.min(6, (now - last) / 16.7) : 1;
      last = now;
      let gx = mx + 14,
        gy = my + 14,
        gw = 14,
        gh = 14,
        k = 0.24;
      if (target && target.isConnected) {
        const r = target.getBoundingClientRect();
        const pad = down ? 3 : 7;
        if (r.width < window.innerWidth * 0.95 && r.height < window.innerHeight * 0.9) {
          gx = r.left - pad;
          gy = r.top - pad;
          gw = r.width + pad * 2;
          gh = r.height + pad * 2;
          k = 0.28;
        }
      }
      k = 1 - (1 - k) ** step;
      const kt = 1 - 0.7 ** step;
      x += (gx - x) * k;
      y += (gy - y) * k;
      w += (gw - w) * k;
      h += (gh - h) * k;
      tx += (mx + 22 - tx) * kt;
      ty += (my + 22 - ty) * kt;
      b.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`;
      b.style.width = `${w.toFixed(1)}px`;
      b.style.height = `${h.toFixed(1)}px`;
      t.style.transform = `translate3d(${tx.toFixed(1)}px,${ty.toFixed(1)}px,0)`;
      const still =
        Math.abs(gx - x) +
          Math.abs(gy - y) +
          Math.abs(gw - w) +
          Math.abs(gh - h) +
          Math.abs(mx + 22 - tx) +
          Math.abs(my + 22 - ty) <
        0.4;
      raf = still && !target ? 0 : requestAnimationFrame(frame);
    };
    const wake = () => {
      if (!raf) last = 0;
      if (!raf) raf = requestAnimationFrame(frame);
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      mx = e.clientX;
      my = e.clientY;
      if (!seen) {
        seen = true;
        x = mx;
        y = my;
        tx = mx;
        ty = my;
        b.dataset.on = "true";
      }
      const el = e.target as Element;
      // Norm moves by himself when the pointer finds him, so no frame around him.
      const hit = el.closest?.(".peek")
        ? null
        : el.closest?.<HTMLElement>("a, button, summary, select, [data-measure]") || null;
      if (hit !== target) {
        target = hit && !hit.matches("[disabled]") ? hit : null;
        const label = el.closest?.<HTMLElement>("[data-label]")?.dataset.label || "";
        b.dataset.hit = String(Boolean(target) && !label);
        if (label) t.textContent = label;
        t.dataset.on = String(Boolean(label));
        // an open <dialog> sits above the page, so the square moves into it
        const layer = document.querySelector("dialog[open]") || document.body;
        if (b.parentElement !== layer) {
          layer.append(b, t);
        }
      }
      wake();
    };
    const press = () => {
      down = true;
      wake();
    };
    const lift = () => {
      down = false;
      wake();
    };
    const leave = () => {
      seen = false;
      b.dataset.on = "false";
      t.dataset.on = "false";
      target = null;
    };
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerdown", press, { passive: true });
    window.addEventListener("pointerup", lift, { passive: true });
    window.addEventListener("scroll", wake, { passive: true });
    document.documentElement.addEventListener("mouseleave", leave);
    const home = b.parentElement!;
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", press);
      window.removeEventListener("pointerup", lift);
      window.removeEventListener("scroll", wake);
      document.documentElement.removeEventListener("mouseleave", leave);
      if (home.isConnected) home.append(b, t);
    };
  }, []);

  return (
    <div className="square-home" aria-hidden>
      <div ref={box} className="square" />
      <span ref={tag} className="square-tag" />
    </div>
  );
}
