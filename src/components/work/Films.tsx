"use client";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { filmKinds, type Film } from "@/content/films";
import { lockScroll, playSeen, prefersStill, track } from "@/lib/ui";

/** A silent loop that is fetched one and a half screens before it is reached and runs only while it is seen. */
function Loop({ f, stop }: { f: Film; stop: boolean }) {
  const el = useRef<HTMLVideoElement>(null);
  const seen = useRef(false);
  useEffect(
    () =>
      playSeen(el.current!, "150% 0px", 0.2, (now) => {
        seen.current = now;
      }),
    [],
  );
  // The loops rest while a full video is open.
  useEffect(() => {
    const v = el.current!;
    if (stop) v.pause();
    else if (seen.current && !prefersStill()) v.play().catch(() => {});
  }, [stop]);
  return (
    <video
      ref={el}
      src={`/films/${f.slug}-loop.mp4`}
      poster={`/films/${f.slug}.webp`}
      width={f.w}
      height={f.h}
      muted
      loop
      playsInline
      preload="none"
      tabIndex={-1}
      aria-hidden
    />
  );
}

const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

/** The picture of a video: the silent loop when its files are here, otherwise a still. */
function Picture({ f, stop }: { f: Film; stop: boolean }) {
  if (f.seconds) return <Loop f={f} stop={stop} />;
  return (
    <Image
      src={`/films/${f.slug}.webp`}
      alt={`Picture from the video ${f.name}`}
      width={f.w}
      height={f.h}
      sizes="(min-width: 900px) 40vw, 100vw"
      quality={82}
    />
  );
}

/**
 * Videos the team has edited. A click opens the full one, from YouTube or from our own files. A video that
 * has only a picture so far is shown without a button. `filter` adds the buttons for the groups.
 */
export function Films({ films, filter = false }: { films: Film[]; filter?: boolean }) {
  const [open, setOpen] = useState<Film | null>(null);
  const [kind, setKind] = useState<string>("all");
  const box = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (!open) return;
    const d = box.current!;
    d.showModal();
    lockScroll(true);
    track("video_open", { film: open.slug });
    return () => lockScroll(false);
  }, [open]);
  const kinds = filmKinds.filter((k) => films.some((f) => f.kind === k.id));
  const shown = films.filter((f) => kind === "all" || f.kind === kind);
  return (
    <>
      {filter && kinds.length > 1 && (
        <div className="switch films-kinds" role="group" aria-label="Kind of video">
          <button type="button" aria-pressed={kind === "all"} onClick={() => setKind("all")}>
            All videos
          </button>
          {kinds.map((k) => (
            <button
              key={k.id}
              type="button"
              aria-pressed={kind === k.id}
              onClick={() => setKind(k.id)}
            >
              {k.name}
            </button>
          ))}
        </div>
      )}
      <ul className="films">
        {shown.map((f) => (
          <li key={f.slug} style={{ "--r": f.w / f.h } as React.CSSProperties}>
            {f.youtube || f.seconds ? (
              <button
                type="button"
                className="films-one"
                onClick={() => setOpen(f)}
                aria-label={`Watch ${f.name}, ${f.type}${f.seconds ? `, ${clock(f.seconds)} long` : ""}`}
              >
                <span className="films-pic">
                  <Picture f={f} stop={open !== null} />
                  <span className="films-go">
                    <svg viewBox="0 0 24 24" aria-hidden>
                      <path d="M5 3v18L21 12z" fill="currentColor" />
                    </svg>
                    Watch
                  </span>
                </span>
                <b>{f.name}</b>
                <span className="soft">{f.type}</span>
              </button>
            ) : (
              <div className="films-one">
                <span className="films-pic">
                  <Picture f={f} stop={false} />
                </span>
                <b>{f.name}</b>
                <span className="soft">{f.type}</span>
              </div>
            )}
          </li>
        ))}
      </ul>
      {open && (
        <dialog
          ref={box}
          className="films-full"
          data-tone="lacquer"
          aria-label={open.name}
          onClose={() => setOpen(null)}
          onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
        >
          <div className="films-top">
            <b>{open.name}</b>
            <button type="button" className="btn" onClick={() => box.current?.close()}>
              Close
            </button>
          </div>
          {open.youtube ? (
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${open.youtube}?autoplay=1&rel=0`}
              title={open.name}
              allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            />
          ) : (
            <video
              src={`/films/${open.slug}.mp4`}
              poster={`/films/${open.slug}.webp`}
              width={open.w}
              height={open.h}
              controls
              autoPlay
              playsInline
            />
          )}
        </dialog>
      )}
    </>
  );
}
