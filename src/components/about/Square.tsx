"use client";
import { useEffect, useRef } from "react";
import { scrub } from "@/lib/scrub";
import { prefersStill } from "@/lib/ui";

const OFF = 17;
/** Two boards that are not square yet. Scrolling turns the upright one until the corner reads 90 degrees, and the mark is complete. */
export function Square() {
  const box = useRef<HTMLDivElement>(null),
    num = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (prefersStill()) return;
    const el = box.current!,
      label = num.current!,
      scene = el.closest<HTMLElement>(".sq")!;
    return scrub(scene, "pin", (p) => {
      const k = Math.min(1, Math.max(0, (p - 0.08) / 0.5)),
        e = 1 - (1 - k) ** 3;
      el.style.setProperty("--turn", `${((1 - e) * OFF).toFixed(2)}deg`);
      el.style.setProperty("--set", Math.min(1, Math.max(0, (p - 0.52) / 0.16)).toFixed(3));
      label.textContent = String(Math.round(90 - (1 - e) * OFF));
      scene.dataset.square = String(k >= 1);
    });
  }, []);
  return (
    <div className="sq-draw" ref={box} aria-hidden>
      <svg viewBox="-34 -8 142 116">
        <polygon className="sq-flat" points="29.54,74 100,74 100,100 3.54,100" />
        <polygon className="sq-up" points="0,0 26,0 26,70.46 0,96.46" />
        <polygon className="sq-tri" points="33,67 100,67 100,0" />
      </svg>
      <p className="sq-num">
        <span ref={num}>90</span>&deg;
      </p>
    </div>
  );
}
