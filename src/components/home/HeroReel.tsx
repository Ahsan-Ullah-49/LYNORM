"use client";
import { useEffect, useRef, useState } from "react";
import { showreel } from "@/content/site";
import { playSeen } from "@/lib/ui";

/**
 * The showreel behind the opening words. It has no sound and scrolls away with the page. The button stops
 * it, and with it the changing words, for people who want a quiet page.
 */
export function HeroReel() {
  const el = useRef<HTMLVideoElement>(null);
  const [off, setOff] = useState(false);
  useEffect(() => {
    if (!off) return playSeen(el.current!, "0px", 0.05);
    el.current!.pause();
  }, [off]);
  return (
    <>
      <div className="hero-film" aria-hidden>
        <video
          ref={el}
          poster={showreel.poster}
          muted
          loop
          playsInline
          preload="none"
          tabIndex={-1}
        >
          <source src={showreel.phone} media="(max-width: 700px)" type="video/mp4" />
          <source src={showreel.src} type="video/mp4" />
        </video>
      </div>
      <button
        type="button"
        className="hero-stop"
        data-off={off}
        aria-label={off ? "Play the background video" : "Stop the background video"}
        onClick={() => setOff(!off)}
      >
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden>
          <path d={off ? "M7 4l13 8-13 8z" : "M6 4h4v16H6zM14 4h4v16h-4z"} />
        </svg>
      </button>
    </>
  );
}
