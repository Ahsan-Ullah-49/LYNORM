"use client";
import Image from "next/image";
import { useState } from "react";

/** One invented week of posts. */
const posts = [
  {
    day: "Mon",
    at: "07:30",
    kind: "Post",
    alt: "Loaf pattern with the words Still warm",
    text: "Still warm. Doors open at six.",
  },
  {
    day: "Tue",
    at: "12:00",
    kind: "Post",
    alt: "Tall paper bag with the words Room for two",
    text: "The tall bag fits two loaves and nothing else.",
  },
  {
    day: "Wed",
    at: "18:00",
    kind: "Reel",
    alt: "One loaf with six cuts",
    text: "Six cuts, one loaf. Watch the scoring.",
  },
  {
    day: "Fri",
    at: "07:30",
    kind: "Post",
    alt: "Dark rye bag with the words It's back",
    text: "Dark rye is back for the weekend.",
  },
  {
    day: "Sat",
    at: "09:00",
    kind: "Story",
    alt: "Two bread boxes to vote on",
    text: "Which box should we bring back? Vote today.",
  },
];

/** Example only. A planned week. The visitor is the owner: nothing goes out before Approve is pressed. */
export function WeekDemo() {
  const [on, setOn] = useState(0);
  const [ok, setOk] = useState<number[]>([0]);
  const p = posts[on],
    done = ok.includes(on),
    all = ok.length === posts.length;
  const approve = () => {
    const now = [...ok, on];
    setOk(now);
  };
  const pic = (i: number, sizes: string, alt = "") => (
    <Image
      src={`/work/week-${i + 1}.webp`}
      alt={alt}
      width={1080}
      height={1350}
      sizes={sizes}
      quality={82}
    />
  );
  return (
    <div className="wk">
      <div className="wk-days">
        <p className="small soft">Example week for a bakery</p>
        <ul>
          {posts.map((x, i) => (
            <li key={x.day}>
              <button type="button" aria-pressed={i === on} onClick={() => setOn(i)}>
                <span className="wk-day">{x.day}</span>
                <span className="wk-pic">{pic(i, "(min-width: 1080px) 10vw, 20vw")}</span>
                <span className="wk-state" data-ok={ok.includes(i)}>
                  {ok.includes(i) ? "Approved" : "Waiting"}
                </span>
              </button>
            </li>
          ))}
        </ul>
        <p className="wk-note" aria-live="polite">
          {all
            ? "The week is approved. Every post goes out on time."
            : `${ok.length} of ${posts.length} approved. The rest wait for you.`}
        </p>
      </div>
      <div className="wk-post slab">
        <div key={on} className="wk-big">
          {pic(on, "(min-width: 1080px) 26vw, (min-width: 600px) 50vw, 100vw", p.alt)}
        </div>
        <div className="wk-text">
          <p className="small">
            {p.kind}, {p.day} {p.at}
          </p>
          <p className="wk-say">{p.text}</p>
          <button type="button" className="btn btn-main" disabled={done} onClick={approve}>
            {done ? "Approved" : "Approve"}
          </button>
        </div>
      </div>
    </div>
  );
}
