"use client";
import { useEffect, useRef } from "react";
import { Roll } from "@/components/ui/Roll";
import { openTalk, prefersStill } from "@/lib/ui";

/** Twelve round petals on a circle. */
const PETALS = (() => {
  const n = 12,
    r = 84,
    at = (i: number) => {
      const a = (i / n) * Math.PI * 2;
      return `${(100 + Math.cos(a) * r).toFixed(2)} ${(100 + Math.sin(a) * r).toFixed(2)}`;
    };
  return `M${at(0)}${Array.from({ length: n }, (_, i) => `A23 23 0 0 1 ${at(i + 1)}`).join("")}Z`;
})();
/** Keeps v between a and b, whichever of the two is larger. */
const clamp = (v: number, a: number, b: number) =>
  Math.min(Math.max(a, b), Math.max(Math.min(a, b), v));

/**
 * The contact button of the closing section. With a mouse it travels to the pointer and never leaves
 * the section. On touch screens and with the keyboard it waits in its place under the words.
 */
export function Bloom({ label, topic }: { label: string; topic?: string }) {
  const seat = useRef<HTMLDivElement>(null);
  const flower = useRef<HTMLAnchorElement>(null);
  useEffect(() => {
    const home = seat.current!,
      el = flower.current!,
      area = home.closest<HTMLElement>("section")!;
    if (prefersStill() || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    let raf = 0,
      x = 0,
      y = 0,
      vx = 0,
      vy = 0,
      px = 0,
      py = 0,
      inside = false,
      last = 0;
    const step = (now: number) => {
      const dt = Math.min(0.034, (now - last) / 1000 || 0.016);
      last = now;
      const h = home.getBoundingClientRect(),
        a = area.getBoundingClientRect(),
        half = h.width / 2 + 6;
      const hx = h.left + h.width / 2,
        hy = h.top + h.height / 2;
      const held = inside && py >= a.top && py <= a.bottom && !el.matches(":focus-visible");
      const tx = held ? clamp(px, a.left + half, a.right - half) - hx : 0,
        ty = held ? clamp(py, a.top + half, a.bottom - half) - hy : 0;
      // A soft spring: it arrives quickly and settles once.
      vx += ((tx - x) * 90 - vx * 15) * dt;
      vy += ((ty - y) * 90 - vy * 15) * dt;
      x += vx * dt;
      y += vy * dt;
      el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) rotate(${clamp(vx * 0.012, -14, 14).toFixed(2)}deg)`;
      if (!held && Math.abs(x) + Math.abs(y) + Math.abs(vx) + Math.abs(vy) < 0.4) {
        raf = 0;
        return;
      }
      raf = requestAnimationFrame(step);
    };
    const wake = () => {
      if (!raf) {
        last = performance.now();
        raf = requestAnimationFrame(step);
      }
    };
    const move = (e: PointerEvent) => {
      px = e.clientX;
      py = e.clientY;
      inside = true;
      wake();
    };
    const leave = () => {
      inside = false;
      wake();
    };
    area.addEventListener("pointermove", move, { passive: true });
    area.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(raf);
      area.removeEventListener("pointermove", move);
      area.removeEventListener("pointerleave", leave);
    };
  }, []);
  // The longest word decides the letter size, so every service name stays inside the petals.
  const longest = Math.max(...label.split(" ").map((w) => w.length));
  return (
    <div className="bloom-seat" ref={seat}>
      <a
        ref={flower}
        href="/contact"
        data-talk
        className="bloom"
        aria-haspopup="dialog"
        onClick={(e) => {
          if (e.metaKey || e.ctrlKey || e.shiftKey) return;
          e.preventDefault();
          openTalk({ topic });
        }}
      >
        <svg viewBox="-8 -8 216 216" aria-hidden>
          <path className="bloom-back" d={PETALS} />
          <path className="bloom-front" d={PETALS} />
          <path className="bloom-fill" d={PETALS} />
        </svg>
        <span
          className="bloom-text"
          data-long={label.length > 12}
          style={{ "--n": longest } as React.CSSProperties}
        >
          <Roll>{label}</Roll>
        </span>
      </a>
    </div>
  );
}
