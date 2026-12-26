"use client";
import { useEffect, useRef } from "react";
import { damp, frames, lean } from "@/lib/frames";

const tabs = ["Floors", "Walls", "Samples", "Basket 2"];

/**
 * Web development: one page, taken apart into the sheets it is made of. The plan lies at the bottom, the
 * picture and the color above it, then the words, and on top what visitors press. Scrolling closes it.
 */
export function WebHero({ children }: { children: React.ReactNode }) {
  const hero = useRef<HTMLElement>(null),
    set = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const box = hero.current!,
      el = set.current!,
      mouse = lean(box);
    let open = 0,
      x = 0,
      y = 0,
      wait = 0.5;
    const stop = frames(box, (dt) => {
      wait -= dt;
      const gone = Math.min(1, Math.max(0, window.scrollY / (window.innerHeight * 0.62)));
      open = damp(open, wait > 0 ? 0 : 1 - gone, wait > -1.6 ? 3.2 : 9, dt);
      x = damp(x, mouse.p.x, 4, dt);
      y = damp(y, mouse.p.y, 4, dt);
      el.style.setProperty("--open", open.toFixed(4));
      el.style.setProperty("--x", x.toFixed(3));
      el.style.setProperty("--y", y.toFixed(3));
    });
    return () => {
      stop();
      mouse.end();
    };
  }, []);
  return (
    <section className="sec nh nh-web" data-ground="deep" data-tone="deep" data-hero ref={hero}>
      <div className="wrap wx">
        <div className="wx-words">{children}</div>
        <div className="wx-view" aria-hidden>
          <div className="wx-set" ref={set}>
            <div className="wx-sheet wx-plan">
              <svg viewBox="0 0 800 500">
                <path d="M36 24h60v20H36zM530 26h236v16H530zM36 128h272v144H36zM36 426h126v38H36zM430 64h370v436H268z" />
                <path d="M430 64 800 500M800 64 268 500" className="wx-thin" />
                <path
                  d="M36 312h210M36 332h176M36 352h196M36 96h272M36 92v8M308 92v8"
                  className="wx-thin"
                />
              </svg>
            </div>
            <div className="wx-sheet wx-look">
              <i className="wx-shade wx-shade-a" />
              <i className="wx-shade wx-shade-b" />
            </div>
            <div className="wx-sheet wx-type">
              <p className="wx-nav">
                <strong>Korrin</strong>
                {tabs.map((t) => (
                  <span key={t}>{t}</span>
                ))}
              </p>
              <p className="wx-big">
                Lay the floor
                <br />
                before you
                <br />
                buy it.
              </p>
              <p className="wx-note">Pick a tile, see it in your room and order a sample.</p>
            </div>
            <div className="wx-sheet wx-act">
              <span className="wx-btn">Start with a tile</span>
              <div className="wx-card">
                <strong>Garden room</strong>
                <span className="wx-dots">
                  <i />
                  <i />
                  <i />
                  <i />
                </span>
                <span className="wx-sum">
                  Boxes needed <em>17</em>
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
