"use client";
import { useEffect, useRef, useState } from "react";
import { frames } from "@/lib/frames";
import { prefersStill } from "@/lib/ui";

/** One shot of the edit. `from` is its place in the clip, `at` and `end` its place on the timeline, in seconds. */
const shots = [
  { clip: 0, from: 0, at: 0, end: 2.8, look: "wide" },
  { clip: 1, from: 1.4, at: 2.8, end: 5.2, look: "wide" },
  { clip: 0, from: 3, at: 5.2, end: 7.2, look: "sun" },
  { clip: 1, from: 3.4, at: 7.2, end: 9.4, look: "cup" },
  { clip: 0, from: 5, at: 9.4, end: 12, look: "sea" },
] as const;
const clips = ["tide", "cup"] as const;
/** The captions, spoken word by word. */
const lines = [
  { at: 0.4, end: 2.6, words: ["Cut", "what", "drags"] },
  { at: 3, end: 5, words: ["Keep", "what", "moves"] },
  { at: 5.4, end: 7, words: ["Fix", "the", "light"] },
  { at: 7.4, end: 9.2, words: ["Clean", "the", "sound"] },
  { at: 9.7, end: 11.8, words: ["Fit", "every", "screen"] },
];
const LENGTH = 12,
  COPIES = [-2, -1, 0, 1, 2];

const noise = (n: number) => {
  const s = Math.sin(n * 91.7) * 43758.5453;
  return s - Math.floor(s);
};
/** A drawn wave of 240 bars. The voice is loud where a caption is, the music keeps a beat. */
const wave = (loud: (second: number, i: number) => number) =>
  Array.from({ length: 240 }, (_, i) => {
    const h = Math.max(0.03, loud((i / 240) * LENGTH, i)) * 19;
    return `M${i + 0.5} ${(20 - h).toFixed(1)}V${(20 + h).toFixed(1)}`;
  }).join("");
const voice = wave((t, i) =>
  lines.some((l) => t > l.at && t < l.end)
    ? (0.3 + 0.7 * noise(i)) * (0.55 + 0.45 * Math.sin(t * 7))
    : 0.03,
);
const music = wave((t, i) => 0.22 + 0.5 * Math.pow(1 - ((t * 2) % 1), 3) + 0.2 * noise(i + 400));

const place = (at: number, end: number) =>
  ({ "--at": at, "--long": end - at }) as React.CSSProperties;

/**
 * Video editing: a cut in progress. The timeline runs under the playhead, and the screen above it cuts,
 * captions and frames in the same moment. Drag the timeline to run it by hand.
 */
