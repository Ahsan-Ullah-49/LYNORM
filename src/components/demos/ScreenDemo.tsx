"use client";
import { useRef } from "react";
import { Laptop } from "@/components/ui/Device";
import { LoopVideo } from "@/components/ui/LoopVideo";
import { useStage } from "@/lib/stage";

/** One website in a laptop, filmed while somebody scrolls through it. */
export function ScreenDemo({ film, name, label }: { film: string; name: string; label: string }) {
  const box = useRef<HTMLDivElement>(null);
  useStage(box);
  return (
    <figure className="screen-demo">
      <div className="web-frame" ref={box}>
        <Laptop address={name}>
          <LoopVideo
            src={`/live/${film}.mp4`}
            poster={`/live/${film}.webp`}
            label={label}
            width={1120}
            height={700}
          />
        </Laptop>
      </div>
      <figcaption className="small soft">{label}</figcaption>
    </figure>
  );
}
