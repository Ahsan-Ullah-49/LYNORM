"use client";
import Image from "next/image";
import { useEffect, useRef, type CSSProperties } from "react";
import { SellerBadge } from "@/components/ui/SellerBadge";
import type { Founder } from "@/content/about";
import { damp, frames, lean } from "@/lib/frames";

/**
 * The two founders as posters with real depth. The person stands in front of the first name with two
 * flat prints of the same outline behind. Only the head rises over the edge, all the rest stays on the
 * sheet. The layers move apart with the mouse, and the letters jump where it passes. Without a mouse a
 * slow wave does the same.
 */
export function FounderPosters({ people }: { people: Founder[] }) {
  return (
    <div className="wrap fk">
      {people.map((f, i) => (
        <Poster key={f.name} f={f} i={i} />
      ))}
    </div>
  );
}

function Poster({ f, i }: { f: Founder; i: number }) {
  const box = useRef<HTMLElement>(null);
  const first = f.name.split(" ")[0];
  useEffect(() => {
    const el = box.current!,
      letters = [...el.querySelectorAll<HTMLElement>(".fk-first i")],
      jump = letters.map(() => 0),
      hand = lean(el);
    let x = 0,
      y = 0,
      open = 0;
    const stop = frames(el, (dt, now) => {
      const { x: hx, y: hy } = hand.p,
        idle = !hx && !hy,
        t = now * 0.8 + i * 1.9;
      x = damp(x, idle ? Math.sin(t) * 0.42 : hx, 4.5, dt);
      y = damp(y, idle ? Math.cos(t * 0.7) * 0.3 : hy, 4.5, dt);
      open = damp(open, 1, 2.4, dt);
      el.style.setProperty("--mx", x.toFixed(4));
      el.style.setProperty("--my", y.toFixed(4));
      el.style.setProperty("--open", open.toFixed(4));
      // With no mouse a wave runs through the name every few seconds.
      const at = idle ? ((now * 0.55 + i * 1.4) % 4) * 2 - 2 : hx;
      letters.forEach((l, k) => {
        const from = at - (((k + 0.5) / letters.length) * 2 - 1),
          to = Math.exp(-from * from * 9);
        jump[k] = damp(jump[k], to, 9, dt);
        l.style.transform = `translateY(${(jump[k] * -12).toFixed(2)}%)`;
      });
    });
    return () => {
      stop();
      hand.end();
    };
  }, [i]);

  return (
    <article ref={box} className={`fk-one fk-${i}`}>
      <div className="fk-stage" style={{ "--cut": `url(${f.cut.src})` } as CSSProperties}>
        <span className="fk-field" aria-hidden />
        <span className="fk-wedge" aria-hidden />
        <span className="fk-first" aria-hidden>
          {[...first].map((c, k) => (
            <i key={k}>{c}</i>
          ))}
        </span>
        <span className="fk-prints" aria-hidden>
          <span className="fk-print" />
          <span className="fk-print" />
        </span>
        <span className="fk-body">
          <Image
            src={f.cut.src}
            alt={`${f.name}, co-founder of LYNORM`}
            width={f.cut.w}
            height={f.cut.h}
            sizes="(min-width: 760px) 46vw, 92vw"
            quality={90}
          />
        </span>
        <p className="fk-years">
          <strong>{f.years}</strong> years of experience
        </p>
        {f.badge && (
          <p className="fk-badge">
            <SellerBadge text={f.badge} profile={f.profile} />
          </p>
        )}
        <h3 className="fk-name">{f.name}</h3>
      </div>
      <div className="fk-text">
        <p className="fk-role">{f.role}</p>
        <p>{f.text}</p>
      </div>
    </article>
  );
}
