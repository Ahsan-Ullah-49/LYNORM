"use client";
import { useEffect, useRef } from "react";
import { playSeen } from "@/lib/ui";

/** A silent film that repeats while it is on screen. It is fetched before the visitor reaches it. */
export function LoopVideo({
  src,
  poster,
  label,
  width,
  height,
}: {
  src: string;
  poster: string;
  label: string;
  width: number;
  height: number;
}) {
  const el = useRef<HTMLVideoElement>(null);
  useEffect(() => playSeen(el.current!, "150% 100%", 0.3), []);
  return (
    <video
      ref={el}
      src={src}
      poster={poster}
      muted
      loop
      playsInline
      preload="none"
      width={width}
      height={height}
      aria-label={label}
    />
  );
}
