"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { createFilmSound, type FilmSound } from "@/lib/film-sound";
import { useStage } from "@/lib/stage";
import { prefersStill, track } from "@/lib/ui";

/** Captions of the coffee clip, in seconds. */
const captions = [
  { from: 0, to: 2.2, text: "Six in the morning." },
  { from: 2.2, to: 4.6, text: "Nobody else is awake." },
  { from: 4.6, to: 7.8, text: "Just you and this cup." },
];

/**
 * One clip, two looks. Everything left of the edge is the raw file.
 * To show another clip change src and poster. Its own sound plays; soundFile is only for clips without a sound track.
 */
export function FilmDemo({
  src = "/video/cup.mp4",
  poster = "/video/cup.webp",
  soundFile = src === "/video/cup.mp4" ? "/video/cup.wav" : undefined,
}: {
  src?: string;
  poster?: string;
  soundFile?: string;
}) {
  const box = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  useStage(box);
  const [cut, setCut] = useState(42);
  const [on, setOn] = useState(false);
  const [say, setSay] = useState(captions[0].text);
  const byHand = useRef(false);
  // wait: the browser has not allowed sound yet. on and off: what the visitor hears.
  const [loud, setLoud] = useState<"wait" | "on" | "off">("wait");
  const sound = useRef<FilmSound | null>(null);
  const making = useRef<Promise<void> | null>(null);
  const wish = useRef(true);
  const cutNow = useRef(cut);

  /** Starts the sound if the visitor wants it, the clip runs and the browser allows it. */
  const sing = useCallback(
    async (gesture: boolean) => {
      const v = video.current;
      if (!v || !wish.current) return;
      if (!sound.current) {
        // Making it before the first click only fills the console with warnings.
        if (!gesture && !navigator.userActivation?.hasBeenActive) return;
        making.current ??= (async () => {
          const ctx = new AudioContext();
          await ctx.resume();
          sound.current = await createFilmSound(v, soundFile, ctx);
        })().catch(() => {
          making.current = null;
        });
        await making.current;
      }
      const s = sound.current as FilmSound | null;
      if (!s || v.paused || !wish.current) return;
      s.open(cutNow.current / 100);
      s.play();
      setLoud("on");
    },
    [soundFile],
  );
  const toggleSound = async () => {
    if (loud === "on") {
      wish.current = false;
      sound.current?.stop();
      setLoud("off");
      return;
    }
    wish.current = true;
    const v = video.current!;
    if (v.paused) {
      byHand.current = true;
      await v.play().catch(() => {});
    }
    sing(true);
  };
  useEffect(() => {
    cutNow.current = cut;
    sound.current?.open(cut / 100);
  }, [cut]);
  useEffect(
    () => () => {
      sound.current?.close();
      sound.current = null;
      making.current = null;
    },
    [],
  );

  useEffect(() => {
    const v = video.current!,
      el = box.current!;
    let raf = 0,
      counted = false;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      el.dataset.at = v.duration ? (v.currentTime / v.duration).toFixed(4) : "0";
      el.dataset.level = (sound.current?.level() ?? 0).toFixed(3);
      const c = captions.find((x) => v.currentTime >= x.from && v.currentTime < x.to);
      setSay(c?.text || "");
    };
    const start = () => {
      setOn(true);
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(tick);
      sing(false);
      if (!counted) counted = track("video_play", { clip: src });
    };
    const stop = () => {
      setOn(false);
      cancelAnimationFrame(raf);
      el.dataset.level = "0";
      sound.current?.stop();
    };
    v.addEventListener("play", start);
    v.addEventListener("pause", stop);
    // The first click, tap or key anywhere on the page opens the sound. From then on it starts by itself in this section.
    const first = (e: Event) => {
      if ((e.target as Element)?.closest?.(".film-sound")) return;
      if (!v.paused) sing(true);
    };
    window.addEventListener("click", first);
    window.addEventListener("keydown", first, { once: true });
    const io = new IntersectionObserver(
      (seen) => {
        if (seen[seen.length - 1].isIntersecting) {
          if (!byHand.current && !prefersStill()) v.play().catch(() => {});
        } else v.pause();
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    const away = () => {
      if (document.hidden) v.pause();
      else if (
        !byHand.current &&
        !prefersStill() &&
        el.getBoundingClientRect().top < innerHeight * 0.6 &&
        el.getBoundingClientRect().bottom > innerHeight * 0.4
      )
        v.play().catch(() => {});
    };
    document.addEventListener("visibilitychange", away);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      v.removeEventListener("play", start);
      v.removeEventListener("pause", stop);
      window.removeEventListener("click", first);
      window.removeEventListener("keydown", first);
      document.removeEventListener("visibilitychange", away);
    };
  }, [sing, src]);

  const toggle = () => {
    byHand.current = true;
    const v = video.current!;
    if (v.paused) v.play().catch(() => {});
    else v.pause();
  };
  const drag = (e: React.PointerEvent) => {
    if (e.type === "pointerdown") (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    else if (!(e.buttons & 1)) return;
    const r = box.current!.getBoundingClientRect();
    setCut(Math.round(Math.min(94, Math.max(6, ((e.clientX - r.left) / r.width) * 100))));
  };

  return (
    <div className="film-demo">
      <div
        className="film stage"
        data-world="film"
        ref={box}
        style={{ "--cut": `${cut}%` } as React.CSSProperties}
      >
        <div className="stage-top film-in">
          <video
            ref={video}
            src={src}
            poster={poster}
            muted
            loop
            playsInline
            preload="none"
            width={1280}
            height={720}
            aria-label="Sample clip of a coffee cup"
          />
          <div className="film-raw" aria-hidden>
            <span>Raw</span>
          </div>
          <div className="film-caption" aria-hidden>
            <span>{say}</span>
          </div>
          <span className="film-tag" aria-hidden>
            Edited
          </span>
          <div className="film-pad" data-cursor-drag onPointerDown={drag} onPointerMove={drag} />
          <div className="film-edge" aria-hidden>
            <i />
          </div>
          <input
            className="film-range"
            type="range"
            min={6}
            max={94}
            value={cut}
            onChange={(e) => setCut(Number(e.target.value))}
            aria-label="Compare raw and edited"
            aria-valuetext={`${cut} percent raw`}
          />
          <button
            type="button"
            className="film-play"
            onClick={toggle}
            aria-label={on ? "Pause clip" : "Play clip"}
          >
            <svg viewBox="0 0 24 24" aria-hidden>
              {on ? (
                <path d="M5 4h5v16H5zM14 4h5v16h-5z" fill="currentColor" />
              ) : (
                <path d="M5 3v18L21 12z" fill="currentColor" />
              )}
            </svg>
          </button>
          <button
            type="button"
            className="film-play film-sound"
            onClick={toggleSound}
            aria-pressed={loud === "on"}
            aria-label="Sound"
          >
            <svg viewBox="0 0 24 24" aria-hidden>
              <path d="M3 9v6h4l6 5V4L7 9z" fill="currentColor" />
              <path
                d={loud === "on" ? "M16 8.5l3.5 3.5-3.5 3.5M19 5l4 7-4 7" : "M16 9l6 6M22 9l-6 6"}
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
              />
            </svg>
            {loud === "wait" && <span>Tap for sound</span>}
          </button>
        </div>
      </div>
    </div>
  );
}
