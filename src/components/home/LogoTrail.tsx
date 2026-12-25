"use client";
import Image from "next/image";
import { useEffect, useRef } from "react";
import { clients } from "@/content/about";
import { prefersStill } from "@/lib/ui";

/**
 * Client logos in an endless loop. The track holds the row twice and moves by one row, so the end
 * meets the start. A row is wider than the window it runs in, so no logo shows twice at a time.
 * The logos rise behind a slanted edge each time the row comes into view, already moving.
 */
export function LogoTrail() {
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (prefersStill()) return;
    const el = box.current!;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) el.dataset.wait = "";
        else if (e.intersectionRatio > 0.55) delete el.dataset.wait;
      },
      { threshold: [0, 0.6] },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div className="trail-set">
      <h3 className="trail-title">
        Businesses whose websites, software and landing pages we build
      </h3>
      <div className="trail" ref={box}>
        <div className="trail-rise">
          <div className="trail-track">
            {[false, true].map((copy) => (
              <ul key={String(copy)} aria-label="Clients" aria-hidden={copy} data-copy={copy}>
                {clients.map((c) => (
                  <li key={c.logo}>
                    <Image
                      src={`/clients/${c.logo}.webp`}
                      alt={c.name}
                      width={c.width}
                      height={c.height}
                      data-logo={c.logo}
                      // Loaded with the page at low priority, so they are there when the row rises
                      loading="eager"
                      fetchPriority="low"
                      draggable={false}
                    />
                  </li>
                ))}
              </ul>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
