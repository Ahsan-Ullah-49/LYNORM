"use client";
import { useEffect, useRef, useState } from "react";
import { level, record } from "@/content/about";
import { scrub } from "@/lib/scrub";
import { prefersStill } from "@/lib/ui";
import { Count } from "./Count";
import { FiverrBadge } from "./FiverrBadge";
import { Mark } from "./Logo";

/** The marks around a coin. Each one is a small block, like the blocks behind the page. */
const Marks = ({ n }: { n: number }) => (
  <svg className="dial-marks" viewBox="-100 -100 200 200" aria-hidden>
    {Array.from({ length: n }, (_, i) => (
      <rect
        key={i}
        x="-1.7"
        y="-97"
        width="3.4"
        height={i % 5 ? 6 : 11}
        transform={`rotate(${(i * 360) / n})`}
      />
    ))}
  </svg>
);

/** The body of a coin: slices between a front and a back, so it is as thick as it looks when it turns. */
function Coin({ n, children }: { n: number; children: React.ReactNode }) {
  return (
    <>
      {Array.from({ length: 10 }, (_, k) => (
        <span
          key={k}
          className="dial-slice"
          style={{ "--k": k } as React.CSSProperties}
          aria-hidden
        />
      ))}
      <span className="dial-back" aria-hidden>
        <Mark />
      </span>
      <span className="dial-front">
        <Marks n={n} />
        <span className="dial-face">{children}</span>
      </span>
    </>
  );
}

/** Throws a coin up and turns it over once. */
function flip(el: Element | null, way: number) {
  if (!el || prefersStill()) return;
  el.getAnimations().forEach((a) => a.cancel());
  const at = (y: number, up: number) =>
    `translate3d(0, ${-up * 0.35}px, ${up}px) rotateY(${way * y}deg)`;
  el.animate(
    [
      { transform: at(0, 0), easing: "cubic-bezier(0.3, 0, 0.7, 0.6)" },
      { transform: at(170, 130), offset: 0.38, easing: "cubic-bezier(0.3, 0.4, 0.4, 1)" },
      { transform: at(376, 18), offset: 0.8, easing: "ease-in-out" },
      { transform: at(360, 0) },
    ],
    { duration: 1250 },
  );
}

/** A number on a coin. A press throws the coin and the number is counted again. */
function NumberCoin({ to, label, n, way }: { to: number; label: string; n: number; way: number }) {
  const spin = useRef<HTMLSpanElement>(null);
  const [turn, setTurn] = useState(0);
  return (
    <button
      type="button"
      className="dial"
      data-tilt
      onClick={() => {
        flip(spin.current, way);
        setTurn(turn + 1);
      }}
    >
      <span className="dial-spin" ref={spin}>
        <Coin n={n}>
          <strong>
            <Count key={turn} to={to} />
          </strong>
          <span>{label}</span>
        </Coin>
      </span>
    </button>
  );
}

/**
 * The founders' numbers on three coins. The two small ones start behind the large one and roll out to
 * its sides while the section comes in. They lean towards the pointer.
 */
export function Record() {
  const box = useRef<HTMLUListElement>(null);
  const seller = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (prefersStill()) return;
    const el = box.current!;
    return scrub(el, "enter", (p) => el.style.setProperty("--p", p.toFixed(4)));
  }, []);
  const [projects, clients] = record;
  return (
    <ul className="dials" ref={box}>
      <li className="dial-seat dial-big">
        <NumberCoin {...projects} n={60} way={1} />
      </li>
      <li className="dial-seat dial-left">
        <NumberCoin {...clients} n={40} way={-1} />
      </li>
      <li className="dial-seat dial-right">
        <a
          className="dial"
          href={level.profile}
          target="_blank"
          rel="noopener noreferrer"
          data-tilt
          aria-label={`${level.title}, ${level.text}. Opens the profile in a new tab`}
          onClick={() => flip(seller.current, 1)}
        >
          <span className="dial-spin" ref={seller}>
            <Coin n={40}>
              <FiverrBadge />
              <strong>{level.title}</strong>
              <span className="link">{level.text}</span>
            </Coin>
          </span>
        </a>
      </li>
    </ul>
  );
}
