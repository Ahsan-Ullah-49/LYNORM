"use client";
import Image, { getImageProps } from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

type Item = { slug: string; name: string; line: string };

/** The card picture: the wide cut on phones, the tall one in the squarer frame of a tablet, so nothing important is cut off. */
function CardPicture({ slug }: { slug: string }) {
  const base = { alt: "", quality: 82 };
  const { props: tall } = getImageProps({
    ...base,
    src: `/service-art/${slug}.webp`,
    width: 1280,
    height: 1600,
    sizes: "46vw",
  });
  const { props: wide } = getImageProps({
    ...base,
    src: `/service-art/${slug}-wide.webp`,
    width: 1500,
    height: 1050,
    sizes: "(min-width: 1080px) 1px, 100vw",
  });
  return (
    <picture>
      <source
        media="(min-width: 700px) and (max-width: 1079px)"
        srcSet={tall.srcSet}
        sizes={tall.sizes}
      />
      {/* eslint-disable-next-line jsx-a11y/alt-text -- the props come from next/image and carry the alt */}
      <img {...wide} />
    </picture>
  );
}

/** Wide screens: a list with one large picture. Phones: a deck of picture cards that stack while you scroll. */
export function ServiceList({ items }: { items: Item[] }) {
  const [on, setOn] = useState(0),
    [near, setNear] = useState(false),
    [ready, setReady] = useState<number[]>([]),
    [shown, setShown] = useState(0);
  const box = useRef<HTMLDivElement>(null);
  // The other photos start to load a screen before the section, so each one is there when its row is touched.
  useEffect(() => {
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setNear(true);
          io.disconnect();
        }
      },
      { rootMargin: "100% 0px" },
    );
    io.observe(box.current!);
    return () => io.disconnect();
  }, []);
  // Until a photo is ready the one before it stays, so the frame is never empty.
  if (shown !== on && ready.includes(on)) setShown(on);
  return (
    <div className="svc" ref={box}>
      <ul className="svc-list" data-rows>
        {items.map((s, i) => (
          <li
            key={s.slug}
            className="row"
            data-on={i === on}
            style={{ "--i": i } as React.CSSProperties}
          >
            <Link
              href={`/services/${s.slug}`}
              onPointerEnter={() => setOn(i)}
              onFocus={() => setOn(i)}
            >
              <span className="svc-card">
                <CardPicture slug={s.slug} />
              </span>
              <span className="svc-name">{s.name}</span>
              <span className="svc-line">{s.line}</span>
              <span className="svc-go">See this service</span>
            </Link>
          </li>
        ))}
      </ul>
      <div className="svc-side" aria-hidden>
        <div className="svc-pic">
          <div>
            {items.map((s, i) => (
              <Image
                key={s.slug}
                src={`/service-art/${s.slug}.webp`}
                alt=""
                width={1280}
                height={1600}
                sizes="(min-width: 1080px) 34vw, 1px"
                quality={82}
                loading={near ? "eager" : "lazy"}
                onLoad={() => setReady((l) => (l.includes(i) ? l : [...l, i]))}
                data-on={i === shown}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
