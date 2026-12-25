"use client";
import { useEffect, useRef, useState } from "react";
import { prefersStill, track } from "@/lib/ui";

/**
 * A silent project clip. It plays while it is on screen, until the visitor takes over with the
 * button.
 */
export function Clip({ src, poster, label }: { src: string; poster: string; label: string }) {
  const v = useRef<HTMLVideoElement>(null);
  const [on, setOn] = useState(false);
  const byHand = useRef(false),
    counted = useRef(false);
  useEffect(() => {
    const el = v.current!;
    const io = new IntersectionObserver(
      (seen) => {
        const e = seen[seen.length - 1];
        if (!e.isIntersecting) el.pause();
        else if (!byHand.current && !prefersStill()) el.play().catch(() => {});
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div className="clip">
      <video
        ref={v}
        src={src}
        poster={poster}
        muted
        loop
        playsInline
        preload="none"
        width={1280}
        height={720}
        aria-label={label}
        onPlay={() => {
          setOn(true);
          if (!counted.current) counted.current = track("video_play", { clip: src });
        }}
        onPause={() => setOn(false)}
      />
      <button
        type="button"
        className="film-play"
        aria-label={on ? "Pause clip" : "Play clip"}
        onClick={() => {
          byHand.current = true;
          const x = v.current!;
          if (x.paused) x.play().catch(() => {});
          else x.pause();
        }}
      >
        <svg viewBox="0 0 24 24" aria-hidden>
          {on ? (
            <path d="M5 4h5v16H5zM14 4h5v16h-5z" fill="currentColor" />
          ) : (
            <path d="M5 3v18L21 12z" fill="currentColor" />
          )}
        </svg>
      </button>
    </div>
  );
}
