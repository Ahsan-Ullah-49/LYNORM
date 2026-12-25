"use client";
import { useState } from "react";

/* Two boards and a brace. Each mark is drawn in a box of 60 by 60. a = first color, b = second color. */
const marks = [
  { name: "Boards", a: "M0 0h15v60H0zM45 0h15v60H45z", b: "M18 0h13l11 60H29z" },
  { name: "Joint", a: "M0 0h60v18H18v42H0z", b: "M24 24h36v36H24z" },
  { name: "Corner", a: "M0 60V0l60 60z", b: "M60 0v44L16 0z" },
];
/** The looks a visitor can switch between. */
const looks = [
  { name: "Oak", ground: "#c9a26f", dark: "#221d18", hot: "#cc6b33", pale: "#f3ead9" },
  { name: "Forest", ground: "#9db59b", dark: "#17342c", hot: "#d9a441", pale: "#eef1e4" },
  { name: "Clay", ground: "#e2a88d", dark: "#4a1a16", hot: "#2f6f73", pale: "#fbeee6" },
  { name: "Slate", ground: "#a9bac8", dark: "#1c2a3a", hot: "#ef6f4a", pale: "#edf2f5" },
];

/** Example only. One mark and one set of colors on everything a furniture maker owns. Change it once and all of it follows. */
export function LookDemo() {
  const [m, setM] = useState(0),
    [l, setL] = useState(0);
  const k = looks[l],
    Mark = ({ flip }: { flip?: boolean }) => (
      <svg viewBox="0 0 60 60" aria-hidden>
        <path d={marks[m].a} fill={flip ? "var(--k-dark)" : "var(--k-pale)"} />
        <path d={marks[m].b} fill="var(--k-hot)" />
      </svg>
    );
  return (
    <div
      className="lk"
      style={
        {
          "--k-ground": k.ground,
          "--k-dark": k.dark,
          "--k-hot": k.hot,
          "--k-pale": k.pale,
        } as React.CSSProperties
      }
    >
      <div className="dm-bar">
        <p className="small soft">Sample project</p>
        <div className="lk-set">
          <div className="switch" role="group" aria-label="Mark">
            {marks.map((x, i) => (
              <button key={x.name} type="button" aria-pressed={i === m} onClick={() => setM(i)}>
                {x.name}
              </button>
            ))}
          </div>
          <div className="lk-colors" role="group" aria-label="Colors">
            {looks.map((x, i) => (
              <button
                key={x.name}
                type="button"
                aria-pressed={i === l}
                aria-label={x.name}
                onClick={() => setL(i)}
                style={{ background: `linear-gradient(135deg, ${x.dark} 50%, ${x.hot} 50%)` }}
              />
            ))}
          </div>
        </div>
      </div>
      <div className="lk-board">
        <div className="lk-sign slab">
          {Mark({})}
          <b>Norrelby</b>
        </div>
        <div className="lk-card slab">
          {Mark({ flip: true })}
          <p>
            <b>Norrelby</b>
            <span>Furniture, made to stay</span>
          </p>
        </div>
        <div className="lk-app slab">{Mark({})}</div>
        <div className="lk-tag slab">
          {Mark({ flip: true })}
          <span>Cut by hand</span>
        </div>
        <div className="lk-post slab">
          <b>New chair. Same hands.</b>
          {Mark({})}
        </div>
      </div>
    </div>
  );
}
