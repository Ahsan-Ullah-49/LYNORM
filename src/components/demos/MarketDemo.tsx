"use client";
import Image from "next/image";
import { useState } from "react";

/** Ways a customer can arrive, from the first contact to the page they land on. */
const paths = [
  {
    name: "A search",
    first: "They search",
    say: "dentist open saturday",
    who: "Ollivane Dental",
    line: "Book a first visit online. Three short steps.",
    ad: "",
    page: "/work/ollivane-dental-1.webp",
    alt: "Clinic home page with a booking panel",
    me: "Hi, can I come in on Tuesday at 9:40?",
    you: "Yes, Tuesday 9:40 is yours. See you then.",
  },
  {
    name: "An ad",
    first: "They see an ad",
    say: "",
    who: "Korrin Tiles",
    line: "Lay the floor before you buy it.",
    ad: "/work/korrin-tiles-2.webp",
    page: "/work/korrin-tiles-1.webp",
    alt: "Tile store home page with a large floor pattern",
    me: "Can I get a sample of the green one?",
    you: "Of course. Where should we send it?",
  },
];

/** Example only. Two ways a stranger turns into a message, one plate for each step. */
export function MarketDemo() {
  const [on, setOn] = useState(0);
  const p = paths[on];
  return (
    <div className="mk" data-scrub="enter">
      <div className="dm-bar">
        <p className="small soft">Example businesses</p>
        <div className="switch" role="group" aria-label="Example">
          {paths.map((x, i) => (
            <button key={x.name} type="button" aria-pressed={i === on} onClick={() => setOn(i)}>
              {x.name}
            </button>
          ))}
        </div>
      </div>
      <ol key={on} className="mk-path">
        <li className="slab mk-1">
          <b className="mk-name">{p.first}</b>
          {p.ad ? (
            <div className="mk-ad">
              <p>
                <b>{p.who}</b>
                <span>Sponsored</span>
              </p>
              <Image
                src={p.ad}
                alt="Tiled garden room from the ad"
                width={1600}
                height={1000}
                sizes="(min-width: 900px) 28vw, 100vw"
                quality={80}
              />
              <p>{p.line}</p>
            </div>
          ) : (
            <div className="mk-find">
              <p className="mk-type">
                <span>{p.say}</span>
              </p>
              <div>
                <b>{p.who}</b>
                <span>{p.line}</span>
              </div>
              <i />
              <i />
              <i />
            </div>
          )}
        </li>
        <li className="slab mk-2">
          <b className="mk-name">They land on a page</b>
          <Image
            src={p.page}
            alt={p.alt}
            width={1600}
            height={1000}
            sizes="(min-width: 900px) 42vw, 100vw"
            quality={82}
          />
        </li>
        <li className="slab mk-3">
          <b className="mk-name">They write to you</b>
          <p className="bub" data-show="true">
            {p.me}
          </p>
          <p className="bub me" data-show="true">
            {p.you}
          </p>
        </li>
      </ol>
    </div>
  );
}
