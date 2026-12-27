"use client";
import { useEffect, useRef } from "react";
import { processSteps } from "@/content/about";
import { scrub } from "@/lib/scrub";
import { prefersStill, scrollToY } from "@/lib/ui";

const LAST = processSteps.length - 1;

/** What stands in each round: a message, a plan, a folder, blocks, a page with a mark, a check. */
const signs = [
  <path key="0" d="M6 9h36v25H23l-10 9v-9H6zM13 17h22v3.600H13zM13 24h14v3.600H13z" />,
  <path
    key="1"
    d="M10 4h20l9 9v31H10zM16 17h17v3.600H16zM16 24.500h17v3.600H16zM16 32h9v3.600h-9z"
  />,
  <path key="2" d="M4 10h15l5 5h20v7H4zM4 25h40v15H4z" />,
  <path key="3" d="M17 6h14v12H17zM9 20.500h14v12H9zM25 20.500h14v12H25zM4 35h40v5H4z" />,
  <path key="4" d="M5 7h38v23H5zM10 12v13h28V12zM21 33l17 7-7 2.600-3 6z" />,
];

/**
 * The six steps on one screen, told from the client's side. Scrolling sends color through the cable.
 * Each round fills a little higher than the one before it, and the last one closes with a green check.
 * --in on a step says how far its color is, from 0 to 1. Without scripts everything stands finished.
 */
export function Process({ title, text }: { title: string; text: string }) {
  const box = useRef<HTMLElement>(null);
  const list = useRef<HTMLOListElement>(null);
  useEffect(() => {
    if (prefersStill()) return;
    const steps = [...list.current!.children] as HTMLElement[];
    const show = (p: number) => {
      // The color waits a moment at the start and rests at the end, so both can be read.
      const at = Math.min(1, Math.max(0, (p - 0.06) / 0.8)) * LAST;
      const now = Math.min(LAST, Math.floor(at + 0.35));
      steps.forEach((li, i) => {
        li.dataset.done = String(at >= i - 0.02);
        li.dataset.on = String(i === now);
        li.dataset.past = String(i < now);
        li.style.setProperty("--in", Math.min(1, Math.max(0, at - i + 1)).toFixed(4));
      });
    };
    show(0);
    return scrub(box.current!, "pin", show);
  }, []);
  const go = (i: number) => {
    const el = box.current!,
      room = el.offsetHeight - window.innerHeight;
    if (room < 80) return;
    scrollToY(
      el.getBoundingClientRect().top + window.scrollY + room * (0.06 + (0.8 * i) / LAST + 0.01),
    );
  };
  return (
    <section
      className="line-sec"
      ref={box}
      data-ground="chalk"
      data-tone="chalk"
      aria-labelledby="how-title"
    >
      <div className="line-pin">
        <div className="wrap line-in">
          <div className="line-head">
            <h2 id="how-title" className="head" data-lines>
              {title}
            </h2>
            <p className="lead">{text}</p>
          </div>
          <ol className="line" ref={list}>
            {processSteps.map((s, i) => (
              <li
                key={s.name}
                data-on={i === LAST}
                data-done="true"
                style={{ "--i": i, "--fill": (i + 1) / (LAST + 1) } as React.CSSProperties}
              >
                {i > 0 && <span className="line-wire" aria-hidden />}
                <button
                  type="button"
                  className="line-stop"
                  onClick={() => go(i)}
                  aria-label={`Go to step ${i + 1}, ${s.name}`}
                >
                  <span className="line-glass">
                    <span className="line-level" />
                  </span>
                  <svg viewBox="0 0 48 48" aria-hidden>
                    {signs[i] ?? (
                      <path className="line-check" d="M11 25l9 9 18-20" pathLength="1" />
                    )}
                  </svg>
                </button>
                <h3 className="line-name">{s.name}</h3>
                <div className="line-text">
                  <span className="line-no" aria-hidden>
                    {i + 1}
                  </span>
                  <p>
                    <b>What you do</b>
                    {s.you}
                  </p>
                  <p>
                    <b>What you get</b>
                    {s.get}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
