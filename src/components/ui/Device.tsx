import type { ReactNode } from "react";

/** Reception, wifi and battery at the top of a screen. */
const Signs = () => (
  <svg viewBox="0 0 66 14" aria-hidden>
    <path d="M0 9h3v4H0zM5 7h3v6H5zM10 4h3v9h-3zM15 1h3v12h-3z" />
    <path d="M33 3.2c3 0 5.7 1.2 7.7 3.100l1.5-1.600A13.4 13.4 0 0 0 33 1a13.4 13.4 0 0 0-9.2 3.700l1.5 1.600a11.2 11.2 0 0 1 7.7-3.100zm0 4.200c1.9 0 3.5.7 4.8 1.900l1.5-1.600A9.2 9.2 0 0 0 33 5.200a9.2 9.2 0 0 0-6.3 2.500l1.5 1.600A6.9 6.9 0 0 1 33 7.400zm0 6 2.7-2.900a4 4 0 0 0-5.4 0z" />
    <path
      d="M50 1h12.500A2.5 2.5 0 0 1 65 3.500v7a2.5 2.5 0 0 1-2.5 2.500H50a2.5 2.5 0 0 1-2.5-2.500v-7A2.5 2.5 0 0 1 50 1zm.2 1.300a1.4 1.4 0 0 0-1.4 1.400v6.600c0 .8.6 1.4 1.4 1.400h12.100c.8 0 1.4-.6 1.4-1.400V3.700c0-.8-.6-1.4-1.4-1.400zM50.5 4h9v6h-9z"
      fillRule="evenodd"
    />
  </svg>
);

/** Width of the MacBook at its hinge and at its front edge, in the units of its drawing. */
const BACK = 780,
  FRONT = 1000;
/** A point of the keyboard side as the eye sees it. u runs from left to right, v from the hinge to the front. */
const seen = (u: number, v: number) => {
  const wide = BACK / (1 - v * (1 - BACK / FRONT));
  return `${(500 + u * wide).toFixed(1)} ${((150 * (wide - BACK)) / (FRONT - BACK)).toFixed(1)}`;
};
const quad = (l: number, t: number, r: number, b: number) =>
  `M${seen(l, t)}L${seen(r, t)}L${seen(r, b)}L${seen(l, b)}z`;
/** Widths of the keys, row by row, as on a real one */
const ROWS = [
  Array(14).fill(1),
  [...Array(13).fill(1), 1.5],
  [1.5, ...Array(13).fill(1)],
  [1.8, ...Array(11).fill(1), 1.7],
  [2.3, ...Array(10).fill(1), 2.2],
  [1, 1, 1, 1.25, 5.5, 1.25, 1, 1, 1, 1],
];
const KEYS = ROWS.map((row, r) => {
  const all = row.reduce((s, w) => s + w, 0),
    t = 0.066 + (r ? 0.05 + (r - 1) * 0.0945 : 0),
    b = t + (r ? 0.08 : 0.038);
  let x = 0;
  return row
    .map((w) => {
      const l = -0.41 + (x / all) * 0.82;
      x += w;
      return quad(l + 0.003, t, -0.41 + (x / all) * 0.82 - 0.003, b);
    })
    .join("");
}).join("");
/** The rows of small holes left and right of the keys */
const SOUND = [-1, 1]
  .flatMap((side) =>
    [0.437, 0.449, 0.461].map((u) => `M${seen(side * u, 0.07)}L${seen(side * u, 0.58)}`),
  )
  .join("");

/** A website in a MacBook. The page fills the screen below the strip with the camera. */
export function Laptop({ address, children }: { address: string; children: ReactNode }) {
  return (
    <div className="mac">
      <div className="mac-lid">
        <div className="mac-screen">
          <div className="dv-strip" aria-hidden>
            <span>{address}</span>
            <i />
            <Signs />
          </div>
          <div className="dv-view">{children}</div>
        </div>
      </div>
      <div className="mac-base" aria-hidden>
        <svg viewBox="0 0 1000 150" preserveAspectRatio="none">
          <path className="mac-deck" d={quad(-0.5, 0, 0.5, 1)} />
          <path className="mac-well" d={quad(-0.415, 0.05, 0.415, 0.6)} />
          <path className="mac-keys" d={KEYS} />
          <path className="mac-sound" d={SOUND} />
          <path className="mac-pad" d={quad(-0.18, 0.66, 0.18, 0.965)} />
        </svg>
        <i />
      </div>
    </div>
  );
}

/** A website in an iPhone. */
export function Phone({ children }: { children: ReactNode }) {
  return (
    <div className="ios">
      <div className="ios-body">
        <div className="ios-screen">
          <div className="dv-strip" aria-hidden>
            <span>9:41</span>
            <i />
            <Signs />
          </div>
          <div className="dv-view">{children}</div>
        </div>
      </div>
    </div>
  );
}
