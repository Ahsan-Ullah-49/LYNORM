"use client";
import { useEffect, useRef } from "react";
import { processSteps } from "@/content/about";

/** A measuring rule runs down the steps. The wedge marks where you are. */
export function Process() {
  const list = useRef<HTMLOListElement>(null);
  useEffect(() => {
    const el = list.current!;
    let raf = 0;
    const run = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (window.innerHeight * 0.56 - r.top) / r.height));
      el.style.setProperty("--p", p.toFixed(4));
      const line = window.innerHeight * 0.56,
        steps = [...el.children] as HTMLElement[];
      const at = steps.filter((li) => li.getBoundingClientRect().top < line).length - 1;
      steps.forEach((li, i) => {
        li.dataset.done = String(i <= at);
        li.dataset.on = String(i === Math.max(0, at));
      });
    };
    const ask = () => {
      if (!raf) raf = requestAnimationFrame(run);
    };
    run();
    window.addEventListener("scroll", ask, { passive: true });
    window.addEventListener("resize", ask);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", ask);
      window.removeEventListener("resize", ask);
    };
  }, []);
  return (
    <ol className="steps" ref={list}>
      {processSteps.map((s) => (
        <li key={s.name}>
          <h3 className="steps-name">{s.name}</h3>
          <p>{s.text}</p>
        </li>
      ))}
    </ol>
  );
}