export function VideoHero({ children }: { children: React.ReactNode }) {
  const hero = useRef<HTMLElement>(null),
    desk = useRef<HTMLDivElement>(null),
    run = useRef<HTMLDivElement>(null),
    films = useRef<(HTMLVideoElement | null)[]>([]);
  const [shot, setShot] = useState(0);
  // The caption and the last word said, as one number, so a word is one update.
  const [said, setSaid] = useState(3);
  useEffect(() => {
    if (prefersStill()) return;
    const box = hero.current!,
      table = desk.current!,
      strip = run.current!;
    let t = 0,
      now = -1,
      word = -2,
      speed = 1,
      grip: { x: number; t: number } | null = null,
      second = 1;
    const measure = () => {
      second = strip.offsetWidth / LENGTH || 1;
    };
    const watch = new ResizeObserver(measure);
    watch.observe(strip);
    const seek = (i: number, into: number) => {
      const v = films.current[shots[i].clip];
      if (!v?.duration || v.seeking) return;
      v.currentTime = (shots[i].from + into) % v.duration;
    };
    const stop = frames(box, (dt) => {
      if (!grip) {
        speed += (1 - speed) * Math.min(1, dt * 3);
        t += dt * speed;
      }
      t = ((t % LENGTH) + LENGTH) % LENGTH;
      strip.style.transform = `translate3d(${(-t * second).toFixed(2)}px,0,0)`;
      const i = shots.findIndex((s) => t < s.end),
        { clip, at } = shots[i],
        v = films.current[clip];
      if (i !== now) {
        now = i;
        setShot(i);
        seek(i, t - at);
        films.current[1 - clip]?.pause();
        // The other clip is wound to its next shot now, so the next cut is clean.
        if (!grip) seek((i + 1) % shots.length, 0);
      }
      if (grip) {
        v?.pause();
        seek(i, t - at);
      } else if (v?.paused) v.play().catch(() => {});
      const l = lines.findIndex((c) => t >= c.at && t < c.end),
        next =
          l < 0
            ? -1
            : l * 4 +
              Math.min(3, 1 + Math.floor(((t - lines[l].at) / (lines[l].end - lines[l].at)) * 4.2));
      if (next !== word) {
        word = next;
        setSaid(next);
      }
    });
    let was = 0,
      wasAt = 0;
    const down = (e: PointerEvent) => {
        grip = { x: e.clientX, t };
        was = e.clientX;
        wasAt = e.timeStamp;
        speed = 0;
        table.dataset.held = "true";
      },
      move = (e: PointerEvent) => {
        if (!grip) return;
        t = grip.t - (e.clientX - grip.x) / second;
        const gap = (e.timeStamp - wasAt) / 1000;
        if (gap > 0) speed = Math.max(-9, Math.min(9, (was - e.clientX) / second / gap));
        was = e.clientX;
        wasAt = e.timeStamp;
      },
      up = () => {
        if (!grip) return;
        grip = null;
        delete table.dataset.held;
      };
    table.addEventListener("pointerdown", down);
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    const io = new IntersectionObserver((s) => {
      if (!s[s.length - 1].isIntersecting) films.current.forEach((v) => v?.pause());
    });
    io.observe(box);
    return () => {
      stop();
      io.disconnect();
      watch.disconnect();
      table.removeEventListener("pointerdown", down);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
    };
  }, []);
  const line = said < 0 ? null : lines[Math.floor(said / 4)],
    word = said % 4;
  return (
    <section className="sec nh nh-video" data-ground="deep" data-tone="deep" data-hero ref={hero}>
      <div className="wrap ve-words">{children}</div>
      <div className="ve-screen" aria-hidden>
        {clips.map((c, i) => (
          <video
            key={c}
            ref={(v) => {
              films.current[i] = v;
            }}
            src={`/video/${c}.mp4`}
            poster={`/video/${c}.webp`}
            data-on={shots[shot].clip === i}
            data-look={shots[shot].clip === i ? shots[shot].look : undefined}
            muted
            loop
            playsInline
            preload="auto"
            width={1280}
            height={720}
            tabIndex={-1}
          />
        ))}
        {line && (
          <p className="ve-say" key={line.at}>
            {line.words.map((w, i) => (
              <span key={w} data-on={i < word} data-now={i === word - 1}>
                {w}
              </span>
            ))}
          </p>
        )}
      </div>
      <div className="ve-desk" ref={desk} aria-hidden>
        <svg width="0" height="0" className="ve-waves">
          <symbol id="ve-voice" viewBox="0 0 240 40" preserveAspectRatio="none">
            <path d={voice} />
          </symbol>
          <symbol id="ve-music" viewBox="0 0 240 40" preserveAspectRatio="none">
            <path d={music} />
          </symbol>
        </svg>
        <div className="ve-table">
          <div className="ve-run" ref={run}>
            {COPIES.map((c) => (
              <div className="ve-loop" key={c} style={{ "--copy": c } as React.CSSProperties}>
                <div className="ve-track ve-text">
                  {lines.map((l, i) => (
                    <p
                      key={l.at}
                      style={place(l.at, l.end)}
                      data-on={c === 0 && said >= 0 && Math.floor(said / 4) === i}
                    >
                      {l.words.join(" ")}
                    </p>
                  ))}
                </div>
                <div className="ve-track ve-film">
                  {shots.map((s, i) => (
                    <i
                      key={s.at}
                      data-clip={clips[s.clip]}
                      data-look={s.look}
                      data-on={c === 0 && i === shot}
                      style={place(s.at, s.end)}
                    />
                  ))}
                </div>
                <div className="ve-track ve-voice">
                  <svg preserveAspectRatio="none">
                    <use href="#ve-voice" />
                  </svg>
                </div>
                <div className="ve-track ve-music">
                  <svg preserveAspectRatio="none">
                    <use href="#ve-music" />
                  </svg>
                </div>
              </div>
            ))}
          </div>
          <i className="ve-head" />
        </div>
      </div>
    </section>
  );
}
